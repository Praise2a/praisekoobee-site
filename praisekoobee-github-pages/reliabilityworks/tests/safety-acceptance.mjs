import assert from 'node:assert/strict'
import {create,request,action,step} from '../engine.mjs?v=rw6'
import {riskBook,permitTypes,permitChecklist,declareHazards,approvePermit,handback,setSafetyStrict,raiseSafetyHold,releaseSafetyHold,safetyLineHeld,recordSafetyIncident,closeSafetyIncident} from '../risk-system.mjs?v=rw6'
import {scorecard,configureChallenge,challengeProgress,promotionRequirements,ensureManagement} from '../management.mjs?v=rw6'
import {periodMaintenance} from '../maintenance-period.mjs?v=rw6'
import {fault,log,health,kpi} from '../engine.mjs?v=rw6'
const evidence='Independent simulated assessment evidence; no site authorization.',six=Array(6).fill(true),four=Array(4).fill(true)
let rejectionTests=0
for(let type=0;type<permitTypes.length;type++){
 const s=create(),o=request(s,3)
 assert.equal(action(s,o,0,0),'');assert.equal(o.state,1)
 assert.equal(declareHazards(s,o.id,[type],evidence),'')
 assert.equal(setSafetyStrict(s,false),'')
 const stock=s.stock.slice(),cost=s.cost.slice()
 assert.match(action(s,o,0,0,true),/document/i);rejectionTests++
 assert.equal(o.state,1);assert.deepEqual(s.stock,stock);assert.deepEqual(s.cost,cost)
 const review={wo:o.id,type,owner:0,jsa:evidence,hazards:evidence,checks:six}
 assert.match(approvePermit(s,{...review,type:(type+1)%9}),/unrelated/);rejectionTests++
 assert.match(approvePermit(s,{...review,jsa:''}),/JSA/);rejectionTests++
 for(let j=0;j<six.length;j++){
  const missing=six.slice();missing[j]=false
  assert.match(approvePermit(s,{...review,checks:missing}),/checkpoints/);rejectionTests++
 }
 assert.equal(approvePermit(s,review),'')
 assert.match(action(s,o,0,0,false),/clearance/);rejectionTests++
 assert.equal(action(s,o,0,0,true),'')
 const clearance=o.clearance;delete o.clearance
 assert.match(action(s,o),/clearance/);rejectionTests++;o.clearance=clearance
 assert.equal(action(s,o),'')
 for(let h=0;h<o.duration;h++)step(s)
 assert.equal(o.state,4)
 assert.match(action(s,o,0,0,true),/handback/);rejectionTests++
 for(let j=0;j<four.length;j++){const missing=four.slice();missing[j]=false;assert.match(handback(s,1,missing,evidence),/confirm/);rejectionTests++}
 assert.equal(handback(s,1,four,evidence),'')
 assert.match(action(s,o,0,0,false),/verification/);rejectionTests++
 assert.equal(action(s,o,0,0,true),'')
 assert.equal(o.state,5)
}
const s=create(),o=request(s,3)
assert.equal(action(s,o,0,0),'');assert.equal(declareHazards(s,o.id,[1,2,3,4,5,6,7,0],evidence),'')
const multi={wo:o.id,type:1,extraTypes:[0,2,3,4,5,6,7],owner:0,jsa:evidence,hazards:evidence,checks:Array(13).fill(true)}
assert.match(approvePermit(s,{...multi,extraTypes:[0,2,3,4,5,6],checks:Array(12).fill(true)}),/unrelated/);rejectionTests++
assert.equal(approvePermit(s,multi),'')
assert.equal(action(s,o,0,0,true),'')
assert.equal(declareHazards(s,o.id,[8],evidence),'')
assert.equal(o.state,1);assert.match(action(s,o,0,0,true),/missing|approved/);rejectionTests++
assert.equal(approvePermit(s,{...multi,extraTypes:[...multi.extraTypes,8],checks:Array(14).fill(true)}),'')
assert.equal(action(s,o,0,0,true),'')
assert.equal(action(s,o),'')
const end=o.end,hours=s.assets[o.i].hours
assert.equal(raiseSafetyHold(s,o.i,0,evidence),'')
assert.equal(safetyLineHeld(s,1),true)
step(s);step(s)
assert.equal(s.assets[o.i].hours,hours);assert.equal(o.state,3);assert.equal(o.end,end+2);assert.equal(o.pausedHours,2);assert.deepEqual(o.workPauses,[[0,1],[1,2]])
assert.equal(periodMaintenance(s,0,2).plannedLabor,0)
assert.match(releaseSafetyHold(s,1,0,[true,false,true],evidence),/confirmations/);rejectionTests++
assert.equal(releaseSafetyHold(s,1,0,[true,true,true],evidence),'')
assert.equal(safetyLineHeld(s,1),false)
for(let h=0;h<o.duration;h++)step(s)
assert.equal(o.state,4);assert.equal(periodMaintenance(s,0,s.h).plannedLabor,o.duration)
assert.equal(handback(s,riskBook(s).permits.at(-1).id,four,evidence),'');assert.equal(action(s,o,0,0,true),'')
assert.equal(recordSafetyIncident(s,{i:o.i,owner:0,type:'Incident',severity:'Serious simulated violation',text:'Reported training event',action:'Simulated corrective review',deadline:s.h+20,budget:0}),'')
assert.match(closeSafetyIncident(s,0,evidence,''),/investigation/);rejectionTests++
assert.equal(closeSafetyIncident(s,0,evidence,'Cause investigation documented and validated in simulated exercise.'),'')
const card=scorecard(s,kpi(s));assert.equal(card.serious,1);assert.ok(card.score<=59.99)
const m=ensureManagement(s);m.rank=4
assert.ok(promotionRequirements(s,card).some(r=>r.label.includes('safety')&&!r.met))
const c=create();configureChallenge(c,'safety',1,{fault,request,log,health})
assert.equal(recordSafetyIncident(c,{i:0,owner:0,type:'Incident',severity:'Serious simulated violation',text:'Training breach record',action:'Containment review',deadline:24,budget:0}),'')
assert.equal(challengeProgress(c,scorecard(c,kpi(c))).status,'Not met')
const audit=create();audit.h=8;audit.orders=[{start:0,end:8,tech:0,helpers:[1],kind:'PM',workPauses:[[2,4],[3,4]]}]
assert.equal(periodMaintenance(audit,0,8).plannedLabor,12)
assert.equal(periodMaintenance(audit,2,4).plannedLabor,0)
console.log('PASS nine permit categories, all 16 safety checklist topics, real engine blocked attempts '+rejectionTests+', emergency hold/pause/line accounting, closure, score cap, promotion and challenge restrictions')
