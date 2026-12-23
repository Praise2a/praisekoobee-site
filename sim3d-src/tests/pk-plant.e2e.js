/* Browser test for the 3D plant tab. Usage: node pk-plant.e2e.js <base url>  (needs playwright and a served copy of the site) */
const { chromium } = require('playwright'); const base = process.argv[2] || 'http://localhost:8801';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(base + '/lean-sensei/pull-kanban-and-heijunka/#/sim', { waitUntil: 'load' });
  await p.waitForSelector('.pk-view canvas'); ok(true, 'canvas drawn on the simulator page');
  const api = (f, a) => p.evaluate(f, a);
  const run = async () => {
    await api(() => document.querySelector('.pk-plant-host').pkPlant.finish());
    await p.waitForFunction(() => document.querySelector('.pk-plant-host').pkPlant.state().finished, null, { timeout: 60000 });
    return api(() => { const a = document.querySelector('.pk-plant-host').pkPlant.state(), r = JD.pk.compare(a.tr.o); return { res: a.tr.result, mode: a.tr.mode, model: r[a.tr.mode], done: a.ui.done, fb: document.querySelector('.pk-fb').textContent }; });
  };
  let r = await run();
  ok(r.mode === 'push' && Math.abs(r.res.avg - r.model.avg) < 1e-9 && Math.abs(r.res.fill - r.model.fill) < 1e-9, 'push run equals the model (avg ' + r.res.avg.toFixed(1) + ', fill ' + r.res.fill.toFixed(1) + ')');
  ok(r.done.push, 'step 1 ticked'); ok(/Push finished/.test(r.fb), 'feedback written');
  await p.click('[data-m="pull"]'); await p.click('[data-a="size"]'); r = await run();
  ok(r.mode === 'pull' && Math.abs(r.res.avg - r.model.avg) < 1e-9 && Math.abs(r.res.fill - r.model.fill) < 1e-9, 'pull run equals the model (avg ' + r.res.avg.toFixed(1) + ', fill ' + r.res.fill.toFixed(1) + ')');
  ok(r.done.pull, 'step 2 ticked'); ok(!r.done.tight, 'step 3 not yet');
  for (let i = 0; i < 3; i++) { await p.click('[data-a="less"]'); r = await run(); }
  ok(r.done.tight, 'step 3 ticked after removing cards (fill ' + r.res.fill.toFixed(1) + '%)'); ok(/below the 95% goal/.test(r.fb), 'feedback says the goal is missed');
  for (const c of ['rack', 'board', 'customer', 'top', 'overview']) await p.click('.pk-cam [data-c="' + c + '"]');
  await p.click('.pk-cam [data-n="l"]'); ok(true, 'camera presets and turn buttons work');
  await p.click('[data-tab="sizer"]'); await p.waitForTimeout(500); await p.click('[data-tab="plant"]'); await p.waitForSelector('.pk-view canvas');
  ok((await p.$$('.pk-view canvas')).length === 1, 'one canvas after switching tabs');
  await p.click('[data-tab="pushpull"]'); ok((await p.textContent('.sw-pane')).includes('Results over 120 periods'), 'Push against pull tab still shows results');
  const bad = errs.filter(e => !/GPU stall|GL Driver/.test(e)); ok(bad.length === 0, 'no console errors ' + JSON.stringify(bad.slice(0, 3)));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})();
