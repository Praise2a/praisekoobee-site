import {assetMaster} from './asset-core.mjs?v=rw7'
import {productionPlanPage,modeledFinancePage,meetingConference,supportTaskPage,supplierReviewsPage,handleAdvanced} from './enterprise-advanced-ui.mjs?v=rw8-meeting'
import {availableToShip} from './production-plan.mjs?v=rw7'
import {utilityPage,handleUtility} from './utility-ui.mjs?v=rw7'
import * as E from './enterprise.mjs?v=rw7'
import {master,relocate,findSku,stockoutExposure,prices,partSku} from './inventory.mjs?v=rw7'
import {issueRFQ,awardRFQ,contractSupplier,supplierAction,closeSupplierAction,supplierScore,vendors} from './purchasing.mjs?v=rw7'
import {active,recent} from './crew.mjs?v=rw7'
const parts=['Bearing','Drive','Sensor','Seal','Coupling']
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const n=(x,d=1)=>Number.isFinite(x)?x.toLocaleString('en-US',{maximumFractionDigits:d}):'—'
const financialPct=x=>Number.isFinite(x)?(x*100).toFixed(2)+'%':'—'
const pc=x=>Number.isFinite(x)?n(x*100)+'%':'—'
const money=x=>Number.isFinite(x)?'$'+n(x,0):'—'
const date=(s,h=s.h)=>Number.isFinite(h)?new Date(Date.parse(s.start+'T07:00Z')+h*3600000).toISOString().slice(0,16).replace('T',' '):'—'
const b=(t,a,v='')=>'<button data-a="ent'+a+'" data-v="'+esc(v)+'">'+esc(t)+'</button>'
const field=(id,label,value,min=0,max=1e9,step=1)=>'<label>'+esc(label)+' <input type="number" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+esc(value)+'"></label>'
const txt=(id,label,value='',type='text')=>'<label>'+esc(label)+' <input id="'+id+'" type="'+type+'" maxlength="160" value="'+esc(value)+'"></label>'
const sel=(id,label,options,selected=0)=>'<label>'+esc(label)+' <select id="'+id+'">'+options.map((v,i)=>'<option value="'+i+'"'+(selected===i?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>'
const box=(title,inner)=>'<article><h3>'+esc(title)+'</h3>'+inner+'</article>'
const cols=(...a)=>'<div class="cols">'+a.join('')+'</div>'
const table=(head,rows)=>'<div class="scroll"><table><thead><tr>'+head.split('|').map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const tip=t=>'<p class="tip">'+esc(t)+'</p>'
const read=id=>document.getElementById(id)?.value||''
const val=id=>Number(read(id))
const checked=id=>!!document.getElementById(id)?.checked
const dateInput=(s,shift=0)=>date(s,s.h+shift).slice(0,10)
const month=(s)=>dateInput(s).slice(0,7)
const check=(id,t,selected)=>'<label><input type="checkbox" id="'+id+'"'+(selected?' checked':'')+'> '+esc(t)+'</label>'
let financeMonth='',investmentResult=null,replacementResult=null,staffIndex=0
export function renderFinance(s,id){
 const e=E.syncFinance(s),metrics=E.enterpriseKPIs(s),m=financeMonth||month(s),rows=E.budgetRows(s,m)
 const laborBreakdown=E.maintenanceLaborBreakdown(s),loss=E.productionLossBridge(s),asset=assetMaster(s,s.assets[id]||s.assets[0])
 const initial=e.openingStock,annual=E.annualFinance(s),history=E.annualFinanceHistory(s)
 return modeledFinancePage(s)+cols(box('Maintenance finances',table('Indicator|Actual',[
 ['Campaign year',annual.year],['Approved annual maintenance allocation',money(annual.budget)],['Annual actual expenditure',money(annual.actual)],['Annual favorable / (unfavorable) variance',money(annual.variance)],['Annual budget overrun',money(annual.overrun)+' · '+financialPct(annual.overrunPct)],['Cumulative maintenance funding',money(s.budget)],['Cumulative expenditure',money(metrics.cost)],['Cumulative spending authority remaining',money(metrics.funds)],
 ['Maintenance cost / good tonne',money(metrics.costPerTonne)],['Replacement asset value · training',money(metrics.replacementAssetValue)],['Maintenance cost as share of asset value',pc(metrics.costPctReplacement)],['Lost contribution estimate (not cash)',money(metrics.lostContribution)],['Inventory carrying estimate',money(s.carrying||0)],['Customer penalties (outside maintenance cash)',money(e.financeEstimates.penalties)],['Energy expense estimate (outside maintenance cash)',money(e.financeEstimates.energyCost)],['Opening standard-cost stock',money(initial)]]
 )),box('Expense posting — consumables, tools, freight',sel('entExpenseType','Category',E.costCategories.slice(5))+field('entExpense','Amount ($)',100,.01,100000,.01)+txt('entExpenseNote','Reference')+b('Post simulated expense','Expense')+tip('Existing work order and purchase payments post automatically. Use this form only for additional consumables, lubricants, tools or emergency freight.'))) +
 box('Monthly budget and variance',txt('entMonth','Month',m,'month')+b('Review month','FinanceMonth')+
 table('Category|Budget|Actual|Favorable variance|Variance %|Forecast',rows.map(r=>[r.name,money(r.budget),money(r.actual),money(r.variance),financialPct(r.variancePct),money(r.forecast)]))+
 sel('entBudgetCat','Cost category',E.costCategories)+field('entBudgetAmount','Budget for selected month ($)',(annual.budget??0)/12*.1,0,1e9)+b('Set budget','BudgetMonth')+
 tip('Monthly defaults allocate each approved campaign-year amount across overlapping calendar hours; overrides change category plans, not annual authority. Current-month forecast scales accrued expense to a full calendar month. Positive variance = below budget.')+
 (e.monthly[m]?.migrated?tip('Older campaign migrated. Historical spending appears in the migration month because original monthly allocation was not recorded.'):'')+
 '<p>'+b('Download monthly ledger CSV','FinanceCSV')+'</p>')+
 box('Annual budget renewal', '<p>Campaign year '+annual.year+' · '+(annual.approved?'Annual allocation approved':'Awaiting annual renewal')+' · cumulative funding '+money(s.budget)+'</p>'+field('entRenewal','Annual appropriation ($)',annual.baseApproval||history.at(-2)?.baseApproval||s.budget,0,1e9)+b('Approve renewal','RenewBudget')+
 table('Year|Approved base|Budget amendments|Annual allocation|Annual actual|Favorable variance|Overrun %|Status',history.map(x=>[x.year,money(x.baseApproval),money(x.adjustments),money(x.budget),money(x.actual),money(x.variance),financialPct(x.overrunPct),x.approved?'Approved':'Awaiting renewal']))+
 table('Renewed at|Year|Amount',(e.renewals||[]).map(x=>[date(s,x.h),x.year??1+Math.floor(x.h/8760),money(x.amount)]))+
 tip('Campaign budget years are 8,760 elapsed simulated hours. Each year has one initial appropriation; amendments and transfers adjust the effective year. Prior-year underspend remains in cumulative spending authority but does not increase the next annual budget. An unapproved year has no initial allocation; excess spending is shown as an annual overrun. Annual history is retained.')+
 (history.some(x=>!x.coverageComplete||!x.budgetCovered)?tip('Older campaign: some historical expenditure or budgets were not time-stamped and cannot be assigned to specific years. Missing values are shown as —; cumulative amounts remain preserved.'):''))+
 box('Detailed labor breakdown',table('Metric|Actual or allocation',[['Work order labor total',money(laborBreakdown.labor)],['Contractor labor (subset)',money(laborBreakdown.contract)],['Overtime premium (subset)',money(laborBreakdown.overtime)],['Contracted utility services',money(laborBreakdown.utility)],['Unallocated legacy mixed-crew labor (subset)',money(laborBreakdown.unattributed)],['Inspections / support / other labor remainder',money(laborBreakdown.other)]])+tip('Contractor and overtime amounts are overlapping subsets of work-order labor, calculated from each member’s recorded wages. Contracted utility services are separate labor expenses; legacy mixed crews without wage details cannot be split reliably.'))+
 box('Production and quality loss bridge',table('Loss component|Tonnes / simulated value',[['Planned nominal tonnes',n(loss.nominal,3)],['Unplanned downtime',n(loss.unplanned,3)],['Planned service inside production window',n(loss.service,3)],['Intentional idle / setup',n(loss.idle,3)],['Speed / product-mix performance loss',n(loss.performance,3)],['Non-prime quality loss',n(loss.quality,3)],['Good tonnes',n(loss.good,3)],['Unreconciled residual',n(loss.residual,3)],['Booked modeled scrap production cost',money(loss.qualityCost)],['Maintenance downtime contribution exposure',money(loss.unplannedContribution)]])+tip('Nominal tonnes = all planned line-hours × nominal line rate. Each loss component is separate. Downtime exposure assumes $120/t contribution and is not booked cash; quality cost is the modeled actual scrap conversion expense. Product mix contributes to performance loss. Legacy migrated observations can leave a residual.'))+
 box('Life-cycle and replacement economics',field('entCapital','Acquisition ($)',4500)+field('entInstall','Installation ($)',500)+field('entOperation','Annual operation ($)',300)+field('entMaint','Annual maintenance ($)',200)+field('entDispose','Disposal at end ($)',200)+field('entSalvage','Salvage at end ($)',500)+field('entSavings','Annual gross savings ($)',2400)+field('entYears','Years',5,1,100)+field('entRate','Discount %',8,0,100,.1)+b('Evaluate','Investment')+
 (investmentResult?table('LCC / decision measure|Result',[
 ['Undiscounted life-cycle cost / total cost of ownership',money(investmentResult.lcc)],['Discounted total ownership cost',money(investmentResult.pvCost)],['NPV',money(investmentResult.npv)],['ROI',pc(investmentResult.roi)],['IRR (conventional cash flows)',pc(investmentResult.irr)],['Simple operating payback',Number.isFinite(investmentResult.payback)?n(investmentResult.payback,2)+' years':'—'],['Equivalent annual cost',money(investmentResult.eac)]])+ '<p>Cash flows: '+investmentResult.cash.map(money).join(' · ')+'</p>':'')+
 tip('Uses year-end recurring flows and terminal salvage less disposal. IRR is not reported for nonconventional cash flows; payback excludes terminal effects and is not shown if not recovered within the stated horizon. ROI is lifetime net benefit divided by initial acquisition and installation. Verify actual quotes before making decisions.'))+
 box('Keep versus replace · common-horizon discounted comparison',field('entRepCapital','New acquisition ($)',asset.acquisitionCost)+field('entRepInstall','Installation ($)',asset.installationCost)+field('entTradeIn','Immediate old-equipment sale ($)',0)+field('entKeepAnnual','Keep: annual operation + maintenance + loss ($)',asset.annualOperatingCost*2)+field('entReplaceAnnual','Replace: annual operation + maintenance + loss ($)',asset.annualOperatingCost)+field('entKeepResidual','Keep residual ($)',0)+field('entReplaceResidual','Replace residual ($)',0)+field('entRepYears','Common horizon (years)',5,1,100)+field('entRepRate','Discount %',8,0,100,.1)+b('Compare alternatives','Replacement')+
 (replacementResult?table('Economic measure|Result',[['Keep present cost',money(replacementResult.keepPV)],['Replace present cost',money(replacementResult.replacePV)],['Incremental NPV of replacing',money(replacementResult.incrementalNPV)],['Keep EAC',money(replacementResult.keepEAC)],['Replace EAC',money(replacementResult.replaceEAC)],['Lower modeled ownership cost',replacementResult.preferred]]):'')+
 tip('Enter realistic expected annual costs for each alternative, including production losses only once. Trade-in is a year-zero receipt. Compare common horizons and residual values; engineering, safety and reliability constraints still govern the decision. These are unbooked scenario estimates.'))+
 box('Capital project proposals · selected equipment '+esc(s.assets[id]?.tag||('Asset '+(id+1))),table('Investment|Estimated cost|Decision',E.investments.map((x,i)=>[x.name,money(x.assetType==='replace'?asset.replacement:x.capital),e.capitalProjects.some(p=>p.index===i&&p.assetId===id)?'Approved':b('Approve project','Capital',i)]))+
 tip('Monitoring changes intervention policy; lubrication and specialist support improve wear factors in the advanced engine. Replacement requires a separate authorized work order; standby and warehouse capacity projects are reviewed as enterprise plans.')+
 table('Date|Asset ID|Project|Estimate|Booked cost|Effect',e.capitalProjects.map(x=>[date(s,x.h),x.assetId+1,esc(x.name),money(x.estimatedCost??x.cost),money(x.cost),esc(x.effect)])))
}
export function renderProduction(s){
 const e=E.initializeEnterprise(s),c=e.calendar,k=E.enterpriseKPIs(s),st=E.calendarStatus(s)
 return productionPlanPage(s)+cols(box('Production coordination',field('Load','Mill load %',s.load,60,100)+'<button data-a="load">Apply load</button>'+
 table('Calendar|Current state',[['Nominal plant capacity',n((s.nominalRate??1.8)*8760*10,0)+' t/year'],['Operating window',st.operations?'Open':'Closed'],['Planned production',st.planned?'Scheduled':'Excluded'],['Production permitted',st.production?'Yes':'No'],['Current product',E.products[e.product]],['Finished inventory',n(e.finished.reduce((a,b)=>a+b,0))+' t'],['Delivered output',n(k.shipped)+' t'],['Order delivery performance',pc(k.orderOTD)]])
 +tip('The schedule stops production and equipment running-hour wear outside the planned window. Maintenance commitments continue. Utility outages inside planned production time are unplanned losses.')),
 box('Effectiveness and time denominators',table('Indicator|Actual',[
 ['Calendar line-hours',n(k.calendarHours)],['Operations line-hours',n(k.operationsHours)],['Planned production line-hours',n(k.plannedHours)],['Operating availability',pc(k.availability)],['Performance',pc(k.performance)],['Quality',pc(k.quality)],['OEE · planned production',pc(k.oee)],['OOE · operations',pc(k.ooe)],['TEEP · calendar',pc(k.teep)],['Planned downtime incl. service/exclusions',n(k.plannedDowntime)],['Planned service within production time',n(k.plannedServiceDowntime)],['Intentional unbooked/setup line-hours',n(k.plannedIdleDowntime)],['Unplanned lost line-hours',n(k.unplannedDowntime)],['Estimated lost tonnes',n(k.lostTonnes)],['Utility-blocked line-hours',n(k.utilityLostLineHours)]]))) +
 box('Maintenance and reliability KPI dashboard',table('Indicator|Actual|Interpretation',[
 ['Mean downtime',n(k.meanDowntime)+' h','Unplanned line-hours per recorded failure'],
 ['Failure frequency',n(k.failureFrequency,5),'Failures per operating line-hour'],['Inherent availability',pc(k.inherentAvailability),'MTBF / (MTBF + MTTR)'],
 ['Planned maintenance share',pc(k.plannedMaintenance),'Planned vs emergency worked labor hours'],['Emergency share',pc(k.emergencyMaintenance),'Emergency worked labor hours / all maintenance worked hours'],
 ['Backlog',n(k.backlogHours)+' h · '+n(k.backlogWeeks)+' weeks','Pending estimated labor / weekly productive capacity'],
 ['Wrench time estimate',pc(k.wrenchTime),'Work-order hours / available paid-labor estimate'],
 ['First-time fix / repeat',pc(k.firstTimeFix)+' / '+pc(k.repeatFailure),'Repeat repair within 48-hour observation window'],
 ['Inventory turnover (annualized)',n(k.inventoryTurnover,2),'Issue value / average standard stock value'],
 ['Stockout rate',pc(k.stockoutRate),'Stockout cases / work starts plus stockout cases'],
 ['Schedule compliance',pc(k.schedule),'Frozen elapsed week completion; otherwise on-time starts']
 ])+tip('A dash means insufficient evidence. Time and cost denominators are shown explicitly; training estimates are not independently certified industrial measures.'))+
 box('Production orders and finished inventory',table('Product|On hand tonnes',E.products.map((p,i)=>[p,n(e.finished[i],2)]))+
 txt('entCustomer','Customer')+sel('entProduct','Product',E.products)+field('entTonnes','Order tonnes',100,.1,1e7,.1)+field('entDue','Due campaign hour',s.h+72,s.h+1,s.h+87600)+field('entPrice','Revenue per tonne ($)',1000)+field('entPenalty','Late penalty per outstanding tonne ($)',80)+b('Create production order','CreateOrder')+
 check('entAutoDispatch','Automatically dispatch finished stock by earliest due date',e.autoDispatch)+b('Apply auto-dispatch','AutoDispatch')+b('Dispatch all available now','DispatchAll')+
 table('Order / customer|Product|Ordered t|Shipped t|Due|Penalty|Status|Dispatch',e.orders.map(o=>[o.id+' · '+esc(o.customer),E.products[o.product],n(o.tonnes),n(o.shipped),date(s,o.due),money(o.charges||0),o.complete!=null?(o.complete<=o.due?'Complete · on time':'Complete · late'):s.h>o.due?'Overdue':'Open',
 o.complete!=null?'—':field('entShip'+o.id,'Tonnes',(Math.floor(availableToShip(s,o)*100)/100).toFixed(2),0,o.tonnes,.01)+b('Dispatch','Ship',o.id)]))+
 tip('One-time simulated delivery penalty is assessed on outstanding tonnes after the due hour. Orders and shipments affect finished inventory, customer commitments and financial estimates; the maintenance cash budget remains separate.'))+
 cols(box('Operating calendar',field('entOpDays','Operating days/week (Mon onward)',c.operationDays,1,7)+field('entOpHours','Operating hours/day from 07:00',c.operationHours,1,24)+field('entPlanDays','Planned production days/week',c.plannedDays,1,7)+field('entPlanHours','Planned production hours/day',c.plannedHours,1,24)+b('Save calendar','Calendar')+
 txt('entHoliday','Holiday',dateInput(s,24),'date')+b('Add holiday','Holiday')+table('Holiday|Action',c.holidays.map(d=>[esc(d),b('Remove','RemoveHoliday',d)]))),
 box('Shutdown and changeover windows',field('entWindow','Start campaign hour',s.h,s.h,s.h+87600)+field('entDuration','Duration h',4,1,720)+txt('entReason','Window reason','Planned shutdown')+sel('entChangeProduct','After window',['No product change',...E.products])+b('Book planned window','Exclusion')+
 table('Start|Finish|Reason|After|Status',c.exclusions.map(x=>[date(s,x.from),date(s,x.to),esc(x.reason),x.product==null?'—':E.products[x.product],x.cancelled?'Cancelled':s.h>=x.to?'Finished':s.h>=x.from?'Active':'Planned']))))+
 box('Shipping history',table('Date|Order|Product|Tonnes|Revenue|Delivery',e.shipments.slice(-100).reverse().map(x=>[date(s,x.h),x.id,E.products[x.product],n(x.tonnes,2),money(x.revenue),x.late?'Late':'On time'])))+
 box('Initial management baseline and annual targets',table('Historical starting case (reference only)|Value|Target',[
 ['Historical availability','86%', '≥95%'],['Historical OEE','68%','≥85%'],['Historical PM compliance','62%','≥95%'],['Historical backlog','8 weeks','2–4 weeks'],['Historical emergency work share','35%','≤10%'],['Annual target production','120,000 t','120,000 t']])+tip('Historical starting case values are provided by the scenario specification, not calculated from current simulated observations. Measured performance is shown above.'))+utilityPage(s)+eventPage(s)
}
export function eventPage(s){
 const e=E.initializeEnterprise(s)
 return cols(box('Industrial events and interruptions',check('entEvents','Enable seeded industrial events',e.eventEnabled)+field('entEventEvery','Event frequency (h)',e.eventEvery,8,8760)+Object.entries(e.interrupts).map(([k,v])=>check('entPause'+k,'Pause for '+k,v)).join('')+b('Save interruption settings','EventsSettings')+tip('Simulation uses a separate deterministic event stream. The global Pause on failure/review checkbox remains the master interruption switch. Events can change demand, tariff estimates, supplier delivery, available production time and budget proposals.')),
 box('Open event decision queue',table('Event / time|Effect|Decision',e.events.filter(v=>v.state==='Open').slice().reverse().map(v=>[esc(v.title)+'<br>'+date(s,v.h),esc(v.detail)+'<p>'+esc(v.decision)+'</p>',txt('entResolution'+v.id,'Resolution')+b('Accept proposed action','AcceptEvent',v.id)+b('Record mitigation','MitigateEvent',v.id)]))))+
 box('Resolved industrial events',table('Time|Event|Status|Resolution',e.events.filter(v=>v.state!=='Open').slice(-40).reverse().map(v=>[date(s,v.h),esc(v.title),esc(v.state),esc(v.resolution)])))
}
export function renderMeeting(s){
 const e=E.initializeEnterprise(s),row=E.latestMeeting(s)
 return meetingConference(s,row)+box('Automatic shift meeting · '+['Day','Evening','Night'][row.shift],'<p>Handover generated at '+date(s,row.h)+' · next meeting '+date(s,Math.floor(s.h/8)*8+8)+'</p>'+b('Review latest figures','MeetingRefresh')+table('Department representative|Report',row.data.map(([d,x])=>[esc(d),esc(x)]))+
 '<p>Outstanding actions are carried into shift records. Assign a priority, responsible person, resource request and due hour.</p>')+
 box('Meeting action register',txt('entAction','Action')+sel('entOwner','Owner',s.staff.map(t=>t.name))+sel('entPriority','Priority',['Routine','High','Urgent'])+txt('entResources','Resources required')+field('entDeadline','Deadline hour',s.h+24,s.h+1)+field('entFunding','Estimated funding ($)',0,0)+b('Assign follow-up','MeetingAction')+
 table('Action|Owner|Priority|Resources|Deadline|Budget|Status',(s.tasks||[]).map((t,i)=>[esc(t.text),esc(s.staff[t.owner]?.name||'Unassigned'),esc(t.priority||'Routine'),esc(t.resources||'—'),date(s,t.deadline),money(t.amount||0),t.closed?'Closed':b(t.deadline<s.h?'Escalated · close action':'Close action','MeetingClose',i)])))+
 box('Handover minutes · latest 180 shifts',table('Shift|Hour|Unresolved at handover|Production report',e.meetings.slice(-20).reverse().map(m=>[['Day','Evening','Night'][m.shift],date(s,m.h),m.actions.length,esc(m.data[0]?.[1])]))+b('Download minutes CSV','MeetingCSV'))
}
export function workforceExtra(s,person){
 const e=E.initializeEnterprise(s)
 staffIndex=person
 const t=s.staff[person]||s.staff[0]
 return supportTaskPage(s)+box('Organizational structure and support team',table('Role|Name|Assigned shift|Competence|Satisfaction',e.support.map(x=>[esc(x.role),esc(x.name),['Day','Evening','Night'][x.shift],x.skill,n(x.satisfaction)+'%']))+sel('entSupportRole','Hire support role',['Planner','Reliability engineer','Supervisor'])+sel('entSupportShift','Shift',['Day','Evening','Night'])+b('Recruit · $2,500','SupportHire')+tip('Support personnel assist planning, analysis and supervision; they are not counted as qualified repair technicians or double-booked into the technician resource pool.'))+
 cols(box('Development plan · '+t.name,txt('entDevelopment','Development objective')+field('entDevDue','Deadline hour',s.h+168,s.h+1)+b('Add objective','Development')+
 table('Objective|Due|Status',(e.staffPlans[person]||[]).map((r,i)=>[esc(r.objective),date(s,r.due),r.closed!=null?'Complete':b('Complete','DevelopmentClose',i)]))),
 box('Individual review · '+t.name,field('entRating','Rating (1–5)',3,1,5)+txt('entReview','Evidence / feedback')+b('Record appraisal','StaffReview')+
 '<p>Satisfaction '+n(t.satisfaction??85)+'% · rolling labor '+n(recent(s,person,s.h))+' h / 12 h safety model limit.</p>'+ (t.contractEnd==null?b('Process resignation','Resign'):'Employment/contract ended '+date(s,t.contractEnd))))+
 box('Workforce development history',table('Time|Employee|Rating|Evidence',e.staffReviews.slice(-30).reverse().map(x=>[date(s,x.h),esc(s.staff[x.id]?.name),x.rating,esc(x.comment)]))+tip('Reviews are player-entered simulated development decisions. Repeat repairs do not establish personal fault.'))
}
export function storesExtra(s,sku){
 const e=E.initializeEnterprise(s),m=master(s,sku),expo=stockoutExposure(s,sku)
 return box('Warehouse location and item identity',table('SKU|Part|Primary bin|Standard value|Estimated acquisition value|Lot tracked units',parts.map((p,i)=>{const d=master(s,i);return [d.sku,p,esc(d.bin),money(d.standardValue),money(d.estimatedActualValue),d.trackedLotUnits]}))+
 txt('entScan','Scan or enter SKU',partSku(sku))+b('Find item','ScanSKU')+txt('entBin','New primary bin',m.bin)+b('Move stock','Relocate')+
 '<p>Tracked stockout cases for '+parts[sku]+': '+expo.jobs+' · waiting '+n(expo.waitHours)+' h · upper-bound contribution exposure '+money(expo.upperBoundLostContribution)+'</p>'+tip('Exposure is an upper bound assuming every waiting hour stops one line; overlapping jobs are not double-counted in the actual campaign lost-time estimate. Acquisition estimate marks unknown opening stock at standard cost.')+
 table('Date|SKU|Issued unit ID|Work order|Bin', (s.serialLedger||[]).slice(-80).reverse().map(x=>[date(s,x.h),partSku(x.part),esc(x.serial),x.work,esc(x.bin)]))+
 table('Date|SKU|Source|Destination|Quantity',(s.binTransfers||[]).slice(-40).reverse().map(x=>[date(s,x.h),partSku(x.part),esc(x.from),esc(x.to),x.qty]))+
 table('Repair core booking|SKU|Return due|Cost',(s.rebuildLedger||[]).slice(-30).reverse().map(x=>[date(s,x.h),partSku(x.part),date(s,x.eta),money(x.cost)]))+
 (s.h===0&&!s.orders.length?'<p>'+b('Set requested $450,000 opening inventory','OpeningStock')+'</p>':'')+
 '<p>Warehouse capacity '+n(e.warehouseCapacity)+' units · on hand '+n(s.stock.reduce((a,b)=>a+b,0))+' · opening stock value '+money(e.openingStock)+' · optional benchmark changes only actual quantities at campaign start, not prices or cash.</p>')
}
export function purchasingExtra(s,sku){
 const e=E.initializeEnterprise(s)
 return supplierReviewsPage(s)+box('Formal requests for quotation',sel('entRFQPart','Part',parts,sku)+field('entRFQQty','Units',10,1,200)+b('Issue RFQ to qualified vendors','RFQ')+
 e.rfqs.slice(-20).reverse().map(r=>'<h4>RFQ '+r.id+' · '+parts[r.part]+' · '+r.qty+' units · '+r.state+'</h4>'+table('Bidder|Total|Lead h|Quality|On-time|Select',r.bids.map((x,i)=>[vendors[i].name,money(x.amount),x.lead,pc(x.quality),pc(x.onTime),r.state==='Open'&&!s.suspended?.[i]?field('entDiscount'+r.id+'-'+i,'Negotiated discount %',0,0,10,.1)+b('Award · requisition','Award',r.id+':'+i):r.vendor===i?'Awarded':'—']))).join(''))+
 box('Supplier service-level agreements',sel('entVendor','Supplier',vendors.map(x=>x.name))+field('entContractDisc','Discount %',0,0,20,.1)+field('entContractLead','Promised lead h',168,24,1440)+field('entContractSLA','On-time SLA %',95,50,100)+field('entContractTerm','Term days',90,1,365)+b('Record agreement','Contract')+
 table('Supplier|Agreement|Observed delivery|Observed pass|Score|Claims|Open actions',vendors.map((v,i)=>{let r=supplierScore(s,i),c=e.supplierContracts[i];return [esc(v.name),c&&c.to>s.h?c.discount+'% · '+c.lead+' h · '+c.sla+'% SLA':'None / expired',pc(r.on),pc(r.quality),n(r.score),r.claims,r.openActions]}))+tip('Bid negotiation and active agreement terms change actual requisition cost and promised lead time. Score = 45% observed delivery + 55% inspection pass rate; no score before both observations.'))+
 box('Supplier corrective action requests',sel('entIssueVendor','Supplier',vendors.map(v=>v.name))+txt('entIssue','Nonconformance / corrective action')+field('entIssueDue','Deadline hour',s.h+168,s.h+1)+b('Issue corrective action','SupplierAction')+
 table('Supplier|Issue|Due|Status',e.supplierActions.map(r=>[vendors[r.v].name,esc(r.text),date(s,r.due),r.state==='Closed'?esc(r.evidence):txt('entEvidence'+r.id,'Closure evidence')+b('Close','SupplierClose',r.id)])))
}
function csvFile(name,rows){
 const csv=rows.map(r=>r.map(x=>'"'+String(x??'').replace(/"/g,'""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
export function enterpriseAction(s,a,v,id,sku,person){
 const e=E.initializeEnterprise(s),i=Number(v)
 if(a.startsWith('entAdvanced')){const r=handleAdvanced(s,a,v);E.syncFinance(s);return r}
 if(a.startsWith('entUtility')){const result=handleUtility(s,a,v);E.syncFinance(s);return result}
 let message='',selectSku
 switch(a){
 case 'entFinanceMonth':financeMonth=read('entMonth')||month(s);break
 case 'entBudgetMonth':message=E.budgetMonth(s,read('entMonth')||month(s),val('entBudgetCat'),val('entBudgetAmount'));financeMonth=read('entMonth')||month(s);break
 case 'entExpense':message=E.expense(s,val('entExpenseType')+5,val('entExpense'),read('entExpenseNote'));break
 case 'entInvestment':try{investmentResult=E.investmentAnalysis({capital:val('entCapital'),installation:val('entInstall'),operation:val('entOperation'),maintenance:val('entMaint'),disposal:val('entDispose'),salvage:val('entSalvage'),annualSavings:val('entSavings'),years:val('entYears'),rate:val('entRate')/100})}catch(x){message=x.message};break
 case 'entReplacement':try{replacementResult=E.replacementEconomics({capital:val('entRepCapital'),installation:val('entRepInstall'),tradeIn:val('entTradeIn'),keepAnnual:val('entKeepAnnual'),replaceAnnual:val('entReplaceAnnual'),keepResidual:val('entKeepResidual'),replaceResidual:val('entReplaceResidual'),years:val('entRepYears'),rate:val('entRepRate')/100})}catch(x){message=x.message};break
 case 'entCapital':message=E.approveInvestment(s,i,id);break
 case 'entRenewBudget':message=E.renewBudget(s,val('entRenewal'));break
 case 'entFinanceCSV':csvFile('maintenance-monthly.csv',[['Month','Category','Budget','Actual','Variance','Forecast'],...Object.keys(e.monthly).sort().flatMap(m=>E.budgetRows(s,m).map(r=>[m,r.name,r.budget,r.actual,r.variance,r.forecast]))]);break
 case 'entCreateOrder':message=E.createCustomerOrder(s,{customer:read('entCustomer'),product:val('entProduct'),tonnes:val('entTonnes'),due:val('entDue'),price:val('entPrice'),penalty:val('entPenalty')});break
 case 'entAutoDispatch':e.autoDispatch=checked('entAutoDispatch');if(e.autoDispatch)E.shipAvailable(s);break
 case 'entDispatchAll':E.shipAvailable(s);break
 case 'entShip':message=E.shipOrder(s,i,val('entShip'+i));break
 case 'entCalendar':message=E.clockSettings(s,{operationDays:val('entOpDays'),operationHours:val('entOpHours'),plannedDays:val('entPlanDays'),plannedHours:val('entPlanHours')});break
 case 'entHoliday':message=E.holiday(s,read('entHoliday'));break
 case 'entRemoveHoliday':message=E.holiday(s,v,true);break
 case 'entExclusion':message=E.bookExclusion(s,val('entWindow'),val('entDuration'),read('entReason'),val('entChangeProduct')?val('entChangeProduct')-1:null);break
 case 'entEventsSettings':{let n=val('entEventEvery');if(!Number.isInteger(n)||n<8||n>8760){message='Event frequency must be 8–8760 whole hours.';break}e.eventEvery=n;e.eventEnabled=checked('entEvents');for(const k of Object.keys(e.interrupts))e.interrupts[k]=checked('entPause'+k);break}
 case 'entAcceptEvent':case 'entMitigateEvent':message=E.resolveEvent(s,i,a==='entAcceptEvent',read('entResolution'+i));break
 case 'entMeetingRefresh':E.refreshMeeting(s);message='Reviewed and recorded current departmental figures.';break
 case 'entMeetingAction':{let text=read('entAction').trim(),owner=val('entOwner'),deadline=val('entDeadline'),amount=val('entFunding');if(!text||!s.staff[owner]||!Number.isInteger(deadline)||deadline<=s.h||amount<0){message='Enter action, employee, future deadline and nonnegative estimate.';break}s.tasks.push({id,text,owner,deadline,amount,priority:['Routine','High','Urgent'][val('entPriority')],resources:read('entResources').slice(0,160),created:s.h});break}
 case 'entMeetingClose':if(s.tasks[i])s.tasks[i].closed=true;break
 case 'entMeetingCSV':csvFile('shift-handover.csv',[['Time','Shift','Department','Report','Open actions'],...e.meetings.flatMap(m=>m.data.map(([d,x])=>[date(s,m.h),m.shift,d,x,m.actions.length]))]);break
 case 'entSupportHire':message=E.supportHire(s,['Planner','Reliability engineer','Supervisor'][val('entSupportRole')],val('entSupportShift'));break
 case 'entDevelopment':message=E.staffDevelopment(s,person,read('entDevelopment'),val('entDevDue'));break
 case 'entDevelopmentClose':message=E.closeDevelopment(s,person,i);break
 case 'entStaffReview':message=E.staffReview(s,person,val('entRating'),read('entReview'));break
 case 'entResign':if(confirm('Simulate processing this employee resignation?'))message=E.resignStaff(s,person);break
 case 'entScanSKU':selectSku=findSku(read('entScan'));if(selectSku==null)message='SKU not found.';break
 case 'entRelocate':message=relocate(s,sku,read('entBin'));break
 case 'entOpeningStock':if(confirm('Set the requested $450,000 opening stock quantities?'))message=E.openingBenchmark(s);break
 case 'entRFQ':message=issueRFQ(s,val('entRFQPart'),val('entRFQQty'));break
 case 'entAward':{let [id,vnd]=v.split(':').map(Number);message=awardRFQ(s,id,vnd,val('entDiscount'+id+'-'+vnd));break}
 case 'entContract':message=contractSupplier(s,val('entVendor'),val('entContractDisc'),val('entContractLead'),val('entContractSLA'),val('entContractTerm'));break
 case 'entSupplierAction':message=supplierAction(s,val('entIssueVendor'),read('entIssue'),val('entIssueDue'));break
 case 'entSupplierClose':message=closeSupplierAction(s,i,read('entEvidence'+i));break
 default:return {handled:false}
 }
 E.syncFinance(s)
 return {handled:true,message:message||'Saved to the local campaign.',selectSku}
}
