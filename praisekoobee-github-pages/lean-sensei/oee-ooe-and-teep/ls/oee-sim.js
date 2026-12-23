/* OEE simulator model. Minute-by-minute week with a seeded random generator. No DOM.
   Time is classified into exactly one bucket, so the waterfall always adds up. */
(function (g) {
  var JD = g.JD = g.JD || {}, S = JD.sim = {};
  var R = function (x, d) { var k = Math.pow(10, d == null ? 2 : d); return Math.round((x + Number.EPSILON) * k) / k; };
  S.SCENARIOS = {
    caster: { name: 'Continuous slab caster (tonnes)', unit: 't', idealRate: 185, mtbfH: 28, mttrMin: 38, minorPerH: 2.2, speed: 0.90, startupLoss: 14, defectPct: 3.2, closureH: 24, pmH: 6, changeoverH: 4, breakH: 6, adjMin: 20 },
    packaging: { name: 'Packaging line (cases)', unit: 'cases', idealRate: 1200, mtbfH: 6, mttrMin: 12, minorPerH: 7, speed: 0.93, startupLoss: 40, defectPct: 1.1, closureH: 48, pmH: 4, changeoverH: 6, breakH: 7, adjMin: 15 },
    press: { name: 'Stamping press (parts)', unit: 'parts', idealRate: 540, mtbfH: 14, mttrMin: 25, minorPerH: 3, speed: 0.95, startupLoss: 30, defectPct: 1.8, closureH: 48, pmH: 4, changeoverH: 7, breakH: 7, adjMin: 25 },
    cell: { name: 'Machining cell (parts)', unit: 'parts', idealRate: 60, mtbfH: 10, mttrMin: 30, minorPerH: 4, speed: 0.88, startupLoss: 3, defectPct: 2.4, closureH: 48, pmH: 3, changeoverH: 5, breakH: 7, adjMin: 20 }
  };
  S.ASSUMPTIONS = [
    'One calendar week is simulated one minute at a time. Every minute belongs to exactly one time bucket, so nothing is counted twice.',
    'Unscheduled closure, scheduled maintenance, scheduled changeovers and breaks are set by you in hours. They are placed as fixed blocks, not random events.',
    'Breakdowns start at random with an average time between failures (MTBF) and last about the repair time (MTTR). Both are teaching values, not data from a real asset.',
    'Minor stops are random short stops of 1 to 4 minutes. They stay inside operating time, so they reduce performance, not availability.',
    'Speed loss: while running, output is the ideal rate times your speed ratio, with a small random variation by hour.',
    'Startup loss: each restart after a stop of 15 minutes or more scraps a fixed number of units. Steady defects are a percentage of units made. Reworked or downgraded units count as quality loss (first-pass definition).',
    'Reclassifying: you can move a share of unplanned stops into planned maintenance to see how OEE changes while OOE and TEEP do not.',
    'This is a teaching model with fictional numbers. It is not a forecast for any plant, and a real OEE system needs agreed loss definitions and real data.'
  ];
  S.defaults = function (sc) {
    var d = S.SCENARIOS[sc || 'caster'];
    return { scenario: sc || 'caster', seed: 2026, calendarH: 168, closureH: d.closureH, pmH: d.pmH, changeoverH: d.changeoverH, breakH: d.breakH, idealRate: d.idealRate, mtbfH: d.mtbfH, mttrMin: d.mttrMin, minorPerH: d.minorPerH, speed: d.speed, startupLoss: d.startupLoss, defectPct: d.defectPct, adjMin: d.adjMin, reclass: 0 };
  };
  S.validate = function (c) {
    var e = [];
    function chk(k, lab, lo, hi) { var x = +c[k]; if (!isFinite(x) || x < lo || x > hi) e.push(lab + ' must be between ' + lo + ' and ' + hi + '.'); }
    chk('calendarH', 'Calendar hours', 24, 168); chk('closureH', 'Unscheduled closure hours', 0, 168); chk('pmH', 'Scheduled maintenance hours', 0, 168); chk('changeoverH', 'Scheduled changeover hours', 0, 168); chk('breakH', 'Break and handoff hours', 0, 168);
    chk('idealRate', 'Ideal rate', 0.1, 1e6); chk('mtbfH', 'Time between failures (h)', 0.5, 500); chk('mttrMin', 'Repair time (min)', 1, 600); chk('minorPerH', 'Minor stops per hour', 0, 20); chk('speed', 'Speed ratio', 0.3, 1); chk('startupLoss', 'Startup loss per restart', 0, 1e5); chk('defectPct', 'Steady defect rate (%)', 0, 50); chk('adjMin', 'Adjustment after changeover (min)', 0, 120); chk('reclass', 'Reclassified share (%)', 0, 100);
    if (!e.length && (+c.closureH + +c.pmH + +c.changeoverH + +c.breakH) >= +c.calendarH) e.push('Closure, maintenance, changeover and break hours add up to the whole week or more. Nothing is left to run.');
    return e;
  };
  S.create = function (cfg0) {
    var c = {}; Object.keys(cfg0).forEach(function (k) { c[k] = cfg0[k]; });
    var errs = S.validate(c); if (errs.length) throw new Error(errs.join(' '));
    var rnd = JD.rng(c.seed | 0 || 1), N = Math.round(c.calendarH * 60);
    var closureMin = Math.round(c.closureH * 60), pmMin = Math.round(c.pmH * 60), coMin = Math.round(c.changeoverH * 60), brMin = Math.round(c.breakH * 60);
    var plannedStopMin = pmMin + coMin + brMin, opMin = N - closureMin, pptMin = opMin - plannedStopMin;
    /* layout: operations window first, closure at the end. Planned stops are spread as even blocks across it. */
    var blocks = [], kinds = [['pm', pmMin], ['changeover', coMin], ['break', brMin]], nBlk = 12, plan = new Array(opMin).fill(0);
    kinds.forEach(function (k, ki) { var each = Math.floor(k[1] / nBlk), rest = k[1] - each * nBlk; for (var b = 0; b < nBlk; b++) blocks.push({ kind: k[0], len: each + (b < rest ? 1 : 0), order: b * 3 + ki }); });
    blocks.sort(function (a, b) { return a.order - b.order; });
    var gap = Math.floor(pptMin / (blocks.length + 1)), pos = gap, runUsed = 0;
    blocks.forEach(function (bl, i) { var start = pos; for (var m = 0; m < bl.len && start + m < opMin; m++) plan[start + m] = bl.kind === 'pm' ? 1 : bl.kind === 'changeover' ? 2 : 3; pos = start + bl.len + gap; });
    var bucket = { closure: closureMin, pm: 0, changeover: 0, brk: 0, breakdown: 0, adjust: 0, minor: 0, speedMin: 0, upMin: 0 };
    var st = { t: 0, down: 0, adj: 0, minor: 0, units: 0, scrap: 0, steady: 0, lastStop: 0, stopLen: 0, coPrev: false, hourSpeed: c.speed, events: [], units_by_hour: [], speedEquiv: 0 };
    var ideal = c.idealRate / 60, pFail = 1 / (c.mtbfH * 60), pMinor = c.minorPerH / 60;
    var s = { cfg: c, n: N, opMin: opMin, pptMin: pptMin, closureMin: closureMin, state: st, bucket: bucket, done: false, log: [], hours: [] };
    var hrAcc = { good: 0, total: 0, lost: 0 };
    function ev(t, k, x) { s.log.push({ t: t, kind: k, text: x }); }
    s.step = function (nmin) {
      var last = Math.min(N, st.t + nmin);
      while (st.t < last) {
        var t = st.t;
        if (t >= opMin) { st.t++; continue; }
        var p = plan[t];
        if (t % 60 === 0) { st.hourSpeed = Math.max(0.3, Math.min(1, c.speed + (rnd() - 0.5) * 0.06)); }
        if (p) {
          if (p === 1) bucket.pm++; else if (p === 2) bucket.changeover++; else bucket.brk++;
          if (!st.coPrev && p) { ev(t, 'planned', (p === 1 ? 'Scheduled maintenance' : p === 2 ? 'Scheduled changeover' : 'Break or handoff') + ' starts'); }
          st.coPrev = true; st.stopLen++; st.t++; continue;
        }
        if (st.coPrev) { st.coPrev = false; if (st.stopLen >= 15) { st.scrapPending = true; } if (c.adjMin > 0 && rnd() < 0.5) { st.adj = Math.max(1, Math.round(c.adjMin * (0.5 + rnd()))); ev(t, 'loss', 'Unplanned adjustment after restart: ' + st.adj + ' min'); } st.stopLen = 0; }
        if (st.adj > 0) { st.adj--; bucket.adjust++; st.t++; st.stopLen++; if (st.adj === 0 && st.stopLen >= 15) st.scrapPending = true; continue; }
        if (st.down > 0) { st.down--; bucket.breakdown++; st.stopLen++; if (st.down === 0) { ev(t, 'back', 'Running again after breakdown'); if (st.stopLen >= 15) st.scrapPending = true; st.stopLen = 0; } st.t++; continue; }
        if (rnd() < pFail) { st.down = Math.max(1, Math.round(c.mttrMin * (0.4 + rnd() * 1.2))) - 1; bucket.breakdown++; st.stopLen = 1; ev(t, 'loss', 'Breakdown, about ' + (st.down + 1) + ' min'); st.t++; continue; }
        /* running minute (inside operating time) */
        bucket.upMin++;
        if (st.scrapPending) { var sl = c.startupLoss; st.scrap += sl; st.scrapPending = false; ev(t, 'loss', 'Restart scrap: ' + R(sl, 0) + ' ' + (S.SCENARIOS[c.scenario] ? S.SCENARIOS[c.scenario].unit : 'units')); }
        if (st.minor > 0) { st.minor--; bucket.minor++; st.t++; continue; }
        if (rnd() < pMinor) { st.minor = Math.floor(rnd() * 4); bucket.minor++; ev(t, 'minor', 'Minor stop'); st.t++; continue; }
        var make = ideal * st.hourSpeed; st.units += make; bucket.speedMin += (1 - st.hourSpeed); st.steady += make * c.defectPct / 100;
        st.t++;
      }
      if (st.t >= N) s.done = true;
      return s;
    };
    s.run = function () { return s.step(N - st.t); };
    s.metrics = function () {
      var b = bucket, hr = function (m) { return m / 60; }, total = st.units, bad = Math.min(total, st.steady + st.scrap), good = Math.max(0, total - bad);
      var cal = c.calendarH, closure = hr(b.closure), ops = hr(opMin), plannedStops = hr(b.pm + b.changeover + b.brk);
      /* reclassifying moves a share of unplanned stops (breakdown + adjustment) into planned maintenance */
      var unpl = hr(b.breakdown + b.adjust), moved = unpl * c.reclass / 100;
      var ppt = hr(pptMin) - moved, ot = hr(b.upMin);
      var availLossH = hr(b.breakdown + b.adjust) - moved, minorH = hr(b.minor), speedH = hr(b.speedMin);
      var nop = total / c.idealRate, fpt = good / c.idealRate;
      var A = ppt > 0 ? (ot + 0) / (ppt) : NaN;
      /* operating time as defined: planned production time less availability losses */
      var OT = ppt - availLossH;
      A = ppt > 0 ? OT / ppt : NaN; var P = OT > 0 ? nop / OT : NaN, Q = total > 0 ? good / total : NaN;
      var OEE = ppt > 0 ? fpt / ppt : NaN, OOE = ops > 0 ? fpt / ops : NaN, TEEP = cal > 0 ? fpt / cal : NaN;
      var qLossH = nop - fpt, pLossH = OT - nop;
      return { calendarH: cal, closureH: closure, operationsH: ops, plannedStopsH: plannedStops + moved, pptH: ppt, availLossH: availLossH, breakdownH: hr(b.breakdown), adjustH: hr(b.adjust), operatingH: OT, minorH: minorH, speedH: Math.max(0, pLossH - minorH), perfLossH: pLossH, netOperatingH: nop, qualityLossH: qLossH, fptH: fpt, moved: moved,
        A: A * 100, P: P * 100, Q: Q * 100, OEE: OEE * 100, OOE: OOE * 100, TEEP: TEEP * 100, util: ppt / cal * 100, total: total, good: good, bad: bad, scrapRestart: st.scrap, steadyBad: st.steady, dayDone: st.t / 60, done: s.done };
    };
    return s;
  };
  /* Minute-by-minute record of one week for the 3D view. It runs the same simulation one minute at a time and reads which bucket each minute landed in,
     so the record and S.create(cfg).run().metrics() are the same run. kinds: 0 closure, 1 maintenance, 2 changeover, 3 break, 4 breakdown, 5 adjustment, 6 minor stop, 7 running.
     Returns { cfg, n, kinds, units, bad, speed, sim, metrics, cum(t) } where cum(t) gives the cumulative hours of every bucket after t minutes. */
  S.record = function (cfg) {
    var sim = S.create(cfg), N = sim.n, kinds = new Uint8Array(N), units = new Float64Array(N), bad = new Float64Array(N), speed = new Float32Array(N), b = sim.bucket, st = sim.state;
    for (var t = 0; t < N; t++) {
      var p0 = b.pm, c0 = b.changeover, k0 = b.brk, d0 = b.breakdown, a0 = b.adjust, m0 = b.minor, u0 = b.upMin, un0 = st.units, bd0 = st.steady + st.scrap;
      sim.step(1);
      kinds[t] = b.pm > p0 ? 1 : b.changeover > c0 ? 2 : b.brk > k0 ? 3 : b.breakdown > d0 ? 4 : b.adjust > a0 ? 5 : b.minor > m0 ? 6 : b.upMin > u0 ? 7 : 0;
      units[t] = st.units - un0; bad[t] = st.steady + st.scrap - bd0; speed[t] = st.hourSpeed;
    }
    var c = sim.cfg, ideal = c.idealRate, pre = { cnt: [], un: [], bd: [] };
    /* prefix sums per kind so cum(t) is fast */
    var cnt = []; for (var k = 0; k < 8; k++) cnt.push(new Int32Array(N + 1)); var cu = new Float64Array(N + 1), cb = new Float64Array(N + 1);
    for (var i = 0; i < N; i++) { for (k = 0; k < 8; k++) cnt[k][i + 1] = cnt[k][i] + (kinds[i] === k ? 1 : 0); cu[i + 1] = cu[i] + units[i]; cb[i + 1] = cb[i] + bad[i]; }
    function cum(t) {
      t = Math.max(0, Math.min(N, Math.floor(t))); var h = function (x) { return x / 60; };
      var clo = h(cnt[0][t] + 0), pl = h(cnt[1][t] + cnt[2][t] + cnt[3][t]), unpl = h(cnt[4][t] + cnt[5][t]), moved = unpl * (c.reclass || 0) / 100;
      var ops = h(t) - clo, ppt = ops - pl - moved, ot = ppt - (unpl - moved), tot = cu[t], bd = Math.min(tot, cb[t]), good = Math.max(0, tot - bd);
      return { calendarH: h(t), operationsH: ops, pptH: ppt, operatingH: ot, netOperatingH: tot / ideal, fptH: good / ideal, units: tot, good: good, bad: bd, breakdownH: h(cnt[4][t]), minorH: h(cnt[6][t]), adjustH: h(cnt[5][t]), plannedH: pl + moved };
    }
    return { cfg: c, n: N, kinds: kinds, units: units, bad: bad, speed: speed, sim: sim, metrics: sim.metrics(), cum: cum };
  };
  S.compare = function (cA, cB) { var a = S.create(cA), b = S.create(cB); a.run(); b.run(); return { A: a, B: b }; };
  /* Loss ranking in hours, with the Nakajima six losses. Scheduling is shown separately because it is not one of the six. */
  S.losses = function (m) {
    return [['Equipment failures and unplanned stops', m.breakdownH, 1], ['Setup and unplanned adjustment', m.adjustH, 2], ['Idling and minor stops', m.minorH, 3], ['Reduced speed', m.speedH, 4], ['Process defects and reduced yield (as hours of ideal output)', m.qualityLossH, 5, 'quality'], ['Scheduled maintenance, changeover and breaks (planned time)', m.plannedStopsH, 0, 'planned'], ['Unscheduled closure', m.closureH, 0, 'closure']].map(function (x) { return { name: x[0], h: x[1], six: x[2], kind: x[3] || 'loss' }; });
  };
})(typeof window !== 'undefined' ? window : globalThis);
