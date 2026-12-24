/* Heijunka Production Leveling Challenge: the rounds. Each round is a short path of single steps.
   This file holds the text, the controls each round shows and how a round turns the learner's choices into engine input.
   All data are illustrative. */
(function () {
  "use strict";
  const HJ = window.HJ, D = HJ.D, P = HJ.plans;
  const A = (window.HJA = {}); // app handle, filled in by hj-ui.js
  const f0 = (x) => Math.round(x).toLocaleString("en-CA"), f1 = (x) => (Math.round(x * 10) / 10).toLocaleString("en-CA"), pc = (x) => Math.round(x * 100) + "%";
  const NAMEP = ["A", "B", "C"], PCOL = ["#4aa3df", "#e8b83a", "#e5533d"];
  const chip = (p) => '<b class="hj-pc" style="background:' + PCOL[p] + '">' + NAMEP[p] + "</b>";
  const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const seg = (k, label, opts, hint) => ({ type: "seg", k, label, opts, hint });
  const rng = (k, label, min, max, step, unit, hint) => ({ type: "range", k, label, min, max, step, unit, hint });

  /* ----- demand scenarios for round 6 and 10 ----- */
  function scenario(id) {
    const d = D.demand.map((x) => x.slice());
    const spike = () => { d[2] = [85, 52, 23]; }, drop = () => { d[3] = [15, 10, 5]; }, urgent = () => { d[1][0] += 30; };
    const mix = () => { for (let i = 1; i < 5; i++) { const c = Math.round(d[i][2] * 1.8), dl = c - d[i][2]; d[i][2] = c; d[i][0] -= dl; } };
    if (id === "spike") spike(); else if (id === "drop") drop(); else if (id === "urgent") urgent(); else if (id === "mix") mix();
    else if (id === "error") { const f = [0.9, 1.15, 1.1, 0.8, 1.2]; for (let i = 0; i < 5; i++) for (let p = 0; p < 3; p++) d[i][p] = Math.round(d[i][p] * f[i]); }
    else if (id === "combo") { spike(); drop(); urgent(); }
    return { demand: d, forecast: D.demand.map((x) => x.slice()) };
  }
  const SCN = [["base", "Base week"], ["spike", "Wednesday spike"], ["drop", "Thursday drop"], ["urgent", "Urgent order Tuesday"], ["mix", "Mix shifts to Product C"], ["error", "Forecast error"], ["combo", "Spike, drop and urgent order"]];
  const SCN_TXT = { base: "Actual demand equals the forecast: 140, 80, 110, 60 and 90.", spike: "Wednesday demand turns out to be 160, not 110, and nobody told you.", drop: "Thursday demand drops to 30 from 60.", urgent: "A 30 unit order for Product A lands on Tuesday morning.", mix: "From Tuesday the customer takes far more Product C and less Product A. The weekly total stays the same.", error: "Each day lands between 20 percent under and 20 percent over the forecast.", combo: "Wednesday spike, Thursday drop and a Tuesday urgent order in the same week." }; A.SCN_TXT = SCN_TXT;

  /* ----- disruptions for round 7 ----- */
  const DIS = [
    { id: "bk", name: "Equipment breakdown", txt: "The weld cell is down for 90 minutes on Tuesday, starting 2 hours into the shift." },
    { id: "ms", name: "Material shortage", txt: "Raw material for Product C does not arrive until 2.5 hours into Thursday. Wednesday and early Thursday cannot start any C." },
    { id: "qd", name: "Quality defect", txt: "On Thursday a fixture wears and 15 percent of units fail inspection for the first 4 hours." },
    { id: "lc", name: "Longer changeover", txt: "On Wednesday every changeover takes 1.8 times longer (new crew, missing tools)." },
    { id: "oa", name: "Operator absence", txt: "On Friday morning the forming press runs at 70 percent speed for 3.75 hours with one person short." },
    { id: "uo", name: "Urgent order", txt: "A customer adds 30 units of Product A on Tuesday." },
    { id: "mx", name: "Product mix change", txt: "On Thursday the customer swaps 12 units of A for 12 units of C." },
    { id: "cr", name: "Capacity reduction", txt: "On Friday the weld cell runs at 85 percent speed all day (reduced wire feed after maintenance)." }
  ];
  function disParams(ids, resp) {
    const o = { downs: [], slows: [], scrapWin: [], coMult: [], shortages: [], dem: D.demand.map((x) => x.slice()) };
    ids.forEach((id) => {
      if (id === "bk") o.downs.push({ s: "weld", t0: 720, t1: 720 + (resp && resp.reliab ? 45 : 90) });
      if (id === "ms") o.shortages.push({ p: "C", t0: 1200, t1: 1950 });
      if (id === "qd") o.scrapWin.push({ t0: 1800, t1: 2050, rate: 0.15 });
      if (id === "lc") o.coMult.push({ t0: 1200, t1: 1650, m: 1.8 });
      if (id === "oa") o.slows.push({ s: "form", t0: 2400, t1: 2625, f: 0.7 });
      if (id === "cr") o.slows.push({ s: "weld", t0: 2400, t1: 2850, f: 0.85 });
      if (id === "uo") o.dem[1][0] += 30;
      if (id === "mx") { o.dem[3][0] -= 12; o.dem[3][2] += 12; }
    });
    return o;
  }

  /* ----- difficulty ----- */
  const DIFF = {
    beginner: { name: "Beginner", co: 0.6, tv: 0, scrap: 0, hints: true, downs: [], short: [], note: "Changeovers are 40 percent shorter, no random variation, no background disruptions, hints are shown." },
    intermediate: { name: "Intermediate", co: 1, tv: 0, scrap: 0, hints: false, downs: [], short: [], note: "Baseline changeovers, product-specific times, limited hints." },
    advanced: { name: "Advanced", co: 1, tv: 0.08, scrap: 0.01, hints: false, downs: [{ s: "weld", t0: 1350, t1: 1395 }, { s: "form", t0: 2130, t1: 2160 }], short: [{ p: "C", t0: 1800, t1: 1920 }], note: "Processing times vary 8 percent from unit to unit, 1 percent scrap, two unplanned stops and a short material delay on Product C, minimal guidance." }
  };
  A.DIFF = DIFF; A.scenario = scenario; A.DIS = DIS; A.SCN = SCN;

  /* ----- engine input for each round ----- */
  function baseP(extra) {
    const S = A.S, d = DIFF[S.diff];
    return Object.assign({ seed: 7, wipCap: S.wipCap, coFactor: d.co, timeVar: d.tv, scrap: d.scrap, downs: d.downs.slice(), shortages: d.short.slice(), pickups: 3 }, extra || {});
  }
  const levelQty = (r) => [r, r, r, r, r];
  const otArr = (m) => [m, m, m, m, m];
  function pitchOf(N) { return D.takt * N; }
  A.pitchOf = pitchOf;
  function boxCols(c) { const n = Math.ceil(96 / c.N); const a = (c.cols || []).slice(0, n); while (a.length < n) a.push(null); return a; }
  A.boxCols = boxCols;
  // returns {kind, params, extra}
  A.build = function (n, o) {
    o = o || {}; const S = A.S, c = S.cfg[n];
    if (n === 1) return { kind: "push", p: baseP({ entries: P.batch(c.batch), open: [0, 0, 0] }) };
    if (n === 2) return { kind: "push", p: baseP({ entries: P.orders(D.demand, c.rule, 7), open: [0, 0, 0], ot: otArr(c.ot) }) };
    if (n === 3) return { kind: "push", p: baseP({ entries: P.volume(c.perDay || levelQty(c.rate), c.paced), open: c.open.slice(), ot: otArr(c.ot) }) };
    if (n === 4) return { kind: "push", p: baseP({ entries: P.pattern(c.perDay || levelQty(c.rate), c.pattern, c.q, c.paced), open: c.open.slice(), ot: otArr(c.ot) }) };
    if (n === 5) return { kind: "push", p: baseP({ entries: P.box(boxCols(c), c.N, c.atPitch, pitchOf(c.N)), open: c.open.slice(), ot: otArr(c.ot) }) };
    if (n === 6 || n === 7 || n === 10) {
      const scn = n === 6 ? scenario(c.scn) : n === 7 ? { demand: A.disDemand(c), forecast: D.demand.map((x) => x.slice()) } : scenario(c.scn);
      let ex = {};
      if (n === 7 && !o.noDis) { const dp = disParams(c.dis, c.resp); ex = { downs: dp.downs, slows: dp.slows, scrapWin: dp.scrapWin, coMult: dp.coMult, shortages: dp.shortages }; }
      if (n === 10 && !o.noDis && c.dis && c.dis.length) { const dp = disParams(c.dis, null); ex = { downs: dp.downs, slows: dp.slows, scrapWin: dp.scrapWin, coMult: dp.coMult, shortages: dp.shortages }; if (c.dis.indexOf("uo") >= 0 || c.dis.indexOf("mx") >= 0) scn.demand = A.disDemand(c, scn.demand); }
      const resp = n === 7 ? c.resp : {}, cof = (resp.quick ? 0.75 : 1);
      const pp = baseP(Object.assign({ demand: scn.demand, forecast: scn.forecast, open: c.open.slice(), ot: otArr(c.otMax), lookahead: !!resp.lookahead || n === 10 }, ex));
      pp.coFactor = pp.coFactor * cof;
      const od = n === 10 && c.plan !== "rolling";
      if (od) {
        const q = otArr(0);
        pp.entries = c.plan === "batch" ? P.batch(c.batch) : c.plan === "mixed" ? P.orders(scn.demand, "arrival", 7) : c.plan === "volume" ? P.volume(levelQty(c.rate)) : P.box(boxCols(c), c.N, c.atPitch, pitchOf(c.N));
        if (c.plan === "pattern") pp.entries = P.pattern(levelQty(c.rate), c.pattern, c.q);
      } else {
        pp.planner = P.rolling({ N: c.N, H: c.H, buffer: c.buffer, otMax: c.otMax, pattern: c.pattern, atPitch: c.atPitch, coFactor: pp.coFactor / (DIFF[S.diff].co || 1) });
      }
      return { kind: "push", p: pp };
    }
    if (n === 8) {
      const f = HJ.smedFactor(c.smedIds || []), qq = c.q;
      const mk = (fac) => baseP({ entries: P.pattern(levelQty(96), c.pattern, qq), open: c.open.slice(), ot: otArr(0), coFactor: DIFF[S.diff].co * fac });
      return { kind: "push", p: o.long ? mk(1) : mk(f), alt: o.long ? null : mk(1) };
    }
    if (n === 9) {
      const pull = { Q: c.Q.slice(), K: c.K.slice(), W: c.W, lag: c.lag, limit: c.limit ? c.limit.slice() : null, pattern: ["A", "B", "A", "C", "B", "A"], pitch: c.pitch || null };
      return { kind: "pull", p: baseP({ pull, ot: otArr(c.ot) }) };
    }
  };
  A.disDemand = function (c, from) { const dp = disParams(c.dis, null); return from ? mergeDem(from, dp.dem) : dp.dem; };
  function mergeDem(base, withDis) { const out = base.map((x) => x.slice()); for (let d = 0; d < 5; d++) for (let p = 0; p < 3; p++) out[d][p] += withDis[d][p] - D.demand[d][p]; return out; }
  A.runN = function (n, o) { const b = A.build(n, o); return b.kind === "pull" ? HJ.runPull(b.p) : HJ.run(b.p); };

  /* ----- text blocks ----- */
  const demandTable = () => '<table class="hj-tab"><thead><tr><th></th>' + DAYS.map((d) => "<th>" + d + "</th>").join("") + "<th>Week</th></tr></thead><tbody>" +
    [0, 1, 2, 3, 4].map((p) => "").join("") +
    ["A", "B", "C"].map((nm, p) => "<tr><th>" + chip(p) + " " + D.short[nm] + "</th>" + D.demand.map((d) => "<td>" + d[p] + "</td>").join("") + "<td><b>" + D.weekly[nm] + "</b></td></tr>").join("") +
    "<tr><th>Total</th>" + D.demand.map((d) => "<td>" + (d[0] + d[1] + d[2]) + "</td>").join("") + "<td><b>480</b></td></tr></tbody></table>";
  const timesTable = () => '<table class="hj-tab"><thead><tr><th>Min per unit</th><th>' + chip(0) + "</th><th>" + chip(1) + "</th><th>" + chip(2) + "</th></tr></thead><tbody>" +
    D.stations.slice(1, 6).map((s, i) => { const k = HJ.WORK[i]; return "<tr><th>" + s.name + "</th>" + D.proc[k].map((v) => "<td>" + v.toFixed(1) + "</td>").join("") + "</tr>"; }).join("") +
    '<tr><th>Welding, one week of work</th><td colspan="3">240 × 3.4 + 160 × 4.0 + 80 × 5.2 = 1,872 of 2,250 min</td></tr></tbody></table>';
  const coTable = () => '<table class="hj-tab"><thead><tr><th>Changeover, min</th><th>A to B</th><th>To or from C</th></tr></thead><tbody>' + ["cut", "form", "weld", "insp", "pack"].map((k, i) => "<tr><th>" + D.stations[i + 1].name + "</th><td>" + D.co[k].ab + "</td><td>" + D.co[k].c + "</td></tr>").join("") + "</tbody></table>";
  const illus = '<p class="hj-ill">All numbers in this game are illustrative. They are consistent with each other but they are not from a real plant.</p>';

  /* ----- feedback helpers ----- */
  const prodShare = (m, key) => [0, 1, 2].map((p) => 0);
  function lateByProd(res) { const out = [0, 0, 0], due = [0, 0, 0]; res.ev.forEach((e) => { for (let p = 0; p < 3; p++) { out[p] += e.ontime[p]; due[p] += e.due[p]; } }); return [0, 1, 2].map((p) => (due[p] ? out[p] / due[p] : 1)); }
  A.lateByProd = lateByProd;
  function stk(res) { const m = res.m, fg = res.days.map((d) => d.fg[0] + d.fg[1] + d.fg[2]); return { peak: m.fgPeak, avg: m.fgAvg, end: m.fgTotal, bl: res.days.map((d) => d.bl[0] + d.bl[1] + d.bl[2]) }; }
  const weldCo = (m) => m.co.weld.n + " changeovers, " + f0(m.co.weld.t) + " min";
  function worstQueue(res) { // station with the longest average queue is approximated by the bottleneck; also report the peak WIP
    return res.m.bottleneck; }
  const SN = { cut: "Cutting", form: "Forming", weld: "Welding", insp: "Inspection", pack: "Packaging" };
  A.SN = SN;
  function feasText(res) {
    const f = HJ.feasibility(res); if (f.ok) return ""; const i = f.issues[0];
    return " The plan is not feasible: by " + DAYS[i.d] + " the " + SN[i.s].toLowerCase() + " station needs " + f0(i.need) + " minutes of work and changeovers and has " + f0(i.have) + ".";
  }

  /* ----- the rounds ----- */
  const R = (A.ROUNDS = {});

  R[1] = {
    no: 1, title: "Traditional batch production", mode: "Batch", mission: "Run the plant in large batches: all of Product A, then all of Product B, then all of Product C.",
    steps: [
      { t: "read", h: "The plant and the week", html: () => "<p>You are the production planning and operational excellence manager of a steel components plant. One line makes three products on shared equipment: a small part A, a medium part B and a large part C. Customers collect at three set times a day and the plant works one 8-hour shift, five days a week, with a 30-minute unpaid break.</p>" + demandTable() + "<p class=\"hj-small\">Net time is 450 min per day, 2,250 per week. Customer pickups are at 2.5, 5 and 7.5 hours into each shift.</p>" + illus },
      { t: "read", h: "How the line works", html: () => "<p>Product moves through cutting, forming, welding, inspection and packaging, then into the finished goods warehouse. Each station has one machine. Changing from one product to another stops the machine.</p>" + timesTable() + coTable() + "<p class=\"hj-small\">Welding is the pacing station: it has the longest processing time. Orders are shipped from the warehouse only. The simulation never ships stock that does not exist, and an order that cannot be filled becomes a back order.</p>" },
      { t: "calc", id: "takt", h: "Calculate takt time", q: "Net available time is 450 minutes a day. Average daily demand is 480 ÷ 5 = 96 units. What is the overall takt time?", ans: 450 / 96, tol: 0.03, unit: "min per unit", exp: "Takt time = net available time ÷ customer demand = 450 ÷ 96 = 4.6875 min per unit. It is the pace the customer asks for. It is not a promise that the plant can do it: that depends on the processing times, the changeovers, breakdowns and quality, which is why the game keeps them separate." },
      { t: "set", h: "Choose the batch size", ctl: [seg("batch", "Batch size (units per run)", [240, 120, 80, 60, 40], "At 240 the plant makes all of Product A first (240 units), then all of B (160 units), then all of C (80). Smaller batches repeat A, B, C in turn.")], adv: [rng("wipCap", "Units allowed on the line at once", 12, 60, 2, "", "Release limit. A higher limit lets the line start more work than the bottleneck can finish."), seg("ot", "Overtime per day", [0], "Not used in this round.")], hint: "Hint: try the default first, then try 60. Notice what the customer gets by Wednesday." },
      { t: "predict", id: "wait", h: "Predict before you run", q: "The plant runs A, then B, then C in these batches. Which product will customers wait for the longest this week?", opts: ["A", "B", "C"], correct: (res) => { const s = A.lateByProd(res); return "ABC"[s.indexOf(Math.min(...s))]; } },
      { t: "run" }, { t: "review" }
    ],
    review(res, sc, o) {
      const m = res.m, s = stk(res), lp = A.lateByProd(res), c = A.S.cfg[1], w = lp.indexOf(Math.min(...lp));
      return {
        attempt: "You ran the plant in batches of " + c.batch + " units, in the order A, B, C, with no opening stock.",
        happened: "The line finished all 480 units but only " + pc(m.service) + " of customer demand left on time. Finished goods stock averaged " + f0(m.fgAvg) + " units and peaked at " + f0(m.fgPeak) + ". Product " + "ABC"[w] + " was served on time only " + pc(lp[w]) + " of the time.",
        why: "Each product is built only while its batch runs. While the line makes A, nobody is making B or C, so customers who need B or C find an empty shelf. A is built long before it is needed, so it sits. The line was never short of capacity (the weld cell was " + pc(m.bottleneckUtil) + " loaded); it was building the wrong thing at the wrong time.",
        principle: "Batch production maximises the machine's convenience, not the customer's. It needs the fewest changeovers (" + weldCo(m) + " at the weld cell) but the demand pattern it creates is lumpy: a big workload on one product, then none.",
        tradeoffs: "Large batches protect against changeover loss and make a simple schedule. They cost inventory, long lead times (" + f0(m.lead) + " min from release to packed) and late delivery on the products that wait.",
        improve: "Try batch 60 and compare: more changeovers, less stock, but service is still poor because each product still waits for its turn. The fix is not only smaller batches. The schedule has to repeat every product often.",
        real: "A plant that builds a month's quantity of one part at a time looks efficient on a machine report, and has warehouse space full of the wrong parts and expediting for the right ones.",
        qa: [
          { q: "What happened to inventory?", a: "Finished goods averaged " + f0(m.fgAvg) + " units and peaked at " + f0(m.fgPeak) + ". Work in process on the line averaged " + f1(m.wipAvg) + " units." },
          { q: "Which products were unavailable?", a: "Product " + "ABC"[w] + " had the worst on-time share (" + pc(lp[w]) + "). Shares: A " + pc(lp[0]) + ", B " + pc(lp[1]) + ", C " + pc(lp[2]) + "." },
          { q: "Where did queues accumulate?", a: "At the " + SN[m.bottleneck].toLowerCase() + " station, the most heavily loaded (" + pc(m.bottleneckUtil) + "). Up to " + f0(m.wipPeak) + " units were on the line at once." },
          { q: "What happened to delivery performance?", a: pc(m.service) + " on time, " + pc(m.fillRate) + " of demand shipped by Friday, " + f0(m.backlogTotal) + " units still owed at the end." },
          { q: "What tradeoffs did large batches create?", a: "Few changeovers (" + m.coCount + " across the line) against high stock, long lead time and uneven service." }
        ],
        calc: "Step by step: weekly weld work = 240 × 3.4 + 160 × 4.0 + 80 × 5.2 = 1,872 min. Available = 5 × 450 = 2,250 min. Utilisation before changeovers = 1,872 ÷ 2,250 = 83 percent."
      };
    }
  };

  R[2] = {
    no: 2, title: "Mixed-model production without leveling", mode: "Mixed-model", mission: "Make all three products on the same line, building each day's orders as they arrive.",
    steps: [
      { t: "read", h: "Orders arrive unevenly", html: () => "<p>Now the plant builds to the customer's orders. Orders come in lots of 4 to 12 units, at different times of day, for any of the three products. The plan is simply to build what arrived.</p><p><b>Mixed-model production does not mean leveled production.</b> A plant can make many products on one line and still have wild swings in volume (140 units on Monday, 60 on Thursday) and in what is being built.</p>" + demandTable() + "<p class=\"hj-small\">The simulation uses the same demand as Round 1, so you can compare the two honestly.</p>" },
      { t: "set", h: "Choose how to build the orders", ctl: [seg("rule", "Sequence rule", [["arrival", "In the order they arrive"], ["group", "Grouped by product each day"]], "Arrival order follows the customer. Grouping reduces changeovers but makes some customers wait until later in the day."), seg("ot", "Overtime available each day (min)", [0, 30, 60, 90, 120], "Monday needs about 546 minutes of welding. A shift has 450. Overtime costs 1.5 times the line rate.")], adv: [rng("wipCap", "Units allowed on the line at once", 12, 60, 2, "", "")], hint: "Hint: look at Monday. A plan that needs more minutes than the day has cannot be finished that day." },
      { t: "predict", id: "co", h: "Predict before you run", q: "Compared with Round 1 (batches), will the total number of changeovers go up or down?", opts: ["Up", "Down", "About the same"], correct: (res) => { const b = A.base1(); return res.m.coCount > b.m.coCount * 1.15 ? "Up" : res.m.coCount < b.m.coCount * 0.85 ? "Down" : "About the same"; } },
      { t: "run" }, { t: "review" }
    ],
    review(res, sc) {
      const m = res.m, c = A.S.cfg[2], b = A.base1(), f = HJ.feasibility(res);
      return {
        attempt: "You built each day's orders " + (c.rule === "arrival" ? "in the order they arrived" : "grouped by product") + (c.ot ? ", with up to " + c.ot + " minutes of overtime a day." : ", with no overtime."),
        happened: "The line made " + f0(m.good) + " good units with " + m.coCount + " changeovers (Round 1: " + b.m.coCount + "). On-time delivery was " + pc(m.service) + ". The daily output swung between " + Math.min(...m.dailyOut) + " and " + Math.max(...m.dailyOut) + " units." + feasText(res),
        why: "Orders are lumpy by size, product and time. Building them as they come means a changeover whenever the product changes, and a Monday that asks for 140 units from a line that can finish about " + f0(450 / 3.9) + " (before changeovers).",
        principle: "Mixed-model production is the ability to make a mix on one line. Heijunka is the discipline of smoothing the volume and the mix so the line sees the same work each day. You have the first without the second.",
        tradeoffs: "Building to orders keeps stock low (" + f0(m.fgAvg) + " units on average) but it moves the problem into changeovers (" + f0(m.coTime) + " minutes of stopped machines across the line) and into overtime and late shipments when a big day arrives.",
        improve: "Try grouping by product, or add overtime on Monday, and watch what each one costs. Then move on: the next round levels the volume.",
        real: "This is the plant that feels busy every day, runs overtime on Monday and Tuesday, and has nothing to do on Thursday afternoon.",
        calc: "Step by step: Monday demand 140 units. Weld work = 70 × 3.4 + 47 × 4.0 + 23 × 5.2 = 546 min against 450 min of shift. That is " + pc(546 / 450) + " of the day before a single changeover."
      };
    }
  };

  R[3] = {
    no: 3, title: "Heijunka volume leveling", mode: "Volume leveling", mission: "Build the same quantity every day, even though customer demand changes every day.",
    steps: [
      { t: "read", h: "Level the volume", html: () => "<p>Demand is 140, 80, 110, 60 and 90. Average demand is 96 units a day. If the plant builds 96 every day, the workload is the same every day and the crew can settle into a rhythm. But customers still ask for 140 on Monday.</p><p>That gap has to be covered by something. You cannot ship stock you do not have: anything the plant cannot ship is a back order, and back orders are late orders.</p><p class=\"hj-small\">In this round the plant builds each day's quantity product by product (all the A, then B, then C). That is volume leveling without mix leveling.</p>" },
      { t: "calc", id: "avg", h: "Calculate the daily rate", q: "Weekly demand is 480 units over 5 days. What daily quantity do you need to level to?", ans: 96, tol: 0.5, unit: "units per day", exp: "480 ÷ 5 = 96 units per day. At 3 units of A to 2 of B to 1 of C, that is 48 A, 32 B and 16 C each day." },
      { t: "calc", id: "gap", h: "Calculate the buffer you need", q: "If you build 96 a day and start with no stock, how many units short are you at the worst point of the week? (Compare running totals: demand 140, 220, 330, 390, 480 against production 96, 192, 288, 384, 480.)", ans: 44, tol: 0.5, unit: "units", exp: "The gaps are 44 (Mon), 28 (Tue), 42 (Wed), 6 (Thu), 0 (Fri). The worst is 44 units on Monday. As 22 A, 15 B and 7 C, that is the opening stock that covers Monday's extra demand." },
      { t: "set", h: "Set the daily quantity and opening stock", ctl: [rng("rate", "Units built each day", 60, 120, 6, "units", "The plant can only finish so much in 450 minutes."), rng("open.0", "Opening stock, Product A", 0, 60, 1, "units", ""), rng("open.1", "Opening stock, Product B", 0, 60, 1, "units", ""), rng("open.2", "Opening stock, Product C", 0, 40, 1, "units", "")], adv: [seg("ot", "Overtime available each day (min)", [0, 30, 60, 90], ""), seg("paced", "Release to the line", [[false, "Start of day"], [true, "Spread over the shift"]], "Spreading the release cuts the work waiting on the line."), rng("wipCap", "Units allowed on the line at once", 12, 60, 2, "", "")], hint: "Hint: 96 units a day and 22, 15 and 7 units of opening stock cover the gap you calculated." },
      { t: "predict", id: "lvl", h: "Predict before you run", q: "With your settings and building one product after another in each day, will every customer pickup be filled on time?", opts: ["Yes", "No"], correct: (res) => (res.m.service >= 0.95 ? "Yes" : "No") },
      { t: "run" }, { t: "review" }
    ],
    review(res, sc) {
      const m = res.m, c = A.S.cfg[3], tot = c.open[0] + c.open[1] + c.open[2];
      return {
        attempt: "You built " + c.rate + " units every day with " + tot + " units of opening stock (" + c.open.join(", ") + ").",
        happened: "Daily output varied by " + f1(m.volCV * 100) + " percent (Round 1: about 40). On-time delivery was " + pc(m.service) + " and " + f0(m.backlogTotal) + " units were still owed on Friday. Average finished stock was " + f0(m.fgAvg) + " units." + feasText(res),
        why: "Volume leveling moves the variation out of the factory and into the finished goods buffer. Monday's 140 is served from stock and from the day's output; the buffer is refilled on Thursday, when demand is low. Building product by product inside the day still leaves some pickups short, because the product built last is not on the shelf until late.",
        principle: "Volume leveling means the same total quantity per period. It does not by itself level the mix, and it does not create capacity: the leveled rate has to fit inside what the line can really do.",
        tradeoffs: "A bigger buffer gives better service and costs inventory. Too small a buffer and Monday is short. Raise the rate and you might need overtime or fail to finish.",
        improve: sc.parts.demand < 24 ? "Some pickups were still short. The cause is not the volume now. It is that A, B and C are built one after the other inside each day. The next round levels the mix." : "Service is good. See what the buffer costs and whether a smaller one still works.",
        real: "A supplier that builds the same quantity every day, and ships to a monthly or weekly call-off, is doing exactly this. The buffer is the price.",
        calc: "Step by step: cumulative demand 140, 220, 330, 390, 480. Cumulative production at 96 a day: 96, 192, 288, 384, 480. Largest shortfall = 44 on Monday. Buffer needed ≥ 44."
      };
    }
  };

  R[4] = {
    no: 4, title: "Heijunka product mix leveling", mode: "Mix leveling", mission: "Build a short repeating pattern of products so every product is made every day, in proportion to demand.",
    steps: [
      { t: "read", h: "Level the mix", html: () => "<p>Product mix is 50 percent A, 33.3 percent B and 16.7 percent C. That is 3 : 2 : 1. A six-unit repeating pattern that respects this could be <b>A - B - A - C - B - A</b>. It is one possible pattern, not the only valid one: A - B - A - B - C - A is equally balanced.</p><p>Every time the product changes, a machine stops. Frequent product changes help the customer and hurt the machine. Whether the pattern works depends on how long the changeovers are.</p>" + coTable() },
      { t: "calc", id: "mixB", h: "Calculate the mix", q: "In a six-unit pattern that matches demand (A 50 percent, B 33.3 percent, C 16.7 percent), how many units of Product B are there?", ans: 2, tol: 0.1, unit: "units of B", exp: "6 × 33.3 percent = 2 units of B. A is 6 × 50 percent = 3 and C is 6 × 16.7 percent = 1." },
      { t: "set", h: "Build your pattern", ctl: [{ type: "pattern", k: "pattern", label: "Six slots, repeated through the day (tap a slot to change its product, or drag a card into it)" }, seg("q", "Units in each slot", [1, 2, 4, 8, 16], "A slot of 16 units is a coarse pattern with few changeovers. A slot of 1 changes product on every unit."), rng("rate", "Units built each day", 60, 120, 6, "units", "")], adv: [rng("open.0", "Opening stock, Product A", 0, 60, 1, "units", ""), rng("open.1", "Opening stock, Product B", 0, 60, 1, "units", ""), rng("open.2", "Opening stock, Product C", 0, 40, 1, "units", ""), seg("ot", "Overtime available each day (min)", [0, 30, 60, 90], ""), seg("paced", "Release to the line", [[false, "Start of day"], [true, "Spread over the shift"]], ""), rng("wipCap", "Units allowed on the line at once", 12, 60, 2, "", "")], hint: "Hint: try A - B - A - C - B - A with 16 units per slot first, then try 4 and read the check under the board." },
      { t: "predict", id: "keep", h: "Predict before you run", q: "With these changeover times, will the line keep up with demand using your pattern?", opts: ["Yes", "No"], correct: (res) => (HJ.feasibility(res).ok && res.m.service >= 0.9 ? "Yes" : "No") },
      { t: "run" }, { t: "review" }
    ],
    review(res, sc) {
      const m = res.m, c = A.S.cfg[4], f = HJ.feasibility(res), wd = m.co.weld;
      return {
        attempt: "You repeated the pattern " + c.pattern.join(" - ") + " with " + c.q + " unit" + (c.q > 1 ? "s" : "") + " in each slot, " + c.rate + " units a day.",
        happened: "Mix adherence was " + pc(m.mixAdh) + " and on-time delivery " + pc(m.service) + ". The weld cell did " + weldCo(m) + " and ran at " + pc(m.bottleneckUtil) + " of the available time." + feasText(res),
        why: f.ok ? "The pattern gives the customer every product every day, so the buffer of finished goods can be smaller and the pickups are filled. The price is changeovers: each one is time the weld cell does no work." : "Too many changeovers. The weld cell needs " + f0(m.load.weld.reduce((a, x) => a + x, 0)) + " minutes of work and changeovers in the week and has " + f0(m.avail) + ". Smaller slots mean more changes, and each change costs 5 to 7 minutes at the weld cell.",
        principle: "Mix leveling spreads each product across the day instead of building it in one block. It only works when the changeover time is short enough for the pattern chosen. Smaller batches are not rewarded for their own sake.",
        tradeoffs: "Finer slots give better service and less stock. They also use up capacity in changeovers. At some size the line cannot keep up. The right slot size is the smallest one that still fits.",
        improve: f.ok ? "See whether a smaller slot still fits. If it does not, the fix is shorter changeovers: that is Round 8." : "Go back to a larger slot (8 or 16), or shorten the changeovers in Round 8, then return and try again.",
        real: "A paint line or a press line that changes product every few minutes needs quick changeover and standard work. Without them, the first sign is overtime and late orders, not a better mix.",
        calc: "Step by step: with " + c.q + " unit slots there are " + f1(96 / (6 * c.q)) + " pattern cycles a day and about " + f1((96 / (6 * c.q)) * 5) + " weld changeovers. Weld work 374 min a day (A 48 × 3.4, B 32 × 4.0, C 16 × 5.2) plus changeovers must fit into 450 min."
      };
    }
  };

  R[5] = {
    no: 5, title: "Heijunka box simulator", mode: "Heijunka box", mission: "Build the Heijunka box and let it release the work to the line, one card per pitch.",
    steps: [
      { t: "read", h: "What the box does", html: () => "<p>A Heijunka box has a row for each product and a column for each pitch, a fixed interval of time. A card in a cell means: build this pack-out quantity of this product in this interval. A person takes the card for the current pitch and releases it to the line. The box controls what the line makes and when.</p><p><b>Takt time</b> = net available time ÷ customer demand = 450 ÷ 96 = 4.6875 min per unit.<br><b>Pitch</b> = takt time × pack-out quantity.</p><p class=\"hj-small\">Pitch is a pacing interval. It assumes every unit takes about one takt. Our products do not: a C unit needs 5.2 minutes at the weld cell and an A unit 3.4. A card of 16 C takes longer to weld than a card of 16 A, so a single pitch formula is a rhythm, not a promise. The box checker below shows the work content of each card against the pitch.</p>" },
      { t: "calc", id: "pitch", h: "Calculate the pitch", q: "A pack-out of 8 units. Takt time is 4.6875 min per unit. What is the pitch in minutes?", ans: 37.5, tol: 0.2, unit: "min", exp: "Pitch = 4.6875 × 8 = 37.5 min. A 450 minute shift then holds 450 ÷ 37.5 = 12 pitches, so 12 cards a day: 6 of A, 4 of B, 2 of C." },
      { t: "set", h: "Build the box", ctl: [seg("N", "Pack-out: units on each card", [16, 12, 8, 6, 4], "Smaller cards mean more pitches in the day and more changeovers. 12 does not divide the daily need of B (32) or C (16).")], box: true, adv: [seg("atPitch", "Release", [[true, "One card each pitch"], [false, "All cards at start of day"]], "The box paces the line when cards go out one per pitch."), rng("open.0", "Opening stock, Product A", 0, 60, 1, "units", ""), rng("open.1", "Opening stock, Product B", 0, 60, 1, "units", ""), rng("open.2", "Opening stock, Product C", 0, 40, 1, "units", ""), seg("ot", "Overtime available each day (min)", [0, 30, 60], ""), rng("wipCap", "Units allowed on the line at once", 12, 60, 2, "", "")], hint: "Hint: use Fill 3:2:1 to see one way to fill the box, then move cards to change the sequence." },
      { t: "run" }, { t: "review" }
    ],
    review(res, sc) {
      const m = res.m, c = A.S.cfg[5], n = boxCols(c), used = n.filter(Boolean).length, cnt = [0, 0, 0]; n.forEach((x) => { if (x) cnt["ABC".indexOf(x)]++; });
      const need = [48, 32, 16], got = cnt.map((k) => k * c.N);
      return {
        attempt: "You built a box with " + c.N + " units on each card, " + used + " cards in " + n.length + " pitches of " + f1(pitchOf(c.N)) + " minutes (A " + got[0] + ", B " + got[1] + ", C " + got[2] + " units a day against 48, 32 and 16 needed).",
        happened: "On-time delivery was " + pc(m.service) + ", mix adherence " + pc(m.mixAdh) + ", average work on the line " + f1(m.wipAvg) + " units and lead time " + f0(m.lead) + " minutes. The weld cell ran at " + pc(m.bottleneckUtil) + "." + feasText(res),
        why: "Cards go out one per pitch, so work enters the line at a steady rate instead of all at the start of the day. That keeps the queues short and the lead time short. Where the cards for a product do not add up to what the customer needs, the missing product runs late.",
        principle: "The Heijunka box is the scheduling tool of leveled production: it is how the pattern becomes a daily routine, and it makes the plan visible. Moving a card in the box changes what the line builds and when. Nothing else in the plant has to be re-planned.",
        tradeoffs: "Smaller cards give a finer mix and more changeovers. A pitch shorter than the work in a card means the line falls behind its box and the next card waits.",
        improve: got.some((g, i) => g !== need[i]) ? "Your cards do not add up to the daily need. Check the counts under the box: 48 A, 32 B, 16 C." : "Try a smaller pack-out and read the changeover count. See where the box stops fitting the line.",
        real: "In a real plant the box hangs on a wall near the pacemaker process. A material handler takes the cards one pitch at a time and the team leader sees at a glance whether the line is ahead or behind.",
        calc: "Step by step: pitch = " + f1(D.takt) + " × " + c.N + " = " + f1(pitchOf(c.N)) + " min. Pitches per shift = 450 ÷ " + f1(pitchOf(c.N)) + " = " + f1(450 / pitchOf(c.N)) + ". Weld work in a card of C = " + c.N + " × 5.2 = " + f0(c.N * 5.2) + " min, A = " + f0(c.N * 3.4) + " min."
      };
    }
  };

  R[6] = {
    no: 6, title: "Variable customer demand", mode: "Variable demand", mission: "Hold production steady while demand moves around, using a rule that re-plans every morning.",
    steps: [
      { t: "read", h: "Demand will not follow the forecast", html: () => "<p>The plan was made on the forecast: 480 units, 96 a day. Reality brings spikes, drops, urgent orders and shifts in mix. Each morning the planner looks at stock, back orders and the next few days, and sets the day's quantity so that production stays level over a <b>leveling horizon</b>.</p><p>A short horizon follows demand closely and passes the variation to the plant. A long horizon keeps the plant steady and puts the variation on stock and on late orders. Not every spike can be absorbed: the plant has a ceiling, and overtime has a cost.</p>" },
      { t: "set", h: "Choose the week and the rule", ctl: [{ type: "select", k: "scn", label: "Customer demand this week", opts: SCN }, seg("H", "Leveling horizon (days)", [1, 2, 3, 5], "How many days ahead the rule spreads demand over. 1 follows each day."), rng("buffer", "Stock to keep at the end of the horizon", 0, 120, 6, "units", "")], adv: [seg("N", "Pack-out: units on each card", [16, 8, 4], ""), seg("otMax", "Overtime available each day (min)", [0, 30, 60, 90], "Overtime lets the rule build more than a shift allows."), { type: "pattern", k: "pattern", label: "Pattern (cards repeat in this order)" }, rng("open.0", "Opening stock, Product A", 0, 60, 1, "units", ""), rng("open.1", "Opening stock, Product B", 0, 60, 1, "units", ""), rng("open.2", "Opening stock, Product C", 0, 40, 1, "units", ""), rng("wipCap", "Units allowed on the line at once", 12, 60, 2, "", "")], hint: "Hint: a long horizon keeps output steady and answers a surprise slowly. A short one answers at once and passes the swing to the line. Run it both ways." },
      { t: "predict", id: "spike", h: "Predict before you run", q: "With your settings, will every customer pickup be filled on time this week?", opts: ["Yes", "No"], correct: (res) => (res.m.service >= 0.95 ? "Yes" : "No") },
      { t: "run" }, { t: "review" }
    ],
    review(res, sc) {
      const m = res.m, c = A.S.cfg[6], out = m.dailyOut, a1 = A.alt(6, (x) => { x.H = 1; }), a5 = A.alt(6, (x) => { x.H = 5; });
      return {
        attempt: "Scenario: " + (SCN.find((x) => x[0] === c.scn) || [0, c.scn])[1] + ". Horizon " + c.H + " day" + (c.H > 1 ? "s" : "") + ", end stock " + c.buffer + ", up to " + c.otMax + " minutes overtime a day.",
        happened: "Daily output was " + out.join(", ") + " (variation " + f1(m.volCV * 100) + " percent). On-time delivery " + pc(m.service) + ", " + f0(m.backlogTotal) + " units owed on Friday, overtime " + f0(m.otUsed) + " min." + feasText(res),
        why: "The rule spreads each day's extra demand over the next " + c.H + " day" + (c.H > 1 ? "s" : "") + ". The same week with a horizon of 1 day gives " + pc(a1.m.service) + " on time and daily output " + a1.m.dailyOut.join(", ") + " (variation " + f1(a1.m.volCV * 100) + " percent, overtime " + f0(a1.m.otUsed) + " min). With 5 days it gives " + pc(a5.m.service) + ", output " + a5.m.dailyOut.join(", ") + " (variation " + f1(a5.m.volCV * 100) + " percent, overtime " + f0(a5.m.otUsed) + " min). A spike nobody forecast reaches the plant on the day it arrives. A long horizon spreads it thinly and responds later, a short one responds at once and passes the swing to the line.",
        principle: "Leveling does not remove variation. It decides where the variation goes: into stock, into lead time or into overtime. A leveled plant chooses on purpose.",
        tradeoffs: "A longer horizon steadies the line and delays the response. A bigger stock helps service and costs money. Overtime protects delivery and costs 1.5 times the line rate.",
        improve: m.service < 0.9 ? "Service fell short. Try a longer horizon with more end stock, or allow overtime for the day of the spike." : "Compare with a horizon of 1 and see how much variation the plant has to absorb.",
        real: "The same logic sits behind leveled build plans at assemblers: a fixed daily rate with a frozen window, a supermarket as the shock absorber, and a rule for when to release extra capacity.",
        calc: "Step by step: each morning, quantity = (back orders + demand over the horizon − stock + end stock) ÷ days in the horizon, capped at what the shift and the overtime allowance can build."
      };
    }
  };

  R[7] = {
    no: 7, title: "Operational disruptions", mode: "Disruptions", mission: "Keep production feasible when things go wrong, and decide how to respond. Safety and quality are never traded.",
    steps: [
      { t: "read", h: "A week with trouble", html: () => "<p>Real weeks do not follow the plan. Choose which disruptions to include, then decide how the plant responds. The same plan runs twice, with and without the disruptions, so you can see what each one cost.</p><ul class=\"hj-list\">" + DIS.map((d) => "<li><b>" + d.name + ".</b> " + d.txt + "</li>").join("") + "</ul><p class=\"hj-small\">Quality checks and guards are not options. The game will not let you bypass inspection or run equipment with a fault to catch up.</p>" },
      { t: "set", h: "Choose the disruptions", ctl: [{ type: "multi", k: "dis", label: "Disruptions in this week", opts: DIS.map((d) => [d.id, d.name, d.txt]) }], hint: "Hint: start with the three that are selected." },
      { t: "set", h: "Choose your response", ctl: [seg("H", "Adjust the schedule: leveling horizon (days)", [1, 2, 3, 5], "A longer horizon spreads lost output over more days."), seg("resp.lookahead", "Reprioritise: build what material allows", [[false, "Wait for the blocked product"], [true, "Build something else meanwhile"]], "Without this, the line waits for the material."), seg("otMax", "Authorize overtime each day (min)", [0, 30, 60, 90], ""), rng("buffer", "Modify replenishment: end stock", 0, 120, 6, "units", ""), seg("resp.reliab", "Address equipment reliability ($1,800, illustrative)", [[false, "No"], [true, "Yes"]], "Halves the length of the breakdown."), seg("resp.quick", "Improve changeover performance ($1,200, illustrative)", [[false, "No"], [true, "Yes"]], "Takes 25 percent off every changeover.")], unsafe: true, hint: "Hint: use finished goods first. Raise the stock if the disruption hits a product with no buffer." },
      { t: "predict", id: "cope", h: "Predict before you run", q: "With your response, will the plant stay above 90 percent on-time delivery?", opts: ["Yes", "No"], correct: (res) => (res.m.service >= 0.9 ? "Yes" : "No") },
      { t: "run" }, { t: "review" }
    ],
    review(res, sc, o) {
      const m = res.m, c = A.S.cfg[7], b = A.disBase(), mb = b.m, extra = (c.resp.reliab ? 1800 : 0) + (c.resp.quick ? 1200 : 0), ids = c.dis.map((id) => DIS.find((d) => d.id === id).name.toLowerCase());
      return {
        attempt: "Disruptions: " + (ids.join(", ") || "none") + ". Response: horizon " + c.H + " day" + (c.H > 1 ? "s" : "") + ", overtime up to " + c.otMax + " min, end stock " + c.buffer + (c.resp.lookahead ? ", build something else while material is short" : "") + (c.resp.reliab ? ", reliability fix" : "") + (c.resp.quick ? ", changeover improvement" : "") + ".",
        happened: "On-time delivery " + pc(m.service) + " (same plan with no disruptions: " + pc(mb.service) + "). Good units " + f0(m.good) + ", scrap " + m.scrap + ", overtime " + f0(m.otUsed) + " min, " + f0(m.backlogTotal) + " units owed on Friday, estimated cost $" + f0(m.cost + extra) + " (without disruptions $" + f0(mb.cost) + ", including $" + f0(extra) + " of fixes).",
        why: "Every disruption removes capacity or adds demand at a point where the plan has no slack. The leveled plan is stable, but a stable plan has no hidden room: where a station was already at " + pc(mb.bottleneckUtil) + ", one lost hour becomes late orders or overtime.",
        principle: "Leveling makes the plan predictable, which is what lets you see a disruption early. It does not make the plant immune to them. Buffers, quick changeovers and reliable equipment are what absorb the shock.",
        tradeoffs: "Overtime and stock are fast and cost money. Reliability and changeover work cost money now and pay back over many weeks (not counted here as a saving). Skipping inspection or running a faulty machine is never an option.",
        improve: m.service < 0.9 ? "Try a longer horizon, more end stock on the product the disruption hits, or overtime on the day after the disruption." : "Try removing one response at a time to see which one carried the week.",
        real: "A plant that plans in a Heijunka box can see a breakdown as 'three cards behind' in minutes, and decide: overtime tonight, move the cards, or ship from stock.",
        calc: "Step by step: lost output = lost minutes ÷ processing time at the affected station. A 90-minute weld stop loses about 90 ÷ 3.9 = 23 units of capacity on a line that has 50 minutes of slack in the day."
      };
    }
  };

  R[8] = {
    no: 8, title: "SMED and Heijunka", mode: "SMED", mission: "Cut changeover time so that smaller slots become feasible.",
    steps: [
      { t: "read", h: "Why changeovers decide how small you can go", html: () => "<p>SMED, single-minute exchange of dies, separates the work of a changeover into <b>internal setup</b> (can only be done with the machine stopped) and <b>external setup</b> (can be done while the machine is still running). It then converts what it can from internal to external, and standardises and simplifies the rest.</p><p>At the weld cell a changeover between A and B takes " + D.co.weld.ab + " minutes and to or from C " + D.co.weld.c + ". About a third of that is preparation (fetching fixtures, wire, gauges) done after the machine has stopped. Lockout and the first-piece check stay: no change here removes them, and each changeover keeps a one minute floor for them.</p>" + coTable() },
      { t: "set", h: "Choose your improvements", ctl: [{ type: "multi", k: "smedIds", label: "SMED improvements (illustrative effects)", opts: [["ext", "Convert internal setup to external", "Stage tools, fixtures and material before the machine stops. Takes 35 percent off the stopped time."], ["std", "Standard changeover sheet and checklist", "One method, one sequence, trained and followed. Takes 20 percent off what is left."], ["quick", "Quick-release clamps and fixtures", "Replace bolts with one-turn clamps. Takes 30 percent off what is left."]] }, seg("q", "Units in each slot", [8, 4, 2], "Smaller slots mean more changeovers. Try 4.")], hint: "Hint: choose all three and a slot of 4, then read the table." },
      { t: "predict", id: "smed", h: "Predict before you run", q: "With the slot size you chose, does shortening the changeovers make the smaller slot feasible?", opts: ["Yes", "No"], correct: (res) => (HJ.feasibility(res).ok ? "Yes" : "No") },
      { t: "run" }, { t: "review" }
    ],
    review(res, sc) {
      const m = res.m, c = A.S.cfg[8], lg = A.runN(8, { long: true }), ml = lg.m, f = HJ.feasibility(res), fl = HJ.feasibility(lg), fac = HJ.smedFactor(c.smedIds || []);
      return {
        attempt: "You applied " + ((c.smedIds || []).length || "no") + " improvement" + ((c.smedIds || []).length === 1 ? "" : "s") + " and ran slots of " + c.q + " units. The changeover time that remains is " + pc(fac) + " of the start (above the one minute floor).",
        happened: "Long changeovers with these small slots: weld cell " + weldCo(ml) + ", bottleneck " + pc(ml.bottleneckUtil) + ", on-time " + pc(ml.service) + (fl.ok ? "." : ", not feasible.") + " Reduced changeovers: " + weldCo(m) + ", bottleneck " + pc(m.bottleneckUtil) + ", on-time " + pc(m.service) + (f.ok ? "." : ", not feasible."),
        why: "The same number of changes now costs less time. Time saved at the weld cell goes back to making product, so the same small slot fits inside the shift.",
        principle: "Setup reduction is what makes mix leveling possible. Without it, a leveled plan needs big slots, big stock, or both.",
        tradeoffs: "SMED takes engineering and training time, and some steps cannot be shortened: lockout, guarding and the first-piece check are never removed. The benefit shows up as capacity and flexibility, not as an automatic saving.",
        improve: f.ok ? "Try slots of 2 and see where it breaks. Not every small slot is worth it." : "Add the improvements you left out, or go back to a larger slot.",
        real: "Quick changeover work usually starts with a video of the changeover and a list of what could be done while the machine runs. The first gain is almost always from preparation done before the stop.",
        calc: "Step by step: remaining time per changeover = 1 min floor + (baseline − 1) × " + f1(fac) + ". Weld A to B: 1 + 4 × " + f1(fac) + " = " + f1(HJ.coTime("weld", 0, 1, fac)) + " min instead of 5."
      };
    }
  };

  R[9] = {
    no: 9, title: "Kanban and Heijunka", mode: "Kanban", mission: "Connect the leveled schedule to pull replenishment: the customer empties a container, a card comes back, the box releases the next batch.",
    steps: [
      { t: "read", h: "From schedule to pull", html: () => "<p>So far the plan came from a forecast. Now the customer pulls from a finished goods supermarket. Each container holds a fixed quantity. When a container is emptied, its kanban card goes back to the Heijunka box. The box releases cards at the pitch, in a leveled order, and the line makes one container to refill the shelf.</p><ul class=\"hj-list\"><li><b>Heijunka</b> levels the volume and mix of what the cards ask for.</li><li><b>Kanban</b> is the signal: a card means a container was used, so make one.</li><li><b>Just-in-time</b> is the aim: make what is needed, when it is needed, in the quantity needed.</li><li><b>Continuous flow</b> is how the work moves through the stations, one unit or one small batch at a time, so the signal turns into product fast.</li><li><b>Standardized work</b> makes the time per container steady, so the pitch can be kept.</li></ul>" },
      { t: "calc", id: "cards", h: "Calculate the number of cards", q: "Product A: 48 units a day on average, containers of 8, a replenishment loop of 150 minutes (return, wait, make, refill) and a 100 percent safety allowance, because demand is uneven. How many kanban cards? (cards = daily need × loop ÷ 450 × (1 + safety) ÷ container)", ans: 4, tol: 0.5, unit: "cards", exp: "48 × (150 ÷ 450) × 2 ÷ 8 = 4 cards. Each card is one container of 8 units in the loop. Round up if the result has a fraction. For B (32 a day) it is 2.7, so 3 cards, and for C (16 a day) 1.3, so 2." },
      { t: "set", h: "Set up the supermarket", ctl: [seg("Q.0", "Container size, Product A (units)", [4, 8, 16], ""), seg("Q.1", "Container size, Product B (units)", [4, 8, 16], ""), seg("Q.2", "Container size, Product C (units)", [4, 8, 16], ""), rng("K.0", "Kanban cards, Product A", 1, 10, 1, "", ""), rng("K.1", "Kanban cards, Product B", 1, 10, 1, "", ""), rng("K.2", "Kanban cards, Product C", 1, 10, 1, "", "")], adv: [seg("W", "Customer withdrawal interval (min)", [30, 60, 90, 150], "How often the customer takes what it needs."), seg("lag", "Card return delay (min)", [0, 15, 30, 60], "Time for the empty container and card to get back to the box."), seg("ot", "Overtime available each day (min)", [0, 30, 60], ""), rng("wipCap", "Units allowed on the line at once", 12, 60, 2, "", "")], kanban: true, hint: "Hint: use the calculation: 4 cards for A, 3 for B, 2 for C. The supermarket starts full." },
      { t: "predict", id: "pull", h: "Predict before you run", q: "With your cards and containers, will the customer find its product on the shelf at least 90 percent of the time?", opts: ["Yes", "No"], correct: (res) => (res.m.service >= 0.9 ? "Yes" : "No") },
      { t: "run" }, { t: "review" }
    ],
    review(res, sc) {
      const m = res.m, c = A.S.cfg[9], tot = [0, 1, 2].map((p) => c.K[p] * c.Q[p]);
      return {
        attempt: "Containers of " + c.Q.join(", ") + " units with " + c.K.join(", ") + " cards, so the supermarket holds " + tot.join(", ") + " units of A, B and C at the start. Customers take stock every " + c.W + " minutes and cards come back after " + c.lag + " minutes.",
        happened: "On-time delivery " + pc(m.service) + ", back orders on Friday " + f0(m.backlogTotal) + ". Finished stock averaged " + f0(m.fgAvg) + " units, lead time " + f0(m.lead) + " min, weld cell " + pc(m.bottleneckUtil) + ". The box released " + (res.pullLog || []).filter((x) => x.type === "release").length + " containers; " + (res.idleSlots || 0) + " pitches had no card to release.",
        why: "A card only goes out when a container has been used, so production follows the customer, not the forecast. Cards limit the stock: no card, no production. If there are too few cards the shelf runs empty before the replenishment arrives. Too many and stock grows without helping service.",
        principle: "Heijunka sets the rhythm and the order, kanban says what to make, and the pull loop limits the stock. Together they form a system: leveled demand on the line, a signal from the customer, and a fixed stock to absorb variation.",
        tradeoffs: "More cards mean better service and more inventory. Bigger containers mean fewer cards and bigger swings. A longer return delay needs more cards for the same service.",
        improve: m.service < 0.9 ? "Look at which product ran dry first and add a card there, or cut the return delay." : "Try taking a card away from each product and see which one the shelf cannot lose.",
        real: "A supermarket by the line with a card per container is the pull loop in a plant. The Heijunka box in front of the pacemaker sets the pitch and the order, and the cards in it are the plant's schedule.",
        calc: "Step by step: cards = daily need × loop time ÷ 450 × (1 + safety) ÷ container. Product A, 48 × 150 ÷ 450 × 2 ÷ 8 = 4. B: 32 × 150 ÷ 450 × 2 ÷ 8 = 2.7, round to 3. C: 1.3, round to 2."
      };
    }
  };

  R[10] = {
    no: 10, title: "Plan your own week", mode: "Free planning", mission: "Choose a strategy, a week and the disruptions, then test, compare and keep the plan you prefer. Nothing is guided here.",
    steps: [
      { t: "read", h: "Everything you learned, in one place", html: () => "<p>This is the advanced environment: three products with high, medium and low volume, shared equipment, product-specific times, changeovers, a weld bottleneck, material and shift limits. Pick a plan type, a week, and optionally disruptions. The simulation respects the capacity of every station and marks infeasible plans.</p><p>Save the runs you like and compare them in the Compare window.</p>" },
      { t: "set", h: "Choose the plan and the week", ctl: [{ type: "select", k: "plan", label: "Plan type", opts: [["batch", "Batch production"], ["mixed", "Mixed-model, in order of arrival"], ["volume", "Volume leveled"], ["pattern", "Volume and mix leveled (pattern)"], ["box", "Heijunka box"], ["rolling", "Daily re-plan (leveling horizon)"]] }, { type: "select", k: "scn", label: "Customer demand this week", opts: SCN }, { type: "multi", k: "dis", label: "Disruptions", opts: DIS.map((d) => [d.id, d.name, d.txt]) }], adv: [seg("batch", "Batch size (batch)", [240, 120, 60], ""), seg("rate", "Units a day (volume, pattern)", [84, 96, 108, 114], ""), { type: "pattern", k: "pattern", label: "Pattern" }, seg("q", "Units per slot (pattern)", [2, 4, 8, 16], ""), seg("N", "Pack-out (box, daily re-plan)", [16, 8, 4], ""), seg("H", "Leveling horizon (daily re-plan)", [1, 2, 3, 5], ""), rng("buffer", "End stock (daily re-plan)", 0, 120, 6, "units", ""), seg("otMax", "Overtime each day (min)", [0, 30, 60, 90], ""), rng("open.0", "Opening stock, Product A", 0, 60, 1, "units", ""), rng("open.1", "Opening stock, Product B", 0, 60, 1, "units", ""), rng("open.2", "Opening stock, Product C", 0, 40, 1, "units", ""), rng("wipCap", "Units allowed on the line at once", 12, 60, 2, "", "")], box10: true },
      { t: "run" }, { t: "review" }
    ],
    review(res, sc) {
      const m = res.m, c = A.S.cfg[10], f = HJ.feasibility(res);
      return {
        attempt: "Plan type: " + c.plan + ", week: " + (SCN.find((x) => x[0] === c.scn) || [0, c.scn])[1] + ", " + c.dis.length + " disruption" + (c.dis.length === 1 ? "" : "s") + ".",
        happened: "On-time " + pc(m.service) + ", mix adherence " + pc(m.mixAdh) + ", variation " + f1(m.volCV * 100) + " percent, stock " + f0(m.fgAvg) + " units, weld cell " + pc(m.bottleneckUtil) + " (" + weldCo(m) + "), cost $" + f0(m.cost) + "." + feasText(res),
        why: f.ok ? "The plan fits the stations." : "The plan asks more of at least one station than it has.",
        principle: "A good plan is one that is feasible first, then smooth, then low in stock. The score reflects that order.",
        tradeoffs: "Every plan trades service, stock, overtime and changeover time. There is no setting that wins on everything in this week.",
        improve: "Save this run, change one setting, run again and compare.",
        real: "Planners test a few candidate schedules against the same demand before they commit. This is that habit.",
        calc: "Your result is in the Compare window under saved runs."
      };
    }
  };

  A.alt = function (n, mod) { const bk = JSON.stringify(A.S.cfg[n]); mod(A.S.cfg[n]); try { return A.runN(n); } finally { A.S.cfg[n] = JSON.parse(bk); } };
  A.base1 = function () { return A._b1 || (A._b1 = HJ.run(A.build(1).p)); };
  A.disBase = function () { const c = A.S.cfg[7], key = JSON.stringify([A.S.diff, A.S.wipCap, c.H, c.buffer, c.otMax, c.N, c.pattern, c.open, c.resp]); if (A._db && A._db.k === key) return A._db.r; const r = A.runN(7, { noDis: true }); A._db = { k: key, r }; return r; };
  A.pc = pc; A.f0 = f0; A.f1 = f1; A.chip = chip; A.DAYS = DAYS; A.NAMEP = NAMEP; A.PCOL = PCOL; A.disParams = disParams;
})();
