import {meetingAudioPanel,departmentAudioButton} from './shift-meeting-audio.mjs?v=2'
import {meetingChair} from './shift-meeting-dialogue.mjs?v=2'
import {reviewSupplier,supplierScore,vendors} from './purchasing.mjs?v=rw7'
import * as P from './production-plan.mjs?v=rw7'
import * as F from './modeled-finance.mjs?v=rw7'
import * as G from './governance-operations.mjs?v=rw7'
import {calendarStatus,products,annualFinanceHistory} from './enterprise.mjs?v=rw7'
const e=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const num=(v,d=1)=>Number.isFinite(v)?v.toLocaleString('en-US',{maximumFractionDigits:d}):'—'
const money=v=>Number.isFinite(v)?'$'+num(v,2):'—'
const $=id=>document.getElementById(id),read=id=>$(id)?.value||'',v=id=>Number(read(id))
const check=(id,label,state=false)=>'<label><input id="'+id+'" type="checkbox"'+(state?' checked':'')+'> '+e(label)+'</label>'
const field=(id,label,value,min=0,max=1e9,step=1)=>'<label>'+e(label)+' <input type="number" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+e(value)+'"></label>'
const txt=(id,label,value='')=>'<label>'+e(label)+' <input id="'+id+'" maxlength="250" value="'+e(value)+'"></label>'
const select=(id,label,rows)=>'<label>'+e(label)+' <select id="'+id+'">'+rows.map(([key,text])=>'<option value="'+e(key)+'">'+e(text)+'</option>').join('')+'</select></label>'
const button=(text,a,key='')=>'<button data-a="entAdvanced'+a+'" data-v="'+e(key)+'">'+e(text)+'</button>'
const box=(title,body)=>'<article><h3>'+e(title)+'</h3>'+body+'</article>'
const table=(head,rows)=>'<div class="scroll"><table><thead><tr>'+head.split('|').map(x=>'<th>'+e(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const tip=t=>'<p class="tip">'+e(t)+'</p>'
const date=(s,h=s.h)=>new Date(Date.parse(s.start+'T07:00Z')+h*3600000).toISOString().slice(0,16).replace('T',' ')
const csv=(name,rows)=>{const text=rows.map(r=>r.map(x=>'"'+String(x??'').replace(/"/g,'""')+'"').join(',')).join('\r\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/csv'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
let lastProposal=null
export function productionPlanPage(s){
 const p=P.productionState(s),orders=s.enterprise.orders.filter(o=>o.complete==null)
 const rows=p.slots.slice().reverse().map(x=>{
  const o=s.enterprise.orders.find(y=>y.id===x.order),status=x.cancelled?'Cancelled':x.completed!=null?(x.good>=x.target-.001?'Fulfilled':'Ended · shortfall'):s.h<x.start?'Booked':'Active'
  return [x.id,x.line,'Order '+x.order+' · '+e(o?.customer),products[x.product],date(s,x.start)+' – '+date(s,x.end),
   x.setupDone+' / '+(x.runtimeSetup??x.setup)+' h',num(x.target,2),num(x.expected,2),num(x.good,2),x.blocked,status,
   x.cancelled||x.completed!=null?e(x.cancelReason||'—'):txt('entSlotReason'+x.id,'Reason')+button('Cancel booking','CancelSlot',x.id)]
 })
 return box('Finite production control · line-by-line scheduling',
  check('entPlanEnabled','Enable finite order scheduling (unbooked lines intentionally idle)',p.enabled)+field('entSetupHours','Product-change setup hours',p.setupHours,0,12)+field('entDispatchRate','Maximum dispatch tonnes/hour',p.dispatchRate,1,1000)+button('Apply production rules','PlanRules')+
  '<p>Plan mode '+(p.enabled?'enabled':'disabled · legacy continuous make-to-stock')+' · dispatch capacity remaining '+(p.enabled?num(P.dispatchRemaining(s),2)+' t':'unlimited')+' · deliberate idle/setup line-hours '+num(p.plannedIdle||0)+'</p>'+
  tip('Line-specific product and output are routed to finished inventory. Heavy-wall and precision routes operate at 82% and 70% of nominal line rate. Approved maintenance, utility or equipment outages interrupt actual production. Forecast capacity subtracts known planned maintenance, shift exclusions and setup; it cannot guarantee future uptime. Each order’s produced reserve is protected from other orders.')+
  table('Order|Customer|Product|Remaining|Reserved finished|Booked outstanding|Unallocated',orders.map(o=>[o.id,e(o.customer),products[o.product],num(o.tonnes-o.shipped,2),num(o.reserved||0,2),num(P.plannedQuantity(s,o.id),2),num(Math.max(0,o.tonnes-o.shipped-(o.reserved||0)-P.plannedQuantity(s,o.id)),2)]))+
  select('entSlotOrder','Order',orders.map(o=>[o.id,o.id+' · '+o.customer+' · '+products[o.product]]))+field('entSlotLine','Line',1,1,10)+field('entSlotStart','Start campaign hour',s.h,s.h,s.h+8760)+field('entSlotEnd','End campaign hour',s.h+24,s.h+1,s.h+2160)+field('entSlotTarget','Target tonnes',10,.001,1e7,.001)+button('Check capacity / reserve booking','BookSlot')+
  '<p>'+field('entPlanHorizon','Greedy earliest-due planning horizon (h)',168,8,2160)+button('Reserve existing stock','ReserveStock')+button('Generate finite bookings','AutoPlan')+'</p>'+
  (lastProposal?tip(lastProposal):'')+
  table('Slot|Line|Order|Product|Window|Setup|Target t|Capacity forecast t|Actual good t|Blocked h|Status|Action',rows)+
  '<p>Current schedule by line:</p>'+table('Line|Configured product|Gross t|Good t|Idle h|Setup h|Blocked h',p.lines.map(l=>[l.line,products[l.product],num(l.gross,2),num(l.good,2),l.idle,l.setup,l.blocked]))+
  '<p>'+button('Export schedule CSV','PlanCSV')+'</p>')
}
const accountLabel={Cash:'Cash / modeled operating funds',Receivables:'Trade receivables',SpareInventory:'Maintenance inventory',FinishedGoods:'Finished goods',SupplierPrepayments:'Paid-on-order supplier balance',Equipment:'Gross equipment / capital projects',AccumulatedDepreciation:'Accumulated depreciation (contra-asset)',OwnerFunding:'Owner funding / internal transfers',MaintenanceLabor:'Maintenance labor and inspections',MaintenanceMaterials:'Maintenance materials issued',ProductionCOGS:'Cost of goods sold',Sales:'Customer sales',Scrap:'Non-prime production cost'}
const label=k=>accountLabel[k]||k.replace(/([a-z])([A-Z])/g,'$1 $2')
export function modeledFinancePage(s){
 const a=F.ensureAccounting(s),f=F.financialStatements(s),portfolio=F.consolidatedStatements(s),yearStatements=annualFinanceHistory(s).map(y=>({...F.periodFinancialStatements(s,y.from,Math.min(y.to,s.h+1)),year:y.year}))
 const row=(k,sign=1)=>[e(label(k)),money((f.balance[k]||0)*sign)]
 const rev=Object.entries(F.accounts).filter(x=>x[1]==='revenue').map(x=>row(x[0],-1))
 const exp=Object.entries(F.accounts).filter(x=>x[1]==='expense').map(x=>row(x[0]))
 const assets=Object.entries(F.accounts).filter(x=>x[1]==='asset').map(x=>x[0]==='Cash'?[e(label('Cash')),money(Math.max(0,f.endingCash))]:row(x[0]))
 return box('Modeled consolidated financial statements · training only',
  tip('Internally balanced synthetic double-entry books, opened at campaign hour '+a.openedAt+'. Actual simulation transactions feed accounting entries from that point. The $2m modeled operating reserve is a teaching assumption in addition to remaining maintenance funding. Equipment carrying basis uses training acquisition and installation values; depreciation is 10%/year. Product conversion rates are illustrative standard costs; energy and scrap charged separately. Supplier terms are paid-on-order; customer credit terms are 30 simulated days. These statements are not GAAP / IFRS records, certified financial advice or real cash accounts.')+
  table('Reconciliation|Amount',[['Trial balance difference',money(f.trialBalance)],['Balance sheet difference',money(f.balanceDifference)],['Cash flow reconciliation difference',money(f.cashDifference)],['Ending cash (can be a modeled funding deficit)',money(f.endingCash)],['Open customer receivables',money(f.tradeReceivables)]])+
  '<h4>Profit and loss since accounting opening</h4>'+table('Revenue / expense account|Amount',[...rev,['Total revenue',money(f.revenue)],...exp,['Total expenses',money(f.expenses)],['Modeled net income / loss',money(f.profit)]])+
  '<h4>Statement of financial position</h4>'+table('Asset / liability / equity|Amount',[...assets,['Total assets',money(f.assets)],['Trade payables · paid-on-order model',money(-(f.balance.Payables||0))],['Modeled funding deficit (if any)',money(f.gap)],['Liabilities',money(f.liabilities)],row('OwnerFunding',-1),['Accumulated modeled income / loss',money(f.profit)],['Total equity',money(f.equity)],['Total liabilities + equity',money(f.liabilities+f.equity)]])+
  '<h4>Cash flow statement</h4>'+table('Cash activity|Amount',[...Object.entries(f.cash).map(([k,x])=>[e(k),money(x)]),['Closing cash / funding deficit',money(f.endingCash)]])+
  '<h4>Campaign-year accounting reconciliation · 8,760 hours per year</h4>'+table('Year|Opening cash|Revenue|Expenses|Net income|Closing cash|Cash reconciliation|Coverage',yearStatements.map(y=>[y.year,money(y.openingCash),money(y.revenue),money(y.expenses),money(y.profit),money(y.endingCash),money(y.cashDifference),y.coverageComplete?'Journal reconciled':e(y.reason)]))+
  tip('Year-end carryover balances come from the preceding accounting journal. This modeled financial income is separate from maintenance appropriation spending. Historical periods before the journal opened cannot be reconstructed.')+
  '<h4>Consolidated portfolio · internal transfers at standard cost, not customer revenue</h4>'+table('Plant|Revenue|Expenses|Income / loss|Assets|Liabilities|Equity|Cash',portfolio.sites.map(x=>[e(x.name),money(x.revenue),money(x.expenses),money(x.profit),money(x.assets),money(x.liabilities),money(x.equity),money(x.endingCash)]).concat([['Portfolio total',money(portfolio.revenue),money(portfolio.expenses),money(portfolio.profit),money(portfolio.assets),money(portfolio.liabilities),money(portfolio.equity),money(portfolio.endingCash)]]))+
  '<p>Consolidated balance difference '+money(portfolio.balanceDifference)+' · trial balance difference '+money(portfolio.trialBalance)+'. Positive and negative modeled cash positions are netted in this training consolidation; individual site rows remain visible.</p>'+
  field('entOperatingFunding','Modeled working capital contribution ($)',100000,1,1e9)+button('Approve simulated equity funding','OperatingFunding')+
  '<h4>Customer invoice and cash collection records</h4>'+table('Invoice|Order|Issued|Due|Amount|Status',a.invoices.slice(-60).reverse().map(x=>[x.id,x.order,date(s,x.h),date(s,x.due),money(x.amount/100),x.settled>=x.amount?'Collected '+date(s,x.paidAt):'Open · automatic settlement at due hour']))+
  '<h4>Transaction trail · latest 80 entries</h4>'+table('Entry|Hour(s)|Debit|Credit|Amount|Reference',a.journal.slice(-80).reverse().map(x=>[x.id,x.h===x.through?x.h:x.h+'–'+x.through,e(label(x.dr)),e(label(x.cr)),money(x.cents/100),e(x.reference)]))+
  '<p>'+button('Download full ledger CSV','AccountingCSV')+' '+button('Download statements CSV','StatementsCSV')+'</p>'+
  tip('Recurring hourly production and energy postings aggregate by day/account to preserve durable storage. Invoices, supplier payments, receipts, labor bookings and decision postings retain transaction detail. Existing campaigns open a new reconciled opening balance; unlogged prior transactions are not fabricated.'))
}
export function meetingConference(s,row){
 const reviews=row.reviews||{}
 return box('Departmental conference · guided review',
  '<p>Shift chair: '+e(meetingChair(s,row).label)+' · '+Object.keys(reviews).length+' / '+row.data.length+' departments reviewed'+(row.closed!=null?' · Meeting closed':'')+'</p>'+
  meetingAudioPanel(s,row)+'<div class="cols">'+row.data.map(([department,report],i)=>{
   const r=reviews[department]
   return '<article data-meeting-department="'+e(department)+'"><h3>'+e(department)+' representative</h3><span class="rw-speaking" hidden></span><p><strong>'+e(department)+'</strong>: '+e(report)+'</p>'+departmentAudioButton(department)+
    (r?tip(r.decision+' · '+(r.note||'No exception recorded')+(r.due?' · due '+date(s,r.due):'')):
     txt('entReviewNote'+i,'Chair response / evidence')+button('Reviewed','ReviewDept',i)+
     '<p>'+select('entReviewOwner'+i,'Escalation owner',s.staff.map((t,id)=>[id,t.name]))+field('entReviewDue'+i,'Due hour',s.h+8,s.h+1,s.h+8760)+button('Escalate with action','EscalateDept',i)+'</p>')+'</article>'
  }).join('')+'</div>'+
  (row.closed!=null?tip('Chair summary: '+row.summary):txt('entMeetingSummary','Chair summary / handover')+button('Close reviewed meeting','CloseConference'))+
  tip('Review or escalate every department; escalations create real local campaign follow-up actions with an owner and due hour. Recorded decisions remain in the shift history. No real operational or safety authorization is implied.'))
}
export function supportTaskPage(s){
 const state=s.enterprise,jobs=state.supportJobs||[]
 return box('Support organization · assign measurable specialist work',
  (state.support||[]).map((t,i)=>{
   const j=jobs.find(j=>j.person===i&&j.state!=='Reviewed')
   return '<h4>'+String(i+1)+'. '+String(t.name).replace(/[&<>]/g,'')+'</h4>'+
    (j?'<p>'+String(j.type).replace(/[&<>]/g,'')+' · '+j.state+' · '+date(s,j.end)+'</p>'+(j.state==='Awaiting review'?txt('entSupportProof'+j.id,'Evidence of completed review')+button('Verify support assignment','VerifySupport',j.id):''):
     select('entSupportType'+i,'Role-specific assignment',G.supportTaskOptions(t.role).map(x=>[x,x]))+txt('entSupportRef'+i,'WO number / asset number / decision reference')+field('entSupportDuration'+i,'Labor hours',2,1,8)+button('Assign support work','AssignSupport',i))
  }).join('')+
  table('Assignment|Specialist|Start|Planned end|State|Labor cost|Review evidence',jobs.slice(-40).reverse().map(j=>[j.id,e(state.support[j.person]?.name||'—'),date(s,j.start),date(s,j.end),e(j.state),money(j.cost),e(j.evidence||'—')]))+
  tip('Planner, reliability engineer and supervisor assignments use their assigned shift and actual modeled labor cost. Work cannot overlap on a specialist. Review evidence is linked to an identified WO or asset when a valid numeric reference is entered; no permit or physical verification is bypassed.'))+
 box('Contractor service reviews',table('Contractor|Assigned jobs|Closed|On time|Repeat repairs|Booked labor|Review',s.staff.flatMap((t,i)=>{
 if(t.contractEnd==null||t.resigned!=null)return []
 const m=G.contractorMetrics(s,i)
 return [[e(t.name),m.jobs,m.closed,m.onTime==null?'—':num(m.onTime*100)+'%',m.repeat,money(m.cost),select('entContractorDecision'+i,'Disposition',['Retain','Conditional review','Suspend'].map(x=>[x,x]))+txt('entContractorEvidence'+i,'Review evidence')+button('Record contractor review','ContractorReview',i)]]
 }))+table('Hour|Contractor|Decision|Evidence',(state.contractorReviews||[]).slice(-30).reverse().map(x=>[x.h,e(s.staff[x.id]?.name),e(x.decision),e(x.evidence)])))
}
export function supplierReviewsPage(s){
 const rows=vendors.map((v,i)=>{const score=supplierScore(s,i);return [e(v.name),score.on==null?'—':num(score.on*100)+'%',score.quality==null?'—':num(score.quality*100)+'%',score.sla==null?'Not contracted':score.on==null?'No observations':score.on*100>=score.sla?'SLA met':'SLA missed',s.suspended?.[i]?'Suspended':'Qualified',select('entSupplierDecision'+i,'Disposition',['Retain','Corrective action','Suspend','Reinstate'].map(x=>[x,x]))+txt('entSupplierEvidence'+i,'Evidence')+button('Record supplier review','SupplierReview',i)]})
 return box('Supplier qualification and performance review decisions',table('Supplier|On-time|Acceptance|SLA status|Qualification|Review disposition',rows)+table('Hour|Supplier|Disposition|Evidence',(s.enterprise.supplierReviews||[]).slice(-30).reverse().map(x=>[x.h,e(vendors[x.v]?.name),e(x.decision),e(x.evidence)]))+tip('Suspension blocks future awards. Corrective dispositions create a tracked supplier action. Controlled reinstatement requires closure of open corrective actions; no physical vendor audit or certification is implied.'))
}
export function handleAdvanced(s,a,key){
 if(!a.startsWith('entAdvanced'))return {handled:false}
 let message='',i=Number(key),p=P.productionState(s)
 switch(a){
 case'entAdvancedPlanRules':message=P.setProductionRules(s,$('entPlanEnabled')?.checked,v('entSetupHours'),v('entDispatchRate'));break
 case'entAdvancedBookSlot':message=P.scheduleSlot(s,{line:v('entSlotLine'),order:v('entSlotOrder'),start:v('entSlotStart'),end:v('entSlotEnd'),target:v('entSlotTarget')},calendarStatus);break
 case'entAdvancedReserveStock':message=P.reserveExistingStock(s);break
 case'entAdvancedAutoPlan':{const r=P.proposeSchedule(s,v('entPlanHorizon'),calendarStatus);message=r.error||'Generated '+r.created+' nonoverlapping bookings for '+num(r.target,2)+' t; unallocated '+num(r.unallocated,2)+' t.';lastProposal=message;break}
 case'entAdvancedCancelSlot':message=P.cancelSlot(s,i,read('entSlotReason'+i));break
 case'entAdvancedPlanCSV':csv('finite-production-schedule.csv',[['Slot','Line','Order','Product','Start H','End H','Target t','Forecast t','Actual gross t','Actual good t','Blocked h','Cancelled','Completed'],...p.slots.map(x=>[x.id,x.line,x.order,products[x.product],x.start,x.end,x.target,x.expected,x.gross,x.good,x.blocked,x.cancelled||'',x.completed??''])]);break
 case'entAdvancedOperatingFunding':message=F.fundOperatingCash(s,v('entOperatingFunding'));break
 case'entAdvancedAccountingCSV':{const x=F.syncAccounting(s);csv('modeled-transaction-journal.csv',[['Entry','Hour','Through hour','Debit','Credit','Amount dollars','Reference','Cash flow'],...x.journal.map(r=>[r.id,r.h,r.through,r.dr,r.cr,r.cents/100,r.reference,r.flow])]);break}
 case'entAdvancedStatementsCSV':{const f=F.consolidatedStatements(s);csv('modeled-financial-statements.csv',[['Plant','Revenue','Expenses','Income/loss','Assets','Liabilities','Equity','Cash','Trial difference','Balance difference'],...f.sites.map(x=>[x.name,x.revenue,x.expenses,x.profit,x.assets,x.liabilities,x.equity,x.endingCash,x.trialBalance,x.balanceDifference]),['Consolidated',f.revenue,f.expenses,f.profit,f.assets,f.liabilities,f.equity,f.endingCash,f.trialBalance,f.balanceDifference],[],['Account','Consolidated balance'],...Object.entries(f.balance)]);break}
 case'entAdvancedReviewDept':case'entAdvancedEscalateDept':{const row=s.enterprise.meetings.at(-1);message=G.reviewDepartment(s,row.h,row.data[i]?.[0],a.endsWith('EscalateDept')?'Escalate':'Reviewed',read('entReviewNote'+i),v('entReviewOwner'+i),v('entReviewDue'+i));break}
 case'entAdvancedCloseConference':{const row=s.enterprise.meetings.at(-1);message=G.closeDepartmentMeeting(s,row.h,read('entMeetingSummary'));break}
 case'entAdvancedAssignSupport':message=G.assignSupportTask(s,i,read('entSupportType'+i),read('entSupportRef'+i),v('entSupportDuration'+i));break
 case'entAdvancedVerifySupport':message=G.verifySupportTask(s,i,read('entSupportProof'+i));break
 case'entAdvancedContractorReview':message=G.contractorReview(s,i,read('entContractorDecision'+i),read('entContractorEvidence'+i));break
 case'entAdvancedSupplierReview':message=reviewSupplier(s,i,read('entSupplierDecision'+i),read('entSupplierEvidence'+i));break
 default:return {handled:false}
 }
 return {handled:true,message:message||'Decision recorded in the local campaign.'}
}
