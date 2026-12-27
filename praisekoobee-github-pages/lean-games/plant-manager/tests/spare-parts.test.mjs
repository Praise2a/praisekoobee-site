import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign} from '../campaign.js'
import {prepare,closeShift,shiftVisual} from '../fiscal.js'
import {setManagedParts,partPurchase,cancelPartPurchase,partQuote,spareCSV,sparePanel} from '../spare-parts.js'
import {partCatalog,partFor,partLead,countPart,emergencyPart} from '../spare-catalog.js'
import {planMaintenance} from '../enterprise.js'
import {enableCareer,syncAuthority} from '../executive.js'
import {setWorkforceEnabled,crewRoster,recordAbsence} from '../workforce.js'
import {plantStatement,corporateStatement} from '../corporate-finance.js'
import {scadaFrame} from '../scada.js'
import {setQualityEnabled,scheduleVerification} from '../quality-inspection.js'
const fresh=()=>createCampaign('2028-02',{legacy:[],plans:[],fiscal:[]},'fresh'),stable=()=>.99
let c=fresh(),g=c.mills[0];g.auto=false;g.plan={delivery:240,slots:2};g.mill.event=0
const baseline=prepare(g,stable).log.at(-1);assert.equal(baseline.parts,undefined);assert(setManagedParts(g,0,true));assert.equal(g.parts.lots.length,9);assert.equal(c.mills[1].parts,undefined)
const close=(random=stable)=>{c=advanceCampaign(c,c.mills.map(m=>prepare(m,random)),closeShift,random);g=c.mills[0]}
assert(planMaintenance(g,1,0,0,'weld-inductor'));const r=prepare(g,stable).log.at(-1);assert.equal(r.parts.issues[0].part,'weld-inductor');assert.equal(r.parts.issues[0].cost,3250);assert.equal(r.maintenance,4900);assert.equal(r.parts.closing['weld-inductor'],0);assert.equal(r.openKits,r.closeKits);assert.deepEqual(prepare(g,stable).log.at(-1).parts,r.parts);assert.equal(countPart(g.parts.lots,'weld-inductor'),1);close();assert.equal(g.cmms.orders[0].status,'Complete');assert.equal(countPart(g.parts.lots,'weld-inductor'),0);assert.equal(g.history[0].parts.issues[0].lot,'N-OPEN-SP-HF-01');assert.equal(g.history[0].parts.lots,undefined)
assert(planMaintenance(g,1,0,0,'weld-inductor'));g.mill.event=0;g.failureRoll=.99;let p=prepare(g,stable).log.at(-1);assert.equal(p.parts.deferred[0].missing[0],'weld-inductor');assert.equal(p.pm,0);assert.equal(p.parts.issues.length,0);assert(scadaFrame(g,p,shiftVisual(g,p,100)).alarms.some(a=>a.code==='spare-stockout'))
assert(partPurchase(c,0,'weld-inductor',1,2));const po=g.parts.orders[0];assert.equal(po.commitment,6880);assert.equal(po.due,g.index+partLead('weld-inductor',1));assert(!setManagedParts(g,0,false));assert(partPurchase(c,0,'saw-blade',0,1));assert(cancelPartPurchase(g,g.parts.orders[1].id));close();assert.equal(g.cmms.orders[1].status,'Waiting for parts')
while(c.index<po.due){g.mill.event=0;g.failureRoll=.99;close()}
g.mill.event=1;g.mill.eventResponse=false;g.failureRoll=.99;p=prepare(g,stable).log.at(-1);assert.equal(p.parts.receipts.length,0);assert.equal(p.parts.delayed[0].id,po.id);close();assert.equal(g.parts.orders[0].status,'Delayed');assert.equal(g.parts.orders[0].due,c.index)
// Actual receiving staffing can defer due shipments independently.
assert(setWorkforceEnabled(g,0,true));const person=crewRoster(0,g.index).find(x=>x.role==='security');assert(recordAbsence(g,person.id,'Sick leave'));g.mill.event=0;g.failureRoll=.99;p=prepare(g,stable).log.at(-1);assert.match(p.parts.delayed[0].reason,/Receiving crew/);close();g.mill.event=0;g.failureRoll=.99;p=prepare(g,stable).log.at(-1);assert.equal(p.parts.receipts[0].id,po.id);assert.equal(p.parts.freight,380);assert.equal(p.parts.issues[0].lot,po.id);assert.equal(p.parts.closing['weld-inductor'],1);assert.equal(p.maintenance,5280);close();assert.equal(g.parts.orders[0].status,'Received');assert.equal(g.cmms.orders[1].status,'Complete');assert.equal(countPart(g.parts.lots,'weld-inductor'),1);assert(spareCSV(g).includes(po.id));assert(spareCSV(g).includes('Missing packs'));assert(sparePanel(c,0,prepare(g,stable).log.at(-1),false).includes('Component stores'))
// Whole-asset PM requires all three packs, without consuming a partial basket.
c=fresh();g=c.mills[0];setManagedParts(g,0,true);g.auto=false;g.mill.event=0;g.parts.lots=g.parts.lots.filter(l=>l.part!=='weld-squeeze');planMaintenance(g,1,0,0);p=prepare(g,stable).log.at(-1);assert.equal(p.pm,0);assert.equal(p.parts.issues.length,0);assert.equal(p.parts.closing['weld-inductor'],1);assert.deepEqual(p.parts.deferred[0].missing,['weld-squeeze'])
// Corrective repair of a truly missing pack: premium and delay, without phantom stock.
c=fresh();g=c.mills[0];setManagedParts(g,0,true);g.auto=false;g.mill.event=0;g.mill.wear=[25,98,28];g.failureRoll=0;const stocked=prepare(g,stable).log.at(-1);assert(stocked.failures);assert.equal(stocked.parts.issues[0].part,'weld-inductor');g.parts.lots=g.parts.lots.filter(l=>l.part!=='weld-inductor');p=prepare(g,stable).log.at(-1);const em=emergencyPart('weld-inductor');assert.equal(p.parts.emergencyCost,em.unit);assert.equal(p.parts.emergencyHours,em.delay);assert.equal(p.repair-stocked.repair,em.delay);assert.equal(p.maintenance-stocked.maintenance,em.unit-partFor('weld-inductor').unit);assert(p.good<stocked.good);assert.equal(p.parts.closing['weld-inductor'],0);assert(scadaFrame(g,p,shiftVisual(g,p,100)).alarms.some(a=>a.code==='spare-expedite'));close();assert.equal(g.history[0].parts.emergencyCost,em.unit)
// Expediting comes from an external service provider, even if stores could not receive.
// No discretionary purchase can evade a player's graded authority.
c=fresh();g=c.mills[0];setManagedParts(g,0,true);enableCareer(c);assert(!partPurchase(c,0,'saw-blade',0,1));c.profile.level=2;syncAuthority(c);assert(partPurchase(c,0,'saw-blade',0,3));assert(!partPurchase(c,0,'weld-inductor',0,1));assert(!partPurchase(c,0,'saw-blade',0,5));assert(partPurchase(c,0,'saw-blade',0,1));assert(!partPurchase(c,0,'saw-blade',0,2));assert.equal(partQuote('saw-blade',0,1),610)
// Randomized year: both mills, QA, workforce, supplier delays, actual stock issues,
// no duplicate lot references and all cash / profit / balance-sheet identities.
c=fresh();let seed=615,random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),used=0,emergency=0,deferred=0,received=0
for(let i=0;i<732;i++){
 for(const [plant,m] of c.mills.entries()){
  if(i===5){setManagedParts(m,plant,true);setQualityEnabled(m,plant,true);setWorkforceEnabled(m,plant,true)}
  m.quality=random()>.1;m.pace=Math.floor(random()*3);m.mill.eventResponse=random()>.5
  if(m.parts?.enabled){const part=partCatalog[Math.floor(random()*partCatalog.length)];if(random()>.65&&countPart(m.parts.lots,part.id)<3)partPurchase(c,plant,part.id,random()>.7?1:0,2);if(random()>.85)planMaintenance(m,part.asset,0,0,part.id);if(random()>.95)recordAbsence(m,crewRoster(plant,m.index).find(x=>x.role==='security').id,'Sick leave');for(const h of m.qa.holds)scheduleVerification(m,h.batch)}
 }
 const before=c;c=advanceCampaign(c,c.mills.map(m=>prepare(m,random)),closeShift,random)
 for(let plant=0;plant<2;plant++){const m=c.mills[plant],r=m.history.at(-1),parts=r.parts;if(i<5){assert(!parts);continue}assert(parts);assert.equal(r.openKits,r.closeKits);assert.equal(r.trace.status,'Reconciled');assert(Math.abs(r.cost-(r.receipts-r.net))<1e-7);assert(Math.abs((parts.issueCost+parts.emergencyCost)-(r.workOrders||[]).reduce((a,w)=>a+(w.partCost||0),0))<1e-6);assert(r.maintenance+1e-7>=parts.issueCost+parts.emergencyCost+parts.freight);for(const part of partCatalog){const id=part.id;assert.equal(parts.closing[id],countPart(m.parts.lots,id));assert(parts.closing[id]>=0);assert.equal(parts.opening[id]+parts.receipts.filter(v=>v.part===id).reduce((n,v)=>n+v.qty,0)-parts.issues.filter(v=>v.part===id&&!v.emergency).length,parts.closing[id])}assert.equal(before.mills[plant].history.length,i);used+=parts.issues.length;emergency+=parts.issues.filter(v=>v.emergency).length;deferred+=parts.deferred.length;received+=parts.receipts.length}
 if(i===190)c=JSON.parse(JSON.stringify(c))
}
const finance=corporateStatement(c);assert(Math.abs(finance.reconcile)<1e-5);assert(Math.abs(finance.closing.balanceDifference)<1e-5);assert(Math.abs(finance.cashDifference)<1e-5);assert(used&&emergency&&deferred&&received);console.log('PASS: stores, exact cost, FIFO references, priority PO and delayed receipt, atomic PM, corrective emergency, career authority, 732 paired shifts; '+used+' issues, '+emergency+' emergency parts, '+deferred+' PM deferrals, '+received+' receipts; consolidated finances reconcile')
