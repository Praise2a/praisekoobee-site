/* Six Sigma Sensei practice screens. Setup, question, review, results. State lives in this browser, one key per belt.
   Attempts, answers, flags, elapsed time, the drawn form and the exposure history are saved together in one write. */
(function () {
  'use strict';
  var E = window.SSEngine, D = window.SSDATA || { belts: [] };
  var page = document.body.getAttribute('data-ss') || '';
  if (page.indexOf('practice:') !== 0) return;
  var beltId = page.split(':')[1], B = D.belts.filter(function (b) { return b.id === beltId; })[0];
  var BANK = (window.SSBANK || {})[beltId] || { version: 'none', items: [] };
  var KEY = 'pk-ssp-v1:' + beltId;
  var SRC = (document.currentScript && document.currentScript.getAttribute('src')) || '/six-sigma-sensei/ss-practice.js', BASE = SRC.replace(/ss-practice\.js.*$/, '');
  function U(u) { if (BASE.charAt(0) === '/') return u; var h = '', i = u.indexOf('#'); if (i >= 0) { h = u.slice(i); u = u.slice(0, i); } u = u.replace(/^\/six-sigma-sensei\//, BASE); if (/\/$/.test(u)) u += 'index.html'; return u + h; }
  var NOTICE = 'Six Sigma Sensei is an independent learning resource from Praise Koobee. These original practice questions are for study. ASQ does not sponsor or endorse this programme. Completion does not confer ASQ certification.';
  var root = document.getElementById('ssp-root'), canSave = true, mem = null;
  var items = {}; BANK.items.forEach(function (i) { items[i.id] = i; });
  var domName = {}; B.domains.forEach(function (d) { domName[d.roman] = d.name; });
  var alloc = B.alloc || [];

  function fresh() { return { v: 1, hist: E.newHistory(), cur: null, past: [] }; }
  function load() { try { var r = localStorage.getItem(KEY); if (r) { var o = JSON.parse(r); if (o && o.v === 1) return o; } } catch (e) {} return mem || fresh(); }
  var S = load();
  function write() { mem = S; try { localStorage.setItem(KEY, JSON.stringify(S)); canSave = true; } catch (e) { canSave = false; } return canSave; }
  function el(t, a, k) { var n = document.createElement(t); for (var x in (a || {})) { if (x === 'text') n.textContent = a[x]; else if (x === 'class') n.className = a[x]; else n.setAttribute(x, a[x]); } (k || []).forEach(function (c) { n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }); return n; }
  function btn(text, cls, fn, attrs) { var b = el('button', Object.assign({ type: 'button', class: 'btn ' + (cls || 'btn-ghost') + ' ss-sm' }, attrs || {}), [text]); b.addEventListener('click', fn); return b; }
  function say(m) { var l = document.getElementById('ss-live'); if (!l) { l = el('div', { id: 'ss-live', class: 'ss-hide', 'aria-live': 'polite', role: 'status' }); document.body.appendChild(l); } l.textContent = m; }
  function fmtT(s) { s = Math.round(s); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' : '') + (h && m < 10 ? '0' : '') + m + ':' + (x < 10 ? '0' : '') + x; }
  function fmtD(iso) { try { return new Date(iso).toLocaleString('en-CA', { dateStyle: 'medium', timeStyle: 'short' }); } catch (e) { return iso; } }
  var focusAfter = null;
  function mount(node, focusSel) { root.innerHTML = ''; root.appendChild(node); var f = focusSel && root.querySelector(focusSel); if (!f) f = root.querySelector('h2'); if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: false }); } }
  var timer = null; function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }

  /* ---------- helpers on the bank ---------- */
  function bankDomains() { var c = {}; BANK.items.forEach(function (i) { if (E.OK_STATUS[i.status]) c[i.domain] = (c[i.domain] || 0) + 1; }); return c; }
  function specFor(kind, domains, count) {
    var roman = B.domains.map(function (d) { return d.roman; });
    if (kind === 'full') { var q = {}; roman.forEach(function (r, i) { q[r] = alloc[i]; }); return { quotas: q, full: true, label: 'Full practice exam (' + total(q) + ' questions)' }; }
    var use = domains && domains.length ? domains : roman, w = use.map(function (r) { return alloc[roman.indexOf(r)]; }), qs = E.quotas(w, count), out = {};
    use.forEach(function (r, i) { out[r] = qs[i]; });
    return { quotas: out, full: false, label: (domains && domains.length ? 'Topic practice' : 'Drill') + ' (' + count + ' questions)' };
  }
  function total(q) { return Object.keys(q).reduce(function (a, k) { return a + q[k]; }, 0); }

  /* ---------- setup screen ---------- */
  function setup(msg) {
    stopTimer();
    var w = el('div');
    w.appendChild(el('h2', { text: 'Practice' }));
    w.appendChild(el('p', { class: 'ss-note', text: NOTICE }));
    var bd = bankDomains(), nfam = BANK.items.length;
    if (!nfam) {
      w.appendChild(el('div', { class: 'ss-callout' }, [el('p', {}, [el('b', { text: 'No questions released yet for this belt. ' }), 'The bank is still being written and reviewed, so a practice attempt cannot be started. Nothing here is a placeholder: no questions are shown until they have been checked.'])]));
      return mount(w);
    }
    var enough = B.domains.every(function (d, i) { return (bd[d.roman] || 0) >= 3 * (B.alloc[i] || 0); });
    w.appendChild(el('p', { text: 'Released questions: ' + nfam + ' in ' + Object.keys(bd).length + ' of ' + B.domains.length + ' domains. ' + (enough ? 'Every domain holds at least three times its share of a full attempt, so no question repeats across three attempts in a row. ' : 'This is a draft bank for the preview. The plan is three times the length of a full attempt in each domain, so no question repeats across three attempts in a row. ') + 'All are marked machine-checked: the arithmetic was recomputed by code and duplicates were checked, and no person other than the author has reviewed them yet. Difficulty labels are provisional.' }));
    if (msg) w.appendChild(el('p', { class: 'ss-warn', role: 'alert', tabindex: '-1', text: msg }));
    var cur = S.cur;
    if (cur && !cur.submitted) {
      var box = el('div', { class: 'ss-callout' });
      box.appendChild(el('h3', { text: 'Attempt in progress' }));
      var ans = Object.keys(cur.answers).length;
      box.appendChild(el('p', { text: cur.label + '. ' + ans + ' of ' + cur.form.items.length + ' answered, ' + Object.keys(cur.flags).length + ' flagged, ' + fmtT(cur.elapsed) + ' elapsed. Started ' + fmtD(cur.form.at) + '.' }));
      box.appendChild(btn('Resume', 'btn-solid', function () { question(cur.idx || 0); }, { id: 'ssp-resume' }));
      w.appendChild(box);
    } else if (cur && cur.submitted) {
      var rb = el('div', { class: 'ss-callout' });
      rb.appendChild(el('h3', { text: 'Last attempt' }));
      rb.appendChild(el('p', { text: cur.label + ': ' + cur.result.correct + ' of ' + cur.result.total + ' (' + Math.round(100 * cur.result.correct / cur.result.total) + '%). Submitted ' + fmtD(cur.submittedAt) + '.' }));
      rb.appendChild(btn('View results', 'btn-solid', function () { results(); }));
      w.appendChild(rb);
    }
    var f = el('form', { class: 'ss-form', id: 'ssp-form' });
    var fs1 = el('fieldset'); fs1.appendChild(el('legend', { text: 'Format' }));
    [['full', 'Full practice exam: ' + alloc.reduce(function (a, n) { return a + n; }, 0) + ' questions drawn across all domains'], ['10', 'Drill: 10 questions'], ['25', 'Drill: 25 questions'], ['50', 'Drill: 50 questions'], ['topic', 'Topic practice: choose domains and a count']].forEach(function (o, i) {
      var r = el('input', { type: 'radio', name: 'fmt', value: o[0], id: 'fmt' + i }); if (i === 1) r.checked = true; fs1.appendChild(el('label', { for: 'fmt' + i, class: 'ssp-opt' }, [r, ' ' + o[1]]));
    });
    f.appendChild(fs1);
    var fs2 = el('fieldset', { id: 'ssp-topics' }); fs2.appendChild(el('legend', { text: 'For topic practice: domains and count' }));
    B.domains.forEach(function (d) { var c = el('input', { type: 'checkbox', name: 'dom', value: d.roman, id: 'dm' + d.roman }); fs2.appendChild(el('label', { for: 'dm' + d.roman, class: 'ssp-opt' }, [c, ' ' + d.roman + '. ' + d.name + ' (' + (bd[d.roman] || 0) + ' released)'])); });
    var sel = el('select', { name: 'tcount', id: 'tcount', 'aria-label': 'Topic practice count' }); [10, 25, 50].forEach(function (n) { sel.appendChild(el('option', { value: n, text: n + ' questions' })); });
    fs2.appendChild(sel); f.appendChild(fs2);
    var fs3 = el('fieldset'); fs3.appendChild(el('legend', { text: 'Feedback mode and timing' }));
    [['study', 'Study mode: untimed, explanation after each answer'], ['exam', 'Exam mode: explanations stay hidden until you submit']].forEach(function (o, i) { var r = el('input', { type: 'radio', name: 'mode', value: o[0], id: 'md' + i }); if (!i) r.checked = true; fs3.appendChild(el('label', { for: 'md' + i, class: 'ssp-opt' }, [r, ' ' + o[1]])); });
    var tm = el('input', { type: 'checkbox', id: 'timed' }); fs3.appendChild(el('label', { for: 'timed', class: 'ssp-opt' }, [tm, ' Exam mode only: count down from 1 minute per question and submit when time runs out']));
    f.appendChild(fs3);
    var st = el('p', { id: 'ssp-avail', class: 'ss-note', role: 'status', 'aria-live': 'polite' }); f.appendChild(st);
    var go = btn(cur && !cur.submitted ? 'Start a fresh exam' : 'Start', 'btn-solid', function () { startFlow(); }, { id: 'ssp-start' }); f.appendChild(el('div', { class: 'ss-acts' }, [go, btn('Clear history', 'btn-ghost', clearHistory)]));
    f.addEventListener('submit', function (e) { e.preventDefault(); });
    w.appendChild(f);
    f.addEventListener('change', function () { avail(); }); setTimeout(avail, 0);
    w.appendChild(el('h3', { text: 'History' }));
    if (!S.past.length) w.appendChild(el('p', { class: 'ss-dim', text: 'No attempts yet. Your scores will appear here after your first submitted attempt.' }));
    else { var t = el('table', { class: 'ss-tab' }); t.appendChild(el('thead', {}, [el('tr', {}, ['When', 'Attempt', 'Score'].map(function (h) { return el('th', { scope: 'col', text: h }); }))])); var tb = el('tbody'); S.past.slice().reverse().forEach(function (p) { tb.appendChild(el('tr', {}, [el('td', { text: fmtD(p.at) }), el('td', { text: p.label + (p.mode === 'exam' ? ', exam mode' : ', study mode') }), el('td', { text: p.correct + ' of ' + p.total + ' (' + Math.round(100 * p.correct / p.total) + '%)' })])); }); t.appendChild(tb); w.appendChild(t); }
    w.appendChild(el('p', { class: 'ss-note', text: 'A practice percentage is not a certification result. The question counts follow the public ASQ topic counts, but this is practice for study and not an official or equivalent exam. Saved on this device only; clearing site data erases it. The bank holds enough questions for three different full exams in a row; after that, questions repeat.' }));
    mount(w, msg ? '.ss-warn' : 'h2');
    function readSpec() {
      var fmt = f.fmt.value, doms = [].slice.call(f.querySelectorAll('input[name=dom]:checked')).map(function (x) { return x.value; });
      if (fmt === 'full') return specFor('full');
      if (fmt === 'topic') return doms.length ? specFor('drill', doms, +f.tcount.value) : { error: 'Choose at least one domain for topic practice.' };
      return specFor('drill', null, +fmt);
    }
    function avail() {
      f.querySelector('#ssp-topics').disabled = f.fmt.value !== 'topic';
      f.querySelector('#timed').disabled = f.mode.value !== 'exam';
      var sp = readSpec(); if (sp.error) { st.textContent = sp.error; return; }
      var t = E.draw(BANK, { quotas: sp.quotas, full: sp.full, seed: 'probe', at: null }, S.hist);
      st.textContent = t.ok ? 'A fresh ' + sp.label.toLowerCase() + ' is available.' : 'Not available yet: ' + t.shortages.map(function (x) { return (domName[x.domain] || x.domain) + ' needs ' + x.need + ' but only ' + x.eligible + ' can be used'; }).join('; ') + '.';
    }
    function startFlow() {
      var sp = readSpec(); if (sp.error) { setup(sp.error); return; }
      var mode = f.mode.value, timed = mode === 'exam' && f.querySelector('#timed').checked;
      var seed = 'ss-' + Date.now() + '-' + Math.random().toString(36).slice(2);
      var out = E.draw(BANK, { quotas: sp.quotas, full: sp.full, seed: seed, at: new Date().toISOString() }, S.hist);
      if (!out.ok) { shortage(sp, out.shortages); return; }
      var begin = function () {
        S.hist = out.history;
        S.cur = { form: out.form, label: sp.label, mode: mode, limit: timed ? out.form.items.length * 60 : 0, answers: {}, flags: {}, idx: 0, elapsed: 0, submitted: false, checked: {} };
        write(); say('New attempt started.'); question(0);
      };
      if (S.cur && !S.cur.submitted) confirmBox('Start a fresh exam?', 'This clears the answers, flags, score and timer of the attempt in progress (' + Object.keys(S.cur.answers).length + ' answered). It keeps your course progress and your exposure history. The abandoned form still counts toward the rule that avoids repeating recent questions.', 'Start fresh', begin);
      else begin();
    }
  }
  function shortage(sp, sh) {
    var w = el('div'); w.appendChild(el('h2', { text: 'This attempt cannot be filled yet' }));
    w.appendChild(el('p', { text: sp.label + ' needs a fixed number of questions from each domain, drawn without repeating the last two full forms. Your current attempt and history were not changed. The shortages are:' }));
    var ul = el('ul'); sh.forEach(function (x) { ul.appendChild(el('li', { text: (domName[x.domain] || x.domain) + ': needs ' + x.need + ', has ' + x.eligible + ' that can be used' })); }); w.appendChild(ul);
    var row = el('div', { class: 'ss-acts' });
    var q10 = specFor('drill', null, 10), t = E.draw(BANK, { quotas: q10.quotas, full: false, seed: 'probe' }, S.hist);
    if (t.ok) row.appendChild(btn('Start a 10-question drill instead', 'btn-solid', function () { drill10(); }));
    row.appendChild(btn('Back to setup', 'btn-ghost', function () { setup(); })); w.appendChild(row); mount(w);
    function drill10() { var seed = 'ss-' + Date.now() + '-' + Math.random().toString(36).slice(2), o = E.draw(BANK, { quotas: q10.quotas, full: false, seed: seed, at: new Date().toISOString() }, S.hist); if (!o.ok) { setup(); return; } S.hist = o.history; S.cur = { form: o.form, label: q10.label, mode: 'study', limit: 0, answers: {}, flags: {}, idx: 0, elapsed: 0, submitted: false, checked: {} }; write(); question(0); }
  }
  function confirmBox(title, text, yes, fn) {
    var d = el('div', { class: 'ss-callout', role: 'alertdialog', 'aria-labelledby': 'cf-t' }); d.appendChild(el('p', { id: 'cf-t' }, [el('b', { text: title + ' ' }), text]));
    var y = btn(yes, 'btn-solid', function () { d.remove(); fn(); }), n = btn('Cancel', 'btn-ghost', function () { d.remove(); var s = document.getElementById('ssp-start'); if (s) s.focus(); });
    d.appendChild(y); d.appendChild(document.createTextNode(' ')); d.appendChild(n);
    var form = document.getElementById('ssp-form'); (form || root).appendChild(d); y.focus();
  }
  function clearHistory() {
    confirmBox('Clear practice history?', 'This erases the record of which questions you have seen, your past scores and any attempt in progress. Course progress in the lessons is not touched. It cannot be undone.', 'Clear history', function () { S = fresh(); write(); say('History cleared.'); setup(); });
  }

  /* ---------- question screen ---------- */
  function tick() { if (!S.cur || S.cur.submitted) return; S.cur.elapsed += 1; var e = document.getElementById('ssp-time'); if (e) e.textContent = 'Elapsed ' + fmtT(S.cur.elapsed) + (S.cur.limit ? ' of ' + fmtT(S.cur.limit) : ''); if (S.cur.elapsed % 5 === 0) write(); if (S.cur.limit && S.cur.elapsed >= S.cur.limit) { submit(true); } }
  function question(i) {
    var c = S.cur; stopTimer(); c.idx = i; write();
    var x = c.form.items[i], it = items[x.item], w = el('div');
    var n = c.form.items.length;
    w.appendChild(el('h2', { text: 'Question ' + (i + 1) + ' of ' + n }));
    w.appendChild(el('p', { class: 'ss-dim', text: c.label + ' \u00b7 ' + (domName[x.domain] || x.domain) + ' \u00b7 ' + c.mode + ' mode' }));
    var bar = el('div', { class: 'ss-row' }); var tmEl = el('span', { id: 'ssp-time', class: 'ss-dim', 'aria-live': 'off', text: 'Elapsed ' + fmtT(c.elapsed) + (c.limit ? ' of ' + fmtT(c.limit) : '') }); bar.appendChild(tmEl);
    bar.appendChild(btn('Calculator', 'btn-ghost', function () { var p = document.getElementById('ssp-calc'); p.hidden = !p.hidden; if (!p.hidden) document.getElementById('ssp-calc-in').focus(); }, { 'aria-controls': 'ssp-calc' })); w.appendChild(bar);
    var calc = el('div', { id: 'ssp-calc', class: 'ss-drawer', hidden: 'hidden' }); var ci = el('input', { id: 'ssp-calc-in', type: 'text', 'aria-label': 'Calculator expression', placeholder: 'For example 40/(500*5)*1000000' }), co = el('output', { id: 'ssp-calc-out', 'aria-live': 'polite', text: '' });
    ci.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); co.textContent = evalExpr(ci.value); } });
    calc.appendChild(ci); calc.appendChild(btn('=', 'btn-ghost', function () { co.textContent = evalExpr(ci.value); })); calc.appendChild(co); w.appendChild(calc);
    var fs = el('fieldset', { class: 'ss-q' }); fs.appendChild(el('legend', { text: it.stem }));
    if (it.data) fs.appendChild(el('p', { class: 'ss-dim', text: it.data }));
    var byId = {}; it.options.forEach(function (o) { byId[o.id] = o; });
    x.order.forEach(function (oid, k) {
      var r = el('input', { type: 'radio', name: 'ans', value: oid, id: 'o' + k }); if (c.answers[i] === oid) r.checked = true;
      r.addEventListener('change', function () { c.answers[i] = oid; write(); refreshNav(); if (c.mode === 'study') { delete c.checked[i]; showStudy(); } });
      fs.appendChild(el('label', { for: 'o' + k, class: 'ssp-opt' }, [r, el('span', { text: ' ' + 'ABCD'[k] + '. ' + byId[oid].text })]));
    });
    w.appendChild(fs);
    var fl = el('input', { type: 'checkbox', id: 'ssp-flag' }); fl.checked = !!c.flags[i]; fl.addEventListener('change', function () { if (fl.checked) c.flags[i] = 1; else delete c.flags[i]; write(); refreshNav(); });
    w.appendChild(el('label', { for: 'ssp-flag', class: 'ssp-opt' }, [fl, ' Flag this question for review']));
    var fb = el('div', { id: 'ssp-fb', 'aria-live': 'polite' }); w.appendChild(fb);
    function showStudy() {
      fb.innerHTML = ''; var a = c.answers[i]; if (!a) return;
      var ok = a === it.correct, box = el('div', { class: 'ss-callout' });
      box.appendChild(el('p', {}, [el('b', { text: ok ? 'Correct. ' : 'Not correct. ' }), it.why[a]]));
      if (!ok) box.appendChild(el('p', {}, [el('b', { text: 'Best answer: ' }), byId[it.correct].text + ' ' + it.why[it.correct]]));
      if (it.calc) box.appendChild(el('p', { class: 'ss-dim', text: 'Working: ' + it.calc }));
      fb.appendChild(box);
    }
    if (c.mode === 'study') showStudy();
    var nav = el('div', { class: 'ss-acts' });
    var pv = btn('Previous', 'btn-ghost', function () { question(i - 1); }); if (i === 0) pv.disabled = true; nav.appendChild(pv);
    nav.appendChild(i < n - 1 ? btn('Next', 'btn-solid', function () { question(i + 1); }) : btn('Review and submit', 'btn-solid', function () { reviewScreen(); }));
    nav.appendChild(btn('Review all', 'btn-ghost', function () { reviewScreen(); })); w.appendChild(nav);
    var dt = el('details', { class: 'ssp-navr' }); dt.appendChild(el('summary', { text: 'Question navigator' })); var g = el('div', { class: 'ssp-grid', id: 'ssp-grid' }); dt.appendChild(g);
    dt.appendChild(el('p', { class: 'ss-dim', text: 'Each number is followed by its state: answered, unanswered, or flagged.' })); w.appendChild(dt);
    function refreshNav() {
      g.innerHTML = ''; c.form.items.forEach(function (_, k) {
        var st = (c.answers[k] ? 'answered' : 'unanswered') + (c.flags[k] ? ', flagged' : '');
        var b = el('button', { type: 'button', class: 'ssp-n' + (k === i ? ' cur' : ''), 'aria-label': 'Question ' + (k + 1) + ': ' + st, 'aria-current': k === i ? 'true' : 'false' }, [(k + 1) + '', el('small', { text: (c.answers[k] ? 'answered' : 'unanswered') + (c.flags[k] ? ' \u2691' : '') })]);
        b.addEventListener('click', function () { question(k); }); g.appendChild(b);
      });
    }
    refreshNav(); mount(w, 'h2');
    timer = setInterval(tick, 1000);
  }
  function evalExpr(s) { s = String(s).replace(/\^/g, '**').replace(/,/g, ''); if (!/^[0-9+\-*/().\s*eE]+$/.test(s) || !s.trim()) return 'Use numbers and + - * / ( ) only.'; try { var v = Function('"use strict";return (' + s + ')')(); return isFinite(v) ? String(Math.round(v * 1e6) / 1e6) : 'Not a number.'; } catch (e) { return 'Check the expression.'; } }

  /* ---------- review before submission ---------- */
  function reviewScreen() {
    stopTimer(); var c = S.cur, w = el('div'), n = c.form.items.length; write();
    w.appendChild(el('h2', { text: 'Review before you submit' }));
    var un = [], fl = []; c.form.items.forEach(function (_, k) { if (!c.answers[k]) un.push(k); if (c.flags[k]) fl.push(k); });
    w.appendChild(el('p', { text: (n - un.length) + ' of ' + n + ' answered. ' + un.length + ' unanswered, ' + fl.length + ' flagged. Unanswered questions score zero.' }));
    var t = el('table', { class: 'ss-tab' }); t.appendChild(el('thead', {}, [el('tr', {}, ['Question', 'State', ''].map(function (h) { return el('th', { scope: 'col', text: h }); }))])); var tb = el('tbody');
    c.form.items.forEach(function (x, k) { var go = btn('Go to question', 'btn-ghost', function () { question(k); }, { 'aria-label': 'Go to question ' + (k + 1) }); tb.appendChild(el('tr', {}, [el('td', { text: String(k + 1) }), el('td', { text: (c.answers[k] ? 'Answered' : 'Unanswered') + (c.flags[k] ? ', flagged' : '') }), el('td', {}, [go])])); });
    t.appendChild(tb); w.appendChild(t);
    w.appendChild(el('div', { class: 'ss-acts' }, [btn('Back to questions', 'btn-ghost', function () { question(c.idx || 0); }), btn('Submit attempt', 'btn-solid', function () { submit(false); }, { id: 'ssp-submit' })]));
    mount(w, 'h2'); timer = setInterval(tick, 1000);
  }
  function submit(auto) {
    stopTimer(); var c = S.cur; if (c.submitted) return;
    var answers = {}; Object.keys(c.answers).forEach(function (k) { answers[+k] = c.answers[k]; });
    var r = E.score(BANK, c.form, answers); c.result = r; c.submitted = true; c.submittedAt = new Date().toISOString(); c.view = 'results';
    S.past.push({ at: c.submittedAt, label: c.label, mode: c.mode, correct: r.correct, total: r.total, byDomain: r.byDomain, full: c.form.full });
    write(); say(auto ? 'Time is up. Your attempt was submitted.' : 'Attempt submitted.'); results();
  }

  /* ---------- results ---------- */
  function results() {
    stopTimer(); var c = S.cur, r = c.result, w = el('div'), pct = Math.round(100 * r.correct / r.total);
    w.appendChild(el('h2', { text: 'Results' }));
    var sc = el('div', { class: 'ssp-score' }, [el('div', { class: 'ssp-big', 'aria-hidden': 'true', text: pct + '%' }), el('div', {}, [el('p', { class: 'ss-tot', text: r.correct + ' of ' + r.total + ' correct (' + pct + '%). ' + c.label + (c.mode === 'exam' ? ', exam mode' : ', study mode') + '.' }), el('div', { class: 'ssp-bar', 'aria-hidden': 'true' }, [el('span', { style: 'width:' + pct + '%' })])])]);
    w.appendChild(sc);
    w.appendChild(el('p', { class: 'ss-note', text: 'This is a practice percentage. It is not a certification result and says nothing about an ASQ exam. Wrong and unanswered questions scored zero, with no other penalty.' }));
    var t = el('table', { class: 'ss-tab' }); t.appendChild(el('caption', { text: 'Accuracy by domain' })); t.appendChild(el('thead', {}, [el('tr', {}, ['Domain', 'Correct', 'Questions', 'Accuracy'].map(function (h) { return el('th', { scope: 'col', text: h }); }))])); var tb = el('tbody'), weak = null;
    B.domains.forEach(function (d) { var x = r.byDomain[d.roman]; if (!x) return; tb.appendChild(el('tr', {}, [el('th', { scope: 'row', text: d.roman + '. ' + d.name }), el('td', { text: String(x.right) }), el('td', { text: String(x.n) }), el('td', {}, [el('span', { class: 'ssp-bar ssp-bar-s', 'aria-hidden': 'true' }, [el('span', { style: 'width:' + Math.round(100 * x.right / x.n) + '%' })]), ' ' + Math.round(100 * x.right / x.n) + '%'])])); if (!weak || x.right / x.n < weak.a) weak = { d: d, a: x.right / x.n, n: x.n }; });
    t.appendChild(tb); w.appendChild(t);
    w.appendChild(el('p', { class: 'ss-dim', text: 'Small samples: with only a few questions in a domain, one answer moves the percentage a lot. Read these as hints, not measurements.' }));
    if (weak && weak.a < 1) {
      var nx = el('div', { class: 'ss-callout' }); nx.appendChild(el('h3', { text: 'Targeted next exercise' }));
      nx.appendChild(el('p', { text: 'Lowest accuracy: ' + weak.d.roman + '. ' + weak.d.name + ' (' + Math.round(weak.a * 100) + '% on ' + weak.n + ' question' + (weak.n === 1 ? '' : 's') + '). Practise it, and read the lessons for it first.' }));
      nx.appendChild(el('a', { class: 'btn btn-ghost ss-sm', href: U(B.url + '#dom-' + weak.d.roman.toLowerCase()), text: 'Open this domain in the curriculum' }));
      w.appendChild(nx);
    }
    w.appendChild(el('h3', { text: 'Questions to review' }));
    var wrong = r.missed, any = false;
    wrong.forEach(function (k) {
      any = true; var x = c.form.items[k], it = items[x.item], a = c.answers[k], byId = {}; it.options.forEach(function (o) { byId[o.id] = o; });
      var d = el('details', { class: 'ss-callout' }); d.appendChild(el('summary', {}, [(k + 1) + '. ' + it.stem.slice(0, 90) + (it.stem.length > 90 ? '\u2026' : '') + (c.flags[k] ? ' \u2691 flagged' : '')]));
      d.appendChild(el('p', { text: it.stem }));
      d.appendChild(el('p', {}, [el('b', { text: 'Your answer: ' }), a ? byId[a].text : 'Unanswered']));
      if (a) d.appendChild(el('p', { class: 'ss-dim', text: it.why[a] }));
      d.appendChild(el('p', {}, [el('b', { text: 'Best answer: ' }), byId[it.correct].text]));
      d.appendChild(el('p', { class: 'ss-dim', text: it.why[it.correct] })); if (it.calc) d.appendChild(el('p', { class: 'ss-dim', text: 'Working: ' + it.calc }));
      d.appendChild(el('p', {}, [el('a', { href: U(B.url + '#dom-' + x.domain.toLowerCase()), text: 'Study ' + (domName[x.domain] || x.domain) + ' in the curriculum' }), ' (lesson for this topic: in preparation unless listed there). Your results stay saved here when you come back.']));
      w.appendChild(d);
    });
    if (!any) w.appendChild(el('p', { text: 'Nothing missed in this attempt.' }));
    var flRight = c.form.items.map(function (_, k) { return k; }).filter(function (k) { return c.flags[k] && r.missed.indexOf(k) < 0; });
    if (flRight.length) w.appendChild(el('p', { class: 'ss-dim', text: flRight.length + ' flagged question' + (flRight.length === 1 ? ' was' : 's were') + ' answered correctly: ' + flRight.map(function (k) { return k + 1; }).join(', ') + '.' }));
    w.appendChild(el('div', { class: 'ss-acts' }, [btn('Back to setup', 'btn-solid', function () { c.view = 'setup'; write(); setup(); })]));
    mount(w, 'h2');
  }

  /* ---------- boot ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    if (!root) return;
    if (!canSave) root.before(el('p', { class: 'ss-note', text: 'This browser blocks saving here, so attempts last only until you close this page.' }));
    var c = S.cur;
    if (c && c.submitted && c.view === 'results' && c.result) results(); else setup();   /* coming back from a lesson lands on the results again */
  });
  window.addEventListener('pagehide', function () { if (S.cur && !S.cur.submitted) write(); });
})();
