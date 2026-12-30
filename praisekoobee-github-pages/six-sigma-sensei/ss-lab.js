/* Six Sigma Sensei model lessons (Yellow I.A, Black interaction, Master Black PB-3). Shared shell plus one widget per lesson.
   Uses the same saved-progress store as the Green lesson (window.SSCore, from ss.js). */
(function () {
  'use strict';
  var page = document.body.getAttribute('data-ss') || '';
  if (page.indexOf('lab:') !== 0) return;
  var parts = page.split(':'), beltId = parts[1], lessonId = parts[2];
  var C, $, $$, el, D = window.SSDATA || {};
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  function phi(z) { var t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989422804014327 * Math.exp(-z * z / 2), p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - p : p; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function money(n) { return 'CAD ' + n.toLocaleString('en-CA'); }

  ready(function () {
    C = window.SSCore; if (!C) return; $ = C.$; $$ = C.$$; el = C.el;
    var R = C.rec(lessonId) || null, st = (R && R.lab) || { f: {}, rev: {}, rub: {}, retr: {}, step: 'learn', checks: {}, pred: '' };
    st.f = st.f || {}; st.rev = st.rev || {}; st.rub = st.rub || {}; st.retr = st.retr || {}; st.checks = st.checks || {};
    function save(extra) {
      var p = { lab: st, step: st.step }; if (!R || (R.status !== 'complete' && R.status !== 'submitted')) p.status = 'in_progress'; for (var k in (extra || {})) p[k] = extra[k];
      R = C.patch(lessonId, p); var s = $('#ss-saved'); if (s) s.textContent = (C.canSave() ? 'Saved on this device ' : 'Not saved (browser blocks storage) ') + C.fmt(R.updated);
    }
    function setStatus() { C.initMarks(lessonId); }

    /* contents drawer, glossary drawer */
    var tg = $('#ss-toc-btn'), toc = $('#ss-toc');
    if (tg && toc) tg.addEventListener('click', function () { var o = toc.classList.toggle('open'); tg.setAttribute('aria-expanded', o ? 'true' : 'false'); if (o) { var f = $('a', toc); if (f) f.focus(); } });
    if (toc) toc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && toc.classList.contains('open')) { toc.classList.remove('open'); tg.setAttribute('aria-expanded', 'false'); tg.focus(); } });
    if (toc) { var cl = $('li[data-lesson].cur', toc); if (cl && toc.scrollHeight > toc.clientHeight) toc.scrollTop = Math.max(0, cl.offsetTop - toc.clientHeight / 3); }
    $$('[data-lesson]', toc || document).forEach(function (li) { var s = $('[data-status]', li); if (s) s.textContent = C.statusText(li.getAttribute('data-lesson')); });
    var dr = $('#ss-drawer-btn'), dp = $('#ss-drawer'); if (dr && dp) dr.addEventListener('click', function () { var o = dp.hidden; dp.hidden = !o; dr.setAttribute('aria-expanded', o ? 'true' : 'false'); });

    /* contents list on and off (desktop, remembered) */
    (function () {
      var wrap = $('.ss-wrap'); if (!wrap || !toc) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ss-toctoggle'; b.setAttribute('aria-controls', 'ss-toc');
      function apply(off) { wrap.classList.toggle('ss-notoc', off); b.textContent = off ? 'Show contents' : 'Hide contents'; b.setAttribute('aria-expanded', off ? 'false' : 'true'); }
      var off = false; try { off = localStorage.getItem('pk-ss-toc') === 'off'; } catch (e) {}
      apply(off);
      b.addEventListener('click', function () { off = !wrap.classList.contains('ss-notoc'); apply(off); try { localStorage.setItem('pk-ss-toc', off ? 'off' : 'on'); } catch (e) {} });
      wrap.parentNode.insertBefore(b, wrap);
    })();

    /* tabs */
    var tabs = $$('[role=tab]'), panels = $$('[role=tabpanel]');
    function show(step, focus) {
      st.step = step;
      tabs.forEach(function (t) { var on = t.getAttribute('data-step') === step; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
      panels.forEach(function (p) { p.hidden = p.getAttribute('data-step') !== step; });
      if (window.xfGrow) window.xfGrow();
      if (history.replaceState) history.replaceState(null, '', '#' + step);
      save();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(t.getAttribute('data-step')); });
      t.addEventListener('keydown', function (e) { var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null; if (j === null) return; e.preventDefault(); j = (j + tabs.length) % tabs.length; show(tabs[j].getAttribute('data-step'), true); });
    });
    $$('[data-goto]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); show(a.getAttribute('data-goto'), true); window.scrollTo(0, 0); }); });

    /* prediction gate: widget stays hidden until a prediction is chosen */
    var gate = $('#lab-gate'), predBtn = $('#lab-reveal');
    $$('input[name=pred]').forEach(function (r) { if (st.pred === r.value) r.checked = true; r.addEventListener('change', function () { st.pred = r.value; save(); }); });
    if (predBtn) predBtn.addEventListener('click', function () { if (!st.pred) { $('#lab-pred-msg').textContent = 'Pick an answer first. It is not scored.'; return; } $('#lab-pred-msg').textContent = ''; $('#lab-revealed').hidden = false; st.revealed = true; save(); });
    if (st.revealed && $('#lab-revealed')) $('#lab-revealed').hidden = false;
    if (st.pred && st.revealed) { /* restored */ }

    /* fillable forms with a worked example: extra rows the student added are rebuilt before the fields are bound */
    function xfNewRow(box) {
      var tpl = $('template.ssx-row-tpl', box), body = tpl && $('tbody', box); if (!tpl) return null;
      var n = $$('tbody tr', box).length + 1, tr = document.createElement('tbody');
      tr.innerHTML = tpl.innerHTML.replace(/\{n\}/g, String(n)); tr = tr.firstElementChild; tr.className += ' ssx-extra'; body.appendChild(tr); return tr;
    }
    $$('[data-migrate]').forEach(function (box) { try { var mp = JSON.parse(box.getAttribute('data-migrate')), ch = false; Object.keys(mp).forEach(function (o) { if (st.f[o] && !st.f[mp[o]]) { st.f[mp[o]] = st.f[o]; ch = true; } }); if (ch) save(); } catch (e) {} });
    $$('[data-xf]').forEach(function (box) { var n = parseInt(st.f['_xfrows_' + box.getAttribute('data-xf')] || '0', 10); for (var i = 0; i < n; i++) xfNewRow(box); });

    /* saved fields */
    $$('[data-field]').forEach(function (f) {
      var k = f.getAttribute('data-field'), v = st.f[k];
      if (f.type === 'checkbox') { f.checked = !!v; f.addEventListener('change', function () { st.f[k] = f.checked; save(); }); }
      else if (f.type === 'radio') { if (v === f.value) f.checked = true; f.addEventListener('change', function () { st.f[k] = f.value; save(); onField(k); }); }
      else { if (v !== undefined) f.value = v; f.addEventListener('input', function () { st.f[k] = f.value; save(); onField(k); }); }
    });
    function onField() { }

    /* example or my entries: the example is never saved; my entries live in st.f as usual */
    function grow(t) { if (!t.offsetParent) return; t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; }
    function fitTables() { $$('.ssx-scroll').forEach(function (sc) { var t = $('.ssx-t', sc); if (!t || !sc.offsetParent) return; t.style.zoom = ''; var need = 1332, have = sc.clientWidth; var z = Math.max(0.72, Math.min(1, (have - 2) / need)); t.style.zoom = z < 1 ? z : ''; }); }
    window.xfFit = fitTables; window.addEventListener('resize', fitTables); setTimeout(fitTables, 50); setTimeout(fitTables, 400);
    if (window.ResizeObserver) { var ro = new ResizeObserver(fitTables); $$('.ssx-scroll').forEach(function (sc) { ro.observe(sc); }); }
    window.xfGrow = function () { $$('[data-xf] textarea').forEach(grow); };
    document.addEventListener('input', function (e) { if (e.target && e.target.tagName === 'TEXTAREA' && e.target.closest && e.target.closest('[data-xf]')) grow(e.target); });
    function bindOne(f) { var k = f.getAttribute('data-field'), v = st.f[k]; if (v !== undefined) f.value = v; f.addEventListener('input', function () { st.f[k] = f.value; save(); }); }
    $$('[data-xf]').forEach(function (box) {
      var id = box.getAttribute('data-xf'), ex = {}, mk = '_xf_' + id, rk = '_xfrows_' + id, mode;
      try { ex = JSON.parse(box.getAttribute('data-xf-ex') || '{}'); } catch (e) {}
      var stt = $('.ssx-state', box), q = function (a) { return $('[data-xf-act="' + a + '"]', box); };
      function flds() { return $$('[data-field]', box); }
      function hasOwn() { return flds().some(function (f) { var v = st.f[f.getAttribute('data-field')]; return v !== undefined && String(v).trim() !== ''; }); }
      function apply(m) {
        mode = m; box.setAttribute('data-xf-mode', m);
        flds().forEach(function (f) { var k = f.getAttribute('data-field'); if (m === 'ex') { f.value = ex[k] !== undefined ? ex[k] : ''; f.readOnly = true; } else { f.value = st.f[k] !== undefined ? st.f[k] : ''; f.readOnly = true; } });
        stt.textContent = m === 'ex' ? 'Worked example, simulated data. Read it as a pattern.' : 'Your earlier entries, read-only.';
        q('try').hidden = true; q('example').hidden = m === 'ex'; q('clear').hidden = true;
        var ar = q('addrow'); if (ar) ar.hidden = true;
        $('.ssx-ask', box).hidden = true; box.dispatchEvent(new CustomEvent('xf-refresh')); window.xfGrow();
      }
      function setMode(m) { st.f[mk] = m; save(); apply(m); }
      box.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-xf-act]'); if (!b) return; var a = b.getAttribute('data-xf-act');
        if (a === 'try') setMode('mine'); else if (a === 'example') setMode('ex');
        else if (a === 'clear') { $('.ssx-ask', box).hidden = false; }
        else if (a === 'clear-no') { $('.ssx-ask', box).hidden = true; }
        else if (a === 'clear-yes') {
          flds().forEach(function (f) { delete st.f[f.getAttribute('data-field')]; });
          $$('.ssx-extra', box).forEach(function (r) { r.parentNode.removeChild(r); }); delete st.f[rk]; st.f[mk] = 'mine'; save(); apply('mine');
        }
        else if (a === 'addrow' && mode === 'mine') { var tr = xfNewRow(box); if (tr) { $$('[data-field]', tr).forEach(bindOne); st.f[rk] = $$('.ssx-extra', box).length; save(); box.dispatchEvent(new CustomEvent('xf-refresh')); var f1 = $('[data-field]', tr); if (f1) f1.focus(); } }
        else if (a === 'wide') { var on = !box.classList.contains('ss-wide-on'); box.classList.toggle('ss-wide-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = on ? 'Show contents list' : 'Full page width';
          var hb = $$('button').filter(function (x) { return x.textContent === (on ? 'Hide contents' : 'Show contents'); })[0]; if (hb) hb.click(); setTimeout(function () { box.scrollIntoView({ block: 'start' }); }, 60); }
        else if (a === 'print') { printXf(box); }
      });
      apply(hasOwn() && st.f[mk] !== 'ex' ? 'mine' : 'ex');
    });
    function printXf(box) {
      var sty = document.createElement('style'); sty.textContent = '@page{size:landscape;margin:8mm}'; document.head.appendChild(sty);
      document.body.classList.add('ssx-printing'); box.classList.add('ssx-print-me');
      function done() { document.body.classList.remove('ssx-printing'); box.classList.remove('ssx-print-me'); if (sty.parentNode) sty.parentNode.removeChild(sty); window.removeEventListener('afterprint', done); }
      window.addEventListener('afterprint', done); setTimeout(function () { window.print(); }, 50);
    }

    /* PFMEA: ratings are whole numbers 1 to 10; Crit = S x O; RPN = S x O x D; colour by share of the maximum (100 and 1000) */
    $$('[data-calc=pfmea]').forEach(function (box) {
      function band(v, max) { var pct = v / max * 100; return pct <= 10 ? 'g' : (pct > 40 ? 'r' : 'y'); }
      function put(c, v, max) {
        c.className = c.className.replace(/\bssx-[gyr]\b/g, '').trim();
        if (v === null) { c.textContent = '\u2013'; c.removeAttribute('title'); return; }
        var b = band(v, max); c.textContent = String(v); c.className += ' ssx-' + b;
        c.title = (max === 100 ? 'Crit ' : 'RPN ') + v + ' is ' + (Math.round(v / max * 1000) / 10) + '% of the maximum (' + max + '): ' + ({ g: 'green, 10% or less', y: 'yellow, 11 to 40%', r: 'red, over 40%' })[b];
      }
      function num(i) { var v = String(i.value).trim(); return /^(10|[1-9])$/.test(v) ? parseInt(v, 10) : null; }
      function calc() {
        $$('tbody tr', box).forEach(function (tr) {
          [['.ssx-s1', '.ssx-o1', '.ssx-d1', '.ssx-c1', '.ssx-p1'], ['.ssx-s2', '.ssx-o2', '.ssx-d2', '.ssx-c2', '.ssx-p2']].forEach(function (g) {
            var S = $(g[0], tr), O = $(g[1], tr), D = $(g[2], tr), C = $(g[3], tr), P = $(g[4], tr); if (!S) return;
            var s = num(S), o = num(O), d = num(D);
            put(C, s && o ? s * o : null, 100); put(P, s && o && d ? s * o * d : null, 1000);
          });
        });
      }
      box.addEventListener('input', function (e) {
        var t = e.target; if (!t.classList || !t.classList.contains('ssx-rate')) return;
        var v = t.value; if (v !== '' && !/^(10|[1-9])$/.test(v)) { t.value = t.getAttribute('data-last') || ''; t.setAttribute('aria-invalid', 'true'); var m = $('.ssx-msg', box); if (m) m.textContent = 'Ratings are whole numbers from 1 to 10.'; }
        else { t.setAttribute('data-last', v); t.removeAttribute('aria-invalid'); var m2 = $('.ssx-msg', box); if (m2) m2.textContent = ''; }
      }, true);
      box.addEventListener('input', calc); box.addEventListener('xf-refresh', function () { $$('.ssx-rate', box).forEach(function (i) { i.setAttribute('data-last', i.value); }); calc(); });
      calc();
    });

    /* revision history for long text */
    $$('table[data-calc=rpn]').forEach(function (tb) {
      function upd() { $$('tbody tr', tb).forEach(function (tr) { var n = $$('input.ss-n', tr).map(function (i) { return parseFloat(i.value); }), c = $('.ss-rpn', tr); if (!c) return; c.textContent = n.length === 3 && n.every(function (v) { return v >= 1 && v <= 10; }) ? String(n[0] * n[1] * n[2]) : '\u2013'; }); }
      tb.addEventListener('input', upd); setTimeout(upd, 0);
    });
    $$('[data-rev]').forEach(function (box) {
      var k = box.getAttribute('data-rev'), ta = $('[data-field="' + k + '"]'), list = $('.lab-revlist', box);
      function paint() {
        list.innerHTML = ''; var rv = st.rev[k] || [];
        if (!rv.length) { list.appendChild(el('li', { class: 'ss-empty', text: 'No saved revisions yet.' })); return; }
        rv.slice().reverse().forEach(function (r, i) {
          var li = el('li', { class: 'ss-item' }); li.appendChild(el('span', { class: 'ss-it', text: 'Revision ' + (rv.length - i) + ' \u00b7 ' + C.fmt(r.at) + ' \u00b7 ' + r.text.trim().split(/\s+/).filter(Boolean).length + ' words' }));
          var b = el('button', { type: 'button', class: 'ss-ib', text: 'Restore', 'aria-label': 'Restore revision ' + (rv.length - i) }); b.addEventListener('click', function () { ta.value = r.text; st.f[k] = r.text; save(); C.say('Revision restored into the box.'); });
          li.appendChild(el('span', { class: 'ss-ctl' }, [b])); list.appendChild(li);
        });
      }
      $('.lab-saverev', box).addEventListener('click', function () { var t = ta.value; if (!t.trim()) { C.say('Nothing to save yet.'); return; } (st.rev[k] = st.rev[k] || []).push({ at: new Date().toISOString(), text: t }); save(); paint(); C.say('Revision saved.'); });
      var wc = $('.lab-wc', box); if (wc) { var upd = function () { var n = ta.value.trim().split(/\s+/).filter(Boolean).length; wc.textContent = n + ' words'; }; ta.addEventListener('input', upd); upd(); }
      paint();
    });

    /* numeric answer check (Yellow lab) */
    var chk = $('#lab-check-nums');
    if (chk) chk.addEventListener('click', function () {
      var ok = 0, n = 0;
      $$('input[data-answer]').forEach(function (i) {
        n++; var fb = i.parentNode.querySelector('.lab-nfb'), v = parseFloat(i.value), a = parseFloat(i.getAttribute('data-answer')), tol = parseFloat(i.getAttribute('data-tol') || '0');
        var good = isFinite(v) && Math.abs(v - a) <= tol; if (good) ok++;
        fb.textContent = !isFinite(v) ? 'Enter a number.' : good ? 'Correct.' : (i.getAttribute('data-hint') || 'Not quite. Recalculate from the table.'); fb.className = 'lab-nfb ' + (good ? 'ok' : 'no');
        st.checks[i.getAttribute('data-field')] = good;
      });
      $('#lab-nums-sum').textContent = ok + ' of ' + n + ' correct.'; save();
    });

    /* calculated answers as multiple choice: pick for an immediate result and the reason, or show the answer. Nothing blocks moving on. */
    var mcs = $$('.lab-mcq');
    if (mcs.length) {
      var sumEl = $('#lab-nums-sum');
      var tally = function () {
        var ok = 0, shown = 0; mcs.forEach(function (q) { var a = st.f['mc_' + q.getAttribute('data-field')]; if (a === 'shown') shown++; else if (a && a === q.getAttribute('data-key')) ok++; });
        if (sumEl) sumEl.textContent = ok + ' of ' + mcs.length + ' correct' + (shown ? ', ' + shown + ' shown' : '') + '.';
      };
      mcs.forEach(function (q) {
        var id = q.getAttribute('data-field'), key = q.getAttribute('data-key'), fb = $('.ss-qfb', q), kk = 'mc_' + id;
        function paint() {
          var a = st.f[kk]; q.classList.remove('ok', 'no');
          $$('label', q).forEach(function (l) { l.classList.remove('ss-right'); });
          if (!a) { fb.textContent = ''; fb.className = 'ss-qfb'; tally(); return; }
          if (a === 'shown') { fb.textContent = q.getAttribute('data-how'); fb.className = 'ss-qfb'; var r0 = $('input[value="' + key + '"]', q); if (r0) r0.parentNode.classList.add('ss-right'); tally(); return; }
          var good = a === key, ex = q.querySelector('[data-e="' + a + '"]');
          fb.textContent = (good ? '' : 'Not quite. ') + (ex ? ex.textContent : ''); fb.className = 'ss-qfb ' + (good ? 'ok' : 'no');
          if (good) { var r1 = $('input[value="' + key + '"]', q); if (r1) r1.parentNode.classList.add('ss-right'); }
          tally();
        }
        $$('input', q).forEach(function (r) { if (st.f[kk] === r.value) r.checked = true; r.addEventListener('change', function () { st.f[kk] = r.value; st.checks[id] = r.value === key; save(); paint(); }); });
        var sb = $('.lab-mc-show', q);
        if (sb) sb.addEventListener('click', function () { $$('input', q).forEach(function (r) { r.checked = false; }); st.f[kk] = 'shown'; st.checks[id] = false; save(); paint(); });
        paint();
      });
    }

    /* retrieval check */
    $$('.ss-q[data-q]').forEach(function (q) {
      var id = q.getAttribute('data-q'), fb = $('.ss-qfb', q);
      function paint() { var a = st.retr[id]; if (!a) { fb.textContent = ''; return; } var good = a === q.getAttribute('data-key'), ex = q.querySelector('[data-e="' + a + '"]'); fb.textContent = (good ? 'Correct. ' : 'Not quite. ') + (ex ? ex.textContent : ''); fb.className = 'ss-qfb ' + (good ? 'ok' : 'no'); }
      $$('input', q).forEach(function (r) { if (st.retr[id] === r.value) r.checked = true; r.addEventListener('change', function () { st.retr[id] = r.value; save(); paint(); }); }); paint();
    });

    /* inline decision with feedback (kept apart from scored banks) */
    $$('.lab-decide').forEach(function (q) {
      var id = q.getAttribute('data-d'), fb = $('.ss-qfb', q), key = q.getAttribute('data-key');
      function paint() { var a = st.f['d_' + id]; if (!a) { fb.textContent = ''; return; } var ex = q.querySelector('[data-e="' + a + '"]'); fb.textContent = (a === key ? 'Best supported. ' : 'Not the best supported. ') + (ex ? ex.textContent : ''); fb.className = 'ss-qfb ' + (a === key ? 'ok' : 'no'); }
      $$('input', q).forEach(function (r) { if (st.f['d_' + id] === r.value) r.checked = true; r.addEventListener('change', function () { st.f['d_' + id] = r.value; save(); paint(); }); }); paint();
    });

    /* lab submit, solution gate, rubric, completion */
    var sub = $('#lab-submit'), after = $$('[data-after]'), miss = $('#lab-miss');
    function reveal(on) { after.forEach(function (a) { a.hidden = !on; }); }
    reveal(!!(R && (R.status === 'submitted' || R.status === 'complete')));
    if (sub) sub.addEventListener('click', function () {
      var need = $$('[data-required]').filter(function (f) { var v = st.f[f.getAttribute('data-field')]; return !v || (typeof v === 'string' && v.trim().length < parseInt(f.getAttribute('data-required') || '1', 10)); }).map(function (f) { return f.getAttribute('data-label') || f.getAttribute('data-field'); });
      if (need.length) { miss.hidden = false; miss.textContent = 'Before you submit, complete: ' + need.join('; ') + '.'; miss.focus(); return; }
      miss.hidden = true; (st.subs = st.subs || []).push({ at: new Date().toISOString(), version: D.version, f: JSON.parse(JSON.stringify(st.f)) });
      save({ status: R && R.status === 'complete' ? 'complete' : 'submitted' }); reveal(true); setStatus(); C.say('Submitted. The model response is now visible below.');
      var t = $('#lab-solution'); if (t) { t.setAttribute('tabindex', '-1'); t.focus(); }
    });
    var skip = $('#lab-skip');
    if (skip) skip.addEventListener('click', function () { reveal(true); var t = $('#lab-solution'); if (t) { t.setAttribute('tabindex', '-1'); t.scrollIntoView({ block: 'start' }); t.focus({ preventScroll: true }); } });
    $$('details[data-opt]').forEach(function (d) { if ($$('[data-field]', d).some(function (f) { var v = st.f[f.getAttribute('data-field')]; return v && String(v).trim(); })) d.open = true; });
    function rubricSum() {
      var sum = 0, max = 0; $$('.lab-rub').forEach(function (g) { var k = g.getAttribute('data-rub'), m = parseInt(g.getAttribute('data-max'), 10); max += m; if (st.rub[k] !== undefined) sum += st.rub[k]; });
      var o = $('#lab-rub-total'); if (o) o.textContent = 'Self-score: ' + sum + ' of ' + max + ' (separate from any quiz percentage).'; var done = $$('.lab-rub').every(function (g) { return st.rub[g.getAttribute('data-rub')] !== undefined; });
      return done;
    }
    $$('.lab-rub').forEach(function (g) { var k = g.getAttribute('data-rub'); $$('input', g).forEach(function (r) { if (st.rub[k] === parseInt(r.value, 10)) r.checked = true; r.addEventListener('change', function () { st.rub[k] = parseInt(r.value, 10); save(); rubricSum(); }); }); }); rubricSum();
    var rv = $('#lab-review');
    if (rv) { if (R && R.status === 'complete') { rv.disabled = true; rv.textContent = 'Feedback reviewed'; } rv.addEventListener('click', function () { save({ status: 'complete', reviewedAt: new Date().toISOString() }); C.completeLesson(lessonId); rv.disabled = true; rv.textContent = 'Feedback reviewed'; setStatus(); C.say('Lesson marked complete.'); }); }
    var ex = $('#lab-export'); if (ex) ex.addEventListener('click', function () {
      var out = '# Project evidence: ' + (document.querySelector('h1') || {}).textContent + '\n\nSimulated data, fictional manufacturer Prairie Works. Exported ' + C.fmt(new Date().toISOString()) + '. Content version ' + D.version + '.\n\n';
      $$('[data-export]').forEach(function (f) { out += '## ' + f.getAttribute('data-export') + '\n' + (st.f[f.getAttribute('data-field')] || '(empty)') + '\n\n'; }); C.getOut('lesson-evidence.md', out, 'text/markdown'); });
    $$('.ss-prev').forEach(function (el) {
      var list = []; try { list = JSON.parse(el.getAttribute('data-prev') || '[]'); } catch (e) {}
      var rows = list.filter(function (p) { var v = st.f[p[0]]; return v !== undefined && String(v).trim() !== ''; });
      if (!rows.length) { el.parentNode.removeChild(el); return; }
      el.hidden = false; el.className = 'ss-callout';
      var h = document.createElement('p'); h.innerHTML = '<b>What you typed earlier</b> <span class="ss-dim">(read-only)</span>'; el.appendChild(h);
      var dl = document.createElement('dl'); rows.forEach(function (p) { var dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = p[1]; dd.textContent = String(st.f[p[0]]); dl.appendChild(dt); dl.appendChild(dd); }); el.appendChild(dl);
    });
    var rst = $('#lab-restart');
    if (rst) rst.addEventListener('click', function () { Object.keys(st.f).forEach(function (k) { if (/^(mc_|d_)/.test(k)) delete st.f[k]; }); save(); location.reload(); });
    var rs = $('#lab-reset'), rc = $('#lab-reset-confirm');
    if (rs) { rs.addEventListener('click', function () { rc.hidden = false; $('#lab-reset-yes').focus(); }); $('#lab-reset-no').addEventListener('click', function () { rc.hidden = true; rs.focus(); });
      $('#lab-reset-yes').addEventListener('click', function () { st.f = {}; st.checks = {}; save(); location.reload(); }); }

    /* ---- widgets ---- */
    var W = $('[data-widget]'); if (W) ({ variation: wVariation, interaction: wInteraction, portfolio: wPortfolio, metrics: wMetrics, pareto: wPareto, costtonne: wCostTonne, cpm: wCpm, stats: wStats, cap: wCap })[W.getAttribute('data-widget')](W);

    function wMetrics(w) {
      var n = $('#m-n'), d = $('#m-def'), x = $('#m-dfx'), k = $('#m-chk'), out = $('#m-out'), msg = $('#m-msg'), prev = null;
      function f(v, nd) { return v.toLocaleString('en-CA', { minimumFractionDigits: nd, maximumFractionDigits: nd }); }
      function calc() {
        var N = +n.value, D = +d.value, X = +x.value, K = +k.value;
        if (!(N >= 1 && K >= 1 && D >= 0 && X >= 0)) { msg.textContent = 'Enter whole numbers: at least 1 shipment and 1 check.'; return; }
        if (D > N) { msg.textContent = 'Defective shipments cannot exceed the shipments inspected.'; return; }
        if (X < D) { msg.textContent = 'Every defective shipment has at least one defect, so defects cannot be fewer than defective shipments.'; return; }
        if (X > N * K) { msg.textContent = 'There are only ' + (N * K) + ' chances for a defect (shipments times checks).'; return; }
        msg.textContent = '';
        var rows = [['Percent defective shipments', f(100 * D / N, 1) + '%'], ['First-pass yield', f(100 * (N - D) / N, 1) + '%'], ['Defects per unit (DPU)', f(X / N, 3)], ['DPMO', f(X / (N * K) * 1e6, 0)]];
        out.innerHTML = '';
        rows.forEach(function (r, i) {
          var tr = document.createElement('tr'), a = document.createElement('th'), b = document.createElement('td'), c = document.createElement('td');
          a.scope = 'row'; a.textContent = r[0]; b.textContent = r[1]; c.textContent = prev && prev[i] !== r[1] ? 'changed' : ''; tr.appendChild(a); tr.appendChild(b); tr.appendChild(c); out.appendChild(tr);
        });
        prev = rows.map(function (r) { return r[1]; });
      }
      [n, d, x, k].forEach(function (e) { e.addEventListener('input', calc); }); calc();
    }

    function wCpm(w) {
      var net = JSON.parse(w.getAttribute('data-net')), inputs = [];
      var tbl = document.createElement('table'), body = document.createElement('tbody'), out = document.createElement('p'); out.setAttribute('role', 'status');
      tbl.className = 'ss-fill'; tbl.innerHTML = '<caption>Change a duration in days (whole numbers, 1 or more)</caption><thead><tr><th scope="col">Task</th><th scope="col">After</th><th scope="col">Days</th><th scope="col">Start</th><th scope="col">Finish</th><th scope="col">Slack</th></tr></thead>';
      var cells = [];
      net.forEach(function (t, i) {
        var tr = document.createElement('tr'), th = document.createElement('th'), a = document.createElement('td'), d = document.createElement('td'), inp = document.createElement('input');
        th.scope = 'row'; th.textContent = t[0]; a.textContent = t[2].length ? t[2].join(', ') : 'none'; inp.type = 'number'; inp.min = '1'; inp.step = '1'; inp.value = t[1]; inp.setAttribute('aria-label', 'Task ' + t[0] + ' days');
        inp.addEventListener('input', calc); inputs.push(inp); d.appendChild(inp); tr.appendChild(th); tr.appendChild(a); tr.appendChild(d);
        var c = [document.createElement('td'), document.createElement('td'), document.createElement('td')]; c.forEach(function (x) { tr.appendChild(x); }); cells.push(c); body.appendChild(tr);
      });
      tbl.appendChild(body); w.appendChild(tbl); w.appendChild(out);
      function calc() {
        var es = {}, ef = {}, ls = {}, lf = {}, dur = {};
        net.forEach(function (t, i) { var v = Math.floor(+inputs[i].value); dur[t[0]] = v >= 1 ? v : 1; });
        net.forEach(function (t) { es[t[0]] = Math.max.apply(null, [0].concat(t[2].map(function (p) { return ef[p]; }))); ef[t[0]] = es[t[0]] + dur[t[0]]; });
        var end = Math.max.apply(null, Object.keys(ef).map(function (k) { return ef[k]; }));
        for (var i = net.length - 1; i >= 0; i--) { var n = net[i][0], succ = net.filter(function (m) { return m[2].indexOf(n) >= 0; }); lf[n] = succ.length ? Math.min.apply(null, succ.map(function (m) { return ls[m[0]]; })) : end; ls[n] = lf[n] - dur[n]; }
        var crit = [];
        net.forEach(function (t, i) { var sl = ls[t[0]] - es[t[0]]; cells[i][0].textContent = es[t[0]]; cells[i][1].textContent = ef[t[0]]; cells[i][2].textContent = sl + (sl === 0 ? ' (critical)' : ''); if (sl === 0) crit.push(t[0]); });
        out.textContent = 'Project length: ' + end + ' days. Critical path (no slack): ' + crit.join(', ') + '. A delay on any of these moves the finish date.';
      }
      calc();
    }

    function wStats(w) {
      var unit = w.getAttribute('data-unit') || '', NS = 'http://www.w3.org/2000/svg';
      var lab = document.createElement('label'), inp = document.createElement('input'), out = document.createElement('table'), svg = document.createElementNS(NS, 'svg'), st = document.createElement('p'); st.setAttribute('role', 'status');
      lab.textContent = 'Values, separated by commas '; inp.type = 'text'; inp.value = w.getAttribute('data-vals'); inp.setAttribute('aria-label', 'Values'); inp.style.minWidth = '70%'; lab.appendChild(inp);
      svg.setAttribute('viewBox', '0 0 560 110'); svg.setAttribute('class', 'ss-fig'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Dot plot of the values with the mean marked');
      w.appendChild(lab); w.appendChild(out); w.appendChild(svg); w.appendChild(st); inp.addEventListener('input', go);
      function f(x) { return (Math.round(x * 100) / 100).toString(); }
      function go() {
        var v = inp.value.split(/[ ,;]+/).map(Number).filter(function (x) { return isFinite(x) && x !== 0 || x === 0; }), t = inp.value.split(/[ ,;]+/).filter(function (x) { return x !== ''; });
        v = t.map(Number).filter(function (x) { return isFinite(x); });
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        if (v.length < 2) { out.innerHTML = ''; st.textContent = 'Enter at least two numbers.'; return; }
        var n = v.length, s = v.slice().sort(function (a, b) { return a - b; }), mean = v.reduce(function (a, b) { return a + b; }, 0) / n;
        var med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2, sd = Math.sqrt(v.reduce(function (a, b) { return a + (b - mean) * (b - mean); }, 0) / (n - 1));
        var cnt = {}, best = 0, modes = []; v.forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; best = Math.max(best, cnt[x]); }); Object.keys(cnt).forEach(function (k) { if (cnt[k] === best && best > 1) modes.push(k); });
        out.className = 'ss-fill'; out.innerHTML = '<thead><tr><th scope="col">Measure</th><th scope="col">Value</th></tr></thead><tbody><tr><th scope="row">Count</th><td>' + n + '</td></tr><tr><th scope="row">Mean</th><td>' + f(mean) + ' ' + unit + '</td></tr><tr><th scope="row">Median</th><td>' + f(med) + ' ' + unit + '</td></tr><tr><th scope="row">Mode</th><td>' + (modes.length ? modes.join(', ') : 'none') + '</td></tr><tr><th scope="row">Range</th><td>' + f(s[n - 1] - s[0]) + ' ' + unit + '</td></tr><tr><th scope="row">Sample standard deviation</th><td>' + f(sd) + ' ' + unit + '</td></tr></tbody>';
        var lo = s[0], hi = s[n - 1], span = (hi - lo) || 1, x0 = 30, x1 = 530;
        function X(x) { return x0 + (x - lo) / span * (x1 - x0); }
        function el(nm, a, tx) { var e = document.createElementNS(NS, nm); for (var k in a) e.setAttribute(k, a[k]); if (tx != null) e.textContent = tx; svg.appendChild(e); return e; }
        el('line', { x1: x0, y1: 70, x2: x1, y2: 70, stroke: '#555555' });
        var stack = {}; s.forEach(function (x) { var key = Math.round(X(x) / 8); stack[key] = (stack[key] || 0) + 1; el('circle', { cx: X(x), cy: 64 - 9 * (stack[key] - 1), r: 4, fill: '#1F63C6' }); });
        el('line', { x1: X(mean), y1: 20, x2: X(mean), y2: 76, stroke: '#222222', 'stroke-dasharray': '4 3' }); el('text', { x: X(mean), y: 14, 'text-anchor': 'middle', 'font-size': 12, fill: '#222222' }, 'mean ' + f(mean));
        el('text', { x: x0, y: 94, 'font-size': 12, fill: '#555555' }, f(lo)); el('text', { x: x1, y: 94, 'text-anchor': 'end', 'font-size': 12, fill: '#555555' }, f(hi));
        st.textContent = 'Mean ' + f(mean) + ', median ' + f(med) + '. ' + (Math.abs(mean - med) > 0.1 * sd ? 'The mean and median differ: look for an unusual value or two groups.' : 'The mean and median are close.');
      }
      go();
    }

    function wCap(w) {
      var NS = 'http://www.w3.org/2000/svg', f = ['mean', 'sd', 'lsl', 'usl'], lab = { mean: 'Mean', sd: 'Standard deviation', lsl: 'Lower limit', usl: 'Upper limit' }, inp = {}, out = document.createElement('table'), svg = document.createElementNS(NS, 'svg'), st = document.createElement('p'); st.setAttribute('role', 'status');
      var box = document.createElement('table'), bb = document.createElement('tbody'); box.className = 'ss-fill'; box.innerHTML = '<caption>Change any value</caption>';
      f.forEach(function (k) { var tr = document.createElement('tr'), th = document.createElement('th'), td = document.createElement('td'), i = document.createElement('input'); th.scope = 'row'; th.textContent = lab[k]; i.type = 'number'; i.step = 'any'; i.value = w.getAttribute('data-' + k); i.setAttribute('aria-label', lab[k]); i.addEventListener('input', go); inp[k] = i; td.appendChild(i); tr.appendChild(th); tr.appendChild(td); bb.appendChild(tr); });
      box.appendChild(bb); svg.setAttribute('viewBox', '0 0 560 150'); svg.setAttribute('class', 'ss-fig'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Normal curve against the limits');
      w.appendChild(box); w.appendChild(out); w.appendChild(svg); w.appendChild(st);
      function erf(x) { var s = x < 0 ? -1 : 1; x = Math.abs(x); var t = 1 / (1 + 0.3275911 * x); var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return s * y; }
      function cdf(z) { return 0.5 * (1 + erf(z / Math.SQRT2)); }
      function go() {
        var m = +inp.mean.value, s = +inp.sd.value, lo = +inp.lsl.value, hi = +inp.usl.value; while (svg.firstChild) svg.removeChild(svg.firstChild);
        if (!(s > 0) || !(hi > lo)) { out.innerHTML = ''; st.textContent = 'Enter a standard deviation above zero and an upper limit above the lower limit.'; return; }
        var cp = (hi - lo) / (6 * s), cpk = Math.min(hi - m, m - lo) / (3 * s), pl = cdf((lo - m) / s), ph = 1 - cdf((hi - m) / s);
        out.className = 'ss-fill'; out.innerHTML = '<thead><tr><th scope="col">Measure</th><th scope="col">Value</th></tr></thead><tbody><tr><th scope="row">Cp</th><td>' + cp.toFixed(2) + '</td></tr><tr><th scope="row">Cpk</th><td>' + cpk.toFixed(2) + '</td></tr><tr><th scope="row">Below the lower limit</th><td>' + Math.round(pl * 1e6) + ' per million</td></tr><tr><th scope="row">Above the upper limit</th><td>' + Math.round(ph * 1e6) + ' per million</td></tr></tbody>';
        var a = Math.min(lo, m - 4 * s), b = Math.max(hi, m + 4 * s), X = function (x) { return 20 + (x - a) / (b - a) * 520; }, pts = [];
        for (var i = 0; i <= 100; i++) { var x = a + (b - a) * i / 100, y = Math.exp(-0.5 * Math.pow((x - m) / s, 2)); pts.push(X(x).toFixed(1) + ',' + (110 - 90 * y).toFixed(1)); }
        function el(n, at, t) { var e = document.createElementNS(NS, n); for (var k in at) e.setAttribute(k, at[k]); if (t != null) e.textContent = t; svg.appendChild(e); }
        el('line', { x1: 20, y1: 110, x2: 540, y2: 110, stroke: '#555555' }); el('polyline', { points: pts.join(' '), fill: 'none', stroke: '#1F63C6', 'stroke-width': 2.5 });
        [[lo, 'LSL ' + lo], [hi, 'USL ' + hi]].forEach(function (L) { el('line', { x1: X(L[0]), y1: 15, x2: X(L[0]), y2: 110, stroke: '#222222', 'stroke-dasharray': '5 4' }); el('text', { x: X(L[0]), y: 128, 'text-anchor': X(L[0]) < 70 ? 'start' : (X(L[0]) > 490 ? 'end' : 'middle'), 'font-size': 12, fill: '#222222' }, L[1]); });
        el('text', { x: X(m), y: 142, 'text-anchor': 'middle', 'font-size': 12, fill: '#555555' }, 'mean ' + m);
        st.textContent = cpk >= 1.33 ? 'Cpk of ' + cpk.toFixed(2) + ' meets the usual 1.33 minimum.' : 'Cpk of ' + cpk.toFixed(2) + ' is below 1.33. ' + (cp - cpk > 0.15 ? 'Cp is higher: centring would help.' : 'The spread is the main issue.');
      }
      go();
    }

    function wPareto(w) {
      var cats = w.getAttribute('data-cats').split('|'), vals = w.getAttribute('data-vals').split(',').map(Number), NS = 'http://www.w3.org/2000/svg';
      var tbl = document.createElement('table'), body = document.createElement('tbody'), inputs = [];
      tbl.className = 'ss-fill'; tbl.innerHTML = '<caption>Change a count (whole numbers, 0 or more)</caption><thead><tr><th scope="col">Category</th><th scope="col">Count</th></tr></thead>';
      cats.forEach(function (c, i) {
        var tr = document.createElement('tr'), th = document.createElement('th'), td = document.createElement('td'), inp = document.createElement('input');
        th.scope = 'row'; th.textContent = c; inp.type = 'number'; inp.min = '0'; inp.step = '1'; inp.value = vals[i]; inp.setAttribute('aria-label', c + ' count');
        inp.addEventListener('input', draw); inputs.push(inp); td.appendChild(inp); tr.appendChild(th); tr.appendChild(td); body.appendChild(tr);
      });
      tbl.appendChild(body); w.appendChild(tbl);
      var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 560 290'); svg.setAttribute('role', 'img'); svg.setAttribute('class', 'ss-fig'); svg.setAttribute('aria-label', 'Pareto chart of the counts above');
      var out = document.createElement('p'); out.setAttribute('role', 'status'); w.appendChild(svg); w.appendChild(out);
      function el(n, a, t) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; svg.appendChild(e); return e; }
      function draw() {
        var data = cats.map(function (c, i) { var v = Math.floor(+inputs[i].value); return { c: c, v: (v >= 0 ? v : 0) }; });
        var other = data.filter(function (d) { return d.c === 'Other'; }), rest = data.filter(function (d) { return d.c !== 'Other'; });
        rest.sort(function (a, b) { return b.v - a.v; }); data = rest.concat(other);
        var tot = data.reduce(function (s, d) { return s + d.v; }, 0);
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        if (!tot) { out.textContent = 'Enter at least one count above zero.'; return; }
        var x0 = 56, x1 = 520, y0 = 20, y1 = 210, bw = (x1 - x0) / data.length, mx = Math.max.apply(null, data.map(function (d) { return d.v; })), run = 0, pts = [], hit = null;
        var ink = '#222222', muted = '#555555';
        el('line', { x1: x0, y1: y1, x2: x1, y2: y1, stroke: muted }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1, stroke: muted });
        data.forEach(function (d, i) {
          var h = (y1 - y0) * d.v / mx, bx = x0 + i * bw + bw * 0.15;
          el('rect', { x: bx, y: y1 - h, width: bw * 0.7, height: h, fill: '#1F63C6' });
          el('text', { x: bx + bw * 0.35, y: (h >= 22 ? y1 - h + 16 : y1 - h - 5), 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: (h >= 22 ? '#FFFFFF' : ink) }, d.v);
          (function (t, width) { var words = t.split(' '), lines = [], cur = ''; words.forEach(function (wd) { if (cur && (cur + ' ' + wd).length > width) { lines.push(cur); cur = wd; } else cur = cur ? cur + ' ' + wd : wd; }); lines.push(cur); lines.slice(0, 3).forEach(function (ln, k) { el('text', { x: bx + bw * 0.35, y: y1 + 17 + 13 * k, 'text-anchor': 'middle', 'font-size': 11.5, fill: ink }, ln); }); })(d.c, Math.max(8, Math.floor(bw / 6.4)));
          run += d.v; var pc = 100 * run / tot; pts.push((bx + bw * 0.35) + ',' + (y1 - (y1 - y0) * pc / 100)); if (hit === null && pc >= 80) hit = i + 1;
        });
        el('line', { x1: x0, y1: y1 - (y1 - y0) * 0.8, x2: x1, y2: y1 - (y1 - y0) * 0.8, stroke: muted, 'stroke-dasharray': '4 3' }); el('text', { x: x1 + 4, y: y1 - (y1 - y0) * 0.8 + 4, 'font-size': 11, fill: muted }, '80%');
        el('polyline', { points: pts.join(' '), fill: 'none', stroke: ink, 'stroke-width': 2 });
        el('text', { x: 8, y: 14, 'font-size': 12, fill: muted }, 'Count');
        var top = data[0], share = 100 * top.v / tot;
        out.textContent = 'Total ' + tot + '. Largest: ' + top.c + ' at ' + share.toFixed(1) + '%. ' + hit + ' of ' + data.length + ' categories reach 80% of the total.' + (share < 100 / data.length * 1.3 ? ' The bars are close to even, so this chart gives little priority; try another breakdown.' : '');
      }
      draw();
    }

    function wCostTonne(w) {
      var A = function (n) { return +w.getAttribute('data-' + n); };
      var fields = [['charged', 'Tonnes charged', A('charged')], ['good', 'Good tonnes shipped', A('good')], ['scrap', 'Scrap remelted (t)', A('scrap')], ['rmprice', 'Raw material price ($ per tonne charged)', A('rmprice')], ['credit', 'Scrap credit ($ per tonne)', A('credit')], ['sell', 'Selling price ($ per good tonne)', A('sell')], ['labour', 'Direct labour for the week ($)', A('labour')], ['varconv', 'Energy and consumables ($)', A('varconv')], ['fixoh', 'Other fixed overhead ($)', A('fixoh')]];
      var tbl = document.createElement('table'), body = document.createElement('tbody'), inp = {}, out = document.createElement('table'), msg = document.createElement('p');
      tbl.className = 'ss-fill'; tbl.innerHTML = '<caption>Change any input (simulated data)</caption><thead><tr><th scope="col">Input</th><th scope="col">Value</th></tr></thead>';
      fields.forEach(function (f) { var tr = document.createElement('tr'), th = document.createElement('th'), td = document.createElement('td'), i = document.createElement('input'); th.scope = 'row'; th.textContent = f[1]; i.type = 'number'; i.step = 'any'; i.min = '0'; i.value = f[2]; i.setAttribute('aria-label', f[1]); i.addEventListener('input', calc); inp[f[0]] = i; td.appendChild(i); tr.appendChild(th); tr.appendChild(td); body.appendChild(tr); });
      tbl.appendChild(body); out.className = 'ss-fill'; out.innerHTML = '<caption>Results</caption><thead><tr><th scope="col">Measure</th><th scope="col">Value</th></tr></thead>'; var ob = document.createElement('tbody'); out.appendChild(ob);
      msg.setAttribute('role', 'status'); w.appendChild(tbl); w.appendChild(msg); w.appendChild(out);
      function f2(v, d) { return v.toLocaleString('en-CA', { minimumFractionDigits: d, maximumFractionDigits: d }); }
      function calc() {
        var v = {}; for (var k in inp) v[k] = +inp[k].value;
        if (!(v.charged > 0 && v.good > 0)) { msg.textContent = 'Charged and good tonnes must be above zero.'; return; }
        if (v.good > v.charged) { msg.textContent = 'Good tonnes cannot exceed tonnes charged.'; return; }
        if (v.scrap > v.charged - v.good) { msg.textContent = 'Scrap remelted cannot be more than the tonnes lost (' + f2(v.charged - v.good, 0) + ').'; return; }
        msg.textContent = '';
        var rm = v.charged * v.rmprice - v.scrap * v.credit, rmT = rm / v.good, conv = v.labour + v.varconv + v.fixoh, convT = conv / v.good, cost = rmT + convT, cm = v.sell - rmT - v.varconv / v.good, gm = v.sell - cost;
        var rows = [['Material yield', f2(100 * v.good / v.charged, 1) + '%'], ['Net raw material per good tonne', '$' + f2(rmT, 2)], ['Conversion cost per good tonne', '$' + f2(convT, 2)], ['Total cost per good tonne', '$' + f2(cost, 2)], ['Contribution margin per good tonne', '$' + f2(cm, 2)], ['Gross margin per good tonne', '$' + f2(gm, 2)]];
        ob.innerHTML = ''; rows.forEach(function (r) { var tr = document.createElement('tr'), a = document.createElement('th'), b = document.createElement('td'); a.scope = 'row'; a.textContent = r[0]; b.textContent = r[1]; tr.appendChild(a); tr.appendChild(b); ob.appendChild(tr); });
        if (gm < 0) msg.textContent = 'Gross margin is negative at these inputs.';
      }
      calc();
    }

    function wVariation(w) {
      var m = $('#v-mean'), s = $('#v-sd'), out = $('#v-out'), svg = $('#v-svg'), L = -2, U = 2;
      function draw() {
        var mu = parseFloat(m.value), sd = parseFloat(s.value); $('#v-mean-o').textContent = (1000 + mu).toFixed(1) + ' mm'; $('#v-sd-o').textContent = sd.toFixed(2) + ' mm';
        var lo = Phi((L - mu) / sd), hi = 1 - Phi((U - mu) / sd), tot = lo + hi;
        out.textContent = (100 * tot).toFixed(1) + '% of tubes fall outside 998 to 1002 mm.';
        var W0 = 420, H0 = 170, x = function (v) { return 20 + (v + 4) / 8 * (W0 - 40); }, pts = [], ymax = 0.8;
        for (var i = 0; i <= 160; i++) { var v = -4 + i * 8 / 160, d = Math.exp(-Math.pow((v - mu) / sd, 2) / 2) / (sd * 2.5066282746), y = H0 - 24 - Math.min(d / ymax, 1) * (H0 - 44); pts.push([x(v), y]); }
        var path = 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L'); var base = H0 - 24;
        function area(a, b) { var q = pts.filter(function (p, i) { var v = -4 + i * 8 / 160; return v >= a && v <= b; }); if (q.length < 2) return ''; return 'M' + q[0][0] + ' ' + base + 'L' + q.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + 'L' + q[q.length - 1][0] + ' ' + base + 'Z'; }
        svg.innerHTML = '<rect x="' + x(L) + '" y="8" width="' + (x(U) - x(L)) + '" height="' + (base - 8) + '" fill="#E3F2E6"/><path d="' + area(-4, L) + '" fill="#F2A7AB"/><path d="' + area(U, 4) + '" fill="#F2A7AB"/><path d="' + path + '" fill="none" stroke="#1F63C6" stroke-width="2"/>' +
          '<line x1="' + x(L) + '" x2="' + x(L) + '" y1="8" y2="' + base + '" stroke="#2E9D3A" stroke-width="1.4"/><line x1="' + x(U) + '" x2="' + x(U) + '" y1="8" y2="' + base + '" stroke="#2E9D3A" stroke-width="1.4"/><line x1="20" x2="' + (W0 - 20) + '" y1="' + base + '" y2="' + base + '" stroke="#8C8C8C"/>' +
          '<text x="' + x(L) + '" y="' + (H0 - 6) + '" text-anchor="middle" fill="#222" font-size="12">998</text><text x="' + x(0) + '" y="' + (H0 - 6) + '" text-anchor="middle" fill="#222" font-size="12">1000</text><text x="' + x(U) + '" y="' + (H0 - 6) + '" text-anchor="middle" fill="#222" font-size="12">1002</text>';
        svg.setAttribute('aria-label', 'Spread of tube lengths with average ' + (1000 + mu).toFixed(1) + ' mm and standard deviation ' + sd.toFixed(2) + ' mm. ' + (100 * tot).toFixed(1) + ' percent fall outside the tolerance.');
        st.f.v_mean = m.value; st.f.v_sd = s.value; save();
      }
      function Phi(z) { return phi(z); }
      if (st.f.v_mean) m.value = st.f.v_mean; if (st.f.v_sd) s.value = st.f.v_sd; m.addEventListener('input', draw); s.addEventListener('input', draw);
      $$('[data-preset]').forEach(function (b) { b.addEventListener('click', function () { var p = b.getAttribute('data-preset').split(','); m.value = p[0]; s.value = p[1]; draw(); C.say(b.textContent + ': ' + out.textContent); }); }); draw();
    }

    function wInteraction(w) {
      var data = JSON.parse(w.getAttribute('data-cells')), raw = $('#i-raw'), svg = $('#i-svg');
      function draw() {
        var W0 = 420, H0 = 260, x = { day: 120, night: 320 }, y = function (v) { return H0 - 40 - (v - 5) / 12 * (H0 - 70); }, s = '', col = { manual: '#1F63C6', auto: '#D4202A' };
        for (var t = 6; t <= 16; t += 2) s += '<line x1="60" x2="380" y1="' + y(t) + '" y2="' + y(t) + '" stroke="#E6E6E6"/><text x="50" y="' + (y(t) + 4) + '" text-anchor="end" fill="#555" font-size="11">' + t + '</text>';
        ['manual', 'auto'].forEach(function (a) {
          s += '<path d="M' + x.day + ' ' + y(data.mean[a + '-day']) + 'L' + x.night + ' ' + y(data.mean[a + '-night']) + '" stroke="' + col[a] + '" stroke-width="2.5" fill="none"' + (a === 'auto' ? ' stroke-dasharray="7 4"' : '') + '/>';
          ['day', 'night'].forEach(function (b, j) {
            if (raw.checked) data.raw[a + '-' + b].forEach(function (v, i) { s += '<circle cx="' + (x[b] + (i - 2.5) * 6 + (a === 'auto' ? 3 : -3)) + '" cy="' + y(v) + '" r="3" fill="' + col[a] + '" fill-opacity=".55"/>'; });
            s += '<circle cx="' + x[b] + '" cy="' + y(data.mean[a + '-' + b]) + '" r="5.5" fill="' + col[a] + '" stroke="#fff" stroke-width="1.5"/>';
          });
        });
        s += '<text x="' + x.day + '" y="' + (H0 - 18) + '" text-anchor="middle" fill="#222" font-size="12">Day shift</text><text x="' + x.night + '" y="' + (H0 - 18) + '" text-anchor="middle" fill="#222" font-size="12">Night shift</text><text x="14" y="' + (H0 / 2) + '" transform="rotate(-90 14 ' + (H0 / 2) + ')" text-anchor="middle" fill="#222" font-size="11">Record preparation time (min)</text>' +
          '<text x="' + (x.day - 8) + '" y="' + (y(data.mean['manual-day']) - 12) + '" text-anchor="end" fill="' + col.manual + '" font-size="12">Manual</text><text x="' + (x.day + 10) + '" y="' + (y(data.mean['auto-day']) + 20) + '" fill="' + col.auto + '" font-size="12">Automated</text>';
        svg.innerHTML = s; svg.setAttribute('aria-label', 'Interaction plot of mean record preparation time. Manual entry: ' + data.mean['manual-day'] + ' minutes on days, ' + data.mean['manual-night'] + ' at night. Automated entry: ' + data.mean['auto-day'] + ' on days, ' + data.mean['auto-night'] + ' at night. The lines are not parallel.' + (raw.checked ? ' Individual runs are also shown.' : ''));
        st.f.i_raw = raw.checked; save();
      }
      raw.checked = !!st.f.i_raw; raw.addEventListener('change', draw); draw();
    }

    function wPortfolio(w) {
      var P = JSON.parse(w.getAttribute('data-proj')), cap = $('#p-cap'), man = $('#p-man'), boxes = $$('input[name=p-sel]'), sum = $('#p-sum'), tb = $('#p-table');
      function plans() { var keys = Object.keys(P).sort(), out = [], capv = parseInt(cap.value, 10) || 0, mand = man.value; for (var m = 0; m < Math.pow(2, keys.length); m++) { var sel = keys.filter(function (k, i) { return m >> i & 1; }), h = 0, b = 0; sel.forEach(function (k) { h += P[k][0]; b += P[k][1]; }); out.push({ sel: sel, h: h, b: b, fits: h <= capv && (!mand || sel.indexOf(mand) >= 0) }); } return out; }
      function draw() {
        var capv = parseInt(cap.value, 10) || 0, sel = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; }), h = 0, b2 = 0; sel.forEach(function (k) { h += P[k][0]; b2 += P[k][1]; });
        var mand = man.value, ok = h <= capv && (!mand || sel.indexOf(mand) >= 0);
        sum.textContent = 'Your selection: ' + (sel.join(' + ') || 'nothing') + '. ' + h + ' of ' + capv + ' hours, ' + money(b2) + ' expected annual net benefit. ' + (ok ? 'Feasible.' : (h > capv ? 'Over capacity by ' + (h - capv) + ' hours.' : 'Missing the mandatory project ' + mand + '.'));
        var best = Math.max.apply(null, plans().filter(function (p) { return p.fits; }).map(function (p) { return p.b; }));
        tb.innerHTML = ''; plans().sort(function (a, b) { return b.b - a.b; }).forEach(function (p) { var tr = el('tr', { class: p.fits && p.b === best ? 'best' : '' }, [el('th', { scope: 'row', text: p.sel.join(' + ') || 'None' }), el('td', { text: String(p.h) }), el('td', { text: money(p.b) }), el('td', { text: p.fits ? (p.b === best ? 'Feasible, best' : 'Feasible') : 'Not feasible' })]); tb.appendChild(tr); });
        st.f.p_cap = cap.value; st.f.p_man = man.value; st.f.p_sel = sel.join(','); save();
      }
      if (st.f.p_cap) cap.value = st.f.p_cap; if (st.f.p_man) man.value = st.f.p_man; (st.f.p_sel || '').split(',').forEach(function (k) { boxes.forEach(function (b) { if (b.value === k) b.checked = true; }); });
      [cap, man].forEach(function (x) { x.addEventListener('input', draw); x.addEventListener('change', draw); }); boxes.forEach(function (b) { b.addEventListener('change', draw); }); draw();
    }

    function goXf(id) { var c = document.getElementById(id); if (!c) return; show('try'); try { history.replaceState(null, '', '#' + id); } catch (x) {} setTimeout(function () { c.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80); }
    function goCharter() { goXf('charter'); }
    document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-open-charter],[data-open-xf]'); if (a) { e.preventDefault(); goXf(a.getAttribute('data-open-xf') || 'charter'); } });
    C.saveBanner(); setStatus(); var hs = (location.hash || '').slice(1); show(['learn', 'example', 'try', 'check'].indexOf(hs) >= 0 ? hs : (st.step || 'learn'));
    if (hs === 'charter' || (hs && document.getElementById(hs) && document.getElementById(hs).hasAttribute('data-xf'))) goXf(hs);
  });
})();
