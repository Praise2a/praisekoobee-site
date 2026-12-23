/* Browser test for the 3D bay in the eight wastes simulator. Usage: node wf-bay.e2e.js <base url> */
const { chromium } = require('playwright'); const base = process.argv[2] || 'http://localhost:8801';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(base + '/lean-sensei/eight-wastes-and-flow/#/sim', { waitUntil: 'load' });
  await p.waitForSelector('.wf-b3-view canvas'); ok(true, '3D bay drawn on the free simulator');
  const go = async (w) => { await p.evaluate((w2) => { const h = document.querySelector('.wf-bay3d').bay3d; h.start(w2); h.finish(); }, w); await p.waitForFunction((w2) => { const s = document.querySelector('.wf-bay3d').bay3d.state(); return (w2 === 'A' ? s.A : s.B).done; }, w, { timeout: 60000 }); };
  await p.fill('[data-s="guess"]', '3');
  await go('A');
  const a = await p.evaluate(() => { const s = document.querySelector('.wf-bay3d').bay3d.state(), m = s.A.sim.metrics(), m2 = JD.sim.create(s.A.cfg).run().metrics(); return { lt: m.leadTime, lt2: m2.leadTime, tp: m.throughput, fb: document.querySelector('.wf-b3-fb').textContent }; });
  ok(Math.abs(a.lt - a.lt2) < 1e-9, 'live-stepped run equals a straight run of the model (lead time ' + a.lt.toFixed(1) + ' h)'); ok(/You guessed 3\.0 h/.test(a.fb) && /Little/.test(a.fb), 'feedback has the guess and Little\'s Law');
  await p.selectOption('[data-s="fix"]', 'cap60'); await go('B');
  const r = await p.evaluate(() => { const s = document.querySelector('.wf-bay3d').bay3d.state(); return { a: s.A.sim.metrics(), b: s.B.sim.metrics(), tbl: document.querySelector('.wf-b3-res').textContent }; });
  ok(r.b.leadTime < r.a.leadTime / 3, 'a cap of 60 cuts the wait (' + r.a.leadTime.toFixed(1) + ' h to ' + r.b.leadTime.toFixed(1) + ' h)'); ok(Math.abs(r.b.throughput - r.a.throughput) < 0.05 * r.a.throughput, 'output holds (' + r.a.throughput.toFixed(1) + ' to ' + r.b.throughput.toFixed(1) + ' per h)'); ok(/Run B/.test(r.tbl), 'comparison table shown');
  for (const c of ['bay', 'booth', 'release', 'top', 'overview']) await p.click('.wf-b3 [data-c="' + c + '"]');
  await p.goto(base + '/lean-sensei/eight-wastes-and-flow/?review=1#/lesson/4.1'); await p.reload();
  ok(await p.waitForSelector('.wf-b3-view canvas', { timeout: 8000 }).then(() => true, () => false), 'lesson 4.1 shows the 3D bay');
  const bad = errs.filter(e => !/GPU stall|GL Driver/.test(e)); ok(bad.length === 0, 'no console errors ' + JSON.stringify(bad.slice(0, 3)));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})();
