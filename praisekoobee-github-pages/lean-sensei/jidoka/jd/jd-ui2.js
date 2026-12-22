/* UI part 2: assessments, activities and the capstone. */
(function (g) {
  var JD = g.JD = g.JD || {};
  var V = JD.viz, C = JD.content, A = JD.assess, K = JD.capstone, ST = JD.store, U = JD.ui, Cc = JD.calc, S = JD.sim, M = JD.simui;
  var h = U.h, esc = V.esc, r2 = function (x) { return Cc.round(x, 2); }, uid = U.uid;
  var main = function () { return document.getElementById('jd-main'); };

  /* ---------- assessments ---------- */
  function sget(k) { try { return JSON.parse(g.sessionStorage.getItem(k)); } catch (e) { return null; } }
  function sset(k, v) { try { g.sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function sdel(k) { try { g.sessionStorage.removeItem(k); } catch (e) {} }
  var TYPE = { mc: 'Multiple choice', scenario: 'Scenario', num: 'Calculation' };

  U.assessPage = function (n) {
    var host = main(); host.innerHTML = '';
    if (!(n >= 1 && n <= 6)) { U.dashboard(); return; }
    if (!U.isOpen(n)) { host.appendChild(h('div', { class: 'jd-locked' }, U.crumbs([['Dashboard', '#/'], ['Assessment']]) + '<h2>This assessment is locked</h2><p>Pass the Level ' + (n - 1) + ' assessment first.</p><p><a class="btn btn-solid" href="#/assess/' + (n - 1) + '">Level ' + (n - 1) + ' assessment</a></p>')); return; }
    document.title = 'Level ' + n + ' assessment | Jidoka | Praise Koobee';
    var key = 'jd.att.' + n, att = sget(key);
    if (!att) { att = { seed: (Date.now() % 2147483000) + 1, answers: {}, idx: 0, mode: 'q' }; sset(key, att); }
    var prep = A.prepare(n, att.seed), N = prep.length, wrap = h('div'); host.appendChild(wrap);
    function save() { sset(key, att); }
    function answeredCount() { var c = 0; for (var i = 0; i < N; i++) if (isAnswered(i)) c++; return c; }
    function isAnswered(i) { var a = att.answers[i], q = prep[i].q; if (a == null) return false; return a !== ''; }
    function header(title) {
      var ans = answeredCount();
      return U.crumbs([['Dashboard', '#/'], ['Level ' + n, '#/level/' + n], ['Assessment']]) + '<p class="eyebrow">Level ' + n + ' assessment</p><h1 class="jd-h1">' + esc(A.LEVEL_TITLES[n]) + '</h1>' + (title || '') +
        '<div class="jd-prog" role="progressbar" aria-valuemin="0" aria-valuemax="' + N + '" aria-valuenow="' + ans + '" aria-label="Questions answered"><i style="width:' + (ans / N * 100) + '%"></i></div><p class="jd-sub">' + ans + ' of ' + N + ' answered. Pass mark ' + A.PASS + '%. Numerical answers allow a small tolerance; half credit applies within 5%.</p>';
    }
    function nav() {
      var s = '<div class="jd-qnav" role="navigation" aria-label="Question navigator">'; for (var i = 0; i < N; i++) s += '<button type="button" class="jd-qn' + (isAnswered(i) ? ' a' : '') + (i === att.idx && att.mode === 'q' ? ' cur' : '') + '" data-go="' + i + '" aria-label="Question ' + (i + 1) + (isAnswered(i) ? ', answered' : ', not answered') + '">' + (i + 1) + '</button>'; return s + '</div>';
    }
    function showQ() {
      att.mode = 'q'; save(); var i = att.idx, p = prep[i], q = p.q; wrap.innerHTML = ''; wrap.appendChild(h('div', null, header()));
      wrap.appendChild(h('div', null, nav()));
      var card = h('section', { class: 'jd-qcard', 'aria-labelledby': 'qh' }); card.appendChild(h('p', { class: 'eyebrow' }, 'Question ' + (i + 1) + ' of ' + N + ' · ' + TYPE[q.type]));
      card.appendChild(h('h2', { id: 'qh', class: 'jd-qtext' }, q.q));
      if (q.type === 'mc' || q.type === 'scenario') {
        var list = h('div', { class: 'jd-opts', role: 'radiogroup', 'aria-labelledby': 'qh' });
        p.order.forEach(function (oi, pos) { var b = h('button', { type: 'button', class: 'jd-opt' + (att.answers[i] === pos ? ' picked' : ''), role: 'radio', 'aria-checked': att.answers[i] === pos ? 'true' : 'false' }, esc(q.opts[oi])); b.onclick = function () { att.answers[i] = pos; save(); showQ(); }; list.appendChild(b); });
        card.appendChild(list);
      } else if (q.type === 'num') {
        card.appendChild(h('div', { class: 'cx-f jd-numin' }, '<label for="nin">Your answer (' + esc(q.unit) + ')</label><input id="nin" type="text" inputmode="decimal" autocomplete="off" value="' + esc(att.answers[i] == null ? '' : att.answers[i]) + '">'));
        card.querySelector('#nin').oninput = function () { att.answers[i] = this.value; save(); var qn = wrap.querySelector('[data-go="' + i + '"]'); if (qn) { qn.classList.toggle('a', this.value !== ''); } };
        card.appendChild(h('p', { class: 'jd-sub' }, 'Enter a number. Round to two decimals unless the question says otherwise.'));
      }
      wrap.appendChild(card);
      wrap.appendChild(h('div', { class: 'jd-row jd-qctl' }, '<button type="button" class="jd-btn" id="pv"' + (i === 0 ? ' disabled' : '') + '>← Previous</button><button type="button" class="jd-btn" id="nx"' + (i === N - 1 ? ' disabled' : '') + '>Next →</button><button type="button" class="jd-btn solid" id="rv">Review answers</button>'));
      wrap.querySelector('#pv').onclick = function () { att.idx = i - 1; showQ(); }; wrap.querySelector('#nx').onclick = function () { att.idx = i + 1; showQ(); }; wrap.querySelector('#rv').onclick = showReview;
      wire(); var hd = wrap.querySelector('#qh'); if (hd) { hd.setAttribute('tabindex', '-1'); }
    }
    function wire() { wrap.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { att.idx = +b.dataset.go; showQ(); }; }); }
    function showReview() {
      att.mode = 'review'; save(); wrap.innerHTML = ''; wrap.appendChild(h('div', null, header('<h2 class="jd-h2">Review your answers</h2>')));
      var un = []; for (var i = 0; i < N; i++) if (!isAnswered(i)) un.push(i + 1);
      var rows = prep.map(function (p, i) { var a = att.answers[i], shown = '<em>not answered</em>'; if (isAnswered(i)) { if (p.q.type === 'mc' || p.q.type === 'scenario') shown = esc(p.q.opts[p.order[a]]); else if (p.q.type === 'num') shown = esc(a) + ' ' + esc(p.q.unit); } return '<tr><th scope="row"><button type="button" class="jd-link" data-go="' + i + '">' + (i + 1) + '</button></th><td>' + esc(TYPE[p.q.type]) + '</td><td>' + shown + '</td></tr>'; }).join('');
      wrap.appendChild(h('div', { class: 'jd-scroll' }, '<table class="jd-table"><thead><tr><th>#</th><th>Type</th><th>Your answer</th></tr></thead><tbody>' + rows + '</tbody></table>'));
      if (un.length) wrap.appendChild(h('p', { class: 'jd-flash', role: 'alert' }, 'Unanswered: question ' + un.join(', ') + '. Unanswered questions score zero.'));
      wrap.appendChild(h('div', { class: 'jd-row' }, '<button type="button" class="jd-btn" id="bk">← Back to the questions</button><button type="button" class="jd-btn solid" id="sb">Submit for scoring</button>'));
      wrap.querySelector('#bk').onclick = showQ; wrap.querySelector('#sb').onclick = submit; wire();
    }
    function submit() {
      var answers = prep.map(function (p, i) { return att.answers[i]; }), res = A.score(prep, answers); att.mode = 'result'; att.res = { percent: res.percent }; save();
      if (!reviewerOn()) ST.recordAssessment(n, res); showResult(res, answers);
    }
    function reviewerOn() { try { return g.sessionStorage.getItem('jd.review') === '1'; } catch (e) { return false; } }
    function showResult(res, answers) {
      wrap.innerHTML = ''; var pct = res.percent, rec = ST.get().levels[n];
      wrap.appendChild(h('div', null, U.crumbs([['Dashboard', '#/'], ['Level ' + n, '#/level/' + n], ['Results']]) + '<p class="eyebrow">Level ' + n + ' results</p><h1 class="jd-h1">' + (res.passed ? '✓ Passed' : '✕ Not passed yet') + ': ' + r2(pct) + '%</h1><p class="jd-lead">' + (res.passed ? 'You met the ' + A.PASS + '% requirement.' + (n < 6 ? ' Level ' + (n + 1) + ' is now open.' : ' The capstone is now open.') : 'The pass mark is ' + A.PASS + '%. Review the lessons listed below, then retake. Questions and answer positions will be shuffled.') + (reviewerOn() ? ' <b>Reviewer mode: this result was not recorded.</b>' : '') + '</p>'));
      var weakHtml = res.weak.length ? '<section class="jd-box"><h4>Weak areas and lessons to review</h4><ul>' + res.weak.map(function (l) { var i = ALLidx(l), t = i >= 0 ? U.allLessons[i].lesson.title : l; return '<li><a href="#/lesson/' + l + '">Lesson ' + l + ' ' + esc(t) + '</a> (' + r2(res.per[l].got) + ' of ' + res.per[l].n + ' marks)</li>'; }).join('') + '</ul></section>' : '<section class="jd-box"><h4>Weak areas</h4><p>No lesson was below 80% on this attempt.</p></section>';
      wrap.appendChild(h('div', null, weakHtml));
      var items = prep.map(function (p, i) {
        var q = p.q, r = res.details[i], a = answers[i], st = r.score === 1 ? 'ok' : r.score > 0 ? 'part' : 'bad', mark = r.score === 1 ? '✓ Correct' : r.score > 0 ? '◐ ' + Math.round(r.score * 100) + '% credit' : '✕ Not correct', body = '';
        if (q.type === 'mc' || q.type === 'scenario') body = '<p><b>Your answer:</b> ' + (a == null ? '<em>none</em>' : esc(q.opts[p.order[a]])) + '</p><p><b>Correct answer:</b> ' + esc(q.opts[q.ans]) + '</p><p>' + esc(q.exp) + '</p>';
        else if (q.type === 'num') body = '<p><b>Your answer:</b> ' + (a === '' || a == null ? '<em>none</em>' : esc(a)) + ' ' + esc(q.unit) + '</p><p><b>Correct answer:</b> ' + Cc.round(q.value, 3) + ' ' + esc(q.unit) + '</p><p><b>Working:</b> ' + esc(q.working) + '</p><p class="jd-sub">' + esc(r.note) + '</p>';
        
        return '<details class="jd-rev ' + st + '"' + (r.score < 1 ? ' open' : '') + '><summary><b>' + (i + 1) + '.</b> ' + mark + ' · ' + esc(q.q.length > 90 ? q.q.slice(0, 88) + '…' : q.q) + '</summary>' + body + '<p class="jd-sub">Lesson ' + q.lesson + '</p></details>';
      }).join('');
      wrap.appendChild(h('section', { class: 'jd-box' }, '<h4>Every question, with explanations</h4>' + items));
      var ctl = h('div', { class: 'jd-row' }, '<button type="button" class="jd-btn solid" id="rt">Retake this assessment</button><a class="btn btn-ghost" href="#/level/' + n + '">Back to Level ' + n + '</a>' + (res.passed ? (n < 6 ? '<a class="btn btn-solid" href="#/level/' + (n + 1) + '">Go to Level ' + (n + 1) + '</a>' : '<a class="btn btn-solid" href="#/capstone">Go to the capstone</a>') : ''));
      wrap.appendChild(ctl); ctl.querySelector('#rt').onclick = function () { sdel(key); U.assessPage(n); g.scrollTo(0, 0); };
    }
    function ALLidx(id) { for (var i = 0; i < U.allLessons.length; i++) if (U.allLessons[i].lesson.id === id) return i; return -1; }
    if (att.mode === 'result') { var answers = prep.map(function (p, i) { return att.answers[i]; }); showResult(A.score(prep, answers), answers); }
    else if (att.mode === 'review') showReview(); else showQ();
  };

  /* ---------- activities ---------- */
  var ACT = JD.acts;
  function actDone(n) { ST.markActivity(n); }
  function stepsActivity(n) {
    var a = ACT[n], box = h('div', { class: 'calcx jd-calc jd-act', role: 'group', 'aria-labelledby': 'act' + n }), score = 0, answered = {}, i = 0;
    box.innerHTML = '<h4 id="act' + n + '">Activity ' + n + ' · ' + esc(a.title) + '</h4><p class="cx-sub">' + esc(a.intro) + '</p>';
    var body = h('div'); box.appendChild(body);
    function show() {
      body.innerHTML = '';
      if (i >= a.steps.length) {
        var pct = Math.round(score / a.steps.length * 100), ok = pct >= 80; if (ok) actDone(n);
        body.appendChild(h('div', { class: 'jd-actsum', role: 'status' }, '<p><b>' + score + ' of ' + a.steps.length + ' steps correct (' + pct + '%).</b> ' + (ok ? 'Activity complete and recorded.' : 'Below 80%. Read the explanations and try again.') + '</p><p class="jd-sub">Reinforcement: ' + esc(a.steps.map(function (s) { return s.exp; }).filter(function (x, k) { return !answered[k]; }).slice(0, 3).join(' ') || 'You applied each idea correctly. Try the same decisions in the simulator.') + '</p>'));
        var r = h('button', { type: 'button', class: 'jd-btn' }, 'Try again'); r.onclick = function () { i = 0; score = 0; answered = {}; show(); }; body.appendChild(r); return;
      }
      var s = a.steps[i], u = uid('as'), form = h('fieldset', { class: 'jd-fs' });
      form.innerHTML = '<legend>Step ' + (i + 1) + ' of ' + a.steps.length + ': ' + esc(s.q) + (s.multi ? ' (select all that apply)' : '') + '</legend>';
      s.opts.forEach(function (o, k) { form.innerHTML += '<label class="jd-rd"><input type="' + (s.multi ? 'checkbox' : 'radio') + '" name="' + u + '" value="' + k + '"> ' + esc(o[0]) + '</label>'; });
      var fb = h('div', { class: 'jd-fbx', role: 'status', 'aria-live': 'polite' }), btn = h('button', { type: 'button', class: 'jd-btn solid' }, 'Check my answer');
      body.appendChild(form); body.appendChild(h('div', { class: 'jd-row' })).appendChild(btn); body.appendChild(fb);
      btn.onclick = function () {
        var picked = Array.prototype.slice.call(form.querySelectorAll('input:checked')).map(function (x) { return +x.value; });
        if (!picked.length) { fb.innerHTML = '<p class="jd-fb bad">Choose an answer first.</p>'; return; }
        var right = s.opts.map(function (o, k) { return o[1] ? k : -1; }).filter(function (k) { return k >= 0; }), ok = picked.length === right.length && picked.every(function (k) { return right.indexOf(k) >= 0; });
        if (ok) score++; else answered[i] = 1;
        fb.innerHTML = '<p class="jd-fb ' + (ok ? 'ok' : 'bad') + '">' + (ok ? '✓ Correct.' : '✕ Not quite.') + '</p><ul>' + s.opts.map(function (o, k) { return '<li>' + (o[1] ? '✓ ' : '✕ ') + esc(o[0]) + ': ' + esc(o[2]) + '</li>'; }).join('') + '</ul><p>' + esc(s.exp) + '</p>';
        form.querySelectorAll('input').forEach(function (x) { x.disabled = true; }); btn.disabled = true;
        var nx = h('button', { type: 'button', class: 'jd-btn' }, i + 1 < a.steps.length ? 'Next step' : 'See result'); nx.onclick = function () { i++; show(); }; fb.appendChild(nx); nx.focus();
      };
    }
    show(); return box;
  }
  function act9() {
    var box = h('div', { class: 'calcx jd-calc jd-act' }), s0 = S.defaults(); s0.seed = 4242; s0.rate = 60; s0.occurrence = 1.5;
    box.innerHTML = '<h4>Activity 9 · Compare production with and without Jidoka</h4><p class="cx-sub">Run the same shift (seed 4242, occurrence x1.5, operator checks and error-proofing sensors on) with and without Jidoka controls, then answer questions about what the numbers show.</p>';
    var out = h('div'); var run = h('button', { type: 'button', class: 'jd-btn solid' }, 'Run both simulations'); box.appendChild(h('div', { class: 'jd-row' })).appendChild(run); box.appendChild(out);
    run.onclick = function () {
      var c = S.compare(s0), a = c.A.metrics(), b = c.B.metrics(), u = uid('q');
      var qs = [['Which run let fewer defective units reach the customer?', ['Without Jidoka controls', 'With Jidoka controls', 'They were equal'], a.escaped < b.escaped ? 0 : b.escaped < a.escaped ? 1 : 2], ['Which run had more downtime?', ['Without Jidoka controls', 'With Jidoka controls', 'They were equal'], a.downMin > b.downMin ? 0 : b.downMin > a.downMin ? 1 : 2], ['Which run shipped more good units?', ['Without Jidoka controls', 'With Jidoka controls', 'They were equal'], a.good > b.good ? 0 : b.good > a.good ? 1 : 2], ['Which run wasted more station visits adding value to defective units?', ['Without Jidoka controls', 'With Jidoka controls', 'They were equal'], a.wastedVisits > b.wastedVisits ? 0 : b.wastedVisits > a.wastedVisits ? 1 : 2]];
      out.innerHTML = M.compareTable([{ name: 'Without Jidoka controls', m: a }, { name: 'With Jidoka controls', m: b }]);
      var form = h('div'); qs.forEach(function (q, k) { var f = h('fieldset', { class: 'jd-fs' }); f.innerHTML = '<legend>' + esc(q[0]) + '</legend>' + q[1].map(function (o, j) { return '<label class="jd-rd"><input type="radio" name="' + u + k + '" value="' + j + '"> ' + esc(o) + '</label>'; }).join('') + '<p class="jd-fb" role="status"></p>'; form.appendChild(f); }); out.appendChild(form);
      var chk = h('button', { type: 'button', class: 'jd-btn solid' }, 'Check my answers'), sum = h('p', { class: 'cx-note', role: 'status' }); out.appendChild(chk); out.appendChild(sum);
      chk.onclick = function () { var ok = 0; qs.forEach(function (q, k) { var el = form.querySelector('input[name="' + u + k + '"]:checked'), good = el && +el.value === q[2], fb = form.querySelectorAll('.jd-fb')[k]; if (good) ok++; fb.className = 'jd-fb ' + (good ? 'ok' : 'bad'); fb.textContent = (good ? '✓ ' : '✕ ') + 'Answer from this run: ' + q[1][q[2]] + '.'; }); sum.innerHTML = ok + ' of ' + qs.length + ' correct. ' + esc(M.explain(a, b).slice(0, 3).join(' ')) + ' The answers come from this exact seed. Other seeds and settings can change which run is ahead on good units, so repeat on several seeds before generalising.'; if (ok === qs.length) actDone(9); };
    };
    return box;
  }
  function act10() {
    var d = { volume: 8000, pass: 7560, defUnits: 440, defects: 590, escaped: 18, caught: 422, shipped: 7900, resp: [3, 6, 2, 14, 4, 5], planned: 480, down: 78, ideal: 0.8 };
    var box = h('div', { class: 'calcx jd-calc jd-act' }), u = uid('m');
    var items = [['First-pass yield (%)', 'passed / entered', Cc.fpy(d.pass, d.volume)], ['Defect rate by units (%)', 'defective units / units', Cc.defectRate(d.defUnits, d.volume)], ['Defects per unit (DPU)', 'defect count / units', Cc.dpu(d.defects, d.volume), 3], ['Defect escape share (%)', 'escaped / (escaped + caught)', Cc.escapeRate(d.escaped, d.caught)], ['Mean response time (min)', 'mean of the six events', Cc.meanResponse(d.resp)], ['Availability (%)', '(planned - down) / planned', Cc.availability(d.planned, d.down)]];
    box.innerHTML = '<h4>Activity 10 · Calculate quality performance metrics</h4><p class="cx-sub">Fictional week of data: ' + d.volume + ' units entered, ' + d.pass + ' passed first time, ' + d.defUnits + ' defective units carrying ' + d.defects + ' defects in total, ' + d.escaped + ' defective units escaped and ' + d.caught + ' were caught, response times ' + d.resp.join(', ') + ' minutes, planned time ' + d.planned + ' min with ' + d.down + ' min unplanned downtime. Calculate each measure (two decimals).</p>';
    var g2 = h('div', { class: 'cx-grid jd-grid' }); items.forEach(function (it, k) { g2.appendChild(h('div', { class: 'cx-f' }, '<label for="' + u + k + '">' + esc(it[0]) + '</label><input id="' + u + k + '" type="text" inputmode="decimal" autocomplete="off">')); }); box.appendChild(g2);
    var btn = h('button', { type: 'button', class: 'jd-btn solid' }, 'Check my calculations'), out = h('div', { role: 'status', 'aria-live': 'polite' }); box.appendChild(h('div', { class: 'jd-row' })).appendChild(btn); box.appendChild(out);
    btn.onclick = function () { var ok = 0, rows = ''; items.forEach(function (it, k) { var x = parseFloat(box.querySelector('#' + u + k).value), good = isFinite(x) && Math.abs(x - it[2]) <= Math.max(0.01, Math.abs(it[2]) * 0.003); if (good) ok++; rows += '<li>' + (good ? '✓ ' : '✕ ') + esc(it[0]) + ': ' + Cc.round(it[2], it[3] || 2) + ' (' + esc(it[1]) + ')</li>'; }); out.innerHTML = '<p class="jd-fb ' + (ok === items.length ? 'ok' : 'bad') + '">' + ok + ' of ' + items.length + ' correct.</p><ul>' + rows + '</ul><p>Defective units (' + d.defUnits + ') and defects (' + d.defects + ') are different counts. Defect rate uses units; DPU uses the count.</p>'; if (ok === items.length) actDone(10); };
    return box;
  }
  function act11() {
    var box = h('div', { class: 'calcx jd-calc jd-act' }), levels = [0.2, 0.4, 0.6, 0.8, 1.0];
    box.innerHTML = '<h4>Activity 11 · Evaluate detection-system trade-offs</h4><p class="cx-sub">The simulator runs 20 different seeds at each sensitivity (operator checks, sensors and vision on; stop and verified restart; occurrence x1.5). Averages below are simulated. Choose the sensitivity you would recommend and explain it from the table.</p>';
    var out = h('div'); var run = h('button', { type: 'button', class: 'jd-btn solid' }, 'Run the trade-off study'); box.appendChild(h('div', { class: 'jd-row' })).appendChild(run); box.appendChild(out);
    run.onclick = function () {
      var rows = levels.map(function (sv) { var acc = { good: 0, escaped: 0, fa: 0, down: 0 }; for (var sd = 1; sd <= 20; sd++) { var c = S.defaults(); c.seed = sd * 7919; c.sens = sv; c.occurrence = 1.5; c.methods = { operator: true, sensor: true, vision: true, param: false }; var s2 = S.create(c); s2.run(); var m = s2.metrics(); acc.good += m.good / 20; acc.escaped += m.escaped / 20; acc.fa += m.falseAlarms / 20; acc.down += m.downMin / 20; } return { sv: sv, a: acc }; });
      var bestGood = rows.reduce(function (b, r) { return r.a.good > b.a.good ? r : b; }), lowEsc = rows.reduce(function (b, r) { return r.a.escaped < b.a.escaped ? r : b; }), lowFa = rows.reduce(function (b, r) { return r.a.fa < b.a.fa ? r : b; });
      out.innerHTML = '<div class="jd-scroll"><table class="jd-table"><caption>Average of 20 simulated shifts per setting (teaching data)</caption><thead><tr><th>Sensitivity</th><th>Good units shipped</th><th>Defects escaped</th><th>False alarms</th><th>Downtime (min)</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr><th scope="row">' + r.sv + '</th><td>' + Cc.round(r.a.good, 1) + '</td><td>' + Cc.round(r.a.escaped, 1) + '</td><td>' + Cc.round(r.a.fa, 1) + '</td><td>' + Cc.round(r.a.down, 1) + '</td></tr>'; }).join('') + '</tbody></table></div>';
      var u = uid('t'), qs = [['At which sensitivity were good units shipped highest?', bestGood.sv], ['At which sensitivity were escapes lowest?', lowEsc.sv], ['At which sensitivity were false alarms lowest?', lowFa.sv]], form = h('div');
      qs.forEach(function (q, k) { var f = h('fieldset', { class: 'jd-fs' }); f.innerHTML = '<legend>' + esc(q[0]) + '</legend>' + levels.map(function (l) { return '<label class="jd-rd"><input type="radio" name="' + u + k + '" value="' + l + '"> ' + l + '</label>'; }).join('') + '<p class="jd-fb" role="status"></p>'; form.appendChild(f); }); out.appendChild(form);
      var chk = h('button', { type: 'button', class: 'jd-btn solid' }, 'Check my answers'), sum = h('p', { class: 'cx-note', role: 'status' }); out.appendChild(chk); out.appendChild(sum);
      chk.onclick = function () { var ok = 0; qs.forEach(function (q, k) { var el = form.querySelector('input[name="' + u + k + '"]:checked'), good = el && +el.value === q[1]; if (good) ok++; var fb = form.querySelectorAll('.jd-fb')[k]; fb.className = 'jd-fb ' + (good ? 'ok' : 'bad'); fb.textContent = (good ? '✓ ' : '✕ ') + 'From the table: ' + q[1] + '.'; }); sum.textContent = ok + ' of 3 correct. Notice that no single setting wins on every column. The right setting depends on what an escape costs compared with a false-alarm stop, so put costs on both before you recommend one.'; if (ok === 3) actDone(11); };
    };
    return box;
  }
  U.activity = function (n) { if (ACT[n]) return stepsActivity(n); if (n === 9) return act9(); if (n === 10) return act10(); if (n === 11) return act11(); return h('p', null, 'Unknown activity ' + n); };

  /* ---------- capstone ---------- */
  U.capstonePage = function () {
    var host = main(); host.innerHTML = ''; var all = [1, 2, 3, 4, 5, 6].every(function (n) { return ST.levelPassed(n); });
    if (!all && !U.reviewer()) { host.appendChild(h('div', { class: 'jd-locked' }, U.crumbs([['Dashboard', '#/'], ['Capstone']]) + '<h2>The capstone is locked</h2><p>Pass all six level assessments (80% each) to open it.</p><p><a class="btn btn-solid" href="#/">Back to the dashboard</a></p>')); return; }
    document.title = 'Capstone | Jidoka | Lean Sensei | Praise Koobee'; var D = K.data, wrap = h('div'), key = 'jd.cap', ans = {}; host.appendChild(wrap); try { ans = JSON.parse(g.sessionStorage.getItem(key) || '{}'); } catch (e) {}
    function save() { try { g.sessionStorage.setItem(key, JSON.stringify(ans)); } catch (e) {} }
    wrap.appendChild(h('div', null, U.crumbs([['Dashboard', '#/'], ['Capstone']]) + '<p class="eyebrow">Final capstone</p><h1 class="jd-h1">Steel facility: recurring abnormalities.</h1><p class="jd-lead">Analyse the data, find the causes, design the countermeasures and justify a recommendation. Five parts, 20% each. Pass mark ' + K.PASS + '%. The data are fictional.</p>'));
    wrap.appendChild(h('div', { class: 'jd-note' }, esc(D.note)));
    wrap.appendChild(h('section', { class: 'jd-box' }, '<h4>The situation</h4><ul>' + D.process.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'));
    wrap.appendChild(h('div', { class: 'jd-two' }, '<div class="fig">' + V.pareto(D.types.map(function (t) { return [t[0].split(' ')[0], t[1]]; }), { title: 'Defective units by type (fictional)', caption: 'Defective units by type, four weeks' }) + '</div><div class="jd-scroll"><table class="jd-table"><caption>Dataset (fictional)</caption><tbody><tr><th scope="row">Units entered</th><td>' + D.volume + '</td></tr><tr><th scope="row">Defective units</th><td>' + D.defectiveMade + '</td></tr>' + D.detection.map(function (x) { return '<tr><th scope="row">' + esc(x[0]) + '</th><td>' + x[1] + '</td></tr>'; }).join('') + '<tr><th scope="row">Reworked / scrapped / escaped (claims)</th><td>' + D.dispositions.reworked + ' / ' + D.dispositions.scrapped + ' / ' + D.dispositions.escapedClaims + '</td></tr><tr><th scope="row">Andon events / repeats</th><td>' + D.andonEvents + ' / ' + D.repeatEvents + '</td></tr><tr><th scope="row">Response times, 12 sampled events (min)</th><td>' + D.andonResponse.join(', ') + '</td></tr><tr><th scope="row">Planned minutes / planned downtime</th><td>' + D.downtime.planned + ' / ' + D.downtime.plannedDown + '</td></tr><tr><th scope="row">Unplanned: quality / equipment / other (min)</th><td>' + D.downtime.quality + ' / ' + D.downtime.equipment + ' / ' + D.downtime.other + '</td></tr><tr><th scope="row">Scrap cost, salvage, rework cost, warranty per escape, extra inspection ($)</th><td>' + [D.costs.scrapCost, D.costs.salvage, D.costs.reworkCost, D.costs.warrantyEach, D.costs.extraInspection].join(', ') + '</td></tr><tr><th scope="row">One containment: found / escaped / inspected</th><td>' + D.contained.found + ' / ' + D.contained.escaped + ' / ' + D.contained.inspected + '</td></tr></tbody></table></div>'));
    var form = h('form', { onsubmit: 'return false' }); wrap.appendChild(form);
    [1, 2, 3, 4, 5].forEach(function (pt) {
      var fs = h('section', { class: 'jd-box' }); fs.innerHTML = '<h4>Part ' + pt + ' · ' + esc(K.PARTS[pt]) + ' (' + K.WEIGHTS[pt] + '%)</h4>';
      K.items.filter(function (it) { return it.part === pt; }).forEach(function (it) {
        var f = h('fieldset', { class: 'jd-fs' }); f.innerHTML = '<legend>' + esc(it.q) + (it.type === 'multi' ? ' (select all that apply)' : '') + '</legend>';
        if (it.type === 'num') { f.innerHTML += '<div class="cx-f"><label for="cap' + it.id + '">Your answer (' + esc(it.unit) + ')</label><input id="cap' + it.id + '" type="text" inputmode="decimal" autocomplete="off" value="' + esc(ans[it.id] == null ? '' : ans[it.id]) + '"></div>'; }
        else it.opts.forEach(function (o, k) { var on = it.type === 'multi' ? (ans[it.id] || []).indexOf(k) >= 0 : ans[it.id] === k; f.innerHTML += '<label class="jd-rd"><input type="' + (it.type === 'multi' ? 'checkbox' : 'radio') + '" name="cap' + it.id + '" value="' + k + '"' + (on ? ' checked' : '') + '> ' + esc(o.t) + '</label>'; });
        f.addEventListener('input', function () { if (it.type === 'num') ans[it.id] = f.querySelector('input').value; else { var p = Array.prototype.slice.call(f.querySelectorAll('input:checked')).map(function (x) { return +x.value; }); ans[it.id] = it.type === 'multi' ? p : p[0]; } save(); });
        fs.appendChild(f);
      }); form.appendChild(fs);
    });
    var sub = h('button', { type: 'button', class: 'jd-btn solid' }, 'Submit for scoring'), res = h('div', { role: 'status', 'aria-live': 'polite' }); form.appendChild(h('div', { class: 'jd-row' })).appendChild(sub); wrap.appendChild(res);
    sub.onclick = function () {
      var r = K.score(ans); if (!U.reviewer()) ST.recordCapstone({ total: r.total, parts: r.parts }); var rows = '', det = '';
      Object.keys(K.PARTS).forEach(function (k) { var p = r.parts[k]; rows += '<tr><th scope="row">' + esc(K.PARTS[k]) + '</th><td>' + K.WEIGHTS[k] + '%</td><td>' + Cc.round(p.points, 1) + '</td><td>' + (p.pct >= 80 ? 'Meets the standard' : esc(K.recommend[k])) + '</td></tr>'; });
      K.items.forEach(function (it) { var d = r.details[it.id], right = it.type === 'num' ? Cc.round(it.value, 2) + ' ' + it.unit : it.opts.filter(function (o) { return o.ok; }).map(function (o) { return o.t; }).join('; '); det += '<details class="jd-rev ' + (d.frac === 1 ? 'ok' : d.frac > 0 ? 'part' : 'bad') + '"' + (d.frac < 1 ? ' open' : '') + '><summary>' + (d.frac === 1 ? '✓' : d.frac > 0 ? '◐' : '✕') + ' Part ' + it.part + ': ' + esc(it.q.length > 90 ? it.q.slice(0, 88) + '…' : it.q) + '</summary><p><b>Model answer:</b> ' + esc(right) + '</p><p>' + esc(it.exp) + '</p><p class="jd-sub">' + esc(d.note) + '</p></details>'; });
      res.innerHTML = '<section class="jd-box"><h4>Result</h4><h2 class="jd-h2">' + (r.passed ? '✓ Passed' : '✕ Not passed yet') + ': ' + Cc.round(r.total, 1) + '%' + (U.reviewer() ? ' (reviewer mode: not recorded)' : '') + '</h2><div class="jd-scroll"><table class="jd-table"><caption>Rubric and score by part</caption><thead><tr><th>Part</th><th>Weight</th><th>Points earned</th><th>Feedback and improvement</th></tr></thead><tbody>' + rows + '</tbody></table></div></section><section class="jd-box"><h4>Model solution, with working</h4>' + det + '</section>';
      res.scrollIntoView && res.scrollIntoView({ block: 'start' });
    };
    wrap.appendChild(h('p', { class: 'jd-sub' }, '<button type="button" class="jd-link" id="capclr">Clear my answers and start again</button>')).querySelector('#capclr').onclick = function () { try { g.sessionStorage.removeItem(key); } catch (e) {} U.capstonePage(); };
  };
})(typeof window !== 'undefined' ? window : globalThis);
