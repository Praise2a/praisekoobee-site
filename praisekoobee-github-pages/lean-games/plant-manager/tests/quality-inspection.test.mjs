import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign} from '../campaign.js'
import {prepare,closeShift,shiftVisual} from '../fiscal.js'
import {setQualityEnabled,scheduleVerification,cancelVerification,qualityCSV,qualitySnapshot,qualityPanel,specs,characteristics} from '../quality-inspection.js'
import {traceProjection} from '../material-trace.js'
import {scadaFrame} from '../scada.js'
import {setWorkforceEnabled,crewRoster,recordAbsence,assignRelief} from '../workforce.js'
const fresh=()=>createCampaign('2028-02',{legacy:[],plans:[],fiscal:[]},'fresh'),stable=()=>.99
let c=fresh(),g=c.mills[0];g.auto=false;g.mill.event=11;g.quality=false;g.pace=2;g.plan={delivery:240,slots:2};g.mill.orders[0].qty=g.mill.orders[0].left=100
const baseline=prepare(g,stable).log.at(-1);assert.equal(baseline.qaInspection,undefined);assert(baseline.shipped>=100)
assert(setQualityEnabled(g,0,true));const after=prepare(g,stable),r=after.log.at(-1),qa=r.qaInspection;assert(qa.samples.length);assert(qa.samples[0].violations.length);assert.equal(qa.samples[0].status,'Quarantined');assert.equal(qa.blocked[0],101);assert(!after.orders[0].ship);assert.equal(r.gross,baseline.gross);assert.equal(r.good,baseline.good);assert.equal(r.scrap,baseline.scrap);assert.deepEqual(prepare(g,stable).log.at(-1).qaInspection,qa);assert.equal(g.qa.holds.length,0);assert(scadaFrame(g,r,shiftVisual(g,r,600)).alarms.some(a=>a.code==='lot-quarantine'))
const close=()=>{c=advanceCampaign(c,c.mills.map(m=>prepare(m,stable)),closeShift,stable);g=c.mills[0]}
close();assert.equal(g.qa.holds[0].batch,g.history[0].trace.batches[0].id);assert.equal(g.history[0].trace.shipments.some(x=>x.order===101),false);assert.equal(g.history[0].qaInspection.samples[0].values.wall.length,5);assert.equal(c.mills[1].qa,undefined);assert(!setQualityEnabled(g,0,false));assert(!scheduleVerification(g,g.qa.holds[0].batch))
g.quality=true;g.pace=0;g.mill.event=0;g.mill.inspectionHold=true;assert(!scheduleVerification(g,g.qa.holds[0].batch));g.mill.inspectionHold=false
const id=g.qa.holds[0].batch;assert(!scheduleVerification(g,id,false));assert(scheduleVerification(g,id));assert(!scheduleVerification(g,id));assert(cancelVerification(g,id));assert(scheduleVerification(g,id));g.manualQualityHold=true
let a=prepare(g,stable),p=a.log.at(-1);assert.equal(p.qaInspection.verified[0].status,'Verified release');assert.equal(p.qaInspection.fee,180);assert.equal(p.checks,1030);assert.equal(p.shipped,0);assert.equal(p.inspectionHold,true);g.manualQualityHold=false
a=prepare(g,stable);p=a.log.at(-1);assert(a.orders[0].ship);assert.equal(p.checks,1030);assert(!p.qaBlockedOrders?.includes(101));const previous=JSON.stringify(c);close();assert.equal(g.qa.holds.some(h=>h.batch===id),false);assert.equal(g.history[1].qaInspection.verified[0].batch,id);assert.equal(g.history[1].checks,1030);assert.equal(g.history[1].trace.shipments.some(s=>s.order===101),true);assert.equal(JSON.parse(previous).mills[0].qa.holds[0].batch,id)
assert(qualityCSV(g,0,'wall').includes('Sorted-prime verification'));assert.equal(qualitySnapshot(g,0,'wall').rows[0].batch,id);assert.equal(qualitySnapshot(g,0,'wall').rows[0].readings.length,5);assert(qualityCSV(g,0,'wall',true).split('\r\n').every(row=>row.split(',').length===5));assert(qualityPanel(c,0,prepare(g,stable).log.at(-1),false).includes('Posted batch samples'))
// Quality staffing absence blocks independent release and produces no invented samples.
c=fresh();g=c.mills[0];setQualityEnabled(g,0,true);setWorkforceEnabled(g,0,true);const qaPerson=crewRoster(0,0).find(x=>x.role==='quality');assert(recordAbsence(g,qaPerson.id,'Sick leave'));let unavailable=prepare(g,stable).log.at(-1);assert(unavailable.qaInspection.samples.length);assert(unavailable.qaInspection.samples.every(s=>s.values===null&&s.status==='Awaiting verification'));assert.equal(unavailable.shipped,0);close();assert(g.qa.holds.length);assert(g.history[0].qaInspection.samples.every(s=>!s.values));assert(!qualitySnapshot(g,0,'wall').rows.length)
// A bad prior trace ledger must hold dispatch, preserve unknown historical readings,
// and recover into the normal verification queue using reconciled opening stock.
c=fresh();g=c.mills[0];setQualityEnabled(g,0,true);close();g.trace.raw[0].remaining+=20;let broken=prepare(g,stable).log.at(-1);assert(broken.qaInspection.globalHold);assert.equal(broken.shipped,0);close();assert(g.qa.untrackedOrders.length);assert.equal(g.history.at(-1).qaInspection.samples.length,0);let recovered=prepare(g,stable).log.at(-1);assert(!recovered.qaInspection.globalHold);assert(recovered.qaInspection.holds.some(h=>h.reason.includes('Prior trace exception')));close();assert(!g.qa.untrackedOrders.length);assert(g.qa.holds.length)

// A year of randomized paired shifts: reconcile physical genealogy, actual costs,
// verify no blocked orders ship, avoid duplicate sample IDs and preserve old saves.
c=fresh();let seed=931;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);const observed=new Set();let measured=0,quarantined=0,released=0
for(let i=0;i<732;i++){
 for(let plant=0;plant<2;plant++){const m=c.mills[plant];if(i===3)setQualityEnabled(m,plant,true);m.quality=random()>.22;m.pace=Math.floor(random()*3);m.mill.eventResponse=random()>.4;m.mill.inspectionHold=random()<.02;for(const h of m.qa?.holds||[])if(random()>.4)scheduleVerification(m,h.batch)}
 const f=c.mills.map(m=>prepare(m,random));const old=c;c=advanceCampaign(c,f,closeShift,random)
 for(let plant=0;plant<2;plant++){const m=c.mills[plant],r=m.history.at(-1),q=r.qaInspection;if(i<3){assert(!q);continue}assert(q);assert.equal(r.trace.status,'Reconciled');assert.equal(r.trace.shipments.some(s=>q.blocked.includes(s.order)),false);assert.equal(r.checks,(r.quality?850:0)+q.fee);assert.equal(r.net,r.receipts-r.cost);assert.equal(q.samples.length,r.trace.batches.length);for(const sample of q.samples){assert(!observed.has(sample.batch));observed.add(sample.batch);assert(r.trace.batches.some(b=>b.id===sample.batch));if(sample.values){measured++;for(const metric of characteristics)assert.equal(sample.values[metric.key].length,5)}if(sample.status==='Quarantined')quarantined++}released+=q.verified.length;assert.equal(old.mills[plant].history.length,i)}
 if(i===180)c=JSON.parse(JSON.stringify(c))
}
assert(measured>50);assert(quarantined>0);assert(released>0);assert(c.mills[0].history.slice(0,3).every(r=>!r.qaInspection));console.log('PASS: deterministic process samples, batch-specific quarantine and paid segregation verification, independent holds, staffing, 732 paired shifts, '+measured+' measured groups, '+quarantined+' quarantines, '+released+' verifications')
