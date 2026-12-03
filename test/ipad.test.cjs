const {chromium,webkit} = require('C:/Users/jouko/Documents/codex-tools/node_modules/playwright');
const {spawn}=require('node:child_process');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const M=require('../engine.js');
const root=path.resolve(__dirname,'..'),shots=path.join(__dirname,'screenshots');
fs.mkdirSync(shots,{recursive:true});
(async()=>{
 const server=spawn(process.execPath,['server.js'],{cwd:root,env:{...process.env,PORT:'8882'},windowsHide:true});
 let browser;
 try{
  await new Promise((ok,no)=>{server.stdout.once('data',ok);server.once('error',no)});
  const engines=[['Chromium',chromium],['WebKit',webkit]];
  for(const [engine,launcher] of engines){
   try{browser=await launcher.launch({headless:true})}catch(e){if(engine==='WebKit'&&/Executable doesn't exist/.test(e.message)){console.log('WebKit unavailable; Safari engine not verified.');continue}throw e}
   const context=await browser.newContext({viewport:{width:820,height:1180},isMobile:true,hasTouch:true,deviceScaleFactor:1});
   const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:8882');
   assert.equal(await page.locator('legend').innerText(),'Etsivien määrä');
   // Synthetic insets exercise the CSS calculation; desktop emulation reports zero native insets.
   for(const viewport of [{width:820,height:1180},{width:1180,height:820}]){
    await page.setViewportSize(viewport);
    const before=await page.locator('.topbar').boundingBox();
    await page.evaluate(()=>{document.documentElement.style.setProperty('--safe-top','32px');document.documentElement.style.setProperty('--safe-bottom','20px')});
    const after=await page.locator('.topbar').boundingBox(),button=await page.locator('.top-actions button').first().boundingBox();
    assert.equal(after.height,before.height+32);assert.ok(button.y>=32);
    await page.getByRole('button',{name:'Peliohjeet',exact:true}).click();
    const modal=await page.getByRole('dialog').boundingBox();
    assert.ok(modal.y>=32&&modal.y+modal.height<=viewport.height-20);
    await page.keyboard.press('Escape');
    await page.evaluate(()=>{document.documentElement.style.removeProperty('--safe-top');document.documentElement.style.removeProperty('--safe-bottom')});
   }
   for(const [width,height] of [[768,1024],[820,1180],[834,1194],[1024,1366],[1024,768],[1180,820],[1194,834],[1366,1024]]){
    await page.setViewportSize({width,height});
    await page.evaluate(()=>localStorage.removeItem('murha-save-v1'));await page.reload();
    await page.locator('[name="count"][value="4"]').check();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'setup overflow '+width);
    if(width===820)await page.screenshot({path:path.join(shots,engine+'-ipad-portrait-start.png'),fullPage:true});
    const s=M.create(['Jouko','Aino','Pitkä etsivän nimi','Neljäs etsivä']);s.phase='turn';
    M.read(s,0,0,'suspect');M.read(s,0,0,'weapon');
    await page.evaluate(s=>localStorage.setItem('murha-save-v1',JSON.stringify(s)),s);await page.reload();
    await page.getByRole('button',{name:'Olen Jouko',exact:true}).click(); await page.waitForTimeout(550);
    for(const v of ['board','evidence','notes']){
     await page.locator(`[data-action="view"][data-value="${v}"]`).click();
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),v+' overflow '+width);
     if(v==='board'){
      const cells=await page.locator('.grid-cell:visible').evaluateAll(els=>els.map(e=>({w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height})));
      assert.ok(cells.every(c=>c.w>=44&&c.h>=44),'touch grid too small '+width+' '+JSON.stringify(cells[0]));
      if(width===820||width===1180)await page.screenshot({path:path.join(shots,engine+`-ipad-${width>height?'landscape':'portrait'}-game.png`),fullPage:true});
     }
    }
    await page.locator('[data-action="view"][data-value="board"]').click();
    const k=M.knowledge(s);const i=k[0].findIndex(x=>x===true);
    await page.locator(`[data-action="cell"][data-grid="0"][data-cell="${i}"]`).click();
    await page.locator('[data-action="share"][data-value="true"]').click();
    await page.getByRole('button',{name:'Siirry todisteiden katsomiseen',exact:true}).click();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'peek overflow '+width);
    await page.locator('[data-action="peek-select"][data-folder="0"][data-type="verdict"]').click();
    await page.locator('[data-action="peek-select"][data-folder="1"][data-type="place"]').click();
    await page.getByRole('button',{name:'Avaa valitut todisteet',exact:true}).click();
    assert.equal(await page.locator('.revealed-card').count(),2);
    await page.getByRole('button',{name:'Jatka tutkintaa',exact:true}).click();
    await page.getByRole('button',{name:'Peliohjeet',exact:true}).click();
    const box=await page.getByRole('dialog').boundingBox();assert.ok(box.width<=width&&box.x>=0&&box.y>=0&&box.y+box.height<=height,'modal outside screen');
    await page.keyboard.press('Escape');
   }
   assert.deepEqual(errors,[]);await context.close();await browser.close();browser=null;
   console.log(engine+': 8 iPad viewport/orientation checks passed; 4-player setup, board, notes, evidence, share, reward, modal, 44px touch targets.');
  }
 }finally{if(browser)await browser.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
