import assert from 'node:assert/strict'
import {create,step,inspect,health,request,action,fault,open} from '../engine.mjs'
import {assetMaster,saveMaster,deterioration,deteriorationFactors,idleDeterioration,restorationEffect,failureHazard,configureStrategy,strategyDue,lifeCycle,strategies} from '../asset-core.mjs'
const close=(actual,expected,tol=1e-10)=>assert.ok(Math.abs(actual-expected)<tol,actual+' vs '+expected)
const rows=[]
const fresh=()=>{const s=create('2026-01-05',247);for(const a of s.assets){a.wear=[20,20,20,20,20];a.age=200;delete a.dueAt;a.interval=5000;a.life=200}return s}
const configure=(s,patch,id=3)=>{const a=s.assets[id];assert.equal(saveMaster(s,id,{...assetMaster(s,a),...patch}),'');return a}
function one(patch={},speed=100,j=0){
 const s=fresh(),a=configure(s,patch),initial=a.wear[j];s.load=speed;step(s)
 assert.equal(a.hours,1);return {wear:a.wear[j]-initial,cycles:a.cycles,age:a.physicalAgeYears,reading:inspect(s,a),hazard:failureHazard(a)}
}
const baseline=one(),report=(key,lo,hi,unit)=>{assert.ok(hi>lo,key+' direction '+lo+' -> '+hi);rows.push({key,lo,hi,unit})}
const hours=fresh(),hoursA=configure(hours,{});step(hours);const after1=hoursA.wear[0]-20;for(let n=1;n<10;n++)step(hours);report('Operating hours',after1,hoursA.wear[0]-20,'wear points');assert.equal(hoursA.hours,10)
report('Installed calendar age',one({installed:'2025-01-05'}).wear,one({installed:'2006-01-05'}).wear,'wear pt/h')
report('Mechanical loading independent of speed',one({mechanicalLoad:70}).wear,one({mechanicalLoad:130}).wear,'wear pt/h');assert.equal(one({mechanicalLoad:70}).cycles,one({mechanicalLoad:130}).cycles)
report('Production speed',one({},60).wear,baseline.wear,'wear pt/h');assert.equal(one({},60).cycles,36)
for(const [key,patch,j] of [['Lubrication',{lubrication:35},0],['Contamination',{dust:3},0],['Temperature',{temperature:60},0],['Moisture',{moisture:95},3],['Misalignment',{alignment:35},4],['Workmanship',{maintenance:30},0],['Installation/operator practice',{installation:45,operator:45},0]]){
 report(key,one({},100,j).wear,one(patch,100,j).wear,'wear pt/h')
}
const idle=(patch)=>{const s=fresh(),a=configure(s,patch);s.enterprise.calendar.outageUntil=2;step(s);assert.equal(a.hours,0);assert.equal(a.cycles??0,0);assert.equal(a.calendarHours,1);return a.wear[3]-20}
report('Calendar environmental aging without production',idle({}),idle({temperature:55,moisture:95,dust:3}),'wear pt/calendar h')
assert.ok(one({temperature:60}).reading[1]>baseline.reading[1]);assert.ok(one({dust:3}).reading[3]>baseline.reading[3])
const service=(type,skill=3,workmanship=95,drawSeed=247,{lot=null}={})=>{
 const s=fresh(),a=configure(s,{maintenance:workmanship});a.wear=[70,60,50,55,45];a.age=600;a.componentAges=[600,500,400,300,200];if(lot)s.lots=[{part:0,v:lot.v,left:1,po:lot.po,at:0}]
 const o=request(s,3);o.serviceType=type;o.approval='Approved';s.staff[0].skill=skill;s.staff[0].overtimeUntil=48
 assert.equal(action(s,o,0,0),'');assert.equal(action(s,o,0,0,true),'');assert.equal(action(s,o),'')
 for(let n=0;n<o.duration;n++)step(s)
 assert.equal(o.state,4);const before=a.wear.slice(),ageBefore=a.componentAges.slice(),physical=a.physicalAgeYears
 s.seed=drawSeed;assert.equal(action(s,o,0,0,true),'');assert.equal(o.state,5)
 return {s,a,o,before,ageBefore,physical,health:health(a),maximumWear:Math.max(...a.wear)}
}
const minor=service('minor'),overhaul=service('overhaul'),replacement=service('equipment'),component=service('replace')
report('Minor repair remaining wear vs prior',minor.maximumWear,Math.max(...minor.before),'wear points')
report('Overhaul vs minor remaining wear',overhaul.maximumWear,minor.maximumWear,'wear points')
assert.equal(replacement.maximumWear,0);assert.equal(replacement.a.physicalAgeYears,0);assert.deepEqual(replacement.a.componentAges,[0,0,0,0,0]);assert.equal(replacement.a.hours,0);assert.equal(replacement.a.master.previousInstallations.length,1)
assert.equal(component.a.componentAges[0],0);assert.equal(component.a.componentAges[1],component.ageBefore[1]);assert.equal(component.a.physicalAgeYears,component.physical)
assert.ok(minor.a.componentAges[0]>0&&minor.a.componentAges[0]<minor.ageBefore[0]);assert.equal(minor.a.componentAges[1],minor.ageBefore[1]);assert.equal(minor.a.age,0)
rows.push({key:'Complete equipment replacement',lo:replacement.maximumWear,hi:overhaul.maximumWear,unit:'wear points'})
const lowSkill=service('minor',1),lowWorkmanship=service('minor',3,20)
report('Technician competency restoration',minor.maximumWear,lowSkill.maximumWear,'remaining wear')
report('Maintenance workmanship restoration',minor.maximumWear,lowWorkmanship.maximumWear,'remaining wear')
assert.ok(lowSkill.o.duration>minor.o.duration);assert.ok(lowSkill.o.effect.inducedRisk>minor.o.effect.inducedRisk);assert.ok(lowWorkmanship.o.effect.inducedRisk>minor.o.effect.inducedRisk)
const poor=service('replace',3,95,247,{lot:{v:1,po:9}}),premium=service('replace',3,95,247,{lot:{v:2,po:10}})
close(poor.a.quality[0],.81);close(premium.a.quality[0],1.08)
report('Installed replacement component quality',deterioration(premium.a,0,100,.5),deterioration(poor.a,0,100,.5),'matched wear pt/h')
const inspection=service('inspect');assert.deepEqual(inspection.a.wear,inspection.before);assert.deepEqual(inspection.a.componentAges,inspection.ageBefore);assert.equal(inspection.a.age,0)
// Find a deterministic seeded quality draw below the low-skill poor-workmanship probability.
let seed=0;while(((Math.imul(seed,1664525)+1013904223)>>>0)/4294967296>=.01)seed++
const defect=service('minor',1,20,seed);assert.ok(defect.o.induced);assert.equal(defect.a.inducedDefect.remaining,12);const start=defect.a.hours
// Wear progression itself may trigger an earlier independent failure; this matched
// reproduction keeps all other equipment healthy, with stochastic hazard negligible.
defect.a.trainingHazard={shape:1,scale:1e15}
for(let n=0;n<12;n++)step(defect.s)
assert.equal(defect.a.hours-start,12);assert.ok(defect.a.stop);assert.equal(defect.a.maintenanceInducedFailures.length,1);assert.equal(open(defect.s,3).inducedFailureSource,defect.o.id)
rows.push({key:'Maintenance-induced failure',lo:0,hi:defect.a.maintenanceInducedFailures.length,unit:'events'})
const redundant=fresh(),not=fresh();redundant.assets[9].standbyInstalled=true;fault(redundant,redundant.assets[9]);fault(not,not.assets[9]);step(redundant);step(not)
assert.equal(redundant.assets[9].hours,0);assert.equal(redundant.assets[9].standbyHours,1);assert.equal(redundant.down,0);assert.equal(not.down,1)
rows.push({key:'Redundancy',lo:redundant.down,hi:not.down,unit:'lost line-hours'});redundant.h=redundant.assets[9].standbyUntil;step(redundant);assert.ok(redundant.down>0)
const plan=fresh(),z=plan.assets[3];assert.equal(configureStrategy(plan,z,{policy:6,interval:2,basis:1,threshold:30,lead:10,service:'minor'}),'');step(plan);assert.equal(strategyDue(z),false);step(plan);assert.equal(strategyDue(z),true);const po=request(plan,3);assert.equal(po.serviceType,'minor');assert.equal(po.i,z.i)
// Every implemented policy: explicit trigger/non-trigger or breakdown-only route.
// Actual WO scope is checked from the same plant state, not a separate demo engine.
for(let policy=0;policy<strategies.length;policy++){
 const q=fresh(),x=q.assets[3];const basis=[5,10,11,15].includes(policy)?0:1
 assert.equal(configureStrategy(q,x,{policy,interval:20,basis,threshold:32,lead:72,service:strategies[policy].task}),'')
 assert.equal(strategyDue(x),false,strategies[policy].name+' initially')
 if([2,3].includes(policy)){x.wear[0]=95;assert.equal(strategyDue(x),false);fault(q,x);assert.equal(open(q,3).kind,'Repair');continue}
 if(policy===1)x.wear[0]=75
 else if(policy===4)x.conditionAlert=true
 else if(policy===7){x.wear[0]=65;x.readings=[[0,0,0,0,70],[10,0,0,0,65]]}
 else if(policy===13)x.fail=2
 else if(policy===14){x.hours=20;assert.equal(strategyDue(x),false);x.opportunity=true}
 else if(basis===0)x.calendarHours=20
 else x.hours=20
 assert.equal(strategyDue(x),true,strategies[policy].name+' trigger')
 assert.equal(request(q,3).serviceType,strategies[policy].task)
}
const budget=fresh(),bo=request(budget,3);assert.equal(action(budget,bo,0,0),'');assert.equal(action(budget,bo,0,0,true),'');budget.budget=0;const stock=budget.stock.slice();assert.match(action(budget,bo),/budget/);assert.deepEqual(budget.stock,stock)
const lc=fresh();lc.assets[3].down=10;lc.nominalRate=2.5;assert.equal(lifeCycle(lc,lc.assets[3]).loss,3000)
console.log(JSON.stringify({seed:247,inducedSeed:seed,rows},null,2))
