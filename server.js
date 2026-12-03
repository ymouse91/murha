const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const root = __dirname;
const port = Number(process.env.PORT || 8879);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
http.createServer((req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch { res.writeHead(400); return res.end(); }
  if (pathname === '/__murha_health') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify({ app: 'murha', root, pid: process.pid }));
  }
  if (pathname === '/') pathname = '/index.html';
  const filename = path.resolve(root, '.' + pathname);
  if (!filename.startsWith(root + path.sep) || !['.html', '.js', '.css', '.svg', '.png', '.webmanifest'].includes(path.extname(filename)) || pathname.startsWith('/test/')) { res.writeHead(404); return res.end('Ei löytynyt'); }
  fs.readFile(filename, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Ei löytynyt'); }
    res.writeHead(200, { 'Content-Type': types[path.extname(filename)] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' }); res.end(data);
  });
}).listen(port, '0.0.0.0', () => {
  console.log('Murha! http://localhost:' + port);
  for (const addresses of Object.values(os.networkInterfaces())) for (const address of addresses || []) {
    if (address.family === 'IPv4' && !address.internal && !address.address.startsWith('169.254.')) console.log('Kotiverkko: http://' + address.address + ':' + port);
  }
});
