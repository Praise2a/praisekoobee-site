import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createCampaign,advanceCampaign,extendCampaign} from '../campaign.js'
import {prepare,closeShift} from '../fiscal.js'
import {requestLine,setLine,bookLineService} from '../parallel-lines.js'
import {configureMetallurgy,authorizeMetallurgyRecipe,scheduleHeatReview} from '../engineering-studies.js'
import {quarantinedMetalT} from '../metallurgy.js'
import {setOutbound,configureDocks,bookOutbound,configurableOrders} from '../truck-scheduling.js'
import {configureStrategy,scheduleExpansion,marketTender,submitTender} from '../corporate-strategy.js'
import {corporateStatement,plantStatement} from '../corporate-finance.js'
import {configureFlow} from '../production-flow.js'
import {setQualityEnabled,scheduleVerification} from '../quality-inspection.js'
import {configureFinishing,bookFinishCapacity} from '../finishing.js'
import {configureCredit} from '../working-capital.js'
import {configureProcurement,approveContract} from '../procurement.js'
import {setManagedSupply,placePurchase} from '../enterprise.js'
import {enableSafetyManagement,reportObservation,investigateSafety,scheduleSafetyAction,completeSafetyTraining,verifySafetyAction,reviewSafetyEffectiveness,safetyCases,trainingModules} from '../safety-management.js'
import {configureAuxiliary} from '../auxiliary-scada.js'
import {configureDisruptions,scheduleMitigation,disruptionPlan} from '../disruptions.js'
import {configureInterlocks,acknowledgeTrip,requestVerification} from '../interlocks.js'
import {configurePredictive} from '../predictive-maintenance.js'
import {configureWeather} from '../weather-operations.js'
import {enableTreasury,scheduleFinancing} from '../treasury.js'
import {validatePortable} from '../portable-campaign.js'
const EPS=1e-5
const near=(a,b,tol=1e-5)=>assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}`)
const target=Number(process.env.ENTERPRISE_SHIFTS||750)
let c=createCampaign('2028-01',{legacy:[],plans:[],fiscal:[]},'fresh'),seed=17432
c.uid='enterprise-combined';c.revision=1
const draw=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
for(const [i,m] of c.mills.entries()){
 setManagedSupply(m,true);configureProcurement(m,i,true);setQualityEnabled(m,i,true);configureFinishing(m,i,true);configureCredit(m,i,15,30,25);enableSafetyManagement(m,i);configureAuxiliary(m,i,true,true);configureDisruptions(m,i,true);configureInterlocks(m,true);configurePredictive(m,true,65,2);configureWeather(m,true);enableTreasury(m,i);configureStrategy(c,i);setOutbound(m,true)
 scheduleFinancing(c,i,'Equity',250000);m.plan.second=true; if(i===0)assert(scheduleExpansion(c,i,'power'))
}
let stats={simultaneous:0,three:0,extraGross:0,known:0,quarantined:0,convoys:0,freight:0,tenders:0,capital:0,savings:0,shiftPairs:0}
const statements=()=>{for(const p of [...c.mills.map(m=>plantStatement(m)),corporateStatement(c)]){near(p.closing.balanceDifference,0,.005);near(p.reconcile,0,.005);near(p.cashDifference,0,.005);near(p.operatingDifference,0,.005)}}
while(c.index<target){
 if(c.index===c.limit)extendCampaign(c)
 const index=c.index
 for(const [i,m] of c.mills.entries()){
  if(index===1){assert(configureFlow(m,i,true,300,true));assert(configureMetallurgy(m,true));assert(requestLine(c,i,'B'));assert(requestLine(c,i,'C'))}
  if(index>=2&&index<=4){setLine(m,'B',{active:true,pace:1,sku:-1,allocation:90});setLine(m,'C',{active:true,pace:0,sku:-1,allocation:70})}
  if(index===126&&i===1)scheduleExpansion(c,i,'water')
  if(index%28===0&&marketTender(c,i).available)submitTender(c,i,85)
  if(index%80===0)scheduleFinancing(c,i,'Equity',200000)
  if(index%30===3){bookLineService(c,i,'B');bookLineService(c,i,'C')}
  for(const h of (m.studies?.heats||[]).filter(x=>x.status==='Awaiting review').slice(0,5))scheduleHeatReview(c,i,h.heat)
  if(index>1&&index%5===0)authorizeMetallurgyRecipe(c,i,'controlled')
  for(const h of m.qa.holds)scheduleVerification(m,h.batch)
  for(const t of m.interlocks.trips.filter(t=>t.status==='Latched')){if(t.ack==null)acknowledgeTrip(m,t.id);requestVerification(c,i,t.id)}
  if(index%65===5)bookFinishCapacity(c,i,'coated')
  if(index%12===2){const e=disruptionPlan(m).entries.find(e=>!e.mitigated);if(e)scheduleMitigation(c,i,e.id)}
  if(index%60===0)approveContract(c,i,(index/60+i)%3,1200,60)
  if(m.mill.stock-quarantinedMetalT(m)<600&&m.erp.orders.filter(o=>['Open','Delayed','Partial'].includes(o.status)).length<2)placePurchase(m,(Math.floor(index/60)+i)%3,360)
  // Ensure all booked orders can still be delivered after quality/finishing release.
  for(const o of configurableOrders(m).filter(o=>o.left<1e-7).slice(0,3))bookOutbound(c,i,o.id,0)
  if(index%30===0)configureDocks(m,index%60===0?1:2)
  m.mill.eventResponse=draw()<.8;m.scadaHold=index%93===4
  m.plan.second=true
 }
 c=advanceCampaign(c,c.mills.map(m=>prepare(m,draw)),closeShift,draw)
 stats.shiftPairs++
 for(const m of c.mills){
  const r=m.history.at(-1),p=r.parallel;assert.equal(m.index,c.index);assert.equal(r.trace.status,'Reconciled',r.trace.error)
  if(p){near(p.combined.good,r.good);near(p.combined.gross,r.gross);near(p.combined.hours,m.rows.at(-1).staffedHours);assert.ok(p.combined.earned<=p.combined.hours+EPS);near(p.primary.energy+p.lines.reduce((n,l)=>n+l.energy,0),r.energy);near(p.primary.waterCost+p.lines.reduce((n,l)=>n+l.waterCost,0),r.waterCost)}
  if(r.flow?.active)near(r.flow.openingT+r.flow.stagedT-r.gross,r.flow.closingT)
  if(r.metallurgy){near(r.metallurgy.consumedKnown+r.metallurgy.consumedUnknown,r.gross,1e-4);stats.known+=r.metallurgy.consumedKnown;stats.quarantined+=r.studies.heats.filter(h=>h.assay?.status==='Quarantined').length}
  near(r.outbound.shipped,r.shipped);near(r.credit.arAccrued,r.sales);assert.ok(r.outbound.capacity.every(d=>d.used<=d.hours+EPS))
  stats.convoys+=r.outbound.selected.length;stats.freight+=r.outbound.fee;stats.tenders+=r.strategy.deliveries.length;stats.capital+=r.strategy.capex;stats.savings+=r.strategy.savings.total
  if(p){stats.simultaneous+=p.primary.good>0&&p.lines.some(l=>l.good>0)?1:0;stats.three+=p.primary.good>0&&p.lines.length===2&&p.lines.every(l=>l.good>0)?1:0;stats.extraGross+=p.lines.reduce((n,l)=>n+l.gross,0)}
 }
 if(c.index%60===0){statements();console.log('checked',c.index,JSON.stringify(stats))}
}
statements();assert.ok(stats.three>0&&stats.convoys>0&&stats.known>0&&stats.capital>0&&stats.savings>0)
validatePortable(c);if(process.env.ENTERPRISE_FIXTURE)fs.writeFileSync(process.env.ENTERPRISE_FIXTURE,JSON.stringify(c))
console.log('PASS integrated enterprise:',JSON.stringify(stats))
