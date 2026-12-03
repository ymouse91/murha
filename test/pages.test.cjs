const {chromium}=require('C:/Users/jouko/Documents/codex-tools/node_modules/playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../_site');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml'};
(async()=>{
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://127.0.0.1');if(!url.pathname.startsWith('/murha/')){res.writeHead(404);return res.end()}
  const relative=decodeURIComponent(url.pathname.slice('/murha/'.length))||'index.html',file=path.resolve(root,relative);
  if(!file.startsWith(root+path.sep)){res.writeHead(404);return res.end()}
  fs.readFile(file,(err,body)=>{if(err){res.writeHead(404);return res.end()}res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(body)});
 });
 let browser;
 try{
  await new Promise(ok=>server.listen(8886,'127.0.0.1',ok));browser=await chromium.launch({headless:true});const context=await browser.newContext(),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const failed=[];page.on('response',r=>{if(r.status()>=400)failed.push(r.url())});
  await page.goto('http://127.0.0.1:8886/murha/');
  await page.locator('[data-action="setup-mode"][data-value="solo"]').click();await page.locator('#theme-choice').selectOption('taloyhtio');await page.getByRole('button',{name:'Uusi yksinpelitapaus',exact:true}).click();
  assert.equal(await page.locator('.game-heading h1').innerText(),'Taloyhtiön viimeinen kokous');
  const sw=await page.evaluate(async()=>{const r=await navigator.serviceWorker.ready;return {scope:r.scope,files:await caches.keys()}});assert.equal(sw.scope,'http://127.0.0.1:8886/murha/');assert.ok(sw.files.includes('murha-v15'));
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);await context.setOffline(true);await page.reload();assert.equal(await page.locator('.game-heading h1').innerText(),'Taloyhtiön viimeinen kokous');
  assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);await browser.close();browser=null;console.log('Pages package: /murha/ subpath, assets, themed solo game, service-worker scope and offline reload passed.');
 }finally{if(browser)await browser.close();await new Promise(ok=>server.close(ok))}
})().catch(e=>{console.error(e);process.exitCode=1});

