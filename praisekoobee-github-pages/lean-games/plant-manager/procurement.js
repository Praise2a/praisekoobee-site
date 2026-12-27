// Fictional supplier economics. The quote is captured at purchase order issue;
// a consigned coil is billed only when actually consumed, including after a
// physical transfer to the peer mill. Fixed standard finished inventory
// valuation remains $680/t; actual purchase-price variance hits expenses.
import {suppliers} from './enterprise.js'
import {traceProjection} from './material-trace.js'
import {names} from './career.js'
const EPS=1e-6,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),near=(a,b)=>Math.abs(a-b)<1e-5
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const money=n=>'$'+Number(n||0).toLocaleString('en-US',{maximumFractionDigits:0}),ton=n=>Number(n||0).toFixed(1)+' t'
const valid=g=>g&&g.index<g.limit&&!g.elapsed
const state=g=>g?.procurement
const tier=[{spot:710,contract:692,days:15,lead:1,riskPeriod:13},{spot:688,contract:672,days:30,lead:2,riskPeriod:9},{spot:660,contract:642,days:45,lead:4,riskPeriod:7}]
const profiles=()=>tier.map((t,i)=>({...t,supplier:i,name:suppliers[i].name}))
const contractAllowed=c=>!c.executive?.enabled||(c.profile?.level||0)>=5
const booked=(g,id)=>sum((g.erp?.orders||[]).filter(o=>o.commercial?.contract===id&&o.status!=='Cancelled'),o=>o.qty)
export function contractQuoteLabel(supplier,volume,duration){const q=proposal(supplier,volume,duration);return q?money(q.unitPrice)+'/t · '+money(q.unitPrice*volume)+' nominal consignment commitment · '+q.days+' day terms · '+money(volume*8)+' maximum shortfall exposure':'Select a valid supplier and volume.'}
const activeContract=(g,supplier)=>(state(g)?.contracts||[]).find(x=>x.supplier===supplier&&x.status==='Active'&&g.index>=x.start&&g.index<x.end)
const proposal=(supplier,volume,duration)=>{const t=tier[supplier];if(!t||![1200,2400].includes(volume)||![60,120].includes(duration))return null;return {supplier,volume,duration,unitPrice:t.contract-(volume===2400?6:0),days:t.days,lead:t.lead}}
export function configureProcurement(g,plant,enabled){
 if(!valid(g)||!!state(g)?.enabled===!!enabled||enabled&&!g.erp?.enabled||!enabled&&state(g)?.contracts.some(x=>x.status==='Active'&&x.end>g.index))return false
 g.procurement=state(g)?{...state(g),enabled:!!enabled}:{version:1,enabled:true,plant,started:g.index,next:1,contracts:[]};return true
}
export function approveContract(c,plant,supplier,volume,duration){
 const g=c.mills[plant],s=state(g),q=proposal(supplier,volume,duration)
 if(!valid(g)||!s?.enabled||!g.erp?.enabled||!q||!contractAllowed(c)||activeContract(g,supplier)||g.index+duration>g.limit)return false
 const id='CTR-'+(plant?'S':'N')+'-'+String(s.next).padStart(4,'0')
 g.procurement={...s,next:s.next+1,contracts:[...s.contracts,{id,...q,start:g.index,end:g.index+duration,status:'Active',shortfallRate:8}]};return true
}
// A commitment counts booked noncancelled PO quantity, not delivered or
// consumed quantity. Cancellation restores quota. Once issued, the PO price
// and payment terms never change; unused or over-limit volumes are spot quotes.
export function purchaseQuote(g,supplier,qty){
 if(!state(g)?.enabled||!tier[supplier]||!Number.isFinite(qty))return null
 const t=tier[supplier],x=activeContract(g,supplier),remaining=x?Math.max(0,x.volume-booked(g,x.id)):0,contract=x&&qty<=remaining?x:null
 return {account:suppliers[supplier].name,supplier,unitPrice:contract?contract.unitPrice:t.spot,days:contract?contract.days:t.days,lead:t.lead,contract:contract?.id??null,plan:contract?'Contract':'Spot',riskPeriod:t.riskPeriod}
}
// Deterministic, fictional supplier-specific throughput disturbance. Re-evaluate
// the next due shift; other due suppliers remain eligible for receipt.
export function quoteLabel(g,supplier,qty){const q=purchaseQuote(g,supplier,qty);return q?q.plan+' · '+money(q.unitPrice)+'/t · '+money(q.unitPrice*qty)+' committed purchase value · '+q.lead+' shift lead · '+q.days+' days consignment payment terms'+(q.contract?' · '+q.contract:''):'Standard $680/t consignment model.'}
export function supplierDeferred(g,p){
 const t=p.commercial;if(!t||!Number.isInteger(t.riskPeriod))return false
 const id=Number(String(p.id).split('-').at(-1))||0
 return (g.index+t.supplier*3+id)%t.riskPeriod===0
}
function consumption(record,defaultDays){
 const map=new Map();let scrapCost=0
 for(const batch of record.batches||[]){
  let bc=0
  for(const x of batch.inputs){
   const t=x.commercial,price=t?.unitPrice??680,days=t?.days??defaultDays,account=t?.account||'Steel consignment account',contract=t?.contract??null
   if(!Number.isFinite(price)||price<=0||!Number.isInteger(days)||days<0||days>120)throw Error('Invalid saved supplier commercial terms')
   const key=JSON.stringify([account,contract,days]),v=map.get(key)||{account,contract,days,qty:0,amount:0}
   v.qty+=x.gross;v.amount+=x.gross*price;bc+=x.gross*price;map.set(key,v)
  }
  scrapCost+=batch.gross>EPS?bc*batch.scrap/batch.gross:0
 }
 return {groups:[...map.values()],scrapCost}
}
const commercialPresent=(g,r)=>state(g)||g.trace?.raw.some(x=>x.commercial)||r.physical?.arrivals.some(x=>x.material?.commercial)
function settlements(g){
 return (state(g)?.contracts||[]).filter(x=>x.status==='Active'&&g.index+1>=x.end).map(x=>{const committed=booked(g,x.id),shortfall=Math.max(0,x.volume-committed);return {id:x.id,committed,shortfall,fee:shortfall*x.shortfallRate}})
}
export function markProcurement(g,r,after){
 if(!commercialPresent(g,r))return
 const plant=state(g)?.plant??(g.trace?.prefix==='S'?1:r.physical?.arrivals[0]?.to??0)
 const projection=traceProjection(g,r,after,plant),sd=g.credit?.supplierDays??30,settled=settlements(g),shortfallFee=sum(settled,x=>x.fee)
 // In the event of a legacy trace exception, don't invent a contractual source.
 // Keep a clearly labelled standard valuation and preserve the unresolved status.
 const result=projection.error?{groups:r.gross>EPS?[{account:'Unverified source · standard valuation',contract:null,days:sd,qty:r.gross,amount:r.gross*680}]:[],scrapCost:r.scrap*680}:consumption(projection.record,sd)
 const actual=sum(result.groups,x=>x.amount),qty=sum(result.groups,x=>x.qty)
 if(!near(qty,r.gross))throw Error('Procurement consumption tonnage does not reconcile')
 const variance=actual-r.steel
 r.procurement={version:1,index:g.index,consumption:result.groups,actual,standard:r.gross*680,variance:actual-r.gross*680,shortfallFee,settlements:settled,error:projection.error||null}
 r.steel=actual;r.scrapCost=result.scrapCost;r.cost+=variance+shortfallFee;r.net-=variance+shortfallFee;r.ebitda-=variance+shortfallFee;r.eventCost+=shortfallFee
 for(const x of settled)r.events.push(x.id+' · contract term settled · '+money(x.fee)+' shortfall expense')
}
export function closeProcurement(g,r){
 if(!r.procurement)return
 if(!r.procurement.error&&r.trace?.status==='Reconciled'){
  const actual=consumption(r.trace,g.credit?.supplierDays??30)
  if(!near(sum(actual.groups,x=>x.amount),r.steel)||!near(sum(actual.groups,x=>x.qty),r.gross)||JSON.stringify(actual.groups)!==JSON.stringify(r.procurement.consumption))throw Error('Posted supplier consumption does not reconcile with identified coils')
 }
 if(state(g)&&r.procurement.settlements.length){
  const due=new Map(r.procurement.settlements.map(x=>[x.id,x]))
  g.procurement={...g.procurement,contracts:g.procurement.contracts.map(x=>due.has(x.id)?{...x,status:'Settled',closed:g.index,...due.get(x.id)}:x)}
 }
}
export function supplierScore(g,supplier){
 const all=(g.erp?.orders||[]).filter(x=>x.supplier===supplier&&x.status!=='Cancelled'),closed=all.filter(x=>x.status==='Received')
 const qty=sum(closed,x=>x.qty),onTime=sum(closed.filter(x=>x.closed<=x.originalDue),x=>x.qty),receipts=sum(all,x=>x.received),avgLead=closed.length?sum(closed,x=>x.closed-x.ordered)/closed.length:null
 return {orders:all.length,closed:closed.length,qty,onTime,receipts,avgLead,rate:qty?onTime/qty:null}
}
const table=(head,rows)=>'<div class="studyTable scroll"><table><thead><tr>'+head.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
export function procurementPanel(c,plant,r,locked,feedback=''){
 const g=c.mills[plant],s=state(g),p=r?.procurement,disabled=locked||!valid(g),all=s?.contracts||[],history=g.history.filter(x=>x.procurement)
 const spend=sum(history,x=>x.procurement.actual),variance=sum(history,x=>x.procurement.variance),fees=sum(history,x=>x.procurement.shortfallFee)
 const prof=profiles(),quotes=prof.map(t=>{const q=purchaseQuote(g,t.supplier,240),s=supplierScore(g,t.supplier);return [t.name,money(t.spot)+'/t',money(t.contract)+'/t',t.lead+' shifts',t.days+' days',q?money(q.unitPrice)+' · '+q.plan:'—',s.rate==null?'No completed receipts':(s.rate*100).toFixed(1)+'%',s.avgLead==null?'—':s.avgLead.toFixed(1)]})
 return '<details id="fyProcurement" class="fyEnterprise fyStudies"><summary>Strategic procurement &amp; supplier contracts'+(s?.enabled?' · managed economics':'')+'</summary><section class="fyEnterpriseBlock"><div class="studyHero"><div><small>CORPORATE PROCUREMENT / CONSIGNED COIL ECONOMICS</small><h3>'+esc(names[plant])+' · Supplier strategy</h3><p>Fictional supplier quotes and committed volume contracts. Rates and terms are fixed to identified coils at PO creation; the consuming mill pays on actual usage. Finished goods retain the standard $680/t inventory valuation, with actual purchase-price variance posted to expense.</p></div></div>'+(feedback?'<p role="status">'+esc(feedback)+'</p>':'')+'<div class="studyCards"><article><small>RECORDED STEEL SPEND</small><b>'+money(spend)+'</b><span>Contract and spot usage in tracked shifts</span></article><article><small>PRICE VARIANCE VS $680/t</small><b>'+money(variance)+'</b><span>Negative variance means lower actual purchase cost</span></article><article><small>SHORTFALL EXPENSE</small><b>'+money(fees)+'</b><span>Only settled terms, no double charge</span></article></div><button id="fyProcurementToggle" '+(disabled||(!s?.enabled&&!g.erp?.enabled)?'disabled':'')+'>'+(s?.enabled?'Pause new supplier economics':'Enable strategic procurement')+'</button><p>Enable managed purchasing in ERP first. Existing issued orders are never repriced.</p></section>'+
 '<section class="fyEnterpriseBlock"><h3>Supplier quotes and actual delivery performance</h3>'+table(['Supplier','Spot USD/t','Base contract USD/t','Lead','Terms','Current 240t quote','On-time complete t','Actual avg lead'],quotes)+'<button data-jump="fyEnterprise">Open actual purchase order register</button></section>'+
 '<section class="fyEnterpriseBlock"><h3>Negotiate a volume commitment</h3><p>Choose one 30- or 60-day simulated term per supplier. 2,400 t tier reduces the rate by a further $6/t. Unbooked commitment incurs $8/t once at expiry. Cancellation restores quota. Orders beyond capacity receive the available spot quote.</p><fieldset '+(disabled||!s?.enabled||!contractAllowed(c)?'disabled':'')+'><div class="row"><label>Supplier <select id="fyContractSupplier">'+prof.map(t=>'<option value="'+t.supplier+'">'+esc(t.name)+'</option>').join('')+'</select></label><label>Committed volume <select id="fyContractVolume"><option value="1200">1,200 t</option><option value="2400">2,400 t</option></select></label><label>Term <select id="fyContractDuration"><option value="60">30 days / 60 shifts</option><option value="120">60 days / 120 shifts</option></select></label><button id="fyContractApprove">Approve simulated agreement</button></div><p id="fyContractQuote">'+esc(contractQuoteLabel(0,1200,60))+'</p></fieldset><small>Plant Manager or higher in career mode. Valid only within the current authorized campaign calendar.</small>'+table(['Contract','Supplier','Rate','Payment term','Committed t','Booked t','Status','Shortfall paid'],all.slice(-25).reverse().map(x=>[x.id,suppliers[x.supplier].name,money(x.unitPrice)+'/t',x.days+' days',ton(x.volume),ton(booked(g,x.id)),x.status,money(x.fee)]))+'</section>'+
 '<section class="fyEnterpriseBlock"><h3>Actual current shift steel consumption forecast</h3>'+table(['Account','Contract','Consumed','Bill','Terms'],(p?.consumption||[]).map(x=>[x.account,x.contract||'Spot / standard',ton(x.qty),money(x.amount),x.days+' days']))+(p?.error?'<p class="alert">Trace exception: '+esc(p.error)+'; standard source valuation used until reconciled.</p>':'')+table(['Date / shift','Gross usage','Actual steel','Variance','Settled shortfall'],history.slice(-15).reverse().map(x=>[x.date+' '+x.shift,ton(x.gross),money(x.procurement.actual),money(x.procurement.variance),money(x.procurement.shortfallFee)]))+'</section>'+
 '<section class="fyEnterpriseBlock"><h3>Corporate sourcing comparison</h3>'+table(['Plant','Active volume commitments','Actual procurement tracked cost','Price variance','Shortfall paid'],c.mills.map((m,i)=>[names[i],ton(sum((m.procurement?.contracts||[]).filter(x=>x.status==='Active'),x=>x.volume)),money(sum(m.history,x=>x.procurement?.actual||0)),money(sum(m.history,x=>x.procurement?.variance||0)),money(sum(m.history,x=>x.procurement?.shortfallFee||0))]))+'<button id="fyProcurementCSV">Export supplier economics &amp; commitments</button></section></details>'
}
export function procurementCSV(g){const rows=[['Type','Date / shift','Reference','Supplier','Qty t','Actual USD','Terms / variance']];for(const r of g.history||[]){for(const x of r.procurement?.consumption||[])rows.push(['Consumption',r.date+' '+r.shift,x.contract||'Spot / standard',x.account,x.qty,x.amount,x.days]);if(r.procurement&&!r.procurement.error)for(const b of r.trace?.batches||[])for(const x of b.inputs){const t=x.commercial;rows.push(['Identified coil issue',r.date+' '+r.shift,x.coil+' · '+x.ref+(t?.contract?' · '+t.contract:''),t?.account||x.source,x.gross,x.gross*(t?.unitPrice??680),t?.days??'Standard terms'])}}for(const x of state(g)?.contracts||[])rows.push(['Contract',x.start+1,x.id,suppliers[x.supplier].name,x.volume,x.fee||0,x.status]);for(const s of profiles()){const x=supplierScore(g,s.supplier);rows.push(['Supplier score','',s.name,s.name,x.qty,x.receipts,x.rate==null?'No complete POs':x.rate])}return rows.map(r=>r.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(',')).join('\r\n')}
