// Fictional process-control training model. No real PLC programs, safety
// thresholds, hardware bypasses or machine restart procedures are represented.
import {actionAllowed} from './executive.js'
import {names} from './career.js'
import {machines} from './engine.js'
const valid=g=>g&&g.index<g.limit&&!g.elapsed
const fees={core:180,power:150,inspection:220}
const descriptions={core:'Core equipment corrective repair',power:'Utility interruption',inspection:'Inspection equipment fault'}
const scopeOf=type=>type==='inspection'?'dispatch':'rolling'
const state=g=>g.interlocks
const init=g=>({version:1,enabled:true,started:g.index,next:1,trips:[],pending:[]})
const active=s=>(s?.trips||[]).filter(x=>x.status==='Latched')
export function configureInterlocks(g,enabled){
 if(!valid(g)||!!state(g)?.enabled===!!enabled||(!enabled&&active(state(g)).length))return false
 g.interlocks=state(g)?{...state(g),enabled:!!enabled}:init(g);return true
}
export function acknowledgeTrip(g,id){
 const s=state(g),x=active(s).find(t=>t.id===id);if(!valid(g)||!s?.enabled||!x||x.ack!=null)return false
 g.interlocks={...s,trips:s.trips.map(t=>t.id===id?{...t,ack:g.index}:t)};return true
}
export function requestVerification(c,plant,id,otherCommitment=0){
 const g=c.mills[plant],s=state(g),x=active(s).find(t=>t.id===id)
 if(!valid(g)||!s?.enabled||!x||x.ack==null||s.pending.includes(id)||!actionAllowed(c,otherCommitment+fees[x.type]+s.pending.reduce((n,v)=>n+(fees[active(s).find(t=>t.id===v)?.type]||0),0)))return false
 g.interlocks={...s,pending:[...s.pending,id]};return true
}
export function cancelVerificationRequest(g,id){
 const s=state(g);if(!valid(g)||!s?.pending.includes(id))return false
 g.interlocks={...s,pending:s.pending.filter(x=>x!==id)};return true
}
export function interlockPlan(g){
 const s=state(g);if(!s?.enabled)return null
 return {version:1,index:g.index,trips:active(s).map(t=>({...t})),pending:s.pending.slice()}
}
// Pure opening forecast after actual modeled auxiliary conditions are known.
// No bypass: acknowledgment never equals clearance, and independent holds
// always remain in force. A booked check is only paid when actually performed.
export function evaluatePermissives(plan,s,context){
 if(!plan)return null
 const crew=context.workforce,hse=context.hse,aux=context.auxiliary
 const safety=!hse?.lineHold&&!hse?.siteHold&&(!crew||!!crew.coverage.safety&&!!crew.coverage.supervisor)
 const maintenance=!crew||crew.maintenance>0&&!crew.maintenanceHold
 const quality=!s.inspectionHold&&!aux?.inspectHold&&(!crew||crew.qualityAvailable)
 const power=(s.event!==7||s.eventResponse)&&!(context.disruption?.delay>1)&&!aux?.entries?.some(x=>x.id==='power'&&x.failed)
 const checks=[],held=[]
 for(const x of plan.trips){
  const booked=plan.pending.includes(x.id),ready=safety&&(x.type==='inspection'?quality&&maintenance:x.type==='power'?power&&maintenance:maintenance)&&!!x.evidence
  if(booked&&x.ack!=null&&ready){checks.push({id:x.id,type:x.type,status:'Verified release',fee:fees[x.type],reference:x.evidence})}
  else{held.push(x);if(booked)checks.push({id:x.id,type:x.type,status:'Deferred',fee:0,reason:!safety?'Safety or supervisory permission unavailable':!maintenance?'Qualified maintenance coverage unavailable':!quality&&x.type==='inspection'?'Inspection prerequisite unavailable':!power&&x.type==='power'?'Electrical supply constraint persists':'Recorded corrective evidence missing'})}
 }
 return {version:1,index:plan.index,checks,held,rollingHold:held.some(x=>x.scope==='rolling'),dispatchHold:held.some(x=>x.scope==='dispatch'),fee:checks.reduce((a,x)=>a+x.fee,0),matrix:[{name:'Managed safety and supervision',ready:safety},{name:'Maintenance coverage',ready:maintenance},{name:'Utility availability',ready:power},{name:'Inspection equipment and qualified crew',ready:quality},{name:'Rolling trip recovery',ready:!held.some(x=>x.scope==='rolling')},{name:'Dispatch trip recovery',ready:!held.some(x=>x.scope==='dispatch')}]}
}
export function closeInterlocks(g,r){
 const p=r.interlocks;if(!state(g)?.enabled||!p)return
 const s=g.interlocks=structuredClone(state(g)),cleared=new Set(p.checks.filter(x=>x.status==='Verified release').map(x=>x.id))
 for(const t of s.trips)if(cleared.has(t.id)){t.status='Verified release';t.closed=g.index;t.verificationCost=fees[t.type]}
 s.pending=s.pending.filter(x=>!cleared.has(x));p.newTrips=[]
 const trigger=(type,asset,evidence)=>{
  const prior=s.trips.find(t=>t.status==='Latched'&&t.type===type&&t.asset===asset)
  if(prior){prior.lastFault=g.index;prior.evidence=evidence;prior.ack=null;s.pending=s.pending.filter(id=>id!==prior.id);return}
  const t={id:'TRIP-'+String(s.next++).padStart(5,'0'),type,asset,scope:scopeOf(type),opened:g.index,lastFault:g.index,evidence,ack:null,status:'Latched',previous:s.trips.filter(x=>x.type===type&&x.asset===asset).at(-1)?.id??null}
  s.trips.push(t);p.newTrips.push({...t});r.events.push(t.id+' · restart verification required next shift')
 }
 if(r.failures){const w=r.workOrders?.find(x=>x.id?.startsWith('CM-'));if(w)trigger('core',machines[w.asset]||'Core equipment',w.id+' · modeled corrective work posted')}
 if(r.incident===7)trigger('power','Electrical supply','Recorded utility interruption and restart activity · shift '+(g.index+1))
 for(const e of r.auxiliary?.entries||[])if(e.failed&&['ut','hydro'].includes(e.id)){const w=r.auxiliary.work.find(x=>x.asset===e.id&&x.type==='CM');if(w)trigger('inspection',e.id==='ut'?'Ultrasonic inspection':'Hydrostatic test',w.id+' · modeled corrective work posted')}
}
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const money=v=>'$'+Number(v||0).toLocaleString('en-US',{maximumFractionDigits:0})
const table=(head,rows)=>'<div class="scroll studyTable"><table><thead><tr>'+head.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
export function interlockPanel(c,plant,r,locked,feedback=''){
 const g=c.mills[plant],s=state(g),p=r?.interlocks,disabled=locked||!valid(g),held=active(s),history=g.history.filter(r=>r.interlocks)
 return '<details id="fyInterlocks" class="fyEnterprise fyStudies"><summary>Process permissives &amp; interlock recovery'+(s?.enabled?' · '+held.length+' latched':'')+'</summary><section class="fyEnterpriseBlock"><div class="studyHero"><div><small>PROCESS CONTROL / VERIFIED RESTART</small><h3>'+esc(names[plant])+' · Simulated permissive matrix</h3><p>Actual modeled faults create persistent training trips. Acknowledge the trip, then schedule a recorded functional verification; it cannot release an independent safety, maintenance, or inspection restriction. This is not real PLC or machine-safety logic.</p></div></div>'+(feedback?'<p role="status">'+esc(feedback)+'</p>':'')+'<div class="studyCards"><article><small>ROLLING PERMISSION</small><b>'+(p?.rollingHold?'HELD':s?.enabled?'No latched rolling hold':'Standard')+'</b><span>Independent safety and workforce rules still apply.</span></article><article><small>DISPATCH PERMISSION</small><b>'+(p?.dispatchHold?'HELD':s?.enabled?'No latched dispatch hold':'Standard')+'</b><span>Independent lot QA and carrier restrictions still apply.</span></article><article><small>RECOVERY CHECK COST</small><b>'+money(history.reduce((n,r)=>n+r.interlocks.fee,0))+'</b><span>Actual completed verification expense</span></article></div><button id="fyInterlockToggle" '+(disabled||held.length?'disabled':'')+'>'+(s?.enabled?'Pause new managed trips':'Enable managed interlock training')+'</button></section>'+
 '<section class="fyEnterpriseBlock"><h3>Opening permission indications</h3>'+table(['Prerequisite','Forecast status'],(p?.matrix||[]).map(x=>[x.name,x.ready?'Available':'Not available']))+'<p>These indicators come from the recorded simulation model. An unavailable condition cannot be overridden here.</p></section>'+
 '<section class="fyEnterpriseBlock"><h3>Latched alarms and verification requests</h3>'+(held.length?held.map(t=>{const v=p?.checks.find(x=>x.id===t.id);return '<article class="workforceRecord"><div><b>'+esc(t.id+' · '+descriptions[t.type]+' · '+t.asset)+'</b><p>'+esc(t.evidence)+'</p><small>'+esc(t.scope)+' held · opened shift '+(t.opened+1)+(t.previous?' · recurrence '+esc(t.previous):'')+'</small><p>'+esc(v?v.status+(v.reason?' · '+v.reason:' · '+money(v.fee)):t.ack!=null?'Acknowledged · verification required':'Not acknowledged')+'</p></div><div>'+(t.ack==null?'<button data-trip-ack="'+esc(t.id)+'" '+(disabled?'disabled':'')+'>Acknowledge</button>':s.pending.includes(t.id)?'<button data-trip-cancel="'+esc(t.id)+'" '+(disabled?'disabled':'')+'>Cancel verification</button>':'<button data-trip-verify="'+esc(t.id)+'" '+(disabled?'disabled':'')+'>Schedule verification · '+money(fees[t.type])+'</button>')+'</div></article>'}).join(''):'<p>No latched training trips.</p>')+'</section>'+
 '<section class="fyEnterpriseBlock"><h3>Actual recovery register</h3>'+table(['Trip','Scope','Evidence','Opened shift','Status','Closed shift','Actual cost'],(s?.trips||[]).slice(-30).reverse().map(t=>[t.id,t.scope,t.evidence,t.opened+1,t.status,t.closed==null?'—':t.closed+1,money(t.verificationCost)]))+'<button id="fyInterlockCSV">Export interlock register</button></section></details>'
}
export function interlockCSV(g){const rows=[['Trip','Type','Asset','Scope','Opened','Acknowledged','Closed','Evidence','Actual verification cost']];for(const t of state(g)?.trips||[])rows.push([t.id,t.type,t.asset,t.scope,t.opened+1,t.ack==null?'':t.ack+1,t.closed==null?'':t.closed+1,t.evidence,t.verificationCost||0]);return rows.map(r=>r.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(',')).join('\r\n')}
