import assert from 'node:assert/strict'
import {cases} from '../mill-cases.js'
import {preset,simulator,millFit,physical} from '../mill-study.js'
assert.equal(new Set(cases.map(c=>c.url)).size,31)
for(const item of cases){
 const {plan,o}=preset(item,2026)
 const sim=simulator(o),repeat=simulator(o)
 const y=plan.runs.map(r=>{
  const d=sim.measure(r)
  assert.deepEqual(d,repeat.measure(r))
  assert.ok(Number.isFinite(d.y)&&d.raw.every(Number.isFinite))
  assert.equal(d.raw.length,sim.extra.length)
  assert.equal(physical(o,r).length,o.names.length)
  if(o.mode==='mix')assert.ok(Math.abs(physical(o,r).reduce((s,v)=>s+v,0)-100)<.00001)
  if(o.mode==='binary')assert.deepEqual(d.raw,[d.y,100])
  return d.y
 })
 const f=millFit(plan,o,y,['bb','ccd'].includes(o.type)?'quadratic':o.id===186||sim.mode==='spread'?'pairs':'main')
 assert.ok(f.terms.length&&f.terms.every(t=>Number.isFinite(t.b)),o.title)
 if(f.residuals)assert.ok(f.residuals.every(Number.isFinite))
}
console.log('31 mill scenarios passed')
