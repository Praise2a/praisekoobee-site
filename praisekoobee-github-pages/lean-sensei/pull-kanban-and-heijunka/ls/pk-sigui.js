/* The "Kanban signals" tab of the pull and heijunka simulator: pick a signal, run it as designed, break its rule, compare. 3D view in pk-sig3d.js, arithmetic in pk-sig.js.
   Everything is illustrative; the wording follows the course lessons and the Library glossary entries on kanban, two-bin, supplier kanban, electronic kanban, FIFO lanes and CONWIP. */
(function (g) {
  var JD = g.JD = g.JD || {}, V = JD.viz, P = JD.pk, C = JD.calc, X = JD.simui = JD.simui || {}, esc = V.esc, f0 = function (x) { return String(Math.round(x)); }, f1 = function (x) { return String(C.round(x, 1)); };
  var PERIOD = 0.9, SPEEDS = [['1x', 1], ['3x', 3], ['8x', 8]];
  /* what each signal means: four plain lines. Sources: course lessons 3.x and the Library glossary (kanban, production kanban, withdrawal kanban, two-bin, supplier kanban, e-kanban, FIFO lanes, CONWIP). */
  var INFO = {
    kanban: { trig: 'The customer line takes a container from the store.', auth: 'The withdrawal card authorises moving a container to the customer. The production card, detached when the container leaves, authorises the cell to make one to replace it.', path: 'Customer line, store, kanban board, cell.', bad: 'Making ahead of the cards. The cell keeps running because it is idle, and the stock goes above what the cards allow.' },
    triangle: { trig: 'The stack falls to the reorder point, where the triangle sits.', auth: 'One batch. The batch size comes from the changeover and the cost of a batch, not from the loop.', path: 'Stack, cell, then back with the batch.', bad: 'Leaving the triangle until the rack is empty. The batch takes a full lead time, so the customer line stops every cycle.' },
    twobin: { trig: 'The front bin is empty.', auth: 'A refill of that bin, while the second bin is used.', path: 'Empty bin, refill, back as the reserve.', bad: 'Leaving the empty bin at the station. The reserve runs out before the refill is back.' },
    supplier: { trig: 'The supplier\'s route comes by and collects the cards.', auth: 'Replacement containers, delivered on the route.', path: 'Card box, truck, supplier, truck, store.', bad: 'Sizing the loop from the supplier\'s lead time alone and forgetting the time between visits.' },
    ekanban: { trig: 'A scan, sensor or system message when material is used.', auth: 'A defined quantity, with the same rules as a card.', path: 'Scanner, order screen, cell. There is no card to see.', bad: 'The limit is no longer visible, so extra orders get keyed in over it.' },
    fifo: { trig: 'A free position in the lane.', auth: 'The cell to make one more container. When the lane is full it stops.', path: 'Cell, lane in order, customer line. The oldest container leaves first.', bad: 'Making on when the lane is full. Containers pile up on the floor and the oldest one waits longer.' },
    conwip: { trig: 'A finished job leaves the end of the line.', auth: 'The next job to be released at the first station.', path: 'End of the line, card rail, start of the line.', bad: 'Adding a card every time the line is short. The limit creeps up and the cause of the shortage stays.' }
  };
  function sizingLine(o, id, broken) {
    var s = P.sig.sizing(o, id, broken), D = o.D, L = o.L, Cq = o.C;
    if (id === 'triangle') return 'Triangle at the reorder point D x L x 1.2 = ' + D + ' x ' + L + ' x 1.2 = ' + s.reorder + ' units. Batch ' + s.batch + ' units (4 hours of demand, our own choice for this exercise). Most it can hold: ' + s.peak + ' units.';
    if (id === 'twobin') return 'Bin = D x L x 1.2 = ' + D + ' x ' + L + ' x 1.2 = ' + s.bin + ' units. Two bins hold at most ' + s.max + ' units.';
    if (id === 'supplier') return 'Cards = D x (L + interval) x 1.2 / C = ' + D + ' x (' + L + ' + ' + s.interval + ') x 1.2 / ' + Cq + ' = ' + s.right + ' (rounded up). The truck comes every ' + s.interval + ' hours (our own value for this exercise).' + (broken ? ' Without the interval the sum gives only ' + s.wrong + ' cards.' : '');
    if (id === 'fifo') return 'Lane positions = D x L x 1.2 / C = ' + D + ' x ' + L + ' x 1.2 / ' + Cq + ' = ' + s.lane + ' (rounded up). Same limit as the kanban loop; here the space is the signal.';
    if (id === 'conwip') return 'Cards = D x L x 1.2 / C = ' + D + ' x ' + L + ' x 1.2 / ' + Cq + ' = ' + s.cards + ' (rounded up) for the whole line, with the lead time L as the target for the line. In this model it gives the same numbers as one kanban loop around the line.';
    return 'Cards = D x L x 1.2 / C = ' + D + ' x ' + L + ' x 1.2 / ' + Cq + ' = ' + s.cards + ' (rounded up). The most the loop can hold is ' + s.cards * Cq + ' units.' + (id === 'ekanban' ? ' Electronic or paper, the limit is the same number.' : '');
  }
  X.signals = function (host, st, onChange) {
    var sim = st.sim, ui = st.sig = st.sig || { type: 'kanban', broken: false, speed: 3, runs: {}, done: {} }, view = null, raf = 0, pos = 0, lastT = 0, lastS = -2, run = false, tr = null, finished = false, root = host, lastChart = -2;
    function o() { return { D: sim.D, L: sim.L, C: sim.C, v: sim.v, n: sim.n, seed: sim.seed, cap: sim.cap, rate: sim.rate }; }
    function inf() { var s = tr && tr.ok ? tr.size : {}; return { type: ui.type, C: Number(sim.C), K: s.lane || s.cards || 2, K0: s.cards || 0, L: Number(sim.L), broken: ui.broken }; }
    function build() { tr = P.sig.trace(o(), ui.type, ui.broken); pos = 0; lastS = -2; lastChart = -2; finished = false; if (view && tr.ok) view.show(tr.init, 0, inf()); }
    function opt(list, cur) { return list.map(function (v) { return '<option value="' + v[0] + '"' + (String(v[0]) === String(cur) ? ' selected' : '') + '>' + esc(v[1]) + '</option>'; }).join(''); }
    function mkDom() {
      root.innerHTML = '<div class="pk-plant pk-sigs">' +
        '<div class="pk-sigpick" role="group" aria-label="Choose a signal">' + P.sig.TYPES.map(function (t) { return '<button type="button" data-t="' + t.id + '"><b>' + esc(t.name) + '</b><span>' + esc(t.short) + '</span></button>'; }).join('') + '</div>' +
        '<div class="pk-view" tabindex="-1"></div>' +
        '<div class="pk-cam" role="group" aria-label="Camera"><button type="button" data-c="overview">Overview</button><button type="button" data-c="signal">This signal</button><button type="button" data-c="store">Store</button><button type="button" data-c="customer">Customer</button><button type="button" data-c="top">From above</button><span class="pk-gap"></span><button type="button" data-n="l" aria-label="Turn left">&#8630;</button><button type="button" data-n="r" aria-label="Turn right">&#8631;</button><button type="button" data-n="i" aria-label="Zoom in">+</button><button type="button" data-n="o" aria-label="Zoom out">&minus;</button></div>' +
        '<div class="pk-ctl"><button type="button" class="pk-run" data-a="run">Run</button><button type="button" data-a="restart">Restart</button><button type="button" class="pk-break" data-a="break" aria-pressed="false">Break the rule</button><label>Speed <select data-s="speed">' + opt(SPEEDS.map(function (s) { return [s[1], s[0]]; }), ui.speed) + '</select></label><span class="pk-clock" role="status" aria-live="off"></span></div>' +
        '<div class="pk-ctl"><label>Container <select data-s="C">' + opt([[6, '6 units'], [12, '12 units'], [24, '24 units']], sim.C) + '</select></label>' +
        '<label>Lead time <select data-s="L">' + opt([[1, '1 period'], [2, '2 periods'], [4, '4 periods'], [6, '6 periods']], sim.L) + '</select></label>' +
        '<label>Demand swing <select data-s="v">' + opt([[0, '0%'], [0.2, '20%'], [0.4, '40%'], [0.6, '60%']], sim.v) + '</select></label></div>' +
        '<div class="pk-siginfo"></div>' +
        '<ol class="pk-steps" aria-label="Guided steps"><li data-k="ok"><b>Run it as designed.</b> Press Run and watch where the signal goes and what it starts.</li><li data-k="bad"><b>Break the rule.</b> <span class="pk-brk"></span> Press Break the rule below, then Run.</li><li data-k="cmp"><b>Compare.</b> Read the table under the view: what changed in stock, in the customer line and in the limit?</li></ol>' +
        '<div class="pk-note">Seven ways to tell a process what to make next. Choose one, run it as designed, then break its rule and run it again. The plant, the demand and the numbers are the same each time, so the only thing that changes is the signal. Everything on screen is illustrative: a period is one hour.</div>' +
        '<div class="pk-kpi"></div><p class="pk-fb" role="status" aria-live="polite"></p><div class="pk-cmp"></div><div class="pk-tbl"></div><div class="pk-chart"></div><p class="pk-cap">Bins are stock, bins on the conveyor are being made. Cards, triangles, empty bins, scans and the CONWIP card are the signals. In every run the demand is the same fixed pattern. The lane, rack and shelf are only different places to keep the same containers. Drag to turn the view, scroll or pinch to zoom.</p></div>';
      var pl = root.querySelector('.pk-plant'); pl.addEventListener('click', onClick); pl.addEventListener('change', onSet);
    }
    function mkView() {
      if (view || !root.isConnected) return; var vh = root.querySelector('.pk-view'); if (!vh) return;
      if (!g.PKS3D) { g.addEventListener('pks3d-ready', mkView, { once: true }); return; } view = g.PKS3D.create(vh, { label: 'Real-time 3D view of a machining cell, a store and a customer line showing how the chosen pull signal travels. The figures below the view list the same state.' });
      if (!view) { vh.innerHTML = '<p class="pk-nogl">3D is not available in this browser. The figures and the table below show the same run.</p>'; root.querySelector('.pk-cam').style.display = 'none'; return; }
      if (tr && tr.ok) view.show(tr.init, 0, inf());
    }
    function head() {
      var t = P.sig.type(ui.type), I = INFO[ui.type], b = ui.broken;
      root.querySelectorAll('[data-t]').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-t') === ui.type ? 'true' : 'false'); });
      var el = root.querySelector('.pk-siginfo'); el.innerHTML = '<h4>' + esc(t.name) + '</h4><dl><dt>What starts it</dt><dd>' + esc(I.trig) + '</dd><dt>What it authorises</dt><dd>' + esc(I.auth) + '</dd><dt>Where it travels</dt><dd>' + esc(I.path) + '</dd><dt>What goes wrong when it is ignored</dt><dd>' + esc(I.bad) + '</dd></dl><p class="pk-sizing">' + esc(sizingLine(Object.assign({}, o(), { D: Number(sim.D), L: Number(sim.L), C: Number(sim.C) }), ui.type, b)) + '</p>';
      root.querySelector('.pk-brk').textContent = '"' + t.brk + '."';
      var bb = root.querySelector('.pk-break'); bb.setAttribute('aria-pressed', b ? 'true' : 'false'); bb.textContent = b ? 'Rule broken: ' + t.brk : 'Break the rule';
    }
    function steps() { root.querySelectorAll('.pk-steps li').forEach(function (li) { li.classList.toggle('done', !!ui.done[ui.type + li.getAttribute('data-k')]); }); }
    function cmp() {
      var r = ui.runs[ui.type] || {}, rows = [['As designed', r.ok], ['Rule broken', r.bad]].filter(function (x) { return x[1]; });
      root.querySelector('.pk-cmp').innerHTML = rows.length ? '<div class="jd-scroll"><table class="jd-table"><caption>' + esc(P.sig.type(ui.type).name) + ': finished runs, ' + sim.n + ' periods</caption><thead><tr><th>Run</th><th>Customer line served</th><th>Periods short</th><th>Average WIP</th><th>Peak WIP</th><th>Limit at the end</th></tr></thead><tbody>' + rows.map(function (x) { var q = x[1]; return '<tr><th scope="row">' + x[0] + '</th><td>' + f1(q.fill) + '%</td><td>' + q.starved + '</td><td>' + f1(q.avg) + ' units</td><td>' + f0(q.peak) + ' units</td><td>' + f0(q.limit) + ' units</td></tr>'; }).join('') + '</tbody></table></div>' : '';
    }
    function sofar(s) { var d = 0, x = 0, w = 0, sh = 0, n = 0, pk = 0; for (var i = 0; i <= s && i < tr.steps.length; i++) { var q = tr.steps[i]; d += q.d; x += q.x; w += q.wip; sh += q.short; n++; if (q.wip > pk) pk = q.wip; } return { fill: d ? x / d * 100 : 100, avg: n ? w / n : 0, short: sh, peak: pk, n: n }; }
    function chart() { var el = root.querySelector('.pk-chart'); if (!el || !g.LS3D || !tr || !tr.ok) return; var s = pos > 0 ? Math.min(Math.floor(pos), tr.steps.length - 1) : -1, pts = [], sh = [], lim = [], mx = 10;
      tr.steps.forEach(function (q) { if (q.stock > mx) mx = q.stock; if (q.wip > mx) mx = q.wip; });
      for (var i = 0; i <= s; i++) { pts.push([i + 1, tr.steps[i].wip]); sh.push([i + 1, tr.steps[i].short]); lim.push([i + 1, tr.steps[i].limit]); }
      g.LS3D.lineChart(el, { title: 'Stock in the loop and customer shortage, period by period (model)', xLabel: 'Period (hours)', yLabel: 'Units', xMax: tr.o.n, yMax: Math.ceil(mx * 1.1 / 10) * 10, cursorX: s >= 0 ? s + 1 : undefined, cursorLabel: 'now', series: [{ name: 'Stock + in the pipeline', color: '#ffb000', pts: pts }, { name: 'Limit the signal sets', color: '#8fb4ff', pts: lim }, { name: 'Short at customer line', color: '#ff6b5b', pts: sh }] }); }
    function kpi() {
      var cs = Math.floor(pos); if (cs !== lastChart) { lastChart = cs; chart(); }
      if (!tr || !tr.ok) return; var s = Math.min(Math.floor(pos), tr.steps.length - 1), q = s >= 0 && pos > 0 ? tr.steps[s] : tr.init, a = pos > 0 ? sofar(s) : { fill: 100, avg: 0, short: 0, peak: 0, n: 0 };
      var kp = root.querySelector('.pk-kpi'); kp.innerHTML = [['Period', (pos > 0 ? s + 1 : 0) + ' of ' + tr.o.n], ['Stock now', f0(q.stock) + ' units'], ['In the pipeline', f0(q.wip - q.stock) + ' units'], ['Limit set by the signal', f0(q.limit) + ' units'], ['Fill rate so far', f1(a.fill) + '%'], ['Average WIP', f1(a.avg) + ' units'], ['Short so far', f0(a.short) + ' units']].map(function (k) { return '<div class="pk-k"><span>' + esc(k[0]) + '</span><b>' + esc(k[1]) + '</b></div>'; }).join('');
      var rows = tr.steps.slice(Math.max(0, s - 5), s + 1), tb = root.querySelector('.pk-tbl');
      tb.innerHTML = pos > 0 ? '<div class="jd-scroll"><table class="jd-table"><caption>Last periods</caption><thead><tr><th>Period</th><th>Demand</th><th>Delivered</th><th>Short</th><th>Stock</th><th>Signals sent</th><th>WIP</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr><th scope="row">' + (r.t + 1) + '</th><td>' + f1(r.d) + '</td><td>' + f1(r.x) + '</td><td>' + f1(r.short) + '</td><td>' + f0(r.stock) + '</td><td>' + (r.ev.signal || 0) + '</td><td>' + f0(r.wip) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '';
      var ck = root.querySelector('.pk-clock'); if (ck) ck.textContent = P.sig.type(ui.type).name + (ui.broken ? ' (rule broken)' : '') + ' | period ' + (pos > 0 ? s + 1 : 0) + ' of ' + tr.o.n;
    }
    function fb(m) { var e = root.querySelector('.pk-fb'); if (e) e.textContent = m || ''; }
    function runBtn() { var b = root.querySelector('.pk-run'); if (b) b.textContent = run ? 'Pause' : (finished ? 'Run again' : (pos > 0 ? 'Resume' : 'Run')); }
    var END = {
      kanban: function (r, b) { return b ? 'Making ahead of the cards put ' + f1(r.avg) + ' units on average into the loop, against a limit the cards set at ' + f0(r.limit) + '. The cards still say the same number, but the floor holds more.' : 'The cards held the loop to ' + f0(r.limit) + ' units. Average WIP ' + f1(r.avg) + ', customer line served ' + f1(r.fill) + '%.'; },
      triangle: function (r, b) { return b ? 'The triangle only went out when the rack was empty, and a batch takes a whole lead time. The customer line stopped in ' + r.starved + ' periods and was served ' + f1(r.fill) + '%.' : 'The triangle went out at the reorder point each time. The customer line was served ' + f1(r.fill) + '%; the most the loop held was ' + f0(r.peak) + ' units, because a batch lands on top of what is left.'; },
      twobin: function (r, b) { return b ? 'With the empty bin left at the station the reserve ran out ' + r.starved + ' times. Served ' + f1(r.fill) + '%.' : 'The reserve bin was open before the empty one was back. Served ' + f1(r.fill) + '%. Two bins hold up to ' + f0(r.limit) + ' units, the cost of this simplicity.'; },
      supplier: function (r, b) { return b ? 'Sized without the time between visits, the loop was too small: the customer line was short in ' + r.starved + ' periods and served ' + f1(r.fill) + '%.' : 'With the time between visits in the sum, the loop of ' + f0(r.limit) + ' units kept the customer line served ' + f1(r.fill) + '%. The cost is a larger loop: average WIP ' + f1(r.avg) + ' units.'; },
      ekanban: function (r, b) { return b ? 'Extra orders keyed in over the limit took stock to a peak of ' + f0(r.peak) + ' units against a limit of ' + f0(r.limit) + '. Nothing on a screen shows that as a pile.' : 'The scan sent each signal at once. The numbers equal the paper loop: ' + f1(r.fill) + '% served, average WIP ' + f1(r.avg) + '. What the scan changes is distance and handling, not the limit.'; },
      fifo: function (r, b) { return b ? 'Without the stop rule the cell kept making. Average WIP ' + f1(r.avg) + ' units against a lane that holds ' + f0(r.limit) + ', and the oldest container waited longer every period.' : 'The lane stopped the cell whenever it was full. Average WIP ' + f1(r.avg) + ', served ' + f1(r.fill) + '%.'; },
      conwip: function (r, b) { return b ? 'Each shortage added a card: the limit rose to ' + f0(r.limit) + ' units. Served ' + f1(r.fill) + '%, but the line holds more and the reason for the shortages is still there.' : 'One loop of cards around the whole line held WIP to ' + f0(r.limit) + ' units. Served ' + f1(r.fill) + '%.'; }
    };
    function finish() {
      finished = true; run = false; var r = Object.assign({}, tr.result, { limit: tr.steps[tr.steps.length - 1].limit }); ui.runs[ui.type] = ui.runs[ui.type] || {}; ui.runs[ui.type][ui.broken ? 'bad' : 'ok'] = r;
      ui.done[ui.type + (ui.broken ? 'bad' : 'ok')] = true; var rr = ui.runs[ui.type]; if (rr.ok && rr.bad) ui.done[ui.type + 'cmp'] = true;
      var m = END[ui.type](r, ui.broken); if (!ui.broken && !(rr.bad)) m += ' Now press Break the rule and run it again.'; fb(m); steps(); cmp(); runBtn(); kpi(); if (onChange) onChange();
    }
    function onSet(e) {
      var el = e.target, k = el.getAttribute && el.getAttribute('data-s'); if (!k) return; if (k === 'speed') { ui.speed = Number(el.value); return; }
      var v = Number(el.value); if (!isFinite(v)) return; sim[k] = v; ui.runs = {}; ui.done = {}; run = false; refresh(); if (onChange) onChange();
    }
    function onClick(e) {
      var b = e.target.closest('button'); if (!b) return; var a = b.getAttribute('data-a'), c = b.getAttribute('data-c'), n = b.getAttribute('data-n'), ty = b.getAttribute('data-t');
      if (ty) { ui.type = ty; ui.broken = false; run = false; refresh(); return; }
      if (c && view) { view.camera(c); return; }
      if (n && view) { if (n === 'l') view.nudge(0.25); else if (n === 'r') view.nudge(-0.25); else if (n === 'i') view.nudge(0, 0.8); else view.nudge(0, 1.25); return; }
      if (a === 'run') { if (finished) build(); run = !run; runBtn(); return; }
      if (a === 'restart') { run = false; build(); runBtn(); kpi(); fb(''); return; }
      if (a === 'break') { ui.broken = !ui.broken; run = false; refresh(); run = true; runBtn(); return; }
    }
    function refresh() { var e = P.check(sim); if (e.length) { fb(e[0]); run = false; runBtn(); return; } head(); build(); runBtn(); kpi(); cmp(); steps(); fb(''); }
    function frame(ts) {
      raf = 0; if (!root.isConnected) { if (view) view.dispose(); view = null; return; }
      if (g.__pkFreeze) { lastT = 0; raf = g.requestAnimationFrame(frame); return; }
      var dt = lastT ? Math.min(0.1, (ts - lastT) / 1000) : 0.016; lastT = ts;
      if (run && tr && tr.ok) { pos += dt * ui.speed / PERIOD; if (pos >= tr.steps.length) { pos = tr.steps.length - 0.0001; finish(); } }
      if (tr && tr.ok && view) { var s = Math.floor(pos), fr = pos - s; if (pos > 0) { if (s !== lastS) { view.show(tr.steps[s], fr, inf()); if (lastS >= -1 || s > 0) view.event('step'); lastS = s; kpi(); } else view.show(tr.steps[s], fr, inf()); } view.render(dt); }
      raf = g.requestAnimationFrame(frame);
    }
    mkDom(); head(); build(); kpi(); cmp(); steps(); mkView(); runBtn(); raf = g.requestAnimationFrame(frame);
    var api = { get view() { return view; }, run: function (b) { run = b !== false; runBtn(); }, seek: function (p) { pos = p; lastS = -2; kpi(); }, state: function () { return { pos: pos, finished: finished, tr: tr, ui: ui }; }, finish: function () { pos = tr.steps.length - 0.0001; run = true; }, root: root };
    host.pkSig = api; return api;
  };
})(typeof window !== 'undefined' ? window : globalThis);
