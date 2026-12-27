// Concurrent, fictional supply-chain and operational disruptions. These are
// scenario assumptions, not predictions of actual incidents or weather.
import {stamp} from './campaign.js'
import {actionAllowed} from './executive.js'
import {pipe} from './engine.js'
import {names} from './career.js'
const catalog=[
 {id:'inbound',title:'Regional supplier interruption',period:36,offset:0,duration:5,fee:2400,response:'Arrange alternate supply corridor',description:'Regular and urgent receipts suspended; internal inbound carriers and supplier spare deliveries deferred. Mitigation restores 75% of external coil receipts and receiving.'},
 {id:'utility',title:'Regional electrical constraint',period:36,offset:2,duration:4,fee:1800,response:'Arrange contracted backup capacity',description:'1.5 h modeled interruption and 88% speed ceiling; mitigation reduces interruption to 15 min and restores capacity.'},
 {id:'carrier',title:'Persistent carrier capacity shortage',period:24,offset:3,duration:5,fee:950,response:'Secure replacement transport capacity',description:'Two loading slots lost; interplant departures deferred. Mitigation restores dispatch capacity.'},
 {id:'quality',title:'Recurring process variation',period:45,offset:5,duration:3,fee:1250,response:'Fund specialist process assessment',description:'Modeled process variation increases reject rate by two percentage points. Specialist intervention reduces increase to half a percentage point; existing QA holds still apply.'}
]
export const incidentCatalog=catalog
const init=(g,plant)=>({version:1,enabled:true,plant,started:g.index,episodes:[],pending:[],orders:[]})
const valid=g=>g&&g.index<g.limit&&!g.elapsed
const mod=(n,m)=>((n%m)+m)%m
const spec=id=>catalog.find(x=>x.id===id)
const seasonal=g=>{const m=Number(stamp(g).slice(5,7));return m>=4&&m<=9?{label:'Construction peak',factor:1.4,qty:84}:m===12||m<=2?{label:'Winter slowdown',factor:.7,qty:42}:{label:'Shoulder season',factor:1,qty:60}}
const idOf=(plant,index,type)=>'EV-'+(plant?'S':'N')+'-'+type+'-'+String(index+1).padStart(6,'0')
function spawn(g){
 const s=g.disruptions;if(!s?.enabled||g.index>=g.limit)return
 const season=seasonal(g)
 for(const x of catalog){
  const phase=x.offset+s.plant*7
  // A cold-weather inbound incident lasts longer in winter, but retains its
  // original ID and start/end on subsequent shifts and across year boundaries.
  if(mod(g.index-phase,x.period)!==0||s.episodes.some(e=>e.type===x.id&&e.end>=g.index)||s.episodes.some(e=>e.id===idOf(s.plant,g.index,x.id)))continue
  const duration=x.duration+(x.id==='inbound'&&season.label==='Winter slowdown'?2:0)
  s.episodes.push({id:idOf(s.plant,g.index,x.id),type:x.id,start:g.index,end:g.index+duration-1,status:'Active',mitigated:null,observed:0,cost:0,delayHours:0,previous:s.episodes.filter(e=>e.type===x.id).at(-1)?.id??null})
 }
 // Deterministic seasonal incoming order, unique across plant and calendar.
 // Once accepted into the actual order ledger it can never be removed by
 // pausing this module. Existing order trace, invoicing and late charges apply.
 if(mod(g.index-s.plant*7,28)===0){
  const id=1700000000+g.index*2+s.plant
  if(!s.orders.some(x=>x.id===id)&&!g.mill.orders.some(o=>o.id===id)){
   const sku=(Math.floor(g.index/28)+s.plant)%pipe.length,qty=season.qty,price=Math.round(pipe[sku].price*(season.label==='Construction peak'?1.08:1))
   g.mill.orders.push({id,sku,qty,left:qty,price,release:g.mill.day,due:g.mill.day+5,ship:0,seasonalIndex:g.index})
   s.orders.push({id,sku,qty,price,index:g.index,season:season.label})
  }
 }
}
export function configureDisruptions(g,plant,enabled){
 if(!valid(g)||!!g.disruptions?.enabled===!!enabled)return false
 if(!enabled&&g.disruptions?.episodes.some(e=>e.status==='Active'))return false
 g.disruptions=g.disruptions?{...g.disruptions,enabled:!!enabled}:init(g,plant)
 if(enabled)spawn(g);return true
}
export function disruptionPlan(g){
 const s=g?.disruptions;if(!s?.enabled)return null
 const active=s.episodes.filter(e=>e.status==='Active'&&e.start<=g.index&&e.end>=g.index)
 const entries=active.map(e=>{const def=spec(e.type),pending=s.pending.includes(e.id)&&e.mitigated==null,mitigated=e.mitigated!=null||pending;return {id:e.id,type:e.type,title:def.title,start:e.start,end:e.end,previous:e.previous,mitigated,pending,fee:pending?def.fee:0}})
 const inbound=entries.find(e=>e.type==='inbound'),utility=entries.find(e=>e.type==='utility'),carrier=entries.find(e=>e.type==='carrier'),quality=entries.find(e=>e.type==='quality')
 return {version:1,index:g.index,season:seasonal(g),entries,inboundBlock:!!inbound&&!inbound.mitigated,inboundFactor:!inbound?1:inbound.mitigated?.75:0,carrierBlock:!!carrier&&!carrier.mitigated,slotReduction:carrier&&!carrier.mitigated?2:0,delay:utility?utility.mitigated?.25:1.5:0,paceCap:utility&&!utility.mitigated?.88:1,rejectAdd:quality?quality.mitigated?.005:.02:0,fee:entries.reduce((n,e)=>n+e.fee,0),newOrders:s.orders.filter(o=>o.index===g.index)}
}
export function scheduleMitigation(c,plant,id,otherCommitment=0){
 const g=c.mills[plant],s=g?.disruptions,e=disruptionPlan(g)?.entries.find(x=>x.id===id)
 if(!valid(g)||!e||e.mitigated||!actionAllowed(c,otherCommitment+disruptionPlan(g).fee+spec(e.type).fee))return false
 g.disruptions={...s,pending:[...s.pending,id]};return true
}
export function cancelMitigation(g,id){if(!valid(g)||!g.disruptions?.pending.includes(id))return false;g.disruptions={...g.disruptions,pending:g.disruptions.pending.filter(x=>x!==id)};return true}
export function closeDisruptions(g,row){
 if(!row.disruption||!g.disruptions)return
 const s=g.disruptions=structuredClone(g.disruptions)
 for(const e of row.disruption.entries){const x=s.episodes.find(v=>v.id===e.id);if(!x)throw Error('Disruption record missing');x.observed++;x.cost+=e.fee;if(e.type==='utility')x.delayHours+=row.disruption.appliedDelay
  if(e.pending){x.mitigated=g.index;x.end=Math.min(x.end,g.index+1)}
  if(g.index>=x.end){x.status='Closed';x.closed=g.index}
 }
 s.pending=[]
}
export function nextDisruptions(g){if(!g.disruptions?.enabled)return;g.disruptions=structuredClone(g.disruptions);spawn(g)}
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const money=v=>'$'+Number(v||0).toLocaleString('en-US',{maximumFractionDigits:0})
const table=(headers,rows)=>'<div class="studyTable"><table><thead><tr>'+headers.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
export function disruptionPanel(c,plant,row,locked,feedback=''){
 const g=c.mills[plant],s=g.disruptions,p=disruptionPlan(g),all=(s?.episodes||[]),history=(g.history||[]).filter(r=>r.disruption),closed=history.reduce((n,r)=>n+r.disruption.fee,0),overlaps=history.filter(r=>r.disruption.entries.length>1).length
 return '<details id="fyDisruptions" class="fyEnterprise fyStudies"><summary>Industrial disruptions &amp; seasonal demand'+(p?' · '+p.entries.length+' active':'')+'</summary><section class="fyEnterpriseBlock"><div class="studyHero"><div><small>OPERATIONAL RESILIENCE / MULTI-SHIFT EVENTS</small><h3>'+esc(names[plant])+' · Disruption control centre</h3><p>Independent modeled episodes can overlap, continue for several shifts and recur. Mitigation costs post once at actual shift close. Existing plant restrictions remain independent.</p></div></div>'+(feedback?'<p role="status">'+esc(feedback)+'</p>':'')+'<button id="fyToggleDisruptions" '+(locked||!valid(g)||p?.entries.length?'disabled':'')+'>'+(p?'Pause new scenarios':'Activate concurrent disruptions')+'</button><div class="studyCards"><article><small>SEASON</small><b>'+esc(seasonal(g).label)+'</b><span>Additional actual orders use modeled seasonal volume</span></article><article><small>ACTIVE EVENTS</small><b>'+(p?.entries.length||0)+'</b><span>'+overlaps+' closed overlapping shifts</span></article><article><small>POSTED MITIGATION</small><b>'+money(closed)+'</b><span>Actual recorded event expenses</span></article></div></section>'+
 '<section class="fyEnterpriseBlock"><h3>Active incidents &amp; decisions</h3>'+(p?.entries.length?p.entries.map(e=>{const x=spec(e.type);return '<article class="workforceRecord"><div><b>'+esc(x.title)+' · '+esc(e.id)+'</b><p>'+esc(x.description)+'</p><small>Opened shift '+(e.start+1)+' · planned through '+(e.end+1)+(e.previous?' · recurrence from '+esc(e.previous):'')+'</small><p>'+(e.pending?'Scheduled mitigation · '+money(e.fee):e.mitigated?'Mitigation active':esc(x.response)+' · '+money(x.fee))+'</p></div>'+(e.pending?'<button data-disruption-cancel="'+esc(e.id)+'" '+(locked?'disabled':'')+'>Cancel</button>':e.mitigated?'':'<button data-disruption-mitigate="'+esc(e.id)+'" '+(locked?'disabled':'')+'>Authorize response</button>')+'</article>'}).join(''):'<p>No active concurrent episodes.</p>')+(row?.disruption?'<p>Current combined forecast: '+row.good.toFixed(1)+' prime t · '+row.received.toFixed(1)+' received t · '+row.slots+' loading slots · '+row.disruption.appliedDelay.toFixed(2)+' h incremental interruption · '+money(row.disruption.fee)+' scheduled response spend.</p>':'')+'</section>'+
 '<section class="fyEnterpriseBlock"><h3>Seasonal order intake · actual open and historical orders</h3><p>Additional orders enter the same order ledger, MRP, dispatch, trace and financial statements. They remain due even across campaign cycles.</p>'+table(['Order','Booked shift','Season','SKU','Order t','Unit price'],(s?.orders||[]).slice(-18).reverse().map(o=>[o.id,o.index+1,o.season,pipe[o.sku].name,o.qty,money(o.price)]))+'</section>'+
 '<section class="fyEnterpriseBlock"><h3>Incident history &amp; recurrence</h3>'+table(['Incident','Opened / planned end','Status','Previous episode','Observed shifts','Cost','Delay h'],all.slice(-25).reverse().map(e=>[e.id,(e.start+1)+' / '+(e.end+1),e.status,e.previous||'—',e.observed,money(e.cost),e.delayHours.toFixed(2)]))+'<button id="fyDisruptionsCSV">Export disruption and demand history</button></section>'+
 '<section class="fyEnterpriseBlock"><h3>Corporate resilience</h3>'+table(['Plant','Event episodes','Recurring episodes','Overlap shifts','Seasonal orders','Response spend'],c.mills.map((g,i)=>[names[i],g.disruptions?.episodes.length||0,g.disruptions?.episodes.filter(x=>x.previous).length||0,g.history.filter(r=>r.disruption?.entries.length>1).length,g.disruptions?.orders.length||0,money(g.history.reduce((n,r)=>n+(r.disruption?.fee||0),0))]))+'</section></details>'
}
export function disruptionCSV(g){const rows=[['Type','ID','Open shift','Close / due','Outcome / season','Previous','Actual fee / qty','Delay h']];for(const e of g.disruptions?.episodes||[])rows.push(['Episode',e.id,e.start+1,e.closed!=null?e.closed+1:'',e.status,e.previous,e.cost,e.delayHours]);for(const o of g.disruptions?.orders||[])rows.push(['Seasonal order',o.id,o.index+1,'',o.season,'',o.qty,'']);return rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')}
