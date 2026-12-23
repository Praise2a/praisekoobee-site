/* Browser test for the 3D week in the OEE simulator. Usage: node oee-week.e2e.js <base url> */
const { chromium } = require('playwright'); const base = process.argv[2] || 'http://localhost:8801';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(base + '/lean-sensei/oee-ooe-and-teep/#/sim', { waitUntil: 'load' });
  await p.waitForSelector('.oee-w3-view canvas'); ok(true, '3D week drawn on the free simulator');
  const finish = async (which) => { await p.evaluate((w) => { document.querySelector('.oee-week3d').week3d.start(w); document.querySelector('.oee-week3d').week3d.finish(); }, which); await p.waitForFunction((w) => { const s = document.querySelector('.oee-week3d').week3d.state(); return (w === 'A' ? s.A : s.B) && (w === 'A' ? s.A : s.B).done; }, which, { timeout: 60000 }); };
  await p.selectOption('[data-s="guess"]', { index: 1 });
  await finish('A');
  const a = await p.evaluate(() => { const s = document.querySelector('.oee-week3d').week3d.state(), m = JD.sim.create(s.A.cfg).run().metrics(); return { rec: s.A.rec.metrics.OEE, model: m.OEE, fb: document.querySelector('.oee-w3-fb').textContent }; });
  ok(Math.abs(a.rec - a.model) < 1e-9, 'run A equals the model (OEE ' + a.rec.toFixed(1) + '%)'); ok(/You guessed/.test(a.fb), 'feedback compares the guess: ' + a.fb.slice(0, 90));
  ok(await p.isVisible('.oee-w3-fix'), 'fix chooser appears after run A');
  await p.selectOption('[data-s="fix"]', 'mttr'); await finish('B');
  const r = await p.evaluate(() => { const s = document.querySelector('.oee-week3d').week3d.state(); return { a: s.A.rec.metrics, b: s.B.rec.metrics, tbl: document.querySelector('.oee-w3-res').textContent }; });
  ok(r.b.OEE > r.a.OEE, 'shorter repairs raise OEE (' + r.a.OEE.toFixed(1) + ' to ' + r.b.OEE.toFixed(1) + ')'); ok(/Run B/.test(r.tbl), 'comparison table shown');
  await p.selectOption('[data-s="fix"]', 'reclass'); await finish('B');
  const g = await p.evaluate(() => { const s = document.querySelector('.oee-week3d').week3d.state(); return { a: s.A.rec.metrics, b: s.B.rec.metrics }; });
  ok(g.b.OEE > g.a.OEE && Math.abs(g.b.fptH - g.a.fptH) < 1e-6 && Math.abs(g.b.TEEP - g.a.TEEP) < 1e-6, 'reclassifying raises OEE only: fully productive hours and TEEP unchanged');
  for (const c of ['machine', 'board', 'bars', 'top', 'overview']) await p.click('.oee-w3 [data-c="' + c + '"]');
  await p.goto(base + '/lean-sensei/oee-ooe-and-teep/?review=1#/lesson/4.1'); await p.reload();
  const has = await p.waitForSelector('.oee-w3-view canvas', { timeout: 8000 }).then(() => true, () => false); ok(has, 'embedded simulator lesson shows the 3D week');
  const bad = errs.filter(e => !/GPU stall|GL Driver/.test(e)); ok(bad.length === 0, 'no console errors ' + JSON.stringify(bad.slice(0, 3)));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})();
