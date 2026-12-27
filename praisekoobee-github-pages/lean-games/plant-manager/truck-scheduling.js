// Fictional whole-order carrier appointments. The trailer count and dock-hour model
// are training assumptions, not equipment loading/load securement instructions.
// No order is invoiced, transported or charged until the canonical dispatch loop
// posts a complete order; the module never creates additional finished tonnage.
import {actionAllowed} from './executive.js'
import {names} from './career.js'
const EPS=1e-6,open=x=>x.status==='Booked',sum=(a,f)=>a.reduce((n,x)=>n+f(x),0)
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const money=n=>'$'+Number(n||0).toLocaleString('en-US',{maximumFractionDigits:0}),tons=n=>Number(n||0).toFixed(1)+' t'
const unit={capacity:26,serviceHours:.5,baseFee:180,trailerFee:55},docks=['Dock A','Dock B'],maxOpen=24
const valid=g=>g&&g.index<g.limit&&!g.elapsed
const when=(g,i)=>new Date(Date.parse(g.start+'-01T00:00Z')+Math.floor(i/2)*86400000).toISOString().slice(0,10)+' · '+(i%2?'Night':'Day')
const hh=(index,h)=>{const minutes=((index%2?1140:420)+Math.round(h*60))%1440;return String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')}
export const convoyQuote=qty=>{const trailers=Math.ceil(Math.max(0,qty-EPS)/unit.capacity);return {trailers,dockHours:trailers*unit.serviceHours,fee:unit.baseFee+trailers*unit.trailerFee}}
export function configurableOrders(g){const booked=new Set((g.outbound?.appointments||[]).filter(open).map(a=>a.order));return g.mill.orders.filter(o=>!o.ship&&o.release<=g.mill.day+14&&!booked.has(o.id)&&o.qty>EPS&&convoyQuote(o.qty).dockHours<=docks.length*12).sort((a,b)=>a.due-b.due||a.id-b.id)}
export function setOutbound(g,enabled){
 if(!valid(g)||!!g.outbound?.enabled===!!enabled||!enabled&&g.outbound.appointments.some(open))return false
 g.outbound=g.outbound?{...g.outbound,enabled:!!enabled}:{version:1,enabled:true,next:1,appointments:[],availableDocks:2}
 return true
}
export function configureDocks(g,count){
 if(!valid(g)||!g.outbound?.enabled||![1,2].includes(count))return false
 g.outbound={...g.outbound,availableDocks:count};return true
}
export function outboundCommitted(g,index=g.index){return sum((g.outbound?.appointments||[]).filter(a=>open(a)&&a.target<=index),a=>a.fee)}
export function bookOutbound(c,plant,order,offset,otherCommitment=0){
 const g=c.mills[plant],l=g?.outbound
 if(!valid(g)||!l?.enabled||!Number.isInteger(offset)||offset<0||offset>14||g.index+offset>=g.limit||l.appointments.filter(open).length>=maxOpen)return false
 const o=configurableOrders(g).find(o=>o.id===order);if(!o)return false
 const q=convoyQuote(o.qty),target=g.index+offset,prior=l.appointments.filter(a=>open(a)&&a.target<=target)
 // Only reservations approved under the current delegated limit are accepted.
 // A future rebooking carries the original approved modeled fee, no duplicate cost.
 if(!actionAllowed(c,Math.max(0,otherCommitment)+sum(prior,a=>a.fee)+q.fee))return false
 // Reserve finite nominal dock capacity on the requested appointment shift.
 const plannedHours=sum(l.appointments.filter(a=>open(a)&&a.target===target),a=>a.dockHours)
 if(plannedHours+q.dockHours>l.availableDocks*12+EPS)return false
 const a={id:'OUT-'+String(l.next).padStart(6,'0'),order:o.id,qty:o.qty,booked:g.index,target,status:'Booked',...q,attempts:0}
 g.outbound={...l,next:l.next+1,appointments:[...l.appointments,a]};return true
}
export function cancelOutbound(g,id){
 if(!valid(g)||!g.outbound?.enabled||!g.outbound.appointments.some(a=>a.id===id&&open(a)))return false
 g.outbound={...g.outbound,appointments:g.outbound.appointments.map(a=>a.id===id?{...a,status:'Cancelled',closed:g.index}:a)};return true
}
export function outboundPlan(g){
 const l=g.outbound;if(!l?.enabled)return null
 const ready=g.mill.orders.filter(o=>!o.ship&&o.left<=EPS&&(!g.finishing?.enabled||(g.finishing.entries.find(x=>x.order===o.id)?.packed||0)+EPS>=o.qty)).map(o=>o.id)
 return {version:1,index:g.index,availableDocks:l.availableDocks,appointments:l.appointments.filter(a=>open(a)&&a.target<=g.index).map(a=>({...a})),openingReady:ready}
}
// The normal row slots remain the number of available carrier *convoys*, after
// quality, staffing, HSE, weather and event constraints. Each convoy has as many
// illustrative trailers as necessary, and consumes measured dock hours. Actual
// dispatch eligibility comes from the existing canonical QA/finishing filters.
export function allocateOutbound(plan,row,eligible,orders){
 if(!plan)return null
 const start=row.safety?Math.min(12,(row.stopAt||2)+row.safety):0
 const capacity=docks.slice(0,plan.availableDocks).map(name=>({name,start,hours:12-start,used:0})),movements=[],outcomes=[],selected=[]
 const actualEligible=new Set(eligible.map(o=>o.id)),openReady=new Set(plan.openingReady)
 const ready=order=>orders.find(o=>o.id===order&&!o.ship)
 const candidates=[...plan.appointments].sort((a,b)=>a.target-b.target||(ready(a.order)?.due??Infinity)-(ready(b.order)?.due??Infinity)||a.booked-b.booked||a.id.localeCompare(b.id))
 for(const a of candidates){
  const o=ready(a.order);let reason=''
  if(!o||Math.abs(a.qty-o.qty)>EPS){outcomes.push({id:a.id,order:a.order,status:'Order unavailable',reason:'Order reassigned or no longer open',fee:0});continue}
  if(!openReady.has(a.order))reason='Rolling or packing was incomplete at opening'
  else if(!actualEligible.has(a.order))reason='Quality, inspection or finishing release pending'
  else if(selected.length>=row.slots)reason='Carrier convoy slots unavailable'
  else if(sum(capacity,x=>Math.floor((x.hours-x.used+EPS)/unit.serviceHours))<a.trailers)reason='Available loading dock hours exhausted'
  if(reason){outcomes.push({id:a.id,order:a.order,status:'Deferred',reason,fee:0});continue}
  let remaining=a.trailers
  for(const dock of capacity){
   if(!remaining)break
   const count=Math.min(remaining,Math.floor((dock.hours-dock.used+EPS)/unit.serviceHours))
   if(!count)continue
   const from=dock.start+dock.used,to=from+count*unit.serviceHours
   dock.used+=count*unit.serviceHours;remaining-=count
   movements.push({id:a.id,order:a.order,dock:dock.name,trailers:count,from,to})
  }
  if(remaining)throw Error('Outbound dock capacity overbooked')
  selected.push(a.order);outcomes.push({id:a.id,order:a.order,status:'Dispatched',reason:'All modeled convoy loading slots available',qty:o.qty,trailers:a.trailers,fee:a.fee})
 }
 const fee=sum(outcomes,x=>x.fee)
 const unbooked=eligible.filter(o=>!plan.appointments.some(a=>a.order===o.id))
 return {version:1,index:plan.index,availableDocks:plan.availableDocks,capacity,selected,outcomes,movements,trailers:sum(movements,m=>m.trailers),fee,shipped:sum(outcomes,o=>o.qty||0),unbookedCount:unbooked.length,unbooked:unbooked.slice(0,30).map(o=>o.id)}
}
export function closeOutbound(g,row){
 if(!g.outbound?.enabled||!row.outbound)return
 const p=row.outbound
 if(p.index!==g.index||Math.abs(p.shipped-row.shipped)>EPS)throw Error('Outbound appointment and canonical dispatch do not reconcile')
 const updates=new Map(p.outcomes.map(o=>[o.id,o]))
 g.outbound={...g.outbound,appointments:g.outbound.appointments.map(a=>{
  const u=updates.get(a.id);if(!u||!open(a))return a
  return {...a,attempts:a.attempts+1,lastReason:u.reason,...(u.status==='Deferred'?{lastAttempt:g.index}:{status:u.status,closed:g.index,charged:u.fee})}
 })}
}
const table=(head,rows,empty)=>'<div class="scroll" tabindex="0"><table><thead><tr>'+head.map(t=>'<th scope="col">'+esc(t)+'</th>').join('')+'</tr></thead><tbody>'+(rows.length?rows.map(row=>'<tr>'+row.map(v=>'<td>'+(v&&typeof v==='object'?v.html:esc(v))+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+head.length+'">'+esc(empty)+'</td></tr>')+'</tbody></table></div>'
export function outboundPanel(c,plant,row,locked,feedback=''){
 const g=c.mills[plant],l=g.outbound,p=row?.outbound,available=valid(g)&&!locked,enabled=l?.enabled,booked=(l?.appointments||[]).filter(open),orders=configurableOrders(g)
 const active=enabled&&available,disabled=active?'':' disabled',card=(a,b,d)=>'<article><small>'+esc(a)+'</small><b>'+esc(b)+'</b><span>'+esc(d)+'</span></article>'
 const options=(a,f)=>a.map(f).join('')
 const hist=(g.history||[]).filter(r=>r.outbound).slice(-15).reverse()
 return '<details id="fyOutbound" class="fyEnterprise fyStudies"><summary>Loading docks &amp; truck appointments'+(enabled?' · managed':'')+'</summary><section class="fyEnterpriseBlock"><div class="studyHero"><div><small>PHYSICAL LOGISTICS / CUSTOMER DISPATCH</small><h3>'+esc(names[plant])+' · Outbound control</h3><p>Schedule customer orders on plant-specific modeled dock capacity. Each indivisible customer order travels in a convoy of illustrative 26 t trailer units. All figures are fictional training assumptions.</p></div></div>'+
 (feedback?'<p role="status" class="note">'+esc(feedback)+'</p>':'')+'<button id="fyOutboundToggle" '+(available?'':'disabled')+'>'+(enabled?'Return to standard dispatch':'Activate managed truck scheduling')+'</button><p>Managed mode dispatches only orders with an eligible appointment, already completely rolled and packed at the start of the shift, and released by the existing QA and safety conditions. A late, unready or restricted load carries forward without a charge until actual dispatch; the customer invoice posts only then. Interplant coil and spare transfers retain their separate carrier and handling model. Resolve/cancel open appointments before switching this mode off.</p><div class="studyCards">'+card('OPEN APPOINTMENTS',booked.length,'Plant-specific, shared shift dates')+card('DOCK HOURS THIS SHIFT',(l?.availableDocks??2)*12+' h','Half-hour per simulated trailer')+card('PLANNED CUSTOMER DISPATCH',tons(p?.shipped), (p?.trailers||0)+' simulated trailers · '+money(p?.fee)+' projected outbound freight')+'</div></section>'+
 '<section class="fyEnterpriseBlock"><h3>Book load slots</h3><div class="row"><label>Dock availability <select id="fyOutboundDock"'+disabled+'><option value="2" '+((l?.availableDocks??2)===2?'selected':'')+'>2 docks</option><option value="1" '+(l?.availableDocks===1?'selected':'')+'>1 dock in service</option></select></label><button id="fyOutboundApply"'+disabled+'>Set available docks</button></div><div class="row"><label>Customer order <select id="fyOutboundOrder"'+disabled+(!orders.length?' disabled':'')+'>'+options(orders,o=>'<option value="'+o.id+'">#'+o.id+' · '+tons(o.qty)+' · '+(o.left>EPS?'rolling':'rolled')+' · due '+when(g,Math.max(0,g.index+o.due-g.mill.day))+' · '+convoyQuote(o.qty).trailers+' trailers · '+money(convoyQuote(o.qty).fee)+'</option>')+'</select></label><label>Shared shift <select id="fyOutboundOffset"'+disabled+'>'+options(Array.from({length:Math.min(15,Math.max(0,g.limit-g.index))},(_,i)=>i),i=>'<option value="'+i+'">'+esc(when(g,g.index+i)+(i===0?' (current)':''))+'</option>')+'</select></label><button id="fyOutboundBook"'+disabled+(!orders.length?' disabled':'')+'>Reserve convoy appointment</button></div><p>Working capacity is also limited by the current carrier convoy slots selected in the Operations plan, qualified coverage and restrictions. Loading is conservatively deferred until a modeled safety exercise has cleared. Reservations for the same requested shift cannot exceed nominal dock capacity. Actual costs are '+money(unit.baseFee)+' per convoy plus '+money(unit.trailerFee)+' per trailer; authorized at booking, posted only at departure.</p>'+
 table(['Appointment','Order','Quantity','Booked shift','Trailers / dock h','Reserved freight','Last outcome','Action'],booked.map(a=>[a.id,'#'+a.order,tons(a.qty),when(g,a.target),a.trailers+' / '+a.dockHours,money(a.fee),a.lastReason||'Awaiting shift',{html:active?'<button data-outboundcancel="'+esc(a.id)+'">Cancel appointment</button>':'—'}]),'No open appointments.')+'</section>'+
 '<section class="fyEnterpriseBlock"><h3>Current shift dock schedule · forecast</h3>'+table(['Dock','Modeled available h','Assigned h','Remaining h'],(p?.capacity||[]).map(d=>[d.name,d.hours,d.used,d.hours-d.used]),'Enable managed scheduling to plan current dock capacity.')+
 table(['Appointment','Order','Dock','Loading window','Trailer units'],(p?.movements||[]).map(m=>[m.id,'#'+m.order,m.dock,hh(g.index,m.from)+'–'+hh(g.index,m.to),m.trailers]),'No convoy loading scheduled.')+
 table(['Appointment','Order','Forecast disposition','Reason','Freight'],(p?.outcomes||[]).map(a=>[a.id,'#'+a.order,a.status,a.reason,money(a.fee)]),'No appointments due this shift.')+(p?.unbooked?.length?'<p class="note">Ready orders without a due appointment ('+p.unbookedCount+'): '+esc(p.unbooked.map(n=>'#'+n).join(', '))+(p.unbookedCount>p.unbooked.length?' …':'')+'</p>':'')+'</section>'+
 '<section class="fyEnterpriseBlock"><h3>Closed convoy register · actual</h3>'+table(['Appointment','Customer order','Quantity','Original requested shift','Closed shift','Status','Attempts','Actual freight'],(l?.appointments||[]).filter(a=>!open(a)).slice(-35).reverse().map(a=>[a.id,'#'+a.order,tons(a.qty),when(g,a.target),when(g,a.closed),a.status,a.attempts,money(a.charged)]),'No completed appointments.')+
 table(['Actual shift','Departed tons','Trailers','Dock utilization','Outbound freight','Deferrals'],hist.map(r=>[r.date+' '+r.shift,tons(r.outbound.shipped),r.outbound.trailers,(100*sum(r.outbound.capacity,d=>d.used)/Math.max(1,sum(r.outbound.capacity,d=>d.hours))).toFixed(0)+'%',money(r.outbound.fee),r.outbound.outcomes.filter(a=>a.status==='Deferred').length]),'Actual shift performance appears when the shared shift closes.')+'<button id="fyOutboundCSV">Export actual outbound appointment &amp; dock movements CSV</button></section></details>'
}
export function outboundCSV(g){
 const rows=[['Date','Shift','Appointment','Order','Outcome','Reason','Order t','Trailer units','Actual outbound freight USD','Dock allocation']]
 for(const r of g.history||[])for(const a of r.outbound?.outcomes||[])rows.push([r.date,r.shift,a.id,a.order,a.status,a.reason,a.qty||0,a.trailers||0,a.fee,(r.outbound.movements||[]).filter(x=>x.id===a.id).map(x=>x.dock+' '+hh(r.outbound.index,x.from)+'–'+hh(r.outbound.index,x.to)+' ('+x.trailers+')').join('; ')])
 return rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')
}

// Read-only rendering aid: the inventory moves only when all trailer loading
// appointments for that customer order have ended; invoices still post at close.
export function outboundVisual(row,elapsed){
 const p=row?.outbound;if(!p)return null
 const active=p.movements.filter(m=>elapsed>=m.from&&elapsed<m.to)
 let shipped=0
 for(const o of p.outcomes){if(o.status==='Dispatched'&&p.movements.filter(m=>m.id===o.id).every(m=>m.to<=elapsed))shipped+=o.qty}
 return {active,shipping:active.length>0,shipped}
}
