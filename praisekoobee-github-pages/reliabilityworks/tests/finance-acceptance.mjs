import assert from 'node:assert/strict'
import {create,step,request,action} from '../engine.mjs'
import {recruit} from '../crew.mjs'
import * as E from '../enterprise.mjs'
import * as F from '../modeled-finance.mjs'
import {prices} from '../inventory.mjs'
import {requisition,decide,release} from '../purchasing.mjs'
import {commissionPlant,transferCapital} from '../management.mjs'
import {validateCampaign} from '../management-ui.mjs'
const near=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<=tol,`${a} != ${b}`)
const sum=a=>a.reduce((n,x)=>n+x,0)
const s=create('2026-01-05',247),e=E.initializeEnterprise(s)
e.eventEnabled=false;s.pause=false
const base=F.financialStatements(s)
const openingStock=sum(s.stock.map((q,i)=>q*prices[i]))
assert.equal(base.spareInventory,openingStock)
assert.equal(recruit(s,0,3,0,30),'')
const contractor=s.staff.length-1,o=request(s,3)
assert.equal(action(s,o,contractor,0),'')
assert.equal(action(s,o,0,0,true),'')
assert.equal(action(s,o),'')
assert.equal(o.crewCosts[0].tech,contractor)
near(o.cost,42*1.6*o.duration)
assert.equal(E.expense(s,5,100,'Simulated supplies'),'')
assert.equal(E.expense(s,6,120,'Simulated tooling'),'')
assert.equal(E.expense(s,7,15,'Simulated freight'),'')
assert.equal(requisition(s,0,5,2),'')
const r=s.requests.at(-1),qtyBefore=s.stock[0]
assert.equal(decide(s,r,true),'')
let f=F.financialStatements(s)
assert.equal(f.balance.SupplierPrepayments,r.amount)
for(let i=0;i<o.duration;i++)step(s)
assert.equal(action(s,o,0,0,true),'')
while(s.h<s.deliveries[0].eta)step(s)
const d=s.deliveries[0];assert.equal(release(s,d),'')
assert.equal(s.stock[0],qtyBefore+d.qty-d.rejected)
f=F.financialStatements(s)
assert.equal(f.balance.SupplierPrepayments,0)
assert.equal(f.spareInventory,sum(s.stock.map((q,i)=>q*prices[i])))
assert.equal(F.financialStatements(s).balance.MaintenanceMaterials,prices[o.part])
assert.equal(F.financialStatements(s).balance.MaintenanceLabor,o.cost)
const labor=E.maintenanceLaborBreakdown(s)
near(labor.contract,o.cost);near(labor.labor,o.cost);near(labor.overtime,0)
assert.equal(s.cost[4],400)
// Capital vs operating expenditure; replacement quote does not double-charge.
let before=[...s.cost]
assert.equal(E.approveInvestment(s,1,3),'')
assert.equal(s.cost[3]-before[3],18000)
assert.equal(E.approveInvestment(s,6,3),'')
assert.equal(s.cost[4]-before[4],8000)
assert.equal(E.approveInvestment(s,7,3),'')
assert.equal(s.cost[0]-before[0],12500)
before=[...s.cost];assert.equal(E.approveInvestment(s,2,3),'')
assert.deepEqual(s.cost,before);assert.equal(e.capitalProjects.at(-1).cost,0)
assert.ok(e.capitalProjects.at(-1).estimatedCost>0)
const month=31*24,quarter=90*24
for(const boundary of [month,quarter]){
 while(s.h<boundary){
  if(s.h%168===0)E.expense(s,5,50,'Weekly materials')
  step(s)
  if(e.finished[0]>20){const customer=e.orders[0];if(customer.shipped<customer.tonnes)E.shipOrder(s,customer.id,Math.min(20,customer.tonnes-customer.shipped))}
 }
 const b=E.productionLossBridge(s)
 near(b.nominal,b.good+b.unplanned+b.service+b.idle+b.performance+b.quality,1e-5)
 assert(b.quality>0&&b.qualityCost>0)
 const statements=F.financialStatements(s),period=F.periodFinancialStatements(s,0,s.h)
 near(statements.balanceDifference,0);near(statements.cashDifference,0);near(statements.trialBalance,0)
 assert(period.coverageComplete);near(period.cashDifference,0);near(period.trialBalance,0)
 assert(E.periodExpenditure(s,0,s.h).recordedActual>0)
 const restored=JSON.parse(JSON.stringify(s));assert(validateCampaign(restored));near(F.financialStatements(restored).endingCash,statements.endingCash)
 console.log(`Actual ${boundary===month?'month':'quarter'}: ${s.good.toFixed(2)} good t, ${b.quality.toFixed(2)} non-prime t, $${sum(s.cost).toFixed(2)} maintenance spending, ${e.shipments.length} shipments; accounting and restore pass`)
}
const metrics=E.annualFinance(s);near(metrics.actual,sum(s.cost))
const monthlyActual=Object.values(e.monthly).reduce((n,r)=>n+sum(r.actual),0);near(monthlyActual,sum(s.cost))
const dep=create('2026-01-05',247),gross=F.financialStatements(dep).balance.Equipment
dep.h=8760;const after=F.financialStatements(dep)
near(after.balance.AccumulatedDepreciation,-gross*.10,.51) // individual asset cent precision
// Year-two and interplant transfers change local appropriations, not portfolio cash/equity.
const corp=create('2026-01-01',229);assert.equal(commissionPlant(corp,create,'Southline'),'')
const south=corp.management.portfolio[0].campaign
corp.h=south.h=8760;assert.equal(E.renewBudget(corp,900000),'');assert.equal(E.renewBudget(south,600000),'')
const consolidated=F.consolidatedStatements(corp)
assert.equal(transferCapital(corp,0,1,100000),'')
assert.equal(E.annualFinance(corp).budget,800000);assert.equal(E.annualFinance(south).budget,700000)
assert.equal(E.annualFinance(corp,1).budget,1500000)
const transferred=F.consolidatedStatements(corp)
near(transferred.endingCash,consolidated.endingCash);near(transferred.equity,consolidated.equity)
near(transferred.balanceDifference,0);near(transferred.cashDifference,0);near(transferred.trialBalance,0)
const x={capital:1000,installation:100,operation:80,maintenance:20,disposal:30,salvage:130,annualSavings:400,years:5,rate:.08},v=E.investmentAnalysis(x)
const flows=[-1100,300,300,300,300,400]
const cashNpv=r=>sum(flows.map((f,i)=>f/(1+r)**i))
near(v.npv,cashNpv(.08));near(cashNpv(v.irr),0)
near(v.roi,(sum(flows.slice(1))-1100)/1100);near(v.payback,1100/300)
near(v.lcc,1100+500+30-130);near(v.tco,v.lcc)
near(v.pvCost,1100+sum([1,2,3,4,5].map(i=>100/(1.08**i)))-100/(1.08**5))
near(v.eac,v.pvCost/sum([1,2,3,4,5].map(i=>1/(1.08**i))))
assert.equal(E.investmentAnalysis({...x,annualSavings:120}).payback,null)
assert.equal(E.investmentAnalysis({...x,disposal:1000}).irr,null)
const rep=E.replacementEconomics({capital:1000,installation:100,tradeIn:200,keepAnnual:500,replaceAnnual:200,keepResidual:0,replaceResidual:100,years:5,rate:.1})
const ann=sum([1,2,3,4,5].map(i=>1/(1.1**i)))
near(rep.keepPV,500*ann);near(rep.replacePV,900+200*ann-100/(1.1**5));near(rep.incrementalNPV,rep.keepPV-rep.replacePV);assert.equal(rep.preferred,'Replace')
console.log('15 financial factor families: actual allocation, inventory, contractor, losses, transfers, capitalization, depreciation, NPV, IRR, ROI, payback, LCC/TCO, replacement economics and statement reconciliation PASS')
