/* Takt Time Challenge: the ten rounds as data. Each step is one clear action.
   Step types: info, calc, choice, plan (set up, run, read the result), review. Categories for scoring: takt, bott, cap, imp, dem. */
(function (root) {
  "use strict";
  const TT = root.TT, f1 = (n) => (Math.round(n * 10) / 10).toString(), m = TT.fmtMin, money = TT.money;
  const pct = (x) => Math.round(x * 100) + "%";
  const stName = (i) => TT.ST[i].name;
  const bnNames = (A) => { const mx = Math.max.apply(null, A.ct.map((v, s) => v / A.machines[s])); return A.ct.map((v, s) => (Math.abs(v / A.machines[s] - mx) < 1e-9 ? s : -1)).filter((s) => s >= 0); };
  const bnText = (A) => bnNames(A).map(stName).join(" and ");
  const STATIONS_OPTS = () => TT.ST.map((s, i) => ({ id: String(i), label: (i + 1) + ". " + s.name }));
  const num = (v) => (Math.round(v * 100) / 100).toString();
  const R = [];

  /* ---------- 1: calculate takt time ---------- */
  R.push({ n: 1, title: "Calculate takt time", goal: "Work out the pace the customer requires.", steps: [
    { t: "info", h: "Your job today", html: (G) => "<p>You are the production supervisor of a steel components plant. Five stations make one component in a straight line: material preparation, cutting, forming, inspection and packaging. The customer has ordered <b>" + G.scn.demand + " good units</b> for this shift.</p><p>Before you touch the line, you need one number: how often does a good unit have to leave the plant to meet that order? That number is takt time.</p><p>Read the Customer demand card on the right. The shift is 8 hours, but people take a 30-minute break, so the line does not run for the full 480 minutes.</p>" },
    { t: "calc", h: "Calculate takt time", cat: "takt", unit: "min per unit", q: (G) => "Takt time = net available production time divided by customer demand. Enter the takt time in minutes per good unit.", ans: (G) => G.A.takt, tol: 0.01, units: true,
      work: (G) => "Net available time = " + G.scn.shiftMin + " - " + G.scn.breakMin + " = <b>" + G.A.net + " minutes</b>.<br>Takt time = " + G.A.net + " / " + G.scn.demand + " = <b>" + num(G.A.takt) + " minutes per good unit</b> (" + Math.round(G.A.takt * 60) + " seconds).", hint: "Subtract the break from the shift first. Then divide by the number of units the customer wants.", after: (G) => { G.takt = true; } },
    { t: "info", h: "What the factory board now shows", html: (G) => "<p>The takt time (" + m(G.A.takt) + " minutes per unit) is now on the board above the line and in the Live performance panel. Every <b>" + m(G.A.takt) + "</b> the customer expects one more good unit. The gold bar on the board is what the customer has asked for so far, and the green bar is what the line has finished.</p><p>Notice what takt time is not: it says nothing about how fast any machine works. It is set by demand and by the time you have available. If either changes, takt changes. Machines and people do not set it.</p>" },
    { t: "review", h: "Round review", items: (G) => [
      "You entered the takt time for a shift with " + G.scn.demand + " units to deliver.",
      G.A.net + " minutes / " + G.scn.demand + " units = " + num(G.A.takt) + " minutes per good unit.",
      "The line has not run yet. The board shows the pace the customer requires: one good unit every " + m(G.A.takt) + ".",
      "Takt time comes from demand and available time only. It is a requirement, not a measurement of the factory.",
      "Pace production to customer demand. Takt time is the reference every later decision is checked against.",
      "Check the inputs each shift. A break that is cut or a larger order changes takt before it changes anything on the floor.",
      "Planners use the same arithmetic when they quote delivery rates. The number is only as good as the net time and the demand behind it." ] }
  ] });

  /* ---------- 2: identify the capacity gap ---------- */
  R.push({ n: 2, title: "Identify the capacity gap", goal: "Find the bottleneck and compare capacity with demand.", steps: [
    { t: "info", h: "Station cycle times", html: (G) => "<p>Cycle time is how long one unit takes at a station. It is set by the process: the machine, the method and the work content. The chart on the right shows each station against the takt time of " + m(G.A.takt) + ".</p>" + G.tableCt() + "<p>Look at which stations are above the dashed takt line. A station above it cannot keep up with demand on its own.</p>" },
    { t: "choice", h: "Find the bottleneck", cat: "bott", q: (G) => "Which station do you suspect is the bottleneck?", opts: () => STATIONS_OPTS(), correct: (G) => bnNames(G.A).map(String), explain: (G) => "The bottleneck is the station with the longest cycle time per unit of output. Here that is <b>" + bnText(G.A) + "</b> at " + m(G.A.bottleneckCt) + " minutes. Every other station is faster, so the line can never run faster than this one.", after: (G) => { G.highlight = bnNames(G.A)[0]; } },
    { t: "calc", h: "Theoretical capacity", cat: "cap", unit: "units per shift", q: (G) => "If the bottleneck ran without a pause for the whole " + G.A.net + " minutes, how many units could it make? Enter units per shift (one decimal is fine).", ans: (G) => G.A.capShift, tol: 1, abs: true,
      work: (G) => "Capacity = net time / bottleneck cycle time = " + G.A.net + " / " + m(G.A.bottleneckCt).replace(":", ".") + " is " + G.A.net + " / " + num(G.A.bottleneckCt) + " = <b>" + f1(G.A.capShift) + " units</b> (" + f1(G.A.capHour) + " units per hour).", hint: "Divide the " + 450 + " minutes by the bottleneck's cycle time in minutes." },
    { t: "calc", h: "The capacity gap", cat: "cap", unit: "units short", q: (G) => "Customer demand is " + G.scn.demand + " units. How many units short of demand is the theoretical capacity? Enter a number.", ans: (G) => G.scn.demand - G.A.capShift, tol: 1, abs: true,
      work: (G) => G.scn.demand + " - " + f1(G.A.capShift) + " = <b>" + f1(G.scn.demand - G.A.capShift) + " units</b>. The bottleneck cycle time (" + num(G.A.bottleneckCt) + " minutes) is longer than takt (" + num(G.A.takt) + " minutes), so the line cannot deliver the order even in the best case.", hint: "Demand minus theoretical capacity." },
    { t: "review", h: "Round review", items: (G) => [
      "You chose a bottleneck and calculated capacity and the gap to demand.",
      "Capacity = " + G.A.net + " / " + num(G.A.bottleneckCt) + " = " + f1(G.A.capShift) + " units. Gap = " + G.scn.demand + " - " + f1(G.A.capShift) + " = " + f1(G.scn.demand - G.A.capShift) + " units.",
      "In 3D the " + bnText(G.A) + " station is ringed in gold: it is the constraint of the whole line.",
      "A line produces at the rate of its slowest station. The takt time is " + num(G.A.takt) + " and the slowest station needs " + num(G.A.bottleneckCt) + ".",
      "Capacity determines feasibility. Fast stations around a slow one do not help.",
      "The 128 units are a ceiling, not a forecast. A real shift makes fewer, because the line starts empty.",
      "Capacity checks like this are done before an order is accepted. Accepting demand the bottleneck cannot meet leads to overtime, expediting and late shipments." ] }
  ] });

  /* ---------- 3: run the baseline ---------- */
  R.push({ n: 3, title: "Run the baseline factory", goal: "Watch what insufficient capacity does.", steps: [
    { t: "choice", h: "Predict first", cat: "cap", q: () => "Before you run the shift: will the baseline factory deliver the order?", opts: () => [{ id: "y", label: "Yes, it will meet demand" }, { id: "n", label: "No, it will fall short" }], correct: (G) => [TT.runToEnd(G.scn, G.cfg).met ? "y" : "n"], explain: (G) => "The bottleneck needs more time per unit than takt allows, so output has to fall short. You will now see by how much, and where the work piles up." },
    { t: "run", h: "Run the shift", html: (G) => "<p>Press <b>Start</b> under the factory view. The clock counts net available time only, breaks are not simulated. Speed 1x is two simulated minutes per second; 5x is ten.</p><p>Watch three things: the queue in front of each station, the status light on each machine, and the red outlined units near the dock. Those outlines are units the customer has asked for that the line has not yet made.</p>" },
    { t: "quiz", h: "What happened", items: [
      { id: "q1", cat: "cap", q: "Did the factory meet demand?", opts: [{ id: "y", label: "Yes" }, { id: "n", label: "No" }], correct: (G, r) => [r.met ? "y" : "n"], explain: (G, r) => "It delivered " + r.delivered + " of " + G.scn.demand + " units, short by " + r.shortfall + "." },
      { id: "q2", cat: "bott", q: "Which station constrained output?", opts: () => STATIONS_OPTS(), correct: (G) => bnNames(G.A).map(String), explain: (G) => bnText(G.A) + ", the station with the longest cycle time." },
      { id: "q3", cat: "cap", q: "Where did work in progress pile up?", opts: () => TT.ST.map((s, i) => ({ id: String(i), label: "In front of " + s.name })), correct: (G, r) => { let b = 0; r.queued.forEach((q, i) => { if (q > r.queued[b]) b = i; }); return [String(b)]; }, explain: (G, r) => "Work waits in front of the station that cannot keep up. At the end of the shift the biggest queue was in front of " + stName(r.queued.indexOf(Math.max.apply(null, r.queued))) + " (" + Math.max.apply(null, r.queued) + " units)." },
      { id: "q4", cat: "cap", q: "How do takt time and the bottleneck cycle time compare?", opts: () => [{ id: "a", label: "Bottleneck cycle time is longer than takt, so output falls short" }, { id: "b", label: "Bottleneck cycle time is shorter than takt, so output is ahead" }, { id: "c", label: "They do not affect each other" }], correct: () => ["a"], explain: (G) => "The bottleneck needs " + num(G.A.bottleneckCt) + " minutes per unit and the customer asks for one every " + num(G.A.takt) + ". The gap grows a little every cycle." },
      { id: "q5", cat: "imp", multi: true, q: "Which changes could close the gap? Tick all that apply.", opts: () => [{ id: "a", label: "Shorten the forming cycle time" }, { id: "b", label: "Add a second forming press" }, { id: "c", label: "Put more operators on the forming press" }, { id: "d", label: "Make cutting faster" }], correct: () => ["a", "b"], explain: () => "Only the bottleneck matters. A shorter forming time or a second press adds capacity where the line is short. An extra operator on a machine-paced press does not shorten the cycle, and a faster cutting station just builds a bigger queue in front of forming." }
    ] },
    { t: "review", h: "Round review", items: (G) => { const r = G.baseRes || TT.runToEnd(G.scn, G.cfg); return [
      "You predicted the result, ran the baseline shift and answered five questions about it.",
      "Good units delivered: " + r.delivered + " against " + G.scn.demand + ". Theoretical capacity was " + f1(G.A.capShift) + ", so " + (f1(G.A.capShift - r.good)) + " units were also lost to filling the empty line.",
      "Work queued in front of " + stName(r.queued.indexOf(Math.max.apply(null, r.queued))) + ", and the stations after it waited for work.",
      "Forming is the slowest station, so it sets the output rate. Stations after it are starved; stations before it fill their queues and then stop.",
      "Flow is set by the constraint. Do not optimise the stations that are not the constraint.",
      "Look for the longest queue and the busiest machine. The two together point at the constraint.",
      "A bottleneck shows up as a pile of work in front of one machine and idle machines downstream. You can see it from the floor." ]; } }
  ] });

  /* ---------- 4: improve the bottleneck ---------- */
  R.push({ n: 4, title: "Improve the bottleneck", goal: "Spend a limited budget where it raises throughput.", plan: { rid: 4 }, steps: [
    { t: "info", h: "The improvement options", html: (G) => "<p>You have <b>" + money(G.scn.budget) + "</b> and five options. Each card in the control panel shows its cost, what it changes, what it needs and what it cannot do. An option changes only the station it names.</p><p>Choose any combination, then run the shift. After the run the game tests each option on its own so you can see which ones actually raised throughput.</p><p>Do not spend just because the money is there. An option that does not move the bottleneck adds cost and no output.</p>" },
    { t: "plan", h: "Choose and test", cat2: "plan4" },
    { t: "review", h: "Round review", items: (G) => { const r = G.planRes || {}; return [
      "You chose " + ((G.cfg.opts || []).join(", ") || "no options") + " and ran the shift.",
      "Improvement is judged by output. Baseline was " + (G.baseRes ? G.baseRes.good : 126) + " good units; your plan delivered " + (r.good == null ? "-" : r.good) + ".",
      "The single-option test shows which options moved the bottleneck and which only moved a number on a station that was not limiting.",
      "Output rises only when the constraint gets more capacity. Other stations just hold more or less work in front of them.",
      "Focus improvement effort on the constraint. Cutting and packaging improvements were fast but made no difference while forming was the limit.",
      "If output is still short, find the next constraint and repeat. The bottleneck moves when you fix it.",
      "Plants that spend on whichever station is easiest to improve see no change in shipments. The constraint decides the return on the money." ]; } }
  ] });

  /* ---------- 5: meet customer demand ---------- */
  R.push({ n: 5, title: "Meet customer demand", goal: "Build a configuration that delivers the full order.", plan: { rid: 5 }, steps: [
    { t: "choice", h: "Name the constraint", cat: "bott", q: () => "Which station limits the line today?", opts: () => STATIONS_OPTS(), correct: (G) => bnNames(G.A).map(String), explain: (G) => bnText(G.A) + ". Any plan has to add capacity there first." },
    { t: "info", h: "Finite shift, empty line", html: (G) => "<p>Target: <b>" + G.scn.demand + " good units</b> in " + G.A.net + " minutes, with " + money(G.scn.budget) + ". The shift starts with an empty line.</p><p>Here is the catch. Suppose you cut the forming time to " + m(3) + " minutes, equal to takt. The bottleneck then matches the customer's pace, but the first unit needs " + m(12) + " minutes to travel through the empty line, so the last units finish after the shift ends. <b>A bottleneck at takt does not deliver the full order in a finite shift.</b> You need a margin.</p><p>Build a configuration with that margin, run it, and check the good units delivered.</p>" },
    { t: "plan", h: "Build and run", cat2: "plan" },
    { t: "review", h: "Round review", items: (G) => { const r = G.planRes || {}, A = G.planA || G.A; return [
      "You selected improvements, checked the capacity table and ran the shift against a " + G.scn.demand + "-unit order.",
      "Output was " + (r.good == null ? "-" : r.good) + " good units. The bottleneck is now " + bnText(A) + " at " + num(A.bottleneckCt) + " minutes. Capacity margin over takt: " + pct((A.takt - A.bottleneckCt) / A.takt) + ".",
      r.met ? "The order was delivered. Delivery performance was " + pct(r.onTimePct) + "." : "The order was not delivered in this run. Compare the output line with the due line and see where the gap opened.",
      "Finite shift effects: the empty line takes " + m(A.lead) + " minutes to produce its first unit, and the last units have to finish before the shift ends. Capacity equal to takt is not enough.",
      "Design capacity to meet takt with a margin. The margin pays for start-up, stoppages and quality losses.",
      "Check for waste: did every option you bought change the result? An option that does not is money spent without output.",
      "Planners add a capacity buffer over takt for the same reason. The size of the buffer should come from measured losses, which Round 8 deals with." ]; } }
  ] });

  /* ---------- 6: demand increases ---------- */
  R.push({ n: 6, title: "Customer demand increases", goal: "Respond when the customer asks for more.", plan: { rid: 6 }, steps: [
    { t: "calc", h: "Recalculate takt time", cat: "takt", unit: "min per unit", units: true, q: (G) => "The customer now wants " + G.scn.demand + " good units in the same " + G.A.net + " minutes. What is the new takt time?", ans: (G) => G.A.takt, tol: 0.01,
      work: (G) => G.A.net + " / " + G.scn.demand + " = <b>" + num(G.A.takt) + " minutes</b> (" + Math.round(G.A.takt * 60) + " seconds). Takt got shorter because demand went up. The factory did not change.", hint: "Same net available time, bigger demand.", after: (G) => { G.takt = true; } },
    { t: "choice", h: "Check existing capacity", cat: "bott", multi: true, q: (G) => "The second forming press is already installed (the plant added it after the last round). Which station or stations now limit the line? Tick all that apply.", opts: () => STATIONS_OPTS(), correct: (G) => bnNames(G.A).map(String), explain: (G) => "With two presses, forming needs only " + num(G.A.ct[2] / 2) + " minutes per unit of output. Now <b>" + bnText(G.A) + "</b> sets the pace at " + num(G.A.bottleneckCt) + " minutes, longer than the new takt of " + num(G.A.takt) + ". The constraint has moved.", after: (G) => { G.highlight = bnNames(G.A)[0]; } },
    { t: "info", h: "Plan the response", html: (G) => "<p>Budget: <b>" + money(G.scn.budget) + "</b>. The plant has " + G.scn.pool + " operators per shift and the second press already uses one. No overtime is authorized.</p><p>Fixing one of the two limiting stations is not enough: the other one then sets the pace. Look at the capacity table in the control panel as you choose.</p>" },
    { t: "plan", h: "Adjust and run", cat2: "plan" },
    { t: "review", h: "Round review", items: (G) => { const r = G.planRes || {}, A = G.planA || G.A; return [
      "You recalculated takt for " + G.scn.demand + " units and adjusted the line.",
      "New takt = " + G.A.net + " / " + G.scn.demand + " = " + num(G.A.takt) + " minutes. Output was " + (r.good == null ? "-" : r.good) + " good units.",
      "The line was built for 150 units. At the shorter takt, cutting and packaging became the limit. Improving only one of them shows no gain.",
      "Takt time decreased because customer demand increased. Cycle times did not change on their own.",
      "Level the line to the new takt: every station has to be at or below it, not just the slowest one.",
      "Bottlenecks migrate. After each fix, re-read the station cycle times against takt.",
      "A demand increase is a new target for every station at once. Plants that fix only the loudest station keep chasing the next one." ]; } }
  ] });

  /* ---------- 7: available production time ---------- */
  const T7 = [
    { k: "A", name: "Additional scheduled break", d: "A second 15-minute break is scheduled. Net time is shift length minus all planned breaks.", mod: (s) => { s.breakMin = 45; }, net: 435 },
    { k: "B", name: "Reduced shift duration", d: "The shift is cut to 7 hours (420 minutes) with the same 30-minute break.", mod: (s) => { s.shiftMin = 420; }, net: 390 },
    { k: "C", name: "Authorized additional production time", d: "One hour of overtime is authorized on top of the normal 450 minutes.", mod: (s, c) => { c.overtime = 60; }, net: 510 },
    { k: "D", name: "Two-shift production", d: "A second crew works a second shift of the same length. Each shift has a 30-minute break.", mod: (s, c) => { c.shifts = 2; }, net: 900 }
  ];
  R.push({ n: 7, title: "Available production time changes", goal: "See how time, not machines, moves takt.", t7: T7, steps: [
    { t: "info", h: "Four kinds of time", html: () => "<dl class='tt-dl'><dt>Planned production time</dt><dd>The scheduled shift length, for example 480 minutes.</dd><dt>Net available production time</dt><dd>Planned time minus planned breaks, plus authorized overtime. This is the time takt time uses.</dd><dt>Unplanned downtime</dt><dd>Time lost to breakdowns and stoppages during the shift.</dd><dt>Actual operating time</dt><dd>Net available time minus unplanned downtime. It is what the machines really ran.</dd></dl><p><b>The convention in this game:</b> takt time uses net available time and does not subtract unplanned downtime. Downtime is a loss against capacity, not a change in what the customer needs. You will see it in Round 8.</p><p>Demand stays at 150 units in the next four steps. Work out the new takt time for each scenario.</p>" },
    { t: "calc", sc: 0, h: "Scenario A: additional scheduled break", cat: "takt", unit: "min per unit", units: true, q: (G) => T7[0].d + " What is the takt time for 150 units?", ans: () => 435 / 150, tol: 0.01, work: () => "480 - 45 = 435 minutes. 435 / 150 = <b>2.9 minutes</b> (174 seconds). Less time with the same demand means a shorter takt.", hint: "Subtract both breaks (30 + 15 minutes) from 480." },
    { t: "calc", sc: 1, h: "Scenario B: reduced shift", cat: "takt", unit: "min per unit", units: true, q: (G) => T7[1].d + " What is the takt time for 150 units?", ans: () => 390 / 150, tol: 0.01, work: () => "420 - 30 = 390 minutes. 390 / 150 = <b>2.6 minutes</b> (156 seconds).", hint: "Shift length minus the 30-minute break." },
    { t: "calc", sc: 2, h: "Scenario C: authorized overtime", cat: "takt", unit: "min per unit", units: true, q: (G) => T7[2].d + " What is the takt time for 150 units?", ans: () => 510 / 150, tol: 0.01, work: () => "450 + 60 = 510 minutes. 510 / 150 = <b>3.4 minutes</b> (204 seconds). More available time stretches takt. The line can now run slower and still deliver.", hint: "Add the overtime to the 450 minutes." },
    { t: "calc", sc: 3, h: "Scenario D: two shifts", cat: "takt", unit: "min per unit", units: true, q: (G) => T7[3].d + " What is the takt time for 150 units in total?", ans: () => 900 / 150, tol: 0.01, work: () => "2 x 450 = 900 minutes. 900 / 150 = <b>6 minutes</b>. The same demand spread over twice the time halves the required pace.", hint: "Two shifts of 450 net minutes each." },
    { t: "choice", h: "What about downtime?", cat: "takt", q: () => "A machine breaks down for 20 minutes during a shift. What happens to takt time?", opts: () => [{ id: "a", label: "It stays the same. The 20 minutes reduce what the line can deliver" }, { id: "b", label: "It gets shorter, because there is less time" }, { id: "c", label: "It gets longer, because the line is slower" }], correct: () => ["a"], explain: () => "Takt is what the customer requires. A breakdown does not change the order or the planned time. It reduces effective capacity, which you can see in the production gap." },
    { t: "plan", h: "Try a scenario on the line", cat2: "practice", sel7: true },
    { t: "review", h: "Round review", items: (G) => [
      "You calculated takt time for four different time scenarios with the same demand.",
      "A: 435 / 150 = 2.9. B: 390 / 150 = 2.6. C: 510 / 150 = 3.4. D: 900 / 150 = 6.0 minutes per unit.",
      "In the practice run, the same line produces the same number of units per hour in every scenario. What changes is whether the time available is enough for the order.",
      "Takt time changes when demand or net available time changes. Cycle time changes only when the process changes, and the number of operators does neither.",
      "Match the pace of production to the demand per unit of available time.",
      "Overtime and extra shifts buy time, not capacity per hour. They cost money and are a short-term lever.",
      "Before agreeing to a schedule change, recalculate takt and compare it with the bottleneck cycle time." ] }
  ] });

  /* ---------- 8: downtime and quality losses ---------- */
  R.push({ n: 8, title: "Downtime and quality losses", goal: "Deliver the order under real operating conditions.", plan: { rid: 8 }, steps: [
    { t: "info", h: "The line as it really runs", html: (G) => "<p>The same 150-unit order, but now the line has losses: breakdowns, short stoppages, a slow cutting station, material shortages at the start of the line, scrap and rework. The table on the right shows the data sheet for each station.</p>" + G.lossTable() + "<p>Takt time does not change because a machine broke. It stays at " + m(G.A.takt) + ". What changes is how many units the line can really deliver, called <b>effective capacity</b>.</p>" },
    { t: "choice", h: "Takt or capacity?", cat: "cap", q: () => "A press breaks down for twenty minutes. What changes?", opts: () => [{ id: "a", label: "Takt time stays the same, effective capacity drops" }, { id: "b", label: "Takt time drops with the lost time" }, { id: "c", label: "Cycle time of the other stations rises" }], correct: () => ["a"], explain: () => "The customer still wants the same order in the same planned time. The line has lost some of its ability to deliver. The production gap on the board is how that loss shows up." },
    { t: "plan", h: "Plan for the losses and run", cat2: "plan" },
    { t: "review", h: "Round review", items: (G) => { const r = G.planRes || {}, A = G.planA || G.A; return [
      "You set the assumptions, chose improvements and ran the line under real losses.",
      "Output was " + (r.good == null ? "-" : r.good) + " good units, " + (r.scrap || 0) + " scrapped, about " + f1(r.downMin || 0) + " minutes of stoppage per machine. Theoretical capacity " + f1(A.capShift) + " vs effective estimate " + f1(A.trueShift) + " units.",
      "Stoppages show up as queues, blocked stations, and a growing gap on the board even though takt never moved.",
      "Capacity on the data sheet is not capacity on the floor. Availability, speed and quality each take a share.",
      "Reduce the losses at the bottleneck first. A minute lost there is a minute lost for the whole line.",
      "Sequence matters: maintenance and mistake-proofing protect the bottleneck, while overtime only covers the loss afterwards.",
      "Plants quote capacity from ideal cycle times and then wonder why shipments fall short. Use measured availability and yield." ]; } }
  ] });

  /* ---------- 9: multi-product ---------- */
  R.push({ n: 9, title: "Multi-product production", goal: "Apply takt to a mix of products with different work content.", plan: { rid: 9 }, steps: [
    { t: "info", h: "Three products, one takt time", html: (G) => "<p>The shift now builds " + Object.keys(G.scn.products).length + " products. Quantities for the shift: " + Object.keys(G.scn.products).map((p) => "<b>" + TT.PRODUCTS[p] + "</b> " + G.scn.products[p].share).join(", ") + " (total " + G.scn.demand + "). Net available time is 450 minutes.</p>" + G.mixTable() + "<p>The overall takt time is calculated on the total, but the products do not take the same time at each station. A station's real load depends on the mix. Changing over the forming press from one product to another costs 30 seconds.</p>" },
    { t: "calc", h: "Overall takt time", cat: "takt", unit: "min per unit", units: true, q: (G) => "What is the overall takt time for the shift, all products together?", ans: (G) => G.A.takt, tol: 0.01, work: (G) => "450 / " + G.scn.demand + " = <b>" + num(G.A.takt) + " minutes</b> per unit of any product.", hint: "Net time divided by total units, whatever the product." },
    { t: "calc", h: "Weighted forming time", cat: "cap", unit: "min per unit", q: (G) => "Calculate the weighted average forming time per unit for this mix. Weight each product's forming time by its quantity.", ans: (G) => G.A.ct[2], tol: 0.03, abs: true, work: (G) => Object.keys(G.scn.products).map((p) => G.scn.products[p].share + " x " + G.scn.products[p].ct[2]).join(" + ") + " = " + f1(Object.keys(G.scn.products).reduce((a, p) => a + G.scn.products[p].share * G.scn.products[p].ct[2], 0)) + " minutes; divided by " + G.scn.demand + " = <b>" + num(G.A.ct[2]) + " minutes</b> per unit.", hint: "Total forming minutes for all units, divided by total units." },
    { t: "choice", h: "Which station is the constraint?", cat: "bott", q: () => "Compare the workload on each station (minutes of work needed in the shift against 450 available). Which station is the constraint?", opts: () => STATIONS_OPTS(), correct: (G) => bnNames(G.A).map(String), explain: (G) => bnText(G.A) + " needs " + Math.round(G.A.load[2] * 450) + " minutes of work in a 450-minute shift. Overall takt is the same for every product, but forming has the heaviest mix.", after: (G) => { G.highlight = bnNames(G.A)[0]; } },
    { t: "plan", h: "Choose capacity and a sequence, then run", cat2: "plan" },
    { t: "review", h: "Round review", items: (G) => { const r = G.planRes || {}, A = G.planA || G.A; return [
      "You calculated overall takt, weighted workload, picked the constraint, chose a sequence and ran the shift.",
      "Overall takt " + num(G.A.takt) + ". Weighted forming time " + num(G.A.ct[2]) + " minutes. Sequence: " + (G.cfg.seq === "mix" ? "mixed pattern" : "batched by product") + ". Delivered " + (r.delivered == null ? "-" : r.delivered) + " of " + G.scn.demand + ", on time " + (r.onTimePct == null ? "-" : pct(r.onTimePct)) + ".",
      "Batching saves changeovers but delivers one product at a time, so the customer waits for the last product. A mixed pattern delivers every product through the shift and costs more changeover time.",
      "Overall takt does not mean every unit takes the same time. The mix sets the load on each station.",
      "Level the mix so the line serves every customer all shift (heijunka), and shorten changeovers so that leveling is affordable.",
      "Try both sequences with the same line and compare the delivery percentage and the changeover loss.",
      "Mixed-model lines are loaded by weighted work content, not by a single average time." ]; } }
  ] });

  /* ---------- 10: master challenge ---------- */
  R.push({ n: 10, title: "Final takt time master challenge", goal: "Put it all together and present a recommendation.", plan: { rid: 10 }, steps: [
    { t: "info", h: "The situation", html: (G) => "<p>Demand has grown to <b>" + G.scn.demand + " units</b> per shift. The line has uneven cycle times, breakdowns, scrap and rework, material shortages and a budget of <b>" + money(G.scn.budget) + "</b>. You have " + G.scn.pool + " operators per shift and can authorize up to " + TT.MAX_OT + " minutes of overtime.</p>" + G.tableCt() + G.lossTable() + "<p>You will calculate takt, find the bottleneck, estimate capacity, decide what to buy and what to authorize, run the shift, compare against the baseline, and write the recommendation.</p>" },
    { t: "calc", h: "Takt time", cat: "takt", unit: "min per unit", units: true, q: () => "Calculate takt time for this shift.", ans: (G) => G.A.takt, tol: 0.01, work: (G) => G.A.net + " / " + G.scn.demand + " = <b>" + num(G.A.takt) + " minutes</b> (" + Math.round(G.A.takt * 60) + " seconds).", hint: "Net available time divided by demand.", after: (G) => { G.takt = true; } },
    { t: "choice", h: "Bottleneck", cat: "bott", q: () => "Which station is the bottleneck on the base line?", opts: () => STATIONS_OPTS(), correct: (G) => bnNames(G.A).map(String), explain: (G) => bnText(G.A) + " at " + num(G.A.bottleneckCt) + " minutes.", after: (G) => { G.highlight = bnNames(G.A)[0]; } },
    { t: "calc", h: "Theoretical capacity", cat: "cap", unit: "units per shift", q: () => "Theoretical capacity of the base line, in units per shift (before any losses)?", ans: (G) => G.A.capShift, tol: 1.5, abs: true, work: (G) => G.A.net + " / " + num(G.A.bottleneckCt) + " = <b>" + f1(G.A.capShift) + " units</b>. After the data-sheet losses the estimate is about " + f1(G.A.trueShift) + ".", hint: "Net time over the bottleneck cycle time." },
    { t: "plan", h: "Decide, allocate and run", cat2: "plan" },
    { t: "trade", h: "Operational trade-offs" },
    { t: "final", h: "Recommendation" }
  ] });

  root.TTRounds = { ROUNDS: R, bnNames, bnText, T7, num, f1, pct, stName };
})(typeof self !== "undefined" ? self : this);
