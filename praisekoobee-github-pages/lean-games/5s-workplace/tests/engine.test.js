/* Engine checks. Run: node tests/engine.test.js */
require("../fs/fs-data.js"); require("../fs/fs-engine.js");
const E = FS.Engine; let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL", m); } };
const near = (a, b, e) => Math.abs(a - b) <= (e || 1e-6);

function play(level, opts) {
  opts = opts || {}; let st = E.newGame(level); const L = FS.LEVELS[level];
  // stage 1
  st.order.forEach((id) => { const d = FS.Engine.def(id); const r = E.decide(st, id, d.best); ok(L.immediate ? r.ok : r.pending, "decide " + id); });
  if (!L.immediate) { const r = E.checkSort(st); ok(r.wrong.length === 0, "checkSort"); }
  ok(E.sortStatus(st).ready, "sort ready L" + level); ok(E.complete(st, 1).ok, "complete 1");
  // stage 2
  st.order.forEach((id) => { const d = E.def(id); if (!(d.best === "keep" || d.best === "relocate")) return; if (st.items[id].placed && st.items[id].loc === "rstore" && !opts.moveReloc) return;
    const home = E.bestHome(d); const key = Object.keys(FS.LOCS).find((k) => FS.LOCS[k].name === home); const r = E.place(st, id, key); ok(r.ok, "place " + id + " " + (r.hard || []).join("|")); });
  ok(E.placeStatus(st).ready, "placed ready L" + level); ok(E.complete(st, 2).ok, "complete 2");
  // stage 3
  const toolFor = { dust: "cloth", oil: "degreaser", debris: "broom" };
  let guard = 0; while (!E.cleanStatus(st).ready && guard++ < 200) {
    let did = false;
    E.spots(st).forEach((s) => { if (st.s3.spots[s.id] || (s.k === "residue" && st.s3.found.residue)) return; const r = E.clean(st, s.id, toolFor[s.k] || "cloth"); if (r.code === "unsafe") return; did = true;
      if (r.reveal || r.code === "residue") { const a = FS.ABN[r.reveal || s.ab]; E.respond(st, r.reveal || s.ab, a.need); } });
    st.s3.found && E.abnList(st).forEach((a) => { if (st.s3.found[a] && !(st.s3.resp[a] && st.s3.resp[a].ok)) E.respond(st, a, FS.ABN[a].need); });
    if (!did && !E.cleanStatus(st).ready) { /* unsafe zones need responses first */ E.abnList(st).forEach((a) => { if (st.s3.found[a]) E.respond(st, a, FS.ABN[a].need); }); }
  }
  ok(E.cleanStatus(st).ready, "clean ready L" + level + " " + JSON.stringify(E.cleanStatus(st))); ok(st.s3.viol === 0, "no safety stops"); ok(E.complete(st, 3).ok, "complete 3");
  // stage 4
  const labels = {}; E.labelTargets(st).forEach((k, i) => { labels[k] = { text: FS.LABELS[k].text, code: String.fromCharCode(65 + i) + "-01", sym: FS.LABELS[k].sym }; });
  ok(E.submitTask(st, 1, { labels, outlines: true }).ok, "t1");
  const fl = {}; Object.keys(FS.FLOORZ).forEach((k) => fl[k] = FS.FLOORZ[k].std); ok(E.submitTask(st, 2, { floor: fl }).ok, "t2");
  const cr = {}; FS.CLEAN.forEach((r) => cr[r.id] = { role: r.role, freq: r.freq }); const r3 = E.submitTask(st, 3, { rows: cr }); ok(r3.ok, "t3 " + r3.errors);
  const ir = {}; FS.INSPECT.forEach((r) => ir[r.id] = { role: r.role, freq: r.freq }); const r4 = E.submitTask(st, 4, { rows: ir }); ok(r4.ok, "t4 " + r4.errors);
  ok(E.submitTask(st, 5, { cond: FS.CONDITION.map((c, i) => c.ok ? i : -1).filter((i) => i >= 0), photo: true }).ok, "t5");
  const er = {}; FS.ESC.forEach((r) => er[r.id] = { who: r.who, when: r.when }); ok(E.submitTask(st, 6, { esc: er }).ok, "t6");
  ok(E.submitTask(st, 7, { ret: FS.RETURN.map((c, i) => c.ok ? i : -1).filter((i) => i >= 0) }).ok, "t7");
  ok(E.consistency(st).length === 0, "consistent " + E.consistency(st)); ok(E.complete(st, 4).ok, "complete 4");
  // stage 5
  const pick = (k, q) => { const e = FS.EVENTS.find((x) => x.k === k); return e.opts[q][0]; };
  for (let i = 0; i < 8; i++) { const ev = E.nextEvent(st); ok(ev, "event " + i); E.answerEvent(st, pick(ev.k, opts.q || "best")); }
  let v = 0; while (!E.simDone(st) && v++ < 12) { E.openDev(st).forEach((d) => E.fixDeviation(st, d.id, pick(d.k, "best"))); const r = E.verify(st); if (!r.ok) break; E.openDev(st).forEach((d) => E.fixDeviation(st, d.id, pick(d.k, "best"))); }
  ok(E.simDone(st), "sim done L" + level + " verifs " + st.s5.verifs);
  E.actionList(st).forEach((a) => E.assign(st, a.id, "Area supervisor", a.crit ? "24 hours" : "1 week"));
  const ref = E.refAudit(st); const ans = {}; FS.AUDIT.forEach((q, i) => { ans[q.id] = ref[i].app ? { score: ref[i].score } : { na: true, just: "No such items in this workstation" }; });
  const au = E.submitAudit(st, ans); ok(au.ok, "audit"); 
  E.actionList(st).forEach((a) => E.assign(st, a.id, "Area supervisor", a.crit ? "24 hours" : "1 week")); st.s5.findings.forEach((f) => E.resolveFinding(st, f.id));
  const rd = E.stage5Ready(st); ok(rd.ready, "stage5 ready " + JSON.stringify(rd)); ok(E.complete(st, 5).ok, "complete 5");
  return { st, au };
}
for (const lv of [1, 2, 3]) {
  const { st, au } = play(lv); const r = E.result(st);
  console.log("L" + lv, "scores", st.scores.join(", "), "total", r.total, "pass", r.pass, "audit", au.pct, "% findings", au.findings, "items", st.order.length);
  ok(r.pass, "perfect play passes L" + lv); ok(r.total >= 95, "perfect play total >= 95 L" + lv + " got " + r.total);
  const m0 = st.snaps[0].m, m5 = st.snaps[5].m;
  console.log("  before", JSON.stringify(m0)); console.log("  after ", JSON.stringify(m5));
  ok(m5.searchSec < m0.searchSec && m5.walkM < m0.walkM && m5.unnecessary === 0 && m0.unnecessary > 0, "metrics improve L" + lv);
  ok(st.snaps.length === 6, "6 snapshots"); ok(JSON.stringify(st.snaps[0].state.items) === JSON.stringify(E.newGame(lv).items), "original unchanged L" + lv);
}
// wrong decisions are caught
{ const st = E.newGame(2); let r = E.decide(st, "torque2", "redtag"); ok(!r.ok && r.verdict === "wrong", "duplicate torque is not a duplicate"); r = E.decide(st, "unknownjar", "disposal"); ok(!r.ok, "unknown material cannot be disposed"); r = E.decide(st, "micrometer", "disposal"); ok(!r.ok, "damaged instrument not disposed"); r = E.decide(st, "micrometer", "redtag"); ok(r.ok && r.verdict === "alt", "alt accepted");
  ok(!E.complete(st, 1).ok, "cannot advance with unresolved"); }
// placement rules
{ const st = E.newGame(3); E.order = 0; st.order.forEach((id) => E.decide(st, id, E.def(id).best)); E.checkSort(st); E.complete(st, 1);
  ok(!E.place(st, "oilcan", "shelfMid").ok, "oil must be in cabinet"); ok(!E.place(st, "jack", "shelfMid").ok, "heavy item not on mid shelf"); ok(!E.place(st, "caliper", "bench").ok, "caliper not on bench"); ok(!E.place(st, "wrench13", "chem").ok, "wrench not in chem cabinet");
  ok(E.place(st, "jack", "shelfLow").ok, "jack low rack"); ok(!E.place(st, "gearbox", "bench").ok, "gearbox not on bench"); ok(E.place(st, "gearbox", "shelfLow").ok, "gearbox low rack"); ok(!E.place(st, "torque1", "rstore").ok, "daily item not 25 m away");
  for (let i = 0; i < 10; i++) E.place(st, "wrench13", "sboard"); ok(st.items.wrench13.loc === "sboard", "moves");
  ok(st.rejects >= 5, "rejections counted"); }
// stage 3 safety
{ let st = E.newGame(2); st.order.forEach((id) => E.decide(st, id, E.def(id).best)); E.complete(st, 1);
  st.order.forEach((id) => { const d = E.def(id); if (d.best === "keep" || d.best === "relocate") { if (!st.items[id].placed) E.place(st, id, Object.keys(FS.LOCS).find((k) => FS.LOCS[k].name === E.bestHome(d))); } }); E.complete(st, 2);
  let r = E.clean(st, "m2a", "cloth"); ok(r.ok, "clean machine exterior when stopped"); r = E.clean(st, "m2b", "cloth"); ok(!r.ok && r.code === "tool", "cloth smears oil"); r = E.clean(st, "m2b", "degreaser"); ok(r.ok && r.reveal === "leak", "leak revealed");
  r = E.clean(st, "m2c", "cloth"); ok(!r.ok && r.code === "unsafe", "cannot clean on unisolated unsafe machine"); ok(st.s3.viol === 1, "violation counted");
  r = E.respond(st, "leak", ["report", "tag"]); ok(!r.ok, "incomplete response rejected"); r = E.respond(st, "leak", ["report", "tag", "isolate", "maint"]); ok(r.ok, "full response"); ok(E.clean(st, "m2c", "cloth").ok, "clean after isolation"); }
// replay
{ const { st } = play(1); const re = E.replay(st, 3); ok(re.stage === 3 && re.complete[2] === false && re.complete[1] === true && re.snaps.length === 3, "replay stage 3"); ok(Object.values(re.s3.spots).every((v) => !v), "replay restores dirt"); }
// audit maths
{ const st = E.newGame(1); const ans = {}; FS.AUDIT.forEach((q) => ans[q.id] = { score: 4 }); ans.O3 = { na: true, just: "No heavy items here" }; let a = E.submitAudit(st, ans); ok(a.ok && a.max === 96 && a.sum === 96 && near(a.pct, 100), "NA adjusts the maximum");
  ans.S1 = { score: 2 }; ans.S2 = { score: 3 }; st.s5.audit = null; a = E.submitAudit(st, ans); ok(near(a.pct, 100 * (96 - 3) / 96, 0.06), "percentage " + a.pct); ans.O3 = { na: true, just: "x" }; st.s5.audit = null; a = E.submitAudit(st, ans); ok(!a.ok, "NA needs a reason"); }
// Rechecking an unchanged rejected decision must not count another mistake.
{ const st = E.newGame(3); E.decide(st, "wrench13", "redtag"); E.checkSort(st); const count = st.items.wrench13.tries; E.checkSort(st); ok(st.items.wrench13.tries === count && st.log.length === 1, "unchanged pending error counted once"); E.decide(st, "wrench13", "disposal"); E.checkSort(st); ok(st.items.wrench13.tries === count + 1, "changed wrong answer counted"); }
// Replaying a stage restores its preceding snapshot, not abandoned mistakes.
{ const { st } = play(2); st.log.push({ stage: 4, item: "later mistake" }); st.hints = 1; const re = E.replay(st, 3); ok(!re.log.some((x) => x.stage >= 3), "replay excludes abandoned future mistakes"); ok(re.hints === st.snaps[2].state.hints, "replay restores previous hint usage"); }
console.log(fails ? fails + " FAILED" : "all engine checks passed"); process.exit(fails ? 1 : 0);
