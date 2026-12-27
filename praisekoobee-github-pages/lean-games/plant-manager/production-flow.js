// Optional line-side material buffer. The same traced coil mass moves between
// warehouse and prepared strip, then becomes actual prime/scrap. No second
// inventory, independent production clock or fabricated heat certificate.
import {pipe,queue,inventory} from './engine.js'
import {stamp} from './campaign.js'
import {names} from './career.js'
const EPS=1e-6,TOL=1e-5,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),near=(a,b)=>Math.abs(a-b)<TOL
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),n=(v,d=1)=>Number.isFinite(v)?Number(v.toFixed(d)).toLocaleString('en-US'):'—',mass=v=>n(v,2)+' t',cash=v=>Number(v||0).toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})
const active=g=>g.flow?.enabled&&g.trace?.version===1&&!g.trace.invalid
const capacityOptions=[100,150,200,250,300,400]
export const stagedT=g=>sum(g.flow?.staged||[],x=>x.qty)
export function configureFlow(g,plant,enabled,capacity,autoStage){
 if(g.elapsed||g.index>=g.limit||!capacityOptions.includes(capacity)||(!enabled&&stagedT(g)>EPS)||capacity+EPS<stagedT(g))return false
 g.flow={version:1,plant,started:g.flow?.started??g.index,enabled,capacity,autoStage:!!autoStage,staged:(g.flow?.staged||[]).map(x=>({...x}))}
 return true
}
export const isStaged=(g,id)=>!!g.flow?.enabled&&(g.flow.staged||[]).some(x=>x.id===id&&x.qty>EPS)
export function flowPlan(g,physical,hse,workforce){
 if(!g.flow?.enabled)return null
 const f=g.flow
 if(!active(g))return {version:1,index:g.index,active:false,capacity:f.capacity,reason:'Waiting for reconciled opening genealogy; standard opening supply used for this shift'}
 const excluded=new Set([...(physical?.departures||[]),...(physical?.reservations||[])].filter(x=>x.kind==='coil').map(x=>x.material.id))
 const opening=f.staged.map(x=>({...x})),opened=new Set(opening.map(x=>x.id))
 for(const x of opening){const coil=g.trace.raw.find(c=>c.id===x.id);if(!coil||excluded.has(x.id)||!near(coil.remaining,x.qty))throw Error('Line-side strip identity / quantity does not reconcile to raw steel')}
 const warehouse=g.trace.raw.filter(c=>!opened.has(c.id)&&!excluded.has(c.id)).map(c=>({id:c.id,heat:c.heat,qty:c.remaining,receipt:c.receipt}))
 const reason=!f.autoStage?'New staging paused · drain existing prepared strip':hse?.siteHold||hse?.logisticsHold||hse?.lineHold?'Managed safety restriction':workforce&&(!workforce.coverage.slitting||!workforce.coverage.logistics||!workforce.coverage.safety||!workforce.coverage.supervisor)?'Slitting, logistics or safety coverage unavailable':''
 return {version:1,index:g.index,active:true,capacity:f.capacity,opening,warehouse,reason,autoStage:f.autoStage}
}
// Engine calls this only after actual event, crew and slitting capacity have
// been evaluated. Full identified coils/remaining coil segments are staged once.
export function stageFlow(plan,row){
 if(!plan)return null
 if(!plan.active)return {...plan,openingT:0,stagedT:0,stagedNew:[],allowed:[],availableT:0}
 const openingT=sum(plan.opening,x=>x.qty),stagedNew=[],allowed=plan.opening.map(x=>({...x}))
 let limit=plan.reason?0:Math.max(0,Math.min(row.slitLimit,plan.capacity-openingT))
 for(const c of plan.warehouse){if(c.qty<=EPS||c.qty>limit+EPS)continue;stagedNew.push({...c});allowed.push({...c});limit-=c.qty}
 const staged=sum(stagedNew,x=>x.qty),availableT=openingT+staged
 if(availableT>plan.capacity+EPS)throw Error('Line-side buffer capacity exceeded')
 return {version:1,index:plan.index,active:true,capacity:plan.capacity,opening:plan.opening,openingT,stagedNew,stagedT:staged,allowed,availableT,reason:plan.reason||(!staged&&openingT<plan.capacity-EPS?'No complete available coil segment fits this shift’s remaining staging capacity':'')}
}
export function closeFlow(g,r){
 if(!r.flow||!g.flow?.enabled)return
 if(!r.flow.active){g.flow={...g.flow,staged:[]};r.flow.closing=[];r.flow.closingT=0;return}
 if(r.trace?.status!=='Reconciled'||!Array.isArray(r.trace.flowClosing))throw Error('Cannot post physical line-side flow without reconciled genealogy')
 const closing=r.trace.flowClosing,closingT=sum(closing,x=>x.qty)
 if(!near(r.flow.openingT+r.flow.stagedT-r.gross,closingT)||closingT>g.flow.capacity+EPS)throw Error('Line-side material balance does not reconcile')
 g.flow={...g.flow,staged:closing.map(x=>({...x}))}
 r.flow.closing=closing;r.flow.closingT=closingT;r.flow.consumed=r.gross
 if(r.flow.stagedNew.length)r.events.push('Line-side strip prepared · '+mass(r.flow.stagedT)+' · '+r.flow.stagedNew.map(x=>x.id).join(', '))
 if(closingT>EPS)r.events.push('Prepared strip carried to next shift · '+mass(closingT))
}
export function flowDemand(g,r){
 const orders=g.mill.orders.filter(o=>!o.ship&&o.left>EPS),released=queue(g.mill),groups=pipe.map((p,sku)=>{
  const o=orders.filter(o=>o.sku===sku),q=released.filter(o=>o.sku===sku)
  return {sku,label:p.name,open:sum(o,v=>v.left),released:sum(q,v=>v.left),orders:o.length,rate:p.rate,revenue:sum(o,v=>v.left*(v.price??p.price))}
 })
 const recent=(g.history||[]).slice(-30).filter(x=>x.gross>EPS),gross=sum(recent,x=>x.gross),good=sum(recent,x=>x.good),yieldRate=gross>EPS?Math.max(.01,Math.min(1,good/gross)):r&&Number.isFinite(r.defect)?Math.max(.01,1-r.defect):.96
 const grossNeed=sum(groups,x=>x.open)/yieldRate,grossReleased=sum(groups,x=>x.released)/yieldRate,stock=g.mill.stock,onOrder=sum((g.erp?.orders||[]).filter(p=>['Open','Delayed','Partial'].includes(p.status)),p=>p.qty-p.received),transitIn=sum((g.logistics?.inbound||[]).filter(x=>x.kind==='coil'),x=>x.qty),reserved=sum((g.logistics?.outbound||[]).filter(x=>x.kind==='coil'),x=>x.qty),available=Math.max(0,stock-reserved),shortage=Math.max(0,grossNeed-available-onOrder-transitIn),nextOrder=shortage>EPS?Math.min(360,Math.max(120,Math.ceil(shortage/120)*120)):0
 return {groups,yieldRate,samples:recent.length,grossNeed,grossReleased,stock,available,onOrder,transitIn,reserved,shortage,nextOrder,released:released.length,open:orders.length}
}
const card=(label,val,sub)=>'<article><small>'+esc(label)+'</small><b>'+esc(val)+'</b><span>'+esc(sub)+'</span></article>'
const table=(heads,rows,empty)=>'<div class="scroll hseScroll flowTable" tabindex="0"><table><thead><tr>'+heads.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+(rows.length?rows.map(r=>'<tr>'+r.map(v=>'<td>'+(v&&typeof v==='object'?v.html:esc(v))+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+heads.length+'">'+esc(empty)+'</td></tr>')+'</tbody></table></div>'
const badge=(s,warn=false)=>({html:'<span class="hseBadge '+(warn?'hseWarn':'')+'">'+esc(s)+'</span>'})
export function productionFlowPanel(c,plant,r,forecasts,locked,feedback=''){
 const g=c.mills[plant],f=g.flow,enabled=!!f?.enabled,stage=stagedT(g),d=flowDemand(g,r),plan=r?.flow,opsLocked=locked||g.index>=g.limit,raw=g.trace?.raw||[],yard=g.trace?.finished||[],ready=g.mill.orders.filter(o=>!o.ship&&o.left<=EPS),held=new Set([...(g.qa?.holds||[]).map(x=>x.order),...(g.qa?.untrackedOrders||[])]),globalHold=!!(g.mill.inspectionHold||g.manualQualityHold||r?.qaGlobalHold||r?.workforceDispatchHold||r?.hse?.logisticsHold),opts=capacityOptions.map(v=>'<option value="'+v+'" '+(v===(f?.capacity??200)?'selected':'')+'>'+v+' t</option>').join('')
 const orderRows=g.mill.orders.filter(o=>!o.ship).slice().sort((a,b)=>a.due-b.due||a.release-b.release||a.id-b.id).map(o=>{
  const current=o.qty-o.left,status=o.left<=EPS?(globalHold||held.has(o.id)?'Held':'Ready for dispatch'):o.release>g.mill.day?'Not released':current>EPS?'Partial lot / WIP':'Released'
  return [String(o.id),pipe[o.sku].name,g.mill.day>o.due?'Overdue '+(g.mill.day-o.due)+' shifts':'Cycle D'+o.due,mass(o.qty),mass(current),mass(o.left),o.left>EPS?n(o.left/Math.max(.01,pipe[o.sku].rate*(r?.pace||1)*d.yieldRate))+' h':'—',cash(o.qty*(o.price??pipe[o.sku].price)),badge(status,/Held|Past due/.test(status))]
 })
 const nextAfter=forecasts?.[plant],nextLoads=nextAfter?nextAfter.orders.filter(o=>o.ship===g.mill.day&&!g.mill.orders.find(x=>x.id===o.id)?.ship):[]
 const corporateRows=c.mills.map((m,i)=>{const rr=forecasts?.[i]?.log?.at(-1)??(i===plant?r:null),p=flowDemand(m,rr);return [names[i],mass(p.grossReleased),mass(p.available),mass(stagedT(m)),mass(p.onOrder+p.transitIn),mass(p.shortage),rr?mass(rr.good):'—',rr?mass(rr.shipped):'—',rr?String(rr.slots):'—']})
 const flowTrack=(label,amount,sub)=>'<div><small>'+esc(label)+'</small><b>'+mass(amount)+'</b><span>'+esc(sub)+'</span></div>'
 return '<details id="fyProductionFlow" class="fyEnterprise fyProductionFlow"><summary>Material flow &amp; production planning · WIP and MRP</summary><section class="fyEnterpriseBlock"><div class="flowHero"><div><small>PHYSICAL PRODUCTION / MATERIAL PLANNING</small><h3>'+esc(names[plant])+' · Coil-to-pipe material control</h3><p>Identity-preserving line-side preparation, actual WIP, carrier dispatch queues and two-mill production demand.</p></div><b>'+(enabled?'MANAGED STRIP BUFFER':'STANDARD MATERIAL FLOW')+'</b></div>'+(feedback?'<p class="note" role="status">'+esc(feedback)+'</p>':'')+'<div class="flowMap">'+flowTrack('Warehouse steel',Math.max(0,g.mill.stock-stage),'Raw stock excluding staged strip')+flowTrack('Line-side strip WIP',stage,'Prepared traced coil segments')+flowTrack('Finished yard',inventory(g.mill),g.trace?yard.length+' tracked prime lots':'Opening genealogy not yet recorded')+flowTrack('Awaiting dispatch',sum(ready,x=>x.qty),ready.length+' complete orders · '+ready.filter(o=>globalHold||held.has(o.id)).length+' held')+'</div><fieldset '+(opsLocked?'disabled':'')+'><legend>Physical production buffer · optional</legend><div class="row"><label><input type="checkbox" id="fyFlowEnabled" '+(enabled?'checked':'')+'> Enable managed strip buffer</label><label>Buffer capacity <select id="fyFlowCapacity">'+opts+'</select></label><label><input type="checkbox" id="fyFlowStage" '+(f?.autoStage!==false?'checked':'')+'> Prepare available warehouse coils automatically</label><button id="fySaveFlow">Apply flow policy</button></div></fieldset><p>Once genealogy is known, only prepared traced material can feed the rolling line. New staging uses actual slitter capacity, qualified crew and safety restrictions, excludes outbound reservations, and cannot exceed the selected buffer. Incoming coils are available for staging only next shift. Unused prepared strip retains its coil identity across shared shifts; raw steel is charged only when consumed, and the total raw balance is never duplicated. Pause preparation and drain the buffer before disabling or reducing below its remaining quantity.</p>'+(enabled&&!active(g)?'<p class="note">Waiting for one actual reconciled opening shift. No historical coil identities are invented.</p>':'')+'</section><section class="fyEnterpriseBlock"><h3>Current shift · physical WIP plan</h3><div class="flowCards">'+card('Opening prepared strip',mass(plan?.openingT||stage),'Prior shift buffer')+card('New coil preparation',mass(plan?.stagedT||0),plan?.reason||'Using actual slitting capacity')+card('Gross input forecast',mass(r?.gross||0),'Consumed only from staged stock when active')+card('Closing strip forecast',mass(plan?.active?Math.max(0,plan.availableT-(r?.gross||0)):stage),'Carries forward on shift close')+'</div>'+table(['Coil ID','Heat reference','Location / activity','Quantity'],[...(f?.staged||[]).map(x=>[x.id,x.heat,badge('Opening line-side strip'),mass(x.qty)]),...(plan?.stagedNew||[]).map(x=>[x.id,x.heat,badge('Scheduled to slitting / buffer'),mass(x.qty)])],'No identified coils prepared for this shift.')+'<p class="muted">The physical move is a simulator shift-level event, not a second independent real-time stock system. Actual coil-to-batch allocations remain in Material genealogy.</p><button data-jump="fyTraceability">Open material genealogy</button> <button data-jump="fyVisual">Open 3D yard</button> <button data-jump="fyLine">Open pipe mill interior</button></section><section class="fyEnterpriseBlock"><h3>Production &amp; loading queue · actual orders</h3><p>'+d.released+' released incomplete order(s) · '+ready.length+' complete, awaiting dispatch · '+(r?.slots??0)+' projected carrier slots. Order completion, quality holds, inventory and invoices follow the same authoritative shift.</p>'+table(['Order','Specification','Due','Order quantity','Prime completed','Remaining','Estimated rolling h','Contract value','Status'],orderRows,'No open orders.')+'</section><section class="fyEnterpriseBlock"><h3>Material requirements planning · gross steel equivalent</h3><div class="flowCards">'+card('Released demand',mass(d.grossReleased),'Yield-adjusted projected input')+card('Total open demand',mass(d.grossNeed),n(100*d.yieldRate)+'% yield · '+d.samples+' actual producing shifts')+card('Available pipeline',mass(d.available+d.onOrder+d.transitIn),mass(d.reserved)+' reserved outbound')+card('Uncovered requirement',mass(d.shortage),d.nextOrder?mass(d.nextOrder)+' suggested next PO':'No uncovered requirement')+'</div>'+table(['SKU','Open orders','Open prime t','Released prime t','Gross steel needed','Ideal rate','Open value'],d.groups.map(x=>[x.label,x.orders,mass(x.open),mass(x.released),mass(x.open/d.yieldRate),n(x.rate)+' t/h',cash(x.revenue)]),'No order demand.')+'<h4>Projected carrier loading queue · next shared shift</h4>'+table(['Carrier slot','Order','Product','Load','Invoice value'],nextLoads.map((o,i)=>[i+1,o.id,pipe[o.sku].name,mass(o.qty),cash(o.qty*(o.price??pipe[o.sku].price))]),'No forecast dispatch loads available.')+'<p class="muted">Gross material requirement = open prime tons ÷ observed weighted yield (producing shifts among the last 30 recorded shifts; current model yield until history exists). This steel-only BOM does not invent untracked coatings or packaging. No material order is placed automatically. Suggested purchase size follows existing ERP lot sizes, with lead times and actual receiving tracked separately.</p><button data-jump="fyEnterprise">Review purchase orders &amp; suppliers</button> <button data-jump="fyPhysical">Review interplant transfers</button></section><section class="fyEnterpriseBlock"><h3>Two-line corporate production plan · simultaneous North and South</h3>'+table(['Plant line','Released gross demand','Usable raw stock','Staged strip','Inbound on order / transit','Uncovered need','Shift prime forecast','Dispatch forecast','Carrier slots'],corporateRows,'No plant plan.')+'<p>Both actual plant lines share the same calendar and produce independently. This is a two-mill planning view; no unsupported additional production line is invented.</p><button id="fyFlowCSV">Export physical movement and production planning CSV</button></section></details>'
}
export function flowCSV(c,plant,r){
 const g=c.mills[plant],rows=[['Type','Shift','Reference','Coil / batch','Heat','Quantity t','Detail']]
 for(const x of g.history||[]){if(!x.flow?.active)continue;for(const v of x.flow.stagedNew||[])rows.push(['Warehouse to strip buffer',x.index+1,'Stage',v.id,v.heat,v.qty,'Actual shift preparation']);for(const b of x.trace?.batches||[])for(const v of b.inputs)rows.push(['Strip to rolling',x.index+1,b.order,v.coil,v.heat,v.gross,'Actual '+b.id]);for(const v of x.flow.closing||[])rows.push(['Closing prepared strip',x.index+1,'Carryover',v.id,v.heat,v.qty,'Available next shift']);for(const s of x.trace?.shipments||[])rows.push(['Dispatch',x.index+1,s.order,s.id,'',s.qty,'Actual shipment'])}
 const d=flowDemand(g,r);for(const x of d.groups)rows.push(['MRP requirement',g.index+1,x.label,'','',x.open/d.yieldRate,'Yield-adjusted gross steel']);return rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')
}
