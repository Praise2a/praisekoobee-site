import assert from 'node:assert/strict'
import {plan,sample,center,levels,fit,optimize} from '../model.js'
for(const [type,n] of [['half',32],['full',64],['surface',50]]){
 const rows=plan(type)
 assert.equal(rows.length,n)
 const coded=rows.map(r=>r.x.map((v,j)=>levels[j].indexOf(v)-1))
 for(let i=0;i<6;i++)for(let j=0;j<i;j++)
  assert.equal(coded.reduce((s,z)=>s+z[i]*z[j],0),0)
 rows.forEach((r,i)=>{
  const z=coded[i]
  r.y=[7+2*z[0]-z[1]*z[2]+.01*z[3]*z[4]*z[5]]
  const flight=sample(r.x,()=>0)
  const [x,h,y]=flight.at(flight.time)
  assert.ok(Math.abs(h)<1e-10)
  assert.deepEqual([x,y],flight.y)
 })
 const model=fit(rows,0,type==='surface'?3:2)
 assert.ok(Math.abs(model.terms[1].b-2)<1e-9)
 assert.ok(Math.abs(model.predict(center)-7)<1e-9)
 assert.ok(optimize([model]).score<1e-10)
 if(type!=='surface')assert.equal(fit(rows,0,3),null)
}

for(const active of [[0,2],[0,2,3],[1,3,4,5],[0,1,2,3,5]]){
 const k=active.length
 for(const type of ['full','surface']){
  const rows=plan(type,1,active)
  assert.equal(rows.length,2**k+(type==='surface'?2*k+6:0))
  assert.equal(new Set(rows.map(r=>r.std)).size,rows.length)
  rows.forEach(r=>{
   r.x.forEach((v,i)=>{if(!active.includes(i))assert.equal(v,center[i])})
   r.y=[r.x[active[0]]+r.std*.001]
  })
  const fitModel=fit(rows,0,type==='surface'?3:k===2?1:2,active)
  assert.equal(fitModel.pureDF,type==='surface'?5:0)
  assert.equal(fitModel.terms[1].name,'ABCDEF'[active[0]])
  optimize([fitModel],active).x.forEach((v,i)=>{if(!active.includes(i))assert.equal(v,center[i])})
 }
}
