/* Simulator screen. Drives jd-sim.js. All numbers on screen come from the simulation. */
(function (g) {
  var JD = g.JD = g.JD || {}, S = JD.sim, V = JD.viz, U = JD.ui, esc = V.esc, h = U.h, uid = U.uid, Cc = JD.calc;
  var M = JD.simui = {};
  var COL = V.colors;
  function f1(x) { return isFinite(x) ? Cc.round(x, 1).toString() : '–'; }
  var ROWS = [['Units entered the line', 'entered', 0], ['Units shipped (good and escaped)', 'shipped', 0], ['Good units shipped (incl. reworked)', 'good', 0], ['Defective units made', 'defectiveMade', 0], ['Defects detected (all points)', 'caught', 0], ['of which caught at the source', 'caughtSource', 0], ['of which caught at inspection', 'caughtInspection', 0], ['of which found by containment', 'caughtContainment', 0], ['Defects escaping to the customer', 'escaped', 0], ['Defective units still in the line at shift end', 'wipDefective', 0], ['Scrap', 'scrap', 0], ['Rework', 'rework', 0], ['Wasted station visits (value added to defects)', 'wastedVisits', 0], ['False alarms', 'falseAlarms', 0], ['Alarms dismissed without checking', 'dismissed', 0], ['Failed restarts', 'restartFailures', 0], ['Downtime, total (min)', 'downMin', 1], ['  quality stops', 'downQualityMin', 1], ['  false-alarm stops', 'downFalseAlarmMin', 1], ['  equipment breakdowns', 'downBreakdownMin', 1], ['First-pass yield (%)', 'fpy', 1], ['Defect rate by units (%)', 'defectRate', 2], ['Escape share of defective units (%)', 'escapeRate', 1], ['Throughput, good units per hour', 'throughput', 1], ['Mean response time (min)', 'meanResponseMin', 1], ['Mean time to detect (min)', 'meanDetectMin', 1], ['Containment effectiveness (%)', 'containmentEff', 1], ['Units inspected in containment', 'containmentInspected', 0]];
  function val(m, k, dp) { var v = m[k]; if (v == null || !isFinite(v)) return '–'; return dp ? Cc.round(v, dp).toFixed(dp) : String(Math.round(v)); }
  M.compareTable = function (cols) { /* cols: [{name, m}] */
    var head = '<tr><th>Measure</th>' + cols.map(function (c) { return '<th>' + esc(c.name) + '</th>'; }).join('') + '</tr>';
    return '<div class="jd-scroll"><table class="jd-table"><caption>Simulated results (teaching data, not from a real plant)</caption><thead>' + head + '</thead><tbody>' + ROWS.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th>' + cols.map(function (c) { return '<td>' + val(c.m, r[1], r[2]) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  };
  M.explain = function (a, b) { /* plain-language reading of a comparison, built only from the numbers */
    var s = [];
    s.push('Defects escaping to the customer: ' + a.escaped + ' without Jidoka controls and ' + b.escaped + ' with them.');
    s.push('Good units shipped: ' + a.good + ' against ' + b.good + (b.good < a.good ? '. The Jidoka run shipped fewer good units in this run: the stops cost output.' : (b.good > a.good ? '. The Jidoka run shipped more good units here, because it made fewer defective ones.' : '.')));
    s.push('Downtime: ' + f1(a.downMin) + ' min against ' + f1(b.downMin) + ' min (' + f1(b.downQualityMin) + ' of it quality stops and ' + f1(b.downFalseAlarmMin) + ' for false alarms).');
    s.push('Defective units made: ' + a.defectiveMade + ' against ' + b.defectiveMade + '. Wasted station visits: ' + a.wastedVisits + ' against ' + b.wastedVisits + '.');
    s.push('This is one seed. Try other seeds and settings before drawing a general conclusion.');
    return s;
  };
  var saved = [];
  M.mount = function (host, opts) {
    opts = opts || {}; var id = uid('sm'), cfg = S.defaults(), sim = null, timer = null, running = false, lastCfgKey = '', reveal = false, animate = !(g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches);
    host.innerHTML = '';
    var root = h('div', { class: 'jd-sim', role: 'region', 'aria-label': 'Jidoka line simulator' }); host.appendChild(root);
    root.innerHTML = '<p class="jd-flash">SIMULATED DATA. Every figure comes from a teaching model with the assumptions listed below. It does not describe a real plant.</p>' +
      '<div class="jd-simgrid"><form class="jd-controls" aria-label="Simulator settings" onsubmit="return false">' +
      '<div class="cx-f"><label for="' + id + 'sc">Scenario</label><select id="' + id + 'sc">' + Object.keys(S.SCENARIOS).map(function (k) { return '<option value="' + k + '">' + esc(S.SCENARIOS[k].name) + '</option>'; }).join('') + '</select></div>' +
      '<div class="cx-f"><label for="' + id + 'mode">Mode</label><select id="' + id + 'mode"><option value="B">With Jidoka controls</option><option value="A">Without Jidoka controls</option></select></div>' +
      '<div class="cx-f"><label for="' + id + 'seed">Seed (same seed, same abnormalities)</label><input id="' + id + 'seed" type="number" min="1" max="999999" step="1" value="12345"></div>' +
      '<div class="cx-f"><label for="' + id + 'rate">Production rate (units per hour): <output id="' + id + 'rateo">60</output></label><input id="' + id + 'rate" type="range" min="30" max="120" step="10" value="60"></div>' +
      '<div class="cx-f"><label for="' + id + 'occ">Abnormality occurrence (x base rate): <output id="' + id + 'occo">1.0</output></label><input id="' + id + 'occ" type="range" min="0.5" max="3" step="0.5" value="1"></div>' +
      '<div class="cx-f"><label for="' + id + 'sens">Detection sensitivity threshold: <output id="' + id + 'senso">0.6</output></label><input id="' + id + 'sens" type="range" min="0.1" max="1" step="0.1" value="0.6"></div>' +
      '<fieldset class="jd-fs"><legend>Detection methods (at every station)</legend>' + Object.keys(S.METHODS).map(function (m) { return '<label class="jd-rd"><input type="checkbox" data-m="' + m + '"' + (cfg.methods[m] ? ' checked' : '') + '> ' + esc(S.METHODS[m].name) + '</label>'; }).join('') + '</fieldset>' +
      '<label class="jd-rd"><input type="checkbox" id="' + id + 'andon" checked> Andon alerts on (off adds a 10-minute delay before a responder hears)</label>' +
      '<div class="cx-f"><label for="' + id + 'resp">Mean responder arrival (minutes)</label><input id="' + id + 'resp" type="number" min="1" max="30" step="1" value="4"></div>' +
      '<fieldset class="jd-fs"><legend>Response policy (used when you let the simulator decide)</legend>' +
      '<div class="cx-f"><label for="' + id + 'pl">When an alarm sounds</label><select id="' + id + 'pl"><option value="stop">Stop the line now</option><option value="assess">Ask for help and assess while running</option><option value="ignore">Dismiss without checking</option></select></div>' +
      '<div class="cx-f"><label for="' + id + 'pb">Containment look-back</label><select id="' + id + 'pb"><option value="0">None</option><option value="15">15 minutes</option><option value="30" selected>30 minutes</option><option value="60">60 minutes</option><option value="120">120 minutes</option></select></div>' +
      '<div class="cx-f"><label for="' + id + 'pf">Fix</label><select id="' + id + 'pf"><option value="corrective" selected>Corrective action (removes the cause, takes longer)</option><option value="quick">Quick correction</option></select></div>' +
      '<div class="cx-f"><label for="' + id + 'pr">Restart</label><select id="' + id + 'pr"><option value="verified" selected>Verified restart (first-unit check)</option><option value="immediate">Immediate restart</option></select></div></fieldset>' +
      '<label class="jd-rd"><input type="checkbox" id="' + id + 'int"> Let me make each decision (pauses at every alarm)</label>' +
      '<label class="jd-rd"><input type="checkbox" id="' + id + 'rev"> Show hidden defects (instructor view)</label>' +
      '<label class="jd-rd"><input type="checkbox" id="' + id + 'anim"' + (animate ? ' checked' : '') + '> Animate (turn off for instant results and a text-only view)</label>' +
      '<div class="jd-row"><button type="button" class="jd-btn solid" id="' + id + 'go">Start simulation</button><button type="button" class="jd-btn" id="' + id + 'pause" disabled>Pause simulation</button><button type="button" class="jd-btn" id="' + id + 'reset">Reset simulation</button><button type="button" class="jd-btn" id="' + id + 'fin">Run to end</button></div>' +
      '<div class="jd-row"><button type="button" class="jd-btn solid" id="' + id + 'cmp">Compare results (without vs with)</button><button type="button" class="jd-btn" id="' + id + 'save">Save this run for comparison</button></div></form>' +
      '<div class="jd-stage"><div id="' + id + 'v3"></div><div id="' + id + 'vis" aria-hidden="true"></div><p class="jd-sub" id="' + id + 'clock" role="status" aria-live="off"></p><div id="' + id + 'dec" class="jd-decision" aria-live="assertive"></div><div id="' + id + 'kpi" class="cx-res jd-res"></div></div></div>' +
      '<section class="jd-box"><h4>Event history (what the operator and the line saw)</h4><ol class="jd-log" id="' + id + 'log" aria-live="polite" aria-relevant="additions" tabindex="0" aria-label="Event history"></ol></section>' +
      '<div id="' + id + 'res"></div>' +
      '<details class="jd-det"><summary>Assumptions of this simulation</summary><ol class="jd-trace">' + S.ASSUMPTIONS.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ol><div class="jd-scroll"><table class="jd-table"><caption>Abnormality types: station, base rate and chance each unit is affected</caption><thead><tr><th>Type</th><th>Station</th><th>Base rate per hour</th><th>Affects each unit</th><th>Defect disposition</th></tr></thead><tbody>' + S.TYPE_IDS.map(function (k) { var t = S.TYPES[k]; return '<tr><th scope="row">' + esc(t.name) + '</th><td>' + (t.st + 1) + '</td><td>' + t.rate + '</td><td>' + (t.p ? Math.round(t.p * 100) + '%' : 'none (changes inspection)') + '</td><td>' + (t.rework ? 'rework' : 'scrap') + '</td></tr>'; }).join('') + '</tbody></table></div></details>';
    function $(s) { return root.querySelector('#' + id + s); }
    var v3 = (JD.sim3d && opts.line3d !== false) ? JD.sim3d($('v3'), { onReady: function () { if (sim) drawVis(); } }) : null;
    function readCfg() {
      cfg = S.defaults(); cfg.scenario = $('sc').value; cfg.mode = $('mode').value; cfg.seed = Math.max(1, Math.min(999999, parseInt($('seed').value, 10) || 12345)); cfg.rate = +$('rate').value; cfg.occurrence = +$('occ').value; cfg.sens = +$('sens').value;
      cfg.methods = {}; root.querySelectorAll('[data-m]').forEach(function (c) { cfg.methods[c.dataset.m] = c.checked; });
      cfg.andon = $('andon').checked; cfg.responseMin = Math.max(1, Math.min(30, +$('resp').value || 4)); cfg.policy = { line: $('pl').value, lookback: +$('pb').value, fix: $('pf').value, restart: $('pr').value }; cfg.interactive = $('int').checked && cfg.mode === 'B';
      return cfg;
    }
    function fresh() { readCfg(); sim = S.create(cfg); lastCfgKey = JSON.stringify(cfg); logCount = 0; $('log').innerHTML = ''; $('dec').innerHTML = ''; $('res').innerHTML = ''; draw(); }
    var logCount = 0;
    function drawVis() {
      if (v3 && v3.ok()) { $('vis').innerHTML = ''; v3.show(sim, reveal); return; }
      var names = sim.stations, w = 118, b = '';
      names.forEach(function (nm, i) {
        var x = 10 + i * (w + 10), open = sim.events.filter(function (e) { return e.phase !== 'closed' && e.station === i; }), stopped = sim.events.some(function (e) { return e.phase !== 'closed' && e.stops; }) || sim.forced > sim.t, light = open.length ? (open.some(function (e) { return e.stops; }) ? COL.red : COL.yellow) : (stopped ? COL.red : COL.green);
        var active = sim.conds.filter(function (c) { return c.active && c.st === i; });
        b += '<rect x="' + x + '" y="46" width="' + w + '" height="96" rx="6" fill="#221F1C" stroke="' + (active.length && reveal ? COL.red : '#4A443C') + '"/><circle cx="' + (x + 14) + '" cy="30" r="9" fill="' + light + '"/>';
        b += '<text x="' + (x + w / 2) + '" y="64" text-anchor="middle" fill="#9A9288" font-size="10">Station ' + (i + 1) + '</text><text x="' + (x + w / 2) + '" y="78" text-anchor="middle" fill="#C5BDB2" font-size="10.5">' + esc(nm.length > 20 ? nm.slice(0, 19) + '…' : nm) + '</text>';
        var u = sim.wip[i]; if (u) { var bad = u.d.length; b += '<rect x="' + (x + w / 2 - 14) + '" y="92" width="28" height="22" rx="4" fill="' + (bad && reveal ? COL.red : COL.green) + '" stroke="#111"/><text x="' + (x + w / 2) + '" y="107" text-anchor="middle" font-size="9" fill="#111">' + (u.id % 1000) + '</text>'; }
        if (active.length && reveal) b += '<text x="' + (x + w / 2) + '" y="156" text-anchor="middle" fill="' + COL.red + '" font-size="9.5">hidden: ' + esc(S.TYPES[active[0].type].name.split(' (')[0]) + '</text>';
        if (open.length) b += '<text x="' + (x + w / 2) + '" y="134" text-anchor="middle" fill="' + (light === COL.red ? COL.red : COL.yellow) + '" font-size="10.5" font-weight="600">' + (light === COL.red ? 'STOPPED' : 'ASSISTANCE') + '</text>';
        if (i < 5) b += '<path d="M' + (x + w + 1) + ' 94 L' + (x + w + 9) + ' 94" stroke="#D9A441" stroke-width="2"/>';
      });
      var W = 10 + 6 * (w + 10);
      $('vis').innerHTML = '<svg class="jd-svg" viewBox="0 0 ' + W + ' 168" role="img" aria-label="Production line"><title>Production line</title>' + b + '</svg>';
    }
    function drawKpi() {
      var m = sim.metrics(), tiles = [[m.good, 'Good units shipped'], [m.escaped, 'Defects escaped'], [m.caught, 'Defects detected'], [m.scrap + ' / ' + m.rework, 'Scrap / rework'], [f1(m.downMin) + ' min', 'Downtime'], [f1(m.fpy) + '%', 'First-pass yield'], [m.falseAlarms, 'False alarms'], [m.containmentInspected, 'Units inspected in containment']];
      $('kpi').innerHTML = tiles.map(function (t) { return '<div class="cx-kpi"><b>' + t[0] + '</b><span>' + t[1] + '</span></div>'; }).join('');
      var t = sim.t, min = Cc.round(t * sim.minPerTick, 0);
      $('clock').textContent = 'Simulated clock: minute ' + min + ' of ' + cfg.shiftMin + ' · ' + t + ' of ' + sim.T + ' takts · ' + (sim.done ? 'shift complete' : sim.pending ? 'waiting for your decision' : running ? 'running' : 'paused');
    }
    function drawLog() {
      var ol = $('log'); while (logCount < sim.log.length) { var e = sim.log[logCount++]; if (e.hidden && !reveal) continue; var li = h('li', { class: 'k-' + e.kind }, '<b>min ' + e.min + '</b> ' + esc(e.text)); ol.appendChild(li); }
      ol.scrollTop = ol.scrollHeight;
    }
    function drawDecision() {
      var d = $('dec'); d.innerHTML = ''; if (!sim.pending) return; var p = sim.pending, f = sim.facts(p.ev);
      var box = h('div', { class: 'jd-dec' });
      if (p.kind === 'respond') {
        box.innerHTML = '<h4>Andon signal at ' + esc(f.station) + '</h4><p>Signalled by: ' + esc(f.how) + '. The line is ' + (f.real ? 'showing something' : 'showing something') + '. You cannot yet tell whether this is real. What do you do?</p><div class="jd-row"><button type="button" class="jd-btn solid" data-c="stop">Stop the line and call for help</button><button type="button" class="jd-btn" data-c="assess">Request assistance and keep running while it is assessed</button><button type="button" class="jd-btn" data-c="ignore">Dismiss the alarm without checking</button></div><p class="jd-sub">Stopping costs output if it is a false alarm. Waiting makes more suspect units if it is real. Dismissing leaves a real condition in place.</p>';
        box.querySelectorAll('[data-c]').forEach(function (b) { b.onclick = function () { sim.resolve({ line: b.dataset.c }); afterResolve(); }; });
      } else {
        box.innerHTML = '<h4>Responder confirmed: ' + esc(f.type) + ' at ' + esc(f.station) + '</h4><p>The condition was first noticed ' + f1(f.detectedAfterMin) + ' minutes after it began. About ' + Cc.round(f.unitsPerMin * 60, 0) + ' units per hour pass. Decide containment, the fix and the restart.</p>' +
          '<div class="cx-f"><label for="' + id + 'dl">Containment look-back (inspect units processed in this window)</label><select id="' + id + 'dl"><option value="0">None</option><option value="15">15 minutes</option><option value="30" selected>30 minutes</option><option value="60">60 minutes</option><option value="120">120 minutes</option></select></div>' +
          '<div class="cx-f"><label for="' + id + 'df">Fix</label><select id="' + id + 'df"><option value="corrective">Corrective action (removes the cause, takes longer)</option><option value="quick">Quick correction</option></select></div>' +
          '<div class="cx-f"><label for="' + id + 'dr">Restart</label><select id="' + id + 'dr"><option value="verified">Verified restart</option><option value="immediate">Immediate restart</option></select></div><div class="jd-row"><button type="button" class="jd-btn solid" id="' + id + 'ok">Apply these decisions</button></div><p class="jd-sub">Units that have already shipped cannot be recalled in this model. Safety-critical decisions in a real plant follow site procedures and authorised roles.</p>';
        box.querySelector('#' + id + 'ok').onclick = function () { sim.resolve({ lookback: +box.querySelector('#' + id + 'dl').value, fix: box.querySelector('#' + id + 'df').value, restart: box.querySelector('#' + id + 'dr').value }); afterResolve(); };
      }
      d.appendChild(box); var first = box.querySelector('button, select'); if (first) first.focus();
    }
    function startTimer() { if (timer) clearInterval(timer); $('pause').disabled = false; timer = setInterval(function () { if (!sim.pending) tick(); if (sim.done) stop(); }, 40); }
    function afterResolve() { drawDecision(); draw(); if (running && !sim.done) startTimer(); }
    function draw() { reveal = $('rev').checked; drawVis(); drawKpi(); drawLog(); drawDecision(); if (sim.done) finish(); }
    function finish() {
      stop(); var m = sim.metrics(); $('go').textContent = 'Start simulation';
      $('res').innerHTML = '<section class="jd-box"><h4>Shift complete: what happened</h4>' + M.compareTable([{ name: (cfg.mode === 'B' ? 'With' : 'Without') + ' Jidoka controls (this run)', m: m }]) + '<p class="jd-sub">Defects made = caught + escaped + still in the line. Every figure follows from the events in the history above.</p></section>';
    }
    function stop() { running = false; if (timer) { clearInterval(timer); timer = null; } $('pause').disabled = true; }
    function tick() { if (!sim || sim.done) return; var r = sim.step(); drawVis(); drawKpi(); drawLog(); if (r && r.pending) { stopTimerOnly(); drawDecision(); return; } if (sim.done) finish(); }
    function stopTimerOnly() { if (timer) { clearInterval(timer); timer = null; } }
    function start() {
      if (!sim || sim.done || JSON.stringify(readCfg()) !== lastCfgKey && sim.t === 0) fresh();
      if (sim.done) fresh();
      if (!$('anim').checked) { var r = sim.run(); if (r && r.pending) { running = true; draw(); return; } draw(); return; }
      running = true; $('go').textContent = 'Resume simulation'; startTimer();
    }
    $('go').onclick = start;
    $('pause').onclick = function () { stop(); $('go').textContent = 'Resume simulation'; drawKpi(); };
    $('reset').onclick = function () { stop(); $('go').textContent = 'Start simulation'; fresh(); };
    $('fin').onclick = function () { if (!sim || sim.done || sim.t === 0 && JSON.stringify(readCfg()) !== lastCfgKey) fresh(); stop(); var r = sim.run(); draw(); if (r && r.pending) { running = true; } };
    $('cmp').onclick = function () {
      stop(); readCfg(); var c = S.compare(cfg), a = c.A.metrics(), b = c.B.metrics();
      $('res').innerHTML = '<section class="jd-box"><h4>Compare systems on the same seed (' + cfg.seed + ')</h4>' + M.compareTable([{ name: 'Without Jidoka controls', m: a }, { name: 'With Jidoka controls', m: b }]) + '<h5>Reading these results</h5><ul>' + M.explain(a, b).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' + V.hbars([['Escaped (without)', a.escaped, COL.red], ['Escaped (with)', b.escaped, COL.green], ['Downtime min (without)', a.downMin, COL.yellow], ['Downtime min (with)', b.downMin, COL.blue]], { title: 'Escapes and downtime, same seed', fmt: function (v) { return Cc.round(v, 0); } }) + '</section>';
      $('res').scrollIntoView && $('res').scrollIntoView({ block: 'nearest' });
    };
    $('save').onclick = function () {
      readCfg(); var c = Object.assign({}, cfg, { interactive: false }), s2 = S.create(c); s2.run(); var m = s2.metrics(); saved.push({ name: '#' + (saved.length + 1) + ' ' + (cfg.mode === 'B' ? 'With' : 'Without') + ', seed ' + cfg.seed + ', sens ' + cfg.sens + ', ' + cfg.rate + '/h, occ x' + cfg.occurrence, m: m }); if (saved.length > 5) saved.shift();
      $('res').innerHTML = '<section class="jd-box"><h4>Saved runs (' + saved.length + ')</h4>' + M.compareTable(saved) + '<p class="jd-sub">Each saved run is simulated to the end with the policy settings shown, with no pauses. <button type="button" class="jd-link" id="' + id + 'clr">Clear saved runs</button></p></section>';
      $('clr').onclick = function () { saved = []; $('res').innerHTML = ''; };
    };
    ['rate', 'occ', 'sens'].forEach(function (k) { $(k).oninput = function () { $(k + 'o').textContent = k === 'occ' ? (+this.value).toFixed(1) : this.value; }; });
    $('rev').onchange = function () { if (sim) { reveal = this.checked; drawVis(); } };
    $('int').onchange = function () { if (this.checked && $('mode').value !== 'B') $('mode').value = 'B'; };
    root.querySelector('.jd-controls').addEventListener('change', function (e) { if (e.target.id === id + 'rev' || e.target.id === id + 'anim') return; if (sim && sim.t > 0 && !sim.done) { stop(); $('go').textContent = 'Start simulation'; } sim = null; });
    fresh();
    root._api = { get sim() { return sim; }, start: start, fresh: fresh };
  };
})(typeof window !== 'undefined' ? window : globalThis);
