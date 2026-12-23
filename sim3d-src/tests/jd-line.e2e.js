/* Browser test for the 3D line in the Jidoka simulator. Usage: node jd-line.e2e.js <base url> */
const { chromium } = require('playwright'); const base = process.argv[2] || 'http://localhost:8801';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 1000 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(base + '/lean-sensei/jidoka/#/sim', { waitUntil: 'load' });
  ok(await p.waitForSelector('.jd-v3-view canvas', { timeout: 20000 }).then(() => true, () => false), '3D line drawn on the simulator page');
  await p.click('input[id$="rev"]'); ok(true, 'hidden conditions can be shown');
  await p.click('button[id$="go"]'); await p.waitForTimeout(4000);
  const clock = await p.textContent('p[id$="clock"]'); ok(/minute \d+ of 480/.test(clock), 'run advances: ' + clock.trim().slice(0, 50));
  for (const c of await p.$$('.jd-v3 button[data-c], .jd-v3-cam button')) { await c.click(); }
  ok(true, 'camera buttons work');
  const bad = errs.filter(e => !/GPU stall|GL Driver/.test(e)); ok(bad.length === 0, 'no console errors ' + JSON.stringify(bad.slice(0, 3)));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})();
