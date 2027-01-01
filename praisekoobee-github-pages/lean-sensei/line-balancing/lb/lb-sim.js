/* Line balancing simulator component. Depends on engine, methods, viz, data and store. */
(function (g) {
  var LB = g.LB = g.LB || {};
  var E = LB.engine, M = LB.methods, V = LB.viz, D = LB.data, S = LB.sim = {};
  var esc = V.esc, r2 = function (x) { return E.round(x, 2); };
  function h(tag, attrs, html) { var e = document.createElement(tag); if (attrs) for (var k in attrs) { if (k === 'class') e.className = attrs[k]; else if (attrs[k] !== false && attrs[k] != null) e.setAttribute(k, attrs[k]); } if (html != null) e.innerHTML = html; return e; }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function parseList(s) { return String(s || '').split(/[,;\s]+/).filter(Boolean); }
  function parseNums(s) { return parseList(s).map(Number).filter(function (x) { return isFinite(x); }); }

  /* Mount a simulator into element el. opts: ds (dataset key), start (use dataset start layout), goal, id, onGoal */
  S.mount = function (el, opts) {
    opts = opts || {};
    var ds = D[opts.ds] || D.ex10;
    var st;
    function fresh(key, useStart) {
      var d = D[key] || D.ex10;
      var s = { key: d.key, title: d.title, unit: d.unit || 'min', tasks: clone(d.tasks), cycle: d.cycle, avail: d.avail, demand: d.demand, stations: d.stations || 5, operators: d.operators || d.maxStations || d.stations || 5, assign: {}, sel: null, method: 'rpw', trace: null, label: null, baseline: null };
      if (useStart && d.start) { s.assign = clone(d.start); var mx = 0; for (var k in s.assign) mx = Math.max(mx, s.assign[k]); s.stations = Math.max(s.stations, mx); }
      return s;
    }
    st = fresh(opts.ds, opts.start);
    var uid = 'sim' + (opts.id || Math.random().toString(36).slice(2, 7));
    el.innerHTML = ''; el.classList.add('lb-sim');
    var L3 = null, lineHost = null; if (opts.line3d && LB.line3d) { lineHost = h('div', { class: 'lb-line3d' }); el.appendChild(lineHost); }

    var root = h('div', { class: 'lb-sim-in' }); el.appendChild(root);
    var live = h('div', { class: 'sr-only', 'aria-live': 'polite', id: uid + '-live' }); el.appendChild(live);
    function say(t) { live.textContent = t; }

    function assignmentValid() { return E.validate(st.tasks, st.assign, st.stations, st.cycle); }
    function nextId() { var n = st.tasks.length + 1, ids = st.tasks.map(function (t) { return t.id; }); while (ids.indexOf(String(n)) >= 0) n++; return String(n); }

    function move(id, stn) {
      if (stn === 0 || stn === '' || stn == null) delete st.assign[id]; else st.assign[id] = +stn;
      st.label = null; st.trace = null; render(); say('Task ' + id + (stn ? ' moved to station ' + stn : ' returned to the unassigned tray') + '.');
    }

    function render() {
      var focusId = document.activeElement && document.activeElement.id;
      var v = assignmentValid(), m = E.metrics(st.tasks, st.assign, st.stations, st.cycle), takt = E.takt(st.avail, st.demand);
      var unit = st.unit;
      var assigned = st.tasks.filter(function (t) { return typeof st.assign[t.id] === 'number'; }).length;
      var complete = assigned === st.tasks.length;
      root.innerHTML = '';

      /* 1. setup */
      var setup = h('section', { class: 'lb-box', 'aria-labelledby': uid + '-h1' });
      setup.appendChild(h('h4', { id: uid + '-h1' }, 'Line setup'));
      var dsOpts = ['ex10', 'gap9', 'caseB', 'caseE', 'capstone'].map(function (k) { return '<option value="' + k + '"' + (k === st.key ? ' selected' : '') + '>' + esc(D[k].title) + '</option>'; }).join('');
      setup.appendChild(h('div', { class: 'cx-grid lb-grid' },
        '<div class="cx-f"><label for="' + uid + '-ds">Example dataset (fictional)</label><select id="' + uid + '-ds">' + dsOpts + '</select></div>' +
        '<div class="cx-f"><label for="' + uid + '-av">Net available time (' + unit + ')</label><input type="number" id="' + uid + '-av" value="' + st.avail + '" min="0" step="any"></div>' +
        '<div class="cx-f"><label for="' + uid + '-de">Customer demand (units)</label><input type="number" id="' + uid + '-de" value="' + st.demand + '" min="0" step="any"></div>' +
        '<div class="cx-f"><label for="' + uid + '-cy">Target cycle time (' + unit + ')</label><input type="number" id="' + uid + '-cy" value="' + st.cycle + '" min="0" step="any"></div>' +
        '<div class="cx-f"><label for="' + uid + '-op">Operators available</label><input type="number" id="' + uid + '-op" value="' + st.operators + '" min="1" step="1"></div>' +
        '<div class="cx-f"><label>Stations: <b>' + st.stations + '</b></label><div class="lb-row"><button type="button" class="lb-btn" id="' + uid + '-sm" aria-label="Remove last station">− Station</button><button type="button" class="lb-btn" id="' + uid + '-sp" aria-label="Add a station">+ Station</button></div></div>'));
      var tline = isFinite(takt) ? 'Takt time from demand: <b>' + r2(takt) + ' ' + unit + '</b> per unit. ' + (Math.abs(takt - st.cycle) > 1e-9 ? '<button type="button" class="lb-link" id="' + uid + '-ut">Use takt as the target cycle time</button>' : 'The target cycle time equals takt.') : 'Enter available time and demand above zero to see takt time.';
      setup.appendChild(h('p', { class: 'lb-sub' }, tline));
      root.appendChild(setup);

      /* 2. tasks */
      var tbox = h('section', { class: 'lb-box', 'aria-labelledby': uid + '-h2' });
      tbox.appendChild(h('h4', { id: uid + '-h2' }, 'Tasks, times and precedence'));
      var rows = st.tasks.map(function (t, i) {
        return '<tr><td><input aria-label="Task ' + (i + 1) + ' id" data-f="id" data-i="' + i + '" value="' + esc(t.id) + '" size="4"></td>' +
          '<td><input aria-label="Task ' + esc(t.id) + ' name" data-f="name" data-i="' + i + '" value="' + esc(t.name || '') + '"></td>' +
          '<td><input aria-label="Task ' + esc(t.id) + ' time in ' + unit + '" type="number" min="0" step="any" data-f="time" data-i="' + i + '" value="' + t.time + '" class="num"></td>' +
          '<td><input aria-label="Task ' + esc(t.id) + ' predecessors" data-f="pred" data-i="' + i + '" value="' + esc((t.pred || []).join(', ')) + '" placeholder="none"></td>' +
          '<td><input aria-label="Task ' + esc(t.id) + ' equipment: allowed stations" data-f="allowed" data-i="' + i + '" value="' + esc((t.allowed || []).join(', ')) + '" placeholder="any" size="6"></td>' +
          '<td><input aria-label="Task ' + esc(t.id) + ' cannot share a station with" data-f="exclude" data-i="' + i + '" value="' + esc((t.exclude || []).join(', ')) + '" placeholder="none" size="6"></td>' +
          '<td><button type="button" class="lb-btn small" data-rm="' + i + '" aria-label="Remove task ' + esc(t.id) + '">Remove</button></td></tr>';
      }).join('');
      tbox.appendChild(h('div', { class: 'lb-scroll' }, '<table class="lb-table" aria-describedby="' + uid + '-tnote"><thead><tr><th>Id</th><th>Name</th><th>Time (' + unit + ')</th><th>Predecessors (ids)</th><th>Allowed stations (equipment)</th><th>Not with (zoning)</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>'));
      tbox.appendChild(h('p', { class: 'lb-sub', id: uid + '-tnote' }, 'Total work content: <b>' + r2(m.totalWork) + ' ' + unit + '</b> across ' + st.tasks.length + ' tasks. Edit a cell and press Tab or Enter to apply.'));
      tbox.appendChild(h('div', { class: 'lb-row' }, '<button type="button" class="lb-btn" id="' + uid + '-addt">+ Add task</button>'));
      root.appendChild(tbox);

      /* 3. board */
      var board = h('section', { class: 'lb-box', 'aria-labelledby': uid + '-h3' });
      board.appendChild(h('h4', { id: uid + '-h3' }, 'Stations and assignment'));
      board.appendChild(h('p', { class: 'lb-sub' }, 'Drag a task to a station, or select a task (click or press Enter) and then click a station, or use the "Move to" control below. Clicking works on touch screens, and "Move to" works with a keyboard.'));
      var cols = h('div', { class: 'lb-board' });
      function zone(label, stn, tasks, load) {
        var stt = stn ? V.status(load, st.cycle) : null;
        var z = h('div', { class: 'lb-zone' + (stn ? ' st-' + stt.key : ' tray') + (st.sel ? ' pickable' : ''), 'data-stn': stn, role: 'group', 'aria-label': stn ? 'Station ' + stn + ', load ' + r2(load) + ' ' + unit + ', ' + stt.label : 'Unassigned tasks' });
        z.appendChild(h('div', { class: 'lb-zh' }, '<b>' + label + '</b>' + (stn ? '<span class="lb-st" style="color:' + stt.color + '">' + stt.icon + ' ' + r2(load) + (st.cycle ? ' / ' + st.cycle : '') + '</span>' : '<span class="lb-st">' + tasks.length + ' left</span>')));
        var bar = stn && st.cycle > 0 ? '<div class="lb-mini" aria-hidden="true"><i style="width:' + Math.min(100, load / st.cycle * 100) + '%;background:' + stt.color + '"></i></div>' : '';
        if (bar) z.appendChild(h('div', null, bar));
        tasks.forEach(function (t) {
          var order = v.stationOrder[stn] ? v.stationOrder[stn].indexOf(t.id) + 1 : 0;
          var bad = v.errors.some(function (e) { return e.ids && e.ids.indexOf(t.id) >= 0 && ['precedence', 'equipment', 'exclusion'].indexOf(e.type) >= 0; });
          var c = h('button', { type: 'button', class: 'lb-chip' + (st.sel === t.id ? ' sel' : '') + (bad ? ' bad' : ''), draggable: 'true', 'data-id': t.id, 'aria-pressed': st.sel === t.id ? 'true' : 'false', title: (t.name || '') + (t.pred && t.pred.length ? ' (after ' + t.pred.join(', ') + ')' : '') },
            '<b>' + esc(t.id) + '</b> ' + t.time + (order && tasks.length > 1 ? ' <small>#' + order + '</small>' : '') + (bad ? ' <span aria-label="problem">✕</span>' : ''));
          z.appendChild(c);
        });
        if (!tasks.length) z.appendChild(h('div', { class: 'lb-empty' }, stn ? 'Empty. Idle for the whole cycle.' : 'All assigned.'));
        return z;
      }
      var unassigned = st.tasks.filter(function (t) { return typeof st.assign[t.id] !== 'number' || st.assign[t.id] < 1 || st.assign[t.id] > st.stations; });
      cols.appendChild(zone('Unassigned', 0, unassigned, 0));
      for (var s = 1; s <= st.stations; s++) { (function (s) { var ts = st.tasks.filter(function (t) { return st.assign[t.id] === s; }); cols.appendChild(zone('Station ' + s, s, ts, ts.reduce(function (a, t) { return a + t.time; }, 0))); })(s); }
      board.appendChild(cols);
      var selOpts = '<option value="0">Unassigned</option>'; for (var q = 1; q <= st.stations; q++) selOpts += '<option value="' + q + '">Station ' + q + '</option>';
      board.appendChild(h('div', { class: 'lb-row lb-move' }, '<span id="' + uid + '-sel">' + (st.sel ? 'Selected task: <b>' + esc(st.sel) + '</b>' : 'No task selected') + '</span><label for="' + uid + '-mv" class="lb-lab">Move to</label><select id="' + uid + '-mv">' + selOpts + '</select><button type="button" class="lb-btn" id="' + uid + '-mvb"' + (st.sel ? '' : ' disabled') + '>Move</button><button type="button" class="lb-btn ghost" id="' + uid + '-clr">Clear all assignments</button>'));
      root.appendChild(board);

      /* 4. validation */
      var vbox = h('section', { class: 'lb-box', 'aria-labelledby': uid + '-h4' });
      vbox.appendChild(h('h4', { id: uid + '-h4' }, 'Feasibility checks'));
      var vl = '';
      if (!st.tasks.length) vl += '<li class="bad">There are no tasks.</li>';
      v.errors.forEach(function (e) { vl += '<li class="bad"><b>✕ ' + ({ cycle: 'Circular dependency', 'invalid-ref': 'Invalid task reference', unassigned: 'Missing assignment', 'duplicate-assignment': 'Duplicate assignment', 'duplicate-task': 'Duplicate task id', precedence: 'Precedence violation', equipment: 'Equipment restriction', exclusion: 'Zoning restriction', 'bad-time': 'Bad time', 'bad-station': 'Bad station', 'station-sequence': 'Station sequence' }[e.type] || e.type) + '</b> ' + esc(e.msg) + '</li>'; });
      v.warnings.forEach(function (w) { vl += '<li class="warn"><b>✕ Workstation overload</b> ' + esc(w.msg) + '</li>'; });
      if (st.stations > st.operators) vl += '<li class="warn"><b>! Operators</b> ' + st.stations + ' stations need ' + st.stations + ' operators but only ' + st.operators + ' are available.</li>';
      if (!(st.cycle > 0)) vl += '<li class="warn"><b>! No target</b> Enter a target cycle time above zero to see overloads.</li>';
      var maxTask = Math.max.apply(null, st.tasks.map(function (t) { return t.time; }).concat([0]));
      if (st.cycle > 0 && maxTask > st.cycle) vl += '<li class="warn"><b>! Task longer than the cycle</b> The longest task (' + maxTask + ') exceeds the cycle time. No assignment can fit it in one station: split it or use parallel stations.</li>';
      if (!vl) vl = '<li class="ok"><b>✓ Feasible.</b> Every task is assigned once, precedence is respected, restrictions are met and no station is over the target.</li>';
      vbox.appendChild(h('ul', { class: 'lb-checks', 'aria-live': v.errors.length || v.warnings.length ? 'assertive' : 'polite' }, vl));
      root.appendChild(vbox);

      /* 5. metrics and charts */
      var mbox = h('section', { class: 'lb-box', 'aria-labelledby': uid + '-h5' });
      mbox.appendChild(h('h4', { id: uid + '-h5' }, 'Results' + (complete ? '' : ' (partial: ' + (st.tasks.length - assigned) + ' task(s) not yet assigned)')));
      var used = 0; for (var u = 0; u < st.stations; u++) if (m.loads[u] > 0) used++;
      var effRow = m.maxLoad > 0 && complete ? [['Line efficiency at the line cycle (largest load)', r2(m.efficiency) + '%'], ['Balance delay', r2(m.balanceDelay) + '%'], ['Efficiency measured against the target cycle', isFinite(m.efficiencyAtTarget) ? r2(m.efficiencyAtTarget) + '%' : 'n/a'], ['Total idle time per unit (at the line cycle)', r2(m.totalIdle) + ' ' + unit], ['Smoothness index', r2(m.smoothness) + ' ' + unit]] : [['Line efficiency', m.maxLoad > 0 ? 'Place every task to see this (' + (st.tasks.length - assigned) + ' still unassigned)' : 'Assign tasks to see this'], ['Balance delay', '–'], ['Total idle', '–']];
      var perPeriod = m.maxLoad > 0 && complete ? st.avail / m.maxLoad : NaN, need = st.demand;
      var rows2 = [['Total work content', r2(m.totalWork) + ' ' + unit], ['Theoretical minimum stations (Nmin)', isFinite(m.nMin) ? m.nMin : 'n/a'], ['Stations in this layout', st.stations + (used !== st.stations ? ' (' + used + ' with work)' : '')], ['Bottleneck', m.bottleneckStations.length ? 'Station ' + m.bottleneckStations.join(', ') + ' at ' + r2(m.maxLoad) + ' ' + unit : 'none yet']].concat(effRow).concat([['Theoretical output in the available time', isFinite(perPeriod) ? r2(perPeriod) + ' units (a ceiling, not a forecast)' : (m.maxLoad > 0 ? 'n/a until every task is placed' : 'n/a')], ['Demand', st.demand + ' units' + (isFinite(perPeriod) ? (perPeriod >= need - 1e-9 ? ': the layout can meet it in theory.' : ': short by ' + r2(need - perPeriod) + ' units at this layout.') : '')]]);
      mbox.appendChild(h('div', { class: 'lb-scroll' }, '<table class="lb-table kv"><tbody>' + rows2.map(function (x) { return '<tr><th scope="row">' + x[0] + '</th><td>' + x[1] + '</td></tr>'; }).join('') + '</tbody></table>'));
      mbox.appendChild(h('div', { class: 'fig' }, V.bars(m.loads, { cycle: st.cycle > 0 ? st.cycle : 0, unit: unit, title: 'Workstation workload and target cycle time' })));
      mbox.appendChild(h('div', null, V.legend()));
      mbox.appendChild(h('details', { class: 'lb-det' }, '<summary>Precedence diagram with station numbers</summary><div class="fig">' + V.precedence(st.tasks, { assignment: st.assign, bad: v.errors.filter(function (e) { return e.type === 'precedence'; }).reduce(function (a, e) { return a.concat(e.ids); }, []) }) + '</div>'));
      if (opts.goal) {
        var gl = [], ok = true;
        if (opts.goal.stations) { var okS = v.cycleFeasible && complete && used <= opts.goal.stations; gl.push((okS ? '✓' : '✕') + ' Feasible with ' + opts.goal.stations + ' stations or fewer (now ' + (v.cycleFeasible && complete ? used : 'not feasible yet') + ')'); ok = ok && okS; }
        if (opts.goal.effGain) { var base = opts.startMetrics = opts.startMetrics || E.metrics(clone(D[st.key].tasks), D[st.key].start, D[st.key].stations, D[st.key].cycle); var okE = v.cycleFeasible && complete && m.efficiency > base.efficiency + 1e-9 && m.smoothness < base.smoothness - 1e-9; gl.push((okE ? '✓' : '✕') + ' Feasible, with higher efficiency (' + r2(base.efficiency) + '% to start) and a lower smoothness index (' + r2(base.smoothness) + ' to start)'); ok = ok && okE; }
        mbox.appendChild(h('p', { class: 'lb-goal ' + (ok ? 'ok' : '') }, '<b>Goal.</b> ' + gl.join(' &nbsp; ')));
        if (ok && opts.onGoal) opts.onGoal();
      }
      root.appendChild(mbox);

      /* 6. auto balance */
      var abox = h('section', { class: 'lb-box', 'aria-labelledby': uid + '-h6' });
      abox.appendChild(h('h4', { id: uid + '-h6' }, 'Automatic balancing'));
      var mopts = [['manual', 'Manual (keep what I have)'], ['lcr', M.NAMES.lcr], ['rpw', M.NAMES.rpw], ['kw', M.NAMES.kw], ['spt', M.NAMES.spt + ' (not an established balancing method)'], ['lpt', M.NAMES.lpt], ['trial', M.NAMES.trial], ['optimal', M.NAMES.optimal + ' (proven)']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === st.method ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('');
      abox.appendChild(h('div', { class: 'lb-row' }, '<label for="' + uid + '-me" class="lb-lab">Method</label><select id="' + uid + '-me">' + mopts + '</select><button type="button" class="lb-btn solid" id="' + uid + '-bal">Balance</button><button type="button" class="lb-btn ghost" id="' + uid + '-opt">Compare with the exact solution</button>'));
      if (st.label) abox.appendChild(h('div', { class: 'lb-result ' + (st.label.optimal ? 'opt' : 'heur') }, '<b>' + (st.label.optimal ? '✓ Proven optimal: ' : '○ Heuristic result, not proven optimal: ') + esc(st.label.name) + '</b> ' + esc(st.label.text)));
      if (st.trace) abox.appendChild(h('details', { class: 'lb-det', open: 'open' }, '<summary>Why each task went where it did</summary><ol class="lb-trace">' + st.trace.map(function (t) { return '<li>' + esc(t.text) + '</li>'; }).join('') + '</ol>'));
      root.appendChild(abox);

      /* 7. scenarios */
      var sbox = h('section', { class: 'lb-box', 'aria-labelledby': uid + '-h7' });
      sbox.appendChild(h('h4', { id: uid + '-h7' }, 'Scenarios and comparison'));
      sbox.appendChild(h('div', { class: 'lb-row' }, '<label for="' + uid + '-sn" class="lb-lab">Name</label><input id="' + uid + '-sn" placeholder="e.g. RPW at 10 min" maxlength="40"><button type="button" class="lb-btn" id="' + uid + '-ss">Save scenario</button><button type="button" class="lb-btn" id="' + uid + '-sb">Set current as "before"</button><button type="button" class="lb-btn ghost" id="' + uid + '-rs">Reset to the example</button>'));
      if (!S.storageOk) sbox.appendChild(h('p', { class: 'lb-sub' }, 'Saving is not available in this browser mode. Scenarios last until you leave the page.'));
      var saved = (LB.store.scenarios() || []).filter(function (x) { return x.key === st.key; });
      var rowsC = [];
      function line(label, sc) { var mm = E.metrics(sc.tasks, sc.assign, sc.stations, sc.cycle), vv = E.validate(sc.tasks, sc.assign, sc.stations, sc.cycle); var full = sc.tasks.length > 0 && sc.tasks.every(function (t) { return typeof sc.assign[t.id] === 'number' && sc.assign[t.id] >= 1 && sc.assign[t.id] <= sc.stations; }); return { label: label, m: mm, ok: vv.cycleFeasible, n: sc.stations, full: full }; }
      if (st.baseline) rowsC.push(line('Before', st.baseline));
      rowsC.push(line('Current', st));
      var savedCtl = [];
      saved.forEach(function (sc, i) { rowsC.push(line(sc.name, sc)); });
      var cmp = '<table class="lb-table"><thead><tr><th>Layout</th><th>Stations</th><th>Largest load</th><th>Efficiency</th><th>Total idle</th><th>Smoothness</th><th>Feasible?</th></tr></thead><tbody>' + rowsC.map(function (x) { return '<tr><th scope="row">' + esc(x.label) + '</th><td>' + x.n + '</td><td>' + r2(x.m.maxLoad) + '</td><td>' + (x.m.maxLoad > 0 && x.full ? r2(x.m.efficiency) + '%' : '–') + '</td><td>' + (x.m.maxLoad > 0 && x.full ? r2(x.m.totalIdle) : '–') + '</td><td>' + (x.m.maxLoad > 0 && x.full ? r2(x.m.smoothness) : '–') + '</td><td>' + (x.ok ? '✓ yes' : '✕ no') + '</td></tr>'; }).join('') + '</tbody></table>';
      sbox.appendChild(h('div', { class: 'lb-scroll' }, cmp));
      if (saved.length) sbox.appendChild(h('div', { class: 'lb-row' }, saved.map(function (sc) { var gi = LB.store.scenarios().indexOf(sc); return '<span class="lb-tag">' + esc(sc.name) + ' <button type="button" class="lb-link" data-load="' + gi + '">Load</button> <button type="button" class="lb-link" data-del="' + gi + '" aria-label="Delete scenario ' + esc(sc.name) + '">Delete</button></span>'; }).join(' ')));
      root.appendChild(sbox);

      if (L3) L3.update();
      wire(); if (focusId) { var f = document.getElementById(focusId); if (f && f.focus) { try { f.focus(); } catch (e) {} } }
    }
    S.storageOk = true;

    function wire() {
      var $ = function (s) { return root.querySelector('#' + uid + '-' + s); };
      function numFrom(id, name, allowZero) { var x = parseFloat($(id).value); if (!isFinite(x) || x < 0 || (!allowZero && x === 0)) { say(name + ' must be a number above zero.'); return null; } return x; }
      $('ds').onchange = function () { st = fresh(this.value, opts.start && this.value === opts.ds); render(); say('Dataset loaded.'); };
      $('av').onchange = function () { var x = numFrom('av', 'Available time'); if (x != null) st.avail = x; render(); };
      $('de').onchange = function () { var x = numFrom('de', 'Demand'); if (x != null) st.demand = x; render(); };
      $('cy').onchange = function () { var x = numFrom('cy', 'Cycle time'); if (x != null) st.cycle = x; render(); };
      $('op').onchange = function () { var x = numFrom('op', 'Operators'); if (x != null) st.operators = Math.floor(x); render(); };
      var ut = $('ut'); if (ut) ut.onclick = function () { var t = E.takt(st.avail, st.demand); if (isFinite(t)) { st.cycle = E.round(t, 6); render(); } };
      $('sp').onclick = function () { if (st.stations >= 30) return; st.stations++; render(); say('Station added. There are ' + st.stations + '.'); };
      $('sm').onclick = function () { if (st.stations <= 1) { say('A line needs at least one station.'); return; } var holds = st.tasks.filter(function (t) { return st.assign[t.id] === st.stations; }); if (holds.length) { say('Station ' + st.stations + ' still holds task ' + holds.map(function (t) { return t.id; }).join(', ') + '. Move them first.'); var n = $('sm'); n.setAttribute('title', 'Move tasks out of the last station first'); alert2('Station ' + st.stations + ' still holds task(s) ' + holds.map(function (t) { return t.id; }).join(', ') + '. Move them first.'); return; } st.stations--; render(); say('Station removed.'); };
      function alert2(msg) { var b = root.querySelector('.lb-flash'); if (b) b.remove(); var d = h('p', { class: 'lb-flash', role: 'alert' }, esc(msg)); root.insertBefore(d, root.firstChild); setTimeout(function () { d.remove(); }, 4000); }
      /* task table edits */
      root.querySelectorAll('.lb-table input[data-f]').forEach(function (inp) {
        inp.onchange = function () {
          var i = +inp.dataset.i, f = inp.dataset.f, t = st.tasks[i], old = t.id;
          if (f === 'id') { var nid = inp.value.trim(); if (!nid) { render(); return; } if (nid !== old) { if (st.tasks.some(function (x, k) { return k !== i && x.id === nid; })) { render(); alert2('Task id ' + nid + ' is already in use. Every task needs its own id.'); return; } st.tasks.forEach(function (x) { x.pred = (x.pred || []).map(function (p) { return p === old ? nid : p; }); x.exclude = (x.exclude || []).map(function (p) { return p === old ? nid : p; }); }); if (st.assign[old] != null) { st.assign[nid] = st.assign[old]; delete st.assign[old]; } t.id = nid; if (st.sel === old) st.sel = nid; } }
          else if (f === 'name') t.name = inp.value;
          else if (f === 'time') { var x = parseFloat(inp.value); if (!isFinite(x) || x <= 0) { render(); alert2('Task time must be a number above zero.'); return; } t.time = x; }
          else if (f === 'pred') t.pred = parseList(inp.value);
          else if (f === 'allowed') { var a = parseNums(inp.value); t.allowed = a.length ? a : undefined; }
          else if (f === 'exclude') { var ex = parseList(inp.value); t.exclude = ex.length ? ex : undefined; }
          st.label = null; st.trace = null; render();
        };
      });
      root.querySelectorAll('[data-rm]').forEach(function (b) { b.onclick = function () { var i = +b.dataset.rm, t = st.tasks[i]; var dependents = st.tasks.filter(function (x) { return (x.pred || []).indexOf(t.id) >= 0; }).map(function (x) { return x.id; }); st.tasks.splice(i, 1); delete st.assign[t.id]; st.tasks.forEach(function (x) { x.pred = (x.pred || []).filter(function (p) { return p !== t.id; }); x.exclude = (x.exclude || []).filter(function (p) { return p !== t.id; }); if (!x.exclude.length) delete x.exclude; }); if (st.sel === t.id) st.sel = null; st.label = null; st.trace = null; render(); say('Task ' + t.id + ' removed' + (dependents.length ? ', and removed as a predecessor of ' + dependents.join(', ') : '') + '.'); }; });
      $('addt').onclick = function () { var id = nextId(); st.tasks.push({ id: id, name: 'New task', time: 1, pred: [] }); render(); say('Task ' + id + ' added, unassigned.'); var f = root.querySelector('[data-f="time"][data-i="' + (st.tasks.length - 1) + '"]'); if (f) f.focus(); };
      /* chips: select and drag */
      root.querySelectorAll('.lb-chip').forEach(function (c) {
        c.onclick = function () { st.sel = (st.sel === c.dataset.id) ? null : c.dataset.id; render(); var again = root.querySelector('.lb-chip[data-id="' + c.dataset.id.replace(/"/g, '') + '"]'); if (again) again.focus(); say(st.sel ? 'Task ' + st.sel + ' selected.' : 'Selection cleared.'); };
        c.ondragstart = function (e) { e.dataTransfer.setData('text/plain', c.dataset.id); e.dataTransfer.effectAllowed = 'move'; c.classList.add('drag'); };
        c.ondragend = function () { c.classList.remove('drag'); };
      });
      root.querySelectorAll('.lb-zone').forEach(function (z) {
        z.ondragover = function (e) { e.preventDefault(); z.classList.add('over'); };
        z.ondragleave = function () { z.classList.remove('over'); };
        z.ondrop = function (e) { e.preventDefault(); z.classList.remove('over'); var id = e.dataTransfer.getData('text/plain'); if (id) move(id, +z.dataset.stn || 0); };
        z.onclick = function (e) { if (!st.sel || e.target.closest('.lb-chip')) return; var to = +z.dataset.stn || 0, cur = st.assign[st.sel], now = typeof cur === 'number' && cur >= 1 && cur <= st.stations ? cur : 0; if (to !== now) move(st.sel, to); };
      });
      $('mvb').onclick = function () { if (st.sel) { var id = st.sel; move(id, +$('mv').value); } };
      $('clr').onclick = function () { st.assign = {}; st.label = null; st.trace = null; render(); say('All assignments cleared.'); };
      $('me').onchange = function () { st.method = this.value; };
      $('bal').onclick = function () {
        var key = $('me').value; st.method = key; if (key === 'manual') { say('Manual mode keeps your assignment.'); return; }
        if (!(st.cycle > 0)) { alert2('Set a target cycle time above zero first.'); return; }
        var res = M.run(key, st.tasks, st.cycle, { seed: 1, iterations: 300 });
        if (!res.ok) { st.label = { name: M.NAMES[key], optimal: false, text: 'Could not balance. ' + res.error }; st.trace = null; render(); say('Balancing failed: ' + res.error); return; }
        st.assign = res.assignment; st.stations = Math.max(res.nStations, 1); st.trace = res.trace; var kind = M.KIND[key];
        st.label = { name: M.NAMES[key], optimal: !!res.optimal, text: res.optimal ? 'No layout with fewer stations exists at this cycle time and precedence.' : 'Feasible, ' + res.nStations + ' station(s). A better layout may exist. ' + (kind === 'scheduling-derived' ? 'This rule comes from scheduling and is not an established assembly line balancing method.' : kind === 'search' ? 'Random search proves nothing about optimality.' : '') };
        render(); say(M.NAMES[key] + ' produced ' + res.nStations + ' stations.');
      };
      $('opt').onclick = function () {
        if (!(st.cycle > 0)) { alert2('Set a target cycle time above zero first.'); return; }
        var res = M.optimal(st.tasks, st.cycle); if (!res.ok) { st.label = { name: M.NAMES.optimal, optimal: false, text: res.error }; st.trace = null; render(); return; }
        var cur = E.validate(st.tasks, st.assign, st.stations, st.cycle), usedNow = 0, mm = E.metrics(st.tasks, st.assign, st.stations, st.cycle); mm.loads.forEach(function (l) { if (l > 0) usedNow++; });
        st.label = { name: M.NAMES.optimal, optimal: true, text: 'Proven minimum: ' + res.nStations + ' station(s). Your layout uses ' + usedNow + (cur.cycleFeasible ? ' and is feasible' : ' and is not yet feasible') + (cur.cycleFeasible ? (usedNow === res.nStations ? ': it matches the optimum.' : (usedNow > res.nStations ? ': ' + (usedNow - res.nStations) + ' more than the optimum.' : '.')) : '.') + ' Press Balance with the exact solver to load its layout.' };
        st.trace = res.trace; render();
      };
      $('ss').onclick = function () { var nm = ($('sn').value || '').trim() || 'Scenario ' + (LB.store.scenarios().length + 1); LB.store.saveScenario({ name: nm, key: st.key, tasks: clone(st.tasks), assign: clone(st.assign), stations: st.stations, cycle: st.cycle, unit: st.unit, avail: st.avail, demand: st.demand }); render(); say('Scenario ' + nm + ' saved in this browser.'); };
      $('sb').onclick = function () { st.baseline = { tasks: clone(st.tasks), assign: clone(st.assign), stations: st.stations, cycle: st.cycle }; render(); say('Current layout stored as the before layout.'); };
      $('rs').onclick = function () { st = fresh(st.key, opts.start && st.key === opts.ds); render(); say('Simulator reset.'); };
      root.querySelectorAll('[data-load]').forEach(function (b) { b.onclick = function () { var sc = LB.store.scenarios()[+b.dataset.load]; if (!sc) return; var k = clone(sc); st = Object.assign(fresh(sc.key), { tasks: k.tasks, assign: k.assign, stations: k.stations, cycle: k.cycle, avail: k.avail || st.avail, demand: k.demand || st.demand, unit: k.unit || st.unit }); render(); say('Scenario loaded.'); }; });
      root.querySelectorAll('[data-del]').forEach(function (b) { b.onclick = function () { LB.store.deleteScenario(+b.dataset.del); render(); say('Scenario deleted.'); }; });
    }
    render();
    if (lineHost) { L3 = LB.line3d(lineHost, { st: function () { return st; }, move: move, pick: function (id) { st.sel = st.sel === id ? null : id; render(); } }); L3.update(); }
    el.lbSim = { getState: function () { return st; }, render: render, setState: function (x) { st = x; render(); } };
    return { getState: function () { return st; }, render: render, validate: assignmentValid, metrics: function () { return E.metrics(st.tasks, st.assign, st.stations, st.cycle); }, setState: function (s) { st = s; render(); } };
  };
})(typeof window !== 'undefined' ? window : globalThis);
