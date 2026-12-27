import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign,extendCampaign} from '../campaign.js'
import {prepare,closeShift} from '../fiscal.js'
import {configureCredit,queueCollection,cancelCollection,aging,creditCSV,qualityCost,collectionFee} from '../working-capital.js'
import {plantStatement,corporateStatement,financeCSV} from '../corporate-finance.js'
import {enableTreasury,scheduleFinancing,modeledCash} from '../treasury.js'
import {setManagedParts,partPurchase} from '../spare-parts.js'
import {components} from '../components.js'
import {configurePredictive} from '../predictive-maintenance.js'
import {setQualityEnabled,scheduleVerification} from '../quality-inspection.js'
import {setWorkforceEnabled} from '../workforce.js'
import {enableSafetyManagement,reportObservation,investigateSafety,scheduleSafetyAction,completeSafetyTraining,verifySafetyAction,reviewSafetyEffectiveness,safetyCases,trainingModules} from '../safety-management.js'
const near=(a,b)=>assert(Math.abs(a-b)<1e-5,`${a} != ${b}`),fresh=()=>createCampaign('2028-01',{legacy:[],plans:[],fiscal:[]},'fresh'),stable=()=>.99
const ledgers=(g,r)=>{
 const x=r.credit;if(!x)return
 near(x.openingAR+x.arAccrued-x.receipts,x.closingAR);near(x.openingAP+x.apAccrued-x.apPaid,x.closingAP);near(x.openingTax+x.taxExpense-x.taxPaid,x.closingTax)
 near(x.arAccrued,r.sales);near(r.receipts,x.receipts);near(g.mill.receivable,x.closingAR);near(r.net,r.receipts-x.operatingPayments-r.investment-x.taxPaid)
 near(x.operatingPayments,r.cost-r.investment-x.apAccrued+x.apPaid)
 near(g.credit.invoices.filter(i=>i.type==='AR').reduce((n,i)=>n+i.balance,0),x.closingAR)
 near(g.credit.invoices.filter(i=>i.type==='AP').reduce((n,i)=>n+i.balance,0),x.closingAP)
 near(g.credit.invoices.filter(i=>i.type==='TAX').reduce((n,i)=>n+i.balance,0),x.closingTax)
}
function statements(c){for(const m of [...c.mills.map(g=>plantStatement(g)),corporateStatement(c)]){near(m.reconcile,0);near(m.cashDifference,0);near(m.closing.balanceDifference,0);near(m.operatingDifference,0)}}
let c=fresh(),g=c.mills[0]
const close=(random=stable)=>{c=advanceCampaign(c,c.mills.map(m=>prepare(m,random)),closeShift,random);[g]=c.mills;for(const m of c.mills)ledgers(m,m.history.at(-1))}
assert(!prepare(g,stable).log.at(-1).credit)
// Legacy one-shift opening receivable migrates without a second sale.
g.mill.orders=[{id:101,sku:0,qty:100,left:0,release:1,due:5,price:1000,ship:0}]
close();assert.equal(g.mill.receivable,100000);assert(configureCredit(g,0,15,30,25));assert.equal(g.credit.invoices[0].balance,100000)
const prior=JSON.stringify(g.credit),r=prepare(g,stable).log.at(-1);assert.equal(JSON.stringify(g.credit),prior);assert.deepEqual(prepare(g,stable).log.at(-1).credit,r.credit);assert.equal(r.receipts,100000);assert.equal(r.credit.arAccrued,0)
close();assert.equal(g.credit.invoices.filter(x=>x.type==='AR').length,0);statements(c)
console.log('PASS: baseline, opening one-shift receivable migration and pure forecasts')
// Actual shipped invoice remains open until its contractual date and a modeled
// late payer can be collected with a fee only through an approved in-game action.
c=fresh();g=c.mills[0];g.mill.orders=[{id:109,sku:0,qty:100,left:0,release:1,due:5,price:1000,ship:0},{id:110,sku:0,qty:80,left:80,release:1,due:10,price:1200,ship:0}]
assert(configureCredit(g,0,15,15,0));assert(enableTreasury(g,0));assert(scheduleFinancing(c,0,'Equity',250000));assert(setManagedParts(g,0,true))
close();const invoice=g.credit.invoices.find(x=>x.order===109);assert(invoice&&invoice.due===30&&invoice.expected===40);assert.equal(g.history[0].credit.receipts,0);assert(g.history[0].credit.apAccrued>0);assert(g.history[0].credit.closingAP>0);assert.equal(g.history[0].credit.apPaid,0);assert(!queueCollection(g,invoice.id));assert.equal(g.history[0].credit.arAccrued,g.history[0].sales)
assert(configureCredit(g,0,0,0,0));assert.equal(g.credit.invoices.find(x=>x.id===invoice.id).due,30)
while(c.index<31)close()
assert(g.credit.invoices.some(x=>x.id===invoice.id));assert(aging(g,'AR').d1>=invoice.balance);assert(queueCollection(g,invoice.id));assert(cancelCollection(g,invoice.id));assert(queueCollection(g,invoice.id));assert(!queueCollection(g,invoice.id))
const fc=prepare(g,stable).log.at(-1);assert.equal(fc.credit.collectionExpense,collectionFee);assert(fc.credit.events.some(e=>e.kind==='Customer receipt'&&e.id===invoice.id));close();assert(!g.credit.invoices.some(x=>x.id===invoice.id));assert.equal(g.history.at(-1).credit.collectionExpense,collectionFee);assert(g.history.at(-1).eventCost>=collectionFee)
statements(c);assert(creditCSV(g).includes('Collection follow-up'));assert(financeCSV(c,'corporate','all').includes('Modeled tax expense'));assert(qualityCost(g).total>=0)
console.log('PASS: actual dispatch invoice, immutable terms, overdue aging, paid collection, funded/partial supplier payments, statements')
// Strong fictional contract price yields a real profitable closed month and a
// positive assessment on the following month, rather than projected tax.
c=fresh();g=c.mills[0];assert(configureCredit(g,0,0,0,25));assert(enableTreasury(g,0));assert(scheduleFinancing(c,0,'Equity',250000))
for(let i=0;i<123;i++){
 for(const o of g.mill.orders)if(!o.ship)o.price=2500
 close()
}
const feb=g.history[62].credit;assert(feb.events.some(e=>e.kind==='Tax assessment'&&e.reference==='2028-01'));assert(feb.taxExpense>0);assert.equal(feb.taxPaid,0);assert(g.history[122].credit.taxPaid>0)
const jan=plantStatement(g,'2028-01'),febStmt=plantStatement(g,'2028-02');near(feb.taxExpense,jan.profit*.25);assert.equal(jan.taxExpense,0);assert(febStmt.taxExpense>0);assert(febStmt.closing.taxPayable>0);statements(c)
for(const month of ['2028-01','2028-02','2028-03']){const d=corporateStatement(c,month);near(d.reconcile,0);near(d.cashDifference,0);near(d.closing.balanceDifference,0)}
console.log('PASS: full-month actual pretax basis, tax assessed once, funded tax payment, monthly balance sheet and indirect cash reconciliation')
// Randomized all-modes campaign with different trading policies, same shared
// clock and real funding. Every posting balances; neither material movements nor
// receipt alone are purchases under the modeled consignment accounting.
c=fresh();let seed=14411;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
let sales=0,receipts=0,apAccrued=0,apPaid=0,taxAccrued=0,taxPaid=0,collect=0,unpaid=0
for(let i=0;i<732;i++){
 for(const [plant,m] of c.mills.entries()){
  if(i===4){configureCredit(m,plant,plant?30:15,plant?45:15,25);setManagedParts(m,plant,true);setWorkforceEnabled(m,plant,true);setQualityEnabled(m,plant,true);enableTreasury(m,plant);scheduleFinancing(c,plant,'Equity',250000);configurePredictive(m,true,65,2);enableSafetyManagement(m,plant)}
  if(!m.credit?.enabled)continue
  if(i%100===0){configureCredit(m,plant,[0,15,30][Math.floor(random()*3)],[0,15,30][Math.floor(random()*3)],25);scheduleFinancing(c,plant,'Equity',100000)}
  for(const comp of components)if(m.parts.lots.filter(l=>l.part===comp.id).reduce((n,l)=>n+l.qty,0)<1&&!m.parts.orders.some(o=>o.part===comp.id&&['Open','Delayed'].includes(o.status)))partPurchase(c,plant,comp.id,random()<.6?1:0,2)
  const late=m.credit.invoices.find(x=>x.type==='AR'&&x.due<i&&x.expected>i);if(late&&random()<.6)queueCollection(m,late.id)
  if(random()<.04)reportObservation(m,'housekeeping')
  for(const x of [...m.hse.cases]){const sp=safetyCases.find(v=>v.id===x.type);if(x.status==='Reported')investigateSafety(m,x.id,sp.correct);if(x.status==='Investigated')scheduleSafetyAction(c,plant,x.id);if(x.status==='Awaiting verification'){completeSafetyTraining(m,x.module,trainingModules.find(v=>v.id===x.module).correct);verifySafetyAction(m,x.id,1)}if(x.status==='Monitoring')reviewSafetyEffectiveness(m,x.id)}
  for(const h of m.qa.holds)scheduleVerification(m,h.batch)
  m.pace=Math.floor(random()*3);m.mill.eventResponse=random()<.6
 }
 const old=c;c=advanceCampaign(c,c.mills.map(m=>prepare(m,random)),closeShift,random)
 for(const [j,m] of c.mills.entries()){
  const r=m.history.at(-1);assert.equal(old.mills[j].history.length,i);assert.equal(r.trace.status,'Reconciled');if(!r.credit)continue;ledgers(m,r);const x=r.credit
  sales+=x.arAccrued;receipts+=x.receipts;apAccrued+=x.apAccrued;apPaid+=x.apPaid;taxAccrued+=x.taxExpense;taxPaid+=x.taxPaid;collect+=x.collectionExpense;unpaid+=m.credit.invoices.filter(x=>x.type==='AP'&&x.due<m.index).length
  near(r.cashNet,r.net+r.financing.draw+r.financing.equity-r.financing.principalPaid-r.financing.interestPaid);near(m.treasury.cash,r.financing.closingCash);assert(x.closingAR>=0&&x.closingAP>=0&&x.closingTax>=0)
 }
 if(i===250)c=JSON.parse(JSON.stringify(c))
}
statements(c);for(const month of [...new Set(c.mills[0].history.map(r=>r.date.slice(0,7)))]){const d=corporateStatement(c,month);near(d.reconcile,0);near(d.cashDifference,0);near(d.closing.balanceDifference,0)}
assert(sales>0&&receipts>0&&apAccrued>0&&apPaid>0&&collect>0&&unpaid>0)
console.log('PASS: 732 paired shifts',Math.round(sales),'invoices',Math.round(receipts),'receipts',Math.round(apAccrued),'trade bills',Math.round(apPaid),'supplier payments',Math.round(collect),'collection costs',Math.round(taxAccrued),'tax assessed',Math.round(taxPaid),'tax paid; monthly and consolidated statements reconcile')
