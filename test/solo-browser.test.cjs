const {chromium,webkit}=require('C:/Users/jouko/Documents/codex-tools/node_modules/playwright');
const {spawn}=require('node:child_process'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const M=require('../engine.js');
const root=path.resolve(__dirname,'..'),shots=path.join(__dirname,'screenshots');fs.mkdirSync(shots,{recursive:true});
(async()=>{
 const server=spawn(process.execPath,['server.js'],{cwd:root,env:{...process.env,PORT:'8884'},windowsHide:true});let browser;
 try{
  await new Promise((ok,no)=>{server.stdout.once('data',ok);server.once('error',no)});
  for(const [name,engine] of [['Chromium',chromium],['WebKit',webkit]]){
   browser=await engine.launch({headless:true});const context=await browser.newContext({viewport:{width:1180,height:820},isMobile:true,hasTouch:true,deviceScaleFactor:1});
   const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:8884');
   const multi=M.create(['Jouko','Aino']);const stored=JSON.stringify(multi);
   await page.evaluate(s=>{localStorage.setItem('murha-save-v1',s);localStorage.setItem('murha-active-mode','menu')},stored);await page.reload();
   await page.locator('[data-action="setup-mode"][data-value="solo"]').tap();
   await page.locator('#solo-setup-form [name="level"]').selectOption('hard');
   await page.getByRole('button',{name:'Uusi yksinpelitapaus',exact:true}).tap();
   assert.match(await page.locator('.solo-level').innerText(),/Vaikea/);
   const generated=JSON.parse(await page.evaluate(()=>localStorage.getItem('murha-solo-v1')));assert.equal(generated.level,'hard');assert.ok(generated.clues.every(c=>c.kind!=='xor'));assert.equal(generated.statements.length,4);assert.equal(await page.locator('[data-action="solo-statement"]').count(),4);
   await page.locator('[data-action="solo-statement"]').first().tap();assert.equal(await page.locator('[data-action="solo-statement"]').first().getAttribute('aria-pressed'),'true');
   assert.equal(await page.locator('.solo-screen').count(),1);
   assert.ok(await page.locator('.solo-clues li').count()>2);
   await page.locator('[data-action="solo-clue"]').first().tap();assert.equal(await page.locator('[data-action="solo-clue"]').first().getAttribute('aria-pressed'),'true');
   const first=page.locator('[data-action="solo-note"]:visible').first();await first.tap();
   let s=JSON.parse(await page.evaluate(()=>localStorage.getItem('murha-solo-v1')));assert.equal(s.notes[0][0],false);
   await page.locator('#solo-memo').fill('Puukko ei ollut laiturilla.');
   await page.locator('#solo-accuse-form [name="suspect"]').selectOption('2');
   const wording=await page.locator('.solo-clue-panel .clue-toggle>span:last-child').allTextContents(); const seed=s.seed;await page.reload(); assert.deepEqual(await page.locator('.solo-clue-panel .clue-toggle>span:last-child').allTextContents(),wording,'wording changed on reload');
   assert.equal(await page.locator('[data-action="solo-statement"]').first().getAttribute('aria-pressed'),'true');
   assert.equal(await page.locator('.solo-screen').count(),1);assert.equal(await page.locator('#solo-memo').inputValue(),'Puukko ei ollut laiturilla.');
   assert.equal(await page.locator('#solo-accuse-form [name="suspect"]').inputValue(),'2');
   s=JSON.parse(await page.evaluate(()=>localStorage.getItem('murha-solo-v1')));assert.equal(s.seed,seed);assert.equal(s.checked[0],true);
   await page.getByRole('button',{name:'Anna yksi vihje',exact:true}).tap();
   assert.equal(await page.locator('.solo-hints p').count(),1);
   await page.getByRole('button',{name:'Peliohjeet',exact:true}).tap();assert.match(await page.getByRole('dialog').innerText(),/Yksinpelin käsikirja/);await page.keyboard.press('Escape');
   for(const [width,height] of [[320,780],[390,844],[768,1024],[820,1180],[834,1194],[1024,1366],[1024,768],[1180,820],[1366,1024]]){
    await page.setViewportSize({width,height});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'solo overflow '+width+' '+name);
    const sizes=await page.locator('.grid-cell:visible').evaluateAll(els=>els.map(e=>({w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height})));
    if(width>=768)assert.ok(sizes.every(x=>x.w>=44&&x.h>=44),'small touch cells '+width);
    if(width===820||width===1180)await page.screenshot({path:path.join(shots,`${name}-solo-${width>height?'landscape':'portrait'}.png`),fullPage:true});
   }
   // Unsuccessful accusations keep the same case available for another attempt.
   const answer={suspect:s.solution.culprit,weapon:s.solution.weapon[s.solution.culprit],place:s.solution.place[s.solution.culprit]};
   for(const [type,value]of Object.entries({...answer,suspect:(answer.suspect+1)%4}))await page.locator(`#solo-accuse-form [name="${type}"]`).selectOption(String(value));
   await page.getByRole('button',{name:'Esitä syytös',exact:true}).tap();assert.equal(await page.locator('.solo-screen').count(),1);assert.match(await page.locator('.warning').innerText(),/Syytös ei sovi/);
   for(const [type,value]of Object.entries(answer))await page.locator(`#solo-accuse-form [name="${type}"]`).selectOption(String(value));
   await page.getByRole('button',{name:'Esitä syytös',exact:true}).tap();assert.equal(await page.locator('.solo-ending').count(),1);
   assert.equal(await page.locator('.solo-testimony-solution').count(),1);
   await page.reload();assert.equal(await page.locator('.solo-ending').count(),1);
   assert.equal(await page.evaluate(()=>localStorage.getItem('murha-save-v1')),stored,'solo overwrote multiplayer save');
   await page.getByRole('button',{name:'Uusi yksinpelitapaus',exact:true}).tap();
   await page.getByRole('button',{name:'Näytä ratkaisu ja päätä tapaus',exact:true}).tap();
   await page.getByRole('button',{name:'Jatka päättelyä',exact:true}).tap();assert.equal(await page.locator('.solo-screen').count(),1);
   await page.getByRole('button',{name:'Näytä ratkaisu ja päätä tapaus',exact:true}).tap();await page.getByRole('button',{name:'Näytä ratkaisu',exact:true}).tap();assert.equal(await page.locator('.solo-ending').count(),1);
   // Independent mode switching preserves both saves.
   await page.getByRole('button',{name:'Valitse pelitila',exact:true}).first().tap();
   await page.locator('[data-action="setup-mode"][data-value="multi"]').tap();await page.getByRole('button',{name:'Jatka moninpeliä',exact:true}).tap();assert.match(await page.locator('h1').innerText(),/Jouko/);
   await page.getByRole('button',{name:'Valitse pelitila',exact:true}).tap();await page.locator('[data-action="setup-mode"][data-value="solo"]').tap();await page.getByRole('button',{name:'Jatka yksinpeliä',exact:true}).tap();assert.equal(await page.locator('.solo-ending').count(),1);
   if(name==='Chromium'){
    await page.evaluate(async()=>{await navigator.serviceWorker.ready});await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    await context.setOffline(true);await page.reload();assert.equal(await page.locator('.solo-ending').count(),1);await context.setOffline(false);
   }
   assert.deepEqual(errors,[]);await context.close();await browser.close();browser=null;
   console.log(name+': solo setup, notes, clues, hint, save/resume, retries, win, surrender, separate multiplayer save and 9 responsive sizes passed.');
  }
 }finally{if(browser)await browser.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
