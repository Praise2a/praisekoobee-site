import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign,extendCampaign} from '../campaign.js'
import {prepare,closeShift,operatingPlan} from '../fiscal.js'
import {configurePredictive,conditionBoard,predictivePlan,triggerConditionOrders,reliabilityScorecard,reliabilityCSV,conditionEvidenceCSV} from '../predictive-maintenance.js'
import {components,componentFor,refreshAggregate} from '../components.js'
import {setManagedParts,partPurchase} from '../spare-parts.js'
import {setWorkforceEnabled,recordAbsence,crewRoster} from '../workforce.js'
import {bookPhysical,eligibleSpareLots} from '../physical-logistics.js'
import {enableSafetyManagement,reportObservation} from '../safety-management.js'
import {setQualityEnabled,scheduleVerification} from '../quality-inspection.js'
import {enableTreasury,scheduleFinancing} from '../treasury.js'
import {corporateStatement} from '../corporate-finance.js'
import {planMaintenance} from '../enterprise.js'
const fresh=()=>createCampaign('2028-01',{legacy:[],plans:[],fiscal:[]},'fresh'),stable=()=>.99,near=(a,b)=>assert(Math.abs(a-b)<1e-6,`${a} != ${b}`),open=w=>['Scheduled','Overdue','Waiting for parts'].includes(w.status)
function condition(g,values){g.mill.components=Object.fromEntries(components.map(x=>[x.id,values[x.id]??5]));refreshAggregate(g.mill)}
let c=fresh(),g=c.mills[0]
const close=(r=stable)=>{c=advanceCampaign(c,c.mills.map(m=>prepare(m,r)),closeShift,r);g=c.mills[0]}
const old=prepare(g,stable).log.at(-1);assert(!old.predictive);assert(!g.cmms)
condition(g,{'weld-inductor':85,'weld-squeeze':74,'form-finish':77})
assert(setManagedParts(g,0,true));g.parts.lots=g.parts.lots.filter(l=>l.part!=='weld-inductor')
assert(configurePredictive(g,true,65,2));assert.equal(g.cmms.orders.length,3);assert(!c.mills[1].predictive)
const blocked=g.cmms.orders.find(w=>w.component==='weld-inductor'),ready=g.cmms.orders.find(w=>w.component==='form-finish')
const snapshot=JSON.stringify(g.cmms);const projected=prepare(g,stable).log.at(-1);assert.equal(JSON.stringify(g.cmms),snapshot);assert.deepEqual(prepare(g,stable).log.at(-1).predictive,projected.predictive)
assert.equal(projected.predictive.selected,ready.id);assert.equal(projected.predictive.candidates.find(x=>x.id===blocked.id).code,'parts')
assert.equal(projected.workOrders[0].component,'form-finish');assert.equal(projected.parts.issues[0].part,'form-finish');assert(projected.workOrders[0].cost>0)
close();assert.equal(g.cmms.orders.find(x=>x.id===ready.id).status,'Complete');assert.equal(g.cmms.orders.find(x=>x.id===blocked.id).status,'Waiting for parts');assert.equal(g.history[0].predictive.completed[0],ready.id);assert.equal(g.history[0].workOrders[0].plannedId,ready.id)
assert(g.mill.components['form-finish']<25);assert(g.mill.components['weld-inductor']>=85);assert(!g.history[0].parts.issues.some(x=>x.part==='weld-inductor'))
assert(setWorkforceEnabled(g,0,true));for(const x of crewRoster(0,g.index).filter(x=>x.role==='maintenance'))assert(recordAbsence(g,x.id,'Sick leave'))
const idle=prepare(g,stable).log.at(-1);assert.equal(idle.predictive.selected,null);assert(idle.predictive.candidates.every(x=>x.code==='crew'));assert.equal(idle.pm,0)
close();assert(g.cmms.orders.filter(open).some(w=>w.lastReadiness?.code==='crew'))
assert(partPurchase(c,0,'weld-inductor',1,2));for(let i=0;i<4;i++)close()
assert(g.cmms.orders.some(x=>x.component==='weld-inductor'&&['Complete','Superseded'].includes(x.status)));assert(g.history.some(r=>r.parts.receipts.some(x=>x.part==='weld-inductor')))
let d=reliabilityScorecard(c);assert.equal(d.corporate.ytd.shifts,12);near(d.corporate.ytd.cost,c.mills.flatMap(m=>m.history).reduce((n,r)=>n+r.maintenance,0));assert(d.corporate.ytd.due>0);assert(d.corporate.ytd.compliance<100)
assert(reliabilityCSV(c).includes('Corporate')===false);assert(reliabilityCSV(c).includes('Combined company'));assert(conditionEvidenceCSV(g).includes('form-finish'))
assert(configurePredictive(g,false,65,2));assert(!prepare(g,stable).log.at(-1).predictive)
console.log('PASS: forecast purity, targeted PM, parts-ready dispatch, crew deferral, exact costs and receipts, opt-in and corporate scorecard')
// Actual reserved or transferred stock must not be double allocated.
c=fresh();g=c.mills[0];condition(g,{'weld-inductor':90,'form-finish':74});assert(setManagedParts(g,0,true));assert(setManagedParts(c.mills[1],1,true))
const lot=eligibleSpareLots(g).find(x=>x.part==='weld-inductor');assert(lot);assert(bookPhysical(c,0,'spare',lot.id,1))
assert(configurePredictive(g,true,65,2));const planned=prepare(g,stable).log.at(-1);assert(planned.predictive.candidates.find(w=>w.component==='weld-inductor').code==='parts');assert.equal(planned.workOrders[0].component,'form-finish')
close();assert.equal(g.history[0].parts.transferOut[0].part,'weld-inductor')
// Existing engineering booking wins and resolves candidate auto orders without duplicate spend.
c=fresh();g=c.mills[0];condition(g,{'weld-inductor':82,'weld-squeeze':72});assert(setManagedParts(g,0,true));assert(configurePredictive(g,true,65,2))
g.mill.calendar={[g.mill.day]:{service:1,tech:1}};const override=prepare(g,stable).log.at(-1);assert(override.predictive.engineeringOverride);assert.equal(override.predictive.selected,null);assert.equal(override.workOrders.filter(w=>w.id.startsWith('PM')).length,1);assert.equal(override.workOrders[0].component,undefined)
close();assert(g.cmms.orders.every(w=>w.status==='Superseded'));assert.equal(g.history[0].pm,override.pm);assert.equal(g.history[0].maintenance,override.maintenance);assert.equal(reliabilityScorecard(c).sites[0].ytd.due,0)
// Only a real past condition trend may trigger a future job.
c=fresh();g=c.mills[0];condition(g,{'form-finish':59});g.pace=2;assert(configurePredictive(g,true,65,2));assert.equal(g.cmms.orders.length,0)
assert(!prepare(g,stable).log.at(-1).workOrders.some(w=>w.id.startsWith('PM')));assert.equal(g.cmms.orders.length,0)
close();assert(g.history[0].predictive.generated.length>0);const order=g.cmms.orders.find(w=>w.component==='form-finish');assert(order);assert.equal(order.trigger.source,'Closed-shift condition');assert.equal(order.trigger.index,1);assert(order.trigger.samples>0);assert(g.history[0].componentCondition.close['form-finish']===order.trigger.wear);assert(conditionBoard(g).find(x=>x.id==='form-finish').trend.length===1)
const num=g.cmms.orders.length;triggerConditionOrders(g);triggerConditionOrders(g);assert.equal(g.cmms.orders.length,num)
console.log('PASS: interplant reserved stock exclusion, engineering booking and supersession, actual condition-triggered creation, no duplicates')
// Long paired campaign with real stores and operating events. No counterfactual
// savings are claimed and no service can consume unavailable reserved packs.
c=fresh();let seed=1341;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
let generated=0,completed=0,blockedCount=0,superseded=0,fail=0,repair=0,run=0,cost=0,net=0
for(let i=0;i<732;i++){
 for(const [plant,m] of c.mills.entries()){
  if(i===4){setManagedParts(m,plant,true);setWorkforceEnabled(m,plant,true);setQualityEnabled(m,plant,true);enableTreasury(m,plant);scheduleFinancing(c,plant,'Equity',250000);configurePredictive(m,true,65,2)}
  if(!m.predictive?.enabled)continue
  for(const comp of components)if(m.parts.lots.filter(l=>l.part===comp.id).reduce((n,l)=>n+l.qty,0)<1&&!m.parts.orders.some(o=>o.part===comp.id&&['Open','Delayed'].includes(o.status)))partPurchase(c,plant,comp.id,random()<.6?1:0,2)
  if(random()<.05){const lot=eligibleSpareLots(m)[0];if(lot)bookPhysical(c,plant,'spare',lot.id,1)}
  if(random()<.03){const worker=crewRoster(plant,i).find(w=>w.role==='maintenance');recordAbsence(m,worker.id,'Sick leave')}
  if(random()<.04){m.mill.calendar??={};m.mill.calendar[m.mill.day]={service:Math.floor(random()*3),tech:1}}
  for(const hold of m.qa.holds)scheduleVerification(m,hold.batch)
  m.pace=Math.floor(random()*3);m.mill.eventResponse=random()<.5
 }
 const before=c,forecasts=c.mills.map(m=>prepare(m,random))
 c=advanceCampaign(c,forecasts,closeShift,random)
 for(const [j,m] of c.mills.entries()){
  const r=m.history.at(-1);assert.equal(before.mills[j].history.length,i);assert.equal(r.trace.status,'Reconciled');near(r.net,r.receipts-r.cost)
  assert(r.workOrders.filter(w=>w.id.startsWith('PM')).length<=1);fail+=r.failures;repair+=r.repair;run+=r.run;cost+=r.maintenance;net+=r.net
  if(!r.predictive)continue
  generated+=r.predictive.generated.length;completed+=r.predictive.completed.length;blockedCount+=r.predictive.candidates.filter(v=>!v.ready).length
  const autos=m.cmms.orders.filter(w=>open(w)&&w.source==='Predictive condition monitor');assert.equal(new Set(autos.map(w=>w.component)).size,autos.length)
  if(r.predictive.selected){const chosen=r.predictive.candidates.find(x=>x.id===r.predictive.selected);assert(chosen.ready);const pm=r.workOrders.find(w=>w.id.startsWith('PM'));assert(pm);assert.equal(pm.plannedId,chosen.id);assert(pm.stocked)}
  const ids=new Set(m.cmms.orders.map(w=>w.id));assert.equal(ids.size,m.cmms.orders.length)
 }
 if(i===300)c=JSON.parse(JSON.stringify(c))
}
d=reliabilityScorecard(c);near(d.corporate.all.mtbf,run/fail);near(d.corporate.all.mttr,repair/fail);near(d.corporate.all.cost,cost);near(d.corporate.all.cash,net);assert(d.corporate.all.compliance>=0&&d.corporate.all.compliance<=100)
for(const m of c.mills)superseded+=m.cmms.orders.filter(w=>w.status==='Superseded').length
const statement=corporateStatement(c);near(statement.reconcile,0);near(statement.closing.balanceDifference,0);near(statement.cashDifference,0)
assert(generated>0&&completed>0&&blockedCount>0&&superseded>0)
console.log('PASS: 732 paired shifts',generated,'auto work orders',completed,'actual CMMS PM jobs',blockedCount,'blocked candidates',superseded,'superseded',fail,'breakdowns; financials, MTBF and MTTR reconcile')
