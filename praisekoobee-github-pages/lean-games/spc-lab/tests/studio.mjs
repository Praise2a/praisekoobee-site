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
