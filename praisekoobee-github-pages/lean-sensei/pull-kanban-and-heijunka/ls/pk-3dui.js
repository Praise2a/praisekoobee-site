/* The 3D plant tab of the pull and heijunka simulator: controls, guided steps, live figures and the 3D view (pk-3d.js).
   Numbers come from JD.pk.trace, which repeats the arithmetic of the model behind the other tabs. Everything is illustrative. */
(function (g) {
  var JD = g.JD = g.JD || {}, V = JD.viz, P = JD.pk, C = JD.calc, X = JD.simui = JD.simui || {}, esc = V.esc, f0 = function (x) { return String(Math.round(x)); }, f1 = function (x) { return String(C.round(x, 1)); };
  var PERIOD = 0.9, SPEEDS = [['1x', 1], ['3x', 3], ['8x', 8]], FILL_GOAL = 95;
  X.plant = function (host, st, onChange) {
    var sim = st.sim, ui = st.plant = st.plant || { mode: 'push', speed: 3, done: {}, msg: '' }, view = null, raf = 0, pos = 0, lastT = 0, lastS = -2, run = false, tr = null, finished = false, root = host;
    var sized = function () { return C.kanban(sim.D, sim.L, 0.2, sim.C).cards; };
    function build() { tr = P.trace(sim, ui.mode); pos = 0; lastS = -2; lastChart = -2; finished = false; if (view) { view.show(initial(), 0, inf()); } }
    function inf() { return { mode: ui.mode, C: Number(sim.C), K: Number(sim.K), L: Number(sim.L) }; }
    function initial() {
      if (ui.mode === 'push') { var pipe = []; for (var i = 0; i < sim.L; i++) pipe.push(Number(sim.D)); return { t: -1, d: 0, x: 0, short: 0, stock: sim.D * sim.L, arrived: 0, started: 0, pipe: pipe, free: 0, inUse: 0, wip: sim.D * sim.L * 2 }; }
      var s0 = Math.min(sim.K, Math.ceil(sim.D * sim.L / sim.C)) * sim.C; return { t: -1, d: 0, x: 0, short: 0, stock: s0, arrived: 0, started: 0, pipe: [], free: sim.K - s0 / sim.C, inUse: s0 / sim.C, wip: s0 };
    }
    function opt(list, cur) { return list.map(function (v) { return '<option value="' + v[0] + '"' + (String(v[0]) === String(cur) ? ' selected' : '') + '>' + esc(v[1]) + '</option>'; }).join(''); }
    function mkDom() {
      root.innerHTML = '<div class="pk-plant">' +
        '<div class="pk-view" tabindex="-1"></div>' +
        '<div class="pk-cam" role="group" aria-label="Camera"><button type="button" data-c="overview">Overview</button><button type="button" data-c="rack">Supermarket</button><button type="button" data-c="board">Kanban board</button><button type="button" data-c="customer">Customer</button><button type="button" data-c="top">From above</button><span class="pk-gap"></span><button type="button" data-n="l" aria-label="Turn left">&#8630;</button><button type="button" data-n="r" aria-label="Turn right">&#8631;</button><button type="button" data-n="i" aria-label="Zoom in">+</button><button type="button" data-n="o" aria-label="Zoom out">&minus;</button></div>' +
        '<div class="pk-ctl"><div class="pk-seg" role="group" aria-label="Mode"><button type="button" data-m="push">Push</button><button type="button" data-m="pull">Pull</button></div>' +
        '<label>Cards <input type="number" min="1" max="40" step="1" data-s="K" value="' + esc(sim.K) + '"></label><button type="button" data-a="size" title="Cards = demand x lead time x 1.2 / container, rounded up">Use sized (' + sized() + ')</button><button type="button" data-a="less">Remove a card</button>' +
        '<label>Container <select data-s="C">' + opt([[6, '6 units'], [12, '12 units'], [24, '24 units']], sim.C) + '</select></label>' +
        '<label>Lead time <select data-s="L">' + opt([[1, '1 period'], [2, '2 periods'], [4, '4 periods'], [6, '6 periods']], sim.L) + '</select></label>' +
        '<label>Demand swing <select data-s="v">' + opt([[0, '0%'], [0.2, '20%'], [0.4, '40%'], [0.6, '60%']], sim.v) + '</select></label></div>' +
        '<div class="pk-ctl"><button type="button" class="pk-run" data-a="run">Run</button><button type="button" data-a="restart">Restart</button><label>Speed <select data-s="speed">' + opt(SPEEDS.map(function (s) { return [s[1], s[0]]; }), ui.speed) + '</select></label><span class="pk-clock" role="status" aria-live="off"></span></div>' +
        '<div class="pk-note">The plant makes one part number in a machining cell. The customer line takes a different quantity each period. Everything on screen is illustrative: a period is one hour on the clock, and demand is a fixed pattern that is the same for push and pull.</div>' +
        '<ol class="pk-steps" aria-label="Guided steps"><li data-k="push"><b>Run push.</b> Mode Push, press Run. The cell releases a fixed quantity every period, whatever the stock.</li><li data-k="pull"><b>Run pull with the sized loop.</b> Mode Pull, cards set to the sizing formula (button below), press Run.</li><li data-k="tight"><b>Take cards out.</b> Remove one card at a time and run again until the customer line stops, rule six.</li></ol>' +
        '<div class="pk-chart"></div><div class="pk-kpi"></div><p class="pk-fb" role="status" aria-live="polite"></p><div class="pk-tbl"></div><p class="pk-cap">Bins on the rack are stock; bins on the roller conveyor are containers being made; cards on the board are free cards, each one a signal to make a container. In push there is no board, so the stock that nobody asked for goes to the overflow area on the floor. Drag to turn the view, scroll or pinch to zoom.</p></div>';
      root.querySelector('.pk-plant').addEventListener('click', onClick); root.querySelector('.pk-plant').addEventListener('change', onSet); root.querySelector('.pk-plant').addEventListener('input', function (e) { if (e.target.getAttribute && e.target.getAttribute('data-s') === 'K' && e.target.type === 'number') { /* wait for change */ } });
    }
    function mkView() {
      if (view || !root.isConnected) return; var vh = root.querySelector('.pk-view'); if (!vh) return;
      if (!g.PK3D) { g.addEventListener('pk3d-ready', mkView, { once: true }); return; } view = g.PK3D.create(vh, { label: 'Real-time 3D view of a machining cell, a kanban supermarket and a customer line. The figures below the view list the same state.' });
      if (!view) { vh.innerHTML = '<p class="pk-nogl">3D is not available in this browser. The figures and the table below show the same run.</p>'; root.querySelector('.pk-cam').style.display = 'none'; return; }
      view.show(initial(), 0, inf());
    }
    function setMode() { root.querySelectorAll('[data-m]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-m') === ui.mode ? 'true' : 'false'); }); var cards = root.querySelectorAll('[data-s="K"],[data-a="size"],[data-a="less"]'); cards.forEach(function (c) { c.disabled = ui.mode === 'push'; }); }
    function steps() { root.querySelectorAll('.pk-steps li').forEach(function (li) { li.classList.toggle('done', !!ui.done[li.getAttribute('data-k')]); }); }
    function onSet(e) {
      var el = e.target, k = el.getAttribute && el.getAttribute('data-s'); if (!k) return;
      if (k === 'speed') { ui.speed = Number(el.value); return; }
      var v = Number(String(el.value).replace(',', '.')); if (!isFinite(v)) return;
      if (k === 'K') { v = Math.max(1, Math.min(40, Math.round(v))); el.value = v; }
      sim[k] = v; run = false; ui.msg = ''; refreshAll(); if (onChange) onChange();
    }
    function onClick(e) {
      var b = e.target.closest('button'); if (!b) return; var a = b.getAttribute('data-a'), m = b.getAttribute('data-m'), c = b.getAttribute('data-c'), n = b.getAttribute('data-n');
      if (m) { ui.mode = m; run = false; setMode(); build(); kpi(); fb(''); return; }
      if (c && view) { view.camera(c); return; }
      if (n && view) { if (n === 'l') view.nudge(0.25); else if (n === 'r') view.nudge(-0.25); else if (n === 'i') view.nudge(0, 0.8); else view.nudge(0, 1.25); return; }
      if (a === 'run') { if (finished) build(); run = !run; runBtn(); return; }
      if (a === 'restart') { run = false; build(); runBtn(); kpi(); fb(''); return; }
      if (a === 'size') { sim.K = sized(); refreshAll(); if (onChange) onChange(); return; }
      if (a === 'less') { if (sim.K > 1) { sim.K = Number(sim.K) - 1; } refreshAll(); if (onChange) onChange(); run = true; runBtn(); return; }
    }
    function refreshAll() { var inp = root.querySelector('[data-s="K"]'); if (inp) inp.value = sim.K; var sz = root.querySelector('[data-a="size"]'); if (sz) sz.textContent = 'Use sized (' + sized() + ')'; var e = P.check(sim); if (e.length) { fb(e[0]); run = false; runBtn(); return; } build(); runBtn(); kpi(); fb(''); setMode(); }
    function runBtn() { var b = root.querySelector('.pk-run'); if (b) b.textContent = run ? 'Pause' : (finished ? 'Run again' : (pos > 0 ? 'Resume' : 'Run')); }
    function fb(m) { var e = root.querySelector('.pk-fb'); if (e) e.textContent = m || ''; }
    function sofar(s) { var d = 0, x = 0, w = 0, sh = 0, n = 0, pk = 0; for (var i = 0; i <= s && i < tr.steps.length; i++) { var q = tr.steps[i]; d += q.d; x += q.x; w += q.wip; sh += q.short; n++; if (q.wip > pk) pk = q.wip; } return { fill: d ? x / d * 100 : 100, avg: n ? w / n : 0, short: sh, peak: pk, n: n }; }
    function chart() { var el = root.querySelector('.pk-chart'); if (!el || !g.LS3D || !tr || !tr.ok) return; var s = pos > 0 ? Math.min(Math.floor(pos), tr.steps.length - 1) : -1, pts = [], sh = [], mx = 10;
      tr.steps.forEach(function (q) { if (q.stock > mx) mx = q.stock; });
      for (var i = 0; i <= s; i++) { pts.push([i + 1, tr.steps[i].stock]); sh.push([i + 1, tr.steps[i].short]); }
      g.LS3D.lineChart(el, { title: 'Stock and customer shortage, period by period (model)', xLabel: 'Period (hours)', yLabel: 'Units', xMax: tr.o.n, yMax: Math.ceil(mx * 1.1 / 10) * 10, cursorX: s >= 0 ? s + 1 : undefined, cursorLabel: 'now', series: [{ name: 'Stock', color: '#ffb000', pts: pts }, { name: 'Short at customer line', color: '#ff6b5b', pts: sh }] }); }
    var lastChart = -2;
    function kpi() {
      { var cs = Math.floor(pos); if (cs !== lastChart) { lastChart = cs; chart(); } }
      if (!tr || !tr.ok) return; var s = Math.min(Math.floor(pos), tr.steps.length - 1), q = s >= 0 && pos > 0 ? tr.steps[s] : initial(), a = pos > 0 ? sofar(s) : { fill: 100, avg: 0, short: 0, peak: 0, n: 0 }, push = ui.mode === 'push';
      var kp = root.querySelector('.pk-kpi'); if (!kp) return;
      kp.innerHTML = [['Period', (pos > 0 ? s + 1 : 0) + ' of ' + tr.o.n], ['Stock now', f0(q.stock) + ' units'], ['In the pipeline', f0(push ? C.sum(q.pipe) : q.pipe.length * sim.C) + ' units'], [push ? 'Cards' : 'Free cards', push ? 'none' : String(q.free) + ' of ' + sim.K], ['Fill rate so far', f1(a.fill) + '%'], ['Average WIP', f1(a.avg) + ' units'], ['Short so far', f0(a.short) + ' units']].map(function (k) { return '<div class="pk-k"><span>' + esc(k[0]) + '</span><b>' + esc(k[1]) + '</b></div>'; }).join('');
      var rows = tr.steps.slice(Math.max(0, s - 5), s + 1); var tb = root.querySelector('.pk-tbl');
      tb.innerHTML = pos > 0 ? '<div class="jd-scroll"><table class="jd-table"><caption>Last periods</caption><thead><tr><th>Period</th><th>Demand</th><th>Delivered</th><th>Short</th><th>Stock</th><th>' + (push ? 'Released' : 'Containers started') + '</th><th>WIP</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr><th scope="row">' + (r.t + 1) + '</th><td>' + f1(r.d) + '</td><td>' + f1(r.x) + '</td><td>' + f1(r.short) + '</td><td>' + f0(r.stock) + '</td><td>' + (push ? f1(r.started) : r.started) + '</td><td>' + f0(r.wip) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '';
      var ck = root.querySelector('.pk-clock'); if (ck) ck.textContent = (push ? 'Push' : 'Pull, ' + sim.K + ' cards of ' + sim.C) + ' | period ' + (pos > 0 ? s + 1 : 0) + ' of ' + tr.o.n;
    }
    function finish() {
      finished = true; run = false; var r = tr.result, o = tr.o, ini = o.D * o.L, end = tr.steps[tr.steps.length - 1], msg;
      if (ui.mode === 'push') { ui.done.push = true; msg = 'Push finished. The customer line was served ' + f1(r.fill) + '% of its demand, but average WIP was ' + f1(r.avg) + ' units and peak WIP ' + f0(r.peak) + (end.stock > ini * 1.5 ? ', still rising at the end (' + f0(end.stock) + ' in stock)' : '') + '. The cell released ' + f1(o.D * o.rate / 100) + ' a period against an average demand of ' + f1(o.D) + ', so the extra went to the floor.'; }
      else { var k = Number(o.K), sz = sized(), brk = r.fill < FILL_GOAL; if (k === sz) ui.done.pull = true; if (k < sz && brk) ui.done.tight = true;
        msg = 'Pull with ' + k + ' cards finished. Fill rate ' + f1(r.fill) + '%, average WIP ' + f1(r.avg) + ' units, peak ' + f0(r.peak) + ', ' + r.starved + ' of ' + o.n + ' periods short. ' + (brk ? 'That is below the ' + FILL_GOAL + '% goal: the customer line stopped ' + r.starved + ' times.' : 'That meets the ' + FILL_GOAL + '% goal.'); if (k > sz) msg += ' More cards than the formula gives only adds stock.'; }
      ui.msg = msg; fb(msg); steps(); runBtn(); kpi(); if (onChange) onChange();
    }
    function frame(ts) {
      raf = 0; if (!root.isConnected) { if (view) view.dispose(); view = null; return; }
      var dt = lastT ? Math.min(0.1, (ts - lastT) / 1000) : 0.016; lastT = ts;
      if (run && tr && tr.ok) { pos += dt * ui.speed / PERIOD; if (pos >= tr.steps.length) { pos = tr.steps.length - 0.0001; finish(); } }
      if (tr && tr.ok && view) { var s = Math.floor(pos), fr = pos - s; if (pos > 0) { if (s !== lastS) { view.show(tr.steps[s], fr, inf()); if (lastS >= -1 || s > 0) view.event('step'); lastS = s; kpi(); } else view.show(tr.steps[s], fr, inf()); } view.render(dt); }
      raf = g.requestAnimationFrame(frame);
    }
    mkDom(); setMode(); steps(); build(); kpi(); mkView(); runBtn(); raf = g.requestAnimationFrame(frame);
    var api = { get view() { return view; }, run: function (b) { run = b !== false; runBtn(); }, seek: function (p) { pos = p; lastS = -2; kpi(); }, state: function () { return { pos: pos, finished: finished, tr: tr, ui: ui }; }, finish: function () { pos = tr.steps.length - 0.0001; run = true; }, setMode: function (m) { ui.mode = m; run = false; setMode(); build(); kpi(); }, refresh: refreshAll, root: root };
    host.pkPlant = api; return api;
  };
})(typeof window !== 'undefined' ? window : globalThis);
