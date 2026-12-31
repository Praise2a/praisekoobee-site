import assert from 'node:assert/strict';
import {TASKS,MISSIONS,baselinePlan,validatePlan,schedule,simulate,observation,takt,score,cost} from '../engine.mjs';
const validPlans=[];
for(const m of MISSIONS){
 for(const p of [2,3])for(let a=1;a<9;a++)for(let b=a+1;b<=9;b++){
  if(p===2&&b!==9||p===3&&b>=9)continue;
  for(let k=0;k<8;k++)for(const labelAfter of [false,true])for(const buffer of [0,1,2]){
   const plan={...baselinePlan(),people:p,assignment:TASKS.map((x,i)=>i<a?1:i<b?2:3),pointUse:!!(k&1),fixture:!!(k&2),visual:!!(k&4),buffer,labelAfter,trained:true};
   if(validatePlan(plan,m).length)continue;
   validPlans.push(plan);
   const sc=schedule(plan,m),mach=sc.find(x=>x.segments.some(s=>s.kind==='auto'));
   const auto=mach.segments.find(s=>s.kind==='auto'),unload=mach.segments.find(s=>s.id==='g'&&s.kind==='manual');
   assert.ok(Math.abs(auto.to-auto.from-18)<1e-9);
   assert.ok(unload.from>=auto.to-1e-9);
   for(const x of sc)assert.ok(Math.abs(x.cycle-x.manual-x.walk-x.wait)<1e-8);
   for(const revised of [false,true]){
    const r=simulate(plan,m,revised);
    assert.equal(r.errors.length,0);assert.equal(r.started,r.good+r.reject+r.wip);
    assert.ok(r.good<=r.demand);assert.ok(r.peak<=plan.people+plan.buffer*(plan.people-1));
    assert.ok(r.averageWip<=r.peak+1e-9&&r.averageWip>=0);
    assert.ok(r.fpY>=0&&r.fpY<=1&&r.service>=0&&r.service<=1);
    assert.ok(Number.isFinite(r.cv)&&r.cv>=0);
    assert.ok(r.cycle>=Math.max(...sc.map(x=>x.manual+x.walk))-1e-8);
    assert.equal(r.predictedCapacity,Math.floor(m.time/r.cycle));assert.ok(score(r,plan,m)>=0&&score(r,plan,m)<=100)
   }
  }
 }
 assert.ok(observation(m,0).every(x=>x.manual>0&&x.walk>0&&x.auto>=0));assert.notDeepEqual(observation(m,0),observation(m,1));
 assert.equal(takt(m),m.time/m.demand);
}
const p={...baselinePlan(),people:3,assignment:[1,1,1,1,2,2,2,3,3],pointUse:true,visual:true,trained:true};
const m=MISSIONS[0],r=simulate(p,m),base=simulate(baselinePlan(),m),surge=simulate(p,m,true);
assert.equal(base.good,67);assert.equal(base.reject,3);assert.equal(base.cycle,50);
assert.equal(r.good,90);assert.equal(r.reject,2);assert.equal(r.cycle,38);assert.equal(score(r,p,m),95);assert.equal(surge.good,91);
assert.deepEqual(r,simulate(p,m));assert.equal(score(r,{...p,trained:false},m),0);assert.equal(score(r,p,m,3),0);
assert.ok(validatePlan({...p,assignment:[1,1,1,1,2,2,3,3,3]},m).some(x=>x.includes('guarded')));
assert.ok(validatePlan({...p,fixture:true},m).some(x=>x.includes('credits')));
assert.ok(validatePlan({...p,assignment:[1,1,3,1,2,2,2,3,3]},m).length);
assert.ok(r.cv<base.cv,'TWI reduces human-work variability in the deterministic reference case');
console.log('PASS', validPlans.length,'valid plan configurations × 2 demand scenarios, mass balance, WIP, machine wait, deterministic scoring, unsafe split and budget rejection');
