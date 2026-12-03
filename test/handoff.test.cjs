const {chromium,webkit}=require('C:/Users/jouko/Documents/codex-tools/node_modules/playwright');
const {spawn}=require('node:child_process');
const path=require('node:path'),assert=require('node:assert/strict'),M=require('../engine.js');
(async()=>{
 const server=spawn(process.execPath,['server.js'],{cwd:path.resolve(__dirname,'..'),env:{...process.env,PORT:'8883'},windowsHide:true});
 let browser;
 try{
  await new Promise((ok,no)=>{server.stdout.once('data',ok);server.once('error',no)});
  for(const [name,engine] of [['Chromium',chromium],['WebKit',webkit]]){
   browser=await engine.launch({headless:true});
   const context=await browser.newContext({viewport:{width:1180,height:820},isMobile:true,hasTouch:true});
   const page=await context.newPage();await page.goto('http://127.0.0.1:8883');
   const s=M.create(['Jouko','Aino']);s.phase='turn';M.read(s,0,0,'suspect');M.read(s,0,0,'weapon');
   await page.evaluate(s=>localStorage.setItem('murha-save-v1',JSON.stringify(s)),s);await page.reload();
   const button=page.getByRole('button',{name:'Olen Jouko',exact:true});const box=await button.boundingBox();
   await button.tap();
   // Simulate an extra click landing on the replacement grid within the same gesture.
   await page.locator('[data-action="cell"]:visible').first().dispatchEvent('click',{bubbles:true});
   assert.equal(await page.getByRole('dialog').count(),0,'ghost click opened a grid dialog');
   await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
   assert.equal(await page.getByRole('dialog').count(),0,'rapid repeated tap opened a grid dialog');
   await page.waitForTimeout(550);
   // Late iPad compatibility click, after the old half-second guard has expired.
   const weapons=page.locator('[data-action="cell"][data-grid="1"]:visible').first();
   // Touch devices must not acquire a sticky mouse-hover highlight after a view swap.
   const beforeHover=await weapons.evaluate(el=>({bg:getComputedStyle(el).backgroundColor,shadow:getComputedStyle(el).boxShadow}));
   await weapons.hover();
   const afterHover=await weapons.evaluate(el=>({bg:getComputedStyle(el).backgroundColor,shadow:getComputedStyle(el).boxShadow}));
   assert.deepEqual(afterHover,beforeHover,'coarse pointer acquired sticky hover styling');
   if(await weapons.count()) await weapons.dispatchEvent('click',{bubbles:true,detail:1});
   else await page.locator('[data-action="cell"]:visible').first().dispatchEvent('click',{bubbles:true,detail:1});
   assert.equal(await page.getByRole('dialog').count(),0,'late ghost click must have its own pointerdown');
   await page.locator('[data-action="cell"]:visible').first().tap();
   assert.equal(await page.getByRole('dialog').count(),1,'intentional tap must work after gesture guard');
   await page.keyboard.press('Escape');
   const keyboardCell=page.locator('[data-action="cell"]:visible').first();
   await keyboardCell.focus();await page.keyboard.press('Enter');
   assert.equal(await page.getByRole('dialog').count(),1,'keyboard activation must still work');
   await context.close();await browser.close();browser=null;
   console.log(name+': handoff blocks ghost/repeated taps; subsequent grid tap works.');
  }
 }finally{if(browser)await browser.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
