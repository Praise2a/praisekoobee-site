import assert from 'node:assert/strict'
import {create,step,request,action} from '../engine.mjs'
import {requisition,decide,release,claim,vendors} from '../purchasing.mjs'
const s=create()
assert.equal(requisition(s,0,200,1),'')
const r=s.requests[0]
assert.equal(decide(s,r,true),'')
assert.ok(decide(s,r,true))
const d=s.deliveries[0],before=s.stock[0]
assert.ok(d.rejected)
assert.ok(release(s,d))
while(s.h<d.eta)step(s)
assert.equal(s.stock[0],before)
assert.equal(d.state,'Quarantine')
assert.equal(release(s,d),'')
assert.equal(s.stock[0],before+200-d.rejected)
assert.ok(release(s,d))
assert.equal(claim(s,d),'')
assert.ok(claim(s,d))
for(let n=0;n<24;n++)step(s)
assert.equal(release(s,s.deliveries[1]),'')
assert.equal(s.stock[0],before+200)
assert.equal(s.cost[1],r.amount)
const o=request(s,3)
s.staff[0].overtimeUntil=s.h+24
s.staff[0].away=0
assert.equal(action(s,o,0,s.h),'')
assert.equal(action(s,o,0,0,true),'')
assert.equal(action(s,o),'')
assert.equal(o.po,1)
for(let n=0;n<o.duration;n++)step(s)
assert.equal(action(s,o,0,0,true),'')
assert.equal(s.assets[3].quality[0],vendors[1].life)
s.suspended={0:true}
assert.ok(requisition(s,0,1,0))
const {fault}=await import('../engine.mjs')
const {warranty}=await import('../purchasing.mjs')
s.assets[3].wear[0]=99
fault(s,s.assets[3])
assert.equal(s.claims[0].po,1)
assert.equal(warranty(s,0),'')
assert.ok(warranty(s,0))
assert.equal(s.deliveries.at(-1).amount,0)
