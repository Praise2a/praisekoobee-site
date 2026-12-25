/* The 3D line panel of the line balancing simulator: guess, run, read. Uses lb-3d.js for drawing and LB.flow.simulate (with trace) for every number.
   Mounted by LB.sim.mount when opts.line3d is set. All data are illustrative. */
(function (g) {
  var LB = g.LB = g.LB || {}, E = LB.engine, F = LB.flow, V = LB.viz, esc = V.esc, r2 = function (x) { return E.round(x, 2); };
  var SPEEDS = [['1x', 1], ['3x', 3], ['8x', 8]], CVS = [[0, 'None'], [0.1, 'Some (10%)'], [0.25, 'A lot (25%)']], BUFS = [['inf', 'Unlimited'], [3, '3 parts'], [1, '1 part'], [0, 'None']];
  var JOBS = 60;
  /* api: {st: function () state, move: function (id, station), pick: function (id)} */
  LB.line3d = function (host, api) {
    var hintId = 'lbl3h' + Math.random().toString(36).slice(2, 7), ui = { speed: 3, cv: 0, buf: 'inf', guess: '', run: false, finished: false, msg: '' }, view = null, raf = 0, lastT = 0, tr = null, res = null, sig = '', tNow = 0, root, model = null;
    function stations() { var st = api.st(), loads = E.stationLoads(st.tasks, st.assign, st.stations); return loads.map(function (l, i) { return { no: i + 1, load: E.round(l, 6), tasks: st.tasks.filter(function (t) { return st.assign[t.id] === i + 1; }).map(function (t) { return { id: t.id, time: t.time, name: t.name }; }) }; }); }
    function mkModel() {
      var st = api.st(), un = st.tasks.filter(function (t) { return typeof st.assign[t.id] !== 'number' || st.assign[t.id] < 1 || st.assign[t.id] > st.stations; }).map(function (t) { return { id: t.id, time: t.time, name: t.name }; });
      return { stations: stations(), unassigned: un, cycle: st.cycle, unit: st.unit, selected: st.sel };
    }
    function build() {
      var m = model, act = [], times = []; m.stations.forEach(function (s, i) { if (s.load > 0) { act.push(i); times.push(s.load); } });
      if (!times.length) { tr = null; res = null; return; }
      var gaps = []; for (var i = 0; i < times.length - 1; i++) gaps.push(ui.buf === 'inf' ? Infinity : Number(ui.buf));
      var cfg = { times: times, jobs: JOBS, warmup: 10, cv: ui.cv, seed: 3, buffers: gaps, trace: true }, r = F.simulate(cfg), maxT = Math.max.apply(null, times);
      var S = r.S, D = r.D; tr = { order: act, S: S, D: D, p: r.p, N: JOBS, cycle: maxT };
      res = { thr: r.throughput, util: r.utilization, times: times, act: act, maxT: maxT, end: D[JOBS - 1][times.length - 1] };
      tNow = 0; ui.finished = false;
    }
    function chart() { var el = root && root.querySelector('.lb-l3-chart'); if (!el || !g.LS3D || !model) return; var mx = model.cycle || 1;
      var bars = model.stations.map(function (s) { mx = Math.max(mx, s.load); return { label: 'Station ' + s.no, value: s.load, color: s.load > model.cycle + 1e-9 ? '#ff6b5b' : '#e0b25a', text: r2(s.load) + ' ' + model.unit }; });
      g.LS3D.barChart(el, { title: 'Work content per station against the target cycle (' + model.unit + ')', unit: model.unit, max: mx * 1.1, bars: bars, lines: [{ value: model.cycle, label: 'Target cycle ' + model.cycle + ' ' + model.unit, color: '#ffffff' }] }); }
    function sigOf() { return JSON.stringify([model.stations.map(function (s) { return s.load; }), model.cycle, ui.cv, ui.buf]); }
    function opt(list, cur) { return list.map(function (v) { return '<option value="' + v[0] + '"' + (String(v[0]) === String(cur) ? ' selected' : '') + '>' + esc(v[1]) + '</option>'; }).join(''); }
    function dom() {
      host.innerHTML = '<section class="lb-box lb-l3"><h4>3D line</h4><p class="lb-sub lb-l3-q"></p><div class="lb-l3-chart"></div><div class="lb-l3-view" tabindex="-1"></div>' +
        '<div class="lb-l3-cam" role="group" aria-label="Camera"><button type="button" class="lb-btn" data-c="overview">Overview</button><button type="button" class="lb-btn" data-c="line">Along the line</button><button type="button" class="lb-btn" data-c="bars">Task stacks</button><button type="button" class="lb-btn" data-c="top">From above</button><span class="lb-gap"></span><button type="button" class="lb-btn" data-n="l" aria-label="Turn left">&#8630;</button><button type="button" class="lb-btn" data-n="r" aria-label="Turn right">&#8631;</button><button type="button" class="lb-btn" data-n="i" aria-label="Zoom in">+</button><button type="button" class="lb-btn" data-n="o" aria-label="Zoom out">&minus;</button></div>' +
        '<div class="lb-l3-ctl"><label>Your guess: which station will pile up work? <select data-s="guess"></select></label><label>Part times vary <select data-s="cv">' + opt(CVS, ui.cv) + '</select></label><label>Space between stations <select data-s="buf">' + opt(BUFS, ui.buf) + '</select></label></div>' +
        '<div class="lb-l3-ctl"><button type="button" class="lb-btn lb-l3-run" data-a="run" aria-describedby="' + hintId + '">Run</button><button type="button" class="lb-btn" data-a="restart">Restart</button><label>Speed <select data-s="speed">' + opt(SPEEDS.map(function (s) { return [s[1], s[0]]; }), ui.speed) + '</select></label><span class="lb-sub lb-l3-hint" id="' + hintId + '"></span></div>' +
        '<div class="lb-l3-kpi"></div><p class="lb-l3-fb" role="status" aria-live="polite"></p><p class="lb-sub">Click a task block in the 3D view to pick it, then click a station (its name tag, its bench or its pad) to move it there; the board below does the same, and works with the keyboard. Parts are the flow model\'s result for your layout: waiting parts pile up in front of the slowest station, and a station that cannot pass its part on shows amber.</p></section>';
      root = host.querySelector('.lb-l3'); root.addEventListener('click', onClick); root.addEventListener('change', onSet);
    }
    function guessOpts() { var o = '<option value="">choose a station</option>', act = []; model.stations.forEach(function (s) { if (s.load > 0) o += '<option value="' + s.no + '"' + (String(ui.guess) === String(s.no) ? ' selected' : '') + '>Station ' + s.no + ' (' + r2(s.load) + ' ' + esc(model.unit) + ')</option>'; }); return o; }
    function onSet(e) { var k = e.target.getAttribute && e.target.getAttribute('data-s'); if (!k) return; var v = e.target.value; if (k === 'speed') ui.speed = Number(v); else if (k === 'guess') ui.guess = v; else { ui[k] = k === 'cv' ? Number(v) : v; ui.run = false; sig = ''; update(); } }
    function onClick(e) { var b = e.target.closest('button'); if (!b) return; var a = b.getAttribute('data-a'), c = b.getAttribute('data-c'), n = b.getAttribute('data-n');
      if (c && view) { view.camera(c); return; } if (n && view) { if (n === 'l') view.nudge(0.25); else if (n === 'r') view.nudge(-0.25); else if (n === 'i') view.nudge(0, 0.8); else view.nudge(0, 1.25); return; }
      if (a === 'run') { if (!tr) return; if (ui.finished) { tNow = 0; ui.finished = false; } ui.run = !ui.run; if (ui.run) fb(''); btn(); return; }
      if (a === 'restart') { tNow = 0; ui.run = false; ui.finished = false; fb(''); btn(); } }
    function btn() { var b = root.querySelector('.lb-l3-run'), hn = root.querySelector('.lb-l3-hint'); if (b) { b.textContent = ui.run ? 'Pause' : (ui.finished ? 'Run again' : (tNow > 0 ? 'Resume' : 'Run')); b.disabled = !tr; } if (hn) hn.textContent = tr ? '' : 'Put at least one task on a station to run the line.'; }
    function fb(m) { var e = root.querySelector('.lb-l3-fb'); if (e) e.textContent = m || ''; }
    function question() { var q = root.querySelector('.lb-l3-q'), st = api.st(); var un = model.unassigned.length; q.textContent = !model.stations.some(function (s) { return s.load > 0; }) ? 'Nothing is assigned yet. Which tasks have no predecessor, and so can go to station 1?' : un ? un + ' task' + (un === 1 ? ' is' : 's are') + ' still unassigned, so this line builds only part of the product. Which station would you give them to?' : 'Which station is the slowest, and what will you see in front of it when the line runs?'; }
    function kpi() {
      var k = root.querySelector('.lb-l3-kpi'); if (!res) { k.innerHTML = ''; return; } var st = api.st(), unit = st.unit, per = unit === 'min' ? 60 : 1, perT = unit === 'min' ? 'per hour' : 'per ' + unit;
      var waiting = 100 - res.util.reduce(function (a, b) { return a + b; }, 0) / res.util.length, ideal = per / res.maxT;
      var cells = [['Slowest station', r2(res.maxT) + ' ' + unit + ' (station ' + (res.act[res.times.indexOf(res.maxT)] + 1) + ')'], ['Target cycle', st.cycle > 0 ? r2(st.cycle) + ' ' + unit : 'not set'], ['Output if nothing varies', r2(ideal) + ' ' + perT], ['Output in this run (model)', r2(res.thr * per) + ' ' + perT], ['Operator time waiting', r2(waiting) + '%']];
      k.innerHTML = cells.map(function (c) { return '<div class="lb-k"><span>' + esc(c[0]) + '</span><b>' + esc(c[1]) + '</b></div>'; }).join('');
    }
    function finish() {
      ui.finished = true; ui.run = false; var slow = res.act[res.times.indexOf(res.maxT)] + 1, msg = 'Finished ' + JOBS + ' parts. Output was ' + r2(res.thr * (api.st().unit === 'min' ? 60 : 1)) + (api.st().unit === 'min' ? ' per hour' : ' per ' + api.st().unit) + ', set by station ' + slow + ' at ' + r2(res.maxT) + ' ' + api.st().unit + '. Operators spent ' + r2(100 - res.util.reduce(function (a, b) { return a + b; }, 0) / res.util.length) + '% of their time waiting.';
      if (ui.guess) msg += ' You guessed station ' + ui.guess + (Number(ui.guess) === slow ? ': right, that is the one that limits the line.' : ': the slowest is station ' + slow + '. Look at where the parts queued.');
      fb(msg); btn(); }
    function update() {
      model = mkModel(); chart(); var s = sigOf(), gs = root.querySelector('[data-s="guess"]'); if (gs) gs.innerHTML = guessOpts();
      if (s !== sig) { sig = s; ui.run = false; build(); fb(''); if (view) { view.layout(model); view.play(tr); view.at(0); } else if (!view && viewHost) mkView(); }
      else if (view) { view.layout(model); view.play(tr); view.at(tNow); }
      question(); kpi(); btn();
    }
    var viewHost = null;
    function mkView() {
      if (view || !root.isConnected) return; viewHost = root.querySelector('.lb-l3-view'); if (!g.LB3D) { g.addEventListener('lb3d-ready', mkView, { once: true }); return; }
      view = g.LB3D.create(viewHost, { label: 'Real-time 3D view of an assembly line. Behind each station is a stack of task blocks whose height is the task time. The numbers beside the view list the same loads.' });
      if (!view) { viewHost.innerHTML = '<p class="lb-sub" style="padding:12px">3D is not available in this browser. The station table below shows the same layout.</p>'; root.querySelector('.lb-l3-cam').style.display = 'none'; return; }
      view.onPick(function (id) { if (id.type === 'task') api.pick(id.id); else if (id.type === 'station') { var sel = api.st().sel; if (sel) api.move(sel, id.no); } });
      view.layout(model); view.play(tr); view.at(tNow);
    }
    var chartOk = false;
    function frame(ts) {
      raf = 0; if (!host.isConnected) { if (view) view.dispose(); view = null; return; }
      var dt = lastT ? Math.min(0.1, (ts - lastT) / 1000) : 0.016; lastT = ts; if (!chartOk && g.LS3D) { chartOk = true; chart(); }
      if (ui.run && tr) { tNow += dt * ui.speed * tr.cycle / 1.2; if (tNow >= res.end + tr.cycle) { tNow = res.end + tr.cycle; finish(); } if (view) view.at(tNow); }
      if (view) view.render(dt); raf = g.requestAnimationFrame(frame);
    }
    dom(); model = mkModel(); chart(); sig = sigOf(); build(); root.querySelector('[data-s="guess"]').innerHTML = guessOpts(); question(); kpi(); btn(); mkView(); raf = g.requestAnimationFrame(frame);
    host.line3d = { update: update, state: function () { return { ui: ui, tr: tr, res: res, tNow: tNow, model: model }; }, run: function (b) { ui.run = b !== false; btn(); }, seek: function (t) { tNow = t; if (view) view.at(t); }, finish: function () { tNow = res.end + tr.cycle - 0.001; ui.run = true; }, get view() { return view; } };
    return host.line3d;
  };
})(typeof window !== 'undefined' ? window : globalThis);
