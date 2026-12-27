// Deterministic material genealogy over the authoritative shift model.
// Coils/heat references are simulation entities, not supplier certificates or measured physical chemistry.
import {workforcePlan} from './workforce.js'
import {pipe,inventory} from './engine.js'
import {deliverablePurchases,suppliers} from './enterprise.js'
const EPS=1e-6,TOL=1e-5,COIL_TONS=25
const sum=(rows,field)=>rows.reduce((a,x)=>a+(Number(x[field])||0),0)
const near=(a,b)=>Math.abs(a-b)<=TOL
const n=x=>Number.isFinite(x)?Number(x.toFixed(2)).toLocaleString('en-US'):'—'
const mass=x=>n(x)+' t'
const money=x=>Number(x||0).toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const prefix=i=>i===1?'S':'N'
function nextID(ledger,kind){const key=kind==='C'?'nextCoil':kind==='B'?'nextBatch':'nextReceipt';return ledger.prefix+'-'+kind+String(ledger[key]++).padStart(7,'0')}
function createCoils(ledger,qty,source,ref,index,opening=false,commercial=null){
 const coils=[],receipt=nextID(ledger,'R'),heat=opening?'Opening balance · heat unknown':receipt.replace('-R','-H')
 for(let left=qty;left>EPS;){const amount=Math.min(COIL_TONS,left),coil={id:nextID(ledger,'C'),heat,receipt,source,ref,index,qty:amount,remaining:amount,opening,...(commercial?{commercial:structuredClone(commercial)}:{})};coils.push(coil);left-=amount}
 ledger.raw.push(...coils);return {id:receipt,heat,source,ref,qty,coils:coils.map(({id,qty})=>({id,qty})),opening,...(commercial?{commercial:structuredClone(commercial)}:{})}
}
function seed(g,plant){
 const prev=g.trace||{},ledger={version:1,prefix:prefix(plant),started:g.index,nextCoil:prev.nextCoil||1,nextBatch:prev.nextBatch||1,nextReceipt:prev.nextReceipt||1,raw:[],finished:[]}
 const openingReceipts=[],openingBatches=[]
 if(g.mill.stock>EPS)openingReceipts.push(createCoils(ledger,g.mill.stock,'Opening steel balance','Legacy/untracked material',g.index,true))
 for(const o of g.mill.orders){const qty=o.ship?0:o.qty-o.left;if(qty<=EPS)continue
  const b={id:nextID(ledger,'B'),index:g.index,order:o.id,sku:o.sku,prime:qty,gross:null,scrap:null,inputs:[],inspection:'Opening finished balance · genealogy unknown',opening:true}
  ledger.finished.push(b);openingBatches.push(b)
 }
 return {ledger,openingReceipts,openingBatches}
}
function starting(g,plant){
 if(g.trace?.version===1&&!g.trace.invalid)return {ledger:structuredClone(g.trace),openingReceipts:[],openingBatches:[]}
 return seed(g,plant)
}
function requireNear(a,b,label){if(!Number.isFinite(a)||!Number.isFinite(b)||!near(a,b))throw Error(label+' does not reconcile')}
function receiptGroups(g,r,committed){
 let left=r.received||0,groups=[]
 const po=committed?r.purchaseReceipts||[]:g.erp?.enabled?deliverablePurchases(g).map(p=>({id:p.id,supplier:p.supplier,qty:p.qty-p.received,commercial:p.commercial})):[]
 for(const p of po){const qty=Math.min(left,p.qty);if(qty>EPS){groups.push({qty,source:suppliers[p.supplier]?.name||'Managed supplier',ref:p.id,commercial:p.commercial});left-=qty}}
 if(left>EPS)groups.push({qty:left,source:'Standard replenishment',ref:'Standard delivery'})
 if(r.expedited>EPS)groups.push({qty:r.expedited,source:'Express replenishment',ref:'Express delivery'})
 return groups
}
function consume(ledger,qty,reserved=new Set(),allowed=null){
 let left=qty,inputs=[]
 while(left>EPS&&ledger.raw.length){
  const at=ledger.raw.findIndex(c=>!reserved.has(c.id)&&(!allowed||(allowed.get(c.id)||0)>EPS));if(at<0)break
  const coil=ledger.raw[at],used=Math.min(left,coil.remaining,allowed?(allowed.get(coil.id)||0):Infinity)
  if(used>EPS)inputs.push({coil:coil.id,heat:coil.heat,receipt:coil.receipt,source:coil.source,ref:coil.ref,...(coil.lastTransfer?{transfer:coil.lastTransfer}:{}),gross:used,...(coil.commercial?{commercial:structuredClone(coil.commercial)}:{})})
  coil.remaining-=used;left-=used;if(allowed)allowed.set(coil.id,Math.max(0,(allowed.get(coil.id)||0)-used))
  if(coil.remaining<=EPS)ledger.raw.splice(at,1)
 }
 requireNear(left,0,'Coil input');return inputs
}
// Projection is pure. Closing a shift commits this same allocation using actual reconciled PO receipts.
export function traceProjection(g,r,after,plant=0,committed=false){
 try{
  const {ledger,openingReceipts,openingBatches}=starting(g,plant),receipts=[],batches=[],shipments=[]
  const openingRaw=sum(ledger.raw,'remaining'),openingYard=sum(ledger.finished,'prime')
  requireNear(openingRaw,r.opening,'Opening steel');requireNear(openingYard,r.openYard,'Opening yard')
  const transfersOut=[],transfersIn=[],reserved=new Set((r.physical?.reservations||[]).filter(s=>s.kind==='coil').map(s=>s.material.id))
  for(const s of (r.physical?.departures||[]).filter(s=>s.kind==='coil')){const i=ledger.raw.findIndex(x=>x.id===s.material.id);if(i<0)throw Error('Reserved transfer coil missing');requireNear(ledger.raw[i].remaining,s.qty,'Transfer coil quantity');transfersOut.push({id:s.id,coil:{...ledger.raw[i]},qty:s.qty,to:s.to});ledger.raw.splice(i,1)}
  for(const s of (r.physical?.arrivals||[]).filter(s=>s.kind==='coil')){if(ledger.raw.some(x=>x.id===s.material.id))throw Error('Duplicate incoming transfer coil');requireNear(s.material.remaining,s.qty,'Incoming transfer coil quantity');const coil={...s.material,lastTransfer:s.id};ledger.raw.push(coil);transfersIn.push({id:s.id,coil:{...coil},qty:s.qty,from:s.from})}
  requireNear(sum(transfersOut,'qty'),r.transferOutT||0,'Outbound transfer steel');requireNear(sum(transfersIn,'qty'),r.transferInT||0,'Inbound transfer steel')
  for(const p of receiptGroups(g,r,committed))receipts.push(createCoils(ledger,p.qty,p.source,p.ref,g.index,false,p.commercial))
  requireNear(sum(receipts,'qty'),(r.received||0)+(r.expedited||0),'Inbound steel')
  const allowed=r.flow?.active?new Map(r.flow.allowed.map(x=>[x.id,x.qty])):null
  const actualLots=r.lots||[]
  let grossAllocated=0
  for(let i=0;i<actualLots.length;i++){
   const lot=actualLots[i],order=after.orders.find(o=>o.id===lot.id)
   if(!order)throw Error('Production order missing from forecast')
   const gross=i===actualLots.length-1?r.gross-grossAllocated:(lot.gross??lot.hours*pipe[order.sku].rate*r.pace)
   grossAllocated+=gross
   const inputs=consume(ledger,gross,reserved,allowed)
   const b={id:nextID(ledger,'B'),index:g.index,order:order.id,sku:order.sku,...(lot.line?{line:lot.line}:{}),gross,prime:lot.good,scrap:Math.max(0,gross-lot.good),inputs,inspection:r.qaBlockedOrders?.includes(order.id)||r.qaGlobalHold?'Lot quality quarantine':r.inspectionHold||r.workforceDispatchHold?'Dispatch hold in effect':r.quality?'Extra checks modeled':'Standard inspection model',hold:!!(r.inspectionHold||r.workforceDispatchHold||r.qaBlockedOrders?.includes(order.id)||r.qaGlobalHold),opening:false}
   batches.push(b);ledger.finished.push(b)
  }
  requireNear(sum(batches,'gross'),r.gross,'Production gross');requireNear(sum(batches,'prime'),r.good,'Prime output');requireNear(sum(batches,'scrap'),r.scrap,'Scrap output')
  // Shipped orders are read from the transition in the actual order ledger, not guessed from sales.
  const shipped=after.orders.filter(o=>o.ship&&!g.mill.orders.find(x=>x.id===o.id)?.ship)
  for(const o of shipped){
   const lots=ledger.finished.filter(b=>b.order===o.id),qty=sum(lots,'prime')
   requireNear(qty,o.qty,'Dispatch order '+o.id)
   shipments.push({id:ledger.prefix+'-D'+String(g.index+1).padStart(7,'0')+'-'+String(shipments.length+1).padStart(2,'0'),order:o.id,sku:o.sku,qty,invoice:o.qty*(o.price??pipe[o.sku].price),batches:lots.map(b=>({id:b.id,prime:b.prime,coils:b.inputs.map(x=>x.coil),opening:b.opening}))})
   ledger.finished=ledger.finished.filter(b=>b.order!==o.id)
  }
  requireNear(sum(shipments,'qty'),r.shipped,'Dispatched tons');requireNear(sum(shipments,'invoice'),r.sales,'Invoiced sales')
  const closingRaw=sum(ledger.raw,'remaining'),closingYard=sum(ledger.finished,'prime')
  requireNear(closingRaw,r.stock,'Closing steel');requireNear(closingYard,r.yard,'Closing finished stock')
  const flowClosing=allowed?r.flow.allowed.map(x=>({...x,qty:allowed.get(x.id)||0})).filter(x=>x.qty>EPS):null
  if(flowClosing){requireNear(sum(flowClosing,'qty'),r.flow.availableT-r.gross,'Line-side strip WIP');for(const x of flowClosing)requireNear(ledger.raw.find(c=>c.id===x.id)?.remaining,x.qty,'Closing strip '+x.id)}
  return {ledger,record:{version:1,index:g.index,...(flowClosing?{flowClosing}:{}),openingReceipts,openingBatches,receipts,batches,shipments,...(r.physical?{transfersIn,transfersOut}:{}),balance:{openingRaw,inbound:sum(receipts,'qty'),...(r.physical?{transferIn:r.transferInT||0,transferOut:r.transferOutT||0}:{}),gross:r.gross,closingRaw,openingYard,prime:r.good,scrap:r.scrap,shipped:r.shipped,closingYard,invoice:r.sales},hold:!!(r.inspectionHold||r.workforceDispatchHold),status:'Reconciled'}}
 }catch(error){return {error:error.message}}
}
export function commitTrace(g,r,after,plant=0){
 const result=traceProjection(g,r,after,plant,true)
 if(result.error){
  // The core campaign remains authoritative. Preserve prior genealogy and explicitly mark the gap.
  if(g.trace)g.trace={...g.trace,invalid:true};r.trace={version:1,index:g.index,status:'Reconciliation exception',error:result.error}
 }else{g.trace=result.ledger;r.trace=result.record}
 return r.trace
}
export function traceLive(projection,r,v,state){
 const t=projection?.record;if(!t)return {yard:'Traceability available after a valid shift forecast.',line:'No current batch'}
 const runningGross=(v.primaryGood??v.good)/Math.max(.0001,1-r.defect),inputs=t.batches.filter(b=>!r.parallel||!b.line||b.line==='A').flatMap(b=>b.inputs.map(x=>({...x,batch:b.id,order:b.order})))
 let gross=0,active=null
 for(const i of inputs){gross+=i.gross;if(runningGross<gross+EPS){active=i;break}}
 const received=[...(t.transfersIn||[]).map(x=>x.coil),...t.receipts.flatMap(x=>x.coils)],receiveProgress=Math.max(0,Math.min(1,(v.elapsed-.4)/.27)),currentCoil=received[Math.min(received.length-1,Math.floor(receiveProgress*received.length))]
 const truck=state?.receiving&&received.length?(v.elapsed<.39?'Truck approaches receiving · '+received[0].id:v.elapsed<.67?'Coil crane unloads · '+currentCoil?.id:'Receiving to coil store · '+received.length+' coils'):''
 const staging=r.flow?.active&&r.flow.stagedNew.length&&v.elapsed<.8?'Strip preparation · '+r.flow.stagedNew.map(x=>x.id).slice(0,3).join(', '):''
 const transfer=(t.transfersOut||[]).length&&v.elapsed<1?'Interplant departure '+t.transfersOut.map(x=>x.id+' · '+x.coil.id).join(', '):''
 const dispatch=(state?.shipping||v.shipping)&&t.shipments.length?'Dispatch '+t.shipments.map(s=>s.id).join(', '):''
 const rolling=v.active&&active?'Slitting/rolling '+active.batch+' · parent '+active.coil:''
 const inspection=state?.current?.some(x=>x.kind==='inspection')&&active?'Inspection '+active.batch:''
 const holds=r.inspectionHold||r.workforceDispatchHold?'Dispatch hold active':r.qaBlockedOrders?.length||r.qaGlobalHold?'Lot quality quarantine active':''
 const mode=state?.paused?'Paused shift plan · ':'Projected current activity · ';return {yard:mode+([truck,transfer,staging,rolling,inspection,dispatch,holds].filter(Boolean).join(' | ')||'No current material movement'),line:mode+([staging,rolling,inspection,holds].filter(Boolean).join(' | ')||'No batch currently rolling'),receivingTag:state?.receiving?currentCoil?.id:null,batchTag:v.active?active?.batch:null,parentCoil:v.active?active?.coil:null,dispatchTag:(state?.shipping||v.shipping)?t.shipments[0]?.id:null,paused:!!state?.paused}
}
const describeBatch=b=>b.opening?'Opening finished balance':b.inspection
const lineLabel=b=>b.line?' · Line '+b.line:''
const h=(items)=>items.map(esc).join(', ')
const numericHeads=new Set(['Shift','Order','Original t','Balance t','Prime t','Received','Gross / prime / scrap','Tons','Invoice','Quantity'])
const columnClass=head=>numericHeads.has(head)?' class="traceNumeric"':''
const row=(cells,heads)=>'<tr>'+cells.map((c,i)=>'<td'+columnClass(heads[i])+'>'+esc(c)+'</td>').join('')+'</tr>'
const table=(heads,rows,empty)=>'<div class="scroll traceTableScroll" tabindex="0" role="region" aria-label="'+esc(heads.join(', '))+'"><table class="traceTable"><thead><tr>'+heads.map(x=>'<th scope="col"'+columnClass(x)+'>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+(rows.length?rows.map(c=>row(c,heads)).join(''):'<tr><td class="traceEmpty" colspan="'+heads.length+'">'+esc(empty)+'</td></tr>')+'</tbody></table></div>'
const card=(title,value,detail)=>'<div><small>'+esc(title)+'</small><b>'+esc(value)+'</b><span>'+esc(detail)+'</span></div>'
function entries(r){
 const tr=r.trace;if(!tr||tr.status!=='Reconciled')return []
 const shift=r.index+1,date=r.date||'',result=[]
 for(const receipt of [...(tr.openingReceipts||[]),...tr.receipts])for(const c of receipt.coils)result.push({kind:receipt.opening?'Opening coil':'Received coil',id:c.id,date,shift,reference:receipt.ref,order:'',parents:receipt.heat,qty:c.qty,prime:null,scrap:null,detail:receipt.source})
 for(const x of [...(tr.transfersIn||[]).map(v=>({...v,direction:'Transfer receipt'})),...(tr.transfersOut||[]).map(v=>({...v,direction:'Transfer departure'}))])result.push({kind:x.direction,id:x.coil.id,date,shift,reference:x.id,order:'',parents:x.coil.heat,qty:x.qty,prime:null,scrap:null,detail:'Original coil source '+x.coil.source})
 for(const b of [...(tr.openingBatches||[]),...tr.batches])result.push({kind:b.opening?'Opening pipe lot':'Pipe batch',id:b.id,date,shift,reference:(pipe[b.sku]?.name||'')+(b.line?' · Line '+b.line:''),order:b.order,parents:b.inputs.map(x=>x.coil+' ('+n(x.gross)+' t)').join(', '),qty:b.gross,prime:b.prime,scrap:b.scrap,detail:describeBatch(b)})
 for(const s of tr.shipments)result.push({kind:'Shipment',id:s.id,date,shift,reference:pipe[s.sku]?.name||'',order:s.order,parents:s.batches.map(b=>b.id+' ['+b.coils.join(', ')+']').join(', '),qty:s.qty,prime:null,scrap:null,detail:'Invoice '+money(s.invoice)})
 return result
}
export function traceSearch(g,query,limit=50){
 const q=String(query||'').trim().toLowerCase();if(!q)return []
 const results=[]
 for(let i=(g.history||[]).length-1;i>=0&&results.length<limit;i--)for(const item of entries(g.history[i])){if(Object.values(item).some(v=>String(v??'').toLowerCase().includes(q))){results.push(item);if(results.length===limit)break}}
 return results
}
export function traceCSV(g){
 const rows=[['Record type','ID','Date','Shared shift','Reference','Order','Parent coils / batches or heat','Input / delivery t','Prime t','Scrap t','Description']]
 for(const r of g.history||[]){if(r.trace?.status==='Reconciliation exception'){rows.push(['Trace exception','',r.date,r.index+1,'','','','','','',r.trace.error]);continue}for(const e of entries(r))rows.push([e.kind,e.id,e.date,e.shift,e.reference,e.order,e.parents,e.qty,e.prime,e.scrap,e.detail])}
 return rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')
}
export function tracePanel(g,plant,projection,query=''){
 const base=starting(g,plant).ledger,last=(g.history||[]).filter(r=>r.trace?.status==='Reconciled').at(-1),exception=(g.history||[]).filter(r=>r.trace?.status==='Reconciliation exception').at(-1)
 const latest=(g.history||[]).filter(r=>r.trace).at(-1)?.trace,status=latest?.status==='Reconciliation exception'?'Exception':last?'Balanced':'Awaiting shift close';const current=projection?.record,results=traceSearch(g,query),rawShown=base.raw.slice(0,100),finishedShown=base.finished.slice(0,100),hold=!!(g.mill.inspectionHold||g.manualQualityHold||workforcePlan(g)?.dispatchHold)
 const receipts=(g.history||[]).slice(-12).flatMap(r=>(r.trace?.receipts||[]).map(x=>({...x,shift:r.index+1}))).reverse().slice(0,20)
 const batches=(g.history||[]).slice(-12).flatMap(r=>(r.trace?.batches||[]).map(x=>({...x,shift:r.index+1}))).reverse().slice(0,20)
 const shipments=(g.history||[]).slice(-24).flatMap(r=>(r.trace?.shipments||[]).map(x=>({...x,shift:r.index+1}))).reverse().slice(0,20)
 return '<details id="fyTraceability" class="fyEnterprise fyTraceability"><summary>Material traceability · coil to finished pipe</summary><div class="fyEnterpriseBlock"><small>LOT GENEALOGY · SIMULATED MATERIAL RECORDS</small><h3>'+(plant===1?'South Mill':'North Mill')+' · Material control centre</h3><p>Nominal 25-ton coils, simulated heat references and FIFO consumption reconcile to the actual shared-shift engine. Opening stock and unfinished orders from prior saves are clearly marked as untracked; no historical heat IDs or mill test certificates are invented.</p><div class="fyTraceKpis">'+card('Raw steel',mass(sum(base.raw,'remaining')),base.raw.length+' coils on hand')+card('Finished yard',mass(sum(base.finished,'prime')),base.finished.length+' batch lots')+card('Quality / dispatch',hold?'HOLD':g.qa?.holds?.length||g.qa?.untrackedOrders?.length?'Lot holds':'Available',hold?'Shipment blocked by inspection or staffing rules':g.qa?.holds?.length||g.qa?.untrackedOrders?.length?'Affected order dispatch blocked':'Normal model release rules')+card('Reconciliation',status,last?'Last verified shift '+(last.index+1):'Opening balances matched')+'</div>'+(exception?'<p class="alert">Trace exception on shift '+(exception.index+1)+': '+esc(exception.trace.error)+'. Later stock is reopened as untracked; prior records are retained.</p>':'')+
 '<div id="fyTraceLive" class="fyTraceLive" role="status">Traceability follows the shared shift clock.</div></div>'+
 '<section class="fyEnterpriseBlock"><h3>Current shift plan · projected records</h3><p>References below become posted receiving, batch and shipment records only when both mills close the shift.</p>'+(projection?.error?'<p class="alert">'+esc(projection.error)+'</p>':current?table(['Event','Reference','Quantity','Link'],[...current.receipts.map(r=>['Receive',r.id,mass(r.qty),r.ref+' · '+r.coils.length+' coils']),...(current.transfersIn||[]).map(x=>['Transfer receipt',x.id,mass(x.qty),x.coil.id]),...(current.transfersOut||[]).map(x=>['Transfer departure',x.id,mass(x.qty),x.coil.id]),...current.batches.map(b=>['Roll & inspect',b.id,mass(b.prime)+' prime','#'+b.order+lineLabel(b)+' · '+b.inputs.map(i=>i.coil).join(', ')]),...current.shipments.map(s=>['Dispatch',s.id,mass(s.qty),'#'+s.order+' · '+money(s.invoice)])],'No trace events forecast.'):'<p>No active shift forecast.</p>')+'</section>'+
 '<section class="fyEnterpriseBlock"><h3>Coil store · available stock</h3>'+(base.raw.length>rawShown.length?'<p>Showing first '+rawShown.length+' of '+base.raw.length+' coils in FIFO order. Use genealogy search and CSV for more.</p>':'')+table(['Coil ID','Heat / receiving lot','Receipt source','Original t','Balance t','Stock status'],rawShown.map(c=>[c.id,c.heat,c.ref+' · '+c.source,n(c.qty),n(c.remaining),g.logistics?.outbound.some(s=>s.kind==='coil'&&s.material.id===c.id)?'Reserved for transfer':(g.flow?.staged||[]).some(x=>x.id===c.id)?'Prepared strip buffer':g.studies?.metallurgy?.enabled&&g.studies.heats.some(h=>h.heat===c.heat&&h.status==='Quarantined')?'Chemistry quarantine':g.studies?.heatManaged&&!c.opening&&!g.studies.heats.some(h=>h.heat===c.heat&&h.status==='Released')?'Awaiting heat review':c.lastTransfer?'Received via '+c.lastTransfer:'Available']),'No coils on hand.')+'</section>'+
 '<section class="fyEnterpriseBlock"><h3>Finished pipe yard · batch inventory</h3>'+(base.finished.length>finishedShown.length?'<p>Showing first '+finishedShown.length+' of '+base.finished.length+' batches. Use genealogy search and CSV for more.</p>':'')+table(['Batch ID','Order','Pipe','Prime t','Parent coils','Inspection record'],finishedShown.map(b=>[b.id,'#'+b.order,(pipe[b.sku]?.name||'—')+lineLabel(b),n(b.prime),b.inputs.map(i=>i.coil).join(', ')||'Unknown (opening balance)',hold?'Dispatch hold active':g.qa?.holds?.some(h=>h.batch===b.id)?'Lot quality quarantine':describeBatch(b)==='Lot quality quarantine'?'Previously quarantined · check verification register':describeBatch(b)]),'No finished batch inventory.')+'</section>'+
 '<section class="fyEnterpriseBlock"><h3>Recent posted receipts, batches and shipments</h3>'+table(['Shift','Receipt','Source','Received','Coils'],receipts.map(r=>[r.shift,r.id,r.ref+' · '+r.source,mass(r.qty),r.coils.map(c=>c.id).join(', ')]),'No newly posted receipts.')+table(['Shift','Batch','Order','Gross / prime / scrap','Parent coil allocations'],batches.map(b=>[b.shift,b.id,'#'+b.order+lineLabel(b),[b.gross,b.prime,b.scrap].map(n).join(' / ')+' t',b.inputs.map(i=>i.coil+' ('+n(i.gross)+' t)').join(', ')]),'No newly posted pipe batches.')+table(['Shift','Dispatch','Order','Tons','Batches','Invoice'],shipments.map(s=>[s.shift,s.id,'#'+s.order,n(s.qty),s.batches.map(b=>b.id).join(', '),money(s.invoice)]),'No newly posted shipments.')+'</section>'+
 '<section class="fyEnterpriseBlock"><h3>Search material genealogy</h3><p>Find a coil, heat, purchase order, customer order, pipe batch or dispatch reference in this mill’s recorded history.</p><div class="row"><input id="fyTraceSearch" maxlength="100" placeholder="e.g. '+base.prefix+'-C0000001" value="'+esc(query)+'" aria-label="Search trace records"><button id="fyTraceFind">Find records</button><button id="fyTraceExport">Export complete genealogy CSV</button></div>'+(query?table(['Record','Reference','Shift','Order','Parents / heat','Quantity','Details'],results.map(e=>[e.kind,e.id,e.shift,e.order,e.parents||e.reference,mass(e.qty??e.prime),e.detail]),'No matching posted records.'):'' )+'</section></details>'
}
