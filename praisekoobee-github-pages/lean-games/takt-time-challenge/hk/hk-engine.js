/* Takt Time Challenge, "Catch the Hook": simulation engine. No drawing, no page code; runs in a browser and in node.
   One part is made per order. Each hook on the overhead conveyor is one customer order. A hook reaches the ship gate
   every takt minutes. If a finished part is waiting at the gate it is hung on the hook (an order caught); if not, the
   hook goes by empty (an order missed). Everything is deterministic: the same arrangement always gives the same result. */
(function (root) {
  "use strict";
  /* The nine work steps of one steel bracket, in the order they must be done. Minutes per part. Illustrative values. */
  const TASKS = [
    { id: "load", name: "Load plate", min: 1.0 },
    { id: "cut", name: "Cut", min: 1.5 },
    { id: "deburr", name: "Deburr", min: 0.5 },
    { id: "bend", name: "Bend", min: 2.0 },
    { id: "weld", name: "Weld", min: 1.5 },
    { id: "grind", name: "Grind", min: 1.0 },
    { id: "inspect", name: "Inspect", min: 1.0 },
    { id: "label", name: "Label", min: 0.5 },
    { id: "pack", name: "Hang and pack", min: 1.0 }
  ];
  const WORK = TASKS.reduce((s, t) => s + t.min, 0);   // 10.0 minutes of work in every part
  const LEAD = 1.0;                                    // the first order is due one minute after a part could first come out
  const AHEAD = 4;                                     // the line never builds more than 4 parts ahead of the orders (no overproduction)

  /* The levels. net = minutes the line can run in the shift, after breaks. */
  const LEVELS = [
    { n: 1, name: "Set the pace", demand: 120, net: 360, hooks: 0, counts: null },
    { n: 2, name: "Catch every hook", demand: 120, net: 360, hooks: 30, counts: [2, 3, 2, 2] },
    { n: 3, name: "Orders go up", demand: 144, net: 360, hooks: 36, counts: [3, 2, 2, 2] }
  ];
  const level = (n) => LEVELS[n - 1];
  const takt = (net, demand) => net / demand;
  const round2 = (x) => Math.round(x * 100) / 100;

  /* counts[i] = how many of the work steps operator i does; the steps are handed out in order, so counts always add up to 9. */
  function groups(counts) { const g = []; let k = 0; counts.forEach((c) => { g.push(TASKS.slice(k, k + c)); k += c; }); return g; }
  function times(counts) { return groups(counts).map((g) => round2(g.reduce((s, t) => s + t.min, 0))); }
  const valid = (counts) => counts.length > 0 && counts.every((c) => Number.isInteger(c) && c >= 1) && counts.reduce((a, b) => a + b, 0) === TASKS.length;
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

  /* Run the shift for lv.hooks orders. Returns every part's start and finish at every operator, and what happened at each hook. */
  function simulate(lv, counts) {
    if (!valid(counts)) throw new Error("work steps must be handed out in order, at least one per operator");
    const t = times(counts), tk = takt(lv.net, lv.demand), N = lv.hooks, m = counts.length;
    const T0 = WORK + LEAD, due = []; for (let k = 0; k < N; k++) due.push(T0 + k * tk);
    const units = [], eps = 1e-9;
    for (let k = 0; k < N + 8; k++) {            // a few spare parts, so a late line can still finish parts after the last hook
      const release = k < AHEAD ? 0 : due[k - AHEAD] === undefined ? Infinity : due[k - AHEAD];
      const s = [], f = [];
      for (let i = 0; i < m; i++) {
        const ready = i === 0 ? Math.max(release, k ? f0(units, k - 1, 0) : 0) : f[i - 1];
        const free = k ? units[k - 1].f[i] : 0;
        s.push(Math.max(ready, free)); f.push(s[i] + t[i]);
      }
      units.push({ k, s, f, done: f[m - 1] });
    }
    function f0(u, k, i) { return u[k].f[i]; }
    /* hooks take parts in the order they were finished */
    const finished = units.map((u) => u.done).sort((a, b) => a - b), hooks = [];
    let used = 0, caught = 0;
    for (let k = 0; k < N; k++) {
      const part = used < finished.length && finished[used] <= due[k] + eps ? used : -1;
      if (part >= 0) { used++; caught++; }
      hooks.push({ k, due: due[k], caught: part >= 0, partDone: part >= 0 ? finished[part] : null });
    }
    // which unit is hung on which hook, by finish order
    const order = units.slice().sort((a, b) => a.done - b.done || a.k - b.k); hooks.forEach((h) => { h.unit = h.caught ? order[h.k - hooks.slice(0, h.k).filter((x) => !x.caught).length].k : -1; });
    return { takt: round2(tk), times: t, cycle: Math.max.apply(null, t), N, caught, missed: N - caught, perfect: caught === N, hooks, units, T0, end: due[N - 1] + 2 };
  }

  /* level 1: what happens if the hooks come every `gap` minutes */
  function paceCheck(lv, gap) {
    const need = takt(lv.net, lv.demand), passes = Math.floor(lv.net / gap + 1e-9);
    return { takt: round2(need), gap, passes, demand: lv.demand, ok: Math.abs(gap - need) < 0.005, short: Math.max(0, lv.demand - passes), extra: Math.max(0, passes - lv.demand) };
  }

  const api = { TASKS, WORK, LEAD, AHEAD, LEVELS, level, takt, groups, times, valid, pass, analyse, simulate, paceCheck, round2 };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.HK = api;
})(typeof window !== "undefined" ? window : globalThis);
