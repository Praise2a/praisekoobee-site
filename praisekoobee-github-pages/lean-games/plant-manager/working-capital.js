// Training-only credit and tax ledger. No actual lending, tax filing, payment
// service, jurisdictional rate or real customer/supplier is implied.
import {pipe} from './engine.js'
import {modeledCash,validFinanceRecord} from './treasury.js'
import {stamp} from './campaign.js'
import {names} from './career.js'
const finite=Number.isFinite,eps=1e-7,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),total=(a,type)=>sum(a.filter(x=>x.type===type),x=>x.balance),prefix=i=>i?'S':'N'
const money=v=>Number(v||0).toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const when=(g,i)=>stamp(g,i)+' · '+(i%2?'Night':'Day')
const allowedTerms=[0,15,30,45,60],allowedTax=[0,20,25,30]
const defaults={customerDays:30,supplierDays:30,taxRate:25}
export const collectionFee=125
export function configureCredit(g,plant,customerDays,supplierDays,taxRate){
 if(g.elapsed||g.index>=g.limit||!allowedTerms.includes(customerDays)||!allowedTerms.includes(supplierDays)||!allowedTax.includes(taxRate))return false
 if(!g.credit?.enabled){
  const opening=Math.max(0,g.mill.receivable||0),invoices=[]
  if(opening>eps)invoices.push({id:prefix(plant)+'-AR-OPEN',type:'AR',account:'Existing receivable balance',amount:opening,balance:opening,issued:Math.max(0,g.index-1),due:g.index,expected:g.index,reference:'Opening carryover · no duplicate sale',opening:true})
  g.credit={version:1,enabled:true,plant,started:g.index,next:1,invoices,collections:[],assessedMonths:[]}
 }
 g.credit={...g.credit,customerDays,supplierDays,taxRate};return true
}
export function queueCollection(g,id){
 const t=g.credit,x=t?.invoices.find(v=>v.id===id&&v.type==='AR'&&v.due<g.index&&v.expected>g.index&&v.balance>eps)
 if(!t?.enabled||!x||g.elapsed||g.index>=g.limit||t.collections.includes(id)||t.collections.length>=8)return false
 g.credit={...t,collections:[...t.collections,id]};return true
}
export function cancelCollection(g,id){if(g.elapsed||g.index>=g.limit||!g.credit?.collections.includes(id))return false;g.credit={...g.credit,collections:g.credit.collections.filter(x=>x!==id)};return true}
const accountFor=o=>o.customer||['Simulated structural customer','Simulated distributor','Simulated pipe project'][Math.abs(o.id)%3]
const delayFor=(o,days)=>days===0?0:[0,0,0,4,10][Math.abs(o.id)%5]
const depThrough=(rows,index)=>sum(rows.filter(r=>r.index<=index),r=>r.investment*Math.max(0,Math.min(1,(index-r.index+1)/(365*2*5))))
// Monthly assessment uses only a complete previous calendar month of actual
// finance records and the existing depreciation convention. No loss carryover
// or real tax rules are claimed. Expense posts on the assessment shift.
function assessment(g,t){
 const current=stamp(g).slice(0,7),d=new Date(current+'-01T00:00Z');d.setUTCMonth(d.getUTCMonth()-1)
 const month=d.toISOString().slice(0,7)
 if(t.assessedMonths.includes(month))return null
 const all=(g.history||[]).filter(validFinanceRecord),rows=all.filter(r=>r.date.slice(0,7)===month).sort((a,b)=>a.index-b.index)
 const end=new Date(d);end.setUTCMonth(end.getUTCMonth()+1)
 const count=(end-d)/43200000
 if(rows.length!==count||rows[0].index<t.started||rows.some((r,i)=>i&&r.index!==rows[i-1].index+1))return null
 const before=rows[0].index-1,last=rows.at(-1).index,profit=sum(rows,r=>r.ebitda-(r.financing?.interestExpense||0))-(depThrough(all,last)-depThrough(all,before))
 const amount=Math.max(0,profit)*t.taxRate/100
 return {month,profit,rate:t.taxRate,amount}
}
export function creditProjection(g,row,after){
 if(!g.credit?.enabled)return null
 const state=structuredClone(g.credit),ix=g.index,events=[],openingAR=total(state.invoices,'AR'),openingAP=total(state.invoices,'AP'),openingTax=total(state.invoices,'TAX')
 const oldFee=row.credit?.collectionExpense||0,baseCost=row.cost-oldFee
 function invoice(type,account,amount,due,reference,extra={}){
  if(!(finite(amount)&&amount>eps))return null
  const id=prefix(state.plant)+'-'+type+'-'+String(state.next++).padStart(6,'0'),x={id,type,account,amount,balance:amount,issued:ix,due,reference,...extra}
  state.invoices.push(x);events.push({kind:'Invoice issued',id,type,account,reference,amount,due,...(extra.expected!=null?{expected:extra.expected}:{})});return x
 }
 const previousIds=new Set(g.mill.orders.filter(o=>!o.ship).map(o=>o.id))
 const dispatched=after.orders.filter(o=>o.ship===g.mill.day&&previousIds.has(o.id))
 let arAccrued=0,apAccrued=0
 for(const o of dispatched){
  const amount=o.qty*(o.price??pipe[o.sku].price),due=ix+state.customerDays*2
  invoice('AR',accountFor(o),amount,due,'Dispatched order #'+o.id,{expected:due+delayFor(o,state.customerDays),order:o.id});arAccrued+=amount
 }
 if(Math.abs(arAccrued-row.sales)>1e-5)throw Error('Customer invoices do not reconcile to actual dispatch')
 // Consigned raw material and component packs are billed on actual consumption,
 // not a purchase order, arrival, reservation or interplant movement.
 const supplierDue=ix+state.supplierDays*2
 if(row.steel>eps){if(row.procurement){for(const x of row.procurement.consumption){invoice('AP',x.account,x.amount,ix+x.days*2,'Actual steel consumed · '+x.qty.toFixed(2)+' t'+(x.contract?' · '+x.contract:''),{contract:x.contract});apAccrued+=x.amount}}else{invoice('AP','Steel consignment account',row.steel,supplierDue,'Actual steel consumed · '+row.gross.toFixed(2)+' t');apAccrued+=row.steel}}
 const sources=new Map()
 for(const issue of row.parts?.issues||[])if(!issue.emergency){const source=issue.source||'Component consignment';const s=sources.get(source)||{amount:0,refs:[]};s.amount+=issue.cost;s.refs.push(issue.lot);sources.set(source,s)}
 for(const [source,s] of sources){invoice('AP',source,s.amount,supplierDue,'Actual service pack issues · '+s.refs.join(', '));apAccrued+=s.amount}
 if(apAccrued>baseCost-row.investment+eps)throw Error('Supplier invoices exceed eligible operating costs')
 const tax=assessment(g,state);let taxExpense=0
 if(tax){state.assessedMonths.push(tax.month);taxExpense=tax.amount;events.push({kind:'Tax assessment',type:'TAX',id:tax.month,account:'Fictional monthly tax assessment',reference:tax.month,amount:tax.amount,due:ix+60,profit:tax.profit,rate:tax.rate});invoice('TAX','Modeled income tax',tax.amount,ix+60,tax.month+' assessed profit at '+tax.rate+'%')}
 const requested=new Set(state.collections);let receipts=0,collectionExpense=0,apPaid=0,taxPaid=0
 const collect=state.invoices.filter(x=>x.type==='AR'&&(x.expected<=ix||requested.has(x.id))).sort((a,b)=>a.due-b.due||a.id.localeCompare(b.id))
 for(const x of collect){
  const accelerated=requested.has(x.id)&&x.expected>ix&&x.due<ix
  if(accelerated){collectionExpense+=collectionFee;events.push({kind:'Collection follow-up',type:'AR',id:x.id,account:x.account,reference:x.reference,amount:collectionFee})}
  const amount=x.balance;receipts+=amount;x.balance=0;events.push({kind:'Customer receipt',type:'AR',id:x.id,account:x.account,reference:x.reference,amount,due:x.due})
 }
 const cost=baseCost+collectionExpense,immediateOperating=cost-row.investment-apAccrued
 // Supplier payments and taxes can use opening cash, receipts, and already
 // accepted simulated debt/equity funding; unfunded amounts remain payable.
 // Treasury services interest/principal after these operating obligations.
 const funding=sum((g.treasury?.pending||[]).filter(x=>['Loan','Equity'].includes(x.type)),x=>x.amount)
 let available=Math.max(0,modeledCash(g)+funding+receipts-immediateOperating-row.investment)
 for(const type of ['AP','TAX']){
  for(const x of state.invoices.filter(x=>x.type===type&&x.due<=ix&&x.balance>eps).sort((a,b)=>a.due-b.due||a.id.localeCompare(b.id))){
   const amount=Math.min(x.balance,available)
   if(amount>eps){x.balance-=amount;available-=amount;if(type==='AP')apPaid+=amount;else taxPaid+=amount;events.push({kind:type==='AP'?'Supplier payment':'Tax payment',type,id:x.id,account:x.account,reference:x.reference,amount,due:x.due,remaining:Math.max(0,x.balance)})}
  }
 }
 state.invoices=state.invoices.filter(x=>x.balance>eps);state.collections=[]
 const closingAR=total(state.invoices,'AR'),closingAP=total(state.invoices,'AP'),closingTax=total(state.invoices,'TAX'),operatingPayments=immediateOperating+apPaid,net=receipts-operatingPayments-row.investment-taxPaid
 const record={version:1,index:ix,openingAR,openingAP,openingTax,arAccrued,apAccrued,receipts,apPaid,taxExpense,taxPaid,closingAR,closingAP,closingTax,collectionExpense,operatingPayments,net,events}
 if(Math.abs(openingAR+arAccrued-receipts-closingAR)>1e-5||Math.abs(openingAP+apAccrued-apPaid-closingAP)>1e-5||Math.abs(openingTax+taxExpense-taxPaid-closingTax)>1e-5)throw Error('Working capital ledgers do not reconcile')
 return {state,record,cost,ebitda:row.ebitda+oldFee-collectionExpense,eventCost:row.eventCost-oldFee+collectionExpense}
}
function apply(row,after,p){if(!p)return;const r=p.record;row.credit=r;row.receipts=r.receipts;row.receivable=after.receivable=r.closingAR;row.cost=p.cost;row.ebitda=p.ebitda;row.eventCost=p.eventCost;row.net=r.net}
export function markCredit(g,row,after){const p=creditProjection(g,row,after);apply(row,after,p);return row}
export function closeCredit(g,row,after){const p=creditProjection(g,row,after);if(!p)return;if(!row.credit||JSON.stringify(row.credit)!==JSON.stringify(p.record))throw Error('Working capital forecast changed during shift');apply(row,after,p);g.credit=p.state;for(const e of p.record.events){if(e.kind==='Invoice issued'||e.kind.includes('receipt')||e.kind.includes('payment')||e.kind==='Tax assessment')row.events.push(e.id+' · '+e.kind+' · '+money(e.amount))}}
export function aging(g,type){
 const now=g.index,out={current:0,d1:0,d31:0,d61:0,total:0}
 for(const x of (g.credit?.invoices||[]).filter(x=>x.type===type)){const days=Math.max(0,Math.ceil((now-x.due)/2));out[days===0?'current':days<=30?'d1':days<=60?'d31':'d61']+=x.balance;out.total+=x.balance}
 return out
}
export function qualityCost(g,period='all'){
 const rows=(g.history||[]).filter(r=>period==='all'||r.date?.slice(0,7)===period),measured=rows.filter(r=>finite(r.scrapCost)),scrap=sum(measured,r=>r.scrapCost),verification=sum(rows,r=>r.qaInspection?.fee||0),customerCredit=sum(rows.filter(r=>r.incident===9&&r.eventCost>=2000),()=>2000)
 return {scrap,verification,customerCredit,total:scrap+verification+customerCredit,measured:measured.length,unmeasured:rows.length-measured.length}
}
const card=(label,value,desc)=>'<article><small>'+esc(label)+'</small><b>'+esc(value)+'</b><span>'+esc(desc)+'</span></article>'
const table=(headers,rows,empty)=>'<div class="scroll hseScroll creditTable" tabindex="0"><table><thead><tr>'+headers.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+(rows.length?rows.map(r=>'<tr>'+r.map(v=>'<td>'+(v&&typeof v==='object'?v.html:esc(v))+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+headers.length+'">'+esc(empty)+'</td></tr>')+'</tbody></table></div>'
const opts=(a,selected,suffix='')=>a.map(v=>'<option value="'+v+'" '+(v===selected?'selected':'')+'>'+v+suffix+'</option>').join('')
function ageRow(label,a){return [label,money(a.current),money(a.d1),money(a.d31),money(a.d61),money(a.total)]}
function mergeAge(a,b){return Object.fromEntries(Object.keys(a).map(k=>[k,a[k]+b[k]]))}
export function creditPanel(c,plant,row,locked,feedback=''){
 const g=c.mills[plant],t=g.credit,policy=t||defaults,enabled=!!t?.enabled,r=row?.credit,opsLocked=locked||g.index>=g.limit,invoices=(t?.invoices||[]).slice().sort((a,b)=>a.due-b.due||a.id.localeCompare(b.id)),recent=(g.history||[]).slice(-40).flatMap(r=>(r.credit?.events||[]).map(e=>({...e,date:r.date,shift:r.shift}))).reverse().slice(0,40)
 const ar=aging(g,'AR'),ap=aging(g,'AP'),tax=aging(g,'TAX'),corpAR=mergeAge(aging(c.mills[0],'AR'),aging(c.mills[1],'AR')),corpAP=mergeAge(aging(c.mills[0],'AP'),aging(c.mills[1],'AP')),corpTax=mergeAge(aging(c.mills[0],'TAX'),aging(c.mills[1],'TAX')),q=qualityCost(g),cq=qualityCost(c.mills[1-plant])
 const register=invoices.slice(0,80).map(x=>[x.id,x.type,x.account,x.reference,when(g,x.issued),when(g,x.due),x.type==='AR'?when(g,x.expected):'—',money(x.amount),money(x.balance),x.due<g.index?'Overdue':'Current',{html:x.type==='AR'&&x.due<g.index&&x.expected>g.index&&!opsLocked?(t.collections.includes(x.id)?'<button data-creditcancel="'+esc(x.id)+'">Cancel follow-up</button>':'<button data-creditcollect="'+esc(x.id)+'">Follow up · $125</button>'):'—'}])
 return '<details id="fyCredit" class="fyEnterprise fyCredit"><summary>Trade finance &amp; working capital · invoices and aging</summary><section class="fyEnterpriseBlock"><div class="creditHero"><div><small>ERP / FINANCIAL MANAGEMENT</small><h3>'+esc(names[plant])+' · Accounts receivable &amp; payable</h3><p>Actual dispatch invoices, supplier consignment charges, overdue payment follow-ups and fictional tax assessments tied to the shared shift clock.</p></div><b>'+(enabled?'MANAGED CREDIT ACTIVE':'STANDARD ACCOUNTING')+'</b></div><div class="creditCards">'+card('Open receivables',money(enabled?ar.total:g.mill.receivable||0),enabled?money(ar.total-ar.current)+' overdue':'Standard one-shift collection')+card('Trade payables',money(ap.total),money(ap.total-ap.current)+' overdue')+card('Tax payable',money(tax.total),money(tax.total-tax.current)+' overdue')+card('Corporate managed trade AR',money(corpAR.total),money(corpAP.total)+' combined AP')+'</div>'+(feedback?'<p class="note" role="status">'+esc(feedback)+'</p>':'')+'<fieldset '+(opsLocked?'disabled':'')+'><legend>Fictional trading terms · new invoices only</legend><div class="row"><label>Customer net days <select id="fyCreditCustomer">'+opts(allowedTerms,policy.customerDays,' days')+'</select></label><label>Supplier net days <select id="fyCreditSupplier">'+opts(allowedTerms,policy.supplierDays,' days')+'</select></label><label>Modeled monthly income tax <select id="fyCreditTax">'+opts(allowedTax,policy.taxRate,'%')+'</select></label><button id="fyCreditPolicy">'+(enabled?'Save terms':'Enable managed credit')+'</button></div></fieldset><p>Optional mode preserves opening receivables and never rewrites prior cash history. Actual shipments create customer invoices; consumed consigned steel and issued non-emergency packs create supplier invoices, not purchase orders or stock receipts. Other operating and capital costs remain immediate. Existing invoiced terms stay fixed. Some simulated customers settle 2–5 days late; follow-up can accelerate recorded overdue receipts at an actual $125 cost. Supplier and tax payments are limited to funded cash, including accepted modeled funding. Unpaid balances stay outstanding.</p><p class="muted">Tax is a fictional monthly assessment of positive pretax profit from a complete prior recorded month; the assessment posts next month and is due in 30 days. No real tax rate, loss carryforward or tax filing is implied. Changes apply to future assessments only.</p></section><section class="fyEnterpriseBlock"><h3>Actual invoice aging · start of shared shift</h3>'+table(['Ledger','Current','1–30 days overdue','31–60 days overdue','61+ days overdue','Total'],[ageRow(names[plant]+' AR',ar),ageRow(names[plant]+' AP',ap),ageRow(names[plant]+' tax',tax),ageRow('Corporate managed AR',corpAR),ageRow('Corporate managed AP',corpAP),ageRow('Corporate tax',corpTax)],'No managed invoices.')+'<p class="muted">Corporate aging covers managed ledgers; any standard-mode mill retains its separate one-shift receivable, shown in consolidated statements. Aging uses the original contractual due shift, not the forecast collection date.</p></section><section class="fyEnterpriseBlock"><h3>Current shift · projected working capital cash bridge</h3><div class="creditCards">'+card('New customer invoices',money(r?.arAccrued),money(r?.receipts)+' projected receipts')+card('New supplier invoices',money(r?.apAccrued),money(r?.apPaid)+' funded payments')+card('Tax assessment',money(r?.taxExpense),money(r?.taxPaid)+' funded tax payments')+card('Operating cash payments',money(r?.operatingPayments),money(r?.net)+' net before financing')+'</div>'+table(['Entry','Invoice / reference','Account','Amount','Due'],(r?.events||[]).slice(0,30).map(e=>[e.kind,e.id,e.account,money(e.amount),e.due==null?'—':when(g,e.due)]),'No managed credit forecast.')+'</section><section class="fyEnterpriseBlock"><h3>Open invoice register</h3>'+table(['Invoice','Ledger','Account','Reference','Issued','Due','Expected receipt','Original','Balance','Status','Action'],register,'No open invoices.')+(invoices.length>80?'<p>Showing the first 80 due-date-sorted invoices; CSV includes every open balance.</p>':'')+'<button id="fyCreditCSV">Export invoice register and transactions CSV</button> <button data-jump="fyFinance">Open financial statements</button> <button data-jump="fyTreasury">Open treasury</button></section><section class="fyEnterpriseBlock"><h3>Cost of poor quality · actual campaign cost</h3><p>Costs already posted to steel, quality checks and industrial events; shown as a memorandum only, not charged again. Includes actual steel scrap, paid additional segregation/verification and the modeled customer complaint credit; does not invent lost sales or unmeasured customer claims.</p><div class="creditCards">'+card('Internal scrap',money(q.scrap),q.measured+' measured shifts')+card('Paid verification',money(q.verification),'Additional sorting / verification only')+card('Customer credits',money(q.customerCredit),'Actual complaint credit')+card('Total COPQ',money(q.total),money(q.total+cq.total)+' combined company')+'</div></section><section class="fyEnterpriseBlock"><h3>Posted invoice and payment history</h3>'+table(['Date / shift','Entry','Invoice','Account','Amount','Reference'],recent.map(e=>[e.date+' '+e.shift,e.kind,e.id,e.account,money(e.amount),e.reference]),'No posted trade finance transactions.')+'</section></details>'
}
export function creditCSV(g){
 const rows=[['Record','Date / shift','Index','Ledger','Invoice','Account','Reference','Amount','Balance','Due shift','Expected receipt shift']]
 for(const r of g.history||[])for(const e of r.credit?.events||[])rows.push([e.kind,r.date+' '+r.shift,r.index+1,e.type,e.id,e.account,e.reference,e.amount,e.remaining??'',e.due==null?'':e.due+1,e.expected==null?'':e.expected+1])
 for(const x of g.credit?.invoices||[])rows.push(['Open invoice',when(g,x.issued),x.issued+1,x.type,x.id,x.account,x.reference,x.amount,x.balance,x.due+1,x.expected==null?'':x.expected+1])
 return rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')
}
