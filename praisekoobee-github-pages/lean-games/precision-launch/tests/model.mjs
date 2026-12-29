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
