/* Takt Time Challenge: simulation engine and takt-time calculations.
   No drawing code here. The 3D view and the panels read this state; they never decide anything.
   Runs in the browser (window.TT) and in node (module.exports) so the tests use the same file.
   Time is counted in whole seconds of net available production time. Everything is illustrative. */
(function (root, factory) { if (typeof module === "object" && module.exports) module.exports = factory(); else root.TT = factory(); })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const ST = [
    { id: "prep", name: "Material Preparation", short: "Prep" },
    { id: "cut", name: "Cutting", short: "Cutting" },
    { id: "form", name: "Forming", short: "Forming" },
    { id: "insp", name: "Inspection", short: "Inspection" },
    { id: "pack", name: "Packaging", short: "Packaging" }
  ];
  const BASE = [2.0, 2.5, 3.5, 2.0, 2.5];                    // minutes per unit, Round 1 data
  const PRODUCTS = { A: "Product A", B: "Product B", C: "Product C" };
  const MAX_OT = 90, OP_COST = 2000, OT_COST = 1500;          // overtime limit (minutes), cost per extra operator, cost per 30 minutes of overtime
  const OPT = {
    A: { id: "A", name: "Improve forming work method", st: 2, delta: -0.5, cost: 12000, needs: "No new equipment. Work content is re-sequenced and tool positions are fixed.", limit: "Only the forming time changes. Other stations are untouched." },
    B: { id: "B", name: "Improve cutting speed", st: 1, delta: -0.5, cost: 18000, needs: "Higher feed rate with a new cutting head.", limit: "Only the cutting time changes." },
    C: { id: "C", name: "Improve packaging work method", st: 4, delta: -0.5, cost: 9000, needs: "Pre-staged cartons and a fixed label position.", limit: "Only the packaging time changes." },
    D: { id: "D", name: "Add parallel forming capacity", st: 2, par: 1, cost: 60000, needs: "A second forming press, floor space beside the first, and one more operator (a press may not run unattended).", limit: "Each press still needs its full forming time per unit. The two presses share the same input queue." },
    E: { id: "E", name: "Improve material presentation", st: 0, delta: -0.2, cost: 6000, shortage: 0.5, needs: "Kitted plates at point of use.", limit: "Shortens preparation by 0.2 minutes and halves the length of material shortages. Other stations are untouched." },
    F: { id: "F", name: "Planned maintenance routine", cost: 10000, mtbf: 2, needs: "Daily checks and a spare-parts kit.", limit: "Assumed to double the running time between breakdowns. Repair times do not change." },
    G: { id: "G", name: "Mistake-proof the forming setup", cost: 14000, scrap: 0.5, needs: "A fixture and a gauge at the forming station.", limit: "Assumed to halve the scrap rate. It does not change any cycle time." }
  };
  const OPT_ORDER = ["A", "B", "C", "D", "E", "F", "G"];

  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(seed, i, k) { return mulberry((seed * 7919 + i * 104729 + (k || 0) * 1299709) | 0)(); }

  /* ---------- scenarios: one per round and difficulty ---------- */
  const ZERO = { brk: [0, 0, 0, 0, 0], mttr: [0, 0, 0, 0, 0], minor: [0, 0, 0, 0, 0], minorDur: [0, 0, 0, 0, 0], speed: [1, 1, 1, 1, 1], shortage: [], scrap: 0, rework: 0, reworkMin: 0 };
  const LOSS = {   // moderate operating losses used in rounds 8 and 10 (minutes)
    brk: [0, 90, 80, 0, 100], mttr: [0, 12, 10, 0, 6], minor: [20, 18, 0, 0, 24], minorDur: [1.0, 0.8, 0, 0, 0.6],
    speed: [1, 0.95, 1, 1, 1], shortage: [[60, 14], [210, 14], [330, 12]], scrap: 0.03, rework: 0.04, reworkMin: 1.5
  };
  const DIFFS = { b: { name: "Beginner", ds: 0.75 }, i: { name: "Intermediate", ds: 1 }, a: { name: "Advanced", ds: 1.4 } };
  const PRODS2 = { A: [2.0, 2.2, 3.0, 1.8, 2.2], B: [2.0, 2.8, 4.0, 2.2, 2.6] };
  const PRODS3 = { A: [2.0, 2.2, 2.6, 1.8, 2.2], B: [2.0, 2.8, 3.6, 2.2, 2.6], C: [2.4, 3.2, 5.0, 3.0, 2.8] };

  function scenario(round, diff) {
    diff = diff || "i"; const D = DIFFS[diff];
    const s = { round, diff, diffName: D.name, demand: 150, shiftMin: 480, breakMin: 30, shifts: 1, ct: BASE.slice(), products: null, dis: ZERO, budget: 0, pool: 5, installed: [], offered: [], seed: 4242 + round, otMax: 0, scrapAll: 0, mixSeq: false };
    const adv = diff === "a";
    if (round === 1 || round === 2 || round === 3) { s.pool = 5; }
    if (round === 4) { s.budget = 75000; s.pool = 6; s.offered = ["A", "B", "C", "D", "E"]; }
    if (round === 5) { s.budget = 70000; s.pool = 6; s.offered = ["A", "B", "C", "D", "E"]; if (adv) { s.demand = 156; s.dis = Object.assign({}, ZERO, { scrap: 0.015 }); } }
    if (round === 6) { s.demand = adv ? 189 : 180; s.budget = 40000; s.pool = 6; s.installed = ["D"]; s.offered = ["A", "B", "C", "E"]; s.otMax = 0; if (adv) s.dis = Object.assign({}, ZERO, { scrap: 0.015 }); }
    if (round === 7) { s.budget = 0; s.pool = 6; s.installed = ["B", "C", "D"]; s.otMax = MAX_OT; }
    if (round === 8) { s.budget = 45000; s.pool = 6; s.installed = ["D"]; s.offered = ["A", "B", "C", "E", "F", "G"]; s.otMax = MAX_OT; s.dis = scaleDis(LOSS, D.ds); }
    if (round === 9) {
      s.budget = 90000; s.pool = 6; s.offered = ["A", "B", "C", "D", "E"]; s.otMax = 0; s.mixSeq = true;
      const two = diff === "b", sh = adv ? { A: 84, B: 52, C: 22 } : two ? { A: 100, B: 50 } : { A: 80, B: 50, C: 20 };
      s.products = {}; Object.keys(sh).forEach((p) => { s.products[p] = { share: sh[p], ct: (two ? PRODS2 : PRODS3)[p].slice() }; }); s.demand = Object.keys(sh).reduce((a, p) => a + sh[p], 0);
      s.coMin = 0.5; s.minOnTime = 0.85; if (adv) s.dis = Object.assign({}, ZERO, { scrap: 0.015 });
    }
    if (round === 10) {
      s.demand = adv ? 172 : 165; s.ct = [2.1, 2.6, 3.6, 2.0, 2.6]; s.budget = adv ? 100000 : 95000; s.pool = 6; s.offered = ["A", "B", "C", "D", "E", "F", "G"]; s.otMax = MAX_OT; s.dis = scaleDis(LOSS, D.ds);
    }
    return s;
  }
  function scaleDis(d, k) { const o = JSON.parse(JSON.stringify(d)); o.brk = d.brk.map((v) => (v ? v / k : 0)); o.minor = d.minor.map((v) => (v ? v / k : 0)); o.scrap = d.scrap * k; o.rework = d.rework * k; o.shortage = d.shortage.map((q) => [q[0], q[1] * k]); return o; }

  /* ---------- configuration ---------- */
  function defaultConfig(scn) {
    const eff = scn.installed.slice(), m = machines(eff);
    return { opts: [], ops: m.slice(), buf: 8, overtime: 0, shifts: scn.shifts, seq: scn.mixSeq ? "batch" : "single", assume: 100 };
  }
  function allOpts(scn, cfg) { const s = {}; scn.installed.forEach((k) => { s[k] = 1; }); (cfg.opts || []).forEach((k) => { s[k] = 1; }); return Object.keys(s); }
  function machines(opts) { const m = [1, 1, 1, 1, 1]; if (opts.indexOf("D") >= 0) m[2] = 2; return m; }
  function netMinutes(scn, cfg) { return (cfg.shifts || scn.shifts) * (scn.shiftMin - scn.breakMin) + (cfg.overtime || 0); }
  function takt(netMin, demand) { return netMin / demand; }
  function factor(st, opts) { let f = 1; opts.forEach((k) => { const o = OPT[k]; if (o.delta != null && o.st === st) f *= (BASE[st] + o.delta) / BASE[st]; }); return f; }
  /* station times per product after the installed and chosen improvements (minutes) */
  function times(scn, cfg) {
    const opts = allOpts(scn, cfg), out = {}, f = [0, 1, 2, 3, 4].map((s) => factor(s, opts));
    const prods = scn.products ? Object.keys(scn.products) : ["A"];
    prods.forEach((p) => { const base = scn.products ? scn.products[p].ct : scn.ct; out[p] = base.map((v, s) => Math.round(v * f[s] * 600) / 600); });
    return out;
  }
  function shareOf(scn) { const o = {}; if (scn.products) Object.keys(scn.products).forEach((p) => { o[p] = scn.products[p].share / scn.demand; }); else o.A = 1; return o; }
  function weighted(scn, cfg) { const T = times(scn, cfg), sh = shareOf(scn); return [0, 1, 2, 3, 4].map((s) => Object.keys(T).reduce((a, p) => a + T[p][s] * sh[p], 0)); }
  function availOf(scn, cfg, s, A) {   // true availability and speed factor of a station from the data sheet
    const d = scn.dis, opts = allOpts(scn, cfg); let a = 1;
    if (d.brk[s]) { const mt = d.brk[s] * (opts.indexOf("F") >= 0 ? 2 : 1); a *= mt / (mt + d.mttr[s]); }
    if (d.minor[s]) a *= d.minor[s] / (d.minor[s] + d.minorDur[s]);
    if (s === 0 && d.shortage.length) { const net = netMinutes(scn, cfg), k = opts.indexOf("E") >= 0 ? 0.5 : 1; a *= 1 - d.shortage.reduce((x, q) => x + q[1] * k, 0) / net; }
    return a * d.speed[s];
  }
  function analyze(scn, cfg) {
    const opts = allOpts(scn, cfg), m = machines(opts), net = netMinutes(scn, cfg), T = times(scn, cfg), w = weighted(scn, cfg), tk = takt(net, scn.demand);
    const rate = w.map((v, s) => m[s] / v);                           // units per minute, ideal
    let bi = 0; rate.forEach((r, s) => { if (r < rate[bi] - 1e-12) bi = s; });
    const bct = w[bi] / m[bi];                                        // bottleneck cycle time per unit of output
    const asm = (cfg.assume == null ? 100 : cfg.assume) / 100, sc = scrapRate(scn, cfg);
    const estRate = rate.map((r, s) => r * (scn.dis === ZERO ? 1 : asm) * 1);
    const estMin = Math.min.apply(null, estRate);
    const trueRate = rate.map((r, s) => r * availOf(scn, cfg, s));
    const trueMin = Math.min.apply(null, trueRate);
    const work = w.map((v) => v * scn.demand);                         // minutes of work per shift to meet demand
    return {
      net, takt: tk, opts, machines: m, ct: w, T, bottleneck: bi, bottleneckCt: bct, rate,
      capHour: 60 / bct, capShift: net / bct, estShift: net * estMin * (1 - sc), trueShift: net * trueMin * (1 - sc), lead: w.reduce((a, b) => a + b, 0),
      load: w.map((v, s) => work[s] / m[s] / net), gapIdeal: scn.demand - net / bct, scrap: sc
    };
  }
  function scrapRate(scn, cfg) { return scn.dis.scrap * (allOpts(scn, cfg).indexOf("G") >= 0 ? 0.5 : 1); }
  function cost(scn, cfg) {
    const m = machines(allOpts(scn, cfg)); let c = 0, parts = [];
    (cfg.opts || []).forEach((k) => { if (scn.installed.indexOf(k) < 0) { c += OPT[k].cost; parts.push([OPT[k].name, OPT[k].cost]); } });
    const extra = Math.max(0, (cfg.ops || m).reduce((a, v, s) => a + Math.max(0, v - m[s]), 0)); if (extra) { c += extra * OP_COST; parts.push(["Extra operators", extra * OP_COST]); }
    const ot = Math.ceil((cfg.overtime || 0) / 30) * OT_COST; if (ot) { c += ot; parts.push(["Authorized overtime", ot]); }
    return { total: c, parts };
  }
  function validate(scn, cfg) {
    const opts = allOpts(scn, cfg), m = machines(opts), v = [], ops = cfg.ops || m;
    for (let s = 0; s < 5; s++) if ((ops[s] || 0) < m[s]) v.push({ kind: "safety", text: (m[s] > 1 ? "Forming has two presses, so it needs two operators." : ST[s].name + " has no operator.") + " A machine may not run unattended." });
    const total = ops.reduce((a, b) => a + b, 0); if (total > scn.pool) v.push({ kind: "staff", text: "You have " + scn.pool + " operators per shift and have assigned " + total + "." });
    if ((cfg.overtime || 0) > Math.min(MAX_OT, scn.otMax)) v.push({ kind: "safety", text: scn.otMax ? "Overtime is limited to " + MAX_OT + " minutes so that nobody works more than a 10-hour day." : "Overtime is not authorized in this round." });
    const c = cost(scn, cfg).total; if (scn.budget && c > scn.budget) v.push({ kind: "budget", text: "The plan costs " + money(c) + " and the budget is " + money(scn.budget) + "." });
    return v;
  }
  function money(n) { return "$" + Math.round(n).toLocaleString("en-US"); }

  /* ---------- the simulation ---------- */
  function sequence(scn, cfg) {
    if (!scn.products) return new Array(Math.ceil(scn.demand * 1.7) + 20).fill("A");
    const P = Object.keys(scn.products), q = {}; P.forEach((p) => { q[p] = Math.ceil(scn.products[p].share * 1.4); });
    const seq = [];
    if (cfg.seq === "mix") { const left = Object.assign({}, q), tot = P.reduce((a, p) => a + q[p], 0), done = {}; P.forEach((p) => { done[p] = 0; });
      for (let i = 0; i < tot; i++) { let best = null, bs = -1e9; P.forEach((p) => { if (left[p] <= 0) return; const sc = (q[p] / tot) * (i + 1) - done[p]; if (sc > bs) { bs = sc; best = p; } }); done[best]++; left[best]--; seq.push(best); } }
    else { P.forEach((p) => { for (let i = 0; i < scn.products[p].share; i++) seq.push(p); }); P.forEach((p) => { for (let i = scn.products[p].share; i < q[p]; i++) seq.push(p); }); }
    return seq;
  }
  function windows(seed, meanGap, dur, horizon, scale) {
    const r = mulberry(seed), out = []; if (!meanGap) return out; let t = 0;
    for (let guard = 0; guard < 500; guard++) { t += -Math.log(1 - r()) * meanGap * 60 * scale; const d = dur * 60 * (0.6 + 0.8 * r()); if (t > horizon) break; out.push([t, t + d]); t += d; }
    return out;
  }
  function create(scn, cfg) {
    const opts = allOpts(scn, cfg), m = machines(opts), net = netMinutes(scn, cfg) * 60, T = times(scn, cfg), seq = sequence(scn, cfg), d = scn.dis, cap = cfg.buf || 8;
    const prods = Object.keys(T), takS = net / scn.demand;
    const S = { scn, cfg, net, takt: takS, t: 0, done: false, units: [], next: 0, seq, cap, good: 0, scrap: 0, rework: 0, shipped: [], goodBy: {}, onTime: 0, series: [], events: [], log: [] };
    prods.forEach((p) => { S.goodBy[p] = 0; });
    S.dueFn = function (p, k) { const share = scn.products ? scn.products[p].share : scn.demand, lead = T[p].reduce((a, b) => a + b, 0) * 60; return lead + (k - 1) * (net / share); };
    S.stat = [];
    for (let s = 0; s < 5; s++) {
      const st = { buf: [], mach: [], minor: windows(scn.seed * 31 + s, d.minor[s], d.minorDur[s], net, 1) };
      for (let k = 0; k < m[s]; k++) st.mach.push({ unit: null, rem: 0, state: "starved", brk: windows(scn.seed * 101 + s * 7 + k, d.brk[s], d.mttr[s], net, opts.indexOf("F") >= 0 ? 2 : 1), bi: 0, last: null, sec: { run: 0, blocked: 0, starved: 0, down: 0, minor: 0 }, fin: false });
      S.stat.push(st);
    }
    const shortage = d.shortage.map((q) => [q[0] * 60, q[0] * 60 + q[1] * 60 * (opts.indexOf("E") >= 0 ? 0.5 : 1)]);
    const scrapP = scrapRate(scn, cfg), ops = cfg.ops || m, spd = d.speed;
    function inWin(w, t, mc) { if (mc) { while (mc.bi < w.length && w[mc.bi][1] <= t) mc.bi++; return mc.bi < w.length && w[mc.bi][0] <= t; } for (let i = 0; i < w.length; i++) if (t >= w[i][0] && t < w[i][1]) return true; return false; }
    function mk() {
      const i = S.next++, p = seq[i]; if (!p) return null;
      const u = { id: i, prod: p, scrap: hash(scn.seed, i, 1) < scrapP, rework: hash(scn.seed, i, 2) < d.rework, loc: "raw", st: 0, m: 0, t0: 0, ready: false };
      S.units.push(u); return u;
    }
    function start(s, mc, u) {
      let sec = T[u.prod][s] * 60 / spd[s];
      if (s === 2 && scn.coMin && mc.last && mc.last !== u.prod) sec += scn.coMin * 60;
      if (s === 3 && u.rework) { sec += d.reworkMin * 60; S.rework++; u.reworked = true; }
      mc.last = u.prod; mc.unit = u; mc.rem = sec; mc.fin = false; u.loc = "mach"; u.st = s; u.m = S.stat[s].mach.indexOf(mc); u.t0 = S.t;
    }
    function finish(s, mc) {   // true when the unit left the machine
      const u = mc.unit;
      if (s === 3 && u.scrap) { mc.unit = null; u.loc = "bin"; u.gone = S.t1; S.scrap++; S.events.push({ t: S.t1, k: "scrap", u: u.id }); return true; }
      if (s === 4) { mc.unit = null; u.loc = "out"; u.done = S.t1; S.goodBy[u.prod]++; S.good++; const k = S.goodBy[u.prod], due = S.dueFn(u.prod, k); u.k = k; u.due = due;
        if (k <= (scn.products ? scn.products[u.prod].share : scn.demand)) { if (S.t1 <= Math.min(due, net) + 1e-9) { S.onTime++; u.onTime = true; } }
        S.shipped.push(S.t1); S.events.push({ t: S.t1, k: "ship", u: u.id }); return true; }
      const nb = S.stat[s + 1].buf; if (nb.length >= cap) return false;
      nb.push(u); mc.unit = null; u.loc = "buf"; u.st = s + 1; return true;
    }
    S.step = function (dt) {
      dt = dt || 1; S.t1 = S.t + dt;
      for (let s = 4; s >= 0; s--) {
        const sx = S.stat[s], minor = inWin(sx.minor, S.t);
        sx.mach.forEach((mc, k) => {
          const staffed = k < (ops[s] || 0), down = inWin(mc.brk, S.t, mc), stopped = minor, sh = s === 0 && inWin(shortage, S.t);
          if (mc.unit && mc.fin) { if (finish(s, mc)) mc.fin = false; }
          if (!mc.unit && staffed && !down && !stopped) {
            let u = null;
            if (s === 0) { if (!sh) u = mk(); } else if (sx.buf.length) { u = sx.buf.shift(); }
            if (u) start(s, mc, u);
          }
          let state;
          if (!staffed) state = "noop"; else if (down) state = "down"; else if (stopped) state = "minor";
          else if (mc.unit && mc.fin) state = "blocked";
          else if (mc.unit) { mc.rem -= dt; state = "run"; if (mc.rem <= 1e-9) { mc.fin = true; if (finish(s, mc)) { mc.fin = false; } } }
          else state = s === 0 && sh ? "short" : "starved";
          if (state === "down" || state === "minor") { if (mc.state !== state) S.events.push({ t: S.t, k: state, s, m: k }); }
          mc.state = state; const key = state === "short" || state === "noop" ? "starved" : state; mc.sec[key] += dt;
        });
      }
      S.t += dt;
      if (S.t % 60 === 0 || S.t >= net) S.series.push(S.snapshot());
      if (S.t >= net) S.done = true;
    };
    S.queued = () => S.stat.map((x) => x.buf.length);
    S.wip = function () { let n = 0; S.stat.forEach((x) => { n += x.buf.length; x.mach.forEach((mc) => { if (mc.unit) n++; }); }); return n; };
    S.dueCount = function () { let n = 0; prods.forEach((p) => { const share = scn.products ? scn.products[p].share : scn.demand; for (let k = 1; k <= share; k++) { if (S.dueFn(p, k) <= S.t) n++; else break; } }); return n; };
    S.util = function () { return S.stat.map((x) => x.mach.reduce((a, mc) => a + mc.sec.run, 0) / Math.max(1, S.t) / x.mach.length); };
    S.delivered = function () { let n = 0; prods.forEach((p) => { n += Math.min(S.goodBy[p], scn.products ? scn.products[p].share : scn.demand); }); return n; };
    S.interval = function () { const a = S.shipped; if (a.length < 2) return null; const n = Math.min(10, a.length - 1); return (a[a.length - 1] - a[a.length - 1 - n]) / n; };
    S.snapshot = function () { return { t: S.t, good: S.good, due: Math.min(S.dueCount(), scn.demand), wip: S.wip(), scrap: S.scrap, onTime: S.onTime }; };
    S.result = function () {
      const dl = S.delivered(), downSec = S.stat.reduce((a, x) => a + x.mach.reduce((b, mc) => b + mc.sec.down + mc.sec.minor, 0), 0), nm = S.stat.reduce((a, x) => a + x.mach.length, 0);
      return { good: S.good, delivered: dl, demand: scn.demand, shortfall: Math.max(0, scn.demand - dl), delivMet: dl >= scn.demand, met: dl >= scn.demand && (!scn.minOnTime || S.onTime / scn.demand >= scn.minOnTime), scrap: S.scrap, rework: S.rework, wip: S.wip(), queued: S.queued(), util: S.util(), onTimePct: scn.demand ? S.onTime / scn.demand : 0, downMin: downSec / 60 / nm * 1, interval: S.interval(), net, series: S.series, firstAt: S.shipped[0] || null, goodBy: Object.assign({}, S.goodBy), shipped: S.shipped.slice(), cost: cost(scn, cfg).total, mach: S.stat.map((x) => x.mach.map((mc) => Object.assign({}, mc.sec))) };
    };
    return S;
  }
  const cache = new Map();
  function runToEnd(scn, cfg) {
    const key = JSON.stringify([scn.round, scn.diff, scn.demand, cfg]); if (cache.has(key)) return cache.get(key);
    const S = create(scn, cfg); while (!S.done) S.step(1); const r = S.result(); r.sim = null; if (cache.size > 400) cache.clear(); cache.set(key, r); return r;
  }
  /* an option is "necessary" when taking it out of a winning plan makes the plan lose */
  function wasted(scn, cfg, res) {
    const out = []; if (!res.met) return out;
    (cfg.opts || []).forEach((k) => { const c2 = Object.assign({}, cfg, { opts: cfg.opts.filter((q) => q !== k) }); if (runToEnd(scn, c2).met) out.push(k); });
    if (cfg.overtime) { const c2 = Object.assign({}, cfg, { overtime: 0 }); if (runToEnd(scn, c2).met) out.push("overtime"); }
    return out;
  }
  function fmtMin(m) { const s = Math.round(m * 60), mm = Math.floor(s / 60), ss = s % 60; return mm + ":" + (ss < 10 ? "0" : "") + ss; }
  return { ST, BASE, OPT, OPT_ORDER, PRODUCTS, DIFFS, PRODS3, MAX_OT, OP_COST, OT_COST, scenario, defaultConfig, allOpts, machines, netMinutes, takt, times, weighted, analyze, cost, validate, create, runToEnd, wasted, money, fmtMin, availOf };
});
