import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign,extendCampaign} from '../campaign.js'
import {prepare,closeShift} from '../fiscal.js'
import {configureDisruptions,disruptionPlan,scheduleMitigation,cancelMitigation,disruptionCSV} from '../disruptions.js'
import {configureFlow} from '../production-flow.js'
import {setManagedSupply,placePurchase} from '../enterprise.js'
import {configureCredit} from '../working-capital.js'
import {setManagedParts,partPurchase} from '../spare-parts.js'
import {setQualityEnabled,scheduleVerification} from '../quality-inspection.js'
import {configureAuxiliary} from '../auxiliary-scada.js'
import {configureWeather} from '../weather-operations.js'
import {setWorkforceEnabled} from '../workforce.js'
import {enableCareer} from '../executive.js'
import {corporateStatement} from '../corporate-finance.js'
const fresh=()=>createCampaign('2028-04',{legacy:[],plans:[],fiscal:[]},'fresh'),stable=()=>.99
let c=fresh(),g=c.mills[0];const close=(random=stable)=>{c=advanceCampaign(c,c.mills.map(m=>prepare(m,random)),closeShift,random);g=c.mills[0]}
assert(!prepare(g,stable).log.at(-1).disruption);assert(configureDisruptions(g,0,true));assert(!configureDisruptions(g,0,false))
const o=g.disruptions.orders[0];assert.equal(o.qty,84);assert(g.mill.orders.some(x=>x.id===o.id&&x.qty===84))
g.auto=false;g.plan.delivery=240;g.plan.rush=true
const initial=disruptionPlan(g),before=prepare(g,stable).log.at(-1);assert(before.disruption.inboundBlock);assert.equal(before.received,0);assert.equal(before.expedited,0);assert.deepEqual(disruptionPlan(g),initial)
const id=initial.entries[0].id;enableCareer(c);assert(!scheduleMitigation(c,0,id));c.executive.enabled=false
assert(scheduleMitigation(c,0,id));assert(cancelMitigation(g,id));assert(scheduleMitigation(c,0,id));const r=prepare(g,stable).log.at(-1);assert.equal(r.disruption.fee,2400);assert.equal(r.received,180);assert.equal(r.expedited,90);assert.equal(r.eventCost-before.eventCost,2400);assert.equal(g.disruptions.episodes[0].mitigated,null)
close();assert.equal(g.history[0].trace.status,'Reconciled');assert.equal(g.disruptions.episodes[0].mitigated,0);assert.equal(g.disruptions.episodes[0].cost,2400);assert.equal(disruptionPlan(g).fee,0);close();assert.equal(g.disruptions.episodes[0].status,'Closed')
for(let i=2;i<45;i++){g.mill.event=0;close()}
assert(g.history.some(r=>r.disruption.entries.length>=2));assert(g.history.some(r=>r.disruption.appliedDelay>0&&r.pace<=.88));assert(g.disruptions.episodes.some(e=>e.previous));assert(g.disruptions.orders.length>=2);assert(disruptionCSV(g).includes('Seasonal order'));assert(g.history.every(r=>r.trace.status==='Reconciled'))
console.log('PASS: multiple episodes, seasonal actual order, authority, one-time fee, reduced persistent impact, independent recurrence and reconciled trace')
c=fresh();g=c.mills[0];let seed=2981;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
for(const [i,m] of c.mills.entries()){configureDisruptions(m,i,true);configureFlow(m,i,true,250,true);setManagedSupply(m,true);setManagedParts(m,i,true);setQualityEnabled(m,i,true);configureCredit(m,i,15,30,25);configureAuxiliary(m,i,true,true);configureWeather(m,true);setWorkforceEnabled(m,i,true)}
let overlaps=0,fees=0,orders=0
for(let i=0;i<750;i++){
 if(c.index===c.limit)extendCampaign(c)
 for(const [plant,m] of c.mills.entries()){
  if(i%50===0)placePurchase(m,0,360)
  if(i%55===0)partPurchase(c,plant,'forming-drive',1,2)
  for(const h of m.qa.holds)scheduleVerification(m,h.batch)
  for(const e of disruptionPlan(m).entries)if(!e.mitigated&&random()<.05)scheduleMitigation(c,plant,e.id)
  m.mill.eventResponse=random()<.55
 }
 close(random)
 for(const m of c.mills){const r=m.history.at(-1);assert.equal(r.trace.status,'Reconciled',r.trace.error);assert(r.eventCost>=r.disruption.fee);assert(r.disruption.appliedDelay<=r.eventHours);overlaps+=r.disruption.entries.length>1;fees+=r.disruption.fee;orders+=r.disruption.newOrders.length}
 if(i===300)c=JSON.parse(JSON.stringify(c))
}
const fs=corporateStatement(c);assert(Math.abs(fs.cashDifference)<.005);assert(Math.abs(fs.closing.balanceDifference)<.005);assert(overlaps>0&&fees>0&&orders>0)
for(const m of c.mills){assert.equal(m.disruptions.orders.length,new Set(m.disruptions.orders.map(o=>o.id)).size);assert(m.disruptions.episodes.some(e=>e.previous));assert(m.disruptions.orders.some(o=>o.season==='Winter slowdown'));assert(m.disruptions.orders.some(o=>o.season==='Construction peak'));assert.equal(m.disruptions.episodes.reduce((n,e)=>n+e.cost,0),m.history.reduce((n,r)=>n+r.disruption.fee,0))}
console.log('PASS: 750 paired shifts with cross-year renewal',overlaps,'overlapping shifts',fees,'response costs',orders,'seasonal actual orders; consolidated balances reconcile')
