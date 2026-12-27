import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign} from '../campaign.js'
import {prepare,closeShift} from '../fiscal.js'
import {configureFlow,flowDemand} from '../production-flow.js'
import {configureMetallurgy,authorizeMetallurgyRecipe,scheduleHeatReview,setHeatManaged} from '../engineering-studies.js'
import {heatAssay,metallurgyFee,metallurgyCSV,evaluateChemistry,metallurgyAllowsTransfer,recipes} from '../metallurgy.js'
import {eligibleCoils,bookPhysical} from '../physical-logistics.js'
import {corporateStatement} from '../corporate-finance.js'
import {enableCareer} from '../executive.js'
const eq=(a,b)=>assert(Math.abs(a-b)<1e-5,a+' != '+b),stable=()=>.99
let c=createCampaign('2028-01',{legacy:[],plans:[],fiscal:[]},'fresh'),g=c.mills[0]
const close=()=>{c=advanceCampaign(c,c.mills.map(m=>prepare(m,stable)),closeShift,stable);g=c.mills[0]}
assert(!configureMetallurgy(g,true));assert(!prepare(g,stable).log.at(-1).metallurgy)
g.mill.stock=0;g.auto=false;g.plan={delivery:240,service:-1};g.scadaHold=true
close();assert(configureFlow(g,0,true,250,true));assert(configureMetallurgy(g,true))
const raw=g.trace.raw.slice();assert(raw.length&&raw.every(x=>!x.opening))
let h=g.studies.heats[0];assert(h&&h.status==='Awaiting review');assert(!metallurgyAllowsTransfer(g,raw[0]));assert(!eligibleCoils(g).length)
assert(!configureFlow(g,0,false,250,true));assert(!setHeatManaged(g,false))
g.plan.delivery=0;g.scadaHold=false;g.mill.event=0
assert.equal(prepare(g,stable).log.at(-1).gross,0)
assert(scheduleHeatReview(c,0,h.heat))
const expected=heatAssay(h.heat,g.index),before=JSON.stringify(g.studies),forecast=prepare(g,stable).log.at(-1)
assert.deepEqual(forecast.studies.heats[0].assay,expected);assert.equal(forecast.studies.fee,metallurgyFee);assert.equal(JSON.stringify(g.studies),before)
const otherAssay=heatAssay(h.heat,999);assert.deepEqual(expected.composition,otherAssay.composition)
close();h=g.studies.heats[0];assert.equal(h.status,expected.status);assert(g.history.at(-1).checks>=metallurgyFee)
if(h.status==='Released'){
 assert(metallurgyAllowsTransfer(g,raw[0]));assert(eligibleCoils(g).length)
 g.mill.event=0;const std=prepare(g,stable).log.at(-1);assert(std.gross>0&&std.metallurgy.knownT>0)
 assert(authorizeMetallurgyRecipe(c,0,'intensive'));const enhanced=prepare(g,stable).log.at(-1);assert.equal(enhanced.metallurgy.fee,recipes.intensive.fee);assert(enhanced.defect<=std.defect);assert(enhanced.metallurgy.rejectAdd<=std.metallurgy.rejectAdd);close();const r=g.history.at(-1)
 assert.equal(r.trace.status,'Reconciled');eq(r.metallurgy.consumedKnown,r.gross);eq(r.metallurgy.consumedUnknown,0);assert.equal(r.metallurgy.batches.length,r.trace.batches.length);assert.equal(r.metallurgy.recipe,'intensive')
 assert.equal(g.studies.metallurgy.recipe,'standard');assert(metallurgyCSV(g).includes('Consumed batch'))
}else assert.equal(prepare(g,stable).log.at(-1).gross,0)
assert(metallurgyCSV(g).includes('Heat assay'))
// Exercise permanent nonconforming disposition using an actual incoming shared-shift
// receipt and unchanged genealogy. Deterministic exception is discoverable only
// when assay posts; do not create or retrofit a heat identity.
assert.equal(expected.status,'Released')
c=createCampaign('2028-01',{legacy:[],plans:[],fiscal:[]},'fresh');g=c.mills[0]
g.auto=false;g.mill.stock=0;g.plan={delivery:120,service:-1};g.scadaHold=true
let bad
for(let i=0;i<150&&!bad;i++){g.mill.event=0;close();bad=g.trace.raw.find(x=>!x.opening&&heatAssay(x.heat).status==='Quarantined')}
assert(bad,'Expected a real receipt with deterministic chemistry exception')
assert(configureFlow(g,0,true,250,true));assert(configureMetallurgy(g,true))
g.plan.delivery=0;g.mill.event=0;g.scadaHold=false
assert(scheduleHeatReview(c,0,bad.heat));close();assert(g.studies.heats.some(h=>h.heat===bad.heat&&h.status==='Quarantined'))
assert(!configureMetallurgy(g,false));assert(!metallurgyAllowsTransfer(g,bad));assert(!eligibleCoils(g).some(x=>x.id===bad.id));assert(!bookPhysical(c,0,'coil',bad.id))
assert.equal(prepare(g,stable).log.at(-1).gross,0);assert(flowDemand(g,null).heldT>0)
assert(enableCareer(c));assert(!authorizeMetallurgyRecipe(c,0,'controlled'))
const badChem={...expected.composition,S:.2};assert.equal(evaluateChemistry(badChem,expected.mechanical).status,'Quarantined')
const s=corporateStatement(c);eq(s.reconcile,0);eq(s.cashDifference,0);eq(s.closing.balanceDifference,0)
console.log('PASS advanced heat review/assay, recipe effects and cost, trace exposure, quarantine transfer and opt-out restrictions, authority and accounting.')
// Mixed campaign stress with actual repeated receipts, each closed batch tied
// back to known assayed or explicitly unknown material. Both plants retain their
// own policy and heat register. All posted operating finance reconciles.
c=createCampaign('2028-01',{legacy:[],plans:[],fiscal:[]},'fresh')
let released=0,quarantined=0,assuranceFee=0,knownInput=0
for(let i=0;i<180;i++){
 for(const [plant,m] of c.mills.entries()){
  m.mill.event=0
  if(i===1){assert(configureFlow(m,plant,true,300,true));assert(configureMetallurgy(m,true))}
  if(i>0){
   for(const h of m.studies.heats.filter(x=>x.status==='Awaiting review').slice(0,3))assert(scheduleHeatReview(c,plant,h.heat))
   if(i%3===0)assert(authorizeMetallurgyRecipe(c,plant,'controlled'))
  }
 }
 c=advanceCampaign(c,c.mills.map(m=>prepare(m,stable)),closeShift,stable)
 if(i===90)c=JSON.parse(JSON.stringify(c))
 for(const m of c.mills){
  const r=m.history.at(-1)
  if(!r.metallurgy)continue
  assert.equal(r.trace.status,'Reconciled');eq(r.metallurgy.consumedKnown+r.metallurgy.consumedUnknown,r.gross)
  for(const b of r.metallurgy.batches){const heatAllocated=(r.trace.batches.find(x=>x.id===b.id)?.inputs||[]);assert(heatAllocated.every(v=>v.heat==='Opening balance · heat unknown'||m.studies.heats.some(h=>h.heat===v.heat&&h.assay&&h.status==='Released'&&h.reviewed<r.index)));eq(b.knownGross+b.unknownGross,b.gross)}
  released+=r.studies.heats.filter(x=>x.status==='Released').length;quarantined+=r.studies.heats.filter(x=>x.status==='Quarantined').length;assuranceFee+=r.metallurgy.fee;knownInput+=r.metallurgy.consumedKnown
  assert(r.checks>=r.metallurgy.fee+r.studies.fee)
 }
}
assert(released>0&&quarantined>0&&assuranceFee>0&&knownInput>0)
const final=corporateStatement(c);eq(final.reconcile,0);eq(final.cashDifference,0);eq(final.closing.balanceDifference,0)
console.log('PASS 180 paired advanced shifts:',released,'released heats,',quarantined,'quarantined heats,',knownInput.toFixed(1),'t actual assayed inputs, $'+assuranceFee+' assurance, corporate balances reconciled.')
