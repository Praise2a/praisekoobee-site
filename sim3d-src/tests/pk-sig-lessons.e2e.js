/* node pk-sig-lessons.e2e.js <base url> : the Kanban signals tab appears inside lessons 3.3 and 6.2 */
const { chromium } = require('playwright'); const base = process.argv[2] || 'http://localhost:8801'; let fails = 0;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  for (const id of ['3.3', '6.2']) {
    await p.goto(base + '/lean-sensei/pull-kanban-and-heijunka/?review=1#/lesson/' + id, { waitUntil: 'load' });
    const ok = await p.waitForSelector('.pk-sigs .pk-view canvas', { timeout: 20000 }).then(() => true, () => false);
    console.log((ok ? 'ok   ' : 'FAIL ') + 'lesson ' + id + ' shows the signals plant'); if (!ok) fails++;
  }
  console.log(errs.length ? 'errors ' + errs.slice(0, 3) : 'no page errors'); await b.close(); process.exit(fails || errs.length ? 1 : 0);
})();
