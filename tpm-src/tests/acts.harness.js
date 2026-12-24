/* Completes every activity through the page (correct answers taken from JD.acts), checks that each is recorded,
   checks every lesson for missing figures or widgets, takes one assessment through the UI with the correct answers,
   and submits the capstone with the model answers. Run: NODE_PATH=<tools>/node_modules node tpm-src/tests/acts.harness.js */
const { open, sleep } = require('./page.harness.js');
(async () => {
  const P = await open('#/', '?review=1'); const { w, d, errors } = P, JD = w.JD, main = () => d.getElementById('jd-main'); let fails = 0;
  function fail(m) { fails++; console.log('FAIL', m); }
  async function go(h) { w.location.hash = h; await sleep(40); return main(); }
  /* lessons: no missing pieces */
  if (process.env.SKIPL) {} else for (let n = 1; n <= 10; n++) for (const l of JD.content.levels[n].lessons) {
    const m = await go('#/lesson/' + l.id), t = m.textContent;
    if (/Missing figure|Unknown block|Unknown activity|Unknown widget|undefined|NaN/.test(t)) fail('lesson ' + l.id + ': ' + (t.match(/.{40}(Missing figure|Unknown block|Unknown activity|Unknown widget|undefined|NaN).{40}/) || [''])[0]);
    if (l.case && m.querySelectorAll('h2.jd-h2').length !== 12) fail('case ' + l.id + ' sections ' + m.querySelectorAll('h2.jd-h2').length);
  }
  console.log('lessons checked');
  /* activities */
  { const m = await go('#/activity/13'); const items = [['Saw jams', 1530], ['Stand bearings', 1960], ['Conveyor', 610], ['Gearbox', 1180], ['Motor', 380], ['Hydraulics', 960]], sorted = items.slice().sort((a, b) => b[1] - a[1]);
    m.querySelectorAll('select').forEach(s => { s.value = String(sorted.indexOf(items[+s.dataset.i]) + 1); }); Array.from(m.querySelectorAll('button')).find(b => /Check my Pareto/.test(b.textContent)).click(); await sleep(5);
    if (!/6 of 6/.test(m.textContent)) fail('act 13 pareto'); }
  for (let n = 1; n <= 20; n++) { if (n === 13) continue;
    const m = await go('#/activity/' + n), steps = JD.acts[n].steps; let guard = 0;
    while (guard++ < 40) {
      const sum = m.querySelector('.jd-actsum'); if (sum) break;
      const fs = m.querySelector('fieldset.jd-fs'); if (!fs) { fail('act ' + n + ' no fieldset'); break; }
      const k = +(fs.querySelector('legend').textContent.match(/Step (\d+)/) || [0, 1])[1] - 1, s = steps[k], inp = fs.querySelector('input[type=text]');
      if (inp) inp.value = s.opts[0][0]; else s.opts.forEach((o, i) => { if (o[1]) fs.querySelectorAll('input')[i].click(); });
      const btn = Array.from(m.querySelectorAll('button')).find(b => /Check my answer/.test(b.textContent) && !b.disabled); btn.click(); await sleep(5);
      const fb = m.querySelector('.jd-fbx'); if (!/Correct/.test(fb.textContent)) fail('act ' + n + ' step ' + (k + 1) + ' not correct: ' + fb.textContent.slice(0, 160));
      const nx = Array.from(fb.querySelectorAll('button')).find(b => /Next step|See result/.test(b.textContent)); nx.click(); await sleep(5);
    }
    if (!JD.store.get().activities[n]) fail('act ' + n + ' not recorded');
  }
  console.log('activities done', Object.keys(JD.store.get().activities).length);
  /* one assessment through the UI (reviewer mode does not record, so read the result heading) */
  for (const lv of [1, 5, 8]) {
    let m = await go('#/assess/' + lv); let guard = 0;
    const st = Array.from(m.querySelectorAll('button')).find(b => /Start|Begin|Retake/i.test(b.textContent)); if (st) { st.click(); await sleep(10); }
    while (guard++ < 25) {
      m = main(); const t = m.textContent; const q = JD.assess.byLevel(lv).find(x => t.indexOf(x.q) >= 0); if (!q) { fail('assess ' + lv + ' question not found'); break; }
      if (q.type === 'num') { const i = m.querySelector('#nin'); i.value = String(q.value); i.oninput.call(i); }
      else { const b = Array.from(m.querySelectorAll('button.jd-opt')).find(x => x.textContent === q.opts[q.ans]); if (!b) { fail('assess ' + lv + ' option missing'); break; } b.click(); await sleep(2); }
      const nx = main().querySelector('#nx'); if (nx && !nx.disabled) { nx.click(); await sleep(2); } else break;
    }
    main().querySelector('#rv').click(); await sleep(5); main().querySelector('#sb').click(); await sleep(10);
    const hd = main().querySelector('h1').textContent; console.log('assessment', lv, hd); if (!/Passed: 100/.test(hd)) fail('assessment ' + lv + ': ' + hd);
    const rt = main().querySelector('#rt'); rt.click(); await sleep(10); if (!main().querySelector('button.jd-opt, #nin, button')) fail('retake ' + lv);
  }
  /* capstone with model answers */
  let m = await go('#/capstone'); const ans = JD.capstone.modelAnswers();
  JD.capstone.items.forEach(it => { const f = Array.from(m.querySelectorAll('fieldset')).find(x => x.querySelector('legend').textContent.indexOf(it.q.slice(0, 40)) >= 0); if (!f) { fail('cap item ' + it.id); return; }
    if (it.type === 'num') { const i = f.querySelector('input'); i.value = ans[it.id]; } else if (it.type === 'single') f.querySelectorAll('input')[ans[it.id]].checked = true; else ans[it.id].forEach(k => { f.querySelectorAll('input')[k].checked = true; });
    f.dispatchEvent(new w.Event('input', { bubbles: true })); });
  Array.from(m.querySelectorAll('button')).find(b => /Submit for scoring/.test(b.textContent)).click(); await sleep(30);
  const stat = Array.from(main().querySelectorAll('[role=status]')).map(x => x.textContent).join(' '), capPct = (stat.match(/(\d+(\.\d+)?)\s*%/) || ['', ''])[1];
  console.log('capstone result', stat.slice(0, 160)); if (+capPct !== 100) fail('capstone model answers scored ' + capPct);
  const errs = [...new Set(errors)].filter(e => !/navigation/.test(e)); if (errs.length) { console.log(errs.join('\n')); fails += errs.length; }
  console.log(fails ? fails + ' FAILURES' : 'ALL PASSED'); w.close(); process.exit(fails ? 1 : 0);
})();
