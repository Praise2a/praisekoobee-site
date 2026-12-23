/* Browser test for the 3D floor tab in the Kaizen studio. Usage: node kz-floor.e2e.js <base url> [shots dir] */
const { chromium } = require('playwright'); const base = process.argv[2] || 'http://localhost:8801', shots = process.argv[3];
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 1000 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(base + '/lean-sensei/kaizen-and-sustainment/#/sim', { waitUntil: 'load' });
  ok(await p.waitForSelector('.kz-f3-view canvas', { timeout: 20000 }).then(() => true, () => false), '3D floor is the first tab of the studio');
  await p.fill('[data-s="guess"]', '100'); await p.click('[data-a="runA"]'); await p.waitForTimeout(6000);
  if (shots) await (await p.$('.kz-f3-view')).screenshot({ path: shots + '/k1.png' });
  await p.evaluate(() => document.querySelector('.kz-f3-host').kzfloor.finish());
  const fb = await p.textContent('.kz-f3-fb'); const m = await p.evaluate(() => { const s = document.querySelector('.kz-studio').parentNode.kzStudio; const st = s.get().sus; return JD.kz.sustain({ before: +st.before, after: +st.after, controls: {} }); });
  ok(fb.indexOf(String(Math.round(m.final))) >= 0 && /You guessed 100/.test(fb), 'feedback quotes the model mean ' + Math.round(m.final) + ' min and the guess');
  for (const fix of ['newspaper', 'twi', 'leader', 'huddles', 'audits', 'auditsC', 'all']) {
    await p.selectOption('[data-s="fix"]', fix); await p.click('[data-a="runB"]'); await p.waitForTimeout(200); await p.evaluate(() => document.querySelector('.kz-f3-host').kzfloor.finish());
    const r = await p.evaluate(() => { const u = document.querySelector('.kz-f3-host').kzfloor.state(); return { a: u.A.final, b: u.B.final }; });
    ok(r.b <= r.a + 1e-9 || fix === 'newspaper', fix + ': ' + r.a.toFixed(0) + ' to ' + r.b.toFixed(0) + ' min');
  }
  for (const c of ['overview', 'bars', 'board', 'top']) await p.click('.kz-f3 [data-c="' + c + '"]');
  await p.click('[data-tab="sust"]'); ok(await p.locator('.sw-svg').count() >= 1, 'Sustainment tab still works');
  const bad = errs.filter(e => !/GPU stall|GL Driver/.test(e)); ok(bad.length === 0, 'no console errors ' + JSON.stringify(bad.slice(0, 3)));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})();
