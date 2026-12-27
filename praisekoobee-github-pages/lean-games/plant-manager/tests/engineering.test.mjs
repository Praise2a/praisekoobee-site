import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign} from '../campaign.js'
import {prepare,closeShift} from '../fiscal.js'
import {ensureCampaignId,validStudy,applyUnifiedStudy,labEvidence,labRecordsCSV,engineeringPanel} from '../engineering.js'
const c=createCampaign('2028-02',{legacy:[],plans:[],fiscal:[]},'fresh'),g=c.mills[0];ensureCampaignId(c)
g.mill.event=0;g.auto=false;g.plan={delivery:240,slots:2};g.quality=false
const d=(lab,value,mill=0,shift=c.index)=>({campaign:c.uid,mill,shift,lab,value,stamp:Date.now()})
assert.equal(validStudy(d(0,40,1),c,0,0),false);assert.equal(applyUnifiedStudy(c,0,0,d(0,40,0,3)),false)
const initial=d(0,40);assert.equal(applyUnifiedStudy(c,0,0,initial),true);assert.equal(g.mill.inspectionHold,true);assert.equal(applyUnifiedStudy(c,0,0,initial),false);assert.equal(c.mills[1].mill.inspectionHold,undefined)
g.mill.orders[0].left=0
assert.equal(applyUnifiedStudy(c,0,1,d(1,4)),true);assert.equal(g.quality,true)
assert.equal(applyUnifiedStudy(c,0,2,d(2,1)),true);assert.equal(g.project,2)
assert.equal(applyUnifiedStudy(c,0,4,d(4,1)),true);assert.equal(g.mill.calendar[g.mill.day].service,1)
assert.equal(applyUnifiedStudy(c,0,5,d(5,1)),true);assert.equal(g.actions.length,1)
assert.equal(applyUnifiedStudy(c,0,6,d(6,1)),true);assert.equal(g.plan.rush,true)
const r=prepare(g,()=>.99).log.at(-1);assert.equal(r.shipped,0);assert.equal(r.investment,18000);assert.equal(r.checks,850);assert.equal(r.expedited,120);assert.equal(r.labDecisions.length,6);assert.equal(labEvidence(g,r).length,9)
const n=advanceCampaign(c,[prepare(g,()=>.99),prepare(c.mills[1],()=>.99)],closeShift,()=>.99);assert.equal(n.mills[0].history[0].labDecisions.length,6);assert.equal(n.mills[0].mill.installed.includes(1),true);assert.equal(n.mills[1].history[0].labDecisions.length,0)
assert.equal(applyUnifiedStudy(n,0,0,d(0,5,0,n.index)),true);n.mills[0].manualQualityHold=true;assert.equal(prepare(n.mills[0],()=>.99).log.at(-1).inspectionHold,true);assert.equal(n.mills[0].mill.inspectionHold,false)
assert.equal(prepare(n.mills[0],()=>.99).log.at(-1).investment,0);const rec=d(0,40,0,n.index);rec.stamp+=1000;assert.equal(applyUnifiedStudy(n,0,0,rec),true);assert.equal(n.mills[0].mill.inspectionHold,true)
assert.ok(labRecordsCSV(n.mills[0],4).includes('workOrders'));assert.ok(labRecordsCSV(n.mills[0],3).includes('2028-02-01'));assert.ok(engineeringPanel(n,0,r,{getItem:()=>null},false).includes('campaign='))
console.log('PASS: scoped lab evidence, current-shift validation, budgeted model effects, durable records, independent safety restriction, CSV')
