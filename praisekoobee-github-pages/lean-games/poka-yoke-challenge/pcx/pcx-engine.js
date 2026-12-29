/* Poka-Yoke: Prevent the Mistake. Simulation rules, independent of the 3D scene.
   All rates and costs are illustrative training assumptions, listed on the page. */
(function (root, f) { if (typeof module === "object" && module.exports) module.exports = f(); else root.PCX = f(); })(this, function () {
  "use strict";
  function rng(seed) { let a = seed >>> 0; return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* error opportunities: p = chance the operator makes the error on any one unit */
  const ERRORS = {
    orient: { name: "Component installed backward", short: "Backward component", station: 1, p: 0.20, defect: "a component installed backward" },
    fasten: { name: "Only 3 of 4 fasteners installed", short: "Missing fastener", station: 2, p: 0.15, defect: "an assembly with only 3 of 4 fasteners" },
    step:   { name: "Verification step skipped", short: "Skipped verification", station: 3, p: 0.20, defect: "a part that was never verified" },
    label:  { name: "Wrong label on the product", short: "Wrong label", station: 5, p: 0.20, defect: "a product with the wrong label" }
  };

  /* devices. kind: P prevents the error, D detects it and holds the unit, W warns the operator only, N does nothing.
     q = chance the error is physically prevented. d = chance a detector catches an error that was made.
     h = chance the operator acts on a warning. pMul changes how often the error is attempted. stops = held units cost line time. */
  const DEVICES = {
    // contact
    label_warn:  { name: "Warning label", kind: "W", h: 0.25, cost: 100, how: "A label on the fixture tells the operator the orientation. It still depends on the person reading it." },
    keyed:       { name: "Keyed assembly fixture", kind: "P", q: 1, cost: 1500, how: "The fixture pocket only accepts the component one way. The backward part does not go in." },
    checklist:   { name: "Added inspection checklist", kind: "D", d: 0.55, cost: 300, how: "Someone checks a list after the work. A check finds some errors after they are made, and misses others." },
    // fixed value
    counter:     { name: "Fastener counting system", kind: "D", d: 1, stops: true, cost: 2500, how: "A counter must reach 4 before the unit is released. An incomplete unit is held for rework." },
    rack:        { name: "Additional storage rack", kind: "N", cost: 600, how: "More space for parts. It does not check anything." },
    fast_belt:   { name: "Faster conveyor", kind: "N", pMul: 1.35, cost: 900, how: "More pace. Rushing makes errors more likely, and nothing checks the work." },
    warn_light:  { name: "Warning light", kind: "W", h: 0.5, cost: 400, how: "A light alerts the operator to a problem. The unit can still be sent on." },
    // motion step
    seq:         { name: "Sequence verification system", kind: "P", q: 1, cost: 3000, how: "Sensors confirm each step, and the next step stays locked until the one before it is done." },
    big_batch:   { name: "Larger production batch", kind: "N", pMul: 1.25, cost: 200, how: "Bigger batches do not check anything, and mistakes are repeated for longer before anyone notices." },
    fast_mach:   { name: "Faster machine speed", kind: "N", pMul: 1.25, cost: 800, how: "More pace and less time to check. Errors become more likely." },
    // warning vs control
    label_light: { name: "Warning light at labeling", kind: "W", h: 0.5, cost: 400, how: "A light alerts the operator to a label mismatch. The unit can still be released." },
    label_gate:  { name: "Label verification gate", kind: "D", d: 1, stops: true, cost: 3000, how: "A scanner compares the label with the product and blocks release until the label is corrected." },
    // final challenge extras
    label_scan:  { name: "Barcode label check at the end", kind: "D", d: 0.9, stops: true, cost: 2000, how: "A handheld scan after labeling. It finds most mismatches, but not all, and only after they happen." }
  };
  const COST = { rework: 40, escape: 600, stop: 15 };

  /* one simulated run. plan = [{err, dev}] with dev = null for no device. Same seed = same operator behaviour. */
  function simulate(units, plan, seed) {
    const r = rng(seed), events = []; const perUnit = [];
    const tally = { generated: 0, prevented: 0, detected: 0, escaped: 0, stops: 0 };
    const byErr = {}; plan.forEach((p) => { byErr[p.err] = { generated: 0, prevented: 0, detected: 0, escaped: 0 }; });
    let madeUnits = 0, escapedUnits = 0, reworkUnits = 0;
    for (let u = 0; u < units; u++) {
      let made = false, esc = false, held = false;
      plan.forEach((p) => {
        const e = ERRORS[p.err], dv = p.dev ? DEVICES[p.dev] : null;
        const a = r(), b = r(), c = r();  // always three draws so before and after share the same operator behaviour
        const pe = e.p * (dv && dv.pMul ? dv.pMul : 1);
        if (!(a < pe)) return;
        tally.generated++; byErr[p.err].generated++;
        let out;
        if (dv && dv.kind === "P" && b < dv.q) out = "prevented";
        else {
          made = true;
          if (dv && dv.kind === "D" && c < dv.d) { out = "detected"; held = true; if (dv.stops) tally.stops++; }
          else if (dv && dv.kind === "W" && c < dv.h) out = "detected";   // the operator heeded the warning and fixed it
          else { out = "escaped"; esc = true; }
        }
        tally[out]++; byErr[p.err][out]++;
        events.push({ u, err: p.err, type: out, warned: !!(dv && dv.kind === "W") });
      });
      if (made) madeUnits++; if (esc) escapedUnits++; else if (made) reworkUnits++;
      perUnit.push({ made, esc });
    }
    const cost = tally.detected * COST.rework + tally.escaped * COST.escape + tally.stops * COST.stop;
    return { units, seed, events, tally, byErr, defectiveUnits: madeUnits, escapedUnits, reworkUnits, qualityCost: cost, perUnit,
      firstPassYield: (units - madeUnits) / units };
  }
  function spend(plan) { return plan.reduce((s, p) => s + (p.dev ? DEVICES[p.dev].cost : 0), 0); }

  /* challenge definitions */
  const CHALLENGES = {
    c1: { id: "c1", name: "Contact method", err: "orient", station: 1, units: 40, seed: 1, correct: "keyed", options: ["label_warn", "keyed", "checklist"] },
    c2: { id: "c2", name: "Fixed-value method", err: "fasten", station: 2, units: 40, seed: 2, correct: "counter", options: ["counter", "rack", "fast_belt"] },
    c3: { id: "c3", name: "Motion-step method", err: "step", station: 3, units: 40, seed: 1, correct: "seq", options: ["seq", "big_batch", "fast_mach"], sequence: ["position", "secure", "verify"] },
    c4: { id: "c4", name: "Warning or control", err: "label", station: 5, units: 40, seed: 1, correct: "label_gate", options: ["label_light", "label_gate"] }
  };
  const FINAL = {
    units: 60, seed: 4, budget: 7000, errors: ["orient", "fasten", "label"],
    options: { orient: ["label_warn", "checklist", "keyed"], fasten: ["warn_light", "counter"], label: ["label_light", "label_scan", "label_gate"] }
  };
  const pointsFor = (wrong) => Math.max(6, 20 - 7 * wrong);
  function finalScore(before, after) { if (!before.tally.escaped) return 20; return Math.max(0, Math.min(20, Math.round(20 * (1 - after.tally.escaped / before.tally.escaped)))); }
  /* the configuration check for challenge 3: the verification must enforce the real order */
  function sequenceOk(order) { const c = CHALLENGES.c3.sequence; return order.length === 3 && order.every((s, i) => s === c[i]); }
  const PASS = 80;
  return { rng, ERRORS, DEVICES, COST, CHALLENGES, FINAL, simulate, spend, pointsFor, finalScore, sequenceOk, PASS };
});
