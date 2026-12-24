/* Loads the built page in jsdom, visits every route, presses buttons, and reports script errors. Needs jsdom (npm i jsdom in a tools folder; pass NODE_PATH). */
const path = require('path'), fs = require('fs'), { JSDOM, ResourceLoader, VirtualConsole } = require('jsdom');
const SITE = path.join(__dirname, '..', '..', 'praisekoobee-github-pages');
class Loader extends ResourceLoader { fetch(url, opts) { const u = new URL(url); if (u.hostname !== 'praisekoobee.com') return Promise.resolve(Buffer.from('')); let p = path.join(SITE, decodeURIComponent(u.pathname)); if (p.endsWith('/')) p += 'index.html'; return fs.promises.readFile(p).catch(() => Buffer.from('')); } }
async function open(hash, search) {
  const errors = [], vc = new VirtualConsole(); vc.on('jsdomError', e => errors.push('jsdom: ' + (e.message || e))); vc.on('error', e => errors.push('console.error: ' + e)); 
  const html = fs.readFileSync(path.join(SITE, 'lean-sensei/total-productive-maintenance/index.html'), 'utf8');
  const dom = new JSDOM(html, { url: 'https://praisekoobee.com/lean-sensei/total-productive-maintenance/' + (search || '') + (hash || ''), runScripts: 'dangerously', resources: new Loader(), pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) { w.confirm = () => true; w.prompt = () => 'Test scenario'; w.print = () => {}; w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = function () {}; w.URL.createObjectURL = () => 'blob:x'; w.URL.revokeObjectURL = () => {}; w.HTMLCanvasElement.prototype.getContext = () => null; w.addEventListener('error', e => errors.push('window: ' + e.message)); } });
  await new Promise(r => dom.window.addEventListener('load', r)); await new Promise(r => setTimeout(r, 50));
  return { dom, w: dom.window, d: dom.window.document, errors };
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
module.exports = { open, sleep };
if (require.main === module) (async () => {
  const P = await open('#/', '?review=1'); const { w, d, errors } = P, main = () => d.getElementById('jd-main');
  async function go(h) { w.location.hash = h; await sleep(30); const t = main().textContent; if (/Something went wrong/.test(t)) errors.push(h + ': ' + t.slice(0, 300)); return main(); }
  const routes = ['#/', '#/level/1', '#/tools', '#/activities', '#/activity/1', '#/assess/1', '#/capstone', '#/sim', '#/tool/results'];
  const JD = w.JD; for (let n = 1; n <= JD.ui.NL; n++) { routes.push('#/level/' + n); JD.content.levels[n].lessons.forEach(l => routes.push('#/lesson/' + l.id)); routes.push('#/assess/' + n); }
  for (let a = 1; a <= JD.ui.NA; a++) routes.push('#/activity/' + a);
  JD.tools.list.forEach(t => routes.push('#/tool/' + t[0])); JD.tpl.order.forEach(id => routes.push('#/tool/templates/' + id)); 'ABCDEFG'.split('').forEach(m => routes.push('#/sim/' + m));
  for (const r of routes) { await go(r); await sleep(r.indexOf('#/sim') === 0 ? 120 : 10); }
  /* press every visible button once on a few heavy pages */
  for (const r of ['#/sim/A', '#/sim/B', '#/sim/C', '#/sim/D', '#/sim/E', '#/sim/F', '#/sim/G', '#/tool/calc', '#/tool/pillars', '#/tool/planner', '#/tool/fa', '#/tool/crit', '#/tool/pmopt', '#/tool/skills', '#/tool/audit', '#/tool/deploy', '#/tool/results', '#/activity/13']) {
    await go(r); await sleep(80); const btns = Array.from(main().querySelectorAll('button')); let n = 0;
    for (const b of btns) { if (!b.isConnected || b.disabled || /Delete|Reset all|Remove|full screen/i.test(b.textContent + (b.getAttribute('aria-label') || ''))) continue; try { b.click(); n++; } catch (e) { errors.push(r + ' click ' + b.textContent + ': ' + e.message); } await sleep(5); }
    main().querySelectorAll('input[type=checkbox]').forEach(c => { c.click(); });
    main().querySelectorAll('input[type=radio]').forEach(c => { c.click(); });
    await sleep(60); console.log('clicked', n, 'buttons on', r);
  }
  console.log(errors.length ? 'ERRORS\n' + [...new Set(errors)].join('\n') : 'no errors', 'routes', routes.length);
  w.close(); process.exit(0);
})();
