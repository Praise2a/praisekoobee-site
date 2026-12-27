/* Value stream map game: one data set and one model. The 3D plant, the map and every number on the page read from this file.
   No randomness. Runs in a browser and in node (tests/engine.test.js). All numbers are invented for the model. */
(function (g) {
  "use strict";
  var VM = {};
  var DAY_MIN = 900;                          // simulation steps per day: one per minute of 15 productive hours
  VM.AVAIL = 54000;                           // seconds a day: two shifts of 7.5 h after breaks
  VM.DEMAND = 1050;                           // chairs a day (21,000 a month over 20 days)
  VM.WEEK = [1000, 1100, 1050, 1150, 950];    // the weekly pattern of orders, mean 1,050
  VM.RELEASE = 1.1;                           // the weekly schedule releases 10% over demand to cover shortages
  VM.PLANT = {
    name: "Prairie Seating", product: "Stacking steel-tube chair",
    customer: { name: "Northline Furniture", demand: VM.DEMAND, month: 21000, ship: "1 truck a day" },
    supplier: { name: "Tube mill", delivery: "1 truck a week" },
    control: { name: "Production control", how: "Weekly schedule to every process, from a 90-day forecast and weekly firm orders" },
    models: 4
  };
  /* The five processes. ct and co in seconds. up is uptime (0..1). */
  VM.PROCS = [
    { id: "cut",  name: "Tube cut",     ct: 22, co: 1200, up: 0.95, ops: 1, batch: 500 },
    { id: "bend", name: "Tube bend",    ct: 35, co: 1800, up: 0.90, ops: 2, batch: 300 },
    { id: "weld", name: "Weld",         ct: 48, co: 900,  up: 0.85, ops: 3, batch: 200 },
    { id: "coat", name: "Powder coat",  ct: 30, co: 2700, up: 0.92, ops: 2, batch: 400 },
    { id: "assy", name: "Assemble and pack", ct: 40, co: 300, up: 0.98, ops: 4, batch: 100 }
  ];
  /* Six stock points. 0 is steel tube in front of the saw, 5 is finished chairs. qty in chairs. */
  VM.STOCKS = [
    { id: "raw", name: "Steel tube", qty: 2100, unit: "chairs of tube" },
    { id: "cb", name: "Cut tube", qty: 1500 },
    { id: "bw", name: "Bent frames", qty: 2100 },
    { id: "wc", name: "Welded frames", qty: 1000 },
    { id: "ca", name: "Coated frames", qty: 900 },
    { id: "fg", name: "Finished chairs", qty: 1600 }
  ];
  VM.PALLET = 100;                            // chairs on one pallet, so a count of pallets gives the quantity
  VM.WALK = [                                  // what is collected on the walk, in the order a person would walk
    { id: "customer", kind: "info", name: "Shipping dock and customer", at: "ship" },
    { id: "supplier", kind: "info", name: "Receiving dock and supplier", at: "recv" },
    { id: "office", kind: "info", name: "Production control office", at: "office" },
    { id: "s0", kind: "stock", k: 0, name: "Steel tube store", at: "s0" },
    { id: "p0", kind: "proc", k: 0, name: "Tube cut", at: "p0" },
    { id: "s1", kind: "stock", k: 1, name: "Stock after cut", at: "s1" },
    { id: "p1", kind: "proc", k: 1, name: "Tube bend", at: "p1" },
    { id: "s2", kind: "stock", k: 2, name: "Stock after bend", at: "s2" },
    { id: "p2", kind: "proc", k: 2, name: "Weld", at: "p2" },
    { id: "s3", kind: "stock", k: 3, name: "Stock after weld", at: "s3" },
    { id: "p3", kind: "proc", k: 3, name: "Powder coat", at: "p3" },
    { id: "s4", kind: "stock", k: 4, name: "Stock after coat", at: "s4" },
    { id: "p4", kind: "proc", k: 4, name: "Assemble and pack", at: "p4" },
    { id: "s5", kind: "stock", k: 5, name: "Finished chairs store", at: "s5" }
  ];
  /* Stopwatch readings behind each cycle time: five readings that average to the cycle time. */
  VM.WATCH = { cut: [21, 23, 22, 22, 22], bend: [36, 34, 35, 35, 35], weld: [47, 50, 48, 46, 49], coat: [30, 30, 29, 31, 30], assy: [41, 39, 40, 42, 38] };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  VM.clone = clone;
  function DM(s) { return (s && s.demand) || VM.DEMAND; }
  function AV(s) { return (s && s.avail) || VM.AVAIL; }
  VM.dem = DM; VM.av = AV;
  /* A state is everything that changes between the current map and a future map. */
  VM.current = function () {
    return {
      name: "Current state",
      procs: clone(VM.PROCS),
      stocks: VM.STOCKS.map(function (s) { return s.qty; }),
      links: [ { type: "push" }, { type: "push" }, { type: "push" }, { type: "push" }, { type: "push" }, { type: "push" } ],
      supplier: { every: 5 },                 // days between tube deliveries
      control: { mode: "mrp", pace: null },    // MRP: a weekly schedule to every process
      level: false, pitch: 100, fgMode: "push",
      kaizen: []
    };
  };
  /* The future-state choices, in the order the game asks them. Each one has a default of "no change". */
  VM.noChoices = function () {
    return { fg: "push", flow: { cb: false, bw: false, ca: false }, sup: { wc: false, ca: false, raw: false }, pace: null, level: false, pitch: 100,
      imp: { smed_cb: false, smed_weld: false, smed_coat: false, smed_assy: false, std_weld: false, tpm_weld: false, weld2: false } };
  };
  VM.EVENTS = [ { day: 9, proc: 2, from: 3, hours: 4, text: "Weld robot down for 4 hours" }, { day: 21, proc: 3, from: 5, hours: 3, text: "Powder coat oven down for 3 hours" } ];
  VM.CONT = { cb: 60, bw: 60, wc: 50, ca: 100 };          // container sizes
  VM.MAXQ = { cb: 60, bw: 120, wc: 400, ca: 200, cas: 200, direct: 150 };
  VM.fgMax = function (level, pitch) { return level ? 300 + 5 * pitch : 800; };

  VM.future = function (c) {
    var s = VM.current(), P = s.procs, K = s.kaizen;
    s.name = "Future state";
    var L = s.links;
    if (c.fg === "super") { L[5] = { type: "super", max: VM.fgMax(c.level, c.pitch), cont: c.level ? c.pitch : 100 }; }
    else if (c.fg === "direct") { L[5] = { type: "fifo", max: VM.MAXQ.direct, cont: 50 }; }
    if (c.flow.cb) { L[1] = { type: "fifo", max: VM.MAXQ.cb, cont: VM.CONT.cb }; }
    if (c.flow.bw) { L[2] = { type: "fifo", max: VM.MAXQ.bw, cont: VM.CONT.bw }; }
    if (c.sup.wc) { L[3] = { type: "super", max: VM.MAXQ.wc, cont: VM.CONT.wc }; }
    if (c.flow.ca) { L[4] = { type: "fifo", max: VM.MAXQ.ca, cont: VM.CONT.ca }; }
    if (c.sup.ca) { L[4] = { type: "super", max: VM.MAXQ.cas, cont: VM.CONT.ca }; }   // a supermarket beats a lane on the same link
    if (c.sup.raw) { s.supplier.every = 1; s.stocks[0] = 525; L[0] = { type: "super", max: 525, cont: 525 }; K.push({ at: "L0", text: "Daily delivery" }); }
    if (c.pace != null) s.control = { mode: "pacemaker", pace: c.pace };
    if (c.level) { s.level = true; s.pitch = c.pitch; }
    s.fgMode = c.fg;
    var im = c.imp;
    if (im.smed_cb) { P[0].co = 300; P[1].co = 450; K.push({ at: "p0", text: "Quick changeover" }, { at: "p1", text: "Quick changeover" }); }
    if (im.smed_weld) { P[2].co = 90; K.push({ at: "p2", text: "Jig change 90 s" }); }
    if (im.smed_coat) { P[3].co = 900; K.push({ at: "p3", text: "Colour change 15 min" }); }
    if (im.smed_assy) { P[4].co = 60; K.push({ at: "p4", text: "Pack-out change 1 min" }); }
    if (im.std_weld) { P[2].ct = 45; K.push({ at: "p2", text: "Standard work" }); }
    if (im.tpm_weld) { P[2].up = 0.94; K.push({ at: "p2", text: "Fixture care (TPM)" }); }
    if (im.weld2) { P[2].ct = im.std_weld ? 25 : 26; P[2].ops = 5; K.push({ at: "p2", text: "Second weld fixture" }); }
    // batch follows the container of the link the process feeds, when that link is not push
    for (var i = 0; i < P.length; i++) { var l = L[i + 1]; if (l.type !== "push") P[i].batch = l.cont; }
    if (L[1].type !== "push") P[0].batch = L[1].cont;
    // the starting stock of a link that has a limit is what the map shows: the limit, counted full
    for (i = 0; i < 6; i++) { if (L[i].type !== "push") { s.stocksMap = s.stocksMap || {}; } }
    s.mapStocks = s.stocks.map(function (q, i) { return L[i].type !== "push" ? L[i].max : q; });
    return s;
  };

  /* Effective cycle time at the pace the process really runs: C/T plus its changeover spread over the batch. */
  VM.effCT = function (p) { return p.ct + p.co / p.batch; };
  VM.cap = function (p, avail) { return (avail || VM.AVAIL) * p.up / VM.effCT(p); };

  /* The numbers on the map. */
  VM.analyze = function (s) {
    var dm = DM(s), av = AV(s), A = { takt: av / dm, demand: dm, avail: av };
    A.caps = s.procs.map(function (p) { return VM.cap(p, av); });
    A.bottleneck = -1; var worst = 1e9;
    A.caps.forEach(function (c, i) { if (c < worst) { worst = c; A.bottleneck = i; } });
    A.meets = A.caps.map(function (c) { return c >= dm; });
    A.stocks = (s.mapStocks || s.stocks).slice();
    A.stockDays = A.stocks.map(function (q) { return q / dm; });
    A.ptSec = s.procs.reduce(function (a, p) { return a + p.ct; }, 0);
    A.waitDays = A.stockDays.reduce(function (a, d) { return a + d; }, 0);
    A.ltDays = A.waitDays + A.ptSec / av;
    A.vaPct = A.ltDays > 0 ? 100 * (A.ptSec / av) / A.ltDays : 0;
    A.ops = s.procs.reduce(function (a, p) { return a + p.ops; }, 0);
    A.pitchMin = s.level ? s.pitch * A.takt / 60 : null;
    return A;
  };

  /* The run. Steps of one minute of a 15-hour day. Downstream first, so a lane that is full holds the process behind it. */
  VM.simulate = function (s, days, o) {
    o = o || {}; days = days || 30;
    var N = s.procs.length, st = s.stocks.slice(), lim = [], mrp = s.control.mode === "mrp", dm = DM(s), av = AV(s), dscale = dm / VM.DEMAND;
    for (var i = 0; i < 6; i++) lim.push(s.links[i].type === "push" ? Infinity : s.links[i].max);
    // a supermarket or lane that sits downstream of the pacemaker cannot be pulled: the pacemaker sets the pace, so treat it as push
    var pace = s.control.pace;
    var effLim = lim.map(function (m, k) { return (!mrp && pace != null && k > pace + 1) ? Infinity : m; });
    var caps = s.procs.map(function (p) { return VM.cap(p, av) / DAY_MIN; });
    var ev = o.disrupt === false ? [] : VM.EVENTS;
    var out = { days: days, hourly: [], daily: [], shortDays: 0 };
    var se = Math.max(1, Math.round(s.shipEvery || 1)), pend = 0, carry = 0, due = 0;
    var backlog = 0, shippedTot = 0, demandTot = 0, produced = new Array(N).fill(0);
    var blocked = new Array(N).fill(0), starved = new Array(N).fill(0), busy = new Array(N).fill(0);
    for (var d = 0; d < days; d++) {
      var dem = VM.WEEK[d % 5] * dscale, dayShip = 0, dayOnTime = 0, dayProd = new Array(N).fill(0), dayStarve = 0;
      if (se > 1) { pend += dem; dem = (d % se === 0) ? pend : 0; if (dem > 0) { pend = 0; due = dem + carry; } else due = 0; }   // one truck every se days carries what has been ordered since the last one
      for (var m = 0; m < DAY_MIN; m++) {
        // customer takes chairs from finished stock through the day
        if (se === 1) { var want = dem / DAY_MIN, take = Math.min(want, st[5]); st[5] -= take; dayShip += take; dayOnTime += take; }
        else if (m === 0 && dem > 0) { var lump = Math.min(due, st[5]); st[5] -= lump; dayShip += lump; dayOnTime = Math.max(0, lump - carry); carry = due - lump; }
        for (var k = N - 1; k >= 0; k--) {
          var q = caps[k];
          for (var e = 0; e < ev.length; e++) if (ev[e].day === d && ev[e].proc === k && m >= ev[e].from * 60 && m < (ev[e].from + ev[e].hours) * 60) q = 0;
          var avail = st[k];
          var rel = (mrp || effLim[k + 1] === Infinity) ? VM.RELEASE * dm / DAY_MIN : Infinity;
          var space = mrp ? Infinity : (effLim[k + 1] === Infinity ? Infinity : Math.max(0, effLim[k + 1] - st[k + 1]));
          var f = Math.min(q, avail, rel, space);
          if (k === 0 && avail <= 0) f = 0;
          st[k] -= f; st[k + 1] += f; dayProd[k] += f; produced[k] += f;
          if (f >= q - 1e-9) busy[k]++; else if (f >= Math.min(avail, rel, space) - 1e-9 && space < Math.min(q, avail, rel) + 1e-9 && space !== Infinity && space < q) blocked[k]++; else if (avail < Math.min(q, rel) - 1e-9) starved[k]++; else busy[k]++;
        }
        // tube is delivered: the tube store is held at its level by the supplier
        var raw0 = s.stocks[0]; st[0] = raw0 > 0 ? raw0 : st[0];
        if (m % 60 === 59) out.hourly.push({ d: d, h: (m + 1) / 60, st: st.slice() });
      }
      shippedTot += dayShip; demandTot += dem; backlog += dem - dayShip;
      out.daily.push({ d: d, dem: dem, shipped: dayShip, onTime: dayOnTime, st: st.slice(), prod: dayProd, lt: st.reduce(function (a, q, i) { return i === 0 ? a : a + q; }, 0) });
      if (dayOnTime < dem - 0.5) out.shortDays++;
    }
    out.shippedTot = shippedTot; out.demandTot = demandTot; out.fill = shippedTot / demandTot;
    out.util = { busy: busy, blocked: blocked, starved: starved };
    var L = out.daily.slice(-10), n = L.length;
    out.tail = { // the last ten days
      wip: L.reduce(function (a, x) { return a + x.st.slice(1, 5).reduce(function (b, q) { return b + q; }, 0); }, 0) / n,
      fgq: L.reduce(function (a, x) { return a + x.st[5]; }, 0) / n,
      shipped: L.reduce(function (a, x) { return a + x.shipped; }, 0) / n,
      fill: L.some(function (x) { return x.dem > 0; }) ? L.reduce(function (a, x) { return a + x.onTime; }, 0) / L.reduce(function (a, x) { return a + x.dem; }, 0) : null
    };
    var stockTail = L.reduce(function (a, x) { return a + x.st.reduce(function (b, q) { return b + q; }, 0); }, 0) / n;
    out.tail.stock = stockTail + (s.stocks[0] > 0 ? 0 : 0);
    out.tail.ltDays = out.tail.stock / dm + s.procs.reduce(function (a, p) { return a + p.ct; }, 0) / av; // stock in the run counts tube store as held level
    return out;
  };

  /* What the run shows, in words, from the numbers. */
  VM.diagnose = function (s, r) {
    var A = VM.analyze(s), msgs = [], N = s.procs.length, dm = DM(s);
    A.caps.forEach(function (c, i) { if (c < dm) { var fgm = s.links[5].type === "push" ? s.stocks[5] : s.links[5].max, dd = Math.round(fgm / (dm - c)); msgs.push({ k: "bad", t: s.procs[i].name + " can make " + Math.round(c) + " a day and demand is " + dm + ". Finished stock covers the gap for about " + dd + " days, then the plant ships less than is ordered.", at: i }); } });
    s.links.forEach(function (l, i) { if (l.type !== "push" && s.control.mode === "mrp" && i > 0) { msgs.push({ k: "bad", t: "A " + (l.type === "fifo" ? "lane" : "supermarket") + " is drawn after " + s.procs[i - 1].name + " but production control still releases a schedule to every process, so nothing stops the process when the lane or supermarket is full. Choose one point to schedule in step 5.", at: i }); } });
    var pace = s.control.pace;
    if (s.control.mode !== "mrp" && pace != null) { for (var k = pace + 2; k < s.links.length; k++) if (s.links[k].type === "super") msgs.push({ k: "bad", t: "A supermarket sits downstream of the pacemaker (" + s.procs[pace].name + "). Chairs that pass the pacemaker should flow in sequence, so that point cannot be pulled.", at: k }); }
    if (s.control.mode !== "mrp" && pace != null && pace >= 1 && s.links[pace].type === "fifo" && s.links[pace - 1].type !== "fifo") msgs.push({ k: "warn", t: "A lane feeds " + s.procs[pace].name + " from " + s.procs[pace - 1].name + ". It works as a limit, because " + s.procs[pace - 1].name + " stops when the lane is full, and the model runs it that way. But a lane holds chairs in the order they were made, so " + s.procs[pace].name + " cannot take the colour it needs next, and nothing on the map tells " + s.procs[pace - 1].name + " what to make. A supermarket with a withdrawal and a production kanban does both.", at: pace });
    s.procs.forEach(function (p, i) { if (VM.effCT(p) > p.ct * 1.5 && s.links[i + 1].type !== "push") msgs.push({ k: "warn", t: p.name + " now runs lots of " + p.batch + " but the changeover is " + Math.round(p.co / 60) + " min, so " + Math.round(100 * (1 - p.ct / VM.effCT(p))) + "% of its time goes to changeovers. Cut the changeover first, or use a bigger lot here.", at: i }); });
    var se = Math.max(1, Math.round(s.shipEvery || 1)), fgc = s.links[5].type === "push" ? s.stocks[5] : s.links[5].max;
    if (se > 1 && fgc < se * dm) msgs.push({ k: "bad", t: "Trucks leave every " + se + " days, so each carries about " + Math.round(se * dm).toLocaleString("en-US") + " " + (s.unit || "chairs") + ", but finished goods hold at most " + Math.round(fgc).toLocaleString("en-US") + ". Make the stock point bigger or ship more often.", at: 5 });
    if (r && r.tail.fill != null && r.tail.fill < 0.99) msgs.push({ k: "bad", t: "In the last ten days the plant shipped " + Math.round(100 * r.tail.fill) + "% of what was due on time.", at: -1 });
    return msgs;
  };

  /* A set of choices that gives a plant that meets demand, used by the "show me one" button and by the tests. */
  VM.reference = function () {
    var c = VM.noChoices();
    c.fg = "super"; c.flow = { cb: true, bw: true, ca: false }; c.sup = { wc: true, ca: true, raw: true }; c.pace = 4; c.level = true; c.pitch = 50;
    c.imp = { smed_cb: true, smed_weld: true, smed_coat: true, smed_assy: true, std_weld: true, tpm_weld: true, weld2: false };
    return c;
  };
  if (typeof module !== "undefined" && module.exports) module.exports = VM; else g.VM = VM;
})(typeof window !== "undefined" ? window : globalThis);
