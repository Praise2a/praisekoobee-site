/* The 3D "walk the shift" panel of the 5S simulator: guess how long the operator spends getting tools, watch the operator fetch each one, change one thing, watch again.
   Distances and search times come from JD.fs (F.dist, F.search, F.metrics), the same model as the plan and the tables. Illustrative teaching data only.
   JD.floor3d(host, {sim: host.fsSim}) -> { update() } */
(function (g) {
  var JD = g.JD = g.JD || {}, F = JD.fs, D = JD.fsData, V = JD.viz, C = JD.calc, esc = V.esc;
  var r1 = function (x) { return isFinite(x) ? C.round(x, 1).toFixed(1) : '-'; };
  var SPEEDS = [['Slow', 3], ['Normal', 6], ['Fast', 14]];
  var FIXES = [['sort', 'Sort only: remove what is not needed'], ['order', 'Sort and set in order: fixed places, no labels or markings yet'], ['full', 'The model arrangement: sorted, in place, labelled and marked']];
  function opt(list, cur) { return list.map(function (v) { return '<option value="' + esc(v[1] === undefined ? v : v[0]) + '"' + (String(v[0]) === String(cur) ? ' selected' : '') + '>' + esc(v[1] === undefined ? v : v[1]) + '</option>'; }).join(''); }
  function variant(env, st, fix) {
    var cl = F.clone(st);
    if (fix === 'sort') env.items.forEach(function (it) { F.applyDisp(env, cl, it.id, it.truth, true); });
    else { F.solve(env, cl); if (fix === 'order') env.items.forEach(function (it) { cl.items[it.id].lab = false; cl.items[it.id].mrk = false; }); }
    return cl;
  }
  function steps(env, st) {
    return env.items.filter(function (it) { return it.need && !st.items[it.id].gone; }).sort(function (a, b) { return b.per - a.per; }).map(function (it) {
      var x = st.items[it.id], d = F.dist(x.slot), se = F.search(env, st, it); return { it: it, slot: x.slot, d: d, se: se, walk: 2 * d / D.SPEED, perShift: it.per * (se + 2 * d / D.SPEED) };
    });
  }
  JD.floor3d = function (host, api) {
    var sim = api.sim, ui = { guess: '', speed: 6, fix: 'full', A: null, B: null }, view = null, raf = 0, lastT = 0, play = null, failed = false, sig = '', shown = null, root;
    host.innerHTML = '<section class="jd-box fs-f3"><h4>3D: walk the shift</h4><p class="jd-sub fs-f3-q"></p><div class="fs-f3-view"></div>' +
      '<div class="fs-f3-row" role="group" aria-label="Camera"><button type="button" class="jd-btn" data-c="overview">Overview</button><button type="button" class="jd-btn" data-c="bench">Bench</button><button type="button" class="jd-btn" data-c="storage">Racks</button><button type="button" class="jd-btn" data-c="top">Top</button><button type="button" class="jd-btn" data-n="l" aria-label="Rotate left">\u21b6</button><button type="button" class="jd-btn" data-n="r" aria-label="Rotate right">\u21b7</button></div>' +
      '<div class="fs-f3-row"><label>Your estimate: minutes of one shift spent walking to and searching for tools <input type="number" min="0" max="480" step="1" data-s="guess" inputmode="decimal"></label></div>' +
      '<div class="fs-f3-row"><button type="button" class="jd-btn solid" data-a="runA">Watch the operator fetch every tool once</button><label>Speed <select data-s="speed">' + opt(SPEEDS.map(function (s) { return [s[1], s[0]]; }), ui.speed) + '</select></label></div>' +
      '<div class="fs-f3-fix" hidden><div class="fs-f3-row"><label>Now change one thing: <select data-s="fix">' + opt(FIXES, ui.fix) + '</select></label><button type="button" class="jd-btn solid" data-a="runB">Watch it again</button></div></div>' +
      '<p class="fs-f3-fb" role="status" aria-live="polite"></p><div class="fs-f3-res"></div><div class="fs-f3-keep" hidden><button type="button" class="jd-btn" data-a="keep">Use this arrangement in the simulator</button></div>' +
      '<p class="jd-sub">Blue boxes are tools that are used, grey ones are not needed, red are flammable, dark are heavy. A gold frame is a marked place, a white strip is a label. The operator walks out and back, then stops to search for as long as the model says: 3 s for a tool with a marked, labelled place, more when it sits in loose storage, has no label or no marking, and a little more for every unneeded item still in the way.</p></section>';
    root = host.querySelector('.fs-f3'); function $(q) { return root.querySelector(q); }
    function q() { $('.fs-f3-q').textContent = ui.B ? 'Compare the two arrangements. Which item cost the most before, and did it get cheaper?' : ui.A ? 'Change one thing and watch again. What do you expect to happen to the search time, and to the walking?' : 'Before you run it: roughly how many minutes of one shift does this operator spend walking to and searching for tools in this arrangement?'; }
    function stNow() { return sim.get(); }
    function sigOf() { return JSON.stringify(stNow()); }
    function mk() {
      if (view || failed || !host.isConnected) return; if (!g.FS3D) { g.addEventListener('fs3d-ready', mk, { once: true }); return; }
      view = g.FS3D.create($('.fs-f3-view'), {}); if (!view) { failed = true; $('.fs-f3-view').hidden = true; root.querySelector('[role=group]').hidden = true; $('.fs-f3-fb').textContent = '3D is not available in this browser. The results below still use the same model.'; return; }
      showState(stNow(), true);
    }
    function showState(s, resetOp) { shown = s; if (view) { view.setState(D, F, sim.env(), s); if (resetOp) { view.operator(0, 0, 0); var p = D.STATION; view.operator((p.x - 320) / 80, (p.y - 200) / 80, Math.PI); view.bubble(sim.env().station, 'at the work position', false); view.focus(null); } } }
    function run(which) {
      var env = sim.env(), base = stNow(), s = which === 'B' ? variant(env, base, ui.fix) : base, list = steps(env, s), m = F.metrics(env, s);
      if (!list.length) { $('.fs-f3-fb').textContent = 'No tools are left in the area, so there is nothing to fetch.'; return; }
      var rec = { s: s, list: list, m: m, fix: ui.fix };
      if (which === 'A') { ui.A = rec; ui.B = null; sig = sigOf(); $('.fs-f3-fix').hidden = true; $('.fs-f3-res').innerHTML = ''; $('.fs-f3-keep').hidden = true; } else { ui.B = rec; $('.fs-f3-keep').hidden = true; }
      showState(s, true); play = { rec: rec, which: which, i: 0, ph: 0, tl: 0, srch: 0, walk: 0, done: false };
      $('.fs-f3-fb').textContent = which === 'B' ? 'Running the same round with: ' + FIXES.filter(function (f) { return f[0] === ui.fix; })[0][1].toLowerCase() + '.' : 'Running one round: the operator fetches each tool once, most-used first.'; q();
    }
    function stationXZ() { return [(D.STATION.x - 320) / 80, (D.STATION.y - 200) / 80]; }
    function advance(dt) {
      var P = play, st0 = stationXZ(), sp = ui.speed, tsim = dt * sp; if (!P || P.done) return;
      var stp = P.rec.list[P.i], tgt = view.pos(stp.slot), dx = st0[0] - tgt[0], dz = st0[1] - tgt[1], len = Math.hypot(dx, dz) || 1, stand = [tgt[0] + dx / len * Math.min(0.8, len), tgt[1] + dz / len * Math.min(0.8, len)];
      var outT = Math.max(0.1, (stp.d - 0) / D.SPEED), name = stp.it.name;
      if (P.ph === 0) { P.tl += tsim; var f = Math.min(1, P.tl / outT); P.walk += tsim * D.SPEED * (f < 1 ? 1 : 0); view.operator(st0[0] + (stand[0] - st0[0]) * f, st0[1] + (stand[1] - st0[1]) * f, Math.atan2(stand[0] - st0[0], stand[1] - st0[1]), true); view.focus(stp.it.id);
        view.bubble('Fetching ' + short(name), 'walking, ' + r1(stp.d) + ' m each way', false); if (f >= 1) { P.ph = 1; P.tl = 0; } }
      else if (P.ph === 1) { P.tl += tsim; view.operator(stand[0], stand[1], Math.atan2(tgt[0] - stand[0], tgt[1] - stand[1]), false); var warn = stp.se >= 10; view.bubble('Searching for ' + short(name), Math.min(stp.se, Math.round(P.tl)) + ' of ' + Math.round(stp.se) + ' s (model)', warn); if (P.tl >= stp.se) { P.srch += stp.se; P.ph = 2; P.tl = 0; } }
      else { P.tl += tsim; var f2 = Math.min(1, P.tl / outT); view.operator(stand[0] + (st0[0] - stand[0]) * f2, stand[1] + (st0[1] - stand[1]) * f2, Math.atan2(st0[0] - stand[0], st0[1] - stand[1]), true); view.bubble('Back with ' + short(name), 'item ' + (P.i + 1) + ' of ' + P.rec.list.length + ' \u00b7 searched ' + Math.round(P.srch) + ' s', false);
        if (f2 >= 1) { P.i++; P.ph = 0; P.tl = 0; if (P.i >= P.rec.list.length) { P.done = true; view.focus(null); view.operator(st0[0], st0[1], Math.PI, false); view.bubble('Round done', Math.round(P.srch) + ' s searching, ' + r1(P.rec.list.reduce(function (a, b) { return a + 2 * b.d; }, 0)) + ' m walked', false); finish(P); } } }
    }
    function short(n) { return n.length > 15 ? n.slice(0, 14) + '\u2026' : n; }
    function finish(P) {
      var A = ui.A.m, B = ui.B ? ui.B.m : null, rec = P.rec, m = rec.m;
      if (P.which === 'A') {
        var gv = parseFloat(ui.guess), has = isFinite(gv);
        $('.fs-f3-fb').textContent = (has ? 'You estimated ' + r1(gv) + ' min. ' : 'You did not enter an estimate. ') + 'The model gives ' + r1(m.toolMin) + ' min of this shift: ' + r1(m.searchMin) + ' min searching and ' + r1(m.walkM) + ' m of walking. ' + (has ? (Math.abs(gv - m.toolMin) <= Math.max(2, m.toolMin * 0.25) ? 'That is close.' : gv < m.toolMin ? 'Most people underestimate it, because each search is short and there are many.' : 'You overestimated it. Look at which tools cost the most below.') : '');
        $('.fs-f3-fix').hidden = false;
      } else $('.fs-f3-fb').textContent = 'Time getting tools goes from ' + r1(A.toolMin) + ' to ' + r1(B.toolMin) + ' min per shift, searching from ' + r1(A.searchMin) + ' to ' + r1(B.searchMin) + ' min, walking from ' + r1(A.walkM) + ' to ' + r1(B.walkM) + ' m. These are estimates from the stated rules, not a measurement and not a saving.';
      if (P.which === 'B') $('.fs-f3-keep').hidden = false;
      var tb = function (list) { return list.slice().sort(function (a, b) { return b.perShift - a.perShift; }).slice(0, 4); };
      var h = '<div class="jd-scroll"><table class="jd-table"><caption>Estimates for one operator position, per shift</caption><thead><tr><th scope="col"></th><th scope="col">Before</th>' + (B ? '<th scope="col">After</th>' : '') + '</tr></thead><tbody>';
      [['Time getting tools (min)', 'toolMin'], ['Searching (min)', 'searchMin'], ['Walking (m)', 'walkM'], ['Average per retrieval (s)', 'avgRetrieval']].forEach(function (r) { h += '<tr><th scope="row">' + r[0] + '</th><td>' + r1(A[r[1]]) + '</td>' + (B ? '<td>' + r1(B[r[1]]) + '</td>' : '') + '</tr>'; });
      h += '</tbody></table></div><div class="jd-scroll"><table class="jd-table"><caption>The four tools that cost the most per shift ' + (B ? '(after the change)' : '(before)') + '</caption><thead><tr><th scope="col">Tool</th><th scope="col">Uses</th><th scope="col">Distance (m)</th><th scope="col">Search (s)</th><th scope="col">Per shift (s)</th></tr></thead><tbody>';
      tb((B ? ui.B : ui.A).list).forEach(function (s) { h += '<tr><th scope="row">' + esc(s.it.name) + '</th><td>' + s.it.per + '</td><td>' + r1(s.d) + '</td><td>' + r1(s.se) + '</td><td>' + r1(s.perShift) + '</td></tr>'; });
      $('.fs-f3-res').innerHTML = h + '</tbody></table></div>'; q();
    }
    function frame(ts) { raf = 0; if (!host.isConnected) { if (view) view.dispose(); view = null; return; } var dt = lastT ? Math.min(0.1, (ts - lastT) / 1000) : 0.016; lastT = ts; if (view) { if (play && !play.done) advance(dt); view.render(dt); } raf = g.requestAnimationFrame(frame); }
    root.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var c = b.getAttribute('data-c'), n = b.getAttribute('data-n'), a = b.getAttribute('data-a');
      if (c && view) view.camera(c); else if (n && view) view.nudge(n === 'l' ? 0.25 : -0.25); else if (a === 'runA') run('A'); else if (a === 'runB') run('B'); else if (a === 'keep') { sim.set(ui.B.s); } });
    function onSet(e) { var k = e.target.getAttribute && e.target.getAttribute('data-s'); if (!k) return; ui[k] = k === 'speed' ? Number(e.target.value) : e.target.value; }
    root.addEventListener('input', onSet); root.addEventListener('change', onSet);
    var api2 = {
      update: function () { if (play && !play.done) return; var s = sigOf(); if (ui.A && s !== sig) { ui.A = null; ui.B = null; play = null; $('.fs-f3-fix').hidden = true; $('.fs-f3-res').innerHTML = ''; $('.fs-f3-keep').hidden = true; $('.fs-f3-fb').textContent = 'The arrangement changed in the simulator, so the last run no longer applies. Run it again.'; q(); }
        if (!play || play.done) showState(stNow(), !play); },
      run: run, state: function () { return ui; }, finish: function () { if (!play) return; var P = play; P.done = true; if (view) { view.focus(null); } finish(P); }
    };
    host.fs3d = api2; mk(); q(); raf = g.requestAnimationFrame(frame); return api2;
  };
})(typeof window !== 'undefined' ? window : globalThis);
