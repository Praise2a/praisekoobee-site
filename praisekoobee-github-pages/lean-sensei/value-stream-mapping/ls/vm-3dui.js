/* The 3D flow tab of the value stream mapping studio: guess where stock builds up, replay the map's simulated run, change one thing, replay it and compare.
   Results come from JD.vmDes.run (the same discrete-event model as the Simulation tab; the trace adds records and changes no result, which is tested). One seeded run, not a forecast. */
(function (g) {
  var JD = g.JD = g.JD || {}, S = JD.vmDes, V = JD.viz, M = JD.vm, C = JD.calc, esc = V.esc;
  var r1 = function (x) { return isFinite(x) ? C.round(x, 1).toFixed(1) : '-'; }, r2 = function (x) { return isFinite(x) ? C.round(x, 2).toFixed(2) : '-'; };
  var SPEEDS = [['Slow (2 s a day)', 2], ['Normal (1 s a day)', 1], ['Fast (0.4 s a day)', 0.4]];
  var FIXES = [['pull', 'Pull: a process starts only when the stock after it is under its limit'], ['push', 'Push: release by schedule, no limits'], ['nobreak', 'Remove breakdowns'], ['novar', 'Remove cycle time variation']];
  function opt(list, cur) { return list.map(function (v) { return '<option value="' + esc(v[0]) + '"' + (String(v[0]) === String(cur) ? ' selected' : '') + '>' + esc(v[1]) + '</option>'; }).join(''); }
  JD.flow3d = function (host, api) {
    var ui = { guess: '', speed: 1, fix: 'pull', A: null, B: null }, view = null, raf = 0, lastT = 0, failed = false, play = null, root, sig = '';
    host.innerHTML = '<section class="jd-box vm-f3"><h4>3D flow</h4><p class="jd-sub vm-f3-q"></p><div class="vm-f3-chart"></div><div class="vm-f3-view"></div>' +
      '<div class="vm-f3-row" role="group" aria-label="Camera"><button type="button" class="jd-btn" data-c="overview">Overview</button><button type="button" class="jd-btn" data-c="left">Left half</button><button type="button" class="jd-btn" data-c="right">Right half</button><button type="button" class="jd-btn" data-c="customer">Customer</button><button type="button" class="jd-btn" data-c="top">Top</button><button type="button" class="jd-btn" data-n="l" aria-label="Rotate left">\u21b6</button><button type="button" class="jd-btn" data-n="r" aria-label="Rotate right">\u21b7</button></div>' +
      '<div class="vm-f3-row"><label>Your guess: where will the most stock sit, on average? <select data-s="guess"></select></label></div>' +
      '<div class="vm-f3-row"><button type="button" class="jd-btn solid" data-a="runA">Run the map and watch it</button><label>Speed <select data-s="speed">' + opt(SPEEDS.map(function (s) { return [s[1], s[0]]; }), ui.speed) + '</select></label><span class="vm-f3-clock" aria-hidden="true"></span></div>' +
      '<div class="vm-f3-fix" hidden><div class="vm-f3-row"><label>Now change one thing: <select data-s="fix">' + opt(FIXES, ui.fix) + '</select></label><button type="button" class="jd-btn solid" data-a="runB">Run it again with the change</button></div></div>' +
      '<p class="vm-f3-fb" role="status" aria-live="polite"></p><div class="vm-f3-res"></div>' +
      '<p class="jd-sub">The map you built in the studio is run for 12 days (the first 2 are warm-up, not counted). A lamp on each process: green working, amber waiting for input, blue waiting because the output is full, red broken down. Crates are units waiting at a stock point; a gold frame marks a supermarket or lane limit. One seeded run, not a forecast: the same map and settings give the same run.</p></section>';
    root = host.querySelector('.vm-f3'); function $(q) { return root.querySelector(q); }
    function work() { return api.work(); }
    function base() { var w = work(), d = S.defaults(w); d.days = 12; d.warmDays = 2; d.trace = true; return d; }
    function names() { var w = work(), a = S.model(w); var out = []; for (var j = 1; j < a.bufs.length; j++) out.push([a.bufs[j].name || 'Stock ' + j, (j === a.bufs.length - 1 ? 'Finished goods' : (a.bufs[j].name || 'Stock ' + j))]); return out; }
    function fillGuess() { var w = work(), chk = S.check(w, base()).filter(function (x) { return x.sev === 'error'; }); var sel = $('[data-s="guess"]'); if (chk.length) { sel.innerHTML = '<option value="">fix the map first</option>'; return; } var L = names(); sel.innerHTML = '<option value="">choose a stock point</option>' + L.map(function (x, i) { return '<option value="' + i + '"' + (String(ui.guess) === String(i) ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join(''); }
    function q() { $('.vm-f3-q').textContent = ui.B ? 'Compare the two runs. What happened to the stock, to the lead time, and to the customer?' : ui.A ? 'Change one thing and run again. What do you expect to happen to lead time and to service?' : 'Before you run it: where in this value stream will the most stock sit, and will the customer be served?'; }
    function mk() { if (view || failed || !host.isConnected) return; if (!g.VM3D) { g.addEventListener('vm3d-ready', mk, { once: true }); return; }
      view = g.VM3D.create($('.vm-f3-view'), {}); if (!view) { failed = true; $('.vm-f3-view').hidden = true; root.querySelector('[role=group]').hidden = true; $('.vm-f3-fb').textContent = '3D is not available in this browser. The results below still use the same model.'; return; } }
    var restSig = '', restN = 0;
    function rest() { if (!view || play) return; var w = work(), sg = JSON.stringify(w); if (sg === restSig) return; restSig = sg; var r = S.run(w, base()); if (r.ok) { view.setRun(r); view.at(0); } }
    function settingsFor(fix) { var s = base(); if (fix === 'pull') s.mode = 'pull'; else if (fix === 'push') s.mode = 'push'; else if (fix === 'nobreak') s.breakdowns = false; else if (fix === 'novar') s.cv = 0; return s; }
    function run(which) {
      var w = work(), s = which === 'B' ? settingsFor(ui.fix) : base(), r = S.run(w, s);
      if (!r.ok) { $('.vm-f3-fb').textContent = 'The map cannot be simulated yet: ' + r.errors[0]; return; }
      if (which === 'A') { ui.A = r; ui.B = null; sig = JSON.stringify(w); $('.vm-f3-fix').hidden = true; $('.vm-f3-res').innerHTML = ''; } else ui.B = r;
      play = { r: r, which: which, tm: 0, done: false }; chartRow = -2; if (view) view.setRun(r);
      $('.vm-f3-fb').textContent = which === 'B' ? 'Replaying the same map with: ' + FIXES.filter(function (f) { return f[0] === ui.fix; })[0][1].toLowerCase() + '.' : 'Replaying 12 days of the map (' + r.mode + ').'; q();
    }
    function finish(P) {
      var A = ui.A, B = ui.B, r = P.r;
      if (P.which === 'A') {
        var big = r.inv.reduce(function (a, b) { return b.avg > a.avg ? b : a; }, { avg: -1 }), L = names(), gi = ui.guess === '' ? -1 : Number(ui.guess), hit = gi >= 0 && r.inv[gi] && r.inv[gi].name === big.name;
        var txt = (gi >= 0 ? 'You guessed ' + L[gi][1] + (hit ? ', and that is where the most stock sat. ' : '; the most stock sat at ' + (big.name || 'one stock point') + ' (' + r1(big.avg) + ' units on average). ') : 'You did not pick a stock point. ') +
          'Lead time ' + r2(r.leadDays) + ' days, ' + r1(r.avgWip) + ' units in the stream on average, ' + r1(r.throughput) + ' shipped a day against demand of ' + r1(r.demandPerDay) + ', service level ' + r1(r.serviceLevel) + '%.' + (r.bottleneck ? ' ' + r.bottleneck.name + ' is the busiest process at ' + r1(r.bottleneck.util) + '% utilisation.' : '');
        $('.vm-f3-fb').textContent = txt; $('.vm-f3-fix').hidden = false;
      } else $('.vm-f3-fb').textContent = 'Lead time goes from ' + r2(A.leadDays) + ' to ' + r2(B.leadDays) + ' days, stock in the stream from ' + r1(A.avgWip) + ' to ' + r1(B.avgWip) + ' units, service level from ' + r1(A.serviceLevel) + '% to ' + r1(B.serviceLevel) + '%. One seeded run each: confirm with real data before you promise anything.';
      var h = '<div class="jd-scroll"><table class="jd-table"><caption>Run results (simulated, 10 counted days)</caption><thead><tr><th scope="col"></th><th scope="col">First run</th>' + (B ? '<th scope="col">With the change</th>' : '') + '</tr></thead><tbody>';
      [['Scheduling', function (x) { return x.mode; }], ['Lead time (days)', function (x) { return r2(x.leadDays); }], ['Stock in the stream (units)', function (x) { return r1(x.avgWip); }], ['Shipped a day', function (x) { return r1(x.throughput); }], ['Service level (%)', function (x) { return r1(x.serviceLevel); }], ['Backorders at the end', function (x) { return String(x.backlog); }]].forEach(function (rw) { h += '<tr><th scope="row">' + rw[0] + '</th><td>' + esc(rw[1](A)) + '</td>' + (B ? '<td>' + esc(rw[1](B)) + '</td>' : '') + '</tr>'; });
      $('.vm-f3-res').innerHTML = h + '</tbody></table></div>'; q();
    }
    var chartRow = -2;
    function chart() { var el = host.querySelector('.vm-f3-chart'); if (!el || !g.LS3D || !play) return; var tr = play.r.trace, rows = tr.rows, k = 0; while (k + 1 < rows.length && rows[k + 1].t <= play.tm) k++; if (k === chartRow && el.firstChild) return; chartRow = k;
      var q = rows[k].q, n = tr.names.length, mx = 10, bars = q.map(function (c, j) { if (c > mx) mx = c; var cap = tr.caps && tr.caps[j]; return { label: j === 0 ? 'Raw material' : j === n ? 'Finished goods' : 'Before ' + tr.names[j], value: c, color: j === 0 || j === n ? '#8c8f94' : '#e0b25a', text: c + ' units' + (cap && isFinite(cap) ? ' (limit ' + cap + ')' : '') }; });
      g.LS3D.barChart(el, { title: 'Stock at each stock point, day ' + (Math.floor(rows[k].t / tr.avail) + 1) + ' (model)', unit: 'units', max: mx * 1.1, bars: bars }); }
    function frame(ts) { raf = 0; if (!host.isConnected) { if (view) view.dispose(); view = null; return; } var dt = lastT ? Math.min(0.1, (ts - lastT) / 1000) : 0.016; lastT = ts;
      if (play && !play.done && view) { var rows = play.r.trace.rows, end = rows[rows.length - 1].t, perDay = play.r.trace.avail; play.tm += dt * perDay / ui.speed; if (play.tm >= end) { play.tm = end; play.done = true; finish(play); } $('.vm-f3-clock').textContent = 'Day ' + (Math.floor(play.tm / perDay) + 1) + ' of ' + play.r.settings.days; }
      if (view) { if (play) { view.at(play.tm); chart(); } else if (++restN % 45 === 1) rest(); view.render(dt); } raf = g.requestAnimationFrame(frame); }
    root.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var c = b.getAttribute('data-c'), n = b.getAttribute('data-n'), a = b.getAttribute('data-a');
      if (c && view) view.camera(c); else if (n && view) view.nudge(n === 'l' ? 0.25 : -0.25); else if (a === 'runA') run('A'); else if (a === 'runB') run('B'); });
    function onSet(e) { var k = e.target.getAttribute && e.target.getAttribute('data-s'); if (!k) return; ui[k] = (k === 'speed') ? Number(e.target.value) : e.target.value; }
    root.addEventListener('input', onSet); root.addEventListener('change', onSet);
    var api2 = { refresh: function () { fillGuess(); if (ui.A && JSON.stringify(work()) !== sig) { ui.A = ui.B = null; play = null; $('.vm-f3-fix').hidden = true; $('.vm-f3-res').innerHTML = ''; $('.vm-f3-fb').textContent = 'The map changed in the studio, so the last run no longer applies. Run it again.'; q(); } },
      run: run, state: function () { return ui; }, finish: function () { if (!play) return; play.tm = play.r.trace.rows[play.r.trace.rows.length - 1].t; play.done = true; if (view) view.at(play.tm); finish(play); } };
    host.flow3d = api2; fillGuess(); mk(); q(); raf = g.requestAnimationFrame(frame); return api2;
  };
})(typeof window !== 'undefined' ? window : globalThis);
