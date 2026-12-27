import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign} from '../campaign.js'
import {prepare,closeShift,operatingPlan} from '../fiscal.js'
import {setManagedSupply,placePurchase,cancelPurchase,planMaintenance,cancelMaintenance,enterprisePanel} from '../enterprise.js'
let c=createCampaign('2028-02',{legacy:[],plans:[],fiscal:[]},'fresh'),g=c.mills[0]
g.auto=false;g.plan={delivery:240,slots:2};g.mill.event=0;assert.equal(operatingPlan(g).delivery,240)
assert.equal(setManagedSupply(g,true),true);assert.equal(placePurchase(g,0,120),true);assert.equal(placePurchase(g,1,240),true);assert.equal(setManagedSupply(g,false),false)
assert.equal(placePurchase(g,0,360),true);assert.equal(cancelPurchase(g,'PO-00003'),true);assert.equal(operatingPlan(g).delivery,0)
assert.equal(planMaintenance(g,1,0,1),true);assert.equal(planMaintenance(g,1,0,1),false);assert.equal(planMaintenance(g,2,0,0),true)
assert.equal(planMaintenance(g,0,2,0),true);assert.equal(cancelMaintenance(g,'WO-00003'),true)
const close=()=>{const f=c.mills.map(x=>prepare(x,()=>.99));const before=JSON.stringify(c);const n=advanceCampaign(c,f,closeShift,()=>.99);assert.equal(JSON.stringify(c),before);c=n;g=c.mills[0]}
close();assert.equal(g.index,1);assert.equal(g.cmms.orders[0].status,'Complete');assert.equal(g.cmms.orders[1].status,'Overdue');assert.equal(g.history[0].workOrders.find(w=>w.plannedId).plannedId,'WO-00001')
assert.equal(operatingPlan(g).delivery,120);g.mill.event=1;g.mill.eventResponse=false;close();assert.equal(g.erp.orders[0].status,'Delayed');assert.equal(g.erp.orders[0].received,0);assert.equal(g.history[1].purchaseDeferred,1)
assert.equal(g.cmms.orders[1].status,'Complete');assert.equal(g.erp.orders[0].due,2);assert.equal(operatingPlan(g).delivery,360)
g.mill.event=0;close();assert.equal(g.erp.orders[0].status,'Received');assert.equal(g.erp.orders[1].status,'Received');assert.equal(g.history[2].purchaseReceipts.reduce((a,p)=>a+p.qty,0),360);assert.equal(g.history[2].received,360)
assert.equal(c.mills[1].erp,undefined);assert.equal(c.mills[1].cmms,undefined);assert.equal(setManagedSupply(g,false),true);assert.equal(operatingPlan(g).delivery,240)
assert.ok(enterprisePanel(g,prepare(g,()=>.99).log.at(-1),false).includes('WO-00001'))
console.log('PASS: optional purchasing, lead times, cancellation, actual delayed/received inventory, scoped maintenance, cost and stock records, atomic paired shifts')
