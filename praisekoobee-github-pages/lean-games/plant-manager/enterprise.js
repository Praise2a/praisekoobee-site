import {purchaseQuote,supplierDeferred,quoteLabel} from './procurement.js'
// Enterprise operations: simulated consigned steel POs and preventive maintenance
// schedules. Existing automatic procurement remains unchanged until opted in.
import {stamp} from './campaign.js'
import {machines} from './engine.js'
import {componentFor,components} from './components.js'
import {partFor,partRequirements} from './spare-catalog.js'
export const suppliers=[{name:'Regional steel service centre',lead:1},{name:'Prairie coil distributor',lead:2},{name:'Integrated steel producer',lead:4}]
const n=v=>Number.isFinite(v)?v.toFixed(1):'—',money=v=>'$'+Number(v||0).toLocaleString('en-US',{maximumFractionDigits:0})
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const dateShift=(g,i)=>stamp(g,i)+' · '+(i%2?'Night':'Day')
const openPO=p=>p.status==='Open'||p.status==='Delayed'||p.status==='Partial'
const openWO=w=>w.status==='Scheduled'||w.status==='Overdue'||w.status==='Waiting for parts'
export function setManagedSupply(g,enabled){
 if(!enabled&&(g.erp?.orders?.some(openPO)||g.procurement?.enabled))return false
 g.erp??={orders:[],next:1,enabled:false};g.erp.enabled=!!enabled;return true
}
export function placePurchase(g,supplier,qty){
 if(!g.erp?.enabled||!suppliers[supplier]||![120,240,360].includes(qty)||g.index+suppliers[supplier].lead>=g.limit)return false
 if(g.erp.orders.filter(openPO).length>=12)return false
 const commercial=purchaseQuote(g,supplier,qty)
 g.erp.orders.push({id:'PO-'+String(g.erp.next++).padStart(5,'0'),supplier,qty,received:0,ordered:g.index,due:g.index+suppliers[supplier].lead,originalDue:g.index+suppliers[supplier].lead,status:'Open',delays:0,...(commercial?{commercial}:{})});return true
}
export function cancelPurchase(g,id){const p=g.erp?.orders?.find(x=>x.id===id);if(!p||!openPO(p)||p.received>0)return false;p.status='Cancelled';p.cancelled=g.index;return true}
export const duePurchases=g=>(g.erp?.orders||[]).filter(p=>openPO(p)&&p.due<=g.index).sort((a,b)=>a.due-b.due||a.id.localeCompare(b.id))
export const deliverablePurchases=g=>duePurchases(g).filter(p=>!supplierDeferred(g,p))
export function plannedCoilDelivery(g,defaultTons){return g.erp?.enabled?deliverablePurchases(g).reduce((a,p)=>a+p.qty-p.received,0):defaultTons}
// Mutate a fresh copy, never the original campaign during an atomic two-mill close.
export function reconcilePurchases(g,r){
 if(!g.erp?.enabled)return
 g.erp=structuredClone(g.erp);let available=Math.max(0,r.received||0),receipts=[],deferred=0
 for(const p of duePurchases(g)){
  const supplierHold=supplierDeferred(g,p),received=supplierHold?0:Math.min(available,p.qty-p.received)
  if(received>0){p.received+=received;available-=received;receipts.push({id:p.id,supplier:p.supplier,qty:received,shift:g.index,...(p.commercial?{commercial:p.commercial}:{})});p.lastReceipt=g.index}
  if(p.received>=p.qty){p.status='Received';p.closed=g.index}else{p.status=received?'Partial':'Delayed';p.delays++;p.due=g.index+1;deferred++;if(supplierHold)p.supplierDelays=(p.supplierDelays||0)+1;r.events.push(p.id+(supplierHold?' supplier-specific delay':' receipt deferred')+' · '+(p.qty-p.received)+' t outstanding')}
 }
 r.purchaseReceipts=receipts;r.purchaseDeferred=deferred
 for(const receipt of receipts)r.events.push(receipt.id+' received · '+receipt.qty+' t')
}
export function planMaintenance(g,asset,offset,tech,component=null){
 if(!Number.isInteger(asset)||asset<0||asset>=machines.length||![0,1,2,4,6,14].includes(offset)||![0,1].includes(tech)||g.index+offset>=g.limit)return false
 g.cmms??={next:1,orders:[]}
 if(component&&componentFor(component)?.asset!==asset)return false
 if(g.cmms.orders.filter(openWO).length>=16||g.cmms.orders.some(w=>openWO(w)&&w.asset===asset&&w.due===g.index+offset&&(!w.component||!component||w.component===component)))return false
 g.cmms.orders.push({id:'WO-'+String(g.cmms.next++).padStart(5,'0'),asset,tech,...(component?{component}:{}),created:g.index,due:g.index+offset,status:'Scheduled'});return true
}
export function cancelMaintenance(g,id){const w=g.cmms?.orders.find(x=>x.id===id);if(!w||!openWO(w))return false;w.status='Cancelled';w.cancelled=g.index;return true}
export function dueMaintenance(g){return (g.cmms?.orders||[]).filter(w=>openWO(w)&&w.due<=g.index).sort((a,b)=>a.due-b.due||a.id.localeCompare(b.id))[0]}
export function reconcileMaintenance(g,r){
 if(!g.cmms?.orders)return
 g.cmms=structuredClone(g.cmms)
 const due=g.cmms.orders.filter(w=>openWO(w)&&w.due<=g.index).sort((a,b)=>a.due-b.due||a.id.localeCompare(b.id))
 const pm=(r.workOrders||[]).find(w=>w.id?.startsWith('PM-'))
 const matches=w=>w.asset===pm.asset&&(w.component??null)===(pm.component??null)
 const match=pm&&(due.find(w=>w.id===r.predictive?.selected&&matches(w))||due.find(matches))
 if(match){match.status='Complete';match.completed=g.index;match.cost=pm.cost;match.duration=pm.duration;match.stocked=pm.stocked;if(pm.managedParts)match.partIssues=pm.partIssues;pm.plannedId=match.id;r.events.push(match.id+' completed · '+machines[match.asset]+(match.component?' · '+componentFor(match.component)?.name:''))}
 for(const w of due)if(w!==match)w.status=r.parts?.deferred.some(d=>d.reference===w.id)?'Waiting for parts':'Overdue'
}
const tag=s=>'<span class="fyERPStatus" data-status="'+esc(s)+'">'+esc(s)+'</span>'
export function enterprisePanel(g,r,locked,feedback=''){
 const po=g.erp?.orders||[],wo=g.cmms?.orders||[],open=po.filter(openPO),waiting=wo.filter(openWO),records=(g.history||[]).slice(-80).flatMap(x=>(x.workOrders||[]).map(w=>({...w,index:x.index,date:x.date,shift:x.shift}))).reverse().slice(0,30)
 const lots=(g.history||[]).slice(-12).flatMap(x=>(x.lots||[]).map(l=>({...l,index:x.index,date:x.date,shift:x.shift}))).reverse().slice(0,20)
 const ordered=open.reduce((a,p)=>a+p.qty-p.received,0),state=!!g.erp?.enabled
 const options=(values)=>values.map(([v,label])=>'<option value="'+v+'">'+esc(label)+'</option>').join('')
 const assetName=w=>machines[w.asset]+(w.component?' · '+(componentFor(w.component)?.name||w.component):'')
 const kpi=(label,value)=>'<div><small>'+esc(label)+'</small><b>'+esc(value)+'</b></div>'
 return '<details id="fyEnterprise" class="fyEnterprise"><summary>ERP &amp; CMMS · Materials and asset management</summary><div class="fyEnterpriseTitle"><div><small>ENTERPRISE OPERATIONS</small><h3>Materials, maintenance &amp; production records</h3></div><b>'+g.index+' shared shifts closed</b></div>'+(feedback?'<p role="status" class="note">'+esc(feedback)+'</p>':'')+'<div class="fyEnterpriseKPIs">'+kpi('Coil stock',n(g.mill.stock)+' t')+kpi('Purchase pipeline',n(ordered)+' t')+kpi(g.parts?.enabled?'Managed spares':'Repair kits',g.parts?.enabled?g.parts.lots.reduce((n,l)=>n+l.qty,0)+' packs':g.mill.kits+' available')+kpi('Open work orders',waiting.length)+'</div>'+
 '<section class="fyEnterpriseBlock"><h3>Purchasing &amp; receiving</h3><p>Consigned steel is costed when consumed. Freight remains the existing simulation charge. Lead times use the shared day/night shift clock; delayed inbound consignments carry forward automatically.</p><label><input type="checkbox" id="fyManagedSupply" '+(state?'checked ':'')+(locked||open.length||g.procurement?.enabled?'disabled ':'')+'> Use managed purchase orders instead of standard replenishment</label><p class="muted">'+(state?'Managed mode: only due purchase orders arrive; emergency express orders are still available.':'Standard replenishment remains active until you choose managed mode.')+(open.length?' Open POs must be received or cancelled before changing mode.':'')+'</p>'+
 (state?'<fieldset '+(locked?'disabled':'')+'><div class="row"><label>Supplier <select id="fyPOSupplier">'+options(suppliers.map((s,i)=>[i,s.name+' · '+s.lead+' shift lead']))+'</select></label><label>Quantity <select id="fyPOQty">'+options([120,240,360].map(q=>[q,q+' t']))+'</select></label><button id="fyCreatePO" type="button">Create purchase order</button></div><p id="fyPOCommercial">'+esc(quoteLabel(g,0,120))+'</p></fieldset>':'')+
 '<p><b>Current shift forecast:</b> '+n(r?.received)+' t scheduled coils · '+n(r?.expedited)+' t express · '+n(r?.stock)+' t closing coil stock.</p><div class="scroll"><table><tr><th>PO</th><th>Supplier</th><th>Ordered</th><th>Due / closed</th><th>Ordered / received</th><th>Status</th><th>Action</th></tr>'+
 (po.length?po.slice(-30).reverse().map(p=>'<tr><td>'+esc(p.id)+'</td><td>'+esc(suppliers[p.supplier]?.name)+'</td><td>'+esc(dateShift(g,p.ordered))+'</td><td>'+esc(dateShift(g,p.closed??p.cancelled??p.due))+'</td><td>'+p.qty+' / '+p.received+' t</td><td>'+tag(p.status)+(p.delays?' · '+p.delays+' delay'+(p.delays===1?'':'s'):'')+'</td><td>'+(!locked&&openPO(p)&&!p.received?'<button data-pocancel="'+esc(p.id)+'">Cancel</button>':'—')+'</td></tr>').join(''):'<tr><td colspan="7">No purchase orders. Enable managed purchasing to create one.</td></tr>')+'</table></div></section>'+
 '<section class="fyEnterpriseBlock"><h3>Maintenance planning (CMMS)</h3><p>Schedule preventive maintenance against an actual modeled asset or its component. Whole-asset service resets all components; targeted service resets only the chosen component. An existing engineering booking takes priority. With the optional predictive policy enabled, the dispatch board selects a qualified, parts-ready due order by condition and due date. One preventive job per shift; additional due jobs remain overdue. Corrective repairs still occur independently.</p><fieldset '+(locked?'disabled':'')+'><div class="row"><label>Asset <select id="fyWOAsset">'+options(machines.map((m,i)=>[i,m]).concat(components.map(c=>['component:'+c.id,machines[c.asset]+' · '+c.name])))+'</select></label><label>Due <select id="fyWODue">'+options([0,1,2,4,6,14].map(i=>[i,i?i+' shifts ahead':'This shift']))+'</select></label><label>Technician <select id="fyWOTech"><option value="0">Regular maintenance crew</option><option value="1">Specialist technician</option></select></label><button id="fyCreateWO" type="button">Schedule work order</button></div></fieldset><p>Spare stock: <b>'+(g.parts?.enabled?'Managed component packs · '+g.parts.lots.reduce((n,l)=>n+l.qty,0)+' on hand':g.mill.kits+' generic repair kits')+'</b> · '+(r?r.workOrders?.length||0:0)+' forecast preventive/corrective jobs · model charges actual labor, parts and downtime. <button data-jump="fySpares">Maintenance stores</button></p><div class="scroll"><table><tr><th>WO</th><th>Asset</th><th>Due</th><th>Technician</th><th>Status</th><th>Required packs</th><th>Actual cost / downtime</th><th>Action</th></tr>'+
 (wo.length?wo.slice(-30).reverse().map(w=>'<tr><td>'+esc(w.id)+(w.trigger?'<small> · Condition monitor</small>':'')+'</td><td>'+esc(assetName(w))+'</td><td>'+esc(dateShift(g,w.due))+'</td><td>'+(w.tech?'Specialist':'Regular')+'</td><td>'+tag(w.status)+(r?.parts?.deferred.some(d=>d.reference===w.id)?' · Missing '+esc(r.parts.deferred.find(d=>d.reference===w.id).missing.map(id=>partFor(id).sku).join(', ')):'')+'</td><td>'+(g.parts?.enabled?esc(partRequirements(w.asset,w.component).map(id=>partFor(id).sku).join(', ')):'Generic kit')+'</td><td>'+(w.status==='Complete'?money(w.cost)+' / '+n(w.duration)+' h':w.status==='Superseded'?'Covered by '+esc(w.supersededBy):'—')+'</td><td>'+(!locked&&openWO(w)?'<button data-wocancel="'+esc(w.id)+'">Cancel</button>':'—')+'</td></tr>').join(''):'<tr><td colspan="8">No scheduled work orders.</td></tr>')+'</table></div></section>'+
 '<section class="fyEnterpriseBlock"><h3>Completed maintenance records</h3><p>Actual work orders from closed shifts; includes both preventive and corrective maintenance.</p><div class="scroll"><table><tr><th>Reference</th><th>Shift</th><th>Asset</th><th>Type</th><th>Parts / kit</th><th>Downtime</th><th>Cost</th></tr>'+
 (records.length?records.map(w=>'<tr><td>'+esc(w.plannedId||('S'+(w.index+1)+'-'+w.id))+'</td><td>'+esc(w.date)+' '+esc(w.shift)+'</td><td>'+esc(assetName(w))+'</td><td>'+(w.id?.startsWith('CM-')?'Corrective':'Preventive')+'</td><td>'+(w.managedParts?(w.partIssues||[]).map(p=>p.part+(p.emergency?' · emergency':' · stores')).join(', '):(w.stocked?'From stores':'Expedited'))+'</td><td>'+n(w.duration)+' h</td><td>'+money(w.cost)+'</td></tr>').join(''):'<tr><td colspan="7">Maintenance history appears after a shift closes.</td></tr>')+'</table></div></section>'+
 '<section class="fyEnterpriseBlock"><h3>Production lot register</h3><p>Actual closed-shift customer order production; open Material genealogy to follow simulated coil heat references, batch production and shipment lineage.</p><div class="scroll"><table><tr><th>Shift</th><th>Order reference</th><th>Prime tons</th><th>Run hours</th><th>Setup hours</th></tr>'+
 (lots.length?lots.map(l=>'<tr><td>'+esc(l.date)+' '+esc(l.shift)+'</td><td>#'+esc(l.id)+'</td><td>'+n(l.good)+'</td><td>'+n(l.hours)+'</td><td>'+n(l.setup)+'</td></tr>').join(''):'<tr><td colspan="5">Production lot entries appear after a shift closes.</td></tr>')+'</table></div></section></details>'
}
