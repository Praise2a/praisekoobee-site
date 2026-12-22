/* Capstone engine: grading, scoring and model answers. The chapter supplies K.items, K.WEIGHTS, K.PARTS, K.data, K.recommend and K.intro. No DOM except inside K.intro. */
(function (g) {
  var JD = g.JD = g.JD || {}, K = JD.capstone = JD.capstone || {};
  K.PASS = 80;
  K.init = function () { K.TOTAL_PTS = {}; K.items.forEach(function (it) { K.TOTAL_PTS[it.part] = (K.TOTAL_PTS[it.part] || 0) + it.pts; }); K.items.forEach(function (it) { if (it.type === 'num' && it.value == null) it.value = it.calc(); }); };
  K.gradeItem = function (it, a) {
    if (a == null || a === '' || (Array.isArray(a) && !a.length)) return { frac: 0, note: 'Not answered.' };
    if (it.type === 'num') { var x = parseFloat(String(a).replace(/,/g, '')); if (!isFinite(x)) return { frac: 0, note: 'Enter a number.' }; var e = Math.abs(x - it.value); if (e <= Math.max(it.tol, Math.abs(it.value) * 0.002)) return { frac: 1, note: 'Correct.' }; if (e <= Math.abs(it.value) * 0.05) return { frac: 0.5, note: 'Within 5%: half credit.' }; return { frac: 0, note: 'Outside tolerance.' }; }
    if (it.type === 'single') { return it.opts[a] && it.opts[a].ok ? { frac: 1, note: 'Correct.' } : { frac: 0, note: 'Not correct.' }; }
    var right = it.opts.filter(function (o) { return o.ok; }).length, got = 0, wrong = 0; a.forEach(function (i) { if (it.opts[i].ok) got++; else wrong++; });
    var f = Math.max(0, (got - wrong) / right); return { frac: f, note: got + ' of ' + right + ' correct choices, ' + wrong + ' wrong choice' + (wrong === 1 ? '' : 's') + '.' };
  };
  K.score = function (answers) {
    var parts = {}, details = {}, total = 0;
    K.items.forEach(function (it) { var r = K.gradeItem(it, answers[it.id]); details[it.id] = r; parts[it.part] = (parts[it.part] || 0) + r.frac * it.pts; });
    var out = {}; Object.keys(K.PARTS).forEach(function (k) { var pc = (parts[k] || 0) / K.TOTAL_PTS[k]; out[k] = { pct: pc * 100, points: pc * K.WEIGHTS[k], weight: K.WEIGHTS[k] }; total += pc * K.WEIGHTS[k]; });
    return { total: total, parts: out, details: details, passed: total >= K.PASS - 1e-9 };
  };
  K.modelAnswers = function () { var a = {}; K.items.forEach(function (it) { if (it.type === 'num') a[it.id] = String(Math.round(it.value * 100) / 100); else if (it.type === 'single') a[it.id] = it.opts.findIndex(function (o) { return o.ok; }); else a[it.id] = it.opts.map(function (o, i) { return o.ok ? i : -1; }).filter(function (i) { return i >= 0; }); }); return a; };
})(typeof window !== 'undefined' ? window : globalThis);
