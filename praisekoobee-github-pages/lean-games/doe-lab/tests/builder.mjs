import assert from 'node:assert/strict'
const {compile,pbSizes,order,fraction,splitFit,fitPlan,arrayDesign}=await import('../builder-core.js')
const make=(type,k,p,extra={})=>({type,k,p,seed:42,random:true,reps:1,centers:0,names:Array.from({length:k},(_,i)=>String(i)),...extra})
function orth(o){
 const a=compile(o).runs
 const sums=Array.from({length:o.k},(_,j)=>a.reduce((s,r)=>s+r.x[j],0))
 assert(sums.every(x=>x===0))
 for(let j=0;j<o.k;j++)for(let l=0;l<j;l++)assert.equal(a.reduce((s,r)=>s+r.x[j]*r.x[l],0),0)
}
for(let k=2;k<=48;k++)orth(make('dsd',k))
for(const p of pbSizes)orth(make('pb',p-1,p))
for(let k=2;k<=15;k++)for(let p=Math.ceil(Math.log2(k+1));p<=Math.min(k,7);p++)orth(make('regular',k,p))
for(const [q,ns] of [[2,[4,8,12,16,32]],[3,[9,27]],[4,[16]],[5,[25]]])for(const n of ns){
 const a=arrayDesign(q,n,(n-1)/(q-1))
 for(let i=0;i<a[0].length;i++)for(let j=0;j<i;j++){
 const counts=Array(q*q).fill(0)
 a.forEach(r=>counts[r[i]*q+r[j]]++)
 assert(counts.every(v=>v===n/(q*q)))
 }
}
const o=make('split',3,2,{reps:3,hard:1,sub:1})
const plan=compile(o)
assert.equal(plan.runs.length,24)
assert.equal(plan.runs.filter((v,i,a)=>i===0||v.wp!==a[i-1].wp).length,6)
const fit=splitFit(plan,o,plan.runs.map(r=>5+2*r.x[0]+3*r.x[1]-r.x[2]))
assert.deepEqual(fit.terms.map(t=>Math.round(t.b)),[5,2,3,-1])
assert.equal(fit.wholeDf,4);assert.equal(fit.subDf,16)
assert.ok(fit.terms.every(t=>t.se===null&&t.p===null),'Numerical roundoff is not estimable split-plot error')
const custom=make('custom',4,3,{gen:'D=ABC',blocks:'AB',centers:2})
assert.equal(compile(custom).runs.length,12)
assert.throws(()=>compile({...custom,blocks:'ABC'}))
const exact=make('regular',2,2,{reps:2,random:false})
const corners=compile(exact),response=r=>20+3*r.x[0]-2*r.x[1]+r.x[0]*r.x[1]
const perfect=fitPlan(corners,exact,corners.runs.map(response),'pairs')
assert.equal(perfect.sse,0);assert.ok(perfect.terms.every(t=>t.se===null&&t.t===null&&t.p===null))
const noisy=fitPlan(corners,exact,corners.runs.map(r=>response(r)+(r.rep===1?-1:1)),'pairs')
assert.ok(Math.abs(noisy.sse-8)<1e-9&&noisy.df===4&&noisy.terms.every(t=>Math.abs(t.se-.5)<1e-9&&t.p!==null))
assert.throws(()=>fitPlan(corners,exact,[1,2],'pairs'),/one numeric response/)
console.log('Matrix checks and zero-error inference safeguards passed')
