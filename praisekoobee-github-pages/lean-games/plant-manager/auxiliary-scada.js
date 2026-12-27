// Independent *fictional* auxiliary equipment state and telemetry. Values and
// limits are simulation parameters, not measured industrial readings,
// engineering setpoints, safety permissives or instructions for real machinery.
import {stamp} from './campaign.js'
import {names} from './career.js'
const clamp=(v,a=0,b=100)=>Math.max(a,Math.min(b,v)),sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),money=v=>Number(v||0).toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}),n=(v,d=1)=>Number.isFinite(v)?Number(v.toFixed(d)).toLocaleString('en-US'):'—',esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const profiles=[
 ['slitter','Slitting line','slit',4.8,95,0,1.5,1800,'slit',.45],
 ['uncoiler','Uncoiler','run',3.8,65,4500,1.25,1550,'delay',1.25],
 ['joiner','Coil-end joiner','run',3.5,55,0,1,1250,'delay',1],
 ['accumulator','Strip accumulator','run',3.7,70,0,1,1550,'delay',1],
 ['annealer','Seam annealer','run',4.6,180,0,1.5,2450,'pace',.87],
 ['cooling','Cooling circulation','run',3.6,110,280,1.25,1900,'pace',.84],
 ['sizing','Sizing stands','run',3.8,100,0,1,1600,'delay',1],
 ['straightener','Straightener','run',3.3,80,0,1,1400,'delay',1],
 ['ut','Ultrasonic inspection','inspect',2.9,30,0,1,1500,'inspect',1],
 ['hydro','Hydrostatic testing','inspect',3.4,85,6500,1.5,2200,'inspect',1],
 ['runout','Runout conveyor','dispatch',3.7,50,0,1,1100,'slots',1],
 ['bundler','Bundling station','dispatch',3.6,45,0,1,1200,'slots',1],
 ['compressor','Compressed air','run',3.5,120,700,1.25,2100,'pace',.86],
 ['power','Electrical substation','run',2.8,300,0,1.5,2750,'delay',1.5]
]
export const auxiliaryAssets=profiles.map(([id,name,driver,rate,amps,pressure,repair,cost,effect,value])=>({id,name,driver,rate,amps,pressure,repair,cost,effect,value}))
export const auxiliaryFor=id=>auxiliaryAssets.find(x=>x.id===id)
const isLine=a=>['delay','pace'].includes(a.effect)
export function configureAuxiliary(g,plant,enabled,autoService){
 if(g.elapsed||g.index>=g.limit||(!enabled&&g.auxiliary?.pending))return false
 if(!g.auxiliary){g.auxiliary={version:1,plant,started:g.index,wear:Object.fromEntries(auxiliaryAssets.map((a,i)=>[a.id,24+(i*7+plant*13)%36])),pending:null,alarms:{},next:1}}
 g.auxiliary={...g.auxiliary,enabled:!!enabled,autoService:!!autoService};return true
}
export function queueAuxService(g,id){
 if(!g.auxiliary?.enabled||g.auxiliary.pending||g.elapsed||g.index>=g.limit||!auxiliaryFor(id))return false
 g.auxiliary={...g.auxiliary,pending:{id:'AUX-PM-'+String(g.auxiliary.next).padStart(5,'0'),asset:id,requested:g.index},next:g.auxiliary.next+1};return true
}
export function cancelAuxService(g){if(!g.auxiliary?.pending||g.elapsed||g.index>=g.limit)return false;g.auxiliary={...g.auxiliary,pending:null};return true}
function duty(a,r){
 if(a.driver==='slit')return clamp(((r.flow?.active?r.flow.stagedT:r.gross)||0)/320,0,1)
 if(a.driver==='inspect'&&r.finishing)return clamp((r.finishing.stages.find(s=>s.id==='verified')?.processed||0)/220,0,1)
 if(a.driver==='dispatch'&&r.finishing&&['runout','bundler'].includes(a.id))return clamp((r.finishing.stages.find(s=>s.id==='packed')?.processed||0)/240,0,1)
 if(a.driver==='inspect')return r.workforce?.qualityAvailable===false||r.inspectionHold||r.hse?.siteHold?0:clamp(Math.max((r.run||0)/12,(r.shipped||0)/320),0,1)
 if(a.driver==='dispatch')return clamp(Math.max((r.good||0)/320,(r.shipped||0)/320),0,1)
 return clamp((r.run||0)/12,0,1)
}
function telemetry(a,wear,load,failed=false){
 const current=a.amps*load*(.65+.35*load)*(1+wear*.004)
 const pressure=a.pressure?Math.max(0,a.pressure*(.96-.002*wear)*Math.min(1,load*1.8)) : null
 return {current:Math.round(current*10)/10,pressure:pressure==null?null:Math.round(pressure*10)/10,temp:Math.round((load?30+load*18+wear*.36:23)*10)/10,vibration:Math.round((load?(.38+wear*.045)*load:0)*100)/100,load}
}
// Opening hypothetical demand comes from the existing deterministic shift
// projection. Separate rolls are persisted once per shift; render changes may
// change duty but never reroll a fault. No dependency on real sensor data.
export function auxiliaryPlan(g,base,context,random=Math.random){
 const state=g.auxiliary;if(!state?.enabled)return null
 if(!g.auxRolls)g.auxRolls=Object.fromEntries(auxiliaryAssets.map(a=>[a.id,random()]))
 const serviceReady=!context.hse?.siteHold&&!(context.workforce&&(context.workforce.maintenance===0||context.workforce.maintenanceHold))&&base.pm<=0
 const automatic=state.autoService?auxiliaryAssets.filter(a=>state.wear[a.id]>=80).sort((a,b)=>state.wear[b.id]-state.wear[a.id]||a.id.localeCompare(b.id))[0]:null
 const request=state.pending||automatic&&{id:'AUX-AUTO-'+(g.index+1)+'-'+automatic.id,asset:automatic.id,requested:g.index,automatic:true}
 const service=request&&serviceReady?request:null
 const entries=[],work=[];let slitFactor=1,slotReduction=0,inspectHold=false,paceCap=1,delay=0
 for(const a of auxiliaryAssets){
  const opening=state.wear[a.id],plannedDuty=duty(a,base)
  let wear=opening,serviced=false,failed=false
  if(service?.asset===a.id){const duration=.5,cost=Math.round(a.cost*.5);wear=8;serviced=true;work.push({asset:a.id,id:service.id,type:'PM',duration,cost,openingWear:opening});if(isLine(a))delay+=duration}
  const risk=clamp((wear-55)/45,0,1)*.38*plannedDuty
  if(plannedDuty>0&&g.auxRolls[a.id]<risk){
   failed=true;wear=12;work.push({asset:a.id,id:'AUX-CM-'+(g.index+1)+'-'+a.id,type:'CM',duration:a.repair,cost:a.cost,openingWear:opening})
   if(a.effect==='slit')slitFactor=Math.min(slitFactor,a.value)
   if(a.effect==='slots')slotReduction+=a.value
   if(a.effect==='inspect')inspectHold=true
   if(a.effect==='pace'){paceCap=Math.min(paceCap,a.value);delay+=a.repair*.5}
   if(a.effect==='delay')delay+=a.value
  }
  entries.push({id:a.id,openingWear:opening,workWear:wear,plannedDuty,risk,serviced,failed})
 }
 return {version:1,index:g.index,entries,work,serviceRequested:request?.id||null,serviceCompleted:service?.id||null,deferred:!!request&&!service,reason:request&&!service?(context.hse?.siteHold?'Managed site hold':base.pm>0?'Core PM has priority':'Qualified maintenance coverage unavailable'):'',slitFactor,slotReduction,inspectHold,paceCap,delay,cost:sum(work,w=>w.cost),repairHours:sum(work.filter(w=>w.type==='CM'),w=>w.duration),pmHours:sum(work.filter(w=>w.type==='PM'),w=>w.duration)}
}
export function finalizeAuxiliary(row){
 const a=row.auxiliary;if(!a)return
 for(const x of a.entries){const p=auxiliaryFor(x.id),load=duty(p,row);x.duty=load;x.closingWear=clamp(x.workWear+p.rate*load);x.telemetry=telemetry(p,x.closingWear,load,x.failed)}
 a.failures=a.entries.filter(x=>x.failed).length
}
// Current frame reads the same actual finalized forecast. Values are a
// fictional interpolation between independent opening/closing condition.
export function auxiliaryFrame(row,v,id){
 const e=row.auxiliary?.entries.find(x=>x.id===id),a=auxiliaryFor(id);if(!e||!a)return null
 const elapsed=v.elapsed||0,duration=row.hours||12,frac=clamp(elapsed/duration,0,1),job=row.auxiliary.work.find(w=>w.asset===id),repairing=!!job&&elapsed<job.duration
 const wear=repairing?e.openingWear:clamp(e.workWear+(e.closingWear-e.workWear)*frac)
 const active=v.running!==false&&(a.driver==='dispatch'?v.shipping||v.active:a.driver==='slit'?v.active||row.flow?.active&&row.flow.stagedT>0&&elapsed<.8:a.driver==='inspect'?v.active||v.shipping:v.active),load=active&&!repairing?e.duty:0,t=telemetry(a,wear,load,e.failed)
 const status=repairing?(job.type==='CM'?'FAULT':'SERVICE'):e.failed&&['inspect','slots','slit'].includes(a.effect)?'RESTRICTED':active?'RUN':'READY'
 return {status,wear,health:100-wear,temp:t.temp,vibration:t.vibration,current:t.current,pressure:t.pressure,source:'Independent auxiliary simulation',risk:e.risk,components:[]}
}
export function closeAuxiliary(g,r){
 if(!r.auxiliary||!g.auxiliary?.enabled)return
 const a=r.auxiliary,state=structuredClone(g.auxiliary),alarms={}
 for(const x of a.entries)state.wear[x.id]=x.closingWear
 if(state.pending?.id===a.serviceCompleted)state.pending=null
 a.escalations=[]
 for(const e of r.scada?.alarms||[]){
  if(!auxiliaryFor(e.asset)||!['aux-fault','aux-high','aux-watch'].includes(e.code))continue
  const key=e.asset+':'+e.code,old=state.alarms[key],consecutive=old?.last===g.index-1?old.count+1:1,unacked=e.ack?0:(old?.last===g.index-1?old.unacked+1:1),escalated=old?.last===g.index-1?old.escalated:false
  const alarm={asset:e.asset,code:e.code,first:old?.last===g.index-1?old.first:g.index,last:g.index,count:consecutive,unacked,escalated}
  if(!escalated&&(e.code==='aux-fault'||e.code==='aux-high'&&unacked>=2)){
   alarm.escalated=true
   const note='SCADA escalation · '+auxiliaryFor(e.asset).name+' · '+(e.code==='aux-fault'?'recorded auxiliary breakdown':'repeated unacknowledged high-wear alarm')
   g.actions??=[];g.actions.push({duty:1,owner:1,due:g.index+1,budget:0,note,closed:null});a.escalations.push({asset:e.asset,code:e.code,note});r.events.push(note)
  }
  alarms[key]=alarm
 }
 state.alarms=alarms;g.auxiliary=state
}
const table=(headers,rows,empty)=>'<div class="scroll hseScroll auxTable" tabindex="0"><table><thead><tr>'+headers.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+(rows.length?rows.map(row=>'<tr>'+row.map(v=>'<td>'+(v&&typeof v==='object'?v.html:esc(v))+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+headers.length+'">'+esc(empty)+'</td></tr>')+'</tbody></table></div>'
const card=(l,v,s)=>'<article><small>'+esc(l)+'</small><b>'+esc(v)+'</b><span>'+esc(s)+'</span></article>'
const effectName=a=>({slit:'Slitting capacity reduced',delay:'Rolling time lost',pace:'Effective speed constrained',inspect:'Dispatch inspection hold',slots:'Carrier slot reduction'})[a.effect]
export function auxiliaryPanel(c,plant,row,locked,feedback=''){
 const g=c.mills[plant],state=g.auxiliary,enabled=!!state?.enabled,a=row?.auxiliary,opsLocked=locked||g.index>=g.limit,history=(g.history||[]).filter(r=>r.auxiliary),faults=sum(history,r=>r.auxiliary.failures),cost=sum(history,r=>r.auxiliary.cost),lost=sum(history,r=>r.auxiliary.appliedDelay||0),other=(c.mills[1-plant].history||[]).filter(r=>r.auxiliary),corpFault=faults+sum(other,r=>r.auxiliary.failures),corpCost=cost+sum(other,r=>r.auxiliary.cost)
 const rows=auxiliaryAssets.map(p=>{
  const x=a?.entries.find(e=>e.id===p.id),w=state?.wear?.[p.id],t=x?.telemetry,alarm=Object.values(state?.alarms||{}).find(v=>v.asset===p.id&&v.escalated)
  return [p.name,w==null?'—':n(w)+'%',x?n(x.plannedDuty*100)+'%':'—',x?n(x.risk*100)+'%':'—',t?n(t.current)+' A':'—',t?.pressure==null?'—':n(t.pressure)+' kPa',x?.failed?{html:'<span class="hseBadge auxCritical">Modeled fault</span>'}:x?.serviced?'Planned service':w>=80?'High wear':enabled?'Ready / demand dependent':'Duty estimate',x?.failed?effectName(p):alarm?'Escalated handover':'—']
 })
 return '<details id="fyAuxiliary" class="fyEnterprise fyAuxiliary"><summary>Extended SCADA · auxiliary equipment &amp; alarms</summary><section class="fyEnterpriseBlock"><div class="auxHero"><div><small>INDUSTRIAL SCADA / TRAINING TELEMETRY</small><h3>'+esc(names[plant])+' · Independent auxiliary network</h3><p>Fourteen auxiliary tags have independent wear, modeled current and pressure, actual service costs and operational effects. All signals follow the same shared shift as the core equipment.</p></div><b>'+(enabled?'INDEPENDENT MONITORING':'STANDARD DUTY ESTIMATES')+'</b></div>'+(feedback?'<p class="note" role="status">'+esc(feedback)+'</p>':'')+'<div class="auxCards">'+card('Auxiliary faults recorded',faults,corpFault+' combined company')+card('Auxiliary maintenance',money(cost),money(corpCost)+' combined company')+card('Actual added line stop',n(lost)+' h','Included in recorded disruption hours')+card('Current modeled faults',a?.failures||0,a?.inspectHold?'Inspection hold':a?.paceCap<1?'Utility speed constraint':'Independent operational effects')+'</div><fieldset '+(opsLocked?'disabled':'')+'><legend>Optional independent auxiliary model</legend><div class="row"><label><input id="fyAuxEnabled" type="checkbox" '+(enabled?'checked':'')+'> Enable auxiliary equipment condition modeling</label><label><input id="fyAuxAuto" type="checkbox" '+(state?.autoService!==false?'checked':'')+'> Automatic high-wear service when crew available</label><button id="fySaveAux">Apply monitoring policy</button></div></fieldset><p>Fictional opening condition indices start when enabled; historic auxiliary readings are not invented. Each asset ages with actual modeled duty and has its own shift-stable failure exposure. A core PM booking takes first priority; auxiliary work may defer when crew or site clearance is unavailable. Independent faults can constrain strip preparation, line time, effective pace, inspection release or carrier slots. Actual auxiliary maintenance expense is posted once to the existing maintenance account.</p></section><section class="fyEnterpriseBlock"><h3>Independent tag monitor</h3><p>Opening condition, planned demand/failure exposure and closing telemetry under the current forecast. Current and pressure are fictional training values, not calibrated sensors or operational limits.</p>'+table(['Equipment','Opening wear','Planned duty','Modeled fault risk','Motor current','Fluid pressure','Forecast status','Operational effect'],rows,'No auxiliary record.')+'<button data-jump="fyScada">Open SCADA control room</button></section><section class="fyEnterpriseBlock"><h3>Auxiliary work and escalation</h3><p>Selected auxiliary service is scheduled for the next eligible shift; high-wear auto service never overrides an existing core PM. Critical faults and repeated unacknowledged high-wear alarms create persistent maintenance handover tasks; acknowledging an alarm never authorizes a restart.</p>'+(enabled?'<div class="row"><label>Asset <select id="fyAuxAsset">'+auxiliaryAssets.map(p=>'<option value="'+p.id+'">'+esc(p.name)+'</option>').join('')+'</select></label><button id="fyAuxService" '+(opsLocked||state.pending?'disabled':'')+'>Request auxiliary service</button><button id="fyAuxCancel" '+(opsLocked||!state.pending?'disabled':'')+'>Cancel request</button></div>':'<p>Enable condition modeling to request auxiliary service.</p>')+(state?.pending?'<p>Queued '+esc(state.pending.id)+' · '+esc(auxiliaryFor(state.pending.asset)?.name)+'</p>':'')+(a?.deferred?'<p class="alert">'+esc(a.reason)+'</p>':'')+table(['Work order','Equipment','Type','Duration','Actual forecast charge'],(a?.work||[]).map(w=>[w.id,auxiliaryFor(w.asset)?.name,w.type,n(w.duration)+' h',money(w.cost)]),'No auxiliary service forecast.')+table(['Active escalated tag','Notice','Consecutive shifts','Unacknowledged shifts'],Object.values(state?.alarms||{}).filter(x=>x.escalated).map(x=>[auxiliaryFor(x.asset)?.name,x.code,x.count,x.unacked]),'No persistent auxiliary escalation.')+'</section><section class="fyEnterpriseBlock"><h3>Posted auxiliary work history</h3>'+table(['Date / shift','Equipment','Work reference','Type','Repair / service h','Cost'],history.slice(-35).flatMap(r=>r.auxiliary.work.map(w=>[r.date+' '+r.shift,auxiliaryFor(w.asset)?.name,w.id,w.type,n(w.duration),money(w.cost)])).reverse().slice(0,30),'No posted auxiliary work.')+'<button id="fyAuxCSV">Export auxiliary telemetry and maintenance CSV</button></section></details>'
}
export function auxiliaryCSV(g){
 const rows=[['Date','Shift','Index','Asset','Opening wear','Closing wear','Planned duty','Actual duty','Modeled risk','Current A','Pressure kPa','Temp C','Vibration','Fault','Service','Work cost','Work hours','Escalation']]
 for(const r of g.history||[])if(r.auxiliary)for(const x of r.auxiliary.entries){const work=r.auxiliary.work.filter(w=>w.asset===x.id);rows.push([r.date,r.shift,r.index+1,x.id,x.openingWear,x.closingWear,x.plannedDuty,x.duty,x.risk,x.telemetry.current,x.telemetry.pressure,x.telemetry.temp,x.telemetry.vibration,x.failed,x.serviced,sum(work,w=>w.cost),sum(work,w=>w.duration),r.auxiliary.escalations?.some(e=>e.asset===x.id)||false])}
 return rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')
}
