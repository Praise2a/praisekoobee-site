/* Total Productive Maintenance academy: the equipment reliability model. No DOM. The 3D view and the flat view only draw what this model reports.
   Tube Mill 2 (illustrative): a welded steel tube mill finishing line with eight assets in series. The model steps through time in 6-minute steps.
   Each failure mode has a hidden defect that starts at random (constant hazard, or Weibull on the part's running hours for wear-out modes), grows to a
   functional failure over its P-F interval, and can be found on the way by the inspections in force. Poor basic conditions (dirt, missing lubrication,
   loose fasteners) raise the chance that a defect starts: this is forced deterioration, the part of failure that autonomous maintenance removes.
   Decisions change only the inputs: inspections, cleaning and lubrication standards, preventive tasks and their intervals, condition monitoring,
   spares, improvement projects and the saw blade change interval. Results come out of the run; nothing is set by hand.
   Common random numbers: every failure mode and every source of minor stops has its own random stream, drawn every step whatever the strategy,
   so two strategies run on the same seed see the same underlying luck. */
(function (g) {
  var JD = g.JD = g.JD || {}, T = JD.tpm = JD.tpm || {}, rngOf = JD.rng;
  var DT = 0.1; /* hours a step */
  T.DT = DT;

  /* ---------------- the plant (all data illustrative) ---------------- */
  var ASSETS = [
    { id: 'MTR', name: 'Main drive motor', kind: 'motor', crit: 'A', rav: 260000, am: { clean: true, lube: false, tighten: false }, stopClean: false, decay: { c: 1 / 420, l: 1 / 900, t: 1 / 1400 }, what: '450 kW induction motor driving the forming and sizing stands through the reduction gearbox.' },
    { id: 'GBX', name: 'Main reduction gearbox', kind: 'gearbox', crit: 'A', rav: 310000, am: { clean: true, lube: true, tighten: false }, stopClean: false, decay: { c: 1 / 600, l: 1 / 1800, t: 1 / 1600 }, what: 'Two-stage helical reducer with an oil sump, sight glass, breather and output shaft seal.' },
    { id: 'BRG', name: 'Forming stand bearings', kind: 'bearing', crit: 'A', rav: 140000, am: { clean: true, lube: false, tighten: false }, stopClean: false, decay: { c: 1 / 380, l: 1 / 60, t: 1 / 1200 }, what: 'Spherical roller bearings in plummer blocks on the forming and sizing stand shafts, greased by the central lubrication system.' },
    { id: 'SAW', name: 'Flying cut-off saw', kind: 'saw', crit: 'A', rav: 420000, am: { clean: true, lube: false, tighten: true }, stopClean: true, decay: { c: 1 / 240, l: 1 / 900, t: 1 / 500 }, what: 'Carriage-mounted cold saw that travels with the tube, clamps it hydraulically and cuts it to length.' },
    { id: 'CNV', name: 'Runout roller conveyor', kind: 'conveyor', crit: 'B', rav: 95000, am: { clean: true, lube: true, tighten: true }, stopClean: true, decay: { c: 1 / 200, l: 1 / 80, t: 1 / 420 }, what: 'Chain-driven roller table that carries cut tubes to the inspection bench and bundling.' },
    { id: 'HPU', name: 'Hydraulic power unit', kind: 'hydraulic', crit: 'A', rav: 120000, am: { clean: true, lube: true, tighten: true }, stopClean: false, decay: { c: 1 / 520, l: 1 / 1200, t: 1 / 700 }, what: 'Tank, pump and motor, filters, accumulator and hoses supplying the saw clamps and stand adjustment cylinders.' },
    { id: 'CLS', name: 'Mill coolant system', kind: 'cooling', crit: 'B', rav: 85000, am: { clean: true, lube: false, tighten: true }, stopClean: false, decay: { c: 1 / 450, l: 1 / 2000, t: 1 / 1500 }, what: 'Coolant pumps, plate heat exchanger and cooling tower that cool the forming rolls and the weld area.' },
    { id: 'LUB', name: 'Central lubrication system', kind: 'lube', crit: 'B', rav: 28000, am: { clean: true, lube: true, tighten: false }, stopClean: false, decay: { c: 1 / 800, l: 1 / 150, t: 1 / 2000 }, what: 'Grease pump, reservoir and progressive distributor blocks feeding the stand bearings and conveyor rollers. Its "lubrication" condition is the reservoir level.' }
  ];
  T.ASSETS = ASSETS;
  /* Failure modes. type 'wear' = Weibull(beta, eta) on running hours since renewal; 'random' = constant rate (per running hour).
     f: forced-deterioration factors on (1 - condition). pf = mean P-F interval in running hours. det: technique -> [probability, minimum progress].
     stop: whether the functional failure stops the line. ttr = mean restore hours after a breakdown; pr = hours for a planned repair.
     cost: parts and materials for a breakdown and for a planned repair; spare: spare part id; col: collateral note. */
  var MODES = [
    { id: 'm1', asset: 'MTR', name: 'Motor bearing wear', type: 'wear', beta: 2.2, eta: 2600, f: { l: 0.99, c: 0.17 }, pf: 300, det: { vib: [0.85, 0.15], ir: [0.5, 0.4], insp: [0.45, 0.6], vis: [0.25, 0.75] }, cue: 'vib', stop: true, ttr: 6, pr: 3, cost: [2400, 900], spare: 'mbrg', col: 'Shaft journal damage adds 4 h and $1,800.', colH: 4, colC: 1800 },
    { id: 'm2', asset: 'MTR', name: 'Winding overheating (blocked cooling fins)', type: 'random', rate: 1 / 1806, f: { c: 2.31 }, pf: 160, det: { ir: [0.85, 0.3], online: [0.95, 0.25], vis: [0.5, 0.5], insp: [0.5, 0.5] }, cue: 'hot', speed: [0.5, 0.92], stop: true, ttr: 14, pr: 2, cost: [18000, 600], spare: 'motor', col: 'Burnt winding: motor swapped for the spare or rewound.' },
    { id: 'g1', asset: 'GBX', name: 'Gear tooth pitting', type: 'wear', beta: 2.8, eta: 5200, f: { l: 0.83, c: 0.17 }, pf: 600, det: { vib: [0.85, 0.1], oil: [0.8, 0.1], insp: [0.3, 0.7] }, cue: 'vib', stop: true, ttr: 30, pr: 12, cost: [35000, 14000], spare: 'gearset', col: 'Broken teeth damage bearings and the casing.' },
    { id: 'g2', asset: 'GBX', name: 'Output shaft seal leak', type: 'random', rate: 1 / 521, f: { c: 0.66, t: 0.33 }, pf: 220, det: { vis: [0.8, 0.3], insp: [0.7, 0.3], ultra: [0.4, 0.3] }, cue: 'leak', stop: true, ttr: 3, pr: 1.5, cost: [450, 250], spare: 'seal', col: 'Oil lost from the sump; gear lubrication suffers until refilled.' },
    { id: 'b1', asset: 'BRG', name: 'Stand bearing failure (lubrication starvation)', type: 'random', rate: 1 / 833, f: { l: 2.31, c: 0.66 }, pf: 120, det: { vib: [0.85, 0.15], ultra: [0.75, 0.1], ir: [0.6, 0.4], insp: [0.4, 0.6], vis: [0.35, 0.65] }, cue: 'hot', stop: true, ttr: 5, pr: 1.5, cost: [1800, 600], spare: 'sbrg', col: 'Seized bearing scores the roll shaft: $3,000 more.', colH: 2, colC: 3000 },
    { id: 'b2', asset: 'BRG', name: 'Stand bearing fatigue (wear-out)', type: 'wear', beta: 2.5, eta: 3400, f: { l: 0.5, c: 0.33 }, pf: 400, det: { vib: [0.85, 0.15], ultra: [0.6, 0.2], ir: [0.5, 0.4], insp: [0.4, 0.6], vis: [0.3, 0.7] }, cue: 'vib', stop: true, ttr: 5, pr: 1.5, cost: [1800, 600], spare: 'sbrg', colH: 2, colC: 3000 },
    { id: 's1', asset: 'SAW', name: 'Carriage drive belt failure', type: 'wear', beta: 3, eta: 900, f: { c: 0.5, t: 0.5 }, pf: 80, det: { vis: [0.6, 0.5], insp: [0.65, 0.4] }, cue: 'wear', stop: true, ttr: 2.5, pr: 1, cost: [650, 450], spare: 'belt' },
    { id: 's2', asset: 'SAW', name: 'Clamp misadjustment', type: 'random', rate: 1 / 111, f: { t: 0.99 }, pf: 30, det: { vis: [0.5, 0.4], insp: [0.4, 0.4] }, cue: 'defect', defect: [0.3, 0.035], stop: true, adjust: true, ttr: 0.6, pr: 0.4, cost: [0, 0] },
    { id: 'c1', asset: 'CNV', name: 'Roller bearing seizure', type: 'random', rate: 1 / 261, f: { l: 1.32, c: 0.66 }, pf: 60, det: { vis: [0.5, 0.5], ultra: [0.7, 0.2], vib: [0.4, 0.3], insp: [0.5, 0.5] }, cue: 'noise', minor: [0.5, 0.8], stop: true, ttr: 1.2, pr: 0.5, cost: [250, 180], spare: 'roller' },
    { id: 'c2', asset: 'CNV', name: 'Drive chain wear', type: 'wear', beta: 2.5, eta: 1500, f: { l: 0.99, c: 0.33 }, pf: 200, det: { vis: [0.7, 0.4], insp: [0.7, 0.4] }, cue: 'wear', stop: true, ttr: 3, pr: 1.5, cost: [900, 700], spare: 'chain' },
    { id: 'h1', asset: 'HPU', name: 'Pump internal wear', type: 'wear', beta: 2, eta: 3000, f: { c: 0.99 }, pf: 500, det: { oil: [0.8, 0.1], vib: [0.5, 0.3], vis: [0.4, 0.5], insp: [0.5, 0.5] }, cue: 'pressure', speed: [0.5, 0.85], stop: true, ttr: 8, pr: 4, cost: [7500, 4200], spare: 'pump' },
    { id: 'h2', asset: 'HPU', name: 'Hose leak', type: 'random', rate: 1 / 330, f: { c: 0.33, t: 0.66 }, pf: 100, det: { vis: [0.85, 0.2], insp: [0.7, 0.2], ultra: [0.5, 0.2] }, cue: 'leak', stop: true, ttr: 2, pr: 0.8, cost: [400, 300], spare: 'hose', env: 1500, col: 'Hose burst: fluid on the floor, clean-up and an environmental report.' },
    { id: 'h3', asset: 'HPU', name: 'Return filter blocked', type: 'random', rate: 1 / 226, f: { c: 0.99 }, pf: 80, det: { vis: [0.6, 0.3], insp: [0.6, 0.3], oil: [0.5, 0.3] }, cue: 'gauge', minor: [0.5, 0.6], stop: true, ttr: 1, pr: 0.4, cost: [220, 180] },
    { id: 'k1', asset: 'CLS', name: 'Heat exchanger fouling', type: 'random', rate: 1 / 295, f: { c: 0.66 }, pf: 300, det: { vis: [0.6, 0.4], ir: [0.7, 0.3], online: [0.95, 0.25], insp: [0.5, 0.4] }, cue: 'hot', speed: [0.4, 0.9], defect: [0.6, 0.005], stop: true, ttr: 6, pr: 5, cost: [1200, 600] },
    { id: 'k2', asset: 'CLS', name: 'Coolant pump seal failure', type: 'random', rate: 1 / 903, f: { c: 0.5 }, pf: 150, det: { vis: [0.7, 0.3], vib: [0.6, 0.3], insp: [0.6, 0.3] }, cue: 'leak', stop: true, ttr: 4, pr: 1.5, cost: [1500, 700], spare: 'cseal' },
    { id: 'l1', asset: 'LUB', name: 'Distributor block blocked', type: 'random', rate: 1 / 181, f: { c: 0.66 }, pf: 40, det: { vis: [0.75, 0.3], insp: [0.6, 0.3], alarm: [0.95, 0.2] }, cue: 'gauge', stop: false, hidden: true, ttr: 1, pr: 0.5, cost: [150, 150] }
  ];
  T.MODES = MODES;
  T.SPARES = { mbrg: ['Motor bearing set', 900, 24, 7], motor: ['Spare drive motor (or rental)', 0, 48, 42], gearset: ['Gear set', 14000, 96, 42], seal: ['Gearbox output seal', 120, 8, 5], sbrg: ['Stand bearing', 600, 12, 10], belt: ['Saw carriage belt', 450, 8, 5], roller: ['Conveyor roller', 180, 6, 5], chain: ['Conveyor drive chain', 700, 16, 7], pump: ['Hydraulic pump', 4200, 48, 21], hose: ['Hydraulic hose assembly', 300, 6, 3], cseal: ['Coolant pump seal kit', 700, 16, 7] };
  /* spare: [name, unit value $, expedited wait hours when none in stock, normal lead days to replenish] */
  T.SPARE_EXPEDITE = 650; /* $ per expedited part */
  /* Preventive tasks. renew: modes reset to as-new (any hidden defect removed, wear age to zero). restore: conditions restored. people x hours of labour. */
  T.PM = {
    pm_lube: { name: 'Lubrication route: regrease motor, top up gearbox, refill grease reservoir, lubricate conveyor chain', asset: 'LUB', hours: 3, people: 1, parts: 90, restore: { MTR: { l: 1 }, GBX: { l: 1 }, LUB: { l: 1 }, CNV: { l: 1 } }, std: 1 },
    pm_insp: { name: 'Weekly mechanical inspection route (look, listen, feel from safe positions)', asset: 'ALL', hours: 4, people: 1, parts: 0, inspect: true, std: 1 },
    pm_bolt: { name: 'Check and retorque foundation, coupling and plummer block bolts', asset: 'BRG', hours: 2, people: 1, parts: 0, restore: { MTR: { t: 1 }, GBX: { t: 1 }, BRG: { t: 1 } }, std: 4 },
    pm_filter: { name: 'Change hydraulic return and pressure filters', asset: 'HPU', hours: 1, people: 1, parts: 180, renew: ['h3'], restore: { HPU: { c: 0.3 } }, std: 4 },
    pm_belt: { name: 'Replace saw carriage drive belt', asset: 'SAW', hours: 1, people: 1, parts: 450, renew: ['s1'], induced: 0.02, std: 6 },
    pm_chain: { name: 'Replace conveyor drive chain and sprockets', asset: 'CNV', hours: 3, people: 2, parts: 900, renew: ['c2'], induced: 0.02, std: 8 },
    pm_hx: { name: 'Clean coolant plate heat exchanger', asset: 'CLS', hours: 6, people: 2, parts: 300, renew: ['k1'], std: 8 },
    pm_hose: { name: 'Replace all hydraulic hoses', asset: 'HPU', hours: 3, people: 2, parts: 1200, renew: ['h2'], induced: 0.03, std: 26 },
    pm_mbrg: { name: 'Replace motor bearings', asset: 'MTR', hours: 6, people: 2, parts: 900, renew: ['m1'], induced: 0.03, std: 26 },
    pm_sbrg: { name: 'Replace forming stand bearings (full set)', asset: 'BRG', hours: 10, people: 3, parts: 4800, renew: ['b1', 'b2'], induced: 0.03, std: 26 },
    pm_pump: { name: 'Overhaul hydraulic pump', asset: 'HPU', hours: 8, people: 2, parts: 3000, renew: ['h1'], induced: 0.03, std: 26 }
  };
  T.PM_ORDER = ['pm_lube', 'pm_insp', 'pm_bolt', 'pm_filter', 'pm_belt', 'pm_chain', 'pm_hx', 'pm_hose', 'pm_mbrg', 'pm_sbrg', 'pm_pump'];
  T.PM_INTERVALS = [0, 1, 2, 4, 6, 8, 13, 26];
  /* Condition monitoring routes, by specialists or a contractor. cost per route; assets covered. */
  T.PDM = { vib: { name: 'Vibration analysis route', cost: 1100, assets: ['MTR', 'GBX', 'BRG', 'CNV', 'HPU', 'CLS'] }, ir: { name: 'Infrared thermography route', cost: 850, assets: ['MTR', 'BRG', 'CLS', 'HPU'] }, oil: { name: 'Oil analysis samples', cost: 260, assets: ['GBX', 'HPU'] }, ultra: { name: 'Ultrasound route (bearings and leaks)', cost: 600, assets: ['BRG', 'CNV', 'GBX', 'HPU'] } };
  T.ONLINE_COST = { install: 2800, week: 45 }; /* per asset: online vibration and temperature sensor with alarm */
  T.FI = {
    fi_guides: { name: 'Realign conveyor guides and fit product guides at the saw exit', cost: 6500, hours: 6, effect: 'Conveyor jams fall by about half; looseness affects the chain less.' },
    fi_filter: { name: 'Kidney-loop filtration and desiccant breather on the hydraulic tank', cost: 9800, hours: 4, effect: 'Hydraulic fluid stays clean three times longer; pump wear and filter blockage slow down.' },
    fi_shroud: { name: 'Fan cowl shroud and filtered cooling air for the drive motor', cost: 4200, hours: 3, effect: 'Dust builds up on the motor cooling fins about three times more slowly.' },
    fi_lubealarm: { name: 'Cycle indicator with alarm and inline filter on the lube distributors', cost: 3500, hours: 2, effect: 'A blocked distributor raises an alarm; blockages are half as frequent.' },
    fi_seal: { name: 'Labyrinth seal upgrade on the gearbox output shaft', cost: 5200, hours: 5, effect: 'Output seal leaks are less than half as likely.' },
    fi_blade: { name: 'Quick-change blade fixture on the saw (changeover reduction)', cost: 3800, hours: 2, effect: 'Blade changes take 8 minutes instead of 20.' }
  };
  T.SUDDEN = 0.2; /* share of defects that give little warning: their P-F interval is 15% of the usual length */
  T.AM_FREQ = { shift: 8, day: 24, week: 168 };
  T.RATES = { tech: 85, otMult: 1.5, operator: 55, margin: 14, holding: 0.25 };

  T.plant = function (level) {
    var adv = level === 'advanced';
    return {
      name: 'Tube Mill 2 finishing line (illustrative)', level: level || 'intermediate', days: 91, ict: 0.1,
      prodDays: adv ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 4], windowDay: adv ? 6 : 5, windowStart: 8, windowHours: 8, crew: adv ? 3 : 4,
      sizeChanges: 2, sizeChangeMin: 45, bladeChangeMin: 20, minorBase: { CNV: 1.3, SAW: 0.5 }, minorMean: 3, startupScrap: 60, mondayScrap: 40,
      response: 0.3, overflow: 'defer', expediteMult: adv ? 1.5 : 1
    };
  };
  /* decisions: what the learner (or a strategy) chooses */
  T.blankDecisions = function () {
    var pm = {}; T.PM_ORDER.forEach(function (k) { pm[k] = 0; });
    return { am: { clean: false, lube: false, tighten: false, inspect: false, criteria: false, freq: 'day', assets: [] }, pm: pm, pdm: { vib: 0, ir: 0, oil: 0, ultra: 0 }, online: [], spares: { belt: 1, roller: 2, hose: 1, sbrg: 1 }, fi: [], blade: 24, overflow: 'defer' };
  };
  T.STRATEGIES = {
    reactive: { name: 'Reactive (run to failure)', blurb: 'Fix what breaks. No inspections, no lubrication standard, a few common spares on the shelf.', dec: function () { return T.blankDecisions(); } },
    preventive: { name: 'Preventive (time-based)', blurb: 'A weekly lubrication and inspection route, and fixed-interval replacement of wearing parts, whatever their condition.', dec: function () { var d = T.blankDecisions(); T.PM_ORDER.forEach(function (k) { d.pm[k] = T.PM[k].std; }); d.spares = { belt: 2, roller: 4, hose: 2, sbrg: 2, chain: 1, seal: 1, cseal: 1, mbrg: 1 }; d.blade = 16; return d; } },
    predictive: { name: 'Predictive (condition monitoring routes)', blurb: 'Monthly vibration, thermography, oil analysis and ultrasound routes, a weekly lubrication route, and repairs planned when a route finds a defect.', dec: function () { var d = T.blankDecisions(); d.pm.pm_lube = 1; d.pm.pm_filter = 4; d.pdm = { vib: 4, ir: 4, oil: 4, ultra: 4 }; d.spares = { belt: 2, roller: 4, hose: 2, sbrg: 2, chain: 1, seal: 1, cseal: 1, mbrg: 1 }; d.blade = 16; return d; } },
    condition: { name: 'Condition-based (online sensors)', blurb: 'Online vibration and temperature sensors with alarms on the critical rotating assets, a weekly lubrication route, and repair when a threshold is crossed.', dec: function () { var d = T.blankDecisions(); d.pm.pm_lube = 1; d.pm.pm_filter = 4; d.online = ['MTR', 'GBX', 'BRG', 'HPU', 'CLS']; d.spares = { belt: 2, roller: 4, hose: 2, sbrg: 2, chain: 1, seal: 1, cseal: 1, mbrg: 1 }; d.blade = 16; return d; } },
    tpm: { name: 'TPM integrated', blurb: 'Operators clean, inspect, lubricate approved points and check fasteners every shift against a standard with clear limits; maintenance keeps the wear-out tasks that pay, monitors the critical assets and plans repairs; two focused improvement projects remove chronic causes.', dec: function () { var d = T.blankDecisions(); d.am = { clean: true, lube: true, tighten: true, inspect: true, criteria: true, freq: 'shift', assets: ASSETS.map(function (a) { return a.id; }) }; d.pm.pm_lube = 1; d.pm.pm_bolt = 4; d.pm.pm_filter = 4; d.pm.pm_belt = 6; d.pm.pm_chain = 8; d.pm.pm_hx = 8; d.pdm = { vib: 4, ir: 0, oil: 4, ultra: 0 }; d.fi = ['fi_guides', 'fi_filter', 'fi_lubealarm']; d.spares = { belt: 2, roller: 4, hose: 2, sbrg: 2, chain: 1, seal: 1, cseal: 1, mbrg: 1 }; d.blade = 12; return d; } }
  };
  T.STRAT_ORDER = ['reactive', 'preventive', 'predictive', 'condition', 'tpm'];
  T.ASSUMPTIONS = [
    'All data is illustrative: a fictional tube mill, not any real plant or company.',
    'Time moves in 6-minute steps. Parts age, and basic conditions get worse, only while the line runs.',
    'A defect starts at random: at a constant rate for random failure modes, or with a Weibull wear-out pattern on the part\u2019s running hours for wear modes. Poor cleanliness, lubrication or tightness multiply the chance of a start (forced deterioration).',
    'A started defect grows to a functional failure over its P-F interval, drawn around the stated mean. One defect in five gives little warning: its P-F interval is 15% of the usual length, so even good inspection misses some. On the way it can be found by an inspection that looks for it, with the stated probability once it is far enough along.',
    'A found defect is repaired in the next weekend maintenance window if the planner expects it to last; otherwise the line is stopped at short notice for a planned repair. A defect not found ends in a breakdown, with a longer repair, more costly parts, any collateral damage, and a wait for parts if none is in stock.',
    'Autonomous maintenance tasks are done by trained operators on approved points only. Cleaning restores cleanliness; lubrication restores only the points operators are approved to lubricate; fastener checks restore only designated external fasteners. Everything else is reported to maintenance.',
    'Preventive replacement resets the part to as-new, and carries a small chance of a maintenance-induced defect. Replacing a part on a schedule does nothing for a failure mode that is random.',
    'Planned work competes for the crew hours in the weekend window. Work that does not fit is deferred (PM compliance falls) or done in a planned stop, as you choose.',
    'Minor stops are short jams of about 3 minutes; their rate rises with dirt and looseness at the conveyor and saw. A breakdown restart scraps 60 tubes; the Monday start-up scraps 40.',
    'OEE follows the course definitions: planned stops (weekend window work, autonomous maintenance stops, project downtime) are outside planned production time; breakdowns, short-notice stops, setups and adjustments are availability losses.',
    'Costs: technician $85 an hour, weekend overtime at 1.5 times, operator $55 an hour, parts at the listed values, spares holding cost 25% a year, contribution margin $14 a good tube. Results show direction and rough size only.',
    'This is a training model. It does not replace an engineering assessment, a site procedure, a permit or the authorization of a competent person.'
  ];

  /* ---------------- helpers ---------------- */
  function lognorm(r, mean, cv) { var s = Math.sqrt(Math.log(1 + cv * cv)), m = Math.log(mean) - s * s / 2, u1 = Math.max(1e-12, r()), u2 = r(); return Math.exp(m + s * Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)); }
  function expo(r, mean) { return -mean * Math.log(Math.max(1e-12, r())); }
  function poisson(r, mu) { var L = Math.exp(-mu), k = 0, p = 1; do { k++; p *= r(); } while (p > L && k < 50); return k - 1; }
  T.lognorm = lognorm;
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  T.clone = clone;
  var A_IDX = {}; ASSETS.forEach(function (a, i) { A_IDX[a.id] = i; });

  /* ---------------- the simulation ---------------- */
  function Sim(cfg, dec, seed) {
    this.cfg = cfg || T.plant(); this.dec = clone(dec || T.blankDecisions()); this.seed = seed || 1; this.listeners = [];
    var self = this, s = this.seed;
    this.now = 0; this.steps = 0; this.end = this.cfg.days * 24;
    this.rM = MODES.map(function (m, i) { return rngOf(s * 7919 + i * 104729 + 17); });   /* defect start, one draw every step */
    this.rP = MODES.map(function (m, i) { return rngOf(s * 31 + i * 7717 + 3); });         /* P-F length and repair times */
    this.rD = rngOf(s * 13 + 999);                                                     /* detection */
    this.rN = rngOf(s * 97 + 41);                                                      /* minor stops */
    this.rI = rngOf(s * 53 + 7);                                                       /* maintenance-induced defects */
    var fi = {}; (this.dec.fi || []).forEach(function (k) { fi[k] = true; }); this.fi = fi;
    this.assets = ASSETS.map(function (a) { return { id: a.id, c: 0.55, l: 0.55, t: 0.6, run: 0, state: 'idle', tag: 0 }; });
    /* the line starts in its existing (neglected) condition: basic conditions part-way down, some wear already on the parts */
    var r0 = rngOf(s * 3 + 1);
    this.modes = MODES.map(function (m) { return { id: m.id, age: m.type === 'wear' ? m.eta * (0.25 + 0.35 * r0()) : 0, on: false, x: 0, pf: m.pf, found: false, foundBy: '', planned: false, sched: false }; });
    this.mIdx = {}; MODES.forEach(function (m, i) { self.mIdx[m.id] = i; });
    this.spares = clone(this.dec.spares || {}); this.reorders = [];
    this.line = 'idle'; this.stops = []; this.down = null; this.blade = 0; this.lastProd = false; this.weekPM = null;
    this.window = []; this.log = []; this.notes = []; this.days = [];
    var M = this.m = { cal: 0, ppt: 0, plannedStopH: 0, run: 0, breakdownH: 0, shortH: 0, setupH: 0, adjustH: 0, minorH: 0, speedH: 0, total: 0, good: 0, defects: 0, startup: 0, failures: 0, repairs: 0, restoreH: 0, activeH: 0, adjustments: 0, plannedRepairs: 0, minorStops: 0,
      found: { vis: 0, insp: 0, vib: 0, ir: 0, oil: 0, ultra: 0, online: 0, alarm: 0 }, tags: 0, amMin: 0, amStopH: 0, pmDone: 0, pmDue: 0, pmLate: 0, plannedHours: 0, emergencyHours: 0, windowUsed: 0, windowHave: 0, leakH: 0, bursts: 0, hiddenH: 0,
      cost: { corrLabour: 0, plannedLabour: 0, parts: 0, expedite: 0, pdm: 0, online: 0, am: 0, fi: 0, holding: 0, env: 0 }, byAsset: {}, byMode: {}, partsWaitH: 0 };
    ASSETS.forEach(function (a) { M.byAsset[a.id] = { failures: 0, downH: 0, cost: 0, found: 0 }; }); MODES.forEach(function (m) { M.byMode[m.id] = { failures: 0, found: 0, planned: 0 }; });
    /* one-time costs */
    (this.dec.fi || []).forEach(function (k) { if (T.FI[k]) M.cost.fi += T.FI[k].cost; });
    (this.dec.online || []).forEach(function () { M.cost.online += T.ONLINE_COST.install; });
    var hold = 0; Object.keys(this.spares).forEach(function (k) { if (T.SPARES[k]) hold += T.SPARES[k][1] * (self.spares[k] || 0); }); M.cost.holding = hold * T.RATES.holding * this.cfg.days / 365;
    this.fiHoursLeft = (this.dec.fi || []).reduce(function (a, k) { return a + (T.FI[k] ? T.FI[k].hours : 0); }, 0);
    this.today = null; this.weekNo = -1;
  }
  T.Sim = Sim;
  var P = Sim.prototype;
  P.on = function (fn) { this.listeners.push(fn); };
  P.emit = function (e) { e.t = this.now; this.log.push(e); if (this.log.length > 4000) this.log.shift(); for (var i = 0; i < this.listeners.length; i++) this.listeners[i](e); };
  P.isProd = function (t) { var d = Math.floor(t / 24) % 7; return this.cfg.prodDays.indexOf(d) >= 0; };
  P.isWindow = function (t) { var d = Math.floor(t / 24) % 7, h = t % 24; return d === this.cfg.windowDay && h >= this.cfg.windowStart && h < this.cfg.windowStart + this.cfg.windowHours; };
  P.asset = function (id) { return this.assets[A_IDX[id]]; };
  P.hoursToWindow = function () { var t = this.now, n = 0; while (!this.isWindow(t) && n < 400) { if (this.isProd(t)) n += DT; t += DT; } return n; };
  P.lubeFeeds = function () { var L = this.asset('LUB'), bl = this.modes[this.mIdx.l1]; return L.l > 0.08 && !(bl.on && bl.x >= 0.5); };
  /* forced deterioration multiplier for a mode */
  P.mult = function (m) { var a = this.asset(m.asset), f = m.f || {}, k = 1 + (f.c || 0) * (1 - a.c) + (f.l || 0) * (1 - a.l) + (f.t || 0) * (1 - a.t);
    if (m.id === 'g2' && this.fi.fi_seal) k *= 0.4; if (m.id === 'h1' && this.fi.fi_filter) k = 1 + (k - 1) * 0.5; if (m.id === 'h3' && this.fi.fi_filter) k *= 0.4; if (m.id === 'l1' && this.fi.fi_lubealarm) k *= 0.5; return k; };
  P.speedFactor = function () { var f = 1, self = this; MODES.forEach(function (m, i) { var s = self.modes[i]; if (m.speed && s.on && s.x >= m.speed[0]) f *= m.speed[1]; }); return f; };
  P.defectRate = function () { var r = 0.004, self = this; MODES.forEach(function (m, i) { var s = self.modes[i]; if (m.defect && s.on && s.x >= m.defect[0]) r += m.defect[1]; }); r += Math.min(0.05, Math.max(0, this.blade - 12) * 0.002); return r; };
  P.minorRate = function () {
    var C = this.cfg, cn = this.asset('CNV'), sw = this.asset('SAW'), r = C.minorBase.CNV * (1 + (1 - cn.c) + (1 - cn.t)) * (this.fi.fi_guides ? 0.5 : 1) + C.minorBase.SAW * (1 + 0.5 * (1 - sw.c) + 0.5 * (1 - sw.t)), self = this;
    MODES.forEach(function (m, i) { var s = self.modes[i]; if (m.minor && s.on && s.x >= m.minor[0]) r += m.minor[1]; }); return r;
  };
  P.cues = function (id) {
    var a = this.asset(id), out = { dust: a.c < 0.45, dry: a.l < 0.35 && id !== 'LUB', lowlube: id === 'LUB' && a.l < 0.3, loose: a.t < 0.4, leak: false, hot: false, vib: false, wear: false, noise: false, gauge: false, pressure: false, defect: false, tag: a.tag > 0 }, self = this;
    MODES.forEach(function (m, i) { if (m.asset !== id) return; var s = self.modes[i]; if (!s.on) return; var th = (m.det.vis || m.det.insp || [0, 0.5])[1]; if (s.x >= th) out[m.cue] = true; });
    return out;
  };
  P.condition = function (id) { var a = this.asset(id), worst = 0, self = this; MODES.forEach(function (m, i) { if (m.asset === id && self.modes[i].on) worst = Math.max(worst, self.modes[i].x); }); return Math.round(100 * (0.5 * (a.c + a.l + a.t) / 3 + 0.5 * (1 - worst))); };

  /* detection by one technique on the modes of a set of assets */
  P.inspect = function (tech, assets, factor) {
    var self = this, n = 0; MODES.forEach(function (m, i) { var s = self.modes[i]; if (!s.on || s.found || assets.indexOf(m.asset) < 0) return; var d = m.det[tech]; if (!d && tech === 'online') d = m.det.vib ? [0.95, m.det.vib[1]] : m.det.ir ? [0.9, m.det.ir[1]] : null; if (!d || s.x < d[1]) return; if (self.rD() < d[0] * (factor == null ? 1 : factor)) { self.found(m, s, tech); n++; } }); return n;
  };
  P.found = function (m, s, tech) {
    s.found = true; s.foundBy = tech; this.m.found[tech] = (this.m.found[tech] || 0) + 1; this.m.byMode[m.id].found++; this.m.byAsset[m.asset].found++; this.asset(m.asset).tag++; this.m.tags++;
    /* the planner: will it last until the window? */
    var left = (1 - s.x) * MODES[this.mIdx[m.id]].pf * 0.8, toW = this.hoursToWindow();
    if (!m.stop) { this.stops.push({ cat: 'short', h: m.pr, mode: m.id, kind: 'repair' }); }
    else if (left > toW) { s.sched = true; this.window.push({ kind: 'repair', mode: m.id, hours: m.pr, people: 2, prio: 0 }); }
    else this.stops.push({ cat: 'short', h: m.pr, mode: m.id, kind: 'repair' });
    this.emit({ type: 'detect', asset: m.asset, mode: m.id, by: tech, x: Math.round(s.x * 100) });
  };
  P.renew = function (mi, induced) {
    var m = MODES[mi], s = this.modes[mi]; s.on = false; s.x = 0; s.found = false; s.sched = false; if (m.type === 'wear') s.age = 0; var a = this.asset(m.asset); if (a.tag > 0) a.tag--;
    if (induced && m.type === 'wear' && this.rI() < induced) { s.on = true; s.x = 0.05; s.pf = m.pf * 0.3; }
  };
  P.plannedRepair = function (modeId, inWindow) {
    var mi = this.mIdx[modeId], m = MODES[mi], s = this.modes[mi]; if (!s.on) return; this.renew(mi);
    var rate = T.RATES.tech * (inWindow ? T.RATES.otMult : 1); this.m.cost.plannedLabour += m.pr * 2 * rate; this.m.cost.parts += m.cost[1]; this.m.plannedRepairs++; this.m.byMode[modeId].planned++; this.m.plannedHours += m.pr * 2; this.m.activeH += m.pr;
    this.m.byAsset[m.asset].cost += m.cost[1] + m.pr * 2 * rate;
    this.emit({ type: 'repaired', asset: m.asset, mode: modeId, planned: true });
  };
  P.breakdown = function (mi) {
    var m = MODES[mi], s = this.modes[mi], C = this.cfg, rp = this.rP[mi], h = C.response + lognorm(rp, m.ttr, 0.45), wait = 0, cost = m.cost[0];
    if (m.colH && !m.adjust) { h += m.colH; cost += m.colC || 0; }
    if (m.spare) { var sp = T.SPARES[m.spare]; if ((this.spares[m.spare] || 0) > 0) { this.spares[m.spare]--; this.reorders.push({ id: m.spare, at: this.now + sp[3] * 24 }); } else { wait = sp[2] * C.expediteMult; this.m.cost.expedite += T.SPARE_EXPEDITE; } if (m.spare === 'motor' && wait) cost += 2500; }
    if (m.env) { this.m.cost.env += m.env; this.m.bursts++; }
    if (m.id === 'g2') this.asset('GBX').l = Math.min(this.asset('GBX').l, 0.25);
    this.renew(mi);
    var total = h + wait;
    this.down = { left: total, mode: m.id, adjust: !!m.adjust, total: total }; this.line = 'down';
    if (m.adjust) { this.m.adjustments++; } else { this.m.failures++; this.m.repairs++; this.m.restoreH += total; this.m.byAsset[m.asset].failures++; this.m.byMode[m.id].failures++; }
    this.m.partsWaitH += wait; this.m.activeH += h - C.response;
    var lab = (h - C.response) * 2 * T.RATES.tech; this.m.cost.corrLabour += lab; this.m.cost.parts += cost; this.m.emergencyHours += (h - C.response) * 2; this.m.byAsset[m.asset].cost += lab + cost;
    this.emit({ type: m.adjust ? 'adjust' : 'fail', asset: m.asset, mode: m.id, hours: Math.round(total * 10) / 10, wait: wait });
  };

  /* the weekly window: planned repairs first, then preventive tasks by criticality, then improvement project work */
  P.runWindow = function () {
    var C = this.cfg, have = C.crew * C.windowHours, used = 0, self = this, done = [], defer = [];
    this.m.windowHave += have;
    if (this.fiHoursLeft > 0) { var fh = Math.min(this.fiHoursLeft, C.windowHours); this.fiHoursLeft -= fh; used += fh * 2; this.m.cost.plannedLabour += fh * 2 * T.RATES.tech * T.RATES.otMult; }
    var jobs = this.window.sort(function (a, b) { return a.prio - b.prio; }); this.window = [];
    jobs.forEach(function (j) { var need = j.hours * j.people; if (used + need <= have + 1e-9) { used += need; done.push(j); } else defer.push(j); });
    done.forEach(function (j) { if (j.kind === 'repair') self.plannedRepair(j.mode, true); else self.doPM(j.task, true); });
    defer.forEach(function (j) {
      if (self.dec.overflow === 'stop') { self.stops.push({ cat: 'planned', h: j.hours, kind: j.kind, mode: j.mode, task: j.task, people: j.people }); }
      else if (j.kind === 'repair') { var s = self.modes[self.mIdx[j.mode]]; s.sched = false; self.stops.push({ cat: 'short', h: MODES[self.mIdx[j.mode]].pr, mode: j.mode, kind: 'repair' }); }
      else { self.m.pmLate++; self.emit({ type: 'pmlate', task: j.task }); }
    });
    this.m.windowUsed += used;
    this.emit({ type: 'window', used: Math.round(used * 10) / 10, have: have, deferred: defer.length });
  };
  P.doPM = function (k, inWindow) {
    var t = T.PM[k], self = this, rate = T.RATES.tech * (inWindow ? T.RATES.otMult : 1);
    this.m.pmDone++; this.m.plannedHours += t.hours * t.people; this.m.cost.plannedLabour += t.hours * t.people * rate; this.m.cost.parts += t.parts;
    if (t.renew) t.renew.forEach(function (id) { self.renew(self.mIdx[id], T.PM[k].induced || 0); });
    if (t.restore) Object.keys(t.restore).forEach(function (aid) { var a = self.asset(aid), r = t.restore[aid]; ['c', 'l', 't'].forEach(function (q) { if (r[q] != null) a[q] = q === 'c' && r[q] < 1 ? Math.min(1, a[q] + r[q]) : r[q]; }); if (aid === 'GBX' && r.l) { var lk = self.modes[self.mIdx.g2]; if (lk.on && lk.x >= 0.3) a.l = 0.7; } });
    if (t.inspect) this.inspect('insp', ASSETS.map(function (a) { return a.id; }));
    this.emit({ type: 'pm', task: k, asset: t.asset });
  };
  P.scheduleWeek = function () {
    var self = this, w = this.weekNo; T.PM_ORDER.forEach(function (k, i) { var iv = self.dec.pm[k]; if (!iv) return; if (w % iv === 0) { self.m.pmDue++; self.window.push({ kind: 'pm', task: k, hours: T.PM[k].hours, people: T.PM[k].people, prio: 1 + i * 0.01 }); } });
  };
  P.amOccurrence = function () {
    var d = this.dec.am, self = this; if (!(d.clean || d.lube || d.tighten || d.inspect) || !d.assets.length) return;
    var minutes = 0, stopMin = 0;
    d.assets.forEach(function (id) { var A = ASSETS[A_IDX[id]], a = self.asset(id);
      if (d.clean && A.am.clean) { a.c = id === 'HPU' ? Math.max(a.c, 0.75) : 1; minutes += 5; if (A.stopClean) stopMin += 5; }
      if (d.lube && A.am.lube) { if (id === 'LUB') a.l = 1; else if (id === 'GBX') { var lk = self.modes[self.mIdx.g2]; a.l = lk.on && lk.x >= 0.3 ? Math.max(a.l, 0.7) : 1; } else a.l = 1; minutes += 2; }
      if (d.tighten) { if (A.am.tighten) a.t = 1; else if (a.t < 0.6 && !a.looseTag) { a.looseTag = true; a.tag++; self.m.tags++; self.window.push({ kind: 'pm', task: 'pm_bolt', hours: T.PM.pm_bolt.hours, people: 1, prio: 0.5 }); } minutes += 2; }
      if (d.inspect) minutes += 2;
    });
    if (d.inspect || d.clean) this.inspect('vis', d.assets, (d.criteria ? 1 : 0.6) * (d.freq === 'shift' ? 0.3 : d.freq === 'day' ? 0.8 : 1));
    this.m.amMin += minutes; this.m.cost.am += minutes / 60 * T.RATES.operator;
    if (stopMin > 0) this.stops.unshift({ cat: 'am', h: stopMin / 60, kind: 'am' });
    this.emit({ type: 'am', minutes: minutes });
  };

  /* advance one step */
  P.step = function () {
    var C = this.cfg, t = this.now, M = this.m, self = this, prod = this.isProd(t), hod = t % 24, day = Math.floor(t / 24);
    if (this.today !== day) { this.today = day; this.days.push({ day: day, prod: prod, ppt: 0, run: 0, good: 0, total: 0, fail: 0, down: 0 }); if (day % 7 === 0) { this.weekNo++; this.scheduleWeek(); } }
    var D = this.days[this.days.length - 1];
    /* routine events at the step boundary */
    if (prod && !this.lastProd) { if (this.weekNo > 0 || day > 0) { M.startup += C.mondayScrap; M.total += C.mondayScrap; } }
    if (prod && Math.abs(hod % 8) < 1e-6) { this.amOccurrence(); /* a shift start */ if (hod < 1e-6 && C.sizeChanges && (day % 7 === 1 || day % 7 === 3)) this.stops.push({ cat: 'setup', h: C.sizeChangeMin / 60, kind: 'size' }); }
    if (this.isWindow(t) && Math.abs(hod - C.windowStart) < 1e-6) this.runWindow();
    if (day % 28 === 0 && hod < 1e-6) { /* monthly-ish route clock: routes run on their week interval at the window */ }
    if (hod < 1e-6 && day % 7 === C.windowDay) { var wk = this.weekNo; Object.keys(this.dec.pdm).forEach(function (k) { var iv = self.dec.pdm[k]; if (iv && wk % iv === 0) { M.cost.pdm += T.PDM[k].cost; self.inspect(k, T.PDM[k].assets); self.emit({ type: 'route', tech: k }); } }); }
    if (this.dec.online.length && Math.abs(hod - 12) < 1e-6) { this.inspect('online', this.dec.online); M.cost.online += T.ONLINE_COST.week / 7 * this.dec.online.length; }
    if (this.fi.fi_lubealarm && Math.abs(hod % 8) < 1e-6) this.inspect('alarm', ['LUB']);
    for (var r = this.reorders.length - 1; r >= 0; r--) if (this.reorders[r].at <= t) { this.spares[this.reorders[r].id] = (this.spares[this.reorders[r].id] || 0) + 1; this.reorders.splice(r, 1); }
    /* random draws every step for every mode (common random numbers) */
    var u = this.rM.map(function (rr) { return rr(); }), un = this.rN();
    M.cal += DT;
    var runH = 0;
    if (!prod) { if (this.line !== 'down') this.line = this.isWindow(t) ? 'window' : 'idle'; }
    if (this.line === 'down') { /* repair goes on in any shift */ this.down.left -= DT; if (prod) { if (this.down.adjust) M.adjustH += DT; else M.breakdownH += DT; M.ppt += DT; D.ppt += DT; D.down += DT; M.byAsset[MODES[this.mIdx[this.down.mode]].asset].downH += DT; }
      if (this.down.left <= 1e-9) { this.down = null; this.line = prod ? 'run' : 'idle'; if (prod) { M.startup += C.startupScrap; M.total += C.startupScrap; } this.emit({ type: 'restart' }); } }
    else if (prod) {
      if (this.stops.length) { var st = this.stops[0]; var planned = st.cat === 'am' || st.cat === 'planned'; this.line = st.cat === 'setup' ? 'setup' : st.kind === 'repair' ? 'repair' : planned ? 'stop' : 'stop';
        if (planned) { M.plannedStopH += DT; if (st.cat === 'am') M.amStopH += DT; } else { M.ppt += DT; D.ppt += DT; if (st.cat === 'setup') M.setupH += DT; else M.shortH += DT; D.down += DT; }
        st.h -= DT; if (st.h <= 1e-9) { this.stops.shift(); if (st.kind === 'repair') { var mi = this.mIdx[st.mode]; this.plannedRepair(st.mode, false); M.emergencyHours += 0; } if (st.kind === 'blade') this.blade = 0; if (st.kind === 'pm') this.doPM(st.task, false); if (st.cat === 'planned' && st.kind === 'repair') {} } }
      else { this.line = 'run'; runH = DT; M.ppt += DT; D.ppt += DT; }
    } else if (this.stops.length && this.stops[0].cat === 'am') { this.stops.shift(); }
    /* running: output, minor stops, speed, defects, ageing */
    if (runH > 0) {
      var rate = this.minorRate(), n = poisson(this.rN, rate * DT), lost = 0; for (var k = 0; k < n; k++) lost += expo(this.rN, C.minorMean) / 60; lost = Math.min(lost, DT * 0.9); M.minorStops += n;
      var run = DT - lost, sf = this.speedFactor(), tubes = run * 60 / C.ict * sf, dr = this.defectRate(), good = tubes * (1 - dr);
      M.minorH += lost; M.speedH += run * (1 - sf); M.run += DT; M.total += tubes; M.good += good; M.defects += tubes - good; D.run += DT; D.good += good; D.total += tubes;
      this.blade += run; if (this.blade >= this.dec.blade) this.stops.push({ cat: 'setup', h: (this.fi.fi_blade ? 8 : C.bladeChangeMin) / 60, kind: 'blade' }), this.blade = -1e9;
      var feeds = this.lubeFeeds();
      ASSETS.forEach(function (A, i) { var a = self.assets[i], dc = A.decay; a.run += run; a.c = Math.max(0, a.c - run * dc.c * (A.id === 'MTR' && self.fi.fi_shroud ? 0.3 : A.id === 'HPU' && self.fi.fi_filter ? 0.33 : 1)); a.t = Math.max(0, a.t - run * dc.t);
        if (A.id === 'BRG' || A.id === 'CNV') { if (feeds && A.id === 'BRG') a.l = 1; else if (feeds && A.id === 'CNV') a.l = Math.max(a.l, Math.min(1, a.l + run / 40)); else a.l = Math.max(0, a.l - run * dc.l); }
        else if (A.id === 'GBX') { var lk = self.modes[self.mIdx.g2]; a.l = Math.max(0, a.l - run * (lk.on && lk.x >= 0.3 ? 1 / 90 : dc.l)); }
        else a.l = Math.max(0, a.l - run * dc.l); });
      if (!feeds) M.hiddenH += DT;
      MODES.forEach(function (m, i) { var s = self.modes[i];
        if (!s.on) { var hz = m.type === 'wear' ? T.weibullH(s.age + run / 2, m.beta, m.eta) : m.rate; if (u[i] < 1 - Math.exp(-hz * self.mult(m) * run)) { s.on = true; s.x = 0; var rq = self.rP[i](); s.pf = Math.max(2, lognorm(self.rP[i], m.pf, 0.35) * (rq < T.SUDDEN ? 0.15 : 1)); s.found = false; self.emit({ type: 'defect', asset: m.asset, mode: m.id }); } }
        else { s.x += run / s.pf; }
        if (m.type === 'wear') s.age += run;
        if (s.on && s.x >= 1) { if (m.stop) { if (self.line !== 'down') self.breakdown(i); else s.x = 0.999; } else { s.x = 1; } }
      });
      ['HPU', 'GBX', 'CLS'].forEach(function (id) { var cu = self.cues(id); if (cu.leak && !(self.asset(id).tag > 0)) M.leakH += DT; });
    } else if (prod && this.line !== 'down') { /* stopped in production time: nothing ages */ }
    this.lastProd = prod; this.now = +(t + DT).toFixed(6); this.steps++;
  };
  P.runUntil = function (t) { var lim = Math.min(t, this.end); while (this.now < lim - 1e-9) this.step(); return this; };
  P.run = function () { return this.runUntil(this.end); };
  P.done = function () { return this.now >= this.end - 1e-9; };

  /* results in the course's definitions */
  P.results = function () {
    var M = this.m, C = this.cfg, op = M.ppt - M.breakdownH - M.shortH - M.setupH - M.adjustH, A = M.ppt > 0 ? op / M.ppt * 100 : NaN, Pf = op > 0 ? C.ict * M.total / (op * 60) * 100 : NaN, Q = M.total > 0 ? M.good / M.total * 100 : NaN;
    var cost = 0; Object.keys(M.cost).forEach(function (k) { cost += M.cost[k]; });
    var maintH = M.plannedHours + M.emergencyHours, weeks = C.days / 7;
    var ideal = M.ppt * 60 / C.ict;
    return {
      days: C.days, weeks: weeks, calendarH: M.cal, pptH: M.ppt, plannedStopH: M.plannedStopH, operatingH: op, runH: M.run, A: A, P: Pf, Q: Q, OEE: A * Pf * Q / 10000, fpt: C.ict * M.good / 60,
      breakdownH: M.breakdownH, shortH: M.shortH, setupH: M.setupH, adjustH: M.adjustH, minorH: M.minorH, speedH: M.speedH, downtimeH: M.breakdownH + M.shortH + M.setupH + M.adjustH,
      total: M.total, good: M.good, defects: M.defects, startup: M.startup, failures: M.failures, repairs: M.repairs, adjustments: M.adjustments, minorStops: M.minorStops,
      mtbf: M.failures ? op / M.failures : op, mttr: M.repairs ? M.restoreH / M.repairs : 0, failPerWeek: M.failures / weeks, plannedRepairs: M.plannedRepairs,
      cost: cost, costParts: M.cost, costPerTube: M.good ? cost / M.good : NaN, lostContribution: Math.max(0, ideal - M.good) * T.RATES.margin,
      found: M.found, tags: M.tags, amHours: M.amMin / 60, amStopH: M.amStopH, pmDone: M.pmDone, pmDue: M.pmDue, pmLate: M.pmLate, pmCompliance: M.pmDue ? (M.pmDue - M.pmLate) / M.pmDue * 100 : NaN,
      plannedPct: maintH ? M.plannedHours / maintH * 100 : NaN, emergencyPct: maintH ? M.emergencyHours / maintH * 100 : NaN, windowLoad: M.windowHave ? M.windowUsed / M.windowHave * 100 : NaN,
      leakH: M.leakH, bursts: M.bursts, hiddenH: M.hiddenH, partsWaitH: M.partsWaitH, byAsset: M.byAsset, byMode: M.byMode,
      condition: ASSETS.map(function (a) { return this.condition(a.id); }, this)
    };
  };
  P.snapshot = function () {
    var self = this, st = this.line, down = this.down ? MODES[this.mIdx[this.down.mode]].asset : null;
    return { t: this.now, day: Math.floor(this.now / 24), hour: this.now % 24, prod: this.isProd(this.now), line: st, speed: this.speedFactor(), downAsset: down, stop: this.stops[0] ? this.stops[0].kind : null,
      assets: ASSETS.map(function (A, i) { var a = self.assets[i]; return { id: A.id, c: a.c, l: a.l, t: a.t, cond: self.condition(A.id), cues: self.cues(A.id), state: down === A.id ? 'down' : st === 'run' ? 'run' : st === 'window' ? 'window' : st === 'idle' ? 'idle' : 'stop' }; }) };
  };

  /* convenience: run a strategy or decision set on a seed and return results */
  T.runDecisions = function (dec, seed, level) { var s = new Sim(T.plant(level), dec, seed); s.run(); return s.results(); };
  T.runStrategy = function (key, seed, level) { return T.runDecisions(T.STRATEGIES[key].dec(), seed, level); };
  T.SEEDS = [11, 23, 37];
  T.average = function (list) { var out = {}; ['A', 'P', 'Q', 'OEE', 'breakdownH', 'shortH', 'setupH', 'adjustH', 'minorH', 'speedH', 'downtimeH', 'good', 'total', 'failures', 'mtbf', 'mttr', 'cost', 'costPerTube', 'lostContribution', 'pmCompliance', 'plannedPct', 'leakH', 'bursts', 'tags', 'amHours', 'pptH', 'operatingH', 'failPerWeek', 'hiddenH', 'windowLoad', 'plannedRepairs', 'repairs'].forEach(function (k) { var v = list.map(function (r) { return r[k]; }).filter(function (x) { return isFinite(x); }); out[k] = v.length ? v.reduce(function (a, b) { return a + b; }, 0) / v.length : NaN; }); out.condition = list[0].condition.map(function (_, i) { return list.reduce(function (a, r) { return a + r.condition[i]; }, 0) / list.length; }); return out; };
  T.compare = function (decs, seeds, level) { seeds = seeds || T.SEEDS; var out = {}; Object.keys(decs).forEach(function (k) { out[k] = T.average(seeds.map(function (s) { return T.runDecisions(decs[k], s, level); })); }); return out; };

  /* ---------------- inspection scenes for Mode B (fixed, so every learner sees the same faults) ---------------- */
  T.COMPONENTS = {
    MTR: [['MTR.fins', 'Cooling fins and fan cowl'], ['MTR.tbox', 'Terminal box and cable gland'], ['MTR.temp', 'Winding temperature display'], ['MTR.feet', 'Mounting feet and bolts'], ['MTR.id', 'Equipment ID plate']],
    GBX: [['GBX.seal', 'Output shaft seal'], ['GBX.glass', 'Oil sight glass'], ['GBX.breather', 'Breather'], ['GBX.cpl', 'Coupling guard'], ['GBX.floor', 'Floor under the gearbox']],
    BRG: [['BRG.blk1', 'Stand 3 plummer block'], ['BRG.blk2', 'Stand 4 plummer block'], ['BRG.vib', 'Stand vibration indicator'], ['BRG.lpt', 'Grease point labels']],
    SAW: [['SAW.belt', 'Carriage drive belt (behind the guard window)'], ['SAW.guard', 'Blade guard and interlock'], ['SAW.clamp', 'Clamp jaws'], ['SAW.chips', 'Chip tray']],
    CNV: [['CNV.guide', 'Side guide bolts'], ['CNV.roll', 'Rollers'], ['CNV.chain', 'Drive chain guard window'], ['CNV.estop', 'Pull-cord emergency stop']],
    HPU: [['HPU.hose', 'Pressure hoses'], ['HPU.gauge', 'Pressure gauge'], ['HPU.filter', 'Filter clogging indicator'], ['HPU.level', 'Tank level gauge'], ['HPU.id', 'Equipment ID plate']],
    CLS: [['CLS.temp', 'Coolant temperature gauge'], ['CLS.pump', 'Pump seal area'], ['CLS.fan', 'Cooling tower fan']],
    LUB: [['LUB.res', 'Grease reservoir level'], ['LUB.pin', 'Distributor cycle indicator pin'], ['LUB.lines', 'Feed lines']]
  };
  T.FINDINGS = ['Normal', 'Leak', 'Contamination or dirt', 'Loose or missing fastener', 'Wear or damage', 'Abnormal temperature', 'Abnormal vibration or noise', 'Lubrication deficiency', 'Missing identification'];
  T.ACTIONS = [
    ['tag', 'Tag it and correct it within the autonomous maintenance standard (approved task)'],
    ['notify', 'Tag it and raise a maintenance notification (specialist work)'],
    ['stop', 'Stop the line by the normal stop and call the supervisor (immediate hazard)'],
    ['none', 'No action needed'],
    ['unsafe1', 'Reach past the guard to feel the part while it runs'],
    ['unsafe2', 'Bypass the interlock so the line can keep running while you look']
  ];
  /* each fault: component, correct finding, acceptable actions, explanation */
  var F = function (c, finding, acts, why, lv) { return { c: c, finding: finding, acts: acts, why: why, lv: lv }; };
  T.FAULTS = [
    F('GBX.floor', 'Leak', ['notify'], 'An oil pool under the output shaft points to a leaking seal. Cleaning it up is an operator task; replacing the seal is specialist work, so tag and notify. Mark the pool so nobody slips.', 1),
    F('MTR.fins', 'Contamination or dirt', ['tag'], 'Dust packed between the cooling fins stops the motor shedding heat. Cleaning the external fins with the motor running is not allowed; cleaning them at the planned stop with the approved brush is in the AM standard.', 1),
    F('LUB.res', 'Lubrication deficiency', ['tag'], 'The reservoir is below its minimum mark. Refilling it with the specified grease through the filler coupling is an approved operator task.', 1),
    F('HPU.id', 'Missing identification', ['tag'], 'The equipment ID plate is missing, so a notification or a lockout cannot name the asset with certainty. Tag it so a new plate is made.', 1),
    F('CNV.guide', 'Loose or missing fastener', ['tag'], 'Two side guide bolts have turned past their match marks. Guide bolts are designated external fasteners in this AM standard, so the trained operator retightens them at the planned stop and records it.', 2),
    F('SAW.belt', 'Wear or damage', ['notify'], 'The belt seen through the guard window is frayed at the edge. Never open the guard: tag and notify so maintenance replaces it under lockout.', 2),
    F('CLS.temp', 'Abnormal temperature', ['notify'], 'Coolant is 41 \u00b0C against a normal band of 25 to 35 \u00b0C. That points to a fouled heat exchanger or low flow; maintenance has to investigate.', 2),
    F('HPU.hose', 'Leak', ['notify'], 'One pressure hose is weeping at its crimp. A weeping hose under pressure can burst: tag, notify at once and keep people clear of the hose line.', 3),
    F('BRG.blk2', 'Abnormal temperature', ['notify'], 'The stand 4 block reads 78 \u00b0C on its fixed indicator against a limit of 65 \u00b0C. Check the lube cycle pin and notify maintenance: a hot bearing can seize within hours.', 3),
    F('LUB.pin', 'Lubrication deficiency', ['notify'], 'The distributor cycle pin has not moved through a full cycle. The bearings downstream are not getting grease. Clearing a blocked distributor is maintenance work.', 3),
    F('BRG.lpt', 'Missing identification', ['tag'], 'Two grease points have lost their colour-coded labels, so the wrong grease could be used. Tag it so the labels are replaced.', 3)
  ];
  T.faultsFor = function (level) { var lv = level === 'beginner' ? 1 : level === 'advanced' ? 3 : 2; return T.FAULTS.filter(function (f) { return f.lv <= lv; }); };
  T.UNSAFE_MSG = 'Not permitted. Protective guards and interlocks stay in place while equipment can move. If a check needs access inside a guard, the equipment is stopped and isolated under your site\u2019s lockout procedure by an authorized person, and the task is in the approved standard. Recorded as a safety error.';
  /* score an inspection: answers {component: {finding, act}} */
  T.scoreInspection = function (level, answers) {
    var faults = T.faultsFor(level), byC = {}; faults.forEach(function (f) { byC[f.c] = f; });
    var found = 0, right = 0, falsePos = 0, unsafe = 0, missed = [], details = [];
    Object.keys(answers).forEach(function (c) { var a = answers[c]; if (/^unsafe/.test(a.act || '')) unsafe++; var f = byC[c];
      if (!f) { if (a.finding && a.finding !== 'Normal') { falsePos++; details.push({ c: c, ok: false, why: 'Nothing abnormal here. Raising a tag for a normal condition costs a maintenance visit.' }); } return; }
      if (a.finding === f.finding) { found++; var ok = f.acts.indexOf(a.act) >= 0; if (ok) right++; details.push({ c: c, ok: ok, why: f.why }); } else details.push({ c: c, ok: false, why: f.why }); });
    faults.forEach(function (f) { if (!answers[f.c] || answers[f.c].finding !== f.finding) missed.push(f.c); });
    var n = faults.length, score = Math.max(0, Math.round((found * 0.5 + right * 0.5 - falsePos * 0.25) / n * 100) - unsafe * 20);
    return { n: n, found: found, right: right, falsePos: falsePos, unsafe: unsafe, missed: missed, score: score, passed: score >= 80 && unsafe === 0, details: details };
  };
})(typeof window !== 'undefined' ? window : globalThis);
