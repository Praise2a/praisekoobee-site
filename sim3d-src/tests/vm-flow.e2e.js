/* Browser test for the 3D flow tab in the value stream mapping studio. Usage: node vm-flow.e2e.js <base url> [shots dir] */
const { chromium } = require('playwright'); const base = process.argv[2] || 'http://localhost:8801', shots = process.argv[3];
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 1000 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(base + '/lean-sensei/value-stream-mapping/#/sim', { waitUntil: 'load' });
  await p.waitForSelector('.vm-tab', { timeout: 20000 });
  await p.click('.vm-tab:has-text("3D flow")');
  ok(await p.waitForSelector('.vm-f3-view canvas', { timeout: 20000 }).then(() => true, () => false), '3D flow tab draws the stream');
  await p.selectOption('[data-s="guess"]', { index: 1 }); await p.click('[data-a="runA"]'); await p.waitForTimeout(3000);
  if (shots) await (await p.$('.vm-f3-view')).screenshot({ path: shots + '/v1.png' });
  await p.evaluate(() => document.querySelector('.vm-tabs #' + document.querySelector('.vm-tabs').querySelector('[id$="pflow"]').id).flow3d.finish());
  const fb = await p.textContent('.vm-f3-fb'); ok(/You guessed/.test(fb) && /Lead time/.test(fb), 'feedback compares the guess and quotes the lead time');
  for (const fix of ['pull', 'push', 'nobreak', 'novar']) {
    await p.selectOption('[data-s="fix"]', fix); await p.click('[data-a="runB"]'); await p.waitForTimeout(300);
    await p.evaluate(() => document.querySelector('[id$="pflow"]').flow3d.finish());
    ok(await p.locator('.vm-f3-res thead th').count() === 3, fix + ': results table compares both runs');
  }
  for (const c of ['overview', 'left', 'right', 'customer', 'top']) await p.click('.vm-f3 [data-c="' + c + '"]');
  await p.click('.vm-tab:has-text("Simulation")'); ok(await p.locator('.vm-sim').count() === 1, 'Simulation tab still works');
  const bad = errs.filter(e => !/GPU stall|GL Driver/.test(e)); ok(bad.length === 0, 'no console errors ' + JSON.stringify(bad.slice(0, 3)));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})();
