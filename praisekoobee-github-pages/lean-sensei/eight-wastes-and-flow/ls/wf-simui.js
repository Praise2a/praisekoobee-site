/* Simulator screen. Drives wf-sim.js. All numbers on screen come from the simulation. */
(function (g) {
  var JD = g.JD = g.JD || {}, S = JD.sim, V = JD.viz, U = JD.ui, esc = V.esc, h = U.h, uid = U.uid, Cc = JD.calc;
  var M = JD.simui = {};
  function f1(x) { return isFinite(x) ? Cc.round(x, 1).toFixed(1) : '–'; }
  var ROWS = [['Average WIP in the bay (joints)', 'avgWip', 0], ['Throughput (joints/h)', 'throughput', 1], ['Measured lead time (h)', 'leadTime', 2], ['Longest lead time seen (h)', 'leadMax', 2], ['Little\'s Law check: WIP / throughput (h)', 'little', 2], ['Inspection busy (%)', 'utilization', 1], ['Inspection starved (%)', 'idlePct', 1], ['Inspection down (%)', 'downPct', 1], ['Joints finished', 'completed', 0], ['Joints that failed and came back', 'failed', 0], ['Minutes the release was held by the cap', 'heldMin', 0]];
  M.compareTable = function (cols) {
    return '<div class="jd-scroll"><table class="jd-table"><caption>Simulated bay (teaching data, not from a real plant)</caption><thead><tr><th>Measure</th>' + cols.map(function (c) { return '<th>' + esc(c.name) + '</th>'; }).join('') + '</tr></thead><tbody>' + ROWS.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th>' + cols.map(function (c) { var v = c.m[r[1]]; return '<td>' + (isFinite(v) ? (r[2] === 0 ? Math.round(v).toLocaleString('en-US') : Cc.round(v, r[2]).toFixed(r[2])) : '–') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  };
  M.explain = function (a, b) {
    var s = [], dLT = b.leadTime - a.leadTime, dTP = b.throughput - a.throughput;
    s.push('Lead time: ' + f1(a.leadTime) + ' h against ' + f1(b.leadTime) + ' h (' + (dLT > 0 ? '+' : '') + f1(dLT) + ' h). Throughput: ' + f1(a.throughput) + ' against ' + f1(b.throughput) + ' joints/h (' + (dTP > 0 ? '+' : '') + f1(dTP) + ').');
    if (dLT < -0.2 && Math.abs(dTP) < 0.02 * a.throughput) s.push('Lead time fell and output did not. The change removed queue, not capacity, which is what a WIP cap does while the inspection stage is never starved.');
    if (dTP < -0.03 * a.throughput) s.push('Output fell. Look at inspection starved: when the bay is too small to ride out a breakdown or a slow joint, the constraint waits and output is lost.');
    if (dLT > 0.2) s.push('Lead time rose. More work in the bay means a longer wait for each joint, at the same output.');
    s.push('Little\'s Law holds for each run to within the noise of a finite window. If the two figures disagree by more than a few percent, the window was too short or the bay was still filling or draining.');
    s.push('This is one seed. Try other seeds before drawing a general conclusion.');
    return s;
  };
  var FIELDS = [['hours', 'Run length (h)', 12, 240, 1], ['warm', 'Warm-up not counted (h)', 0, 120, 1], ['rate', 'Inspection rate (joints/h)', 5, 500, 1], ['pressure', 'Release pressure (x inspection rate)', 0.5, 4, 0.05], ['startWip', 'Starting WIP in the bay (joints)', 0, 5000, 10], ['cap', 'WIP cap (0 = none)', 0, 5000, 5], ['batch', 'Transfer batch (joints)', 1, 200, 1], ['lagMin', 'Transfer time into the bay (min)', 0, 240, 1], ['cv', 'Variability of inspection time (0 to 0.9)', 0, 0.9, 0.05], ['rework', 'Failed and sent back (%)', 0, 50, 1], ['mtbfH', 'Time between breakdowns (h, 0 = none)', 0, 500, 1], ['mttrMin', 'Repair time (min)', 1, 600, 5]];
  var PRESETS = { bay: { name: 'Pipe bay: 630 joints in front of inspection', o: {} }, tight: { name: 'Bay with a cap of 210 already in place', o: { cap: 210, startWip: 210 } }, rough: { name: 'Unreliable inspection (breakdowns and rework)', o: { cap: 210, startWip: 210, mtbfH: 4, mttrMin: 40, rework: 8, cv: 0.4 } } };
  M.PRESETS = PRESETS;
  /* the fixes the learner can try in run B (same changes as the lever boxes of the simulator form) */
  M.FIXES = [['cap210', 'Cap the bay at 210 joints'], ['cap120', 'Cap the bay at 120 joints'], ['cap60', 'Cap the bay at 60 joints'], ['cap30', 'Cap the bay at 30 joints'], ['cap8', 'Cap the bay at 8 joints'], ['batch1', 'Transfer joints one at a time'], ['rework', 'Halve the failures sent back'], ['mttr', 'Cut repair time by 40%'], ['cv', 'Halve the variation in inspection time']];
  M.applyFix = function (c, key) { var d = {}; Object.keys(c).forEach(function (k) { d[k] = c[k]; }); if (/^cap/.test(key)) d.cap = +key.slice(3); else if (key === 'batch1') d.batch = 1; else if (key === 'rework') d.rework = c.rework / 2; else if (key === 'mttr') d.mttrMin = Math.max(1, c.mttrMin * 0.6); else if (key === 'cv') d.cv = c.cv / 2; return d; };
  M.mount = function (host, opts) {
    opts = opts || {}; var id = uid('sm'), sim = null, timer = null, saved = [], animate = !(g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches), logCount = 0;
    host.innerHTML = '';
    var bayHost = null; if (opts.bay3d !== false && JD.bay3d) { bayHost = h('div', { class: 'wf-bay3d' }); host.appendChild(bayHost); }
    var root = h('div', { class: 'jd-sim', role: 'region', 'aria-label': 'Flow simulator' }); host.appendChild(root);
    root.innerHTML = '<p class="jd-flash">SIMULATED DATA. Every figure comes from a teaching model with the assumptions listed below. It does not describe a real plant.</p>' +
      '<div class="jd-simgrid"><form class="jd-controls" aria-label="Simulator settings" onsubmit="return false">' +
      '<div class="cx-f"><label for="' + id + 'sc">Starting point</label><select id="' + id + 'sc">' + Object.keys(PRESETS).map(function (k) { return '<option value="' + k + '">' + esc(PRESETS[k].name) + '</option>'; }).join('') + '</select></div>' +
      '<div class="cx-f"><label for="' + id + 'seed">Seed (same seed, same random events)</label><input id="' + id + 'seed" type="number" min="1" max="999999" step="1" value="2026"></div>' +
      FIELDS.map(function (f) { return '<div class="cx-f"><label for="' + id + f[0] + '">' + esc(f[1]) + '</label><input id="' + id + f[0] + '" type="number" min="' + f[2] + '" max="' + f[3] + '" step="' + f[4] + '"></div>'; }).join('') +
      '<fieldset class="jd-fs"><legend>Run B levers (used by Compare)</legend><div class="cx-f"><label for="' + id + 'capB">WIP cap in run B</label><select id="' + id + 'capB"><option value="">Same as run A</option><option value="210">210 joints</option><option value="120">120 joints</option><option value="60">60 joints</option><option value="30">30 joints</option><option value="8">8 joints</option></select></div>' +
      '<label class="jd-rd"><input type="checkbox" data-lv="batch1"> Transfer joints one at a time</label><label class="jd-rd"><input type="checkbox" data-lv="rework"> Halve the failures sent back</label><label class="jd-rd"><input type="checkbox" data-lv="mttr"> Cut repair time by 40%</label><label class="jd-rd"><input type="checkbox" data-lv="cv"> Halve the variability of inspection time</label></fieldset>' +
      '<label class="jd-rd"><input type="checkbox" id="' + id + 'anim"' + (animate ? ' checked' : '') + '> Animate (turn off for instant results)</label>' +
      '<div class="jd-row"><button type="button" class="jd-btn solid" id="' + id + 'go">Start simulation</button><button type="button" class="jd-btn" id="' + id + 'pause" disabled>Pause simulation</button><button type="button" class="jd-btn" id="' + id + 'reset">Reset simulation</button><button type="button" class="jd-btn" id="' + id + 'end">Run to end</button></div>' +
      '<div class="jd-row"><button type="button" class="jd-btn solid" id="' + id + 'cmp">Compare run A with run B</button><button type="button" class="jd-btn" id="' + id + 'save">Save this run</button><button type="button" class="jd-btn" id="' + id + 'cmps">Compare saved runs</button></div></form>' +
      '<div class="jd-stage"><div id="' + id + 'vis"></div><p class="jd-sub" id="' + id + 'clock" role="status" aria-live="off"></p><div id="' + id + 'kpi" class="cx-res jd-res" aria-live="polite"></div></div></div>' +
      '<div class="jd-err" id="' + id + 'err" role="alert" aria-live="assertive"></div>' +
      '<section class="jd-box"><h4>Event history</h4><ol class="jd-log" id="' + id + 'log" aria-live="polite" aria-relevant="additions" tabindex="0" aria-label="Event history"></ol></section><div id="' + id + 'res"></div>' +
      '<details class="jd-det"><summary>Assumptions of this simulation</summary><ol class="jd-trace">' + S.ASSUMPTIONS.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ol></details>';
    function $(s) { return root.querySelector('#' + id + s); }
    function fillDefaults(k) { var d = S.defaults(); Object.keys(PRESETS[k].o).forEach(function (q) { d[q] = PRESETS[k].o[q]; }); FIELDS.forEach(function (f) { $(f[0]).value = d[f[0]]; }); }
    function readCfg() { var c = S.defaults(); c.seed = Math.max(1, Math.min(999999, parseInt($('seed').value, 10) || 2026)); FIELDS.forEach(function (f) { c[f[0]] = $(f[0]).value === '' ? NaN : +$(f[0]).value; }); return c; }
    function levers(c) { var d = {}; Object.keys(c).forEach(function (k) { d[k] = c[k]; }); var on = {}; root.querySelectorAll('[data-lv]').forEach(function (x) { on[x.dataset.lv] = x.checked; }); var cb = $('capB').value;
      if (cb) d.cap = +cb; if (on.batch1) d.batch = 1; if (on.rework) d.rework = c.rework / 2; if (on.mttr) d.mttrMin = Math.max(1, c.mttrMin * 0.6); if (on.cv) d.cv = c.cv / 2; if (cb) on.cap = true; return { cfg: d, on: on }; }
    function showErr(e) { $('err').innerHTML = e ? '<p>✕ ' + esc(e) + '</p>' : ''; }
    function create() { var c = readCfg(), e = S.validate(c); if (e.length) { showErr(e.join(' ')); return null; } showErr(''); return S.create(c); }
    function kpis(m) { var t = [['Average WIP', m.avgWip, ''], ['Throughput', m.throughput, ' /h'], ['Lead time', m.leadTime, ' h'], ['Little check', m.little, ' h'], ['Inspection starved', m.idlePct, ' %']]; $('kpi').innerHTML = t.map(function (x) { return '<div class="cx-kpi"><b>' + (x[0] === 'Average WIP' ? (isFinite(x[1]) ? Math.round(x[1]) : '–') : f1(x[1])) + x[2] + '</b><span>' + x[0] + '</span></div>'; }).join(''); }
    function logSync() { var ol = $('log'); while (logCount < sim.log.length && logCount < 300) { var e = sim.log[logCount++], hh = Math.floor(e.t / 60), mm = e.t % 60; ol.appendChild(h('li', null, 'Hour ' + hh + ':' + (mm < 10 ? '0' : '') + mm + ' · ' + esc(e.text))); } ol.scrollTop = ol.scrollHeight; }
    function draw() { var m = sim.metrics(), c = sim.cfg; $('clock').textContent = sim.done ? 'Run complete.' : 'Simulated time: hour ' + f1(sim.t / 60) + ' of ' + c.hours + '.'; logSync();
      $('vis').innerHTML = V.flowDiagram({ wip: m.wipNow, perDot: Math.max(1, Math.ceil(Math.max(c.startWip, c.cap || 0, m.wipNow, 40) / 40)), wipText: m.wipNow + ' joints in the bay now', rateText: c.rate + ' joints/h', relText: (c.cap ? 'cap ' + c.cap : 'no cap') }) + V.wipChart(sim.series, { cap: c.cap, warm: c.warm });
      if (sim.done) { kpis(m); $('res').innerHTML = '<section class="jd-box"><h4>Result of this run</h4>' + M.compareTable([{ name: 'This run', m: m }]) + '<p class="cx-note">Check: average WIP ' + f1(m.avgWip) + ' divided by throughput ' + f1(m.throughput) + ' gives ' + f1(m.little) + ' h. The joints themselves waited ' + f1(m.leadTime) + ' h on average. Little\'s Law says these two agree in a steady flow.</p></section>'; } }
    function stop() { if (timer) { clearInterval(timer); timer = null; } $('pause').disabled = true; $('go').disabled = false; }
    function reset() { stop(); sim = null; logCount = 0; $('log').innerHTML = ''; $('res').innerHTML = ''; $('kpi').innerHTML = ''; $('vis').innerHTML = ''; $('clock').textContent = 'Ready. Press Start simulation.'; showErr(''); }
    function start() { if (!sim) { sim = create(); if (!sim) return; } if (sim.done) { reset(); sim = create(); if (!sim) return; }
      if (!$('anim').checked) { sim.run(); draw(); return; }
      $('go').disabled = true; $('pause').disabled = false; timer = setInterval(function () { sim.step(180); draw(); if (sim.done) stop(); }, 60); }
    $('go').onclick = start; $('pause').onclick = stop; $('reset').onclick = reset;
    $('end').onclick = function () { stop(); if (!sim) { sim = create(); if (!sim) return; } sim.run(); draw(); };
    $('sc').onchange = function () { fillDefaults($('sc').value); reset(); };
    FIELDS.forEach(function (f) { $(f[0]).addEventListener('change', reset); }); $('seed').addEventListener('change', reset);
    $('save').onclick = function () { if (!sim || !sim.done) { showErr('Run the simulation to the end first, then save it.'); return; } showErr(''); saved.push({ name: 'Saved run ' + (saved.length + 1) + ' (cap ' + (sim.cfg.cap || 'none') + ', seed ' + sim.cfg.seed + ')', m: sim.metrics() }); if (saved.length > 4) saved.shift(); $('res').insertAdjacentHTML('beforeend', '<p class="jd-fb ok" role="status">✓ Saved. You have ' + saved.length + ' saved run(s).</p>'); };
    $('cmps').onclick = function () { if (saved.length < 2) { showErr('Save at least two completed runs first.'); return; } showErr(''); $('res').innerHTML = '<section class="jd-box"><h4>Saved runs side by side</h4>' + M.compareTable(saved) + '</section>'; };
    $('cmp').onclick = function () { stop(); var c = readCfg(), e = S.validate(c); if (e.length) { showErr(e.join(' ')); return; } var lv = levers(c), e2 = S.validate(lv.cfg); if (e2.length) { showErr(e2.join(' ')); return; } showErr('');
      var r = S.compare(c, lv.cfg), a = r.A.metrics(), b = r.B.metrics(), names = Object.keys(lv.on).filter(function (k) { return lv.on[k]; });
      $('vis').innerHTML = V.wipChart(r.A.series, { title: 'Run A: WIP over time', cap: c.cap, warm: c.warm }) + V.wipChart(r.B.series, { title: 'Run B: WIP over time', cap: lv.cfg.cap, warm: c.warm }); kpis(b); $('clock').textContent = 'Run A against run B, same seed.';
      $('res').innerHTML = '<section class="jd-box"><h4>Run A against run B</h4><p class="jd-sub">Run B changes: ' + (names.length ? names.join(', ') : 'none selected, so B equals A') + '.</p>' + M.compareTable([{ name: 'Run A', m: a }, { name: 'Run B', m: b }]) + '<ul>' + M.explain(a, b).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>'; };
    fillDefaults(opts.preset || 'bay'); if (opts.preset) $('sc').value = opts.preset; reset();
    if (bayHost) JD.bay3d(bayHost, { cfg: readCfg, validate: S.validate });
  };
})(typeof window !== 'undefined' ? window : globalThis);
