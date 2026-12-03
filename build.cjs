const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const output = path.join(root, '_site');
// Explicit allowlist: local launchers, logs and QA artifacts never reach Pages.
const assets = [
  'index.html', 'style.css', 'theme.css', 'engine.js', 'themes.js',
  'app.js', 'solo-engine.js', 'solo-ui.js', 'sw.js', 'manifest.webmanifest',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'
];
for (const asset of assets) {
  const source = path.join(root, asset), target = path.join(output, asset);
  if (!fs.statSync(source).isFile()) throw Error('Missing publication asset: ' + asset);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(source, target);
}
fs.writeFileSync(path.join(output, '.nojekyll'), '');
console.log(`GitHub Pages: ${assets.length} assets prepared in _site/`);
