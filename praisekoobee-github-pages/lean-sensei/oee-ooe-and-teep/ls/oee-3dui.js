/* The 3D week panel of the OEE simulator: guess, run the week, choose one fix, run the same week again and compare.
   Settings come from the simulator form below the panel. Every number comes from JD.sim.record, which is the same run as the model (tested). Illustrative teaching data only. */
(function (g) {
  var JD = g.JD = g.JD || {}, S = JD.sim, V = JD.viz, M = JD.simui, esc = V.esc, Cc = JD.calc;
  var f1 = function (x) { return isFinite(x) ? Cc.round(x, 1).toFixed(1) : '-'; };
  var SPEEDS = [['1x (about a minute for the week)', 1], ['4x', 4], ['16x', 16]], MIN_PER_S = 171;
  JD.week3d = function (host, api) {
    var ui = { speed: 4, guess: '', fix: 'mttr', run: false, which: 'A', done: false }, view = null, raf = 0, lastT = 0, tm = 0, A = null, B = null, cur = null, root;
    function opt(list, cur2) { return list.map(function (v) { return '<option value="' + esc(v[0]) + '"' + (String(v[0]) === String(cur2) ? ' selected' : '') + '>' + esc(v[1]) + '</option>'; }).join(''); }
    var lossNames = S.losses(S.create(S.defaults('caster')).run().metrics()).filter(function (l) { return l.kind !== 'closure'; }).map(function (l) { return [l.name, l.name]; });
    host.innerHTML = '<section class="jd-box oee-w3"><h4>3D week</h4><p class="jd-sub oee-w3-q"></p><div class="oee-w3-chart"></div><div class="oee-w3-view"></div>' +
      '<div class="oee-w3-row" role="group" aria-label="Camera"><button type="button" class="jd-btn" data-c="overview">Overview</button><button type="button" class="jd-btn" data-c="machine">Machine</button><button type="button" class="jd-btn" data-c="board">Hour board</button><button type="button" class="jd-btn" data-c="bars">Time bars</button><button type="button" class="jd-btn" data-c="top">From above</button><span class="oee-gap"></span><button type="button" class="jd-btn" data-n="l" aria-label="Turn left">&#8630;</button><button type="button" class="jd-btn" data-n="r" aria-label="Turn right">&#8631;</button><button type="button" class="jd-btn" data-n="i" aria-label="Zoom in">+</button><button type="button" class="jd-btn" data-n="o" aria-label="Zoom out">&minus;</button></div>' +
      '<div class="oee-w3-row"><label>Your guess: which loss takes the most hours this week? <select data-s="guess"><option value="">choose a loss</option>' + opt(lossNames, '') + '</select></label></div>' +
      '<div class="oee-w3-row"><button type="button" class="jd-btn solid oee-w3-run" data-a="runA">Run the week</button><label>Speed <select data-s="speed">' + opt(SPEEDS.map(function (s) { return [s[1], s[0]]; }), ui.speed) + '</select></label><span class="oee-w3-clock" role="status" aria-live="off"></span></div>' +
      '<div class="oee-w3-fix" hidden><div class="oee-w3-row"><label>Now fix one thing: <select data-s="fix">' + opt(M.LEVERS.map(function (l) { return [l[0], l[1]]; }), ui.fix) + '</select></label><button type="button" class="jd-btn solid" data-a="runB">Run the same week with this fix</button></div></div>' +
      '<p class="oee-w3-fb" role="status" aria-live="polite"></p><div class="oee-w3-res"></div>' +
      '<p class="jd-sub">Bins on the wall are hours of the week: the deeper the cell, the more of that hour was fully productive, and the colour is the main loss. The six bars shrink from calendar time to fully productive time, and the stack light on the tower shows what the machine is doing this minute. The gold outline on the bars is run A, so you can see what the fix changed.</p><p class="jd-sub oee-w3-leg"><i style="background:#3ddc6a"></i>running <i style="background:#ff3b2f"></i>breakdown <i style="background:#ffb000"></i>minor stops <i style="background:#a06ad8"></i>adjustment <i style="background:#4aa3ff"></i>maintenance <i style="background:#2d8f9f"></i>changeover <i style="background:#7a8a99"></i>break <i style="background:#555a5e"></i>closed <i style="background:#d9c24a"></i>slow or mixed</p></section>';
    root = host.querySelector('.oee-w3'); root.addEventListener('click', onClick); root.addEventListener('change', onSet);
    function $(q) { return root.querySelector(q); }
    function q() { var m = A && A.done ? 'Run A is done. Which one fix would you try, and what do you expect it to do to OEE, to OOE and to TEEP?' : 'Before you run it: which loss do you think will take the most hours out of this week? Choose, then press Run.'; $('.oee-w3-q').textContent = m; }
    function onSet(e) { var k = e.target.getAttribute && e.target.getAttribute('data-s'); if (!k) return; if (k === 'speed') ui.speed = Number(e.target.value); else ui[k] = e.target.value; }
    function cfgOk() { var c = api.cfg(), e = api.validate(c); if (e.length) { $('.oee-w3-fb').textContent = e.join(' '); return null; } return c; }
    function start(which) {
      var c = cfgOk(); if (!c) return; var cfg = which === 'B' ? M.applyLevers(c, (function (o) { o[ui.fix] = true; return o; })({})) : c, rec = S.record(cfg);
      if (which === 'A') { A = { rec: rec, cfg: c, done: false }; B = null; $('.oee-w3-fix').hidden = true; $('.oee-w3-res').innerHTML = ''; } else B = { rec: rec, cfg: cfg, done: false };
      cur = which === 'A' ? A : B; ui.which = which; tm = 0; ui.run = true; $('.oee-w3-fb').textContent = '';
      if (view) { view.setRun(rec, which === 'B' ? A.rec : null); view.at(0); }
      btns(); }
    function btns() { var a = $('[data-a="runA"]'), b = $('[data-a="runB"]'); a.textContent = ui.run && ui.which === 'A' ? 'Running...' : (A && A.done ? 'Run the week again' : 'Run the week'); a.disabled = ui.run; if (b) b.disabled = ui.run || !(A && A.done); }
    function finish() {
      ui.run = false; cur.done = true; var m = cur.rec.metrics, clk = $('.oee-w3-clock');
      if (ui.which === 'A') { $('.oee-w3-fix').hidden = false; var L = S.losses(m).filter(function (l) { return l.kind !== 'closure'; }).sort(function (a, b) { return b.h - a.h; }), top = L[0], gi = ui.guess, pos = L.map(function (x) { return x.name; }).indexOf(gi);
        var msg = 'Week done. OEE ' + f1(m.OEE) + '%, OOE ' + f1(m.OOE) + '%, TEEP ' + f1(m.TEEP) + '%. The biggest bucket was "' + top.name + '" at ' + f1(top.h) + ' h.';
        if (gi) msg += gi === top.name ? ' You guessed that one.' : ' You guessed "' + gi + '", which came ' + (pos + 1) + ' of ' + L.length + ' at ' + f1(L[pos].h) + ' h. ';
        $('.oee-w3-fb').textContent = msg; $('.oee-w3-res').innerHTML = '<div class="jd-scroll">' + M.compareTable([{ name: 'Run A', m: m }]) + '</div>'; }
      else { var a = A.rec.metrics; $('.oee-w3-fb').textContent = M.explain(a, m).slice(0, 2).join(' '); $('.oee-w3-res').innerHTML = '<div class="jd-scroll">' + M.compareTable([{ name: 'Run A', m: a }, { name: 'Run B: ' + (M.LEVERS.filter(function (l) { return l[0] === ui.fix; })[0] || [0, ''])[1], m: m }]) + '</div><ul>' + M.explain(a, m).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
      clk.textContent = 'Week complete.'; q(); btns(); }
    function onClick(e) {
      var b = e.target.closest('button'); if (!b) return; var a = b.getAttribute('data-a'), c = b.getAttribute('data-c'), n = b.getAttribute('data-n');
      if (c && view) { view.camera(c); return; } if (n && view) { if (n === 'l') view.nudge(0.25); else if (n === 'r') view.nudge(-0.25); else if (n === 'i') view.nudge(0, 0.8); else view.nudge(0, 1.25); return; }
      if (a === 'runA') start('A'); else if (a === 'runB') start('B'); }
    function mk() {
      if (view || !root.isConnected) return; var vh = $('.oee-w3-view'); if (!g.OEE3D) { g.addEventListener('oee3d-ready', mk, { once: true }); return; }
      view = g.OEE3D.create(vh, { label: 'Real-time 3D view of a machine running a simulated week, with its output, scrap, an hour-by-hour board and six time bars. The result table below the view lists the same week.' });
      if (!view) { vh.innerHTML = '<p class="jd-sub" style="padding:12px">3D is not available in this browser. The simulator below shows the same week.</p>'; $('.oee-w3-row').style.display = 'none'; return; }
      var c = api.cfg(); if (!api.validate(c).length) { view.setRun(S.record(c)); view.at(0); } }
    var lastCh = -9;
    function chart(c) { var K = g.LS3D, pct = function (a, b) { return b > 0 ? Math.round(a / b * 1000) / 10 + '%' : '-'; }, rows = [['Calendar time', 'calendarH', '#7d868c'], ['Operations time', 'operationsH', '#6d8aa6'], ['Planned production', 'pptH', '#5f94b8'], ['Operating time', 'operatingH', '#5aa9a0'], ['Net operating', 'netOperatingH', '#7fbf6f'], ['Fully productive', 'fptH', '#3ddc6a']];
      K.barChart($('.oee-w3-chart'), { title: 'Hours so far this week: OEE ' + pct(c.fptH, c.pptH) + ' of planned production, OOE ' + pct(c.fptH, c.operationsH) + ' of operations time, TEEP ' + pct(c.fptH, c.calendarH) + ' of calendar time', unit: 'hours', max: cur.rec.cfg.calendarH * 1.02, bars: rows.map(function (r) { return { label: r[0], value: c[r[1]], color: r[2], text: (Math.round(c[r[1]] * 10) / 10) + ' h' }; }) }); }
    function frame(ts) {
      raf = 0; if (!host.isConnected) { if (view) view.dispose(); view = null; return; }
      var dt = lastT ? Math.min(0.1, (ts - lastT) / 1000) : 0.016; lastT = ts;
      if (ui.run && cur) { tm += dt * ui.speed * MIN_PER_S; if (tm >= cur.rec.n) { tm = cur.rec.n - 0.001; finish(); } var d = Math.floor(tm / 1440) + 1; $('.oee-w3-clock').textContent = 'Run ' + ui.which + ': day ' + d + ' of ' + Math.round(cur.rec.cfg.calendarH / 24 * 10) / 10; if (view) view.at(tm); }
      if (cur && Math.abs(tm - lastCh) > 25) { lastCh = tm; try { chart(cur.rec.cum(tm)); } catch (e) {} }
      if (view) view.render(dt); raf = g.requestAnimationFrame(frame); }
    q(); btns(); mk(); raf = g.requestAnimationFrame(frame);
    host.week3d = { state: function () { return { ui: ui, A: A, B: B, tm: tm }; }, finish: function () { if (cur) { tm = cur.rec.n - 0.01; ui.speed = 1; } }, start: start, get view() { return view; } };
    return host.week3d;
  };
})(typeof window !== 'undefined' ? window : globalThis);
