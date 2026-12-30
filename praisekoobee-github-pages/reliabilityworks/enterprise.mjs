import {assetMaster} from './asset-core.mjs?v=rw7'
import {periodMaintenance,workCrewSize} from './maintenance-period.mjs?v=rw7'
import {supportHour} from './governance-operations.mjs?v=rw7'
import {ensureAccounting,syncAccounting,postManufacturing} from './modeled-finance.mjs?v=rw7'
import {productionState,availableToShip,dispatchRemaining,recordShipmentCapacity,reconcileProductionHour} from './production-plan.mjs?v=rw7'
import {ensureUtilities,utilitySnapshot,utilityHour,faultUtility,utilityLineOpen} from './utilities.mjs?v=rw7'
export {utilityLineOpen} from './utilities.mjs?v=rw7'
// Campaign-local enterprise operations. All data and amounts are synthetic.
import {prices,settings as stockSettings,reconcile} from './inventory.mjs?v=rw7'
import {active,workday} from './crew.mjs?v=rw7'
const sum=a=>a.reduce((n,v)=>n+(Number(v)||0),0)
const div=(a,b)=>b>0?a/b:null
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const whole=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b
const finite=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b
export const products=['Standard pipe','Heavy-wall pipe','Precision tube']
export const costCategories=['Labor and inspections','Parts / procurement','Training','Capital / upgrades','Recruitment','Consumables / lubricants','Tooling','Emergency freight']
const budgetShares=[.38,.31,.04,.10,.04,.06,.05,.02]
export const budgetYearHours=8760
const yearNumber=h=>1+Math.floor(Math.max(0,h)/budgetYearHours)
// Appropriation and cumulative spending are intentionally separate. Campaign years
// are fixed 8,760 hours, matching annual appraisal boundaries and nominal capacity.
function budgetBook(s,e){
 if(e.budgetBook?.v===1)return e.budgetBook
 const renewals=e.renewals||[],book=e.budgetBook={v:1,cursor:s.budget,years:{},amendments:[],migrated:s.h>0,coverageFrom:e.startHour||0}
 const a=e.accounting,openingKnown=s.h===0||a?.openedAt===0
 const initial=openingKnown?(a?.openingBudget??s.budget):0
 book.budgetCoverageFrom=a?.openedAt||0
 book.years[1]={approved:openingKnown,amount:initial,adjustments:0,actual:costCategories.map(()=>0)}
 for(const r of renewals){
  const y=yearNumber(r.h),row=budgetYear(book,y)
  row.approved=true;row.amount+=r.amount;row.approvedAt=r.h
 }
 // Recover amendments from the dated funding journal, matching renewal
 // entries so each approval is counted once. Unknown historical allocations
 // remain unallocated; the UI identifies incomplete coverage.
 const funding={}
 for(const row of a?.journal||[])if(/^Maintenance appropriation|^Maintenance budget reduction/.test(row.reference))
  funding[row.h]=(funding[row.h]||0)+(row.dr==='Cash'?row.cents:-row.cents)/100
 for(const r of renewals)funding[r.h]=(funding[r.h]||0)-r.amount
 const pending=s.budget-(a?.budgetCursor??s.budget)
 if(pending)funding[s.h]=(funding[s.h]||0)+pending
 for(const [key,amount] of Object.entries(funding)){
  if(Math.abs(amount)<1e-8)continue
  const h=+key,y=yearNumber(h),row=budgetYear(book,y)
  if(h===0&&openingKnown)row.amount+=amount
  else{row.adjustments+=amount;book.amendments.push({h,year:y,amount,migrated:true})}
 }
 book.unallocatedBudget=s.budget-Object.values(book.years).reduce((n,r)=>n+r.amount+r.adjustments,0)
 // Dated cost ledger entries only. Opening migration amounts are not assigned
 // to an arbitrary expense period.
 for(const row of e.ledger||[]){
  const i=costCategories.indexOf(row.kind)
  if(i>=0)budgetYear(book,yearNumber(row.h)).actual[i]+=Number(row.amount)||0
 }
 const assigned=costCategories.map((_,i)=>Object.values(book.years).reduce((n,r)=>n+r.actual[i],0))
 book.unallocatedActual=costCategories.map((_,i)=>(e.lastCosts[i]||0)-assigned[i])
 if(book.unallocatedActual.some(x=>Math.abs(x)>.005))book.coverageFrom=Math.max(book.coverageFrom,e.startHour||s.h)
 return book
}
function budgetYear(b,y){return b.years[y]??={approved:false,amount:0,adjustments:0,actual:costCategories.map(()=>0)}}
function trackBudget(s,e,at=s.h){
 const book=budgetBook(s,e),delta=s.budget-book.cursor
 if(Math.abs(delta)>1e-8){
  const year=yearNumber(at),row=budgetYear(book,year)
  // A campaign freshly created with an edited initial appropriation replaces
  // the opening allocation, rather than appearing as a later amendment.
  if(at===0&&!e.renewals.length){row.approved=true;row.amount+=delta}
  else{row.adjustments+=delta;book.amendments.push({h:at,year,amount:delta})}
  book.cursor=s.budget
 }
 return book
}
export function annualFinance(s,year=yearNumber(s.h)){
 const e=syncFinance(s),book=budgetBook(s,e),row=budgetYear(book,year)
 const coverageComplete=(year-1)*budgetYearHours>=(book.coverageFrom||0),recordedActual=sum(row.actual),budgetCovered=(year-1)*budgetYearHours>=(book.budgetCoverageFrom||0)&&Math.abs(book.unallocatedBudget||0)<.005,budget=budgetCovered?row.amount+row.adjustments:null,actual=coverageComplete?recordedActual:null,variance=actual==null||budget==null?null:budget-actual
 return {year,from:(year-1)*budgetYearHours,to:year*budgetYearHours,budget,actual,recordedActual,coverageComplete,budgetCovered,coverageFrom:book.coverageFrom,variance,variancePct:variance==null?null:div(variance,budget),overrun:variance==null?null:Math.max(0,-variance),overrunPct:variance==null?null:div(Math.max(0,-variance),budget),approved:row.approved,baseApproval:row.amount,adjustments:row.adjustments,actualByCategory:[...row.actual],migrated:book.migrated}
}
// Dated hour range is half-open [from,to). For live reports to=s.h+1 includes
// actions committed at the current hour; annual appraisals use the exact end.
export function periodExpenditure(s,from=0,to=s.h+1){
 const e=syncFinance(s),book=budgetBook(s,e)
 if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<=from||to>s.h+1)return {actual:null,recordedActual:null,coverageComplete:false,from,to}
 const actualByCategory=costCategories.map(()=>0)
 for(const row of e.ledger||[]){const i=costCategories.indexOf(row.kind);if(i>=0&&row.h>=from&&row.h<to)actualByCategory[i]+=row.amount}
 const recordedActual=sum(actualByCategory),coverageComplete=from>=(book.coverageFrom||0)
 return {actual:coverageComplete?recordedActual:null,recordedActual,actualByCategory,coverageComplete,coverageFrom:book.coverageFrom,from,to}
}
export function annualFinanceHistory(s){
 return Array.from({length:yearNumber(s.h)},(_,i)=>annualFinance(s,i+1))
}
export const benchmark={availability:.86,oee:.68,pm:.62,backlogWeeks:8,emergencyMaintenance:.35,stockValue:450000,productionCapacity:150000,targetTonnes:120000,budget:1500000}
export const targets={availability:.95,oee:.85,pm:.95,schedule:.90,plannedMaintenance:.80,emergencyMaintenance:.10,backlogMin:2,backlogMax:4,output:120000}
const dateAt=(s,h=s.h)=>new Date(Date.parse(s.start+'T07:00:00Z')+h*3600000)
const dayKey=(s,h=s.h)=>dateAt(s,h).toISOString().slice(0,10)
const monthKey=(s,h=s.h)=>dayKey(s,h).slice(0,7)
const supportDefaults=()=>[
 {name:'Leah — Maintenance planner',role:'Planner',skill:3,satisfaction:85,shift:0},
 {name:'Omar — Maintenance planner',role:'Planner',skill:3,satisfaction:85,shift:1},
 {name:'Nina — Reliability engineer',role:'Reliability engineer',skill:3,satisfaction:85,shift:0},
 {name:'Jordan — Maintenance supervisor',role:'Supervisor',skill:3,satisfaction:85,shift:0}
]
export function initializeEnterprise(s,newCampaign=false){
 // Populate all cost categories; sparse arrays serialize as null and break backup validation.
 if(s.cost.length<8||s.cost.some(x=>x==null))s.cost=Array.from({length:Math.max(8,s.cost.length)},(_,i)=>Number.isFinite(s.cost[i])?s.cost[i]:0)
 if(s.enterprise?.v===1){ensureUtilities(s);ensureAccounting(s);budgetBook(s,s.enterprise);return s.enterprise}
 const e=s.enterprise={v:1,startHour:s.h,calendarHours:s.h*10,operationsHours:s.h*10,plannedHours:s.h*10,
  productionRun:s.run||0,plannedDown:0,plannedServiceDown:0,unplannedDown:s.down||0,
  calendar:{operationDays:7,operationHours:24,plannedDays:7,plannedHours:24,holidays:[],exclusions:[],changeovers:[],outageUntil:0},
  openingStock:sum(s.stock.map((q,i)=>q*prices[i])),warehouseCapacity:Math.max(1500,sum(s.stock)+250),support:supportDefaults(),staffPlans:{},staffReviews:[],
  stockBins:prices.map((_,i)=>'WH-A'+String(i+1).padStart(2,'0')+'-01'),
  rfqs:[],supplierContracts:{},supplierActions:[],monthBudgets:{},ledger:[],monthly:{},
  lastCosts:Array.from({length:costCategories.length},(_,i)=>s.cost[i]||0),capitalProjects:[],financeEstimates:{energyRate:0.10,energyKwh:0,energyCost:0,penalties:0},
  orders:[],finished:products.map((_,i)=>i===0?(s.good||0):0),product:0,autoDispatch:false,shipments:[],meetings:[],events:[],rng:(s.initial^0x58af2231)>>>0,
  annualBudget:s.budget,lastBudgetRenewal:0,renewals:[],eventEvery:168,eventEnabled:true,interrupts:{meeting:false,stock:true,business:true,safety:true,financial:true},lastEvent:Math.floor(s.h/168)*168,lastMeeting:-1}
 ensureUtilities(s);ensureAccounting(s)
 // Migration: preserve every pre-existing total and distinguish historic attribution.
 if(s.cost.some(x=>x>0)){
  e.priorCost=e.lastCosts.slice()
  e.monthly[monthKey(s)]={actual:e.lastCosts.slice(),migrated:true}
  e.ledger.push({h:s.h,kind:'Opening migration',amount:sum(e.lastCosts),note:'Historical campaign amount attributed to migration month; exact prior monthly expense data unavailable.'})
 }
 budgetBook(s,e)
 if(newCampaign&&s.h===0){
  createCustomerOrder(s,{customer:'Prairie Infrastructure',product:0,tonnes:480,due:168,price:950,penalty:65})
  createCustomerOrder(s,{customer:'Northern Fabrication',product:0,tonnes:720,due:336,price:980,penalty:80})
  createCustomerOrder(s,{customer:'Riverbend Piping',product:1,tonnes:360,due:504,price:1150,penalty:95})
  meeting(s)
 }
 return e
}
export function openingBenchmark(s){
 const e=initializeEnterprise(s)
 if(s.h!==0||s.orders.length||sum(s.cost)>0||s.deliveries.length)return 'Opening benchmark is available only before work or spending.'
 // Full $450,000 opening standard-cost value; five maintained spare families only.
 // Resolve integer units across all five families without changing standard prices.
 const q=[500,801,400,400,0]
 const remainder=benchmark.stockValue-sum(q.map((x,i)=>x*prices[i]))
 let found=false
 for(let a=0;a<100&&!found;a++)for(let b=0;b<100&&!found;b++){
  const r=remainder-a*prices[0]-b*prices[3]
  if(r>=0&&r%prices[4]===0){q[0]+=a;q[3]+=b;q[4]=r/prices[4];found=true}
 }
 if(!found)return 'Could not reconcile opening valuation.'
 for(let i=0;i<q.length;i++){const reason=reconcile(s,i,q[i],'Opening inventory benchmark');if(reason)return reason}
 s.nominalRate=benchmark.productionCapacity/(8760*10);e.openingStock=benchmark.stockValue;e.warehouseCapacity=Math.max(e.warehouseCapacity||0,sum(q)+250);e.openingBenchmark=true
 return ''
}
export function clockSettings(s,values){
 const e=initializeEnterprise(s),c=e.calendar
 if(!whole(values.operationDays,1,7)||!whole(values.plannedDays,1,values.operationDays)||!whole(values.operationHours,1,24)||!whole(values.plannedHours,1,values.operationHours))return 'Planned production days/hours cannot exceed operation availability. Use whole values.'
 Object.assign(c,{operationDays:values.operationDays,operationHours:values.operationHours,plannedDays:values.plannedDays,plannedHours:values.plannedHours})
 return ''
}
export function holiday(s,day,remove=false){
 const e=initializeEnterprise(s),d=new Date(day+'T00:00:00Z')
 if(!/^\d{4}-\d\d-\d\d$/.test(day)||!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==day)return 'Select a valid calendar date.'
 if(remove)e.calendar.holidays=e.calendar.holidays.filter(x=>x!==day)
 else if(!e.calendar.holidays.includes(day))e.calendar.holidays.push(day)
 return ''
}
export function bookExclusion(s,from,hours,reason,product=null){
 const e=initializeEnterprise(s)
 if(!whole(from,s.h,s.h+87600)||!whole(hours,1,720)||!reason?.trim()||product!=null&&!whole(product,0,products.length-1))return 'Choose a future whole-hour start, duration 1–720 hours and reason.'
 if(e.calendar.exclusions.some(x=>!x.cancelled&&from<x.to&&from+hours>x.from))return 'Exclusion overlaps a scheduled shutdown/changeover.'
 const x={id:e.calendar.exclusions.length+1,from,to:from+hours,reason:String(reason).slice(0,80),product}
 e.calendar.exclusions.push(x);return ''
}
export function calendarStatus(s,h=s.h){
 const c=initializeEnterprise(s).calendar
 const d=dateAt(s,h),operatingDay=new Date(d-7*3600000),dow=(operatingDay.getUTCDay()+6)%7,shiftHour=(d.getUTCHours()+17)%24
 const operations=dow<c.operationDays&&shiftHour<c.operationHours&&!c.holidays.includes(operatingDay.toISOString().slice(0,10))
 const planned=operations&&dow<c.plannedDays&&shiftHour<c.plannedHours&&!c.exclusions.some(x=>!x.cancelled&&h>=x.from&&h<x.to)
 return {operations,planned,production:planned&&h>=c.outageUntil}
}
export function productionOpen(s){return calendarStatus(s).production}
export function calendarDuration(s,value){
 const n=Number(value)
 if(Number.isFinite(n)&&n>0)return n
 const months={month:1,quarter:3,year:12,five:60,ten:120}[value]
 if(!months)return 1
 const d=dateAt(s),target=new Date(d);let day=target.getUTCDate()
 target.setUTCDate(1);target.setUTCMonth(target.getUTCMonth()+months)
 const end=new Date(target);end.setUTCMonth(end.getUTCMonth()+1);end.setUTCDate(0)
 target.setUTCDate(Math.min(day,end.getUTCDate()))
 return Math.round((target-d)/3600000)
}
function monthRecord(s,at=s.h){
 const e=initializeEnterprise(s),key=monthKey(s,at)
 return e.monthly[key]??={actual:costCategories.map(()=>0)}
}
export function syncFinance(s,at=s.h){
 const e=initializeEnterprise(s)
 const book=trackBudget(s,e,at)
 const row=budgetYear(book,yearNumber(s.h));e.annualBudget=row.amount+row.adjustments
 for(let i=0;i<costCategories.length;i++){
  const cost=s.cost[i]||0,delta=cost-(e.lastCosts[i]||0)
  if(Math.abs(delta)<1e-8)continue
  const row=monthRecord(s,at);row.actual[i]=(row.actual[i]||0)+delta
  e.ledger.push({h:at,kind:costCategories[i],amount:delta})
  budgetYear(book,yearNumber(at)).actual[i]+=delta
  e.lastCosts[i]=cost
 }
 syncAccounting(s,at)
 return e
}
export function budgetMonth(s,month,category,value){
 const e=initializeEnterprise(s)
 if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)||!whole(category,0,costCategories.length-1)||!finite(value,0,1e9))return 'Enter a valid month and budget amount.'
 ;(e.monthBudgets[month]??={})[category]=value;return ''
}
export function budgetRows(s,month=monthKey(s)){
 const e=syncFinance(s)
 const key=month
 const actual=e.monthly[key]?.actual||[]
 const elapsedDays=key===monthKey(s)?dateAt(s).getUTCDate():1
 const totalDays=new Date(Date.UTC(+key.slice(0,4),+key.slice(5,7),0)).getUTCDate()
 const clockStart=dateAt(s,0).getTime(),from=(Date.parse(key+'-01T00:00:00Z')-clockStart)/3600000,to=from+totalDays*24
 // Calendar-month allocation prorates hours from each overlapping campaign year.
 // Past months never inherit a later year's renewal.
 const book=budgetBook(s,e)
 let monthAllocation=0
 for(let y=yearNumber(from);y<=yearNumber(Math.max(from,to-1));y++){
  const r=book.years[y],overlap=Math.max(0,Math.min(to,y*budgetYearHours)-Math.max(from,(y-1)*budgetYearHours))
  if(r)monthAllocation+=(r.amount+r.adjustments)*overlap/budgetYearHours
 }
 return costCategories.map((name,i)=>{
  const budget=e.monthBudgets[key]?.[i]??monthAllocation*budgetShares[i],spent=actual[i]||0
  const forecast=key===monthKey(s)?spent*totalDays/Math.max(1,elapsedDays):spent
  return {i,name,budget,actual:spent,variance:budget-spent,variancePct:div(budget-spent,budget),forecast}
 })
}
export function expense(s,category,amount,note=''){
 if(!whole(category,5,7)||!finite(amount,.01,1e8)||sum(s.cost)+amount>s.budget)return 'Invalid expense or insufficient funding.'
 s.cost[category]=(s.cost[category]||0)+amount
 syncFinance(s)
 const e=initializeEnterprise(s);e.ledger.at(-1).note=String(note).slice(0,100)
 return ''
}
export function investmentAnalysis({capital,installation=0,operation=0,maintenance=0,disposal=0,salvage=0,annualSavings,years,rate}){
 if(![capital,installation,operation,maintenance,disposal,salvage,annualSavings].every(x=>finite(x,0,1e10))||!whole(years,1,100)||!finite(rate,0,1))throw Error('Use nonnegative costs, whole 1–100 years and discount rate 0–100%.')
 const initial=capital+installation,terminal=salvage-disposal,net=annualSavings-operation-maintenance
 const annuity=r=>r===0?years:-Math.expm1(-years*Math.log1p(r))/r
 const cashflow=r=>-initial+net*annuity(r)+terminal/(1+r)**years
 const npv=cashflow(rate),pvCost=initial+(operation+maintenance)*annuity(rate)-terminal/(1+rate)**years
 const totalCost=initial+(operation+maintenance)*years+disposal-salvage
 const roi=div(net*years+terminal-initial,initial)
 const payback=initial===0?0:net>0&&initial/net<=years?initial/net:null
 let irr=null
 // Only report IRR for conventional cash flows (one sign change).
 if(initial>0&&net>=0&&net+terminal>=0&&(net>0||terminal>0)){
  let lo=-.999,hi=1
  while(cashflow(hi)>0&&hi<1000)hi*=2
  if(cashflow(lo)>0&&cashflow(hi)<0){for(let i=0;i<90;i++){const mid=(lo+hi)/2;if(cashflow(mid)>0)lo=mid;else hi=mid}irr=(lo+hi)/2}
 }
 return {npv,roi,irr,payback,eac:pvCost/annuity(rate),totalCost,pvCost,lcc:totalCost,tco:totalCost,tcoPresentValue:pvCost,cash:[-initial,...Array.from({length:years},(_,i)=>net+(i===years-1?terminal:0))]}
}
// Like-for-like replacement comparison on a common horizon; losses are explicit
// incremental operating costs, not invented booked cash transactions.
export function replacementEconomics({capital,installation=0,tradeIn=0,keepAnnual,replaceAnnual,keepResidual=0,replaceResidual=0,years,rate}){
 if(![capital,installation,tradeIn,keepAnnual,replaceAnnual,keepResidual,replaceResidual].every(x=>finite(x,0,1e10))||!whole(years,1,100)||!finite(rate,0,1))throw Error('Enter nonnegative costs and residuals, a common horizon and discount rate.')
 const annuity=rate===0?years:-Math.expm1(-years*Math.log1p(rate))/rate,df=(1+rate)**-years
 const keepPV=keepAnnual*annuity-keepResidual*df,replacePV=capital+installation-tradeIn+replaceAnnual*annuity-replaceResidual*df
 return {keepPV,replacePV,incrementalNPV:keepPV-replacePV,keepEAC:keepPV/annuity,replaceEAC:replacePV/annuity,preferred:Math.abs(keepPV-replacePV)<.005?'Equivalent':keepPV>replacePV?'Replace':'Keep'}
}
export function maintenanceLaborBreakdown(s){
 let labor=0,contract=0,overtime=0,unattributed=0
 for(const o of s.orders.filter(x=>x.start!=null)){
  const total=o.cost||0,h=Math.max(0,(o.end??o.start)-o.start)
  labor+=total
  if(o.crewCosts?.length){
   for(const c of o.crewCosts){
    if(s.staff[c.tech]?.contractEnd!=null)contract+=c.cost||0
    if(h>0)overtime+=(c.cost||0)*.5*(c.extra||0)/(h+.5*(c.extra||0))
   }
  }else if(workCrewSize(o)===1){
   if(s.staff[o.tech]?.contractEnd!=null)contract+=total
   if(h>0)overtime+=total*.5*(o.extra||0)/(h+.5*(o.extra||0))
  }else unattributed+=total // no fabricated allocation over legacy mixed crews
 }
 const utility=sum((s.enterprise?.utilities?.jobs||[]).filter(x=>x.started!=null).map(x=>x.actual||0))
 return {labor,contract,overtime,utility,unattributed,other:Math.max(0,(s.cost[0]||0)-labor-utility)}
}
export function productionLossBridge(s){
 const e=initializeEnterprise(s),rate=s.nominalRate??1.8
 const nominal=e.plannedHours*rate,unplanned=e.unplannedDown*rate,service=(e.plannedServiceDown||0)*rate,
 idle=(e.plannedIdleDown||0)*rate,performance=Math.max(0,s.run*rate-s.total),quality=Math.max(0,s.total-s.good)
 return {nominal,unplanned,service,idle,performance,quality,good:s.good,residual:nominal-unplanned-service-idle-performance-quality-s.good,
  qualityCost:(e.accounting?.balances?.Scrap||0)/100,unplannedContribution:(unplanned+service)*120}
}
export const investments=[
 {name:'Vibration monitoring system',capital:22000,wear:.08,assetType:'condition'},
 {name:'Automatic lubrication',capital:18000,wear:.15,assetType:'lube'},
 {name:'Replace aging compressor / auxiliary',capital:68000,wear:.25,assetType:'replace'},
 {name:'Standby cooling pump',capital:36000,wear:.12,assetType:'redundancy'},
 {name:'Equipment redundancy',capital:52000,wear:.10,assetType:'redundancy'},
 {name:'Spare parts warehouse expansion',capital:28000,wear:0,assetType:'store'},
 {name:'Recruit reliability engineer',capital:8000,wear:0,assetType:'staff'},
 {name:'Outsource specialized maintenance',capital:12500,wear:.10,assetType:'contract'}
]
export function approveInvestment(s,index,assetId){
 const e=initializeEnterprise(s),p=investments[index],a=s.assets[assetId]
 if(!p||!a||a.master?.retired||a.master?.disposed||sum(s.cost)+(p.assetType==='replace'?assetMaster(s,a).replacement:p.capital)>s.budget)return 'Select valid equipment and an affordable project.'
 if(e.capitalProjects.some(x=>x.index===index&&x.assetId===assetId))return 'Project already approved for this equipment.'
 const category=p.assetType==='staff'?4:p.assetType==='contract'?0:3,booked=p.assetType==='replace'?0:p.capital,estimate=p.assetType==='replace'?assetMaster(s,a).replacement:p.capital
 s.cost[category]=(s.cost[category]||0)+booked
 let effect=''
 if(p.assetType==='condition'){
  a.monitoringInstalled=true;a.policy=1
  a.servicePlan={...(a.servicePlan||{}),basis:1,threshold:60,lead:72,service:a.servicePlan?.service||'replace',start:[a.calendarHours??a.hours??0,a.hours??0,a.tonnes??0,a.cycles??0],revision:(a.servicePlan?.revision??0)+1,created:s.h}
  effect='Condition-based policy; 60% health intervention threshold in advanced asset engine'
 }else if(p.assetType==='lube'){
  ;(a.master??={}).lubrication=100;a.capitalWear=(a.capitalWear??1)*.85
  effect='Automatic lubrication; additional wear reduction factor 0.85'
 }else if(p.assetType==='replace'){
  a.capitalApprovedReplacement=true
  effect='Replacement proposal approved, no expenditure booked or funds reserved. Raise, authorize and execute replacement work order to incur actual capital once.'
 }else if(p.assetType==='redundancy'){
  a.standbyInstalled=true
  effect='Standby installed; up to 24 h modelled contingency coverage in advanced plant engine'
 }else if(p.assetType==='store'){
  e.warehouseCapacity=(e.warehouseCapacity||1000)+500
  effect='Warehouse capacity plan expanded by 500 units'
 }else if(p.assetType==='staff'){
  e.support.push({name:'Reliability engineer '+(e.support.length+1),role:'Reliability engineer',skill:3,satisfaction:85,shift:0})
  effect='Reliability engineer added to support organization'
 }else if(p.assetType==='contract'){
  a.capitalWear=(a.capitalWear??1)*.90
  effect='Specialist maintenance quality improvement; additional wear factor 0.90'
 }
 e.capitalProjects.push({index,assetId,h:s.h,cost:booked,estimatedCost:estimate,category,status:p.assetType==='replace'?'Proposal approved':'Executed',name:p.name,effect})
 syncFinance(s);return ''
}
export function createCustomerOrder(s,input){
 const e=initializeEnterprise(s),{product,tonnes,due,price,penalty}=input
 if(!String(input.customer||'').trim()||!whole(product,0,products.length-1)||!finite(tonnes,.1,1e7)||!whole(due,s.h+1,s.h+87600)||!finite(price,0,1e6)||!finite(penalty,0,1e6))return 'Enter a customer, product, positive tonnes, future deadline, price and penalty.'
 e.orders.push({id:e.orders.length+1,customer:String(input.customer).trim().slice(0,60),product,tonnes,due,price,penalty,shipped:0,created:s.h,charges:0});return ''
}
export function shipOrder(s,id,tonnes){
 const e=initializeEnterprise(s),o=e.orders.find(x=>x.id===id)
 if(!o||!finite(tonnes,.000001,1e9)||tonnes>availableToShip(s,o)+1e-7)return 'Shipment exceeds eligible finished stock, unreserved quantity, dispatch capacity, or outstanding demand.'
 e.finished[o.product]=Math.max(0,e.finished[o.product]-tonnes);o.shipped=Math.min(o.tonnes,o.shipped+tonnes)
 recordShipmentCapacity(s,o,tonnes)
 e.shipments.push({h:s.h,id,product:o.product,tonnes,revenue:tonnes*o.price,late:s.h>o.due})
 if(o.shipped>=o.tonnes-1e-7)o.complete=s.h
 return ''
}
export function shipAvailable(s){
 const e=initializeEnterprise(s)
 for(const o of [...e.orders].sort((a,b)=>a.due-b.due||a.id-b.id)){
  const q=availableToShip(s,o)
  if(q>1e-7)shipOrder(s,o.id,q)
 }
}
export function supportHire(s,role,shift){
 const e=initializeEnterprise(s),fee=2500
 if(!['Planner','Reliability engineer','Supervisor'].includes(role)||!whole(shift,0,2)||sum(s.cost)+fee>s.budget)return 'Invalid role or insufficient recruitment budget.'
 e.support.push({name:role+' '+(e.support.length+1),role,skill:2,satisfaction:80,shift})
 s.cost[4]=(s.cost[4]||0)+fee;syncFinance(s);return ''
}
export function staffDevelopment(s,id,objective,due){
 const e=initializeEnterprise(s),t=s.staff[id]
 if(!t||!objective?.trim()||!whole(due,s.h+1,s.h+8760))return 'Select an employee, development objective and future deadline.'
 ;(e.staffPlans[id]??=[]).push({objective:objective.trim().slice(0,160),due,h:s.h});return ''
}
export function staffReview(s,id,rating,comment){
 const e=initializeEnterprise(s),t=s.staff[id]
 if(!t||!whole(rating,1,5)||!comment?.trim())return 'Choose a rating 1–5 and enter a review.'
 ;(e.staffReviews??=[]).push({id,rating,comment:comment.trim().slice(0,160),h:s.h})
 t.satisfaction=clamp((t.satisfaction??85)+(rating-3)*3,0,100);return ''
}
export function closeDevelopment(s,id,idx){
 const p=initializeEnterprise(s).staffPlans[id]?.[idx]
 if(!p||p.closed!=null)return 'Development action not open.'
 p.closed=s.h;return ''
}
export function resignStaff(s,id){
 const t=s.staff[id]
 if(!t||t.contractEnd!=null||t.resigned!=null||s.orders.some(o=>(o.tech===id||o.helpers?.includes(id))&&o.state<5&&o.state>=1))return 'Reassign active work before processing an employee resignation.'
 t.resigned=s.h;t.contractEnd=s.h;return ''
}
function pushEvent(s,event){
 const e=initializeEnterprise(s);e.events.push({id:e.events.length+1,h:s.h,...event,state:'Open'})
 s.events.unshift([s.h,event.title+' · '+event.detail]);if(s.events.length>800)s.events.pop()
 return e.events.at(-1)
}
const draw=e=>(e.rng=(Math.imul(e.rng,1664525)+1013904223)>>>0)/4294967296
export function businessEvent(s,kind){
 const e=initializeEnterprise(s)
 switch(kind){
  case 0:{const q=100+Math.ceil(draw(e)*140);createCustomerOrder(s,{customer:'Urgent customer order',product:e.product,tonnes:q,due:s.h+48,price:1200,penalty:100});return pushEvent(s,{title:'Unexpected demand',detail:q+' additional tonnes due in 48 hours',type:'business',decision:'Review dispatch and capacity.'})}
  case 1:return pushEvent(s,{title:'Corporate budget review',detail:'Proposal to reduce annual maintenance budget by 5%',type:'financial',decision:'Accept reduction or record mitigation.',amount:Math.round(.05*Math.max(0,annualFinance(s).budget))})
  case 2:e.financeEstimates.energyRate*=1.15;return pushEvent(s,{title:'Energy tariff increase',detail:'Energy estimate rate increased by 15%',type:'business',decision:'Evaluate production loading and cost.'})
  case 3:{const x=e.calendar.exclusions.find(v=>v.from>s.h&&!v.cancelled);return pushEvent(s,{title:'Shutdown schedule conflict',type:'business',detail:x?'Production requests cancellation of '+x.reason:'Production requests a shutdown timing review',decision:'Retain or cancel requested window.',exclusion:x?.id})}
  case 4:{const failed=faultUtility(s,0,'Power distribution interruption');return pushEvent(s,{title:'Utility interruption',detail:failed?'Electrical distribution unavailable; emergency provision may support lines 1–3 temporarily.':'Electrical utility awaiting recovery or service.',type:'safety',decision:'Review contracted utility work request and authorized handback.'})}
  case 5:e.calendar.outageUntil=Math.max(e.calendar.outageUntil,s.h+4);return pushEvent(s,{title:'Severe weather',detail:'Production interrupted for 4 simulated hours',type:'safety',decision:'Review personnel safety and recovery schedule.'})
  case 6:{const d=s.deliveries.find(x=>!x.received&&!x.cancelled&&x.arrived==null);if(d)d.eta+=24;return pushEvent(s,{title:'Transport disruption',detail:d?'Inbound shipment delayed 24 h':'No inbound shipment to delay',type:'stock',decision:'Review emergency sourcing.'})}
  case 7:{const t=s.staff.find(x=>x.contractEnd==null&&x.satisfaction!=null&&x.satisfaction<55);if(t)t.away=Math.max(t.away,s.h+24);return pushEvent(s,{title:'Skills and retention review',detail:t?t.name+' unavailable for 24 hours':'Review succession and fatigue',type:'business',decision:'Assign development or coverage.'})}
  case 8:{const a=s.assets.find(a=>!a.stop&&a.wear?.length);if(a)a.wear[0]=Math.min(100,a.wear[0]+12);return pushEvent(s,{title:'Abnormal bearing vibration',detail:a?'Asset '+(a.i+1)+' deterioration increased; inspect condition':'No operating asset available',type:'business',decision:'Conduct a condition survey and review work priority.'})}
  case 9:{const d=s.deliveries.find(x=>x.v!=null&&!x.received&&x.arrived==null&&x.state!=='Warranty');if(d)d.rejected=Math.min(d.qty,(d.rejected||0)+1);return pushEvent(s,{title:'Incorrect incoming spare',detail:d?'PO '+d.id+' has an additional simulated rejected unit':'No inbound vendor shipment to affect',type:'stock',decision:'Inspect quarantine and request supplier corrective action.'})}
  case 10:e.vendorInflation=(e.vendorInflation||1)*1.04;return pushEvent(s,{title:'Material market increase',detail:'Future supplier part prices increased by 4%',type:'financial',decision:'Review purchasing agreements and cost forecasts.'})
  case 11:{const t=s.staff.find((t,j)=>t.contractEnd==null&&t.resigned==null&&!s.orders.some(o=>o.tech===j&&o.state>=1&&o.state<5));return pushEvent(s,{title:'Employee resignation notice',detail:t?t.name+' submitted a simulated resignation':'Review retention and staffing',type:'business',decision:'Accept resignation or record a retention plan.',employee:t?s.staff.indexOf(t):null})}
  case 12:return pushEvent(s,{title:'Customer quality complaint',detail:'Review quality inspection and shipment records before dispatch.',type:'business',decision:'Document containment and root cause investigation.'})
  case 13:return pushEvent(s,{title:'Capital appropriation review',detail:'Management is considering an equipment reliability project.',type:'financial',decision:'Prepare a financial and technical investment appraisal.'})
  case 14:return pushEvent(s,{title:'Regulatory / safety audit',detail:'Review open critical work, clearances and incident records.',type:'safety',decision:'Record simulated corrective and preventive actions. No claim of regulatory approval.'})
  case 15:return pushEvent(s,{title:'Maintenance capacity constraint',detail:'Review contractor availability and technicians nearing duty limits.',type:'business',decision:'Replan or authorize appropriately qualified coverage.'})
  default:return pushEvent(s,{title:'Maintenance performance audit',detail:'Management requests reliability and safety evidence',type:'business',decision:'Review scorecard, permits and closure records.'})
 }
}
export function resolveEvent(s,id,accept,reason){
 const e=initializeEnterprise(s),v=e.events.find(x=>x.id===id)
 if(!v||v.state!=='Open'||!String(reason||'').trim())return 'Select open event and enter resolution.'
 if(accept&&v.amount){if(s.budget-v.amount<sum(s.cost)||annualFinance(s).budget-v.amount<0)return 'Budget reduction would exceed current appropriation or available funding.';s.budget-=v.amount;syncFinance(s)}
 if(accept&&v.employee!=null){const message=resignStaff(s,v.employee);if(message)return message}
 if(accept&&v.exclusion){const x=e.calendar.exclusions.find(x=>x.id===v.exclusion);if(x&&x.from>=s.h)x.cancelled=true}
 v.state=accept?'Accepted':'Mitigated';v.resolution=String(reason).slice(0,160);v.closed=s.h;return ''
}
export function enterpriseKPIs(s){
 const e=initializeEnterprise(s),annual=annualFinance(s),completed=s.orders.filter(o=>o.state===5&&!o.cancelled&&o.closed!=null),worked=s.orders.filter(o=>o.start!=null)
 const crewSize=workCrewSize,maintenance=periodMaintenance(s),availableWork=maintenance.workLabor+maintenance.inspectionLabor
 const completedRepairs=completed.filter(o=>o.kind==='Repair')
 const repeat=completedRepairs.filter(o=>s.orders.some(p=>p!==o&&p.kind==='Repair'&&p.i===o.i&&p.part===o.part&&p.at>=(o.closed??Infinity)&&p.at<(o.closed??0)+48))
 const pending=s.orders.filter(o=>o.state<5),backlogHours=sum(pending.map(o=>(o.duration??(7-(s.staff[o.tech]?.skill??2)))*crewSize(o)))
 const capacity=s.staff.filter(t=>active(t,s.h)).length*(s.capacity?.shift??8)*(s.capacity?.days??5)*(s.capacity?.utilization??75)/100
 const laborScheduled=s.staff.reduce((n,t)=>n+(active(t,s.h)?(s.capacity?.days??5)*(s.capacity?.shift??8)/7*s.h/24:0),0)+sum(worked.map(o=>o.extra||0))
 const pm=maintenance.pm
 const frozen=Object.entries(s.frozen||{}).flatMap(([w,x])=>(Array.isArray(x)?x:x?.jobs||[]).map(r=>({...r,week:+w}))).filter(r=>r.week+168<=s.h)
 const scheduled=completed.filter(o=>o.when!=null)
 const schedule=frozen.length?div(frozen.filter(r=>{const o=s.orders.find(x=>x.id===r.id);return o?.state===5&&o.closed<=r.week+168&&o.start>=r.week}).length,frozen.length):div(scheduled.filter(o=>(o.start??Infinity)<=o.when).length,scheduled.length)
 const stockValue=sum(s.stock.map((q,i)=>q*prices[i])),issues=worked.reduce((n,o)=>n+(o.actualMaterials?.reduce((t,m)=>t+m.qty*(prices[m.part]||0),0)??(prices[o.part]||0)),0)
 const failures=s.fail||0,mttr=div(s.repair,s.fixed),mtbf=div(s.run,failures)
 const fixed=s.fixed||0
 const nominalRate=s.nominalRate??1.8,availability=div(s.run,e.plannedHours),performance=div(s.total,s.run*nominalRate),quality=div(s.good,s.total)
 const backlogWeeks=div(backlogHours,capacity)
 const replacementValues=[180000,360000,180000,280000,550000,195000,240000,185000,115000,65000]
 const replacementValue=sum(s.assets.filter(a=>!a.master?.retired&&!a.master?.disposed).map(a=>a.master?.replacement??replacementValues[a.master?.type??a.i%10]))
 return {availability,performance,quality,oee:div(s.good,e.plannedHours*nominalRate),ooe:div(s.good,e.operationsHours*nominalRate),teep:div(s.good,e.calendarHours*nominalRate),
  pm,inspection:maintenance.inspection,pmDue:maintenance.pmDue,pmTimely:maintenance.pmTimely,inspectionDue:maintenance.inspectionDue,inspectionTimely:maintenance.inspectionTimely,plannedMaintenance:maintenance.plannedMaintenance,emergencyMaintenance:maintenance.emergencyMaintenance,plannedLabor:maintenance.plannedLabor,emergencyLabor:maintenance.emergencyLabor,inspectionLabor:maintenance.inspectionLabor,
  backlogHours,backlogWeeks,meanDowntime:div(e.unplannedDown,failures),failureFrequency:div(failures,s.run),mtbf,mttr,inherentAvailability:mtbf!=null&&mttr!=null?div(mtbf,mtbf+mttr):null,
  wrenchTime:div(availableWork,laborScheduled),firstTimeFix:div(completedRepairs.length-repeat.length,completedRepairs.length),repeatFailure:div(repeat.length,completedRepairs.length),inventoryTurnover:s.h>0?div(issues*8760/s.h,(e.openingStock+stockValue)/2):null,stockoutRate:div(s.stockouts||0,worked.length+(s.stockouts||0)),costPerTonne:div(sum(s.cost),s.good),replacementAssetValue:replacementValue,costPctReplacement:div(sum(s.cost),replacementValue),
  plannedDowntime:e.plannedDown,plannedServiceDowntime:e.plannedServiceDown||0,plannedIdleDowntime:e.plannedIdleDown||0,unplannedDowntime:e.unplannedDown,lostTonnes:(e.unplannedDown+(e.plannedServiceDown||0))*nominalRate,calendarHours:e.calendarHours,operationsHours:e.operationsHours,plannedHours:e.plannedHours,stockValue,shipped:sum(e.orders.map(o=>o.shipped)),utilityLostLineHours:e.utilities?.affectedLineHours||0,utilityPlannedLineHours:e.utilities?.plannedAffectedLineHours||0,orderOTD:div(e.orders.filter(o=>o.complete!=null&&o.complete<=o.due).length,e.orders.filter(o=>o.complete!=null||o.due<s.h).length),
  annualBudget:annual.budget,currentYearCost:annual.actual,annualBudgetVariance:annual.variance,annualBudgetOverrunPct:annual.overrunPct,annualBudgetApproved:annual.approved,budgetYear:annual.year,cost:sum(s.cost),funds:s.budget-sum(s.cost),lostContribution:(e.unplannedDown+(e.plannedServiceDown||0))*nominalRate*120}
}
function meeting(s){
 const e=initializeEnterprise(s),m=enterpriseKPIs(s)
 const open=s.orders.filter(o=>o.state<5),failed=s.assets.filter(a=>a.stop).length
 const data=[
 ['Production',Math.round(s.good)+' good tonnes; '+failed+' failed assets; '+Math.round(sum(e.finished))+' finished tonnes'],
 ['Mechanical',open.filter(o=>o.part%3===0).length+' open mechanical jobs'],
 ['Electrical',open.filter(o=>o.part%3===1).length+' open electrical jobs'],
 ['Reliability',s.fail+' breakdowns; '+(m.mtbf==null?'MTBF not observed':m.mtbf.toFixed(1)+' operating h/incident')],
 ['Maintenance planning',open.length+' open work orders; '+m.backlogHours+' estimated labor h; '+(e.utilities?.jobs.filter(j=>j.status!=='Closed').length||0)+' utility requests'],
 ['Warehouse',s.stock.filter((q,i)=>q<stockSettings(s,i).min).length+' parts below minimum; '+(s.stockouts||0)+' stockout incidents'],
 ['Safety',open.filter(o=>o.state===1&&!o.clearance).length+' planned work awaiting authorization'],
 ['Finance','$'+Math.round(m.funds).toLocaleString('en-US')+' maintenance funds remaining'],
 ['Human resources',s.staff.filter(t=>active(t,s.h)&&t.away<=s.h).length+' available employees/contractors; '+e.support.length+' support roles'],
 ['Procurement',s.deliveries.filter(d=>!d.received&&!d.cancelled).length+' inbound shipments']
 ]
 const row={h:s.h,shift:Math.floor(s.h/8)%3,data,actions:s.tasks.filter(t=>!t.closed).map((t,i)=>({id:t.id,text:t.text,deadline:t.deadline})).slice(0,30)}
 if(e.meetings.at(-1)?.h===s.h){const old=e.meetings.at(-1);row.reviews=old.reviews;row.closed=old.closed;e.meetings[e.meetings.length-1]=row}else e.meetings.push(row);if(e.meetings.length>180)e.meetings.shift()
 e.lastMeeting=s.h
 return row
}
export function refreshMeeting(s){return meeting(s)}
export function latestMeeting(s){const e=initializeEnterprise(s);return e.meetings.at(-1)||meeting(s)}
export function enterpriseSnapshot(s){
 const e=syncFinance(s)
 const activeJobs=new Map(s.orders.filter(o=>o.state===3||o.state===4).map(o=>[o.i,o]))
 const plannedLines=new Set(),reactiveLines=new Set()
 for(const a of s.assets){
  if(a.master?.retired||a.master?.disposed)continue
  const l=a.master?.line??1+Math.floor(a.i/10),o=activeJobs.get(a.i),covered=a.standbyInstalled&&a.standbyUntil>s.h
  if(!covered&&(a.stop||o?.kind==='Repair'))reactiveLines.add(l)
  else if(o)plannedLines.add(l)
 }
 const utility=utilitySnapshot(s)
 const plannedServiceLoss=[...plannedLines].filter(l=>!reactiveLines.has(l)&&!(utility.blocked[l-1]?.length)).length+(utility.plannedBlocked||[]).filter(Boolean).length
 return {utility,h:s.h,good:s.good,run:s.run,down:s.down,cost:sum(s.cost),status:calendarStatus(s),product:e.product,plannedServiceLoss}
}
export function enterpriseHour(s,before){
 const e=initializeEnterprise(s),stat=before.status;let alert=false
 if(!stat)return false
 e.calendarHours+=10
 if(stat.operations)e.operationsHours+=10
 if(stat.planned)e.plannedHours+=10
 const deltaRun=s.run-before.run,deltaGood=Math.max(0,s.good-before.good),intentional=reconcileProductionHour(s,before)
 if(stat.planned&&!stat.production){
  const extra=Math.max(0,10-deltaRun-(s.down-before.down))
  s.down+=extra;if(s.history.at(-1))s.history.at(-1).down+=extra
 }
 if(!stat.planned)e.plannedDown+=stat.operations?10:0
 else{
  const lost=Math.max(0,10-deltaRun),idle=Math.min(lost,intentional),service=stat.production?Math.min(lost-idle,before.plannedServiceLoss||0):0
  e.plannedDown+=service+idle;e.plannedServiceDown=(e.plannedServiceDown||0)+service;e.unplannedDown+=lost-service-idle;e.plannedIdleDown=(e.plannedIdleDown||0)+idle
 }
 if(!before.lineResults?.length)e.finished[before.product]+=deltaGood
 postManufacturing(s,before)
 if(stat.production){const kwh=deltaRun*35;e.financeEstimates.energyKwh+=kwh;e.financeEstimates.energyCost+=kwh*e.financeEstimates.energyRate}
 for(const o of e.orders){
  if(s.h>o.due&&!o.assessed){o.assessed=s.h;o.charges=Math.max(0,o.tonnes-o.shipped)*o.penalty;e.financeEstimates.penalties+=o.charges}
 }
 if(e.autoDispatch)shipAvailable(s)
 for(const x of e.calendar.exclusions)if(!x.cancelled&&x.product!=null&&x.to===s.h)e.product=x.product
 supportHour(s)
 alert=utilityHour(s,before)||alert
 syncFinance(s,before.h)
 if(s.h%8===0&&e.lastMeeting!==s.h){meeting(s);if(e.interrupts.meeting){s.events.unshift([s.h,'Shift handover · review departmental reports']);alert=true}}
 if(e.eventEnabled&&s.h-e.lastEvent>=e.eventEvery){e.lastEvent=s.h;const event=businessEvent(s,Math.floor(draw(e)*17));if(e.interrupts[event.type])alert=true}
 if(e.interrupts.stock&&s.stock.some((q,i)=>q<=0&&[1,2].includes(stockSettings(s,i).type)&&before.h%24===23)){s.events.unshift([s.h,'Critical spare shortage · review warehouse']);alert=true}
 return alert
}

export function renewBudget(s,amount){
 const e=syncFinance(s),book=budgetBook(s,e),year=yearNumber(s.h),row=budgetYear(book,year)
 if(year===1||row.approved||!finite(amount,0,1e9))return 'One renewal may be approved per campaign year, beginning at hour 8,760. Choose a nonnegative amount.'
 row.approved=true;row.amount=amount;row.approvedAt=s.h
 s.budget+=amount;book.cursor=s.budget
 e.lastBudgetRenewal=s.h;e.annualBudget=row.amount+row.adjustments
 ;(e.renewals??=[]).push({h:s.h,year,amount});syncFinance(s);return ''
}
