const {chromium,webkit}=require('C:/Users/jouko/Documents/codex-tools/node_modules/playwright');
const {spawn}=require('node:child_process'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const M=require('../engine.js'),S=require('../solo-engine.js'),root=path.resolve(__dirname,'..'),shots=path.join(__dirname,'screenshots');fs.mkdirSync(shots,{recursive:true});
(async()=>{
 const server=spawn(process.execPath,['server.js'],{cwd:root,env:{...process.env,PORT:'8885'},windowsHide:true});let browser;
 try{
  await new Promise((ok,no)=>{server.stdout.once('data',ok);server.once('error',no)});
  for(const [engine,launcher]of [['Chromium',chromium],['WebKit',webkit]]){
   browser=await launcher.launch({headless:true});const context=await browser.newContext({viewport:{width:1180,height:820},isMobile:true,hasTouch:true,deviceScaleFactor:1}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:8885');
   for(const t of M.THEMES){
    const c=M.forTheme(t.id);
    await page.evaluate(()=>{localStorage.removeItem('murha-save-v1');localStorage.removeItem('murha-solo-v1');localStorage.setItem('murha-active-mode','menu')});await page.reload();
    await page.locator('[data-action="setup-mode"][data-value="solo"]').tap();await page.locator('#theme-choice').selectOption(t.id);
    assert.match(await page.locator('.theme-teaser').innerText(),new RegExp(t.summary.slice(0,20)));
    await page.getByRole('button',{name:'Uusi yksinpelitapaus',exact:true}).tap();
    assert.equal(await page.locator('.game-heading h1').innerText(),t.title);
    const solo=JSON.parse(await page.evaluate(()=>localStorage.getItem('murha-solo-v1')));assert.equal(solo.themeId,t.id);
    await page.getByRole('button',{name:'Anna yksi vihje',exact:true}).tap();assert.equal(await page.locator('.solo-hints p').count(),1);
    await page.reload();assert.equal(await page.locator('.game-heading h1').innerText(),t.title);
    await page.locator('.solo-reference summary').tap();assert.equal(await page.locator('.item-traits>span').count(),20);
    for(const [width,height]of [[320,780],[390,844],[768,1024],[820,1180],[834,1194],[1024,1366],[1024,768],[1180,820],[1366,1024]]){
     await page.setViewportSize({width,height});
     const traitOverflow=await page.locator('.item-traits>span').evaluateAll(nodes=>nodes.some(n=>{const r=n.getBoundingClientRect();return r.left<0||r.right>innerWidth}));assert.equal(traitOverflow,false,'clipped traits '+t.id+' '+width);
     // Inspect every tab on narrow screens, all three panels on wide screens.
     for(let g=0;g<3;g++){
      const tab=page.locator(`[data-action="solo-tab"][data-value="${g}"]`);if(await tab.isVisible())await tab.tap();
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow '+t.id+' '+width);
      const clipped=await page.locator('.row-label:visible,.column-label:visible').evaluateAll(labels=>labels.flatMap(label=>{const box=label.getBoundingClientRect();return [...label.querySelectorAll('.grid-name-line')].flatMap(line=>{const range=document.createRange();range.selectNodeContents(line);const r=range.getBoundingClientRect();return r.left<box.left-.6||r.right>box.right+.6||r.top<box.top-.6||r.bottom>box.bottom+.6?[{text:line.textContent,width:r.width,available:box.width}]:[]})}));
      assert.deepEqual(clipped,[],'clipped labels '+engine+' '+t.id+' '+width);
     }
    }
    // Theme choices and custom player names survive selection changes.
    await page.getByRole('button',{name:'Valitse pelitila',exact:true}).tap();await page.locator('[data-action="setup-mode"][data-value="multi"]').tap();
    await page.locator('[name="count"][value="4"]').check();await page.getByLabel('Etsivän 1 nimi',{exact:true}).fill('Jouko');await page.locator('#theme-choice').selectOption(t.id);
    assert.equal(await page.getByLabel('Etsivän 1 nimi',{exact:true}).inputValue(),'Jouko');assert.equal(await page.locator('#name-fields input').count(),4);
    await page.getByRole('button',{name:'Avaa tutkinta',exact:true}).tap();
    const multi=JSON.parse(await page.evaluate(()=>localStorage.getItem('murha-save-v1')));assert.equal(multi.themeId,t.id);
    multi.phase='turn';multi.turn=0;M.read(multi,0,0,'suspect');M.read(multi,0,0,'weapon');
    await page.evaluate(s=>localStorage.setItem('murha-save-v1',JSON.stringify(s)),multi);await page.reload();await page.getByRole('button',{name:'Olen Jouko',exact:true}).tap();await page.waitForTimeout(550);
    assert.equal(await page.locator('.game-heading .eyebrow').innerText(),t.title.toUpperCase());
    await page.locator('.multiplayer-reference summary').tap();const reference=await page.locator('.multiplayer-reference').innerText();for(const x of [...c.SUSPECTS,...c.WEAPONS,...c.PLACES])assert.ok(reference.includes(x.name));
    await page.locator('.multiplayer-reference summary').tap();
    for(const [width,height]of [[390,844],[820,1180],[1024,768],[1180,820]]){
     await page.setViewportSize({width,height});for(let g=0;g<3;g++){const tab=page.locator(`[data-action="grid-tab"][data-value="${g}"]`);if(await tab.isVisible())await tab.tap();
      const clipped=await page.locator('.row-label:visible,.column-label:visible').evaluateAll(labels=>labels.flatMap(label=>{const box=label.getBoundingClientRect();return [...label.querySelectorAll('.grid-name-line')].filter(line=>{const r=document.createRange();r.selectNodeContents(line);const b=r.getBoundingClientRect();return b.right>box.right+.6||b.left<box.left-.6}).map(x=>x.textContent)}));assert.deepEqual(clipped,[],'multi label clipping '+t.id+' '+width);
     }
     if(engine==='WebKit'&&['taloyhtio','kunta','koivulava'].includes(t.id)&&width===1180)await page.screenshot({path:path.join(shots,`theme-${t.id}-ipad.png`),fullPage:true});
    }
   }
   assert.deepEqual(errors,[]);await context.close();await browser.close();browser=null;console.log(engine+': all 6 themes in both modes; 9 screen sizes, all grid labels measured without clipping, full names, theme persistence and player names passed.');
  }
 }finally{if(browser)await browser.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
