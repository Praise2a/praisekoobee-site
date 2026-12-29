/* Poka-Yoke quick game: simulation. Pure logic, no 3D. All rates, costs and catch rates are
   illustrative training values chosen for this game, not data from any plant. */
(function (root, factory) { if (typeof module === "object" && module.exports) module.exports = factory(); else root.QKE = factory(); })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const E = {};

  /* Device kinds: P prevents (the mistake cannot be made), W warns (reminds, still depends on the person),
     D detects (the mistake is made, then found). Containment is a separate choice: what happens to a unit that was found. */
  E.DEVICES = {
    sign:      { id: "sign", name: "Warning sign", kind: "W", cost: 100, reduce: 0.35, how: "Reminds the operator. It still depends on the person paying attention." },
    keyed:     { id: "keyed", name: "Keyed fixture", kind: "P", cost: 800, block: 0.99, how: "The part only seats one way. The wrong way will not go in." },
    tabsensor: { id: "tabsensor", name: "Orientation sensor", kind: "D", cost: 2500, catch: 0.9, fa: 0.025, how: "A sensor checks the part after it is placed and stops the line if it is wrong." },
    aoi:       { id: "aoi", name: "Camera inspection", kind: "D", cost: 5000, catch: 0.9, fa: 0.03, how: "A camera compares each board with a good one and flags a difference." },
    aoihi:     { id: "aoihi", name: "Camera, high sensitivity", kind: "D", cost: 6500, catch: 0.985, fa: 0.16, how: "Finds nearly everything, but also flags good boards, and each false alarm stops the line." },
    barcode:   { id: "barcode", name: "Barcode gate", kind: "P", cost: 4500, block: 0.99, how: "The cell will not release the material or part until the barcode matches the job." },
    vision:    { id: "vision", name: "Label camera", kind: "D", cost: 4000, catch: 0.9, fa: 0.02, how: "A camera reads the heat tag after loading and flags a mismatch." },
    checklist: { id: "checklist", name: "Checklist", kind: "W", cost: 150, reduce: 0.3, how: "A paper check. The operator has to remember to use it." },
    ptl:       { id: "ptl", name: "Pick-to-light tray", kind: "P", cost: 4000, block: 0.95, how: "Only the right bin lights up and opens, so the wrong count is hard to pick." },
    weigh:     { id: "weigh", name: "Check-weigher", kind: "D", cost: 3000, catch: 0.95, fa: 0.015, how: "Weighs every bolt kit. A short or extra kit is flagged." },
    recipe:    { id: "recipe", name: "Locked recipe", kind: "P", cost: 3000, block: 1.0, how: "The machine loads an approved program and locks manual edits." },
    alarm:     { id: "alarm", name: "Out-of-range alarm", kind: "D", cost: 1200, catch: 0.7, fa: 0.01, how: "An alarm sounds when a setting is outside the approved range." }
  };
  E.CONTAIN = {
    none:   { id: "none", name: "Keep going", cost: 0, leak: 1.0, how: "The flagged unit stays on the line. Nobody has to act, so nothing is contained." },
    manual: { id: "manual", name: "Operator sets it aside", cost: 150, leak: 0.12, how: "A person removes the unit. It works, but people miss a few." },
    auto:   { id: "auto", name: "Automatic reject gate", cost: 2500, leak: 0.0, how: "The gate diverts the unit into a locked reject bin. Nothing flagged continues." }
  };

  E.LEVELS = [
    { id: 1, industry: "Vehicle assembly", scene: "auto", title: "Door panel the wrong way round", units: 120,
      story: "A door inner panel can be loaded into the fixture backwards. Backwards panels fail at the next station.",
      mistakes: [{ id: "flip", name: "Panel loaded backwards", st: 1, rate: 0.07, endCatch: 0.55, cost: 420 }],
      slots: [{ mistake: "flip", label: "At the loading fixture", options: ["sign", "tabsensor", "keyed"] }],
      budget: 3000, maxEscape: 1, maxStops: 6, endInspect: true,
      learn: "Prevention beats detection beats warning. A keyed fixture makes the mistake impossible; a sensor finds it after it happens; a sign hopes the person remembers.",
      apps: ["Asymmetric locating pins and keyed fixtures on vehicle assembly lines", "Keyed wiring connectors that only plug in one way", "Fixtures with a pocket shaped to one part, so a similar part will not seat"] },
    { id: 2, industry: "Electronics manufacturing", scene: "elec", title: "Solder bridges on circuit boards", units: 150,
      story: "Reflow soldering sometimes joins two pads. You cannot stop every bridge at the source, so the job is to find them and keep them from shipping.",
      mistakes: [{ id: "bridge", name: "Solder bridge", st: 2, rate: 0.06, endCatch: 0.4, cost: 650 }],
      slots: [{ mistake: "bridge", label: "Find it", options: ["sign", "aoi", "aoihi"], station: 3 }, { contain: true, label: "Keep it from shipping", options: ["none", "manual", "auto"], station: 4 }],
      budget: 9000, maxEscape: 1, maxStops: 8, endInspect: true, needsContain: true,
      learn: "When prevention is not practical, detect close to the cause and contain what you find. A camera that catches everything but cries wolf stops the line; a camera with no way to contain defects only reports them.",
      apps: ["Automated optical inspection on printed circuit board lines", "Locked reject bins at test stations in electronics plants", "Machine guard interlocks that stop a press or robot cell when the guard door opens"] },
    { id: 3, industry: "Steel components", scene: "steel", title: "Three mistakes, one budget", units: 200,
      story: "A steel components cell makes three different mistakes. The budget will not cover the best device for all three, so decide where prevention matters most.",
      mistakes: [
        { id: "grade", name: "Wrong steel grade loaded", st: 1, rate: 0.03, endCatch: 0.5, cost: 900 },
        { id: "count", name: "Wrong bolt count in the kit", st: 2, rate: 0.04, endCatch: 0.6, cost: 500 },
        { id: "setting", name: "Wrong machine program", st: 3, rate: 0.03, endCatch: 0.4, cost: 800 }],
      slots: [
        { mistake: "grade", label: "Material loading", options: ["checklist", "vision", "barcode"] },
        { mistake: "count", label: "Kitting station", options: ["checklist", "weigh", "ptl"] },
        { mistake: "setting", label: "Machining centre", options: ["alarm", "recipe"] }],
      budget: 10500, maxEscape: 3, maxStops: 8, endInspect: true,
      learn: "You will not afford prevention everywhere. Put it where a mistake does the most harm, accept detection where it is cheaper, and never leave a quality-critical step to a reminder.",
      apps: ["Barcode matching that will not release material to a job unless the tag matches the work order", "Pick-to-light and check-weighing on kitting lines", "Machine controls that load an approved program and lock out manual edits"] }
  ];

  function rng(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  E.rng = rng;

  /* picks: { slotIndex: deviceId or containId }. A slot with no pick means no device there. */
  E.spend = function (level, picks) { let c = 0; level.slots.forEach((s, i) => { const id = picks[i]; if (!id) return; c += s.contain ? E.CONTAIN[id].cost : E.DEVICES[id].cost; }); return c; };

  E.run = function (level, picks, seed) {
    const R = rng((seed || 1) * 7919 + level.id * 104729), n = level.units;
    const dev = {}; let contain = level.needsContain ? E.CONTAIN.none : E.CONTAIN.auto, containPicked = false;
    level.slots.forEach((s, i) => { const id = picks[i]; if (s.contain) { if (id) { contain = E.CONTAIN[id]; containPicked = true; } } else if (id) dev[s.mistake] = E.DEVICES[id]; });
    const events = [], units = []; const tally = { made: 0, prevented: 0, warned: 0, caughtStation: 0, caughtEnd: 0, escaped: 0, falseAlarms: 0, leaked: 0 };
    const by = {}; level.mistakes.forEach((m) => { by[m.id] = { prevented: 0, warned: 0, caughtStation: 0, caughtEnd: 0, escaped: 0 }; });
    for (let u = 0; u < n; u++) {
      const rec = { u, mistakes: [] };
      level.mistakes.forEach((m) => {
        const d = dev[m.id]; const made = R() < m.rate;
        if (!made) { if (d && d.kind === "D" && R() < d.fa) { tally.falseAlarms++; events.push({ u, m: m.id, st: m.st, type: "falseAlarm" }); rec.mistakes.push({ m: m.id, out: "falseAlarm" }); } return; }
        tally.made++;
        let out = null, flagged = false;
        if (d && d.kind === "P" && R() < d.block) out = "prevented";
        else if (d && d.kind === "W" && R() < d.reduce) out = "warned";
        else if (d && d.kind === "D" && R() < d.catch) { flagged = true; }
        if (flagged) { if (R() >= contain.leak) out = "caughtStation"; else { tally.leaked++; flagged = "leaked"; } }
        if (!out) { if (level.endInspect && R() < m.endCatch) out = "caughtEnd"; else out = "escaped"; }
        tally[out === "prevented" ? "prevented" : out === "warned" ? "warned" : out]++; by[m.id][out]++;
        events.push({ u, m: m.id, st: m.st, type: out, flagged: flagged === "leaked" ? "leaked" : flagged ? "station" : "" }); rec.mistakes.push({ m: m.id, out, flagged: flagged === "leaked" ? "leaked" : "" });
      });
      units.push(rec);
    }
    const spend = E.spend(level, picks);
    const cost = tally.escaped * level.mistakes.reduce((a, m) => a + m.cost, 0) / level.mistakes.length + tally.caughtEnd * 120 + tally.caughtStation * 40 + tally.falseAlarms * 60;
    const prevented = tally.prevented + tally.warned, caught = tally.caughtStation + tally.caughtEnd;
    const sum = { units: n, made: tally.made, prevented: tally.prevented, warned: tally.warned, preventedAll: prevented, caughtStation: tally.caughtStation, caughtEnd: tally.caughtEnd, caught, escaped: tally.escaped, falseAlarms: tally.falseAlarms, leaked: tally.leaked, spend, copq: Math.round(cost), by };
    sum.stopsOk = tally.falseAlarms + tally.caughtStation <= level.maxStops + Math.ceil(tally.made * 0.5);
    return { level: level.id, picks, seed, events, units, summary: sum };
  };

  /* Pass: stay within budget, let no more than the limit reach the customer, and do not stop the line for false alarms too often.
     Stars: 1 pass. 2 also few false alarms and nothing flagged was left on the line. 3 also most mistakes never happened (prevented, not just found). */
  E.verdict = function (level, picks, res) {
    const s = res.summary, over = s.spend > level.budget, esc = s.escaped > level.maxEscape, fa = s.falseAlarms > level.maxStops;
    const missingContain = level.needsContain && !picks[level.slots.findIndex((x) => x.contain)];
    const ok = !over && !esc && !fa;
    let stars = 0; if (ok) { stars = 1; if (s.falseAlarms <= Math.max(2, Math.round(level.units * 0.012)) && s.leaked === 0) stars = 2; if (s.made > 0 && s.preventedAll / s.made >= 0.8 && stars === 2) stars = 3; }
    const why = [];
    if (over) why.push("You spent $" + s.spend.toLocaleString("en-US") + " of a $" + level.budget.toLocaleString("en-US") + " budget.");
    if (esc) why.push(s.escaped + " defective units reached the customer. The limit is " + level.maxEscape + ".");
    if (fa) why.push("The line stopped " + s.falseAlarms + " times for good units. That is too many.");
    if (missingContain && !ok) why.push("Finding a defect does not help if nothing keeps it out of the shipment.");
    return { ok, stars, over, esc, fa, why };
  };

  /* A sensible answer for each level, used by the tests and to check that every level can be won. */
  E.reference = function (level) {
    if (level.id === 1) return { 0: "keyed" };
    if (level.id === 2) return { 0: "aoi", 1: "auto" };
    return { 0: "barcode", 1: "weigh", 2: "recipe" };
  };

  return E;
});
