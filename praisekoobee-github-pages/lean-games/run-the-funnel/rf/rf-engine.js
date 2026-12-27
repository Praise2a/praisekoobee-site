/* Run the Funnel: the portfolio model. Pure logic, no randomness, runs in the browser and in node.
   Every number is illustrative. It is a teaching model of the G-Framework, not data from any site. */
(function (root) {
  "use strict";
  var RF = {};
  RF.MONTHS = 12;
  RF.CAP = 6;            // crew-weeks of capacity each month
  RF.PERPROJ = 2.5;      // most crew-weeks one project can use in a month
  RF.SWITCH = 0.05;      // capacity lost for every extra project running at the same time
  RF.FLOOR = 0.6;       // capacity never drops below this share
  RF.KAR_COST = 0.4;     // crew-weeks a month for each project held for Reinforcement
  RF.KAR_MONTHS = 3;
  RF.SLIP = [1, 0.8, 0.6, 0.45, 0.4];   // share of the gain kept, by months after an early close
  RF.PLANNED = 1.3;      // effort multiplier for a hidden problem that G2 feasibility found
  RF.SURPRISE = 1.6;     // effort multiplier for the same problem found halfway through G3
  RF.DRIVERS = { safety: "Safety", quality: "Quality", cost: "Cost", delivery: "Delivery", people: "People" };
  RF.FINDINGS = ["needs a plant shutdown window", "a part has a long lead time", "touches another department's schedule", "the drawing is out of date"];

  // [id, name, driver|null, arrive month, effort crew-weeks, benefit $k a year, hidden problem, why it is needed (DIFT view), start]
  // start: null = a new idea. "g2" = already planned and feasibility done. A number = already in G3 with that share done.
  RF.CREW = 5;           // $k a crew-week, used for every cost figure
  RF.MATSHARE = 0.25;    // materials and equipment as a share of yearly benefit, rounded to $5k
  RF.ASKDRV = { i2: "people", i5: "people", i10: "delivery", i15: "people", i22: "delivery" };
  RF.WEAK = { i9: 1, i21: 1, i24: 1 };   // projects whose measured gain at G4 comes in far under the case
  RF.WEAKSHARE = 0.25; RF.REWORK = 0.5;
  var RAW = [
    ["c1", "Replace worn guard rails at the loading dock", "safety", 0, 6, 90, 0, "Two near-misses on the dock this year", 0.4],
    ["c2", "Fix the leak on the cooling water header", "cost", 0, 8, 140, 0, "Make-up water use is 30% above plan", 0.3],
    ["c3", "Dust extraction at the line 2 chute", "safety", 0, 7, 110, 0, "Dust readings over the internal limit on 14 shifts", "g2"],
    ["c4", "Standard changeover kit for the press", "delivery", 0, 5, 130, 0, "Changeovers add 3.5 hours of stop time a week", "g2"],
    ["c5", "Gauge calibration cart for each shift", "quality", 0, 4, 70, 0, "11 gauges found out of date at the last audit", "g2"],
    ["c6", "Bearing monitoring on the main fans", "cost", 0, 9, 210, 1, "Fan stops caused 38 hours of downtime last quarter", "g2"],
    ["i1", "Lockout points on the old conveyor drives", "safety", 0, 5, 120, 0, "Three near-misses in six months; lockout takes 20 minutes so crews skip it"],
    ["i2", "Bigger screens for the daily meeting room", null, 0, 3, 0, 0, "Nobody has linked it to a loss, a target or a risk", null, 30],
    ["i3", "Second gauge station at final inspection", "delivery", 0, 6, 150, 0, "Orders wait 2.1 days for inspection"],
    ["i4", "Cut scrap on the stamping line (cause known)", "quality", 1, 4, 95, 0, "Scrap is 3.2% against a 2% target"],
    ["i5", "New names for the shifts", null, 1, 2, 0, 0, "No loss, target or risk behind it", null, 20],
    ["i6", "Spares kiosk for the maintenance crew", "cost", 1, 5, 85, 1, "Technicians spend about 40 minutes per job fetching spares"],
    ["i7", "One-page crane inspection checklist", "safety", 2, 3, 60, 0, "Inspection records missing on 9 of 52 weeks"],
    ["i8", "Rework the production schedule board", "delivery", 2, 4, 100, 0, "Late orders: 12% of lines shipped after the promise date"],
    ["i9", "Cross-train operators on two machines", "people", 3, 6, 90, 0, "Overtime to cover absences cost about 2,400 hours"],
    ["i10", "Portal for tracking suggestions", null, 3, 4, 0, 0, "No loss, target or risk behind it", null, 25],
    ["i11", "Replace the failing hydraulic pump on press 3", "delivery", 3, 5, 180, 1, "Press 3 stopped 21 times this quarter on pump faults"],
    ["i12", "Noise enclosure around the compressor", "safety", 4, 8, 70, 0, "Readings 2 dB over the action level at one position"],
    ["i13", "Move the packaging station next to the line", "cost", 4, 7, 160, 1, "Forklift travel of about 11 km a shift"],
    ["i14", "First-pass yield tracking at final test", "quality", 5, 4, 110, 0, "Rework found only at the end of the shift"],
    ["i15", "Site-wide app for ideas", null, 5, 5, 0, 0, "No loss, target or risk behind it", null, 30],
    ["i16", "Fix the recurring jam at the sorter", "delivery", 5, 5, 140, 0, "Sorter stops 6 times a shift on average"],
    ["i17", "Training matrix and refresher plan", "people", 6, 5, 80, 0, "Six critical tasks have only one trained person"],
    ["i18", "Insulate the steam header", "cost", 6, 6, 130, 1, "Heat loss estimated at 4% of boiler fuel"],
    ["i19", "Guard the pinch point on conveyor 4", "safety", 7, 3, 90, 0, "One recordable injury on this conveyor in the last year"],
    ["i20", "Automatic gauging on the bore", "quality", 7, 10, 240, 1, "Bore out-of-tolerance is 40% of customer returns"],
    ["i21", "Re-slot the parts store by usage", "delivery", 8, 6, 120, 0, "Pick time per kit is 3 times the benchmark"],
    ["i22", "Remote dashboard for every asset", null, 8, 8, 0, 0, "No loss, target or risk behind it", null, 40],
    ["i23", "Standard shift handover notes", "people", 9, 3, 50, 0, "Repeat faults found because the last shift's notes were missing"],
    ["i24", "Replace lighting in the east bay", "cost", 9, 7, 95, 0, "Lighting is 18% of the bay's power use"],
    ["i25", "Returnable packaging from the main supplier", "cost", 10, 8, 115, 1, "Cardboard disposal and damage claims on inbound parts"],
    ["i26", "Heat stress breaks and shade in the yard", "safety", 10, 4, 70, 0, "Two heat-related first-aid cases last summer"],
    ["i27", "Gauge for incoming parts", "quality", 11, 3, 60, 0, "Supplier parts found out of tolerance at assembly"]
  ];
  RF.IDEAS = RAW.map(function (r, k) {
    return { id: r[0], name: r[1], driver: r[2], arrive: r[3], effort: r[4], benefit: r[5], hidden: !!r[6], why: r[7], start: r[8] == null ? null : r[8], caseBenefit: r[9] || 0, finding: RF.FINDINGS[k % RF.FINDINGS.length] };
  });

  function eff(n) { return n <= 1 ? 1 : Math.max(RF.FLOOR, 1 - RF.SWITCH * (n - 1)); }
  RF.eff = eff;
  RF.of = function (s, st) { return s.order.map(function (id) { return s.p[id]; }).filter(function (p) { return p.status === st; }); };
  RF.wip = function (s) { return RF.of(s, "g3").length; };
  RF.feasible = function (p) { return p.g2m >= 1; };
  RF.known = function (p) { return p.hidden && RF.feasible(p) ? p.effort * RF.PLANNED : p.effort; };
  RF.fin = function (cost, benefit) { return { cost: cost, benefit: benefit, roi: cost ? (benefit - cost) / cost : 0, pay: benefit > 0 ? cost / (benefit / 12) : Infinity }; };
  RF.est = function (p) { var cost = (p.sunk + RF.known(p)) * RF.CREW + p.mat; return RF.fin(Math.max(cost, p.estCost), p.benefit); };
  RF.ratio = function (p) { return p.benefit / RF.known(p); };

  RF.newGame = function (limit) {
    if (limit != null && !(limit === Infinity || Number.isInteger(limit) && limit >= 1)) throw new RangeError("G3 limit must be a positive integer or Infinity");
    var s = { month: 0, phase: "ideas", limit: limit == null ? 4 : limit, p: {}, order: [], hist: [], dec: { admit: {}, ask: {}, close: {}, fail: {} }, log: [], banked: 0, peak: 0, early: 0, slipped: 0 };
    RF.IDEAS.forEach(function (d) {
      var p = { id: d.id, name: d.name, driver: d.driver, arrive: d.arrive, effort: d.effort, real: d.effort, benefit: d.benefit, hidden: d.hidden, why: d.why, finding: d.finding, nocase: d.driver == null, caseBenefit: d.caseBenefit, status: "future", done: 0, g2m: 0, startMonth: null, finishMonth: null, closeMode: null, closeMonth: null, karLeft: 0, early: false, asked: false, weak: !!RF.WEAK[d.id], failType: null, reworked: false, sunk: 0, actCw: 0, verified: false, actCost: null, actBenefit: null };
      p.estBenefit = d.benefit; p.mat = Math.round((d.benefit || d.caseBenefit) * RF.MATSHARE / 5) * 5; p.estCost = d.effort * RF.CREW + p.mat;
      if (d.start === "g2") { p.status = "g2"; p.g2m = 1; }
      else if (typeof d.start === "number") { p.status = "g3"; p.g2m = 1; p.startMonth = 0; p.real = d.effort * (d.hidden ? RF.PLANNED : 1); p.done = d.start * p.real; }
      s.p[d.id] = p; s.order.push(d.id);
    });
    openMonth(s); return s;
  };
  function openMonth(s) {
    s.order.forEach(function (id) { var p = s.p[id]; if (p.status === "future" && p.arrive === s.month) p.status = "g0"; });
    s.phase = "ideas"; next(s);
  }
  // move to the next step that needs a decision
  function next(s) {
    if (s.phase === "ideas" && RF.of(s, "g0").length) return;
    if (s.phase === "ideas") s.phase = "pull";
    if (s.phase === "pull" && !canPullAny(s)) s.phase = "close";
    if (s.phase === "pull") return;
    if (s.phase === "close" && RF.of(s, "g4").length) return;
    if (s.phase === "close") s.phase = "run";
  }
  function canPullAny(s) { return RF.of(s, "g2").length > 0 && RF.wip(s) < s.limit; }
  RF.next = next;
  RF.setLimit = function (s, n) { if (s.phase === "done" || !(n === Infinity || Number.isInteger(n) && n >= 1)) return false; s.limit = n; if (s.phase !== "ideas") { s.phase = "pull"; next(s); } return true; };
  RF.admit = function (s, id) { var p = s.p[id]; if (s.phase === "done" || !p || p.status !== "g0" || p.nocase) return false; p.status = "g1"; p.admitMonth = s.month; s.dec.admit[id] = true; next(s); return true; };
  RF.park = function (s, id) { var p = s.p[id]; if (s.phase === "done" || !p || p.status !== "g0") return false; p.status = "parked"; next(s); return true; };
  RF.askCase = function (s, id) { var p = s.p[id]; if (s.phase === "done" || !p || p.status !== "g0" || !p.nocase) return false; p.status = "future"; p.arrive = s.month + 1; p.asked = true; p.nocase = false; p.driver = RF.ASKDRV[id] || "delivery"; p.benefit = p.caseBenefit; p.estBenefit = p.caseBenefit; p.mat = Math.round(p.benefit * RF.MATSHARE / 5) * 5; p.estCost = p.effort * RF.CREW + p.mat; s.dec.ask[id] = true; if (p.arrive >= RF.MONTHS) p.status = "parked"; next(s); return true; };
  RF.pull = function (s, id) {
    var p = s.p[id]; if (s.phase === "done" || !p || p.status !== "g2" || RF.wip(s) >= s.limit) return false;
    p.status = "g3"; p.startMonth = s.month;
    if (p.hidden) { if (RF.feasible(p)) p.real = p.effort * RF.PLANNED; else { p.real = p.effort * RF.SURPRISE; p.early = true; s.early++; } }
    s.peak = Math.max(s.peak, RF.wip(s)); next(s); return true;
  };
  RF.endPull = function (s) { if (s.phase === "pull") { s.phase = "close"; next(s); } };
  // Sign off G4 with the activities chosen: k = Knowledge (train the line, write the standard), a = Ability (the line runs it, measured against the baseline), r = Reinforcement (G5: ownership, audits and a live measure for three months)
  RF.ACT = { k: 0.3, a: 0.3 };
  RF.signoff = function (s, id, k, a, r) {
    var p = s.p[id]; if (s.phase === "done" || !p || p.status !== "g4" || p.failType) return false; k = !!k; a = !!a; r = !!r;
    p.k = k; p.a = a; p.r = r; p.floor = 0.4 + 0.2 * (k + a + r); p.once = RF.ACT.k * k + RF.ACT.a * a; p.actCw = p.once + (r ? RF.KAR_COST * RF.KAR_MONTHS : 0); p.closeMonth = s.month; p.closeMode = k && a && r ? "hold" : "now";
    p.status = r ? "g5" : "closed"; p.karLeft = r ? RF.KAR_MONTHS : 0; s.dec.close[id] = { k: k, a: a, r: r }; next(s); return true;
  };
  // A project that fails the G4 check: back to G2 for proper planning, or out of the funnel
  RF.measured = function (p) { return p.failType === "case" ? Math.round(p.benefit * RF.WEAKSHARE) : 0; };
  RF.sendBack = function (s, id) {
    var p = s.p[id]; if (s.phase === "done" || !p || p.status !== "g4" || !p.failType) return false;
    if (p.failType === "case") p.benefit = Math.round(p.benefit * RF.WEAKSHARE);
    p.sunk += p.real + p.actCw; p.effort = Math.round(p.effort * RF.REWORK * 10) / 10; p.real = p.effort; p.done = 0; p.hidden = false; p.early = false; p.failType = null; p.reworked = true;
    p.status = "g2"; p.g2m = 0; p.finishMonth = null; p.startMonth = null; s.sent = (s.sent || 0) + 1; s.dec.fail[id] = "back"; next(s); return true;
  };
  RF.removeOut = function (s, id) {
    var p = s.p[id]; if (s.phase === "done" || !p || p.status !== "g4" || !p.failType) return false;
    p.status = "out"; p.writeOff = (p.sunk + p.real) * RF.CREW; p.finishMonth = null; p.failType = null; s.out = (s.out || 0) + 1; s.dec.fail[id] = "out"; next(s); return true;
  };
  RF.closeNow = function (s, id) { return RF.signoff(s, id, 0, 0, 0); };
  RF.hold = function (s, id) { return RF.signoff(s, id, 1, 1, 1); };

  RF.DECAY = [1, 0.67, 0.33, 0];
  RF.retention = function (p, m) {
    if (p.finishMonth == null || p.finishMonth >= m || p.floor == null) return 1;
    var k = Math.max(0, m - p.closeMonth); return p.floor + (1 - p.floor) * RF.DECAY[Math.min(k, RF.DECAY.length - 1)];
  };
  RF.runRate = function (s, m) { var t = 0; s.order.forEach(function (id) { var p = s.p[id]; if (p.finishMonth != null && !p.failType && p.finishMonth <= m) t += p.benefit * RF.retention(p, m); }); return t; };
  // A single capacity calculation is shared by the forecast card and execution.
  RF.capacity = function (s) {
    var n = RF.wip(s), kar = RF.of(s, "g5").length;
    var once = s.order.reduce(function (t, id) { return t + (s.p[id].once || 0); }, 0);
    var pool = Math.max(0, RF.CAP - RF.KAR_COST * kar - once) * eff(n);
    return { n: n, kar: kar, once: once, pool: pool, per: n ? Math.min(RF.PERPROJ, pool / n) : 0 };
  };
  RF.run = function (s) {
    if (s.phase !== "run") return null;
    var m = s.month, g3 = RF.of(s, "g3"), plan = RF.capacity(s), n = plan.n, kar = plan.kar, pool = plan.pool, per = plan.per;
    s.order.forEach(function (id) { if (s.p[id].once) s.p[id].once = 0; });
    s.peak = Math.max(s.peak, n);
    var gain = 0;
    s.order.forEach(function (id) { var p = s.p[id]; if (p.finishMonth != null && !p.failType && p.finishMonth < m) { var r = RF.retention(p, m); gain += p.benefit / 12 * r; s.slipped += p.benefit / 12 * (1 - r); } });
    s.banked += gain;
    var fin = [];
    g3.forEach(function (p) { p.done += per; if (p.done >= p.real - 1e-9) { p.done = p.real; p.status = "g4"; p.finishMonth = m; fin.push(p.id); p.failType = p.early ? "plan" : p.weak && !p.reworked ? "case" : null; } });
    RF.of(s, "g5").forEach(function (p) { p.karLeft--; if (p.karLeft <= 0) { p.status = "closed"; p.verified = true; p.vMonth = m; p.actBenefit = Math.round(p.benefit * RF.retention(p, m + 4)); p.actCost = Math.round((p.sunk + p.real + p.actCw) * RF.CREW + p.mat); s.verifiedNow = s.verifiedNow || []; s.verifiedNow.push(p.id); } });
    RF.of(s, "g2").forEach(function (p) { p.g2m++; });
    RF.of(s, "g1").forEach(function (p) { p.status = "g2"; p.g2m = 0; });
    var rec = { ver: (s.verifiedNow || []).splice(0), month: m, wip: n, per: per, pool: pool, kar: kar, gain: gain, banked: s.banked, rate: RF.runRate(s, m), fin: fin };
    s.hist.push(rec);
    s.month++;
    if (s.month >= RF.MONTHS) { s.phase = "done"; return rec; }
    openMonth(s); return rec;
  };

  RF.finance = function (s) {
    var ps = s.order.map(function (id) { return s.p[id]; }), done = ps.filter(function (p) { return p.finishMonth != null && !p.failType; });
    var ver = done.filter(function (p) { return p.verified; }), unv = done.filter(function (p) { return !p.verified; });
    var sum = function (a, f) { return a.reduce(function (t, p) { return t + f(p); }, 0); };
    var vEstC = sum(ver, function (p) { return p.estCost; }), vEstB = sum(ver, function (p) { return p.estBenefit; }), vActC = sum(ver, function (p) { return p.actCost; }), vActB = sum(ver, function (p) { return p.actBenefit; });
    return { ver: ver, unv: unv, est: RF.fin(vEstC, vEstB), act: RF.fin(vActC, vActB), unvBenefit: sum(unv, function (p) { return p.benefit; }), unvCost: sum(unv, function (p) { return p.estCost; }),
      writeOff: sum(ps.filter(function (p) { return p.status === "out"; }), function (p) { return p.writeOff || 0; }) };
  };
  RF.summary = function (s) {
    var fin = s.order.map(function (id) { return s.p[id]; }).filter(function (p) { return p.finishMonth != null; });
    var started = fin.filter(function (p) { return p.startMonth != null; });
    var cyc = started.length ? started.reduce(function (a, p) { return a + (p.finishMonth - p.startMonth + 1); }, 0) / started.length : 0;
    var g3 = RF.of(s, "g3"), last = s.hist[s.hist.length - 1];
    return {
      rate: last ? last.rate : 0, banked: s.banked, finished: fin.length, cycle: cyc, peak: s.peak,
      wipEnd: g3.length, stuck: g3.reduce(function (a, p) { return a + p.benefit; }, 0), stuckDone: g3.reduce(function (a, p) { return a + p.done; }, 0),
      early: s.early, slipped: s.slipped, sent: s.sent || 0, out: s.out || 0, admitted: Object.keys(s.dec.admit).length,
      parked: s.order.filter(function (id) { return s.p[id].status === "parked"; }).length,
      rateByMonth: s.hist.map(function (h) { return h.rate; }), wipByMonth: s.hist.map(function (h) { return h.wip; })
    };
  };

  RF.snapshot = function (s) {
    return {
      month: s.month, limit: s.limit === Infinity ? null : s.limit, wip: RF.wip(s), zones: RF.zoneText(s),
      items: s.order.map(function (id) { var p = s.p[id]; return { id: id, st: p.status, name: p.name, drv: p.driver, effort: p.real > p.effort ? p.real : p.effort, fill: p.real ? Math.min(1, p.done / p.real) : 0, noCase: p.nocase, ret: RF.retention(p, s.month), mode: p.closeMode, fail: !!p.failType }; })
    };
  };
  RF.zoneText = function (s) {
    var c = function (st) { return RF.of(s, st).length; };
    return ["G0 Concept" + (c("g0") ? " \u00b7 " + c("g0") + " new" : ""), "G1 Initiation" + (c("g1") ? " \u00b7 " + c("g1") : ""), "G2 Planned \u00b7 " + c("g2") + " waiting",
      "G3 Execution \u00b7 " + c("g3") + (s.limit === Infinity ? " running, no limit" : " of " + s.limit), "G4 Transfer and tracking" + (c("g4") ? " \u00b7 " + c("g4") : ""), "G5 Sustainment \u00b7 " + (c("g5") + c("closed")) + " done"];
  };
  // Play a year from recorded choices. pull = { limit, early, order }.
  RF.play = function (dec, pull, frames) {
    var s = RF.newGame(pull.limit);
    var guard = 0;
    while (s.phase !== "done" && guard++ < 2000) {
      if (s.phase === "ideas") {
        RF.of(s, "g0").forEach(function (p) { if (dec.admit[p.id] && !p.nocase) RF.admit(s, p.id); else if (dec.ask[p.id] && p.nocase && !p.asked) RF.askCase(s, p.id); else RF.park(s, p.id); });
        next(s);
      } else if (s.phase === "pull") {
        var c = RF.of(s, "g2").filter(function (p) { return pull.early || RF.feasible(p); });
        if (pull.order === "ratio") c.sort(function (a, b) { return RF.ratio(b) - RF.ratio(a); });
        c.forEach(function (p) { RF.pull(s, p.id); });
        RF.endPull(s);
      } else if (s.phase === "close") {
        RF.of(s, "g4").forEach(function (p) { if (p.failType) { var f = (dec.fail && dec.fail[p.id]) || (p.failType === "plan" ? "back" : "out"); if (f === "back") RF.sendBack(s, p.id); else RF.removeOut(s, p.id); return; } var c = dec.close[p.id]; if (c === "now") c = { k: 0, a: 0, r: 0 }; else if (!c || c === "hold") c = { k: 1, a: 1, r: 1 }; RF.signoff(s, p.id, c.k, c.a, c.r); });
        next(s);
      } else if (s.phase === "run") { if (frames) frames.push(RF.snapshot(s)); RF.run(s); }
    }
    if (frames) frames.push(RF.snapshot(s));
    return s;
  };
  // A sensible set of choices, used for the sample year on the first screen
  RF.sampleDecisions = function (minRatio) {
    var d = { admit: {}, ask: {}, close: {} };
    RF.IDEAS.forEach(function (i) { if (i.start == null && i.driver && i.benefit / i.effort >= minRatio) d.admit[i.id] = true; });
    return d;
  };
  RF.CHOICES = { limit: 3 };
  if (typeof module !== "undefined" && module.exports) module.exports = RF; else root.RF = RF;
})(typeof window !== "undefined" ? window : this);
