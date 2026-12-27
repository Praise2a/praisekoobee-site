/* Jidoka game: the model. Plant time is minutes after 06:00. No randomness: the same choices always give the same result.
   Every number here is an illustrative assumption chosen to show the mechanisms. It is not data from a plant. */
(function (root) {
  "use strict";
  var BPS = 40 / 60;                       // bottles per second at line speed (40 per minute)
  var SHIFT_MIN = 480;
  var STATIONS = [
    { id: 0, name: "Unscrambler and rinser", short: "Rinser" },
    { id: 1, name: "Filler", short: "Filler" },
    { id: 2, name: "Capper", short: "Capper" },
    { id: 3, name: "Labeller", short: "Labeller" },
    { id: 4, name: "Case packer", short: "Packer" }
  ];
  /* Three abnormalities, one per shift third. fixes/contain/causes/counters each have one answer that works.
     fixes[].min = minutes the line is stopped to do it. solves = whether the condition is actually gone afterwards. */
  var INC = [
    {
      id: "fill", st: 1, kind: "fill", name: "Underfilled bottles", rate: 1 / 6, onset: 130, opDetectS: 600, baseLagMin: 45, baseCatch: 0.85, baseDownMin: 8, seedFail: true, repeatMin: 10,
      normal: "Every bottle filled to 330 ml (level line on the glass), checked by the operator by eye about every 30 minutes.",
      story: "At 08:10 one of the six filler nozzles starts to run short. About one bottle in six leaves the filler low.",
      symptom: "One bottle in six is low on the glass.",
      fixes: [
        { t: "Stop the filler, purge and flush nozzle 3", min: 8, solves: true, why: "Clears the pulp plug. The cause is removed." },
        { t: "Raise the fill setting so the low nozzle reaches 330 ml", min: 1, solves: false, why: "Masks it. Nozzle 3 is still blocked and the other five now overfill." },
        { t: "Change the whole filler head", min: 45, solves: true, why: "Works, but costs 45 minutes for a 10 minute problem." }
      ],
      evidence: ["Nozzle 3 fills 313 ml. Nozzles 1, 2, 4, 5 and 6 fill 330 ml, give or take 2.", "The low bottles are always the ones from nozzle 3, whichever bottle position they come from.", "Juice tank is at 62%. Pressure at the manifold is normal.", "The nozzles were flushed at start-up at 06:10. The standard work asks for no flush after that.", "The batch in use has 4% more pulp than the last one (lab sheet)."],
      causes: [
        { t: "Nozzle 3 is partly blocked with pulp, and the standard work has no flush after start-up", ok: true, why: "Matches every reading: one nozzle only, pressure and tank normal, pulp up, no flush since 06:10." },
        { t: "The operator did not watch the fill level closely enough", ok: false, why: "A person can miss one bottle in six. That is a reason to add a check, not the cause of the low fill." },
        { t: "The juice tank ran low", ok: false, why: "Tank at 62% and the other five nozzles filled normally." }
      ],
      counters: [
        { t: "Flush every nozzle every 2 hours as written standard work, and add a fill-level camera at the filler that stops it on a low bottle", ok: true, why: "Removes the cause and makes the next one stop itself within a bottle or two." },
        { t: "Retrain the operators to watch the level more often", ok: false, why: "Relies on attention. The same fault returns the next time someone is busy." },
        { t: "Raise the fill setting by 3 ml for the whole shift", ok: false, why: "Hides the symptom, wastes juice, and the blockage remains." }
      ],
      sensorName: "fill-level camera"
    },
    {
      id: "cap", st: 2, kind: "cap", name: "Loose caps", rate: 0.5, onset: 260, opDetectS: 900, baseLagMin: 60, baseCatch: 0.7, baseDownMin: 12, seedFail: false, repeatMin: 10,
      normal: "Cap torque 1.6 N&middot;m on all four capper heads, with no cap lifted or turned by hand.",
      story: "At 10:20 two of the four capper heads stop tightening. Half the caps leave the capper loose.",
      symptom: "Every second cap sits crooked and loose.",
      fixes: [
        { t: "Stop the capper and replace the worn clutches on heads 2 and 4 from stock", min: 18, solves: true, why: "Replaces the worn parts. The cause is removed." },
        { t: "Raise the torque setting on all heads", min: 2, solves: false, why: "Heads 2 and 4 still slip. Heads 1 and 3 now over-tighten and crack caps." },
        { t: "Leave it and hand-tighten caps at the case packer", min: 0, solves: false, why: "Not a fix. Loose caps keep being made and someone is paid to correct them." }
      ],
      evidence: ["Torque reading, heads 1 and 3: 1.6 N&middot;m. Heads 2 and 4: 0.8 N&middot;m.", "The loose caps always come from heads 2 and 4. The same caps and bottles are fine on heads 1 and 3.", "The clutches on heads 2 and 4 were last changed 14 months ago. The preventive maintenance interval is 12 months.", "Cap pallet and bottle neck finish passed incoming checks this morning."],
      causes: [
        { t: "The clutches on heads 2 and 4 are worn, and the replacement interval is not enforced", ok: true, why: "Two heads only, 14 months against a 12 month interval." },
        { t: "The supplier sent caps that are slightly too small", ok: false, why: "The same pallet of caps tightens correctly on heads 1 and 3." },
        { t: "The bottle neck finish is out of specification", ok: false, why: "The same bottles are fine on heads 1 and 3." }
      ],
      counters: [
        { t: "Replace clutches on all four heads on a fixed schedule that the system flags as due, and fit a torque monitor that stops the capper outside range", ok: true, why: "Fixes the maintenance gap and detects a drifting head at the first bottle." },
        { t: "Ask operators to pull caps by hand every hour", ok: false, why: "Detects late and depends on being remembered." },
        { t: "Set the torque 20% higher permanently", ok: false, why: "Hides the symptom, cracks caps on good heads and leaves the worn clutches in." }
      ],
      sensorName: "torque monitor"
    },
    {
      id: "label", st: 3, kind: "label", name: "Wrong label", rate: 1, onset: 395, opDetectS: 420, baseLagMin: 120, baseCatch: 0.35, baseDownMin: 10, seedFail: false, repeatMin: 6,
      normal: "Label on the bottle matches the juice in the tank and the work order (Mango today).",
      story: "At 12:35 the labeller is running the Orange label roll after a changeover, but the tank holds Mango. Every bottle is mislabelled.",
      symptom: "Orange labels on bottles of Mango juice.",
      fixes: [
        { t: "Stop the labeller, unload the Orange roll, load the Mango roll and clear the belt", min: 10, solves: true, why: "Puts the right roll on. The cause is removed." },
        { t: "Keep running and peel and re-label by hand at the case packer", min: 0, solves: false, why: "Not a fix. Wrong labels keep being made and the rework is never finished." },
        { t: "Swap in the spare labeller", min: 40, solves: true, why: "Works, but the wrong roll was the problem and it would go on the spare too." }
      ],
      evidence: ["Work order: Mango. Juice in tank: Mango.", "The roll on the labeller reads ORANGE. It was loaded at the 11:50 changeover.", "Changeover checklist: 'Verify roll against work order' is ticked. Nobody recorded what was compared.", "The roll box and supplier packing slip both say Orange, so the supplier shipped what was labelled."],
      causes: [
        { t: "The wrong roll was loaded at changeover, and the checklist has a tick box that can be signed without checking", ok: true, why: "Roll reads Orange, order is Mango, box is correctly marked Orange, and the check was only a tick." },
        { t: "The labeller sensor read the roll wrongly", ok: false, why: "The roll physically on the machine is the Orange one." },
        { t: "The supplier shipped the wrong labels", ok: false, why: "The box and packing slip both say Orange: they shipped what was labelled." }
      ],
      counters: [
        { t: "Scan the roll barcode against the work order at changeover so the labeller will not start unless they match", ok: true, why: "Makes the wrong roll impossible to run instead of asking people to be careful." },
        { t: "Remind the team leader to double-check changeovers", ok: false, why: "Same tick, same pressure, same chance of a miss." },
        { t: "Add a second sign-off line to the checklist", ok: false, why: "More ticks, still no one comparing the roll to the order." }
      ],
      sensorName: "barcode scanner"
    }
  ];
  var STOPS = [
    { id: "run", t: "Keep running and sort it out at the end of the line", extraDefMin: 15, extraDown: 0, buffer: 0, why: "Bad bottles keep coming for another 15 minutes while someone finds time to deal with it." },
    { id: "station", t: "Stop only this station and hold the bottles behind it", extraDefMin: 0, extraDown: 0, buffer: 3, why: "No more bad bottles. The rest of the line keeps going on the buffer for about 3 minutes." },
    { id: "plant", t: "Stop the whole plant", extraDefMin: 0, extraDown: 6, buffer: 0, why: "No more bad bottles, but every station stops and restarting in sequence adds 6 minutes." }
  ];
  var CONTAIN = [
    { id: "last", t: "Hold only the last case (12 bottles)" },
    { id: "since", t: "Hold everything made since the fault began, plus one case" },
    { id: "shift", t: "Hold everything made since the start of the shift" }
  ];
  var RESTART = [
    { id: "verified", t: "Restart on one check bottle, then run the line (3 minutes)" },
    { id: "now", t: "Restart straight away" }
  ];
  function rightFix(inc) { for (var i = 0; i < inc.fixes.length; i++) if (inc.fixes[i].solves) return inc.fixes[i]; }
  function r1(x) { return Math.round(x * 10) / 10; }
  function hhmm(min) { var t = 360 + Math.round(min), h = Math.floor(t / 60), m = t % 60; return (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m; }

  /* Everything that follows from the choices made so far for one abnormality. Missing choices are left out of the result. */
  function resolve(i, ch, opts) {
    ch = ch || {}; opts = opts || {};
    var inc = INC[i], R = { inc: i };
    var lagS = opts.checks ? 20 : Math.min(inc.opDetectS, (ch.lagS != null ? ch.lagS : inc.opDetectS) + 20 * (ch.wrong || 0));
    R.lagS = lagS;
    R.defDetect = inc.rate * BPS * lagS; R.suspDetect = BPS * lagS;
    var extraDefS = 0, extraBadS = 0, down = 0, buffer = 0;
    if (ch.stop != null) { var s = STOPS[ch.stop]; extraDefS = s.extraDefMin * 60; down += s.extraDown; buffer = s.buffer; }
    R.defStop = inc.rate * BPS * extraDefS;
    var f = ch.fix != null ? inc.fixes[ch.fix] : null, rf = rightFix(inc);
    if (f) {
      down += f.min; R.fixOk = f.solves;
      if (ch.restart != null) {
        if (ch.restart === 1) { // restart straight away
          var fail = !f.solves || (inc.seedFail && f.solves);
          R.restartHeld = !fail; R.restartFail = fail;
          if (fail) { extraBadS = 300; down += f.solves ? 10 : rf.min; }
        } else { // verified: a failed first piece sends them back before the line runs
          down += 3; R.restartHeld = true; R.restartFail = false;
          if (!f.solves) { down += rf.min + 3; R.caughtByCheck = true; }
        }
      }
    }
    R.defRestart = inc.rate * BPS * extraBadS;
    R.defTotal = R.defDetect + R.defStop + R.defRestart;
    R.suspect = R.suspDetect + BPS * extraDefS + BPS * extraBadS;
    R.down = down; R.buffer = buffer;
    R.lost = BPS * 60 * Math.max(0, down - buffer);
    if (ch.contain != null) {
      // Containment is chosen before restart; later restart defects cannot be retroactively held.
      var suspectBeforeRestart = R.suspDetect + BPS * extraDefS;
      var H = ch.contain === 0 ? 12 : ch.contain === 1 ? Math.round(suspectBeforeRestart) + 12 : Math.round(BPS * 60 * inc.onset + suspectBeforeRestart);
      var held = inc.rate * Math.min(H, suspectBeforeRestart);
      R.held = H; R.heldBad = held; R.heldGood = H - held; R.escaped = Math.max(0, R.defTotal - held); R.inspectMin = H * 0.05;
    }
    if (ch.cause != null && ch.counter != null) {
      R.causeOk = inc.causes[ch.cause].ok; R.counterOk = inc.counters[ch.counter].ok;
      R.repeat = !(R.causeOk && R.counterOk);
      if (R.repeat) { R.repDef = inc.rate * BPS * 600; R.repDown = rf.min + inc.repeatMin; R.repLost = BPS * 60 * R.repDown; }
    }
    return R;
  }
  /* A whole shift from a list of per-abnormality choices. */
  function total(list, opts) {
    var T = { defective: 0, escaped: 0, held: 0, heldGood: 0, down: 0, lost: 0, repeats: 0, inspectMin: 0, detectS: 0, per: [] };
    list.forEach(function (ch, i) {
      var R = resolve(i, ch, opts); T.per.push(R);
      T.defective += R.defTotal + (R.repDef || 0); T.escaped += (R.escaped != null ? R.escaped : R.defTotal) + (R.repDef || 0);
      T.held += R.held || 0; T.heldGood += R.heldGood || 0; T.down += R.down + (R.repDown || 0); T.lost += R.lost + (R.repLost || 0); T.repeats += R.repeat ? 1 : 0; T.inspectMin += R.inspectMin || 0; T.detectS += R.lagS;
    });
    return T;
  }
  /* The same three abnormalities with no Jidoka: found at end-of-line inspection or by the customer, line never stopped, a quick fix, and they come back. */
  function baseline() {
    var T = { defective: 0, escaped: 0, held: 0, heldGood: 0, down: 0, lost: 0, repeats: 0, inspectMin: 0, detectS: 0, per: [] };
    INC.forEach(function (inc, i) {
      var lag = inc.baseLagMin * 60, def = inc.rate * BPS * lag, caught = def * inc.baseCatch;
      var repDef = inc.rate * BPS * 600, down = inc.baseDownMin + (rightFix(inc).min + inc.repeatMin);
      T.per.push({ inc: i, lagS: lag, defTotal: def, escaped: def - caught, down: inc.baseDownMin });
      T.defective += def + repDef; T.escaped += def - caught + repDef; T.down += down; T.lost += BPS * 60 * down; T.repeats += 1; T.detectS += lag;
    });
    return T;
  }
  function best(opts) {
    return INC.map(function (inc) {
      var ci = function (a) { for (var k = 0; k < a.length; k++) if (a[k].ok) return k; };
      var fi = 0; for (var k = 0; k < inc.fixes.length; k++) if (inc.fixes[k].solves) { if (inc.fixes[fi].min > inc.fixes[k].min || !inc.fixes[fi].solves) fi = k; }
      return { lagS: 150, wrong: 0, stop: 1, fix: fi, restart: 0, contain: 1, cause: ci(inc.causes), counter: ci(inc.counters) };
    });
  }

  /* ---------- the running simulation: a whole shift laid out on a timeline ---------- */
  var ONSETS = { 1: [130], 2: [130, 330], 3: [130, 260, 395], 4: [90, 190, 290, 390], 5: [70, 150, 230, 310, 390], 6: [60, 130, 200, 270, 340, 410] };
  var SIMDEF = { checks: false, stop: "station", resp: 3, verify: true, contain: true, prevent: true, n: 6 };
  function ov(a0, a1, t) { return Math.max(0, Math.min(a1, t) - a0); }
  function timeline(cfg, jidoka) {
    cfg = Object.assign({}, SIMDEF, cfg || {}); var ev = [], inst = {}, res = [];
    ONSETS[cfg.n].forEach(function (on, k) {
      var inc = INC[k % 3], rf = rightFix(inc);
      if (jidoka && cfg.prevent && inst[inc.kind] != null && inst[inc.kind] <= on) { res.push({ skipped: true, on: on, kind: inc.kind, name: inc.name, st: inc.st }); return; }
      var e = { i: k % 3, k: k, kind: inc.kind, st: inc.st, name: inc.name, on: on, jidoka: !!jidoka, rate: inc.rate, extraMin: 0 };
      if (jidoka) {
        var lag = (cfg.checks ? 1.5 / inc.rate : 150) / 60, none = cfg.stop === "none", fail = !cfg.verify && (k % 3 === 0);
        e.tDet = on + lag; e.tFix0 = e.tDet + cfg.resp; e.prodEnd = none ? e.tFix0 : e.tDet;
        e.fixEnd = e.tFix0 + rf.min; e.restart = e.fixEnd + (cfg.verify ? 3 : 0) + (cfg.stop === "plant" ? 6 : 0);
        e.downStart = none ? e.tFix0 : e.tDet; e.downEnd = e.restart; e.buffer = cfg.stop === "station" ? 3 : 0;
        if (fail) { e.extraStart = e.restart; e.extraMin = 5; e.secondDownStart = e.extraStart + e.extraMin; e.secondDownEnd = e.secondDownStart + 10; e.restart = e.secondDownEnd; }
        e.invEnd = e.restart + 25; e.fail = fail; if (cfg.prevent) inst[inc.kind] = e.invEnd;
      } else {
        e.tDet = on + inc.baseLagMin; e.tFix0 = e.tDet; e.prodEnd = e.tDet; e.downStart = e.tDet; e.downEnd = e.tDet + inc.baseDownMin; e.fixEnd = e.downEnd; e.restart = e.downEnd; e.invEnd = e.downEnd; e.buffer = 0;
      }
      var prodMin = Math.max(0, Math.min(SHIFT_MIN, e.prodEnd) - on) + (e.extraMin ? ov(e.extraStart, e.extraStart + e.extraMin, SHIFT_MIN) : 0);
      e.defects = inc.rate * BPS * 60 * prodMin; e.suspect = BPS * 60 * prodMin;
      if (jidoka && cfg.contain) { e.held = Math.round(e.suspect) + 12; e.escapes = 0; } else { e.held = 0; e.escapes = e.defects * (1 - inc.baseCatch); }
      e.cfgStop = cfg.stop; ev.push(e);
    });
    return { cfg: cfg, jidoka: !!jidoka, ev: ev, skipped: res };
  }
  /* State of one timeline at plant minute t (0 to 480). */
  function at(tl, t) {
    t = Math.max(0, Math.min(SHIFT_MIN, t));
    var M = { bad: 0, escaped: 0, held: 0, down: 0, lost: 0, detectSum: 0, detected: 0, repeats: 0, faults: 0 }, cur = null;
    tl.ev.forEach(function (e) {
      if (t < e.on) return; M.faults++;
      if (t >= e.tDet && e.tDet <= SHIFT_MIN) { M.detectSum += e.tDet - e.on; M.detected++; }
      var ph = null, step = 0;
      if (t < e.tDet) { ph = "unseen"; step = e.jidoka ? 1 : 0; }
      else if (e.jidoka) {
        if (t < e.tFix0) { ph = "stop"; step = 2; } else if (t < e.restart) { ph = "correct"; step = 3; } else if (t < e.invEnd) { ph = "prevent"; step = 4; }
      } else if (t < e.downEnd) { ph = "quick"; step = 0; }
      if (ph && !cur) cur = { e: e, phase: ph, step: step };
      if (!e.jidoka && t >= e.tDet) M.repeats += 0;
    });
    // Sweep the actual time intervals rather than adding overlapping event totals:
    // one line cannot lose the same minute twice, or make more bad bottles than it makes.
    var edges = [0, t];
    tl.ev.forEach(function (e) {
      [e.on, e.prodEnd, e.downStart, Math.min(e.downStart + e.buffer, e.downEnd), e.downEnd,
        e.extraStart, e.secondDownStart, e.secondDownEnd].forEach(function (v) {
        if (v > 0 && v < t) edges.push(v);
      });
    });
    edges.sort(function (a, b) { return a - b; });
    var heldBy = {};
    for (var z = 1; z < edges.length; z++) {
      var span = edges[z] - edges[z - 1], mid = (edges[z] + edges[z - 1]) / 2;
      if (span <= 0) continue;
      var dn = false, loss = false, good = 1, notEscaped = 1, suspects = [];
      tl.ev.forEach(function (e) {
        var down1 = mid >= e.downStart && mid < e.downEnd;
        var down2 = mid >= e.secondDownStart && mid < e.secondDownEnd;
        dn = dn || down1 || down2;
        loss = loss || (down1 && mid >= e.downStart + e.buffer) || down2;
        var before = mid >= e.on && mid < e.prodEnd;
        var after = e.extraMin && mid >= e.extraStart && mid < e.extraStart + e.extraMin;
        if (!before && !after) return;
        // Expected distinct bottles, treating simultaneous defects as independent.
        good *= 1 - e.rate;
        notEscaped *= 1 - e.rate * (e.jidoka && tl.cfg.contain ? 0 : 1 - INC[e.i].baseCatch);
        if (e.jidoka && tl.cfg.contain && ((before && t >= e.downStart) || (after && t >= e.secondDownStart))) suspects.push(e.k);
      });
      if (dn) M.down += span;
      if (loss) { M.lost += BPS * 60 * span; continue; }
      M.bad += BPS * 60 * span * (1 - good);
      M.escaped += BPS * 60 * span * (1 - notEscaped);
      if (suspects.length) { M.held += BPS * 60 * span; suspects.forEach(function (k) { heldBy[k] = true; }); }
    }
    M.held += 12 * Object.keys(heldBy).length; // one extra case per containment
    var seen = {}; tl.ev.forEach(function (e) { if (t >= e.on) { if (seen[e.kind]) M.repeats++; seen[e.kind] = 1; } });
    M.made = BPS * 60 * t - M.lost; M.avgDetect = M.detected ? M.detectSum / M.detected : 0; M.cur = cur; M.t = t;
    return M;
  }
  root.JG = { ONSETS: ONSETS, SIMDEF: SIMDEF, timeline: timeline, at: at, BPS: BPS, SHIFT_MIN: SHIFT_MIN, STATIONS: STATIONS, INC: INC, STOPS: STOPS, CONTAIN: CONTAIN, RESTART: RESTART, resolve: resolve, total: total, baseline: baseline, best: best, hhmm: hhmm, r1: r1 };
  if (typeof module !== "undefined") module.exports = root.JG;
})(typeof window !== "undefined" ? window : globalThis);
