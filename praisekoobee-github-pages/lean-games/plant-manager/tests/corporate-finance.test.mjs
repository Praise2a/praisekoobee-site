import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign} from '../campaign.js'
import {prepare,closeShift} from '../fiscal.js'
import {plantStatement,corporateStatement,financePanel,saveFinanceBudget,budgetGroups} from '../corporate-finance.js'
let c=createCampaign('2028-02',{legacy:[],plans:[],fiscal:[]},'fresh');c.mills[0].project=2
for(let i=0;i<65;i++){const forecasts=c.mills.map(g=>prepare(g,()=>.99));c=advanceCampaign(c,forecasts,closeShift,()=>.99)}
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-5,`${x} vs ${y}`)
for(const g of c.mills){for(const period of ['all','2028-02','2028-03']){
 const s=plantStatement(g,period);near(s.reconcile,0);near(s.closing.balanceDifference,0);near(s.operatingDifference,0);near(s.cashDifference,0);near(Object.values(s.groups).reduce((a,x)=>a+x,0),s.cost);assert.equal(s.partial,false)
}}
const d=corporateStatement(c,'2028-02');assert.equal(d.count,116);near(d.revenue,d.plants.reduce((a,x)=>a+x.revenue,0));near(d.closing.balanceDifference,0);near(d.reconcile,0);assert.ok(d.closing.capex>=18000)
assert.equal(saveFinanceBudget(c.mills[0],'2028-02',{operations:100000,maintenance:25000,capital:18000}),true);assert.equal(saveFinanceBudget(c.mills[0],'2028-02',{operations:-2}),false);assert.equal(c.mills[0].financeBudgets['2028-02'].operations,100000)
assert.equal(saveFinanceBudget(c.mills[1],'2028-02',{operations:200000}),true);assert.ok(financePanel(c,'corporate','2028-02',false).includes('$300,000'))
const missing={...c.mills[0],history:c.mills[0].history.slice(2)};assert.equal(plantStatement(missing,'all').partial,true)
const blank=createCampaign('2028-01',{legacy:[],plans:[],fiscal:[]},'fresh');assert.equal(corporateStatement(blank).revenue,0);assert.equal(corporateStatement(blank).closing.balanceDifference,0)
console.log('PASS: reconciled plant and consolidated statements, calendar periods, depreciation, monthly budgets, partial migration coverage')
