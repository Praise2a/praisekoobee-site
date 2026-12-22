/* UI part 2: assessments, activities and the capstone. */
(function (g) {
  var LB = g.LB = g.LB || {};
  var E = LB.engine, M = LB.methods, V = LB.viz, D = LB.data, C = LB.content, A = LB.assess, K = LB.capstone, ST = LB.store, U = LB.ui;
  var h = U.h, esc = V.esc, r2 = function (x) { return E.round(x, 2); }, uid = U.uid;
  var main = function () { return document.getElementById('lb-main'); };

  /* ---------- assessments ---------- */
  function sget(k) { try { return JSON.parse(g.sessionStorage.getItem(k)); } catch (e) { return null; } }
  function sset(k, v) { try { g.sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function sdel(k) { try { g.sessionStorage.removeItem(k); } catch (e) {} }
  var TYPE = { mc: 'Multiple choice', scenario: 'Scenario', num: 'Calculation', assign: 'Practical balancing' };

  U.assessPage = function (n) {
    var host = main(); host.innerHTML = '';
    if (!(n >= 1 && n <= 6)) { U.dashboard(); return; }
    if (!U.isOpen(n)) { host.appendChild(h('div', { class: 'lb-locked' }, U.crumbs([['Dashboard', '#/'], ['Assessment']]) + '<h2>This assessment is locked</h2><p>Pass the Level ' + (n - 1) + ' assessment first.</p><p><a class="btn btn-solid" href="#/assess/' + (n - 1) + '">Level ' + (n - 1) + ' assessment</a></p>')); return; }
    document.title = 'Level ' + n + ' assessment | Line Balancing | Praise Koobee';
    var key = 'lb.att.' + n, att = sget(key);
    if (!att) { att = { seed: (Date.now() % 2147483000) + 1, answers: {}, idx: 0, mode: 'q' }; sset(key, att); }
    var prep = A.prepare(n, att.seed), N = prep.length, wrap = h('div'); host.appendChild(wrap);
    function save() { sset(key, att); }
    function answeredCount() { var c = 0; for (var i = 0; i < N; i++) if (isAnswered(i)) c++; return c; }
    function isAnswered(i) { var a = att.answers[i], q = prep[i].q; if (a == null) return false; if (q.type === 'assign') return Object.keys(a).length > 0; return a !== ''; }
    function header(title) {
      var ans = answeredCount();
      return U.crumbs([['Dashboard', '#/'], ['Level ' + n, '#/level/' + n], ['Assessment']]) + '<p class="eyebrow">Level ' + n + ' assessment</p><h1 class="lb-h1">' + esc(A.LEVEL_TITLES[n]) + '</h1>' + (title || '') +
        '<div class="lb-prog" role="progressbar" aria-valuemin="0" aria-valuemax="' + N + '" aria-valuenow="' + ans + '" aria-label="Questions answered"><i style="width:' + (ans / N * 100) + '%"></i></div><p class="lb-sub">' + ans + ' of ' + N + ' answered. Pass mark ' + A.PASS + '%. Numerical answers allow a small tolerance; half credit applies within 5%.</p>';
    }
    function nav() {
      var s = '<div class="lb-qnav" role="navigation" aria-label="Question navigator">'; for (var i = 0; i < N; i++) s += '<button type="button" class="lb-qn' + (isAnswered(i) ? ' a' : '') + (i === att.idx && att.mode === 'q' ? ' cur' : '') + '" data-go="' + i + '" aria-label="Question ' + (i + 1) + (isAnswered(i) ? ', answered' : ', not answered') + '">' + (i + 1) + '</button>'; return s + '</div>';
    }
    function showQ() {
      att.mode = 'q'; save(); var i = att.idx, p = prep[i], q = p.q; wrap.innerHTML = ''; wrap.appendChild(h('div', null, header()));
      wrap.appendChild(h('div', null, nav()));
      var card = h('section', { class: 'lb-qcard', 'aria-labelledby': 'qh' }); card.appendChild(h('p', { class: 'eyebrow' }, 'Question ' + (i + 1) + ' of ' + N + ' · ' + TYPE[q.type]));
      card.appendChild(h('h2', { id: 'qh', class: 'lb-qtext' }, q.q));
      if (q.type === 'mc' || q.type === 'scenario') {
        var list = h('div', { class: 'lb-opts', role: 'radiogroup', 'aria-labelledby': 'qh' });
        p.order.forEach(function (oi, pos) { var b = h('button', { type: 'button', class: 'lb-opt' + (att.answers[i] === pos ? ' picked' : ''), role: 'radio', 'aria-checked': att.answers[i] === pos ? 'true' : 'false' }, esc(q.opts[oi])); b.onclick = function () { att.answers[i] = pos; save(); showQ(); }; list.appendChild(b); });
        card.appendChild(list);
      } else if (q.type === 'num') {
        card.appendChild(h('div', { class: 'cx-f lb-numin' }, '<label for="nin">Your answer (' + esc(q.unit) + ')</label><input id="nin" type="text" inputmode="decimal" autocomplete="off" value="' + esc(att.answers[i] == null ? '' : att.answers[i]) + '">'));
        card.querySelector('#nin').oninput = function () { att.answers[i] = this.value; save(); var qn = wrap.querySelector('[data-go="' + i + '"]'); if (qn) { qn.classList.toggle('a', this.value !== ''); } };
        card.appendChild(h('p', { class: 'lb-sub' }, 'Enter a number. Round to two decimals unless the question says otherwise.'));
      } else {
        var cur = att.answers[i] || {}, maxS = Math.min(q.tasks.length, q.target + 4), opts = '<option value="">Unassigned</option>'; for (var s = 1; s <= maxS; s++) opts += '<option value="' + s + '">Station ' + s + '</option>';
        card.appendChild(h('p', { class: 'lb-sub' }, 'Cycle time ' + q.cycle + ' ' + q.unit + '. Target: ' + q.target + ' stations or fewer. Pick a station for every task. Credit: 100% if feasible within the target, 60% if feasible with more stations, 0% if any rule is broken.'));
        var tb = '<div class="lb-scroll"><table class="lb-table"><thead><tr><th>Task</th><th>Time</th><th>Predecessors</th><th>Station</th></tr></thead><tbody>' + q.tasks.map(function (t) { return '<tr><th scope="row">' + esc(t.id) + (t.name && t.name.indexOf('Task ') !== 0 ? ' <small>' + esc(t.name) + '</small>' : '') + '</th><td>' + t.time + '</td><td>' + (t.pred.join(', ') || '–') + (t.allowed ? ' <small>(station ' + t.allowed.join('/') + ' only)</small>' : '') + '</td><td><select aria-label="Station for task ' + esc(t.id) + '" data-t="' + esc(t.id) + '">' + opts + '</select></td></tr>'; }).join('') + '</tbody></table></div>';
        card.appendChild(h('div', null, tb));
        card.querySelectorAll('select[data-t]').forEach(function (sel) { var v = cur[sel.dataset.t]; if (v) sel.value = String(v); sel.onchange = function () { var a = att.answers[i] || {}; if (this.value) a[this.dataset.t] = +this.value; else delete a[this.dataset.t]; att.answers[i] = a; save(); var qn = wrap.querySelector('[data-go="' + i + '"]'); if (qn) qn.classList.toggle('a', Object.keys(a).length > 0); wrap.querySelector('.lb-sub.cnt') && 0; }; });
        card.appendChild(h('div', { class: 'fig' }, V.precedence(q.tasks, { title: 'Precedence diagram for this question' })));
      }
      wrap.appendChild(card);
      wrap.appendChild(h('div', { class: 'lb-row lb-qctl' }, '<button type="button" class="lb-btn" id="pv"' + (i === 0 ? ' disabled' : '') + '>← Previous</button><button type="button" class="lb-btn" id="nx"' + (i === N - 1 ? ' disabled' : '') + '>Next →</button><button type="button" class="lb-btn solid" id="rv">Review answers</button>'));
      wrap.querySelector('#pv').onclick = function () { att.idx = i - 1; showQ(); }; wrap.querySelector('#nx').onclick = function () { att.idx = i + 1; showQ(); }; wrap.querySelector('#rv').onclick = showReview;
      wire(); var hd = wrap.querySelector('#qh'); if (hd) { hd.setAttribute('tabindex', '-1'); }
    }
    function wire() { wrap.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { att.idx = +b.dataset.go; showQ(); }; }); }
    function showReview() {
      att.mode = 'review'; save(); wrap.innerHTML = ''; wrap.appendChild(h('div', null, header('<h2 class="lb-h2">Review your answers</h2>')));
      var un = []; for (var i = 0; i < N; i++) if (!isAnswered(i)) un.push(i + 1);
      var rows = prep.map(function (p, i) { var a = att.answers[i], shown = '<em>not answered</em>'; if (isAnswered(i)) { if (p.q.type === 'mc' || p.q.type === 'scenario') shown = esc(p.q.opts[p.order[a]]); else if (p.q.type === 'num') shown = esc(a) + ' ' + esc(p.q.unit); else shown = Object.keys(a).length + ' of ' + p.q.tasks.length + ' tasks assigned'; } return '<tr><th scope="row"><button type="button" class="lb-link" data-go="' + i + '">' + (i + 1) + '</button></th><td>' + esc(TYPE[p.q.type]) + '</td><td>' + shown + '</td></tr>'; }).join('');
      wrap.appendChild(h('div', { class: 'lb-scroll' }, '<table class="lb-table"><thead><tr><th>#</th><th>Type</th><th>Your answer</th></tr></thead><tbody>' + rows + '</tbody></table>'));
      if (un.length) wrap.appendChild(h('p', { class: 'lb-flash', role: 'alert' }, 'Unanswered: question ' + un.join(', ') + '. Unanswered questions score zero.'));
      wrap.appendChild(h('div', { class: 'lb-row' }, '<button type="button" class="lb-btn" id="bk">← Back to the questions</button><button type="button" class="lb-btn solid" id="sb">Submit for scoring</button>'));
      wrap.querySelector('#bk').onclick = showQ; wrap.querySelector('#sb').onclick = submit; wire();
    }
    function submit() {
      var answers = prep.map(function (p, i) { return att.answers[i]; }), res = A.score(prep, answers); att.mode = 'result'; att.res = { percent: res.percent }; save();
      if (!reviewerOn()) ST.recordAssessment(n, res); showResult(res, answers);
    }
    function reviewerOn() { try { return g.sessionStorage.getItem('lb.review') === '1'; } catch (e) { return false; } }
    function showResult(res, answers) {
      wrap.innerHTML = ''; var pct = res.percent, rec = ST.get().levels[n];
      wrap.appendChild(h('div', null, U.crumbs([['Dashboard', '#/'], ['Level ' + n, '#/level/' + n], ['Results']]) + '<p class="eyebrow">Level ' + n + ' results</p><h1 class="lb-h1">' + (res.passed ? '✓ Passed' : '✕ Not passed yet') + ': ' + r2(pct) + '%</h1><p class="lb-lead">' + (res.passed ? 'You met the ' + A.PASS + '% requirement.' + (n < 6 ? ' Level ' + (n + 1) + ' is now open.' : ' The capstone is now open.') : 'The pass mark is ' + A.PASS + '%. Review the lessons listed below, then retake. Questions and answer positions will be shuffled.') + (reviewerOn() ? ' <b>Reviewer mode: this result was not recorded.</b>' : '') + '</p>'));
      var weakHtml = res.weak.length ? '<section class="lb-box"><h4>Weak areas and lessons to review</h4><ul>' + res.weak.map(function (l) { var i = ALLidx(l), t = i >= 0 ? U.allLessons[i].lesson.title : l; return '<li><a href="#/lesson/' + l + '">Lesson ' + l + ' ' + esc(t) + '</a> (' + r2(res.per[l].got) + ' of ' + res.per[l].n + ' marks)</li>'; }).join('') + '</ul></section>' : '<section class="lb-box"><h4>Weak areas</h4><p>No lesson was below 80% on this attempt.</p></section>';
      wrap.appendChild(h('div', null, weakHtml));
      var items = prep.map(function (p, i) {
        var q = p.q, r = res.details[i], a = answers[i], st = r.score === 1 ? 'ok' : r.score > 0 ? 'part' : 'bad', mark = r.score === 1 ? '✓ Correct' : r.score > 0 ? '◐ ' + Math.round(r.score * 100) + '% credit' : '✕ Not correct', body = '';
        if (q.type === 'mc' || q.type === 'scenario') body = '<p><b>Your answer:</b> ' + (a == null ? '<em>none</em>' : esc(q.opts[p.order[a]])) + '</p><p><b>Correct answer:</b> ' + esc(q.opts[q.ans]) + '</p><p>' + esc(q.exp) + '</p>';
        else if (q.type === 'num') body = '<p><b>Your answer:</b> ' + (a === '' || a == null ? '<em>none</em>' : esc(a)) + ' ' + esc(q.unit) + '</p><p><b>Correct answer:</b> ' + E.round(q.value, 3) + ' ' + esc(q.unit) + '</p><p><b>Working:</b> ' + esc(q.working) + '</p><p class="lb-sub">' + esc(r.note) + '</p>';
        else body = '<p>' + esc(r.note) + '</p><p>' + esc(q.exp) + '</p>';
        return '<details class="lb-rev ' + st + '"' + (r.score < 1 ? ' open' : '') + '><summary><b>' + (i + 1) + '.</b> ' + mark + ' · ' + esc(q.q.length > 90 ? q.q.slice(0, 88) + '…' : q.q) + '</summary>' + body + '<p class="lb-sub">Lesson ' + q.lesson + '</p></details>';
      }).join('');
      wrap.appendChild(h('section', { class: 'lb-box' }, '<h4>Every question, with explanations</h4>' + items));
      var ctl = h('div', { class: 'lb-row' }, '<button type="button" class="lb-btn solid" id="rt">Retake this assessment</button><a class="btn btn-ghost" href="#/level/' + n + '">Back to Level ' + n + '</a>' + (res.passed ? (n < 6 ? '<a class="btn btn-solid" href="#/level/' + (n + 1) + '">Go to Level ' + (n + 1) + '</a>' : '<a class="btn btn-solid" href="#/capstone">Go to the capstone</a>') : ''));
      wrap.appendChild(ctl); ctl.querySelector('#rt').onclick = function () { sdel(key); U.assessPage(n); g.scrollTo(0, 0); };
    }
    function ALLidx(id) { for (var i = 0; i < U.allLessons.length; i++) if (U.allLessons[i].lesson.id === id) return i; return -1; }
    if (att.mode === 'result') { var answers = prep.map(function (p, i) { return att.answers[i]; }); showResult(A.score(prep, answers), answers); }
    else if (att.mode === 'review') showReview(); else showQ();
  };

  /* ---------- activities ---------- */
  U.activity = function (n) {
    var a = C.activities[n], box = h('section', { class: 'lb-act', 'aria-labelledby': 'act' + n }); var done = !!ST.get().activities[n];
    box.innerHTML = '<h3 id="act' + n + '"><span class="lb-tn">Activity ' + n + '</span> ' + esc(a.title) + (done ? ' <span class="lb-tick" aria-label="completed">✓</span>' : '') + '</h3><p>' + esc(a.body) + '</p>';
    function fb(cls, msg) { var el = box.querySelector('.lb-fb'); if (!el) { el = h('p', { class: 'lb-fb', role: 'status', 'aria-live': 'polite' }); box.appendChild(el); } el.className = 'lb-fb ' + cls; el.innerHTML = msg; }
    function complete() { ST.markActivity(n); var t = box.querySelector('h3 .lb-tick'); if (!t) box.querySelector('h3').insertAdjacentHTML('beforeend', ' <span class="lb-tick" aria-label="completed">✓</span>'); }
    function numAct(label, unit, ans, tol, exp) {
      var u = uid('a'); box.appendChild(h('div', { class: 'cx-f lb-numin' }, '<label for="' + u + '">' + label + ' (' + unit + ')</label><input id="' + u + '" type="text" inputmode="decimal" autocomplete="off">'));
      var b = h('button', { type: 'button', class: 'lb-btn solid' }, 'Check'); box.appendChild(h('div', { class: 'lb-row' })).appendChild(b);
      b.onclick = function () { var v = parseFloat(document.getElementById(u).value); if (!isFinite(v)) { fb('bad', '! Enter a number.'); return; } var s = K.numScore(v, ans, tol); if (s === 1) { fb('ok', '✓ Correct. ' + exp); complete(); } else if (s === 0.5) fb('bad', '◐ Close: within 5% but not within tolerance. Check rounding. ' + exp); else fb('bad', '✕ Not correct. ' + exp); };
    }
    if (n === 1) {
      var loads = [3.2, 4.1, 3.8, 4.6, 3.9, 3.0]; box.appendChild(h('div', { class: 'fig' }, V.bars(loads, { unit: 'min', title: 'Workstation loads' })));
      var u1 = uid('r'), fs = h('fieldset', { class: 'lb-fs' }, '<legend>Which station is the bottleneck?</legend>' + loads.map(function (l, i) { return '<label class="lb-rd"><input type="radio" name="' + u1 + '" value="' + (i + 1) + '"> Station ' + (i + 1) + '</label>'; }).join('')); box.appendChild(fs);
      var b1 = h('button', { type: 'button', class: 'lb-btn solid' }, 'Check'); box.appendChild(h('div', { class: 'lb-row' })).appendChild(b1);
      b1.onclick = function () { var v = document.querySelector('input[name="' + u1 + '"]:checked'); if (!v) { fb('bad', '! Pick a station.'); return; } if (+v.value === 4) { fb('ok', '✓ Station 4 at 4.6 minutes is the largest load, so it sets the pace of the line. Output is limited to 60 / 4.6 = ' + r2(60 / 4.6) + ' units per hour in theory.'); complete(); } else fb('bad', '✕ Station ' + v.value + ' carries ' + loads[+v.value - 1] + ' min. The bottleneck is the station with the largest load, 4.6 min, which is station 4.'); };
    } else if (n === 2) numAct('Takt time', 'min/unit', E.takt(7.5 * 60 - 30, 180), 0.01, 'Net time = 7.5 x 60 - 30 = 420 min. Takt = 420 / 180 = ' + r2(E.takt(420, 180)) + ' min/unit.');
    else if (n === 3) { box.appendChild(h('div', { class: 'lb-scroll' }, '<table class="lb-table"><thead><tr><th>Station</th><th>Task times (min)</th></tr></thead><tbody><tr><th scope="row">S1</th><td>4, 3</td></tr><tr><th scope="row">S2</th><td>5, 2, 2</td></tr><tr><th scope="row">S3</th><td>6, 3</td></tr><tr><th scope="row">S4</th><td>4, 4, 1</td></tr></tbody></table></div>')); numAct('Line efficiency', '%', E.efficiency(34, 4, 9), 0.1, 'Loads are 7, 9, 9, 9, so total work = 34 and the line cycle is 9. Efficiency = 34 / (4 x 9) x 100 = ' + r2(E.efficiency(34, 4, 9)) + '%.'); }
    else if (n === 4) { var hh = h('div'); box.appendChild(hh); LB.sim.mount(hh, { ds: 'caseE', id: 'a4', goal: { stations: 6 }, onGoal: complete }); }
    else if (n === 5) box.appendChild(U.rpwTool());
    else if (n === 6) { box.appendChild(U.compareBlock({ ds: 'gap9' })); box.appendChild(U.check({ q: 'Which result in the table is proven to use the fewest possible stations?', opts: ['Only the exact solver result.', 'The Ranked Positional Weight result.', 'Any result that agrees with two other methods.', 'The result with the highest efficiency among the heuristics.'], ans: 0, exp: 'Only the exact search proves a minimum. The heuristics all gave 5 stations here, and the exact result is 4.' })); var bb = h('button', { type: 'button', class: 'lb-btn' }, 'Mark this activity complete'); bb.onclick = function () { complete(); bb.textContent = '✓ Marked'; }; box.appendChild(h('div', { class: 'lb-row' })).appendChild(bb); }
    else if (n === 7) { var h7 = h('div'); box.appendChild(h7); LB.sim.mount(h7, { ds: 'caseE', start: true, id: 'a7', goal: { effGain: true }, onGoal: complete }); }
    else if (n === 8) { box.appendChild(U.widget('demandchange')); var b8 = h('button', { type: 'button', class: 'lb-btn' }, 'Mark this activity complete'); b8.onclick = function () { complete(); b8.textContent = '✓ Marked'; }; box.appendChild(h('div', { class: 'lb-row' })).appendChild(b8); }
    else if (n === 9) { var msg = h('p', { class: 'lb-fb', role: 'status' }); box.appendChild(U.widget('operators', null, { onRun: function (res) { var rate = res.outs[0].value, ops = res.outs[3].value; if (rate >= 37.5 - 1e-9 && ops <= 8) { msg.className = 'lb-fb ok'; msg.innerHTML = '✓ ' + r2(rate) + ' pieces/h with ' + ops + ' operators. That is the best this cell can do: the saw is machine limited, so more operators would not help.'; complete(); } else { msg.className = 'lb-fb'; msg.innerHTML = 'Goal: at least 37.5 pieces/h using no more than 8 operators. Now: ' + r2(rate) + ' pieces/h with ' + ops + ' operators.'; } } })); box.appendChild(msg); }
    else if (n === 10) { box.appendChild(U.widget('migration')); box.appendChild(U.check({ q: 'You improve station 3 (4.5 min) by 30% and output rises about 12.5%, not 43%. Why?', opts: ['The next-slowest station, 4.0 min, becomes the bottleneck and caps the gain.', 'The improvement was calculated wrongly.', 'Station 3 was not the bottleneck.', 'Takt time changed.'], ans: 0, exp: 'Output is set by the slowest station. After the improvement the largest load is the 4.0 minute station, so output rises by 4.5 / 4.0 - 1 = 12.5%.' })); var b10 = h('button', { type: 'button', class: 'lb-btn' }, 'Mark this activity complete'); b10.onclick = function () { complete(); b10.textContent = '✓ Marked'; }; box.appendChild(h('div', { class: 'lb-row' })).appendChild(b10); }
    else if (n === 11) { var h11 = h('div'); box.appendChild(h11); LB.sim.mount(h11, { ds: 'gap9', id: 'a11', goal: { stations: 4 }, onGoal: complete }); box.appendChild(h('p', { class: 'lb-sub' }, 'Hint: the exact solver proves 4 is possible. Use "Compare with the exact solution" in the simulator, then "Balance" with the exact solver to see one layout.')); }
    else if (n === 12) { var h12 = h('div'); box.appendChild(h12); LB.sim.mount(h12, { ds: 'capstone', id: 'a12', goal: { stations: 9 }, onGoal: function () { } }); var ru = uid('rk'), rl = D.capstone.risks, fs12 = h('fieldset', { class: 'lb-fs' }, '<legend>Justification: which statements are sound reasons for caution? (select all that apply)</legend>' + rl.map(function (x, i) { return '<label class="lb-rd"><input type="checkbox" name="' + ru + '" value="' + i + '"> ' + esc(x.t) + '</label>'; }).join('')); box.appendChild(fs12); var b12 = h('button', { type: 'button', class: 'lb-btn solid' }, 'Check my justification'); box.appendChild(h('div', { class: 'lb-row' })).appendChild(b12); b12.onclick = function () { var picks = Array.prototype.slice.call(document.getElementsByName(ru)).filter(function (x) { return x.checked; }).map(function (x) { return +x.value; }); var good = picks.filter(function (i) { return rl[i].ok; }).length, bad = picks.length - good, total = rl.filter(function (x) { return x.ok; }).length; if (good === total && !bad) { fb('ok', '✓ All five sound statements chosen and no unsound ones.'); complete(); } else fb('bad', 'You chose ' + good + ' of ' + total + ' sound statements and ' + bad + ' unsound one(s). The unsound ones claim a guarantee or remove a risk that the data do not support.'); }; }
    return box;
  };

  /* ---------- capstone ---------- */
  U.capstonePage = function () {
    var host = main(); host.innerHTML = '';
    var open = [1, 2, 3, 4, 5, 6].every(function (k) { return ST.levelPassed(k); }) || (function () { try { return g.sessionStorage.getItem('lb.review') === '1'; } catch (e) { return false; } })();
    if (!open) { host.appendChild(h('div', { class: 'lb-locked' }, U.crumbs([['Dashboard', '#/'], ['Capstone']]) + '<h2>The capstone is locked</h2><p>Pass all six level assessments (80% each) to open it.</p><p><a class="btn btn-solid" href="#/">Back to the dashboard</a></p>')); return; }
    document.title = 'Final capstone | Line Balancing | Praise Koobee';
    var d = D.capstone, base = K.baseline(), wrap = h('div'); host.appendChild(wrap);
    wrap.appendChild(h('div', null, U.crumbs([['Dashboard', '#/'], ['Capstone']]) + '<p class="eyebrow">Final capstone</p><h1 class="lb-h1">' + esc(C.capstone.title) + '</h1><p class="lb-lead">' + esc(C.capstone.scenario) + '</p><div class="lb-note"><strong>Illustrative data.</strong> Everything on this page is fictional.</div>'));
    wrap.appendChild(h('section', { class: 'lb-box' }, '<h4>Scoring</h4><ul><li>Technical calculations: ' + K.WEIGHTS.calc + '%</li><li>Constraint compliance: ' + K.WEIGHTS.constraints + '% (each violated rule costs 20% of this part)</li><li>Balancing solution: ' + K.WEIGHTS.solution + '% (full credit if feasible at the takt with no more stations than operators)</li><li>Performance evaluation: ' + K.WEIGHTS.performance + '% (figures checked against your own layout)</li><li>Engineering justification: ' + K.WEIGHTS.justification + '% (70% from the risk checklist, 30% for a written recommendation of at least 40 words; the written text is not graded for content, you compare it with the model recommendation)</li></ul><p><b>Passing score: ' + K.PASS + '%.</b> Numerical answers allow a small tolerance with half credit within 5%.</p>'));
    wrap.appendChild(h('section', { class: 'lb-box' }, '<h4>The data</h4><p>Net available time ' + d.avail + ' min per shift. Demand ' + d.demand + ' frames per shift. Operators available: ' + d.operators + '. Work in process on the floor now: about ' + d.wipNow + ' frames. The line has ' + d.stations + ' stations today.</p>' + '<div class="lb-scroll"><table class="lb-table"><thead><tr><th>Task</th><th>Description</th><th>Time, min</th><th>Predecessors</th><th>Equipment restriction</th><th>Cannot share a station with</th><th>Current station</th></tr></thead><tbody>' + d.tasks.map(function (t) { return '<tr><th scope="row">' + t.id + '</th><td>' + esc(t.name) + '</td><td>' + t.time + '</td><td>' + (t.pred.join(', ') || '–') + '</td><td>' + (t.allowed ? 'stations ' + t.allowed.join(' or ') : '–') + '</td><td>' + (t.exclude ? 'task ' + t.exclude.join(', ') : (d.tasks.some(function (o) { return (o.exclude || []).indexOf(t.id) >= 0; }) ? 'task ' + d.tasks.filter(function (o) { return (o.exclude || []).indexOf(t.id) >= 0; }).map(function (o) { return o.id; }).join(', ') : '–')) + '</td><td>' + d.start[t.id] + '</td></tr>'; }).join('') + '</tbody></table></div><div class="fig">' + V.precedence(d.tasks, { assignment: d.start, title: 'Precedence diagram with current stations' }) + '</div>'));
    /* Part A */
    var pa = h('section', { class: 'lb-box', 'aria-labelledby': 'capA' }); pa.innerHTML = '<h4 id="capA">Part A. Analyse the current line (calculations)</h4><div class="cx-grid lb-grid">' + [['takt', 'Takt time (min/unit)'], ['twc', 'Total work content (min)'], ['nmin', 'Theoretical minimum stations'], ['bn', 'Bottleneck station number'], ['eff', 'Baseline line efficiency, % (at the largest station load)'], ['idle', 'Baseline total idle time per unit (min, at the largest load)'], ['thr', 'Theoretical frames per shift from the current layout']].map(function (x) { return '<div class="cx-f"><label for="ca-' + x[0] + '">' + x[1] + '</label><input id="ca-' + x[0] + '" type="text" inputmode="decimal" autocomplete="off"></div>'; }).join('') + '</div><p class="lb-sub">Use the table above. The current layout has 8 stations with the tasks listed in the "current station" column.</p>';
    wrap.appendChild(pa);
    /* Part B/C simulator */
    var pb = h('section', { class: 'lb-box', 'aria-labelledby': 'capB' }); pb.innerHTML = '<h4 id="capB">Parts B and C. Build an improved configuration (constraints and solution)</h4><p>The simulator starts from the current layout at a ' + d.cycle + ' minute takt. Move tasks, add stations (up to ' + d.operators + ' operators), and make every check pass. You can use an automatic method as a starting point and then adjust. Weld seams A and B (tasks 4 and 5) can only run at stations 3 and 4. Prime and mask (task 11) is limited to stations 7 to 9 and cannot share a station with grinding (task 6).</p>'; var simHost = h('div'); pb.appendChild(simHost); wrap.appendChild(pb);
    var ctl = LB.sim.mount(simHost, { ds: 'capstone', start: true, id: 'cap' });
    /* Part D */
    var pd = h('section', { class: 'lb-box', 'aria-labelledby': 'capD' }); pd.innerHTML = '<h4 id="capD">Part D. Evaluate your configuration (performance)</h4><div class="cx-grid lb-grid">' + [['eff', 'Improved line efficiency, % (at the largest station load)'], ['idle', 'Improved total idle time per unit (min)'], ['thr', 'Estimated theoretical frames per shift']].map(function (x) { return '<div class="cx-f"><label for="cd-' + x[0] + '">' + x[1] + '</label><input id="cd-' + x[0] + '" type="text" inputmode="decimal" autocomplete="off"></div>'; }).join('') + '</div><p class="lb-sub">Use the figures from the simulator Results panel for your own layout. Theoretical output is not a forecast: it ignores downtime, scrap and starvation.</p>';
    wrap.appendChild(pd);
    /* Part E */
    var pe = h('section', { class: 'lb-box', 'aria-labelledby': 'capE' }); pe.innerHTML = '<h4 id="capE">Part E. Risks, trade-offs and recommendation (justification)</h4><fieldset class="lb-fs"><legend>Which statements are sound reasons for caution in implementing your layout? (select all that apply)</legend>' + d.risks.map(function (x, i) { return '<label class="lb-rd"><input type="checkbox" name="caprisk" value="' + i + '"> ' + esc(x.t) + '</label>'; }).join('') + '</fieldset><div class="cx-f"><label for="captext">Your recommendation to the plant manager: what to change, what it gives, what it risks and what you would check first (at least 40 words)</label><textarea id="captext" rows="6"></textarea></div>';
    wrap.appendChild(pe);
    var sub = h('div', { class: 'lb-row' }, '<button type="button" class="lb-btn solid" id="capsub">Submit the capstone for scoring</button>'); wrap.appendChild(sub);
    var res = h('div', { id: 'capres', 'aria-live': 'polite' }); wrap.appendChild(res);
    function val(id) { return document.getElementById(id).value; }
    sub.querySelector('#capsub').onclick = function () {
      var s = ctl.getState(), picks = Array.prototype.slice.call(document.getElementsByName('caprisk')).filter(function (x) { return x.checked; }).map(function (x) { return +x.value; });
      var out = K.score({ calc: { takt: val('ca-takt'), twc: val('ca-twc'), nmin: val('ca-nmin'), bn: val('ca-bn'), eff: val('ca-eff'), idle: val('ca-idle'), thr: val('ca-thr') }, assign: s.assign, stations: s.stations, perf: { eff: val('cd-eff'), idle: val('cd-idle'), thr: val('cd-thr') }, risks: picks, text: val('captext') });
      var rev = false; try { rev = g.sessionStorage.getItem('lb.review') === '1'; } catch (e) {} if (!rev) ST.recordCapstone({ total: out.total, parts: out.parts });
      showResult(out, rev, val('captext'));
    };
    function showResult(out, rev, text) {
      var mdl = K.model(), parts = [['calc', 'Technical calculations'], ['constraints', 'Constraint compliance'], ['solution', 'Balancing solution'], ['performance', 'Performance evaluation'], ['justification', 'Engineering justification']];
      var html = '<section class="lb-box"><h2 class="lb-h2">' + (out.passed ? '✓ Passed' : '✕ Not passed yet') + ': ' + r2(out.total) + '%</h2>' + (rev ? '<p class="lb-flash">Reviewer mode: not recorded.</p>' : '') + '<div class="lb-scroll"><table class="lb-table"><thead><tr><th>Part</th><th>Weight</th><th>Your score</th><th>Points</th></tr></thead><tbody>' + parts.map(function (p) { return '<tr><th scope="row">' + p[1] + '</th><td>' + K.WEIGHTS[p[0]] + '%</td><td>' + r2(out.parts[p[0]] * 100) + '%</td><td>' + r2(out.parts[p[0]] * K.WEIGHTS[p[0]]) + '</td></tr>'; }).join('') + '</tbody></table></div>';
      html += '<h3>Detailed feedback</h3><ul>';
      html += '<li><b>Constraints.</b> ' + (out.notes.violations.length ? out.notes.violations.map(esc).join(' ') : 'No violations: every task is assigned once, precedence is respected, equipment and zoning rules are met.') + '</li>';
      html += '<li><b>Solution.</b> Your layout uses ' + out.notes.used + ' station(s) with ' + out.notes.over + ' over the ' + d.cycle + ' minute takt. ' + (out.parts.solution === 1 ? 'Feasible and within the nine operators available.' : out.parts.solution === 0.7 ? 'Feasible, but needs more operators than are available.' : out.parts.solution === 0 ? 'A layout with structural violations earns no solution credit.' : 'Some stations are over the takt, so the line would miss demand.') + '</li>';
      html += '<li><b>Justification.</b> ' + out.notes.words + ' words written. The text is not scored for content: read the model recommendation below and compare.</li></ul>';
      html += '<h3>Model solution, step by step</h3><ol class="lb-steps"><li>Takt = ' + d.avail + ' / ' + d.demand + ' = ' + r2(base.takt) + ' min.</li><li>Total work content = ' + r2(base.twc) + ' min.</li><li>Nmin = ceil(' + r2(base.twc) + ' / ' + r2(base.takt) + ') = ' + base.nmin + '.</li><li>Baseline loads: ' + base.metrics.loads.map(function (l, i) { return 'S' + (i + 1) + ' ' + r2(l); }).join(', ') + '. The bottleneck is station ' + base.bottleneck + ' at ' + r2(base.metrics.maxLoad) + ' min.</li><li>Baseline efficiency = ' + r2(base.twc) + ' / (8 x ' + r2(base.metrics.maxLoad) + ') = ' + r2(base.eff) + '%. Total idle = 8 x ' + r2(base.metrics.maxLoad) + ' - ' + r2(base.twc) + ' = ' + r2(base.idle) + ' min per unit.</li><li>Theoretical output = ' + d.avail + ' / ' + r2(base.metrics.maxLoad) + ' = ' + r2(base.throughput) + ' frames against a demand of ' + d.demand + ': a shortfall of ' + r2(d.demand - base.throughput) + ' frames before any losses. This is the cause of the missed demand and the WIP build-up in front of station ' + base.bottleneck + '.</li></ol>';
      html += '</section>';
      res.innerHTML = html;
      var sec = h('section', { class: 'lb-box' }); sec.innerHTML = '<h3>Model configuration (Ranked Positional Weight, a heuristic)</h3><p>RPW gives ' + mdl.stations + ' stations, all within ' + d.cycle + ' min, with every equipment and zoning rule respected. Nmin is ' + base.nmin + ', but a search of every possible 8-station assignment under the same rules finds none that works (this was checked by exhaustive search in the course tests), so ' + mdl.stations + ' is the minimum for these restrictions, and the heuristic result is also the optimum here. That conclusion applies to this dataset only.</p>'; sec.appendChild(U.runBlock({ m: 'rpw', ds: 'capstone' })); res.appendChild(sec);
      var cmp = h('section', { class: 'lb-box' }); cmp.innerHTML = '<h3>Your layout against the baseline and the model</h3><div class="lb-scroll"><table class="lb-table"><thead><tr><th>Measure</th><th>Baseline</th><th>Yours</th><th>Model</th></tr></thead><tbody>' + [['Stations', 8, ctl.getState().stations, mdl.stations], ['Largest load, min', r2(base.metrics.maxLoad), r2(out.metrics.maxLoad), r2(mdl.metrics.maxLoad)], ['Efficiency at largest load, %', r2(base.eff), out.metrics.maxLoad ? r2(out.metrics.efficiency) : '–', r2(mdl.eff)], ['Total idle per unit, min', r2(base.idle), out.metrics.maxLoad ? r2(out.metrics.totalIdle) : '–', r2(mdl.idle)], ['Theoretical frames per shift', r2(base.throughput), out.metrics.maxLoad ? r2(d.avail / out.metrics.maxLoad) : '–', r2(mdl.throughput)]].map(function (x) { return '<tr><th scope="row">' + x[0] + '</th><td>' + x[1] + '</td><td>' + x[2] + '</td><td>' + x[3] + '</td></tr>'; }).join('') + '</tbody></table></div>';
      res.appendChild(cmp);
      res.appendChild(h('section', { class: 'lb-box' }, '<h3>Model recommendation and improvement opportunities</h3><p>Move to the nine-station layout above. It lifts theoretical output from ' + r2(base.throughput) + ' to ' + r2(mdl.throughput) + ' frames per shift against a demand of ' + d.demand + ', so the layout removes the capacity gap on paper. The extra station uses the ninth operator, leaving none as a floater for absence or rework. Check the task times before committing; the weld booth stations are the least flexible; the weld seams cannot move, so any growth in welding time cannot be rebalanced away. Expect output below the theoretical figure because of downtime, scrap and starvation, and keep a small buffer in front of the weld booth until real output is measured. Improvement opportunities beyond rebalancing: shorten the weld seams, move the weld equipment to widen the choice, and add a quality check where it prevents adding value to a bad part. None of these has a cost or saving estimated here, and the capacity gained is not a financial saving until the work is actually released or sold.</p><p class="lb-sub">Your recommendation: ' + (text ? esc(text) : '<em>none written</em>') + '</p>'));
      res.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
