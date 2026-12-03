const { chromium } = require('C:/Users/jouko/Documents/codex-tools/node_modules/playwright');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const M = require('../engine.js');
const root = path.resolve(__dirname, '..');
const shot = path.join(__dirname, 'screenshots');
fs.mkdirSync(shot, { recursive: true });
(async () => {
  const server = spawn(process.execPath, ['server.js'], { cwd: root, env: { ...process.env, PORT: '8880' }, windowsHide: true });
  let browser;
  try {
    await new Promise((resolve, reject) => { server.stdout.once('data', resolve); server.once('error', reject); server.once('exit', code => reject(Error('Server exit ' + code))); });
    browser = await chromium.launch({ headless: true });
    const iconPage = await browser.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1 });
    await iconPage.goto('http://localhost:8880/icons/icon.svg');
    for (const n of [192, 512]) {
      await iconPage.setViewportSize({ width: n, height: n });
      await iconPage.screenshot({ path: path.join(root, 'icons', `icon-${n}.png`), omitBackground: false });
    }
    await iconPage.close();
    const context = await browser.newContext({ viewport: { width: 1440, height: 1050 } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto('http://localhost:8880');
    await page.screenshot({ path: path.join(shot, 'desktop-start.png'), fullPage: true });
    await page.getByLabel('Etsivän 1 nimi', { exact: true }).fill('Jouko');
    await page.getByLabel('Etsivän 2 nimi', { exact: true }).fill('Aino');
    await page.locator('[name="aids"]').check();
    await page.getByRole('button', { name: 'Avaa tutkinta', exact: true }).click();
    assert.match(await page.locator('h1').innerText(), /Jouko/);
    await page.getByRole('button', { name: 'Olen Jouko', exact: true }).click(); await page.waitForTimeout(550);
    await page.locator('[data-action="initial-type"][data-type="suspect"]').click();
    await page.locator('[data-action="initial-type"][data-type="weapon"]').click();
    await page.getByRole('button', { name: 'Katso todisteet', exact: true }).click();
    await page.getByRole('button', { name: 'Peitä tiedot ja jatka', exact: true }).click();
    assert.match(await page.locator('h1').innerText(), /Aino/);
    assert.equal(await page.locator('.evidence-folder').count(), 0);
    await page.getByRole('button', { name: 'Olen Aino', exact: true }).click(); await page.waitForTimeout(550);
    await page.locator('[data-action="initial-folder"][data-value="1"]').click();
    await page.locator('[data-action="initial-type"][data-type="suspect"]').click();
    await page.locator('[data-action="initial-type"][data-type="place"]').click();
    await page.getByRole('button', { name: 'Katso todisteet', exact: true }).click();
    await page.getByRole('button', { name: 'Peitä tiedot ja jatka', exact: true }).click();
    await page.getByRole('button', { name: 'Olen Jouko', exact: true }).click(); await page.waitForTimeout(550);
    const saved = JSON.parse(await page.evaluate(() => localStorage.getItem('murha-save-v1')));
    const k = M.knowledge(saved); let cell = -1;
    k[0].forEach((v, i) => { if (v === true) cell = i; });
    assert.ok(cell >= 0);
    await page.locator(`[data-action="cell"][data-grid="0"][data-cell="${cell}"]`).click();
    await page.locator('[data-action="share"][data-value="true"]').click();
    assert.equal(await page.locator('[data-action="finish-deductions"]').count(), 1);
    await page.locator('[data-action="finish-deductions"]').click();
    await page.locator('[data-action="peek-select"][data-folder="0"][data-type="verdict"]').click();
    await page.locator('[data-action="peek-select"][data-folder="1"][data-type="weapon"]').click();
    await page.getByRole('button', { name: 'Avaa valitut todisteet', exact: true }).click();
    assert.equal(await page.locator('.revealed-card').count(), 2);
    await page.getByRole('button', { name: 'Jatka tutkintaa', exact: true }).click();
    await page.screenshot({ path: path.join(shot, 'desktop-game.png'), fullPage: true });
    await page.locator('[data-action="view"][data-value="notes"]').click();
    await page.getByRole('button', { name: 'Täydennä varmat päätelmät', exact: true }).click();
    await page.locator('#memo').fill('Tutkin seuraavaksi tuomiota.');
    await page.reload();
    assert.equal(await page.locator('#memo').count(), 0);
    assert.match(await page.locator('h1').innerText(), /Jouko/);
    await page.getByRole('button', { name: 'Olen Jouko', exact: true }).click(); await page.waitForTimeout(550);
    await page.locator('[data-action="view"][data-value="notes"]').click();
    assert.equal(await page.locator('#memo').inputValue(), 'Tutkin seuraavaksi tuomiota.');
    await page.getByRole('button', { name: 'Lopeta vuoro', exact: true }).click();
    await page.getByRole('button', { name: 'Olen Aino', exact: true }).click(); await page.waitForTimeout(550);
    await page.locator('[data-action="view"][data-value="evidence"]').click();
    // Jouko's private verdict was not leaked to Aino.
    const latest = JSON.parse(await page.evaluate(() => localStorage.getItem('murha-save-v1')));
    assert.equal(latest.players[1].seen[0].verdict, undefined);
    await page.locator('[data-action="view"][data-value="board"]').click();
    await page.getByRole('button', { name: 'Esitä syytös', exact: true }).click();
    const guilty = latest.folders.findIndex(f => f.verdict === 1), f = latest.folders[guilty];
    for (const [name, value] of Object.entries({ folder: guilty, suspect: f.suspect, weapon: f.weapon, place: f.place })) await page.locator(`#accuse-form select[name="${name}"]`).selectOption(String(value));
    await page.getByRole('button', { name: 'Vahvista lopullinen syytös', exact: true }).click();
    assert.match(await page.locator('h1').innerText(), /Totuus tuli ilmi/);
    assert.match(await page.locator('.ending-lead').innerText(), /Aino/);
    await page.screenshot({ path: path.join(shot, 'desktop-win.png'), fullPage: true });
    // PWA offline reload, including fresh navigation handled by the service worker.
    await page.evaluate(async () => { await navigator.serviceWorker.ready; });
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await context.setOffline(true);
    await page.reload();
    assert.match(await page.locator('h1').innerText(), /Totuus tuli ilmi/);
    await context.setOffline(false);
    // New game on phone width; inspect overflow at small sizes and in every view.
    await page.getByRole('button', { name: 'Vaihda tutkintaryhmää', exact: true }).click();
    for (const width of [375, 390, 768]) {
      await page.setViewportSize({ width, height: 844 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'setup overflow ' + width);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: path.join(shot, 'phone-start.png'), fullPage: true });
    // Deterministic midgame saved fixture for repeatable responsive checks.
    const mobileState = M.create(['Jouko', 'Aino']); mobileState.phase = 'turn';
    M.read(mobileState, 0, 0, 'suspect'); M.read(mobileState, 0, 0, 'weapon');
    await page.evaluate(s => localStorage.setItem('murha-save-v1', JSON.stringify(s)), mobileState);
    await page.reload(); await page.getByRole('button', { name: 'Olen Jouko', exact: true }).click(); await page.waitForTimeout(550);
    for (const width of [320, 375, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      for (const v of ['board', 'evidence', 'notes']) {
        await page.locator(`[data-action="view"][data-value="${v}"]`).click();
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${v} overflow ${width}`);
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('[data-action="view"][data-value="notes"]').click();
    assert.equal(await page.locator('[data-action="deduce"]').count(), 0);
    await page.locator('[data-action="view"][data-value="board"]').click();
    await page.screenshot({ path: path.join(shot, 'phone-game.png'), fullPage: true });
    await page.getByRole('button', { name: 'Peliohjeet', exact: true }).click();
    assert.equal(await page.getByRole('dialog').count(), 1);
    await page.screenshot({ path: path.join(shot, 'phone-help.png'), fullPage: true });
    await page.keyboard.press('Escape');
    assert.equal(await page.getByRole('dialog').count(), 0);
    assert.deepEqual(errors, [], 'Browser errors');
    console.log('Browser checks passed: setup, private handoff, legal share, evidence reveal, notes, save/reload, win, offline, 320–1440 px, dialogs.');
  } finally { if (browser) await browser.close(); server.kill(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
