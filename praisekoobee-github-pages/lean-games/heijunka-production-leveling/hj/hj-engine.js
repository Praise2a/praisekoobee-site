/* Heijunka Production Leveling Challenge: simulation engine.
   No DOM and no three.js: it runs in node and in the browser and gives the same answer every time.
   All data are illustrative. Times are in minutes on a plant clock: day d has a regular shift
   [600d, 600d+450) and optional overtime [600d+450, 600d+450+ot[d]). Machines are idle in the gaps. */
(function (root) {
  "use strict";
  const PR = ["A", "B", "C"];
  const WORK = ["cut", "form", "weld", "insp", "pack"];
  const D = {
    net: 450, dayLen: 600, days: 5, takt: 450 / 96, travel: 0.5,
    weekly: { A: 240, B: 160, C: 80 },
    mixTarget: [0.5, 1 / 3, 1 / 6],
    // Daily customer demand, A, B, C. Totals 140, 80, 110, 60, 90 = 480; products 240, 160, 80.
    demand: [[70, 47, 23], [40, 26, 14], [55, 37, 18], [30, 20, 10], [45, 30, 15]],
    names: { A: "Product A, small steel component", B: "Product B, medium steel component", C: "Product C, large steel component" },
    short: { A: "Small", B: "Medium", C: "Large" },
    stations: [
      { id: "raw", name: "Raw material storage" }, { id: "cut", name: "Cutting" }, { id: "form", name: "Forming" },
      { id: "weld", name: "Welding and assembly" }, { id: "insp", name: "Inspection" }, { id: "pack", name: "Packaging" },
      { id: "fg", name: "Finished goods warehouse" }, { id: "ship", name: "Customer shipping" }
    ],
    // Processing minutes per unit at each station.
    proc: { cut: [2.0, 2.8, 3.8], form: [2.8, 3.6, 4.4], weld: [3.4, 4.0, 5.2], insp: [1.6, 2.2, 2.8], pack: [1.2, 1.6, 2.2] },
    // Baseline changeover minutes (machine stopped). ab = between A and B, c = any change to or from C.
    co: { cut: { ab: 3, c: 3 }, form: { ab: 5, c: 6 }, weld: { ab: 5, c: 7 }, insp: { ab: 1, c: 1 }, pack: { ab: 0.5, c: 0.5 } },
    smedStations: { cut: 1, form: 1, weld: 1 },     // SMED applies here; lockout and first-piece checks keep a 1 minute floor
    value: [38, 62, 105],                              // illustrative unit values, $
    hold: [0.6, 1.0, 1.8],                             // illustrative holding cost, $ per unit per day
    rate: 180,                                         // illustrative line cost, $ per hour; overtime x1.5
    smed: [{ id: "ext", cut: 0.35 }, { id: "std", cut: 0.20 }, { id: "quick", cut: 0.30 }],
    lateCost: 12                                       // illustrative expedite and penalty, $ per late unit-day
  };
  const pi = (p) => (typeof p === "number" ? p : PR.indexOf(p));

  /* ---------- helpers ---------- */
  function rnd(seed, a, b) { // order independent pseudo-random in [0,1)
    let h = (seed | 0) ^ Math.imul(a + 1, 0x9e3779b1) ^ Math.imul(b + 7, 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h = Math.imul(h ^ (h >>> 12), 0x297a2d39); h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
  }
  function coTime(s, a, b, f) {
    if (a === b) return 0; const c = D.co[s]; const base = (a === 2 || b === 2) ? c.c : c.ab;
    if (!D.smedStations[s]) return base;
    return 1 + (base - 1) * (f == null ? 1 : f);
  }
  function makeCal(ot) {
    ot = ot || [];
    const wins = [], gaps = [];
    for (let d = 0; d < 5; d++) wins.push([600 * d, 600 * d + 450 + Math.max(0, Math.min(150, ot[d] || 0))]);
    for (let d = 0; d < 4; d++) gaps.push([wins[d][1], wins[d + 1][0]]);
    gaps.push([wins[4][1], Infinity]);
    return {
      wins, gaps, start: (d) => wins[d][0], end: (d) => wins[d][1], reg: (d) => 600 * d + 450,
      work(a, b) { let s = 0; for (const w of wins) { const lo = Math.max(a, w[0]), hi = Math.min(b, w[1]); if (hi > lo) s += hi - lo; } return s; },
      dayOf(t) { return Math.max(0, Math.min(4, Math.floor(t / 600))); }
    };
  }
  function merge(bl) {
    bl.sort((x, y) => x[0] - y[0]); const out = [];
    for (const b of bl) { const l = out[out.length - 1]; if (l && b[0] <= l[1]) l[1] = Math.max(l[1], b[1]); else out.push([b[0], b[1]]); }
    return out;
  }
  function adv(bl, t, dur) {
    let i = 0;
    for (;;) {
      while (i < bl.length && bl[i][1] <= t) i++;
      if (i < bl.length && bl[i][0] <= t) { t = bl[i][1]; if (!isFinite(t)) return Infinity; continue; }
      const ns = i < bl.length ? bl[i][0] : Infinity;
      if (t + dur <= ns + 1e-9) return t + dur;
      dur -= (ns - t); t = ns;
    }
  }
  function wait(bl, t) { return adv(bl, t, 0); }
  // Intersect elapsed operating time with the station's merged calendar and
  // downtime blocks; never count an off-shift or breakdown minute as work.
  function activeMinutes(bl, a, b) {
    if (!isFinite(a) || !(b > a) || !isFinite(b)) return 0;
    let n = b - a;
    for (const w of bl) { if (w[0] >= b) break; n -= Math.max(0, Math.min(b, w[1]) - Math.max(a, w[0])); }
    return Math.max(0, n);
  }
  function lastActive(bl, a, b) {
    if (!isFinite(a) || !(b > a) || !isFinite(b)) return a;
    for (let i = bl.length - 1; i >= 0; i--) if (bl[i][0] < b && bl[i][1] >= b) b = bl[i][0];
    return Math.max(a, b);
  }
  function win(list, t) { // the entry of a window list active at t
    if (!list) return null; for (const w of list) if (t >= w.t0 && t < w.t1) return w; return null;
  }

  /* ---------- the line: five work stations in series, FIFO, one machine each ---------- */
  function Line(P, cal) {
    this.P = P; this.cal = cal; this.units = []; this.unreleased = 0; this.unreleasedEntries = []; this.lastRel = 0; this.cap = P.wipCap || 0;
    this.free = {}; this.prev = {}; this.bl = {}; this.coLog = []; this.live = [];
    const downs = P.downs || [];
    WORK.forEach((s) => {
      this.free[s] = 0; this.prev[s] = null;
      this.bl[s] = merge(cal.gaps.map((g) => [g[0], g[1]]).concat(downs.filter((d) => d.s === s).map((d) => [d.t0, d.t1])));
    });
    this.gaps = merge(cal.gaps.map((g) => [g[0], g[1]]));
  }
  // The material gate and the actual release must use the same WIP-cap time.
  // The preview is pure so looking ahead at another product does not mutate capacity.
  Line.prototype.releaseTime = function (e) {
    let rel = wait(this.gaps, Math.max(e.t0 || 0, this.lastRel));
    if (this.cap && isFinite(rel)) {
      for (;;) {
        const available = this.live.filter((x) => x > rel);
        if (available.length < this.cap) break;
        const srt = available.sort((a, b) => a - b); rel = wait(this.gaps, srt[srt.length - this.cap]);
        if (!isFinite(rel)) break;
      }
    }
    return rel;
  };
  Line.prototype.add = function (e) {
    const P = this.P, p = pi(e.p), rel = this.releaseTime(e);
    if (!isFinite(rel)) { this.unreleased++; this.unreleasedEntries.push({ p, pd: e.pd == null ? e.day : e.pd }); return null; }
    this.live = this.live.filter((x) => x > rel);
    this.lastRel = rel;
    const id = this.units.length, u = { id, p, day: e.day, pd: e.pd == null ? e.day : e.pd, t0: e.t0 || 0, rel, arr: [], st: [], fin: [], procD: [], coD: [], coS: [], good: true, leave: Infinity, finish: Infinity };
    let arrive = rel;
    for (let k = 0; k < WORK.length; k++) {
      const s = WORK[k], b = this.bl[s];
      let coD = 0, coS = null, ready = this.free[s];
      if (this.prev[s] !== null && this.prev[s] !== p) {
        coD = coTime(s, this.prev[s], p, P.coFactor);
        coS = Math.max(this.free[s], rel);
        const m = win(P.coMult, coS); if (m) coD *= m.m;
        const coE = adv(b, coS, coD);
        if (isFinite(coS)) this.coLog.push({ s, t0: wait(b, coS), t1: coE, d: coD, from: this.prev[s], to: p });
        ready = coE;
      }
      u.coD.push(coD); u.coS.push(coS == null ? null : wait(b, coS));
      const start = wait(b, Math.max(arrive, ready));
      let dur = D.proc[s][p];
      if (P.timeVar) dur *= 1 + (rnd(P.seed || 1, id, k) - 0.5) * 2 * P.timeVar;
      const sl = win(P.slows && P.slows.filter((w) => w.s === s), start); if (sl) dur /= sl.f;
      const fin = isFinite(start) ? adv(b, start, dur) : Infinity;
      u.arr.push(arrive); u.st.push(start); u.fin.push(fin); u.procD.push(dur);
      this.free[s] = fin; this.prev[s] = p;
      if (!isFinite(fin)) { for (let j = k + 1; j < WORK.length; j++) { u.arr.push(Infinity); u.st.push(Infinity); u.fin.push(Infinity); u.coD.push(0); u.coS.push(null); } break; }
      if (s === "insp") {
        let rate = P.scrap || 0; const sw = win(P.scrapWin, fin); if (sw) rate = Math.max(rate, sw.rate);
        if (rate > 0 && rnd(P.seed || 1, id, 99) < rate) {
          u.good = false; u.leave = fin;
          for (let j = k + 1; j < WORK.length; j++) { u.arr.push(null); u.st.push(null); u.fin.push(null); u.coD.push(0); u.coS.push(null); }
          break;
        }
      }
      arrive = fin + D.travel;
    }
    if (u.good && isFinite(u.fin[4] == null ? Infinity : u.fin[4])) { u.finish = u.fin[4]; u.leave = u.fin[4]; }
    this.live.push(u.leave);
    this.units.push(u);
    return u;
  };

  /* ---------- finished goods, back orders and shipping ---------- */
  function Ledger(open) {
    this.fg = [0,1,2].map(p => Math.max(0, Number.isFinite(open[p]) ? Math.floor(open[p]) : 0)); this.bl = [0, 0, 0]; this.ptr = 0; this.ev = [];
    this.series = [{ t: 0, fg: this.fg.slice() }];
  }
  Ledger.prototype.receive = function (line, t) {
    const us = line.units;
    while (this.ptr < us.length) {
      const u = us[this.ptr];
      if (!u.good) { this.ptr++; continue; }
      if (!(u.finish <= t)) break;
      this.fg[u.p]++; this.ptr++; this.series.push({ t: u.finish, fg: this.fg.slice() });
    }
  };
  Ledger.prototype.shipAt = function (line, t, due) {
    this.receive(line, t);
    const e = { t, due: [0, 0, 0], ship: [0, 0, 0], ontime: [0, 0, 0], late: [0, 0, 0], bl: [0, 0, 0], fg: [0, 0, 0] };
    for (let p = 0; p < 3; p++) {
      const old = this.bl[p]; this.bl[p] += due[p] || 0; e.due[p] = due[p] || 0;
      const sh = Math.min(this.fg[p], this.bl[p]), late = Math.min(sh, old);
      e.ship[p] = sh; e.late[p] = late; e.ontime[p] = sh - late;
      this.fg[p] -= sh; this.bl[p] -= sh; e.bl[p] = this.bl[p]; e.fg[p] = this.fg[p];
    }
    this.ev.push(e); this.series.push({ t, fg: this.fg.slice() });
    return e;
  };

  /* ---------- feeding the line, with material shortages ---------- */
  function feed(line, ents, P, stat) {
    const sh = P.shortages || [];
    const blocked = (p, t) => sh.find((w) => w.p === p && t >= w.t0 && t < w.t1);
    const q = ents.slice();
    while (q.length) {
      const rel0 = (e) => line.releaseTime(e);
      let i = 0, w = blocked(pi(q[0].p), rel0(q[0]));
      if (w) {
        if (!stat.seen.has(q[0])) { stat.seen.add(q[0]); stat.deferred++; stat.deferredLog.push(rel0(q[0])); }
        if (P.lookahead) {
          i = q.findIndex((e) => !blocked(pi(e.p), rel0(e)));
          if (i < 0) { q[0].t0 = w.t1; continue; }
        } else { q[0].t0 = w.t1; stat.waited++; continue; }
      }
      const e = q.splice(i, 1)[0]; line.add(e);
    }
  }

  /* ---------- run a week ---------- */
  function norm(P) {
    const o = Object.assign({ open: [0, 0, 0], ot: [0, 0, 0, 0, 0], wipCap: 40, pickups: 3, coFactor: 1, seed: 1, scrap: 0, timeVar: 0, lookahead: false }, P);
    o.demand = (o.demand || D.demand).map((x) => x.slice());
    o.forecast = (o.forecast || o.demand).map((x) => x.slice());
    o.shortages = (o.shortages || []).map((w) => Object.assign({}, w, { p: pi(w.p) }));
    return o;
  }
  function run(P0) {
    const P = norm(P0), cal = makeCal(P.ot), line = new Line(P, cal), led = new Ledger(P.open), stat = { deferred: 0, waited: 0, seen: new Set(), deferredLog: [] };
    let all = [];
    for (let d = 0; d < 5; d++) {
      const ctx = { day: d, S: cal.start(d), E: cal.end(d), fg: led.fg.slice(), bl: led.bl.slice(), demand: P.demand, forecast: P.forecast, cal };
      let ents = P.planner ? P.planner(d, ctx) : (P.entries || []).filter((e) => e.day === d);
      ents = ents.map((e) => Object.assign({}, e, { day: d }));
      all = all.concat(ents); feed(line, ents, P, stat);
      const n = Math.max(1, P.pickups | 0);
      for (let k = 1; k <= n; k++) {
        const due = [0, 1, 2].map((p) => Math.round(P.demand[d][p] * k / n) - Math.round(P.demand[d][p] * (k - 1) / n));
        led.shipAt(line, k === n ? cal.end(d) : cal.start(d) + k * 450 / n, due).day = d;
      }
    }
    return finish(P, cal, line, led, stat, all.length, "push");
  }

  /* ---------- pull: supermarket, kanban cards, heijunka box, customer withdrawals ---------- */
  function runPull(P0) {
    const P = norm(P0), K = P.pull, cal = makeCal(P.ot), line = new Line(P, cal);
    const Q = K.Q, open = [K.K[0] * Q[0], K.K[1] * Q[1], K.K[2] * Q[2]], led = new Ledger(open), stat = { deferred: 0, waited: 0, seen: new Set(), deferredLog: [] };
    const events = [];
    for (let d = 0; d < 5; d++) {
      const n = Math.max(1, Math.ceil(450 / K.W));
      for (let k = 1; k <= n; k++) {
        const frac = Math.min(1, (k * K.W) / 450), t = cal.start(d) + Math.min(450, k * K.W), due = [0, 0, 0];
        events.push({ t, type: "w", d, k, n, frac, ord: 0 });
      }
    }
    let tp = D.takt * Math.max(...Q.map((q) => q)); tp = K.pitch || tp;
    const wcEnd = 5 * 450;
    for (let j = 0; ; j++) {
      const wc = j * tp; if (wc >= wcEnd) break; const d = Math.floor(wc / 450);
      events.push({ t: cal.start(d) + (wc - d * 450), type: "s", j, ord: 1 });
    }
    events.sort((a, b) => a.t - b.t || a.ord - b.ord);
    const cards = [], pat = K.pattern && K.pattern.length ? K.pattern.map(pi) : [0, 1, 0, 2, 1, 0];
    let slot = 0, returned = [0, 0, 0], shippedTot = [0, 0, 0], all = 0, idleSlots = 0;
    const log = [];
    events.forEach((ev) => {
      if (ev.type === "w") {
        const due = [0, 0, 0];
        for (let p = 0; p < 3; p++) {
          const prevCum = ev.k === 1 ? 0 : Math.round(P.demand[ev.d][p] * Math.min(1, ((ev.k - 1) * K.W) / 450));
          const nowCum = ev.k === ev.n ? P.demand[ev.d][p] : Math.round(P.demand[ev.d][p] * ev.frac);
          due[p] = nowCum - prevCum;
        }
        const e = led.shipAt(line, ev.t, due); e.day = ev.d;
        for (let p = 0; p < 3; p++) {
          shippedTot[p] += e.ship[p];
          const nc = Math.floor(shippedTot[p] / Q[p]) - returned[p];
          for (let c = 0; c < nc; c++) { cards.push({ p, at: ev.t + (K.lag || 0) }); log.push({ t: ev.t, type: "card", p }); }
          returned[p] += Math.max(0, nc);
        }
      } else {
        const t = ev.t; led.receive(line, t);
        const want = pat[slot % pat.length]; slot++;
        const avail = cards.map((c, i) => ({ c, i })).filter((x) => x.c.at <= t);
        let pick = avail.find((x) => x.c.p === want) || avail[0];
        if (pick && K.limit) {
          const inLine = line.units.filter((u) => u.p === pick.c.p && !(u.finish <= t) && u.good && u.leave > t).length;
          if (led.fg[pick.c.p] + inLine + Q[pick.c.p] > K.limit[pick.c.p]) pick = null;
        }
        if (!pick) { idleSlots++; return; }
        cards.splice(pick.i, 1); const p = pick.c.p, d = cal.dayOf(t);
        const ents = []; for (let i = 0; i < Q[p]; i++) ents.push({ p, t0: t, day: d, pd: d });
        feed(line, ents, P, stat); all += Q[p]; log.push({ t, type: "release", p });
      }
    });
    const r = finish(P, cal, line, led, stat, all, "pull");
    r.pullLog = log; r.idleSlots = idleSlots; r.cardsLeft = cards.length; r.pitch = tp;
    return r;
  }

  /* ---------- result and metrics ---------- */
  function finish(P, cal, line, led, stat, planned, model) {
    // Receive all finished output through the modeled week end, including pull
    // production after its final customer withdrawal in authorized overtime.
    led.receive(line, cal.end(4));
    const units = line.units;
    const days = [];
    for (let d = 0; d < 5; d++) {
      const lo = cal.start(d), hi = cal.end(d);
      const out = [0, 0, 0], rel = [0, 0, 0], good = [0, 0, 0]; let last = lo + 450;
      units.forEach((u) => {
        if (u.rel >= lo && u.rel < hi) rel[u.p]++;
        if ((d === 0 ? u.finish >= lo : u.finish > lo) && u.finish <= hi) { out[u.p]++; good[u.p]++; }
        WORK.forEach((s, k) => {
          if (u.st[k] == null || !isFinite(u.st[k])) return;
          const a = Math.max(u.st[k], cal.reg(d)), b = Math.min(u.fin[k], hi);
          if (activeMinutes(line.bl[s], a, b) > 1e-9) last = Math.max(last, lastActive(line.bl[s], a, b));
        });
      });
      for (const c of line.coLog) {
        const a = Math.max(c.t0, cal.reg(d)), b = Math.min(c.t1, hi);
        if (activeMinutes(line.bl[c.s], a, b) > 1e-9) last = Math.max(last, lastActive(line.bl[c.s], a, b));
      }
      const ev = led.ev.filter((e) => e.day === d);
      const sum = (k) => [0, 1, 2].map((p) => ev.reduce((a, e) => a + e[k][p], 0));
      days.push({ d, out, rel, due: sum("due"), ship: sum("ship"), ontime: sum("ontime"), late: sum("late"), ev, otUsed: Math.max(0, Math.min(P.ot[d] || 0, last - cal.reg(d))), fg: (led.series.filter((x) => x.t <= hi).at(-1) || led.series[0]).fg.slice(), bl: ev.length ? ev[ev.length - 1].bl.slice() : [0, 0, 0] });
    }
    const res = { P, cal, model, units, led, ev: led.ev, series: led.series, days, coLog: line.coLog, blocks: line.bl, planned, unreleased: line.unreleased, unreleasedEntries: line.unreleasedEntries, stat: { deferred: stat.deferred, waited: stat.waited, deferredLog: stat.deferredLog }, last: units.length };
    res.otUsed = days.map((x) => x.otUsed);
    res.m = metrics(res);
    return res;
  }
  function availAt(res, T) {
    const cal = res.cal; let a = 0;
    for (let d = 0; d < 5; d++) {
      a += Math.max(0, Math.min(T, cal.reg(d)) - cal.start(d));
      a += Math.max(0, Math.min(T, cal.reg(d) + res.otUsed[d]) - cal.reg(d));
    }
    return a;
  }
  function metrics(res, upto) {
    const cal = res.cal, T = Math.max(0, Math.min(cal.end(4), upto == null ? cal.end(4) : upto)), P = res.P;
    const m = { T };
    const U = res.units.filter((u) => u.rel <= T);
    m.released = U.length; m.good = 0; m.scrap = 0; const goodP = [0, 0, 0];
    U.forEach((u) => { if (u.good && u.finish <= T) { m.good++; goodP[u.p]++; } if (!u.good && u.leave <= T) m.scrap++; });
    m.goodP = goodP; m.produced = m.good + m.scrap;
    const EV = res.ev.filter((e) => e.t <= T);
    const sum = (k) => EV.reduce((a, e) => a + e[k][0] + e[k][1] + e[k][2], 0);
    m.demandToDate = sum("due"); m.ontime = sum("ontime"); m.late = sum("late"); m.shipped = m.ontime + m.late;
    m.demandTotal = res.ev.reduce((a, e) => a + e.due[0] + e.due[1] + e.due[2], 0);
    const lastEv = EV[EV.length - 1];
    m.backlog = lastEv ? lastEv.bl : [0, 0, 0]; m.backlogTotal = m.backlog[0] + m.backlog[1] + m.backlog[2];
    m.service = m.demandToDate ? m.ontime / m.demandToDate : 1;
    m.fillRate = m.demandToDate ? m.shipped / m.demandToDate : 1;
    let fg = res.series[0].fg; for (const s of res.series) { if (s.t <= T) fg = s.fg; else break; }
    m.fg = fg.slice(); m.fgTotal = fg[0] + fg[1] + fg[2];
    m.wip = U.filter((u) => u.leave > T).length;
    // time-weighted WIP, FG
    const end = Math.min(T, cal.end(4));
    const pts = []; U.forEach((u) => { pts.push([u.rel, 1]); if (isFinite(u.leave) && u.leave <= end) pts.push([u.leave, -1]); });
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    let c = 0, prevT = 0, area = 0, peak = 0;
    for (const q of pts) { if (q[0] > end) break; area += c * cal.work(prevT, q[0]); c += q[1]; prevT = q[0]; peak = Math.max(peak, c); }
    area += c * cal.work(prevT, end); const wk = cal.work(0, end);
    m.wipAvg = wk ? area / wk : 0; m.wipPeak = peak;
    let fa = [0, 0, 0], fpk = 0, pt = 0, cur = res.series[0].fg; const fgSeg = [0, 0, 0];
    for (const s of res.series) { if (s.t > end) break; const w = cal.work(pt, s.t); for (let p = 0; p < 3; p++) fa[p] += cur[p] * w; pt = s.t; cur = s.fg; fpk = Math.max(fpk, cur[0] + cur[1] + cur[2]); }
    const w2 = cal.work(pt, end); for (let p = 0; p < 3; p++) fa[p] += cur[p] * w2;
    m.fgAvgP = fa.map((x) => (wk ? x / wk : 0)); m.fgAvg = m.fgAvgP[0] + m.fgAvgP[1] + m.fgAvgP[2]; m.fgPeak = fpk;
    // lead time in working minutes
    let ls = 0, ln = 0, lm = 0; U.forEach((u) => { if (u.good && u.finish <= T) { const l = cal.work(u.rel, u.finish); ls += l; ln++; lm = Math.max(lm, l); } });
    m.lead = ln ? ls / ln : 0; m.leadMax = lm;
    // changeovers and utilization by station
    m.co = {}; m.coCount = 0; m.coTime = 0; m.util = {}; m.busy = {};
    WORK.forEach((s) => { m.co[s] = { n: 0, t: 0 }; m.busy[s] = 0; });
    res.coLog.forEach((c2) => {
      if (c2.t1 <= T && isFinite(c2.t1)) m.co[c2.s].n++;
      m.co[c2.s].t += activeMinutes(res.blocks[c2.s], c2.t0, Math.min(T, c2.t1));
    });
    WORK.forEach((s) => { m.coCount += m.co[s].n; m.coTime += m.co[s].t; });
    U.forEach((u) => { for (let k = 0; k < 5; k++) {
      if (u.st[k] != null && isFinite(u.st[k]) && u.fin[k] != null) m.busy[WORK[k]] += activeMinutes(res.blocks[WORK[k]], u.st[k], Math.min(T, u.fin[k]));
    } });
    const av = availAt(res, T); m.avail = av;
    let bn = null, bu = -1;
    WORK.forEach((s) => { m.util[s] = av ? (m.busy[s] + m.co[s].t) / av : 0; if (m.util[s] > bu) { bu = m.util[s]; bn = s; } });
    m.bottleneck = bn; m.bottleneckUtil = bu; m.utilAvg = WORK.reduce((a, s) => a + m.util[s], 0) / WORK.length;
    m.otUsed = res.otUsed.reduce((a, x, d) => a + Math.max(0, Math.min(x, T - cal.reg(d))), 0);
    // daily volume variation and mix adherence (finished good units by day)
    const dayOut = res.days.map((_, d) => [0, 0, 0]);
    U.forEach((u) => { if (u.good && u.finish <= T) {
      const d = res.days.findIndex((_, d) => (d === 0 ? u.finish >= cal.start(d) : u.finish > cal.start(d)) && u.finish <= cal.end(d));
      if (d >= 0) dayOut[d][u.p]++;
    } });
    m.dailyOut = dayOut.map((x) => x[0] + x[1] + x[2]);
    const completed = dayOut.filter((_, d) => cal.end(d) <= T);
    const out = completed.map((x) => x[0] + x[1] + x[2]);
    const mean = out.length ? out.reduce((a, x) => a + x, 0) / out.length : 0, sd = out.length ? Math.sqrt(out.reduce((a, x) => a + (x - mean) * (x - mean), 0) / out.length) : 0;
    m.volCV = mean ? sd / mean : 0;
    let ad = 0, an = 0;
    completed.forEach((x) => { const t = x[0] + x[1] + x[2]; if (!t) return; let dv = 0; for (let p = 0; p < 3; p++) dv += Math.abs(x[p] / t - D.mixTarget[p]); ad += 1 - dv / 2; an++; });
    m.mixAdh = an ? ad / an : 0;
    // schedule adherence: good units finished by the end of their planned day
    let pl = 0, on = 0; U.forEach((u) => { pl++; if (u.good && u.finish <= T && u.finish <= cal.end(Math.min(4, u.pd))) on++; });
    pl += res.unreleased; m.plannedUnits = res.planned; m.adherence = res.planned ? on / res.planned : 1;
    m.shortDeferred = res.stat.deferredLog.filter(t => t <= T).length;
    // cost, illustrative
    const regH = (av - m.otUsed) / 60, elapsedDays = regH / (450 / 60); m.costLabor = regH * D.rate + (m.otUsed / 60) * D.rate * 1.5;
    m.costHold = 0; for (let p = 0; p < 3; p++) m.costHold += m.fgAvgP[p] * D.hold[p] * elapsedDays;
    m.costHold += m.wipAvg * 0.8 * elapsedDays;
    let lateDays = 0; res.days.forEach((d) => { if (cal.end(d.d) <= T) lateDays += d.bl[0] + d.bl[1] + d.bl[2]; }); m.costLate = lateDays * D.lateCost;
    m.costScrap = 0; U.forEach((u) => { if (!u.good && u.leave <= T) m.costScrap += D.value[u.p]; });
    m.cost = m.costLabor + m.costHold + m.costLate + m.costScrap;
    // per-day load on each station against its availability (planned day)
    m.load = {}; WORK.forEach((s) => { m.load[s] = [0, 0, 0, 0, 0]; });
    res.units.forEach((u) => { for (let k = 0; k < 5; k++) { m.load[WORK[k]][Math.min(4, u.pd)] += (u.procD[k] ?? D.proc[WORK[k]][u.p]) + (u.coD[k] || 0); } });
    // Unreleased planned units still require processing capacity.
    (res.unreleasedEntries || []).forEach((u) => { WORK.forEach(s => { m.load[s][Math.min(4, u.pd)] += D.proc[s][u.p] || 0; }); });
    return m;
  }
  /* A plan is infeasible when any station needs more minutes (work plus changeovers) than it has, counting day by day. */
  function feasibility(res) {
    const P = res.P, cal = res.cal, issues = []; let ok = true;
    WORK.forEach((s) => {
      let need = 0, have = 0;
      const down = merge((P.downs || []).filter((d) => d.s === s).map(d => [d.t0,d.t1]));
      for (let d = 0; d < 5; d++) {
        need += res.m.load[s][d]; have += (cal.end(d) - cal.start(d)) - down.reduce((a, w) => a + Math.max(0, Math.min(w[1], cal.end(d)) - Math.max(w[0], cal.start(d))), 0);
        if (need > have + 0.5 && !issues.some((i) => i.s === s)) { ok = false; issues.push({ s, d, need: Math.round(need), have: Math.round(have) }); }
      }
    });
    const short = res.planned - res.m.demandTotal;
    return { ok, issues, planned: res.planned, demand: res.m.demandTotal, shortOfDemand: short < 0 ? -short : 0 };
  }

  /* ---------- plan builders ---------- */
  const share = (Q) => { const a = Math.round(Q / 2), b = Math.round(Q / 3); return [a, b, Math.max(0, Q - a - b)]; };
  const plans = {
    // Round 1: one continuous run, batch by batch, released as fast as the line allows
    batch(batch, order, total) {
      const rem = (total || [240, 160, 80]).slice(), seq = [], ord = (order || ["A", "B", "C"]).map(pi), size = Math.max(1, batch | 0);
      while (rem[0] + rem[1] + rem[2] > 0) for (const p of ord) { const n = Math.min(size, rem[p]); for (let i = 0; i < n; i++) seq.push(p); rem[p] -= n; }
      const per = Math.ceil(seq.length / 5);
      return seq.map((p, i) => ({ p, t0: 0, day: 0, pd: Math.min(4, Math.floor(i / per)) }));
    },
    // Round 2: build to the orders as they arrive. Lots of different sizes come in at different times.
    orders(demand, rule, seed) {
      const ents = [];
      for (let d = 0; d < 5; d++) {
        const lots = [];
        for (let p = 0; p < 3; p++) { let rem = demand[d][p], k = 0; while (rem > 0) { const sizes = [4, 6, 8, 10, 12], n = Math.min(rem, sizes[Math.floor(rnd(seed, d * 10 + p, k) * 5)]); lots.push({ p, n, at: Math.floor(rnd(seed, d * 10 + p, 50 + k) * 330) }); rem -= n; k++; } }
        if (rule === "arrival") lots.sort((a, b) => a.at - b.at || a.p - b.p);
        else if (rule === "group") lots.sort((a, b) => a.p - b.p || a.at - b.at);
        else lots.sort((a, b) => a.p - b.p || a.at - b.at);
        lots.forEach((l) => { for (let i = 0; i < l.n; i++) ents.push({ p: l.p, t0: 600 * d + (rule === "arrival" ? l.at : 0), day: d, pd: d }); });
      }
      return ents;
    },
    // Round 3: the same quantity every day, built product by product inside the day
    volume(qty, paced) {
      const ents = [];
      for (let d = 0; d < 5; d++) { const s = share(qty[d]); let n = 0; for (let p = 0; p < 3; p++) for (let i = 0; i < s[p]; i++, n++) ents.push({ p, t0: 600 * d + (paced && qty[d] ? n * 450 / qty[d] : 0), day: d, pd: d }); }
      return ents;
    },
    // Round 4: a repeating pattern, q units in each slot, until the day's quantity is reached
    pattern(qty, pattern, q, paced) {
      const ents = [], pat = pattern.map(pi).filter((x) => x >= 0);
      for (let d = 0; d < 5; d++) { let n = 0; for (let c = 0; n < qty[d] && pat.length; c++) for (const p of pat) { for (let i = 0; i < q && n < qty[d]; i++, n++) ents.push({ p, t0: 600 * d + (paced ? n * 450 / qty[d] : 0), day: d, pd: d }); } }
      return ents;
    },
    // Round 5: the heijunka box. cols is the standard day: one card (or none) per pitch.
    box(cols, N, atPitch, pitch) {
      const ents = [];
      for (let d = 0; d < 5; d++) cols.forEach((c, j) => { if (c == null || c === "") return; const p = pi(c); if (p < 0 || p > 2) return; for (let i = 0; i < N; i++) ents.push({ p, t0: 600 * d + (atPitch ? j * pitch : 0), day: d, pd: d }); });
      return ents;
    },
    // Round 6: a rule that re-plans every morning from what is in stock, what is owed and the forecast
    rolling(o) {
      const N = o.N, pat = (o.pattern || ["A", "B", "A", "C", "B", "A"]).map(pi), H = Math.max(1, Math.min(5, o.H | 0)), buf = o.buffer || 0, otMax = o.otMax || 0;
      const avgW = 3.9, coDay = (96 / N) * (5 / 6) * 7 * (o.coFactor == null ? 1 : Math.max(0.45, o.coFactor));
      return function (d, ctx) {
        const e = Math.min(4, d + H - 1), n = e - d + 1; let need = 0;
        for (let p = 0; p < 3; p++) {
          let t = ctx.bl[p] + ctx.demand[d][p] - ctx.fg[p] + buf * D.mixTarget[p];
          for (let k = d + 1; k <= e; k++) t += ctx.forecast[k][p];
          need += Math.max(0, t);
        }
        let L = need / n; const capUnits = Math.floor((450 + otMax - coDay) / avgW); L = Math.min(L, capUnits);
        const cards = Math.round(L / N), ents = [], pitch = cards ? 450 / cards : 0;
        for (let j = 0; j < cards; j++) { const p = pat[j % pat.length]; for (let i = 0; i < N; i++) ents.push({ p, t0: ctx.S + (o.atPitch ? j * pitch : 0), day: d, pd: d }); }
        return ents;
      };
    }
  };

  /* ---------- scoring: 100 points, same rules for every round ---------- */
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function score(res, o) {
    o = o || {}; const m = res.m, f = feasibility(res), s = {};
    s.demand = 25 * (0.7 * m.service + 0.3 * m.fillRate);
    const vol = clamp(1 - m.volCV / 0.30, 0, 1), mix = clamp((m.mixAdh - 0.5) / 0.5, 0, 1);
    s.level = o.volumeOnly ? 20 * vol : 10 * vol + 10 * mix;
    const invDays = (m.fgAvg + m.wipAvg * 0.5) / 96;
    s.inventory = 15 * clamp(1 - Math.max(0, invDays - 0.75) / 2.25, 0, 1);
    const coShare = m.avail ? m.co.weld.t / m.avail : 0;
    s.changeover = 15 * clamp(1 - Math.max(0, coShare - 0.04) / 0.14, 0, 1);
    s.capacity = f.ok ? 15 * clamp((1 - m.bottleneckUtil) / 0.10, 0, 1) - Math.min(5, m.otUsed / 25) : 0;
    s.capacity = clamp(s.capacity, 0, 15);
    s.decision = 10 * (o.decision == null ? 0.5 : clamp(o.decision, 0, 1));
    let total = s.demand + s.level + s.inventory + s.changeover + s.capacity + s.decision;
    const flags = [];
    if (!f.ok) { total = Math.min(total, 49); flags.push("infeasible"); }
    if (m.service < 0.9 && total > 79) { total = 79; flags.push("service"); }
    if (o.safety) { total = 0; flags.push("safety"); }
    const out = { total: Math.round(total), parts: Object.fromEntries(Object.entries(s).map(([k, v]) => [k, Math.round(v * 10) / 10])), feasible: f.ok, flags, pass: Math.round(total) >= 80 && f.ok && !o.safety, feas: f };
    return out;
  }

  const smedFactor = (ids) => D.smed.filter((m) => ids.indexOf(m.id) >= 0).reduce((a, m) => a * (1 - m.cut), 1);
  const HJ = { smedFactor, D, PR, WORK, run, runPull, metrics, feasibility, plans, score, makeCal, coTime, share, rnd, Line, Ledger };
  if (typeof module !== "undefined" && module.exports) module.exports = HJ; else root.HJ = HJ;
})(typeof window !== "undefined" ? window : globalThis);
