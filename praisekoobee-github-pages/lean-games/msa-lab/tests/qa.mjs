import assert from 'node:assert/strict'
import {create,crossed,expanded,nested,bias,linear,stability,agreement,rangeMethod,avg} from '../studies.js'
import {report} from '../reports.js'
import {assess,analytic,sampling,binCI} from '../quality.js'
globalThis.innerWidth=1280
const near=(x,y,t=1e-8)=>assert(Math.abs(x-y)<t,`${x} != ${y}`)
const modes=[[10,3,3],[1,1,50],[5,1,10],[40,1,1],[30,3,2],[5,3,3],[10,3,2]]
for(const [k,[P,O,R]] of modes.entries()){
 const run=create(k,P,O,R),fixed=create(k,P,O,R,true)
 if(k===6){run.forEach(t=>t.station??=0);fixed.forEach(t=>t.station??=0)}
 for(const data of [run,fixed]){
  const result=report(k,data,P,O,R,0,.3);assert(Number.isFinite(result.score));assert(!result.html.includes('NaN'));assert(!result.html.includes('Infinity'))
 }
 assert(report(k,fixed,P,O,R,0,.3).score<report(k,run,P,O,R,0,.3).score, 'Expected improved teaching metric for '+k)
}
const a=[{i:0,j:0,y:9},{i:0,j:0,y:11},{i:0,j:1,y:11},{i:0,j:1,y:13},{i:1,j:0,y:19},{i:1,j:0,y:21},{i:1,j:1,y:21},{i:1,j:1,y:23}]
const v=crossed(a,2,2,2)
near(v.variance[0],2);near(v.variance[1],2);near(v.variance[2],0);near(v.variance[3],50);near(v.sv,100*Math.sqrt(4/54));near(v.ndc,4)
assert.throws(()=>crossed(a.slice(1),2,2,2),/Incomplete/)
assert(rangeMethod(a,2,2,2).every(Number.isFinite))
const noSpread=a.map(t=>({...t,y:10+10*t.i}))
const z=report(0,noSpread,2,2,2,1,.3);assert(z.interpret.includes('undefined'));assert(!z.interpret.includes('Fewer than five'))
const constantRef=Array.from({length:25},()=>({x:5,y:5.01}))
const ref=report(1,constantRef,1,1,25,0,.3);assert(ref.interpret.includes('undefined'));assert(ref.interpret.includes('cannot be estimated'));assert(!ref.interpret.includes('meets'))
assert.equal(bias(constantRef).p,null)
const attrs=assess([['A','X','Pass','Pass'],['A','X','Pass','Pass'],['B','X','Fail','Fail'],['B','X','Pass','Fail']],[]);assert.equal(attrs.N,2);assert.equal(attrs.results[0][1],1);assert.equal(attrs.results[0][2],1)
const ci=binCI(0,10,.95);near(ci[0],0);near(ci[1],1-.025**.1,1e-7)
let plan=sampling(0,.01,.06,.05,.10);assert(plan.accept(.01)>=.95);assert(plan.accept(.06)<=.1)
const lower=analytic([0,1,3,6,11,15,18,20].map((v,j)=>[4.97+j*.01,v,20]),5,false,false);assert(lower.b>0)
console.log('PASS: seven MSA modes and corrective confirmation, exact crossed ANOVA, no-spread diagnosis, attribute agreement/CI, acceptance sampling and analytic gage.')
