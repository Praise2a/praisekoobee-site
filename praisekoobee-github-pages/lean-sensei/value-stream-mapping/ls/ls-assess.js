/* Assessment bank (120 questions, 20 per level), grading and progression logic. No DOM here.
   Numeric answers are computed with jd-calc.js; each also carries a hand-worked value that tests/assess.test.js checks. */
(function (g) {
  var JD = g.JD = g.JD || {}, A = JD.assess = {}, Cc = JD.calc, Q = [];
  function mc(level, lesson, q, right, wrong, exp, kind) { Q.push({ level: level, lesson: lesson, type: kind || 'mc', q: q, opts: [right].concat(wrong), ans: 0, exp: exp }); }
  function sc(level, lesson, q, right, wrong, exp) { mc(level, lesson, q, right, wrong, exp, 'scenario'); }
  function num(level, lesson, q, unit, hand, calc, working, tol) { Q.push({ level: level, lesson: lesson, type: 'num', q: q, unit: unit, hand: hand, value: calc(), working: working, tol: tol == null ? 0.01 : tol }); }

  A.mc = mc; A.sc = sc; A.num = num;
  A.questions = Q;
  A.byLevel = function (lv) { return Q.filter(function (q) { return q.level === lv; }); };
  A.PASS = 80;
  A.LEVEL_TITLES = JD.cfg.levelTitles;
  A.shuffle = function (arr, rand) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  A.prepare = function (level, seed) {
    var rand = JD.rng(seed || Date.now() % 2147483647);
    return A.shuffle(A.byLevel(level), rand).map(function (q) { var p = { q: q }; if (q.type === 'mc' || q.type === 'scenario') p.order = A.shuffle(q.opts.map(function (_, i) { return i; }), rand); return p; });
  };
  A.gradeOne = function (p, response) {
    var q = p.q;
    if (response == null || response === '') return { score: 0, correct: false, note: 'Not answered.' };
    if (q.type === 'mc' || q.type === 'scenario') { var ok = p.order[response] === q.ans; return { score: ok ? 1 : 0, correct: ok, note: ok ? 'Correct.' : 'Not correct.' }; }
    var x = parseFloat(String(response).replace(/,/g, ''));
    if (!isFinite(x)) return { score: 0, correct: false, note: 'Enter a number.' };
    var err = Math.abs(x - q.value), tol = Math.max(q.tol, Math.abs(q.value) * 0.005);
    if (err <= tol) return { score: 1, correct: true, note: 'Within tolerance.' };
    if (err <= Math.max(Math.abs(q.value) * 0.05, q.tol * 5)) return { score: 0.5, correct: false, note: 'Within 5% of the correct value: half credit for a rounding or small arithmetic slip.' };
    return { score: 0, correct: false, note: 'Outside tolerance.' };
  };
  A.score = function (prepared, answers) {
    var total = 0, per = {}, details = [];
    prepared.forEach(function (p, i) { var r = A.gradeOne(p, answers[i]); total += r.score; details.push(r); var l = p.q.lesson; per[l] = per[l] || { got: 0, n: 0 }; per[l].got += r.score; per[l].n += 1; });
    var pct = prepared.length ? total / prepared.length * 100 : 0, weak = Object.keys(per).filter(function (l) { return per[l].got / per[l].n < 0.8; }).sort();
    return { percent: pct, passed: pct >= A.PASS - 1e-9, per: per, weak: weak, details: details };
  };
  A.unlocked = function (progress, level) { if (level === 1) return true; var p = progress.levels && progress.levels[level - 1]; return !!(p && p.passed); };
})(typeof window !== 'undefined' ? window : globalThis);
