import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spc,c4,spcExample,spcReport,spcPlot} from '../spc.js'
const close=(a,b,tol=1e-9)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`)
test('I-MR hand calculation: means, successive ranges and limits',()=>{
 const m=spc(27,[10,12,11,13,10].map(v=>[v]),0,0)
 close(m.mu,11.2);close(m.sigma,2/1.128)
 assert.deepEqual(m.lower.map(p=>p.v),[2,1,2,3]);close(m.lower[0].cl,2)
 close(m.upper[0].ucl,11.2+3*2/1.128)
 close(m.lower[0].ucl,2+3*.8525*2/1.128)
 assert.equal(m.lower[0].lcl,0)
})
test('Xbar-R fixed subgroups: independent textbook formula',()=>{
 const m=spc(28,[[10],[12],[14],[11],[13],[15]],0,0,{size:3})
 close(m.mu,12.5);close(m.sigma,4/1.693)
 close(m.upper[0].v,12);close(m.upper[0].ucl,12.5+3*(4/1.693)/Math.sqrt(3))
 close(m.lower[0].cl,4);close(m.lower[0].ucl,4+3*.8884*4/1.693)
})
test('Xbar-S standard deviations and c4 correction',()=>{
 const m=spc(29,[[10],[12],[14],[11],[13],[15]],0,0,{size:3})
 close(c4(3),Math.sqrt(Math.PI)/2);close(c4(10),0.972659274121588)
 close(m.lower[0].v,2);close(m.sigma,2/c4(3))
 close(m.lower[0].ucl,2+3*Math.sqrt(1-c4(3)**2)*2/c4(3))
})
test('Variable sized subgroups and historical limits',()=>{
 for(const k of [28,29]){
  const m=spc(k,[['A',10],['A',12],['B',9],['B',11],['B',13]],1,0,{group:'id',hMean:10,hSigma:2})
  assert.ok(m.variable);close(m.upper[0].ucl,10+6/Math.sqrt(2));close(m.upper[1].ucl,10+6/Math.sqrt(3));assert.notEqual(m.lower[0].ucl,m.lower[1].ucl)
 }
})
test('rules, invalid chronological observations, and example charts',()=>{
 const m=spc(27,Array.from({length:9},(_,i)=>[11+i*.01]),0,0,{hMean:10,hSigma:1,extra:true})
 assert.ok(m.upper[5].tests.includes(3));assert.ok(m.upper[8].tests.includes(2))
 assert.throws(()=>spc(27,[[1],[''],[2]],0,0),/Row 2/)
 assert.throws(()=>spc(28,[['A',1],['B',2],['A',3]],1,0,{group:'id'}),/not contiguous/)
 assert.throws(()=>spc(28,[[1],[2],[3]],0,0,{size:2}),/complete subgroups/)
 for(let k=27;k<=29;k++){
  const m=spc(k,spcExample(k).slice(1),1,0,{group:'id'})
  assert.equal(m.upper.length,25);assert.ok(m.upper.find(x=>x.id==='19').tests.includes(1))
  assert.equal(spcPlot(m,'Title','#0054a6').match(/class="control-panel"/g).length,2)
  assert.match(spcReport(m),/Control limits/)
 }
})
test('Supplementary standard rules 5–8 apply to location charts only',()=>{
 const hist={hMean:0,hSigma:1,tests:[1,2,3,4,5,6,7,8]}
 let m=spc(27,[[2.5],[.1],[2.3],[1.2],[1.4]],0,0,hist)
 assert.ok(m.upper[2].tests.includes(5));assert.ok(m.upper[4].tests.includes(6))
 assert.ok(m.lower.every(q=>q.tests.every(t=>t<=4)))
 m=spc(27,Array.from({length:15},(_,i)=>[i%2?.2:-.2]),0,0,hist)
 assert.ok(m.upper[14].tests.includes(7))
 m=spc(27,Array.from({length:8},(_,i)=>[i%2?1.5:-1.5]),0,0,hist)
 assert.ok(m.upper[7].tests.includes(8))
})
