const { open, sleep } = require('./page.harness.js');
(async () => {
  const P = await open('#/', '?review=1'); const { w, d, errors } = P, main = () => d.getElementById('jd-main'), JD = w.JD, bad = [];
  const routes = []; for (let n = 1; n <= 10; n++) JD.content.levels[n].lessons.forEach(l => routes.push('#/lesson/' + l.id));
  for (let a = 1; a <= 20; a++) routes.push('#/activity/' + a); 'ABCDEFG'.split('').forEach(m => routes.push('#/sim/' + m));
  for (const r of routes) { w.location.hash = r; await sleep(r.startsWith('#/sim') ? 250 : 40); const t = main().textContent;
    const m = t.match(/Missing figure \w+|Unknown block \w+|Unknown widget|Unknown activity|Something went wrong[^.]*|could not load|undefined|NaN|\[object Object\]/g); if (m) bad.push(r + ': ' + [...new Set(m)].join(', '));
    if (r.startsWith('#/sim')) { const on = main().querySelector('[aria-pressed="true"], .solid[data-mode], [aria-current]'); console.log(r, on ? on.textContent.slice(0, 40) : '-', '|', (main().querySelector('.tp-panel, #tp-panel h4, section.jd-box h4') || {}).textContent); } }
  console.log(bad.join('\n') || 'no bad text'); console.log('errors', errors); process.exit(0);
})();
