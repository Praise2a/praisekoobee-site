/* Progress storage. Uses localStorage on this browser only. No account is needed or created.
   If storage is blocked (private mode), progress is kept in memory for the visit and the learner is told. */
(function (g) {
  var JD = g.JD = g.JD || {};
  var KEY = (JD.cfg && JD.cfg.key) || 'jd.progress.v1', S = JD.store = {}, mem = null, usable = true;
  function blank() { return { v: 1, lessons: {}, levels: {}, mastery: {}, activities: {}, practice: {}, capstone: null, scenarios: [], created: Date.now() }; }
  S.available = function () { return usable; };
  S.load = function () {
    try { var raw = g.localStorage.getItem(KEY); if (!raw) { return (mem = blank()); } var o = JSON.parse(raw); if (!o || o.v !== 1) return (mem = blank()); return (mem = o); }
    catch (e) { usable = false; return (mem = mem || blank()); }
  };
  S.get = function () { return mem || S.load(); };
  S.save = function () { try { g.localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { usable = false; } };
  S.completeLesson = function (id) { S.get().lessons[id] = Date.now(); S.save(); };
  S.isLessonDone = function (id) { return !!S.get().lessons[id]; };
  S.markActivity = function (n) { S.get().activities[n] = true; S.save(); };
  S.markPractice = function (k) { S.get().practice[k] = true; S.save(); };
  /* Record an assessment attempt for a level. result is the object from JD.assess.score */
  S.recordAssessment = function (level, result) {
    var st = S.get(), L = st.levels[level] = st.levels[level] || { best: 0, attempts: 0, passed: false, last: 0, history: [], weak: [] };
    L.attempts += 1; L.last = result.percent; L.best = Math.max(L.best, result.percent); if (result.passed) L.passed = true; L.weak = result.weak;
    L.history.push({ t: Date.now(), pct: Math.round(result.percent * 10) / 10 }); if (L.history.length > 20) L.history.shift();
    Object.keys(result.per).forEach(function (l) { var f = result.per[l].got / result.per[l].n; st.mastery[l] = { best: Math.max(st.mastery[l] ? st.mastery[l].best : 0, f), last: f }; });
    S.save(); return L;
  };
  S.levelPassed = function (n) { var l = S.get().levels[n]; return !!(l && l.passed); };
  S.recordCapstone = function (res) { var st = S.get(); var c = st.capstone || { best: 0, attempts: 0, passed: false }; c.attempts += 1; c.last = res.total; c.best = Math.max(c.best, res.total); if (res.total >= 80) c.passed = true; c.parts = res.parts; st.capstone = c; S.save(); };
  S.scenarios = function () { return S.get().scenarios; };
  S.saveScenario = function (sc) { var a = S.get().scenarios; a.push(sc); if (a.length > 30) a.shift(); S.save(); };
  S.deleteScenario = function (i) { S.get().scenarios.splice(i, 1); S.save(); };
  S.reset = function () { mem = blank(); S.save(); };
  /* Completion: lessons 40%, level assessments 40%, capstone 20%. */
  S.completion = function (totalLessons) {
    var st = S.get(), les = Object.keys(st.lessons).length, lv = 0; var NL = (JD.cfg && JD.cfg.nLevels) || 6; for (var i = 1; i <= NL; i++) if (st.levels[i] && st.levels[i].passed) lv++;
    var cap = st.capstone && st.capstone.passed ? 1 : 0;
    return Math.round((Math.min(les, totalLessons) / totalLessons * 40 + lv / NL * 40 + cap * 20) * 10) / 10;
  };
})(typeof window !== 'undefined' ? window : globalThis);
