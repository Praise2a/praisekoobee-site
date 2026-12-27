/* Engine checks for the value stream map game. Run: node tests/engine.test.js */
const VM = require("../vm/vm-engine.js");
let fails = 0; function ok(c, m) { if (!c) { fails++; console.log("FAIL", m); } }
const near = (a, b, e) => Math.abs(a - b) <= (e || 1e-6);
const cur = VM.current(), A = VM.analyze(cur);
ok(near(A.takt, 54000 / 1050, 1e-9), "takt");
ok(near(A.caps[2], 54000 * 0.85 / (48 + 900 / 200), 1e-6), "weld capacity formula");
ok(A.bottleneck === 2 && A.caps[2] < VM.DEMAND, "weld is the only process short of demand");
ok(A.caps.filter((c) => c < VM.DEMAND).length === 1, "one short process");
ok(near(A.ptSec, 175), "process time 175");
ok(near(A.waitDays, 9200 / 1050, 1e-9) && near(A.ltDays, 9200 / 1050 + 175 / 54000, 1e-9), "lead time");
ok(VM.WEEK.reduce((a, b) => a + b, 0) / 5 === 1050, "weekly pattern averages 1050");
ok(VM.STOCKS.every((s) => s.qty % VM.PALLET === 0), "stock counts in whole pallets");
// current run: weld holds the plant, the customer is short, stock builds in front of weld
const r0 = VM.simulate(cur, 40);
ok(r0.tail.fill < 0.9 && r0.shortDays > 10, "current plant ships short: " + r0.tail.fill);
ok(r0.daily[39].st[2] > r0.daily[0].st[2] + 2000, "stock builds in front of weld");
ok(r0.tail.ltDays > A.ltDays, "run lead time exceeds map lead time");
// the reference design works
const f = VM.future(VM.reference()), B = VM.analyze(f), r1 = VM.simulate(f, 40);
ok(B.caps.every((c) => c >= VM.DEMAND), "reference meets demand everywhere");
ok(r1.fill > 0.999 && r1.shortDays === 0, "reference ships all with breakdowns: " + r1.fill);
ok(r1.tail.ltDays < 3 && B.ltDays < 3, "reference lead time under 3 days");
ok(VM.diagnose(f, r1).length === 0, "reference raises no flags");
// limits hold once the starting stock has drained (day 10 on): no lane or supermarket exceeds its max
r1.hourly.filter((h) => h.d >= 10).forEach((h) => { f.links.forEach((l, i) => { if (l.type !== "push" && i > 0 && h.st[i] > l.max + 5) { ok(false, "limit exceeded at " + i + ": " + h.st[i]); } }); });
// stock never negative
[r0, r1].forEach((r) => r.hourly.forEach((h) => h.st.forEach((q) => ok(q >= -1e-6, "negative stock"))));
// traps
function run(mut) { const c = VM.reference(); mut(c); const s = VM.future(c); return { s, r: VM.simulate(s, 40), d: VM.diagnose(s, VM.simulate(s, 40)) }; }
let t = run((c) => { c.pace = null; });
ok(t.r.tail.ltDays > 8 && t.d.some((m) => /schedule/.test(m.t)), "lanes with the weekly schedule still running are flagged and pile up");
t = run((c) => { c.imp.smed_weld = false; }); ok(t.r.tail.fill < 0.85, "no weld quick changeover: plant short");
t = run((c) => { c.imp.smed_coat = false; }); ok(t.r.tail.fill < 0.9, "no colour changeover: plant short");
t = run((c) => { c.imp.tpm_weld = false; }); ok(t.r.tail.fill < 0.97, "no fixture care: short");
t = run((c) => { c.pitch = 20; c.imp.smed_assy = false; }); ok(t.r.tail.fill < 0.95, "pitch 20 without assembly quick changeover: short");
t = run((c) => { c.pace = 2; }); ok(t.d.some((m) => /pacemaker/.test(m.t)), "supermarket downstream of the pacemaker is flagged");
t = run((c) => { c.imp.weld2 = true; c.imp.std_weld = c.imp.tpm_weld = c.imp.smed_weld = false; }); ok(t.s.procs[2].ops === 5, "second fixture adds operators");
t = run((c) => { c.sup.ca = false; c.flow.ca = true; }); ok(t.s.links[4].type === "fifo" && t.r.tail.fill > 0.999 && Math.abs(t.r.tail.ltDays - r1.tail.ltDays) < 0.05, "a lane into the pacemaker still works as a limit");
ok(t.d.length === 1 && t.d[0].k === "warn" && /supermarket/.test(t.d[0].t), "a lane into the pacemaker gets a trade-off note, not an error");
ok(f.links[4].type === "super", "reference puts a supermarket between coat and assembly");
// determinism
ok(JSON.stringify(VM.simulate(f, 10).daily) === JSON.stringify(VM.simulate(f, 10).daily), "deterministic");
// every choice combination runs: sample 2,000 and check nothing blows up
let n = 0, bad = 0;
const fgs = ["super", "direct", "push"], paces = [null, 0, 1, 2, 3, 4];
for (const fg of fgs) for (const pace of paces) for (let m = 0; m < 128; m++) {
  const c = VM.noChoices(); c.fg = fg; c.pace = pace; c.flow = { cb: !!(m & 1), bw: !!(m & 2), ca: !!(m & 4) }; c.sup = { wc: !!(m & 8), raw: !!(m & 16) }; c.level = !!(m & 32); c.pitch = c.level ? (m & 64 ? 20 : 50) : 100;
  c.imp = { smed_cb: !!(m & 3), smed_weld: !!(m & 5), smed_coat: !!(m & 9), smed_assy: !!(m & 17), std_weld: !!(m & 33), tpm_weld: !!(m & 65), weld2: m % 7 === 0 };
  const s = VM.future(c), r = VM.simulate(s, 12); n++;
  if (!isFinite(r.fill) || r.fill < 0 || r.fill > 1.0001 || r.hourly.some((h) => h.st.some((q) => !isFinite(q) || q < -1e-6))) bad++;
  VM.analyze(s); VM.diagnose(s, r);
}
ok(bad === 0, bad + " of " + n + " combinations gave an invalid run");
{ // shipment frequency: trucks every N days carry what was ordered; the plant must hold that much finished stock
  const f = VM.future(VM.reference());
  ok(near(VM.simulate(f, 40, { disrupt: true }).tail.fill, 1, 1e-9), "reference ships everything with a daily truck");
  const f5 = VM.future(VM.reference()); f5.shipEvery = 5; f5.links[5] = { type: "super", max: 5600 }; f5.stocks[5] = 5600;
  const r5 = VM.simulate(f5, 40, { disrupt: false }); ok(r5.tail.fill > 0.9 && isFinite(r5.tail.fill), "a weekly truck with a big enough stock point still ships: " + r5.tail.fill);
  const f5s = VM.future(VM.reference()); f5s.shipEvery = 5; ok(VM.diagnose(f5s, VM.simulate(f5s, 40, { disrupt: true })).some((m) => /Trucks leave every 5 days/.test(m.t)), "small stock point flagged for weekly trucks");
}
{ // For sparse scheduled shipments, distinguish no orders due from a missed shipment.
  const f = VM.current(); f.shipEvery = 60;
  const r = VM.simulate(f, 40, {disrupt:false});
  ok(r.tail.fill === null, "no scheduled truck in the tail means no on-time rate");
  ok(r.daily.slice(1).every(d => d.dem === 0 && d.onTime === 0), "non-delivery days have zero due and zero on-time deliveries");
  const a = VM.future(VM.reference()); a.shipEvery = 3; a.links[5].max = 1500;
  const q = VM.simulate(a, 40);
  ok(q.daily.every(d => d.onTime <= d.dem + 1e-6), "catch-up shipments do not count as on-time");
  ok(q.tail.fill >= 0 && q.tail.fill <= 1, "tail on-time percentage is bounded");
}
console.log(n + " design combinations run; " + (fails ? fails + " checks failed" : "all checks passed"));
process.exit(fails ? 1 : 0);
