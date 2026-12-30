import assert from 'node:assert/strict'
import {create,request,action,step} from '../engine.mjs?v=rw3'
import {newShutdown,permitGate} from '../risk-system.mjs?v=rw3'
import {bindLiveShutdown,syncLiveLinks,mobilizeLive,authorizeLiveOvertime,reviewLiveRequests,reserveLiveMaterials,planLiveSchedule,reviseDisruptedPlans,reviseChangedLiveRequests,extendLiveWindow,approveLiveReadiness,authorizeLivePermits,startLiveReady,verifyLiveJobs,advanceLiveShutdown,resolveLiveDisruption,liveMetrics,acceptLiveShutdown,shutdownLineHeld} from '../shutdown-live.mjs'
const safety=Array(6).fill(true),ready=Array(5).fill(true),verify=Array(4).fill(true),evidence='Training scope, permit checks and simulated acceptance evidence reviewed.'
// Existing work is not hijacked, overwritten or silently rejected.
const other=create(),existing=request(other,3),shOther=newShutdown(other)
assert.equal(bindLiveShutdown(other,shOther,4,false),'')
assert.equal(Object.keys(shOther.live.links).length,84);assert.match(shOther.live.blocked[5]||Object.values(shOther.live.blocked)[0],/Existing open WO/)
assert.equal(existing.shutdownId,undefined)
syncLiveLinks(other,shOther);assert.equal(other.orders[existing.id-1],existing)
const s=create(),sh=newShutdown(s);s.pause=false
assert.equal(bindLiveShutdown(s,sh,0,true),'')
assert.equal(s.orders.length,85);assert.equal(new Set(s.orders.map(o=>o.i)).size,85)
assert.equal(Object.keys(sh.live.links).length,85)
assert.equal(mobilizeLive(s,sh),'');assert.equal(s.staff.filter(t=>t.contractEnd==null).length,24);assert.equal(s.staff.filter(t=>t.contractEnd!=null).length,35)
assert.equal(authorizeLiveOvertime(s,sh),'')
assert.equal(reviewLiveRequests(s,sh).approved,85)
assert.equal(reserveLiveMaterials(s,sh).reserved,20)
let planning=planLiveSchedule(s,sh);assert.ok(planning.planned>0)
if(planning.blocked.length){assert.equal(extendLiveWindow(s,sh,48),'');planning=planLiveSchedule(s,sh)}
assert.equal(planning.blocked.length,0)
assert.match(approveLiveReadiness(s,sh,ready),/authorization/)
assert.equal(authorizeLivePermits(s,sh,0,safety,evidence).authorized,85)
assert.equal(approveLiveReadiness(s,sh,ready),'')
const second=s.orders.find(o=>o.shutdownActivity===2)
assert.match(permitGate(s,second),/predecessor/)
assert.ok(!shutdownLineHeld(s))
let iterations=0
while(iterations++<300&&liveMetrics(s,sh).completed<85){
 if(sh.live.pending)assert.equal(resolveLiveDisruption(s,sh,'expedite'),'')
 if(!sh.live.ready||s.h>=sh.live.allowedEnd-6){
  if(s.h>=sh.live.allowedEnd-6)assert.equal(extendLiveWindow(s,sh,48),'')
  reviseDisruptedPlans(s,sh);reviseChangedLiveRequests(s,sh);reviewLiveRequests(s,sh);reserveLiveMaterials(s,sh);authorizeLiveOvertime(s,sh)
  const r=planLiveSchedule(s,sh)
  if(r.blocked.length){assert.equal(extendLiveWindow(s,sh,48),'');assert.equal(planLiveSchedule(s,sh).blocked.length,0)}
  authorizeLivePermits(s,sh,0,safety,evidence)
  assert.equal(approveLiveReadiness(s,sh,ready),'')
 }
 const v=verifyLiveJobs(s,sh,verify,evidence),a=startLiveReady(s,sh)
 // Overdue/disrupted jobs can be re-levelled without prematurely completing the WBS.
 if(!a.started&&!v.verified&&a.blocked.length&&!sh.live.pending&&iterations%6===0){reviseDisruptedPlans(s,sh);continue}
 const res=advanceLiveShutdown(s,sh,8);assert.equal(typeof res,'object')
}
const m=liveMetrics(s,sh)
assert.equal(m.completed,85);assert.equal(m.ev,sh.plannedCost);assert.ok(m.ac>0)
assert.ok(sh.live.events.length>0);assert.ok(s.orders.every(o=>o.state===5&&o.closed!=null))
assert.ok(shutdownLineHeld(s));assert.equal(acceptLiveShutdown(s,sh,verify,evidence),'');assert.ok(!shutdownLineHeld(s))
const end=liveMetrics(s,sh);step(s);assert.equal(liveMetrics(s,sh).elapsed,end.elapsed)
console.log('Live turnaround complete: real WOs, review, reservations, resources, permits, predecessors, seeded disruptions, actual campaign clock, verified release',end)
