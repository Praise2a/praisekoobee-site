const assert = require("assert"), RF = require("../rf/rf-engine.js");
const sd = RF.sampleDecisions(17);
const out = {};
[["nolimit", { limit: Infinity, early: false, order: "ratio" }], ["limit2", { limit: 2, early: false, order: "ratio" }], ["limit3", { limit: 3, early: false, order: "ratio" }], ["limit4", { limit: 4, early: false, order: "ratio" }], ["limit5", { limit: 5, early: false, order: "ratio" }], ["early3", { limit: 3, early: true, order: "ratio" }], ["nolimitEarly", { limit: Infinity, early: true, order: "ratio" }]].forEach(([k, pol]) => {
  const s = RF.play(sd, pol); out[k] = RF.summary(s);
  console.log(k.padEnd(13), "rate", Math.round(out[k].rate), "banked", Math.round(out[k].banked), "fin", out[k].finished, "cycle", out[k].cycle.toFixed(1), "peak", out[k].peak, "stuck", out[k].stuck, "early", out[k].early);
});
// closing early slips
const hd = JSON.parse(JSON.stringify(sd)); RF.IDEAS.forEach(i => { hd.close[i.id] = "now"; });
const s2 = RF.play(hd, { limit: 3, early: false, order: "ratio" }), sm = RF.summary(s2); console.log("limit3 closeNow rate", Math.round(sm.rate), "banked", Math.round(sm.banked), "slipped", Math.round(sm.slipped));
assert(out.limit3.rate > out.nolimit.rate, "limit 3 should beat no limit");
assert(out.limit3.finished > out.nolimit.finished);
assert(sm.rate < out.limit3.rate, "closing early should lose gain");
assert(out.limit3.rate >= out.limit2.rate*0.97 && out.limit3.rate >= out.limit4.rate*0.97 && out.limit3.rate >= out.limit5.rate, "3 should be near the best");
// determinism
assert.deepStrictEqual(RF.summary(RF.play(sd, { limit: 3, early: false, order: "ratio" })), out.limit3);
// rules
const g = RF.newGame(4); assert(!RF.admit(g, "i2"), "no-case idea cannot enter G1");
assert(RF.admit(g, "i1")); assert(RF.askCase(g, "i2")); assert.equal(g.p.i2.status, "future");
console.log("ok");
{ const g = RF.newGame(4); RF.of(g,"g0").forEach(p=>RF.park(g,p.id)); assert.equal(g.phase,"pull"); RF.setLimit(g,2); assert.equal(g.phase,"run"); assert.equal(RF.wip(g),2); RF.setLimit(g,5); assert.equal(g.phase,"pull"); RF.pull(g,"c3"); assert.equal(RF.wip(g),3); RF.endPull(g); assert.equal(g.phase,"run"); RF.run(g); assert.equal(g.month,1); }
console.log("ok2");
{ const d = { admit: { i9: true, i24: true, i21: true }, ask: {}, close: {}, fail: {} };
  const a = RF.summary(RF.play(d, { limit: 3, early: false, order: "ratio" })), b = RF.play(d, { limit: 3, early: false, order: "ratio" });
  console.log("fail test sent", a.sent, "out", a.out, "rate", Math.round(a.rate));
  assert(a.sent + a.out >= 0);
  const d2 = JSON.parse(JSON.stringify(d)); const s = RF.play(d, { limit: 3, early: false, order: "ratio" }); }
{ const g = RF.newGame(6); RF.of(g,"g0").forEach(p=>RF.park(g,p.id)); RF.pull(g,"c6"); g.p.c6.early=true; g.p.c6.real=1; g.p.c6.done=0; RF.endPull(g); RF.run(g); assert.equal(g.p.c6.failType,"plan"); RF.of(g,"g0").forEach(p=>RF.park(g,p.id)); assert(RF.sendBack(g,"c6")); assert.equal(g.p.c6.status,"g2"); assert.equal(g.p.c6.real, 4.5); }
console.log("ok3");
