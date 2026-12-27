import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign} from '../campaign.js'
import {prepare,closeShift,shiftVisual} from '../fiscal.js'
import {configureAuxiliary,auxiliaryAssets,queueAuxService,cancelAuxService,auxiliaryFrame,auxiliaryCSV} from '../auxiliary-scada.js'
import {scadaFrame,scadaHistory,liveSeries,scadaHTML} from '../scada.js'
import {setManagedParts,partPurchase} from '../spare-parts.js'
import {configurePredictive} from '../predictive-maintenance.js'
import {configureCredit} from '../working-capital.js'
import {configureFlow} from '../production-flow.js'
import {setManagedSupply,placePurchase} from '../enterprise.js'
import {setQualityEnabled,scheduleVerification} from '../quality-inspection.js'
import {setWorkforceEnabled,crewRoster,recordAbsence} from '../workforce.js'
import {components} from '../components.js'
import {corporateStatement} from '../corporate-finance.js'
const fresh=()=>createCampaign('2028-01',{legacy:[],plans:[],fiscal:[]},'fresh'),stable=()=>.99,near=(a,b)=>assert(Math.abs(a-b)<1e-5,`${a} != ${b}`)
let c=fresh(),g=c.mills[0];const close=(rnd=stable)=>{c=advanceCampaign(c,c.mills.map(m=>prepare(m,rnd)),closeShift,rnd);g=c.mills[0]}
const baseline=prepare(g,stable).log.at(-1);assert(!baseline.auxiliary);assert(configureAuxiliary(g,0,true,false));assert(!c.mills[1].auxiliary);assert.equal(Object.keys(g.auxiliary.wear).length,14)
let r=prepare(g,stable).log.at(-1);assert.equal(r.auxiliary.entries.length,14);assert(r.auxiliary.entries.every(e=>Number.isFinite(e.closingWear)&&e.telemetry.current>=0));assert(!r.auxiliary.failures);assert.deepEqual(prepare(g,()=>0).log.at(-1).auxiliary,r.auxiliary)
const frame=scadaFrame(g,r,{...shiftVisual(g,r,240),running:true});assert.equal(frame.assets.length,19);assert.equal(frame.assets.filter(x=>x.source==='Independent auxiliary simulation').length,14);assert(frame.assets.find(a=>a.id==='compressor').pressure!=null);assert(frame.assets.find(a=>a.id==='slitter').wear!=null);assert(frame.assets.find(a=>a.id==='welder').source==='Modeled core asset')
close();assert.equal(scadaHistory(g,'compressor')[0].source,'Independent auxiliary simulation');assert(Number.isFinite(scadaHistory(g,'compressor')[0].current));assert(g.auxiliary.wear.compressor>=r.auxiliary.entries.find(e=>e.id==='compressor').openingWear)
assert(auxiliaryCSV(g).includes('Pressure kPa'))
console.log('PASS: independent modeled opening/closing condition and 14 SCADA tags, stable rolls, recorded telemetry')
// Deliberately high independent wear gives actual slitter and inspection faults.
// Only affected operations change; cost bills once; both mills retain clock.
c=fresh();g=c.mills[0];assert(configureAuxiliary(g,0,true,false));g.auxiliary.wear.slitter=95;g.auxiliary.wear.ut=95;g.auxiliary.wear.compressor=95;g.auxRolls=Object.fromEntries(auxiliaryAssets.map(a=>[a.id,['slitter','ut','compressor'].includes(a.id)?0:.99]));g.failureRoll=.99;assert(setQualityEnabled(g,0,true))
const forecast=prepare(g,stable),x=forecast.log.at(-1);assert(x.auxiliary.entries.find(e=>e.id==='slitter').failed);assert(x.auxiliary.entries.find(e=>e.id==='ut').failed);assert(x.auxiliary.entries.find(e=>e.id==='compressor').failed);assert.equal(x.auxiliary.failures,3);assert(x.slitLimit<320);assert.equal(x.slots,0);assert(x.inspectionHold);assert(x.pace<=.86);assert(x.auxiliary.inspectHold);assert(x.qaInspection.samples.every(s=>s.status==='Awaiting verification'))
assert(x.maintenance>=x.auxiliary.cost);assert(x.eventHours>=x.auxiliary.appliedDelay);assert(x.auxiliary.appliedDelay>0);near(x.net,x.receipts-x.cost)
const alarms=scadaFrame(g,x,{...shiftVisual(g,x,60),running:true}).alarms;assert(alarms.some(e=>e.asset==='ut'&&e.code==='aux-fault'));g.scadaAcks=[{id:alarms.find(e=>e.asset==='ut'&&e.code==='aux-fault').id,index:g.index,minute:60}]
close();assert(g.history[0].scada.alarms.some(e=>e.asset==='ut'&&e.ack));assert(g.history[0].auxiliary.escalations.some(e=>e.asset==='ut'));assert(g.actions.some(a=>a.note.includes('SCADA escalation')));assert.equal(g.history[0].shipped,0);assert(g.auxiliary.wear.ut<25);assert(!c.mills[1].history[0].auxiliary)
console.log('PASS: independent simultaneous faults, slitting and inspection hold, pace constraint, posted cost, acknowledgment and corrective handover')
// Scheduled auxiliary maintenance defers if actual core PM uses qualified crew.
c=fresh();g=c.mills[0];assert(configureAuxiliary(g,0,true,false));g.auxiliary.wear.hydro=88;assert(queueAuxService(g,'hydro'));assert(!queueAuxService(g,'power'));r=prepare(g,stable).log.at(-1);assert(r.pm>0);assert(r.auxiliary.deferred);assert.equal(r.auxiliary.serviceCompleted,null);close();assert(g.auxiliary.pending)
g.auto=false;g.plan.service=-1;assert(setWorkforceEnabled(g,0,true));for(const p of crewRoster(0,g.index).filter(x=>x.role==='maintenance'))recordAbsence(g,p.id,'Sick leave')
r=prepare(g,stable).log.at(-1);assert(r.auxiliary.deferred);close();assert(g.auxiliary.pending)
r=prepare(g,stable).log.at(-1);assert(r.auxiliary.serviceCompleted);assert(r.auxiliary.work.some(w=>w.asset==='hydro'&&w.type==='PM'));const fee=r.auxiliary.cost;close();assert(!g.auxiliary.pending);assert(g.history.at(-1).maintenance>=fee);assert(g.auxiliary.wear.hydro<20)
console.log('PASS: core PM priority, crew readiness, actual auxiliary service and restored condition')
// Repeated high unacknowledged wear escalates once when no fault/PM, then clears
// active alarm when serviced; previous handover remains accountable.
c=fresh();g=c.mills[0];assert(configureAuxiliary(g,0,true,false));g.auxiliary.wear.power=85
close();assert(!g.actions.some(a=>a.note.includes('SCADA escalation · Electrical substation')))
close();assert.equal(g.actions.filter(a=>a.note.includes('SCADA escalation · Electrical substation')).length,1)
close();assert.equal(g.actions.filter(a=>a.note.includes('SCADA escalation · Electrical substation')).length,1)
assert(Object.values(g.auxiliary.alarms).some(a=>a.asset==='power'&&a.escalated))
console.log('PASS: persistent alarm escalation without duplicate handover actions')
// Randomized paired all-mode campaign: separate events, one real cash debit,
// actual effects on flow, utility and quality, maintained older saves.
c=fresh();let seed=4309;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
let faults=0,work=0,cost=0,lost=0,esc=0
for(let i=0;i<732;i++){
 for(const [plant,m] of c.mills.entries()){
  if(i===4){configureAuxiliary(m,plant,true,true);configureFlow(m,plant,true,250,true);configureCredit(m,plant,15,30,0);setManagedSupply(m,true);setManagedParts(m,plant,true);setWorkforceEnabled(m,plant,true);setQualityEnabled(m,plant,true);configurePredictive(m,true,65,2)}
  if(!m.auxiliary?.enabled)continue
  if(!m.auxiliary.pending&&random()<.08)queueAuxService(m,auxiliaryAssets[Math.floor(random()*auxiliaryAssets.length)].id)
  if(m.mill.stock<400&&!m.erp.orders.some(p=>['Open','Delayed','Partial'].includes(p.status)))placePurchase(m,0,360)
  for(const co of components)if(m.parts.lots.filter(l=>l.part===co.id).reduce((n,l)=>n+l.qty,0)<1&&!m.parts.orders.some(o=>o.part===co.id&&['Open','Delayed'].includes(o.status)))partPurchase(c,plant,co.id,1,2)
  for(const h of m.qa.holds)scheduleVerification(m,h.batch)
  m.pace=Math.floor(random()*3);m.mill.eventResponse=random()<.5
 }
 const prev=c;c=advanceCampaign(c,c.mills.map(m=>prepare(m,random)),closeShift,random)
 for(const [j,m] of c.mills.entries()){
  const r=m.history.at(-1);assert.equal(prev.mills[j].history.length,i);assert.equal(r.trace.status,'Reconciled');if(!r.auxiliary)continue;const a=r.auxiliary
  assert(a.entries.length===14);assert(a.entries.every(e=>e.closingWear>=0&&e.closingWear<=100&&m.auxiliary.wear[e.id]===e.closingWear));near(a.cost,a.work.reduce((n,w)=>n+w.cost,0))
  assert(r.maintenance>=a.cost);assert(a.appliedDelay<=r.eventHours+1e-6);if(a.inspectHold)assert.equal(r.shipped,0);if(a.paceCap<1)assert(r.pace<=a.paceCap+1e-9)
  faults+=a.failures;work+=a.work.length;cost+=a.cost;lost+=a.appliedDelay;esc+=a.escalations.length
 }
 if(i===300)c=JSON.parse(JSON.stringify(c))
}
const f=corporateStatement(c);near(f.reconcile,0);near(f.closing.balanceDifference,0);near(f.cashDifference,0);assert(faults>0&&work>0&&cost>0&&lost>0&&esc>0)
console.log('PASS: 732 paired shifts',faults,'independent faults',work,'maintenance orders',cost,'actual auxiliary expense',lost.toFixed(2),'h added stops',esc,'escalations; finance and material reconciled')
