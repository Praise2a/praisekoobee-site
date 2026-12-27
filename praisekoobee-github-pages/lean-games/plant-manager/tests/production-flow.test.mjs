import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign,extendCampaign} from '../campaign.js'
import {prepare,closeShift,shiftVisual} from '../fiscal.js'
import {configureFlow,flowDemand,stagedT,flowCSV} from '../production-flow.js'
import {traceProjection,traceLive} from '../material-trace.js'
import {livingState} from '../living-yard.js'
import {eligibleCoils,bookPhysical} from '../physical-logistics.js'
import {enableSafetyManagement,reportObservation,investigateSafety,scheduleSafetyAction,completeSafetyTraining,verifySafetyAction,reviewSafetyEffectiveness,safetyCases,trainingModules} from '../safety-management.js'
import {setManagedSupply,placePurchase} from '../enterprise.js'
import {setManagedParts,partPurchase} from '../spare-parts.js'
import {configureCredit} from '../working-capital.js'
import {configurePredictive} from '../predictive-maintenance.js'
import {setQualityEnabled,scheduleVerification} from '../quality-inspection.js'
import {setWorkforceEnabled,crewRoster,recordAbsence} from '../workforce.js'
import {components} from '../components.js'
import {corporateStatement} from '../corporate-finance.js'
const EPS=1e-6,fresh=()=>createCampaign('2028-01',{legacy:[],plans:[],fiscal:[]},'fresh'),stable=()=>.99,near=(a,b)=>assert(Math.abs(a-b)<1e-5,`${a} != ${b}`)
let c=fresh(),g=c.mills[0];const close=(rnd=stable)=>{c=advanceCampaign(c,c.mills.map(m=>prepare(m,rnd)),closeShift,rnd);g=c.mills[0]}
assert(!prepare(g,stable).log.at(-1).flow);assert(configureFlow(g,0,true,200,true));assert(!c.mills[1].flow)
let r=prepare(g,stable).log.at(-1);assert(r.flow&&!r.flow.active);close();assert(g.trace&&!g.trace.invalid);assert.equal(stagedT(g),0)
const openingRaw=g.mill.stock,old=JSON.stringify(g.flow),after=prepare(g,stable);r=after.log.at(-1);assert(r.flow.active&&r.flow.stagedNew.length>0);assert(r.flow.availableT<=200);assert.equal(JSON.stringify(g.flow),old);assert.deepEqual(prepare(g,stable).log.at(-1).flow,r.flow)
const allowed=new Set(r.flow.allowed.map(x=>x.id));const proj=traceProjection(g,r,after,0);assert(!proj.error);assert(proj.record.batches.flatMap(x=>x.inputs).every(x=>allowed.has(x.coil)))
assert(livingState(g,r,shiftVisual(g,r,30),false).all.some(x=>x.title.includes('Prepare traced')))
assert(traceLive(proj,r,shiftVisual(g,r,30),livingState(g,r,shiftVisual(g,r,30),false)).yard.includes('Strip preparation'))
close();r=g.history.at(-1);near(stagedT(g),r.flow.availableT-r.gross);near(g.trace.raw.reduce((n,x)=>n+x.remaining,0),g.mill.stock);near(openingRaw+r.received+r.expedited-r.gross,g.mill.stock);assert.equal(g.history.at(-1).trace.status,'Reconciled')
assert(g.history.at(-1).trace.batches.flatMap(x=>x.inputs).every(x=>allowed.has(x.coil)));assert(flowCSV(c,0,r).includes('Strip to rolling'))
const demand=flowDemand(g,r);near(demand.grossNeed,demand.groups.reduce((n,x)=>n+x.open,0)/demand.yieldRate);near(demand.shortage,Math.max(0,demand.grossNeed-demand.available-demand.onOrder-demand.transitIn))
console.log('PASS: no invented opening WIP, pure staging, identity-preserving coil input, actual movement/visual evidence and MRP')
// A rolling hold preserves prepared strip, which cannot be rebooked to another
// plant while the physical buffer owns that material.
c=fresh();g=c.mills[0];close();assert(configureFlow(g,0,true,200,true));g.scadaHold=true
r=prepare(g,stable).log.at(-1);assert(r.flow.stagedNew.length&&r.good===0);close();const carry=stagedT(g);assert(carry>0);assert(!configureFlow(g,0,false,200,true));assert(!configureFlow(g,0,true,100,true))
const staged=g.flow.staged.find(x=>x.qty>=24);assert(staged);assert(!eligibleCoils(g).some(x=>x.id===staged.id));assert(!bookPhysical(c,0,'coil',staged.id))
assert(configureFlow(g,0,true,200,false));g.scadaHold=false;r=prepare(g,stable).log.at(-1);assert.equal(r.flow.stagedT,0);assert(r.flow.openingT>0);assert(r.gross<=carry+1e-6)
close();near(stagedT(g),carry-g.history.at(-1).gross);while(stagedT(g)>1e-6&&c.index<10)close();assert(stagedT(g)<1e-6);assert(configureFlow(g,0,false,200,false));assert(!prepare(g,stable).log.at(-1).flow)
console.log('PASS: persistent held WIP, no transfer double allocation, drain, and safe opt-out')
// Actual reserved outbound coil and received coils do not appear in same-shift staging.
c=fresh();g=c.mills[0];close();const coil=eligibleCoils(g)[0];assert(coil);assert(bookPhysical(c,0,'coil',coil.id));assert(configureFlow(g,0,true,200,true));r=prepare(g,stable).log.at(-1);assert(!r.flow.allowed.some(x=>x.id===coil.id));close();assert(g.history.at(-1).trace.transfersOut.some(x=>x.coil.id===coil.id));assert(!g.flow.staged.some(x=>x.id===coil.id))
assert(setWorkforceEnabled(g,0,true));const slit=crewRoster(0,g.index).filter(x=>x.role==='slitting');for(const p of slit)assert(recordAbsence(g,p.id,'Sick leave'));r=prepare(g,stable).log.at(-1);assert.equal(r.flow.stagedT,0);assert(r.flow.reason.includes('coverage'));close();assert.equal(g.history.at(-1).flow.stagedT,0)
console.log('PASS: reservation protection, slitter staffing and actual queue capacity')
// 732 paired shifts with shared genealogy, transfers, credit and predictive CMMS.
c=fresh();let seed=22014;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
let stagedMass=0,usedMass=0,shipped=0,carryShifts=0,transfers=0,holds=0
for(let i=0;i<732;i++){
 for(const [plant,m] of c.mills.entries()){
  if(i===4){configureFlow(m,plant,true,250,true);configureCredit(m,plant,15,30,0);setManagedSupply(m,true);setManagedParts(m,plant,true);setWorkforceEnabled(m,plant,true);setQualityEnabled(m,plant,true);configurePredictive(m,true,65,2);enableSafetyManagement(m,plant)}
  if(!m.flow)continue
  if(m.mill.stock<450&&m.erp.orders.filter(p=>['Open','Delayed','Partial'].includes(p.status)).length===0)placePurchase(m,0,360)
  if(rand()<.08){const x=eligibleCoils(m)[0];if(x)bookPhysical(c,plant,'coil',x.id)}
  for(const co of components)if(m.parts.lots.filter(l=>l.part===co.id).reduce((n,l)=>n+l.qty,0)<1&&!m.parts.orders.some(o=>o.part===co.id&&['Open','Delayed'].includes(o.status)))partPurchase(c,plant,co.id,1,2)
  if(rand()<.03)reportObservation(m,'traffic')
  for(const x of [...m.hse.cases]){const sp=safetyCases.find(v=>v.id===x.type);if(x.status==='Reported')investigateSafety(m,x.id,sp.correct);if(x.status==='Investigated')scheduleSafetyAction(c,plant,x.id);if(x.status==='Awaiting verification'){completeSafetyTraining(m,x.module,trainingModules.find(v=>v.id===x.module).correct);verifySafetyAction(m,x.id,1)}if(x.status==='Monitoring')reviewSafetyEffectiveness(m,x.id)}
  for(const h of m.qa.holds)scheduleVerification(m,h.batch)
  m.pace=Math.floor(rand()*3);m.mill.eventResponse=rand()<.6;m.scadaHold=rand()<.08
 }
 const previous=c;c=advanceCampaign(c,c.mills.map(m=>prepare(m,rand)),closeShift,rand)
 for(const [j,m] of c.mills.entries()){
  const r=m.history.at(-1);assert.equal(previous.mills[j].history.length,i);assert.equal(r.trace.status,'Reconciled');near(m.mill.stock,m.trace.raw.reduce((n,x)=>n+x.remaining,0));if(!r.flow?.active)continue
  near(r.flow.openingT+r.flow.stagedT-r.gross,r.flow.closingT);near(stagedT(m),r.flow.closingT);assert(r.flow.availableT<=r.flow.capacity+1e-5)
  const ids=new Set(r.flow.allowed.map(x=>x.id));assert(r.trace.batches.flatMap(x=>x.inputs).every(x=>ids.has(x.coil)))
  for(const x of r.trace.transfersOut||[])assert(!ids.has(x.coil.id))
  for(const x of r.trace.transfersIn||[])assert(!ids.has(x.coil.id))
  for(const x of r.flow.closing){near(m.trace.raw.find(y=>y.id===x.id).remaining,x.qty);assert(!eligibleCoils(m).some(y=>y.id===x.id))}
  stagedMass+=r.flow.stagedT;usedMass+=r.gross;shipped+=r.shipped;carryShifts+=r.flow.closingT>EPS?1:0;transfers+=(r.trace.transfersOut||[]).length;holds+=!!r.flow.reason
 }
 if(i===250)c=JSON.parse(JSON.stringify(c))
}
const s=corporateStatement(c);near(s.reconcile,0);near(s.closing.balanceDifference,0);near(s.cashDifference,0);assert(stagedMass>0&&usedMass>0&&shipped>0&&carryShifts>0&&transfers>0)
console.log('PASS: 732 paired shifts',Math.round(stagedMass),'t prepared',Math.round(usedMass),'t consumed',Math.round(shipped),'t dispatched',carryShifts,'carryover shifts',transfers,'physical transfers',holds,'staging reasons; no duplicated stock and exact financials')
