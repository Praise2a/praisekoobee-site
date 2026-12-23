/* Browser test for the 3D line in the line balancing simulator. Usage: node lb-line.e2e.js <base url> */
const { chromium } = require('playwright'); const base = process.argv[2] || 'http://localhost:8801';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(base + '/lean-sensei/line-balancing/#/sim', { waitUntil: 'load' });
  await p.waitForSelector('.lb-l3-view canvas'); ok(true, '3D line drawn on the free simulator');
  const L = () => p.evaluate(() => { const h = document.querySelector('.lb-line3d').line3d.state(); return { res: h.res, order: h.tr && h.tr.order, ui: h.ui, un: h.model.unassigned.length, loads: h.model.stations.map(s => s.load) }; });
  let s = await L(); ok(s.res === null && s.un === 10, 'empty layout: no run possible, 10 tasks in the tray');
  /* pick a task in 3D, move it by clicking a station pad */
  await p.evaluate(() => { const v = document.querySelector('.lb-line3d').line3d.view; v._pick({ type: 'task', id: 'A' }); });
  ok(await p.evaluate(() => document.querySelector('.lb-sim').lbSim.getState().sel === 'A'), 'clicking a block selects task A');
  await p.evaluate(() => { document.querySelector('.lb-line3d').line3d.view._pick({ type: 'station', no: 1 }); });
  ok(await p.evaluate(() => document.querySelector('.lb-sim').lbSim.getState().assign.A === 1), 'clicking a station pad moves it there');
  /* a full layout */
  await p.evaluate(() => { const el = document.querySelector('.lb-sim'), st = el.lbSim.getState(); st.assign = { A: 1, B: 1, C: 2, D: 2, E: 3, F: 3, G: 4, H: 4, I: 5, J: 5 }; st.stations = 5; el.lbSim.render(); });
  s = await L(); ok(s.res && s.res.maxT === 10 && Math.abs(s.res.thr - 0.1) < 1e-9, 'slowest station 10 min, output 0.1 per min (6 per hour)');
  await p.selectOption('[data-s="guess"]', '2');
  await p.evaluate(() => document.querySelector('.lb-line3d').line3d.finish()); await p.waitForFunction(() => document.querySelector('.lb-line3d').line3d.state().ui.finished, null, { timeout: 60000 });
  const fb = await p.textContent('.lb-l3-fb'); ok(/guessed station 2: right/.test(fb), 'feedback marks the right guess: ' + fb.slice(0, 80));
  /* variability lowers the modelled output */
  await p.selectOption('[data-s="cv"]', '0.25'); s = await L(); ok(s.res.thr < 0.1, 'with variation output is lower (' + (s.res.thr * 60).toFixed(2) + ' per hour)');
  /* a layout that is unbalanced shows a pile in front of the slow station: queue length at the slowest station at some time > 2 */
  await p.selectOption('[data-s="cv"]', '0');
  await p.evaluate(() => { const el = document.querySelector('.lb-sim'), st = el.lbSim.getState(); st.assign = { A: 1, B: 1, C: 2, D: 2, E: 3, F: 3, G: 4, H: 4, I: 5, J: 5 }; el.lbSim.render(); });
  const q = await p.evaluate(() => { const h = document.querySelector('.lb-line3d').line3d.state(), tr = h.tr, k = 0; let mx = 0; for (let t = 0; t < h.res.end; t += 3) { let c = 0; for (let n = 0; n < tr.N; n++) if (tr.D[n][0] <= t && tr.S[n][1] > t) c++; mx = Math.max(mx, c); } return mx; });
  ok(q >= 3, 'queue builds in front of station 2 when station 1 is faster (max ' + q + ' waiting)');
  for (const c of ['line', 'bars', 'top', 'overview']) await p.click('.lb-l3-cam [data-c="' + c + '"]');
  /* lesson embeds */
  await p.goto(base + '/lean-sensei/line-balancing/?review=1#/lesson/4.1'); await p.reload(); await p.waitForSelector('.lb-l3-view canvas'); ok(true, 'lesson 4.1 shows the 3D line');
  await p.goto(base + '/lean-sensei/line-balancing/?review=1#/lesson/1.5'); await p.reload(); await p.waitForSelector('.lb-l3-view canvas'); ok(true, 'lesson 1.5 shows the 3D line');
  const bad = errs.filter(e => !/GPU stall|GL Driver/.test(e)); ok(bad.length === 0, 'no console errors ' + JSON.stringify(bad.slice(0, 3)));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})();
