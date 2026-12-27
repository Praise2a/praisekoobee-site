import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign,extendCampaign} from '../campaign.js'
import {prepare,closeShift} from '../fiscal.js'
import {configureProcurement,approveContract,purchaseQuote,supplierDeferred,supplierScore,procurementCSV} from '../procurement.js'
import {setManagedSupply,placePurchase,cancelPurchase} from '../enterprise.js'
import {configureCredit} from '../working-capital.js'
import {configureFlow} from '../production-flow.js'
import {configureFinishing} from '../finishing.js'
import {setQualityEnabled,scheduleVerification} from '../quality-inspection.js'
import {configureAuxiliary} from '../auxiliary-scada.js'
import {configureDisruptions} from '../disruptions.js'
import {bookPhysical,eligibleCoils} from '../physical-logistics.js'
import {enableCareer} from '../executive.js'
import {corporateStatement} from '../corporate-finance.js'
const fresh=()=>createCampaign('2028-04',{legacy:[],plans:[],fiscal:[]},'fresh'),stable=()=>.99,near=(a,b)=>assert(Math.abs(a-b)<1e-5,a+' != '+b)
let c=fresh(),g=c.mills[0]
const close=(rand=stable)=>{c=advanceCampaign(c,c.mills.map(m=>prepare(m,rand)),closeShift,rand);g=c.mills[0]}
assert(!configureProcurement(g,0,true));setManagedSupply(g,true);assert(configureProcurement(g,0,true))
enableCareer(c);assert(!approveContract(c,0,2,1200,60));c.executive.enabled=false
assert(approveContract(c,0,2,1200,60));assert(!approveContract(c,0,2,1200,60));assert(!configureProcurement(g,0,false));assert(!setManagedSupply(g,false))
assert.equal(purchaseQuote(g,2,120).unitPrice,642);assert(placePurchase(g,2,120));let po=g.erp.orders[0];assert.equal(po.commercial.unitPrice,642);assert.equal(po.commercial.days,45);assert.equal(po.due,4)
assert(cancelPurchase(g,po.id));assert(placePurchase(g,2,360));assert(placePurchase(g,2,360));assert(placePurchase(g,2,360));assert.equal(purchaseQuote(g,2,240).plan,'Spot');assert(placePurchase(g,2,120));assert.equal(purchaseQuote(g,2,120).plan,'Spot')
assert(configureCredit(g,0,15,30,25));g.mill.stock=0;g.scadaHold=true;g.auto=false;g.plan.service=-1
for(let i=0;i<6;i++){g.mill.event=0;close()}
assert(g.trace.raw.some(x=>x.commercial?.contract))
assert(g.history.every(r=>r.steel===0&&r.credit.apAccrued===0))
const coil=eligibleCoils(g).find(x=>x.commercial?.contract);assert(coil);assert(bookPhysical(c,0,'coil',coil.id));g.scadaHold=true;c.mills[1].scadaHold=true;configureCredit(c.mills[1],1,15,15,0);c.mills[1].auto=false;c.mills[1].plan.delivery=0;g.mill.event=0;c.mills[1].mill.event=0;close();g.mill.event=0;c.mills[1].mill.event=0;close()
assert(c.mills[1].trace.raw.some(x=>x.id===coil.id&&x.commercial.unitPrice===642))
g.scadaHold=false;g.mill.event=0;let before=prepare(g,stable).log.at(-1);assert(before.procurement.consumption.some(x=>x.contract&&x.days===45));assert(before.steel<before.gross*680);close()
let r=g.history.at(-1);near(r.steel,r.procurement.actual);assert(r.credit.events.some(x=>x.kind==='Invoice issued'&&x.account==='Integrated steel producer'&&x.due-r.index===90))
c.mills[1].scadaHold=false;for(let i=0;i<3;i++){c.mills[1].mill.event=0;close()}assert(c.mills[1].history.some(r=>r.procurement?.consumption.some(x=>x.contract&&x.days===45)));assert(c.mills[1].history.some(r=>r.credit?.events.some(x=>x.kind==='Invoice issued'&&x.account==='Integrated steel producer'&&x.due-r.index===90)));assert(procurementCSV(g).includes('Integrated steel producer'));assert(procurementCSV(g).includes('Identified coil issue'));assert(supplierScore(g,2).closed>0)
for(let i=c.index;i<61;i++){g.mill.event=0;close()}
assert(g.procurement.contracts[0].status==='Settled');assert.equal(g.procurement.contracts[0].fee,0)
console.log('PASS: supplier authority, fixed contract terms, priced consigned receipts without billing, preserved terms on physical transfer, actual priced consumption and supplier invoice')
c=fresh();g=c.mills[0];setManagedSupply(g,true);configureProcurement(g,0,true);approveContract(c,0,1,1200,60);placePurchase(g,1,360);for(let i=0;i<62;i++){g.mill.event=0;close()}
assert.equal(g.procurement.contracts[0].fee,840*8);assert.equal(g.procurement.contracts[0].closed,59);assert.equal(g.history.reduce((n,r)=>n+(r.procurement?.shortfallFee||0),0),840*8)
console.log('PASS: actual contractual unbooked volume shortfall is charged once at expiration')
c=fresh();g=c.mills[0];let seed=2981;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
for(const [i,m] of c.mills.entries()){setManagedSupply(m,true);configureProcurement(m,i,true);configureFlow(m,i,true,250,true);configureFinishing(m,i,true);configureCredit(m,i,15,30,25);setQualityEnabled(m,i,true);configureAuxiliary(m,i,true,true);configureDisruptions(m,i,true)}
let actual=0,variance=0,charges=0,withTerms=0,delays=0,transfers=0
for(let i=0;i<750;i++){
 if(c.index===c.limit)extendCampaign(c)
 for(const [plant,m] of c.mills.entries()){
  if(i%60===0)approveContract(c,plant,(i/60+plant)%3,1200,60)
  if(m.mill.stock<600&&m.erp.orders.filter(p=>['Open','Delayed','Partial'].includes(p.status)).length<2)placePurchase(m,Math.floor(random()*3),360)
  for(const h of m.qa.holds)scheduleVerification(m,h.batch)
  if(i%17===0){const coil=eligibleCoils(m).find(x=>x.commercial);if(coil&&bookPhysical(c,plant,'coil',coil.id))transfers++}
  m.mill.eventResponse=random()<.6
 }
 close(random)
 for(const m of c.mills){const r=m.history.at(-1);assert.equal(r.trace.status,'Reconciled',r.trace.error);near(r.steel,r.procurement.actual);near(r.procurement.consumption.reduce((n,x)=>n+x.qty,0),r.gross);actual+=r.steel;variance+=r.procurement.variance;charges+=r.procurement.shortfallFee;withTerms+=r.procurement.consumption.some(x=>x.contract)}
 if(i===300)c=JSON.parse(JSON.stringify(c))
}
delays=c.mills.reduce((n,m)=>n+m.erp.orders.reduce((a,p)=>a+(p.supplierDelays||0),0),0)
const fs=corporateStatement(c);assert(Math.abs(fs.cashDifference)<.005);assert(Math.abs(fs.closing.balanceDifference)<.005);assert(actual>0&&withTerms>0&&delays>0&&transfers>0)
console.log('PASS: 750 paired shifts',Math.round(actual),'actual steel expense',Math.round(variance),'price variance',withTerms,'contract consumption shifts',delays,'supplier delays',transfers,'physical transfers',charges,'actual shortfall expense; finances reconcile')
