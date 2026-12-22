/* Simulation logic. Deterministic given a seed. No DOM.
   A paced six-station line. One tick = one takt (60 / rate hours... see mt()). Every number below is an ASSUMPTION for teaching,
   not a measurement from any plant. See JD.sim.ASSUMPTIONS, which the simulator page prints in full. */
(function (g) {
  var JD = g.JD = g.JD || {};
  var S = JD.sim = {};
  function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  S.rng = mulberry32;

  S.TYPES = {
    missing:   { name: 'Missing component',            st: 2, p: 1.0, kind: 'unit',    fix: 4,  rework: true,  rate: 0.07, cov: { operator: .55, sensor: .97, vision: .85, param: 0 } },
    incorrect: { name: 'Incorrect component',          st: 2, p: 1.0, kind: 'unit',    fix: 5,  rework: true,  rate: 0.05, cov: { operator: .45, sensor: .80, vision: .92, param: 0 } },
    dimension: { name: 'Dimensional defect',           st: 1, p: 0.6, kind: 'unit',    fix: 10, rework: false, rate: 0.07, cov: { operator: .15, sensor: .30, vision: .92, param: .55 } },
    equipment: { name: 'Equipment malfunction',        st: 1, p: 0.5, kind: 'monitor', fix: 20, rework: false, rate: 0.05, cov: { operator: .25, sensor: .55, vision: .15, param: .90 } },
    sensor:    { name: 'Sensor alarm (early warning)', st: 1, p: 0.2, kind: 'monitor', fix: 6,  rework: true,  rate: 0.05, cov: { operator: .15, sensor: .60, vision: .10, param: .95 } },
    param:     { name: 'Process parameter deviation',  st: 4, p: 0.7, kind: 'unit',    fix: 10, rework: true,  rate: 0.06, cov: { operator: .10, sensor: .25, vision: .20, param: .92 } },
    material:  { name: 'Material defect',              st: 0, p: 0.3, kind: 'unit',    fix: 8,  rework: false, rate: 0.07, cov: { operator: .35, sensor: .30, vision: .80, param: .05 } },
    inspfail:  { name: 'Quality inspection failure (inspection catches less)', st: 3, p: 0, kind: 'monitor', fix: 10, rework: false, rate: 0.04, cov: { operator: .05, sensor: .10, vision: .55, param: .30 } }
  };
  S.TYPE_IDS = Object.keys(S.TYPES);
  S.METHODS = { operator: { name: 'Operator checks', fa: 0.0004 }, sensor: { name: 'Presence and position sensors (error-proofing)', fa: 0.0008 }, vision: { name: 'Vision or gauge check', fa: 0.0015 }, param: { name: 'Process parameter monitoring', fa: 0.0012 } };
  S.SCENARIOS = {
    generic:   { name: 'Generic discrete line', st: ['Material preparation', 'Processing', 'Assembly or forming', 'Inspection', 'Finishing', 'Packaging'], w: {} },
    pipe:      { name: 'Steel pipe (illustrative)', st: ['Coil preparation', 'Forming', 'Welding', 'Inspection', 'Sizing and finishing', 'Bundling and packing'], w: { dimension: 1.5, param: 1.5, missing: 0.3, incorrect: 0.3 } },
    auto:      { name: 'Automotive assembly (illustrative)', st: ['Kitting', 'Sub-assembly', 'Main assembly', 'End-of-line check', 'Trim and finishing', 'Pack and dispatch'], w: { missing: 2, incorrect: 2, dimension: 0.5 } },
    packaging: { name: 'Packaging (illustrative)', st: ['Product feed', 'Filling', 'Capping and sealing', 'Inspection', 'Labelling', 'Case packing'], w: { incorrect: 2, missing: 1.5, param: 0.5 } }
  };
  S.DEFAULT_POLICY = { line: 'stop', lookback: 30, fix: 'corrective', restart: 'verified' };
  S.INSPECTION_STATION = 3;
  S.CONST = { assessMin: 3, noAndonDelayMin: 10, inspCatch: 0.85, inspFailFactor: 0.2, monitorTickFactor: 0.35, patternCount: 3, patternWindowMin: 30, investigateMin: 30, breakdownAfterMin: 25, alarmToBreakdownMin: 40, auditMin: 120, complaintMin: 240, repairMin: 30, verifyMin: 3, immediateFailProb: 0.3, recur: { quick: 0.55, corrective: 0.05 }, recurMeanMin: 60, correctiveExtraMin: 6, correctiveExtraEquipMin: 10, containInspectMinPerUnit: 0.5 };
  S.ASSUMPTIONS = [
    'The line is paced and unbuffered. Every tick, each unit moves one station. One tick equals one takt, so the production rate (units per hour) sets how many ticks are in a minute.',
    'All times in minutes are converted to ticks at the chosen rate, so a ten-minute delay exposes twice as many units at 120 units per hour as at 60.',
    'Each abnormality type starts at a fixed station with a base rate per hour (0.04 to 0.07, about 0.46 per hour in total at setting 1.0). The occurrence slider multiplies those rates. The arrival schedule is drawn first from the seed, so every configuration run on the same seed meets the same abnormalities.',
    'While a condition is active it affects each unit processed at its station with a fixed probability (for example, 100% for a missing component, 60% for a drifting dimension).',
    'In-station detection: each selected method has a coverage figure for each type (an assumption set in the code). Effective detection probability = coverage x (0.5 + sensitivity), capped at 99%. Methods combine as independent chances. Higher sensitivity also raises the false-alarm rate in proportion to sensitivity squared.',
    'Monitored conditions (equipment, sensor alarm, inspection failure) are checked once per tick with 35% of the same probability, because they are states and not units.',
    'The inspection station catches 85% of defective units that reach it, and 17% when an inspection failure is active. Defects made after the inspection station (finishing, packaging) cannot be caught by it.',
    'Without Jidoka controls, the learner has no in-station detection and no Andon. A condition is found only when the same cause is rejected three times at inspection within 30 minutes (investigation then takes 30 minutes with the line running), when late-station defects reach the customer (found after 240 minutes), by an equipment breakdown, or by a periodic audit.',
    'Responder arrival time is the response setting times a random factor between 0.5 and 1.5. Without Andon, a further 10 minutes is added for the notice to travel.',
    'A quick correction leaves a 55% chance that the condition returns; a corrective action leaves 5%. An immediate restart without verification leaves a 30% chance that the fix did not hold. A verified restart takes 3 minutes and always confirms the condition is gone.',
    'Containment inspects 100% of units still in the line that passed the affected station within the chosen look-back window. Units already shipped cannot be recalled in this model. Inspection time is counted as a cost, not as line downtime.',
    'Defective units found are scrapped or reworked according to the defect type. Reworked units are repaired off-line and counted as shipped good, outside first-pass yield.',
    'This is a teaching model. It shows direction and trade-offs. It does not predict the results of any real line and does not replace engineering validation, a risk assessment or site safety procedures.'
  ];
  S.defaults = function () { return { seed: 12345, mode: 'B', scenario: 'generic', rate: 60, shiftMin: 480, occurrence: 1, sens: 0.6, methods: { operator: true, sensor: true, vision: false, param: false }, andon: true, responseMin: 4, policy: JSON.parse(JSON.stringify(S.DEFAULT_POLICY)), interactive: false }; };

  S.create = function (cfg0) {
    var cfg = JSON.parse(JSON.stringify(cfg0 || S.defaults())), d = S.defaults();
    Object.keys(d).forEach(function (k) { if (cfg[k] == null) cfg[k] = d[k]; });
    cfg.policy = Object.assign({}, S.DEFAULT_POLICY, cfg.policy || {});
    var K = S.CONST, rate = cfg.rate, A = cfg.mode === 'A', sc = S.SCENARIOS[cfg.scenario] || S.SCENARIOS.generic;
    var mt = function (min) { return min <= 0 ? 0 : Math.max(1, Math.ceil(min * rate / 60 - 1e-9)); };
    var minPerTick = 60 / rate, T = Math.max(1, Math.round(cfg.shiftMin * rate / 60));
    var r0 = mulberry32(cfg.seed), rU = mulberry32(cfg.seed + 101), rE = mulberry32(cfg.seed + 202);
    /* arrival schedule, drawn first and only from stream 0 */
    var sched = []; for (var t = 0; t < T; t++) { var row = []; S.TYPE_IDS.forEach(function (id) { var lam = S.TYPES[id].rate * (sc.w[id] != null ? sc.w[id] : 1) * cfg.occurrence; if (r0() < lam / rate) row.push(id); }); sched.push(row); }
    var sim = { cfg: cfg, T: T, t: 0, minPerTick: minPerTick, stations: sc.st, log: [], events: [], conds: [], units: [], wip: [null, null, null, null, null, null], nextUnit: 1, nextCond: 1, nextEvent: 1, pending: null, queue: [], done: false,
      m: { entered: 0, shipped: 0, shippedGood: 0, escaped: 0, defectiveMade: 0, caughtSource: 0, caughtInspection: 0, caughtContainment: 0, scrap: 0, rework: 0, wastedVisits: 0, falseAlarms: 0, falseAlarmStopTicks: 0, signals: 0, contained: 0, containmentInspected: 0, repeats: 0, dismissed: 0, restartFailures: 0, downTicks: 0, down: { quality: 0, falseAlarm: 0, breakdown: 0 }, responseMin: [], detectMin: [], firstPass: 0 },
      recurQ: [], rejectLog: {}, complaints: {} };
    function log(kind, text, extra) { var o = { t: sim.t, min: Math.round(sim.t * minPerTick * 10) / 10, kind: kind, text: text }; if (extra) Object.keys(extra).forEach(function (k) { o[k] = extra[k]; }); sim.log.push(o); }
    function stName(i) { return 'Station ' + (i + 1) + ' (' + sc.st[i] + ')'; }
    function mActive() { return S.TYPE_IDS.length && cfg.mode === 'B'; }
    function covProb(id, onlyUnit) { /* combined in-station detection probability for a type */
      var k = 0.5 + cfg.sens, q = 1; Object.keys(cfg.methods).forEach(function (m) { if (cfg.methods[m]) q *= 1 - Math.min(0.99, S.TYPES[id].cov[m] * k); });
      return Math.min(0.99, 1 - q);
    }
    sim.covProb = covProb;
    function faProb() { var s = 0; Object.keys(cfg.methods).forEach(function (m) { if (cfg.methods[m]) s += S.METHODS[m].fa; }); return s * cfg.sens * cfg.sens * 1.0; }
    sim.faProb = faProb;
    function evRng(e) { return e.rng || (e.rng = mulberry32(cfg.seed + 202 + e.id * 7919)); }
    function openEventFor(c) { return sim.events.filter(function (e) { return e.cond === c && e.phase !== 'closed'; })[0]; }
    function stopped() { return sim.events.some(function (e) { return e.phase !== 'closed' && e.stops; }) || sim.forced > sim.t; }
    sim.forced = 0; sim.forcedReason = '';

    function newCond(id, repeat) {
      var ty = S.TYPES[id], c = { id: sim.nextCond++, type: id, st: ty.st, active: true, silenced: false, tStart: sim.t, repeat: !!repeat, made: 0, escaped: 0, found: 0, detected: null, rejects: [], escList: [] };
      sim.conds.push(c); if (repeat) sim.m.repeats++; log('onset', (repeat ? 'Repeat of ' : '') + ty.name + ' began at ' + stName(c.st) + '. (Hidden from the operator until detected.)', { cond: c.id, hidden: true }); return c;
    }
    function raise(c, how, fake, station, type) {
      if (c && (c.silenced || openEventFor(c))) return null;
      var e = { id: sim.nextEvent++, cond: c, type: c ? c.type : type || 'false', station: c ? c.st : station, tSignal: sim.t, real: !!c, how: how, phase: 'choose', stops: false, plan: null, line: null, repeat: c ? c.repeat : false };
      e.rng = null; sim.events.push(e); sim.m.signals++; if (!c) sim.m.falseAlarms++; if (c && c.detected == null) { c.detected = sim.t; sim.m.detectMin.push((sim.t - c.tStart) * minPerTick); }
      log('signal', 'Andon signal: ' + (c ? S.TYPES[c.type].name : 'abnormality signal') + ' at ' + stName(e.station) + ' (' + how + ').', { ev: e.id, station: e.station });
      if (cfg.interactive) enqueue({ kind: 'respond', ev: e }); else applyLine(e, cfg.policy.line);
      return e;
    }
    function enqueue(p) { sim.queue.push(p); if (!sim.pending) sim.pending = sim.queue.shift(); }
    function applyLine(e, line) {
      e.line = line; var delay = cfg.responseMin * (0.5 + evRng(e)()) + (cfg.andon ? 0 : K.noAndonDelayMin);
      if (line === 'ignore') {
        e.phase = 'closed'; sim.m.dismissed++; if (e.cond) { e.cond.silenced = true; log('decision', 'Alarm dismissed without checking at ' + stName(e.station) + '. The condition is still there.', { ev: e.id }); } else log('decision', 'Alarm dismissed. (It was a false alarm.)', { ev: e.id }); return;
      }
      e.tRespond = e.tSignal + mt(delay); e.tAssess = e.tRespond + mt(K.assessMin); e.phase = 'respond'; e.stops = line === 'stop';
      sim.m.responseMin.push(Math.round(delay * 10) / 10);
      log('decision', (line === 'stop' ? 'Line stopped at ' : 'Assistance requested while running at ') + stName(e.station) + '. Responder expected in about ' + Math.round(delay) + ' min.', { ev: e.id });
    }
    function disposition(u, cond, where) {
      var rew = u.d.every(function (x) { return S.TYPES[x.type].rework; });
      if (rew) { sim.m.rework++; u.state = 'shipped'; u.reworked = true; sim.m.shipped++; sim.m.shippedGood++; } else { sim.m.scrap++; u.state = 'scrapped'; }
      var org = Math.min.apply(null, u.d.map(function (x) { return x.st; })); if (where > org) sim.m.wastedVisits += where - org;
    }
    function plan(e, p) {
      e.plan = p; e.phase = 'fix'; e.stops = true;
      var base = S.TYPES[e.type].fix + (p.fix === 'corrective' ? (e.type === 'equipment' ? K.correctiveExtraEquipMin : K.correctiveExtraMin) : 0);
      e.tFix = sim.t + mt(base); e.tReady = e.tFix + mt(p.restart === 'verified' ? K.verifyMin : 0);
      var c = e.cond, found = 0;
      if (p.lookback > 0) {
        var from = sim.t - mt(p.lookback);
        sim.wip.forEach(function (u, pos) { if (!u || u.proc[c.st] == null || u.proc[c.st] < from) return; sim.m.containmentInspected++; sim.m.contained++; if (u.d.length) { found++; sim.m.caughtContainment++; c.found++; disposition(u, c, pos); sim.wip[pos] = null; } });
      }
      e.contained = found;
      log('decision', 'Containment: look back ' + p.lookback + ' min' + (p.lookback ? ', ' + found + ' defective unit' + (found === 1 ? '' : 's') + ' found and removed' : ' (none)') + '. Fix: ' + (p.fix === 'corrective' ? 'corrective action' : 'quick correction') + '. Restart: ' + (p.restart === 'verified' ? 'verified' : 'immediate') + '.', { ev: e.id });
    }
    function closeEvent(e) {
      var c = e.cond; e.phase = 'closed'; e.stops = false;
      if (c) {
        if (e.plan.restart === 'immediate' && evRng(e)() < K.immediateFailProb) { sim.m.restartFailures++; log('restart', 'Restarted without verification. The fix did not hold at the first units.', { ev: e.id }); }
        else {
          c.active = false; log('restart', (e.plan.restart === 'verified' ? 'Verified restart: first units checked, condition confirmed cleared. ' : 'Immediate restart. ') + 'Line running.', { ev: e.id });
          if (evRng(e)() < K.recur[e.plan.fix]) sim.recurQ.push({ at: sim.t + mt(-Math.log(1 - evRng(e)()) * K.recurMeanMin), type: c.type });
        }
      }
    }
    function advanceEvents() {
      sim.events.forEach(function (e) {
        if (e.phase === 'respond' && sim.t >= e.tAssess) {
          if (!e.real) { e.phase = 'closed'; e.stops = false; log('restart', 'Responder checked the signal: false alarm. Line resumes.', { ev: e.id }); return; }
          log('assess', 'Responder confirmed: ' + S.TYPES[e.type].name + ' at ' + stName(e.station) + '.', { ev: e.id }); e.stops = true; e.phase = 'plan';
          if (cfg.interactive) enqueue({ kind: 'plan', ev: e }); else plan(e, cfg.policy);
        } else if (e.phase === 'fix' && sim.t >= e.tFix) {
          if (sim.t >= e.tReady) closeEvent(e); else { e.phase = 'verify'; }
        } else if (e.phase === 'verify' && sim.t >= e.tReady) closeEvent(e);
      });
    }
    sim.facts = function (e) { var ty = S.TYPES[e.type] || { name: 'Unknown' }; return { type: ty.name, station: stName(e.station), real: e.real, unitsPerMin: rate / 60, how: e.how, detectedAfterMin: e.cond ? Math.round((e.tSignal - e.cond.tStart) * minPerTick * 10) / 10 : null, defectsSoFar: e.cond ? e.cond.made : 0 }; };
    sim.resolve = function (choice) {
      var p = sim.pending; if (!p) return false; sim.pending = null;
      try {
      if (p.kind === 'respond') applyLine(p.ev, choice.line || 'stop'); else plan(p.ev, Object.assign({}, S.DEFAULT_POLICY, choice));
      } finally { sim.pending = sim.queue.shift() || null; }
      return true;
    };

    function shipUnit(u) {
      u.state = 'shipped'; sim.m.shipped++;
      if (u.d.length) { sim.m.escaped++; u.d.forEach(function (x) { var c = sim.conds[x.cond - 1]; c.escaped++; c.escList.push(sim.t); sim.complaints[c.id] = (sim.complaints[c.id] || []); sim.complaints[c.id].push(sim.t); }); }
      else { sim.m.shippedGood++; if (!u.touched) sim.m.firstPass++; }
    }
    function discoverA() {
      sim.conds.forEach(function (c) {
        if (!c.active || c.discoverAt != null) return;
        var ty = S.TYPES[c.type], cnt = c.rejects.filter(function (x) { return sim.t - x <= mt(K.patternWindowMin); });
        if (cnt.length >= K.patternCount) c.discoverAt = sim.t + mt(K.investigateMin), c.how = 'pattern of rejects at inspection';
        else if (ty.st > S.INSPECTION_STATION && c.escList.length >= K.patternCount) c.discoverAt = sim.t + mt(K.complaintMin), c.how = 'customer complaints';
        else if (c.type === 'inspfail' && sim.t - c.tStart >= mt(K.auditMin)) c.discoverAt = sim.t, c.how = 'periodic audit';
      });
      sim.conds.forEach(function (c) {
        if (!c.active) return;
        if (c.type === 'equipment' && sim.t - c.tStart >= mt(K.breakdownAfterMin) && c.discoverAt == null) { sim.forced = sim.t + mt(K.repairMin); sim.forcedReason = 'breakdown'; c.discoverAt = sim.t; c.how = 'equipment breakdown'; }
        if (c.type === 'sensor' && sim.t - c.tStart >= mt(K.alarmToBreakdownMin) && c.discoverAt == null) { sim.forced = sim.t + mt(K.repairMin); sim.forcedReason = 'breakdown'; c.discoverAt = sim.t; c.how = 'breakdown after ignored sensor warning'; }
        if (c.discoverAt != null && sim.t >= c.discoverAt) { c.active = false; if (c.detected == null) { c.detected = sim.t; sim.m.detectMin.push((sim.t - c.tStart) * minPerTick); } log('found', 'Condition found by ' + c.how + ': ' + S.TYPES[c.type].name + ' at ' + stName(c.st) + '. Corrected without a controlled stop.', { cond: c.id }); sim.m.signals += 0; if (rE() < K.recur.quick) sim.recurQ.push({ at: sim.t + mt(-Math.log(1 - rE()) * K.recurMeanMin), type: c.type }); }
      });
    }
    function processStation(pos) {
      var u = sim.wip[pos]; if (!u) return;
      u.proc[pos] = sim.t;
      sim.conds.forEach(function (c) {
        if (!c.active || c.st !== pos || S.TYPES[c.type].p <= 0) return;
        if (rU() < S.TYPES[c.type].p) { if (!u.d.length) sim.m.defectiveMade++; u.d.push({ type: c.type, cond: c.id, st: pos }); u.touched = true; c.made++; }
      });
      if (mActive() || (A && false)) { /* Jidoka controls on */
        var found = null;
        u.d.forEach(function (x) { if (found || x.st !== pos) return; var c = sim.conds[x.cond - 1]; if (c.silenced || !c.active) return; if (rU() < covProb(x.type)) found = c; });
        if (found) { sim.m.caughtSource++; log('detect', 'Unit ' + u.id + ' stopped at the source: ' + S.TYPES[found.type].name + ' detected at ' + stName(pos) + '.', { ev: null, station: pos }); raise(found, 'detected in station'); disposition(u, found, pos); found.found++; sim.wip[pos] = null; u.removed = true; return; }
        if (rU() < faProb()) raise(null, 'in-station check', true, pos);
      }
      if (pos === S.INSPECTION_STATION && u.d.length) {
        var p = K.inspCatch * (sim.conds.some(function (c) { return c.active && c.type === 'inspfail'; }) ? K.inspFailFactor : 1);
        if (rU() < p) {
          sim.m.caughtInspection++; var first = u.d[0], c0 = sim.conds[first.cond - 1]; c0.rejects.push(sim.t);
          log('detect', 'Unit ' + u.id + ' rejected at inspection: ' + S.TYPES[first.type].name + ' (made at ' + stName(first.st) + ').', { station: pos });
          if (mActive() && c0.active && !c0.silenced) raise(c0, 'rejected at inspection'); disposition(u, c0, pos); sim.wip[pos] = null; u.removed = true;
        }
      }
    }
    sim.step = function () {
      if (sim.done || sim.pending) return sim.pending ? { pending: sim.pending } : null;
      if (sim.t >= T) { sim.done = true; return null; }
      (sched[sim.t] || []).forEach(function (id) { if (!sim.conds.some(function (c) { return c.active && c.type === id; })) newCond(id, false); });
      for (var i = sim.recurQ.length - 1; i >= 0; i--) if (sim.recurQ[i].at <= sim.t) { var r = sim.recurQ.splice(i, 1)[0]; if (!sim.conds.some(function (c) { return c.active && c.type === r.type; })) newCond(r.type, true); }
      advanceEvents();
      if (sim.pending) return { pending: sim.pending };
      if (A) discoverA(); else sim.conds.forEach(function (c) { if (c.silenced && c.active) { /* ignored alarms fall back to the same discovery rules as no-Jidoka */ } });
      if (!A) { var tmp = sim.conds.filter(function (c) { return c.silenced; }); if (tmp.length) discoverA(); }
      var up = !stopped();
      if (!up) {
        sim.m.downTicks++; var forced = sim.forced > sim.t, anyReal = sim.events.some(function (e) { return e.phase !== 'closed' && e.stops && e.real; });
        var key = forced ? 'breakdown' : anyReal || sim.events.some(function (e) { return e.phase === 'plan' || e.phase === 'fix' || e.phase === 'verify'; }) ? 'quality' : 'falseAlarm'; sim.m.down[key]++;
      } else {
        /* ship, advance, load, process */
        var last = sim.wip[5]; if (last) shipUnit(last);
        for (var pos = 5; pos > 0; pos--) sim.wip[pos] = sim.wip[pos - 1];
        var nu = { id: sim.nextUnit++, d: [], proc: {}, state: 'wip', touched: false }; sim.units.push(nu); sim.wip[0] = nu; sim.m.entered++;
        for (var s = 0; s < 6; s++) processStation(s);
        if (mActive()) sim.conds.forEach(function (c) { if (c.active && !c.silenced && S.TYPES[c.type].kind === 'monitor' && !openEventFor(c) && rU() < covProb(c.type) * K.monitorTickFactor) { log('detect', 'Monitoring flagged ' + S.TYPES[c.type].name + ' at ' + stName(c.st) + '.', { station: c.st }); raise(c, 'condition monitoring'); } });
      }
      sim.t++; if (sim.t >= T) sim.done = true;
      return sim.pending ? { pending: sim.pending } : null;
    };
    sim.run = function () { var guard = 0; while (!sim.done && guard++ < 1e6) { var r = sim.step(); if (r && r.pending) { if (cfg.interactive) return r; } } return null; };
    sim.metrics = function () {
      var m = sim.m, wipDef = sim.wip.filter(function (u) { return u && u.d.length; }).length, caught = m.caughtSource + m.caughtInspection + m.caughtContainment, hours = (sim.t * minPerTick) / 60;
      var evs = sim.events.filter(function (e) { return e.real && e.phase !== 'choose'; }), fc = 0, esc = 0; sim.conds.forEach(function (c) { if (c.detected != null) { fc += c.found; esc += c.escaped; } });
      var res = {
        entered: m.entered, shipped: m.shipped, good: m.shippedGood, defectiveMade: m.defectiveMade, caught: caught, caughtSource: m.caughtSource, caughtInspection: m.caughtInspection, caughtContainment: m.caughtContainment, escaped: m.escaped, wipDefective: wipDef,
        scrap: m.scrap, rework: m.rework, wastedVisits: m.wastedVisits, falseAlarms: m.falseAlarms, signals: m.signals, dismissed: m.dismissed, restartFailures: m.restartFailures, containmentInspected: m.containmentInspected, repeats: m.repeats,
        downMin: m.downTicks * minPerTick, downQualityMin: m.down.quality * minPerTick, downFalseAlarmMin: m.down.falseAlarm * minPerTick, downBreakdownMin: m.down.breakdown * minPerTick,
        fpy: m.entered ? m.firstPass / m.entered * 100 : 0, defectRate: m.entered ? m.defectiveMade / m.entered * 100 : 0, escapeRate: (m.escaped + caught) ? m.escaped / (m.escaped + caught) * 100 : 0,
        throughput: hours ? m.shippedGood / hours : 0, meanResponseMin: m.responseMin.length ? m.responseMin.reduce(function (a, b) { return a + b; }, 0) / m.responseMin.length : 0,
        meanDetectMin: m.detectMin.length ? m.detectMin.reduce(function (a, b) { return a + b; }, 0) / m.detectMin.length : 0, containmentEff: (fc + esc) ? fc / (fc + esc) * 100 : NaN, hours: hours, minPerTick: minPerTick
      };
      return res;
    };
    return sim;
  };
  /* Same seed, same abnormalities: without and with Jidoka controls. */
  S.compare = function (cfg) {
    var a = Object.assign({}, cfg, { mode: 'A', interactive: false }), b = Object.assign({}, cfg, { mode: 'B', interactive: false });
    var sa = S.create(a), sb = S.create(b); sa.run(); sb.run(); return { A: sa, B: sb };
  };
})(typeof window !== 'undefined' ? window : globalThis);
