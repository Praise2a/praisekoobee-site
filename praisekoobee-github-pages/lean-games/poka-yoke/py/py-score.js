/* Poka-Yoke: The Error-Proofing Factory. Scoring, tool comparison and learning feedback.
   Pure functions of the engine's results and the learner's choices. No DOM. */
(function (root) {
  "use strict";
  const isNode = typeof module !== "undefined" && module.exports;
  const D = isNode ? require("./py-data.js") : root.PYD;
  const E = isNode ? require("./py-engine.js") : root.PYE;
  const S = {};
  const r1 = (x) => Math.round(x * 10) / 10;
  const money = (x) => "$" + Math.round(x).toLocaleString("en-US");
  const pct = (x, d) => (x * 100).toFixed(d == null ? 1 : d) + "%";

  /* A strong plan for each mission. It is the yardstick for "how much of the possible improvement did you get", not the only right answer. */
  const REF = { m1: [["holder", 3]], m2: [["pins", 2]], m3: [["presence", 4]], m4: [["interlock", 3]], m5: [["barcode", 1], ["interlock", 1]], m6: [["barcode", 7]], m7: [["recipe", 5]],
    m8: [["barcode", 1], ["interlock", 1], ["pins", 2], ["holder", 3], ["seqv", 3], ["presence", 4], ["recipe", 5], ["barcode", 7]] };
  const REF_EXTRA = { wrongLabel: ["barcode", 7], wrongPart: ["holder", 3], orient: ["keyed", 2], missFast: ["presence", 4], seqSkip: ["seqv", 3] };
  function cfgFor(id) { const t = D.TOOL[id]; return t.cfg === "rule" ? { opt: "order" } : t.cfg === "window" ? { opt: "recipe" } : t.cfg === "sequence" ? { order: [0, 1, 2, 3, 4] } : {}; }
  S.refPlan = function (m, diff) {
    const l = REF[m.id].map(([id, st]) => ({ id, st, cfg: cfgFor(id) }));
    const ex = D.EXTRA_FM[m.id]; if (!m.final && D.DIFF[diff].extra && ex) { const [id, st] = REF_EXTRA[ex]; l.push({ id, st, cfg: cfgFor(id) }); }
    if (m.id === "m3" && diff === "a") l.push({ id: "counter", st: 4, cfg: cfgFor("counter") });
    return { tools: l };
  };
  S.cfgFor = cfgFor;

  /* Quick tests of single tools, all on the same shift, for the compare table. */
  S.compareTools = function (m, diff, st, seed) {
    const base = E.run({ mission: m, diff, seed, plan: { tools: [] } });
    const ids = (m.offer || D.TOOL_CORE).filter((id) => id !== "autorej");
    const rows = ids.map((id) => {
      const plan = { tools: [{ id, st, cfg: cfgFor(id) }] };
      const r = E.run({ mission: m, diff, seed, plan }), s = r.summary, t = D.TOOL[id];
      const fx = Object.keys(t.fx).filter((f) => D.FM[f].st === st && E.activeFms(m, diff).indexOf(f) >= 0).map((f) => t.fx[f].k);
      const cls = fx.indexOf("P") >= 0 ? "Prevents" : fx.indexOf("D") >= 0 ? "Detects" : fx.indexOf("W") >= 0 ? "Warns" : "No effect here";
      return { id, name: t.name, cls, cost: t.cost, esc: s.escaped, prev: s.prev, det: s.det, fa: s.faUnits, fpy: s.rate.fpy, copq: s.copq, saved: base.summary.copq - s.copq, cycle: s.cycleS, time: s.timeMin };
    });
    return { base: base.summary, rows };
  };

  /* Points per area. ctx: { m, diff, plan, ident: {picks:[idx], truth:[bool]} | stations, cause: [values], prio, cmp, chall, ready } */
  S.identification = function (ctx) {
    const m = ctx.m; let pts = 0, max = 20;
    if (m.final) {
      const truth = m.st, picks = ctx.stationPicks || []; const tp = picks.filter((s) => truth.indexOf(s) >= 0).length, fp = picks.length - tp;
      const a = Math.max(0, tp - fp) / truth.length; pts += 10 * a;
      const top = ctx.topTruth || [], pp = ctx.prio || []; const hit = pp.filter((x) => top.indexOf(x) >= 0).length; pts += 10 * hit / 3;
    } else {
      const c = D.FM[m.fm[0]].candidates, picks = ctx.picks || []; const T = c.filter((x) => x.yes).length;
      let tp = 0, fp = 0; c.forEach((x, i) => { if (picks.indexOf(i) >= 0) { if (x.yes) tp++; else fp++; } });
      pts = max * Math.max(0, tp - fp) / T;
    }
    return r1(pts);
  };
  S.rootCause = function (ctx) {
    const v = ctx.cause || []; if (!v.length) return 0;
    return r1(v.reduce((a, b) => a + b, 0) / v.length);
  };

  S.design = function (ctx) {
    const m = ctx.m, diff = ctx.diff, plan = ctx.plan, ref = S.refPlan(m, diff);
    const e0 = E.expected(m, diff, { tools: [] }, 6), eP = E.expected(m, diff, plan, 6), eR = E.expected(m, diff, ref, 6);
    const redRef = Math.max(1, e0.copq - eR.copq), red = Math.max(0, e0.copq - eP.copq);
    const eff = 15 * Math.min(1, red / redRef);
    // prevention first: what class of control protects each failure mode
    const fms = E.activeFms(m, diff); let hier = 0;
    fms.forEach((id) => {
      const f = D.FM[id]; let best = 0;
      plan.tools.forEach((q) => { if (q.st !== f.st) return; const e = E.effect(q, id, diff); if (!e) return; const w = e.k === "P" ? (e.p >= 0.8 ? 1 : 0.7) : e.k === "D" ? 0.6 : 0.25; if (w > best) best = w; });
      hier += best;
    });
    hier = 6 * hier / fms.length;
    // proportion: each installed tool should earn its keep
    let waste = 0; const notes = [];
    plan.tools.forEach((q, i) => {
      const rest = { tools: plan.tools.filter((_, j) => j !== i) }; const ex = E.expected(m, diff, rest, 6);
      const saving = ex.copq - eP.copq, cost = D.TOOL[q.id].cost;
      if (saving < cost / 60) { waste++; notes.push(q.id); }
    });
    const prop = Math.max(0, 4 - 1.5 * waste);
    return { total: r1(eff + hier + prop), eff: r1(eff), hier: r1(hier), prop: r1(prop), waste: notes, red, redRef };
  };

  S.verification = function (ctx) {
    const v = ctx.verdict; let pts = 0;
    if (ctx.cmp) pts += 4;
    if (ctx.cmp) { const vs = ctx.cmp.vAfter.summary.rate.escapePerUnit; if (vs <= v.target) pts += 6; else if (vs <= v.target * 1.5) pts += 3; }
    if (ctx.chall) pts += 5;
    if (ctx.ready) { const rightYes = v.ok; if (ctx.ready.release === rightYes) pts += rightYes ? 5 : 3; if (!rightYes && ctx.ready.release === false && ctx.ready.why === S.mainIssue(v)) pts += 2; }
    return r1(Math.min(20, pts));
  };
  S.mainIssue = function (v) { return !v.checks.safe ? "safe" : !v.checks.target ? "target" : !v.checks.budget ? "budget" : !v.checks.capacity ? "capacity" : "none"; };

  S.tradeoffs = function (ctx) {
    const v = ctx.verdict, s = ctx.after.summary; let pts = 0;
    pts += v.checks.budget ? 4 : 0;
    pts += v.checks.capacity ? 4 : Math.max(0, 4 - 4 * (s.timeMin - v.avail) / v.avail * 5);
    const faShare = s.faUnits / s.units; pts += faShare <= 0.03 ? 3 : faShare <= 0.06 ? 1.5 : 0;
    const base = ctx.base.summary; pts += s.copq < base.copq ? 2 : 0; pts += s.rate.fpy > base.rate.fpy ? 2 : 0;
    return r1(Math.min(15, pts));
  };

  S.total = function (ctx) {
    const a = S.identification(ctx), b = S.rootCause(ctx), c = S.design(ctx), d = S.verification(ctx), e = S.tradeoffs(ctx);
    const total = r1(a + b + c.total + d + e); const v = ctx.verdict;
    const pass = total >= 80 && v.ok;
    return { ident: a, cause: b, design: c, verif: d, trade: e, total, pass, unacceptable: !v.checks.safe };
  };

  /* Learning feedback for after the test: the eight points of the brief. */
  S.feedback = function (ctx) {
    const m = ctx.m, diff = ctx.diff, plan = ctx.plan, a = ctx.after.summary, b = ctx.base.summary, fmId = m.fm[0], f = D.FM[fmId];
    const names = plan.tools.length ? plan.tools.map((q) => D.TOOL[q.id].name + " at Station " + q.st) : ["no countermeasure"];
    const kinds = {}; plan.tools.forEach((q) => { const e = q.st === f.st ? E.effect(q, fmId, diff) : null; if (e) kinds[e.k] = (kinds[e.k] || 0) + 1; });
    const cls = kinds.P ? "prevents the error" : kinds.D ? "detects the error after it has happened" : kinds.W ? "warns the operator and leaves the action to them" : "does not act on this error";
    const out = [];
    out.push({ h: "1. What error could occur", t: m.final ? "Seven error types: wrong material, wrong orientation, wrong part, skipped step, missing fastener, wrong setting and wrong label. Together they produced " + b.gen + " operator mistakes in the baseline shift." : f.err });
    out.push({ h: "2. Why it could occur", t: m.final ? "Each error came from a process that allowed it: look-alike items, symmetric parts, steps that can be skipped, settings typed by hand and labels with no match check." : f.why });
    out.push({ h: "3. Countermeasure selected", t: names.join("; ") + ". " + (plan.tools.length ? "For the main error, this " + cls + "." : "The baseline shift has no new controls.") });
    out.push({ h: "4. Prevented or detected", t: "Of " + a.gen + " mistakes made by operators, " + a.prev + " were prevented" + (a.prevW ? " (" + a.prevW + " of them by guidance that relies on the operator)" : "") + ", " + a.det + " were detected after the fact" + (a.detLate ? " (" + a.detLate + " only at final inspection, late and costly)" : "") + ", and " + (a.escaped) + " defective units reached the customer. Prevented and detected are counted separately, and a unit is counted once." });
    out.push({ h: "5. What happened in testing", t: "On identical conditions, first-pass yield went from " + pct(b.rate.fpy) + " to " + pct(a.rate.fpy) + ", units reaching the customer defective went from " + b.escaped + " to " + a.escaped + ", and cost of poor quality from " + money(b.copq) + " to " + money(a.copq) + ". " + (a.faUnits ? a.falsePositiveUnits + " conforming units were stopped by false alarms (" + a.faUnits + " total units with a false alarm). " : "No false alarms in this shift. ") + "Downtime was " + r1(a.dt) + " min against " + r1(b.dt) + " min before." });
    const lim = []; plan.tools.forEach((q) => { const t = D.TOOL[q.id]; if (lim.indexOf(t.name + ": " + t.limit) < 0) lim.push(t.name + ": " + t.limit); });
    const resid = a.escaped ? a.escaped + " defective unit" + (a.escaped > 1 ? "s" : "") + " still reached the customer in this shift. " : "";
    out.push({ h: "6. Limitations that remain", t: resid + (lim.length ? lim.slice(0, 3).join(" ") : "Nothing was installed, so every error that is not caught at final inspection reaches the customer.") });
    const alt = ctx.alternatives || []; out.push({ h: "7. Alternatives", t: alt.length ? "Tested on the same shift: " + alt.slice(0, 3).map((x) => x.name + " (" + x.cls.toLowerCase() + ", " + money(x.cost) + ", " + x.esc + " escaped)").join("; ") + "." : "Other tools in the toolbox could also act here. Use Compare to test them on the same shift." });
    out.push({ h: "8. In real manufacturing", t: m.final ? "Rank the errors by cost, put physical prevention where it is cheap and strong, layer controls where the stakes are high, and then check capacity and false stops. Confirm with known bad parts, and keep checking afterwards." : f.real });
    return out;
  };

  S.CONCEPT_BY_AREA = { ident: "fma", cause: "error-defect", design: "prevention", verif: "verification", trade: "tradeoff" };

  if (isNode) module.exports = S; else root.PYS = S;
})(typeof self !== "undefined" ? self : this);
