import assert from 'node:assert/strict'
import {create,request,step,kpi,fault,schedule,complete,inspect,fails,audit} from '../engine.mjs'
import {periodMaintenance,missedService,missedInspection} from '../maintenance-period.mjs'
import {retireMaster} from '../asset-core.mjs'
// Codex reproduction: one timely service, one legacy missed obligation;
// crew-hours, not job duration. Counter-only saves retain unmatched evidence.
const old={h:8760,assets:[],orders:[{id:1,kind:'PM',state:5,tech:0,helpers:[1,2,3],start:20,end:24,closed:25,due:30},{id:2,kind:'Repair',state:5,tech:4,start:24,end:28,closed:28}],pm:1,ontime:1,missedPM:1}
const v=periodMaintenance(old);assert.equal(v.pm,.5);assert.equal(v.plannedMaintenance,.8);assert.equal(v.emergencyMaintenance,.2);assert.equal(v.workLabor,20);assert.equal(v.pmDue,2);assert.equal(v.legacyPMObligations,1);assert.equal(v.pmCoverageComplete,true)
assert.equal(periodMaintenance(old,0,100).pmCoverageComplete,false)
assert.match(periodMaintenance(old,0,100).legacyPMCoverage,/Incomplete historical cohort/)
// Each overdue obligation belongs to the period where first overdue; closure
// after the boundary is not another obligation, whether requested or not.
const t={h:20,assets:[{i:0,dueAt:0},{i:1,dueAt:0}],orders:[{id:1,i:0,kind:'PM',state:5,closed:20,due:24}],pm:1,ontime:1,missedPM:0}
delete t.assets[0].dueAt
assert.equal(periodMaintenance(t).pm,1)
t.h=25;assert.equal(periodMaintenance(t).pm,.5)
t.h=30;t.orders.push({id:2,i:1,kind:'PM',state:5,closed:30,due:24});delete t.assets[1].dueAt;t.pm++
assert.equal(periodMaintenance(t,0,25).pm,.5);assert.equal(periodMaintenance(t,25,30,{legacyBaseline:{pm:1,ontime:1,missedPM:0}}).pm,null)
assert.equal(periodMaintenance(t).pmDue,2)
// Failure before grace end is a confirmed missed event; absence of a WO is
// not grounds to erase it. Legacy aggregate counters are not added twice.
const s=create();s.h=10;fault(s,s.assets[3]);assert.equal(s.pmMisses.length,1);assert.equal(periodMaintenance(s).pmDue,1);assert.equal(periodMaintenance(s).legacyPMObligations,0);assert.equal(kpi(s)[6],0)
const u=create();const a=u.assets[3];u.h=8765
u.orders=[{id:1,i:0,state:4,kind:'PM',tech:0,helpers:[1,2,3],startedCrew:[0,1,2,3],start:8758,end:8762,due:8800},{id:2,i:1,state:3,kind:'Corrective',emergency:true,tech:4,startedCrew:[4],startedEmergency:true,start:8761,end:8766}]
const p=periodMaintenance(u,8760,8765,{legacyBaseline:{pm:0,ontime:0,missedPM:0}});assert.equal(p.plannedLabor,8);assert.equal(p.emergencyLabor,4);assert.equal(p.plannedMaintenance,2/3)
assert.equal(periodMaintenance(u,8760,8765,{legacyBaseline:{pm:0,ontime:0}}).pmCoverageComplete,true)
u.missedPM=1;assert.equal(periodMaintenance(u,8760,8765,{legacyBaseline:{pm:0,ontime:0}}).pmCoverageComplete,false)
// Inspection submission, first missed hour, and inspection labor are tracked
// separately from work-order labor; no late closure duplicate.
const i=create();schedule(i,3,0,1,1,0,[1],0);step(i);const ip=i.assets[3].plan
assert.equal(ip.deadline,1);assert.equal(periodMaintenance(i).inspectionDue,0)
step(i);assert.equal(periodMaintenance(i).inspectionDue,1);assert.equal(audit(i).rate,0)
const r=inspect(i,i.assets[3]);assert.equal(complete(i,3,[1+Number(fails(r,1))],'Review vibration'),'')
assert.equal(periodMaintenance(i).inspectionDue,1);assert.equal(periodMaintenance(i).inspection,0)
assert.equal(periodMaintenance(i,2,3).inspectionDue,0)
assert.ok(Math.abs(periodMaintenance(i,2,3).inspectionLabor-.2)<1e-10)
// Opening backlog may be overdue before campaign hour zero. Count it once
// at the opening boundary, not as nonexistent negative campaign evidence.
const opening={h:0,assets:[{i:0,dueAt:-48}],orders:[],pm:0,ontime:0}
assert.equal(periodMaintenance(opening).pmDue,1);assert.equal(periodMaintenance(opening).pm,0)
opening.h=3;opening.orders.push({id:1,i:0,kind:'PM',state:5,closed:3,due:-24});opening.pm=1;delete opening.assets[0].dueAt
assert.equal(periodMaintenance(opening).pmDue,1);assert.equal(periodMaintenance(opening,1,3,{legacyBaseline:{pm:0,ontime:0,missedPM:0}}).pmDue,0)
console.log('PM/inspection obligation cohorts, legacy evidence, missed/late work and actual boundary crew-hours PASS')
