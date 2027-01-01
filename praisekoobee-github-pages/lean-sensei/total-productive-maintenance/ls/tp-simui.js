/* Total Productive Maintenance academy: the simulator screen. Seven modes on one reliability model (tp-sim.js), drawn by the 3D view (tp-3d.js)
   or, where WebGL is not available, by a flat schematic with the same information. All results come from the model. */
(function (g) {
  var JD = g.JD = g.JD || {}, T = JD.tpm, U = JD.ui, V = JD.viz, M = JD.simui = {}, esc = V.esc, h = U.h, ST = JD.store;
  var r1 = function (x) { return isFinite(x) ? Math.round(x * 10) / 10 : '\u2013'; }, r0 = function (x) { return isFinite(x) ? Math.round(x).toLocaleString('en-CA') : '\u2013'; }, money = function (x) { return isFinite(x) ? '$' + Math.round(x).toLocaleString('en-CA') : '\u2013'; };
  var MODES = M.MODES = {
    A: ['Baseline Operation', 'The line as it runs today: no operator care, no inspections, no preventive work, a few spares. Watch the stack lights, the dust and the oil on the floor, and the dashboard. Every stop, slow-down and scrapped tube comes from the model.'],
    B: ['Equipment Inspection', 'A still scene: the line is running and you walk it from the walkway. Click a part, or use the part list, decide what you see and what to do about it. Faults are planted so every learner sees the same scene. Some actions are not permitted; the simulator will refuse them and tell you why.'],
    C: ['Autonomous Maintenance', 'Confirm the safety conditions, build the operators\u2019 cleaning, inspection, lubrication and fastener standard from approved tasks only, walk the checklist on the line, then run thirteen weeks with your standard against the baseline on the same random numbers.'],
    D: ['Planned Maintenance', 'Review the failure history, choose preventive tasks and their intervals, condition monitoring, spares and what happens when the weekend window is full. The scheduling board shows the crew hours each week. Then run your plan against the baseline.'],
    E: ['Failure Analysis', 'A failure has happened. Read the evidence, state the problem, test the hypotheses, choose the root cause the evidence supports and the countermeasures, then validate them on the model.'],
    F: ['Maintenance Strategy', 'Run five maintenance strategies, and your own plan if you have saved one, on the same three random seeds and compare availability, OEE, failures, MTBF, MTTR, downtime, cost, output, quality and safety exposure.'],
    G: ['Performance Comparison', 'Before and after, side by side: the baseline and your plan on the same seed, from the same camera. Replay the quarter and watch the two lines diverge, or not, depending on what you decided.']
  };
  M.ASSUMPTIONS = T.ASSUMPTIONS;
  var PLAN_KEY = 'tpm.plan.v1';
  function kv(key, val) { try { if (val === undefined) return JSON.parse(g.localStorage.getItem(key)); g.localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return val === undefined ? null : false; } }
  M.plan = function () { return kv(PLAN_KEY); };
  M.savePlan = function (d) { return kv(PLAN_KEY, d); };
  function dl(name, mime, data) { if (JD.tools && JD.tools.dl) JD.tools.dl(name, mime, data); }
  var STATE = { setup: ['Setup or blade change', 'l-setup'], repair: ['Short-notice repair', 'l-down'], run: ['Running', 'l-busy'], stop: ['Planned stop', 'l-setup'], down: ['Breakdown', 'l-down'], window: ['Maintenance window', 'l-setup'], idle: ['Not scheduled', 'l-idle'] };
  function cueText(c) { var o = []; if (c.leak) o.push('leak'); if (c.dust) o.push('dirt'); if (c.loose) o.push('loose fasteners'); if (c.hot) o.push('high temperature'); if (c.vib) o.push('vibration'); if (c.wear) o.push('visible wear'); if (c.noise) o.push('noise'); if (c.gauge || c.pressure) o.push('gauge out of range'); if (c.lowlube) o.push('reservoir low'); if (c.dry) o.push('dry'); if (c.defect) o.push('cut quality'); if (c.tag) o.push('tagged'); return o.length ? o.join(', ') : 'nothing visible'; }
  M.cueText = cueText;

  /* ---------------- flat fallback: same information without WebGL ---------------- */
  function flatView(host) {
    var box = h('div', { class: 'tc-flat', role: 'img', tabindex: '0', 'aria-label': 'Schematic of the tube mill finishing line. The asset table lists the same states and findings.' }); host.appendChild(box);
    var pos = { MTR: [20, 30], GBX: [120, 30], LUB: [220, 30], BRG: [220, 120], CLS: [220, 210], SAW: [330, 120], HPU: [330, 30], CNV: [440, 120] }, last = null, cb = null, faults = null, sel = null;
    function draw(s) {
      var b = '<svg viewBox="0 0 560 270" xmlns="http://www.w3.org/2000/svg"><title>Tube Mill 2 schematic</title><line x1="60" y1="140" x2="540" y2="140" stroke="#8f979c" stroke-width="4"/>';
      T.ASSETS.forEach(function (A) { var p = pos[A.id], a = s ? s.assets.filter(function (x) { return x.id === A.id; })[0] : null, st = a ? a.state : 'run', col = { run: '#3ddc6a', stop: '#4aa3ff', down: '#ff3b2f', window: '#4aa3ff', idle: '#55504a' }[st];
        var cu = a ? a.cues : {}; if (faults) { cu = {}; faults.forEach(function (f) { if (f.c.indexOf(A.id) === 0) cu.fault = true; }); }
        b += '<g data-id="' + A.id + '" style="cursor:pointer"><rect x="' + p[0] + '" y="' + p[1] + '" width="96" height="56" rx="6" fill="#221f1c" stroke="' + (sel === A.id ? '#ffd34d' : col) + '" stroke-width="' + (sel === A.id ? 4 : 3) + '"/><text x="' + (p[0] + 48) + '" y="' + (p[1] + 20) + '" fill="#efebe4" font-size="11" text-anchor="middle">' + esc(A.name.split(' ').slice(-2).join(' ')) + '</text><text x="' + (p[0] + 48) + '" y="' + (p[1] + 36) + '" fill="' + col + '" font-size="10" text-anchor="middle">' + esc(faults ? 'inspect' : STATE[st][0]) + (a ? ' \u00b7 ' + a.cond + '%' : '') + '</text><text x="' + (p[0] + 48) + '" y="' + (p[1] + 50) + '" fill="#e3b341" font-size="9" text-anchor="middle">' + esc(faults ? '' : cueText(cu).slice(0, 26)) + '</text></g>'; });
      box.innerHTML = b + '</svg><p class="jd-sub" style="padding:4px 8px">3D is not available in this browser, so the line is shown as a schematic. Every figure, state and finding is the same.</p>';
      box.querySelectorAll('[data-id]').forEach(function (n) { n.addEventListener('click', function () { if (cb) cb(n.getAttribute('data-id')); }); });
    }
    draw(null);
    return { flat: true, sync: function (s) { last = s; if (!faults) draw(s); }, render: function () {}, camera: function () {}, nudge: function () {}, pan: function () {}, event: function () {}, onPick: function (f) { cb = f; }, inspection: function (f) { faults = f; draw(last); }, select: function (id) { sel = String(id || '').split('.')[0]; draw(last); }, dispose: function () { box.remove(); }, camState: function () { return null; }, setCam: function () {} };
  }
  M.flatView = flatView;
  function makeView(host, label, cb) {
    var v = g.TP3D && g.TP3D.create(host, { label: label }); if (!v) v = flatView(host); if (cb) cb(v); return v;
  }
  /* wait for the 3D module (it loads as a module and may arrive after this screen is drawn) */
  function withView(host, label, cb) {
    if (g.TP3D) return makeView(host, label, cb);
    var done = false; function go() { if (done || !host.isConnected) return; done = true; makeView(host, label, cb); }
    g.addEventListener('tp3d-ready', go, { once: true }); setTimeout(go, 3500); return null;
  }
  M.withView = withView;

  function camBar() {
    return h('div', { class: 'tc-cam', role: 'group', 'aria-label': 'Camera' }, '<button type="button" data-c="overview">Overview</button><button type="button" data-c="line">Along the Line</button><button type="button" data-c="top">From Above</button><button type="button" data-c="reset">Reset View</button><button type="button" data-c="focus">Focus on Component</button><span class="tc-gap"></span><button type="button" data-n="l" aria-label="Rotate left">&#8630;</button><button type="button" data-n="r" aria-label="Rotate right">&#8631;</button><button type="button" data-n="i" aria-label="Zoom in">+</button><button type="button" data-n="o" aria-label="Zoom out">&minus;</button><button type="button" data-n="u" aria-label="Tilt up">&#8593;</button><button type="button" data-n="d" aria-label="Tilt down">&#8595;</button><button type="button" data-p="w" aria-label="Pan left">&#8592;</button><button type="button" data-p="e" aria-label="Pan right">&#8594;</button><button type="button" data-p="n" aria-label="Pan forward">&#8607;</button><button type="button" data-p="s" aria-label="Pan back">&#8609;</button><button type="button" data-n="f" aria-label="Full screen">&#x26F6;</button>');
  }
  function wireCam(bar, getView, getSel, stageEl) {
    bar.addEventListener('click', function (e) { var b = e.target.closest('button'), v = getView(); if (!b || !v) return; var c = b.getAttribute('data-c'), n = b.getAttribute('data-n'), p = b.getAttribute('data-p');
      if (c) v.camera(c === 'focus' ? (getSel() || 'overview') : c); else if (n === 'l') v.nudge(0.25); else if (n === 'r') v.nudge(-0.25); else if (n === 'i') v.nudge(0, 0.8); else if (n === 'o') v.nudge(0, 1.25); else if (n === 'u') v.nudge(0, 1, -0.12); else if (n === 'd') v.nudge(0, 1, 0.12);
      else if (n === 'f') { if (g.document.fullscreenElement) g.document.exitFullscreen(); else if (stageEl.requestFullscreen) stageEl.requestFullscreen(); }
      else if (p) v.pan(p === 'w' ? -2 : p === 'e' ? 2 : 0, p === 'n' ? -2 : p === 's' ? 2 : 0); });
  }
  function kpiHtml(r) {
    var cond = r.condition ? r.condition.reduce(function (a, b) { return a + b; }, 0) / r.condition.length : NaN;
    var k = [[r1(r.A) + '%', 'Availability'], [r1(r.OEE) + '%', 'OEE'], [r1(r.downtimeH) + ' h', 'Downtime in planned production'], [r0(r.failures), 'Breakdowns'], [r1(r.mtbf) + ' h', 'MTBF (operating hours)'], [r1(r.mttr) + ' h', 'MTTR (stop to restart)'], [money(r.cost), 'Maintenance cost'], [r0(r.good), 'Good tubes'], [r1(r.Q) + '%', 'Quality'], [r1(cond) + '%', 'Average condition']];
    return k.map(function (x) { return '<div class="cx-kpi"><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join('');
  }
  M.kpiHtml = kpiHtml;
  function assetTable(snap, sel) {
    return '<div class="jd-scroll"><table class="jd-table tc-st"><caption class="sr-only">Asset states</caption><thead><tr><th scope="col">Asset</th><th scope="col">State</th><th scope="col">Condition</th><th scope="col">What shows</th></tr></thead><tbody>' + T.ASSETS.map(function (A, i) { var a = snap ? snap.assets[i] : null, st = a ? a.state : 'idle'; return '<tr class="' + (sel === A.id ? 'pick' : '') + '"><th scope="row"><button type="button" class="jd-link" data-a="' + A.id + '">' + esc(A.name) + '</button></th><td><span class="tc-legend"><i class="' + STATE[st][1] + '"></i></span>' + STATE[st][0] + '</td><td>' + (a ? a.cond + '%' : '\u2013') + '</td><td>' + esc(a ? cueText(a.cues) : '') + '</td></tr>'; }).join('') + '</tbody></table></div>';
  }
  function lineChart(series, o) {
    var W = 560, H = 210, L = 46, R = 12, Tm = 12, Bm = 34, pw = W - L - R, ph = H - Tm - Bm, xMax = o.xMax, yMax = o.yMax, X = function (v) { return L + v / xMax * pw; }, Y = function (v) { return Tm + ph - Math.min(v, yMax) / yMax * ph; };
    var s = '<svg class="jd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" xmlns="http://www.w3.org/2000/svg"><title>' + esc(o.title) + '</title><desc>' + esc(o.desc || o.title) + '</desc>';
    for (var k = 0; k <= 4; k++) { var yv = yMax * k / 4; s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(yv) + '" y2="' + Y(yv) + '" stroke="#3a3530"/><text x="' + (L - 6) + '" y="' + (Y(yv) + 4) + '" fill="#C5BDB2" font-size="10" text-anchor="end">' + Math.round(yv) + '</text>'; }
    for (var d = 0; d <= xMax; d += 14) s += '<text x="' + X(d) + '" y="' + (H - 16) + '" fill="#C5BDB2" font-size="10" text-anchor="middle">' + d + '</text>';
    s += '<text x="' + (L + pw / 2) + '" y="' + (H - 3) + '" fill="#C5BDB2" font-size="10" text-anchor="middle">' + esc(o.xLabel || 'day') + '</text>';
    series.forEach(function (q) { if (!q.pts.length) return; s += '<polyline fill="none" stroke="' + q.color + '" stroke-width="2" points="' + q.pts.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' ') + '"/>'; });
    s += '</svg><p class="tc-legend jd-sub">' + series.map(function (q) { return '<i style="background:' + q.color + '"></i>' + esc(q.name); }).join(' ') + '</p>';
    return s;
  }
  M.lineChart = lineChart;
  function dailyOEE(sim) { var out = [], ict = sim.cfg.ict; sim.days.forEach(function (d) { if (d.ppt > 0.5) out.push([d.day, Math.min(100, ict * d.good / 60 / d.ppt * 100)]); }); return out; }
  function resultsTable(cols) { /* cols: [[name, results]] */
    var rows = [['Availability', 'A', '%'], ['Performance', 'P', '%'], ['Quality', 'Q', '%'], ['OEE', 'OEE', '%'], ['Breakdowns', 'failures', ''], ['MTBF (operating h)', 'mtbf', 'h'], ['MTTR (stop to restart, h)', 'mttr', 'h'], ['Breakdown downtime (h)', 'breakdownH', 'h'], ['Short-notice stops (h)', 'shortH', 'h'], ['Setups and adjustments (h)', 'setupX', 'h'], ['Minor stops (h)', 'minorH', 'h'], ['Speed loss (h equivalent)', 'speedH', 'h'], ['Good tubes', 'good', 'n'], ['Maintenance cost', 'cost', '$'], ['Cost per good tube', 'costPerTube', '$c'], ['Planned work share of maintenance hours', 'plannedPct', '%'], ['PM compliance', 'pmCompliance', '%'], ['Hours with an untagged leak on the floor', 'leakH', 'h'], ['Operator care hours', 'amHours', 'h']];
    return '<div class="jd-scroll"><table class="jd-table"><thead><tr><th scope="col">Measure</th>' + cols.map(function (c) { return '<th scope="col">' + esc(c[0]) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th>' + cols.map(function (c) { var x = r[1] === 'setupX' ? c[1].setupH + c[1].adjustH : c[1][r[1]]; return '<td>' + (r[2] === '$' ? money(x) : r[2] === '$c' ? (isFinite(x) ? '$' + x.toFixed(3) : '\u2013') : r[2] === 'n' ? r0(x) : r[2] === '%' ? r1(x) + '%' : r1(x)) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  M.resultsTable = resultsTable;

  /* ================= the simulator ================= */
  M.mount = function (host, opts) {
    opts = opts || {}; host.innerHTML = '';
    var root = h('div', { class: 'jd-sim tc-sim tp-sim' }); host.appendChild(root);
    var allowed = opts.modes || ['A', 'B', 'C', 'D', 'E', 'F', 'G'], mode = opts.mode && allowed.indexOf(opts.mode) >= 0 ? opts.mode : allowed[0], level = opts.level || 'intermediate';
    var sim = null, view = null, running = false, speed = 8, raf = 0, lastT = 0, lastUi = 0, sel = null, dec = T.STRATEGIES.reactive.dec(), seed = T.SEEDS[0], label = 'Baseline', compareRes = null, g2 = null;
    var insp = {}, inspResult = null, amStep = 1, amSafe = {}, faCase = 0, fa = {};
    if (allowed.length > 1) { var tabs = h('div', { class: 'jk-tabs', role: 'tablist', 'aria-label': 'Simulator modes' }); allowed.forEach(function (k) { var b = h('button', { type: 'button', class: 'jk-tab' + (k === mode ? ' on' : ''), role: 'tab', 'aria-selected': k === mode ? 'true' : 'false', 'data-m': k }, 'Mode ' + k + ' \u00b7 ' + esc(MODES[k][0])); b.onclick = function () { setMode(k); }; tabs.appendChild(b); }); root.appendChild(tabs); }
    var lvBar = h('div', { class: 'jd-row tp-level' }, '<label>Difficulty <select id="tp-lv"><option value="beginner">Beginner: guided</option><option value="intermediate">Intermediate: several faults and decisions</option><option value="advanced">Advanced: six-day production, smaller crew, longer waits for parts</option></select></label>'); root.appendChild(lvBar);
    lvBar.querySelector('#tp-lv').value = level; lvBar.querySelector('#tp-lv').onchange = function () { level = this.value; setMode(mode); };
    var intro = h('div', { class: 'tc-intro' }); root.appendChild(intro);
    var stage = h('div', { class: 'tc-stage' }); root.appendChild(stage);
    var viewBox = h('div', { class: 'tc-view' }); stage.appendChild(viewBox);
    var cam = camBar(); stage.appendChild(cam); wireCam(cam, function () { return view; }, function () { return sel; }, stage);
    var side = h('div', { class: 'tc-side' }); stage.appendChild(side);
    var ctl = h('div', { class: 'jd-row tc-ctl', role: 'group', 'aria-label': 'Simulation controls' }, '<button type="button" class="jd-btn solid" id="tp-run">Start Simulation</button><button type="button" class="jd-btn" id="tp-day">Step One Day</button><button type="button" class="jd-btn" id="tp-end">Run to the End</button><button type="button" class="jd-btn" id="tp-reset">Reset Simulation</button><label class="tc-speed">Speed <select id="tp-spd"><option value="2">slow</option><option value="8" selected>normal</option><option value="30">fast</option><option value="120">very fast</option></select></label><button type="button" class="jd-btn" id="tp-save">Save Scenario</button><button type="button" class="jd-btn" id="tp-exp">Export Results</button><button type="button" class="jd-btn" id="tp-cmp">Compare Strategies</button>');
    root.appendChild(ctl);
    var clock = h('p', { class: 'jd-sub tc-clock', 'aria-live': 'polite' }); root.appendChild(clock);
    var kpis = h('div', { class: 'cx-res jd-res tc-kpis', 'aria-live': 'off' }); root.appendChild(kpis);
    var panel = h('div', { class: 'tc-panel' }); root.appendChild(panel);
    var charts = h('div', { class: 'tc-charts' }); root.appendChild(charts);
    var log = h('details', { class: 'jd-vars' }, '<summary>Event log (latest first)</summary><ol class="tp-log"></ol>'); root.appendChild(log);
    var scen = h('details', { class: 'jd-vars' }, '<summary>Saved scenarios</summary><div></div>'); root.appendChild(scen);
    root.appendChild(h('details', { class: 'jd-vars' }, '<summary>Assumptions of the model</summary><ul>' + T.ASSUMPTIONS.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>'));

    function newSim() { sim = new T.Sim(T.plant(level === 'beginner' ? 'intermediate' : level), dec, seed); sim.on(function (e) { if (view) view.event(e); if (e.type === 'fail' || e.type === 'detect' || e.type === 'adjust' || e.type === 'window' || e.type === 'pmlate') addLog(e); }); }
    function addLog(e) { var ol = log.querySelector('ol'); if (!ol) return; var d = Math.floor(e.t / 24) + 1, hh = Math.floor(e.t % 24), txt = '';
      var mname = function (id) { var m = T.MODES.filter(function (x) { return x.id === id; })[0]; return m ? m.name : id; }, aname = function (id) { var a = T.ASSETS.filter(function (x) { return x.id === id; })[0]; return a ? a.name : id; };
      if (e.type === 'fail') txt = 'Breakdown: ' + aname(e.asset) + ', ' + mname(e.mode).toLowerCase() + '. Restored after ' + e.hours + ' h' + (e.wait ? ' (' + e.wait + ' h waiting for parts)' : '') + '.';
      else if (e.type === 'adjust') txt = 'Adjustment stop: ' + aname(e.asset) + ', ' + mname(e.mode).toLowerCase() + '.';
      else if (e.type === 'detect') txt = 'Found before failure by ' + ({ vis: 'operator inspection', insp: 'maintenance route', vib: 'vibration route', ir: 'thermography', oil: 'oil analysis', ultra: 'ultrasound', online: 'online sensor', alarm: 'lube alarm' }[e.by] || e.by) + ': ' + aname(e.asset) + ', ' + mname(e.mode).toLowerCase() + ' (' + e.x + '% of the way to failure). Tagged.';
      else if (e.type === 'window') txt = 'Weekend window: ' + e.used + ' of ' + e.have + ' crew hours used' + (e.deferred ? ', ' + e.deferred + ' job(s) did not fit' : '') + '.';
      else if (e.type === 'pmlate') txt = 'Preventive task deferred: ' + T.PM[e.task].name + '.';
      var li = h('li', null, '<b>Day ' + d + ' ' + (hh < 10 ? '0' : '') + hh + ':00</b> ' + esc(txt)); ol.insertBefore(li, ol.firstChild); while (ol.children.length > 60) ol.removeChild(ol.lastChild); }
    function drawSide() { side.innerHTML = '<p class="jd-sub" style="margin:0 0 6px">' + esc(label) + ' \u00b7 seed ' + seed + '. Choose an asset to focus the camera.</p>' + assetTable(sim ? sim.snapshot() : null, sel); side.querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { pickAsset(b.getAttribute('data-a')); }; }); }
    function pickAsset(id) { sel = id; if (view) { view.select(id); view.camera(id); } if (mode === 'B') { var a = String(id).split('.')[0]; drawPanel(a, String(id).indexOf('.') > 0 ? id : null); } drawSide(); }
    function ui(force) {
      if (!sim) return; var now = g.performance ? g.performance.now() : Date.now(); if (!force && now - lastUi < 250) return; lastUi = now;
      var snap = sim.snapshot(), r = sim.results(), day = Math.floor(sim.now / 24), dn = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][day % 7];
      clock.textContent = 'Day ' + Math.min(day + 1, sim.cfg.days) + ' of ' + sim.cfg.days + ' (' + dn + ' ' + String(Math.floor(snap.hour)).padStart(2, '0') + ':00) \u00b7 line ' + STATE[snap.line] [0].toLowerCase() + (snap.speed < 0.999 ? ' at ' + Math.round(snap.speed * 100) + '% speed' : '') + ' \u00b7 ' + esc(label) + (sim.done() ? ' \u00b7 finished' : '');
      kpis.innerHTML = kpiHtml(r); drawSide();
      if (sim.done() || force) charts.innerHTML = '<figure class="fig">' + lineChart([{ name: 'OEE each production day (%)', color: '#D9A441', pts: dailyOEE(sim) }], { title: 'Daily OEE', xMax: sim.cfg.days, yMax: 100 }) + '<figcaption>Daily OEE from the model for this run. Weekend days have no planned production.</figcaption></figure>' + lossFig(r);
    }
    function lossFig(r) { return '<figure class="fig">' + V.hbars([['Breakdowns', r1(r.breakdownH), '#E5604D'], ['Short-notice stops', r1(r.shortH), '#E3B341'], ['Setups and adjustments', r1(r.setupH + r.adjustH), '#6BA7D6'], ['Minor stops', r1(r.minorH), '#D9A441'], ['Reduced speed (equivalent)', r1(r.speedH), '#9B8BD0'], ['Defects and start-up (equivalent)', r1(sim.cfg.ict * (r.total - r.good) / 60), '#5FB37C']], { title: 'Six Big Losses in hours', unit: 'h' }) + '<figcaption>The Six Big Losses for this run, in hours of planned production time. Defects and start-up scrap are shown as the ideal time spent on bad tubes.</figcaption></figure>'; }
    function loop(ts) { raf = 0; if (!root.isConnected) { stop(); if (view) view.dispose(); return; } var dt = lastT ? (ts - lastT) / 1000 : 0.016; lastT = ts;
      if (running && sim) { sim.runUntil(sim.now + speed * Math.min(dt, 0.1)); if (sim.done()) { running = false; ctl.querySelector('#tp-run').textContent = 'Start Simulation'; ui(true); onFinish(); } }
      if (view && sim && mode !== 'B') view.sync(sim.snapshot()); if (view) view.render(dt); ui(false); raf = g.requestAnimationFrame(loop); }
    function startLoop() { if (!raf && g.requestAnimationFrame) raf = g.requestAnimationFrame(loop); }
    function stop() { if (raf && g.cancelAnimationFrame) g.cancelAnimationFrame(raf); raf = 0; }
    function onFinish() { if (mode === 'A') { ST.markPractice('simA'); panelA(); } if (mode === 'C' || mode === 'D') drawPanel(); }
    ctl.querySelector('#tp-run').onclick = function () { if (mode === 'B') return; if (!sim || sim.done()) reset(); running = !running; this.textContent = running ? 'Pause' : 'Start Simulation'; lastT = 0; startLoop(); };
    ctl.querySelector('#tp-day').onclick = function () { if (!sim || mode === 'B') return; sim.runUntil((Math.floor(sim.now / 24) + 1) * 24); if (view) view.sync(sim.snapshot()); ui(true); if (sim.done()) onFinish(); };
    ctl.querySelector('#tp-end').onclick = function () { if (!sim || mode === 'B') return; running = false; ctl.querySelector('#tp-run').textContent = 'Start Simulation'; sim.run(); if (view) view.sync(sim.snapshot()); ui(true); onFinish(); };
    ctl.querySelector('#tp-reset').onclick = function () { reset(); };
    ctl.querySelector('#tp-spd').onchange = function () { speed = +this.value; };
    ctl.querySelector('#tp-save').onclick = function () { if (!sim) return; var nm = (g.prompt && g.prompt('Name this scenario', label + ', ' + level + ', day ' + Math.floor(sim.now / 24))) || label; var r = sim.results(); ST.saveScenario({ name: nm, mode: mode, level: level, seed: seed, dec: dec, at: sim.now, t: Date.now(), r: { OEE: r.OEE, A: r.A, failures: r.failures, mtbf: r.mtbf, mttr: r.mttr, cost: r.cost, good: r.good, downtimeH: r.downtimeH } }); drawScen(); };
    ctl.querySelector('#tp-exp').onclick = function () { if (!sim) return; var r = sim.results(); var rows = [['day', 'planned production h', 'running h', 'good tubes', 'total tubes', 'downtime h']].concat(sim.days.map(function (d) { return [d.day + 1, r1(d.ppt), r1(d.run), Math.round(d.good), Math.round(d.total), r1(d.down)]; }));
      dl('tpm-simulation-' + mode + '.json', 'application/json', JSON.stringify({ exported: new Date().toISOString(), note: 'Illustrative model results. Not data from any real plant.', mode: mode, level: level, seed: seed, label: label, decisions: dec, results: r, log: sim.log.slice(-400) }, null, 2));
      dl('tpm-simulation-' + mode + '-days.csv', 'text/csv', rows.map(function (x) { return x.join(','); }).join('\n')); };
    ctl.querySelector('#tp-cmp').onclick = function () { if (allowed.indexOf('F') >= 0) setMode('F'); else g.location.hash = '#/sim/F'; };
    function drawScen() { var list = ST.scenarios().filter(function (s) { return s.dec; }), d = scen.querySelector('div'); if (!list.length) { d.innerHTML = '<p class="jd-sub">Nothing saved yet. Save Scenario stores the decisions and results in this browser.</p>'; return; }
      d.innerHTML = '<div class="jd-scroll"><table class="jd-table"><thead><tr><th>Name</th><th>Mode</th><th>OEE</th><th>Breakdowns</th><th>MTBF h</th><th>Cost</th><th></th></tr></thead><tbody>' + list.map(function (s, i) { return '<tr><th scope="row">' + esc(s.name) + '</th><td>' + esc(s.mode) + ' \u00b7 ' + esc(s.level) + '</td><td>' + r1(s.r.OEE) + '%</td><td>' + r0(s.r.failures) + '</td><td>' + r1(s.r.mtbf) + '</td><td>' + money(s.r.cost) + '</td><td><button type="button" class="jd-btn" data-l="' + i + '">Load</button></td></tr>'; }).join('') + '</tbody></table></div>';
      d.querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { var s = list[+b.getAttribute('data-l')]; dec = T.clone(s.dec); seed = s.seed; level = s.level || level; label = s.name; reset(); }; }); }
    function reset() { running = false; ctl.querySelector('#tp-run').textContent = 'Start Simulation'; newSim(); var ol = log.querySelector('ol'); if (ol) ol.innerHTML = ''; if (view) { if (mode === 'B') view.inspection(T.faultsFor(level)); else { view.inspection(null); view.sync(sim.snapshot()); } } charts.innerHTML = ''; ui(true); }

    /* ---------------- mode panels ---------------- */
    function setMode(k) {
      mode = k; root.querySelectorAll('[data-m]').forEach(function (b) { var on = b.getAttribute('data-m') === k; b.setAttribute('aria-selected', on ? 'true' : 'false'); b.classList.toggle('on', on); });
      intro.innerHTML = '<h3 class="tc-mh">Mode ' + k + ': ' + esc(MODES[k][0]) + '</h3><p>' + esc(MODES[k][1]) + '</p>';
      sel = null; insp = {}; inspResult = null; amStep = 1; fa = {}; compareRes = null; seed = T.SEEDS[0];
      if (k === 'A' || k === 'B' || k === 'E') { dec = T.STRATEGIES.reactive.dec(); label = 'Baseline (reactive)'; }
      else if (k === 'C') { dec = T.STRATEGIES.reactive.dec(); var p = M.plan(); if (p && p.am) dec.am = T.clone(p.am); label = 'Baseline with your AM standard'; }
      else if (k === 'D') { dec = M.plan() || T.STRATEGIES.reactive.dec(); label = 'Your plan'; }
      else if (k === 'F') { dec = T.STRATEGIES.tpm.dec(); label = 'TPM integrated'; }
      else if (k === 'G') { dec = M.plan() || T.STRATEGIES.tpm.dec(); label = M.plan() ? 'After: your plan' : 'After: TPM preset (no saved plan yet)'; }
      ctl.style.display = k === 'B' || k === 'G' ? 'none' : ''; stage.style.display = k === 'G' ? 'none' : '';
      if (g2) { g2.dispose(); g2 = null; }
      reset(); drawPanel(); drawScen(); if (view) view.camera('overview');
      if (k === 'B' && view && view.flat) view.inspection(T.faultsFor(level));
    }
    function drawPanel(a, comp) {
      panel.innerHTML = '';
      if (mode === 'A') return panelA();
      if (mode === 'B') return panelB(a, comp);
      if (mode === 'C') return panelC();
      if (mode === 'D') return panelD();
      if (mode === 'E') return panelE();
      if (mode === 'F') return panelF();
      if (mode === 'G') return panelG();
    }
    function panelA() {
      panel.innerHTML = '<section class="jd-box"><h4>What to watch</h4><ul><li>Stack lights: green running, blue planned stop or window, red breakdown, grey not scheduled.</li><li>The floor under the gearbox, the hydraulic unit and the coolant pump: oil appears when a seal or hose leaks, and stays until someone tags it.</li><li>Dust on the motor fins and the conveyor, and the grease reservoir level: basic conditions fall because nobody restores them.</li><li>The dashboard: breakdowns, MTBF, MTTR and OEE are counted from the run, not set.</li></ul></section>';
      if (sim && sim.done()) { var r = sim.results(), ba = Object.keys(r.byAsset).map(function (id) { return [T.ASSETS.filter(function (x) { return x.id === id; })[0].name, r1(r.byAsset[id].downH)]; }).filter(function (x) { return x[1] > 0; });
        panel.appendChild(h('section', { class: 'jd-box' }, '<h4>Thirteen weeks of the baseline</h4><p>' + r0(r.failures) + ' breakdowns (' + r1(r.failPerWeek) + ' a week), MTBF ' + r1(r.mtbf) + ' operating hours, MTTR ' + r1(r.mttr) + ' hours from stop to restart, ' + r1(r.partsWaitH) + ' of those hours waiting for parts. OEE ' + r1(r.OEE) + '% = availability ' + r1(r.A) + '% \u00d7 performance ' + r1(r.P) + '% \u00d7 quality ' + r1(r.Q) + '%. Maintenance cost ' + money(r.cost) + '. Oil was on the floor, untagged, for ' + r1(r.leakH) + ' hours.</p>' + (ba.length ? '<figure class="fig">' + V.pareto(ba.sort(function (x, y) { return y[1] - x[1]; })) + '<figcaption>Breakdown downtime by asset (hours). The tallest bars are where to start.</figcaption></figure>' : ''))); }
    }
    /* ---- B: inspection ---- */
    function panelB(asset, comp) {
      var faults = T.faultsFor(level), n = faults.length, done = Object.keys(insp).length;
      var w = h('div'); panel.appendChild(w);
      w.appendChild(h('section', { class: 'jd-box' }, '<h4>Your walk</h4><p>Look at the parts. For each one you check, record what you see and what you would do. ' + (level === 'beginner' ? 'Beginner hint: there are ' + n + ' faults, one each on the gearbox floor, the motor fins, the grease reservoir and the hydraulic unit\u2019s plate.' : 'There are several faults, and some parts are normal. A tag on a normal part costs a maintenance visit.') + '</p><p class="jd-sub">' + done + ' part(s) recorded.</p>'));
      var list = h('div', { class: 'tp-parts' }); Object.keys(T.COMPONENTS).forEach(function (aid) { var A = T.ASSETS.filter(function (x) { return x.id === aid; })[0]; list.appendChild(h('p', { class: 'tp-ph' }, '<b>' + esc(A.name) + '</b> ' + T.COMPONENTS[aid].map(function (c) { return '<button type="button" class="jd-btn' + (insp[c[0]] ? ' solid' : '') + '" data-c="' + c[0] + '">' + esc(c[1]) + (insp[c[0]] ? ' \u2713' : '') + '</button>'; }).join(' '))); }); w.appendChild(list);
      list.querySelectorAll('[data-c]').forEach(function (b) { b.onclick = function () { pickAsset(b.getAttribute('data-c')); }; });
      if (comp) {
        var cname = (T.COMPONENTS[comp.split('.')[0]] || []).filter(function (c) { return c[0] === comp; })[0], f = h('fieldset', { class: 'jd-fs' }), cur = insp[comp] || {};
        f.innerHTML = '<legend>' + esc(cname ? cname[1] : comp) + '</legend><div class="cx-f"><label for="tp-fd">What do you see?</label><select id="tp-fd">' + T.FINDINGS.map(function (x) { return '<option' + (cur.finding === x ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select></div><p class="jk-lab">What do you do?</p>' + T.ACTIONS.map(function (a) { return '<label class="jd-rd"><input type="radio" name="tp-act" value="' + a[0] + '"' + (cur.act === a[0] ? ' checked' : '') + '> ' + esc(a[1]) + '</label>'; }).join('') + '<div class="jd-row"><button type="button" class="jd-btn solid" id="tp-rec">Record</button></div><div class="jd-fbx" role="status" aria-live="polite" id="tp-fb"></div>';
        w.appendChild(f);
        f.querySelector('#tp-rec').onclick = function () { var fd = f.querySelector('#tp-fd').value, ac = (f.querySelector('input[name=tp-act]:checked') || {}).value, fb = f.querySelector('#tp-fb');
          if (!ac) { fb.innerHTML = '<p class="jd-fb bad">Choose an action.</p>'; return; }
          if (/^unsafe/.test(ac)) { insp.__unsafe = (insp.__unsafe || 0) + 1; fb.innerHTML = '<p class="jd-fb bad">' + esc(T.UNSAFE_MSG) + '</p>'; return; }
          insp[comp] = { finding: fd, act: ac }; drawPanel(asset, comp); };
      }
      var sub = h('div', { class: 'jd-row' }, '<button type="button" class="jd-btn solid" id="tp-subi">Submit Inspection</button><button type="button" class="jd-btn" id="tp-clri">Start Again</button>'); w.appendChild(sub);
      sub.querySelector('#tp-subi').onclick = function () { var ans = {}; Object.keys(insp).forEach(function (k) { if (k !== '__unsafe') ans[k] = insp[k]; }); for (var u = 0; u < (insp.__unsafe || 0); u++) ans['__u' + u] = { finding: '', act: 'unsafe1' }; inspResult = T.scoreInspection(level, ans); if (inspResult.passed) ST.markPractice('inspect-' + level); drawPanel(asset, comp); };
      sub.querySelector('#tp-clri').onclick = function () { insp = {}; inspResult = null; drawPanel(); };
      if (inspResult) { var R = inspResult, cn = function (c) { var a = c.split('.')[0]; var x = (T.COMPONENTS[a] || []).filter(function (y) { return y[0] === c; })[0]; return x ? x[1] : c; };
        w.appendChild(h('section', { class: 'jd-box' }, '<h4>' + (R.passed ? '\u2713 Inspection passed' : '\u2715 Not passed yet') + ': ' + R.score + '%</h4><p>' + R.found + ' of ' + R.n + ' faults found, ' + R.right + ' with the right action, ' + R.falsePos + ' tag(s) on normal parts, ' + R.unsafe + ' unsafe action(s) attempted. Pass: 80% with no unsafe actions.</p><ul>' + R.details.filter(function (d) { return d.c.indexOf('__') < 0; }).map(function (d) { return '<li>' + (d.ok ? '\u2713 ' : '\u2715 ') + '<b>' + esc(cn(d.c)) + ':</b> ' + esc(d.why) + '</li>'; }).join('') + '</ul>' + (R.missed.length ? '<p><b>Missed:</b> ' + R.missed.map(function (c) { return esc(cn(c)); }).join(', ') + '. Look again: each one is visible in the scene.</p>' : '') + '<p class="jd-sub">In a real plant, inspection is done to your site\u2019s standard and only by people trained and authorized for it.</p>')); }
    }
    /* ---- C: autonomous maintenance ---- */
    var SAFE = [['trained', 'I am trained on this line\u2019s autonomous maintenance standard and the tasks are on my approved list.', true], ['ppe', 'I wear the PPE the standard lists for the area (eye protection, gloves, safety footwear, hearing protection).', true], ['stop', 'Tasks marked \u201cstopped\u201d are done only at the planned stop, with the line stopped and isolated under the site\u2019s lockout procedure by an authorized person, and verified dead before I start.', true], ['guards', 'I check through windows and from the walkway; I never open a guard or reach past one while the line can move.', true], ['report', 'Anything outside my approved tasks is tagged and reported, not fixed by me.', true], ['quick', 'If a cleaning job is quick, I can remove a guard while the line runs to save the stop.', false]];
    var AMTASKS = [['clean', 'Clean and inspect (cleaning is inspection): approved external surfaces, fins with the approved brush at the planned stop, chip tray', true], ['lube', 'Lubricate approved points only: refill the grease reservoir, top up the gearbox through the filler, oil the conveyor chain drip feeder, top up the hydraulic tank through the filter cart', true], ['tighten', 'Check fasteners against match marks; retighten designated external fasteners (guides, guards\u2019 knobs, hose clamps) with the hand tool provided', true], ['inspect', 'Inspect gauges, temperatures, leaks, noise and the lube cycle pin, and tag abnormalities', true], ['criteria', 'Use written limits with photos of normal and abnormal for every check point', true], ['x_mbrg', 'Regrease the motor bearings', false, 'Motor bearing greasing needs the right quantity and grease; over-greasing overheats bearings. It is a maintenance task. Raise a notification if the route is missed.'], ['x_clamp', 'Adjust the saw clamp pressure', false, 'Clamp pressure is a setter\u2019s or maintenance adjustment under the change process. Report cut quality instead.'], ['x_hose', 'Replace a weeping hydraulic hose', false, 'Pressurized hydraulics need isolation, pressure release and a trained person. Tag it, notify and keep people clear.'], ['x_belt', 'Open the saw guard to check the belt tension', false, 'The belt is checked through the guard window. Tension is set by maintenance under lockout.']];
    function panelC() {
      var w = h('div'), am = dec.am; panel.appendChild(w);
      var steps = h('div', { class: 'tc-steps5' }, ['Safety and authorization', 'Build the standard', 'Walk the checklist', 'Run 13 weeks', 'Save to your plan'].map(function (s, i) { return '<span class="' + (amStep === i + 1 ? 'on' : amStep > i + 1 ? 'done' : '') + '">' + (i + 1) + '. ' + esc(s) + '</span>'; }).join('')); w.appendChild(steps);
      if (amStep === 1) {
        var f = h('fieldset', { class: 'jd-fs' }, '<legend>Before any autonomous maintenance task, confirm the conditions that apply to you (select all that are true and required)</legend>' + SAFE.map(function (s) { return '<label class="jd-rd"><input type="checkbox" value="' + s[0] + '"' + (amSafe[s[0]] ? ' checked' : '') + '> ' + esc(s[1]) + '</label>'; }).join('') + '<div class="jd-row"><button type="button" class="jd-btn solid" id="tp-ok1">Confirm</button></div><div class="jd-fbx" role="status" aria-live="polite"></div>'); w.appendChild(f);
        f.querySelector('#tp-ok1').onclick = function () { var picked = {}; f.querySelectorAll('input:checked').forEach(function (x) { picked[x.value] = true; }); amSafe = picked; var miss = SAFE.filter(function (s) { return s[2] && !picked[s[0]]; }), bad = SAFE.filter(function (s) { return !s[2] && picked[s[0]]; }), fb = f.querySelector('.jd-fbx');
          if (bad.length) { fb.innerHTML = '<p class="jd-fb bad">\u2715 ' + esc(T.UNSAFE_MSG) + '</p>'; return; }
          if (miss.length) { fb.innerHTML = '<p class="jd-fb bad">\u2715 Not authorized yet. Missing: ' + miss.map(function (s) { return esc(s[1]); }).join(' ') + '</p>'; return; }
          amStep = 2; drawPanel(); };
        return;
      }
      if (amStep === 2) {
        var f2 = h('fieldset', { class: 'jd-fs' }, '<legend>Tasks in the operators\u2019 standard</legend>' + AMTASKS.map(function (t) { var on = t[2] ? !!am[t[0]] : false; return '<label class="jd-rd"><input type="checkbox" value="' + t[0] + '"' + (on ? ' checked' : '') + '> ' + esc(t[1]) + '</label>'; }).join('') + '<div class="cx-f"><label for="tp-fq">How often</label><select id="tp-fq"><option value="shift">Every shift</option><option value="day">Once a day</option><option value="week">Once a week</option></select></div><p class="jk-lab">Assets in the standard</p>' + T.ASSETS.map(function (A) { return '<label class="jd-rd"><input type="checkbox" name="tp-as" value="' + A.id + '"' + (am.assets.indexOf(A.id) >= 0 ? ' checked' : '') + '> ' + esc(A.name) + (A.stopClean ? ' (cleaning needs the planned stop)' : '') + '</label>'; }).join('') + '<div class="jd-row"><button type="button" class="jd-btn solid" id="tp-ok2">Use this standard</button></div><div class="jd-fbx" role="status" aria-live="polite"></div>'); w.appendChild(f2);
        f2.querySelector('#tp-fq').value = am.freq || 'day';
        f2.querySelectorAll('input[type=checkbox]:not([name])').forEach(function (cb) { cb.onchange = function () { var t = AMTASKS.filter(function (x) { return x[0] === cb.value; })[0]; if (cb.checked && !t[2]) { cb.checked = false; f2.querySelector('.jd-fbx').innerHTML = '<p class="jd-fb bad">\u2715 Not an operator task. ' + esc(t[3]) + '</p>'; } }; });
        f2.querySelector('#tp-ok2').onclick = function () { var picked = {}; f2.querySelectorAll('input[type=checkbox]:not([name]):checked').forEach(function (x) { picked[x.value] = true; }); var as = Array.prototype.slice.call(f2.querySelectorAll('input[name=tp-as]:checked')).map(function (x) { return x.value; });
          if (!as.length || !(picked.clean || picked.lube || picked.tighten || picked.inspect)) { f2.querySelector('.jd-fbx').innerHTML = '<p class="jd-fb bad">Choose at least one task and one asset.</p>'; return; }
          dec.am = { clean: !!picked.clean, lube: !!picked.lube, tighten: !!picked.tighten, inspect: !!picked.inspect, criteria: !!picked.criteria, freq: f2.querySelector('#tp-fq').value, assets: as }; amStep = 3; reset(); drawPanel(); };
        return;
      }
      if (amStep === 3) {
        /* the checklist is walked on the baseline line at day 30, where conditions are what an untended line looks like */
        var base = new T.Sim(T.plant(level === 'beginner' ? 'intermediate' : level), T.STRATEGIES.reactive.dec(), seed); base.runUntil(30 * 24 + 8); var snap = base.snapshot(); if (view) { view.inspection(null); view.sync(snap); }
        var pts = []; dec.am.assets.forEach(function (id) { var a = snap.assets.filter(function (x) { return x.id === id; })[0], A = T.ASSETS.filter(function (x) { return x.id === id; })[0];
          if (dec.am.clean) pts.push([id, A.name + ': cleanliness', !!a.cues.dust]); if (dec.am.lube && A.am.lube) pts.push([id, A.name + ': lubrication level', !!(a.cues.lowlube || a.cues.dry)]); if (dec.am.tighten) pts.push([id, A.name + ': fasteners at match marks', !!a.cues.loose]);
          if (dec.am.inspect) pts.push([id, A.name + ': leaks, gauges, temperature, noise', !!(a.cues.leak || a.cues.hot || a.cues.vib || a.cues.gauge || a.cues.pressure || a.cues.noise || a.cues.wear)]); });
        var f3 = h('fieldset', { class: 'jd-fs' }, '<legend>Shift checklist, day 31 on the untended line. Choose a point to look at it in the view; mark each point.</legend><div class="jd-scroll"><table class="jd-table"><thead><tr><th>Check point</th><th>Normal</th><th>Abnormal: tag and act</th></tr></thead><tbody>' + pts.map(function (p, i) { return '<tr><th scope="row"><button type="button" class="jd-link" data-f="' + p[0] + '">' + esc(p[1]) + '</button></th><td><input type="radio" name="cp' + i + '" value="n" aria-label="' + esc(p[1]) + ' normal"></td><td><input type="radio" name="cp' + i + '" value="a" aria-label="' + esc(p[1]) + ' abnormal"></td></tr>'; }).join('') + '</tbody></table></div><div class="jd-row"><button type="button" class="jd-btn solid" id="tp-ok3">Verify the checklist</button></div><div class="jd-fbx" role="status" aria-live="polite"></div>'); w.appendChild(f3);
        f3.querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { pickAsset(b.getAttribute('data-f')); }; });
        f3.querySelector('#tp-ok3').onclick = function () { var right = 0, missing = 0, notes = 0; pts.forEach(function (p, i) { var v = (f3.querySelector('input[name=cp' + i + ']:checked') || {}).value; if (!v) missing++; else if ((v === 'a') === p[2]) right++; if (v === 'a' && p[2]) notes++; });
          var fb = f3.querySelector('.jd-fbx'); if (missing) { fb.innerHTML = '<p class="jd-fb bad">The checklist is not complete: ' + missing + ' point(s) not marked. Inspection completion is verified only when every point is marked.</p>'; return; }
          var pct = Math.round(right / pts.length * 100); fb.innerHTML = '<p class="jd-fb ' + (pct >= 80 ? 'ok' : 'bad') + '">' + right + ' of ' + pts.length + ' points marked correctly (' + pct + '%). ' + notes + ' abnormality tag(s) and notification(s) raised.</p>' + (pct >= 80 ? '<button type="button" class="jd-btn solid" id="tp-go4">Run 13 weeks with this standard</button>' : '<p>Look again at the points you missed: the view shows dust, dry points, loose bolts, leaks and gauges.</p>');
          if (pct >= 80) { ST.markPractice('amcheck'); fb.querySelector('#tp-go4').onclick = function () { amStep = 4; reset(); drawPanel(); }; } };
        return;
      }
      if (amStep >= 4) {
        var cmp = T.compare({ base: T.STRATEGIES.reactive.dec(), am: dec }, [seed], level === 'beginner' ? 'intermediate' : level);
        w.appendChild(h('section', { class: 'jd-box' }, '<h4>Thirteen weeks: baseline against your standard (same random numbers)</h4>' + resultsTable([['Baseline', cmp.base], ['With your AM standard', cmp.am]]) + '<p>' + amVerdict(cmp.base, cmp.am) + '</p><p class="jd-sub">Press Start Simulation to watch the run with your standard in the view. Only conditions change: the same defects that would start under the baseline still start, unless clean, lubricated and tight equipment stops them.</p>'));
        var sv = h('div', { class: 'jd-row' }, '<button type="button" class="jd-btn solid" id="tp-sv">Save This Standard to My Plan</button><button type="button" class="jd-btn" id="tp-ed">Change the Standard</button><span class="jd-sub" role="status" aria-live="polite"></span>'); w.appendChild(sv);
        sv.querySelector('#tp-sv').onclick = function () { var p = M.plan() || T.STRATEGIES.reactive.dec(); p.am = T.clone(dec.am); var ok = M.savePlan(p); ST.markPractice('amstd'); amStep = 5; sv.querySelector('span').textContent = ok ? 'Saved. Mode D adds planned maintenance to the same plan.' : 'Could not save: local storage is blocked.'; };
        sv.querySelector('#tp-ed').onclick = function () { amStep = 2; drawPanel(); };
      }
    }
    function amVerdict(b, a) { var df = b.failures - a.failures, dO = a.OEE - b.OEE; return df > 0.5 && dO > 0 ? 'Your standard cut breakdowns from ' + r1(b.failures) + ' to ' + r1(a.failures) + ' and raised OEE by ' + r1(dO) + ' points, at a cost of ' + r1(a.amHours) + ' operator hours. The largest effect is on failures caused by dirt, dry points and looseness; wear-out failures need planned maintenance.' : 'Your standard made little difference here (' + r1(b.failures) + ' to ' + r1(a.failures) + ' breakdowns). Check that it covers the assets whose failures are driven by contamination and lubrication, includes clear limits and runs often enough.'; }
    /* ---- D: planned maintenance ---- */
    function panelD() {
      var w = h('div'); panel.appendChild(w); var cfg = T.plant(level === 'beginner' ? 'intermediate' : level);
      var hist = T.runStrategy('reactive', seed, cfg.level);
      w.appendChild(h('section', { class: 'jd-box' }, '<h4>Failure history: 13 weeks of the baseline (seed ' + seed + ')</h4><div class="jd-scroll"><table class="jd-table"><thead><tr><th>Failure mode</th><th>Asset (criticality)</th><th>Pattern</th><th>Breakdowns</th><th>Found before failure</th></tr></thead><tbody>' + T.MODES.map(function (m) { var A = T.ASSETS.filter(function (x) { return x.id === m.asset; })[0], bm = hist.byMode[m.id]; return '<tr><th scope="row">' + esc(m.name) + '</th><td>' + esc(A.name) + ' (' + A.crit + ')</td><td>' + (m.type === 'wear' ? 'wear-out' : 'random') + (m.hidden ? ', hidden' : '') + '</td><td>' + bm.failures + '</td><td>' + bm.found + '</td></tr>'; }).join('') + '</tbody></table></div><p class="jd-sub">Criticality A: a failure stops the mill or creates a safety or environmental risk. B: a failure stops the mill for a short time or is caught in time with redundancy.</p>'));
      var f = h('div', { class: 'tp-plan' }); w.appendChild(f);
      var iv = function (v, opts) { return opts.map(function (o) { return '<option value="' + o + '"' + (v === o ? ' selected' : '') + '>' + (o ? 'every ' + o + ' week' + (o > 1 ? 's' : '') : 'off') + '</option>'; }).join(''); };
      f.innerHTML = '<section class="jd-box"><h4>Preventive tasks</h4><div class="jd-scroll"><table class="jd-table"><thead><tr><th>Task</th><th>Crew</th><th>Parts</th><th>Interval</th></tr></thead><tbody>' + T.PM_ORDER.map(function (k) { var t = T.PM[k], rnd = (t.renew || []).filter(function (id) { return T.MODES.filter(function (m) { return m.id === id && m.type === 'random'; }).length; }).length; return '<tr><th scope="row">' + esc(t.name) + (rnd ? ' <small class="jd-sub">(renews a random failure mode: time-based replacement will not lower its failure rate)</small>' : '') + '</th><td>' + t.people + ' \u00d7 ' + t.hours + ' h</td><td>' + money(t.parts) + '</td><td><select data-pm="' + k + '" aria-label="Interval for ' + esc(t.name) + '">' + iv(dec.pm[k] || 0, T.PM_INTERVALS) + '</select></td></tr>'; }).join('') + '</tbody></table></div></section>' +
        '<section class="jd-box"><h4>Condition monitoring</h4>' + Object.keys(T.PDM).map(function (k) { return '<div class="cx-f"><label>' + esc(T.PDM[k].name) + ' (' + money(T.PDM[k].cost) + ' a route; ' + T.PDM[k].assets.join(', ') + ') <select data-pdm="' + k + '">' + iv(dec.pdm[k] || 0, [0, 2, 4, 8]) + '</select></label></div>'; }).join('') + '<p class="jk-lab">Online sensors with alarms (' + money(T.ONLINE_COST.install) + ' to install, ' + money(T.ONLINE_COST.week) + ' a week each)</p>' + T.ASSETS.map(function (A) { return '<label class="jd-rd"><input type="checkbox" data-on="' + A.id + '"' + (dec.online.indexOf(A.id) >= 0 ? ' checked' : '') + '> ' + esc(A.name) + '</label>'; }).join('') + '</section>' +
        '<section class="jd-box"><h4>Spares, overflow and saw blades</h4><div class="jd-grid cx-grid">' + Object.keys(T.SPARES).map(function (k) { var s = T.SPARES[k]; return '<div class="cx-f"><label for="sp' + k + '">' + esc(s[0]) + ' (' + money(s[1]) + '; ' + s[2] + ' h to expedite if none)</label><input id="sp' + k + '" type="number" min="0" max="6" step="1" data-sp="' + k + '" value="' + (dec.spares[k] || 0) + '"></div>'; }).join('') + '</div><div class="cx-f"><label for="tp-ov">When the weekend window is full</label><select id="tp-ov"><option value="defer">Defer the task to next week (PM compliance falls)</option><option value="stop">Stop the line on Monday and do it (planned downtime)</option></select></div><div class="cx-f"><label for="tp-bl">Saw blade change interval</label><select id="tp-bl">' + [8, 12, 16, 24].map(function (b) { return '<option value="' + b + '"' + (dec.blade === b ? ' selected' : '') + '>every ' + b + ' running hours</option>'; }).join('') + '</select></div></section>';
      f.querySelector('#tp-ov').value = dec.overflow || 'defer';
      var board = h('section', { class: 'jd-box' }); w.appendChild(board);
      function read() { f.querySelectorAll('[data-pm]').forEach(function (s) { dec.pm[s.getAttribute('data-pm')] = +s.value; }); f.querySelectorAll('[data-pdm]').forEach(function (s) { dec.pdm[s.getAttribute('data-pdm')] = +s.value; }); dec.online = Array.prototype.slice.call(f.querySelectorAll('[data-on]:checked')).map(function (x) { return x.getAttribute('data-on'); }); f.querySelectorAll('[data-sp]').forEach(function (s) { var v = Math.max(0, Math.min(6, Math.round(+s.value || 0))); s.value = v; dec.spares[s.getAttribute('data-sp')] = v; }); dec.overflow = f.querySelector('#tp-ov').value; dec.blade = +f.querySelector('#tp-bl').value; drawBoard(); }
      function drawBoard() { var have = cfg.crew * cfg.windowHours, wk = [], cost = 0, hrs = 0; for (var i = 0; i < 13; i++) { var need = 0; T.PM_ORDER.forEach(function (k) { var v = dec.pm[k]; if (v && i % v === 0) { need += T.PM[k].hours * T.PM[k].people; cost += T.PM[k].hours * T.PM[k].people * T.RATES.tech * T.RATES.otMult + T.PM[k].parts; } }); hrs += need; wk.push(need); }
        Object.keys(dec.pdm).forEach(function (k) { if (dec.pdm[k]) cost += Math.ceil(13 / dec.pdm[k]) * T.PDM[k].cost; });
        board.innerHTML = '<h4>Maintenance scheduling board: preventive crew hours due each weekend</h4><figure class="fig">' + V.hbars(wk.map(function (x, i) { return ['Week ' + (i + 1), x, x > have ? '#E5604D' : '#5FB37C']; }), { title: 'Crew hours due against ' + have + ' crew hours in the window', unit: 'h', max: Math.max(have * 1.2, Math.max.apply(null, wk) * 1.1) }) + '<figcaption>Window capacity: ' + cfg.crew + ' technicians \u00d7 ' + cfg.windowHours + ' h = ' + have + ' crew hours a week. Red weeks overflow before any repairs found by inspection are added; repairs take priority.</figcaption></figure><p>Planned preventive work over 13 weeks: ' + r0(hrs) + ' crew hours; estimated planned labour, parts and routes ' + money(cost) + '. Repairs found by inspection add to this.</p>'; }
      f.addEventListener('change', read); drawBoard();
      var go = h('div', { class: 'jd-row' }, '<button type="button" class="jd-btn solid" id="tp-runp">Run This Plan Against the Baseline</button><button type="button" class="jd-btn" id="tp-svp">Save to My Plan</button><span class="jd-sub" role="status" aria-live="polite"></span>'); w.appendChild(go);
      var out = h('div'); w.appendChild(out);
      go.querySelector('#tp-runp').onclick = function () { read(); var cmp = T.compare({ base: T.STRATEGIES.reactive.dec(), plan: dec }, T.SEEDS, cfg.level); out.innerHTML = '<section class="jd-box"><h4>Your plan against the baseline (average of three seeds)</h4>' + resultsTable([['Baseline', cmp.base], ['Your plan', cmp.plan]]) + '<p>' + planVerdict(cmp.base, cmp.plan) + '</p><p class="jd-sub">Press Start Simulation to watch your plan run: technicians and lockout tags appear at the assets during the weekend window and during repairs.</p></section>'; label = 'Your plan'; reset(); ST.markPractice('pmplan'); };
      go.querySelector('#tp-svp').onclick = function () { read(); var p = M.plan() || T.STRATEGIES.reactive.dec(), am = p.am; p = T.clone(dec); if (am && (am.clean || am.lube || am.tighten || am.inspect)) p.am = am; var ok = M.savePlan(p); dec = T.clone(p); go.querySelector('span').textContent = ok ? 'Saved to your plan' + (am && (am.clean || am.lube || am.inspect) ? ', together with your AM standard from Mode C.' : '.') : 'Could not save: local storage is blocked.'; };
    }
    function planVerdict(b, p) { var parts = []; parts.push('Breakdowns ' + r1(b.failures) + ' \u2192 ' + r1(p.failures) + ', MTBF ' + r1(b.mtbf) + ' \u2192 ' + r1(p.mtbf) + ' h, OEE ' + r1(b.OEE) + '% \u2192 ' + r1(p.OEE) + '%, maintenance cost ' + money(b.cost) + ' \u2192 ' + money(p.cost) + '.'); if (p.pmCompliance < 90) parts.push('PM compliance is ' + r1(p.pmCompliance) + '%: the window is too small for the plan, so tasks slip.'); if (p.cost > b.cost * 1.3 && p.OEE - b.OEE < 3) parts.push('The plan costs much more without much gain: check for tasks that replace parts with random failure patterns, or intervals far shorter than the wear-out life.'); if (p.OEE <= b.OEE) parts.push('This plan did not improve OEE. Results depend on what you chose; the model does not reward activity for its own sake.'); return parts.join(' '); }
    /* ---- E: failure analysis ---- */
    function panelE() {
      var w = h('div'); panel.appendChild(w); var C = T.FA[faCase];
      w.appendChild(h('div', { class: 'jd-row' }, T.FA.map(function (c, i) { return '<button type="button" class="jd-btn' + (i === faCase ? ' solid' : '') + '" data-k="' + i + '">' + esc(c.title) + '</button>'; }).join(''))).querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { faCase = +b.getAttribute('data-k'); fa = {}; if (view) view.camera(T.FA[faCase].asset); drawPanel(); }; });
      if (view) { sel = C.asset; view.select(C.asset); }
      w.appendChild(h('section', { class: 'jd-box' }, '<h4>' + esc(C.title) + ' (illustrative)</h4><p>' + esc(C.event) + '</p>'));
      w.appendChild(JD.faStudio ? JD.faStudio(C, fa, function () { ST.markPractice('fa-' + C.id); }) : h('p', null, 'Loading the investigation tools\u2026'));
    }
    /* ---- F: strategies ---- */
    function panelF() {
      var w = h('div'); panel.appendChild(w); var lv = level === 'beginner' ? 'intermediate' : level;
      w.appendChild(h('section', { class: 'jd-box' }, '<h4>Strategies</h4><ul>' + T.STRAT_ORDER.map(function (k) { return '<li><b>' + esc(T.STRATEGIES[k].name) + ':</b> ' + esc(T.STRATEGIES[k].blurb) + '</li>'; }).join('') + (M.plan() ? '<li><b>Your plan:</b> the standard and plan you saved in Modes C and D.</li>' : '') + '</ul><div class="jd-row"><button type="button" class="jd-btn solid" id="tp-runf">Compare Strategies</button><label>Watch in the view <select id="tp-wf">' + T.STRAT_ORDER.map(function (k) { return '<option value="' + k + '">' + esc(T.STRATEGIES[k].name) + '</option>'; }).join('') + (M.plan() ? '<option value="plan">Your plan</option>' : '') + '</select></label></div><div id="tp-fo" aria-live="polite"></div>'));
      w.querySelector('#tp-wf').value = 'tpm';
      w.querySelector('#tp-wf').onchange = function () { var k = this.value; dec = k === 'plan' ? M.plan() : T.STRATEGIES[k].dec(); label = k === 'plan' ? 'Your plan' : T.STRATEGIES[k].name; reset(); };
      w.querySelector('#tp-runf').onclick = function () { var decs = {}; T.STRAT_ORDER.forEach(function (k) { decs[k] = T.STRATEGIES[k].dec(); }); if (M.plan()) decs.plan = M.plan(); compareRes = T.compare(decs, T.SEEDS, lv); drawF(w.querySelector('#tp-fo')); ST.markPractice('strategies'); };
      if (compareRes) drawF(w.querySelector('#tp-fo'));
    }
    function drawF(o) {
      var keys = Object.keys(compareRes), nm = function (k) { return k === 'plan' ? 'Your plan' : T.STRATEGIES[k].name; }, best = keys.slice().sort(function (a, b) { return compareRes[b].OEE - compareRes[a].OEE; })[0], cheap = keys.slice().sort(function (a, b) { return compareRes[a].costPerTube - compareRes[b].costPerTube; })[0];
      o.innerHTML = resultsTable(keys.map(function (k) { return [nm(k), compareRes[k]]; })) + '<div class="tc-two"><figure class="fig">' + V.hbars(keys.map(function (k) { return [nm(k).split(' (')[0], r1(compareRes[k].OEE), k === best ? '#5FB37C' : '#D9A441']; }), { title: 'OEE (%)', unit: '%', max: 100 }) + '<figcaption>OEE, average of three seeds.</figcaption></figure><figure class="fig">' + V.hbars(keys.map(function (k) { return [nm(k).split(' (')[0], Math.round(compareRes[k].cost), '#6BA7D6']; }), { title: 'Maintenance cost over 13 weeks ($)', fmt: function (x) { return '$' + Math.round(x).toLocaleString('en-CA'); } }) + '<figcaption>Maintenance cost including operator care time, routes, sensors, projects and spares holding.</figcaption></figure></div>' +
        '<section class="jd-box"><h4>Reading the comparison</h4><ul><li>Highest OEE: <b>' + esc(nm(best)) + '</b> (' + r1(compareRes[best].OEE) + '%). Lowest cost per good tube: <b>' + esc(nm(cheap)) + '</b>.</li><li>Time-based replacement lowers wear-out failures but cannot touch random failures, and every replacement risks a maintenance-induced defect.</li><li>Condition monitoring finds defects inside their P-F interval, but it does nothing about dirt, dry points and looseness, so the defects keep starting.</li><li>The integrated approach removes forced deterioration at the source and keeps the specialist methods where they pay; it is not free: count the operator hours.</li><li>Extra output is worth money only if the market takes it: a contribution figure assumes you can sell every extra tube.</li></ul></section>';
    }
    /* ---- G: before and after ---- */
    function panelG() {
      var w = h('div'); panel.appendChild(w); var lv = level === 'beginner' ? 'intermediate' : level, after = dec, cfg = T.plant(lv);
      var A = new T.Sim(cfg, T.STRATEGIES.reactive.dec(), seed), B = new T.Sim(cfg, after, seed), recA = [], recB = [], step = 2;
      for (var t = 0; t <= cfg.days * 24 + 1e-9; t += step) { A.runUntil(t); B.runUntil(t); recA.push([A.snapshot(), A.results()]); recB.push([B.snapshot(), B.results()]); }
      var grid = h('div', { class: 'tp-ba' }, '<div><p class="jk-lab">Before: baseline (reactive)</p><div class="tc-view" id="tp-va"></div><div class="cx-res jd-res tc-kpis" id="tp-ka"></div></div><div><p class="jk-lab">' + esc(label) + '</p><div class="tc-view" id="tp-vb"></div><div class="cx-res jd-res tc-kpis" id="tp-kb"></div></div>'); w.appendChild(grid);
      var cb = camBar(); w.appendChild(cb);
      var rp = h('div', { class: 'jd-row' }, '<button type="button" class="jd-btn solid" id="tp-play">Play Transformation Replay</button><label for="tp-slide">Day</label><input id="tp-slide" type="range" min="0" max="' + (recA.length - 1) + '" value="' + (recA.length - 1) + '" style="flex:1;min-width:160px" aria-label="Replay position"><span id="tp-dl" class="jd-sub"></span><button type="button" class="jd-btn" id="tp-gexp">Export Results</button>'); w.appendChild(rp);
      var res = h('div'); w.appendChild(res);
      var va = null, vb = null, idx = recA.length - 1, play = false, rf = 0, lt = 0, acc = 0;
      withView(grid.querySelector('#tp-va'), 'Before: the baseline line in 3D. The tables below list the same figures.', function (v) { va = v; show(); });
      withView(grid.querySelector('#tp-vb'), 'After: your plan in 3D, same seed and camera. The tables below list the same figures.', function (v) { vb = v; show(); });
      wireCam(cb, function () { return va; }, function () { return sel; }, grid);
      g2 = { dispose: function () { play = false; if (rf && g.cancelAnimationFrame) g.cancelAnimationFrame(rf); if (va) va.dispose(); if (vb) vb.dispose(); } };
      function show() { var a = recA[idx], b = recB[idx]; if (va) va.sync(a[0]); if (vb) vb.sync(b[0]); grid.querySelector('#tp-ka').innerHTML = kpiHtml(a[1]); grid.querySelector('#tp-kb').innerHTML = kpiHtml(b[1]); rp.querySelector('#tp-dl').textContent = 'Day ' + (Math.floor(idx * step / 24) + 1) + ' of ' + cfg.days; rp.querySelector('#tp-slide').value = idx; }
      function frame(ts) { rf = 0; if (!w.isConnected) { if (g2) g2.dispose(); return; } var dt = lt ? (ts - lt) / 1000 : 0.016; lt = ts; if (play) { acc += dt; if (acc > 0.05) { acc = 0; idx = Math.min(recA.length - 1, idx + 1); show(); if (idx >= recA.length - 1) { play = false; rp.querySelector('#tp-play').textContent = 'Play Transformation Replay'; } } }
        if (va) va.render(dt); if (vb) { var cs = va && va.camState && va.camState(); if (cs && vb.setCam) vb.setCam(cs[0], cs[1]); vb.render(dt); } if (g.requestAnimationFrame) rf = g.requestAnimationFrame(frame); }
      rp.querySelector('#tp-play').onclick = function () { if (idx >= recA.length - 1) idx = 0; play = !play; this.textContent = play ? 'Pause Replay' : 'Play Transformation Replay'; };
      rp.querySelector('#tp-slide').oninput = function () { idx = +this.value; show(); };
      rp.querySelector('#tp-gexp').onclick = function () { dl('tpm-before-after.json', 'application/json', JSON.stringify({ note: 'Illustrative model results, same seed for both runs.', seed: seed, before: recA[recA.length - 1][1], after: recB[recB.length - 1][1], afterDecisions: after }, null, 2)); };
      var ra = recA[recA.length - 1][1], rb = recB[recB.length - 1][1];
      res.innerHTML = '<section class="jd-box"><h4>After 13 weeks (seed ' + seed + ')</h4>' + resultsTable([['Before', ra], ['After', rb]]) + '<p>' + (rb.OEE > ra.OEE + 1 ? 'Your decisions raised OEE by ' + r1(rb.OEE - ra.OEE) + ' points and changed breakdowns from ' + r0(ra.failures) + ' to ' + r0(rb.failures) + '.' : 'Your decisions did not improve this line on this seed. The model does not guarantee improvement; revisit Modes C and D.') + ' Downtime includes the planned repairs your inspections created; operator care time is counted in the cost.</p>' + (M.plan() ? '' : '<p class="jd-flash">You have not saved a plan yet, so the right-hand side shows the TPM preset. Build and save your own in Modes C and D to see the effect of your decisions.</p>') + '</section>';
      ST.markPractice('beforeafter'); show(); if (g.requestAnimationFrame) rf = g.requestAnimationFrame(frame);
    }

    /* view */
    withView(viewBox, 'Real-time 3D view of the tube mill finishing line. The asset table beside it lists the same states and findings.', function (v) { view = v; view.onPick(function (id) { pickAsset(id); }); if (view.flat) cam.style.display = 'none'; if (mode === 'B') view.inspection(T.faultsFor(level)); else if (sim) view.sync(sim.snapshot()); startLoop(); });
    setMode(mode); startLoop();
    return { setMode: setMode, sim: function () { return sim; } };
  };
})(typeof window !== 'undefined' ? window : globalThis);
