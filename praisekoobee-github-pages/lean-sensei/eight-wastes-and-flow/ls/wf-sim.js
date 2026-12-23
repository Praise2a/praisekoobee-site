/* Flow simulator model: a release point, a bay with a WIP cap, and one inspection stage that is the constraint. Minute steps, seeded. No DOM. */
(function (g) {
  var JD = g.JD = g.JD || {}, S = JD.sim = {};
  var R = function (x, d) { var k = Math.pow(10, d == null ? 2 : d); return Math.round((x + Number.EPSILON) * k) / k; };
  S.ASSUMPTIONS = [
    'One release point puts joints into a bay at a pressure you set, as a multiple of the inspection rate. A WIP cap, if set, stops the release when the bay is full. Joints not released are simply not made, which is what a pull signal does.',
    'One inspection stage takes joints from the bay in the order they arrived (first in, first out). It is the only constraint, so output cannot exceed its rate.',
    'Inspection time per joint varies around the mean by the variability setting. Breakdowns stop inspection for a repair time. A share of inspected joints fails and returns to the back of the bay, which uses inspection time again.',
    'A transfer batch groups releases: joints enter the bay only in groups of the batch size, so the first joint of a group waits for the others to be made.',
    'A joint released from the cutoff line takes the transfer time to reach the bay. Joints in transit count against the WIP cap and in the WIP and lead time figures, because they have been released and not yet finished.',
    'Lead time is measured for each joint from being released to passing inspection to passing inspection. Statistics skip the warm-up hours so the starting pile does not distort them.',
    'Little\'s Law is checked on the measured window: average WIP divided by measured throughput should be close to the measured lead time. It will not be exact in a short window.',
    'The model covers queueing and flow only. It does not model motion, extra processing, talent or money. Those wastes are in the lessons and the cases.',
    'This is a teaching model with fictional numbers. It does not describe any real plant.'
  ];
  S.defaults = function () { return { seed: 2026, hours: 72, warm: 12, rate: 42, pressure: 1.3, cap: 0, startWip: 630, cv: 0.2, rework: 0, mtbfH: 0, mttrMin: 30, batch: 1, lagMin: 20 }; };
  S.validate = function (c) {
    var e = []; function chk(k, lab, lo, hi, int) { var x = +c[k]; if (c[k] === '' || c[k] == null || !isFinite(x) || x < lo || x > hi) e.push(lab + ' must be between ' + lo + ' and ' + hi + '.'); else if (int && Math.floor(x) !== x) e.push(lab + ' must be a whole number.'); }
    chk('hours', 'Run length (h)', 12, 240); chk('warm', 'Warm-up (h)', 0, 120); chk('rate', 'Inspection rate (joints/h)', 5, 500); chk('pressure', 'Release pressure', 0.5, 4); chk('cap', 'WIP cap (0 = none)', 0, 5000, true); chk('startWip', 'Starting WIP', 0, 5000, true); chk('cv', 'Variability', 0, 0.9); chk('rework', 'Rework share (%)', 0, 50); chk('mtbfH', 'Time between breakdowns (h, 0 = none)', 0, 500); chk('mttrMin', 'Repair time (min)', 1, 600); chk('batch', 'Transfer batch', 1, 200, true); chk('lagMin', 'Transfer time into the bay (min)', 0, 240);
    if (!e.length && +c.warm >= +c.hours) e.push('Warm-up must be shorter than the run.');
    if (!e.length && +c.cap > 0 && +c.cap < +c.batch) e.push('The WIP cap must be at least the transfer batch, or nothing can ever be released.');
    return e;
  };
  S.create = function (cfg0) {
    var c = {}; Object.keys(cfg0).forEach(function (k) { c[k] = +cfg0[k]; }); var errs = S.validate(c); if (errs.length) throw new Error(errs.join(' '));
    var rnd = JD.rng(c.seed | 0 || 1), N = Math.round(c.hours * 60), warm = Math.round(c.warm * 60), mu = c.rate / 60, queue = [], pending = [], acc = 0, rem = 0, cur = null, down = 0, t = 0, id = 0;
    for (var i = 0; i < c.startWip; i++) queue.push({ id: id++, tin: -(c.startWip - i) / mu, re: 0 });
    var s = { cfg: c, n: N, t: 0, done: false, queue: queue, series: [], log: [], m: { released: 0, completed: 0, failed: 0, held: 0, idleMin: 0, downMin: 0, busyMin: 0, wipSum: 0, wipN: 0, ltSum: 0, ltN: 0, ltMax: 0, doneW: 0, relW: 0 } };
    function ev(k, x) { if (s.log.length < 300) s.log.push({ t: t, kind: k, text: x }); }
    s.step = function (nmin) {
      var last = Math.min(N, t + nmin), m = s.m;
      while (t < last) {
        var inW = t >= warm;
        /* release */
        acc += c.pressure * mu;
        var blocked = false;
        while (acc >= c.batch) {
          var room = c.cap > 0 ? c.cap - (queue.length + pending.length + (cur ? 1 : 0)) : Infinity;
          if (room >= c.batch) { for (var j = 0; j < c.batch; j++) pending.push({ id: id++, tin: t, re: 0, arr: t + c.lagMin }); acc -= c.batch; m.released += c.batch; if (inW) m.relW += c.batch; } else { blocked = true; break; }
        }
        if (blocked) { acc = Math.min(acc, c.batch); m.held++; }
        while (pending.length && pending[0].arr <= t) queue.push(pending.shift());
        /* inspection: each minute offers one minute of work; work carries over between joints so the rate is exact */
        if (down > 0) { down--; m.downMin++; if (down === 0) ev('back', 'Inspection running again'); }
        else if (c.mtbfH > 0 && rnd() < 1 / (c.mtbfH * 60)) { down = Math.max(1, Math.round(c.mttrMin * (0.5 + rnd()))); ev('loss', 'Inspection down about ' + down + ' min'); m.downMin++; down--; }
        else {
          var budget = 1;
          while (budget > 1e-9) {
            if (!cur) { if (!queue.length) { m.idleMin += budget; break; } cur = queue.shift(); rem = (60 / c.rate) * (1 + c.cv * (rnd() * 2 - 1)); }
            var use = Math.min(budget, rem); rem -= use; budget -= use; m.busyMin += use;
            if (rem <= 1e-9) { var fail = c.rework > 0 && rnd() * 100 < c.rework; if (fail) { cur.re++; queue.push(cur); m.failed++; if (m.failed % 20 === 1) ev('rework', 'Joint failed inspection and went back to the bay'); } else { m.completed++; if (inW) { m.doneW++; var lt = (t + 1 - budget - cur.tin) / 60; m.ltSum += lt; m.ltN++; if (lt > m.ltMax) m.ltMax = lt; } } cur = null; }
          }
        }
        if (inW) { m.wipSum += queue.length + pending.length + (cur ? 1 : 0); m.wipN++; }
        if (t % 30 === 0) s.series.push([t / 60, queue.length + pending.length + (cur ? 1 : 0)]);
        t++;
      }
      s.t = t; if (t >= N) s.done = true; return s;
    };
    s.run = function () { return s.step(N - t); };
    /* read-only look at the bay for the 3D view: the queue (oldest first), joints in transit, the joint being inspected */
    s.peek = function () { return { t: t, queue: queue, pending: pending, cur: cur, rem: rem, down: down, warm: warm }; };
    s.metrics = function () {
      var m = s.m, win = (t - warm) / 60, wip = m.wipN ? m.wipSum / m.wipN : NaN, tp = win > 0 ? m.doneW / win : NaN, lt = m.ltN ? m.ltSum / m.ltN : NaN;
      return { hours: t / 60, window: Math.max(0, win), wipNow: queue.length + pending.length + (cur ? 1 : 0), avgWip: wip, throughput: tp, leadTime: lt, leadMax: m.ltMax, little: tp > 0 ? wip / tp : NaN, utilization: t > 0 ? m.busyMin / t * 100 : NaN, idlePct: t > 0 ? m.idleMin / t * 100 : NaN, downPct: t > 0 ? m.downMin / t * 100 : NaN, completed: m.completed, released: m.released, failed: m.failed, heldMin: m.held, ratePossible: c.rate, done: s.done };
    };
    return s;
  };
  S.compare = function (a, b) { var x = S.create(a), y = S.create(b); x.run(); y.run(); return { A: x, B: y }; };
})(typeof window !== 'undefined' ? window : globalThis);
