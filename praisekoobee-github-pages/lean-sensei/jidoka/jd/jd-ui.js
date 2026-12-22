/* UI part 1: block renderer, calculators, dashboard, level and lesson pages, router. Content and logic live in other files. */
(function (g) {
  var JD = g.JD = g.JD || {};
  var Cc = JD.calc, V = JD.viz, C = JD.content, A = JD.assess, W = JD.widgets, ST = JD.store, U = JD.ui = {};
  var esc = V.esc, r2 = function (x) { return Cc.round(x, 2); };
  function h(tag, attrs, html) { var e = document.createElement(tag); if (attrs) for (var k in attrs) { if (k === 'class') e.className = attrs[k]; else if (attrs[k] !== false && attrs[k] != null) e.setAttribute(k, attrs[k]); } if (html != null) e.innerHTML = html; return e; }
  U.h = h;
  var uidn = 0; function uid(p) { return (p || 'u') + (++uidn); }
  U.uid = uid;
  var ALL = []; (function () { for (var n = 1; n <= 6; n++) C.levels[n].lessons.forEach(function (l) { ALL.push({ level: n, lesson: l }); }); })();
  U.allLessons = ALL;
  function findLesson(id) { for (var i = 0; i < ALL.length; i++) if (ALL[i].lesson.id === id) return i; return -1; }
  function reviewer() { try { return g.sessionStorage.getItem('jd.review') === '1'; } catch (e) { return false; } }
  U.reviewer = reviewer;
  U.isOpen = function (level) { return reviewer() || A.unlocked(ST.get(), level); };
  function fmt(o) { if (o.text) return esc(o.value); if (!isFinite(o.value)) return '–'; var dp = o.dp == null ? 2 : o.dp; var s = (Math.round((o.value + Number.EPSILON) * Math.pow(10, dp)) / Math.pow(10, dp)).toFixed(dp); return s.replace(/\B(?=(\d{3})+(?!\d))/g, function (m, off) { return s.indexOf('.') >= 0 && off > s.indexOf('.') ? m : ','; }); }

  /* ---------- calculators ---------- */
  U.widget = function (id, ov) {
    var w = W[id]; if (!w) return h('p', null, 'Missing calculator ' + esc(id));
    var u = uid('w'), box = h('div', { class: 'calcx jd-calc', role: 'group', 'aria-labelledby': u + '-h' });
    box.appendChild(h('h4', { id: u + '-h' }, 'Calculator · ' + esc(w.title)));
    var grid = h('div', { class: 'cx-grid jd-grid' }); box.appendChild(grid);
    w.inputs.forEach(function (inp) {
      var val = ov && ov[inp.k] != null ? ov[inp.k] : inp.v, f = h('div', { class: 'cx-f' });
      f.innerHTML = '<label for="' + u + inp.k + '">' + esc(inp.label) + (inp.unit ? ' <span class="unit">(' + esc(inp.unit) + ')</span>' : '') + '</label>' + (inp.type === 'list' ? '<input id="' + u + inp.k + '" type="text" inputmode="decimal" value="' + esc(val) + '" autocomplete="off">' : '<input id="' + u + inp.k + '" type="number" step="any" value="' + esc(val) + '" autocomplete="off">');
      grid.appendChild(f);
    });
    var err = h('div', { class: 'jd-err', role: 'alert', 'aria-live': 'assertive' }), out = h('div', { 'aria-live': 'polite' }); box.appendChild(err); box.appendChild(out);
    function vals() { var v = {}; w.inputs.forEach(function (inp) { v[inp.k] = box.querySelector('#' + u + inp.k).value; }); return v; }
    function update() {
      var res; try { res = w.run(vals()); } catch (e) { res = { ok: false, errors: ['Could not calculate: ' + e.message] }; }
      err.innerHTML = ''; out.innerHTML = '';
      if (!res.ok) { err.innerHTML = res.errors.map(function (x) { return '<p>✕ ' + esc(x) + '</p>'; }).join(''); return; }
      if (res.warn) err.innerHTML = '<p>! ' + esc(res.warn) + '</p>';
      out.innerHTML = '<div class="cx-res jd-res">' + res.outs.map(function (o) { return '<div class="cx-kpi"><b>' + fmt(o) + (o.unit && o.unit.length < 4 ? ' ' + esc(o.unit) : '') + '</b><span>' + esc(o.label) + (o.unit && o.unit.length >= 4 ? ' (' + esc(o.unit) + ')' : '') + '</span></div>'; }).join('') + '</div>';
      if (res.note) out.appendChild(h('p', { class: 'cx-note' }, esc(res.note)));
    }
    box.addEventListener('input', update); box.addEventListener('change', update); update();
    return box;
  };

  function table(b) { return '<div class="jd-scroll"><table class="jd-table"><thead><tr>' + b.head.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' + b.rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return i === 0 ? '<th scope="row">' + c + '</th>' : '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }
  U.check = function (b) {
    var u = uid('c'), box = h('div', { class: 'jd-check', role: 'group', 'aria-labelledby': u + 'q' }), done = false;
    box.innerHTML = '<p class="jd-cq" id="' + u + 'q"><b>Knowledge check.</b> ' + esc(b.q) + '</p>';
    var rnd = JD.sim.rng(b.q.length * 31 + 7), order = A.shuffle(b.opts.map(function (_, i) { return i; }), rnd);
    var list = h('div', { class: 'jd-opts', role: 'radiogroup', 'aria-labelledby': u + 'q' }), fb = h('p', { class: 'jd-fb', role: 'status', 'aria-live': 'polite' }); box.appendChild(list); box.appendChild(fb);
    order.forEach(function (oi) { var o = h('button', { type: 'button', class: 'jd-opt', role: 'radio', 'aria-checked': 'false' }, esc(b.opts[oi])); o.onclick = function () { if (done) return; var right = oi === b.ans; list.querySelectorAll('.jd-opt').forEach(function (x) { x.setAttribute('aria-checked', 'false'); }); o.setAttribute('aria-checked', 'true'); o.classList.add(right ? 'right' : 'wrong'); fb.className = 'jd-fb ' + (right ? 'ok' : 'bad'); fb.innerHTML = (right ? '✓ Correct. ' : '✕ Not quite. Try another answer. ') + (right ? esc(b.exp) : ''); if (right) done = true; }; list.appendChild(o); });
    return box;
  };
  U.fig = function (b) {
    var f = h('figure', { class: 'fig' }), a = b.arg || {}, s = '';
    switch (b.kind) {
      case 'house': s = V.house(); break; case 'cycle': s = V.cycle(); break; case 'limits': s = V.limits(a); break; case 'andon': s = V.andon(); break;
      case 'timeline': s = V.timeline(a); break; case 'line': s = V.line(a.names, a); break; case 'escapeCost': s = V.escapeCost(); break; case 'fishbone': s = V.fishbone(a.effect, a.cats); break; case 'tradeoff': s = V.tradeoff(); break;
    }
    f.innerHTML = s; if (b.caption) f.appendChild(h('figcaption', null, esc(b.caption))); return f;
  };
  U.topic = function (b) {
    var el = h('section', { class: 'jd-topic' }), id = uid('tp'); el.setAttribute('aria-labelledby', id);
    el.innerHTML = '<h3 id="' + id + '"><span class="jd-tn">Topic ' + b.n + '</span> ' + esc(b.title) + '</h3><dl><dt>Concept</dt><dd>' + b.concept + '</dd><dt>Practical example</dt><dd>' + b.example + '</dd><dt>Assumptions</dt><dd>' + b.assume.join(' ') + '</dd><dt>Limitations</dt><dd>' + b.limit + '</dd></dl><p class="jd-ex">Interactive exercise</p>';
    el.appendChild(b.ex.t === 'check' ? U.check(b.ex) : U.widget(b.ex.id, b.ex.v)); return el;
  };
  U.renderBlocks = function (blocks, host) {
    blocks.forEach(function (b) {
      var n;
      switch (b.t) {
        case 'p': n = h('p', null, b.x); break; case 'h': n = h('h3', null, esc(b.x)); break;
        case 'ul': n = h('ul', null, b.items.map(function (x) { return '<li>' + x + '</li>'; }).join('')); break;
        case 'ol': n = h('ol', null, b.items.map(function (x) { return '<li>' + x + '</li>'; }).join('')); break;
        case 'note': n = h('div', { class: 'jd-note' }, b.x); break;
        case 'table': n = h('div', null, table(b)); break;
        case 'box': n = h('section', { class: 'jd-box' }, '<h4>' + esc(b.title) + '</h4><ul>' + b.items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'); break;
        case 'worked': n = h('div', { class: 'calc' }, '<h4>Worked example · ' + esc(b.title) + '</h4><ol class="jd-steps">' + b.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol><div class="eq"><b>' + esc(b.result) + '</b></div>'); break;
        case 'src': n = h('section', { class: 'jd-box' }, '<h4>Sources</h4><ul>' + b.items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'); break;
        case 'check': n = U.check(b); break; case 'widget': n = U.widget(b.id, b.v); break; case 'fig': n = U.fig(b); break; case 'topic': n = U.topic(b); break;
        case 'sim': n = h('div', { class: 'jd-simhost' }); (function (node, bb) { setTimeout(function () { JD.simui.mount(node, bb); }, 0); })(n, b); break;
        case 'act': n = U.activity(b.n); break;
        default: n = h('p', null, 'Unknown block ' + esc(b.t));
      }
      host.appendChild(n);
    });
  };

  /* ---------- pages ---------- */
  var main;
  function setTitle(t) { document.title = t + ' | Jidoka | Lean Sensei | Praise Koobee'; }
  function crumbs(list) { return '<nav class="jd-crumbs" aria-label="Breadcrumb">' + list.map(function (c) { return c[1] ? '<a href="' + c[1] + '">' + esc(c[0]) + '</a>' : '<span aria-current="page">' + esc(c[0]) + '</span>'; }).join(' › ') + '</nav>'; }
  U.crumbs = crumbs;
  function lockedPage(level) {
    main.innerHTML = ''; main.appendChild(h('div', { class: 'jd-locked' }, crumbs([['Dashboard', '#/'], ['Level ' + level]]) + '<h2>Level ' + level + ' is locked</h2><p>Pass the Level ' + (level - 1) + ' assessment with at least 80% to unlock it. Your best score so far: <b>' + (ST.get().levels[level - 1] ? r2(ST.get().levels[level - 1].best) + '%' : 'no attempt yet') + '</b>.</p><p><a class="btn btn-solid" href="#/assess/' + (level - 1) + '">Go to the Level ' + (level - 1) + ' assessment</a> <a class="btn btn-ghost" href="#/level/' + (level - 1) + '">Review Level ' + (level - 1) + '</a></p>'));
  }
  U.dashboard = function () {
    setTitle('Training dashboard'); var st = ST.get(), total = ALL.length, comp = ST.completion(total);
    main.innerHTML = ''; var wrap = h('div'); main.appendChild(wrap);
    wrap.appendChild(h('div', null, crumbs([['Lean Sensei', '/lean-sensei/'], ['Jidoka']]) + '<h1 class="jd-h1">Jidoka <em>training and simulator.</em></h1><p class="jd-lead">Six levels, twelve activities, a working line simulator and a capstone. Each level ends with a 20-question assessment, and you need 80% to unlock the next level. Progress is stored in this browser only; there is no account. All example data is fictional.</p>'));
    var cur = 1; for (var n = 1; n <= 6; n++) if (ST.levelPassed(n)) cur = Math.min(6, n + 1);
    var allPassed = [1, 2, 3, 4, 5, 6].every(function (n) { return ST.levelPassed(n); }), passed = [1, 2, 3, 4, 5, 6].filter(ST.levelPassed).length, cap = st.capstone;
    var tiles = [[passed + ' / 6', 'Levels completed'], [allPassed ? 'Capstone' : 'Level ' + cur, 'Current level'], [Object.keys(st.lessons).length + ' / ' + total, 'Lessons completed'], [comp + '%', 'Training complete'], [Object.keys(st.activities).length + ' / 12', 'Activities completed'], [cap ? (cap.passed ? 'Passed ' + r2(cap.best) + '%' : 'Best ' + r2(cap.best) + '%') : (allPassed || reviewer() ? 'Open' : 'Locked'), 'Capstone status']];
    wrap.appendChild(h('div', { class: 'cx-res jd-dash' }, tiles.map(function (t) { return '<div class="cx-kpi"><b>' + t[0] + '</b><span>' + t[1] + '</span></div>'; }).join('')));
    wrap.appendChild(h('p', { class: 'jd-sub' }, 'Training complete = lessons 40% + six passed level assessments 40% + capstone 20%.'));
    if (!ST.available()) wrap.appendChild(h('p', { class: 'jd-flash' }, 'This browser is blocking local storage, so progress will not be saved after you close the page.'));
    var path = '<ol class="jd-path" aria-label="Learning progression">';
    for (var k = 1; k <= 6; k++) { var open = U.isOpen(k), pd = ST.levelPassed(k); path += '<li class="' + (pd ? 'done' : open ? 'open' : 'lock') + '"><a href="#/level/' + k + '"' + (open ? '' : ' aria-disabled="true"') + '><b>' + (pd ? '✓' : open ? k : '🔒') + '</b><span>Level ' + k + '</span><small>' + (pd ? 'Passed ' + r2(st.levels[k].best) + '%' : open ? 'Open' : 'Locked') + '</small></a></li>'; }
    path += '<li class="' + (cap && cap.passed ? 'done' : (allPassed || reviewer()) ? 'open' : 'lock') + '"><a href="#/capstone"><b>' + (cap && cap.passed ? '✓' : (allPassed || reviewer()) ? '★' : '🔒') + '</b><span>Capstone</span><small>' + (cap && cap.passed ? 'Passed' : 'Final') + '</small></a></li></ol>';
    wrap.appendChild(h('div', { class: 'jd-pathwrap' }, path));
    var cards = h('div', { class: 'jd-cards' });
    for (var L = 1; L <= 6; L++) (function (L) {
      var lv = C.levels[L], open = U.isOpen(L), rec = st.levels[L], les = lv.lessons.filter(function (x) { return st.lessons[x.id]; }).length;
      cards.appendChild(h('a', { class: 'jd-card' + (open ? '' : ' locked'), href: '#/level/' + L, 'aria-label': 'Level ' + L + ': ' + lv.title + (open ? '' : ' (locked)') }, '<span class="jd-lvn" style="color:' + lv.color + '">Level ' + L + (open ? '' : ' · locked') + '</span><h3>' + esc(lv.title) + '</h3><p>' + esc(lv.intro) + '</p><div class="jd-meter" aria-hidden="true"><i style="width:' + (les / lv.lessons.length * 100) + '%"></i></div><small>' + les + ' of ' + lv.lessons.length + ' lessons · ' + (rec ? 'best score ' + r2(rec.best) + '%' + (rec.passed ? ' (passed)' : '') : 'assessment not taken') + '</small>'));
    })(L);
    wrap.appendChild(cards);
    var mast = [], need = []; Object.keys(st.mastery).forEach(function (l) { (st.mastery[l].last >= 0.8 ? mast : need).push(l); });
    function lt(id) { var i = findLesson(id); return i < 0 ? id : id + ' ' + ALL[i].lesson.title; }
    wrap.appendChild(h('div', { class: 'jd-two' }, '<section class="jd-box"><h4>Topics mastered (80% or more on the latest attempt)</h4>' + (mast.length ? '<ul>' + mast.sort().map(function (l) { return '<li><a href="#/lesson/' + l + '">' + esc(lt(l)) + '</a></li>'; }).join('') + '</ul>' : '<p class="jd-sub">None yet. Take a level assessment.</p>') + '</section><section class="jd-box"><h4>Topics that need improvement</h4>' + (need.length ? '<ul>' + need.sort().map(function (l) { return '<li><a href="#/lesson/' + l + '">' + esc(lt(l)) + '</a></li>'; }).join('') + '</ul>' : '<p class="jd-sub">Nothing flagged.</p>') + '</section>'));
    wrap.appendChild(h('div', { class: 'jd-row' }, '<a class="btn btn-ghost" href="#/sim">Open the free simulator</a><a class="btn btn-ghost" href="#/activities">All twelve activities</a>'));
    var rv = h('p', { class: 'jd-sub' }); rv.innerHTML = reviewer() ? 'Reviewer mode is on: level gates are skipped. <button type="button" class="jd-link" id="rvoff">Turn it off</button>' : '<button type="button" class="jd-link" id="rvon">Reviewer mode</button> skips the level gates so a site owner can inspect every page. It does not record passes.'; wrap.appendChild(rv);
    if (rv.querySelector('#rvon')) rv.querySelector('#rvon').onclick = function () { try { g.sessionStorage.setItem('jd.review', '1'); } catch (e) {} route(); };
    if (rv.querySelector('#rvoff')) rv.querySelector('#rvoff').onclick = function () { try { g.sessionStorage.removeItem('jd.review'); } catch (e) {} route(); };
    var rs = h('p', { class: 'jd-sub' }, '<button type="button" class="jd-link" id="rst">Reset all progress on this browser</button>'); wrap.appendChild(rs); rs.querySelector('#rst').onclick = function () { if (g.confirm('Delete all saved progress on this browser?')) { ST.reset(); route(); } };
  };
  U.levelPage = function (n) {
    if (!(n >= 1 && n <= 6)) { U.dashboard(); return; }
    if (!U.isOpen(n)) { lockedPage(n); return; }
    var lv = C.levels[n], st = ST.get(); setTitle('Level ' + n + ': ' + lv.title); main.innerHTML = ''; var w = h('div'); main.appendChild(w);
    w.appendChild(h('div', null, crumbs([['Dashboard', '#/'], ['Level ' + n]]) + '<p class="eyebrow">Level ' + n + ' of 6</p><h1 class="jd-h1">' + esc(lv.title) + '</h1><p class="jd-lead">' + esc(lv.intro) + '</p>'));
    w.appendChild(h('section', { class: 'jd-box' }, '<h4>Learning objectives</h4><ul>' + lv.objectives.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ul>'));
    var list = h('ol', { class: 'jd-lessons' }); lv.lessons.forEach(function (l) { list.appendChild(h('li', { class: st.lessons[l.id] ? 'done' : '' }, '<a href="#/lesson/' + l.id + '"><b>' + l.id + '</b> ' + esc(l.title) + '</a>' + (st.lessons[l.id] ? ' <span class="jd-tick" aria-label="completed">✓</span>' : ''))); });
    w.appendChild(h('h2', { class: 'jd-h2' }, 'Lessons')); w.appendChild(list);
    var rec = st.levels[n];
    w.appendChild(h('section', { class: 'jd-box jd-assessbox' }, '<h4>Level ' + n + ' assessment</h4><p>Twenty questions: multiple choice, scenario and numerical. Pass mark ' + A.PASS + '%. Questions and answer positions are shuffled on every attempt. ' + (rec ? 'Attempts: ' + rec.attempts + ', best ' + r2(rec.best) + '%, last ' + r2(rec.last) + '%.' : 'Not attempted yet.') + (rec && rec.passed ? ' <b>Passed.</b>' : '') + '</p><p><a class="btn btn-solid" href="#/assess/' + n + '">' + (rec ? 'Retake the assessment' : 'Take the assessment') + '</a>' + (n < 6 && rec && rec.passed ? ' <a class="btn btn-ghost" href="#/level/' + (n + 1) + '">Go to Level ' + (n + 1) + '</a>' : '') + (n === 6 && rec && rec.passed ? ' <a class="btn btn-ghost" href="#/capstone">Go to the capstone</a>' : '') + '</p>'));
    w.appendChild(h('p', null, '<a href="#/">← Back to the training dashboard</a>'));
  };
  U.lessonPage = function (id) {
    var i = findLesson(id); if (i < 0) { U.dashboard(); return; } var it = ALL[i], n = it.level, l = it.lesson;
    if (!U.isOpen(n)) { lockedPage(n); return; }
    setTitle(l.id + ' ' + l.title); main.innerHTML = ''; var w = h('div'); main.appendChild(w);
    w.appendChild(h('div', null, crumbs([['Dashboard', '#/'], ['Level ' + n, '#/level/' + n], [l.id + ' ' + l.title]]) + '<p class="eyebrow">Level ' + n + ' · Lesson ' + l.id + '</p><h1 class="jd-h1">' + esc(l.title) + '</h1>'));
    var body = h('div', { class: 'jd-prose' }); w.appendChild(body);
    if (l.case) C.cases[l.case].forEach(function (s) { body.appendChild(h('h2', { class: 'jd-h2' }, esc(s.h))); U.renderBlocks(s.blocks, body); }); else U.renderBlocks(l.blocks, body);
    var prev = ALL[i - 1], next = ALL[i + 1], done = ST.isLessonDone(l.id), pager = h('div', { class: 'pager jd-pager' });
    pager.innerHTML = (prev ? '<a href="#/lesson/' + prev.lesson.id + '"><span class="lbl">Previous lesson</span>' + esc(prev.lesson.id + ' ' + prev.lesson.title) + '</a>' : '<span></span>') + '<a href="#/level/' + n + '"><span class="lbl">Back to</span>Level ' + n + ' overview</a><a href="#/"><span class="lbl">Back to</span>Training dashboard</a>' + (next ? (next.level !== n && !U.isOpen(next.level) ? '<a href="#/assess/' + n + '"><span class="lbl">Next</span>Take the Level ' + n + ' assessment to unlock Level ' + next.level + '</a>' : '<a href="#/lesson/' + next.lesson.id + '"><span class="lbl">Next lesson</span>' + esc(next.lesson.id + ' ' + next.lesson.title) + '</a>') : '<a href="#/capstone"><span class="lbl">Next</span>Final capstone</a>');
    var act = h('div', { class: 'jd-row jd-actions' }, '<button type="button" class="jd-btn solid" id="mk">' + (done ? '✓ Lesson marked complete' : 'Mark this lesson complete') + '</button><a class="btn btn-ghost" href="#/assess/' + n + '">Take assessment</a><a class="btn btn-ghost" href="#/level/' + n + '">Review concepts</a>');
    w.appendChild(act); w.appendChild(pager); act.querySelector('#mk').onclick = function () { ST.completeLesson(l.id); this.textContent = '✓ Lesson marked complete'; };
  };
  U.simPage = function () {
    setTitle('Simulator'); main.innerHTML = ''; var w = h('div'); main.appendChild(w);
    w.appendChild(h('div', null, crumbs([['Dashboard', '#/'], ['Simulator']]) + '<h1 class="jd-h1">Jidoka line <em>simulator.</em></h1><p class="jd-lead">Run a six-station line with and without simulated Jidoka controls. All data is simulated. Nothing leaves your browser.</p>'));
    var host = h('div'); w.appendChild(host); JD.simui.mount(host, { id: 'free' });
  };
  U.activitiesPage = function () {
    setTitle('Activities'); main.innerHTML = ''; var w = h('div'); main.appendChild(w), st = ST.get();
    w.appendChild(h('div', null, crumbs([['Dashboard', '#/'], ['Activities']]) + '<h1 class="jd-h1">Twelve <em>activities.</em></h1><p class="jd-lead">Each activity gives instructions, controls, feedback and an explanation. Open any of them here, or find them in the lessons.</p>'));
    var list = h('ol', { class: 'jd-lessons' }); for (var n = 1; n <= 12; n++) list.appendChild(h('li', { class: st.activities[n] ? 'done' : '' }, '<a href="#/activity/' + n + '"><b>' + n + '</b> ' + esc(JD.acts.meta[n]) + '</a>' + (st.activities[n] ? ' <span class="jd-tick" aria-label="completed">✓</span>' : '')));
    w.appendChild(list);
  };
  U.activityPage = function (n) { setTitle('Activity ' + n); main.innerHTML = ''; var w = h('div'); main.appendChild(w); w.appendChild(h('div', null, crumbs([['Dashboard', '#/'], ['Activities', '#/activities'], ['Activity ' + n]]))); w.appendChild(U.activity(n)); };

  function route() {
    var hash = (g.location.hash || '#/').replace(/^#/, ''), parts = hash.split('/').filter(Boolean);
    try { if (!parts.length) U.dashboard(); else if (parts[0] === 'level') U.levelPage(+parts[1]); else if (parts[0] === 'lesson') U.lessonPage(parts[1]); else if (parts[0] === 'assess') U.assessPage(+parts[1]); else if (parts[0] === 'capstone') U.capstonePage(); else if (parts[0] === 'sim') U.simPage(); else if (parts[0] === 'activities') U.activitiesPage(); else if (parts[0] === 'activity') U.activityPage(+parts[1]); else U.dashboard(); }
    catch (e) { main.innerHTML = '<div class="jd-err"><p>Something went wrong while drawing this page: ' + esc(e.message) + '.</p><p><a href="#/">Back to the dashboard</a></p></div>'; if (g.console) console.error(e); }
    g.scrollTo(0, 0); main.setAttribute('tabindex', '-1'); main.focus({ preventScroll: true });
  }
  U.route = route;
  U.start = function (el) { main = el; ST.load(); g.addEventListener('hashchange', route); route(); };
})(typeof window !== 'undefined' ? window : globalThis);
