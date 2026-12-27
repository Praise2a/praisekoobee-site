/* Poka-Yoke: The Error-Proofing Factory. Simulation engine.
   No DOM and no three.js: runs in node and in the browser and gives the same answer every time for the same seed.
   Every unit and every failure mode draws fixed random numbers from (seed, unit, failure mode, slot), so a "before" run and an "after" run
   see exactly the same operator mistakes. A countermeasure can only change what happens to them. */
(function (root) {
  "use strict";
  const D = typeof module !== "undefined" && module.exports ? require("./py-data.js") : root.PYD;
  const E = {};

  function hr(s, a, b, c) {
    let h = (Math.imul(s | 0, 374761393) + Math.imul(a | 0, 668265263) + Math.imul(b | 0, 2147483629) + Math.imul(c | 0, 1274126177)) | 0;
    h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  E.hr = hr;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  E.mission = (id) => D.MISSIONS.find((m) => m.id === id || m.n === id);
  E.activeFms = function (m, diff) {
    const l = m.fm.slice(); const ex = D.EXTRA_FM[m.id];
    if (D.DIFF[diff].extra && ex && l.indexOf(ex) < 0) l.push(ex);
    return l;
  };
  E.avail = function (m) { return m.final ? D.SHIFT_MIN : Math.ceil(m.units * D.TAKT_S * 1.2 / 60); };
  E.budget = (m, diff) => m.budget[diff];
  E.target = (m, diff) => m.target[diff];

  /* How good is a sequence the learner defined? 1 = exactly right. */
  E.seqCorrectness = function (order, n) {
    n = n || 5; if (!order || !order.length) return 0;
    let ok = 0; for (let i = 0; i < n - 1; i++) if (order[i] === i && order[i + 1] === i + 1) ok++;
    return ok / (n - 1);
  };

  /* Effect of an installed tool on one failure mode, after configuration and difficulty. */
  E.effect = function (inst, fmId, diff) {
    const t = D.TOOL[inst.id]; if (!t) return null; const fx = t.fx[fmId]; if (!fx) return null;
    const d = D.DIFF[diff]; let p = fx.p, fp = fx.fp || 0, unsafe = false;
    const cfg = inst.cfg || {};
    if (t.cfg === "rule") { const o = D.CFG.rule.opts.find((q) => q.id === cfg.opt); if (!o) return null; p *= o.mul; fp += o.fpAdd; }
    if (t.cfg === "window") { const o = D.CFG.window.opts.find((q) => q.id === cfg.opt); if (!o) return null; p *= o.mul; fp += o.fpAdd; unsafe = !!o.unsafe; }
    if (t.cfg === "sequence" && (!Array.isArray(cfg.order) || cfg.order.length !== 5 || new Set(cfg.order).size !== 5 || cfg.order.some((x) => !Number.isInteger(x) || x < 0 || x > 4))) return null;
    if (t.cfg === "sequence" && fmId === "seqSkip") { const c = E.seqCorrectness(cfg.order, 5); p *= c; fp += (1 - c) * 0.15; }
    if (fx.k === "D") p *= d.sensMul; if (fx.k === "W") p *= d.warnMul;
    fp = Math.max(0, fp * d.fpMul);
    return { k: fx.k, p: clamp(p, 0, 0.999), fp, w: fx.w || "self", unsafe };
  };

  /* Expected share of attempted errors that reach the customer, ignoring other failure modes. Used for the critical-risk rules. */
  E.residual = function (fmId, plan, diff) {
    const f = D.FM[fmId]; let pass = 1, det = 1, leakAuto = false, cont = 0;
    const autoAt = {}; plan.tools.forEach((q) => { if (q.id === "autorej") autoAt[q.st] = true; });
    plan.tools.forEach((q) => { if (q.st !== f.st) return; const e = E.effect(q, fmId, diff); if (!e) return; if (e.k === "P" || e.k === "W") pass *= 1 - e.p; });
    let missAll = 1, leakSum = 0;
    plan.tools.forEach((q) => { if (q.st !== f.st) return; const e = E.effect(q, fmId, diff); if (e && e.k === "D") { missAll *= 1 - e.p; } });
    // detected units leak to the customer with probability leak at the detection point
    let escD = 0, remaining = 1;
    plan.tools.forEach((q) => { if (q.st !== f.st) return; const e = E.effect(q, fmId, diff); if (e && e.k === "D") { const lk = autoAt[q.st] ? D.LEAK_AUTO : D.LEAK_MANUAL; escD += remaining * e.p * lk; remaining *= 1 - e.p; } });
    const lkF = autoAt[6] ? D.LEAK_AUTO : D.LEAK_MANUAL;
    escD += remaining * f.finalDet * lkF; remaining *= 1 - f.finalDet;
    return pass * (escD + remaining);
  };

  /* Safety and quality-critical requirements. Returns a list of violations; an empty list means acceptable. */
  E.violations = function (m, diff, plan) {
    const out = [];
    E.activeFms(m, diff).forEach((id) => {
      const f = D.FM[id]; if (!f.critical) return;
      const atSt = plan.tools.filter((q) => q.st === f.st);
      if (f.critical === "safety") {
        const hard = atSt.some((q) => { const e = E.effect(q, id, diff); return e && e.k === "P" && e.p >= 0.88; });
        const unsafeWin = atSt.some((q) => { const e = E.effect(q, id, diff); return e && e.unsafe; });
        if (unsafeWin) out.push({ fm: id, type: "safety", msg: "The allowed window lets settings above the fixture's safe limit through. That is a safety violation and cannot be accepted." });
        else if (!hard) out.push({ fm: id, type: "safety", msg: "Process settings that affect safety need a hard control that blocks an unapproved value. A warning, or a monitor that alarms after the fact, can be ignored or silenced." });
      }
      if (f.critical === "quality") {
        const r = E.residual(id, plan, diff);
        if (r > 0.005) out.push({ fm: id, type: "quality", msg: "Material grade is quality-critical. With these controls, about " + (r * 100).toFixed(1) + "% of wrong-grade attempts would still reach the customer. The limit is 0.5%. Layer a second control and make sure flagged material is contained." });
      }
    });
    return out;
  };

  /* Run the shift. plan = { tools: [{ id, st, cfg }] }. */
  E.run = function (o) {
    const m = typeof o.mission === "object" ? o.mission : E.mission(o.mission);
    const diff = o.diff || "i", d = D.DIFF[diff], seed = (o.seed != null ? o.seed : d.seed + m.n * 7) | 0;
    const plan = o.plan || { tools: [] }, N = o.units || m.units;
    const fms = o.force ? [o.force] : E.activeFms(m, diff);
    const inst = plan.tools.map((q, i) => ({ id: q.id, st: q.st, cfg: q.cfg || {}, i, t: D.TOOL[q.id] }));
    const autoAt = {}; inst.forEach((q) => { if (q.id === "autorej") autoAt[q.st] = true; });
    // per failure mode: preventing/warning installs and detecting installs, in toolbox order
    const per = fms.map((id, fi) => {
      const f = D.FM[id], pw = [], det = [];
      inst.forEach((q) => { if (q.st !== f.st) return; const e = E.effect(q, id, diff); if (!e) return; (e.k === "D" ? det : pw).push({ q, e }); });
      pw.sort((a, b) => (a.e.k === b.e.k ? 0 : a.e.k === "P" ? -1 : 1));
      return { id, fi, f, pw, det };
    });
    // false alarm rate of each install: the highest rate over the failure modes at its station
    inst.forEach((q) => { let fp = 0; fms.forEach((id) => { if (D.FM[id].st !== q.st) return; const e = E.effect(q, id, diff); if (e && e.fp > fp) fp = e.fp; }); q.fp = fp; });
    const recs = [];
    for (let u = 0; u < N; u++) {
      const r = { u, ev: [], gen: 0, prev: 0, prevW: 0, occ: 0, det: 0, detLate: 0, missed: 0, leak: 0, fa: 0, esc: 0, cRework: 0, cScrap: 0, cEsc: 0, cFa: 0, dt: 0, defective: 0, passed: 0, disp: "good" };
      let anyScrap = false, anyEsc = false, anyRework = false, anyUnsafe = 0; const acted = {};
      per.forEach((P) => {
        const f = P.f; const drift = d.drift ? Math.max(0.35, 1 + d.drift * Math.sin((u / N) * 6.283 * 2 + P.fi * 1.7)) : 1;
        const att = o.force ? true : hr(seed, u, P.fi, 0) < f.rate * d.rateMul * drift; if (!att) return;
        r.gen++;
        let prevented = null;
        for (const x of P.pw) { if (hr(seed, u, P.fi, x.q.i + 1) < x.e.p) { prevented = x; break; } }
        if (prevented) {
          r.prev++; if (prevented.e.k === "W") r.prevW++; acted[prevented.q.i] = 1;
          if (prevented.q.t.stop > 0 && prevented.e.k === "P") r.dt += prevented.q.t.stop * 0.5;
          r.ev.push({ fm: P.id, o: f.st, c: "prev", st: f.st, by: prevented.q.id, k: prevented.e.k }); return;
        }
        r.occ++; r.defective = 1;
        let det = null;
        for (const x of P.det) { if (hr(seed, u, P.fi, x.q.i + 1) < x.e.p) { det = { st: x.q.st, w: x.e.w, by: x.q.id, q: x.q }; acted[x.q.i] = 1; break; } }
        if (!det && hr(seed, u, P.fi, 50) < f.finalDet) det = { st: 6, w: "final", by: "final" };
        if (!det) { r.missed++; r.passed = 1; r.ev.push({ fm: P.id, o: f.st, c: "miss", st: f.st }); return; }
        r.det++; if (det.w === "final") r.detLate++; if (det.w === "final" || det.w === "succ") r.passed = 1;
        const lk = autoAt[det.st] ? D.LEAK_AUTO : D.LEAK_MANUAL;
        r.dt += det.w === "final" ? (autoAt[6] ? 0.2 : 0.5) : (autoAt[det.st] ? 0.3 : det.q.t.stop);
        if (hr(seed, u, P.fi, 51) < lk) { r.leak++; anyEsc = true; r.ev.push({ fm: P.id, o: f.st, c: "leak", st: det.st, w: det.w, by: det.by }); return; }
        const sc = det.w !== "source" && hr(seed, u, P.fi, 52) < f.scrapShare;
        if (det.w === "source") { anyRework = true; r.cRework += f.rework * D.WHERE_MULT.source; }
        else if (sc) { anyScrap = true; r.cScrap += f.scrap * (det.w === "final" ? 1.5 : det.w === "succ" ? 1.2 : 1); }
        else { anyRework = true; r.cRework += f.rework * D.WHERE_MULT[det.w]; }
        r.ev.push({ fm: P.id, o: f.st, c: "det", st: det.st, w: det.w, by: det.by, sc: sc ? 1 : 0 });
      });
      // false alarms on units where that control found nothing to act on
      let faHold = false;
      inst.forEach((q) => { if (q.fp > 0 && !acted[q.i] && hr(seed, u, 100 + q.i, 0) < q.fp) { faHold = true; r.dt += q.t.stop || 0.5; r.cFa += D.HOLD_COST; r.ev.push({ c: "fa", st: q.st, by: q.id }); } });
      if (faHold) r.fa = 1;
      if (anyScrap) r.disp = "scrap";
      else if (anyEsc || r.missed > 0) { r.disp = "escaped"; r.esc = 1; }
      else if (anyRework) r.disp = "rework";
      else if (faHold) r.disp = "held";
      else r.disp = "good";
      if (r.disp === "escaped") r.ev.forEach((e) => { if (e.c === "miss" || e.c === "leak") r.cEsc += D.FM[e.fm].escape; });
      recs.push(r);
    }
    return { mission: m, diff, seed, plan, units: N, recs, fms, summary: E.summarize(recs, plan, m, diff, null, o.force ? [o.force] : null) };
  };

  /* Sum the first k unit records into the dashboard figures. Every unit has exactly one disposition, so nothing is counted twice. */
  E.summarize = function (recs, plan, m, diff, k, fmsOver) {
    const n = k == null ? recs.length : Math.min(k, recs.length);
    const s = { units: n, good: 0, goodFirst: 0, held: 0, reworked: 0, scrapped: 0, escaped: 0, gen: 0, prev: 0, prevW: 0, occ: 0, det: 0, detLate: 0, missed: 0, leak: 0, faUnits: 0, falsePositiveUnits: 0, defective: 0, passedSource: 0, dt: 0, cRework: 0, cScrap: 0, cEsc: 0, cFa: 0, perFm: {} };
    const fms = fmsOver || E.activeFms(m, diff);
    fms.forEach((id) => { s.perFm[id] = { gen: 0, prev: 0, occ: 0, det: 0, missed: 0, esc: 0, cost: 0 }; });
    for (let i = 0; i < n; i++) {
      const r = recs[i];
      s.gen += r.gen; s.prev += r.prev; s.prevW += r.prevW; s.occ += r.occ; s.det += r.det; s.detLate += r.detLate; s.missed += r.missed; s.leak += r.leak;
      s.faUnits += r.fa; if (!r.defective) s.falsePositiveUnits += r.fa; s.defective += r.defective; s.passedSource += r.passed; s.dt += r.dt; s.cRework += r.cRework; s.cScrap += r.cScrap; s.cEsc += r.cEsc; s.cFa += r.cFa;
      if (r.disp === "good") { s.goodFirst++; } else if (r.disp === "held") s.held++; else if (r.disp === "rework") s.reworked++; else if (r.disp === "scrap") s.scrapped++; else if (r.disp === "escaped") s.escaped++;
      r.ev.forEach((e) => { if (!e.fm) return; const p = s.perFm[e.fm]; if (!p) return; const f = D.FM[e.fm];
        p.gen++; if (e.c === "prev") p.prev++; else { p.occ++; if (e.c === "det") { p.det++; p.cost += (e.sc ? f.scrap * (e.w === "final" ? 1.5 : e.w === "succ" ? 1.2 : 1) : f.rework * D.WHERE_MULT[e.w || "self"]); } else { if (e.c === "leak") p.det++; else p.missed++; if (r.disp === "escaped") { p.esc++; p.cost += f.escape; } } } });
    }
    s.good = s.goodFirst + s.held + s.reworked;                 // conforming units shipped
    s.dtCost = s.dt * D.LINE_RATE;
    s.copq = s.cRework + s.cScrap + s.cEsc + s.cFa + s.dtCost;
    s.invest = plan.tools.reduce((a, q) => a + D.TOOL[q.id].cost, 0);
    const opps = n * fms.length;
    s.rate = {
      occurrence: opps ? s.occ / opps : 0,                       // errors that occurred / error opportunities
      generated: opps ? s.gen / opps : 0,                        // operator mistakes attempted / error opportunities
      defective: n ? s.defective / n : 0,                        // defective units / units
      detection: s.occ ? s.det / s.occ : 0,                      // errors detected / errors that occurred
      falsePos: (n - s.defective) ? s.falsePositiveUnits / (n - s.defective) : 0,   // good units flagged / units with no error
      falseNeg: s.occ ? s.missed / s.occ : 0,                    // errors missed / errors that occurred
      escape: s.defective ? s.escaped / s.defective : 0,         // defective units that reached the customer / defective units
      escapePerUnit: n ? s.escaped / n : 0,
      fpy: n ? s.goodFirst / n : 0,                              // units good the first time, never held / units started
      scrap: n ? s.scrapped / n : 0, rework: n ? s.reworked / n : 0,
      prevention: s.gen ? s.prev / s.gen : 0
    };
    s.cycleS = E.cycleSeconds(plan, diff);
    s.timeMin = n * s.cycleS / 60 + s.dt;
    s.copqPerUnit = n ? s.copq / n : 0;
    return s;
  };

  E.cycleSeconds = function (plan, diff) {
    let c = D.TAKT_S; const cnt = {};
    plan.tools.forEach((q) => { c += D.TOOL[q.id].cycle; cnt[q.id] = (cnt[q.id] || 0) + 1; });
    if (D.DIFF[diff].extra) Object.keys(cnt).forEach((id) => { if (cnt[id] > 1 && D.TOOL[id].cycle > 0) c += 1.0 * (cnt[id] - 1); });   // shared equipment queues in advanced
    return c;
  };

  /* Before and after on identical conditions, plus a validation shift with a fresh seed. */
  E.compare = function (o) {
    const m = typeof o.mission === "object" ? o.mission : E.mission(o.mission);
    const base = E.run({ mission: m, diff: o.diff, seed: o.seed, plan: { tools: [] } });
    const after = E.run({ mission: m, diff: o.diff, seed: base.seed, plan: o.plan });
    const vSeed = base.seed + 1000;
    const vBase = E.run({ mission: m, diff: o.diff, seed: vSeed, plan: { tools: [] } });
    const vAfter = E.run({ mission: m, diff: o.diff, seed: vSeed, plan: o.plan });
    return { base, after, vBase, vAfter };
  };

  /* A challenge test: every unit carries a known error of one kind, the way an engineer tests a device with a known bad part. */
  E.challenge = function (m, diff, plan, fmId, n) {
    const r = E.run({ mission: m, diff, seed: 777, plan, units: n || 40, force: fmId });
    const s = r.summary; return { fm: fmId, n: r.units, blocked: s.prev, caught: s.det, missed: s.missed, leaked: s.leak, reached: s.escaped, falseStops: s.faUnits, run: r };
  };

  /* Units allowed to reach the customer in one shift: the limit plus normal shift-to-shift variation (one unit), so a sound design is not failed by one unlucky sample. */
  E.allow = function (tgt, units) { const mu = tgt * units; return Math.floor(mu) + 1; };

  /* Checks on a plan: budget, capacity, critical risks. */
  E.verdict = function (m, diff, plan, after, cmp) {
    const s = after.summary, bud = E.budget(m, diff), tgt = E.target(m, diff), v = E.violations(m, diff, plan);
    const checks = {
      budget: s.invest <= bud, capacity: s.timeMin <= E.avail(m), target: s.escaped <= E.allow(tgt, s.units) && (!cmp || cmp.vAfter.summary.escaped <= E.allow(tgt * 1.5, cmp.vAfter.summary.units)), safe: v.length === 0
    };
    return { checks, violations: v, ok: checks.budget && checks.capacity && checks.target && checks.safe, budget: bud, target: tgt, avail: E.avail(m) };
  };

  /* Mean results over several seeds, so the learner and the scorer are not fooled by one lucky shift. */
  E.expected = function (m, diff, plan, seeds) {
    const base = D.DIFF[diff].seed + m.n * 7; let c = 0, e = 0, f = 0, n = seeds || 6;
    for (let i = 0; i < n; i++) { const r = E.run({ mission: m, diff, seed: base + 5000 + i * 31, plan }); c += r.summary.copq; e += r.summary.rate.escapePerUnit; f += r.summary.rate.fpy; }
    return { copq: c / n, esc: e / n, fpy: f / n };
  };

  /* Which tools can do something at a station, with their effect on the failure modes there. */
  E.applicable = function (toolId, st, m, diff) {
    const out = []; E.activeFms(m, diff).forEach((id) => { if (D.FM[id].st === st && D.TOOL[toolId].fx[id]) out.push(id); });
    return out;
  };

  if (typeof module !== "undefined" && module.exports) module.exports = E; else root.PYE = E;
})(typeof self !== "undefined" ? self : this);
