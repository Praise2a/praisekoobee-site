/* 5S Workplace Transformation: engine. No randomness, no DOM, runs in node (tests/engine.test.js). */
(function (root) {
  "use strict";
  const FS = root.FS;
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const round = (v, d) => { const p = Math.pow(10, d || 0); return Math.round(v * p) / p; };
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  FS.DIM = { default: [100, 40], jack: [60, 60], gearbox: [84, 54], bolts: [60, 36], sealkit: [56, 34], bearbox: [56, 34], jug: [40, 56], jar: [34, 44], oilcan: [60, 40], filters: [64, 34], toolbox: [76, 48], box: [72, 44], rag: [60, 34], cord: [56, 40], gloves: [56, 36], grease: [70, 40], grinder: [84, 40], meter: [44, 60], gauge: [50, 50], glasses: [60, 26], puller: [70, 50], micro: [64, 48], torque: [100, 24], feeler: [60, 40], caliper: [100, 30] };
  const dim = (g) => FS.DIM[g] || FS.DIM.default;
  FS.dim = dim;

  const E = FS.Engine = {};
  const itemDef = (id) => FS.ITEMS.find((i) => i.id === id);
  E.def = itemDef;
  const WEIGHT = (d) => d.crit ? 2 : 1;
  const inServiceDef = (d) => d.best === "keep" || d.best === "relocate";
  const unneededDef = (d) => !inServiceDef(d);

  function slotPos(locId, idx, g) {
    const L = FS.LOCS[locId]; const cw = (L.w - 8) / L.cols, ch = (L.h - 8) / L.rows;
    const c = idx % L.cols, r = Math.floor(idx / L.cols) % L.rows; const d = dim(g);
    const sc = Math.max(0.3, Math.min(1.15, 0.9 * cw / d[0], 0.9 * ch / d[1]));
    return { x: L.x + 4 + cw * (c + 0.5), y: L.y + 4 + ch * (r + 0.5), sc: round(sc, 3), rot: 0 };
  }
  E.slotPos = slotPos;
  function freeSlot(st, locId, exceptId) {
    const L = FS.LOCS[locId]; const used = {};
    Object.values(st.items).forEach((it) => { if (it.loc === locId && it.slot >= 0 && it.id !== exceptId) used[it.slot] = 1; });
    for (let i = 0; i < Math.max(L.cap, L.cols * L.rows); i++) if (!used[i]) return i;
    return -1;
  }
  const occupancy = (st, locId, exceptId) => Object.values(st.items).filter((it) => it.loc === locId && it.slot >= 0 && it.id !== exceptId).length;
  E.occupancy = occupancy;

  /* ---------- new game ---------- */
  E.newGame = function (level) {
    level = level || 1;
    const st = { v: 1, scen: "maint", level, stage: 1, status: "play", complete: [false, false, false, false, false], items: {}, order: [], locs: {}, log: [], hints: 0, replays: 0, rejects: 0, scores: [null, null, null, null, null], snaps: [] };
    FS.ITEMS.filter((d) => d.lvl <= level).forEach((d) => {
      const r = rng(hash(d.id)); let R = FS.REGIONS[d.reg];
      if (R.alt && r() > 0.45) R = R.alt[Math.floor(r() * R.alt.length)];
      st.items[d.id] = { id: d.id, x: round(R.x + r() * R.w, 1), y: round(R.y + r() * R.h, 1), rot: round((r() - 0.5) * 70, 1), sc: 0.9, loc: d.reg, slot: -1, placed: false, dec: null, final: false, tries: 0, q: 0, tag: null, out: false, pend: null };
      st.order.push(d.id);
    });
    Object.keys(FS.LOCS).forEach((k) => { st.locs[k] = { label: null, code: null, sym: null, outline: false, faded: false }; });
    st.s3 = { spots: {}, found: {}, resp: {}, iso: {}, viol: 0, wrongTool: 0, inspected: {} };
    FS.SPOTS.filter((s) => s.lvl <= level).forEach((s) => { st.s3.spots[s.id] = false; });
    st.s4 = { labels: {}, floor: {}, clean: {}, insp: {}, cond: [], ret: [], esc: {}, photo: null, done: [false, false, false, false, false, false, false], tries: [0, 0, 0, 0, 0, 0, 0], outlines: false };
    st.s5 = { idx: 0, cur: null, ev: [], dev: [], fix: {}, conds: [], clean: 0, verifs: 0, sustained: false, audit: null, findings: [], actions: {}, audits: 0, temp: [], staging: false, trained: false, owned: false, std: false, root: false, lastCond: 0 };
    st.snaps[0] = snapshot(st);
    return st;
  };
  function strip(st) { const c = {}; Object.keys(st).forEach((k) => { if (k !== "snaps") c[k] = st[k]; }); return clone(c); }
  function snapshot(st) { return { state: strip(st), m: E.metrics(st) }; }

  /* ---------- Stage 1 ---------- */
  E.verdict = function (id, act) { const d = itemDef(id); return act === d.best ? "best" : d.alt.indexOf(act) >= 0 ? "alt" : "wrong"; };
  function sendTo(st, it, locId, tagKind) {
    const d = itemDef(it.id); const slot = freeSlot(st, locId, it.id); const p = slotPos(locId, slot < 0 ? 0 : slot, d.g);
    it.loc = locId; it.slot = slot; it.x = p.x; it.y = p.y; it.sc = p.sc; it.rot = (locId === "redtag" || locId === "waste") ? round((hash(it.id) % 14) - 7, 0) : 0; it.tag = tagKind || null;
  }
  const destFor = { relocate: "rstore", redtag: "redtag", repair: "redtag", disposal: "waste" };
  const tagFor = { redtag: "red", repair: "repair", disposal: "disposal" };
  function applyDecision(st, it, act) {
    it.dec = act; it.final = true;
    if (act === "keep") { it.tag = null; return; }
    sendTo(st, it, destFor[act], tagFor[act] || null);
    if (act === "relocate") { it.placed = true; it.q = (itemDef(it.id).h && itemDef(it.id).h.rstore) || 0.8; }
  }
  E.decide = function (st, id, act) {
    const it = st.items[id], d = itemDef(id); if (!it || it.final || st.stage !== 1) return { ok: false, msg: "That item is already settled." };
    const lv = FS.LEVELS[st.level]; const v = E.verdict(id, act);
    if (!lv.immediate) { it.pend = act; it.flag = null; return { ok: true, pending: true }; }
    if (v === "wrong") { it.tries++; st.log.push({ stage: 1, item: d.name, chosen: FS.ACTIONS[act].name, correct: FS.ACTIONS[d.best].name, why: d.why }); return { ok: false, verdict: v, msg: lv.reasons ? why1(d, act, v) : "That is not the right call for this item." }; }
    it.final = true; it.verdictKind = v; applyDecision(st, it, act);
    return { ok: true, verdict: v, msg: v === "best" ? d.why : "Acceptable, but the stronger call is " + FS.ACTIONS[d.best].name + ". " + d.why };
  };
  function why1(d, act, v) {
    const a = FS.ACTIONS[act].name;
    const generic = { keep: "Keeping it leaves it in the work area. ", relocate: "Relocating assumes it is needed and usable. ", redtag: "A red tag is for items whose need, owner or identity is unclear. ", repair: "A repair request assumes it is needed and fixable. ", disposal: "Disposal needs authority, and this item is not scrap. " };
    return a + ": no. " + (generic[act] || "") + d.why;
  }
  E.checkSort = function (st) {
    const r = { right: 0, wrong: [] };
    st.order.forEach((id) => { const it = st.items[id]; if (it.final) return; const act = it.pend; if (!act) return; if (it.flag === "wrong") { r.wrong.push(id); return; } const v = E.verdict(id, act); const d = itemDef(id);
      if (v === "wrong") { it.tries++; it.flag = "wrong"; r.wrong.push(id); st.log.push({ stage: 1, item: d.name, chosen: FS.ACTIONS[act].name, correct: FS.ACTIONS[d.best].name, why: d.why }); }
      else { it.verdictKind = v; applyDecision(st, it, act); it.pend = null; r.right++; } });
    return r;
  };
  E.sortStatus = function (st) { const ids = st.order; const done = ids.filter((i) => st.items[i].final).length; const crit = ids.filter((i) => itemDef(i).crit && !st.items[i].final).length; return { total: ids.length, done, critOpen: crit, ready: done === ids.length }; };
  E.score1 = function (st) {
    let num = 0, den = 0;
    st.order.forEach((id) => { const it = st.items[id], d = itemDef(id); const w = WEIGHT(d); den += w; const base = it.verdictKind === "alt" ? 0.7 : 1; num += w * Math.max(0.2, base - 0.25 * it.tries); });
    return round(20 * num / den, 1);
  };

  /* ---------- Stage 2 ---------- */
  const CATRULE = {
    chem: (loc) => loc === "chem" ? null : "Lubricants and solvents are flammable. They go in the chemical cabinet (safety and material compatibility).",
    heavy: (loc) => (loc === "shelfLow" || loc === "rstore") ? null : "Over 10 kg. Lifting it from above knee height is a back injury waiting to happen (ergonomics). Store it on the low rack.",
    prec: (loc) => ["bdrawer", "cabinet", "cart"].indexOf(loc) >= 0 ? null : "A measuring instrument left open gets knocked and contaminated. Keep it in a drawer or cabinet with a foam fit (protection).",
    hand: (loc) => ["bins", "shelfLow", "chem"].indexOf(loc) >= 0 ? "Hand tools do not belong in bins, on the heavy rack or in the chemical cabinet (tool identification)." : null,
    fast: (loc) => ["bins", "bdrawer", "cart", "cabinet", "shelfMid"].indexOf(loc) >= 0 ? null : "Loose fasteners need a bin, or they spread and cannot be counted (identification).",
    ppe: (loc) => ["bdrawer", "cart", "cabinet", "bench"].indexOf(loc) >= 0 ? null : "PPE has to be at the point of use.",
    spare: (loc) => ["bins", "shelfMid", "cabinet", "rstore", "shelfLow"].indexOf(loc) >= 0 ? null : "Spare parts live in bins or shelving, not at the point of use.",
    lube: (loc) => ["shelfMid", "cart", "cabinet"].indexOf(loc) >= 0 ? null : "A grease gun is a tool, but it stays out of the chemical cabinet and the shadow board."
  };
  E.checkPlace = function (st, id, locId) {
    const it = st.items[id], d = itemDef(id), L = FS.LOCS[locId]; const hard = [], soft = [];
    if (FS.HOMES.indexOf(locId) < 0 || !L) return { ok: false, hard: ["That is not a storage location."], soft, q: 0, notes: [] };
    if (occupancy(st, locId, id) >= L.cap) hard.push("Capacity: " + L.name + " holds " + L.cap + " and is full (storage capacity).");
    if (d.cat !== "chem" && locId === "chem") hard.push("The chemical cabinet is for chemicals only (material compatibility).");
    const rule = CATRULE[d.cat]; if (rule) { const m = rule(locId); if (m) hard.push(m); }
    if (locId === "sboard" && d.cat !== "hand") hard.push("Only hand tools with a clear silhouette hang on a shadow board.");
    if (d.wt > 3 && (L.height === "high" || locId === "sboard") && d.cat !== "hand") hard.push("Too heavy for a high position (ergonomics).");
    if (d.freq === "daily" && L.dist > 6) hard.push("Walking distance: used every shift, but " + L.name + " is " + L.dist + " m from the bench (point-of-use accessibility).");
    let q = d.h && d.h[locId] != null ? d.h[locId] : (hard.length ? 0 : 0.4);
    if (!hard.length) {
      if (q < 1) { if (q >= 0.7) soft.push("Works, but another location is closer to the point of use or protects it better."); else soft.push("Allowed, but weak: " + (L.dist > 4 && (d.freq === "daily" || d.freq === "weekly") ? "it is " + L.dist + " m from the bench for a frequent item" : "it is not the natural home for this item") + "."); }
      if (locId === "bench") soft.push("The bench top is a work surface. Leaving tools there is how clutter starts again (visual clarity).");
    }
    return { ok: hard.length === 0, hard, soft, q: hard.length ? 0 : q };
  };
  E.place = function (st, id, locId) {
    const it = st.items[id], d = itemDef(id); if (!it || st.stage !== 2 || !inServiceDef(d)) return { ok: false, hard: ["That item is not part of this step."], soft: [] };
    if (!it.final) return { ok: false, hard: ["Settle this item in Sort first."], soft: [] };
    const r = E.checkPlace(st, id, locId);
    if (!r.ok) { st.rejects++; st.log.push({ stage: 2, item: d.name, chosen: FS.LOCS[locId] ? FS.LOCS[locId].name : locId, correct: bestHome(d), why: r.hard.join(" ") }); return r; }
    const slot = freeSlot(st, locId, id); const p = slotPos(locId, slot, d.g);
    it.loc = locId; it.slot = slot; it.x = p.x; it.y = p.y; it.sc = p.sc; it.rot = 0; it.placed = true; it.q = r.q; it.tag = null;
    return r;
  };
  function bestHome(d) { let b = null, v = -1; Object.keys(d.h || {}).forEach((k) => { if (d.h[k] > v) { v = d.h[k]; b = k; } }); return b ? FS.LOCS[b].name : "-"; }
  E.bestHome = bestHome;
  E.inService = (st) => st.order.filter((id) => inServiceDef(itemDef(id)) && st.items[id].final);
  E.placeStatus = function (st) { const ids = st.order.filter((id) => inServiceDef(itemDef(id))); const placed = ids.filter((id) => st.items[id].placed).length; return { total: ids.length, placed, ready: placed === ids.length }; };
  E.score2 = function (st) {
    const ids = st.order.filter((id) => inServiceDef(itemDef(id))); if (!ids.length) return 20;
    const mean = ids.reduce((a, id) => a + (st.items[id].placed ? st.items[id].q : 0), 0) / ids.length;
    return round(Math.max(0, 20 * mean - Math.min(4, 0.5 * st.rejects) - (st.level === 2 ? 0.5 * st.hints : 0)), 1);
  };

  /* ---------- metrics ---------- */
  const WALK = 1.2; const ACTIVE = { clean: 1, bench: 1, floor: 1, cabinet: 1, shelfMid: 1, cart: 1, bdrawer: 1, sboard: 1, bins: 1, shelfLow: 1, chem: 1 };
  E.labeled = (st, locId) => !!(st.locs[locId] && st.locs[locId].label && !st.locs[locId].faded);
  E.metrics = function (st) {
    const ids = st.order.filter((id) => inServiceDef(itemDef(id))); const all = st.order;
    const unplacedActive = all.filter((id) => { const it = st.items[id]; return !it.placed && ACTIVE[it.loc]; }).length + (st.s5 ? st.s5.temp.length : 0);
    let uses = 0, search = 0, walk = 0, q = 0;
    ids.forEach((id) => {
      const it = st.items[id], d = itemDef(id), u = FS.USES[d.freq]; const L = FS.LOCS[it.loc] || FS.LOCS.floor;
      const find = it.placed && !it.out ? (E.labeled(st, it.loc) ? 8 : 25) + (it.loc === "bench" ? 10 : 0) : 25 + 9 * unplacedActive;
      const lost = !(it.placed && !it.out); uses += u; search += u * find; walk += u * (2 * L.dist + (lost ? 1.2 * unplacedActive : 0)); if (it.placed && !it.out) q += it.q;
    });
    const nec = all.filter((id) => inServiceDef(itemDef(id))).length;
    const unn = all.filter((id) => unneededDef(itemDef(id)));
    const unnIn = unn.filter((id) => { const it = st.items[id]; return it.loc !== "redtag" && it.loc !== "waste" && it.loc !== "rstore"; }).length;
    const sorted = unn.length ? 1 - unnIn / unn.length : 1;
    const avgSearch = uses ? search / uses : 0; const org = nec ? 100 * (0.4 * sorted + 0.6 * q / nec) : 0;
    const vis = visualScore(st);
    const found = Object.keys(st.s3.found).length, totalAb = abnList(st).length;
    const ref = E.refAudit(st); const app = ref.filter((r) => r.app); const aud = app.length ? 100 * app.reduce((a, r) => a + r.score, 0) / (4 * app.length) : 0;
    const acts = E.actionList(st);
    return { searchSec: round(avgSearch, 1), searches: round(uses, 1), walkM: round(walk, 1), retrieveSec: round(uses ? (search + walk / WALK * 1) / uses : 0, 1), unnecessary: unnIn, org: round(org, 0), visual: round(vis, 0), audit: round(aud, 0), found, abn: totalAb, open: acts.length, assigned: acts.filter((a) => a.owner).length, sustain: st.s5.conds.length ? round(st.s5.conds.reduce((a, b) => a + b, 0) / st.s5.conds.length, 0) : null };
  };
  function visualScore(st) {
    const homes = FS.HOMES.filter((k) => k !== "bench" && Object.values(st.items).some((it) => it.loc === k && it.placed));
    const lab = homes.length ? homes.filter((k) => E.labeled(st, k)).length / homes.length : 0;
    const fl = Object.keys(FS.FLOORZ); const fOk = fl.filter((k) => st.s4.floor[k] === FS.FLOORZ[k].std).length / fl.length;
    const d = st.s4.done;
    return 35 * lab + (st.s4.outlines ? 15 : 0) + 15 * fOk + (d[2] ? 10 : 0) + (d[3] ? 10 : 0) + (d[4] ? 10 : 0) + (d[5] && d[6] ? 5 : 0);
  }

  /* ---------- Stage 3 ---------- */
  const abnList = (st) => FS.SPOTS.filter((s) => s.lvl <= st.level && s.ab).map((s) => s.ab);
  E.abnList = abnList;
  E.spots = (st) => FS.SPOTS.filter((s) => s.lvl <= st.level);
  E.unsafeZone = function (st, z) { return abnList(st).some((a) => FS.ABN[a].z === z && FS.ABN[a].unsafe && st.s3.found[a] && !st.s3.iso[z]); };
  E.clean = function (st, spotId, tool) {
    const s = FS.SPOTS.find((x) => x.id === spotId); if (!s || st.s3.spots[spotId] === undefined || st.stage !== 3) return { ok: false, code: "none", msg: "Nothing there." };
    if (st.s3.spots[spotId]) return { ok: false, code: "done", msg: "Already clean." };
    if (s.k === "residue") { st.s3.inspected[spotId] = true; if (s.ab) st.s3.found[s.ab] = true; return { ok: false, code: "residue", reveal: s.ab, msg: "Unidentified residue. Do not wipe it or sweep it. Report and tag it." }; }
    if (E.unsafeZone(st, s.z)) { st.s3.viol++; st.log.push({ stage: 3, item: FS.ZONES[s.z].name, chosen: "Kept cleaning", correct: "Isolate through the authorised procedure first", why: "A hazard was found on this equipment. Nobody cleans around live or unguarded parts." }); return { ok: false, code: "unsafe", msg: "Stop. This equipment has a safety hazard and has not been isolated. Report it and have it isolated through the authorised procedure before anyone cleans near it." }; }
    if (FS.TOOLS[tool].fits !== s.k) { st.s3.wrongTool++; st.log.push({ stage: 3, item: "Dirt on " + FS.ZONES[s.z].name, chosen: FS.TOOLS[tool].name, correct: FS.TOOLS[Object.keys(FS.TOOLS).find((k) => FS.TOOLS[k].fits === s.k)].name, why: "Match the method to the soil: cloth for dust, degreaser for oil, broom for debris." }); return { ok: false, code: "tool", msg: tool === "cloth" && s.k === "oil" ? "A dry cloth only smears oil. Use the degreaser." : "That tool does not fit this soil (" + s.k + ")." }; }
    st.s3.spots[spotId] = true; let reveal = null;
    if (s.ab) { st.s3.found[s.ab] = true; reveal = s.ab; }
    return { ok: true, code: "clean", reveal };
  };
  E.respond = function (st, ab, set) {
    const a = FS.ABN[ab]; if (!st.s3.found[ab]) return { ok: false, msg: "Not found yet." };
    const r = st.s3.resp[ab] || (st.s3.resp[ab] = { set: [], ok: false, tries: 0 }); if (r.ok) return { ok: true };
    const missing = a.need.filter((x) => set.indexOf(x) < 0), wrong = set.filter((x) => a.wrong.indexOf(x) >= 0);
    if (missing.length || wrong.length) { r.tries++; st.log.push({ stage: 3, item: a.name, chosen: set.map((x) => FS.RESP[x]).join(", ") || "nothing", correct: a.need.map((x) => FS.RESP[x]).join(", "), why: a.why }); return { ok: false, missing, wrong, msg: (wrong.length ? "Not appropriate here: " + wrong.map((x) => FS.RESP[x]).join(", ") + ". " : "") + (missing.length && FS.LEVELS[st.level].reasons ? "Still needed: " + missing.map((x) => FS.RESP[x]).join(", ") + "." : "") }; }
    r.set = set.slice(); r.ok = true; if (set.indexOf("isolate") >= 0) st.s3.iso[a.z] = true;
    return { ok: true, msg: a.why };
  };
  E.cleanStatus = function (st) {
    const sp = E.spots(st).filter((s) => s.k !== "residue"); const done = sp.filter((s) => st.s3.spots[s.id]).length; const ab = abnList(st);
    const resp = ab.filter((a) => st.s3.resp[a] && st.s3.resp[a].ok).length; const found = ab.filter((a) => st.s3.found[a]).length;
    return { spots: sp.length, done, ab: ab.length, found, resp, ready: done === sp.length && found === ab.length && resp === ab.length };
  };
  E.score3 = function (st) {
    const cs = E.cleanStatus(st); const ab = abnList(st);
    const c = 5 * Math.max(0.4, 1 - 0.1 * st.s3.wrongTool);
    const f = Math.max(0, 7 * (cs.found / (ab.length || 1)) - (st.level === 2 ? 0.5 * st.hints : 0));
    const r = ab.length ? 8 * ab.reduce((a, k) => a + Math.max(0.4, 1 - 0.25 * (st.s3.resp[k] ? st.s3.resp[k].tries : 0)), 0) / ab.length : 8;
    return round(Math.max(0, c + f + r - Math.min(6, 1.5 * st.s3.viol)), 1);
  };

  /* ---------- Stage 4 ---------- */
  E.labelTargets = (st) => FS.HOMES.filter((k) => k !== "bench" && Object.values(st.items).some((it) => it.loc === k && it.placed));
  const inList = (a, v) => a.indexOf(v) >= 0;
  const OKC = { bench: [["Operator"], ["Every shift"]], cabinet: [["Operator"], ["Weekly", "Every shift"]], shelves: [["Operator"], ["Weekly", "Monthly"]], floor: [["Cleaning contractor", "Operator"], ["Every shift"]], wipe: [["Operator"], ["Every shift"]], deep: [["Maintenance technician"], ["Weekly", "Monthly"]] };
  const OKI = { guards: [["Operator", "Area supervisor"], ["Every shift"]], leaks: [["Operator", "Area supervisor"], ["Every shift"]], board: [["Operator", "Area supervisor"], ["Every shift", "Weekly"]], pm: [["Maintenance technician"], ["Monthly", "Weekly"]], redtag: [["Area supervisor"], ["Weekly", "Every shift"]], floor: [["Area supervisor", "Operator"], ["Weekly", "Every shift"]] };
  const OKE = { safety: [["Team leader (stops the job)", "Area supervisor"], ["Immediately"]], defect: [["Maintenance"], ["Same shift", "Immediately"]], unknown: [["Safety team"], ["Immediately"]], house: [["Operator corrects"], ["Same shift"]] };
  E.submitTask = function (st, n, p) {
    if (st.stage !== 4) return { ok: false, errors: ["Not in this stage."] };
    const err = [];
    if (n === 1) {
      const codes = {};
      E.labelTargets(st).forEach((k) => { const v = (p.labels || {})[k] || {}; const L = FS.LOCS[k];
        if (v.text !== FS.LABELS[k].text) err.push(L.short + ": label text does not describe what is stored there.");
        if (!/^[A-Z]{1,2}-\d{1,2}$/.test(v.code || "")) err.push(L.short + ": give a location code like A-01.");
        else if (codes[v.code]) err.push(L.short + ": code " + v.code + " is already used.");
        else codes[v.code] = 1;
        if (v.sym !== FS.LABELS[k].sym) err.push(L.short + ": the symbol does not match the contents."); });
      if (!p.outlines) err.push("Apply outlines to the shadow board, so a missing tool shows at a glance.");
      if (!err.length) { E.labelTargets(st).forEach((k) => { st.locs[k].label = p.labels[k].text; st.locs[k].code = p.labels[k].code; st.locs[k].sym = p.labels[k].sym; st.locs[k].faded = false; }); st.s4.outlines = true; }
    } else if (n === 2) {
      Object.keys(FS.FLOORZ).forEach((k) => { const c = (p.floor || {})[k]; if (c !== FS.FLOORZ[k].std) err.push(FS.FLOORZ[k].name + ": " + (c ? "that colour is not the site standard for this area." : "choose a marking colour.")); });
      if (!err.length) st.s4.floor = clone(p.floor);
    } else if (n === 3 || n === 4) {
      const rows = n === 3 ? FS.CLEAN : FS.INSPECT, ok = n === 3 ? OKC : OKI, key = n === 3 ? "clean" : "insp";
      rows.forEach((r) => { const v = (p.rows || {})[r.id] || {}; const e = ok[r.id];
        if (!inList(e[0], v.role)) err.push(r.name + ": " + (v.role ? v.role + " is not the right owner." : "choose an owner.") + (r.id === "deep" ? " Guards-off work on equipment is a maintenance job, done isolated." : ""));
        if (!inList(e[1], v.freq)) err.push(r.name + ": " + (v.freq ? v.freq + " is not the right frequency." : "choose a frequency.")); });
      if (!err.length) st.s4[key] = clone(p.rows);
    } else if (n === 5) {
      const want = FS.CONDITION.map((c, i) => c.ok ? i : -1).filter((i) => i >= 0), got = (p.cond || []).slice().sort((a, b) => a - b);
      FS.CONDITION.forEach((c, i) => { const g = got.indexOf(i) >= 0; if (c.ok && !g) err.push("Missing from the standard: \u201C" + c.t + "\u201D"); if (!c.ok && g) err.push("Should not be in the standard: \u201C" + c.t + "\u201D"); });
      if (!p.photo) err.push("Take the standard photograph of the finished condition.");
      if (!err.length) { st.s4.cond = got; st.s4.photo = { items: Object.values(st.items).map((it) => ({ id: it.id, x: it.x, y: it.y, rot: it.rot, sc: it.sc, loc: it.loc, tag: it.tag })) }; }
      void want;
    } else if (n === 6) {
      FS.ESC.forEach((r) => { const v = (p.esc || {})[r.id] || {}; const e = OKE[r.id]; if (!inList(e[0], v.who)) err.push(r.name + ": " + (v.who ? v.who + " is not who should hear first." : "choose who is told first.")); if (!inList(e[1], v.when)) err.push(r.name + ": " + (v.when ? v.when + " is not the right response time." : "choose a response time.")); });
      if (!err.length) st.s4.esc = clone(p.esc);
    } else if (n === 7) {
      FS.RETURN.forEach((r, i) => { const g = (p.ret || []).indexOf(i) >= 0; if (r.ok && !g) err.push("Missing rule: \u201C" + r.t + "\u201D"); if (!r.ok && g) err.push("Remove this rule: \u201C" + r.t + "\u201D"); });
      if (!err.length) st.s4.ret = (p.ret || []).slice();
    }
    if (err.length) { st.s4.tries[n - 1]++; st.log.push({ stage: 4, item: "Standard task " + n, chosen: err.length + " problem(s)", correct: "Consistent with the site standard", why: err.join(" ") }); return { ok: false, errors: err }; }
    st.s4.done[n - 1] = true; return { ok: true, errors: [] };
  };
  E.consistency = function (st) {
    const e = [], c = st.s4.clean, i = st.s4.insp;
    if (c.wipe && i.guards && c.wipe.role !== i.guards.role) e.push("The person who wipes the equipment each shift should be the one who checks guards and leaks. Cleaning is inspection, so the two roles should match.");
    if (i.guards && c.wipe && i.guards.freq !== c.wipe.freq) e.push("Guards are checked at a different frequency than the equipment is wiped. They should happen together.");
    if (st.s4.esc.safety && i.guards && st.s4.esc.safety.when === "Immediately" && i.guards.freq !== "Every shift") e.push("Safety hazards escalate immediately, so guard checks cannot be less than every shift.");
    const miss = E.labelTargets(st).filter((k) => !st.locs[k].label); if (miss.length) e.push("Every storage location needs a label (" + miss.map((k) => FS.LOCS[k].short).join(", ") + ").");
    return e;
  };
  const W4 = [4, 3, 3, 3, 3, 2, 2];
  E.score4 = function (st) { return round(W4.reduce((a, w, i) => a + (st.s4.done[i] ? w * Math.max(0.4, 1 - 0.25 * st.s4.tries[i]) : 0), 0) - (st.level === 2 ? 0 : 0), 1); };

  /* ---------- Stage 5: sustain ---------- */
  function setOut(st, id, on) {
    const it = st.items[id]; if (!it) return;
    if (on) { it.prev = { loc: it.loc, slot: it.slot, x: it.x, y: it.y, sc: it.sc, rot: it.rot }; it.out = true; it.loc = "bench"; it.slot = -1; it.x = 330 + (hash(id) % 260); it.y = 316; it.rot = (hash(id) % 30) - 15; it.sc = 0.8; }
    else if (it.prev) { Object.assign(it, it.prev); delete it.prev; it.out = false; }
  }
  E.openDev = (st) => st.s5.dev.filter((d) => d.open);
  function applyDev(st, k, kind, ref, recur) {
    const id = "d" + (st.s5.dev.length + 1); const dev = { id, k, kind, open: true, items: [], recur: !!recur, title: ref.title };
    if (kind === "item") { const iid = st.items[ref.item] ? ref.item : (k === "material" ? "oilcan" : ref.item); setOut(st, iid, true); dev.items = [iid]; }
    else if (kind === "items") { ref.items.forEach((i) => setOut(st, i, true)); dev.items = ref.items.slice(); }
    else if (kind === "label") { const t = E.labelTargets(st).indexOf("bins") >= 0 ? "bins" : E.labelTargets(st)[0]; st.locs[t].faded = true; dev.loc = t; }
    else if (kind === "dirt") { ["b1", "b2", "f1", "f2"].forEach((s) => { if (st.s3.spots[s] !== undefined) { st.s3.spots[s] = false; } }); dev.spots = ["b1", "b2", "f1", "f2"].filter((s) => st.s3.spots[s] !== undefined); }
    else if (kind === "dirt2") { st.s3.spots.m2b = false; dev.spots = ["m2b"]; }
    else if (kind === "demand") { st.s5.temp = [{ id: "t1", x: 400, y: 318, g: "box" }, { id: "t2", x: 560, y: 316, g: "box" }, { id: "t3", x: 560, y: 560, g: "box" }]; }
    else if (kind === "findings") { st.s5.pins = true; }
    if (k === "material" && st.items.solvent) { /* solvent is flagged out in item kind */ }
    st.s5.dev.push(dev); return dev;
  }
  function closeDev(st, dev) {
    dev.open = false;
    dev.items.forEach((i) => setOut(st, i, false));
    if (dev.kind === "label" && dev.loc) st.locs[dev.loc].faded = false;
    if (dev.spots) dev.spots.forEach((s) => { st.s3.spots[s] = true; });
    if (dev.kind === "demand") st.s5.temp = [];
    if (dev.kind === "findings") st.s5.pins = false;
  }
  E.condition = function (st) {
    const ids = st.order.filter((id) => inServiceDef(itemDef(id))); const home = ids.length ? ids.filter((id) => st.items[id].placed && !st.items[id].out).length / ids.length : 1;
    const sp = E.spots(st).filter((s) => s.k !== "residue"); const clean = sp.length ? sp.filter((s) => st.s3.spots[s.id]).length / sp.length : 1;
    const t = E.labelTargets(st); const lab = t.length ? t.filter((k) => E.labeled(st, k)).length / t.length : 1;
    const od = E.openDev(st).length + (st.s5.temp.length ? 1 : 0);
    return round(100 * (0.4 * home + 0.25 * clean + 0.2 * lab + 0.15 * (1 - Math.min(1, od / 3))), 0);
  };
  E.nextEvent = function (st) {
    if (st.stage !== 5) return null; const s = st.s5;
    if (s.cur && !s.cur.answered) return s.cur;
    if (s.idx >= FS.EVENTS.length) return null;
    const ev = FS.EVENTS[s.idx]; const dev = applyDev(st, ev.k, ev.dev, ev);
    s.cur = { k: ev.k, dev: dev.id, answered: false, n: s.idx + 1 }; return s.cur;
  };
  E.answerEvent = function (st, optId) {
    const s = st.s5, cur = s.cur; if (!cur || cur.answered) return { ok: false };
    const ev = FS.EVENTS.find((e) => e.k === cur.k); const dev = s.dev.find((d) => d.id === cur.dev);
    const q = inList(ev.opts.best, optId) ? "best" : inList(ev.opts.ok, optId) ? "ok" : "poor";
    cur.answered = true; cur.opt = optId; cur.q = q;
    s.ev.push({ k: ev.k, opt: optId, q, n: cur.n });
    if (q === "best") { s.fix[ev.k] = true; closeDev(st, dev); applyFix(st, optId); }
    else if (q === "ok") { s.fix[ev.k] = false; closeDev(st, dev); applyFix(st, optId); }
    else { s.fix[ev.k] = false; st.log.push({ stage: 5, item: ev.title, chosen: FS.OPT[optId], correct: ev.opts.best.map((x) => FS.OPT[x]).join(" or "), why: ev.why[optId] }); }
    if (q !== "best" && q !== "poor") st.log.push({ stage: 5, item: ev.title, chosen: FS.OPT[optId], correct: ev.opts.best.map((x) => FS.OPT[x]).join(" or "), why: ev.why[optId] });
    if (optId === "audit") s.audits++;
    s.idx++; s.conds.push(E.condition(st));
    return { ok: true, q, why: ev.why[optId], cond: s.conds[s.conds.length - 1] };
  };
  function applyFix(st, optId) { if (optId === "training") st.s5.trained = true; if (optId === "ownership") st.s5.owned = true; if (optId === "standard") st.s5.std = true; if (optId === "investigate") st.s5.root = true; }
  E.fixDeviation = function (st, devId, optId) {
    const dev = st.s5.dev.find((d) => d.id === devId); if (!dev || !dev.open) return { ok: false };
    const ev = FS.EVENTS.find((e) => e.k === dev.k); const q = inList(ev.opts.best, optId) ? "best" : inList(ev.opts.ok, optId) ? "ok" : "poor";
    if (q === "poor") { st.log.push({ stage: 5, item: ev.title + " (still open)", chosen: FS.OPT[optId], correct: ev.opts.best.map((x) => FS.OPT[x]).join(" or "), why: ev.why[optId] }); return { ok: false, q, why: ev.why[optId] }; }
    closeDev(st, dev); if (q === "best") st.s5.fix[dev.k] = true; applyFix(st, optId); if (optId === "audit") st.s5.audits++;
    const e = st.s5.ev.find((x) => x.k === dev.k); if (e && e.q === "poor") e.late = true; return { ok: true, q, why: ev.why[optId] };
  };
  E.verify = function (st) {
    const s = st.s5; if (s.idx < FS.EVENTS.length || (s.cur && !s.cur.answered) || E.openDev(st).length) return { ok: false, msg: "Close every open deviation first." };
    const recur = FS.EVENTS.filter((e) => !s.fix[e.k]).slice(0, 2); s.verifs++;
    const made = recur.map((e) => applyDev(st, e.k, e.dev, e, true));
    if (made.length) { s.clean = 0; s.conds.push(E.condition(st)); return { ok: true, recurred: made.map((d) => d.id) }; }
    s.clean++; s.conds.push(E.condition(st)); if (s.clean >= 2) s.sustained = true; return { ok: true, recurred: [] };
  };
  E.simDone = (st) => st.s5.idx >= FS.EVENTS.length && st.s5.sustained && !E.openDev(st).length;

  /* ---------- audit ---------- */
  const pts = (f) => f >= 0.97 ? 4 : f >= 0.8 ? 3 : f >= 0.5 ? 2 : f >= 0.2 ? 1 : 0;
  E.refAudit = function (st) {
    const all = st.order, N = all.length, d = (id) => itemDef(id);
    const unn = all.filter((i) => unneededDef(d(i))); const unnIn = unn.filter((i) => { const l = st.items[i].loc; return l !== "redtag" && l !== "waste" && l !== "rstore"; });
    const dmg = all.filter((i) => ["repair"].indexOf(d(i).best) >= 0);
    const dmgOut = dmg.filter((i) => st.items[i].final && st.items[i].loc === "redtag");
    const haz = all.filter((i) => ["chem", "unknown"].indexOf(d(i).cat) >= 0 || d(i).best === "disposal" && d(i).crit);
    const hazOk = haz.filter((i) => { const it = st.items[i]; return d(i).cat === "chem" ? (it.placed && it.loc === "chem") : (it.final && (it.loc === "redtag" || it.loc === "waste")); });
    const dups = all.filter((i) => d(i).id.indexOf("wrench13c") === 0); const dupsOk = dups.filter((i) => st.items[i].final && st.items[i].loc !== "bench");
    const ins = all.filter((i) => inServiceDef(d(i))); const pl = ins.filter((i) => st.items[i].placed);
    const daily = ins.filter((i) => d(i).freq === "daily"); const dailyOk = daily.filter((i) => st.items[i].placed && FS.LOCS[st.items[i].loc].dist <= 4);
    const heavy = all.filter((i) => d(i).wt > 10); const heavyOk = heavy.filter((i) => st.items[i].placed && (st.items[i].loc === "shelfLow" || st.items[i].loc === "rstore"));
    const prot = all.filter((i) => ["prec", "chem"].indexOf(d(i).cat) >= 0 && inServiceDef(d(i))); const protOk = prot.filter((i) => { const it = st.items[i]; return it.placed && (d(i).cat === "chem" ? it.loc === "chem" : ["bdrawer", "cabinet", "cart"].indexOf(it.loc) >= 0); });
    const out = ins.filter((i) => st.items[i].out).length;
    const sp = E.spots(st).filter((s) => s.k !== "residue"); const spClean = sp.filter((s) => st.s3.spots[s.id]).length;
    const ab = abnList(st); const found = ab.filter((a) => st.s3.found[a]).length; const rOk = ab.filter((a) => st.s3.resp[a] && st.s3.resp[a].ok).length;
    const lt = E.labelTargets(st); const labOk = lt.filter((k) => E.labeled(st, k)).length;
    const fl = Object.keys(FS.FLOORZ).filter((k) => st.s4.floor[k] === FS.FLOORZ[k].std).length / Object.keys(FS.FLOORZ).length;
    const s5 = st.s5, evs = s5.ev, bestN = evs.filter((e) => e.q === "best").length; const openAct = E.actionList(st); const assigned = openAct.filter((a) => a.owner).length;
    const hasAny = (o) => evs.some((e) => e.opt === o);
    const R = (id, frac, text, app) => ({ id, frac, score: pts(frac), text, app: app !== false });
    const t = st.s4.done, evOf = (k) => evs.find((e) => e.k === k);
    return [
      R("S1", unn.length ? 1 - unnIn.length / unn.length : 1, unn.length - unnIn.length + " of " + unn.length + " unnecessary items are out of the work area."),
      R("S2", unn.length ? unn.filter((i) => st.items[i].final).length / unn.length : 1, unn.filter((i) => st.items[i].final).length + " of " + unn.length + " unnecessary items have a recorded disposition request."),
      R("S3", dmg.length ? dmgOut.length / dmg.length : 1, dmgOut.length + " of " + dmg.length + " damaged or out-of-calibration tools are out of service."),
      R("S4", haz.length ? hazOk.length / haz.length : 1, hazOk.length + " of " + haz.length + " hazardous or unknown items are controlled."),
      R("S5", dups.length ? dupsOk.length / dups.length : 1, dups.length ? dupsOk.length + " of " + dups.length + " surplus duplicate copies are handled." : "No surplus duplicates were found in this workstation."),
      R("O1", ins.length ? pl.length / ins.length : 1, pl.length + " of " + ins.length + " necessary items have a designated location."),
      R("O2", daily.length ? dailyOk.length / daily.length : 1, dailyOk.length + " of " + daily.length + " daily items are within 4 m of the bench."),
      R("O3", heavy.length ? heavyOk.length / heavy.length : 1, heavy.length ? heavyOk.length + " of " + heavy.length + " heavy items are on the low rack." : "There are no items over 10 kg in this workstation.", heavy.length > 0),
      R("O4", prot.length ? protOk.length / prot.length : 1, protOk.length + " of " + prot.length + " instruments and chemicals are in protected, correct storage."),
      R("O5", ins.length ? 1 - out / ins.length : 1, out ? out + " necessary items are out of place right now." : "Every necessary item is in its location."),
      R("H1", sp.length ? spClean / sp.length : 1, spClean + " of " + sp.length + " soiled spots are clean."),
      R("H2", ab.length ? found / ab.length : 1, found + " of " + ab.length + " hidden abnormalities were found while cleaning."),
      R("H3", ab.length ? rOk / ab.length : 1, rOk + " of " + ab.length + " abnormalities have an accepted response."),
      R("H4", t[2] ? 1 : 0.5, t[2] ? "Cleaning station is in the standard with owners and frequencies." : "Cleaning responsibilities are not yet written down."),
      R("H5", 1 - (evOf("recur") && evOf("recur").q !== "best" ? 0.5 : 0) - (s5.dev.some((x) => x.k === "recur" && x.recur) ? 0.4 : 0), evOf("recur") ? (evOf("recur").q === "best" ? "The recurring leak was investigated at its cause." : "The recurring leak was only treated at the surface.") : "No leak has recurred yet."),
      R("Z1", lt.length ? (labOk / lt.length) * (st.s4.outlines ? 1 : 0.7) : 0, labOk + " of " + lt.length + " locations are labelled" + (st.s4.outlines ? " and the shadow board is outlined." : ".")),
      R("Z2", fl, Math.round(fl * Object.keys(FS.FLOORZ).length) + " of " + Object.keys(FS.FLOORZ).length + " floor markings follow the site standard."),
      R("Z3", (t[2] ? 0.5 : 0) + (t[3] ? 0.5 : 0), "Cleaning roles " + (t[2] ? "defined" : "missing") + "; inspection roles " + (t[3] ? "defined" : "missing") + "."),
      R("Z4", (t[4] ? 1 : 0), t[4] ? "Standard condition and photograph are recorded." : "No standard condition photograph."),
      R("Z5", (t[5] ? 0.5 : 0) + (t[6] ? 0.5 : 0), "Escalation " + (t[5] ? "defined" : "missing") + "; tool return " + (t[6] ? "defined" : "missing") + "."),
      R("T1", Math.min(1, (s5.audits + (s5.audit ? 1 : 0)) / 2), (s5.audits + (s5.audit ? 1 : 0)) + " audits run this period (the schedule asks for two in eight periods)."),
      R("T2", s5.actions && openAct.length ? assigned / openAct.length : (openAct.length ? 0 : 1), assigned + " of " + openAct.length + " corrective actions have an owner and a date."),
      R("T3", s5.trained || (evOf("newhire") && evOf("newhire").q === "best") ? 1 : (evOf("newhire") && evOf("newhire").q === "ok" ? 0.6 : 0.3), s5.trained ? "New starters are trained on the area." : "New starters are coached but not yet trained to the standard."),
      R("T4", s5.std || (evOf("demand") && evOf("demand").q === "best") ? 1 : 0.3, s5.std ? "The standard was updated when demand changed." : "The standard was not updated when conditions changed."),
      R("T5", ((s5.owned ? 0.5 : 0) + (s5.root ? 0.5 : 0)) || (bestN >= 6 ? 0.8 : 0.4), (s5.owned ? "Ownership is clear. " : "Ownership is partly clear. ") + (s5.root ? "A recurring problem was investigated." : "No recurring problem has been investigated."))
    ];
  };
  /* Corrective actions raised so far (used for 'open corrective actions' and the follow-up plan). */
  E.actionList = function (st) {
    const out = []; const a5 = st.s5.actions || {};
    st.order.forEach((id) => { const it = st.items[id], d = itemDef(id); if (it.final && ["redtag", "repair", "disposal"].indexOf(it.dec) >= 0) out.push({ id: "i:" + id, text: FS.ACTIONS[it.dec].name + ": " + d.name, crit: d.crit, owner: (a5["i:" + id] || {}).owner, due: (a5["i:" + id] || {}).due }); });
    Object.keys(st.s3.resp).forEach((ab) => { const r = st.s3.resp[ab]; if (r.ok && (r.set.indexOf("maint") >= 0 || r.set.indexOf("report") >= 0)) out.push({ id: "a:" + ab, text: (r.set.indexOf("maint") >= 0 ? "Maintenance request: " : "Report: ") + FS.ABN[ab].name, crit: FS.ABN[ab].crit, owner: (a5["a:" + ab] || {}).owner, due: (a5["a:" + ab] || {}).due }); });
    (st.s5.findings || []).forEach((f) => out.push({ id: "f:" + f.id, text: "Audit finding " + f.id + ": " + f.text, crit: f.crit, owner: (a5["f:" + f.id] || {}).owner, due: (a5["f:" + f.id] || {}).due }));
    return out;
  };
  E.assign = function (st, id, owner, due) { st.s5.actions[id] = { owner, due }; };
  E.submitAudit = function (st, ans) {
    const wasNull = !st.s5.audit; if (wasNull) st.s5.audit = { pending: true };
    const ref = E.refAudit(st); const errs = []; let sum = 0, app = 0, acc = 0, accN = 0; const rows = [];
    FS.AUDIT.forEach((q, i) => { const a = ans[q.id]; const r = ref[i];
      if (!a) { errs.push(q.id + ": score it or mark Not Applicable with a reason."); return; }
      if (a.na) { if (!a.just || a.just.trim().length < 12) { errs.push(q.id + ": a Not Applicable answer needs a written reason."); return; } rows.push({ id: q.id, na: true, just: a.just, ref: r.score, refApp: r.app }); accN++; acc += r.app ? 0 : 1; return; }
      if (a.score == null || a.score < 0 || a.score > 4) { errs.push(q.id + ": score it from 0 to 4."); return; }
      sum += a.score; app++; accN++; acc += Math.max(0, 1 - Math.abs(a.score - r.score) / 2); rows.push({ id: q.id, score: a.score, ref: r.score, refApp: r.app }); });
    if (errs.length) { if (wasNull) st.s5.audit = null; return { ok: false, errors: errs }; }
    const pct = app ? round(100 * sum / (4 * app), 1) : 0; const accuracy = accN ? acc / accN : 0;
    st.s5.audit = { rows, sum, app, max: 4 * app, pct, accuracy: round(accuracy, 3), ans: clone(ans) };
    st.s5.findings = []; FS.AUDIT.forEach((q, i) => { const r = ref[i], a = ans[q.id]; const ls = a.na ? 4 : a.score; if (r.app && (r.score <= 3 || ls <= 2)) { const crit = q.crit && (r.score <= 1 || ls <= 1); st.s5.findings.push({ id: q.id, text: q.q, crit, resolved: !crit, ref: r.score, learner: a.na ? null : a.score }); } });
    return { ok: true, pct, sum, app, max: 4 * app, accuracy, findings: st.s5.findings.length };
  };
  E.resolveFinding = function (st, id) { const f = st.s5.findings.find((x) => x.id === id); if (f) f.resolved = true; return !!f; };
  E.criticalOpen = function (st) {
    let n = 0; st.order.forEach((id) => { if (itemDef(id).crit && !st.items[id].final) n++; });
    abnList(st).forEach((a) => { if (FS.ABN[a].crit && !(st.s3.resp[a] && st.s3.resp[a].ok)) n++; });
    n += (st.s5.findings || []).filter((f) => f.crit && !f.resolved).length;
    n += E.openDev(st).filter((d) => d.k === "material").length;
    return n;
  };
  E.planStatus = function (st) {
    const acts = E.actionList(st); const un = acts.filter((a) => !a.owner || !a.due).length;
    const late = acts.filter((a) => a.crit && a.due === "1 month").length;
    return { total: acts.length, unassigned: un, late, ready: !un };
  };
  E.stage5Ready = function (st) { const s = st.s5; const p = E.planStatus(st); return { sim: E.simDone(st), audit: !!s.audit, crit: E.criticalOpen(st) === 0, plan: p.ready, ready: E.simDone(st) && !!s.audit && E.criticalOpen(st) === 0 && p.ready }; };
  E.score5 = function (st) {
    const s = st.s5; const q = { best: 1.25, ok: 0.75, poor: 0 };
    let ev = s.ev.reduce((a, e) => a + (e.late && e.q === "poor" ? 0.25 : q[e.q]), 0); ev = Math.min(10, ev);
    const au = s.audit ? 4 * s.audit.accuracy : 0; const acts = E.actionList(st);
    const pl = acts.length ? 3 * acts.filter((a) => a.owner && a.due && !(a.crit && a.due === "1 month")).length / acts.length : 3;
    const m = s.conds.length ? s.conds.reduce((a, b) => a + b, 0) / s.conds.length : 0; const sp = m >= 95 ? 3 : m >= 85 ? 2 : m >= 70 ? 1 : 0;
    return round(ev + au + pl + sp, 1);
  };

  /* ---------- stage completion and totals ---------- */
  E.stageReady = function (st, n) {
    if (n === 1) return E.sortStatus(st).ready;
    if (n === 2) return E.placeStatus(st).ready;
    if (n === 3) return E.cleanStatus(st).ready;
    if (n === 4) return st.s4.done.every(Boolean) && E.consistency(st).length === 0;
    if (n === 5) return E.stage5Ready(st).ready;
    return false;
  };
  E.complete = function (st, n) {
    if (st.stage !== n || !E.stageReady(st, n)) return { ok: false };
    const sc = [E.score1, E.score2, E.score3, E.score4, E.score5][n - 1](st); st.scores[n - 1] = sc; st.complete[n - 1] = true;
    st.snaps[n] = snapshot(st); st.snaps[n].score = sc;
    if (n === 5) { st.status = "done"; st.stage = 5; } else st.stage = n + 1;
    return { ok: true, score: sc };
  };
  E.total = (st) => round(st.scores.reduce((a, b) => a + (b || 0), 0), 1);
  E.result = function (st) {
    const total = E.total(st), all = st.complete.every(Boolean), crit = E.criticalOpen(st);
    return { total, all, crit, pass: all && total >= 80 && crit === 0, safetyStops: st.s3.viol };
  };
  E.replay = function (st, n) {
    if (n < 1 || n > 5 || !st.snaps[n - 1]) return st;
    const nx = clone(st.snaps[n - 1].state); nx.snaps = st.snaps.slice(0, n); nx.stage = n; nx.status = "play"; nx.complete = nx.complete.map((c, i) => i < n - 1 ? c : false); nx.scores = nx.scores.map((c, i) => i < n - 1 ? c : null);
    nx.replays = (st.replays || 0) + 1; // Keep only the preceding stages' decisions and hint usage from the snapshot.
    return nx;
  };
  E.hint = function (st) {
    const lv = FS.LEVELS[st.level]; if (lv.hints === 0 || (typeof lv.hints === "number" && st.hints >= lv.hints)) return null; st.hints++;
    if (st.stage === 1) { const id = st.order.find((i) => !st.items[i].final && itemDef(i).crit) || st.order.find((i) => !st.items[i].final); if (!id) return "Every item is settled."; const d = itemDef(id); return "Start with \u201C" + d.name + "\u201D. Think about its condition (" + d.cond.toLowerCase() + ") and how often it is used (" + d.freq + ")."; }
    if (st.stage === 2) { const id = st.order.find((i) => inServiceDef(itemDef(i)) && !st.items[i].placed); if (!id) return "Everything has a home."; const d = itemDef(id); return "Where does \u201C" + d.name + "\u201D belong? Think about " + (d.wt > 10 ? "its weight (" + d.wt + " kg)" : d.cat === "prec" ? "protecting it" : d.cat === "chem" ? "fire and compatibility" : "how often it is used (" + d.freq + ")") + "."; }
    if (st.stage === 3) { const z = Object.keys(FS.ZONES).find((k) => E.spots(st).some((s) => s.z === k && !st.s3.spots[s.id] && s.k !== "residue")); return z ? "Clean the " + FS.ZONES[z].name.toLowerCase() + " and look at what is under the dirt." : "Report anything you found."; }
    if (st.stage === 4) return "Start with labels: each one should say exactly what is stored there. Then read the site colour standard before you mark the floor.";
    return "Fix the cause, not only the symptom. Ask who owns it, and whether the standard or the visual control is wrong.";
  };
  E.stageName = (n) => FS.STAGES[n - 1].name;
  E.hintsLeft = (st) => { const h = FS.LEVELS[st.level].hints; return h === true ? Infinity : h === 0 ? 0 : h - st.hints; };
})(typeof window !== "undefined" ? window : globalThis);
if (typeof module !== "undefined") module.exports = globalThis.FS;
