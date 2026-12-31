/* Six Sigma Sensei: lesson completion, library and overview behaviour, lesson workspace and the Green III.A map exercise.
   No account system. Everything is saved in this browser. Lesson completion works like the Lean Sensei courses: a Mark lesson complete
   button on each lesson, ticks on the lists and a few counts on the belt page. Typed entries and checks live in the older store (pk-ssz-v1). */
(function () {
  'use strict';
  var D = window.SSDATA || { belts: [], version: '' };
  var KEY = 'pk-ssz-v1', mem = null, canSave = true;
  /* Links inside ss-data.js are root-absolute. If this script was loaded by a relative path (private preview), keep them relative. */
  var SSRC = (document.currentScript && document.currentScript.getAttribute('src')) || '/six-sigma-sensei/ss.js';
  var SSBASE = SSRC.replace(/ss\.js.*$/, '');
  function U(u) {
    if (SSBASE.charAt(0) === '/') return u;
    var h = '', i = u.indexOf('#'); if (i >= 0) { h = u.slice(i); u = u.slice(0, i); }
    u = u.replace(/^\/six-sigma-sensei\//, SSBASE); if (/\/$/.test(u)) u += 'index.html'; return u + h;
  }

  /* ---------- store ---------- */
  function fresh() { return { v: 1, lessons: {}, last: {}, hist: {} }; }
  function readStore() {
    try { var r = localStorage.getItem(KEY); if (r) { var o = JSON.parse(r); if (o && o.v === 1) return o; } } catch (e) {}
    return mem || fresh();
  }
  var S = readStore();
  /* lesson completion (same pattern as Lean Sensei: lesson id -> time it was marked complete), kept apart from the typed entries above */
  var LKEY = 'pk-ssl-v1', L = null;
  function readL() {
    try { var r = localStorage.getItem(LKEY); if (r) { var o = JSON.parse(r); if (o && o.v === 1 && o.lessons) return o; } } catch (e) {}
    return { v: 1, lessons: {} };
  }
  function writeL() { try { localStorage.setItem(LKEY, JSON.stringify(L)); canSave = true; } catch (e) { canSave = false; } }
  L = readL();
  /* Merge only missing completion records. A legacy restore may arrive after
     the original migration. An explicit current zero means unmarked and must
     never be replaced. Value 1 preserves completion without inventing a date. */
  var migrateChanged = !L.migrated;
  Object.keys(S.lessons || {}).forEach(function (id) {
    var r=S.lessons[id];
    if (r && r.status==='complete' && !Object.prototype.hasOwnProperty.call(L.lessons,id)) {
      var when=Date.parse(r.reviewedAt || r.updated || '');
      L.lessons[id]=Number.isFinite(when)&&when>1000?when:1;
      migrateChanged=true;
    }
  });
  if (migrateChanged) { L.migrated=true; writeL(); }
  function isDone(id) { return !!L.lessons[id]; }
  function completedAt(id) {
    if (!isDone(id)) return 0;
    var n = +L.lessons[id];
    if (Number.isFinite(n) && n > 0 && n > 1000) return n;
    var r = rec(id), legacy = r && Date.parse(r.reviewedAt || r.updated || '');
    return Number.isFinite(legacy) ? legacy : 0;
  }
  function completeLesson(id) { L.lessons[id] = Date.now(); writeL(); }
  function uncompleteLesson(id) { L.lessons[id] = 0; writeL(); }
  function writeStore() {
    mem = S;
    try { localStorage.setItem(KEY, JSON.stringify(S)); canSave = true; } catch (e) { canSave = false; }
    return canSave;
  }
  try { localStorage.setItem(KEY + '-t', '1'); localStorage.removeItem(KEY + '-t'); } catch (e) { canSave = false; }
  function rec(id) { return S.lessons[id] || null; }
  function patch(id, p) {
    var r = S.lessons[id] || (S.lessons[id] = { id: id, started: new Date().toISOString(), contentVersion: D.version, status: 'in_progress' });
    for (var k in p) r[k] = p[k];
    r.updated = new Date().toISOString();
    writeStore(); return r;
  }
  function statusText(id) { return isDone(id) ? '\u2713 Done' : ''; }
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    for (var k in (attrs || {})) { if (k === 'text') n.textContent = attrs[k]; else if (k === 'class') n.className = attrs[k]; else n.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function allLessons(b) { var o = []; b.domains.forEach(function (d) { d.sections.forEach(function (s) { s.lessons.forEach(function (l) { o.push(l); }); }); }); return o; }
  function beltById(id) { return D.belts.filter(function (b) { return b.id === id; })[0]; }
  function beltProgress(b) {
    var ls = allLessons(b), done = ls.filter(function (l) { return isDone(l.id); }).length;
    var started = done > 0 || ls.some(function (l) { return rec(l.id); });
    return { written: ls.length, done: done, started: started };
  }
  function progressLabel(b) {
    var p = beltProgress(b);
    if (!p.written) return 'No lessons released yet';
    return p.done + ' of ' + p.written + ' lesson' + (p.written === 1 ? '' : 's') + ' completed';
  }
  function resumeTarget(b) {
    var ls = allLessons(b); if (!ls.length) return null;
    var next = ls.filter(function (l) { return !isDone(l.id); })[0] || ls[0];
    return { url: U(next.url), lesson: next, resumed: !!rec(next.id) || isDone(next.id) };
  }
  function lastTouch(b) {
    var t = 0; allLessons(b).forEach(function (l) { var d = L.lessons[l.id] || 0, r = rec(l.id), u = r && r.updated ? Date.parse(r.updated) || 0 : 0; t = Math.max(t, d, u); });
    return t;
  }
  function fmt(iso) { try { return new Date(iso).toLocaleString('en-CA', { dateStyle: 'medium', timeStyle: 'short' }); } catch (e) { return iso; } }

  /* ---------- notice when the browser blocks storage ---------- */
  function saveBanner() {
    var host = $('[data-ss-save]'); if (!host) return;
    host.innerHTML = '';
    if (!canSave) host.appendChild(el('p', { class: 'ss-note', text: 'This browser is blocking local storage, so progress will not be saved after you close the page.' }));
  }
  function say(msg) { var r = $('#ss-live'); if (r) r.textContent = msg; }
  function getOut(name, text, mime) {
    var shown = false;
    try {
      var a = el('a', { href: URL.createObjectURL(new Blob([text], { type: mime })), download: name });
      document.body.appendChild(a); a.click(); a.remove(); shown = true;
    } catch (e) {}
    textFallback(name, text, shown);
  }
  function textFallback(name, text, tried) {
    var box = $('#ss-textbox'); if (!box) return;
    box.hidden = false; box.innerHTML = '';
    box.appendChild(el('p', { text: (tried ? 'If your browser did not offer a download, copy ' : 'Copy ') + name + ' from here:' }));
    var ta = el('textarea', { readonly: 'readonly', rows: '9', 'aria-label': name }); ta.value = text; box.appendChild(ta);
    var c = el('button', { type: 'button', class: 'btn btn-ghost ss-sm', text: 'Copy text' });
    c.addEventListener('click', function () { ta.select(); try { document.execCommand('copy'); say('Copied.'); } catch (e) { say('Select the text and copy it.'); } });
    box.appendChild(c);
  }

  /* ---------- library ---------- */
  function initLibrary() {
    var latest = null, nDom = 0, nLes = 0;
    $$('[data-belt-row]').forEach(function (row) {
      var b = beltById(row.getAttribute('data-belt-row')); if (!b) return;
      $('[data-progress]', row).textContent = progressLabel(b);
      var go = $('[data-go]', row), p = beltProgress(b), lbl = $('[data-go-label]', go);
      if (lbl) lbl.textContent = p.started ? 'Resume' : 'Start'; else go.textContent = p.started ? 'Resume' : 'Start';
      go.setAttribute('aria-label', (p.started ? 'Resume ' : 'Start ') + b.name);
      /* Landing page cards: state pill, lesson count and progress bar. */
      var st = $('[data-state]', row), bar = $('[data-bar]', row), ls = $('[data-lessons]', row);
      if (st) { st.textContent = p.written && p.done === p.written ? 'Complete' : (p.started ? 'In progress' : 'Not started'); row.setAttribute('data-started', p.started ? 'true' : 'false'); }
      if (bar) bar.style.width = (p.written ? Math.round(100 * p.done / p.written) : 0) + '%';
      if (ls) ls.textContent = p.written + ' lesson' + (p.written === 1 ? '' : 's');
      nDom += b.domains.length; nLes += p.written;
      var lt = lastTouch(b);
      if (p.started && (!latest || lt > latest.at)) latest = { b: b, at: lt };
    });
    var set1 = function (id, v) { var n = $('#' + id); if (n) n.textContent = v; };
    if (D.belts.length) { set1('ssx-belts-n', D.belts.length); set1('ssx-domains-n', nDom); set1('ssx-lessons-n', nLes); }
    var start = $('#ssx-start');
    if (start && latest) { var rt = resumeTarget(latest.b); if (rt) { start.href = rt.url; start.textContent = 'Resume ' + latest.b.name; } }
    var t = $('#ss-compare-toggle'), v = $('#ss-compare');
    if (t && v) {
      var set = function (on) { v.hidden = !on; t.setAttribute('aria-expanded', on ? 'true' : 'false'); t.textContent = on ? 'Hide comparison' : 'Compare belts'; };
      t.addEventListener('click', function () { set(v.hidden); });
      if (location.hash === '#compare') set(true);
    }
  }

  /* ---------- overview ---------- */
  function initOverview(beltId) {
    var b = beltById(beltId); if (!b) return;
    var p = beltProgress(b), tgt = resumeTarget(b);
    var rb = $('#ss-resume');
    if (rb) { if (tgt) { rb.href = tgt.url; rb.textContent = (p.started ? 'Resume lesson' : 'Start first lesson'); } else { rb.removeAttribute('href'); rb.setAttribute('aria-disabled', 'true'); rb.textContent = 'No lessons released yet'; } }
    var kp = $('#ssl-kpis');
    if (kp) {
      var domsDone = b.domains.filter(function (d) { var ids = []; d.sections.forEach(function (s) { s.lessons.forEach(function (l) { ids.push(l.id); }); }); return ids.length && ids.every(isDone); }).length;
      var domsWith = b.domains.filter(function (d) { return d.sections.some(function (s) { return s.lessons.length; }); }).length;
      var pct = p.written ? Math.round(1000 * p.done / p.written) / 10 : 0;
      kp.innerHTML = '';
      [[p.done + ' / ' + p.written, 'Lessons completed'], [domsDone + ' / ' + domsWith, 'Domains completed'], [pct + '%', 'Belt lessons complete']].forEach(function (t) { kp.appendChild(el('div', { class: 'ssl-kpi' }, [el('b', { text: t[0] }), el('span', { text: t[1] })])); });
      if (!canSave) kp.appendChild(el('p', { class: 'ss-note', text: 'This browser is blocking local storage, so progress will not be saved after you close the page.' }));
    }
    $$('[data-lesson]').forEach(function (li) {
      var id = li.getAttribute('data-lesson'), s = $('[data-status]', li);
      if (s) s.textContent = isDone(id) ? (li.classList.contains('lsx-card') ? ' \u00b7 \u2713 Lesson complete' : '\u2713 Done') : '';
      li.classList.toggle('ssl-done', isDone(id));
    });
    var nxt = $('#ss-next');
    if (nxt) {
      nxt.innerHTML = '';
      if (tgt) { nxt.appendChild(el('p', { class: 'ss-next-t', text: tgt.lesson.title })); nxt.appendChild(el('a', { class: 'btn btn-solid ss-sm', href: tgt.url, text: p.done ? 'Continue' : 'Start' })); }
      else nxt.appendChild(el('p', { class: 'ss-dim', text: 'No lesson for this belt is released yet. The topic outline below shows what is planned.' }));
    }
    /* domain progress + expand the next unfinished domain that has a written lesson */
    var opened = false;
    $$('details.ss-dom').forEach(function (d) {
      var ids = $$('[data-lesson]', d).map(function (x) { return x.getAttribute('data-lesson'); });
      var done = ids.filter(isDone).length;
      var tag = $('[data-dom-state]', d);
      if (tag) tag.textContent = !ids.length ? 'In preparation' : ((done === ids.length ? '\u2713 ' : '') + done + ' of ' + ids.length + ' lessons completed');
      if (ids.length && done < ids.length && !opened) { d.open = true; opened = true; }
    });
    var ea = $('#ss-expand'), ca = $('#ss-collapse');
    if (ea) ea.addEventListener('click', function () { $$('details.ss-dom').forEach(function (d) { d.open = true; }); });
    if (ca) ca.addEventListener('click', function () { $$('details.ss-dom').forEach(function (d) { d.open = false; }); });
    var q = $('#ss-q');
    if (q) q.addEventListener('input', function () {
      var t = q.value.trim().toLowerCase(), n = 0;
      $$('[data-search]').forEach(function (x) { var m = !t || x.getAttribute('data-search').indexOf(t) >= 0; x.hidden = !m; if (m) n++; });
      $$('details.ss-dom').forEach(function (d) { var any = $$('[data-search]', d).some(function (x) { return !x.hidden; }); d.hidden = !any; if (t && any) d.open = true; });
      $('#ss-qcount').textContent = t ? n + ' match' + (n === 1 ? '' : 'es') : '';
    });
    /* catalogue cards: search and section filter */
    var grid = $('#ssx-grid');
    if (grid) {
      var sq = $('#ssx-q'), tabs = $$('#ssx-tabs button'), cnt = $('#ssx-count'), none = $('#ssx-none'), dom = '';
      var apply = function () {
        var t = sq.value.trim().toLowerCase(), n = 0;
        $$('.lsx-card', grid).forEach(function (c) {
          var m = (!dom || c.getAttribute('data-dom') === dom) && (!t || c.getAttribute('data-search').indexOf(t) >= 0);
          c.hidden = !m; if (m) n++;
        });
        cnt.textContent = n + (n === 1 ? ' lesson' : ' lessons'); if (none) none.style.display = n ? 'none' : 'block';
      };
      sq.addEventListener('input', apply);
      tabs.forEach(function (bt) { bt.addEventListener('click', function () { dom = bt.getAttribute('data-dom') || ''; tabs.forEach(function (x) { x.setAttribute('aria-pressed', x === bt ? 'true' : 'false'); }); apply(); }); });
      apply();
    }
    /* anchors scroll below the sticky header and keep Back working */
    $$('.ss-jump a').forEach(function (a) { a.addEventListener('click', function () { var id = a.getAttribute('href').slice(1), t = document.getElementById(id); if (t) { t.setAttribute('tabindex', '-1'); setTimeout(function () { t.focus({ preventScroll: true }); }, 60); } }); });
  }

  /* ---------- lesson workspace ---------- */
  var LABEL = { pack: 'Pack order', verify: 'Verify inspection record', release: 'Release shipment', request: 'Clerk requests missing record', hold: 'Hold shipment', correct: 'Correct the record', recheck: 'Recheck the record', pick: 'Pick order', invoice: 'Invoice the customer',
    d_complete: 'Decision: Record complete?', d_urgent: 'Decision: Urgent order?',
    inv_receive: 'Receive invoice', inv_match: 'Match to purchase order', inv_approve: 'Approve invoice', inv_pay: 'Schedule payment', inv_return: 'Finance returns invoice for mismatch' };
  function isDec(id) { return id.indexOf('d_') === 0; }
  function lab(id) { return LABEL[id] || id; }

  function svgMap(items, opts) {
    opts = opts || {};
    var W = 380, bw = 250, bh = 36, gap = 26, y = 14, parts = [], desc = [], cx = W / 2;
    function box(x, yy, w, text, flag) {
      parts.push('<rect x="' + (x - w / 2) + '" y="' + yy + '" width="' + w + '" height="' + bh + '" rx="6" class="m-box' + (flag ? ' m-flag' : '') + '"/><text x="' + x + '" y="' + (yy + 23) + '" text-anchor="middle" class="m-t">' + esc(text) + '</text>');
    }
    function arrow(x, y1, y2) { parts.push('<path d="M' + x + ' ' + y1 + 'V' + (y2 - 5) + '" class="m-a"/><path d="M' + (x - 5) + ' ' + (y2 - 7) + 'L' + x + ' ' + y2 + 'L' + (x + 5) + ' ' + (y2 - 7) + '" class="m-a m-h"/>'); }
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
    var prevBottom = null, n = 0;
    items.forEach(function (it) {
      if (it.t === 'dec') {
        if (prevBottom !== null) { arrow(cx, prevBottom, y); }
        var q = lab(it.id).replace('Decision: ', '');
        parts.push('<path d="M' + cx + ' ' + y + 'L' + (cx + 110) + ' ' + (y + 32) + 'L' + cx + ' ' + (y + 64) + 'L' + (cx - 110) + ' ' + (y + 32) + 'Z" class="m-dia"/><text x="' + cx + '" y="' + (y + 36) + '" text-anchor="middle" class="m-t">' + esc(q) + '</text>');
        var by = y + 64 + gap + 8, lx = 95, rx = 285, bw2 = 160;
        parts.push('<path d="M' + (cx - 110) + ' ' + (y + 32) + 'H' + lx + 'V' + by + '" class="m-a"/><text x="' + (lx + 6) + '" y="' + (y + 26) + '" class="m-y">Yes</text>');
        parts.push('<path d="M' + (cx + 110) + ' ' + (y + 32) + 'H' + rx + 'V' + by + '" class="m-a"/><text x="' + (rx + 6) + '" y="' + (y + 26) + '" class="m-y">No</text>');
        var ys = by, yn = by;
        (it.yes || []).forEach(function (s, i) { if (i) { arrow(lx, ys - gap + bh, ys); } box(lx, ys, bw2, lab(s)); ys += bh + gap; });
        (it.no || []).forEach(function (s, i) { if (i) { arrow(rx, yn - gap + bh, yn); } box(rx, yn, bw2, lab(s)); yn += bh + gap; });
        if ((it.no || []).length && (it.no || []).slice(-1)[0] === 'recheck') parts.push('<text x="' + rx + '" y="' + (yn - 4) + '" text-anchor="middle" class="m-y">then back to the decision</text>');
        desc.push(q + ' Yes: ' + ((it.yes || []).map(lab).join(', then ') || 'nothing yet') + '. No: ' + ((it.no || []).map(lab).join(', then ') || 'nothing yet') + (((it.no || []).slice(-1)[0] === 'recheck') ? ', then back to the decision' : '') + '.');
        y = Math.max(ys, yn) + 4; prevBottom = null; n++;
      } else {
        if (prevBottom !== null) arrow(cx, prevBottom, y);
        box(cx, y, bw, lab(it.id) + (it.dev ? '  (departs from procedure)' : ''), it.dev);
        desc.push(lab(it.id) + (it.dev ? ' (marked as departing from the written procedure)' : ''));
        prevBottom = y + bh; y += bh + gap; n++;
      }
    });
    if (!items.length) { parts.push('<text x="' + cx + '" y="40" text-anchor="middle" class="m-t m-dim">No steps yet</text>'); y = 60; }
    var H = Math.max(y, 70) + 8, label = (opts.title ? opts.title + '. ' : '') + (desc.length ? 'Steps in order: ' + desc.join(' Then ') : 'Empty map.');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="ss-svg" role="img" aria-label="' + esc(label) + '"><title>' + esc(label) + '</title>' + parts.join('') + '</svg>';
  }
  function plainMap(items) { return items.map(function (it) { return it.t === 'dec' ? lab(it.id) + ' (Yes: ' + (it.yes || []).map(lab).join(' > ') + '; No: ' + (it.no || []).map(lab).join(' > ') + ')' : lab(it.id) + (it.dev ? ' [departs from procedure]' : ''); }).join(' > '); }

  function initLesson(beltId, lessonId) {
    var b = beltById(beltId), ls = allLessons(b), me = ls.filter(function (l) { return l.id === lessonId; })[0];
    var R = rec(lessonId) || null;
    var st = R || { obs: [], prop: [], skipped: '', gap: '', freq: '', oneEvent: '', hints: 0, selfReview: [], retr: {}, pred: '', step: 'learn', subs: [] };
    if (!st.mc) st.mc = {}; if (!st.obs) st.obs = []; if (!st.prop) st.prop = []; if (!st.selfReview) st.selfReview = []; if (!st.retr) st.retr = {}; if (!st.subs) st.subs = [];
    function save(extra) { var p = { mc: st.mc, obs: st.obs, prop: st.prop, skipped: st.skipped, gap: st.gap, freq: st.freq, oneEvent: st.oneEvent, hints: st.hints | 0, selfReview: st.selfReview, retr: st.retr, pred: st.pred, step: st.step, subs: st.subs };
      if (!R || (R.status !== 'complete' && R.status !== 'submitted')) p.status = 'in_progress';
      for (var k in (extra || {})) p[k] = extra[k];
      R = patch(lessonId, p); var sv = $('#ss-saved'); if (sv) sv.textContent = (canSave ? 'Saved on this device ' : 'Not saved (browser blocks storage) ') + fmt(R.updated); }

    /* contents drawer */
    var toggle = $('#ss-toc-btn'), toc = $('#ss-toc');
    if (toggle && toc) toggle.addEventListener('click', function () {
      var open = toc.classList.toggle('open'); toggle.setAttribute('aria-expanded', open ? 'true' : 'false'); if (open) { var f = $('a', toc); if (f) f.focus(); }
    });
    if (toc) toc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && toc.classList.contains('open')) { toc.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.focus(); } });
    $$('[data-lesson]', toc || document).forEach(function (li) { var s = $('[data-status]', li); if (s) s.textContent = statusText(li.getAttribute('data-lesson')); });
    var dr = $('#ss-drawer-btn'), dp = $('#ss-drawer');
    if (dr && dp) dr.addEventListener('click', function () { var o = dp.hidden; dp.hidden = !o; dr.setAttribute('aria-expanded', o ? 'true' : 'false'); });

    /* tabs */
    var tabs = $$('[role=tab]'), panels = $$('[role=tabpanel]');
    function show(step, focus) {
      st.step = step;
      tabs.forEach(function (t) { var on = t.getAttribute('data-step') === step; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
      panels.forEach(function (p) { p.hidden = p.getAttribute('data-step') !== step; });
      if (history.replaceState) history.replaceState(null, '', '#' + step);
      save();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(t.getAttribute('data-step')); });
      t.addEventListener('keydown', function (e) {
        var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
        if (j === null) return; e.preventDefault(); j = (j + tabs.length) % tabs.length; show(tabs[j].getAttribute('data-step'), true);
      });
    });
    $$('[data-goto]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); show(a.getAttribute('data-goto'), true); window.scrollTo(0, 0); }); });
    var hs = (location.hash || '').slice(1), first = ['learn', 'example', 'try', 'check'].indexOf(hs) >= 0 ? hs : (st.step || 'learn');
    $$('[data-map]').forEach(function (h) { var ids = h.getAttribute('data-map').split(','); h.innerHTML = svgMap(ids.map(function (i) { return { t: 'step', id: i, dev: /!$/.test(i) }; }).map(function (x) { if (x.dev) { x.id = x.id.slice(0, -1); } return x; }), { title: h.getAttribute('data-title') }); });

    /* prediction (not scored) */
    $$('input[name=pred]').forEach(function (r) { if (st.pred === r.value) r.checked = true; r.addEventListener('change', function () { st.pred = r.value; save(); }); });
    var rv = $('#ss-reveal'), ro = $('#ss-revealed');
    if (rv) rv.addEventListener('click', function () { if (!st.pred) { say('Pick an answer first. It is not scored, but the prediction is the point.'); $('#ss-pred-msg').textContent = 'Pick an answer first. It is not scored.'; return; } ro.hidden = false; $('#ss-pred-msg').textContent = ''; });

    if ($('#ss-obs-pal')) {
    /* ---- map editor ---- */
    var palObs = ['pack', 'verify', 'release', 'request', 'hold', 'pick', 'invoice'];
    var palMain = ['pack', 'verify', 'release', 'pick', 'invoice', 'd_complete', 'd_urgent'];
    var palBr = ['release', 'hold', 'correct', 'recheck', 'verify', 'invoice'];
    function opts(sel, arr) { sel.innerHTML = ''; arr.forEach(function (id) { sel.appendChild(el('option', { value: id, text: lab(id) })); }); }
    opts($('#ss-obs-pal'), palObs); opts($('#ss-main-pal'), palMain); opts($('#ss-br-pal'), palBr);
    function swap(a, i, j) { if (j < 0 || j >= a.length) return; var t = a[i]; a[i] = a[j]; a[j] = t; }
    function rowEl(text, ctl) {
      var li = el('li', { class: 'ss-item' }); li.appendChild(el('span', { class: 'ss-it', text: text }));
      var c = el('span', { class: 'ss-ctl' }); ctl.forEach(function (x) { c.appendChild(x); }); li.appendChild(c); return li;
    }
    function btn(t, label, fn, dis) { var b = el('button', { type: 'button', class: 'ss-ib', 'aria-label': label, text: t }); if (dis) b.disabled = true; b.addEventListener('click', fn); return b; }
    var focusKey = null;
    function renderEditors() {
      var ol = $('#ss-obs-list'); ol.innerHTML = '';
      st.obs.forEach(function (it, i) {
        var cb = el('input', { type: 'checkbox', 'aria-label': 'Mark ' + lab(it.id) + ' as departing from the written procedure' }); cb.checked = !!it.dev;
        cb.addEventListener('change', function () { it.dev = cb.checked; changed(); });
        var l = el('label', { class: 'ss-dev' }, [cb, ' departs from procedure']);
        var li = rowEl((i + 1) + '. ' + lab(it.id), [l, btn('Up', 'Move ' + lab(it.id) + ' up', function () { swap(st.obs, i, i - 1); focusKey = 'o' + (i - 1) + 'u'; changed(); }, i === 0), btn('Down', 'Move ' + lab(it.id) + ' down', function () { swap(st.obs, i, i + 1); focusKey = 'o' + (i + 1) + 'd'; changed(); }, i === st.obs.length - 1), btn('Remove', 'Remove ' + lab(it.id), function () { st.obs.splice(i, 1); focusKey = 'oadd'; changed(); })]);
        ol.appendChild(li);
      });
      if (!st.obs.length) ol.appendChild(el('li', { class: 'ss-empty', text: 'No steps yet. Add the steps order PW-1052 went through, in the order they happened.' }));
      var pl = $('#ss-prop-list'); pl.innerHTML = '';
      st.prop.forEach(function (it, i) {
        var li;
        if (it.t === 'dec') {
          li = el('li', { class: 'ss-item ss-dec' });
          li.appendChild(el('span', { class: 'ss-it', text: (i + 1) + '. ' + lab(it.id) }));
          var c = el('span', { class: 'ss-ctl' }); [btn('Up', 'Move the decision up', function () { swap(st.prop, i, i - 1); changed(); }, i === 0), btn('Down', 'Move the decision down', function () { swap(st.prop, i, i + 1); changed(); }, i === st.prop.length - 1), btn('Remove', 'Remove the decision and its branches', function () { st.prop.splice(i, 1); changed(); })].forEach(function (x) { c.appendChild(x); }); li.appendChild(c);
          ['yes', 'no'].forEach(function (k) {
            var sub = el('div', { class: 'ss-br' }); sub.appendChild(el('p', { class: 'ss-brh', text: (k === 'yes' ? 'Yes: ' : 'No: ') + (it[k] || []).map(lab).join(' > ') }));
            var ul = el('ul', { class: 'ss-list' });
            (it[k] = it[k] || []).forEach(function (s, j) {
              ul.appendChild(rowEl((k === 'yes' ? 'Yes ' : 'No ') + (j + 1) + '. ' + lab(s), [btn('Up', 'Move ' + lab(s) + ' up in the ' + k + ' branch', function () { swap(it[k], j, j - 1); changed(); }, j === 0), btn('Down', 'Move ' + lab(s) + ' down in the ' + k + ' branch', function () { swap(it[k], j, j + 1); changed(); }, j === it[k].length - 1), btn('Remove', 'Remove ' + lab(s) + ' from the ' + k + ' branch', function () { it[k].splice(j, 1); changed(); })]));
            });
            if (!it[k].length) ul.appendChild(el('li', { class: 'ss-empty', text: 'Nothing on this branch yet.' }));
            sub.appendChild(ul); li.appendChild(sub);
          });
        } else {
          li = rowEl((i + 1) + '. ' + lab(it.id), [btn('Up', 'Move ' + lab(it.id) + ' up', function () { swap(st.prop, i, i - 1); changed(); }, i === 0), btn('Down', 'Move ' + lab(it.id) + ' down', function () { swap(st.prop, i, i + 1); changed(); }, i === st.prop.length - 1), btn('Remove', 'Remove ' + lab(it.id), function () { st.prop.splice(i, 1); changed(); })]);
        }
        pl.appendChild(li);
      });
      if (!st.prop.length) pl.appendChild(el('li', { class: 'ss-empty', text: 'No steps yet. Start with the steps before the control point, then add a decision.' }));
      var dec = st.prop.filter(function (x) { return x.t === 'dec'; })[0];
      var keepT = $('#ss-br-target').value || 'yes'; $('#ss-br-target').innerHTML = ''; if (dec) { $('#ss-br-target').appendChild(el('option', { value: 'yes', text: 'Yes branch' })); $('#ss-br-target').appendChild(el('option', { value: 'no', text: 'No branch' })); $('#ss-br-target').value = keepT; }
      $('#ss-br-add').disabled = !dec; $('#ss-br-target').disabled = !dec; $('#ss-br-pal').disabled = !dec;
      $('#ss-obs-svg').innerHTML = svgMap(st.obs.map(function (x) { return { t: 'step', id: x.id, dev: x.dev }; }), { title: 'Observed route of order PW-1052' });
      $('#ss-prop-svg').innerHTML = svgMap(st.prop, { title: 'Proposed route' });
      $('#ss-obs-text').textContent = st.obs.length ? plainMap(st.obs) : 'Empty.';
      $('#ss-prop-text').textContent = st.prop.length ? plainMap(st.prop) : 'Empty.';
      if (focusKey) { var f = null; if (focusKey === 'oadd') f = $('#ss-obs-add'); else { var m = /^o(\d+)([ud])$/.exec(focusKey); if (m) { var items = $$('#ss-obs-list .ss-item'); var tr = items[+m[1]]; if (tr) { var bs = $$('.ss-ib', tr); f = m[2] === 'u' ? bs[0] : bs[1]; if (f && f.disabled) f = bs[0].disabled ? bs[1] : bs[0]; } } } if (f) f.focus(); focusKey = null; }
    }
    function changed() { $('#ss-result').hidden = true; renderEditors(); save(); }
    $('#ss-obs-add').addEventListener('click', function () { st.obs.push({ id: $('#ss-obs-pal').value, dev: false }); changed(); });
    $('#ss-main-add').addEventListener('click', function () {
      var id = $('#ss-main-pal').value;
      if (isDec(id)) { if (st.prop.some(function (x) { return x.t === 'dec'; })) { say('This preview map takes one decision. Remove the existing one first.'); return; } st.prop.push({ t: 'dec', id: id, yes: [], no: [] }); }
      else st.prop.push({ t: 'step', id: id });
      changed();
    });
    $('#ss-br-add').addEventListener('click', function () { var dec = st.prop.filter(function (x) { return x.t === 'dec'; })[0]; if (!dec) return; dec[$('#ss-br-target').value].push($('#ss-br-pal').value); changed(); });

    /* fields */
    var sk = $('#ss-skipped'); sk.value = st.skipped || ''; sk.addEventListener('change', function () { st.skipped = sk.value; save(); });
    var gp = $('#ss-gap'); gp.value = st.gap || ''; gp.addEventListener('input', function () { st.gap = gp.value; save(); });
    ['freq', 'oneEvent'].forEach(function (k) { $$('input[name=' + k + ']').forEach(function (r) { if (st[k] === r.value) r.checked = true; r.addEventListener('change', function () { st[k] = r.value; save(); }); }); });

    /* ---- scoring ---- */
    function evaluate() {
      var o = st.obs.map(function (x) { return x.id; }), iP = o.indexOf('pack'), iR = o.indexOf('release'), iQ = o.indexOf('request'), out = [];
      var between = false; if (iP >= 0 && iR > iP) { between = o.slice(iP + 1, iR).indexOf('verify') >= 0; }
      var seq = { key: 'seq', label: 'Observed sequence', max: 2, score: 0, msg: '' };
      if (!o.length) seq.msg = 'Add the steps order PW-1052 went through, in the order they happened.';
      else if (iP < 0 || iR < 0) seq.msg = 'The log shows this order being packed and then released. Both steps belong on the observed map.';
      else if (iR < iP) seq.msg = 'Packing comes before release in the log. Check the order of your steps.';
      else if (between) seq.msg = 'Where did the 14:00 order actually go? Mark that route before proposing a fix.';
      else { seq.score = iQ > iR ? 2 : 1; seq.msg = iQ > iR ? 'Your map shows the order going from packing straight to release, with the clerk\u2019s request for the record coming afterwards.' : 'The direct route from packing to release is there. Add what happened at 14:20, after release.'; }
      out.push(seq);
      var devRel = st.obs.some(function (x) { return x.id === 'release' && x.dev; });
      var by = { key: 'bypass', label: 'Bypass identified', max: 2, score: (st.skipped === 'verify' ? 1 : 0) + (devRel ? 1 : 0), msg: '' };
      by.msg = by.score === 2 ? 'You named the skipped step and marked where the order left the written route.' : (st.skipped !== 'verify' ? 'Compare the log with the procedure step by step. Which written step does not appear in the 14:00 route?' : 'Mark the point on the observed map where the order departs from the procedure.');
      out.push(by);
      var dec = st.prop.filter(function (x) { return x.t === 'dec'; })[0], ctrl = { key: 'control', label: 'Proposed control', max: 2, score: 0, msg: '' };
      var main = st.prop.map(function (x) { return x.t === 'dec' ? 'DEC' : x.id; });
      if (!dec) ctrl.msg = main.indexOf('release') >= 0 ? 'That path only works when nothing goes wrong. Add a decision point that asks whether the record is complete, with an exit for each answer.' : 'Add a decision point that asks whether the record is complete before anything is released.';
      else if (dec.id !== 'd_complete') ctrl.msg = 'Urgent orders triggered this, but the control has to work for every order. Ask about the record, not the order type.';
      else {
        var iD = main.indexOf('DEC'), relBefore = main.slice(0, iD).indexOf('release') >= 0, packBefore = main.slice(0, iD).indexOf('pack') >= 0;
        var yesOK = dec.yes.indexOf('release') >= 0 && dec.yes.indexOf('hold') < 0;
        var noSeq = ['hold', 'correct', 'recheck'].map(function (s) { return dec.no.indexOf(s); }), noOK = noSeq.every(function (x) { return x >= 0; }) && noSeq[0] < noSeq[1] && noSeq[1] < noSeq[2] && dec.no.indexOf('release') < 0;
        if (packBefore && !relBefore && yesOK && noOK) { ctrl.score = 2; ctrl.msg = 'The decision sits between packing and release. Yes leads to release. No leads to hold, correction and recheck.'; }
        else { ctrl.score = (packBefore && !relBefore) ? 1 : 0; ctrl.msg = relBefore ? 'Release comes before the decision, so the check cannot stop anything.' : !packBefore ? 'Put packing before the decision.' : !yesOK ? 'The Yes branch should lead to release.' : 'The No branch should hold the shipment, correct the record and recheck it, and it must not release.'; }
      }
      out.push(ctrl);
      var ev = { key: 'evidence', label: 'Evidence limits', max: 2, score: (st.oneEvent === 'possible' ? 1 : 0) + (st.freq === 'count' ? 1 : 0), msg: '' };
      ev.msg = ev.score === 2 ? 'One bypassed order shows the route is possible. A count over a defined period is what lets you estimate how often.' : (st.oneEvent !== 'possible' ? 'One event shows that something can happen. It cannot show how often.' : 'That observation would not let you estimate how often it happens. You need a count of orders against a defined period.');
      out.push(ev);
      return out;
    }
    function feedbackHtml(res) {
      var t = el('div', { class: 'ss-fb' });
      var tb = el('table', { class: 'ss-tab' }); tb.appendChild(el('caption', { class: 'ss-hide', text: 'Auto-scored criteria' }));
      tb.appendChild(el('thead', {}, [el('tr', {}, [el('th', { scope: 'col', text: 'Criterion' }), el('th', { scope: 'col', text: 'Score' }), el('th', { scope: 'col', text: 'Feedback' })])]));
      var tbody = el('tbody'); res.forEach(function (r) { tbody.appendChild(el('tr', {}, [el('th', { scope: 'row', text: r.label }), el('td', { text: r.score + ' of ' + r.max }), el('td', { text: r.msg })])); });
      tb.appendChild(tbody); t.appendChild(tb); return t;
    }
    function missing() {
      var m = [];
      if (!st.obs.length) m.push('the observed map'); if (!st.prop.length) m.push('the proposed map'); if (!st.skipped) m.push('which step was skipped');
      if ((st.gap || '').trim().length < 30) m.push('your explanation of the gap (at least a sentence)'); if (!st.freq) m.push('the observation that would estimate frequency'); if (!st.oneEvent) m.push('what one bypassed order shows');
      return m;
    }
    var resBox = $('#ss-result');
    function showResult(res, submitted, note, nofocus) {
      resBox.hidden = false; resBox.innerHTML = '';
      resBox.appendChild(el('h3', { text: submitted ? 'Submitted: feedback' : 'Check my map: feedback (not recorded as a submission)' }));
      if (note) resBox.appendChild(el('p', { class: 'ss-note', text: note }));
      resBox.appendChild(feedbackHtml(res));
      if (submitted) {
        var tot = res.reduce(function (a, r) { return a + r.score; }, 0), max = res.reduce(function (a, r) { return a + r.max; }, 0);
        resBox.appendChild(el('p', { class: 'ss-tot', text: 'Auto-scored parts: ' + tot + ' of ' + max + '. Mastery of the auto-scored parts: ' + (tot === max ? 'shown on this submission' : 'not yet shown') + '. This is separate from completion.' }));
        resBox.appendChild(el('h4', { text: 'Self-review of your written explanation' }));
        resBox.appendChild(el('p', { class: 'ss-dim', text: 'The explanation cannot be scored automatically. Read it against the three statements and tick those that are true.' }));
        var fs = el('fieldset', { class: 'ss-sr' }); fs.appendChild(el('legend', { class: 'ss-hide', text: 'Self-review statements' }));
        ['It says what the log shows happened, not what the procedure says should happen.', 'It describes a gap in the process, not a mistake by a person.', 'It does not claim to know how often the bypass happens.'].forEach(function (s, i) {
          var cb = el('input', { type: 'checkbox', id: 'sr' + i }); cb.checked = st.selfReview.indexOf(i) >= 0;
          cb.addEventListener('change', function () { var k = st.selfReview.indexOf(i); if (cb.checked && k < 0) st.selfReview.push(i); if (!cb.checked && k >= 0) st.selfReview.splice(k, 1); save(); });
          fs.appendChild(el('div', { class: 'ss-ck' }, [cb, el('label', { for: 'sr' + i, text: s })]));
        });
        resBox.appendChild(fs);
        var done = R && R.status === 'complete';
        var rb = el('button', { type: 'button', class: 'btn btn-solid ss-sm', text: done ? 'Feedback reviewed' : 'I have reviewed this feedback' }); if (done) rb.disabled = true;
        rb.addEventListener('click', function () { save({ status: 'complete', reviewedAt: new Date().toISOString() }); completeLesson(lessonId); initMarks(lessonId); rb.disabled = true; rb.textContent = 'Feedback reviewed'; setStatus(); say('Lesson marked complete.'); });
        resBox.appendChild(rb);
      }
      resBox.setAttribute('tabindex', '-1'); if (!nofocus) resBox.focus();
    }
    $('#ss-check').addEventListener('click', function () { showResult(evaluate(), false, ''); });
    $('#ss-submit').addEventListener('click', function () {
      var m = missing(); var box = $('#ss-miss');
      if (m.length) { box.hidden = false; box.textContent = 'Before you submit, add: ' + m.join('; ') + '.'; box.focus(); return; }
      box.hidden = true; var res = evaluate();
      st.subs = (st.subs || []).concat([{ at: new Date().toISOString(), version: D.version, scores: res.map(function (r) { return [r.key, r.score, r.max]; }), obs: st.obs.slice(), prop: JSON.parse(JSON.stringify(st.prop)), gap: st.gap, skipped: st.skipped }]);
      save({ status: R && R.status === 'complete' ? 'complete' : 'submitted', subs: st.subs });
      showResult(res, true, 'Submission ' + st.subs.length + ' recorded ' + fmt(st.subs[st.subs.length - 1].at) + '. You can revise and submit again; earlier submissions are kept.'); setStatus();
    });
    var hintsT = ['Hint 1: Read the log line by line. For each order, note which written steps appear. Only one order is different.', 'Hint 2: The 14:00 order has no \u201cVerify inspection record\u201d between packing and release. The 14:20 request came after the shipment had left.', 'Hint 3: A control needs a question with an exit for each answer. Think about what should happen to a shipment whose record is not complete.'];
    function showHints() { var h = $('#ss-hints'); h.innerHTML = ''; for (var i = 0; i < (st.hints | 0); i++) h.appendChild(el('p', { class: 'ss-hint', text: hintsT[i] })); $('#ss-hint-btn').disabled = (st.hints | 0) >= hintsT.length; }
    $('#ss-hint-btn').addEventListener('click', function () { st.hints = Math.min(hintsT.length, (st.hints | 0) + 1); showHints(); save(); });
    /* reset only this exercise, with a confirmation that says what is kept */
    var rs = $('#ss-reset'), rc = $('#ss-reset-confirm');
    rs.addEventListener('click', function () { rc.hidden = false; $('#ss-reset-yes').focus(); });
    $('#ss-reset-no').addEventListener('click', function () { rc.hidden = true; rs.focus(); });
    $('#ss-reset-yes').addEventListener('click', function () {
      st.obs = []; st.prop = []; st.skipped = ''; st.gap = ''; st.freq = ''; st.oneEvent = ''; st.hints = 0; st.selfReview = [];
      sk.value = ''; gp.value = ''; $$('input[name=freq],input[name=oneEvent]').forEach(function (r) { r.checked = false; });
      rc.hidden = true; resBox.hidden = true; showHints(); renderEditors(); save(); rs.focus(); say('This exercise was reset.');
    });
    /* exports */
    function csv() {
      var rows = [['map', 'position', 'branch', 'type', 'label', 'departs_from_procedure']];
      st.obs.forEach(function (x, i) { rows.push(['observed', i + 1, '', 'step', lab(x.id), x.dev ? 'yes' : 'no']); });
      st.prop.forEach(function (x, i) { if (x.t === 'dec') { rows.push(['proposed', i + 1, '', 'decision', lab(x.id), '']); ['yes', 'no'].forEach(function (k) { (x[k] || []).forEach(function (s, j) { rows.push(['proposed', (i + 1) + '.' + (j + 1), k, 'step', lab(s), '']); }); }); } else rows.push(['proposed', i + 1, '', 'step', lab(x.id), '']); });
      return rows.map(function (r) { return r.map(function (c) { c = String(c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\r\n') + '\r\n';
    }
    function evidence() {
      var last = (st.subs || []).slice(-1)[0];
      return '# Project evidence: Map the release process (Green Belt, III.A)\n\nSimulated data from the fictional manufacturer Prairie Works. Exported ' + fmt(new Date().toISOString()) + '. Content version ' + D.version + '.\n\n## Observed route, order PW-1052\n' + plainMap(st.obs) + '\n\n## Gap between procedure and observation\nSkipped written step: ' + (st.skipped ? lab(st.skipped) : '(not chosen)') + '\n\n' + (st.gap || '(no explanation written)') + '\n\n## Proposed route\n' + plainMap(st.prop) + '\n\n## Evidence limits\nWhat one bypassed order shows: ' + ({ possible: 'that the route is possible, not how often', common: 'that bypasses are common' }[st.oneEvent] || '(not chosen)') + '\nObservation chosen to estimate frequency: ' + ({ count: 'count orders released with and without a verified record over a defined period', again: 'repeat the 14:00 observation once more', ask: 'ask the clerk', assume: 'assume a rate' }[st.freq] || '(not chosen)') + '\n\nSubmissions: ' + (st.subs || []).length + (last ? '; latest ' + fmt(last.at) : '') + '\n';
    }
    $('#ss-csv').addEventListener('click', function () { getOut('release-process-maps.csv', csv(), 'text/csv'); });
    $('#ss-evid').addEventListener('click', function () { getOut('release-process-evidence.md', evidence(), 'text/markdown'); });

    }
    var log = $('#ss-log-csv'); if (log) log.addEventListener('click', function () { getOut('observation-log-simulated.csv', 'time,order,event,note\r\n09:40,PW-1041,Pack > Verify inspection record > Release,record found\r\n11:15,PW-1043,Pack > Verify inspection record > Release,record found\r\n13:05,PW-1046,Pack > Verify inspection record > Release,record found\r\n14:00,PW-1052,Pack > Release,urgent order; no verification step observed\r\n14:20,PW-1052,Clerk requests missing inspection record,shipment already released\r\n15:30,PW-1055,Pack > Verify inspection record > Release,record found\r\n', 'text/csv'); });
    /* pick-the-answer questions: immediate feedback and the reason, or show the answer. Nothing blocks moving on. */
    var mcs = $$('.lab-mcq');
    if (mcs.length) {
      var sumEl = $('#lab-nums-sum');
      var tally = function () {
        var ok = 0, shown = 0; mcs.forEach(function (q) { var a = st.mc[q.getAttribute('data-field')]; if (a === 'shown') shown++; else if (a && a === q.getAttribute('data-key')) ok++; });
        if (sumEl) sumEl.textContent = ok + ' of ' + mcs.length + ' correct' + (shown ? ', ' + shown + ' shown' : '') + '.';
      };
      mcs.forEach(function (q) {
        var id = q.getAttribute('data-field'), key = q.getAttribute('data-key'), fb = $('.ss-qfb', q);
        function paint() {
          var a = st.mc[id]; $$('label', q).forEach(function (l) { l.classList.remove('ss-right'); });
          if (!a) { fb.textContent = ''; fb.className = 'ss-qfb'; tally(); return; }
          var r0 = $('input[value="' + key + '"]', q);
          if (a === 'shown') { fb.textContent = q.getAttribute('data-how'); fb.className = 'ss-qfb'; if (r0) r0.parentNode.classList.add('ss-right'); tally(); return; }
          var good = a === key, ex = q.querySelector('[data-e="' + a + '"]');
          fb.textContent = (good ? '' : 'Not quite. ') + (ex ? ex.textContent : ''); fb.className = 'ss-qfb ' + (good ? 'ok' : 'no');
          if (good && r0) r0.parentNode.classList.add('ss-right'); tally();
        }
        $$('input', q).forEach(function (r) { if (st.mc[id] === r.value) r.checked = true; r.addEventListener('change', function () { st.mc[id] = r.value; save(); paint(); }); });
        var sb = $('.lab-mc-show', q);
        if (sb) sb.addEventListener('click', function () { $$('input', q).forEach(function (r) { r.checked = false; }); st.mc[id] = 'shown'; save(); paint(); });
        paint();
      });
      var rs0 = $('#lab-restart'); if (rs0) rs0.addEventListener('click', function () { st.mc = {}; save(); location.reload(); });
    }

    /* ---- retrieval check ---- */
    $$('.ss-q').forEach(function (q) {
      var id = q.getAttribute('data-q'), fb = $('.ss-qfb', q);
      $$('input', q).forEach(function (r) {
        if (st.retr[id] === r.value) r.checked = true;
        r.addEventListener('change', function () { st.retr[id] = r.value; save(); paint(); });
      });
      function paint() {
        var a = st.retr[id]; if (!a) { fb.textContent = ''; return; }
        var good = a === q.getAttribute('data-key'); var expl = q.querySelector('[data-e="' + a + '"]');
        fb.textContent = (good ? 'Correct. ' : 'Not quite. ') + (expl ? expl.textContent : ''); fb.className = 'ss-qfb ' + (good ? 'ok' : 'no');
      }
      paint();
    });
    function setStatus() { initMarks(lessonId); }
    if ($('#ss-obs-pal')) renderEditors(); if ($('#ss-hints')) showHints(); setStatus(); show(first);
    if ($('#ss-obs-pal') && R && R.subs && R.subs.length && R.status !== 'in_progress') { var res = evaluate(); showResult(res, true, 'Showing your current maps scored against the rubric. Your submission history is kept.', true); }
    saveBanner();
  }

  /* Mark this lesson complete: every lesson page has the button. It never waits on a score or on any answer. */
  function initMarks(lessonId) {
    var btns = $$('[data-ssl-mark]'), done = isDone(lessonId);
    btns.forEach(function (b) {
      b.textContent = done ? '\u2713 Lesson marked complete' : 'Mark this lesson complete'; b.setAttribute('aria-pressed', done ? 'true' : 'false');
      if (!b.getAttribute('data-wired')) {
        b.setAttribute('data-wired', '1');
        b.addEventListener('click', function () {
          if (isDone(lessonId)) { uncompleteLesson(lessonId); say('Lesson no longer marked complete.'); } else { completeLesson(lessonId); say('Lesson marked complete.'); }
          initMarks(lessonId);
        });
      }
    });
    $$('[data-ssl-note]').forEach(function (n) { n.textContent = canSave ? '' : 'This browser is blocking local storage, so this will not be saved after you close the page.'; });
    $$('[data-lesson]').forEach(function (li) { var s = $('[data-status]', li); if (s) s.textContent = statusText(li.getAttribute('data-lesson')); });
  }

  window.SSCore = { initMarks: initMarks, isDone: isDone, completedAt: completedAt, completeLesson: completeLesson, rec: rec, patch: patch, statusText: statusText, store: function () { return S; }, writeStore: writeStore, say: say, getOut: getOut, saveBanner: saveBanner, fmt: fmt, el: el, $: $, $$: $$, allLessons: allLessons, beltById: beltById, canSave: function () { return canSave; } };

  /* ---------- Lesson-specific practical extensions ----------
     Existing lesson, retrieval and assessment state remain untouched. No new progress key. */
  function enhancePublishedLesson(lessonId) {
    var panel = $('#p-check');
    if (panel) {
      var qs = panel.querySelectorAll('fieldset[data-q]'), words = ['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
      var intro = panel.querySelector(':scope > p');
      // Correct verified count-only discrepancies in the shared rendering path.
      // Exactly the interactive radio retrieval questions are counted, not workplace/review prompts.
      if (intro && qs.length && qs.length !== 5 && /^Five questions with immediate feedback\./.test(intro.textContent)) {
        var word = words[qs.length] || String(qs.length);
        intro.textContent = intro.textContent.replace(/^Five/, word.charAt(0).toUpperCase()+word.slice(1));
        panel.querySelectorAll(':scope > p').forEach(function(p) {
          if (/^Which of the five questions would you have gone wrong on before this lesson\?$/.test(p.textContent)) p.textContent = p.textContent.replace('five questions',word+' questions');
        });
      }
    }
    var root = $('.ss-main');
    if (!root || root.querySelector('[data-ss-practical-links]')) return;
    fetch(SSBASE+'ss-lesson-practice.json?v=1',{credentials:'same-origin'}).then(function(res){
      if (!res.ok) throw Error('Practice list unavailable');
      return res.json();
    }).then(function(data){
      var item = data.lessons && data.lessons[lessonId];
      if (!item) return;
      var aside = el('aside',{class:'ss-callout ss-practical', 'aria-labelledby':'ss-practical-title','data-ss-practical-links':lessonId});
      aside.appendChild(el('h2',{id:'ss-practical-title',text:'Apply this lesson'}));
      aside.appendChild(el('p',{text:item.task}));
      if (item.links && item.links.length) {
        var list=el('ul',{class:'ss-practical-list'});
        item.links.forEach(function(link){
          var li=el('li',{},[el('a',{href:link.url,text:link.title}),el('p',{text:link.focus})]);
          list.appendChild(li);
        });
        aside.appendChild(list);
      }
      if (item.datasets && item.datasets.length) {
        aside.appendChild(el('h3',{text:'Carry the worked data into the lab'}));
        aside.appendChild(el('p',{class:'ss-dim',text:'Optional practice data: exported from the existing fictional worked-example workbook. Nothing is imported or replaced automatically.'}));
        var files=el('ul',{class:'ss-practical-list'});
        item.datasets.forEach(function(d){
          files.appendChild(el('li',{},[
            el('a',{href:SSBASE+d.file,download:'',text:'Download '+d.title+' CSV'}),
            el('p',{text:d.instructions})
          ]));
        });
        aside.appendChild(files);
      }
      if (item.worksheets && item.worksheets.length) {
        aside.appendChild(el('h3',{text:'Download this lesson’s evidence'}));
        var worksheets=el('ul',{class:'ss-practical-list'});
        item.worksheets.forEach(function(d){
          worksheets.appendChild(el('li',{},[
            el('a',{href:SSBASE+d.file,download:'',text:'Download '+d.title+' workbook'}),
            el('p',{text:d.instructions})
          ]));
        });
        aside.appendChild(worksheets);
      }
      if (item.caution) aside.appendChild(el('p',{class:'ss-practical-caution',text:item.caution}));
      var actions=root.querySelector('.ssl-acts');
      root.insertBefore(aside,actions || root.querySelector('.ss-foot') || null);
    }).catch(function(){ /* A failed optional crosslink fetch cannot disable or alter a lesson. */ });
  }

  /* ---------- boot ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    var page = document.body.getAttribute('data-ss');
    if (!page) return;
    if (!$('#ss-live')) { var lv = el('div', { id: 'ss-live', class: 'ss-hide', 'aria-live': 'polite', role: 'status' }); document.body.appendChild(lv); }
    saveBanner();
    if (page === 'library') initLibrary();
    else if (page.indexOf('overview:') === 0) initOverview(page.split(':')[1]);
    else if (page.indexOf('lesson:') === 0) { var p = page.split(':'); initLesson(p[1], p[2]); }
    if (/^(?:lesson|lab):/.test(page)) enhancePublishedLesson(page.split(':')[2]);
  });
})();

/* Figures: on a narrow screen each figure keeps a minimum width, so its text stays readable, and scrolls sideways inside its own panel */
(function () {
  var SCALE = 0.9;
  function fit() {
    var figs = document.querySelectorAll('figure.ss-fig');
    for (var i = 0; i < figs.length; i++) {
      var f = figs[i], s = f.querySelector('svg[viewBox]');
      if (!s || !s.viewBox || !s.viewBox.baseVal || !s.viewBox.baseVal.width) continue;
      var avail = f.clientWidth - 28;
      if (avail <= 0) continue;
      var need = Math.round(s.viewBox.baseVal.width * SCALE), hint = f.querySelector('.ss-fig-hint');
      if (need > avail) {
        s.style.minWidth = need + 'px';
        if (!hint) { hint = document.createElement('div'); hint.className = 'ss-fig-hint'; hint.textContent = 'Scroll sideways to see the whole figure \u203A'; f.insertBefore(hint, f.firstChild); }
      } else {
        s.style.minWidth = '';
        if (hint) hint.parentNode.removeChild(hint);
      }
    }
  }
  var t;
  function later() { clearTimeout(t); t = setTimeout(fit, 120); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fit); else fit();
  window.addEventListener('load', fit);
  window.addEventListener('resize', later);
})();

/* short table cells (a pair label, a count, a name of a few words) stay on one line instead of breaking in a narrow column */
(function () {
  function nw() {
    [].slice.call(document.querySelectorAll('main td, main th')).forEach(function (c) {
      var t = (c.textContent || '').trim();
      if (t && t.length <= 14 && !c.children.length) c.classList.add('nw');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', nw); else nw();
})();
