// Simulated downstream operation routes, not manufacturing specifications or
// real product certification. Stages preserve the same prime tons and order IDs.
import {names} from './career.js'
import {pipe} from './engine.js'
import {actionAllowed} from './executive.js'
const EPS=1e-6,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),near=(a,b)=>Math.abs(a-b)<1e-5
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const ton=n=>Number(n||0).toFixed(1)+' t',money=n=>'$'+Number(n||0).toLocaleString('en-US',{maximumFractionDigits:0})
export const finishStages=[
 {id:'prepared',name:'End preparation',base:260,fee:1.5,detail:'Modeled end preparation / deburr capacity'},
 {id:'verified',name:'Inspection & test',base:220,fee:2.4,detail:'Modeled inspection and testing work; distinct from QA release'},
 {id:'coated',name:'Surface finishing',base:190,fee:3.2,detail:'Modeled surface treatment / coating resource'},
 {id:'packed',name:'Bundling & packing',base:240,fee:1.8,detail:'Bundling and identified dispatch preparation'}
]
const init=(g,plant)=>({version:1,enabled:true,plant,started:g.index,entries:[],extra:null})
const valid=g=>g&&g.index<g.limit&&!g.elapsed
const produced=o=>Math.max(0,o.qty-o.left)
export const extraFee=750
export function configureFinishing(g,plant,enabled){
 if(!valid(g)||!!g.finishing?.enabled===!!enabled)return false
 // Cannot bypass a pending operation by switching the model off. Fully
 // processed stock can be dispatched by the standard engine with no gap.
 if(!enabled&&(g.finishing.extra||g.mill.orders.some(o=>!o.ship&&produced(o)>(g.finishing.entries.find(x=>x.order===o.id)?.packed||0)+EPS)))return false
 g.finishing=g.finishing?{...g.finishing,enabled:!!enabled}:init(g,plant)
 return true
}
export function bookFinishCapacity(c,plant,stage,otherCommitment=0){
 const g=c.mills[plant];if(!valid(g)||!g.finishing?.enabled||g.finishing.extra||!finishStages.some(x=>x.id===stage)||!actionAllowed(c,extraFee+otherCommitment))return false
 g.finishing={...g.finishing,extra:stage};return true
}
export function cancelFinishCapacity(g){if(!valid(g)||!g.finishing?.extra)return false;g.finishing={...g.finishing,extra:null};return true}
export function finishingPlan(g){
 if(!g.finishing?.enabled)return null
 return {version:1,index:g.index,opening:g.finishing.entries.map(x=>({...x})),extra:g.finishing.extra}
}
const stageEntry=o=>({order:o.id,sku:o.sku,produced:produced(o),prepared:0,verified:0,coated:0,packed:0})
function capacity(s,plan,row){
 const crew=row.workforce,hse=row.hse,aux=row.auxiliary
 let reason='',limit=s.base+(plan.extra===s.id?80:0)
 if(hse?.siteHold||hse?.lineHold||crew&&(!crew.coverage.safety||!crew.coverage.supervisor))reason='Managed safety or supervision restriction'
 else if(s.id==='prepared'||s.id==='coated'){if(crew&&crew.coverage.production<2)reason='Production crew coverage unavailable'}
 else if(s.id==='verified'){if(row.inspectionHold||aux?.inspectHold||crew?.qualityAvailable===false)reason='Inspection equipment or qualified crew restriction'}
 else if(s.id==='packed'){if(hse?.logisticsHold||crew&&!crew.coverage.logistics)reason='Logistics or site restriction';else if(aux?.entries.some(x=>x.failed&&['runout','bundler'].includes(x.id)))reason='Runout or bundler equipment restriction'}
 if(reason)limit=0
 return {id:s.id,name:s.name,capacity:limit,base:s.base,reason,processed:0,cost:0}
}
// Opening existing finished stock is treated as unprocessed on activation,
// never re-labelled as verified or certified. Actual rolled prime output adds
// to the same order ledger. Order progress is cumulative, not duplicated mass.
export function runFinishing(plan,openingOrders,orders,row){
 if(!plan)return null
 const opening=new Map(plan.opening.map(x=>[x.order,x])),initial=new Map(openingOrders.map(x=>[x.id,x])),entries=orders.filter(o=>!o.ship&&produced(o)>EPS).slice().sort((a,b)=>a.due-b.due||a.id-b.id).map(o=>{
  const prior=opening.get(o.id),x=prior?{...prior}:stageEntry(o);x.produced=produced(o);x.opening=produced(initial.get(o.id)||{qty:0,left:0});return x
 })
 const stages=finishStages.map(s=>capacity(s,plan,row)),moves=[]
 for(let j=0;j<finishStages.length;j++){
  const s=finishStages[j],cap=stages[j],from=j===0?'produced':finishStages[j-1].id
  for(const x of entries){
   if(x[s.id]>x[from]+EPS)throw Error('Downstream progress exceeds upstream quantity')
   const amount=Math.max(0,Math.min(x[from]-x[s.id],cap.capacity-cap.processed))
   if(amount<=EPS)continue
   x[s.id]+=amount;cap.processed+=amount;cap.cost+=amount*s.fee
   moves.push({order:x.order,sku:x.sku,stage:s.id,qty:amount,cost:amount*s.fee})
  }
 }
 const ready=entries.filter(x=>near(x.produced,x.packed)).map(x=>x.order)
 const openingT=sum(openingOrders.filter(o=>!o.ship),produced),processedCost=sum(stages,x=>x.cost),extraCost=plan.extra?extraFee:0
 return {version:1,index:plan.index,openingT,entries,stages,moves,ready,extra:plan.extra,processedCost,extraCost,cost:processedCost+extraCost}
}
export function completeFinishing(row,orders){
 const f=row.finishing;if(!f)return
 const shipped=new Set(orders.filter(o=>o.ship).map(o=>o.id)),closing=f.entries.filter(x=>!shipped.has(x.order))
 f.closingT=sum(closing,x=>x.produced);f.readyT=sum(closing,x=>x.packed);f.wipT=f.closingT-f.readyT
 if(!near(f.openingT+row.good-row.shipped,f.closingT)||!near(f.closingT,row.yard))throw Error('Finishing stock does not reconcile to actual prime inventory')
 for(const x of f.entries)if(shipped.has(x.order)&&!near(x.packed,x.produced))throw Error('An unfinished order cannot be dispatched')
 f.closing=closing.map(({opening,...x})=>x)
}
export function closeFinishing(g,r){
 if(!g.finishing?.enabled||!r.finishing)return
 g.finishing={...g.finishing,entries:r.finishing.closing.map(x=>({...x})),extra:null}
}
const table=(head,rows)=>'<div class="studyTable scroll"><table><thead><tr>'+head.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
export function finishingPanel(c,plant,r,locked,feedback=''){
 const g=c.mills[plant],f=g.finishing,p=r?.finishing,disabled=locked||!valid(g),entries=f?.entries||[],open=g.mill.orders.filter(o=>!o.ship&&produced(o)>EPS),closed=g.history.filter(r=>r.finishing)
 return '<details id="fyFinishing" class="fyEnterprise fyStudies"><summary>Downstream pipe finishing &amp; dispatch readiness'+(f?.enabled?' · managed':'')+'</summary><section class="fyEnterpriseBlock"><div class="studyHero"><div><small>PHYSICAL OPERATIONS / FINISHED GOODS</small><h3>'+esc(names[plant])+' · Finishing line</h3><p>Move actual rolled prime steel through end preparation, simulated test work, surface finishing and bundling before dispatch. The modeled processing is not a product certification.</p></div></div>'+(feedback?'<p role="status">'+esc(feedback)+'</p>':'')+'<div class="studyCards"><article><small>OPEN PRIME INVENTORY</small><b>'+ton(sum(open,produced))+'</b><span>Already rolled; no duplicate steel</span></article><article><small>PACKED / READY</small><b>'+ton(sum(entries,x=>x.packed))+'</b><span>Dispatch depends on full order and independent QA release</span></article><article><small>PROJECTED FINISHING COST</small><b>'+money(p?.cost)+'</b><span>Actual processing + booked additional capacity</span></article></div><button id="fyFinishToggle" '+(disabled?'disabled':'')+'>'+(f?.enabled?'Pause managed finishing':'Activate managed finishing')+'</button><p>Existing prime inventory begins as unprocessed when activated. The module cannot be disabled while unfinished inventory or extra capacity is booked.</p></section>'+
 '<section class="fyEnterpriseBlock"><h3>Four independently constrained process stages</h3>'+table(['Station','Nominal capacity','Projected capacity','Processed t','Cost','Restriction'],finishStages.map(s=>{const x=p?.stages.find(x=>x.id===s.id);return [s.name,ton(s.base),x?ton(x.capacity):'—',x?ton(x.processed):'—',x?money(x.cost):'—',x?.reason||'None']}))+'<fieldset '+(disabled||!f?.enabled?'disabled':'')+'><label>Additional shift capacity <select id="fyFinishExtra">'+finishStages.map(s=>'<option value="'+s.id+'">'+esc(s.name)+' · +80 t</option>').join('')+'</select></label><button id="fyFinishBook" '+(f?.extra?'disabled':'')+'>Book capacity · '+money(extraFee)+'</button><button id="fyFinishCancel" '+(!f?.extra?'disabled':'')+'>Cancel booking</button></fieldset>'+(f?.extra?'<p>Booked: '+esc(finishStages.find(s=>s.id===f.extra)?.name)+'</p>':'')+'</section>'+
 '<section class="fyEnterpriseBlock"><h3>Order-level finishing WIP · current actual state</h3>'+table(['Order','Product','Rolled prime','Prepared','Test work','Surface','Packed','Stock state'],open.map(o=>{const x=entries.find(x=>x.order===o.id)||stageEntry(o);return [o.id,pipe[o.sku].name,ton(produced(o)),ton(x.prepared),ton(x.verified),ton(x.coated),ton(x.packed),o.left>EPS?'Rolling incomplete':near(x.packed,o.qty)?'Packed; QA and carrier rules apply':'Finishing WIP']}))+'</section>'+
 '<section class="fyEnterpriseBlock"><h3>Projected closing inventory &amp; actual history</h3>'+(p?'<p>'+ton(p.closingT)+' projected prime stock · '+ton(p.wipT)+' unfinished · '+ton(p.readyT)+' packed not dispatched · '+ton(r.shipped)+' shipped this shift.</p>':'')+table(['Date / shift','Processed operation t','Finishing WIP','Packed stock','Shipped','Actual finishing cost'],closed.slice(-18).reverse().map(x=>[x.date+' '+x.shift,ton(sum(x.finishing.stages,s=>s.processed)),ton(x.finishing.wipT),ton(x.finishing.readyT),ton(x.shipped),money(x.finishing.cost)]))+'<button id="fyFinishCSV">Export finishing movement history</button></section></details>'
}
export function finishingCSV(g){const rows=[['Date','Shift','Order','SKU','Station','Actual operation t','Actual consumables USD']];for(const r of g.history||[])for(const x of r.finishing?.moves||[])rows.push([r.date,r.shift,x.order,x.sku,x.stage,x.qty,x.cost]);return rows.map(r=>r.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(',')).join('\r\n')}
// Animation is an illustration of the same current shift forecast, not an
// independent clock. The recorded operation quantities are posted only at close.
export function finishingVisual(row,elapsed,running){
 const f=row?.finishing;if(!f)return null
 const fraction=Math.max(0,Math.min(1,elapsed/(row.hours||12))),stages=Object.fromEntries(f.stages.map(s=>[s.id,s.processed]))
 const packing=f.moves.filter(x=>x.stage==='packed'),planned=stages.packed||0
 const progress=planned*fraction,move=packing.find((x,i)=>sum(packing.slice(0,i+1),m=>m.qty)>progress)||packing.at(-1)
 return {moving:!!running&&planned>EPS&&fraction<1,sku:move?.sku,progress:progress/3,planned,inspection:!!running&&(stages.verified||0)>EPS&&fraction<1,fraction,readouts:{lathe:ton(stages.prepared)+' PLAN',inspection:ton(stages.verified)+' PLAN',coating:ton(stages.coated)+' PLAN',lab:ton(stages.verified)+' PLAN',bundler:ton(stages.packed)+' PLAN'},label:'Planned finishing: '+ton(stages.prepared)+' prepared · '+ton(stages.verified)+' test work · '+ton(stages.coated)+' surface · '+ton(stages.packed)+' packed'}
}
