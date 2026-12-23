/* Browser test for the 3D walk-the-shift panel in the 5S simulator. Usage: node fs-walk.e2e.js <base url> [shots dir] */
const { chromium } = require('playwright'); const base = process.argv[2] || 'http://localhost:8801', shots = process.argv[3];
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 1000 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(base + '/lean-sensei/5s-visual-management/#/sim', { waitUntil: 'load' });
  ok(await p.waitForSelector('.fs-f3-view canvas', { timeout: 20000 }).then(() => true, () => false), '3D workstation drawn on the simulator page');
  await p.fill('[data-s="guess"]', '5'); await p.click('[data-a="runA"]'); await p.waitForTimeout(3000);
  if (shots) await (await p.$('.fs-f3-view')).screenshot({ path: shots + '/f1.png' });
  await p.evaluate(() => document.querySelector('.fs-f3-host').fs3d.finish());
  const fb = await p.textContent('.fs-f3-fb'); const m = await p.evaluate(() => document.querySelector('.fs-sim').parentNode.fsSim.metrics());
  ok(fb.indexOf(m.toolMin.toFixed(1)) >= 0 && /You estimated 5\.0/.test(fb), 'feedback quotes the model figure ' + m.toolMin.toFixed(1) + ' min and the guess');
  for (const fix of ['sort', 'order', 'full']) {
    await p.selectOption('[data-s="fix"]', fix); await p.click('[data-a="runB"]'); await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('.fs-f3-host').fs3d.finish());
    const r = await p.evaluate((f) => { const u = document.querySelector('.fs-f3-host').fs3d.state(); return { a: u.A.m.toolMin, b: u.B.m.toolMin }; }, fix);
    ok(r.b <= r.a + 1e-9, fix + ': ' + r.a.toFixed(1) + ' to ' + r.b.toFixed(1) + ' min');
  }
  if (shots) { await p.evaluate(() => document.querySelector('.fs-f3-host').fs3d.run('B')); await p.waitForTimeout(2500); await (await p.$('.fs-f3-view')).screenshot({ path: shots + '/f2.png' }); await p.evaluate(() => document.querySelector('.fs-f3-host').fs3d.finish()); }
  const bm = await p.evaluate(() => document.querySelector('.fs-f3-host').fs3d.state().B.m.toolMin);
  await p.click('[data-a="keep"]'); await p.waitForTimeout(300);
  const m2 = await p.evaluate(() => document.querySelector('.fs-sim').parentNode.fsSim.metrics());
  ok(Math.abs(m2.toolMin - bm) < 1e-9, 'keeping the arrangement puts it in the simulator');
  ok(/no longer applies/.test(await p.textContent('.fs-f3-fb')), 'a changed arrangement clears the last run');
  for (const c of ['overview', 'bench', 'storage', 'top']) await p.click('.fs-f3 [data-c="' + c + '"]');
  await p.goto(base + '/lean-sensei/5s-visual-management/?review=1#/lesson/2.2'); await p.reload();
  ok(await p.waitForSelector('.fs-sim', { timeout: 8000 }).then(() => true, () => false), 'a lesson simulator still opens');
  const bad = errs.filter(e => !/GPU stall|GL Driver/.test(e)); ok(bad.length === 0, 'no console errors ' + JSON.stringify(bad.slice(0, 3)));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})();
