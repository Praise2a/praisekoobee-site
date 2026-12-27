import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign,extendCampaign} from '../campaign.js'
import {prepare,closeShift,shiftVisual} from '../fiscal.js'
import {configureInterlocks,acknowledgeTrip,requestVerification,cancelVerificationRequest,interlockCSV} from '../interlocks.js'
import {configureAuxiliary} from '../auxiliary-scada.js'
import {setWorkforceEnabled,recordAbsence} from '../workforce.js'
import {configureCredit} from '../working-capital.js'
import {configureFlow} from '../production-flow.js'
import {configureFinishing} from '../finishing.js'
import {configureDisruptions} from '../disruptions.js'
import {setQualityEnabled,scheduleVerification} from '../quality-inspection.js'
import {enableCareer} from '../executive.js'
import {corporateStatement} from '../corporate-finance.js'
import {scadaFrame} from '../scada.js'
const fresh=()=>createCampaign('2028-04',{legacy:[],plans:[],fiscal:[]},'fresh'),stable=()=>.99
let c=fresh(),g=c.mills[0];const close=(rand=stable)=>{c=advanceCampaign(c,c.mills.map(m=>prepare(m,rand)),closeShift,rand);g=c.mills[0]}
assert(!prepare(g,stable).log.at(-1).interlocks);assert(configureInterlocks(g,true));g.mill.event=7;g.mill.eventResponse=false;close()
let x=g.interlocks.trips[0];assert(x.type==='power'&&x.status==='Latched');g.mill.event=0;assert(!configureInterlocks(g,false));assert(!requestVerification(c,0,x.id));let r=prepare(g,stable).log.at(-1);assert.equal(r.gross,0);assert(r.interlocks.rollingHold);assert(scadaFrame(g,r,shiftVisual(g,r,360)).alarms.some(a=>a.code==='latched-trip'))
assert(acknowledgeTrip(g,x.id));assert.equal(prepare(g,stable).log.at(-1).gross,0);enableCareer(c);assert(!requestVerification(c,0,x.id));c.executive.enabled=false
assert(requestVerification(c,0,x.id));assert(cancelVerificationRequest(g,x.id));assert(requestVerification(c,0,x.id));assert(setWorkforceEnabled(g,0,true));assert(recordAbsence(g,'N-N-12','Vacation',1));r=prepare(g,stable).log.at(-1);assert(r.interlocks.rollingHold&&r.interlocks.checks[0].status==='Deferred'&&r.interlocks.fee===0);close();g.mill.event=0
r=prepare(g,stable).log.at(-1);assert(!r.interlocks.rollingHold&&r.interlocks.fee===150);assert(r.gross>0);const old=JSON.stringify(g.interlocks);assert.equal(JSON.stringify(g.interlocks),old);close();assert.equal(g.interlocks.trips[0].status,'Verified release');assert.equal(g.history.at(-1).interlocks.fee,150);assert.equal(prepare(g,stable).log.at(-1).interlocks.fee,0)
assert(interlockCSV(g).includes('150'));assert(configureInterlocks(g,false))
console.log('PASS: actual power event latch, no acknowledgment bypass, career authority, deferred absent supervisor, paid verification and recorded release')
c=fresh();g=c.mills[0];configureInterlocks(g,true);configureAuxiliary(g,0,true,false);g.auxiliary.wear.ut=100;g.auxRolls=Object.fromEntries(Object.keys(g.auxiliary.wear).map(k=>[k,k==='ut'?0:.99]));g.failureRoll=.99
close();x=g.interlocks.trips.find(x=>x.type==='inspection');assert(x);g.mill.event=0;r=prepare(g,stable).log.at(-1);assert(r.interlocks.dispatchHold&&r.slots===0);assert(acknowledgeTrip(g,x.id));assert(requestVerification(c,0,x.id));g.manualQualityHold=true;assert(prepare(g,stable).log.at(-1).interlocks.dispatchHold);g.manualQualityHold=false;assert(!prepare(g,stable).log.at(-1).interlocks.dispatchHold);close();assert.equal(g.interlocks.trips.find(t=>t.id===x.id).status,'Verified release')
console.log('PASS: independent actual UT fault trips dispatch, manual hold blocks check, restoration keeps separate constraints')
c=fresh();g=c.mills[0];let seed=2981;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
for(const [i,m] of c.mills.entries()){configureInterlocks(m,true);configureFlow(m,i,true,250,true);configureFinishing(m,i,true);setQualityEnabled(m,i,true);configureAuxiliary(m,i,true,true);configureCredit(m,i,15,30,25);setWorkforceEnabled(m,i,true);configureDisruptions(m,i,true)}
let fees=0,holds=0,newTrips=0,clears=0
for(let i=0;i<750;i++){
 if(c.index===c.limit)extendCampaign(c)
 for(const [plant,m] of c.mills.entries()){
  for(const h of m.qa.holds)scheduleVerification(m,h.batch)
  for(const t of m.interlocks.trips.filter(x=>x.status==='Latched')){if(t.ack==null)acknowledgeTrip(m,t.id);if(random()<.75)requestVerification(c,plant,t.id)}
  m.mill.eventResponse=random()<.6
 }
 close(random)
 for(const m of c.mills){const r=m.history.at(-1),p=r.interlocks;assert.equal(r.trace.status,'Reconciled',r.trace.error);if(p.rollingHold)assert.equal(r.gross,0);if(p.dispatchHold)assert.equal(r.shipped,0);assert(r.checks>=p.fee);fees+=p.fee;holds+=p.rollingHold||p.dispatchHold;newTrips+=p.newTrips.length;clears+=p.checks.filter(x=>x.status==='Verified release').length}
 if(i===300)c=JSON.parse(JSON.stringify(c))
}
const fs=corporateStatement(c);assert(Math.abs(fs.cashDifference)<.005);assert(Math.abs(fs.closing.balanceDifference)<.005);assert(fees&&holds&&newTrips&&clears)
console.log('PASS: 750 paired shifts',newTrips,'actual trips',clears,'verified releases',holds,'held shifts',fees,'actual recovery expense; corporate balances reconcile')
