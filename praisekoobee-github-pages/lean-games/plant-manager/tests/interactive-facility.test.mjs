import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign,setClock} from '../campaign.js'
import {prepare,closeShift} from '../fiscal.js'
import {weatherPlan,configureWeather} from '../weather-operations.js'
import {weatherFor,livingState} from '../living-yard.js'
import {meetingData,recordMeeting,meetingCSV} from '../management-meeting.js'
import {walkPaths,createWalkPose,moveWalk,stepStation,nearestWalkStation} from '../walk-controller.js'
import {enableTreasury,scheduleFinancing} from '../treasury.js'
import {configureCredit} from '../working-capital.js'
import {configureFlow} from '../production-flow.js'
import {setManagedSupply,placePurchase} from '../enterprise.js'
import {setManagedParts,partPurchase} from '../spare-parts.js'
import {bookPhysical,eligibleCoils} from '../physical-logistics.js'
import {corporateStatement} from '../corporate-finance.js'
import {stamp} from '../campaign.js'
const fresh=()=>createCampaign('2028-01',{legacy:[],plans:[],fiscal:[]},'fresh'),stable=()=>.99,near=(a,b)=>assert(Math.abs(a-b)<1e-5,`${a} != ${b}`)
for(const type of ['yard','mill']){
 let pose=createWalkPose(type),path=walkPaths[type]
 for(let i=0;i<10000;i++){pose=moveWalk(type,pose,Math.sin(i)*2,Math.cos(i)*2,.09,Math.sin(i)*.1);assert(pose.x>=path.minX&&pose.x<=path.maxX&&pose.z>=path.minZ&&pose.z<=path.maxZ&&pose.pitch>=-.65&&pose.pitch<=.52)}
 pose={...createWalkPose(type),x:path.minX}
 for(const station of path.stations){pose=stepStation(type,pose,1);assert.equal(nearestWalkStation(type,pose).id,station.id)}
}
console.log('PASS: visitor camera movement stays within both marked corridors with every department reachable')
let c=fresh(),g=c.mills[0];const close=(r=stable)=>{c=advanceCampaign(c,c.mills.map(m=>prepare(m,r)),closeShift,r);g=c.mills[0]}
let r=prepare(g,stable).log.at(-1);assert(!r.weatherOps);assert(!g.meetings)
assert(enableTreasury(g,0));assert(scheduleFinancing(c,0,'Equity',250000));assert(configureCredit(g,0,15,30,25))
r=prepare(g,stable).log.at(-1);let d=meetingData(c,0,r);assert.equal(d.departments.length,7);assert.equal(d.forecast.good,r.good);assert.equal(d.forecast.net,r.cashNet);assert(recordMeeting(c,0,r));assert(!recordMeeting(c,0,r));assert(!c.mills[1].meetings)
close();assert(g.meetings[0].actual);near(g.meetings[0].actual.net,g.history[0].cashNet);assert.equal(g.history[0].meeting.index,0);assert(meetingCSV(g).includes('Meeting'))
console.log('PASS: actual shift meeting, one record per plant/shift, after-financing result and portable archive history')
c=fresh();g=c.mills[0];let snow=0;while(weatherFor(stamp(g,snow))!=='Snow')snow+=2
setClock(c,{index:snow,elapsed:0});g=c.mills[0];g.auto=false;g.plan={delivery:240,rush:true,slots:2,service:-1};g.mill.event=0;assert(configureWeather(g,true))
r=prepare(g,stable).log.at(-1);assert.equal(r.weatherOps.weather,'Snow');assert(!r.weatherOps.closed);assert.equal(r.received,120);assert.equal(r.expedited,60);assert.equal(r.slots,1);assert.equal(r.eventCost,650)
close();assert.equal(g.history.at(-1).weatherOps.extraCost,650);assert.equal(g.history.at(-1).trace.status,'Reconciled')
g.mill.event=0;g.plan.delivery=240;g.plan.rush=true;assert(setManagedParts(g,0,true));assert(partPurchase(c,0,'form-finish',1,1));const coil=eligibleCoils(g)[0];if(coil)assert(bookPhysical(c,0,'coil',coil.id))
r=prepare(g,stable).log.at(-1);assert(r.weatherOps.closed);assert.equal(r.received,0);assert.equal(r.expedited,0);assert.equal(r.slots,0);assert.equal(r.eventCost,350);if(coil){assert.equal(r.physical.departures.length,0);assert(r.physical.delayed.some(x=>x.reason.includes('snow')))}
close();assert.equal(g.history.at(-1).received,0);assert.equal(g.history.at(-1).shipped,0);assert(meetingCSV(g).includes('Weather operation'));assert(configureWeather(g,false));assert(!prepare(g,stable).log.at(-1).weatherOps)
console.log('PASS: same shared day/night weather, actual reduced receipts, slot closure, supplier/transfer delay and charged yard preparation')
// One full year with weather, MRP, trade terms and real interplant movements.
c=fresh();let seed=1620;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);let snowShifts=0,rainShifts=0,blocked=0,cost=0,records=0
for(let i=0;i<732;i++){
 for(const [p,m] of c.mills.entries()){
  if(i===0){configureWeather(m,true);configureFlow(m,p,true,250,true);configureCredit(m,p,15,30,0);setManagedSupply(m,true);setManagedParts(m,p,true)}
  if(m.mill.stock<450&&!m.erp.orders.some(o=>['Open','Partial','Delayed'].includes(o.status)))placePurchase(m,0,360)
  if(random()<.09){const co=eligibleCoils(m)[0];if(co)bookPhysical(c,p,'coil',co.id)}
  if(i%20===0){const r=prepare(m,random).log.at(-1);assert(recordMeeting(c,p,r))}
  m.mill.eventResponse=random()<.7
 }
 c=advanceCampaign(c,c.mills.map(m=>prepare(m,random)),closeShift,random)
 for(const m of c.mills){const r=m.history.at(-1),w=r.weatherOps;assert.equal(r.trace.status,'Reconciled');assert.equal(w.weather,weatherFor(r.date));if(w.closed){assert.equal(r.received,0);assert.equal(r.expedited,0);assert.equal(r.slots,0);assert.equal(r.shipped,0);assert.equal(r.physical?.departures.length||0,0);blocked++}if(w.weather==='Snow')snowShifts++;if(w.weather==='Rain')rainShifts++;cost+=w.extraCost;if(r.meeting){assert(r.meeting.actual);near(r.meeting.actual.net,r.cashNet??r.net);records++}}
 if(i===270)c=JSON.parse(JSON.stringify(c))
}
const st=corporateStatement(c);near(st.reconcile,0);near(st.cashDifference,0);near(st.closing.balanceDifference,0);assert(snowShifts>0&&rainShifts>0&&blocked>0&&cost>0&&records>0)
console.log('PASS: 732 paired shifts',snowShifts,'snow',rainShifts,'rain',blocked,'carrier holds',cost,'actual weather cost',records,'posted meetings; balances reconcile')
