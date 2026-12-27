import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign,extendCampaign} from '../campaign.js'
import {prepare,closeShift} from '../fiscal.js'
import {configureFinishing,bookFinishCapacity,cancelFinishCapacity,finishingCSV,finishingVisual} from '../finishing.js'
import {configureFlow} from '../production-flow.js'
import {setQualityEnabled,scheduleVerification} from '../quality-inspection.js'
import {configureAuxiliary} from '../auxiliary-scada.js'
import {configureCredit} from '../working-capital.js'
import {setWorkforceEnabled,recordAbsence} from '../workforce.js'
import {configureDisruptions} from '../disruptions.js'
import {corporateStatement} from '../corporate-finance.js'
const fresh=()=>createCampaign('2028-04',{legacy:[],plans:[],fiscal:[]},'fresh'),stable=()=>.99,near=(a,b)=>assert(Math.abs(a-b)<1e-5,a+' != '+b)
let c=fresh(),g=c.mills[0]
const close=(rand=stable)=>{c=advanceCampaign(c,c.mills.map(m=>prepare(m,rand)),closeShift,rand);g=c.mills[0]}
assert(!prepare(g,stable).log.at(-1).finishing)
g.mill.orders=[{id:991,sku:0,qty:200,left:200,release:1,due:10,price:900,ship:0}]
g.mill.stock=350;g.auto=false;g.plan.delivery=0;g.plan.service=-1
assert(configureFinishing(g,0,true));assert(setWorkforceEnabled(g,0,true))
assert(recordAbsence(g,'N-D-08','Vacation',1));const a=prepare(g,stable).log.at(-1)
assert(a.finishing.stages[1].capacity===0);assert(a.finishing.stages[0].processed>0);assert(a.finishing.stages[3].processed===0);assert(a.shipped===0);close();assert(!configureFinishing(g,0,false))
assert(bookFinishCapacity(c,0,'coated'));assert(cancelFinishCapacity(g));assert(bookFinishCapacity(c,0,'coated'));g.mill.event=0;close()
let r=g.history.at(-1);assert(r.finishing.extraCost===750);assert(r.finishing.stages[2].capacity===270);assert(r.finishingCost===r.finishing.cost);assert(g.finishing.extra===null);assert(r.trace.status==='Reconciled')
for(let i=0;i<6&&g.mill.orders.some(o=>!o.ship);i++){g.mill.event=0;close()}
assert(g.mill.orders.every(o=>o.ship));assert(g.history.some(r=>r.shipped===200))
assert(finishingCSV(g).includes('verified'));const view=finishingVisual(g.history.find(r=>r.finishing.stages[3].processed>0),6,true);assert(view.moving&&view.progress>0);assert(!finishingVisual(g.history.find(r=>r.finishing.stages[3].processed>0),6,false).moving);assert(configureFinishing(g,0,false))
console.log('PASS: real lot progression, unavailable inspector, capacity purchase charges once, actual shipping gated, mass/trace reconciliation')
c=fresh();g=c.mills[0];let seed=2981;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
for(const [i,m] of c.mills.entries()){configureFinishing(m,i,true);configureFlow(m,i,true,250,true);setQualityEnabled(m,i,true);configureAuxiliary(m,i,true,true);configureCredit(m,i,15,30,25);setWorkforceEnabled(m,i,true);configureDisruptions(m,i,true)}
let cost=0,processed=0,dispatch=0,carry=0
for(let i=0;i<750;i++){
 if(c.index===c.limit)extendCampaign(c)
 for(const [plant,m] of c.mills.entries()){
  if(i%35===0)bookFinishCapacity(c,plant,'coated')
  for(const h of m.qa.holds)scheduleVerification(m,h.batch)
  m.mill.eventResponse=random()<.6
 }
 close(random)
 for(const m of c.mills){const r=m.history.at(-1),f=r.finishing;assert(r.trace.status==='Reconciled',r.trace.error);near(f.openingT+r.good-r.shipped,f.closingT);near(f.closingT,r.yard);near(f.readyT+f.wipT,r.yard);assert(f.stages.every(s=>s.processed<=s.capacity+1e-5));assert(f.entries.every(e=>e.produced+1e-5>=e.prepared&&e.prepared+1e-5>=e.verified&&e.verified+1e-5>=e.coated&&e.coated+1e-5>=e.packed));cost+=r.finishingCost;processed+=f.stages[3].processed;dispatch+=r.shipped;carry+=f.wipT>1e-5}
 if(i===300)c=JSON.parse(JSON.stringify(c))
}
const fs=corporateStatement(c);assert(Math.abs(fs.cashDifference)<.005);assert(Math.abs(fs.closing.balanceDifference)<.005);assert(cost>0&&processed>0&&dispatch>0&&carry>0)
console.log('PASS: 750 paired shifts, cross-year continuation,',Math.round(processed),'packed t',Math.round(dispatch),'dispatched t',carry,'WIP shifts,',Math.round(cost),'actual finishing expense; consolidated balances reconcile')
