/* Theory of Constraints academy: the factory simulator screen (JD.simui).
   The discrete-event model is in tc-sim.js and the deterministic capacity formulas in tc-core.js. This file only drives them,
   draws the 3D bay (tc-3d.js) or a flat schematic when WebGL is not available, and shows the results. */
(function (g) {
  var JD = g.JD = g.JD || {}, T = JD.toc, C = JD.calc, V = JD.viz, esc = V.esc, M = JD.simui = {};
  var r1 = function (x) { return C.round(x, 1); }, r0 = function (x) { return Math.round(x); }, money = function (x) { return (x < 0 ? '-$' : '$') + Math.abs(Math.round(x)).toLocaleString('en-CA'); };
  function h(tag, attrs, html) { var e = document.createElement(tag); if (attrs) for (var k in attrs) { if (k === 'class') e.className = attrs[k]; else if (attrs[k] != null && attrs[k] !== false) e.setAttribute(k, attrs[k]); } if (html != null) e.innerHTML = html; return e; }
  M.h = h;

  var MODES = {
    A: ['Uncontrolled production', 'Material is released at 120 units a day, more than the line can make, and every station works whenever it has work. Watch where parts pile up, which stations are starved and which are blocked, and how lead time grows. Nothing here is wrong with any single station.'],
    B: ['Identify the constraint', 'Investigate before you decide. Click a station in the 3D view, or use the station buttons, to see its time split, queue and formula capacity. Then say which station limits the line and what evidence you used.'],
    C: ['Exploit the constraint', 'Get more out of the constraint with what you already have. Tick the changes you would make. Some are aimed at the constraint and some at other stations; the model only rewards changes that give the constraint more good minutes.'],
    D: ['Subordinate the non-constraints', 'Stop pushing work in faster than the constraint can take it. Choose how material is released: by the calendar, at a fixed rate, or with a cap on work in process. Compare work in process and lead time, not only output.'],
    E: ['Drum-Buffer-Rope', 'The constraint is the drum, a time buffer protects it and the rope releases material one buffer ahead of the drum schedule. Choose the drum, its planned load, the buffer and whether to use a shipping buffer (Simplified DBR). Watch buffer penetration.'],
    F: ['Elevate the constraint', 'Buy or add capacity at the constraint. Each option has an investment and a daily operating expense. The screen compares it with the current baseline on the same random numbers and shows payback as an estimate, not a saving.'],
    G: ['Constraint migration', 'After a big enough change the constraint moves. Apply an elevation, then find the new constraint from the evidence and check it against the formula.'],
    H: ['Compare strategies', 'Run five strategies and your own scenario on the same random numbers and the same days, and compare throughput, work in process, lead time, delivery and estimated money.']
  };
  M.MODES = MODES;
  var ASSUMPTIONS = ['Fictional data written for teaching. It is not a real plant. Every figure the simulator reports is an estimate from the stated assumptions.', 'Time counts operating minutes only (480 a day unless you change it). Demand and the daily totals use day boundaries.', 'Processing times are random (lognormal) with each station\u2019s coefficient of variation. Changeovers are fixed times paid when a machine switches product family.', 'Breakdowns depend on running time: a machine fails after a random amount of work (mean MTBF) and the job is extended by a random repair (mean MTTR). Idle machines do not fail.', 'Each queue has a capacity. A machine that finishes a part with the next queue full holds the part and is blocked. Material waiting outside the line (the yard) is not counted as work in process.', 'Scrap is decided at the end of processing and leaves the line. A scrapped part at the constraint wastes constraint time.', 'Batch (campaign) size sets the product sequence: a campaign of 20 with a 60/40 mix runs 12 frames then 8 plates, so each machine changes over twice per campaign.', 'Throughput money = good units shipped x (price - totally variable cost). Operating expense is a fixed amount a day. Both are illustrative.', 'Delivery performance counts, each day, units shipped up to that day\u2019s demand. Extra units do not help a later day and a shortfall is late.', 'Every random draw has its own seeded stream, so two strategies on the same seed see the same luck wherever they do the same work. Change the seed to see another run.', 'The capacity chart and the plan are formulas (average losses, no queues). They are not simulation results and are labelled as formulas.'];
  M.ASSUMPTIONS = ASSUMPTIONS;

  /* the five reference strategies used in Mode H; the learner's scenario is added to them */
  M.STRATEGIES = [
    { id: 'uncontrolled', name: 'Uncontrolled production', acts: [], mode: 'free', color: '#8A8F92' },
    { id: 'local', name: 'Local optimization', acts: ['n1', 'n2', 'n3', 'n4'], mode: 'free', color: '#6BA7D6', note: 'Faster cutting, less cutting scrap, a second preparation line and a second inspector: every one improves its own station.' },
    { id: 'exploit', name: 'Exploit the constraint', acts: ['x1', 'x2', 'x3', 'x4'], mode: 'free', color: '#D9A441' },
    { id: 'dbr', name: 'Exploit + Drum-Buffer-Rope', acts: ['x1', 'x2', 'x3', 'x4'], mode: 'dbr', color: '#5FB37C' },
    { id: 'elevate', name: 'Exploit + DBR + third weld cell', acts: ['x2', 'x3', 'x4', 'e1'], mode: 'dbr', color: '#E5604D', note: 'The fit-up check stays at the weld cells here: once Forming is the constraint, moving work onto it costs output.' }
  ];
  M.runStrategy = function (s, base, seeds) {
    var out = { name: s.name, id: s.id, color: s.color, n: 0 }, keys = ['throughput', 'wip', 'leadDays', 'onTimePct', 'Tday', 'netDay', 'scrapPerDay', 'downTotalMinPerDay', 'cUtil'];
    keys.forEach(function (k) { out[k] = 0; });
    (seeds || [11, 12, 13]).forEach(function (sd) {
      var a = T.applyActions(base, s.acts), c = a.cfg; c.seed = sd; c.release.mode = s.mode; if (s.release) Object.assign(c.release, s.release);
      var r = T.simulate(c).res, p = T.plan(c); r.cUtil = r.stations[p.constraint].busyShare; keys.forEach(function (k) { out[k] += r[k]; }); out.n++; out.invest = a.invest; out.oe = c.oePerDay; out.planC = p.stations[p.constraint].name; out.evC = r.stations[r.evidenceConstraint].name;
    });
    keys.forEach(function (k) { out[k] /= out.n; }); return out;
  };

  /* ---------- a flat schematic used when WebGL is unavailable ---------- */
  function flatView(host) {
    var box = h('div', { class: 'tc-flat', role: 'img', 'aria-label': 'Schematic of the production line. The table beside it lists the same figures.' }); host.appendChild(box); var names = [], snap = null, info = {}, last = 0;
    return { flat: true, layout: function (st) { names = st.map(function (s) { return s.name; }); }, sync: function (s, i) { snap = s; info = i || {}; }, event: function () {}, camera: function () {}, nudge: function () {}, onPick: function (fn) { box.onclick = function (e) { var t = e.target.closest('[data-i]'); if (t) fn(+t.getAttribute('data-i')); }; }, dispose: function () { if (box.parentNode) box.parentNode.removeChild(box); },
      render: function () { var now = Date.now(); if (!snap || now - last < 200) return; last = now; var n = names.length, W = 680, H = 230, bw = (W - 40) / n - 16, b = '', col = { busy: '#5FB37C', setup: '#6BA7D6', down: '#E5604D', blocked: '#E3B341', idle: '#55504A' };
        snap.st.forEach(function (s, i) { var x = 20 + i * (bw + 16), isC = info.showConstraint && info.constraint === i; b += '<g data-i="' + i + '" style="cursor:pointer">' + V.rect(x, 40, bw, 70, '#221F1C', isC ? '#E5604D' : '#4A443C', 4) + V.txt(x + bw / 2, 30, names[i], { size: 10.5, bold: isC });
          s.m.forEach(function (m, k) { b += '<circle cx="' + (x + 14 + k * 18) + '" cy="58" r="6" fill="' + (col[m.st] || col.idle) + '"/>'; });
          var qh = Math.min(100, s.q * 3.3); b += V.rect(x + 8, 200 - qh, bw - 16, qh, '#C9A961', 'none', 2) + V.txt(x + bw / 2, 92, 'queue ' + s.q, { size: 10 }) + (s.out ? V.txt(x + bw / 2, 106, 'outage', { size: 9.5, fill: '#E5604D' }) : '') + '</g>'; });
        box.innerHTML = V.svg(W, H, 'Line schematic', 'Stations with machine status dots and queue bars', b) + '<p class="jd-sub">3D is not available in this browser, so the line is drawn flat. Gold bars are queues; dots are machines: green working, blue changeover, red down, amber blocked, grey waiting.</p>'; } };
  }

  /* ---------- mount ---------- */
  M.mount = function (host, opts) {
    opts = opts || {}; host.innerHTML = '';
    var root = h('div', { class: 'jd-sim tc-sim' }); host.appendChild(root);
    var allowed = opts.modes || ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], mode = opts.mode || allowed[0], baseCfg = T.normalize(opts.cfg || T.factory()), cfg, acts = {}, sim = null, view = null, running = false, speed = 15, lastT = 0, lastUi = 0, finished = false, picked = -1, raf = 0, series = { wip: [], ship: [] }, saved = false;
    var ST = JD.store;
    function reset(keepView) {
      var a = T.applyActions(baseCfg, Object.keys(acts).filter(function (k) { return acts[k]; })); cfg = a.cfg; cfg.invest = a.invest;
      if (mode === 'A' || mode === 'B' || mode === 'C') { cfg.release.mode = 'free'; }
      sim = new T.Sim(cfg); finished = false; saved = false; series = { wip: [], ship: [] }; sim.on(function (e) { if (view) view.event(e); });
      if (view && !keepView) view.layout(stationsList());
      draw(true);
    }
    function stationsList() { return (cfg || baseCfg).stations.map(function (s) { return { name: s.name, kind: s.kind || s.id, machines: s.machines, cap: s.cap }; }); }
    function plan() { return T.plan(cfg); }
    function cIndex() { return cfg.release.mode === 'dbr' || cfg.release.mode === 'sdbr' ? (cfg.release.constraint >= 0 ? cfg.release.constraint : plan().constraint) : plan().constraint; }
    function showC() { return mode !== 'A' && mode !== 'B' && !(mode === 'G' && !gAnswered); }
    var gAnswered = false, bAnswered = false;

    /* layout */
    if (allowed.length > 1) { var tabs = h('div', { class: 'jk-tabs', role: 'tablist', 'aria-label': 'Simulator modes' }); allowed.forEach(function (k) { var b = h('button', { type: 'button', class: 'jk-tab', role: 'tab', 'aria-selected': k === mode ? 'true' : 'false', 'data-m': k }, 'Mode ' + k + ' · ' + esc(MODES[k][0])); b.onclick = function () { setMode(k); }; tabs.appendChild(b); }); root.appendChild(tabs); }
    var intro = h('div', { class: 'tc-intro' }); root.appendChild(intro);
    var stage = h('div', { class: 'tc-stage' }); root.appendChild(stage);
    var viewBox = h('div', { class: 'tc-view' }); stage.appendChild(viewBox);
    var camBar = h('div', { class: 'tc-cam', role: 'group', 'aria-label': 'Camera' }, '<button type="button" data-c="overview">Overview</button><button type="button" data-c="line">Along the line</button><button type="button" data-c="constraint">Constraint</button><button type="button" data-c="dock">Dock</button><button type="button" data-c="top">From above</button><span class="tc-gap"></span><button type="button" data-n="l" aria-label="Turn left">&#8630;</button><button type="button" data-n="r" aria-label="Turn right">&#8631;</button><button type="button" data-n="i" aria-label="Zoom in">+</button><button type="button" data-n="o" aria-label="Zoom out">&minus;</button><button type="button" data-n="u" aria-label="Look from higher">&#8593;</button><button type="button" data-n="d" aria-label="Look from lower">&#8595;</button><button type="button" data-n="f" aria-label="Full screen">&#9974;</button>');
    stage.appendChild(camBar);
    var side = h('div', { class: 'tc-side' }); stage.appendChild(side);
    var ctl = h('div', { class: 'jd-row tc-ctl', role: 'group', 'aria-label': 'Simulation controls' }, '<button type="button" class="jd-btn solid" id="tc-run">Start Simulation</button><button type="button" class="jd-btn" id="tc-step">Step One Hour</button><button type="button" class="jd-btn" id="tc-end">Run to the End</button><button type="button" class="jd-btn" id="tc-reset">Reset Simulation</button><label class="tc-speed">Speed <select id="tc-spd"><option value="4">slow</option><option value="15" selected>normal</option><option value="60">fast</option><option value="240">very fast</option></select></label><button type="button" class="jd-btn" id="tc-save">Save Scenario</button><button type="button" class="jd-btn" id="tc-csv">Export Results (CSV)</button><button type="button" class="jd-btn" id="tc-json">Export Scenario (JSON)</button>' + (allowed.indexOf('H') >= 0 ? '<button type="button" class="jd-btn" id="tc-cmp">Compare Strategies</button>' : ''));
    root.appendChild(ctl);
    var clock = h('p', { class: 'jd-sub tc-clock', 'aria-live': 'polite' }); root.appendChild(clock);
    var kpis = h('div', { class: 'cx-res jd-res tc-kpis' }); root.appendChild(kpis);
    var panel = h('div', { class: 'tc-panel' }); root.appendChild(panel);
    var charts = h('div', { class: 'tc-charts' }); root.appendChild(charts);
    var settings = h('details', { class: 'jd-vars tc-settings' }, '<summary>Inputs: demand, stations, mix, release, disruptions</summary>'); root.appendChild(settings);
    var setBody = h('div'); settings.appendChild(setBody);
    var scen = h('details', { class: 'jd-vars' }, '<summary>Saved scenarios</summary>'); root.appendChild(scen); var scenBody = h('div'); scen.appendChild(scenBody);
    root.appendChild(h('details', { class: 'jd-vars' }, '<summary>Assumptions of the model</summary><ul>' + ASSUMPTIONS.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul><p class="jd-sub">Discrete-event simulation: every part, queue, breakdown, changeover and scrapped piece is an event processed in time order. The capacity plan beside it is a formula and is labelled that way.</p>'));

    /* 3D or flat */
    function makeView() {
      if (view) return;
      var v = g.TC3D && g.TC3D.create(viewBox, { label: 'Real-time 3D view of the steel fabrication line. The station table lists the same figures for screen readers.' });
      view = v || flatView(viewBox); view.layout(stationsList()); view.onPick(function (i) { picked = i; if (mode === 'B' || mode === 'G') drawPanel(); markPicked(); });
      if (view.flat) camBar.style.display = 'none';
    }
    if (g.TC3D) makeView(); else { var waited = false; g.addEventListener('tc3d-ready', function () { if (!view && root.isConnected) makeView(); }, { once: true }); setTimeout(function () { if (!view && root.isConnected) { waited = true; makeView(); } }, 4000); }
    camBar.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || !view) return; var c = b.getAttribute('data-c'), n = b.getAttribute('data-n'); if (c) view.camera(c === 'constraint' ? cIndex() : c); else if (n === 'l') view.nudge(0.25); else if (n === 'r') view.nudge(-0.25); else if (n === 'i') view.nudge(0, 0.8); else if (n === 'o') view.nudge(0, 1.25); else if (n === 'u') view.nudge(0, 1, -0.12); else if (n === 'd') view.nudge(0, 1, 0.12); else if (n === 'f') { var el = stage; if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen(); } });

    function setMode(k) {
      mode = k; root.querySelectorAll('[data-m]').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-m') === k ? 'true' : 'false'); b.classList.toggle('on', b.getAttribute('data-m') === k); });
      acts = {}; baseCfg = T.normalize(opts.cfg || T.factory()); gAnswered = false; bAnswered = false; picked = -1;
      if (k === 'D') baseCfg.release.mode = 'rate', baseCfg.release.rate = 85; if (k === 'E') baseCfg.release.mode = 'dbr'; if (k === 'F' || k === 'G') { baseCfg.release.mode = 'dbr'; ['x2', 'x3', 'x4'].forEach(function (a) { acts[a] = true; }); }
      if (k === 'G') acts.e1 = true; if (k === 'C') baseCfg.release.mode = 'free';
      running = false; reset(); drawSettings(); drawPanel(); intro.innerHTML = '<h3 class="tc-mh">Mode ' + k + ': ' + esc(MODES[k][0]) + '</h3><p>' + esc(MODES[k][1]) + '</p>'; if (view && view.camera) view.camera(k === 'C' || k === 'F' ? cIndex() : 'overview');
      if (k === 'H') runCompare();
    }

    /* ---------- the loop ---------- */
    function frame(ts) {
      raf = 0; if (!root.isConnected) { stop(); return; }
      var dt = lastT ? (ts - lastT) / 1000 : 0.016; lastT = ts;
      if (running && sim && !finished) { var target = Math.min(sim.end(), sim.now + speed * dt); sim.runUntil(target); if (sim.now >= sim.end() - 1e-9) { finished = true; running = false; onFinish(); } }
      if (view) { view.sync(sim.snapshot(), { constraint: cIndex(), showConstraint: showC(), scrap: sim.stations.map(function (s) { return s.scrap; }), shippedTotal: sim.shipped }); view.render(dt); }
      if (ts - lastUi > 300 || !running) { lastUi = ts; draw(false); }
      raf = g.requestAnimationFrame(frame);
    }
    function start() { if (!raf) { lastT = 0; raf = g.requestAnimationFrame(frame); } }
    function stop() { running = false; if (raf) g.cancelAnimationFrame(raf); raf = 0; if (view && !root.isConnected) { view.dispose(); view = null; } }
    start();
    var $ = function (id) { return root.querySelector('#' + id); };
    $('tc-run').onclick = function () { if (finished) { reset(true); } running = !running; this.textContent = running ? 'Pause' : 'Start Simulation'; };
    $('tc-step').onclick = function () { if (finished) reset(true); running = false; $('tc-run').textContent = 'Start Simulation'; sim.runUntil(Math.min(sim.end(), sim.now + 60)); if (sim.now >= sim.end()) { finished = true; onFinish(); } draw(true); };
    $('tc-end').onclick = function () { running = false; $('tc-run').textContent = 'Start Simulation'; if (finished) reset(true); sim.run(); finished = true; onFinish(); draw(true); };
    $('tc-reset').onclick = function () { running = false; $('tc-run').textContent = 'Start Simulation'; reset(true); };
    $('tc-spd').onchange = function () { speed = +this.value; };
    $('tc-save').onclick = function () { var nm = (g.prompt ? g.prompt('Name this scenario', 'Mode ' + mode + ' ' + new Date().toLocaleString('en-CA')) : null); if (nm === null) return; ST.saveScenario({ name: nm || 'Scenario', t: Date.now(), mode: mode, cfg: baseCfg, acts: acts, res: sim ? pick(sim.results()) : null }); drawScenarios(); clock.textContent = 'Scenario saved in this browser.'; };
    $('tc-csv').onclick = function () { download('toc-simulation-mode-' + mode + '.csv', 'text/csv', csv()); };
    $('tc-json').onclick = function () { download('toc-scenario-mode-' + mode + '.json', 'application/json', JSON.stringify({ mode: mode, actions: Object.keys(acts).filter(function (k) { return acts[k]; }), config: cfg, results: sim ? pick(sim.results()) : null, note: 'Illustrative model output. Not a measured result.' }, null, 2)); };
    if ($('tc-cmp')) $('tc-cmp').onclick = function () { setMode('H'); };
    function pick(r) { return { throughput: r1(r.throughput), goodUnits: r.goodTotal, wip: r1(r.wip), leadDays: C.round(r.leadDays, 2), onTimePct: r1(r.onTimePct), scrapPerDay: r1(r.scrapPerDay), downMinPerDay: r0(r.downTotalMinPerDay), Tday: r0(r.Tday), OEday: r0(r.OEday), netDay: r0(r.netDay) }; }
    function download(name, type, text) { try { var b = new Blob([text], { type: type }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); } catch (e) { clock.textContent = 'This browser blocked the download.'; } }
    function csv() { var r = sim.results(), rows = [['Theory of Constraints simulator export (illustrative model output, not a measured result)'], ['Mode', mode], ['Simulated days after warm-up', r1(r.windowDays)], ['Release rule', cfg.release.mode], ['Actions', Object.keys(acts).filter(function (k) { return acts[k]; }).join(' ')], [], ['KPI', 'Value', 'Unit']];
      [['Throughput (good units)', r1(r.throughput), 'units/day'], ['Good units shipped', r.goodTotal, 'units'], ['Work in process (average)', r1(r.wip), 'units'], ['Lead time', C.round(r.leadDays, 2), 'days'], ['Constraint utilization', r1(r.stations[cIndex()].busyShare), '%'], ['Equipment downtime', r0(r.downTotalMinPerDay), 'min/day'], ['Scrap', r1(r.scrapPerDay), 'units/day'], ['Delivery performance', r1(r.onTimePct), '%'], ['Operating expense', r0(r.OEday), '$/day'], ['Throughput (money)', r0(r.Tday), '$/day'], ['Net (T - OE)', r0(r.netDay), '$/day']].forEach(function (x) { rows.push(x); });
      rows.push([]); rows.push(['Station', 'Working %', 'Changeover %', 'Down %', 'Blocked %', 'Starved %', 'Average queue', 'Output/day', 'Scrap units']); r.stations.forEach(function (s) { rows.push([s.name, r1(s.util), r1(s.setup), r1(s.down), r1(s.blocked), r1(s.starved), r1(s.avgQueue), r1(s.perDay), s.scrap]); });
      return rows.map(function (x) { return x.map(function (v) { v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(','); }).join('\n'); }
    function onFinish() { var r = sim.results(), st = ST.get(); st.simRuns = st.simRuns || []; if (!saved) { st.simRuns.push({ t: Date.now(), mode: mode, th: r1(r.throughput), wip: r1(r.wip), lt: C.round(r.leadDays, 2), otd: r1(r.onTimePct), net: r0(r.netDay), acts: Object.keys(acts).filter(function (k) { return acts[k]; }) }); if (st.simRuns.length > 40) st.simRuns.shift(); if (!JD.ui.reviewer || !JD.ui.reviewer()) ST.save(); saved = true; if (opts.onFinish) opts.onFinish(r, cfg); } $('tc-run').textContent = 'Start Simulation'; drawCharts(); }

    /* ---------- figures on screen ---------- */
    function draw(full) {
      if (!sim) return; var r = sim.results(), ci = cIndex(), day = Math.floor(sim.now / cfg.minPerDay) + 1, mins = sim.now % cfg.minPerDay;
      clock.textContent = (finished ? 'Finished: ' : running ? 'Running: ' : 'Paused: ') + 'day ' + Math.min(day, cfg.days) + ' of ' + cfg.days + ', ' + Math.floor(mins / 60) + 'h ' + r0(mins % 60) + 'm into the day' + (sim.now < cfg.warmup * cfg.minPerDay ? ' (warm-up: the first ' + cfg.warmup + ' days fill the line and are left out of the results)' : '') + '.';
      var hide = mode === 'B' && !bAnswered;
      var tiles = [[r1(r.throughput), 'Throughput, good units a day'], [r.goodTotal, 'Good units shipped (after warm-up)'], [r1(r.wip), 'Work in process, average units'], [C.round(r.leadDays, 2), 'Lead time, days'], [hide ? '?' : r1(r.stations[ci].busyShare) + '%', hide ? 'Constraint utilization (answer Mode B first)' : 'Constraint utilization (' + cfg.stations[ci].name + ')'], [r0(r.downTotalMinPerDay), 'Equipment downtime, min a day'], [r1(r.scrapPerDay), 'Scrap, units a day'], [r1(r.onTimePct) + '%', 'Delivery performance'], [money(r.OEday), 'Operating expense a day'], [money(r.Tday), 'Throughput money a day (estimate)'], [money(r.netDay), 'Net, T minus OE, a day (estimate)']];
      kpis.innerHTML = tiles.map(function (t) { return '<div class="cx-kpi"><b>' + t[0] + '</b><span>' + esc(t[1]) + '</span></div>'; }).join('');
      if (sim.now > 0 && (!series.wip.length || sim.now - series.wip[series.wip.length - 1][0] >= 30)) { series.wip.push([sim.now / cfg.minPerDay, sim.wip]); series.ship.push([sim.now / cfg.minPerDay, sim.shipped]); }
      drawSide(r); if (full || finished) drawCharts(); if (mode === 'E') drawBuffer();
    }
    function drawSide(r) {
      var snap = sim.snapshot(), rows = cfg.stations.map(function (s, i) { var ss = snap.st[i], stt = ss.m.map(function (m) { return m.st === 'idle' ? 'waiting' : m.st; }).join(', '); return '<tr' + (i === picked ? ' class="pick"' : '') + '><th scope="row"><button type="button" class="jd-link" data-pk="' + i + '">' + esc(s.name) + '</button></th><td>' + ss.q + '</td><td>' + esc(stt) + (ss.out ? ', outage' : '') + '</td><td>' + r1(r.stations[i].perDay) + '</td></tr>'; }).join('');
      side.innerHTML = '<table class="jd-table tc-st"><caption>Live station status (same as the 3D view)</caption><thead><tr><th>Station</th><th>Queue</th><th>Machines</th><th>Out/day</th></tr></thead><tbody>' + rows + '</tbody></table><p class="jd-sub">Yard (released, not yet in the line): ' + snap.yard + '. Shipped: ' + snap.shipped + '. Scrapped: ' + snap.scrapped + '.</p><p class="jd-sub tc-legend"><i class="l-busy"></i>working <i class="l-setup"></i>changeover <i class="l-down"></i>down <i class="l-blocked"></i>blocked <i class="l-idle"></i>waiting</p>';
      side.querySelectorAll('[data-pk]').forEach(function (b) { b.onclick = function () { picked = +b.getAttribute('data-pk'); if (view) view.camera(picked); drawPanel(); markPicked(); }; });
    }
    function markPicked() { side.querySelectorAll('tbody tr').forEach(function (tr, i) { tr.classList.toggle('pick', i === picked); }); }
    function drawCharts() {
      var r = sim.results(), p = plan(), hide = mode === 'B' && !bAnswered, out = '';
      out += '<div class="fig">' + V.series([{ label: 'work in process', color: '#D9A441', pts: series.wip }], { title: 'Work in process over time', xlabel: 'day' }) + '</div>';
      out += '<div class="fig">' + V.timeSplit(r.stations, { title: 'Where each station spent its time (simulation)' }) + '</div>';
      if (!hide) out += '<div class="fig">' + V.formulaVsSim(cfg.stations.map(function (s) { return s.name; }), p.stations.map(function (s) { return s.relCap; }), r.stations.map(function (s) { return s.perDay; })) + '<figcaption>Blue: capacity by formula (average losses, no queues), in units of release a day. Green: what each station actually finished a day in this run. A station can only finish what reaches it.</figcaption></div>';
      charts.innerHTML = out;
    }
    function drawBuffer() {
      var bs = sim.bufferStatus(), pts = sim.samples.filter(function (s) { return s.pen; }), host2 = panel.querySelector('#tc-buf'); if (!host2) return;
      var ser = [{ label: 'green', color: '#5FB37C', pts: pts.map(function (s) { return [s.t / cfg.minPerDay, s.pen.g]; }) }, { label: 'yellow', color: '#E3B341', pts: pts.map(function (s) { return [s.t / cfg.minPerDay, s.pen.y]; }) }, { label: 'red', color: '#E5604D', pts: pts.map(function (s) { return [s.t / cfg.minPerDay, s.pen.r]; }) }];
      host2.innerHTML = '<div class="fig">' + V.bufferBar(Math.min(1.2, bs.worst)) + '<figcaption>The oldest order on its way to the ' + (cfg.release.mode === 'sdbr' ? 'shipping dock' : 'drum') + ' has used ' + r0(bs.worst * 100) + '% of its buffer. ' + bs.n + ' orders are in the buffer: ' + bs.g + ' green, ' + bs.y + ' yellow, ' + bs.r + ' red.</figcaption></div><div class="fig">' + V.series(ser, { title: 'Orders in each buffer zone over time', xlabel: 'day' }) + '</div>';
    }

    /* ---------- mode panels ---------- */
    function actionList(group, label) {
      return '<fieldset class="jd-fs"><legend>' + esc(label) + '</legend>' + T.ACTIONS.filter(function (a) { return group.indexOf(a.group) >= 0; }).map(function (a) { return '<label class="jd-rd"><input type="checkbox" data-act="' + a.id + '"' + (acts[a.id] ? ' checked' : '') + '> <b>' + esc(a.title) + '</b> <span class="jd-sub">(' + (a.invest ? 'investment ' + money(a.invest) + ', ' : 'no investment, ') + 'operating expense +' + money(a.oe) + ' a day)</span><br><small>' + esc(a.why) + '</small></label>'; }).join('') + '</fieldset>';
    }
    function wireActs() { panel.querySelectorAll('[data-act]').forEach(function (c) { c.onchange = function () { acts[c.getAttribute('data-act')] = c.checked; running = false; $('tc-run').textContent = 'Start Simulation'; reset(true); if (view) view.layout(stationsList()); drawPanel(); }; }); }
    function drawPanel() {
      var p = plan(), s = '';
      if (mode === 'A') s += '<div class="cx-grid jd-grid"><div class="cx-f"><label for="tc-rate">Material released every day by the calendar (units a day)</label><input id="tc-rate" type="number" min="10" max="400" step="1" value="' + baseCfg.release.rate + '"></div></div><p class="jd-sub">By formula the line can take about ' + r1(p.maxRelease) + ' units of release a day before ' + esc(p.stations[p.constraint].name) + ' is full. Anything released above that waits in a queue or in the yard.</p><div class="jd-err" id="tc-err" role="alert"></div>';
      if (mode === 'D') {
        s += '<div class="cx-grid jd-grid"><div class="cx-f"><label for="tc-rule">Release rule</label><select id="tc-rule"><option value="free"' + (baseCfg.release.mode === 'free' ? ' selected' : '') + '>Push by the calendar (release a fixed number every day)</option><option value="rate"' + (baseCfg.release.mode === 'rate' ? ' selected' : '') + '>Fixed release rate that you choose</option><option value="conwip"' + (baseCfg.release.mode === 'conwip' ? ' selected' : '') + '>CONWIP: release one only when one leaves</option></select></div><div class="cx-f"><label for="tc-rate">Release rate (units a day)</label><input id="tc-rate" type="number" min="10" max="400" step="1" value="' + baseCfg.release.rate + '"></div><div class="cx-f"><label for="tc-cap">CONWIP cap (units in the line)</label><input id="tc-cap" type="number" min="1" max="400" step="1" value="' + baseCfg.release.wipCap + '"></div></div><p class="jd-sub">The formula says the line can take about ' + r1(p.maxRelease) + ' units of release a day before ' + esc(p.stations[p.constraint].name) + ' is full' + (mode === 'A' ? '' : '') + '. Release faster than that and the extra only waits.</p><div class="jd-err" id="tc-err" role="alert"></div>';
      }
      if (mode === 'B' || mode === 'G') {
        s += '<div class="tc-inv"><p><b>Investigate.</b> Pick a station: ' + cfg.stations.map(function (st, i) { return '<button type="button" class="jd-btn" data-inv="' + i + '">' + esc(st.name) + '</button>'; }).join(' ') + '</p>';
        if (picked >= 0) { var r = sim.results(), x = r.stations[picked], ps = p.stations[picked]; s += '<div class="jk-panel"><h4>' + esc(cfg.stations[picked].name) + '</h4><div class="jd-scroll"><table class="jd-table kv"><tbody><tr><th>Working (processing)</th><td>' + r1(x.util) + '%</td></tr><tr><th>Changeover</th><td>' + r1(x.setup) + '%</td></tr><tr><th>Down (repairs)</th><td>' + r1(x.down) + '%</td></tr><tr><th>Blocked (finished part has nowhere to go)</th><td>' + r1(x.blocked) + '%</td></tr><tr><th>Starved (waiting for work)</th><td>' + r1(x.starved) + '%</td></tr><tr><th>Average queue in front</th><td>' + r1(x.avgQueue) + ' (capacity ' + cfg.stations[picked].cap + ')</td></tr><tr><th>Finished a day (simulation)</th><td>' + r1(x.perDay) + '</td></tr><tr><th>Capacity by formula, units of release a day</th><td>' + r1(ps.relCap) + ' (effective ' + C.round(ps.eff, 2) + ' min a unit on ' + cfg.stations[picked].machines + ' machine' + (cfg.stations[picked].machines > 1 ? 's' : '') + ')</td></tr></tbody></table></div><p class="jd-sub">Run the simulation for a few days first. The figures cover the time after warm-up.</p></div>'; }
        var ans = mode === 'B' ? bAnswered : gAnswered;
        s += '<fieldset class="jd-fs"><legend>' + (mode === 'B' ? 'Which station limits the output of this line?' : 'After the change, which station limits the line now?') + '</legend>' + cfg.stations.map(function (st, i) { return '<label class="jd-rd"><input type="radio" name="tc-q" value="' + i + '"> ' + esc(st.name) + '</label>'; }).join('') + '<label class="jd-rd"><input type="radio" name="tc-q" value="m"> None of them: the market (demand) limits it</label></fieldset><button type="button" class="jd-btn solid" id="tc-ans">Check my answer</button><div id="tc-fb" role="status" aria-live="polite"></div></div>';
        void ans;
      }
      if (mode === 'C') s += actionList(['exploit', 'nonconstraint'], 'Choose the changes to make (constraint and non-constraint changes are mixed on purpose)') + '<p class="jd-sub">Exploitation spends little or no money. Compare the result with Mode A: same random numbers, same days.</p>' + compareBox();
      if (mode === 'E') {
        var opt = cfg.stations.map(function (st, i) { return '<option value="' + i + '"' + (cIndex() === i ? ' selected' : '') + '>' + esc(st.name) + (i === p.constraint ? ' (formula constraint)' : '') + '</option>'; }).join('');
        s += '<div class="cx-grid jd-grid"><div class="cx-f"><label for="tc-drum">Drum (the station the schedule is built on)</label><select id="tc-drum">' + opt + '</select></div><div class="cx-f"><label for="tc-load">Drum planned load (% of its capacity)</label><input id="tc-load" type="number" min="50" max="110" step="1" value="' + r0(baseCfg.release.load * 100) + '"></div><div class="cx-f"><label for="tc-bufm">Constraint buffer (minutes)</label><input id="tc-bufm" type="number" min="10" max="4000" step="10" value="' + baseCfg.release.buffer + '"></div><div class="cx-f"><label for="tc-sdbr">Rope type</label><select id="tc-sdbr"><option value="dbr"' + (baseCfg.release.mode === 'dbr' ? ' selected' : '') + '>DBR: rope tied to the constraint buffer</option><option value="sdbr"' + (baseCfg.release.mode === 'sdbr' ? ' selected' : '') + '>S-DBR: rope tied to a shipping buffer</option></select></div><div class="cx-f"><label for="tc-sbuf">Shipping buffer (minutes, S-DBR)</label><input id="tc-sbuf" type="number" min="10" max="6000" step="10" value="' + baseCfg.release.shipBuffer + '"></div><div class="cx-f"><label for="tc-dem">Demand (units a day)</label><input id="tc-dem" type="number" min="1" max="400" step="1" value="' + baseCfg.demand.perDay + '"></div></div><div class="jd-err" id="tc-err" role="alert"></div>';
        var d = T.drum(cfg, cIndex()); s += '<p class="jd-sub">Drum rate ' + r1(d.ratePerDay) + ' units a day at the drum' + (d.demandLimited ? ' (limited by demand, not capacity)' : '') + '; release one unit every ' + C.round(d.releaseInterval, 2) + ' minutes. The constraint buffer of ' + baseCfg.release.buffer + ' minutes holds about ' + r1(C.timeBufferToUnits(baseCfg.release.buffer, d.interval)) + ' units of drum work.</p>';
        s += '<fieldset class="jd-fs"><legend>Disruptions (to test the buffer)</legend><label class="jd-rd"><input type="checkbox" id="tc-dis1"' + (baseCfg.disruptions.some(function (x) { return x.type === 'down' && x.station === 1; }) ? ' checked' : '') + '> Cutting is down for 4 hours on day 6</label><label class="jd-rd"><input type="checkbox" id="tc-dis2"' + (baseCfg.disruptions.some(function (x) { return x.type === 'shortage'; }) ? ' checked' : '') + '> Steel delivery is late: no release for 5 hours on day 9</label><label class="jd-rd"><input type="checkbox" id="tc-dis3"' + (baseCfg.disruptions.some(function (x) { return x.type === 'down' && x.station === cIndex(); }) ? ' checked' : '') + '> The drum itself is down for 3 hours on day 12</label></fieldset><div id="tc-buf"></div>' + compareBox();
      }
      if (mode === 'F') s += actionList(['elevate'], 'Elevation options (the three exploitation changes at the weld cells are already applied)') + financeBox();
      if (mode === 'G') s += '<p class="jd-sub">The third weld cell is applied. Before you check, run the simulation and look at the evidence: queues, blocked and starved time. Then compare with the formula plan below.</p>' + (gAnswered ? '<div class="fig">' + V.lineCaps(p.stations.map(function (x) { return { name: x.name, cap: x.relCap }; }), { demand: p.demand, title: 'Formula capacity after the change', unit: 'units of release a day' }) + '</div>' : '') + actionList(['elevate'], 'Try other elevations and see where the constraint goes next');
      if (mode === 'H') s += '<div id="tc-cmpout"><p>Running the strategies&hellip;</p></div><button type="button" class="jd-btn" id="tc-cmpre">Run the Comparison Again</button>';
      panel.innerHTML = s; wireActs();
      panel.querySelectorAll('[data-inv]').forEach(function (b) { b.onclick = function () { picked = +b.getAttribute('data-inv'); if (view) view.camera(picked); drawPanel(); markPicked(); }; });
      var ansB = panel.querySelector('#tc-ans'); if (ansB) ansB.onclick = checkAnswer;
      function num(id, lo, hi, label) { var el = panel.querySelector('#' + id); if (!el) return null; var v = parseFloat(el.value); if (!isFinite(v) || v < lo || v > hi) { var e = panel.querySelector('#tc-err'); if (e) e.innerHTML = '<p>\u2715 ' + esc(label) + ' must be between ' + lo + ' and ' + hi + '.</p>'; return null; } return v; }
      ['tc-rule', 'tc-rate', 'tc-cap', 'tc-drum', 'tc-load', 'tc-bufm', 'tc-sdbr', 'tc-sbuf', 'tc-dem', 'tc-dis1', 'tc-dis2', 'tc-dis3'].forEach(function (id) { var el = panel.querySelector('#' + id); if (!el) return; el.onchange = function () {
        var e = panel.querySelector('#tc-err'); if (e) e.innerHTML = ''; var R = baseCfg.release, v;
        if (id === 'tc-rule') R.mode = el.value; if (id === 'tc-rate' && (v = num(id, 10, 400, 'Release rate')) != null) R.rate = v; if (id === 'tc-cap' && (v = num(id, 1, 400, 'CONWIP cap')) != null) R.wipCap = v;
        if (id === 'tc-drum') R.constraint = +el.value; if (id === 'tc-load' && (v = num(id, 50, 110, 'Drum load')) != null) R.load = v / 100; if (id === 'tc-bufm' && (v = num(id, 10, 4000, 'Constraint buffer')) != null) R.buffer = v; if (id === 'tc-sdbr') R.mode = el.value; if (id === 'tc-sbuf' && (v = num(id, 10, 6000, 'Shipping buffer')) != null) R.shipBuffer = v; if (id === 'tc-dem' && (v = num(id, 1, 400, 'Demand')) != null) baseCfg.demand.perDay = v;
        if (/tc-dis/.test(id)) { var D = []; if (panel.querySelector('#tc-dis1').checked) D.push({ type: 'down', station: 1, at: 5 * baseCfg.minPerDay + 60, dur: 240 }); if (panel.querySelector('#tc-dis2').checked) D.push({ type: 'shortage', at: 8 * baseCfg.minPerDay + 30, dur: 300 }); if (panel.querySelector('#tc-dis3').checked) D.push({ type: 'down', station: cIndex(), at: 11 * baseCfg.minPerDay + 120, dur: 180 }); baseCfg.disruptions = D; }
        running = false; $('tc-run').textContent = 'Start Simulation'; reset(true); drawPanel(); drawSettings(); }; });
      var cr = panel.querySelector('#tc-cmpre'); if (cr) cr.onclick = runCompare;
      var cb = panel.querySelector('#tc-cmpbase'); if (cb) cb.onclick = function () { cb.disabled = true; var base = M.runStrategy({ name: 'Mode A baseline', acts: [], mode: 'free' }, T.normalize(opts.cfg || T.factory()), [baseCfg.seed]); var mine = M.runStrategy({ name: 'Your settings', acts: Object.keys(acts).filter(function (k) { return acts[k]; }), mode: baseCfg.release.mode, release: baseCfg.release }, baseCfg, [baseCfg.seed]); panel.querySelector('#tc-cmpres').innerHTML = cmpTable([base, mine]); cb.disabled = false; };
      if (mode === 'E') drawBuffer();
      if (mode === 'F') { var fb = panel.querySelector('#tc-fin'); if (fb) panel.querySelector('#tc-finbtn').onclick = function () { fb.innerHTML = finance(); }; }
    }
    function compareBox() { return '<p><button type="button" class="jd-btn" id="tc-cmpbase">Compare with the uncontrolled baseline (same random numbers)</button></p><div id="tc-cmpres"></div>'; }
    function cmpTable(list) { return '<div class="jd-scroll"><table class="jd-table"><thead><tr><th>Run</th><th>Throughput a day</th><th>WIP</th><th>Lead time (days)</th><th>Delivery</th><th>Net a day (estimate)</th><th>Constraint by evidence</th></tr></thead><tbody>' + list.map(function (x) { return '<tr><th scope="row">' + esc(x.name) + '</th><td>' + r1(x.throughput) + '</td><td>' + r1(x.wip) + '</td><td>' + C.round(x.leadDays, 2) + '</td><td>' + r1(x.onTimePct) + '%</td><td>' + money(x.netDay) + '</td><td>' + esc(x.evC) + '</td></tr>'; }).join('') + '</tbody></table></div>'; }
    function financeBox() { return '<p><button type="button" class="jd-btn solid" id="tc-finbtn">Evaluate the selected elevation against the current baseline</button></p><div id="tc-fin" aria-live="polite"></div>'; }
    function finance() {
      var seeds = [11, 12, 13], baseActs = ['x2', 'x3', 'x4'], chosen = Object.keys(acts).filter(function (k) { return acts[k]; }), extra = chosen.filter(function (k) { return baseActs.indexOf(k) < 0; });
      if (!extra.length) return '<p class="jd-flash">Tick at least one elevation option first.</p>';
      var b0 = M.runStrategy({ name: 'Current (exploited, DBR)', acts: baseActs, mode: 'dbr' }, T.normalize(opts.cfg || T.factory()), seeds), b1 = M.runStrategy({ name: 'With the elevation', acts: chosen, mode: 'dbr' }, T.normalize(opts.cfg || T.factory()), seeds);
      var inv = T.applyActions(T.factory(), extra).invest, dT = b1.Tday - b0.Tday, dOE = b1.oe - b0.oe, dNet = dT - dOE, pb = C.payback(inv, dNet), annual = dNet * 250, roi = inv > 0 ? annual / inv * 100 : Infinity;
      return cmpTable([b0, b1]) + '<div class="jd-steps"><p class="jd-steps-h">Step by step (averages of three seeds)</p><ol><li>Change in throughput money = ' + money(b1.Tday) + ' - ' + money(b0.Tday) + ' = ' + money(dT) + ' a day</li><li>Change in operating expense = ' + money(dOE) + ' a day</li><li>Change in net = ' + money(dT) + ' - ' + money(dOE) + ' = ' + money(dNet) + ' a day</li><li>Investment = ' + money(inv) + '</li><li>Payback = ' + money(inv) + ' / ' + money(dNet) + ' = ' + (isFinite(pb) ? r1(pb) + ' operating days' : 'never (the net does not rise)') + '</li><li>Simple annual return at 250 operating days = ' + money(annual) + ' / ' + money(inv) + ' = ' + (isFinite(roi) ? r1(roi) + '%' : 'not defined') + '</li></ol></div><p class="jd-interp"><b>What this means.</b> ' + (dNet <= 0 ? 'The elevation does not raise the net in this model: either the constraint is elsewhere, or the market cannot take the extra output.' : 'The model estimates the gain. Before spending money, check that the market will buy the extra units and that the next constraint (now ' + esc(b1.planC) + ' by formula) does not cap the gain earlier.') + ' These are model estimates from illustrative data, not realized savings.</p>';
    }
    function checkAnswer() {
      var pick = panel.querySelector('input[name=tc-q]:checked'), fb = panel.querySelector('#tc-fb'); if (!pick) { fb.innerHTML = '<p class="jd-fb bad">Choose an answer first.</p>'; return; }
      var early = sim.now < cfg.minPerDay * (cfg.warmup + 2); if (early) { sim.runUntil(cfg.minPerDay * (cfg.warmup + 6)); }
      var r = sim.results(), p = plan(), ev = r.evidenceConstraint, right = p.marketLimited ? 'm' : String(p.constraint), ok = pick.value === right, nm = right === 'm' ? 'the market' : cfg.stations[+right].name;
      var why = right === 'm' ? 'Every station has capacity above demand of ' + p.demand + ' a day by formula, and in the run no station is busy all the time. Output follows orders.' : nm + ' is busy ' + r1(r.stations[+right].busyShare) + '% of the time (working, changeover or repair) and is almost never starved (' + r1(r.stations[+right].starved) + '%) or blocked (' + r1(r.stations[+right].blocked) + '%). Stations before it are blocked part of the time, because its queue is full; stations after it are starved, because they can only do what it sends. By formula it has the lowest capacity, ' + r1(p.stations[+right].relCap) + ' units of release a day.';
      fb.innerHTML = '<p class="jd-fb ' + (ok ? 'ok' : 'bad') + '">' + (ok ? '\u2713 Correct.' : '\u2715 Not this time. The answer is ' + esc(nm) + '.') + '</p><p>' + esc(why) + '</p>' + (early ? '<p class="jd-sub">The model had run less than two days after warm-up, so I ran it to day ' + (cfg.warmup + 6) + ' to have evidence to show.</p>' : '') + (ev !== +right && right !== 'm' ? '<p class="jd-sub">The evidence score in this short run pointed at ' + esc(cfg.stations[ev].name) + '. Run longer before deciding: short runs can mislead.</p>' : '');
      if (mode === 'B') bAnswered = true; else gAnswered = true; if (ok && opts.onAnswer) opts.onAnswer(true); if (ok) { try { JD.store.markPractice('sim-' + mode); } catch (e) {} } draw(true); if (mode === 'G') { var keep = fb.innerHTML; drawPanel(); panel.querySelector('#tc-fb').innerHTML = keep; }
    }
    function runCompare() {
      var o = panel.querySelector('#tc-cmpout'); if (!o) return; o.innerHTML = '<p>Running five strategies and your scenario on three seeds&hellip;</p>';
      setTimeout(function () {
        var base = T.normalize(opts.cfg || T.factory()), rows = M.STRATEGIES.map(function (s) { return M.runStrategy(s, base, [11, 12, 13]); });
        var savedSc = (JD.store.scenarios() || []).slice(-1)[0]; if (savedSc && savedSc.cfg) { var you = M.runStrategy({ id: 'you', name: 'Your last saved scenario: ' + savedSc.name, acts: Object.keys(savedSc.acts || {}).filter(function (k) { return savedSc.acts[k]; }), mode: savedSc.cfg.release.mode, release: savedSc.cfg.release, color: '#C9A961' }, savedSc.cfg, [11, 12, 13]); rows.push(you); }
        var b0 = rows[0]; rows.forEach(function (x) { x.dNet = x.netDay - b0.netDay; x.pay = x.invest > 0 ? C.payback(x.invest, x.dNet) : 0; });
        o.innerHTML = '<div class="jd-scroll"><table class="jd-table"><caption>Averages of three runs (seeds 11, 12, 13), 20 days after a 2-day warm-up. Illustrative model output.</caption><thead><tr><th>Strategy</th><th>Throughput a day</th><th>WIP</th><th>Lead time (days)</th><th>Delivery</th><th>Constraint utilization</th><th>Net a day</th><th>Investment</th><th>Payback (days)</th><th>Constraint after</th></tr></thead><tbody>' + rows.map(function (x) { return '<tr><th scope="row">' + esc(x.name) + '</th><td>' + r1(x.throughput) + '</td><td>' + r1(x.wip) + '</td><td>' + C.round(x.leadDays, 2) + '</td><td>' + r1(x.onTimePct) + '%</td><td>' + r1(x.cUtil) + '%</td><td>' + money(x.netDay) + '</td><td>' + money(x.invest || 0) + '</td><td>' + (x.invest > 0 ? (isFinite(x.pay) ? r0(x.pay) : 'never') : '-') + '</td><td>' + esc(x.planC) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
          '<div class="fig">' + V.compareBars(rows, 'throughput', { title: 'Throughput, good units a day' }) + '</div><div class="fig">' + V.compareBars(rows, 'wip', { title: 'Work in process, units' }) + '</div><div class="fig">' + V.compareBars(rows, 'netDay', { title: 'Net (T - OE) a day, estimate', fmt: money }) + '</div>' +
          '<p class="jd-interp"><b>What this shows.</b> Local optimization spends money on stations that are not the constraint and leaves throughput where it was. Exploiting the constraint raises throughput without investment. Drum-Buffer-Rope keeps almost all of that throughput with far less work in process and a much shorter lead time. Elevation raises throughput again, and the constraint moves to Forming. All figures are estimates from illustrative data.</p>' + M.STRATEGIES.filter(function (s) { return s.note; }).map(function (s) { return '<p class="jd-sub"><b>' + esc(s.name) + ':</b> ' + esc(s.note) + '</p>'; }).join('');
        try { var st = JD.store.get(); st.compared = Date.now(); JD.store.save(); } catch (e) {}
      }, 30);
    }

    /* ---------- settings editor ---------- */
    function drawSettings() {
      var B = baseCfg, s = '<p class="jd-sub">Change any input, then press Reset simulation (changes reset it automatically). Values outside the allowed range are refused with a message.</p><div class="cx-grid jd-grid">' +
        fld('s-dem', 'Customer demand (units a day)', B.demand.perDay) + fld('s-dcv', 'Demand variability (coefficient of variation, 0 to 1)', B.demand.cv) + fld('s-mix', 'Share of structural frames in the mix (%)', B.products[0].mix) + fld('s-camp', 'Batch (campaign) size (units)', B.campaign) + fld('s-days', 'Days to simulate', B.days) + fld('s-warm', 'Warm-up days (left out of results)', B.warmup) + fld('s-min', 'Operating minutes a day', B.minPerDay) + fld('s-oe', 'Operating expense ($ a day)', B.oePerDay) + fld('s-seed', 'Random seed', B.seed) + '</div>';
      s += '<div class="jd-scroll"><table class="jd-table tc-edit"><caption>Stations (all editable)</caption><thead><tr><th>Station</th><th>Machines</th><th>Frame min</th><th>Plate min</th><th>Variation (CV)</th><th>MTBF min</th><th>MTTR min</th><th>Scrap %</th><th>Changeover min</th><th>Queue capacity</th></tr></thead><tbody>' + B.stations.map(function (st, i) { return '<tr><th scope="row">' + esc(st.name) + '</th>' + ['machines', 'tA', 'tB', 'cv', 'mtbf', 'mttr', 'scrap', 'setup', 'cap'].map(function (k) { var v = k === 'tA' ? st.t.A : k === 'tB' ? st.t.B : k === 'scrap' ? r1(st.scrap * 1000) / 10 : st[k]; return '<td><input class="num" type="number" step="any" data-st="' + i + '" data-k="' + k + '" value="' + v + '" aria-label="' + esc(st.name + ' ' + k) + '"></td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
      s += '<div class="jd-scroll"><table class="jd-table tc-edit"><caption>Products</caption><thead><tr><th>Product</th><th>Price $</th><th>Totally variable cost $</th></tr></thead><tbody>' + B.products.map(function (p, i) { return '<tr><th scope="row">' + esc(p.name) + '</th><td><input class="num" type="number" step="any" data-pr="' + i + '" data-k="price" value="' + p.price + '"></td><td><input class="num" type="number" step="any" data-pr="' + i + '" data-k="tvc" value="' + p.tvc + '"></td></tr>'; }).join('') + '</tbody></table></div><div class="jd-err" id="s-err" role="alert"></div><button type="button" class="jd-btn" id="s-def">Restore the Default Factory</button>';
      setBody.innerHTML = s;
      function fld(id, l, v) { return '<div class="cx-f"><label for="' + id + '">' + esc(l) + '</label><input id="' + id + '" type="number" step="any" value="' + v + '"></div>'; }
      var LIM = { 's-dem': [1, 400], 's-dcv': [0, 1], 's-mix': [0, 100], 's-camp': [1, 200], 's-days': [3, 60], 's-warm': [0, 10], 's-min': [60, 1440], 's-oe': [0, 200000], 's-seed': [1, 999999], machines: [1, 4], tA: [0.1, 120], tB: [0.1, 120], cv: [0, 1.5], mtbf: [0, 100000], mttr: [0, 1000], scrap: [0, 50], setup: [0, 600], cap: [1, 200], price: [0, 100000], tvc: [0, 100000] };
      setBody.querySelectorAll('input').forEach(function (inp) { inp.onchange = function () {
        var k = inp.id || inp.getAttribute('data-k'), lim = LIM[k], v = parseFloat(inp.value), err = setBody.querySelector('#s-err'); err.innerHTML = '';
        if (!isFinite(v) || v < lim[0] || v > lim[1]) { err.innerHTML = '<p>\u2715 That value must be a number from ' + lim[0] + ' to ' + lim[1] + '. The previous value is kept.</p>'; drawSettings(); return; }
        if ((k === 'machines' || k === 'cap' || k === 's-days' || k === 's-seed' || k === 's-camp') && Math.floor(v) !== v) { err.innerHTML = '<p>\u2715 That value must be a whole number.</p>'; drawSettings(); return; }
        if (inp.hasAttribute('data-st')) { var st = B.stations[+inp.getAttribute('data-st')]; if (k === 'tA') st.t.A = v; else if (k === 'tB') st.t.B = v; else if (k === 'scrap') st.scrap = v / 100; else st[k] = v; if (k === 'mttr' && v > 0 && st.mtbf === 0) err.innerHTML = '<p>! A repair time has no effect while MTBF is 0 (no breakdowns).</p>'; }
        else if (inp.hasAttribute('data-pr')) { var pr = B.products[+inp.getAttribute('data-pr')]; pr[k] = v; if (pr.tvc > pr.price) err.innerHTML = '<p>! Totally variable cost is above the price, so this product loses money on every unit.</p>'; }
        else ({ 's-dem': function () { B.demand.perDay = v; }, 's-dcv': function () { B.demand.cv = v; }, 's-mix': function () { B.products[0].mix = v; if (B.products[1]) B.products[1].mix = 100 - v; }, 's-camp': function () { B.campaign = v; }, 's-days': function () { B.days = v; if (B.warmup >= v) B.warmup = Math.max(0, v - 1); }, 's-warm': function () { B.warmup = Math.min(v, B.days - 1); }, 's-min': function () { B.minPerDay = v; }, 's-oe': function () { B.oePerDay = v; }, 's-seed': function () { B.seed = v; } })[k]();
        running = false; $('tc-run').textContent = 'Start Simulation'; reset(); drawPanel(); }; });
      setBody.querySelector('#s-def').onclick = function () { baseCfg = T.normalize(opts.cfg || T.factory()); setMode(mode); };
    }
    function drawScenarios() {
      var list = JD.store.scenarios(); scenBody.innerHTML = list.length ? '<ul class="jk-doclist">' + list.map(function (s, i) { return '<li><button type="button" class="jd-link" data-ld="' + i + '">' + esc(s.name) + '</button> <small>Mode ' + esc(s.mode) + (s.res ? ', ' + s.res.throughput + ' a day, WIP ' + s.res.wip : '') + '</small> <button type="button" class="jd-btn" data-dl="' + i + '">Delete</button></li>'; }).join('') + '</ul>' : '<p class="jd-sub">Nothing saved yet. Use Save scenario.</p>';
      scenBody.querySelectorAll('[data-ld]').forEach(function (b) { b.onclick = function () { var s = list[+b.getAttribute('data-ld')]; if (allowed.indexOf(s.mode) < 0) return; mode = s.mode; setMode(s.mode); baseCfg = T.normalize(s.cfg); acts = Object.assign({}, s.acts || {}); reset(); drawSettings(); drawPanel(); }; });
      scenBody.querySelectorAll('[data-dl]').forEach(function (b) { b.onclick = function () { JD.store.deleteScenario(+b.getAttribute('data-dl')); drawScenarios(); }; });
    }
    setMode(mode); drawScenarios();
    return { setMode: setMode, sim: function () { return sim; }, cfg: function () { return cfg; }, runToEnd: function () { $('tc-end').onclick(); }, check: checkAnswer, root: root };
  };

  /* ---------- a small live 3D line for lessons, activities and games ---------- */
  M.live = function (host, cfg, o) {
    o = o || {}; var box = h('div', { class: 'tc-line3d jd-sim tc-sim' }), vw = h('div', { class: 'tc-view' }), bar = h('div', { class: 'tc-cam' }, '<button type="button" data-a="p">Pause</button><button type="button" data-c="overview">Overview</button><button type="button" data-c="line">Along the line</button><button type="button" data-c="top">From above</button><span class="tc-gap"></span><button type="button" data-n="l" aria-label="Turn left">&#8630;</button><button type="button" data-n="r" aria-label="Turn right">&#8631;</button><button type="button" data-n="i" aria-label="Zoom in">+</button><button type="button" data-n="o" aria-label="Zoom out">&minus;</button>'), tbl = h('div', { class: 'tc-side' }), cap = h('p', { class: 'jd-sub' });
    box.appendChild(vw); box.appendChild(bar); box.appendChild(cap); box.appendChild(tbl); host.appendChild(box);
    var sim, view = null, run = true, raf = 0, lastT = 0, lastUi = 0, show = !!o.showConstraint, speed = o.speed || 12, C0 = cfg;
    function mk() { sim = new T.Sim(C0); sim.on(function (e) { if (view) view.event(e); }); if (o.skip) sim.runUntil(o.skip * C0.minPerDay); }
    function st() { return C0.stations.map(function (s) { return { name: s.name, kind: s.kind || s.id, machines: s.machines, cap: s.cap }; }); }
    function ci() { return o.constraint != null ? o.constraint : T.plan(C0).constraint; }
    function makeView() { if (view || !box.isConnected) return; view = (g.TC3D && g.TC3D.create(vw, { label: o.label || 'Real-time 3D view of a production line. The table below lists the same figures.' })) || null; if (!view) { vw.innerHTML = '<p class="jd-sub" style="padding:12px">3D is not available in this browser. The table below shows the same line.</p>'; bar.style.display = 'none'; return; } view.layout(st()); view.camera(o.camera || 'overview'); if (o.onPick) view.onPick(o.onPick); }
    mk(); if (g.TC3D) makeView(); else g.addEventListener('tc3d-ready', makeView, { once: true });
    function frame(ts) { raf = 0; if (!box.isConnected) { if (view) view.dispose(); view = null; return; } var dt = lastT ? (ts - lastT) / 1000 : 0.016; lastT = ts; if (run) { sim.runUntil(Math.min(sim.end(), sim.now + speed * dt)); if (sim.now >= sim.end() - 1e-9) mk(); }
      if (view) { view.sync(sim.snapshot(), { constraint: ci(), showConstraint: show, scrap: sim.stations.map(function (s) { return s.scrap; }), shippedTotal: sim.shipped }); view.render(dt); }
      if (ts - lastUi > 500) { lastUi = ts; var sn = sim.snapshot(); tbl.innerHTML = '<table class="jd-table tc-st"><caption>The line right now (day ' + (Math.floor(sim.now / C0.minPerDay) + 1) + ')</caption><thead><tr><th>Station</th><th>Queue</th><th>Machines</th></tr></thead><tbody>' + C0.stations.map(function (s, i) { return '<tr><th scope="row">' + esc(s.name) + '</th><td>' + sn.st[i].q + '</td><td>' + sn.st[i].m.map(function (m) { return m.st === 'idle' ? 'waiting' : m.st; }).join(', ') + '</td></tr>'; }).join('') + '</tbody></table>'; }
      raf = g.requestAnimationFrame(frame); }
    raf = g.requestAnimationFrame(frame);
    bar.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.getAttribute('data-a') === 'p') { run = !run; b.textContent = run ? 'Pause' : 'Resume'; return; } if (!view) return; var c = b.getAttribute('data-c'), n = b.getAttribute('data-n'); if (c) view.camera(c); else if (n === 'l') view.nudge(0.25); else if (n === 'r') view.nudge(-0.25); else if (n === 'i') view.nudge(0, 0.8); else if (n === 'o') view.nudge(0, 1.25); });
    cap.textContent = o.caption || 'The line runs live in the discrete-event model. Gold pieces are waiting parts; the light on each machine shows its state.';
    return { set: function (c, keep) { C0 = T.normalize(c); mk(); if (view) view.layout(st()); }, show: function (b, i) { show = b; if (i != null) o.constraint = i; }, sim: function () { return sim; }, root: box, pause: function (b) { run = !b; } };
  };
})(typeof window !== 'undefined' ? window : globalThis);
