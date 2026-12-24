/* Training content, part 5: Level 8 case studies. Every dataset is illustrative: invented for teaching, not taken from any company.
   One small engine (JD.tpmCase) computes every figure in a case from its data, so the numbers in a case always agree with each other.
   tests/content.test.js checks the engine against hand calculations. */
(function (g) {
  var JD = g.JD, B = JD.b, C = JD.content, T = JD.tpm, SRC = JD.SRC;
  var p = B.p, ul = B.ul, ol = B.ol, note = B.note, table = B.table, check = B.check, box = B.box, fig = B.fig, worked = B.worked;
  var r1 = function (x) { return T.r(x, 1); }, r2 = function (x) { return T.r(x, 2); }, r0 = function (x) { return Math.round(x); }, fmt = function (x) { return Math.round(x).toLocaleString('en-CA'); }, money = function (x) { return (x < 0 ? '-$' : '$') + fmt(Math.abs(x)); };

  /* ---------- engine ----------
     A case period has ppt hours of planned production time. Each failure mode m: { m: name, n: failures in the period, rep: hours of hands-on repair,
     wait: hours waiting (response, parts, permits) per failure, cost: parts and labour per failure }.
     Operating time = ppt - breakdown hours - setup hours. Net running time = operating time - minor stop hours - speed loss hours.
     Total units = net running time x ideal rate; good = total - defects - start-up rejects. A countermeasure changes the data:
     { t, cut: { modeIndex: share of failures removed }, rep: { i: new rep }, wait: { i: new wait }, minor, speed, setup, defects (shares removed), once, yearly }. */
  var E = JD.tpmCase = {};
  E.calc = function (d) {
    var nF = 0, bd = 0, rep = 0, mc = 0;
    d.modes.forEach(function (m) { nF += m.n; bd += m.n * (m.rep + m.wait); rep += m.n * m.rep; mc += m.n * m.cost; });
    var op = d.ppt - bd - d.setupH, net = op - d.minorH - d.speedH, total = net * d.rate, good = total - d.defects - d.startup;
    var A = op / d.ppt * 100, P = d.rate * 0 + (total / d.rate) / op * 100, Q = good / total * 100;
    return { nF: nF, bdH: bd, repH: rep, op: op, net: net, total: total, good: good, A: A, P: P, Q: Q, OEE: A * P * Q / 10000, mtbf: nF ? op / nF : op, mttr: nF ? bd / nF : 0, mttrActive: nF ? rep / nF : 0, lambda: nF / op, failCost: mc, maint: mc + (d.pmCost || 0) };
  };
  E.apply = function (d, cms) {
    var x = JSON.parse(JSON.stringify(d)), once = 0, yearly = 0;
    (cms || []).forEach(function (c) {
      Object.keys(c.cut || {}).forEach(function (i) { x.modes[i].n = x.modes[i].n * (1 - c.cut[i]); });
      Object.keys(c.rep || {}).forEach(function (i) { x.modes[i].rep = c.rep[i]; });
      Object.keys(c.wait || {}).forEach(function (i) { x.modes[i].wait = c.wait[i]; });
      if (c.minor) x.minorH *= 1 - c.minor; if (c.speed) x.speedH *= 1 - c.speed; if (c.setup) x.setupH *= 1 - c.setup;
      if (c.defects) { x.defects *= 1 - c.defects; } if (c.startup) x.startup *= 1 - c.startup;
      if (c.pm) x.pmCost = (x.pmCost || 0) + c.pm;
      once += c.once || 0; yearly += c.yearly || 0;
    });
    return { d: x, once: once, yearly: yearly };
  };
  E.run = function (cs) {
    var b = E.calc(cs.data), a = E.apply(cs.data, cs.cms), r = E.calc(a.d), k = cs.perYear;
    var extraGood = (r.good - b.good) * k, valueOut = extraGood * cs.margin, maintSave = (b.maint - r.maint) * k - a.yearly;
    var benefitAll = valueOut + maintSave, benefitCost = maintSave;
    return { b: b, a: r, ad: a.d, once: a.once, yearly: a.yearly, extraGood: extraGood, valueOut: valueOut, maintSave: maintSave, benefitAll: benefitAll, benefitCost: benefitCost, payAll: T.payback(a.once, benefitAll), payCost: T.payback(a.once, benefitCost) };
  };

  function pay(x) { return isFinite(x) ? r1(x * 12) + ' months' : 'not paid back from cost savings alone'; }
  function build(cs) {
    var R = E.run(cs), b = R.b, a = R.a, d = cs.data, u = cs.unit;
    var modesSorted = d.modes.map(function (m, i) { return [m.m, r1(m.n * (m.rep + m.wait)), i]; }).sort(function (x, y) { return y[1] - x[1]; });
    var secs = [];
    secs.push({ h: '1. The equipment and process', blocks: [p(cs.process), ul(cs.processList), note('All data in this case are illustrative, invented for teaching. They do not describe any real company or its results.')] });
    secs.push({ h: '2. Current condition', blocks: [p(cs.current), ul(cs.symptoms)] });
    secs.push({ h: '3. Dataset (' + cs.period + ', illustrative)', blocks: [
      table(['Item', 'Value'], [['Planned production time', d.ppt + ' h'], ['Ideal rate', d.rate + ' ' + u + ' an hour'], ['Setup and adjustment time', d.setupH + ' h'], ['Minor stops (recorded)', d.minorH + ' h'], ['Speed loss (equivalent time)', d.speedH + ' h'], ['Defects in steady running', fmt(d.defects) + ' ' + u], ['Start-up rejects', fmt(d.startup) + ' ' + u], ['Preventive and inspection cost in the period', money(d.pmCost || 0)]]),
      table(['Failure mode', 'Failures', 'Repair h each', 'Waiting h each', 'Parts and labour each'], d.modes.map(function (m) { return [m.m, m.n, m.rep, m.wait, money(m.cost)]; })),
      p(cs.dataNote)] });
    secs.push({ h: '4. Equipment losses', blocks: [
      table(['Loss', 'Hours', 'Share of planned time'], [['Breakdowns', r1(b.bdH), r1(b.bdH / d.ppt * 100) + '%'], ['Setup and adjustment', d.setupH, r1(d.setupH / d.ppt * 100) + '%'], ['Minor stops', d.minorH, r1(d.minorH / d.ppt * 100) + '%'], ['Reduced speed', d.speedH, r1(d.speedH / d.ppt * 100) + '%'], ['Defects and start-up (time equivalent)', r1((d.defects + d.startup) / d.rate), r1((d.defects + d.startup) / d.rate / d.ppt * 100) + '%']]),
      fig('pareto', 'Breakdown hours by failure mode (illustrative).', { items: modesSorted.map(function (x) { return [x[0].split(' ')[0], x[1]]; }), title: 'Breakdown hours' }),
      p(cs.losses)] });
    secs.push({ h: '5. Metrics', blocks: [worked('Calculations', [
      'Breakdown time = \u03a3 failures \u00d7 (repair + wait) = ' + r1(b.bdH) + ' h; failures = ' + r1(b.nF) + '.',
      'Operating time = ' + d.ppt + ' \u2212 ' + r1(b.bdH) + ' \u2212 ' + d.setupH + ' = ' + r1(b.op) + ' h. Availability = ' + r1(b.op) + ' / ' + d.ppt + ' = ' + r1(b.A) + '%.',
      'Net running time = ' + r1(b.op) + ' \u2212 ' + d.minorH + ' \u2212 ' + d.speedH + ' = ' + r1(b.net) + ' h; total = ' + r1(b.net) + ' \u00d7 ' + d.rate + ' = ' + fmt(b.total) + ' ' + u + '. Performance = ' + r1(b.P) + '%.',
      'Good = ' + fmt(b.total) + ' \u2212 ' + fmt(d.defects) + ' \u2212 ' + fmt(d.startup) + ' = ' + fmt(b.good) + '. Quality = ' + r1(b.Q) + '%.',
      'OEE = ' + r1(b.A) + '% \u00d7 ' + r1(b.P) + '% \u00d7 ' + r1(b.Q) + '% = ' + r1(b.OEE) + '%.',
      'MTBF = ' + r1(b.op) + ' / ' + r1(b.nF) + ' = ' + r1(b.mtbf) + ' operating h. MTTR (stop to hand-back) = ' + r1(b.bdH) + ' / ' + r1(b.nF) + ' = ' + r2(b.mttr) + ' h, of which hands-on repair ' + r2(b.mttrActive) + ' h.',
      'Failure rate = ' + r1(b.nF) + ' / ' + r1(b.op) + ' = ' + r2(b.lambda * 1000) + ' per 1,000 operating h. Maintenance cost in the period = ' + money(b.maint) + '.'], 'OEE ' + r1(b.OEE) + '%, MTBF ' + r1(b.mtbf) + ' h, MTTR ' + r2(b.mttr) + ' h.')] });
    secs.push({ h: '6. Failure causes', blocks: [p(cs.evidence), table(['Failure mode', 'Evidence', 'Cause (physical / human / latent)'], cs.causes)] });
    secs.push({ h: '7. Maintenance strategy evaluation', blocks: [table(['Failure mode', 'Pattern and consequence', 'Strategy chosen', 'Why'], cs.strategy)] });
    secs.push({ h: '8. Countermeasures', blocks: [table(['Countermeasure', 'Assumed effect', 'One-off cost', 'Yearly cost'], cs.cms.map(function (c) { return [c.t, c.why, money(c.once || 0), money(c.yearly || 0)]; })), note('The effects are assumptions for the plan, based on the evidence in the case. They must be checked with data after the change (lesson 6.10).')] });
    secs.push({ h: '9. Proposed improvement', blocks: [
      table(['Measure', 'Before', 'After (estimate)'], [['Failures in the period', r1(b.nF), r1(a.nF)], ['Breakdown hours', r1(b.bdH), r1(a.bdH)], ['Availability', r1(b.A) + '%', r1(a.A) + '%'], ['Performance', r1(b.P) + '%', r1(a.P) + '%'], ['Quality', r1(b.Q) + '%', r1(a.Q) + '%'], ['OEE', r1(b.OEE) + '%', r1(a.OEE) + '%'], ['MTBF', r1(b.mtbf) + ' h', r1(a.mtbf) + ' h'], ['MTTR', r2(b.mttr) + ' h', r2(a.mttr) + ' h'], ['Good output', fmt(b.good), fmt(a.good)], ['Maintenance cost in the period', money(b.maint), money(a.maint)]]),
      worked('Financial estimate (per year: ' + cs.perYear + ' periods)', [
        'Extra good output = (' + fmt(a.good) + ' \u2212 ' + fmt(b.good) + ') \u00d7 ' + cs.perYear + ' = ' + fmt(R.extraGood) + ' ' + u + '. At ' + money(cs.margin) + ' contribution each (' + cs.marginNote + '), ' + money(R.valueOut) + ' a year, but only if the extra output can be sold.',
        'Maintenance cost change = (' + money(b.maint) + ' \u2212 ' + money(a.maint) + ') \u00d7 ' + cs.perYear + ' \u2212 yearly running costs ' + money(R.yearly) + ' = ' + money(R.maintSave) + ' a year.',
        'One-off cost ' + money(R.once) + '. Payback if extra output is sold: ' + pay(R.payAll) + '. From cost savings alone: ' + pay(R.payCost) + '.'], 'Treat the output value as an upper estimate until sales are confirmed; the cost saving is the conservative case.'),
      p(cs.finNote)] });
    secs.push({ h: '10. Operational risks', blocks: [ul(cs.risks)] });
    secs.push({ h: '11. Implementation recommendations', blocks: [ol(cs.recommend)] });
    secs.push({ h: '12. Sustainability requirements', blocks: [ul(cs.sustain), check.apply(null, cs.q), B.src(cs.src)] });
    return { secs: secs, R: R };
  }

  var CASES = JD.TPMCASES = [
    { key: 'pipe', title: 'Steel pipe mill equipment reliability', unit: 'pipes', period: '13 weeks', perYear: 4, margin: 18, marginNote: 'price less steel, energy and freight',
      process: 'An electric resistance welded (ERW) pipe mill forms coil into 114 mm line pipe: an entry section with uncoiler and accumulator, forming stands, a high-frequency welder, sizing stands and a flying cut-off saw that cuts 12 m lengths.',
      processList: ['Uncoiler, end welder and strip accumulator.', 'Forming and fin-pass stands on stand bearings fed by a central grease system.', 'High-frequency (HF) welder and seam annealer.', 'Sizing stands and a flying cut-off saw.', 'Hydrotest and inspection (outside this case).'],
      current: 'The mill runs three shifts, five days. Breakdowns stop it several times a week; repairs often wait for parts. The maintenance team works mostly on breakdowns.',
      symptoms: ['Stand bearing failures, most with dry, discoloured bearings.', 'Cut-off saw clamp problems most shifts.', 'Long waits for HF welder spares.', 'No operator inspection standard.'],
      data: { ppt: 1500, rate: 180, setupH: 96, minorH: 58, speedH: 74, defects: 3600, startup: 2200, pmCost: 9000, modes: [{ m: 'Stand bearing seizure', n: 7, rep: 4, wait: 1.5, cost: 6200 }, { m: 'Saw clamp failure', n: 14, rep: 0.8, wait: 0.4, cost: 450 }, { m: 'HF welder fault', n: 4, rep: 2.5, wait: 5, cost: 3800 }, { m: 'Accumulator drive fault', n: 3, rep: 3, wait: 1, cost: 2100 }, { m: 'Cut-off blade breakage', n: 9, rep: 0.6, wait: 0.2, cost: 700 }] },
      dataNote: 'Times are from the mill\u2019s stop log; costs from work orders. Waiting is response plus parts and permits.',
      losses: 'Breakdowns are the largest single loss, led by stand bearings and the HF welder, but setup and speed losses are of similar size together. The saw clamp fails often but quickly.',
      evidence: 'Failed stand bearings show discoloured, dry raceways; the grease distributor blocks were found clogged twice. HF welder faults trace to cooling water conductivity; spares come from overseas. Saw clamp seals show scoring from contaminated oil.',
      causes: [['Stand bearing seizure', 'Dry raceways; blocked distributors; no reservoir check', 'Physical: starvation. Human: refill from open tub. Latent: no lube standard or alarm.'], ['HF welder fault', 'Conductivity log out of limit before each fault', 'Physical: cooling water contamination. Latent: no check of water quality; no critical spare.'], ['Saw clamp failure', 'Scored seals; oil ISO code well above target', 'Physical: contaminated hydraulic oil. Latent: filter changed on calendar, not condition.']],
      strategy: [['Stand bearing seizure', 'Random, caused by forced deterioration; stops the mill', 'AM lube checks plus distributor alarm', 'Remove the cause; detection is too late to prevent damage.'], ['HF welder fault', 'Random with a measurable precursor; stops the mill; long lead spares', 'Condition-based (water conductivity) plus one critical spare', 'Precursor gives warning; spare cuts the wait.'], ['Saw clamp failure', 'Frequent, short; contamination-driven', 'Focused improvement on oil cleanliness; CBM filter changes', 'Chronic loss with a clear cause.'], ['Cut-off blade breakage', 'Wear-out', 'Time-based change on cuts counted', 'Predictable life.'], ['Accumulator drive fault', 'Low frequency', 'Corrective, with spares on hand', 'Low consequence per event.']],
      cms: [{ t: 'Lube standard, daily reservoir and cycle-pin check, distributor alarm', cut: { 0: 0.7 }, why: '70% fewer stand bearing seizures', once: 9000, yearly: 4000 }, { t: 'Cooling water conductivity checks and one spare HF power module', cut: { 2: 0.5 }, wait: { 2: 1 }, why: 'Half the welder faults; wait for spares 1 h', once: 38000, yearly: 2500 }, { t: 'Oil cleanliness project on the saw hydraulics', cut: { 1: 0.5 }, minor: 0.2, why: 'Half the clamp failures; 20% fewer minor stops', once: 7000, yearly: 3000 }],
      risks: ['Operators need training and time for lube checks; protect them in the shift plan.', 'An expensive spare module is capital tied up; review with criticality.', 'Oil cleanliness gains are lost if refills are done from open drums again.'],
      recommend: ['Start with the lube standard and distributor alarm: cheapest and largest effect.', 'Buy the HF spare module once conductivity checks are in place.', 'Run the saw hydraulics as a focused improvement project with an oil cleanliness target.', 'Measure seizures, welder faults and clamp failures monthly against the baseline.'],
      sustain: ['AM audit of lube checks monthly.', 'Conductivity and oil cleanliness on the reliability dashboard.', 'Second stand bearing seizure in any quarter triggers an RCFA.'],
      q: ['Stand bearings fail with dry raceways. Which countermeasure attacks the cause?', 'Keep lubrication: a lube standard with daily checks and a distributor alarm.', ['Stock more bearings.', 'Change bearings every month.', 'Add a vibration route only.'], 'The cause is starvation; more spares or detection do not remove it.'],
      src: [SRC.nakajima, SRC.jipmAM, SRC.mobley] },
    { key: 'roll', title: 'Steel rolling mill downtime', unit: 'tonnes', period: '13 weeks', perYear: 4, margin: 35, marginNote: 'price less slab, energy and rolls',
      process: 'A hot strip finishing mill rolls transfer bars into coil. Five finishing stands with work roll changes, hydraulic gap control, a downcoiler and a roll shop.',
      processList: ['Reheat furnace and roughing (outside this case).', 'Five finishing stands with hydraulic automatic gauge control.', 'Laminar cooling and downcoiler.', 'Roll shop: grinding and roll change carts.'],
      current: 'Work roll changes take longer than planned and hydraulic leaks cause frequent stops. Cobbles (strip wrecks) after roll changes cause start-up losses.',
      symptoms: ['Roll changes average 38 minutes against a 25 minute standard.', 'Gauge control hydraulic leaks most weeks.', 'Cobbles after roll changes.'],
      data: { ppt: 1800, rate: 180, setupH: 160, minorH: 40, speedH: 60, defects: 9000, startup: 7500, pmCost: 40000, modes: [{ m: 'AGC hydraulic leak', n: 18, rep: 1.2, wait: 0.5, cost: 1800 }, { m: 'Downcoiler mandrel fault', n: 5, rep: 3, wait: 1, cost: 5200 }, { m: 'Stand spindle failure', n: 2, rep: 9, wait: 6, cost: 42000 }, { m: 'Cobble clean-up', n: 11, rep: 1.5, wait: 0.2, cost: 900 }] },
      dataNote: 'Rate is tonnes an hour at the ideal rolling pace for the mix. Defects and start-up are tonnes downgraded or scrapped.',
      losses: 'Setup (roll changes) is the largest loss, then breakdowns led by the spindle failures and the many AGC leaks.',
      evidence: 'Roll change video shows waiting for the roll cart and loosening bolts that could be quick-release. AGC leaks are at hose fittings that vibrate; spindle failures show fatigue from misalignment after past repairs.',
      causes: [['Roll change time', 'Video and time study', 'Method: internal work done while stopped; no SMED applied.'], ['AGC hydraulic leak', 'Leak tags at the same fittings; vibration', 'Physical: fittings loosen. Latent: hoses unsupported, no torque standard.'], ['Stand spindle failure', 'Fatigue beach marks; alignment records', 'Physical: misalignment. Human: no alignment check after repairs.']],
      strategy: [['Roll change time', 'Setup loss', 'Focused improvement with SMED', 'Largest loss; method problem.'], ['AGC hydraulic leak', 'Frequent, evident', 'AM leak inspection and tagging; hose clamps and torque standard', 'Remove cause; operators see leaks first.'], ['Stand spindle failure', 'Rare, very costly', 'Precision alignment after every repair; vibration monitoring', 'High consequence with a measurable precursor.'], ['Downcoiler mandrel fault', 'Moderate', 'Preventive inspection in roll change windows', 'Access is available at each roll change.']],
      cms: [{ t: 'SMED on roll changes: carts pre-staged, quick-release clamps', setup: 0.3, startup: 0.2, cut: { 3: 0.3 }, why: '30% less setup; fewer cobbles after changes', once: 65000, yearly: 0 }, { t: 'Hose support clamps, torque standard, AM leak checks', cut: { 0: 0.6 }, why: '60% fewer AGC leaks', once: 12000, yearly: 3000 }, { t: 'Laser alignment after spindle work; vibration route', cut: { 2: 0.5 }, why: 'Half the spindle failures', once: 18000, yearly: 9000, pm: 2250 }],
      risks: ['SMED changes need safety review of new clamping.', 'Alignment adds time to repairs; plan for it.', 'Benefits depend on the market taking extra tonnes.'],
      recommend: ['Run the SMED project first, with the roll shop and crews.', 'Fit hose supports during the next shutdown.', 'Make alignment a hold point in every spindle job plan.'],
      sustain: ['Roll change time on the daily board.', 'Leak tags counted weekly.', 'Alignment records audited quarterly.'],
      q: ['Roll changes are the largest loss. Which pillar leads the response?', 'Focused improvement, using SMED.', ['Autonomous maintenance.', 'Office TPM.', 'Early equipment management.'], 'A setup loss is attacked by a focused improvement team applying SMED.'],
      src: [SRC.shingo, SRC.nakajima] },
    { key: 'gbx', title: 'Industrial gearbox failures', unit: 'tonnes', period: '26 weeks', perYear: 2, margin: 60, marginNote: 'price less material and energy',
      process: 'A bar mill\u2019s cooling bed is driven by four helical-bevel gearboxes. A gearbox failure stops the bed and the mill behind it.',
      processList: ['Four cooling bed drive gearboxes, splash lubricated.', 'Breathers, oil seals and sight glasses.', 'Mill stops if any drive fails.'],
      current: 'Gearbox failures have risen. Oil is changed yearly. Seals leak; breathers are blocked or missing.',
      symptoms: ['Five gearbox failures in six months, each with a long wait for a rebuilt unit.', 'Oil milky in two boxes.', 'No oil analysis.'],
      data: { ppt: 3000, rate: 85, setupH: 120, minorH: 30, speedH: 45, defects: 1200, startup: 900, pmCost: 3000, modes: [{ m: 'Gear and bearing failure', n: 5, rep: 6, wait: 18, cost: 24000 }, { m: 'Seal leak repair', n: 8, rep: 1.5, wait: 0.5, cost: 600 }] },
      dataNote: 'Each gearbox failure needs a rebuilt unit from the repair shop; there is one spare and it was in repair twice.',
      losses: 'Gear and bearing failures dominate: few events, very long downtime, mostly waiting for a rebuilt unit.',
      evidence: 'Teardown reports show water-contaminated oil, rusted bearing races and micropitting. The bed is sprayed with water; breathers are open and seals leak.',
      causes: [['Gear and bearing failure', 'Water in oil; rust; micropitting', 'Physical: water contamination. Latent: open breathers; no oil sampling; seal leaks tolerated.'], ['Seal leak', 'Worn lips, sprayed area', 'Physical: water and scale on seals. Latent: no seal guards.']],
      strategy: [['Gear and bearing failure', 'Wear-out accelerated by contamination; mill stops', 'Desiccant breathers; quarterly oil analysis; vibration route; second spare', 'Remove the cause and gain warning time.'], ['Seal leak', 'Evident, frequent', 'AM leak check; seal guards', 'Operators see it first.']],
      cms: [{ t: 'Desiccant breathers and seal guards; AM leak checks', cut: { 0: 0.5, 1: 0.6 }, why: 'Half the gearbox failures; 60% fewer seal leaks', once: 6000, yearly: 2000 }, { t: 'Quarterly oil analysis and monthly vibration route', rep: { 0: 5 }, wait: { 0: 2 }, why: 'Failures found early can be planned with a unit ready: wait 2 h', once: 0, yearly: 9000, pm: 2000 }, { t: 'Second spare gearbox', wait: {}, why: 'Covers repair-shop turnaround (included in the wait above)', once: 32000, yearly: 8000 }],
      risks: ['Spare gearbox capital and holding cost.', 'Oil analysis must be acted on, or it is cost only.', 'The estimate of halving failures depends on keeping water out.'],
      recommend: ['Fit breathers and guards at once; take baseline oil samples.', 'Start the vibration route on all four boxes.', 'Buy the second spare only if failures continue after three months.'],
      sustain: ['Oil water content on the dashboard.', 'AM leak checks audited.', 'Teardown report for every failure.'],
      q: ['Teardowns show water in the oil and rusted bearings. What is the first countermeasure?', 'Stop water getting in: desiccant breathers, seal guards and leak checks.', ['Change oil every month.', 'Buy a stronger gearbox.', 'Run to failure.'], 'Remove the contamination source first.'],
      src: [SRC.mobley, SRC.iso4406] },
    { key: 'hyd', title: 'Hydraulic system reliability', unit: 'parts', period: '13 weeks', perYear: 4, margin: 7, marginNote: 'price less steel and energy',
      process: 'A 1,600-tonne forging press is driven by a hydraulic power unit with variable pumps, accumulators, filters and proportional valves.',
      processList: ['Hydraulic power unit: tank, pumps, filters, cooler.', 'Press cylinders and proportional valves.', 'Hoses to the moving crosshead.'],
      current: 'Pump wear, valve sticking and hose bursts stop the press. Oil runs hot in summer.',
      symptoms: ['Pumps replaced twice a year.', 'Proportional valves stick.', 'Two hose bursts in a quarter, one near people.'],
      data: { ppt: 1400, rate: 120, setupH: 90, minorH: 35, speedH: 80, defects: 2100, startup: 1300, pmCost: 6000, modes: [{ m: 'Pump wear', n: 2, rep: 8, wait: 10, cost: 14000 }, { m: 'Valve sticking', n: 10, rep: 1.5, wait: 0.5, cost: 1800 }, { m: 'Hose burst', n: 2, rep: 2, wait: 0.5, cost: 2600 }, { m: 'Oil overheating stop', n: 6, rep: 1, wait: 0.3, cost: 300 }] },
      dataNote: 'Oil cleanliness was measured once: ISO 4406 code 22/20/17 against a target of 17/15/12 for proportional valves.',
      losses: 'Breakdowns and speed loss (the press slows when oil is hot) are the largest losses.',
      evidence: 'Oil far dirtier than the valve maker\u2019s target; cooler fouled; hoses abraded where they rub.',
      causes: [['Pump wear and valve sticking', 'ISO code 22/20/17', 'Physical: particle contamination. Latent: no cleanliness target; breather open.'], ['Hose burst', 'Abrasion marks', 'Physical: rubbing. Latent: no hose inspection or routing standard.'], ['Overheating', 'Cooler fouled', 'Latent: cooler not on any PM.']],
      strategy: [['Contamination', 'Root cause of wear and sticking', 'Cleanliness target with oil analysis; kidney-loop filtration', 'Removes the common cause.'], ['Hose burst', 'Safety consequence', 'AM visual check; hose replacement on condition; whip restraints and sleeves', 'Safety requires prevention and containment.'], ['Overheating', 'Speed loss', 'Cooler cleaning on differential temperature', 'Condition-based.']],
      cms: [{ t: 'Cleanliness target 17/15/12, kidney-loop filter, sealed breather, oil analysis', cut: { 0: 0.5, 1: 0.6 }, speed: 0.2, why: 'Half the pump wear, 60% fewer valve sticks', once: 15000, yearly: 4500 }, { t: 'Hose routing, sleeves and AM hose inspection', cut: { 2: 0.75 }, why: '75% fewer bursts', once: 5000, yearly: 1500 }, { t: 'Cooler cleaning on temperature difference', cut: { 3: 0.7 }, speed: 0.3, why: '70% fewer overheating stops; less slow running', once: 0, yearly: 3000 }],
      risks: ['Hose work is specialist work under isolation of stored energy (accumulators).', 'Kidney-loop filter needs its own maintenance.', 'Improvement in valves may take months as old damage remains.'],
      recommend: ['Set the cleanliness target and filter the oil first.', 'Re-route and sleeve hoses; add restraints.', 'Add cooler cleaning to CBM.'],
      sustain: ['ISO code monthly on the dashboard.', 'Hose inspection in the AM checklist with photos of normal.', 'Hydraulic training for two more technicians.'],
      q: ['Which single condition explains both pump wear and valve sticking here?', 'Particle contamination of the oil.', ['Hot weather.', 'Operator error.', 'Wrong pump model.'], 'Cleanliness far above target damages both pumps and valves.'],
      src: [SRC.iso4406, SRC.mobley] },
    { key: 'auto', title: 'Automotive assembly equipment', unit: 'bodies', period: '13 weeks', perYear: 4, margin: 120, marginNote: 'contribution a body shell to the vehicle',
      process: 'A body-in-white welding line: robots spot weld, conveyors move bodies between stations, fixtures clamp parts.',
      processList: ['24 welding robots with servo guns and tip dressers.', 'Skid conveyors between stations.', 'Pneumatic clamp fixtures.'],
      current: 'The line has high availability but frequent short stops from tip dressing faults and clamp sensor faults.',
      symptoms: ['Many stops under five minutes each shift.', 'Weld tip wear causes quality checks to fail.', 'Clamp sensors fail and are bypassed temporarily, a safety concern.'],
      data: { ppt: 1300, rate: 55, setupH: 20, minorH: 95, speedH: 30, defects: 650, startup: 120, pmCost: 25000, modes: [{ m: 'Robot servo fault', n: 9, rep: 1, wait: 0.4, cost: 2800 }, { m: 'Conveyor skid jam', n: 20, rep: 0.4, wait: 0.2, cost: 150 }, { m: 'Clamp sensor failure', n: 25, rep: 0.3, wait: 0.2, cost: 120 }] },
      dataNote: 'Minor stops are recorded automatically by the line controller.',
      losses: 'Minor stops are the largest loss, larger than breakdowns.',
      evidence: 'Tip dresser blades are worn; clamp sensors are damaged by weld spatter; skid jams occur at one transfer.',
      causes: [['Minor stops (tip dressing)', 'Dresser blade wear logs', 'Latent: blade change only on failure.'], ['Clamp sensor failure', 'Spatter on sensors', 'Physical: spatter. Latent: no shields; bypass culture.'], ['Skid jam', 'Location data', 'Physical: worn guide at one transfer.']],
      strategy: [['Tip dressing', 'Wear-out', 'Time-based blade change by count', 'Predictable wear.'], ['Clamp sensors', 'Random, evident; safety function', 'Shields, AM daily function check; never bypass', 'Protective function must be kept.'], ['Skid jam', 'Chronic', 'Focused improvement on the transfer', 'Single location.']],
      cms: [{ t: 'Dresser blade change by count; AM tip checks', minor: 0.4, defects: 0.3, why: '40% fewer minor stops; 30% fewer weld defects', once: 2000, yearly: 6000 }, { t: 'Spatter shields and daily function check of clamp sensors; bypass prohibited', cut: { 2: 0.7 }, why: '70% fewer sensor failures', once: 8000, yearly: 1000 }, { t: 'Rebuild transfer guide', cut: { 1: 0.6 }, why: '60% fewer skid jams', once: 6000, yearly: 0 }],
      risks: ['Sensor bypasses must be removed and controlled by site procedure; any bypass needs formal authorization.', 'Blade change frequency must be checked against weld quality.', 'Gains in minor stops show only if automatic recording continues.'],
      recommend: ['Remove all informal bypasses at once and fit shields.', 'Set blade change by count.', 'Rebuild the transfer guide.'],
      sustain: ['Minor stops by cause on the line board.', 'Bypass register audited weekly by safety.', 'Weld quality trend linked to dresser changes.'],
      q: ['Operators bypass a failing clamp sensor to keep the line running. What is the right response?', 'Stop the practice, restore the sensor function, fit shields and add a daily function check; any bypass needs formal authorization.', ['Keep the bypass while it helps output.', 'Remove the sensors.', 'Ignore it if no one is hurt.'], 'Protective devices must never be bypassed informally.'],
      src: [SRC.nakajima, SRC.osha] },
    { key: 'pack', title: 'Packaging line maintenance', unit: 'bundles', period: '13 weeks', perYear: 4, margin: 9, marginNote: 'value of a bundle shipped on time, after strapping and labels',
      process: 'A tube bundling and strapping line: tubes are counted, formed into hexagonal bundles, strapped, labelled and weighed.',
      processList: ['Counter and bundle former.', 'Two strapping heads.', 'Labeller and scale.'],
      current: 'Strapping heads jam and miss straps; labels fail to apply. Changeovers between bundle sizes take long.',
      symptoms: ['Strapping head jams every hour.', 'Labels misapplied, bundles relabelled by hand.', 'Size changeovers 50 minutes.'],
      data: { ppt: 1500, rate: 40, setupH: 130, minorH: 120, speedH: 50, defects: 1800, startup: 300, pmCost: 4000, modes: [{ m: 'Strapping head failure', n: 16, rep: 1.2, wait: 0.5, cost: 900 }, { m: 'Labeller fault', n: 12, rep: 0.6, wait: 0.3, cost: 200 }, { m: 'Bundle former drive', n: 2, rep: 4, wait: 3, cost: 4500 }] },
      dataNote: 'Defects are bundles restrapped or relabelled.',
      losses: 'Minor stops and setups are larger than breakdowns.',
      evidence: 'Strap dust and debris in the heads; heads cleaned only when they fail. Label applicator pad worn.',
      causes: [['Strapping jams', 'Debris in feed track', 'Latent: no cleaning standard.'], ['Labels', 'Worn pad', 'Latent: no replacement interval.'], ['Changeover', 'Time study', 'Method: no SMED.']],
      strategy: [['Strapping head', 'Chronic, cleanliness-driven', 'AM cleaning each shift; head swap kit', 'Remove cause; quick swap.'], ['Labeller', 'Wear-out', 'Time-based pad change', 'Predictable.'], ['Changeover', 'Setup loss', 'SMED', 'Method.']],
      cms: [{ t: 'AM cleaning of strapping heads each shift; spare head for quick swap', cut: { 0: 0.6 }, minor: 0.5, rep: { 0: 0.5 }, why: '60% fewer head failures; half the minor stops; repair by swap 0.5 h', once: 12000, yearly: 4000 }, { t: 'Labeller pad change by count', cut: { 1: 0.7 }, defects: 0.4, why: '70% fewer labeller faults; 40% fewer relabels', once: 0, yearly: 1200 }, { t: 'SMED for size changes', setup: 0.4, why: '40% less setup', once: 9000, yearly: 0 }],
      risks: ['Spare head needs its own maintenance.', 'Cleaning time must fit the shift.', 'Output gains matter only if the mill can feed more tubes.'],
      recommend: ['Start AM cleaning with a one-point lesson.', 'Buy the spare head.', 'Run SMED with the crew.'],
      sustain: ['Minor stops per hour on the line board.', 'AM audit monthly.', 'Changeover times recorded.'],
      q: ['The packaging line can now bundle faster than the mill makes tubes. What does that mean for the output value?', 'Extra packaging capacity adds no output; count only cost and quality savings.', ['Count the full output value.', 'Increase mill speed to match.', 'Nothing.'], 'Benefits are real only where the constraint is.'],
      src: [SRC.shingo, SRC.jipmAM] },
    { key: 'conv', title: 'Warehouse conveyor reliability', unit: 'totes', period: '13 weeks', perYear: 4, margin: 1.1, marginNote: 'value of a tote handled on time (avoided overtime and late penalties)',
      process: 'A distribution centre moves totes of fasteners on 1.2 km of roller and belt conveyor with merges, diverters and a sorter.',
      processList: ['Motor-driven roller zones.', 'Belt merges and diverters.', 'Sorter with photo-eyes.'],
      current: 'Roller bearing seizures, belt tracking and photo-eye faults stop zones; late orders build up.',
      symptoms: ['Seized rollers found only when they stop.', 'The same belt tracks off weekly.', 'Dust on photo-eyes.'],
      data: { ppt: 1100, rate: 1800, setupH: 0, minorH: 70, speedH: 40, defects: 9000, startup: 2000, pmCost: 3000, modes: [{ m: 'Roller seizure', n: 30, rep: 0.5, wait: 0.4, cost: 120 }, { m: 'Belt mistracking', n: 13, rep: 0.8, wait: 0.3, cost: 200 }, { m: 'Photo-eye fault', n: 22, rep: 0.3, wait: 0.3, cost: 90 }, { m: 'Drive motor failure', n: 3, rep: 2, wait: 2, cost: 1900 }] },
      dataNote: 'Defects are mis-sorted totes needing rework.',
      losses: 'Many small failures add up; repeat belt mistracking is a clear repeat failure.',
      evidence: 'Ultrasound finds noisy rollers weeks before seizure. Mistracking follows a bent frame. Photo-eyes dusty.',
      causes: [['Roller seizure', 'Ultrasound', 'Wear-out and contamination; no inspection.'], ['Belt mistracking', 'Same belt each time', 'Physical: frame damaged by forklift. Repeat failure.'], ['Photo-eye', 'Dust', 'No cleaning standard.']],
      strategy: [['Roller seizure', 'Random with warning', 'Monthly ultrasound walk; change in window', 'Warning time exists.'], ['Mistracking', 'Repeat failure', 'Repair frame; forklift guard', 'Remove cause.'], ['Photo-eye', 'Cleanliness', 'AM weekly cleaning', 'Simple operator task.']],
      cms: [{ t: 'Monthly ultrasound walk and planned roller changes', cut: { 0: 0.7 }, why: '70% fewer seizures in service', once: 6000, yearly: 4000 }, { t: 'Frame repair and forklift guard', cut: { 1: 0.85 }, why: 'Repeat mistracking removed', once: 4500, yearly: 0 }, { t: 'AM photo-eye cleaning', cut: { 2: 0.6 }, defects: 0.3, why: '60% fewer eye faults; fewer mis-sorts', once: 0, yearly: 1500 }],
      risks: ['Conveyors are often accessed by people: guards and lockout rules apply to every roller change.', 'Ultrasound skill needs training.'],
      recommend: ['Fix the frame and fit the guard this week.', 'Start the ultrasound walk with training.', 'Add photo-eye cleaning to the AM checklist.'],
      sustain: ['Repeat failure rate tracked monthly.', 'Ultrasound findings closed within two weeks.'],
      q: ['The same belt mistracks every week. What should happen on the second occurrence?', 'Trigger a root cause analysis; here a bent frame was the cause.', ['Re-track it again.', 'Replace the belt every week.', 'Ignore it.'], 'Repeat failures mean the cause is still there.'],
      src: [SRC.campbell, SRC.mobley] },
    { key: 'motor', title: 'Industrial motor maintenance', unit: 'tonnes', period: '26 weeks', perYear: 2, margin: 40, marginNote: 'price less material and energy',
      process: 'A rolling mill\u2019s auxiliary drives: 60 low-voltage induction motors on pumps, fans and conveyors, and four medium-voltage motors on main fans.',
      processList: ['60 LV motors, many in dusty areas.', 'Four MV fan motors, critical.', 'Motor control centres.'],
      current: 'Motors burn out after cooling fins clog; bearings fail after over-greasing; MV motors have no condition monitoring.',
      symptoms: ['Six LV motor burnouts in six months.', 'Bearing failures soon after greasing.', 'One MV motor failure stopped the mill for a day.'],
      data: { ppt: 3000, rate: 70, setupH: 100, minorH: 40, speedH: 50, defects: 900, startup: 700, pmCost: 4000, modes: [{ m: 'LV motor burnout', n: 6, rep: 3, wait: 1, cost: 3500 }, { m: 'Motor bearing failure', n: 9, rep: 2.5, wait: 0.5, cost: 1500 }, { m: 'MV motor failure', n: 1, rep: 12, wait: 20, cost: 60000 }] },
      dataNote: 'Burnouts confirmed by insulation tests; bearing failures by teardown.',
      losses: 'One MV failure is the largest single loss; LV burnouts and bearing failures are frequent.',
      evidence: 'Clogged fins on failed LV motors; bearings packed with grease; MV motor insulation degraded over years without testing.',
      causes: [['LV burnout', 'Clogged fins, thermal images', 'Contamination; no cleaning standard.'], ['Bearing failure', 'Over-packed grease', 'Human: greasing by feel. Latent: no grease quantity standard.'], ['MV failure', 'Insulation test history absent', 'Latent: no testing program.']],
      strategy: [['LV burnout', 'Random, cleanliness-driven', 'AM fin cleaning (motor isolated); IR route', 'Remove cause; detect heat.'], ['Bearing failure', 'Induced by maintenance', 'Grease quantity standard; ultrasound-assisted greasing by trained technicians', 'Stop the induced failure.'], ['MV failure', 'Rare, very high consequence', 'Annual insulation tests; online partial discharge on MV; spare motor', 'High consequence, warning available.']],
      cms: [{ t: 'AM fin cleaning with isolation; quarterly IR route', cut: { 0: 0.7 }, why: '70% fewer burnouts', once: 3000, yearly: 5000 }, { t: 'Grease quantity standard; ultrasound-assisted greasing', cut: { 1: 0.6 }, why: '60% fewer bearing failures', once: 4000, yearly: 2000 }, { t: 'MV insulation testing and partial discharge monitoring; spare motor', cut: { 2: 0.5 }, wait: { 2: 6 }, why: 'Half the MV failure risk; wait 6 h with spare', once: 85000, yearly: 12000 }],
      risks: ['MV testing is specialist electrical work under strict safety rules.', 'Spare MV motor is large capital; one MV failure per year is itself uncertain (based on one event).', 'Over-cleaning with water can harm motors; use the approved method.'],
      recommend: ['Start fin cleaning and the grease standard: low cost.', 'Commission insulation testing of MV motors before buying the spare.', 'Decide on the spare after the test results.'],
      sustain: ['IR route findings tracked.', 'Grease records per motor.', 'MV test trends reviewed yearly.'],
      q: ['Bearings fail soon after greasing. What is the most likely cause?', 'Over-greasing: too much grease raises temperature and damages bearings.', ['Too little grease.', 'Wrong motor size.', 'Voltage imbalance.'], 'Motor bearings need the right quantity; more is not better.'],
      src: [SRC.mobley, SRC.campbell] }
  ];

  C.cases = C.cases || {};
  CASES.forEach(function (cs) { var b = build(cs); C.cases[cs.key] = b.secs; cs.result = b.R; });
  C.levels[8] = {
    title: JD.cfg.levelTitles[8], color: '#7FB77E',
    intro: 'Eight case studies: a pipe mill, a rolling mill, gearboxes, hydraulics, automotive assembly, packaging, warehouse conveyors and motors. Each follows the same twelve steps from the equipment and its data to sustaining the result. All datasets are illustrative and every figure is computed from the case\u2019s own data.',
    objectives: ['Work from equipment data to losses, metrics and causes.', 'Choose a maintenance strategy for each failure mode and justify it.', 'Estimate the effect of countermeasures, separating output value from cost savings.', 'Identify risks, implementation steps and sustainability requirements.'],
    lessons: CASES.map(function (cs, i) { return { id: '8.' + (i + 1), title: 'Case ' + (i + 1) + ': ' + cs.title, case: cs.key }; })
  };
})(typeof window !== 'undefined' ? window : globalThis);
