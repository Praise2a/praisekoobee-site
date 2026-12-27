import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign,extendCampaign} from '../campaign.js'
import {prepare,closeShift,shiftVisual} from '../fiscal.js'
import {setOutbound,configureDocks,bookOutbound,cancelOutbound,outboundCSV,convoyQuote,configurableOrders,outboundVisual} from '../truck-scheduling.js'
import {configureFinishing} from '../finishing.js'
import {configureCredit} from '../working-capital.js'
import {corporateStatement} from '../corporate-finance.js'
import {activitySchedule,livingState} from '../living-yard.js'
import {transferOrder} from '../executive.js'
import {validatePortable} from '../portable-campaign.js'
import {setQualityEnabled,scheduleVerification} from '../quality-inspection.js'
import {configureFlow} from '../production-flow.js'
import {configureAuxiliary} from '../auxiliary-scada.js'
import {configureDisruptions} from '../disruptions.js'
const fresh=()=>createCampaign('2028-04',{legacy:[],plans:[],fiscal:[]},'fresh'),stable=()=>.99,near=(a,b)=>assert(Math.abs(a-b)<1e-5,`${a} != ${b}`)
let c=fresh(),g=c.mills[0]
const advance=(random=stable)=>{const forecasts=c.mills.map(m=>prepare(m,random));c=advanceCampaign(c,forecasts,closeShift,random);g=c.mills[0];return g.history.at(-1)}
assert(!prepare(g,stable).log.at(-1).outbound)
g.mill.orders=[{id:991,sku:0,qty:312,left:0,release:1,due:10,price:900,ship:0},{id:992,sku:1,qty:312,left:0,release:1,due:11,price:950,ship:0},{id:993,sku:2,qty:312,left:0,release:1,due:12,price:1000,ship:0}]
g.mill.stock=350;g.auto=false;g.plan.delivery=0;g.plan.service=-1;g.plan.slots=3
assert(configureCredit(g,0,15,30,25))
assert(setOutbound(g,true))
assert(prepare(g,stable).log.at(-1).shipped===0)
assert(configureDocks(g,1))
assert(bookOutbound(c,0,991,1))
assert(bookOutbound(c,0,992,1))
assert(!bookOutbound(c,0,993,1),'nominal dock reservation capacity prevents overbooking')
assert(!bookOutbound(c,0,991,0),'duplicate appointment refused')
assert(!setOutbound(g,false),'cannot disable booked schedule')
assert(cancelOutbound(g,g.outbound.appointments[1].id))
assert(bookOutbound(c,0,992,1))
assert(!c.mills[1].outbound,'plant-specific schedules')
// Future booking does not dispatch or charge now; hold on the due shift.
let r=advance();near(r.shipped,0);near(r.sales,0);near(r.outbound.fee,0);assert(!r.credit?.arAccrued)
g.manualQualityHold=true;g.mill.event=0
let plan=prepare(g,stable).log.at(-1);assert(plan.outbound.outcomes.every(a=>a.status==='Deferred'));near(plan.outbound.fee,0)
r=advance();near(r.shipped,0);near(r.outbound.fee,0);assert(g.outbound.appointments.filter(a=>a.status==='Booked').length===2)
g.manualQualityHold=false;g.mill.event=0
plan=prepare(g,stable).log.at(-1)
const planned=plan.outbound.movements
assert(planned.length>0);const before=JSON.stringify(g.outbound)
prepare(g,stable);assert.equal(before,JSON.stringify(g.outbound),'forecast pure')
assert(activitySchedule(g,plan).some(e=>e.title.includes('Scheduled customer convoy')))
assert(outboundVisual(plan,planned[0].from+.1).shipping)
assert(livingState(g,plan,shiftVisual(g,plan,(planned[0].from+.1)*60),false).shipping)
r=advance();assert(r.shipped>0)
near(r.shipped,r.outbound.shipped);near(r.outbound.fee,r.outbound.selected.length*convoyQuote(312).fee);near(r.credit.arAccrued,r.sales)
assert(r.outbound.movements.every(m=>m.to<=12+1e-7&&m.from>=0));assert(r.outbound.capacity.every(d=>d.used<=d.hours+1e-6))
const dispatched=g.mill.orders.filter(o=>o.ship).length;assert(dispatched===r.outbound.selected.length)
assert(g.outbound.appointments.filter(a=>a.status==='Dispatched').every(a=>a.charged===convoyQuote(312).fee))
g.mill.event=0;r=advance();near(r.shipped,r.outbound.shipped);assert(g.mill.orders.filter(o=>o.ship).length>=dispatched)
assert(outboundCSV(g).includes('Dock A'))
assert(g.history.every(r=>r.trace.status==='Reconciled'))
const statement=corporateStatement(c);near(statement.cashDifference,0);near(statement.closing.balanceDifference,0)
console.log('PASS: legacy parity, dock capacity, booked future slot, duplicate/cancel, quality hold, no deferred fees, actual dispatch/invoices, CSV and forecast animation')
c=fresh();g=c.mills[0];assert(setOutbound(g,true));c.executive={enabled:true};c.profile.level=0;assert(!bookOutbound(c,0,g.mill.orders[0].id,0),'role authority');c.executive.enabled=false
assert(bookOutbound(c,0,g.mill.orders[0].id,0));const bookedId=g.outbound.appointments.at(-1).id;assert(transferOrder(c,0,g.mill.orders[0].id));r=advance();assert(g.outbound.appointments.find(a=>a.id===bookedId).status==='Order unavailable');near(r.outbound.fee,0)
console.log('PASS: authority, order reassignment closes the old appointment without charge or duplication')
c=fresh();g=c.mills[0];let seed=8217;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
for(const [i,m] of c.mills.entries()){setOutbound(m,true);configureFinishing(m,i,true);configureFlow(m,i,true,250,true);setQualityEnabled(m,i,true);configureAuxiliary(m,i,true,true);configureCredit(m,i,15,30,25);configureDisruptions(m,i,true)}
let shipments=0,fees=0,deferred=0,charged=0
for(let i=0;i<750;i++){
 if(c.index===c.limit)extendCampaign(c)
 for(const [plant,m] of c.mills.entries()){
  for(const h of m.qa.holds)scheduleVerification(m,h.batch)
  m.mill.eventResponse=random()<.6
  for(const o of configurableOrders(m).filter(o=>o.left<1e-7))bookOutbound(c,plant,o.id,0)
  if(i%50===0)configureDocks(m,i%100===0?1:2)
 }
 advance(random)
 for(const m of c.mills){
  const r=m.history.at(-1),f=r.outbound
  assert(r.trace.status==='Reconciled',r.trace.error)
  near(f.shipped,r.shipped);near(r.credit.arAccrued,r.sales)
  near(f.fee,f.outcomes.reduce((n,a)=>n+a.fee,0))
  assert(f.capacity.every(d=>d.used<=d.hours+1e-7))
  assert(f.movements.every(x=>x.to<=12+1e-7))
  shipments+=r.shipped;fees+=f.fee;deferred+=f.outcomes.filter(a=>a.status==='Deferred').length;charged+=f.selected.length
 }
 if(i===300)c=validatePortable(JSON.parse(JSON.stringify(c)))
}
const fs=corporateStatement(c);assert(Math.abs(fs.cashDifference)<.005);assert(Math.abs(fs.closing.balanceDifference)<.005);assert(shipments>0&&fees>0&&deferred>0&&charged>0)
assert.equal(c.mills.reduce((n,m)=>n+m.outbound.appointments.filter(a=>a.status==='Dispatched').length,0),charged)
assert.equal(validatePortable(c),c);const corrupted=structuredClone(c);corrupted.mills[0].outbound.appointments[0].fee+=1;assert.throws(()=>validatePortable(corrupted),/outbound quote/)
console.log('PASS: 750 paired shifts, cross-year renewal and JSON storage,',Math.round(shipments),'t actually dispatched,',charged,'convoys,',deferred,'deferrals,',Math.round(fees),'posted freight, consolidated balances reconcile')
