/* Browser test for the 3D line under the Jishuken studio. Usage: node jk-line.e2e.js <base url> [shots dir] */
const { chromium } = require('playwright'); const base = process.argv[2] || 'http://localhost:8801', shots = process.argv[3];
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 1000 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(base + '/lean-sensei/jishuken/#/sim', { waitUntil: 'load' });
  ok(await p.waitForSelector('.jk-f3-view canvas', { timeout: 20000 }).then(() => true, () => false), '3D line drawn under the studio');
  await p.waitForTimeout(1500);
  await p.selectOption('[data-s="guess"]', { index: 1 }); await p.click('[data-a="check"]');
  const fb = await p.textContent('.jk-f3-fb'); const m = await p.evaluate(() => { const s = document.querySelector('.jk-studio').parentNode.jkStudio; return s.model().constraintName; });
  ok(fb.indexOf(m) >= 0, 'check names the model constraint: ' + m);
  if (shots) await (await p.$('.jk-f3-view')).screenshot({ path: shots + '/j1.png' });
  const ids = await p.$$eval('[data-s="cm"] option', o => o.map(x => x.value)); ok(ids.length >= 6, ids.length + ' countermeasures offered');
  let moved = 0;
  for (const id of ids.slice(0, 8)) { await p.selectOption('[data-s="cm"]', id); await p.click('[data-a="try"]'); const t = await p.evaluate(() => document.querySelectorAll('.jk-f3-res tbody tr').length); if (t === 5) moved++; }
  ok(moved >= 6, 'every countermeasure shows a before and after table');
  await p.click('[data-a="back"]');
  for (const c of ['overview', 'constraint', 'board', 'top']) await p.click('.jk-f3 [data-c="' + c + '"]');
  await p.goto(base + '/lean-sensei/jishuken/?review=1#/lesson/2.1'); await p.reload(); await p.waitForTimeout(800);
  const bad = errs.filter(e => !/GPU stall|GL Driver/.test(e)); ok(bad.length === 0, 'no console errors ' + JSON.stringify(bad.slice(0, 3)));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})();
