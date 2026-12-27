import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {calculate,groups,markSignals,transform} from '../studio-math.js'
const src=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8')
vm.runInThisContext(src('spc.js').split('const base=')[0]+src('rules.js')+src('analysis.js'))
const o={tests:[3,9,6,14,2,4,15,8],lambda:.2,width:4,k:.5,h:5,p:2,mlimit:10}
const patterns=[[3.1],Array(9).fill(.5),[1,2,3,4,5,6],Array.from({length:14},(_,i)=>i%2),[2.1,0,2.5],[1.1,1.4,0,1.2,1.8],Array(15).fill(.3),Array(8).fill(-1.5)]
patterns.forEach((a,i)=>{
 assert(nelson(a,o.tests).includes(i+1))
 assert(!nelson(a.slice(1),o.tests).includes(i+1))
 assert(!nelson(a,o.tests.map(()=>0)).length)
})
assert(!nelson([3]).length)
assert(nelson([.2,.3,.1],[0,3,0,0,0,0,0,0]).includes(2))
assert(!nelson([1,2,3,3,4,5]).includes(3))
assert.equal(groups.reduce((s,[,g])=>s+Object.keys(g).length,0),28)
const lots=[[3,100],[27,200],[10,100],[5,50]]
for(const t of ['P','NP','U','LP','LU']){
 const a=calculate(t,lots,lots,o)[0].points
 const rate=.1
 const sigma=Math.sqrt(rate*(t==='U'||t==='LU'?1:.9))
 const z=lots.map(([v,n])=>(v-n*rate)/(sigma*Math.sqrt(n)))
 const scale=t.startsWith('L')?z.slice(1).reduce((s,v,i)=>s+Math.abs(v-z[i]),0)/3/1.128379167:1
 a.forEach(({c,l,u,n})=>{
  const mult=t==='NP'?n:1
  assert(Math.abs(c-rate*mult)<1e-9)
  assert(Math.abs(l-Math.max(0,rate-3*sigma*scale/Math.sqrt(n))*mult)<1e-9)
  assert(Math.abs(u-(rate+3*sigma*scale/Math.sqrt(n))*mult)<1e-9)
 })
}
assert.throws(()=>calculate('C',lots,lots,o))
const a=[[1],[2],[1],[2],[1],[2]],b=a.map(([x])=>[x+20])
const before=calculate('IM',a,a,o),after=calculate('IM',b,b,o),fixed=calculate('IM',b,a,o)
assert.equal(after[1].points[0].v,null)
assert.equal(after[0].points[0].c,21.5)
assert.equal(fixed[0].points[0].c,1.5)
for(const chart of [before[0],after[0],fixed[0]])markSignals(chart,o.tests)
assert.deepEqual(fixed[0].points[0].hits,['N1'])
assert.deepEqual(after[0].points[0].hits,[])
const skew=Array.from({length:100},(_,i)=>Math.exp(quantile((i+.5)/100)))
for(const mode of ['auto','box','johnson','su']){
 const tr=transform(skew,skew,mode)
 assert(tr.after.p>.05&&tr.raw.p<.05)
 assert(skew.every((v,i)=>!i||tr.map(v)>tr.map(skew[i-1])))
}
assert.throws(()=>transform(skew,skew.concat(-1),'box'))
console.log('Rule, stage, variable limit and transformation checks passed')
// Independent numerical check for the worked guide example and three distinct
// spread estimators. These are reference data, not seeded training results.
const example=[[4.96,4.98,5,5.02,5.04],[4.98,5,5.02,5.04,5.06],[4.99,5.01,5.03,5.05,5.07]]
const [loc,spread]=calculate('XR',example,example,o)
const close=(a,b,t=1e-7)=>assert.ok(Math.abs(a-b)<t,`${a} != ${b}`)
close(loc.points[0].c,5.016666666666666)
close(spread.points[0].c,.08)
close(loc.points[0].u,5.016666666666666+3*(.08/2.325929)/Math.sqrt(5))
close(loc.points[0].l,5.016666666666666-3*(.08/2.325929)/Math.sqrt(5))
close(spread.points[0].u,.08+3*(.08/2.325929)*.864082)
const x=[[5.1],[4.9],[5.2],[5.0],[4.8]]
const [im,mr]=calculate('IM',x,x,o);close(mr.points[1].v,.2);close(mr.points[1].c,.225)
const ew=calculate('EW',x,x,o)[0];close(ew.points[0].v,.2*x[0][0]+.8*5)
const zmr=[ [1,'A'],[2,'A'],[6,'B'],[8,'B'],[1.5,'A'],[2.5,'A'],[7,'B'],[9,'B'] ];const zm=calculate('ZM',zmr,zmr,o)[1];assert.equal(zm.points[2].v,null);assert.equal(zm.points[4].v,null)
console.log('PASS guide example, X̄/R limits, I/MR, EWMA startup and product-specific moving-range breaks')
