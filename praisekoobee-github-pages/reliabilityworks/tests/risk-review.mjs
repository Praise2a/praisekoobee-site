import assert from 'node:assert/strict'
import {create,request,action} from '../engine.mjs?v=rw5'
import {riskBook,approvePermit,handback,permitGate,setSafetyStrict,newShutdown,cpm,shutdownScope,levelSchedule,saveRCM,fmeaSave} from '../risk-system.mjs?v=rw5'
import {bindLiveShutdown,liveReadiness,syncLiveLinks,liveGate,liveMetrics} from '../shutdown-live.mjs?v=rw5'
const s=create(),o=request(s,3),review={wo:o.id,type:1,owner:0,jsa:'Simulated JSA review',hazards:'Simulated hazard evidence',checks:Array(6).fill(true)}
o.state=3
assert.match(setSafetyStrict(s,true),/retroactively/)
assert.equal(riskBook(s).safetyStrict,false)
o.state=1
assert.equal(setSafetyStrict(s,true),'')
assert.match(approvePermit(s,{...review,checks:[1,1,1,1,1,1]}),/checkpoints/)
assert.equal(approvePermit(s,review),'')
assert.equal(approvePermit(s,{...review,extraTypes:[2],checks:Array(7).fill(true)}),'')
assert.equal(riskBook(s).permits[0].status,'Superseded by new permit')
o.state=4
assert.match(handback(s,1,Array(4).fill(true),'superseded review'),/Technician/)
o.scope='changed scope'
assert.match(handback(s,2,Array(4).fill(true),'stale scope'),/scope changed/)
o.scope=''
const oldWhen=o.when;o.when=12
assert.match(handback(s,2,Array(4).fill(true),'stale schedule'),/work plan/)
o.when=oldWhen
assert.equal(handback(s,2,Array(4).fill(true),'current simulated evidence'),'')
assert.equal(permitGate(s,o),'')
assert.equal(setSafetyStrict(s,false),'')
const sh=newShutdown(s),t=sh.rows[0]
assert.equal(bindLiveShutdown(s,sh,10,true),'')
const live=sh.live
const first=s.orders.find(x=>x.shutdownActivity===1),last=s.orders.find(x=>x.shutdownActivity===85)
assert.equal(liveReadiness(s,sh).some(x=>x.includes('WBS 1 remains unplanned')),true)
first.cancelled=true
assert.equal(liveReadiness(s,sh).some(x=>x.includes('WBS 1 has no valid linked work order')),true)
first.cancelled=false
const saved=live.links[85];live.links[85]={...saved,wo:999999}
assert.equal(liveReadiness(s,sh).some(x=>x.includes('WBS 85 has no valid linked work order')),true)
live.links[85]=saved
first.state=2;first.duration=2;live.ready=true;s.h=live.allowedEnd-1
assert.match(liveGate(s,first),/work window/)
first.state=1
assert.equal(approvePermit(s,{...review,wo:first.id,type:first.safetyHazards[0],extraTypes:[7],checks:Array(7).fill(true)}),'')
first.state=4
live.pending={name:'Failed post-maintenance test',scope:'test',activity:1}
const permit=riskBook(s).permits.at(-1)
assert.match(handback(s,permit.id,Array(4).fill(true),'review'),/pending/)
assert.equal(permit.status,'Approved')
live.pending=null
live.disruptions=[{name:'Failed post-maintenance test',scope:'test',activity:1,until:s.h+2}]
assert.match(handback(s,permit.id,Array(4).fill(true),'review'),/disruption/)
s.h+=2
assert.equal(handback(s,permit.id,Array(4).fill(true),'review'),'')
const rows=shutdownScope(),cp=cpm(rows)
assert.equal(cp.finish,36);assert.equal(cpm([...rows].reverse()).finish,36)
assert.deepEqual(cpm([...rows].reverse()).rows.map(x=>[x.id,x.slack]).sort((a,b)=>a[0]-b[0]),cp.rows.map(x=>[x.id,x.slack]))
assert.throws(()=>cpm([{id:1,d:2,deps:[2]},{id:2,d:2,deps:[1]}]),/Cyclic/)
assert.throws(()=>cpm([{id:1,d:2,deps:[99]}]),/Invalid/)
assert.equal(levelSchedule(rows).finish,60)
assert.match(fmeaSave(s,3,{part:0,x:[],rx:[1,1,1]}),/Rate each/)
console.log('PASS independent risk review: latest/changed permit, strict-mode transition, missing/cancelled work, work-window end, failed-test handback, CPM order/cycle/unknown dependency and FMEA malformed ratings')
