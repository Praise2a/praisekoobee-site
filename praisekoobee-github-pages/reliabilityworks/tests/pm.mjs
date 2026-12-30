import assert from 'node:assert/strict'
import {create,schedule,step,complete,request,action,inspect,fails,health} from '../engine.mjs'
import {study,serviceReview,taskCost,taskMinutes,templates} from '../pm.mjs'
for(const plan of templates)assert.ok(taskMinutes(plan)<=60)
const input={seed:72,horizon:8760,trials:50,beta:3.2,eta:2500,loss:1200,induced:0,intervals:[500,500,1250]}
const results=study(input)
assert.deepEqual(results,study(input))
assert.equal(results.length,3)
for(const r of results){
 assert.equal(r.ind,0)
 assert.ok(Math.abs(r.cost-(r.pm*450+r.fail*2500+1200*r.down))<1e-6)
 assert.ok(r.availability>0&&r.availability<=1)
}
assert.ok(study({...input,induced:100})[0].ind>0)
assert.throws(()=>study({...input,intervals:[-10]}))
const s=create(),a=s.assets[3],items=[0,1,2,3]
assert.equal(schedule(s,3,0,1,1,0,items,0),'')
step(s)
const r=inspect(s,a),old=health(a)
const ans=items.map(i=>1+Number(fails(r,i)))
assert.equal(complete(s,3,ans,'Check bearing and drive'), '')
assert.equal(s.cost[0],taskCost(items,42))
assert.equal(old,health(a))
assert.equal(serviceReview(s,a).findings.length,1)
const job=request(s,3)
assert.match(action(s,job,0,s.h),/unavailable/)
assert.equal(action(s,job,0,s.h+1),'')
assert.equal(action(s,job,0,0,true),'')
assert.match(action(s,job),/scheduled hour/)
step(s);assert.equal(action(s,job),'')
const {kpi,fault}=await import('../engine.mjs')
const c=create()
for(let n=0;n<25;n++)step(c)
assert.equal(kpi(c)[6],0)
assert.equal(request(c,3).due,24)
fault(c,c.assets[3])
assert.equal(c.missedPM,1)
assert.equal(kpi(c)[6],0)
