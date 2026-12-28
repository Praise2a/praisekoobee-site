/* Takt Time Challenge, "Catch the Hook": simulation engine. No drawing, no page code; runs in a browser and in node.
   A vehicle door line. Each hook carries ONE door through the whole line, from the first operator to the finish line.
   All hooks move forward together, one station every takt time. Each operator has one takt time per door. Steps they cannot
   finish in that time are NOT fitted: the door leaves the station without them and reaches the finish line incomplete.
   Everything is deterministic: the same arrangement always gives the same result. */
(function (root) {
  "use strict";
  /* The nine fitting steps of one door, in the order they are done. Minutes per door: our own illustrative values.
     Step names are the usual door parts; real plants differ in order and content. */
  const TASKS = [
    { id: "harness", name: "Wiring harness", min: 1.0 },
    { id: "latch", name: "Latch", min: 1.5 },
    { id: "shield", name: "Water shield", min: 0.5 },
    { id: "regulator", name: "Window regulator", min: 2.0 },
    { id: "glass", name: "Window glass", min: 1.5 },
    { id: "speaker", name: "Speaker", min: 1.0 },
    { id: "trim", name: "Trim panel", min: 1.0 },
    { id: "handle", name: "Handle", min: 0.5 },
    { id: "check", name: "Final check", min: 1.0 }
  ];
  const WORK = TASKS.reduce((s, t) => s + t.min, 0);   // 10.0 minutes of work in every door
  const STATIONS = 4;

  /* The levels. net = minutes the line runs in the shift, after breaks. hooks = doors ordered in the game run. */
  const LEVELS = [
    { n: 1, name: "Set the pace", demand: 120, net: 360, hooks: 0, counts: null },
    { n: 2, name: "Catch every hook", demand: 120, net: 360, hooks: 30, counts: [2, 3, 2, 2] },
    { n: 3, name: "Orders go up", demand: 144, net: 360, hooks: 36, counts: [3, 2, 2, 2] }
  ];
  const level = (n) => LEVELS[n - 1];
  const takt = (net, demand) => net / demand;
  const round2 = (x) => Math.round(x * 100) / 100;
  const tenth = (m) => Math.round(m * 10);               // whole tenths of a minute, so 2.5 + 2.5 is exactly 5.0

  /* counts[i] = how many of the work steps operator i does; the steps are handed out in order, so counts always add up to 9. */
  function groups(counts) { const g = []; let k = 0; counts.forEach((c) => { g.push(TASKS.slice(k, k + c)); k += c; }); return g; }
  function times(counts) { return groups(counts).map((g) => round2(g.reduce((s, t) => s + t.min, 0))); }
  const valid = (counts) => counts.length === STATIONS && counts.every((c) => Number.isInteger(c) && c >= 1) && counts.reduce((a, b) => a + b, 0) === TASKS.length;
  /* one step of work handed to a neighbour: dir -1 gives the first step to the operator before, +1 gives the last step to the operator after */
  function pass(counts, i, dir) {
    const c = counts.slice(), j = i + dir;
    if (j < 0 || j >= c.length || c[i] <= 1) return null;
    c[i] -= 1; c[j] += 1; return c;
  }

  function analyse(lv, counts) {
    const t = times(counts), tk = takt(lv.net, lv.demand), cycle = Math.max.apply(null, t), slow = t.indexOf(cycle);
    return { takt: round2(tk), times: t, cycle, slowest: slow, feasible: cycle <= tk + 1e-9, hooksInShift: Math.floor(lv.net / tk + 1e-9) };
  }

  /* Run the shift for lv.hooks doors.
     Door k enters operator 1's work zone at k*takt and leaves operator i's zone at (k+i+1)*takt; it crosses the finish line at (k+4)*takt.
     Operator i works through their steps in order from the moment the door enters the zone. A step is fitted only if it is finished
     before the door leaves the zone. Every door gets the same time at every station, so an overloaded operator leaves
     the same steps out of every door. */
  function simulate(lv, counts) {
    if (!valid(counts)) throw new Error("work steps must be handed out in order, at least one per operator");
    const tk = takt(lv.net, lv.demand), tk10 = tenth(tk), N = lv.hooks, g = groups(counts), doneAt = [], missing = [], at = [];
    g.forEach((grp, i) => { let cum = 0, ok = true; grp.forEach((t) => { cum += tenth(t.min); at.push(i); if (ok && cum <= tk10) doneAt.push(round2(i * tk + cum / 10)); else { ok = false; doneAt.push(null); missing.push(t.id); } }); });
    const complete = missing.length === 0, hooks = [];
    for (let k = 0; k < N; k++) hooks.push({ k, enter: k * tk, due: (k + STATIONS) * tk, caught: complete, missing: missing.slice() });
    const caught = complete ? N : 0, tm = times(counts);
    return { takt: round2(tk), times: tm, cycle: Math.max.apply(null, tm), N, caught, missed: N - caught, perfect: caught === N, hooks, doneAt, station: at, missing, T0: 0, end: (N + STATIONS - 1) * tk + 1 };
  }

  /* level 1: what happens if the hooks come every `gap` minutes */
  function paceCheck(lv, gap) {
    const need = takt(lv.net, lv.demand), passes = Math.floor(lv.net / gap + 1e-9);
    return { takt: round2(need), gap, passes, demand: lv.demand, ok: Math.abs(gap - need) < 0.005, short: Math.max(0, lv.demand - passes), extra: Math.max(0, passes - lv.demand) };
  }

  const api = { TASKS, WORK, STATIONS, LEVELS, level, takt, groups, times, valid, pass, analyse, simulate, paceCheck, round2 };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.HK = api;
})(typeof window !== "undefined" ? window : globalThis);
