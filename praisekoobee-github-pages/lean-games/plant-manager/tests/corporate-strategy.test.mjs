import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign,extendCampaign} from '../campaign.js'
import {prepare,closeShift} from '../fiscal.js'
import {configureStrategy,scheduleExpansion,cancelExpansion,strategyDirectAllowed,marketTender,quoteTender,submitTender,marketScore,strategyCSV} from '../corporate-strategy.js'
import {enableCareer,syncAuthority,capitalPool,transferOrder} from '../executive.js'
import {enableTreasury,scheduleFinancing} from '../treasury.js'
import {configureCredit} from '../working-capital.js'
import {corporateStatement} from '../corporate-finance.js'
import {validatePortable} from '../portable-campaign.js'
const near=(a,b)=>assert(Math.abs(a-b)<.005,a+' != '+b),stable=()=>.99
let c=createCampaign('2028-04',{legacy:[],plans:[],fiscal:[]},'fresh')
let a=c.mills[0],b=c.mills[1]
const settle=()=>{for(const m of c.mills){m.mill.event=0;m.mill.eventResponse=false};c=advanceCampaign(c,c.mills.map(m=>prepare(m,stable)),closeShift,stable);[a,b]=c.mills}
const balance=()=>{for(const p of [corporateStatement(c),...corporateStatement(c).plants]){near(p.reconcile,0);near(p.operatingDifference,0);near(p.cashDifference,0);near(p.closing.balanceDifference,0)}}
assert(!prepare(a,stable).log[0].strategy)
enableCareer(c);assert(!configureStrategy(c,0));c.profile.level=6;syncAuthority(c)
for(const [i,m] of c.mills.entries()){assert(configureStrategy(c,i));assert(enableTreasury(m,i));assert(configureCredit(m,i,15,30,25));assert(scheduleFinancing(c,i,'Equity',60000))}
b.mill.parallel={lines:[{id:'B',pending:true,installed:false}]};assert.equal(capitalPool(c).committed,24000);assert(!scheduleExpansion(c,0,'power'));delete b.mill.parallel
assert(scheduleExpansion(c,0,'power'));assert.equal(capitalPool(c).committed,24000);assert(!strategyDirectAllowed(c,0,1));assert(!strategyDirectAllowed(c,1,1));assert(!scheduleExpansion(c,1,'water'));assert(cancelExpansion(c,0,a.strategy.projects[0].request));assert.equal(capitalPool(c).committed,0);assert(scheduleExpansion(c,0,'power'));assert(!scheduleExpansion(c,0,'power'))
const before=JSON.stringify(a.strategy),f=prepare(a,stable).log[0];assert.equal(JSON.stringify(a.strategy),before)
assert.equal(f.investment,24000);assert.equal(f.strategy.savings.total,0);assert.equal(f.financing.equity,60000)
assert.equal(quoteTender(c,0,104).win,false);assert(submitTender(c,0,104));assert.equal(marketScore(c).lost,1);assert(!submitTender(c,1,85));assert(!a.mill.orders.some(o=>o.marketTender))
settle()
assert.equal(a.strategy.projects[1].status,'Commissioning');assert.equal(a.history[0].investment,24000);assert.equal(b.history[0].investment,0);assert.equal(a.history[0].financing.equity,60000)
for(let i=1;i<5;i++)settle()
assert.equal(a.strategy.projects[1].status,'Operational');assert(a.history.slice(1,4).every(r=>r.strategy.savings.total===0));const p=a.history.at(-1);assert(p.strategy.savings.total>0);near(p.energy,p.strategy.savings.baselineEnergy*.88);near(p.kWh,p.strategy.savings.baselineKWh*.88);near(p.waterCost,p.strategy.savings.baselineWater)
assert.equal(a.history.reduce((n,r)=>n+r.strategy.capex,0),24000);assert.equal(b.history.reduce((n,r)=>n+r.strategy.capex,0),0);balance()
while(c.index<28)settle();assert(quoteTender(c,0,85).win);assert(submitTender(c,0,85));assert(!submitTender(c,1,85))
const bid=a.strategy.bids.at(-1),id=bid.order
assert.equal(a.mill.orders.filter(o=>o.marketTender===bid.tender).length,1);assert(transferOrder(c,0,id));assert(!a.mill.orders.some(o=>o.marketTender===bid.tender));const moved=b.mill.orders.find(o=>o.marketTender===bid.tender);assert(moved);assert.notEqual(moved.id,id);b.mill.orders=[moved,...b.mill.orders.filter(o=>o!==moved)]
for(let i=0;i<15;i++){b.plan.slots=3;settle()}
const ship=b.history.flatMap(r=>r.strategy.deliveries).filter(d=>d.tender===bid.tender);assert.equal(ship.length,1);assert.equal(ship[0].qty,bid.qty);assert.equal(ship[0].value,bid.price*bid.qty)
assert.equal(marketScore(c).revenue,bid.qty*bid.price);assert.equal(marketScore(c).won,1);assert(b.history.some(r=>r.strategy.deliveries.some(d=>d.tender===bid.tender)&&r.sales>=ship[0].value&&r.credit.events.some(e=>e.type==='AR'&&e.amount===ship[0].value)))
balance();validatePortable(JSON.parse(JSON.stringify(c)))
console.log('PASS exclusive tender win/loss, transfer, real dispatch invoice, committed board allocation, funded one-time expansion and metered savings')
while(c.index<60)settle()
if(a.treasury.cash<60000)assert(scheduleFinancing(c,0,'Equity',60000))
a.mill.event=0
assert(scheduleExpansion(c,0,'water'));settle();for(let i=0;i<7;i++)settle()
const waterRow=a.history.at(-1);assert(waterRow.strategy.assets.includes('water'));near(waterRow.water,waterRow.strategy.savings.baselineWaterVolume*.65);near(waterRow.waterCost,waterRow.strategy.savings.baselineWater*.65);balance()
while(c.index<750){if(c.index===c.limit)extendCampaign(c);if(c.index%28===0&&marketTender(c,1).available)assert(submitTender(c,1,85));settle();if(c.index%60===0)balance()}
assert.equal(c.years,2);assert.equal(a.history.reduce((n,r)=>n+r.strategy.capex,0),42000);assert.equal(a.strategy.projects.filter(x=>x.status==='Operational').length,2);balance();validatePortable(JSON.parse(JSON.stringify(c)))
assert(strategyCSV(c).includes('Meter saving'));assert(strategyCSV(c).includes('Dispatch'));assert(strategyCSV(c).includes('Expansion'))
console.log('PASS 750 shared shifts, recurring market competition, year rollover, actual cash/income/balance-sheet reconciliations')
