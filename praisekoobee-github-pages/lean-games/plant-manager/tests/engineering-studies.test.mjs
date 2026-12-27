import assert from 'node:assert/strict'
import {pipe} from "../engine.js"
import {createCampaign,advanceCampaign} from '../campaign.js'
import {prepare,closeShift} from '../fiscal.js'
import {scheduleMSA,msaParts,scheduleGaugeCalibration,startDOE,doeSummary,adoptDOE,rcaCandidates,beginRCA,setHeatManaged,scheduleHeatReview,studiesCSV,msaWorksheet,empiricalEvidence,studyFees} from '../engineering-studies.js'
import {setQualityEnabled,scheduleVerification} from '../quality-inspection.js'
import {configureFlow,flowDemand} from '../production-flow.js'
import {configureCredit} from '../working-capital.js'
import {setManagedSupply,placePurchase} from '../enterprise.js'
import {setManagedParts,partPurchase} from '../spare-parts.js'
import {components} from '../components.js'
import {corporateStatement} from '../corporate-finance.js'
const fresh=()=>createCampaign('2028-01',{legacy:[],plans:[],fiscal:[]},'fresh'),stable=()=>.99,near=(a,b)=>assert(Math.abs(a-b)<1e-5,`${a} != ${b}`)
let c=fresh(),g=c.mills[0];const close=(r=stable)=>{c=advanceCampaign(c,c.mills.map(m=>prepare(m,r)),closeShift,r);g=c.mills[0]}
assert(!prepare(g,stable).log.at(-1).studies);assert(!scheduleMSA(c,0,0,'wall'));assert(setQualityEnabled(g,0,true))
close();const sku=g.history[0].qaInspection.samples.find(s=>s.values).sku,parts=msaParts(g,sku,'wall');assert(parts.length>=5);assert(scheduleMSA(c,0,sku,'wall'));const old=JSON.stringify(g.studies);const p=prepare(g,stable).log.at(-1);assert.equal(JSON.stringify(g.studies),old);assert.equal(p.studies.fee,studyFees.msa);assert(p.studies.msa.result.rows.length===p.studies.msa.result.parts*4);assert.deepEqual(p.studies,prepare(g,()=>0).log.at(-1).studies)
close();assert(g.studies.msa.result);const m=g.studies.msa.result;assert(m.rows.every(x=>parts.some(p=>p.part===x.part&&p.reference===x.reference)));assert(m.variance.every(v=>v>=0));assert.equal(g.history.at(-1).studies.fee,250);assert(scheduleGaugeCalibration(c,0));assert(scheduleMSA(c,0,sku,'wall'));close();const cal=g.studies.msa.result;assert(cal.calibrated);assert(cal.variance[0]<m.variance[0]);assert(g.history.at(-1).studies.fee===700);assert(msaWorksheet(g).includes('Reference'));assert(studiesCSV(g).includes('Repeated gauge'))
console.log('PASS: retained actual batch references, complete crossed repeat measurements, funded calibration and pure forecast')
// Real simulated 2x2 factor settings, measured target SKU and eight completed
// treatments. Never replace nonqualifying or unavailable runs with invented data.
c=fresh();g=c.mills[0];g.mill.orders=[{id:991,sku:1,qty:20000,left:20000,release:1,due:60,price:1000,ship:0}];assert(startDOE(g,1))
for(let i=0;i<20&&g.studies.doe.status==='Running';i++){g.mill.event=0;close()}
const d=g.studies.doe;assert.equal(d.status,'Complete');assert.equal(d.runs.length,8);assert(d.runs.every(x=>x.gross>0&&x.run>0&&x.status==='Recorded'))
for(const x of d.runs){const r=g.history.find(r=>r.index===x.index);assert.equal(r.studies.doe.code,x.code);near(r.pace,x.actualPace);assert.equal(r.utilities.cooling,x.cooling);near(x.prime,r.good)}
const s=doeSummary(d);assert(s.best);assert(s.groups.every(t=>t.count===2));assert(adoptDOE(g));assert.equal(g.pace,s.best.pace);assert.equal(g.plan.cooling,s.best.cooling);assert(!adoptDOE(g));assert(empiricalEvidence(g).rows>=8)
console.log('PASS: eight actual qualifying DOE treatment shifts, observed responses, explicit adoption')
// Actual corrective maintenance reference and four duty-relevant observation
// shifts, not a speculative preventive result.
c=fresh();g=c.mills[0];g.auto=false;g.plan.service=-1;g.mill.wear=[100,20,20];g.failureRoll=0;close(()=>0)
const candidate=rcaCandidates(g).find(x=>x.kind==='core');assert(candidate);assert(beginRCA(c,0,candidate.id));const ref=g.studies.rca[0].reference
g.failureRoll=.99;g.mill.event=0;close();assert(g.history.at(-1).workOrders.some(w=>w.plannedId===ref));assert.equal(g.studies.rca[0].status,'Monitoring')
for(let i=0;i<10&&g.studies.rca[0].status==='Monitoring';i++){g.mill.event=0;g.auto=true;close()}
assert.equal(g.studies.rca[0].observations.length,4);assert(['Sustained in 4 observed shifts','Repeat observed'].includes(g.studies.rca[0].status))
console.log('PASS: actual recorded breakdown to planned CMMS work, observed post-intervention recurrence window')
// Exact known heat IDs, optional real simulated release gate, no opening unknown
// heat is retroactively certified. Hold prevents material staging until review.
c=fresh();g=c.mills[0];g.mill.stock=0;g.auto=false;g.plan.delivery=240;g.plan.service=-1;g.scadaHold=true;close();assert(g.trace.raw.length>0&&g.trace.raw.every(x=>!x.opening));assert(configureFlow(g,0,true,200,true));assert(setHeatManaged(g,true));g.scadaHold=false;g.plan.delivery=0
let h=g.studies.heats[0];assert(h&&h.status==='Awaiting review');assert(flowDemand(g,null).heldT>=240);let before=prepare(g,stable).log.at(-1);assert.equal(before.flow.availableT,0);assert.equal(before.gross,0);assert(scheduleHeatReview(c,0,h.heat));close();assert(g.studies.heats.find(x=>x.heat===h.heat).status==='Released');assert(g.history.at(-1).studies.fee===studyFees.heat);assert.equal(g.history.at(-1).gross,0)
g.mill.event=0;const next=prepare(g,stable).log.at(-1);assert(next.flow.stagedNew.length>0&&next.flow.stagedNew.every(x=>x.heat===h.heat));assert(next.gross>0);close();assert(g.history.at(-1).trace.status==='Reconciled');assert(studiesCSV(g).includes('Heat reference'))
console.log('PASS: real known heat reference hold, paid QA review, release to identified strip staging')
// Mixed all-mode year; actual fee is included once in operating costs. Heat
// review and repeated studies remain project-specific and survive JSON reload.
c=fresh();let seed=2981;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
let msa=0,heats=0,fee=0,doeRuns=0,rcaCases=0
for(let i=0;i<732;i++){
 for(const [plant,m] of c.mills.entries()){
  if(i===0){setQualityEnabled(m,plant,true);configureFlow(m,plant,true,250,true);configureCredit(m,plant,15,30,0);setManagedSupply(m,true);setManagedParts(m,plant,true)}
  if(i===1)setHeatManaged(m,true)
  if(m.mill.stock<400&&!m.erp.orders.some(o=>['Open','Partial','Delayed'].includes(o.status)))placePurchase(m,0,360)
  for(const co of components)if(m.parts.lots.filter(l=>l.part===co.id).reduce((n,l)=>n+l.qty,0)<1&&!m.parts.orders.some(o=>o.part===co.id&&['Open','Delayed'].includes(o.status)))partPurchase(c,plant,co.id,1,2)
  for(const h of m.qa.holds)scheduleVerification(m,h.batch)
  for(const h of (m.studies?.heats||[]).filter(x=>x.status==='Awaiting review').slice(0,3))scheduleHeatReview(c,plant,h.heat)
  if(i%30===1){const sku=pipe.findIndex((p,sku)=>msaParts(m,sku,'wall').length>=5);if(sku>=0)scheduleMSA(c,plant,sku,'wall')}
  if(i===120||i===360){const o=m.mill.orders.find(o=>!o.ship&&o.left>0);if(o)startDOE(m,o.sku)}
  if(i%40===12){const cand=rcaCandidates(m)[0];if(cand)beginRCA(c,plant,cand.id)}
  m.mill.eventResponse=random()<.6
 }
 c=advanceCampaign(c,c.mills.map(m=>prepare(m,random)),closeShift,random)
 for(const m of c.mills){const r=m.history.at(-1);assert.equal(r.trace.status,'Reconciled');if(!r.studies)continue;msa+=!!r.studies.msa;heats+=r.studies.heats.length;fee+=r.studies.fee;doeRuns+=r.studies.doe?.status==='Recorded';assert(r.checks>=r.studies.fee);if(r.flow?.active&&m.studies.heatManaged)for(const x of r.flow.stagedNew){const coil=m.trace.raw.find(c=>c.id===x.id);if(x.heat!=='Opening balance · heat unknown')assert(m.studies.heats.some(h=>h.heat===x.heat&&h.reviewed<r.index))}
 }
 if(i===280)c=JSON.parse(JSON.stringify(c))
}
const fs=corporateStatement(c);near(fs.reconcile,0);near(fs.cashDifference,0);near(fs.closing.balanceDifference,0);for(const m of c.mills)rcaCases+=m.studies.rca.length;assert(msa>0&&heats>0&&fee>0&&doeRuns>0)
console.log('PASS: 732 paired shifts',msa,'repeat studies',heats,'heat reviews',doeRuns,'recorded DOE trials',rcaCases,'RCA follow-ups',fee,'actual study expense; corporate balances reconcile')
