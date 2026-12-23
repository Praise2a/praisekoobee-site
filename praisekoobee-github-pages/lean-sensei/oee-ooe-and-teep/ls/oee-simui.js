/* Simulator screen. Drives oee-sim.js. All numbers on screen come from the simulation. */
(function (g) {
  var JD = g.JD = g.JD || {}, S = JD.sim, V = JD.viz, U = JD.ui, esc = V.esc, h = U.h, uid = U.uid, Cc = JD.calc;
  var M = JD.simui = {};
  function f1(x) { return isFinite(x) ? Cc.round(x, 1).toFixed(1) : '–'; }
  var ROWS = [['Calendar time (h)', 'calendarH'], ['Operations time (h)', 'operationsH'], ['Planned production time (h)', 'pptH'], ['Operating time (h)', 'operatingH'], ['Net operating time (h)', 'netOperatingH'], ['Fully productive time (h)', 'fptH'], ['Availability (%)', 'A'], ['Performance (%)', 'P'], ['Quality (%)', 'Q'], ['OEE (%)', 'OEE'], ['OOE (%)', 'OOE'], ['TEEP (%)', 'TEEP'], ['Breakdown hours', 'breakdownH'], ['Minor stop hours', 'minorH'], ['Speed loss hours', 'speedH'], ['Quality loss hours', 'qualityLossH'], ['Good output', 'good', 0], ['Total output', 'total', 0]];
  M.compareTable = function (cols) {
    return '<div class="jd-scroll"><table class="jd-table"><caption>Simulated week (teaching data, not from a real plant)</caption><thead><tr><th>Measure</th>' + cols.map(function (c) { return '<th>' + esc(c.name) + '</th>'; }).join('') + '</tr></thead><tbody>' + ROWS.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th>' + cols.map(function (c) { var v = c.m[r[1]]; return '<td>' + (isFinite(v) ? (r[2] === 0 ? Math.round(v).toLocaleString('en-US') : Cc.round(v, 1).toFixed(1)) : '–') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  };
  M.explain = function (a, b, names) {
    var n = names || ['Run A', 'Run B'], s = [];
    s.push('OEE: ' + f1(a.OEE) + '% against ' + f1(b.OEE) + '%. OOE: ' + f1(a.OOE) + '% against ' + f1(b.OOE) + '%. TEEP: ' + f1(a.TEEP) + '% against ' + f1(b.TEEP) + '%.');
    s.push('Fully productive time: ' + f1(a.fptH) + ' h against ' + f1(b.fptH) + ' h (' + (b.fptH >= a.fptH ? '+' : '') + f1(b.fptH - a.fptH) + ' h). This is the one number that counts the real gain, because all three metrics share it.');
    var dOEE = b.OEE - a.OEE, dTEEP = b.TEEP - a.TEEP;
    if (Math.abs(b.fptH - a.fptH) < 0.05 && Math.abs(dOEE) > 0.05) s.push('Fully productive time did not change but OEE did. Only the denominator moved, which means time was reclassified, not recovered.');
    else if (dOEE < dTEEP - 0.3) s.push('TEEP moved more than OEE. Hours were released from planned time, so OEE barely shows the gain.');
    s.push('This is one seed. Random events differ between settings; try other seeds before drawing a general conclusion.');
    return s;
  };
  var FIELDS = [['calendarH', 'Calendar hours', 24, 168, 1], ['closureH', 'Unscheduled closure (h)', 0, 168, 0.5], ['pmH', 'Scheduled maintenance (h)', 0, 168, 0.5], ['changeoverH', 'Scheduled changeover (h)', 0, 168, 0.5], ['breakH', 'Breaks and handoffs (h)', 0, 168, 0.5], ['idealRate', 'Ideal rate (units per hour)', 1, 100000, 1], ['mtbfH', 'Time between failures (h)', 0.5, 500, 0.5], ['mttrMin', 'Repair time (min)', 1, 600, 1], ['minorPerH', 'Minor stops per running hour', 0, 20, 0.1], ['speed', 'Speed ratio when running (0.3 to 1)', 0.3, 1, 0.01], ['startupLoss', 'Startup loss per restart (units)', 0, 100000, 1], ['defectPct', 'Steady defect rate (%)', 0, 50, 0.1], ['adjMin', 'Adjustment after changeover (min)', 0, 120, 1]];
  /* The fixes the learner can try in run B. on: {smed, seq, minor, mttr, speed, defect, reclass} */
  M.LEVERS = [['smed', 'Halve scheduled changeover time'], ['seq', 'Cut scheduled maintenance by one third (longer sequences)'], ['minor', 'Remove 70% of minor stops'], ['mttr', 'Cut repair time by 40%'], ['speed', 'Raise speed ratio to 0.95'], ['defect', 'Halve the steady defect rate'], ['reclass', 'Reclassify 50% of unplanned stops as planned (gaming test)']];
  M.applyLevers = function (c, on) { var d = {}; Object.keys(c).forEach(function (k) { d[k] = c[k]; });
    if (on.smed) d.changeoverH = c.changeoverH / 2; if (on.seq) d.pmH = c.pmH * 2 / 3; if (on.minor) d.minorPerH = c.minorPerH * 0.3; if (on.mttr) d.mttrMin = Math.max(1, c.mttrMin * 0.6); if (on.speed) d.speed = Math.max(c.speed, 0.95); if (on.defect) d.defectPct = c.defectPct / 2; if (on.reclass) d.reclass = 50; return d; };
  M.mount = function (host, opts) {
    opts = opts || {}; var id = uid('sm'), sim = null, timer = null, saved = [], animate = !(g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches), logCount = 0;
    host.innerHTML = '';
    var weekHost = null; if (opts.week3d !== false && JD.week3d) { weekHost = h('div', { class: 'oee-week3d' }); host.appendChild(weekHost); }
    var root = h('div', { class: 'jd-sim', role: 'region', 'aria-label': 'OEE simulator' }); host.appendChild(root);
    root.innerHTML = '<p class="jd-flash">SIMULATED DATA. Every figure comes from a teaching model with the assumptions listed below. It does not describe a real plant.</p>' +
      '<div class="jd-simgrid"><form class="jd-controls" aria-label="Simulator settings" onsubmit="return false">' +
      '<div class="cx-f"><label for="' + id + 'sc">Scenario</label><select id="' + id + 'sc">' + Object.keys(S.SCENARIOS).map(function (k) { return '<option value="' + k + '">' + esc(S.SCENARIOS[k].name) + '</option>'; }).join('') + '</select></div>' +
      '<div class="cx-f"><label for="' + id + 'seed">Seed (same seed, same random events)</label><input id="' + id + 'seed" type="number" min="1" max="999999" step="1" value="2026"></div>' +
      FIELDS.map(function (f) { return '<div class="cx-f"><label for="' + id + f[0] + '">' + esc(f[1]) + '</label><input id="' + id + f[0] + '" type="number" min="' + f[2] + '" max="' + f[3] + '" step="' + f[4] + '"></div>'; }).join('') +
      '<div class="cx-f"><label for="' + id + 'reclass">Share of unplanned stops reclassified as planned maintenance: <output id="' + id + 'reclasso">0</output>%</label><input id="' + id + 'reclass" type="range" min="0" max="100" step="5" value="0"></div>' +
      '<fieldset class="jd-fs"><legend>Run B levers (used by Compare)</legend>' +
      '<label class="jd-rd"><input type="checkbox" data-lv="smed"> Halve scheduled changeover time</label><label class="jd-rd"><input type="checkbox" data-lv="seq"> Cut scheduled maintenance by one third (longer sequences)</label>' +
      '<label class="jd-rd"><input type="checkbox" data-lv="minor"> Remove 70% of minor stops</label><label class="jd-rd"><input type="checkbox" data-lv="mttr"> Cut repair time by 40%</label><label class="jd-rd"><input type="checkbox" data-lv="speed"> Raise speed ratio to 0.95</label><label class="jd-rd"><input type="checkbox" data-lv="defect"> Halve the steady defect rate</label><label class="jd-rd"><input type="checkbox" data-lv="reclass"> Reclassify 50% of unplanned stops as planned (gaming test)</label></fieldset>' +
      '<label class="jd-rd"><input type="checkbox" id="' + id + 'anim"' + (animate ? ' checked' : '') + '> Animate (turn off for instant results)</label>' +
      '<div class="jd-row"><button type="button" class="jd-btn solid" id="' + id + 'go">Start simulation</button><button type="button" class="jd-btn" id="' + id + 'pause" disabled>Pause simulation</button><button type="button" class="jd-btn" id="' + id + 'reset">Reset simulation</button><button type="button" class="jd-btn" id="' + id + 'end">Run to end</button></div>' +
      '<div class="jd-row"><button type="button" class="jd-btn solid" id="' + id + 'cmp">Compare run A with run B</button><button type="button" class="jd-btn" id="' + id + 'save">Save this run</button><button type="button" class="jd-btn" id="' + id + 'cmps">Compare saved runs</button></div></form>' +
      '<div class="jd-stage"><div id="' + id + 'vis"></div><p class="jd-sub" id="' + id + 'clock" role="status" aria-live="off"></p><div id="' + id + 'kpi" class="cx-res jd-res" aria-live="polite"></div></div></div>' +
      '<div class="jd-err" id="' + id + 'err" role="alert" aria-live="assertive"></div>' +
      '<section class="jd-box"><h4>Event history</h4><ol class="jd-log" id="' + id + 'log" aria-live="polite" aria-relevant="additions" tabindex="0" aria-label="Event history"></ol></section><div id="' + id + 'res"></div>' +
      '<details class="jd-det"><summary>Assumptions of this simulation</summary><ol class="jd-trace">' + S.ASSUMPTIONS.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ol></details>';
    function $(s) { return root.querySelector('#' + id + s); }
    function fillDefaults(sc) { var d = S.defaults(sc); FIELDS.forEach(function (f) { $(f[0]).value = d[f[0]]; }); $('reclass').value = 0; $('reclasso').textContent = '0'; }
    function readCfg() { var c = S.defaults($('sc').value); c.seed = Math.max(1, Math.min(999999, parseInt($('seed').value, 10) || 2026)); FIELDS.forEach(function (f) { c[f[0]] = $(f[0]).value === '' ? NaN : +$(f[0]).value; }); c.reclass = +$('reclass').value; return c; }
    function levers(c) { var on = {}; root.querySelectorAll('[data-lv]').forEach(function (x) { on[x.dataset.lv] = x.checked; }); return { cfg: M.applyLevers(c, on), on: on }; }
    function showErr(e) { $('err').innerHTML = e ? '<p>✕ ' + esc(e) + '</p>' : ''; }
    function create() { var c = readCfg(), e = S.validate(c); if (e.length) { showErr(e.join(' ')); return null; } showErr(''); return S.create(c); }
    function kpis(m) { var t = [['OEE', m.OEE], ['OOE', m.OOE], ['TEEP', m.TEEP], ['Availability', m.A], ['Performance', m.P], ['Quality', m.Q]]; $('kpi').innerHTML = t.map(function (x) { return '<div class="cx-kpi"><b>' + f1(x[1]) + ' %</b><span>' + x[0] + '</span></div>'; }).join(''); }
    function lossTable(m) { var L = S.losses(m).slice().sort(function (a, b) { return b.h - a.h; }); return '<div class="jd-scroll"><table class="jd-table"><caption>Where the hours went, largest first</caption><thead><tr><th>Bucket</th><th>Hours</th><th>Six-loss number</th></tr></thead><tbody>' + L.map(function (l) { return '<tr><th scope="row">' + esc(l.name) + '</th><td>' + f1(l.h) + '</td><td>' + (l.six ? l.six : 'not a Nakajima loss') + '</td></tr>'; }).join('') + '</tbody></table></div>'; }
    function logSync() { var ol = $('log'); while (logCount < sim.log.length && logCount < 400) { var e = sim.log[logCount++], d = Math.floor(e.t / 1440), hh = Math.floor(e.t % 1440 / 60), mm = e.t % 60; ol.appendChild(h('li', null, 'Day ' + (d + 1) + ' ' + (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm + ' · ' + esc(e.text))); } ol.scrollTop = ol.scrollHeight; }
    function draw() { var m = sim.metrics(); $('clock').textContent = sim.done ? 'Week complete.' : 'Simulated time: day ' + (Math.floor(sim.state.t / 1440) + 1) + ', hour ' + Math.floor(sim.state.t % 1440 / 60) + ' of the week (' + f1(sim.state.t / 60) + ' of ' + sim.cfg.calendarH + ' h).'; logSync();
      if (sim.done) { $('vis').innerHTML = V.waterfall(m); kpis(m); $('res').innerHTML = '<section class="jd-box"><h4>Result of this run</h4>' + lossTable(m) + '<p class="cx-note">Check: availability x performance x quality = ' + f1(Cc.oeeFactors(m.A, m.P, m.Q)) + '% and fully productive time / planned production time = ' + f1(m.OEE) + '%. They are the same number.</p></section>'; }
      else { $('vis').innerHTML = '<div class="jd-meter" aria-hidden="true"><i style="width:' + (sim.state.t / sim.n * 100) + '%"></i></div>'; } }
    function stop() { if (timer) { clearInterval(timer); timer = null; } $('pause').disabled = true; $('go').disabled = false; }
    function reset() { stop(); sim = null; logCount = 0; $('log').innerHTML = ''; $('res').innerHTML = ''; $('kpi').innerHTML = ''; $('vis').innerHTML = ''; $('clock').textContent = 'Ready. Press Start simulation.'; showErr(''); }
    function start() { if (!sim) { sim = create(); if (!sim) return; } if (sim.done) { reset(); sim = create(); if (!sim) return; }
      if (!$('anim').checked) { sim.run(); draw(); return; }
      $('go').disabled = true; $('pause').disabled = false; timer = setInterval(function () { sim.step(240); draw(); if (sim.done) stop(); }, 60); }
    $('go').onclick = start; $('pause').onclick = stop; $('reset').onclick = reset;
    $('end').onclick = function () { stop(); if (!sim) { sim = create(); if (!sim) return; } sim.run(); draw(); };
    $('sc').onchange = function () { fillDefaults($('sc').value); reset(); };
    $('reclass').oninput = function () { $('reclasso').textContent = $('reclass').value; };
    FIELDS.forEach(function (f) { $(f[0]).addEventListener('change', reset); }); $('seed').addEventListener('change', reset); $('reclass').addEventListener('change', reset);
    $('save').onclick = function () { if (!sim || !sim.done) { showErr('Run the simulation to the end first, then save it.'); return; } showErr(''); saved.push({ name: 'Saved run ' + (saved.length + 1) + ' (' + S.SCENARIOS[sim.cfg.scenario].name.split(' (')[0] + ', seed ' + sim.cfg.seed + ')', m: sim.metrics() }); if (saved.length > 4) saved.shift(); $('res').insertAdjacentHTML('beforeend', '<p class="jd-fb ok" role="status">✓ Saved. You have ' + saved.length + ' saved run(s).</p>'); };
    $('cmps').onclick = function () { if (saved.length < 2) { showErr('Save at least two completed runs first.'); return; } showErr(''); $('res').innerHTML = '<section class="jd-box"><h4>Saved runs side by side</h4>' + M.compareTable(saved) + '</section>'; };
    $('cmp').onclick = function () { stop(); var c = readCfg(), e = S.validate(c); if (e.length) { showErr(e.join(' ')); return; } var lv = levers(c), e2 = S.validate(lv.cfg); if (e2.length) { showErr(e2.join(' ')); return; } showErr('');
      var r = S.compare(c, lv.cfg), a = r.A.metrics(), b = r.B.metrics(), names = Object.keys(lv.on).filter(function (k) { return lv.on[k]; });
      $('vis').innerHTML = V.waterfall(a, { title: 'Run A' }) + V.waterfall(b, { title: 'Run B' }); kpis(b); $('clock').textContent = 'Run A against run B, same seed.';
      $('res').innerHTML = '<section class="jd-box"><h4>Run A against run B</h4><p class="jd-sub">Run B levers: ' + (names.length ? names.join(', ') : 'none selected, so B equals A') + '.</p>' + M.compareTable([{ name: 'Run A', m: a }, { name: 'Run B', m: b }]) + '<ul>' + M.explain(a, b).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>'; };
    fillDefaults('caster'); reset();
    if (weekHost) JD.week3d(weekHost, { cfg: readCfg, validate: S.validate, form: root });
    if (opts.scenario) { $('sc').value = opts.scenario; fillDefaults(opts.scenario); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
