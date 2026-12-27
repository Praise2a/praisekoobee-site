// Training telemetry calculated from the authoritative campaign forecast and elapsed shift.
// Core equipment wear/failures are modeled by engine.js; other tags are explicit estimates.
import {auxiliaryFor,auxiliaryFrame} from './auxiliary-scada.js'
import {componentAt,componentFor} from './components.js'
const entries=[
 ['slitter','Slitting line','Entry',null,'coil'],['uncoiler','Uncoiler','Entry',null,'uncoiler'],['joiner','Coil-end joiner','Entry',null,'coilcar'],['accumulator','Strip accumulator','Entry',null,'accumulator'],
 ['forming','Forming stands','Forming',0,'forming'],['finpass','Fin-pass stands','Forming',null,'forming'],['welder','HF welder','Weld',1,'welder'],['squeeze','Weld squeeze rolls','Weld',null,'squeeze'],['annealer','Seam annealer','Weld',null,'annealer'],['cooling','Cooling circulation','Finish',null,'cooling'],['sizing','Sizing stands','Finish',null,'forming'],['straightener','Straightener','Finish',null,'lathe'],['saw','Cutoff saw','Finish',2,'saw'],['ut','Ultrasonic inspection','Quality',null,'inspection'],['hydro','Hydrostatic testing','Quality',null,'lab'],['runout','Runout conveyor','Dispatch',null,'runout'],['bundler','Bundling station','Dispatch',null,'bundler'],['compressor','Compressed air','Utilities',null,null],['power','Electrical substation','Utilities',null,null]
]
const linkedComponent={finpass:'form-finish',squeeze:'weld-squeeze'}
export const assets=entries.map(([id,name,group,core,camera],i)=>({id,name,group,core,camera,component:linkedComponent[id]??null,tag:'M-'+String(i+1).padStart(2,'0')}))
const n=(v,d=1)=>v==null?'—':Number(v).toFixed(d)
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const round=(v,d=2)=>Number(v.toFixed(d))
const groupAsset=(group)=>group==='Entry'||group==='Forming'?0:group==='Weld'||group==='Quality'?1:2
export function scadaFrame(g,r,v){
 if(!r)return {assets:[],alarms:[],utilities:{}}
 const run=v.runHours||0,ratio=r.run>0?clamp(run/r.run,0,1):0,elapsed=v.elapsed||0
 const live=v.running!==false,currentFault=v.phase==='Repair'&&r.failures&&(live||elapsed>0),blocked=v.phase==='Safety hold'||r.scadaHold||r.workforceHold||r.hse?.lineHold||r.interlocks?.rollingHold,active=v.active&&!blocked&&live
 const supportDuty=r.run>0&&active
 const measured=assets.map((a,i)=>{
  const aux=auxiliaryFrame(r,v,a.id);if(aux)return {...a,...aux}
  const core=a.core,child=componentFor(a.component),proxy=core??child?.asset??groupAsset(a.group),original=g.mill.wear[proxy],job=(r.workOrders||[]).find(w=>w.asset===proxy)
  const reset=job&&(elapsed>=(job.duration||0))&&!currentFault
  const start=reset?5:original,end=r.endWear?.[proxy]??original,parts=core!=null?componentAt(r,v,core):child?componentAt(r,v,child.asset).filter(c=>c.id===child.id):[],wear=parts.length?Math.max(...parts.map(p=>p.wear)):core==null?null:clamp(start+(end-start)*ratio,0,100)
  const influence=wear??clamp(18+original*.34,0,65)
  const isUtility=a.group==='Utilities',isShipping=live&&a.group==='Dispatch'&&v.shipping,isEntry=live&&a.group==='Entry'&&v.receiving
  const working=(a.group==='Dispatch'?isShipping||supportDuty:a.group==='Entry'?isEntry||supportDuty:isUtility?live&&!blocked:supportDuty)
  const fault=child&&parts.length?parts[0].status==='FAULT':!!currentFault&&core===r.station,service=child&&parts.length?parts[0].status==='SERVICE':live&&v.phase==='Service'&&core!=null&&(r.workOrders||[]).some(w=>w.asset===core)
  const status=child&&parts.length?parts[0].status:fault?'FAULT':service?'SERVICE':(blocked&&!isUtility||r.hse?.logisticsHold&&a.group==='Dispatch')?'HOLD':working?'RUN':'READY'
  const temp=fault?25+influence*.55+18:working?32+influence*.44+12*r.pace+2*Math.sin(elapsed*8+i):25
  const vibration=fault?Math.min(8,1.2+influence*.065):working?(.6+influence*.044)*Math.max(.3,r.pace):0
  // Utilities and support tags are illustrative duty estimates, not independent sensors or failure models.
  return {...a,status,wear,health:wear==null?null:round(100-wear,1),temp:round(temp,1),vibration:round(vibration,2),source:core==null?(parts.length?'Modeled child component':'Duty estimate'):'Modeled core asset',components:parts}
 })
 const alarms=[],add=(asset,code,severity,text)=>alarms.push({id:`${g.index}:${asset}:${code}`,asset,code,severity,message:text})
 for(const a of measured){
  if(a.source==='Independent auxiliary simulation'){const x=r.auxiliary.entries.find(e=>e.id===a.id);if(x.failed)add(a.id,'aux-fault','critical',a.name+' · modeled independent auxiliary fault');else if(a.wear>=80)add(a.id,'aux-high','warning',a.name+' · high independent wear ('+n(a.wear,0)+'%)');else if(a.wear>=60)add(a.id,'aux-watch','watch',a.name+' · independent wear ('+n(a.wear,0)+'%)');continue}
  if(a.status==='FAULT')add(a.id,'repair','critical',a.name+' · simulated breakdown / repair')
  else if(a.core!=null&&a.wear>=80)add(a.id,'wear-high','warning',a.name+' · high modeled wear ('+n(a.wear,0)+'%)')
  else if(a.core!=null&&a.wear>=60)add(a.id,'wear-watch','watch',a.name+' · inspect condition ('+n(a.wear,0)+'% wear)')
  for(const c of a.core==null?[]:a.components){
   if(c.status==='FAULT')add(c.id,'component-fault','critical',c.tag+' · '+c.name+' · failed component')
   else if(c.status!=='SERVICE'&&c.wear>=80)add(c.id,'component-high','warning',c.tag+' · '+c.name+' · '+n(c.wear,0)+'% modeled wear')
   else if(c.status!=='SERVICE'&&c.wear>=60)add(c.id,'component-watch','watch',c.tag+' · '+c.name+' · inspection recommended ('+n(c.wear,0)+'%)')
  }
 }
 if(v.phase==='Safety hold')add('line','safety','critical','Simulated safety hold · line stopped')
 if(r.hse?.lineHold)add('line','hse-line-hold','critical','Managed safety restriction · rolling held pending simulated verification')
 if(r.hse?.logisticsHold)add('dispatch','hse-logistics-hold','critical','Managed safety restriction · receiving and dispatch held')
 if(r.scadaHold)add('line','manager-hold','warning','Manager-directed production hold · no new rolling')
 if(r.interlocks?.rollingHold)add('line','latched-trip','critical','Latched simulated rolling interlock · verification required')
 if(r.interlocks?.dispatchHold)add('inspection','latched-qa-trip','critical','Latched simulated inspection interlock · verification required')
 if(r.workforceHold)add('line','workforce-hold','critical','Workforce coverage hold · no new rolling')
 if(r.physical?.delayed.length)add('dispatch','transfer-delay','warning',r.physical.delayed.length+' interplant movement(s) delayed')
 if(r.workforceDispatchHold)add('dispatch','workforce-dispatch','warning','Dispatch restricted · required roster coverage unavailable')
 if(r.inspectionHold)add('inspection','dispatch-hold','critical','Dispatch held · inspection restriction')
 if(r.parts?.deferred?.length)add('maintenance','spare-stockout','warning','Preventive maintenance deferred · required component packs unavailable')
 if(r.parts?.emergencyHours)add('maintenance','spare-expedite','warning','Emergency part sourcing · '+r.parts.emergencyHours.toFixed(2)+' h added repair delay')
 if(r.qaBlockedOrders?.length||r.qaGlobalHold)add('inspection','lot-quarantine','critical',r.qaGlobalHold?'Quality genealogy exception · dispatch held':r.qaBlockedOrders.length+' customer order(s) quarantined · verify batch records')
 for(const x of Object.values(g.auxiliary?.alarms||{}))if(g.auxiliary?.enabled&&x.escalated)add(x.asset,'aux-escalated','warning',auxiliaryFor(x.asset)?.name+' · escalated maintenance handover remains recorded')
 if(r.utilities?.constraint&&r.utilities.constraint!=='None')add('utility','capacity','warning',r.utilities.constraint+' · operating speed constraint')
 if(r.incident&&!g.choice)add('plant','event','watch',r.condition+' · response not selected')
 const acknowledgments=new Set((g.scadaAcks||[]).map(a=>a.id));for(const alarm of alarms)alarm.ack=acknowledgments.has(alarm.id)
 const u=r.utilities||{},kw=(u.baseKW||0)+(active?(u.loadKW||0):0),waterFlow=active?(u.waterRate||0):0,airFlow=active?(u.airRate||0):0
 return {assets:measured,alarms,utilities:{kw:round(kw,1),kwh:round((u.baseKW||0)*elapsed+(u.loadKW||0)*run,1),waterFlow:round(waterFlow,1),airFlow:round(airFlow,0),constraint:u.constraint||'None'},status:blocked?'HOLD':currentFault?'FAULT':!live?'PAUSED':active?'RUNNING':'STANDBY'}
}
export function scadaHistory(g,id){
 const asset=assets.find(a=>a.id===id);if(!asset)return []
 const independentlyRecorded=(g.history||[]).filter(r=>r.auxiliary?.entries.some(x=>x.id===id)).slice(-12);if(independentlyRecorded.length)return independentlyRecorded.map(r=>{const e=r.auxiliary.entries.find(x=>x.id===id),t=e.telemetry;return {date:r.date,shift:r.shift,temp:t.temp,vibration:t.vibration,wear:e.closingWear,current:t.current,pressure:t.pressure,source:'Independent auxiliary simulation'}})
 // Sample only the records that contain the historical engine-produced wear and pace fields.
 return (g.history||[]).filter(r=>r.endWear&&Number.isFinite(r.pace)&&(!asset.component||Number.isFinite(r.componentCondition?.close?.[asset.component]))).slice(-12).map(r=>{
  const core=asset.core,child=componentFor(asset.component),proxy=core??child?.asset??groupAsset(asset.group),wear=clamp(child?r.componentCondition.close[child.id]:r.endWear[proxy],0,100),active=r.run>0&&!r.scadaHold,influence=core==null&&!child?18+wear*.34:wear
  return {date:r.date,shift:r.shift,temp:round(active?32+influence*.44+12*r.pace:25,1),vibration:round(active?(.6+influence*.044)*r.pace:0,2),wear:core==null&&!child?null:wear,source:'End-of-shift derived estimate'}
 })
}
export function liveSeries(g,r,id,elapsed,visualAt){
 const minutes=Math.max(0,Math.min(r.hours*60,elapsed||0)),points=[]
 for(let t=0;t<=minutes;t+=15){const a=scadaFrame(g,r,visualAt(g,r,t)).assets.find(x=>x.id===id);if(a)points.push({minute:t,temp:a.temp,vibration:a.vibration,wear:a.wear,current:a.current??null,pressure:a.pressure??null})}
 if(minutes%15){const a=scadaFrame(g,r,visualAt(g,r,minutes)).assets.find(x=>x.id===id);if(a)points.push({minute:minutes,temp:a.temp,vibration:a.vibration,wear:a.wear,current:a.current??null,pressure:a.pressure??null})}
 return points
}
export function scadaClose(g,r,visualAt){const frame=scadaFrame(g,r,visualAt(g,r,r.hours*60)),alarms=frame.alarms.slice(),acknowledgments=(g.scadaAcks||[]).slice();const add=(asset,code,severity,message)=>{const id=`${g.index}:${asset}:${code}`;if(!alarms.some(a=>a.id===id))alarms.push({id,asset,code,severity,message,ack:acknowledgments.some(a=>a.id===id)})};if(r.failures)add(['forming','welder','saw'][r.station],'repair','critical','Modeled breakdown · '+n(r.repair,2)+' h recorded repair');for(const w of r.workOrders||[]){const c=componentFor(w.component);if(c&&w.id.startsWith('CM-'))add(c.id,'component-fault','critical',c.tag+' · '+c.name+' · '+n(w.duration,2)+' h recorded corrective repair')}if(r.safety)add('line','safety','critical','Modeled safety exercise · '+n(r.safety,2)+' h recorded hold');if(r.incident)add('plant','event','watch',r.condition+' · '+r.response);return {alarms,acknowledgments}}
export function scadaPanel(g,locked){
 return '<details id="fyScada" class="fyScada"><summary>SCADA · industrial control room</summary><div class="scadaTop"><div><small>LIVE EQUIPMENT NETWORK</small><h3>Process monitoring and alarms</h3><p>Data follows the same simulated shift. Nine tracked components inside three core assets now drive the modeled equipment wear, breakdowns and maintenance. Auxiliary tags are clearly labeled duty estimates unless the independent auxiliary model is enabled.</p></div><button data-jump="fyInterlocks">Process interlocks &amp; verified recovery</button><span id="scadaAndon" class="scadaStatus">STANDBY</span></div><div id="scadaUtilities" class="scadaUtilities"></div><div id="scadaFlow"></div><div class="scadaSplit"><section id="scadaAsset"></section><section id="scadaAlarms"></section></div><section id="scadaTrend"></section><fieldset '+(locked?'disabled':'')+'><legend>Operator plan · applies to next simulated shift</legend><div class="row"><label>Line pace <select id="fyScadaPace">'+['88%','96%','100%'].map((s,i)=>'<option value="'+i+'" '+(g.pace===i?'selected':'')+'>'+s+'</option>').join('')+'</select></label><label><input type="checkbox" id="fyLineHold" '+(g.scadaHold?'checked':'')+'> Schedule production hold</label><label><input type="checkbox" id="fyDispatchHold" '+(g.manualQualityHold?'checked':'')+'> Hold dispatch for review</label></div><p>Line hold prevents new rolling until withdrawn before a shift. Dispatch hold prevents shipment until withdrawn without releasing any existing measurement or safety restriction. Workforce, safety/event/repair gates remain independent; acknowledging a telemetry notice does not release them.</p></fieldset><small>Simulation-only indicators; temperature and vibration are illustrative model values. Component condition starts from the known parent wear if no earlier component data exists. Extended SCADA enables independently modeled auxiliary wear, current and pressure; these are fictional telemetry, not measured sensors. <button data-jump="fyAuxiliary">Open extended SCADA</button></small></details>'
}
function chart(series,key,unit){const max=Math.max(key==='temp'?100:key==='vibration'?6:key==='pressure'?100:10,...series.map(v=>v[key]||0)),p=series.map(v=>[40+(v.minute/720)*480,112-((v[key]??0)/max)*95].join(',')).join(' ');return '<div class="scadaChart"><b>'+ (key==='temp'?'Temperature':key==='vibration'?'Vibration':key==='current'?'Motor current':'Modeled pressure')+' · '+unit+'</b><svg viewBox="0 0 540 145" role="img" aria-label="Current shift '+key+' trend"><g stroke="#345263" fill="none"><path d="M40 17H520 M40 64.5H520 M40 112H520 M40 17V112"/></g><g fill="#a9c9ca" font-size="10"><text x="4" y="20">'+n(max,0)+'</text><text x="4" y="69">'+n(max/2,0)+'</text><text x="20" y="116">0</text><text x="40" y="132">00h</text><text x="273" y="132">06h</text><text x="498" y="132">12h</text></g><polyline points="'+p+'" stroke="'+(key==='temp'?'#edb64a':'#8ce7e1')+'" stroke-width="2.5" fill="none"/></svg></div>'}
export function scadaHTML(g,r,frame,selected,series,locked=false){const a=frame.assets.find(x=>x.id===selected)||frame.assets[0],util=frame.utilities
 const flow=[...new Set(frame.assets.map(a=>a.group))].map(group=>'<section><small>'+group+'</small>'+frame.assets.filter(a=>a.group===group).map(a=>'<button data-scada-asset="'+a.id+'" aria-pressed="'+(a.id===selected)+'" class="tag '+a.status.toLowerCase()+'"><span>'+a.tag+'</span><b>'+esc(a.name)+'</b><em>'+a.status+'</em></button>').join('')+'</section>').join('')
 const utilities=[['Electrical load',n(util.kw)+' kW'],['Energy this shift',n(util.kwh)+' kWh'],['Makeup water rate',n(util.waterFlow)+' m³/h'],['Air consumption',n(util.airFlow,0)+' Nm³/h'],['Speed constraint',esc(util.constraint)]].map(([label,val])=>'<div><small>'+label+'</small><b>'+val+'</b></div>').join('')
 const componentPanel=a.components?.length?'<div class="scadaComponentPanel"><h4>Component condition · '+a.components.length+' units</h4><p class="scadaNote">Parent wear is the highest child wear. Each child deteriorates at its own modeled rate. Targeted service consumes a component pack in managed stores mode or a generic kit otherwise; it restores only that child.</p>'+a.components.map(c=>{
  const pending=(g.cmms?.orders||[]).find(w=>(w.status==='Scheduled'||w.status==='Overdue')&&w.asset===c.asset&&(!w.component||w.component===c.id))
  const signal=c.status==='FAULT'?'critical':c.wear>=80?'high':c.wear>=60?'watch':'normal'
  const history=(g.history||[]).filter(x=>Number.isFinite(x.componentCondition?.close?.[c.id])).slice(-8).map(x=>({wear:x.componentCondition.close[c.id],shift:x.index+1}))
  const points=history.map((x,i)=>((i*100/Math.max(1,history.length-1)).toFixed(1)+','+(36-x.wear*.32).toFixed(1))).join(' ')
  const last=history.at(-1)
  return '<article class="scadaComponent" data-component="'+esc(c.id)+'" data-condition="'+signal+'"><div class="scadaComponentHead"><span><small>'+esc(c.tag)+'</small><b>'+esc(c.name)+'</b></span><strong>'+n(c.wear,1)+'% <small>wear</small></strong></div><div class="scadaWear" role="progressbar" aria-label="'+esc(c.name)+' wear" aria-valuenow="'+n(c.wear,1)+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+c.wear+'%"></i></div><div class="scadaComponentFoot"><small>'+esc(c.status)+' · '+n(c.health,1)+'% healthy</small>'+(last?'<svg viewBox="0 0 100 36" role="img" aria-label="Recent closed shifts wear: '+history.map(x=>n(x.wear,1)+'%').join(', ')+'"><polyline points="'+points+'" stroke="#90e3db" fill="none" stroke-width="2.5" vector-effect="non-scaling-stroke"/><circle cx="'+(history.length===1?0:100)+'" cy="'+(36-last.wear*.32).toFixed(1)+'" r="2" fill="#90e3db"/></svg><small>Last: '+n(last.wear,1)+'%</small>':'<small>History begins at first tracked shift</small>')+'</div>'+(pending?'<small class="scadaComponentWO">'+esc(pending.id)+' · '+(pending.component?'targeted':'whole asset')+' · '+esc(pending.status)+'</small>':'<button data-component-wo="'+esc(c.id)+'" '+(locked?'disabled':'')+'>Schedule targeted PM</button>')+'</article>'
 }).join('')+'</div>':a.core!=null?'<p class="scadaNote">Component history starts when the next new tracked shift begins.</p>':''
 const asset='<h3>'+esc(a.tag)+' · '+esc(a.name)+'</h3><small>'+a.source+' · '+a.status+'</small><div class="scadaAssetGrid"><div><small>Temperature</small><b>'+n(a.temp)+' °C</b></div><div><small>Vibration</small><b>'+n(a.vibration,2)+' mm/s</b></div><div><small>Wear</small><b>'+n(a.wear)+' '+(a.wear==null?'':'%')+'</b></div><div><small>Health</small><b>'+n(a.health)+' '+(a.health==null?'':'%')+'</b></div>'+(a.source==='Independent auxiliary simulation'?'<div><small>Motor current</small><b>'+n(a.current)+' A</b></div><div><small>Modeled pressure</small><b>'+n(a.pressure)+(a.pressure==null?'':' kPa')+'</b></div>':'')+'</div>'+(a.camera?'<button data-scada-camera="'+a.camera+'">Inspect station camera</button>':'<small>Dedicated utility camera not modeled yet.</small>')+componentPanel
 const records=(g.history||[]).filter(row=>row.scada?.alarms?.length).slice(-5).reverse().flatMap(row=>row.scada.alarms.map(a=>'<p>'+esc(row.date)+' '+esc(row.shift)+' · '+esc(a.message)+(a.ack?' · acknowledged':'')+'</p>')).join('');const alarm='<h3>Active alarm register</h3>'+(frame.alarms.length?frame.alarms.map(a=>'<div class="scadaAlarm '+a.severity+'"><span>'+esc(a.severity.toUpperCase())+'</span><p>'+esc(a.message)+'</p>'+(a.ack?'<small>Acknowledged</small>':'<button data-ackalarm="'+esc(a.id)+'">Acknowledge notice</button>')+'</div>').join(''):'<p>No active modeled alerts.</p>')+'<p class="scadaNote">Acknowledgment records awareness only; it does not clear any safety hold or repair requirement.</p>'+(records?'<details><summary>Recent recorded alarms</summary>'+records+'</details>':'')
 const hist=scadaHistory(g,a.id),trend='<h3>'+esc(a.name)+' · current shift trend</h3><div class="scadaCharts">'+chart(series,'temp','°C')+chart(series,'vibration','mm/s')+(a.source==='Independent auxiliary simulation'?chart(series,'current','A')+(a.pressure!=null?chart(series,'pressure','kPa'):''):'')+'</div><small>Sampled at modeled 15-minute intervals from the same shift, with the current partial interval included. Historical rows below use the closed shift records.</small><h3>Recent closed shift history</h3>'+(hist.length?'<div class="scroll"><table><tr><th>Date</th><th>Shift</th><th>Temp °C</th><th>Vibration mm/s</th><th>Wear %</th><th>Current A</th><th>Pressure kPa</th></tr>'+hist.slice().reverse().map(r=>'<tr><td>'+esc(r.date)+'</td><td>'+esc(r.shift)+'</td><td>'+n(r.temp)+'</td><td>'+n(r.vibration,2)+'</td><td>'+n(r.wear)+'</td><td>'+n(r.current)+'</td><td>'+n(r.pressure)+'</td></tr>').join('')+'</table></div>':'<p>No raw closed-shift telemetry in this campaign yet.</p>')
 return {flow,utilities,asset,alarm,trend,status:frame.status}
}
