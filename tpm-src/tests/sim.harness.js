/* Drives the simulator through the page: run, step, reset, save, export and compare. */
const { open, sleep } = require('./page.harness.js');
(async () => {
  const P = await open('#/sim/A', '?review=1'); const { w, d, errors } = P, JD = w.JD, main = () => d.getElementById('jd-main'); let fails = 0, exported = 0;
  w.URL.createObjectURL = () => { exported++; return 'blob:x'; };
  const fail = m => { fails++; console.log('FAIL', m); }, btn = re => Array.from(main().querySelectorAll('button')).find(b => re.test(b.textContent) && !b.disabled);
  await sleep(300); const kpi = () => (main().querySelector('.tp-kpi, .jd-kpis, [data-kpi]') || main()).textContent.replace(/\s+/g, ' ');
  const oee = () => (main().textContent.replace(/\s+/g, ' ').match(/OEE.{0,40}/) || [''])[0]; console.log('OEE before', oee()); const before = kpi(); btn(/Run to the End/).click(); await sleep(1500); const after = kpi();
  if (before === after) fail('dashboard did not change after a run'); console.log('OEE after', oee(), '| day', (main().textContent.match(/[Dd]ay \d+/) || [''])[0]); console.log('after run:', after.slice(0, 200));
  btn(/Save Scenario/).click(); await sleep(20); if (JD.store.scenarios().length < 1) fail('scenario not saved');
  btn(/Export Results/).click(); await sleep(20); if (!exported) fail('export did not create a file');
  btn(/Reset Simulation/).click(); await sleep(100); console.log('after reset:', kpi().slice(0, 120));
  btn(/Step One Day/).click(); await sleep(200);
  w.location.hash = '#/sim/F'; await sleep(300); const cs = btn(/Compare Strategies/); if (!cs) fail('no Compare Strategies button'); else { cs.click(); await sleep(3000); const t = main().textContent; ['Reactive', 'Preventive', 'Predictive', 'Condition-based', 'TPM integrated'].forEach(k => { if (t.indexOf(k) < 0) fail('strategy missing ' + k); }); }
  w.location.hash = '#/sim/G'; await sleep(2500); if (!/Before|before/.test(main().textContent)) fail('mode G has no before view');
  const errs = [...new Set(errors)].filter(e => !/navigation/.test(e)); if (errs.length) { console.log(errs.join('\n')); fails += errs.length; }
  console.log(fails ? fails + ' FAILURES' : 'SIM UI PASSED', 'exports', exported, 'scenarios', JD.store.scenarios().length); process.exit(fails ? 1 : 0);
})();
