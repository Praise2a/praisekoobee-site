const J=require('../jg/jg-engine.js'), assert=require('node:assert/strict');
const ch=J.best()[0], good=J.resolve(0,ch), fail=J.resolve(0,{...ch,restart:1});
assert.equal(good.escaped,0);
assert.equal(fail.held,good.held);
assert.ok(Math.abs(fail.escaped-fail.defRestart)<1e-8);
const t=J.timeline({n:1,verify:false,stop:'station'},true), e=t.ev[0];
assert.equal(e.secondDownStart,e.extraStart+5);
assert.equal(e.secondDownEnd-e.secondDownStart,10);
const start=J.at(t,e.extraStart), end=J.at(t,e.secondDownStart);
assert.equal(start.down,end.down);
assert.ok(end.bad>start.bad);
let last=J.at(t,0);
for(let m=0;m<=480;m+=.1){const r=J.at(t,m);assert.ok(r.lost>=last.lost-1e-8); assert.ok(r.made>=last.made-1e-8);last=r;}
console.log('PASS containment before restart, restart failure timeline and monotonic buffer loss');
for(const jd of [true,false]) for(let n=1;n<=6;n++) for(const verify of [true,false]) for(const stop of ['station','plant','none']) {
 const tl=J.timeline({n,verify,stop,resp:10,contain:false,prevent:false},jd);
 let last=J.at(tl,0);
 for(let m=1;m<=480;m++){const r=J.at(tl,m); assert.ok(r.bad<=r.made+1e-8); assert.ok(r.escaped<=r.bad+1e-8);assert.ok(r.down<=m+1e-8);assert.ok(r.lost>=last.lost-1e-8);assert.ok(r.made>=last.made-1e-8);last=r;}
}
console.log('PASS distinct defective bottles and nonduplicated line stops in overlapping incident schedules');
