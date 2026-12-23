/* node pk-sig.shots.js <base url> <dir> : one screenshot per signal at a moment when a signal is in flight */
const { chromium } = require('playwright'); const base = process.argv[2], dir = process.argv[3];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  await p.goto(base + '/lean-sensei/pull-kanban-and-heijunka/#/sim', { waitUntil: 'load' }); await p.waitForSelector('.pk-plant-host .pk-view canvas');
  await p.click('[data-tab="signals"]'); await p.waitForSelector('.pk-sigs .pk-view canvas');
  await p.screenshot({ path: dir + '/page.png' });
  for (const id of ['kanban', 'triangle', 'twobin', 'supplier', 'ekanban', 'fifo', 'conwip']) for (const brk of [false, true]) {
    await p.click('[data-t="' + id + '"]'); if (brk) await p.click('[data-a="break"]'); await p.click('[data-a="run"]'); /* pause if auto running */
    await p.evaluate(() => document.querySelector('.pk-sig-host').pkSig.run(false));
    const idx = await p.evaluate((brk) => { const s = document.querySelector('.pk-sig-host').pkSig.state().tr.steps; for (let i = 20; i < s.length; i++) { const e = s[i].ev; if (e.signal && e.withdraw && (!brk || e.bypass || s[i].over > 0 || s[i].short > 0)) return i; } for (let i = 20; i < s.length; i++) if (s[i].ev.signal) return i; return 30; }, brk);
    await p.evaluate((i) => document.querySelector('.pk-sig-host').pkSig.seek(i - 0.2), idx); await p.waitForTimeout(500);
    await p.evaluate((i) => document.querySelector('.pk-sig-host').pkSig.seek(i + 0.1), idx); await p.waitForTimeout(250);
    await p.evaluate(() => { window.__pkFreeze = true; }); await p.locator('.pk-sig-host .pk-cam [data-c="signal"]').click();
    await p.evaluate((n) => { const v = document.querySelector('.pk-sig-host').pkSig.view; for (let k = 0; k < n; k++) v.render(0.05); }, +(process.argv[4] || 8));
    await p.evaluate(() => { window.__pkFreeze = true; });
    await p.locator('.pk-sigs .pk-view').screenshot({ path: dir + '/' + id + (brk ? '-broken' : '') + '.png' });
    await p.evaluate(() => { window.__pkFreeze = false; }); if (brk) await p.click('[data-a="break"]');
  }
  await b.close();
})();
