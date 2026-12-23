/* Browser test for the 3D cell tab in the standard work studio. Usage: node sw-cell.e2e.js <base url> */
const { chromium } = require('playwright'); const base = process.argv[2] || 'http://localhost:8801';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 1000 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(base + '/lean-sensei/standard-work/#/sim', { waitUntil: 'load' });
  ok(await p.waitForSelector('.sw-f3-view canvas', { timeout: 20000 }).then(() => true, () => false), '3D cell is the first tab of the studio');
  await p.selectOption('[data-s="guess"]', { index: 1 }); await p.click('[data-a="runA"]'); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('.sw-f3-host').sw3d.finish());
  const fb = await p.textContent('.sw-f3-fb'); const cell = await p.evaluate(() => document.querySelector('.sw-studio').parentNode.swStudio.analyze().cell);
  ok(fb.indexOf(cell.toFixed(2)) >= 0, 'feedback quotes the model cell cycle ' + cell.toFixed(2) + ' min');
  ok(/You guessed/.test(fb), 'feedback compares the guess');
  await p.click('[data-a="runB"]'); await p.waitForTimeout(800); await p.evaluate(() => document.querySelector('.sw-f3-host').sw3d.finish());
  ok(await p.locator('.sw-f3-res thead th').count() === 3, 'result table compares before and after');
  for (const c of ['overview', 'wall', 'operator', 'top']) await p.click('.sw-f3 [data-c="' + c + '"]');
  await p.click('[data-a="keep"]'); ok(await p.locator('[data-tab="process"][aria-selected="true"]').count() === 1, 'keeping the change opens the Process tab');
  await p.goto(base + '/lean-sensei/standard-work/?review=1#/lesson/4.3'); await p.reload();
  ok(await p.waitForSelector('.sw-studio', { timeout: 8000 }).then(() => true, () => false), 'lesson studios still open');
  const bad = errs.filter(e => !/GPU stall|GL Driver/.test(e)); ok(bad.length === 0, 'no console errors ' + JSON.stringify(bad.slice(0, 3)));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})();
