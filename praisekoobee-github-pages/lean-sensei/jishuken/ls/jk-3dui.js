/* The 3D line panel under the Gemba studio: guess which station is the constraint, check it against the model, try one countermeasure and see what it does to output, lead time and OEE.
   Every number comes from JD.jk.model, the same model the studio uses. This panel shows the model's true state, which the studio makes you earn by observing and measuring:
   use it after an investigation to check your reading, not instead of one. Illustrative made-up plants only. JD.line3d(host, {state, env}) -> { update() } */
(function (g) {
  var JD = g.JD = g.JD || {}, J = JD.jk, V = JD.viz, C = JD.calc, esc = V.esc;
  var r1 = function (x) { return isFinite(x) ? C.round(x, 1).toFixed(1) : '-'; };
  function opt(list, cur) { return list.map(function (v) { return '<option value="' + esc(v[0]) + '"' + (String(v[0]) === String(cur) ? ' selected' : '') + '>' + esc(v[1]) + '</option>'; }).join(''); }
  JD.line3d = function (host, api) {
    var ui = { guess: '', cm: '', done: false }, view = null, raf = 0, lastT = 0, failed = false, root, trial = null, sig = '';
    host.innerHTML = '<section class="jd-box jk-f3"><h4>3D: the line as the model sees it</h4><p class="jd-sub jk-f3-q"></p><div class="jk-f3-chart"></div><div class="jk-f3-view"></div>' +
      '<div class="jk-f3-row" role="group" aria-label="Camera"><button type="button" class="jd-btn" data-c="overview">Overview</button><button type="button" class="jd-btn" data-c="constraint">Constraint</button><button type="button" class="jd-btn" data-c="board">Board</button><button type="button" class="jd-btn" data-c="top">Top</button><button type="button" class="jd-btn" data-n="l" aria-label="Rotate left">\u21b6</button><button type="button" class="jd-btn" data-n="r" aria-label="Rotate right">\u21b7</button></div>' +
      '<div class="jk-f3-row"><label>Your read: which station limits the line? <select data-s="guess"></select></label><button type="button" class="jd-btn solid" data-a="check">Check my read</button></div>' +
      '<div class="jk-f3-fix" hidden><div class="jk-f3-row"><label>Now try one countermeasure: <select data-s="cm"></select></label><button type="button" class="jd-btn solid" data-a="try">Show what it does</button><button type="button" class="jd-btn" data-a="back">Back to the current line</button></div></div>' +
      '<p class="jk-f3-fb" role="status" aria-live="polite"></p><div class="jk-f3-res"></div>' +
      '<p class="jd-sub">This view shows the model\'s true state of the line, which the studio makes you find out by observing, measuring and testing. Use it after your investigation to check your reading, not instead of one. Lamps: green under 80% busy, amber 80 to 97%, red at the limit. Crates are the queue in front of each station; the ring marks the constraint. Made-up plants, illustrative only.</p></section>';
    root = host.querySelector('.jk-f3'); function $(q) { return root.querySelector(q); }
    function st() { return api.state(); } function env() { return api.env(); }
    function model(applied) { return J.model(env(), { cycle: st().cycle, applied: applied }); }
    function fillSel() {
      var e = env(), ids = J.allLosses(e, st().cycle).map(function (l) { return l.id; }), fx = J.fixes(e).filter(function (f) { return ids.indexOf(f.loss) >= 0 && st().applied.indexOf(f.id) < 0; }).concat(J.DECOYS.filter(function (d) { return st().applied.indexOf(d.id) < 0; }));
      fx.sort(function (a, b) { return a.id < b.id ? -1 : 1; });
      $('[data-s="guess"]').innerHTML = '<option value="">choose a station</option>' + opt(e.stations.map(function (s, i) { return [i, s.name]; }), ui.guess);
      $('[data-s="cm"]').innerHTML = opt(fx.map(function (f) { return [f.id, f.name]; }), ui.cm || (fx[0] && fx[0].id)); if (!ui.cm && fx[0]) ui.cm = fx[0].id;
    }
    function q() { $('.jk-f3-q').textContent = trial ? 'Compare the line before and after. Did the constraint move, and what did it do to the queues?' : ui.done ? 'Pick one countermeasure and see what the model does with it. What do you expect to happen to output and to lead time?' : 'Which station do you think limits this line? Look at where the queues are, then check your read.'; }
    function mk() { if (view || failed || !host.isConnected) return; if (!g.JK3D) { g.addEventListener('jk3d-ready', mk, { once: true }); return; }
      view = g.JK3D.create($('.jk-f3-view'), {}); if (!view) { failed = true; $('.jk-f3-view').hidden = true; root.querySelector('[role=group]').hidden = true; $('.jk-f3-fb').textContent = '3D is not available in this browser. The results below still use the same model.'; return; } show(); }
    function chart(e, m) { var el = host.querySelector('.jk-f3-chart'); if (!el || !g.LS3D || !m) return; var r1 = function (x) { return Math.round(x * 10) / 10; };
      var bars = m.stations.map(function (s, i) { var p = Math.round(s.rho * 100); return { label: s.name + (i === m.constraint ? ' (constraint)' : ''), value: p, color: s.rho >= 0.97 ? '#ff6b5b' : s.rho >= 0.8 ? '#ffb000' : '#3ddc6a', text: p + '% busy, queue ' + r1(s.queue) }; });
      g.LS3D.barChart(el, { title: 'Output ' + r1(m.th) + ' of ' + r1(m.demand) + ' ' + e.unit + ' a shift, lead time ' + r1(m.lt) + ' h, OEE at the constraint ' + r1(m.oee) + '%', unit: '%', max: 110, bars: bars, lines: [{ value: 97, label: 'at the limit (97%)', color: '#ffffff' }] }); }
    function show() { if (!view) return; var s = st(), applied = trial ? s.applied.concat([trial.cm]) : s.applied; chart(env(), model(applied)); view.setModel(env(), model(applied), trial ? 'With: ' + trial.name : 'Cycle ' + s.cycle + (s.applied.length ? ' \u00b7 ' + s.applied.length + ' countermeasure' + (s.applied.length > 1 ? 's' : '') + ' kept' : '')); }
    function table(a, b) {
      var rows = [['Output a shift (' + env().unit + ')', 'th'], ['Lead time (h)', 'lt'], ['Work in process (' + env().unit + ')', 'wip'], ['OEE at the constraint (%)', 'oee']], h = '<div class="jd-scroll"><table class="jd-table"><caption>Model results for one shift (illustrative)</caption><thead><tr><th scope="col"></th><th scope="col">Now</th><th scope="col">With the countermeasure</th></tr></thead><tbody>';
      rows.forEach(function (r) { h += '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + r1(a[r[1]]) + '</td><td>' + r1(b[r[1]]) + '</td></tr>'; });
      h += '<tr><th scope="row">Constraint</th><td>' + esc(a.constraintName) + '</td><td>' + esc(b.constraintName) + '</td></tr>'; return h + '</tbody></table></div>';
    }
    function frame(ts) { raf = 0; if (!host.isConnected) { if (view) view.dispose(); view = null; return; } var dt = lastT ? Math.min(0.1, (ts - lastT) / 1000) : 0.016; lastT = ts; if (view) view.render(dt); raf = g.requestAnimationFrame(frame); }
    function onClick(e) { var b = e.target.closest('button'); if (!b) return; var c = b.getAttribute('data-c'), n = b.getAttribute('data-n'), a = b.getAttribute('data-a');
      if (c && view) view.camera(c); else if (n && view) view.nudge(n === 'l' ? 0.25 : -0.25);
      else if (a === 'check') { var m = model(st().applied), gi = ui.guess === '' ? -1 : Number(ui.guess), hit = gi === m.constraint; ui.done = true; $('.jk-f3-fix').hidden = false;
        $('.jk-f3-fb').textContent = (gi >= 0 ? (hit ? 'You read it right: ' : 'You picked ' + env().stations[gi].name + '. The model says it is ') : 'You did not pick a station. The model says it is ') + m.constraintName + ', at ' + Math.round(m.stations[m.constraint].rho * 100) + '% busy with a queue of ' + r1(m.stations[m.constraint].queue) + '. Output is ' + r1(m.th) + ' of ' + r1(m.demand) + ' ' + env().unit + ' a shift, with a lead time of ' + r1(m.lt) + ' h.' + (hit ? '' : ' A long queue in front of a station often points at the station after it, not at the one holding the queue.'); if (view) view.camera('constraint'); q(); }
      else if (a === 'try') { var all = J.fixes(env()).concat(J.DECOYS), f = all.filter(function (x) { return x.id === ui.cm; })[0]; if (!f) return; trial = { cm: f.id, name: f.name }; var A = model(st().applied), B = model(st().applied.concat([f.id])); show();
        $('.jk-f3-fb').textContent = 'With "' + f.name + '" output goes from ' + r1(A.th) + ' to ' + r1(B.th) + ' ' + env().unit + ' a shift and lead time from ' + r1(A.lt) + ' to ' + r1(B.lt) + ' h; the constraint is ' + (A.constraint === B.constraint ? 'still ' : 'now ') + B.constraintName + '. This is a model result, not a test: in the studio you still have to run the experiment and keep or drop the change.'; $('.jk-f3-res').innerHTML = table(A, B); q(); }
      else if (a === 'back') { trial = null; $('.jk-f3-res').innerHTML = ''; $('.jk-f3-fb').textContent = ''; show(); q(); } }
    root.addEventListener('click', onClick);
    function onSet(e) { var k = e.target.getAttribute && e.target.getAttribute('data-s'); if (!k) return; ui[k] = e.target.value; }
    root.addEventListener('input', onSet); root.addEventListener('change', onSet);
    var api2 = { update: function () { var s = JSON.stringify([st().env, st().cycle, st().applied]); if (s !== sig) { sig = s; ui.guess = ''; ui.cm = ''; ui.done = false; trial = null; $('.jk-f3-fix').hidden = true; $('.jk-f3-res').innerHTML = ''; $('.jk-f3-fb').textContent = ''; fillSel(); q(); } show(); },
      state: function () { return ui; }, click: function (a) { var b = root.querySelector('[data-a="' + a + '"]'); if (b) b.click(); } };
    host.jk3d = api2; api2.update(); mk(); raf = g.requestAnimationFrame(frame); return api2;
  };
})(typeof window !== 'undefined' ? window : globalThis);
