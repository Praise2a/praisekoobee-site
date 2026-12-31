import assert from 'node:assert/strict';
import * as k from '../engine.mjs';
const targets=[
 {capacity:6,cards:[6,5],withdraw:[4,3],interval:2,routeCapacity:4},
 {capacity:6,cards:[6,7],withdraw:[5,9],interval:2,routeCapacity:4},
 {capacity:8,cards:[6,5],withdraw:[7,3],interval:2,routeCapacity:4},
 {capacity:10,cards:[6,5],withdraw:[7,7],interval:2,routeCapacity:4}
];
assert.equal(k.recommendation(7,3,.2,6),5);
assert.equal(k.recommendation(5,3,.2,6),3);
assert.throws(()=>k.recommendation(7,3,.2,0));
let cases=0,steps=0;
for(let mission of k.MISSIONS){
 for(let capacity of [4,6,8,10])for(let interval of [1,2,4])for(let mode of ['pull','push'])for(let cards of [[1,1],[5,3],[24,24]])for(let withdraw of [[1,1],[4,5]])for(let routeCapacity of [1,4])for(let fastSupplier of [false,true]){
  let p={capacity,interval,mode,cards,withdraw,routeCapacity,fastSupplier},s=k.makeState(mission,p);
  let p1=k.demandPlan(mission);assert.deepEqual(p1,k.demandPlan(mission));
  while(!s.complete){const t=s.t+1;k.step(s,{extra:t%7===0,expedite:t%9===0});k.validate(s);steps++}
  let a=k.stats(s);assert.equal(a.demand,a.served+a.lost);assert.ok(a.service>=0&&a.service<=1&&a.score>=0&&a.score<=100);
  assert.ok(a.extra<=4&&a.expedites<=3);
  assert.ok(Math.abs(a.cost-(a.holding+a.routeCost+a.lostCost+a.premium+a.emergency))<.0001);
  assert.equal(a.lostCost,a.lost*8);assert.equal(a.emergency,a.extra*18+a.expedites*25);cases++;
 }
}
for(let [i,m] of k.MISSIONS.entries()){
 let a=k.run(m,targets[i]),b=k.run(m,{...targets[i],mode:'push'});assert.deepEqual(a.demand,b.demand);assert.ok(k.stats(a).passed,m.id);
 assert.deepEqual(k.stats(a),k.stats(k.run(m,targets[i])));assert.ok(a.skus.every(x=>x.produced%a.config.capacity===0));
 let s=k.makeState(m,targets[i]);k.step(s,{expedite:true});assert.equal(s.expedites,0);assert.equal(s.costEmergency,0);
 console.log(m.id,'pull',JSON.stringify(k.stats(a)),'push',JSON.stringify(k.stats(b)));
}
let b=k.run(k.MISSIONS[0],targets[0]);assert.equal(k.stats(b).served,296);assert.equal(k.stats(b).lost,2);assert.equal(k.stats(b).cost.toFixed(2),'222.01');assert.equal(k.stats(b).end,58);
console.log('PASS',cases,'configurations;',steps,'hourly conservation/card/financial checks; all four mission targets reachable; exact deterministic reference, emergency limits, no phantom stock.');
