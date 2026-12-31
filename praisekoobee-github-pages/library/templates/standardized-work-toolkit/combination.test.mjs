import assert from 'node:assert/strict';
import {calculateCombination as calc,sheet} from './combination.mjs';
const row=(manual,auto=0,walk=0,waitForAuto=false,machine='',wait=0)=>({id:Math.random().toString(),name:'Operation',machine,manual,auto,walk,wait,waitForAuto});
const state=(rows,shiftMinutes=450,demand=600)=>({meta:{shiftMinutes,demand,process:'Test'},rows});
const s=state([row(4),row(10,0,2),row(3,6,2,true,'Press'),row(10),row(3,0,3)]);
let r=calc(s);
assert.equal(r.manual,30);assert.equal(r.automatic,6);assert.equal(r.walk,7);assert.equal(r.wait,6);assert.equal(r.cycle,43);assert.equal(r.takt,45);assert.equal(r.margin,2);
s.rows[2].waitForAuto=false;r=calc(s);assert.equal(r.wait,0);assert.equal(r.cycle,37);assert.equal(r.margin,8);
r=calc(state([row(1,10,1,false,'A'),row(2,1,3,false,'a')]));
assert.equal(r.machineWait,9);assert.equal(r.tailWait,0);assert.equal(r.cycle,16);assert.equal(r.steps[1].manualStart,11);
r=calc(state([row(5,20,3,false,'A'),row(4,10,0,false,'B')]));
assert.equal(r.cycle,25);assert.equal(r.operatorEnd,12);assert.equal(r.tailWait,13);assert.equal(r.automatic,30);assert.equal(r.wait,13);
r=calc(state([row(1,0,2,false,'A',4),row(1,3,2,true,'a',5)]));
assert.equal(r.cycle,18);assert.equal(r.wait,12);assert.equal(r.explicitWait,9);assert.equal(r.lockedWait,3);
r=calc(state([row(1,5,0,false),row(1,2,0,false)]));assert.equal(r.cycle,6);assert.equal(r.machineWait,0);
assert.equal(calc(state([],0,0)).takt,null);assert.equal(calc(state([],0,0)).cycle,0);assert.equal(calc(state([row(-3,Infinity,NaN)],0,2)).cycle,0);
assert.ok(sheet(s).some(row=>row[0]==='Cycle (s)'));
for(let seed=0;seed<150;seed++){
 let z=seed+1;
 const rand=()=>((z=(1664525*z+1013904223)>>>0)/2**32);
 const rows=Array.from({length:1+Math.floor(rand()*20)},()=>row(Math.floor(rand()*18),Math.floor(rand()*25),Math.floor(rand()*6),rand()<.3,['A','B',''][Math.floor(rand()*3)],Math.floor(rand()*3)));
 r=calc(state(rows));
 assert.ok(Math.abs(r.cycle-r.manual-r.walk-r.wait)<1e-8);
 assert.ok(r.cycle>=Math.max(0,...r.steps.map(s=>s.autoEnd||0)));
 const machines={};
 r.steps.filter(s=>s.index!==null&&s.machine).forEach(s=>{
  if(machines[s.machine])assert.ok(s.manualStart>=machines[s.machine]-1e-8);
  machines[s.machine]=s.autoEnd;
 });
}
console.log('PASS SWCT: screenshot reference (43s cycle, 45s takt); overlapped auto; repeated resources; cycle completion; wait split; empty/invalid input; 150 deterministic schedules.');
