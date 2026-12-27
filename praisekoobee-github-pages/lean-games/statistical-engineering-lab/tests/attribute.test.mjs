import {test} from 'node:test'
import assert from 'node:assert/strict'
import {attribute,attributeExample,attributePlot,attributeReport} from '../attribute.js'
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,`${a} != ${b}`)
test('P and NP use weighted binomial baseline and equivalent signals',()=>{
 const rows=[[10,100],[20,300],[30,100]],p=attribute(30,rows,0,1,{source:'column'}),np=attribute(31,rows,0,1,{source:'column'})
 close(p.base,.12);close(p.points[0].ucl,.12+3*Math.sqrt(.12*.88/100))
 close(np.points[1].cl,36);close(np.points[1].ucl,36+3*Math.sqrt(300*.12*.88))
 assert.deepEqual(p.signals.map(q=>q.id),np.signals.map(q=>q.id))
})
test('C and U calculate Poisson limits; equal exposure is enforced',()=>{
 const c=attribute(32,[[4],[9],[14]],0,0,{source:'fixed',size:2})
 close(c.base,9);close(c.points[0].ucl,18);close(c.points[0].lcl,0)
 const u=attribute(33,[[4,2],[10,5]],0,1,{source:'column'})
 close(u.base,2);close(u.points[0].ucl,5);assert.ok(u.variable)
 assert.throws(()=>attribute(32,[[4,2],[10,5]],0,1,{source:'column'}),/equal inspection/)
})
test('Input and boundary cases',()=>{
 assert.throws(()=>attribute(30,[[2,1],[1,2]],0,1,{source:'column'}),/cannot exceed/)
 assert.throws(()=>attribute(33,[[2,0],[1,2]],0,1,{source:'column'}),/positive/)
 assert.throws(()=>attribute(30,[['',2],[1,2]],0,1,{source:'column'}),/whole count/)
 const m=attribute(31,[[0],[2]],0,0,{source:'fixed',size:50,history:0})
 assert.equal(m.degenerate,true);assert.equal(m.signals.length,1);assert.ok(m.warnings.length)
 const fixed=attribute(31,[[0],[51]],0,0,{source:'fixed',size:51,history:.99})
 assert.equal(fixed.points[0].ucl,51)
})
test('All synthetic lesson examples render and exhibit a designed signal',()=>{
 for(let k=30;k<=33;k++){
  const m=attribute(k,attributeExample(k).slice(1),1,0,{source:'column'})
  assert.equal(m.points.length,25);assert.deepEqual(m.signals.map(x=>x.id),['19'])
  assert.match(attributePlot(m,'Title','#0054a6'),/control-panel/);assert.match(attributeReport(m),/Special-cause tests/)
 }
})
test('P chart can assume a constant limit sample size without changing plotted proportions or baseline',()=>{
 const rows=[[9,190],[12,210],[19,200]],actual=attribute(30,rows,0,1,{source:'column'}),fixed=attribute(30,rows,0,1,{source:'column',limitSize:200})
 close(actual.base,fixed.base)
 assert.deepEqual(actual.points.map(q=>q.v),fixed.points.map(q=>q.v))
 assert.equal(new Set(actual.points.map(q=>q.ucl)).size,3)
 assert.equal(new Set(fixed.points.map(q=>q.ucl)).size,1)
 close(fixed.points[0].ucl,fixed.base+3*Math.sqrt(fixed.base*(1-fixed.base)/200))
 assert.match(attributePlot(fixed,'','#0054a6'),/Control limits calculated assuming subgroup size 200/)
 assert.match(attributePlot(actual,'','#0054a6'),/Inspected 190/)
 for(const size of ['',0,2.2,-3])assert.throws(()=>attribute(30,rows,0,1,{source:'column',limitSize:size}),/positive whole/)
})
test('Rare proportions keep meaningful labels and signal detection',()=>{
 const m=attribute(30,[[1,1e14],[0,1e14],[0,1e14]],0,1,{source:'column',history:0})
 assert.equal(m.signals.length,1)
 const svg=attributePlot(m,'','#0054a6')
 assert.ok(svg.length<50000);assert.match(svg,/Count 1/);assert.doesNotMatch(svg,/NaN/)
})
test('Default P and U training examples use equal sizes and genuine straight limits; variable examples remain available',()=>{
 for (const k of [30,33]){
  const equal=attribute(k,attributeExample(k).slice(1),1,0,{source:'column'})
  const unequal=attribute(k,attributeExample(k,true).slice(1),1,0,{source:'column'})
  assert.equal(equal.variable,false);assert.equal(unequal.variable,true)
  for(const key of ['cl','lcl','ucl'])assert.equal(new Set(equal.points.map(p=>p[key])).size,1)
  assert.ok(new Set(unequal.points.map(p=>p.ucl)).size>1)
  const svg=attributePlot(equal,'','#0054a6');assert.doesNotMatch(svg,/unequal sample sizes/)
  const limits=[...svg.matchAll(/<path d="([^"]+)" fill="none" stroke="(?:#14802e|#c8232b)"/g)].map(m=>m[1])
  assert.equal(limits.length,3);assert.ok(limits.every(line=>!line.includes(' V ')))
  assert.deepEqual(equal.signals.map(p=>p.id),['19'])
 }
})
test('U assumed subgroup size only changes limits, not actual defects per inspected unit',()=>{
 const data=[[9,40],[15,50],[19,60]],actual=attribute(33,data,0,1,{source:'column'}),fixed=attribute(33,data,0,1,{source:'column',limitSize:50})
 close(actual.base,fixed.base)
 assert.deepEqual(actual.points.map(p=>p.v),fixed.points.map(p=>p.v))
 assert.equal(new Set(fixed.points.map(p=>p.ucl)).size,1)
 close(fixed.points[0].ucl,fixed.base+3*Math.sqrt(fixed.base/50))
 assert.match(attributePlot(fixed,'','#0054a6'),/assuming subgroup size 50/)
 assert.throws(()=>attribute(33,data,0,1,{source:'column',limitSize:0}),/positive assumed/)
})
