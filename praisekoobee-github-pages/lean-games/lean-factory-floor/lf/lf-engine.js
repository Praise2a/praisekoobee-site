/* Lean Factory Floor: simulation engine. Plain JavaScript, no libraries.
   One-second time step. The same engine drives the picture and the numbers.
   All inputs are illustrative assumptions, not measurements from a real plant. */
(function (root) {
  "use strict";
  var LF = root.LF = root.LF || {};

  var P = LF.params = {   // product: a small pump set (frame, motor, pump, pipework)
    shiftSeconds: 26100,          // 7 h 15 min of available time
    demand: 450,                  // customer orders per shift
    takt: 58,                     // 26100 / 450
    names: ["Weld frame", "Paint and cure", "Mount motor", "Fit pump and pipes", "Test and pack"],
    verbs: ["Welding the frame", "Spraying the frame", "Mounting the motor", "Fitting pump and pipes", "Testing the unit"],
    meanUnbalanced: [38, 52, 34, 66, 50],   // total 240 s of work content
    meanBalanced: [48, 48, 48, 48, 48],     // same 240 s of work content, spread evenly
    cv: 0.15,                     // variation of a work cycle
    walk: 9,                      // s per cycle fetching parts from the area parts store
    searchProb: 0.08, searchTime: 30,       // part not where it should be
    pouWalk: 1, pouSearchProb: 0.01,        // parts at the point of use, 5S in place
    checkTime: 2,                 // s per cycle for the stop-and-fix check
    defectProb: 0.025,            // per station, per unit
    detectProb: 0.95,             // chance the check catches a defect at the station
    andonStop: 40,                // s the station is stopped to fix it
    reworkDelay: 900,             // s for a defective unit to come back from the rework bench
    pushCap: 12,                  // floor space between stations when work is pushed
    pullCap: 2,                   // kanban cards between stations when work is pulled
    startFG: 6                    // finished units in stock at the start of the shift
  };

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  LF.create = function (cfg, seed) {
    var N = 5, R = rng(seed || 1);
    function gauss() { var u = 1 - R(), v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185307 * v); }
    var s = {
      cfg: { balance: !!cfg.balance, pull: !!cfg.pull, pou: !!cfg.pou, jidoka: !!cfg.jidoka },
      t: 0, nextId: 1,
      q: [[], [], [], [], []],         // q[0] unused (raw material is unlimited)
      st: [], fg: P.startFG, endBuf: [],
      rework: [],                      // {back: time}
      customerWait: 0, orders: 0, filled: 0, missed: 0,
      produced: 0, goodFirstPass: 0, escaped: 0, andons: 0, searches: 0, walkSeconds: 0,
      shipped: 0, leadTimes: [], leadTotal: 0, wipSeconds: 0, log: [], reworkHours: 0, overproduction: 0
    };
    for (var i = 0; i < N; i++) s.st.push({ unit: null, rem: 0, dur: 0, hold: false, busy: 0, starved: 0, blocked: 0, andon: 0, walkT: 0, state: "starved" });
    var mean = s.cfg.balance ? P.meanBalanced : P.meanUnbalanced;
    var cap = s.cfg.pull ? P.pullCap : P.pushCap;

    function note(msg) { s.log.push({ t: s.t, msg: msg }); if (s.log.length > 60) s.log.shift(); }

    function cycleTime(i, u) {
      var d = mean[i] * Math.exp(P.cv * gauss() - P.cv * P.cv / 2);
      var walk = s.cfg.pou ? P.pouWalk : P.walk;
      var sp = s.cfg.pou ? P.pouSearchProb : P.searchProb;
      d += walk; s.st[i].walkT = walk;
      if (R() < sp) { d += P.searchTime; s.st[i].walkT += P.searchTime; s.searches++; if (s.searches <= 3 || s.searches % 25 === 0) note(P.names[i] + ": part not where it should be, " + P.searchTime + " s lost looking."); }
      if (s.cfg.jidoka) d += P.checkTime;
      if (R() < P.defectProb) {
        if (s.cfg.jidoka && R() < P.detectProb) { d += P.andonStop; s.andons++; s.st[i].andon = P.andonStop; if (s.andons <= 3 || s.andons % 10 === 0) note(P.names[i] + ": andon pulled, defect fixed at the station, " + P.andonStop + " s stop."); }
        else { u.defect = true; }
      }
      return Math.max(5, Math.round(d));
    }

    s.step = function () {
      if (s.t >= P.shiftSeconds) return;
      // Account for the preceding one-second interval exactly once. Transitions
      // at its end must not count the same second as both busy and blocked.
      for (var j = 0; j < N; j++) {
        var prev = s.st[j];
        if (prev.unit) s.wipSeconds++;
        if (j > 0) s.wipSeconds += s.q[j].length;
        if (prev.unit && !prev.hold) {
          prev.busy++;
          if (prev.dur - prev.rem < prev.walkT) s.walkSeconds++;
        } else if (prev.unit) prev.blocked++;
        else prev.starved++;
      }
      s.t++;
      var i, k;
      // Customer takes one unit every takt
      s.customerWait++;
      if (s.customerWait >= P.takt && s.orders < P.demand) {
        s.customerWait = 0; s.orders++;
        if (s.endBuf.length) { s.endBuf.shift(); s.filled++; s.shipped++; }
        else if (s.fg > 0) { s.fg--; s.filled++; s.shipped++; }
        else { s.missed++; if (s.missed <= 3 || s.missed % 20 === 0) note("Customer order missed: nothing finished in stock."); }
      }
      // Units coming back from rework
      for (k = s.rework.length - 1; k >= 0; k--) if (s.rework[k] <= s.t) { s.rework.splice(k, 1); s.fg++; }
      // Move the end buffer into stock when pushing
      if (!s.cfg.pull) { while (s.endBuf.length) { s.endBuf.shift(); s.fg++; } }
      // Stations, last to first so space frees up downstream first
      for (i = N - 1; i >= 0; i--) {
        var S = s.st[i];
        if (S.andon > 0) S.andon--;
        if (S.unit && !S.hold) {
          S.rem--;
          if (S.rem <= 0) { S.hold = true; S.unit.stage = i + 1; }
        }
        if (S.unit && S.hold) {
          var u = S.unit, moved = false;
          if (i === N - 1) {
            if (s.cfg.pull && s.endBuf.length >= P.pullCap) { moved = false; }
            else if (u.defect) {
              s.escaped++; s.rework.push(s.t + P.reworkDelay); s.reworkHours += 0.25; moved = true;
              if (s.escaped <= 3 || s.escaped % 10 === 0) note("Final test: defective unit found at the end, sent to rework.");
            } else if (s.cfg.pull) {
              if (s.endBuf.length < P.pullCap) { s.endBuf.push(u); s.goodFirstPass++; moved = true; }
            } else { s.endBuf.push(u); s.goodFirstPass++; moved = true; }
            if (moved) { s.produced++; s.leadTotal += s.t - u.start; s.leadTimes.push(s.t - u.start); if (s.leadTimes.length > 30) s.leadTimes.shift(); }
          } else if (s.q[i + 1].length < cap) { s.q[i + 1].push(u); moved = true; }
          if (moved) { S.unit = null; S.hold = false; } else { S.state = "blocked"; continue; }
        }
        if (!S.unit) {
          var nu = null;
          if (i === 0) {
            if (!s.cfg.pull || s.q[1].length < cap) nu = { id: s.nextId++, start: s.t, defect: false, stage: 0 };
          } else if (s.q[i].length) nu = s.q[i].shift();
          if (nu) { S.unit = nu; S.dur = S.rem = cycleTime(i, nu); S.hold = false; }
          else { S.state = "starved"; continue; }
        }
        S.state = S.andon > 0 ? "andon" : "working";
      }
    };

    s.run = function (secs) { for (var n = 0; n < secs && s.t < P.shiftSeconds; n++) s.step(); };

    s.metrics = function () {
      var T = Math.max(1, s.t), i, util = [], wip = 0;
      for (i = 0; i < N; i++) { util.push(s.st[i].busy / T); if (s.st[i].unit) wip++; if (i > 0) wip += s.q[i].length; }
      // Finished goods and the separate rework loop are not line WIP.
      var lt = 0; if (s.leadTimes.length) { for (i = 0; i < s.leadTimes.length; i++) lt += s.leadTimes[i]; lt /= s.leadTimes.length; }
      var fgTotal = s.fg + s.endBuf.length;
      return {
        t: s.t, done: s.t >= P.shiftSeconds, util: util, wip: wip, leadTime: lt, avgLeadTime: s.produced ? s.leadTotal / s.produced : 0, avgWip: s.wipSeconds / T,
        produced: s.produced, goodFirstPass: s.goodFirstPass, escaped: s.escaped,
        fpy: s.produced ? s.goodFirstPass / s.produced : 1,
        orders: s.orders, filled: s.filled, missed: s.missed,
        onTime: s.orders ? s.filled / s.orders : 1,
        stock: fgTotal, andons: s.andons, walkMin: s.walkSeconds / 60, searches: s.searches,
        cycle: s.produced > 1 ? s.t / s.produced : 0,
        reworkHours: s.reworkHours, plan: Math.min(P.demand, Math.floor(s.t / P.takt))
      };
    };
    return s;
  };

  LF.runShift = function (cfg, seed) {
    var s = LF.create(cfg, seed); s.run(P.shiftSeconds); var m = s.metrics(); m.sim = s; return m;
  };
  LF.averageShift = function (cfg, seeds) {
    var acc = null, n = seeds.length, k, j;
    for (k = 0; k < n; k++) {
      var m = LF.runShift(cfg, seeds[k]); delete m.sim;
      if (!acc) { acc = JSON.parse(JSON.stringify(m)); }
      else for (var key in m) { if (typeof m[key] === "number") acc[key] += m[key]; else if (key === "util") for (j = 0; j < m.util.length; j++) acc.util[j] += m.util[j]; }
    }
    for (var key2 in acc) { if (typeof acc[key2] === "number") acc[key2] /= n; else if (key2 === "util") for (j = 0; j < acc.util.length; j++) acc.util[j] /= n; }
    return acc;
  };
})(typeof window !== "undefined" ? window : globalThis);
