const {chromium,webkit}=require('C:/Users/jouko/Documents/codex-tools/node_modules/playwright');
const {spawn}=require('node:child_process'),path=require('node:path'),assert=require('node:assert/strict'),M=require('../engine.js');
(async()=>{const server=spawn(process.execPath,['server.js'],{cwd:path.resolve(__dirname,'..'),env:{...process.env,PORT:'8887'},windowsHide:true});let browser;try{
 await new Promise((ok,no)=>{server.stdout.once('data',ok);server.once('error',no)});
 for(const [name,engine]of [['Chromium',chromium],['WebKit',webkit]]){
  browser=await engine.launch();const page=await browser.newPage({viewport:{width:820,height:1180},isMobile:true,hasTouch:true}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:8887');
  await page.evaluate(s=>{localStorage.setItem('murha-save-v1',JSON.stringify(s));localStorage.setItem('murha-active-mode','multi')},M.create(['Aino','Jouko','Liisa','Matti']));
  const order=[2,0,3,1];
  for(let turn=0;turn<4;turn++){
   await page.reload();await page.locator('[data-action="unlock"]').tap();await page.waitForTimeout(550);
   assert.equal(await page.locator('.folder-choice:disabled').count(),turn);
   assert.equal(await page.locator('.folder-choice.selected:enabled').count(),1);
   for(const taken of order.slice(0,turn))assert.equal(await page.locator('[data-action="initial-folder"][data-value="'+taken+'"]').isDisabled(),true);
   await page.locator('[data-action="initial-folder"][data-value="'+order[turn]+'"]').tap();
   await page.locator('[data-action="initial-type"][data-type="suspect"]').tap();await page.locator('[data-action="initial-type"][data-type="weapon"]').tap();
   await page.locator('[data-action="initial-reveal"]').tap();
   const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('murha-save-v1')));assert.equal(saved.players[turn].initialFolder,order[turn]);
   await page.locator('[data-action="end"]').tap();
   if(turn===0)await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('murha-save-v1'));delete s.players[0].initialFolder;localStorage.setItem('murha-save-v1',JSON.stringify(s))});
  }
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('murha-save-v1')));assert.equal(saved.phase,'turn');assert.deepEqual(saved.players.map(p=>p.seen.findIndex(f=>Object.keys(f).length===2)),order);assert.deepEqual(errors,[]);
  await browser.close();browser=null;console.log(name+': four different starting folders, disabled reserved choices, free default, reload and legacy save passed.');
 }
}finally{if(browser)await browser.close();server.kill()}})().catch(e=>{console.error(e);process.exitCode=1});
