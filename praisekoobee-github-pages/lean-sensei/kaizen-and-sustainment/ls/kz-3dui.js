/* The 3D sustainment tab of the Kaizen studio: guess where the changeover time will be after 26 weeks with no controls, watch the weeks go by, add one control, watch again and compare.
   Every number comes from JD.kz.sustain, the same model as the Sustainment tab. The slip rates are teaching assumptions, not measurements. */
(function (g) {
  var JD = g.JD = g.JD || {}, M = JD.kz, V = JD.viz, C = JD.calc, esc = V.esc;
  var r0 = function (x) { return isFinite(x) ? String(Math.round(x)) : '-'; }, r1 = function (x) { return isFinite(x) ? C.round(x, 1).toFixed(1) : '-'; };
  var SPEEDS = [['Slow (2 s a week)', 2], ['Normal (1 s a week)', 1], ['Fast (0.4 s a week)', 0.4]];
  var FIXES = [['newspaper', 'Newspaper: one owner and a due date for every open item'], ['twi', 'Job instruction training on every shift'], ['leader', 'Leader standard work'], ['huddles', 'Tiered daily huddles'], ['audits', 'Audits at 30, 60 and 90 days (day shifts only)'], ['auditsC', 'Audits that include the night shift'], ['all', 'All of the controls together']];
  function ctrlFor(fix) { var c = {}; if (fix === 'all') return { newspaper: 1, twi: 1, leader: 1, huddles: 1, audits: 1, auditC: 1 }; if (fix === 'auditsC') return { audits: 1, auditC: 1 }; if (fix) c[fix] = 1; return c; }
  function opt(list, cur) { return list.map(function (v) { return '<option value="' + esc(v[0]) + '"' + (String(v[0]) === String(cur) ? ' selected' : '') + '>' + esc(v[1]) + '</option>'; }).join(''); }
  JD.kzFloor = function (host, api) {
    var ui = { guess: '', speed: 1, fix: 'twi', A: null, B: null }, view = null, raf = 0, lastT = 0, failed = false, play = null, root, sig = '';
    host.innerHTML = '<section class="jd-box kz-f3"><h4>3D: the gain over 26 weeks</h4><p class="jd-sub kz-f3-q"></p><div class="kz-f3-chart"></div><div class="kz-f3-view"></div>' +
      '<div class="kz-f3-row" role="group" aria-label="Camera"><button type="button" class="jd-btn" data-c="overview">Overview</button><button type="button" class="jd-btn" data-c="bars">Shift bars</button><button type="button" class="jd-btn" data-c="top">Top</button><button type="button" class="jd-btn" data-n="l" aria-label="Rotate left">\u21b6</button><button type="button" class="jd-btn" data-n="r" aria-label="Rotate right">\u21b7</button></div>' +
      '<div class="kz-f3-row"><label>Your guess: the cell\'s mean changeover at week 26 with no sustainment controls (minutes) <input type="number" min="0" step="1" data-s="guess" inputmode="decimal"></label></div>' +
      '<div class="kz-f3-row"><button type="button" class="jd-btn solid" data-a="runA">Watch 26 weeks with no controls</button><label>Speed <select data-s="speed">' + opt(SPEEDS.map(function (s) { return [s[1], s[0]]; }), ui.speed) + '</select></label><span class="kz-f3-clock" aria-hidden="true"></span></div>' +
      '<div class="kz-f3-fix" hidden><div class="kz-f3-row"><label>Now add one thing: <select data-s="fix">' + opt(FIXES, ui.fix) + '</select></label><button type="button" class="jd-btn solid" data-a="runB">Watch it again</button></div></div>' +
      '<p class="kz-f3-fb" role="status" aria-live="polite"></p><div class="kz-f3-res"></div>' +
      '<p class="jd-sub">The changeover times come from the Changeover before and after figures on the Sustainment tab. Each week every shift changes over once. Shift A is the event team and slips back slowly; the night shift slips fastest and is not trained unless you add training. Red line: the old method. Green line: what the event achieved. The chart above the scene shows the same weeks, with the cell mean as a dashed white line. The slip rates are assumptions for teaching, not measurements.</p></section>';
    root = host.querySelector('.kz-f3'); function $(q) { return root.querySelector(q); }
    function st() { return api.state(); }
    function nums() { var s = st().sus, b = parseFloat(s.before), a = parseFloat(s.after); return { b: b, a: a }; }
    function runModel(ctrl) { var n = nums(); return M.sustain({ before: n.b, after: n.a, controls: ctrl }); }
    function q() { $('.kz-f3-q').textContent = ui.B ? 'Compare the two runs. Which shift moved most, and which one still slipped?' : ui.A ? 'Add one control and watch again. Which shift will it help most?' : 'Before you run it: the event cut the changeover from ' + nums().b + ' to ' + nums().a + ' minutes. With nothing done to sustain it, where will the cell mean be after 26 weeks?'; }
    function mk() { if (view || failed || !host.isConnected) return; if (!g.KZ3D) { g.addEventListener('kz3d-ready', mk, { once: true }); return; }
      view = g.KZ3D.create($('.kz-f3-view'), {}); if (!view) { failed = true; $('.kz-f3-view').hidden = true; root.querySelector('[role=group]').hidden = true; $('.kz-f3-fb').textContent = '3D is not available in this browser. The results below still use the same model.'; } }
    var restSig = '', restN = 0;
    function rest() { if (!view || play) return; var n = nums(), sg = JSON.stringify(n); if (sg === restSig) return; restSig = sg; var f = []; for (var k = 0; k < 27; k++) f.push(n.a), 0; var fr = { ok: true, series: { A: f.slice(), B: f.slice(), C: f.slice(), cell: f.slice() } }; view.setRun(fr, n.b, n.a); view.at(0.7); }
    function run(which) {
      var n = nums(), r = which === 'B' ? runModel(ctrlFor(ui.fix)) : runModel({});
      if (!r.ok) { $('.kz-f3-fb').textContent = r.errors[0]; return; }
      if (which === 'A') { ui.A = r; ui.B = null; sig = JSON.stringify(st().sus); $('.kz-f3-fix').hidden = true; $('.kz-f3-res').innerHTML = ''; } else ui.B = r;
      play = { r: r, which: which, w: 0, done: false }; lastWk = -1; if (view) view.setRun(r, n.b, n.a);
      $('.kz-f3-fb').textContent = which === 'B' ? 'Replaying with: ' + FIXES.filter(function (f) { return f[0] === ui.fix; })[0][1].toLowerCase() + '.' : 'Replaying 26 weeks with no sustainment controls.'; q();
    }
    function finish(P) {
      var A = ui.A, B = ui.B, r = P.r, n = nums();
      if (P.which === 'A') { var gv = parseFloat(ui.guess), has = isFinite(gv);
        $('.kz-f3-fb').textContent = (has ? 'You guessed ' + r0(gv) + ' min. ' : 'You did not enter a guess. ') + 'The model gives ' + r0(r.final) + ' min at week 26: shift A ' + r0(r.shifts.A) + ', shift B ' + r0(r.shifts.B) + ', shift C ' + r0(r.shifts.C) + '. That is ' + r0(r.kept) + '% of the gain kept (' + (r.holding ? 'holding' : 'not holding: the target is at least 75%') + ').';
        $('.kz-f3-fix').hidden = false;
      } else $('.kz-f3-fb').textContent = 'The mean at week 26 goes from ' + r0(A.final) + ' to ' + r0(B.final) + ' min, and the share of the gain kept from ' + r0(A.kept) + '% to ' + r0(B.kept) + '%. These are model results from teaching assumptions: they show which control works on which shift, not what your plant will do.';
      var h = '<div class="jd-scroll"><table class="jd-table"><caption>Week 26 results (model, illustrative)</caption><thead><tr><th scope="col"></th><th scope="col">No controls</th>' + (B ? '<th scope="col">With the change</th>' : '') + '</tr></thead><tbody>';
      [['Cell mean (min)', function (x) { return r0(x.final); }], ['Shift A (min)', function (x) { return r0(x.shifts.A); }], ['Shift B (min)', function (x) { return r0(x.shifts.B); }], ['Shift C, nights (min)', function (x) { return r0(x.shifts.C); }], ['Gain kept (%)', function (x) { return r0(x.kept); }], ['Holding (75% or more)', function (x) { return x.holding ? 'yes' : 'no'; }]].forEach(function (rw) { h += '<tr><th scope="row">' + rw[0] + '</th><td>' + esc(rw[1](A)) + '</td>' + (B ? '<td>' + esc(rw[1](B)) + '</td>' : '') + '</tr>'; });
      $('.kz-f3-res').innerHTML = h + '</tbody></table></div>'; q();
    }
    var lastWk = -1;
    function chart(w) { var P = play || { r: null }, r = P.r; if (!r) return; var i = Math.min(26, Math.floor(w)), K = g.LS3D, n = nums(), mk = function (key) { return r.series[key].slice(0, i + 1).map(function (v, k) { return [k, v]; }); };
      K.lineChart($('.kz-f3-chart'), { title: 'Changeover minutes by week (model, illustrative)', xLabel: 'Week after the event', yLabel: 'Changeover (min)', xMax: 26, yMax: Math.ceil(n.b * 1.08 / 20) * 20, cursorX: i, cursorLabel: 'week ' + i,
        series: [{ name: 'Shift A (event team)', color: '#f08a2a', pts: mk('A') }, { name: 'Shift B', color: '#4fd1c5', pts: mk('B') }, { name: 'Shift C (nights)', color: '#e06aa8', pts: mk('C') }, { name: 'Cell mean', color: '#ffffff', dash: '6 4', pts: mk('cell'), w: 2 }],
        hlines: [{ y: n.b, label: 'Old method ' + n.b + ' min', color: '#ff7a5c' }, { y: n.a, label: 'After the event ' + n.a + ' min', color: '#3ddc6a' }] }); }
    function frame(ts) { raf = 0; if (!host.isConnected) { if (view) view.dispose(); view = null; return; } var dt = lastT ? Math.min(0.1, (ts - lastT) / 1000) : 0.016; lastT = ts;
      if (play && !play.done) { play.w += dt / ui.speed; if (play.w >= 27) { play.w = 26.99; play.done = true; finish(play); } $('.kz-f3-clock').textContent = 'Week ' + Math.floor(play.w) + ' of 26'; }
      if (play && Math.floor(play.w) !== lastWk) { lastWk = Math.floor(play.w); chart(play.w); } if (view) { if (play) view.at(play.w); else if (++restN % 45 === 1) rest(); view.render(dt); } raf = g.requestAnimationFrame(frame); }
    root.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var c = b.getAttribute('data-c'), n = b.getAttribute('data-n'), a = b.getAttribute('data-a');
      if (c && view) view.camera(c); else if (n && view) view.nudge(n === 'l' ? 0.25 : -0.25); else if (a === 'runA') run('A'); else if (a === 'runB') run('B'); });
    function onSet(e) { var k = e.target.getAttribute && e.target.getAttribute('data-s'); if (!k) return; ui[k] = (k === 'speed') ? Number(e.target.value) : e.target.value; }
    root.addEventListener('input', onSet); root.addEventListener('change', onSet);
    var sus0 = runModel({}); if (!sus0.ok) { $('.kz-f3-fb').textContent = sus0.errors[0] + ' Fix the figures on the Sustainment tab.'; $('[data-a="runA"]').disabled = true; }
    host.kzfloor = { run: run, state: function () { return ui; }, finish: function () { if (!play) return; play.w = 26.99; play.done = true; if (view) view.at(26.99); finish(play); } };
    mk(); q(); raf = g.requestAnimationFrame(frame); return host.kzfloor;
  };
})(typeof window !== 'undefined' ? window : globalThis);
