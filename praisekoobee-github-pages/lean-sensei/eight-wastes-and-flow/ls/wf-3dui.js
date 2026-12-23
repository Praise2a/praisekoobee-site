/* The 3D bay panel of the flow simulator: guess the wait, run the bay, choose one fix, run it again and compare.
   Settings come from the simulator form below the panel; the model (JD.sim) is stepped live, so every number is the model's. Illustrative teaching data. */
(function (g) {
  var JD = g.JD = g.JD || {}, S = JD.sim, V = JD.viz, M = JD.simui, esc = V.esc, Cc = JD.calc;
  var f1 = function (x) { return isFinite(x) ? Cc.round(x, 1).toFixed(1) : '-'; };
  var SPEEDS = [['1x (about a minute for the run)', 1], ['4x', 4], ['16x', 16]], MIN_PER_S = 60;
  JD.bay3d = function (host, api) {
    var ui = { speed: 4, fix: 'cap60', guess: '', run: false, which: 'A' }, view = null, raf = 0, lastT = 0, A = null, B = null, cur = null, root, carry = 0;
    function opt(list, c2) { return list.map(function (v) { return '<option value="' + esc(v[0]) + '"' + (String(v[0]) === String(c2) ? ' selected' : '') + '>' + esc(v[1]) + '</option>'; }).join(''); }
    host.innerHTML = '<section class="jd-box wf-b3"><h4>3D bay</h4><p class="jd-sub wf-b3-q"></p><div class="wf-b3-chart"></div><div class="wf-b3-view"></div>' +
      '<div class="wf-b3-row" role="group" aria-label="Camera"><button type="button" class="jd-btn" data-c="overview">Overview</button><button type="button" class="jd-btn" data-c="bay">The bay</button><button type="button" class="jd-btn" data-c="booth">Inspection</button><button type="button" class="jd-btn" data-c="release">Release</button><button type="button" class="jd-btn" data-c="top">From above</button><span class="wf-gap"></span><button type="button" class="jd-btn" data-n="l" aria-label="Turn left">&#8630;</button><button type="button" class="jd-btn" data-n="r" aria-label="Turn right">&#8631;</button><button type="button" class="jd-btn" data-n="i" aria-label="Zoom in">+</button><button type="button" class="jd-btn" data-n="o" aria-label="Zoom out">&minus;</button></div>' +
      '<div class="wf-b3-row"><label>Your guess: hours a joint waits in the bay, start to finish <input type="number" data-s="guess" min="0" step="0.5" size="5"></label></div>' +
      '<div class="wf-b3-row"><button type="button" class="jd-btn solid wf-b3-run" data-a="runA">Run the bay</button><label>Speed <select data-s="speed">' + opt(SPEEDS.map(function (s) { return [s[1], s[0]]; }), ui.speed) + '</select></label><span class="wf-b3-clock" role="status" aria-live="off"></span></div>' +
      '<div class="wf-b3-fix" hidden><div class="wf-b3-row"><label>Now change one thing: <select data-s="fix">' + opt(M.FIXES, ui.fix) + '</select></label><button type="button" class="jd-btn solid" data-a="runB">Run it again with this change</button></div></div>' +
      '<p class="wf-b3-fb" role="status" aria-live="polite"></p><div class="wf-b3-res"></div>' +
      '<p class="jd-sub wf-b3-leg"><i style="background:#7fb4d8"></i>just arrived <i style="background:#d9c24a"></i>waited 2 h <i style="background:#e0832a"></i>8 h <i style="background:#d23a2e"></i>16 h or more <i style="background:#3f8f5a"></i>passed inspection. The oldest joint is nearest the inspection booth. The booth\'s light is green while it works, amber while it waits for a joint, and red when it is down.</p></section>';
    root = host.querySelector('.wf-b3'); root.addEventListener('click', onClick); root.addEventListener('change', onSet); root.addEventListener('input', onSet);
    function $(q2) { return root.querySelector(q2); }
    function q() { $('.wf-b3-q').textContent = A && A.done ? 'Run A is done. Which one change would you make to the bay, and what will it do to the wait and to the output?' : 'Before you run it: the bay starts with a pile of joints in front of one inspection booth. How long will a joint wait from release to passing inspection? Type your guess in hours, then press Run.'; }
    function onSet(e) { var k = e.target.getAttribute && e.target.getAttribute('data-s'); if (!k) return; if (k === 'speed') ui.speed = Number(e.target.value); else ui[k] = e.target.value; }
    function start(which) {
      var c = api.cfg(), er = api.validate(c); if (er.length) { $('.wf-b3-fb').textContent = er.join(' '); return; }
      var cfg = which === 'B' ? M.applyFix(c, ui.fix) : c, sim; try { sim = S.create(cfg); } catch (x) { $('.wf-b3-fb').textContent = x.message; return; }
      var o = { sim: sim, cfg: cfg, done: false }; if (which === 'A') { A = o; B = null; $('.wf-b3-fix').hidden = true; $('.wf-b3-res').innerHTML = ''; } else B = o;
      cur = o; lastHist = -9; ui.which = which; ui.run = true; carry = 0; $('.wf-b3-fb').textContent = ''; if (view) view.setSim(sim); btns(); }
    function btns() { var a = $('[data-a="runA"]'), b = $('[data-a="runB"]'); a.textContent = ui.run && ui.which === 'A' ? 'Running...' : (A && A.done ? 'Run the bay again' : 'Run the bay'); a.disabled = ui.run; if (b) b.disabled = ui.run || !(A && A.done); }
    function finish() {
      ui.run = false; cur.done = true; var m = cur.sim.metrics(), fb = $('.wf-b3-fb');
      if (ui.which === 'A') { $('.wf-b3-fix').hidden = false; var gs = parseFloat(String(ui.guess).replace(',', '.')), msg = 'Run done. A joint waited ' + f1(m.leadTime) + ' h on average (the longest ' + f1(m.leadMax) + ' h) while the booth passed ' + f1(m.throughput) + ' joints an hour. Average WIP was ' + f1(m.avgWip) + ' joints, and ' + f1(m.avgWip) + ' / ' + f1(m.throughput) + ' = ' + f1(m.little) + ' h. Little\'s Law says that should be close to the measured wait' + (Math.abs(m.little - m.leadTime) > 0.1 * m.leadTime ? ', but the pile was still growing during this run, so the two do not match exactly' : '') + '.';
        if (isFinite(gs)) msg += ' You guessed ' + f1(gs) + ' h' + (Math.abs(gs - m.leadTime) <= 0.15 * m.leadTime ? ': close.' : gs < m.leadTime ? ': the wait was longer than that.' : ': the wait was shorter than that.');
        fb.textContent = msg; $('.wf-b3-res').innerHTML = '<div class="jd-scroll">' + M.compareTable([{ name: 'Run A', m: m }]) + '</div>'; }
      else { var a = A.sim.metrics(), nm = (M.FIXES.filter(function (x) { return x[0] === ui.fix; })[0] || [0, ''])[1]; fb.textContent = M.explain(a, m).slice(0, 2).join(' '); $('.wf-b3-res').innerHTML = '<div class="jd-scroll">' + M.compareTable([{ name: 'Run A', m: a }, { name: 'Run B: ' + nm, m: m }]) + '</div><ul>' + M.explain(a, m).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
      $('.wf-b3-clock').textContent = 'Run complete.'; q(); btns(); }
    function onClick(e) {
      var b = e.target.closest('button'); if (!b) return; var a = b.getAttribute('data-a'), c = b.getAttribute('data-c'), n = b.getAttribute('data-n');
      if (c && view) { view.camera(c); return; } if (n && view) { if (n === 'l') view.nudge(0.25); else if (n === 'r') view.nudge(-0.25); else if (n === 'i') view.nudge(0, 0.8); else view.nudge(0, 1.25); return; }
      if (a === 'runA') start('A'); else if (a === 'runB') start('B'); }
    function mk() {
      if (view || !root.isConnected) return; var vh = $('.wf-b3-view'); if (!g.WF3D) { g.addEventListener('wf3d-ready', mk, { once: true }); return; }
      view = g.WF3D.create(vh, { label: 'Real-time 3D view of a pipe bay: joints waiting in front of one inspection booth. The result table below the view lists the same run.' });
      if (!view) { vh.innerHTML = '<p class="jd-sub" style="padding:12px">3D is not available in this browser. The simulator below shows the same bay.</p>'; $('.wf-b3-row').style.display = 'none'; return; }
      var c = api.cfg(); if (!api.validate(c).length) view.setSim(S.create(c)); }
    function chart() { var K = g.LS3D, c = cur; if (!c || !c.hist) return; var pa = (A && A !== c && A.hist) ? A.hist : null, mx = 10; c.hist.concat(pa || []).forEach(function (p) { if (p[1] > mx) mx = p[1]; });
      var ser = []; if (pa) ser.push({ name: 'Run A', color: '#9aa7b2', pts: pa, dash: '5 4', w: 2 }); ser.push({ name: 'Run ' + (ui.which || 'A') + ' (now)', color: '#ffb000', pts: c.hist });
      K.lineChart($('.wf-b3-chart'), { title: 'Joints waiting in the bay (model)', xLabel: 'Hour of the run', yLabel: 'Joints waiting', xMax: c.cfg.hours, yMax: Math.ceil(mx * 1.1 / 50) * 50, cursorX: c.sim.t / 60, cursorLabel: 'now', series: ser }); }
    var lastHist = -9;
    function frame(ts) {
      raf = 0; if (!host.isConnected) { if (view) view.dispose(); view = null; return; }
      var dt = lastT ? Math.min(0.1, (ts - lastT) / 1000) : 0.016; lastT = ts;
      if (ui.run && cur) { carry += dt * ui.speed * MIN_PER_S; var k = Math.floor(carry); carry -= k; if (k > 0) cur.sim.step(k); { var hr = cur.sim.t / 60; if (!cur.hist) cur.hist = []; if (!cur.hist.length || hr - cur.hist[cur.hist.length - 1][0] >= 0.5) { cur.hist.push([hr, cur.sim.peek().queue.length]); } if (hr - lastHist >= 0.5) { lastHist = hr; chart(); } } $('.wf-b3-clock').textContent = 'Run ' + ui.which + ': hour ' + f1(cur.sim.t / 60) + ' of ' + cur.cfg.hours; if (cur.sim.done) finish(); }
      if (view) view.render(dt); raf = g.requestAnimationFrame(frame); }
    q(); btns(); mk(); raf = g.requestAnimationFrame(frame);
    host.bay3d = { state: function () { return { ui: ui, A: A, B: B }; }, start: start, finish: function () { if (cur && !cur.done) { cur.sim.run(); } }, get view() { return view; } };
    return host.bay3d;
  };
})(typeof window !== 'undefined' ? window : globalThis);
