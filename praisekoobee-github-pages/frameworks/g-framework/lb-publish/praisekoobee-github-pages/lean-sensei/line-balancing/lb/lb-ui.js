/* UI: block renderer, calculators, pages and router. Content and logic live in other files. */
(function (g) {
  var LB = g.LB = g.LB || {};
  var E = LB.engine, M = LB.methods, V = LB.viz, D = LB.data, C = LB.content, A = LB.assess, W = LB.widgets, ST = LB.store, U = LB.ui = {};
  var esc = V.esc, r2 = function (x) { return E.round(x, 2); };
  function h(tag, attrs, html) { var e = document.createElement(tag); if (attrs) for (var k in attrs) { if (k === 'class') e.className = attrs[k]; else if (attrs[k] !== false && attrs[k] != null) e.setAttribute(k, attrs[k]); } if (html != null) e.innerHTML = html; return e; }
  U.h = h;
  var uidn = 0; function uid(p) { return (p || 'u') + (++uidn); }
  U.uid = uid;

  var ALL = []; (function () { for (var n = 1; n <= 6; n++) C.levels[n].lessons.forEach(function (l) { ALL.push({ level: n, lesson: l }); }); })();
  U.allLessons = ALL;
  function findLesson(id) { for (var i = 0; i < ALL.length; i++) if (ALL[i].lesson.id === id) return i; return -1; }
  function reviewer() { try { return g.sessionStorage.getItem('lb.review') === '1'; } catch (e) { return false; } }
  U.isOpen = function (level) { return reviewer() || A.unlocked(ST.get(), level); };

  function fmt(o) { if (o.text) return esc(o.value); if (!isFinite(o.value)) return '–'; var dp = o.dp == null ? 2 : o.dp; var s = (Math.round((o.value + Number.EPSILON) * Math.pow(10, dp)) / Math.pow(10, dp)).toFixed(dp); return s.replace(/\B(?=(\d{3})+(?!\d))/g, function (m, off) { return s.indexOf('.') >= 0 && off > s.indexOf('.') ? m : ','; }); }

  /* ---------- calculators ---------- */
  U.widget = function (id, ov, hooks) {
    var w = W[id]; if (!w) return h('p', null, 'Missing calculator ' + esc(id));
    hooks = hooks || {}; var u = uid('w'); var box = h('div', { class: 'calcx lb-calc', role: 'group', 'aria-labelledby': u + '-h' });
    box.appendChild(h('h4', { id: u + '-h' }, 'Calculator · ' + esc(w.title)));
    var grid = h('div', { class: 'cx-grid lb-grid' }); box.appendChild(grid);
    w.inputs.forEach(function (inp) {
      var val = ov && ov[inp.k] != null ? ov[inp.k] : inp.v, f = h('div', { class: 'cx-f' });
      var label = '<label for="' + u + inp.k + '">' + esc(inp.label) + (inp.unit ? ' <span class="unit">(' + esc(inp.unit) + ')</span>' : '') + '</label>';
      if (inp.type === 'select') f.innerHTML = label + '<select id="' + u + inp.k + '">' + inp.options.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === val ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>';
      else if (inp.type === 'list') f.innerHTML = label + '<input id="' + u + inp.k + '" type="text" inputmode="decimal" value="' + esc(val) + '" autocomplete="off">';
      else f.innerHTML = label + '<input id="' + u + inp.k + '" type="number" step="any" value="' + esc(val) + '" autocomplete="off">';
      grid.appendChild(f);
    });
    var err = h('div', { class: 'lb-err', role: 'alert', 'aria-live': 'assertive' }); box.appendChild(err);
    var out = h('div', { 'aria-live': 'polite' }); box.appendChild(out);
    function vals() { var v = {}; w.inputs.forEach(function (inp) { v[inp.k] = document.getElementById(u + inp.k).value; }); return v; }
    function update() {
      var res; try { res = w.run(vals()); } catch (e) { res = { ok: false, errors: ['Could not calculate: ' + e.message] }; }
      err.innerHTML = ''; out.innerHTML = '';
      if (!res.ok) { err.innerHTML = res.errors.map(function (x) { return '<p>✕ ' + esc(x) + '</p>'; }).join(''); return; }
      if (res.warn) err.innerHTML = '<p>! ' + esc(res.warn) + '</p>';
      var cells = res.outs.filter(function (o) { return !o.hide; }).map(function (o) { return '<div class="cx-kpi' + (o.text ? ' txt' : '') + '"><b>' + fmt(o) + '</b><span>' + esc(o.label) + (o.unit ? ' (' + esc(o.unit) + ')' : '') + '</span></div>'; }).join('');
      out.innerHTML = '<div class="cx-res lb-res">' + cells + '</div>';
      if (res.bars) { out.appendChild(h('div', { class: 'fig' }, V.bars(res.bars.loads, { cycle: res.bars.cycle || 0, unit: 'min', title: 'Workload chart for ' + w.title }))); }
      if (res.rateBars) out.appendChild(h('div', { class: 'fig' }, V.rateBars(res.rateBars, { unit: 'pieces/h', title: 'Stage rates' })));
      if (res.note) out.appendChild(h('p', { class: 'cx-note' }, esc(res.note)));
      if (hooks.onRun) hooks.onRun(res, vals());
    }
    box.addEventListener('input', update); box.addEventListener('change', update); update();
    return box;
  };

  /* ---------- run / compare / rpw table ---------- */
  var KIND_LABEL = { established: 'Established assembly-line balancing procedure', 'scheduling-derived': 'Scheduling rule, not an established balancing method', search: 'Search (no optimality proof)', exact: 'Exact method' };
  U.runBlock = function (b) {
    var ds = D[b.ds], res = b.m === 'byOrder' ? M.byOrder(ds.tasks, ds.cycle) : M.run(b.m, ds.tasks, ds.cycle, { seed: 1, iterations: 300 }), box = h('div', { class: 'lb-run' });
    if (!res.ok) { box.innerHTML = '<p class="lb-err">' + esc(res.error) + '</p>'; return box; }
    var m = E.metrics(ds.tasks, res.assignment, res.nStations, ds.cycle), u = ds.unit, name = b.m === 'byOrder' ? 'Tasks in drawing order (baseline)' : M.NAMES[b.m], kind = b.m === 'byOrder' ? 'Baseline layout' : KIND_LABEL[M.KIND[b.m]];
    var head = '<div class="lb-runh"><b>' + esc(name) + '</b><span class="lb-tag">' + esc(kind) + '</span><span class="lb-tag ' + (res.optimal ? 'ok' : 'warn') + '">' + (res.optimal ? '✓ proven minimum number of stations' : '○ heuristic: feasible, not proven optimal') + '</span></div>';
    box.innerHTML = head;
    box.appendChild(h('div', null, V.stations(res.stations, ds.cycle)));
    box.appendChild(h('div', { class: 'lb-two' }, '<div class="fig">' + V.bars(m.loads, { cycle: ds.cycle, unit: u, title: name + ' workloads' }) + '</div><div class="fig">' + V.precedence(ds.tasks, { assignment: res.assignment, title: name + ' assignment' }) + '</div>'));
    box.appendChild(h('div', { class: 'lb-scroll' }, '<table class="lb-table kv"><tbody><tr><th scope="row">Stations used</th><td>' + res.nStations + ' (Nmin = ' + m.nMin + ')</td></tr><tr><th scope="row">Line efficiency at the cycle time ' + ds.cycle + ' ' + u + '</th><td>' + r2(m.efficiencyAtTarget) + '%</td></tr><tr><th scope="row">Line efficiency at the largest load (' + r2(m.maxLoad) + ' ' + u + ')</th><td>' + r2(m.efficiency) + '%</td></tr><tr><th scope="row">Balance delay at the cycle time</th><td>' + r2(100 - m.efficiencyAtTarget) + '%</td></tr><tr><th scope="row">Total idle time at the cycle time</th><td>' + r2(E.totalIdle(res.nStations, ds.cycle, m.totalWork)) + ' ' + u + '</td></tr><tr><th scope="row">Smoothness index</th><td>' + r2(m.smoothness) + ' ' + u + '</td></tr></tbody></table>'));
    if (b.caption) box.appendChild(h('p', { class: 'fig-cap' }, esc(b.caption)));
    box.appendChild(h('details', { class: 'lb-det' }, '<summary>Step by step: why each task was assigned where it was</summary><ol class="lb-trace">' + res.trace.map(function (t) { return '<li>' + esc(t.text) + '</li>'; }).join('') + '</ol>'));
    return box;
  };
  U.compareBlock = function (b) {
    var ds = D[b.ds], rows = ['lcr', 'rpw', 'kw', 'spt', 'lpt', 'trial', 'optimal'].map(function (k) { var res = M.run(k, ds.tasks, ds.cycle, { seed: 1, iterations: 300 }); if (!res.ok) return '<tr><th scope="row">' + esc(M.NAMES[k]) + '</th><td colspan="5">' + esc(res.error) + '</td></tr>'; var m = E.metrics(ds.tasks, res.assignment, res.nStations, ds.cycle); return '<tr><th scope="row">' + esc(M.NAMES[k]) + '</th><td>' + res.nStations + '</td><td>' + m.loads.map(function (l) { return r2(l); }).join(', ') + '</td><td>' + r2(m.efficiencyAtTarget) + '%</td><td>' + r2(m.smoothness) + '</td><td>' + (res.optimal ? '<b>✓ proven minimum</b>' : '○ heuristic, not proven optimal') + '</td></tr>'; }).join('');
    return h('div', { class: 'lb-scroll' }, '<table class="lb-table"><caption>Methods compared on the same data (cycle ' + ds.cycle + ' ' + ds.unit + ', total work ' + r2(E.totalWork(ds.tasks.map(function (t) { return t.time; }))) + ', Nmin ' + E.nMin(E.totalWork(ds.tasks.map(function (t) { return t.time; })), ds.cycle) + ')</caption><thead><tr><th>Method</th><th>Stations</th><th>Station loads</th><th>Efficiency</th><th>Smoothness</th><th>Status</th></tr></thead><tbody>' + rows + '</tbody></table>');
  };
  U.rpwTable = function (b) {
    var ds = D[b.ds], w = E.positionalWeights(ds.tasks), all = E.allSuccessors(ds.tasks);
    var order = ds.tasks.slice().sort(function (a, c) { return w[c.id] - w[a.id] || c.time - a.time || (a.id < c.id ? -1 : 1); }), rank = {}; order.forEach(function (t, i) { rank[t.id] = i + 1; });
    return h('div', { class: 'lb-scroll' }, '<table class="lb-table"><caption>Positional weights (' + ds.unit + ')</caption><thead><tr><th>Task</th><th>Time</th><th>Immediate predecessors</th><th>All following tasks</th><th>Positional weight</th><th>Rank</th></tr></thead><tbody>' + ds.tasks.map(function (t) { var s = all[t.id].slice().sort(); return '<tr><th scope="row">' + esc(t.id) + '</th><td>' + t.time + '</td><td>' + (t.pred.join(', ') || '–') + '</td><td>' + (s.join(', ') || 'none') + '</td><td><b>' + t.time + (s.length ? ' + ' + s.map(function (x) { return D[b.ds].tasks.filter(function (y) { return y.id === x; })[0].time; }).join(' + ') : '') + ' = ' + w[t.id] + '</b></td><td>' + rank[t.id] + '</td></tr>'; }).join('') + '</tbody></table>');
  };
  U.rpwTool = function () {
    var ds = D.ex10, w = E.positionalWeights(ds.tasks), box = h('div', { class: 'calcx lb-calc' }), u = uid('rt');
    box.innerHTML = '<h4>Activity · Apply Ranked Positional Weight</h4><p class="cx-sub">Step 1. Work out the positional weight of each task from the diagram (own time plus the times of every task that follows it), then press Check.</p>';
    var g2 = h('div', { class: 'cx-grid lb-grid' }); ds.tasks.forEach(function (t) { g2.appendChild(h('div', { class: 'cx-f' }, '<label for="' + u + t.id + '">Task ' + t.id + ' (' + t.time + ' min)</label><input id="' + u + t.id + '" type="number" step="any">')); }); box.appendChild(g2);
    var btn = h('button', { type: 'button', class: 'lb-btn solid' }, 'Check weights'), out = h('p', { class: 'cx-note', role: 'status' }); box.appendChild(h('div', { class: 'lb-row' })).appendChild(btn); box.appendChild(out);
    var step2 = h('div', { class: 'lb-step2', hidden: 'hidden' }); box.appendChild(step2);
    btn.onclick = function () { var ok = 0; ds.tasks.forEach(function (t) { var el = document.getElementById(u + t.id), v = parseFloat(el.value), good = isFinite(v) && Math.abs(v - w[t.id]) < 1e-9; el.classList.toggle('good', good); el.classList.toggle('badv', !good); el.setAttribute('aria-invalid', good ? 'false' : 'true'); if (good) ok++; }); out.innerHTML = ok === ds.tasks.length ? '✓ All ten weights are right. Step 2 is below: build the assignment.' : ok + ' of ' + ds.tasks.length + ' correct. Wrong entries are outlined. Add the times of every task that follows, not only the next one.'; if (ok === ds.tasks.length) { step2.hidden = false; if (!step2.firstChild) { step2.appendChild(h('p', { class: 'cx-sub' }, 'Step 2. Rank the tasks by weight (longer task first on a tie) and assign them. Cycle time 10 minutes. Goal: no more than 5 stations. Feedback appears in the Results panel; when the goal is met, the activity is recorded.')); var sm = h('div'); step2.appendChild(sm); LB.sim.mount(sm, { ds: 'ex10', id: u, goal: { stations: 5 }, onGoal: function () { ST.markActivity(5); } }); } } };
    return box;
  };

  /* ---------- block renderer ---------- */
  function table(b) { return '<div class="lb-scroll"><table class="lb-table"><thead><tr>' + b.head.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' + b.rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return i === 0 ? '<th scope="row">' + c + '</th>' : '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }
  U.check = function (b) {
    var u = uid('c'), box = h('div', { class: 'lb-check', role: 'group', 'aria-labelledby': u + 'q' }), done = false;
    box.innerHTML = '<p class="lb-cq" id="' + u + 'q"><b>Knowledge check.</b> ' + b.q + '</p>';
    var order = b.opts.map(function (_, i) { return i; }), rnd = M.rng(b.q.length * 31 + 7); order = A.shuffle(order, rnd);
    var list = h('div', { class: 'lb-opts', role: 'radiogroup', 'aria-labelledby': u + 'q' }); box.appendChild(list); var fb = h('p', { class: 'lb-fb', role: 'status', 'aria-live': 'polite' }); box.appendChild(fb);
    order.forEach(function (oi) { var o = h('button', { type: 'button', class: 'lb-opt', role: 'radio', 'aria-checked': 'false' }, esc(b.opts[oi])); o.onclick = function () { if (done) return; var right = oi === b.ans; list.querySelectorAll('.lb-opt').forEach(function (x) { x.setAttribute('aria-checked', 'false'); }); o.setAttribute('aria-checked', 'true'); o.classList.add(right ? 'right' : 'wrong'); fb.className = 'lb-fb ' + (right ? 'ok' : 'bad'); fb.innerHTML = (right ? '✓ Correct. ' : '✕ Not quite. ') + esc(b.exp); if (right) done = true; }; list.appendChild(o); });
    return box;
  };
  U.fig = function (b) {
    var f = h('figure', { class: 'fig' });
    if (b.kind === 'bars') f.innerHTML = V.bars(b.loads, { cycle: b.cycle, labels: b.labels, unit: 'min', title: b.caption }) + V.legend();
    else if (b.kind === 'prec') f.innerHTML = V.precedence(D[b.ds].tasks, { title: 'Precedence diagram' });
    else if (b.kind === 'rates') f.innerHTML = V.rateBars(b.items, { unit: b.unit, title: b.caption });
    else if (b.kind === 'colstable') { var cols = E.columns(D[b.ds].tasks), by = {}; D[b.ds].tasks.forEach(function (t) { (by[cols[t.id]] = by[cols[t.id]] || []).push(t.id); }); f.innerHTML = '<div class="lb-scroll"><table class="lb-table"><caption>Precedence columns</caption><thead><tr><th>Column</th><th>Tasks</th></tr></thead><tbody>' + Object.keys(by).map(function (k) { return '<tr><th scope="row">' + k + '</th><td>' + by[k].join(', ') + '</td></tr>'; }).join('') + '</tbody></table></div>'; }
    if (b.caption) f.appendChild(h('figcaption', null, esc(b.caption)));
    return f;
  };
  U.methodCard = function (o) {
    function ulx(a) { return '<ul>' + a.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }
    return h('div', { class: 'lb-method' }, '<div class="lb-mh"><h3>' + esc(o.name) + '</h3><span class="lb-tag">' + esc(o.kind) + '</span></div><dl><dt>Definition</dt><dd>' + o.def + '</dd><dt>Objective</dt><dd>' + o.objective + '</dd><dt>Assumptions</dt><dd>' + ulx(o.assume) + '</dd><dt>Required input</dt><dd>' + ulx(o.inputs) + '</dd><dt>Procedure</dt><dd><ol>' + o.steps.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol></dd><dt>Advantages</dt><dd>' + ulx(o.adv) + '</dd><dt>Limitations</dt><dd>' + ulx(o.lim) + '</dd><dt>Appropriate applications</dt><dd>' + ulx(o.apps) + '</dd></dl>');
  };
  U.practice1 = function () {
    var pr = C.practice.level1, box = h('div', { class: 'calcx lb-calc' }), u = uid('pr');
    box.innerHTML = '<h4>Level 1 practice · five stations</h4><p class="cx-sub">Times in minutes: ' + pr.names.map(function (n, i) { return n + ' ' + pr.times[i]; }).join(', ') + '. Answer all four, then check.</p>';
    var form = h('div'); box.appendChild(form);
    pr.qs.forEach(function (q, i) {
      var f = h('fieldset', { class: 'lb-fs' }); f.innerHTML = '<legend>' + esc(q.label) + '</legend>';
      if (q.type === 'pick') pr.names.forEach(function (n) { f.innerHTML += '<label class="lb-rd"><input type="radio" name="' + u + q.k + '" value="' + n + '"> ' + n + ' (' + pr.times[pr.names.indexOf(n)] + ' min)</label>'; });
      else if (q.type === 'multi') pr.names.forEach(function (n) { f.innerHTML += '<label class="lb-rd"><input type="checkbox" name="' + u + q.k + '" value="' + n + '"> ' + n + '</label>'; });
      else q.opts.forEach(function (o, k) { f.innerHTML += '<label class="lb-rd"><input type="radio" name="' + u + q.k + '" value="' + k + '"> ' + esc(o) + '</label>'; });
      f.appendChild(h('p', { class: 'lb-fb', id: u + q.k + 'fb', role: 'status' })); form.appendChild(f);
    });
    var btn = h('button', { type: 'button', class: 'lb-btn solid' }, 'Check my answers'), sum = h('p', { class: 'cx-note', role: 'status' }); box.appendChild(h('div', { class: 'lb-row' })).appendChild(btn); box.appendChild(sum);
    btn.onclick = function () {
      var score = 0;
      pr.qs.forEach(function (q) {
        var els = Array.prototype.slice.call(document.getElementsByName(u + q.k)).filter(function (x) { return x.checked; }).map(function (x) { return x.value; }), ok;
        if (q.type === 'multi') ok = els.length === q.ans.length && q.ans.every(function (a) { return els.indexOf(a) >= 0; }); else ok = els.length === 1 && String(els[0]) === String(q.ans);
        if (ok) score++; var fb = document.getElementById(u + q.k + 'fb'); fb.className = 'lb-fb ' + (ok ? 'ok' : 'bad'); fb.innerHTML = (ok ? '✓ ' : (els.length ? '✕ ' : '! Not answered. ')) + esc(q.exp);
      });
      sum.textContent = score + ' of ' + pr.qs.length + ' correct.' + (score === pr.qs.length ? ' Practice complete.' : ' Read the explanations and try again.'); if (score === pr.qs.length) ST.markPractice('level1');
    };
    return box;
  };
  U.topic = function (b) {
    var el = h('section', { class: 'lb-topic', 'aria-labelledby': uid('tp') }), id = el.getAttribute('aria-labelledby');
    el.innerHTML = '<h3 id="' + id + '"><span class="lb-tn">Topic ' + b.n + '</span> ' + esc(b.title) + '</h3><dl><dt>Concept</dt><dd>' + b.concept + '</dd><dt>Example</dt><dd>' + b.example + '</dd><dt>Assumptions</dt><dd>' + b.assume.join(' ') + '</dd><dt>Operational implications</dt><dd>' + b.impl + '</dd></dl>';
    if (b.extra && b.extra.w) { el.appendChild(h('p', { class: 'lb-ex' }, 'Interactive exercise')); el.appendChild(U.widget(b.extra.w, b.extra.v)); }
    if (b.extra && b.extra.run) { el.appendChild(h('p', { class: 'lb-ex' }, 'Interactive exercise: the balancing result under the restrictions')); el.appendChild(U.runBlock({ m: b.extra.run[0], ds: b.extra.run[1] })); }
    if (!b.extra) el.appendChild(h('p', { class: 'lb-sub' }, 'Work this topic through with the exercises on the neighbouring topics on this page; it has no separate calculator because the idea is a decision, not a number.'));
    return el;
  };
  U.renderBlocks = function (blocks, host) {
    blocks.forEach(function (b) {
      var n;
      switch (b.t) {
        case 'p': n = h('p', null, b.x); break;
        case 'h': n = h('h3', null, b.x); break;
        case 'ul': n = h('ul', null, b.items.map(function (x) { return '<li>' + x + '</li>'; }).join('')); break;
        case 'ol': n = h('ol', null, b.items.map(function (x) { return '<li>' + x + '</li>'; }).join('')); break;
        case 'note': n = h('div', { class: 'lb-note' }, b.x); break;
        case 'table': n = h('div', null, table(b)); break;
        case 'formula': n = h('div', { class: 'calc lb-formula' }, '<h4>' + esc(b.name) + '</h4><code class="eq">' + esc(b.expr) + '</code><table><tbody>' + b.vars.map(function (v) { return '<tr><td>' + esc(v[0]) + '</td><td>' + esc(v[1]) + (v[2] ? ' (' + esc(v[2]) + ')' : '') + '</td></tr>'; }).join('') + '</tbody></table><p class="lb-sub">Units: ' + esc(b.units) + '</p>'); break;
        case 'worked': n = h('div', { class: 'calc' }, '<h4>Worked example · ' + esc(b.title) + '</h4><ol class="lb-steps">' + b.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol><div class="eq"><b>' + esc(b.result) + '</b></div>'); break;
        case 'mistakes': n = h('ul', { class: 'lb-mistakes' }, b.items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('')); break;
        case 'check': n = U.check(b); break;
        case 'widget': n = U.widget(b.id, b.v); break;
        case 'fig': n = U.fig(b); break;
        case 'run': n = U.runBlock(b); break;
        case 'compare': n = U.compareBlock(b); break;
        case 'rpwtable': n = U.rpwTable(b); break;
        case 'rpwtool': n = U.rpwTool(); break;
        case 'method': n = U.methodCard(b.o); break;
        case 'practice': n = U.practice1(); break;
        case 'topic': n = U.topic(b); break;
        case 'sim': n = h('div', { class: 'lb-simhost' }); (function (node, bb) { setTimeout(function () { LB.sim.mount(node, { ds: bb.ds, start: bb.start, id: bb.id }); }, 0); })(n, b); break;
        case 'act': n = LB.ui.activity(b.n); break;
        default: n = h('p', null, 'Unknown block ' + esc(b.t));
      }
      host.appendChild(n);
    });
  };

  /* ---------- pages ---------- */
  var main;
  function setTitle(t) { document.title = t + ' | Line Balancing | Lean Sensei | Praise Koobee'; }
  function crumbs(list) { return '<nav class="lb-crumbs" aria-label="Breadcrumb">' + list.map(function (c, i) { return c[1] ? '<a href="' + c[1] + '">' + esc(c[0]) + '</a>' : '<span aria-current="page">' + esc(c[0]) + '</span>'; }).join(' › ') + '</nav>'; }
  U.crumbs = crumbs;
  function lockedPage(level) {
    main.innerHTML = '';
    main.appendChild(h('div', { class: 'lb-locked' }, crumbs([['Dashboard', '#/'], ['Level ' + level]]) + '<h2>Level ' + level + ' is locked</h2><p>Pass the Level ' + (level - 1) + ' assessment with at least 80% to unlock it. Your best score so far: <b>' + (ST.get().levels[level - 1] ? r2(ST.get().levels[level - 1].best) + '%' : 'no attempt yet') + '</b>.</p><p><a class="btn btn-solid" href="#/assess/' + (level - 1) + '">Go to the Level ' + (level - 1) + ' assessment</a> <a class="btn btn-ghost" href="#/level/' + (level - 1) + '">Review Level ' + (level - 1) + '</a></p>'));
  }
  U.dashboard = function () {
    setTitle('Training dashboard'); var st = ST.get(), total = ALL.length, comp = ST.completion(total);
    main.innerHTML = ''; var wrap = h('div'); main.appendChild(wrap);
    wrap.appendChild(h('div', null, crumbs([['Lean Sensei', '/lean-sensei/'], ['Line Balancing']]) + '<h1 class="lb-h1">Line Balancing <em>training and simulation.</em></h1><p class="lb-lead">Six levels, a working simulator and a capstone. Each level ends with a 20-question assessment. You need 80% to unlock the next level. Progress is stored in this browser only; there is no account.</p>'));
    var cur = 1; for (var n = 1; n <= 6; n++) { if (ST.levelPassed(n)) cur = Math.min(6, n + 1); }
    var allPassed = [1, 2, 3, 4, 5, 6].every(function (n) { return ST.levelPassed(n); });
    var doneLessons = Object.keys(st.lessons).length, passed = [1, 2, 3, 4, 5, 6].filter(ST.levelPassed).length;
    var cap = st.capstone;
    var tiles = [[passed + ' / 6', 'Levels completed'], [allPassed ? 'Capstone' : 'Level ' + cur, 'Current level'], [doneLessons + ' / ' + total, 'Lessons completed'], [comp + '%', 'Training complete'], [cap ? (cap.passed ? 'Passed ' + r2(cap.best) + '%' : 'Attempted, best ' + r2(cap.best) + '%') : (allPassed ? 'Open' : 'Locked'), 'Capstone status']];
    wrap.appendChild(h('div', { class: 'cx-res lb-dash' }, tiles.map(function (t) { return '<div class="cx-kpi"><b>' + t[0] + '</b><span>' + t[1] + '</span></div>'; }).join('')));
    wrap.appendChild(h('p', { class: 'lb-sub' }, 'Training complete = lessons 40% + six passed level assessments 40% + capstone 20%.'));
    if (!ST.available()) wrap.appendChild(h('p', { class: 'lb-flash' }, 'This browser is blocking local storage, so progress will not be saved after you close the page.'));
    /* progression path */
    var path = '<ol class="lb-path" aria-label="Learning progression">';
    for (var k = 1; k <= 6; k++) { var open = U.isOpen(k), pd = ST.levelPassed(k); path += '<li class="' + (pd ? 'done' : open ? 'open' : 'lock') + '"><a href="#/level/' + k + '" ' + (open ? '' : 'aria-disabled="true"') + '><b>' + (pd ? '✓' : open ? k : '🔒') + '</b><span>Level ' + k + '</span><small>' + (pd ? 'Passed ' + r2(st.levels[k].best) + '%' : open ? 'Open' : 'Locked') + '</small></a></li>'; }
    path += '<li class="' + (cap && cap.passed ? 'done' : (allPassed || reviewer()) ? 'open' : 'lock') + '"><a href="#/capstone"><b>' + (cap && cap.passed ? '✓' : (allPassed || reviewer()) ? '★' : '🔒') + '</b><span>Capstone</span><small>' + (cap && cap.passed ? 'Passed' : 'Final') + '</small></a></li></ol>';
    wrap.appendChild(h('div', { class: 'lb-pathwrap' }, path));
    /* level cards */
    var cards = h('div', { class: 'lb-cards' });
    for (var L = 1; L <= 6; L++) (function (L) {
      var lv = C.levels[L], open = U.isOpen(L), rec = st.levels[L], les = lv.lessons.filter(function (x) { return st.lessons[x.id]; }).length;
      var card = h('a', { class: 'lb-card' + (open ? '' : ' locked'), href: '#/level/' + L, 'aria-label': 'Level ' + L + ': ' + lv.title + (open ? '' : ' (locked)') },
        '<span class="lb-lvn" style="color:' + lv.color + '">Level ' + L + (open ? '' : ' · locked') + '</span><h3>' + esc(lv.title) + '</h3><p>' + esc(lv.intro) + '</p><div class="lb-meter" aria-hidden="true"><i style="width:' + (les / lv.lessons.length * 100) + '%"></i></div><small>' + les + ' of ' + lv.lessons.length + ' lessons · ' + (rec ? 'best score ' + r2(rec.best) + '%' + (rec.passed ? ' (passed)' : '') : 'assessment not taken') + '</small>');
      cards.appendChild(card);
    })(L);
    wrap.appendChild(cards);
    /* mastery */
    var mast = [], need = [];
    Object.keys(st.mastery).forEach(function (l) { (st.mastery[l].last >= 0.8 ? mast : need).push(l); });
    function lessonTitle(id) { var i = findLesson(id); return i < 0 ? id : id + ' ' + ALL[i].lesson.title; }
    var mbox = h('div', { class: 'lb-two' }, '<section class="lb-box"><h4>Topics mastered (80% or more on the latest attempt)</h4>' + (mast.length ? '<ul>' + mast.sort().map(function (l) { return '<li><a href="#/lesson/' + l + '">' + esc(lessonTitle(l)) + '</a></li>'; }).join('') + '</ul>' : '<p class="lb-sub">None yet. Take a level assessment.</p>') + '</section><section class="lb-box"><h4>Topics that need improvement</h4>' + (need.length ? '<ul>' + need.sort().map(function (l) { return '<li><a href="#/lesson/' + l + '">' + esc(lessonTitle(l)) + '</a></li>'; }).join('') + '</ul>' : '<p class="lb-sub">Nothing flagged.</p>') + '</section>');
    wrap.appendChild(mbox);
    wrap.appendChild(h('div', { class: 'lb-row' }, '<a class="btn btn-ghost" href="#/sim">Open the free simulator</a>'));
    var rv = h('p', { class: 'lb-sub' }); rv.innerHTML = reviewer() ? 'Reviewer mode is on: level gates are skipped. <button type="button" class="lb-link" id="rvoff">Turn it off</button>' : '<button type="button" class="lb-link" id="rvon">Reviewer mode</button> skips the level gates so a site owner can inspect every page. It does not record passes.'; wrap.appendChild(rv);
    var on = rv.querySelector('#rvon'), off = rv.querySelector('#rvoff');
    if (on) on.onclick = function () { try { g.sessionStorage.setItem('lb.review', '1'); } catch (e) {} route(); }; if (off) off.onclick = function () { try { g.sessionStorage.removeItem('lb.review'); } catch (e) {} route(); };
    wrap.appendChild(h('p', { class: 'lb-sub' }, '<button type="button" class="lb-link" id="rst">Reset all progress on this browser</button>')).querySelector('#rst').onclick = function () { if (g.confirm('Delete all saved progress and scenarios on this browser?')) { ST.reset(); route(); } };
  };
  U.levelPage = function (n) {
    if (!U.isOpen(n)) { lockedPage(n); return; }
    var lv = C.levels[n], st = ST.get(); setTitle('Level ' + n + ': ' + lv.title); main.innerHTML = ''; var w = h('div'); main.appendChild(w);
    w.appendChild(h('div', null, crumbs([['Dashboard', '#/'], ['Level ' + n]]) + '<p class="eyebrow">Level ' + n + ' of 6</p><h1 class="lb-h1">' + esc(lv.title) + '</h1><p class="lb-lead">' + esc(lv.intro) + '</p>'));
    w.appendChild(h('section', { class: 'lb-box' }, '<h4>Learning objectives</h4><ul>' + lv.objectives.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ul>'));
    var list = h('ol', { class: 'lb-lessons' }); lv.lessons.forEach(function (l) { list.appendChild(h('li', { class: st.lessons[l.id] ? 'done' : '' }, '<a href="#/lesson/' + l.id + '"><b>' + l.id + '</b> ' + esc(l.title) + '</a>' + (st.lessons[l.id] ? ' <span class="lb-tick" aria-label="completed">✓</span>' : ''))); });
    w.appendChild(h('h2', { class: 'lb-h2' }, 'Lessons')); w.appendChild(list);
    var rec = st.levels[n];
    w.appendChild(h('section', { class: 'lb-box lb-assessbox' }, '<h4>Level ' + n + ' assessment</h4><p>Twenty questions: multiple choice, numerical, scenario' + (n >= 3 ? ' and practical balancing' : '') + '. Pass mark ' + A.PASS + '%. Questions and answer positions are shuffled on every attempt. ' + (rec ? 'Attempts: ' + rec.attempts + ', best ' + r2(rec.best) + '%, last ' + r2(rec.last) + '%.' : 'Not attempted yet.') + (rec && rec.passed ? ' <b>Passed.</b>' : '') + '</p><p><a class="btn btn-solid" href="#/assess/' + n + '">' + (rec ? 'Retake the assessment' : 'Take the assessment') + '</a>' + (n < 6 && rec && rec.passed ? ' <a class="btn btn-ghost" href="#/level/' + (n + 1) + '">Go to Level ' + (n + 1) + '</a>' : '') + (n === 6 && rec && rec.passed ? ' <a class="btn btn-ghost" href="#/capstone">Go to the capstone</a>' : '') + '</p>'));
    w.appendChild(h('p', null, '<a href="#/">← Back to the training dashboard</a>'));
  };
  U.lessonPage = function (id) {
    var i = findLesson(id); if (i < 0) { U.dashboard(); return; } var it = ALL[i], n = it.level, l = it.lesson;
    if (!U.isOpen(n)) { lockedPage(n); return; }
    setTitle(l.id + ' ' + l.title); main.innerHTML = ''; var w = h('div'); main.appendChild(w);
    w.appendChild(h('div', null, crumbs([['Dashboard', '#/'], ['Level ' + n, '#/level/' + n], [l.id + ' ' + l.title]]) + '<p class="eyebrow">Level ' + n + ' · Lesson ' + l.id + '</p><h1 class="lb-h1">' + esc(l.title) + '</h1>'));
    var body = h('div', { class: 'lb-prose' }); w.appendChild(body);
    if (l.case) { var cs = C.cases[l.case]; cs.sections.forEach(function (s) { body.appendChild(h('h2', { class: 'lb-h2' }, esc(s.h))); U.renderBlocks(s.blocks, body); }); }
    else U.renderBlocks(l.blocks, body);
    var prev = ALL[i - 1], next = ALL[i + 1], done = ST.isLessonDone(l.id);
    var pager = h('div', { class: 'pager lb-pager' });
    pager.innerHTML = (prev ? '<a href="#/lesson/' + prev.lesson.id + '"><span class="lbl">Previous lesson</span>' + esc(prev.lesson.id + ' ' + prev.lesson.title) + '</a>' : '<span></span>') + '<a href="#/level/' + n + '"><span class="lbl">Back to</span>Level ' + n + ' overview</a><a href="#/"><span class="lbl">Back to</span>Training dashboard</a>' + (next ? (next.level !== n && !U.isOpen(next.level) ? '<a href="#/assess/' + n + '"><span class="lbl">Next</span>Take the Level ' + n + ' assessment to unlock Level ' + next.level + '</a>' : '<a href="#/lesson/' + next.lesson.id + '"><span class="lbl">Next lesson</span>' + esc(next.lesson.id + ' ' + next.lesson.title) + '</a>') : '<a href="#/capstone"><span class="lbl">Next</span>Final capstone</a>');
    var act = h('div', { class: 'lb-row lb-actions' }, '<button type="button" class="lb-btn solid" id="mk">' + (done ? '✓ Lesson marked complete' : 'Mark this lesson complete') + '</button><a class="btn btn-ghost" href="#/assess/' + n + '">Take assessment</a><a class="btn btn-ghost" href="#/level/' + n + '">Review concepts</a>');
    w.appendChild(act); w.appendChild(pager);
    act.querySelector('#mk').onclick = function () { ST.completeLesson(l.id); this.textContent = '✓ Lesson marked complete'; };
  };
  U.simPage = function () {
    setTitle('Simulator'); main.innerHTML = ''; var w = h('div'); main.appendChild(w);
    w.appendChild(h('div', null, crumbs([['Dashboard', '#/'], ['Simulator']]) + '<h1 class="lb-h1">Line balancing <em>simulator.</em></h1><p class="lb-lead">Build or load a line, assign tasks to stations and compare layouts. All data is fictional example data. Nothing leaves your browser.</p>'));
    var host = h('div'); w.appendChild(host); LB.sim.mount(host, { ds: 'ex10', id: 'free' });
  };

  /* ---------- router ---------- */
  function route() {
    var hash = (g.location.hash || '#/').replace(/^#/, ''), parts = hash.split('/').filter(Boolean);
    try { if (!parts.length) U.dashboard(); else if (parts[0] === 'level') U.levelPage(+parts[1]); else if (parts[0] === 'lesson') U.lessonPage(parts[1]); else if (parts[0] === 'assess') LB.ui.assessPage(+parts[1]); else if (parts[0] === 'capstone') LB.ui.capstonePage(); else if (parts[0] === 'sim') U.simPage(); else U.dashboard(); }
    catch (e) { main.innerHTML = '<div class="lb-err"><p>Something went wrong while drawing this page: ' + esc(e.message) + '.</p><p><a href="#/">Back to the dashboard</a></p></div>'; if (g.console) console.error(e); }
    g.scrollTo(0, 0); main.setAttribute('tabindex', '-1'); main.focus({ preventScroll: true });
  }
  U.route = route;
  U.start = function (el) { main = el; ST.load(); g.addEventListener('hashchange', route); route(); };
})(typeof window !== 'undefined' ? window : globalThis);
