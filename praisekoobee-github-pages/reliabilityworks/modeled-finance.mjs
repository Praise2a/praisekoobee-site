// Internally balanced double-entry TRAINING statements; amounts are fictional,
// not GAAP/IFRS financial statements, lending capacity or actual accounting advice.
// Integer cents avoid accumulated binary floating-point imbalance.
import {prices} from './inventory.mjs?v=rw7'
import {assetMaster} from './asset-core.mjs?v=rw7'
const cents=x=>Math.round((Number(x)||0)*100)
const usd=x=>x/100
const sum=a=>a.reduce((n,x)=>n+(Number(x)||0),0)
const totals=s=>sum(s.cost||[])
export const standardProductionCost=[560,650,720] // modeled raw material/conversion, excluding metered energy
export const accounts={
 Cash:'asset',Receivables:'asset',SpareInventory:'asset',FinishedGoods:'asset',SupplierPrepayments:'asset',Equipment:'asset',AccumulatedDepreciation:'asset',
 Payables:'liability',OwnerFunding:'equity',
 Sales:'revenue',InventoryGain:'revenue',DisposalGain:'revenue',
 ProductionCOGS:'expense',Scrap:'expense',Energy:'expense',MaintenanceLabor:'expense',MaintenanceMaterials:'expense',Training:'expense',Recruitment:'expense',Consumables:'expense',Tooling:'expense',Freight:'expense',ProcurementVariance:'expense',InventoryLoss:'expense',CustomerPenalty:'expense',Depreciation:'expense',DisposalLoss:'expense'
}
const moneySlot=(a,k)=>a.balances[k]||0
function posting(a,h,dr,cr,amount,ref,flow='Noncash',aggregate=''){
 const n=cents(amount)
 if(!(n>0)||!accounts[dr]||!accounts[cr]||dr===cr)return
 a.balances[dr]=(a.balances[dr]||0)+n;a.balances[cr]=(a.balances[cr]||0)-n
 // Daily accruals aggregate identical account pairs / refs. Actual invoices,
 // orders, expense postings, asset disposal, and cash receipts remain discrete.
 const key=aggregate?Math.floor(h/24)+'|'+dr+'|'+cr+'|'+aggregate:''
 const existing=key===''?null:a.daily[key]
 if(existing!=null){const row=a.journal[existing];row.cents+=n;row.through=h;return}
 if(key)a.daily[key]=a.journal.length
 a.journal.push({id:a.journal.length+1,h,through:h,dr,cr,cents:n,reference:String(ref||'').slice(0,140),flow})
}
const stockValue=s=>sum(s.stock.map((q,i)=>q*prices[i]))
const finishedValue=s=>sum(s.enterprise.finished.map((q,i)=>q*standardProductionCost[i]))
const assetBasis=(s,x)=>{const m=assetMaster(s,x);return Math.max(0,(m.acquisitionCost||0)+(m.installationCost||0))}
export function ensureAccounting(s){
 const e=s.enterprise
 if(!e)return null
 if(e.accounting?.v===1)return e.accounting
 const a=e.accounting={v:1,openedAt:s.h,openingBudget:s.budget,openingCash:Math.max(0,s.budget-totals(s))+2000000,
  operatingReserve:2000000,costCursor:Array.from({length:8},(_,i)=>s.cost[i]||0),budgetCursor:s.budget,
  moveCursor:s.moves?.length||0,shipmentCursor:e.shipments.length,deliveryCursor:s.deliveries.length,
  energyCursor:e.financeEstimates.energyCost||0,penaltyCursor:e.financeEstimates.penalties||0,
  balances:{},journal:[],daily:{},invoices:[],deliveryAccounts:{},assetRegister:{},workSeen:{},lastDepHour:s.h,workingCapital:0}
 posting(a,s.h,'Cash','OwnerFunding',a.openingCash,'Opening cash: remaining maintenance appropriation plus $2m modeled operating reserve','Opening')
 posting(a,s.h,'SpareInventory','OwnerFunding',stockValue(s),'Opening spare inventory at standard cost','Opening')
 posting(a,s.h,'FinishedGoods','OwnerFunding',finishedValue(s),'Opening finished inventory at modeled conversion cost','Opening')
 for(const x of s.assets){
  if(x.master?.disposed)continue
  const cost=assetBasis(s,x)
  a.assetRegister[x.i]={gross:cents(cost),accum:0}
  posting(a,s.h,'Equipment','OwnerFunding',cost,'Opening equipment carrying-cost assumption · asset '+(x.i+1),'Opening','Opening equipment')
 }
 for(const o of s.orders||[])if(o.start!=null){a.workSeen['WO'+o.id+':'+o.start]=true;a.workSeen['WOcapital'+o.id+':'+o.start]=true}
 for(const j of e.utilities?.jobs||[])if(j.started!=null)a.workSeen['Utility'+j.id+':'+j.started]=true
 for(const j of e.supportJobs||[])a.workSeen['Support'+j.id+':'+j.start]=true
 for(const j of e.utilities?.kitOrders||[])a.workSeen['Kit'+j.id+':'+j.h]=true
 // Prior paid but unresolved deliveries appear as an opening asset; invoices
 // shipped before migration remain part of prior-period records, not invented AR.
 for(let i=0;i<s.deliveries.length;i++){
  const d=s.deliveries[i],amount=d.amount||0
  a.deliveryAccounts[i]={paid:cents(amount),received:!!d.received||!!d.cancelled}
  if(!d.received&&!d.cancelled&&amount>0)posting(a,s.h,'SupplierPrepayments','OwnerFunding',amount,'Opening paid-on-order balance · delivery '+(i+1),'Opening')
 }
 return a
}
function adjust(a,h,asset,value,gain,loss,ref){
 const delta=cents(value)-moneySlot(a,asset)
 if(delta>0)posting(a,h,asset,gain,usd(delta),ref,'Noncash',Math.abs(delta)<=5?'Rounding '+asset:'')
 else if(delta<0)posting(a,h,loss,asset,usd(-delta),ref,'Noncash',Math.abs(delta)<=5?'Rounding '+asset:'')
}
function recordNewDeliveries(s,a,h){
 let total=0
 for(let i=a.deliveryCursor;i<s.deliveries.length;i++){
  const d=s.deliveries[i],v=Math.max(0,d.amount||0)
  a.deliveryAccounts[i]={paid:cents(v),received:false}
  if(v){posting(a,h,'SupplierPrepayments','Cash',v,'Procurement payment · delivery '+(i+1)+(d.id?' / PO '+d.id:''),'Operating');total+=v}
 }
 a.deliveryCursor=s.deliveries.length
 return total
}
function settleDeliveries(s,a,h){
 for(let i=0;i<s.deliveries.length;i++){
  const d=s.deliveries[i],r=a.deliveryAccounts[i]
  if(!r||r.received||(!d.received&&!d.cancelled))continue
  const accepted=d.cancelled?0:Math.max(0,d.accepted??d.qty??0),value=cents(accepted*prices[d.part]),paid=r.paid
  const toInventory=Math.min(value,paid)
  if(toInventory)posting(a,h,'SpareInventory','SupplierPrepayments',usd(toInventory),'Receipt against prepaid delivery '+(i+1))
  if(value>paid)posting(a,h,'SpareInventory','InventoryGain',usd(value-paid),'Favorable purchase / warranty variance · delivery '+(i+1))
  if(paid>value)posting(a,h,'ProcurementVariance','SupplierPrepayments',usd(paid-value),'Purchase cost, handling or rejected-unit variance · delivery '+(i+1))
  r.received=true
 }
}
function syncAssets(s,a,h,postingHour=h){
 for(const x of s.assets){
  const old=a.assetRegister[x.i]
  if(!old&&!x.master?.disposed){
   const value=assetBasis(s,x);a.assetRegister[x.i]={gross:cents(value),accum:0}
   posting(a,h,'Equipment','OwnerFunding',value,'New registered asset contributed to modeled plant capital · asset '+(x.i+1))
  }else if(old&&!old.disposed&&x.master?.disposed){
   const salvage=cents(x.master.salvage||0),net=Math.max(0,old.gross-old.accum)
   if(old.accum)posting(a,h,'AccumulatedDepreciation','Equipment',usd(old.accum),'Remove accumulated depreciation · asset '+(x.i+1))
   const recover=Math.min(net,salvage)
   if(recover)posting(a,h,'Cash','Equipment',usd(recover),'Modeled salvage proceeds · asset '+(x.i+1),'Investing')
   if(net>salvage)posting(a,h,'DisposalLoss','Equipment',usd(net-salvage),'Loss on disposal · asset '+(x.i+1))
   if(salvage>net)posting(a,h,'Cash','DisposalGain',usd(salvage-net),'Gain on disposal · asset '+(x.i+1),'Investing')
   old.disposed=true
  }
 }
 if(h>a.lastDepHour){
  const elapsed=h-a.lastDepHour
  for(const x of Object.values(a.assetRegister))if(!x.disposed){
   const raw=x.gross*.10*elapsed/8760+(x.depRemainder||0),n=Math.min(x.gross-x.accum,Math.round(raw));x.depRemainder=x.accum+n>=x.gross?0:raw-n
   if(n>0){x.accum+=n;posting(a,postingHour,'Depreciation','AccumulatedDepreciation',usd(n),'Modeled straight-line equipment depreciation · 10%/year','Noncash','Depreciation')}
  }
  a.lastDepHour=h
 }
}
function syncSales(s,a,h){
 const e=s.enterprise
 for(let n=a.shipmentCursor;n<e.shipments.length;n++){
  const x=e.shipments[n],id=a.invoices.length+1,amount=cents(x.revenue)
  a.invoices.push({id,shipment:n,order:x.id,h:x.h,due:x.h+720,amount,settled:0})
  posting(a,x.h,'Receivables','Sales',x.revenue,'Customer invoice '+id+' / order '+x.id)
  posting(a,x.h,'ProductionCOGS','FinishedGoods',x.tonnes*standardProductionCost[x.product],'Standard cost of delivered goods · invoice '+id)
 }
 a.shipmentCursor=e.shipments.length
 for(const x of a.invoices)if(x.due<=h&&x.settled<x.amount){
  posting(a,h,'Cash','Receivables',usd(x.amount-x.settled),'Modeled customer collection · invoice '+x.id,'Operating')
  x.settled=x.amount;x.paidAt=h
 }
}
export function postManufacturing(s,before){
 const a=ensureAccounting(s),h=before.h??s.h
 // Engine supplies exact line output by product; fallback migration retains
 // the prior one-product behavior and allocates unobserved rejects as zero.
 const output=before.lineResults?.length?before.lineResults.filter(x=>x.good>0||x.gross>0).map(x=>({product:x.decision.product,gross:x.gross,good:x.good})):
  [{product:before.product,gross:Math.max(0,s.good-before.good),good:Math.max(0,s.good-before.good)}]
 for(let product=0;product<standardProductionCost.length;product++){
  const lines=output.filter(x=>x.product===product),gross=sum(lines.map(x=>x.gross)),good=sum(lines.map(x=>x.good)),cost=standardProductionCost[product]
  posting(a,h,'FinishedGoods','Cash',good*cost,'Daily conversion cost · product '+(product+1),'Operating','Good '+product)
  posting(a,h,'Scrap','Cash',Math.max(0,gross-good)*cost,'Daily modeled non-prime production cost · product '+(product+1),'Operating','Scrap '+product)
 }
}
function recordWorkCosts(s,a,h){
 const accounted={0:0,3:0,5:0},seen=a.workSeen??={}
 const post=(key,cost,category,reference)=>{
  if(seen[key])return
  seen[key]=true
  if(!(cost>0))return
  const account=category===3?'Equipment':category===5?'Consumables':'MaintenanceLabor'
  posting(a,h,account,'Cash',cost,reference,category===3?'Investing':'Operating')
  accounted[category]+=cost
  if(category===3)(a.assetRegister.capitalPool??={gross:0,accum:0}).gross+=cents(cost)
 }
 for(const o of s.orders||[])if(o.start!=null){
  const cap=['equipment','design'].includes(o.serviceType)
  post('WO'+o.id+':'+o.start,(o.cost||0)+(cap?0:o.scopeCost||0),0,'CMMS work order '+o.id+' · labor and service scope')
  if(cap)post('WOcapital'+o.id+':'+o.start,o.scopeCost||0,3,'CMMS work order '+o.id+' · capital service scope')
 }
 for(const j of s.enterprise.utilities?.jobs||[])if(j.started!=null)post('Utility'+j.id+':'+j.started,j.actual||0,0,'Contracted utility work order '+j.id)
 for(const j of s.enterprise.supportJobs||[])post('Support'+j.id+':'+j.start,j.cost||0,0,'Support specialist assignment '+j.id)
 for(const j of s.enterprise.utilities?.kitOrders||[])post('Kit'+j.id+':'+j.h,j.amount||0,5,'Utility consumable kit requisition '+j.id)
 return accounted
}
export function syncAccounting(s,at=s.h){
 const a=ensureAccounting(s),e=s.enterprise
 if(!a)return null
 const funding=s.budget-a.budgetCursor
 if(funding>0)posting(a,at,'Cash','OwnerFunding',funding,'Maintenance appropriation / internal capital transfer','Financing')
 else if(funding<0)posting(a,at,'OwnerFunding','Cash',-funding,'Maintenance budget reduction / internal capital transfer','Financing')
 a.budgetCursor=s.budget
 const delivered=recordNewDeliveries(s,a,at),specific=recordWorkCosts(s,a,at)
 const costAccounts=['MaintenanceLabor','ProcurementVariance','Training','Equipment','Recruitment','Consumables','Tooling','Freight']
 for(let i=0;i<costAccounts.length;i++){
  const total=s.cost[i]||0,delta=total-(a.costCursor[i]||0)-(i===1?delivered:0)-(specific[i]||0)
  if(delta>.005){posting(a,at,costAccounts[i],'Cash',delta,'Maintenance expense / capital booking · '+costAccounts[i],i===3?'Investing':'Operating');if(i===3)(a.assetRegister.capitalPool??={gross:0,accum:0}).gross+=cents(delta)}
  else if(delta<-.005){posting(a,at,'Cash',costAccounts[i],-delta,'Maintenance cost adjustment · '+costAccounts[i],i===3?'Investing':'Operating');if(i===3&&a.assetRegister.capitalPool)a.assetRegister.capitalPool.gross=Math.max(a.assetRegister.capitalPool.accum,a.assetRegister.capitalPool.gross+cents(delta))}
  a.costCursor[i]=total
 }
 settleDeliveries(s,a,at)
 for(let i=a.moveCursor;i<(s.moves||[]).length;i++){
  const [h,part,delta,,reason]=s.moves[i]
  if(delta<0&&String(reason).startsWith('Issue WO'))posting(a,h,'MaintenanceMaterials','SpareInventory',-delta*prices[part],String(reason)+' · material issue')
 }
 a.moveCursor=s.moves?.length||0
 // Count adjustments, opening benchmark, and unlogged intersite movements.
 // Explicit transfer hooks suppress artificial consolidated gains/losses.
 const opening=s.h===a.openedAt&&s.h===0
 adjust(a,at,'SpareInventory',stockValue(s),opening?'OwnerFunding':'InventoryGain',opening?'OwnerFunding':'InventoryLoss','Spare count / standard value reconciliation')
 syncSales(s,a,s.h)
 adjust(a,at,'FinishedGoods',finishedValue(s),'InventoryGain','InventoryLoss','Finished goods standard-cost reconciliation / rounding')
 const energy=e.financeEstimates.energyCost||0,penalty=e.financeEstimates.penalties||0
 if(energy>a.energyCursor)posting(a,at,'Energy','Cash',energy-a.energyCursor,'Daily modeled metered energy charge','Operating','Energy')
 if(penalty>a.penaltyCursor)posting(a,at,'CustomerPenalty','Cash',penalty-a.penaltyCursor,'Modeled customer delay penalty','Operating')
 a.energyCursor=energy;a.penaltyCursor=penalty
 syncAssets(s,a,s.h,at)
 return a
}
export function fundOperatingCash(s,amount){
 const a=ensureAccounting(s)
 if(!Number.isFinite(amount)||amount<=0||amount>1e9)return 'Enter positive simulated equity capital up to $1bn.'
 posting(a,s.h,'Cash','OwnerFunding',amount,'Player-authorized modeled working capital infusion','Financing');a.workingCapital+=amount
 return ''
}
export function accountInterplantStock(from,to,part,qty){
 const x=ensureAccounting(from),y=ensureAccounting(to),value=qty*prices[part]
 posting(x,from.h,'OwnerFunding','SpareInventory',value,'Intersite spare transfer at standard cost')
 posting(y,to.h,'SpareInventory','OwnerFunding',value,'Intersite spare transfer at standard cost')
}
export function accountInterplantFinished(from,to,product,qty){
 const x=ensureAccounting(from),y=ensureAccounting(to),value=qty*standardProductionCost[product]
 posting(x,from.h,'OwnerFunding','FinishedGoods',value,'Intersite finished goods transfer at standard cost')
 posting(y,to.h,'FinishedGoods','OwnerFunding',value,'Intersite finished goods transfer at standard cost')
}
function buildStatements(a){
 const balance=Object.fromEntries(Object.entries(a.balances).map(([k,v])=>[k,usd(v)]))
 const revenue=Object.entries(accounts).filter(([k,v])=>v==='revenue').reduce((n,[k])=>n-(balance[k]||0),0)
 const expenses=Object.entries(accounts).filter(([k,v])=>v==='expense').reduce((n,[k])=>n+(balance[k]||0),0)
 const assets=Object.entries(accounts).filter(([k,v])=>v==='asset').reduce((n,[k])=>n+(balance[k]||0),0)
 // Negative cash is presented as a modeled funding gap liability, not a real borrowing.
 const gap=Math.max(0,-(balance.Cash||0)),liabilities=-(balance.Payables||0)+gap,equity=-(balance.OwnerFunding||0)+revenue-expenses
 const cash={Opening:0,Operating:0,Investing:0,Financing:0,Noncash:0}
 for(const row of a.journal){const delta=(row.dr==='Cash'?row.cents:0)-(row.cr==='Cash'?row.cents:0);cash[row.flow]=(cash[row.flow]||0)+delta}
 for(const k of Object.keys(cash))cash[k]=usd(cash[k])
 const trial=sum(Object.values(a.balances))/100
 return {balance,revenue,expenses,profit:revenue-expenses,assets:assets+gap,liabilities,equity,gap,trialBalance:trial,
  balanceDifference:assets+gap-liabilities-equity,cash,endingCash:balance.Cash||0,cashDifference:sum(Object.values(cash))-(balance.Cash||0),
  tradeReceivables:balance.Receivables||0,spareInventory:balance.SpareInventory||0,finishedInventory:balance.FinishedGoods||0}
}
export function financialStatements(s){return buildStatements(syncAccounting(s))}
export function consolidatedStatements(s){
 const sites=[{name:'Northline primary',campaign:s},...(s.management?.portfolio||[]).map(x=>({name:x.name,campaign:x.campaign}))]
 const aggregate={balances:{},journal:[]}
 for(const p of sites){
  const a=syncAccounting(p.campaign);p.result=buildStatements(a)
  for(const [k,v] of Object.entries(a.balances))aggregate.balances[k]=(aggregate.balances[k]||0)+v
  for(const row of a.journal)aggregate.journal.push(row)
 }
 // Interplant transfers are equity reallocations at standard cost and therefore
 // cancel in the aggregate; no internal sales are credited as customer revenue.
 return {...buildStatements(aggregate),sites:sites.map(p=>({name:p.name,...p.result}))}
}

// Period statements use the same double-entry journal. Period boundaries are
// half-open; historical opening balances are carried independently from period
// income and cash flows. A daily aggregate that crosses a requested cut cannot
// be disaggregated reliably, so return a clear coverage flag.
export function periodFinancialStatements(s,from,to=s.h+1){
 const a=syncAccounting(s)
 if(!a||!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<=from||to>s.h+1)return {coverageComplete:false,reason:'Invalid accounting period.',from,to}
 if(from<a.openedAt)return {coverageComplete:false,reason:'The accounting journal opened after the requested period began.',from,to}
 const before={balances:{},journal:[]},end={balances:{},journal:[]},activity={balances:{},journal:[]}
 function add(target,row){target.journal.push(row);target.balances[row.dr]=(target.balances[row.dr]||0)+row.cents;target.balances[row.cr]=(target.balances[row.cr]||0)-row.cents}
 for(const r of a.journal){
  if((r.h<from&&r.through>=from)||(r.h<to&&r.through>=to))return {coverageComplete:false,reason:'A daily aggregate crosses this boundary; select whole campaign days.',from,to}
  if(r.h<from||r.h===a.openedAt&&r.flow==='Opening'){add(before,r);add(end,r)}
  else if(r.h<to){add(end,r);add(activity,r)}
 }
 const start=buildStatements(before),closing=buildStatements(end),period=buildStatements(activity)
 const openingCash=start.endingCash,endingCash=closing.endingCash
 return {coverageComplete:true,from,to,openingCash,endingCash,revenue:period.revenue,expenses:period.expenses,profit:period.profit,cash:period.cash,
   cashDifference:endingCash-openingCash-sum(Object.values(period.cash)),trialBalance:closing.trialBalance,balanceDifference:closing.balanceDifference,closing}
}
