/* One-piece flow vs batch: simulation engine. One second per step, no random numbers, so the same settings always give the same race.
   Order: 24 parts, 3 variants of 8. Four stations in a row: Saw, Press, Weld, Inspect. Illustrative model. */
(function (root) {
  "use strict";
  var N = 24, NV = 3, NST = 4, RUN_MAX = 8;
  var NAMES = ["Saw", "Press", "Weld", "Inspect"];

  /* The order of parts follows the batch size: runs of the same variant, so a bigger batch means fewer changeovers. */
  function sequence(batch) {
    var run = Math.min(batch, RUN_MAX), left = [8, 8, 8], out = [], v = 0;
    while (out.length < N) {
      if (left[v] > 0) { var n = Math.min(run, left[v]); for (var i = 0; i < n; i++) out.push(v); left[v] -= n; }
      v = (v + 1) % NV;
    }
    return out;
  }
  /* A move takes 4 s for one part or two, and half a second more for each extra part. */
  function moveTime(n) { return 3 + Math.ceil(n / 2); }

  function createLine(cfg) {
    var batch = cfg.batch;
    var lot = Math.min(cfg.lot > 0 ? cfg.lot : batch, N);
    var tm = [cfg.time, cfg.time, Math.round(cfg.time * (cfg.slow ? 1.6 : 1)), cfg.time];
    var S = cfg.changeover || 0, fix = cfg.fix || 90, defectAt = cfg.defectAt || 0;
    var seq = sequence(batch);
    var L = {
      cfg: cfg, batch: batch, lot: lot, times: tm, t: 0, parts: [], q: [[], [], [], []], out: [[], [], [], []], st: [],
      transit: [], shipped: [], scrapN: 0, started: 0, stopUntil: -1, defectLive: defectAt > 0, detectedAt: -1,
      firstOut: -1, endT: -1, done: false, peakWip: 0, wip: 0, repl: [], replAt: -1,
      hist: { ship: [0], wip: [0] }, work: [0, 0, 0, 0], setup: [0, 0, 0, 0], wait: [0, 0, 0, 0], stopped: [0, 0, 0, 0], events: []
    };
    for (var i = 0; i < N; i++) {
      L.parts.push({ id: i, v: seq[i], bad: false, done: 0, tStart: -1, tShip: -1, loc: "q", k: 0, dep: 0, arr: 0 });
      L.q[0].push(i);
    }
    for (var k = 0; k < NST; k++) L.st.push({ p: -1, rem: 0, setupRem: 0, last: seq[0], status: "idle" });

    function pending(k) {
      var c = L.repl.length;
      for (var i = 0; i < L.parts.length; i++) { var p = L.parts[i]; if (p.loc !== "ship" && p.loc !== "dead" && p.done <= k) c++; }
      return c;
    }
    function launch(k, chunk, T) {
      var mv = moveTime(chunk.length);
      L.transit.push({ k: k, parts: chunk.slice(), depart: T, arrive: T + mv });
      chunk.forEach(function (id) { var p = L.parts[id]; p.loc = "tr"; p.k = k; p.dep = T; p.arr = T + mv; });
    }
    function remove(arr, id) { var j = arr.indexOf(id); if (j >= 0) arr.splice(j, 1); }

    L.step = function () {
      if (L.done) return;
      var t = L.t, T = t + 1, i, k, det = false;
      // replacement parts once the fault is fixed
      if (L.repl.length && T > L.stopUntil) {
        L.repl.forEach(function (v) {
          var id = L.parts.length;
          L.parts.push({ id: id, v: v, bad: false, done: 0, tStart: -1, tShip: -1, loc: "q", k: 0, dep: 0, arr: 0 });
          L.q[0].push(id);
        });
        L.repl = [];
      }
      for (k = NST - 1; k >= 0; k--) {
        var s = L.st[k];
        if (k === 0 && T <= L.stopUntil) { s.status = "stopped"; L.stopped[k]++; continue; }
        if (s.p < 0 && s.setupRem === 0 && L.q[k].length) {
          var nx = L.parts[L.q[k][0]];
          if (S > 0 && nx.v !== s.last) { s.setupRem = S; s.last = nx.v; }
        }
        if (s.setupRem > 0) { s.setupRem--; s.status = "setup"; L.setup[k]++; continue; }
        if (s.p < 0 && L.q[k].length) {
          var pid = L.q[k].shift(), p = L.parts[pid];
          s.p = pid; s.rem = tm[k]; p.loc = "st"; p.k = k; s.last = p.v;
          if (k === 0) { p.tStart = t; L.started++; if (L.defectLive && L.started >= defectAt) p.bad = true; }
        }
        if (s.p >= 0) {
          s.status = "work"; L.work[k]++; s.rem--;
          if (s.rem === 0) {
            var f = L.parts[s.p]; s.p = -1; f.done++;
            if (k === NST - 1 && f.bad) det = true;
            else { f.loc = "o"; f.k = k; L.out[k].push(f.id); }
          }
        } else { s.status = "starved"; L.wait[k]++; }
      }
      if (det) {
        L.detectedAt = T; L.defectLive = false;
        var scr = L.parts.filter(function (p) { return p.bad && p.loc !== "ship" && p.loc !== "dead"; });
        scr.forEach(function (p) {
          if (p.loc === "q") remove(L.q[p.k], p.id);
          else if (p.loc === "st") { var ss = L.st[p.k]; if (ss.p === p.id) { ss.p = -1; ss.rem = 0; } }
          else if (p.loc === "o") remove(L.out[p.k], p.id);
          else if (p.loc === "tr") L.transit.forEach(function (x) { remove(x.parts, p.id); });
          p.loc = "dead";
        });
        L.transit = L.transit.filter(function (x) { return x.parts.length > 0; });
        L.scrapN = scr.length; L.stopUntil = T + fix;
        L.repl = scr.map(function (p) { return p.v; }).sort();
        L.st[0].setupRem = 0;
        L.events.push({ t: T, type: "defect", n: scr.length });
      }
      for (k = 0; k < NST; k++) {
        var o = L.out[k];
        while (o.length >= lot) launch(k, o.splice(0, lot), T);
        if (o.length && pending(k) === 0) launch(k, o.splice(0, o.length), T);
      }
      // lots that have arrived
      for (i = L.transit.length - 1; i >= 0; i--) {
        var tr = L.transit[i];
        if (tr.arrive <= T) {
          L.transit.splice(i, 1);
          tr.parts.forEach(function (id) {
            var p = L.parts[id];
            if (tr.k === NST - 1) { p.loc = "ship"; p.tShip = T; L.shipped.push(id); if (L.firstOut < 0) L.firstOut = T; }
            else { p.loc = "q"; p.k = tr.k + 1; L.q[tr.k + 1].push(id); }
          });
        }
      }
      L.t = T;
      var w = 0; L.parts.forEach(function (p) { if (p.tStart >= 0 && p.loc !== "ship" && p.loc !== "dead") w++; });
      L.wip = w; if (w > L.peakWip) L.peakWip = w;
      L.hist.ship.push(L.shipped.length); L.hist.wip.push(w);
      if (L.shipped.length >= N) { L.done = true; L.endT = T; }
      if (T > 6000) { L.done = true; L.endT = -1; }
    };
    L.stats = function () {
      var lt = 0; L.shipped.forEach(function (id) { var p = L.parts[id]; lt += p.tShip - p.tStart; });
      var wk = 0, su = 0, wa = 0, st = 0;
      for (var k = 0; k < NST; k++) { wk += L.work[k]; su += L.setup[k]; wa += L.wait[k]; st += L.stopped[k]; }
      var all = Math.max(1, wk + su + wa + st);
      return { first: L.firstOut, end: L.endT, shipped: L.shipped.length, wip: L.wip, peak: L.peakWip,
        lead: L.shipped.length ? lt / L.shipped.length : -1, scrap: L.scrapN, work: wk / all, setup: su / all, wait: wa / all, stopped: st / all, detected: L.detectedAt };
    };
    return L;
  }
  var OF = { N: N, NST: NST, NAMES: NAMES, createLine: createLine, sequence: sequence, moveTime: moveTime };
  if (typeof module !== "undefined" && module.exports) module.exports = OF; else root.OF = OF;
})(typeof window !== "undefined" ? window : globalThis);
