const assert=require('node:assert/strict'), HJ=require('../hj/hj-engine.js');
const sum=a=>a.reduce((x,y)=>x+y,0), entries=HJ.plans.pattern(Array(5).fill(96),['A','B','A','C','B','A'],8);
let open=[22,15,7], r=HJ.run({entries,open,wipCap:12,coFactor:.9,slows:[{s:'weld',t0:0,t1:3000,f:.6}]});
assert.equal(r.m.good,317); assert.equal(r.m.wip,12); assert.equal(r.m.good,sum(r.days.map(d=>sum(d.out))));
assert.equal(HJ.metrics(r,0).cost,0); assert(HJ.metrics(r,0).dailyOut.every(x=>x===0));
let x=HJ.run({entries,wipCap:1,shortages:[{p:'C',t0:400,t1:520}]});
assert(!x.units.some(u=>u.p===2&&u.rel>=400&&u.rel<520));
let n=0;
for(const wipCap of [1,12,100])for(const ot of [0,30,150])for(const scrap of [0,.1])for(const slowed of [false,true]){
  const rr=HJ.run({entries,open,wipCap,ot:Array(5).fill(ot),scrap,timeVar:.08,seed:5,slows:slowed?[{s:'weld',t0:0,t1:3000,f:.6}]:[],shortages:[{p:'C',t0:400,t1:520}]});
  for(const T of [0,100,450,700,1500,rr.cal.end(4),Infinity]){
    const m=HJ.metrics(rr,T);
    assert.equal(m.good+m.scrap+m.wip,m.released);
    assert.equal(m.good,sum(m.dailyOut));
    assert.equal(m.shipped+m.backlogTotal,m.demandToDate);
    assert.equal(sum(open)+m.good,m.shipped+m.fgTotal);
    assert(Object.values(m.util).every(v=>v>=0&&v<=1+1e-9));
    if(T<450)assert.equal(m.costLate,0);
    assert(Number.isFinite(m.cost)&&m.cost>=0);
    n++;
  }
}
console.log(n+' horizon/capacity/scrap/slowdown accounting scenarios passed; original unfinished and material-delay regressions passed');
