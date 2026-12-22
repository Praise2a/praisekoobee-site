/* SMED changeover game: the model. Times in seconds. No randomness: the same plan always gives the same result.
   Everything here is an illustrative assumption chosen to show the mechanisms. It is not data from a plant. */
(function (root) {
  "use strict";
  /* Elements of one die change on a straight-side press, in the order a crew would do them stopped.
     t = minutes as the baseline crew does it with the press stopped.
     conv = could be done while the press runs. safe = lockout, guards and verification: never shortened.
     share = two people can work it at once, but only with written standard work.
     lead = which operator leads it (A or B). loc = where it happens (the 3D view uses this). */
  var ELS = [
    { id: 1,  name: "Run out the last parts and clear the press",         t: 3,  conv: false, safe: false, share: false, lead: "A", loc: "press" },
    { id: 2,  name: "Lock out and verify zero energy",                    t: 4,  conv: false, safe: true,  share: false, lead: "A", loc: "panel" },
    { id: 3,  name: "Find the next die in the die store",                 t: 9,  conv: true,  safe: false, share: false, lead: "B", loc: "store" },
    { id: 4,  name: "Bring the die over with the forklift",               t: 7,  conv: true,  safe: false, share: false, lead: "B", loc: "stage" },
    { id: 5,  name: "Look for clamps, bolts and spacers",                 t: 8,  conv: true,  safe: false, share: false, lead: "A", loc: "kit" },
    { id: 6,  name: "Fetch tools from the tool crib",                     t: 6,  conv: true,  safe: false, share: false, lead: "B", loc: "tools" },
    { id: 7,  name: "Clean the new die and check it for wear",            t: 5,  conv: true,  safe: false, share: false, lead: "A", loc: "stage" },
    { id: 8,  name: "Undo the die clamps, bolt by bolt",                  t: 12, conv: false, safe: false, share: true,  lead: "A", loc: "press" },
    { id: 9,  name: "Lift the old die out and take it away",              t: 10, conv: false, safe: false, share: true,  lead: "B", loc: "press" },
    { id: 10, name: "Set the new die on the bolster and align it",        t: 11, conv: false, safe: false, share: true,  lead: "A", loc: "press" },
    { id: 11, name: "Fit and tighten the die clamps",                     t: 9,  conv: false, safe: false, share: true,  lead: "B", loc: "press" },
    { id: 12, name: "Connect the air and cushion lines",                  t: 4,  conv: false, safe: false, share: false, lead: "A", loc: "press" },
    { id: 13, name: "Set the shut height by trial",                       t: 9,  conv: false, safe: false, share: false, lead: "A", loc: "press" },
    { id: 14, name: "Restore guards, remove the lock, verify",            t: 3,  conv: false, safe: true,  share: false, lead: "A", loc: "panel" },
    { id: 15, name: "Run trial parts and adjust",                         t: 14, conv: false, safe: false, share: false, lead: "A", loc: "press" },
    { id: 16, name: "First-piece check by quality",                       t: 5,  conv: false, safe: true,  share: false, lead: "B", loc: "qa" }
  ];
  /* Things the player can buy or set up. cost in dollars (placeholders). */
  var INV = [
    { id: "c3", grp: 1, name: "Die list and a marked die bay",                      cost: 400,   what: "The next die is pulled the shift before.", conv: 3 },
    { id: "c4", grp: 1, name: "Scheduled forklift run for the next die",            cost: 1200,  what: "The die is waiting at the press before the stop.", conv: 4, needs: ["c3"] },
    { id: "c5", grp: 1, name: "Kitted clamp and spacer cart for each die",          cost: 3500,  what: "Clamps, bolts and spacers are staged with the die.", conv: 5 },
    { id: "c6", grp: 1, name: "Shadow-board tool cart, checked after every change", cost: 2400,  what: "Tools are on the cart, not in the crib.", conv: 6 },
    { id: "c7", grp: 1, name: "Clean and wear-check the die in the die shop",       cost: 0,     what: "Done on the shift before. Costs labour only, not counted here.", conv: 7 },
    { id: "s1", grp: 2, name: "Quick-release die clamps",                           cost: 9000,  what: "Undo and fit clamps in a fraction of a turn per bolt.", set: { 8: 5, 11: 4 }, excl: ["s2"] },
    { id: "s2", grp: 2, name: "Hydraulic die clamps",                               cost: 28000, what: "Push a button to clamp and unclamp.", set: { 8: 2, 11: 2 }, excl: ["s1"] },
    { id: "s3", grp: 2, name: "Roller bolster and die cart",                        cost: 16000, what: "The die rolls out and in. No crane, no hooks.", set: { 9: 4 } },
    { id: "s4", grp: 2, name: "Locating pins and guide rails on the bolster",       cost: 7500,  what: "The die lands in position.", set: { 10: 4 } },
    { id: "s5", grp: 2, name: "Shut height on the die card and a digital counter",  cost: 5500,  what: "Set a number, not a trial.", set: { 13: 3, 15: 9 } },
    { id: "s6", grp: 2, name: "Quick couplings for air and cushion lines",          cost: 2200,  what: "Connect by hand, no tools.", set: { 12: 1 } },
    { id: "s7", grp: 2, name: "First-piece settings stored on the die card",        cost: 1800,  what: "Tonnage, feed and cushion are written down, so the trial is short.", set: { 15: 6 }, needs: ["s5"] },
    { id: "w1", grp: 3, name: "Written two-person standard work, practised",        cost: 1800,  what: "Both operators work the clamp, lift, set and fit elements together.", sw: true }
  ];
  var GROUPS = ["", "Move work outside the stop", "Shorten what is left", "Standardise"];
  var SHARE_F = 0.6;   // two people do not halve the time: 40% off a shareable element
  var SCEN = [
    { id: "sold",  name: "Sold-out press",       note: "Every minute saved is a minute of parts you can sell.",                 budget: 60000, window: 45, value: 28,  per: 6 },
    { id: "tight", name: "Tight budget",         note: "A third of the money. Choose where the minutes are cheapest.",           budget: 25000, window: 45, value: 28,  per: 6 },
    { id: "slack", name: "Press below demand",   note: "The press has spare time. Saved minutes are worth overtime, not sales.", budget: 60000, window: 45, value: 2.4, per: 6 },
    { id: "short", name: "Short run before the change", note: "Only 30 minutes of running time to prepare in.",                  budget: 60000, window: 30, value: 28,  per: 6 }
  ];
  var RATE = 12;   // parts per minute when the press runs, used only for the batch-size line

  function byId(a, id) { for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
  function has(sel, id) { return sel.indexOf(id) >= 0; }
  /* Is this set of choices allowed? Returns "" if yes, otherwise a reason. */
  function check(sel, budget) {
    var cost = 0, i, j, it;
    for (i = 0; i < sel.length; i++) {
      it = byId(INV, sel[i]); if (!it) return "Unknown choice " + sel[i];
      cost += it.cost;
      for (j = 0; it.needs && j < it.needs.length; j++) if (!has(sel, it.needs[j])) return it.name + " needs " + byId(INV, it.needs[j]).name + " first.";
      for (j = 0; it.excl && j < it.excl.length; j++) if (has(sel, it.excl[j])) return it.name + " and " + byId(INV, it.excl[j]).name + " do the same job. Pick one.";
    }
    if (budget != null && cost > budget) return "Over budget by $" + (cost - budget).toLocaleString("en-US") + ".";
    return "";
  }
  function costOf(sel) { var c = 0; sel.forEach(function (id) { c += byId(INV, id).cost; }); return c; }

  /* Build the whole changeover for a set of choices. */
  function build(sel, scen) {
    var sc = scen || SCEN[0], win = sc.window * 60;
    var sw = has(sel, "w1"), per = {}, i, j;
    ELS.forEach(function (e) { per[e.id] = { id: e.id, name: e.name, t0: e.t * 60, t: e.t * 60, ext: false, late: false, how: "", lead: e.lead, loc: e.loc, safe: e.safe, both: false, kept: true }; });
    // streamlining (only on elements that are not safety steps)
    INV.forEach(function (it) {
      if (!has(sel, it.id) || !it.set) return;
      for (var k in it.set) { var el = per[k]; var t = it.set[k] * 60; if (t < el.t) { el.t = t; el.how = it.name; el.kept = false; } }
    });
    // converting to external, in order, while it fits in the running window
    var used = 0, prep = [];
    ELS.forEach(function (e) {
      var cv = INV.filter(function (it) { return it.conv === e.id && has(sel, it.id); })[0];
      if (!cv) return;
      var p = per[e.id];
      if (used + e.t * 60 <= win) { p.ext = true; p.how = cv.name; p.kept = false; used += e.t * 60; prep.push(p); }
      else { p.late = true; p.how = cv.name + " (no room in the running window)"; }
    });
    // sharing between two people
    ELS.forEach(function (e) { var p = per[e.id]; if (sw && e.share && !p.ext) { p.t = Math.round(p.t * SHARE_F); p.both = true; p.how = (p.how ? p.how + " + " : "") + "two people"; p.kept = false; } });
    // timeline
    var segs = [], t = 0, k;
    prep.forEach(function (p) { segs.push({ id: p.id, name: p.name, op: "B", from: t, to: t + p.t, stopped: false, ext: true, loc: p.loc, both: false }); t += p.t; });
    var tStop = Math.max(45, t + 30), stopped = 0;
    t = tStop;
    ELS.forEach(function (e) { var p = per[e.id]; if (p.ext) return; segs.push({ id: p.id, name: p.name, op: p.lead, from: t, to: t + p.t, stopped: true, ext: false, loc: p.loc, both: p.both }); t += p.t; stopped += p.t; });
    var tEnd = t + 40;
    var ext = 0; prep.forEach(function (p) { ext += p.t; });
    var cost = costOf(sel);
    return { sel: sel.slice(), per: per, segs: segs, prepSec: used, tStop: tStop, stopSec: stopped, tEnd: tEnd, extSec: ext, cost: cost, sw: sw, window: win };
  }
  /* What is going on at time t. */
  function at(B, t) {
    var run = t < B.tStop || t >= B.tStop + B.stopSec, cur = [], done = {}, i, s;
    for (i = 0; i < B.segs.length; i++) { s = B.segs[i]; if (t >= s.to) done[s.id] = true; else if (t >= s.from) cur.push(s); }
    var el = Math.max(0, Math.min(B.stopSec, t - B.tStop));
    return { running: run, cur: cur, done: done, stoppedFor: el, phase: t < B.tStop ? "prep" : t < B.tStop + B.stopSec ? "stop" : "after" };
  }
  /* Money and what the minutes buy. */
  function econ(B, base, sc) {
    var dm = (base.stopSec - B.stopSec) / 60, wk = dm * sc.per, usd = wk * sc.value;
    var pb = usd > 0 ? B.cost / usd : null;
    // run length at which the changeover takes 10% of the time (run = 9 x changeover), in parts
    var batch = function (S) { return Math.round(9 * (S / 60) * RATE / 10) * 10; };
    return { savedMin: dm, savedWeek: wk, usdWeek: usd, payback: pb, year: usd * 52 - B.cost, batchBase: batch(base.stopSec), batchNow: batch(B.stopSec) };
  }
  /* Search every allowed combination for the best plan. */
  function best(sc, goal) {
    var n = INV.length, bestSel = [], bestV = null, base = build([], sc), m, sel, i;
    for (m = 0; m < (1 << n); m++) {
      sel = []; for (i = 0; i < n; i++) if (m & (1 << i)) sel.push(INV[i].id);
      if (check(sel, sc.budget)) continue;
      var B = build(sel, sc), v = goal === "year" ? -econ(B, base, sc).year : B.stopSec * 1000 + B.cost / 100;
      if (bestV === null || v < bestV) { bestV = v; bestSel = sel; }
    }
    return { sel: bestSel, B: build(bestSel, sc) };
  }
  var minStop = 0; ELS.forEach(function (e) { if (!e.conv) minStop += e.t; });
  var api = { ELS: ELS, INV: INV, GROUPS: GROUPS, SCEN: SCEN, SHARE_F: SHARE_F, RATE: RATE, check: check, costOf: costOf, build: build, at: at, econ: econ, best: best, needStop: minStop, byId: byId };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.SD = api;
})(typeof window !== "undefined" ? window : this);
