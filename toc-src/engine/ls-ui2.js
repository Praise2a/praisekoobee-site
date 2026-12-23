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
    if (!(n >= 1 && n <= U.NL)) { U.dashboard(); return; }
    if (!U.isOpen(n)) { host.appendChild(h('div', { class: 'jd-locked' }, U.crumbs([['Dashboard', '#/'], ['Assessment']]) + '<h2>This assessment is locked</h2><p>Pass the Level ' + (n - 1) + ' assessment first.</p><p><a class="btn btn-solid" href="#/assess/' + (n - 1) + '">Level ' + (n - 1) + ' assessment</a></p>')); return; }
    document.title = 'Level ' + n + ' assessment | ' + JD.cfg.name + ' | Praise Koobee';
    var key = JD.cfg.key + '.att.' + n, att = sget(key);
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
    function reviewerOn() { return U.reviewer(); }
    function showResult(res, answers) {
      wrap.innerHTML = ''; var pct = res.percent, rec = ST.get().levels[n];
      wrap.appendChild(h('div', null, U.crumbs([['Dashboard', '#/'], ['Level ' + n, '#/level/' + n], ['Results']]) + '<p class="eyebrow">Level ' + n + ' results</p><h1 class="jd-h1">' + (res.passed ? '✓ Passed' : '✕ Not passed yet') + ': ' + r2(pct) + '%</h1><p class="jd-lead">' + (res.passed ? 'You met the ' + A.PASS + '% requirement.' + (n < U.NL ? ' Level ' + (n + 1) + ' is now open.' : ' The capstone is now open.') : 'The pass mark is ' + A.PASS + '%. Review the lessons listed below, then retake. Questions and answer positions will be shuffled.') + (reviewerOn() ? ' <b>Reviewer mode: this result was not recorded.</b>' : '') + '</p>'));
      var weakHtml = res.weak.length ? '<section class="jd-box"><h4>Weak areas and lessons to review</h4><ul>' + res.weak.map(function (l) { var i = ALLidx(l), t = i >= 0 ? U.allLessons[i].lesson.title : l; return '<li><a href="#/lesson/' + l + '">Lesson ' + l + ' ' + esc(t) + '</a> (' + r2(res.per[l].got) + ' of ' + res.per[l].n + ' marks)</li>'; }).join('') + '</ul></section>' : '<section class="jd-box"><h4>Weak areas</h4><p>No lesson was below 80% on this attempt.</p></section>';
      wrap.appendChild(h('div', null, weakHtml));
      var items = prep.map(function (p, i) {
        var q = p.q, r = res.details[i], a = answers[i], st = r.score === 1 ? 'ok' : r.score > 0 ? 'part' : 'bad', mark = r.score === 1 ? '✓ Correct' : r.score > 0 ? '◐ ' + Math.round(r.score * 100) + '% credit' : '✕ Not correct', body = '';
        if (q.type === 'mc' || q.type === 'scenario') body = '<p><b>Your answer:</b> ' + (a == null ? '<em>none</em>' : esc(q.opts[p.order[a]])) + '</p><p><b>Correct answer:</b> ' + esc(q.opts[q.ans]) + '</p><p>' + esc(q.exp) + '</p>';
        else if (q.type === 'num') body = '<p><b>Your answer:</b> ' + (a === '' || a == null ? '<em>none</em>' : esc(a)) + ' ' + esc(q.unit) + '</p><p><b>Correct answer:</b> ' + Cc.round(q.value, 3) + ' ' + esc(q.unit) + '</p><p><b>Working:</b> ' + esc(q.working) + '</p><p class="jd-sub">' + esc(r.note) + '</p>';
        
        return '<details class="jd-rev ' + st + '"' + (r.score < 1 ? ' open' : '') + '><summary><b>' + (i + 1) + '.</b> ' + mark + ' · ' + esc(q.q.length > 90 ? q.q.slice(0, 88) + '…' : q.q) + '</summary>' + body + '<p class="jd-sub">Lesson ' + q.lesson + '</p></details>';
      }).join('');
      wrap.appendChild(h('section', { class: 'jd-box' }, '<h4>Every question, with explanations</h4>' + items));
      var ctl = h('div', { class: 'jd-row' }, '<button type="button" class="jd-btn solid" id="rt">Retake this assessment</button><a class="btn btn-ghost" href="#/level/' + n + '">Back to Level ' + n + '</a>' + (res.passed ? (n < U.NL ? '<a class="btn btn-solid" href="#/level/' + (n + 1) + '">Go to Level ' + (n + 1) + '</a>' : '<a class="btn btn-solid" href="#/capstone">Go to the capstone</a>') : ''));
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
  U.activity = function (n) { var cu = JD.customActs && JD.customActs[n]; if (cu) return cu(U); if (ACT[n]) return stepsActivity(n); return h('p', null, 'Unknown activity ' + n); };

  /* ---------- capstone ---------- */
  U.capstonePage = function () {
    var host = main(); host.innerHTML = ''; var all = Array.apply(null, Array(U.NL)).map(function (_, i) { return i + 1; }).every(function (n) { return ST.levelPassed(n); });
    if (!all && !U.reviewer()) { host.appendChild(h('div', { class: 'jd-locked' }, U.crumbs([['Dashboard', '#/'], ['Capstone']]) + '<h2>The capstone is locked</h2><p>Pass all level assessments (80% each) to open it.</p><p><a class="btn btn-solid" href="#/">Back to the dashboard</a></p>')); return; }
    document.title = 'Capstone | ' + JD.cfg.name + ' | Lean Sensei | Praise Koobee'; var D = K.data, wrap = h('div'), key = JD.cfg.key + '.cap', ans = {}; host.appendChild(wrap); try { ans = JSON.parse(g.sessionStorage.getItem(key) || '{}'); } catch (e) {}
    function save() { try { g.sessionStorage.setItem(key, JSON.stringify(ans)); } catch (e) {} }
    K.intro(wrap, { h: h, esc: esc, V: V, U: U, Cc: Cc });
    var form = h('form', { onsubmit: 'return false' }); wrap.appendChild(form);
    Object.keys(K.PARTS).forEach(function (pt) {
      var fs = h('section', { class: 'jd-box' }); fs.innerHTML = '<h4>Part ' + pt + ' · ' + esc(K.PARTS[pt]) + ' (' + K.WEIGHTS[pt] + '%)</h4>';
      K.items.filter(function (it) { return it.part == pt; }).forEach(function (it) {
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
