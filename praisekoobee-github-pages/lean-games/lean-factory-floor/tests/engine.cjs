const assert = require('node:assert/strict');
require('../lf/lf-engine.js');
const P = LF.params;
for (let mask = 0; mask < 16; mask++) {
  const cfg = {balance: !!(mask&1), pull: !!(mask&2), pou: !!(mask&4), jidoka: !!(mask&8)};
  for (let seed = 1; seed <= 10; seed++) {
    const s = LF.create(cfg, seed);
    for(let i = 0; i < P.shiftSeconds; i+= 137) {
      s.run(137);
      const m = s.metrics();
      assert.equal(m.orders, Math.floor(s.t/P.takt));
      assert.equal(m.orders, m.filled+m.missed);
      assert.equal(m.produced,m.goodFirstPass+m.escaped);
      assert.equal(s.nextId-1,m.produced+m.wip);
      assert.equal(P.startFG+m.produced, m.filled+m.stock+s.rework.length);
      assert.equal(s.st.reduce((sum, st)=>sum+st.busy+st.starved+st.blocked,0),5*s.t);
      for(const st of s.st) assert.equal(st.busy+st.starved+st.blocked,s.t);
      assert(s.q.every(q => q.length <= (cfg.pull ? P.pullCap:P.pushCap)));
      if(cfg.pull) assert(s.endBuf.length<=P.pullCap);
      const unfinished=s.st.flatMap(st=>st.unit?[st.unit]:[]).concat(s.q.flat()).reduce((sum,u)=>sum+s.t-u.start,0);
      assert.equal(s.wipSeconds,s.leadTotal+unfinished);
      assert(m.onTime>=0&&m.onTime<=1&&m.fpy>=0&&m.fpy<=1);
    }
    const m=s.metrics();
    assert(m.done);
    s.step(); assert.equal(s.t,P.shiftSeconds);
    assert.deepEqual(LF.create(cfg,seed).metrics().t,0);
    assert.equal(LF.runShift(cfg,seed).filled,m.filled);
  }
}
const seeds=Array.from({length:10},(_,i)=>i+1);
const base=LF.averageShift({},seeds), all=LF.averageShift({balance:true,pull:true,pou:true,jidoka:true},seeds);
assert(all.onTime>base.onTime && all.fpy>base.fpy && all.avgLeadTime<base.avgLeadTime);
console.log('PASS: 16 setups × 10 seeds, shift limits, conservation, time accounting, WIP area, card capacity, repeatable replay and expected lean improvements');
