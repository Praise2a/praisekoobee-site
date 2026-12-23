/* Browser test for the Kanban signals tab. Usage: node pk-sig.e2e.js <base url> [screenshot dir] */
const { chromium } = require('playwright'); const base = process.argv[2] || 'http://localhost:8801', shots = process.argv[3];
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(base + '/lean-sensei/pull-kanban-and-heijunka/#/sim', { waitUntil: 'load' });
  await p.waitForSelector('.pk-plant-host .pk-view canvas'); ok(true, '3D plant tab drawn');
  const order = await p.evaluate(() => { const v = document.querySelector('.pk-plant-host .pk-view'), c = document.querySelector('.pk-plant-host .pk-chart'); return v.getBoundingClientRect().top < c.getBoundingClientRect().top; });
  ok(order, 'on the 3D plant tab the plant sits above the chart');
  const top = await p.evaluate(() => document.querySelector('.pk-plant-host .pk-view').getBoundingClientRect().top); ok(top < 760, 'plant starts on the first screen (top ' + Math.round(top) + 'px)');
  await p.click('[data-tab="signals"]'); await p.waitForSelector('.pk-sigs .pk-view canvas'); ok(true, 'signals tab drawn');
  const ids = ['kanban', 'triangle', 'twobin', 'supplier', 'ekanban', 'fifo', 'conwip'];
  const api = (f, a) => p.evaluate(f, a);
  for (const id of ids) {
    await p.click('[data-t="' + id + '"]');
    for (const brk of [false, true]) {
      if (brk) await p.click('[data-a="break"]');
      await p.waitForTimeout(200); await api(() => document.querySelector('.pk-sig-host').pkSig.finish());
      await p.waitForFunction(() => document.querySelector('.pk-sig-host').pkSig.state().finished, null, { timeout: 90000 });
      const r = await api((id) => { const a = document.querySelector('.pk-sig-host').pkSig.state(), m = JD.pk.sig.trace(a.tr.o, id, a.tr.broken); return { fill: a.tr.result.fill, model: m.result.fill, fb: document.querySelector('.pk-sig-host .pk-fb').textContent, broken: a.tr.broken }; }, id);
      ok(Math.abs(r.fill - r.model) < 1e-9 && r.broken === brk && r.fb.length > 40, id + (brk ? ' broken' : ' designed') + ': run equals the model, feedback written (fill ' + r.fill.toFixed(1) + ')');
      if (shots) { await p.evaluate(() => document.querySelector('.pk-sig-host').pkSig.seek(60)); await p.waitForTimeout(700); await p.locator('.pk-sigs .pk-view').screenshot({ path: shots + '/' + id + (brk ? '-broken' : '') + '.png' }); }
    }
    ok((await p.$$('.pk-sig-host .pk-cmp tbody tr')).length === 2, id + ': compare table has both runs');
    await p.click('[data-a="break"]'); /* back to designed */
  }
  for (const c of ['store', 'customer', 'top', 'signal', 'overview']) await p.click('.pk-sig-host .pk-cam [data-c="' + c + '"]');
  await p.click('[data-tab="sizer"]'); await p.waitForTimeout(400); await p.click('[data-tab="signals"]'); await p.waitForSelector('.pk-sigs .pk-view canvas');
  ok((await p.$$('.pk-sigs .pk-view canvas')).length === 1, 'one canvas after switching tabs');
  const bad = errs.filter(e => !/GPU stall|GL Driver/.test(e)); ok(bad.length === 0, 'no console errors ' + JSON.stringify(bad.slice(0, 3)));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})();
