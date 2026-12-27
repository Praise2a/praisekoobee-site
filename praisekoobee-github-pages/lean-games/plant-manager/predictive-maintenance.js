// Closed-shift condition trends and a training-only planning policy. The
// forecast is never an engineering recommendation or an actual failure date.
import {components,componentFor,componentOpening} from './components.js'
import {machines,modeledFailureRisk} from './engine.js'
import {beginParts,partRequirements,partFor} from './spare-catalog.js'
import {stamp,date} from './campaign.js'
import {names} from './career.js'
import {planMaintenance} from './enterprise.js'
const open=w=>['Scheduled','Overdue','Waiting for parts'].includes(w.status)
const bounded=v=>Math.max(0,Math.min(100,v))
const byId=(a,b)=>a.id.localeCompare(b.id)
const fmt=(v,d=1)=>v==null||!Number.isFinite(v)?'—':v.toLocaleString('en-US',{maximumFractionDigits:d})
const money=v=>v==null?'—':Number(v).toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const reliabilityTargets={mtbf:40,mttr:3,compliance:90,cost:2500}
const setting=g=>g.predictive||{enabled:false,threshold:65,horizon:2}
function evidence(history,id){
 const rows=history.slice(-12).filter(r=>Number.isFinite(r.componentCondition?.close?.[id]))
 const recent=rows.filter(r=>r.run>0&&Number.isFinite(r.componentCondition?.runStart?.[id]))
 // Only in-run deterioration, not a maintenance reset or a discrete event jump.
 const growth=recent.length?recent.reduce((n,r)=>n+Math.max(0,r.componentCondition.close[id]-r.componentCondition.runStart[id]),0)/recent.length:null
 return {growth,samples:recent.length,trend:rows.map(r=>({index:r.index,wear:r.componentCondition.close[id]}))}
}
export function conditionBoard(g){
 const cfg=setting(g),wear=componentOpening(g.mill).wear
 return components.map(c=>{
  const ev=evidence(g.history||[],c.id),condition=wear[c.id],toLimit=condition>=cfg.threshold?0:ev.growth>0?(cfg.threshold-condition)/ev.growth:null
  return {...c,...ev,wear:condition,health:100-condition,toLimit,priority:condition>=80?'Critical':condition>=cfg.threshold?'High':toLimit!=null&&toLimit<=cfg.horizon?'Watch':'Normal',threshold:cfg.threshold,source:g.mill.components?'Recorded component condition':'Opening parent-wear baseline'}
 })
}
function covered(g,c){return (g.cmms?.orders||[]).some(w=>open(w)&&w.asset===c.asset&&(!w.component||w.component===c.id))}
// Schedule once at the opening baseline (when enabled), then only after actual
// recorded shifts close. No forecast or render mutates the work-order queue.
export function triggerConditionOrders(g,source='Closed-shift condition'){
 if(!g.predictive?.enabled||g.index>=g.limit)return []
 const created=[]
 const board=conditionBoard(g).filter(x=>x.priority!=='Normal').sort((a,b)=>b.wear-a.wear||a.id.localeCompare(b.id))
 for(const c of board){
  if(covered(g,c))continue
  const offset=c.wear>=g.predictive.threshold?0:Math.max(0,Math.min(1,Math.ceil(c.toLimit)-1))
  if(!planMaintenance(g,c.asset,Math.min(offset,g.limit-g.index-1),0,c.id))continue
  const w=g.cmms.orders.at(-1)
  Object.assign(w,{source:'Predictive condition monitor',trigger:{index:g.index,source,wear:c.wear,growth:c.growth,samples:c.samples,threshold:g.predictive.threshold,projectedShifts:c.toLimit,priority:c.priority}})
  created.push(w.id)
 }
 return created
}
export function configurePredictive(g,enabled,threshold,horizon){
 if(g.elapsed||g.index>=g.limit||![55,60,65,70,75].includes(threshold)||![1,2,3].includes(horizon))return false
 g.predictive={version:1,enabled,threshold,horizon,started:g.predictive?.started??g.index}
 // Copy the mutable CMMS before adding work if a caller retains a prior snapshot.
 if(enabled){g.cmms=structuredClone(g.cmms||{next:1,orders:[]});triggerConditionOrders(g,'Known opening condition / policy update')}
 return true
}
const severity=(g,w)=>{const wear=componentOpening(g.mill).wear;return w.component?wear[w.component]:Math.max(...components.filter(c=>c.asset===w.asset).map(c=>wear[c.id]))}
function readiness(g,w,context,stock){
 if(context.hse?.siteHold)return {ready:false,code:'safety',reason:'Managed site safety restriction'}
 if(context.workforce&&(context.workforce.maintenance===0||context.workforce.maintenanceHold))return {ready:false,code:'crew',reason:'Qualified maintenance / safety coverage unavailable'}
 if(stock){
  const missing=partRequirements(w.asset,w.component).filter(id=>stock.lots.filter(l=>l.part===id).reduce((n,l)=>n+Math.max(0,l.qty-(stock.reserved?.[l.id]||0)),0)<1)
  if(missing.length)return {ready:false,code:'parts',missing,reason:'Missing '+missing.map(id=>partFor(id).sku).join(', ')}
 }else if(g.mill.kits<1&&!context.buy)return {ready:false,code:'parts',missing:[],reason:'No available generic service kit'}
 return {ready:true,code:'ready',reason:'Qualified crew and required parts ready'}
}
export function predictivePlan(g,context){
 if(!g.predictive?.enabled)return null
 const stock=context.parts?beginParts(context.parts):null,orders=(g.cmms?.orders||[]).filter(open)
 const candidates=orders.filter(w=>w.due<=g.index).map(w=>({id:w.id,asset:w.asset,component:w.component??null,due:w.due,wear:severity(g,w),source:w.source||'Manual work order',...readiness(g,w,context,stock)}))
 // A qualified ready job can pass a parts-starved order. Critical condition
 // gets priority; otherwise oldest due order wins; ties use condition and ID.
 candidates.sort((a,b)=>(+(b.wear>=80)-+(a.wear>=80))||a.due-b.due||b.wear-a.wear||byId(a,b))
 const selected=context.booked?null:candidates.find(w=>w.ready)?.id??null
 return {version:1,index:g.index,selected,engineeringOverride:!!context.booked,candidates}
}
export function closePredictive(g,r){
 if(!r.predictive||!g.cmms)return
 // reconcileMaintenance already cloned CMMS and marked actual selected PM complete.
 const jobs=r.workOrders||[]
 for(const item of r.predictive.candidates){
  const w=g.cmms.orders.find(v=>v.id===item.id)
  if(!w||!open(w))continue
  const completed=jobs.find(j=>j.asset===w.asset&&(!j.component||j.component===w.component))
  if(w.source==='Predictive condition monitor'&&completed){
   w.status='Superseded';w.superseded=g.index;w.supersededBy=completed.plannedId||'S'+(g.index+1)+'-'+completed.id
   r.events.push(w.id+' superseded by actual '+completed.id+' · no duplicate maintenance cost');continue
  }
  w.lastReadiness={index:g.index,code:item.code,reason:item.ready?(r.predictive.engineeringOverride?'Engineering booking took priority':'Another ready order took priority'):item.reason}
  w.status=item.code==='parts'?'Waiting for parts':'Overdue'
 }
 // A future predictive order may also become unnecessary after an independent
 // repair or an engineering whole-asset booking this shift.
 for(const w of g.cmms.orders.filter(w=>open(w)&&w.source==='Predictive condition monitor')){
  const j=jobs.find(j=>j.asset===w.asset&&(!j.component||j.component===w.component))
  if(j){w.status='Superseded';w.superseded=g.index;w.supersededBy=j.plannedId||'S'+(g.index+1)+'-'+j.id;r.events.push(w.id+' superseded by actual service · no duplicated spend')}
 }
 r.predictive.completed=jobs.filter(j=>j.plannedId).map(j=>j.plannedId)
}
const zero=()=>({shifts:0,unmeasured:0,run:0,failures:0,repair:0,pm:0,cost:0,cash:0,earned:0,staffed:0,due:0,onTime:0,completed:0,overdue:0,superseded:0})
const add=(t,r)=>{
 if(!Array.isArray(r.workOrders)||!['run','failures','repair','pm','maintenance','net','earned','hours'].every(k=>Number.isFinite(r[k]))){t.unmeasured++;return}
 t.shifts++;t.run+=r.run;t.failures+=r.failures;t.repair+=r.repair;t.pm+=r.pm;t.cost+=r.maintenance;t.cash+=r.net;t.earned+=r.earned;t.staffed+=r.hours
}
function compliance(t,w,end){
 if(w.due>=end)return
 if(w.cancelled!=null&&w.cancelled<=w.due||w.superseded!=null&&w.superseded<=w.due){if(w.superseded!=null)t.superseded++;return}
 t.due++
 if(w.completed!=null&&w.completed<end){t.completed++;if(w.completed<=w.due)t.onTime++}
 else if(open(w)||w.cancelled>=end||w.superseded>=end)t.overdue++
}
const endOfMonth=(g,m,index)=>{const d=new Date(m+'-01T00:00Z');d.setUTCMonth(d.getUTCMonth()+1);return Math.min(index,(d-date(g,0))/43200000)}
const finish=t=>({...t,mtbf:t.failures?t.run/t.failures:null,mttr:t.failures?t.repair/t.failures:null,compliance:t.due?100*t.onTime/t.due:null,avgCost:t.shifts?t.cost/t.shifts:null,oee:t.staffed?100*t.earned/t.staffed:null})
export function reliabilityScorecard(c){
 const g=c.mills[0],last=date(g,Math.max(0,c.index-1)),month=Number(g.start.slice(5,7))-1,year=last.getUTCFullYear()-(last.getUTCMonth()<month?1:0),first=new Date(Date.UTC(year,month,1)).toISOString().slice(0,7)
 const raw=c.mills.map(m=>{
  const ytd=zero(),all=zero(),months={}
  for(const r of m.history||[]){add(all,r);const bucket=r.date?.slice(0,7);if(bucket>=first){add(ytd,r);add(months[bucket]??=zero(),r)}}
  const indices=new Set((m.history||[]).map(r=>r.index))
  for(const r of m.rows||[])if(!indices.has(r.index)){all.unmeasured++;const bucket=r.date?.slice(0,7);if(bucket>=first){ytd.unmeasured++;(months[bucket]??=zero()).unmeasured++}}
  for(const w of m.cmms?.orders||[]){
   if(!Number.isInteger(w.due)||w.due>=c.index)continue
   compliance(all,w,c.index);const bucket=stamp(m,w.due).slice(0,7)
   if(bucket>=first){compliance(ytd,w,c.index);compliance(months[bucket]??=zero(),w,endOfMonth(m,bucket,c.index))}
  }
  return {ytd,all,months}
 })
 const combine=rows=>{const t=zero();for(const row of rows)for(const k of Object.keys(t))t[k]+=row[k];return finish(t)}
 const corporateMonths={};for(const s of raw)for(const [m,t] of Object.entries(s.months)){const a=corporateMonths[m]??=zero();for(const k of Object.keys(a))a[k]+=t[k]}
 return {first,through:stamp(g,Math.max(0,c.index-1)),sites:raw.map(s=>({ytd:finish(s.ytd),all:finish(s.all),months:Object.fromEntries(Object.entries(s.months).map(([k,v])=>[k,finish(v)]))})),corporate:{ytd:combine(raw.map(s=>s.ytd)),all:combine(raw.map(s=>s.all)),months:Object.fromEntries(Object.entries(corporateMonths).map(([k,v])=>[k,finish(v)]))}}
}
const status=(value,ok)=>'<span class="hseBadge '+(value!=null&&!ok?'hseWarn':'')+'">'+(value==null?'No data':ok?'On target':'Off target')+'</span>'
const metric=(label,value,sub)=>'<article><h4>'+esc(label)+'</h4><b>'+esc(value)+'</b><small>'+sub+'</small></article>'
const cell=(val,details)=>'<b>'+esc(val)+'</b><small>'+details+'</small>'
const mtbf=t=>cell(t.mtbf==null?'—':fmt(t.mtbf)+' h','≥ '+reliabilityTargets.mtbf+' h · '+status(t.mtbf,t.mtbf>=reliabilityTargets.mtbf))
const mttr=t=>cell(t.mttr==null?'—':fmt(t.mttr)+' h','≤ '+reliabilityTargets.mttr+' h · '+status(t.mttr,t.mttr<=reliabilityTargets.mttr))
const pm=t=>cell(t.compliance==null?'—':fmt(t.compliance)+'%',t.onTime+'/'+t.due+' on time · ≥ '+reliabilityTargets.compliance+'% · '+status(t.compliance,t.compliance>=reliabilityTargets.compliance))
const cost=t=>cell(money(t.avgCost),money(t.cost)+' actual total · ≤ '+money(reliabilityTargets.cost)+'/shift · '+status(t.avgCost,t.avgCost<=reliabilityTargets.cost))
const table=(head,rows,empty='No recorded entries.')=>'<div class="scroll hseScroll predictTable" tabindex="0"><table><thead><tr>'+head.map(v=>'<th scope="col">'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+(rows.length?rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+head.length+'">'+esc(empty)+'</td></tr>')+'</tbody></table></div>'
const scoreRows=rows=>table(['Scope','MTBF','MTTR','PM compliance','Maintenance / shift','Unplanned downtime','OEE','Cash before financing','Coverage'],rows.map(([name,t])=>[esc(name),mtbf(t),mttr(t),pm(t),cost(t),cell(fmt(t.repair)+' h',t.failures+' breakdowns · '+fmt(t.pm)+' h planned service'),cell(t.oee==null?'—':fmt(t.oee)+'%','Actual good earned hours / staffed hours'),cell(t.shifts?money(t.cash):'—','After actual maintenance and other posted costs'),cell(String(t.shifts),t.unmeasured+' unmeasured')]))
function spark(c){
 const a=c.trend.slice(-12)
 if(a.length<2)return '<span class="muted">Insufficient history</span>'
 const points=a.map((p,i)=>(4+i*104/(a.length-1))+','+(32-p.wear*.28)).join(' ')
 return '<svg viewBox="0 0 112 36" width="112" height="36" role="img" aria-label="Last '+a.length+' closed shift wear readings"><path d="M4 4H108 M4 32H108" stroke="#d8e5e7" stroke-width="1"/><polyline points="'+points+'" fill="none" stroke="#247e78" stroke-width="2.5" stroke-linejoin="round"/></svg>'
}
export function predictivePanel(c,plant,r,locked,feedback=''){
 const g=c.mills[plant],cfg=setting(g),board=conditionBoard(g),plan=r?.predictive,openOrders=(g.cmms?.orders||[]).filter(open),stats=reliabilityScorecard(c),s=stats.sites[plant],t=s.ytd,selected=openOrders.find(w=>w.id===plan?.selected),opts=(list,v)=>list.map(x=>'<option value="'+x+'" '+(x===v?'selected':'')+'>'+x+'</option>').join('')
 const openingRisk=r?.componentCondition?.open?modeledFailureRisk(Math.max(...Object.values(r.componentCondition.open)),r.pace):null
 const state=x=>x==='Critical'?'predCritical':x==='High'||x==='Watch'?'hseWarn':''
 const readinessFor=w=>plan?.candidates.find(c=>c.id===w.id)
 return '<details id="fyPredictive" class="fyEnterprise predictPanel"><summary>Predictive maintenance &amp; reliability · condition centre</summary><div class="fyEnterpriseBlock"><div class="predictHero"><div><small>ASSET HEALTH · RELIABILITY ENGINEERING</small><h3>'+esc(names[plant])+' · Maintenance planning centre</h3><p>Condition trends, work-order priority, qualified crew and actual stores availability on the shared shift clock.</p></div><span>'+ (cfg.enabled?'CONDITION POLICY ACTIVE':'MONITORING ONLY')+'</span></div>'+(feedback?'<p class="note" role="status">'+esc(feedback)+'</p>':'')+'<div class="predictCards">'+metric('Critical components',board.filter(x=>x.priority==='Critical').length,'Wear index ≥ 80')+metric('High / watch',board.filter(x=>['High','Watch'].includes(x.priority)).length,'Threshold or projected crossing')+metric('Work orders due',openOrders.filter(x=>x.due<=g.index).length,'Open queue · '+openOrders.length+' total')+metric('Next PM',selected?selected.id:'—',selected?esc(componentFor(selected.component)?.name||machines[selected.asset]):plan?.engineeringOverride?'Engineering booking priority':'No ready selected work order')+'</div><fieldset '+(locked?'disabled':'')+'><legend>Optional condition-triggered work orders</legend><div class="row"><label><input type="checkbox" id="fyPredictEnabled" '+(cfg.enabled?'checked':'')+'> Enable predictive maintenance policy</label><label>Wear trigger % <select id="fyPredictThreshold">'+opts([55,60,65,70,75],cfg.threshold)+'</select></label><label>Forecast horizon · shifts <select id="fyPredictHorizon">'+opts([1,2,3],cfg.horizon)+'</select></label><button id="fySavePredictive">Apply policy</button></div></fieldset><p class="muted">When enabled, the known opening condition creates initial orders, then only the actual closed condition creates new orders. Automatic whole-asset PM is replaced by the condition queue; booked engineering work remains first. A ready order can pass parts-starved work; no generic kit is expedited automatically for the condition queue. Disabling stops new triggers but retains existing orders. This is a training-model approximation, not real engineering thresholds.</p></div><section class="fyEnterpriseBlock"><h3>Component health &amp; trend forecast</h3><p>Wear indices are simulated; the trend estimates crossing using mean in-run wear gain over the last 12 closed shifts, excluding maintenance resets and discrete jumps. Modeled line exposure before PM: <b>'+ (openingRisk==null?'—':fmt(100*openingRisk)+'%')+'</b> · after planned service: <b>'+ (r?fmt(100*r.risk)+'%':'—')+'</b>. This is a modeled risk comparison, not a count of failures prevented. A rolling hold can prevent a modeled failure. No independent component failure probability is claimed.</p>'+table(['Tag / component','Wear / health','Last 12 actual closes','Wear gain / producing shift','Estimated shifts to trigger','Priority','Order'],board.map(x=>[esc(x.tag+' · '+x.name),'<div class="predBar"><i style="width:'+bounded(x.wear)+'%"></i></div><b>'+fmt(x.wear)+'% wear</b><small>'+fmt(x.health)+'% health</small>',spark(x),cell(x.growth==null?'—':fmt(x.growth,2)+' points',x.samples+' producing samples'),x.toLimit==null?'—':x.toLimit===0?'Reached':fmt(x.toLimit)+' shifts','<span class="hseBadge '+state(x.priority)+'">'+x.priority+'</span>',esc(openOrders.find(w=>w.asset===x.asset&&(!w.component||w.component===x.id))?.id||'—')]))+'</section><section class="fyEnterpriseBlock"><h3>Maintenance dispatch board</h3><p>One preventive job per shift. Critical ready work first, then oldest due, then greatest wear. A planned job uses actual part stock after reserved transfers and receipts; blocked work remains accountable. Corrective repairs remain independent.</p>'+table(['WO / source','Equipment','Due shift','Condition evidence','Readiness this shift','Dispatch'],openOrders.map(w=>{const p=readinessFor(w);return [cell(esc(w.id),esc(w.source||'Manual')),esc(machines[w.asset]+' · '+(componentFor(w.component)?.name||'Whole asset')),esc(stamp(g,w.due)+' '+(w.due%2?'Night':'Day')),w.trigger?cell(fmt(w.trigger.wear)+'% at trigger',esc(w.trigger.priority+' · '+w.trigger.source)): 'Manual / booked',p?'<span class="hseBadge '+(p.ready?'':'hseWarn')+'">'+esc(p.reason)+'</span>':w.due>g.index?'Future due shift':esc(w.lastReadiness?.reason||'Standard scheduling'),w.id===plan?.selected?'<span class="hseBadge">Selected PM</span>':esc(w.status)]}),'No open maintenance work orders.')+'<button data-jump="fyEnterprise">Open CMMS work orders</button> <button data-jump="fySpares">Open maintenance stores</button> <button data-jump="fyScada">Open SCADA control room</button></section><section class="fyEnterpriseBlock"><h3>Reliability scorecard · Actual vs training targets</h3><p>Fiscal YTD '+esc(stats.first)+' through '+esc(stats.through)+' · actual closed shifts only.</p><div class="predictCards">'+metric('MTBF',t.mtbf==null?'—':fmt(t.mtbf)+' h','Target ≥ 40 h · '+status(t.mtbf,t.mtbf>=40))+metric('MTTR',t.mttr==null?'—':fmt(t.mttr)+' h','Target ≤ 3 h · '+status(t.mttr,t.mttr<=3))+metric('PM compliance',t.compliance==null?'—':fmt(t.compliance)+'%',t.onTime+'/'+t.due+' due jobs on time · '+status(t.compliance,t.compliance>=90))+metric('Maintenance / shift',money(t.avgCost),'Target ≤ $2,500 · '+status(t.avgCost,t.avgCost<=2500))+metric('Unplanned downtime',fmt(t.repair)+' h',t.failures+' recorded breakdowns')+metric('OEE',t.oee==null?'—':fmt(t.oee)+'%','Actual earned / staffed hours')+'</div>'+scoreRows([[names[0],stats.sites[0].ytd],[names[1],stats.sites[1].ytd],['Combined company',stats.corporate.ytd]])+'<p class="muted">Core MTBF = operating hours ÷ recorded core breakdowns; core MTTR = actual core corrective repair hours ÷ core breakdowns. Independent auxiliary breakdowns and line impact are reported separately in Extended SCADA. No failures means no estimable mean. PM compliance = scheduled CMMS jobs completed by due shift ÷ jobs that became due; cancelled/superseded before or on due shift are excluded; overdue cancellations remain misses. Maintenance cost includes actual labor, packs, kits, receiving and emergency sourcing posted to the engine. Corporate metrics use summed denominators. No avoided breakdowns or savings are invented; actual costs, downtime, net cash before financing and OEE flow into reports.</p><details><summary>Monthly reliability trend and campaign history</summary>'+scoreRows(Object.entries(s.months).sort((a,b)=>b[0].localeCompare(a[0])))+scoreRows([[names[0],stats.sites[0].all],[names[1],stats.sites[1].all],['Combined company',stats.corporate.all]])+'</details><button id="fyReliabilityCSV">Export reliability KPI CSV</button> <button id="fyConditionCSV">Export component condition and maintenance evidence CSV</button> <button data-jump="fyFinance">Open financial statements</button> <button data-jump="fyAuxiliary">Open auxiliary reliability</button></section></details>'
}
const csv=rows=>rows.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')
export function reliabilityCSV(c){
 const d=reliabilityScorecard(c),rows=[['Period','Scope','Measured shifts','Unmeasured shifts','Run hours','Breakdowns','Repair hours','PM hours','MTBF h','MTTR h','Due PM','On-time PM','PM compliance %','Maintenance cost','Cost/shift','OEE %','Cash before financing']]
 const add=(period,name,t)=>rows.push([period,name,t.shifts,t.unmeasured,t.run,t.failures,t.repair,t.pm,t.mtbf,t.mttr,t.due,t.onTime,t.compliance,t.cost,t.avgCost,t.oee,t.shifts?t.cash:''])
 for(const [i,s] of d.sites.entries()){add('Fiscal YTD '+d.first,names[i],s.ytd);add('Campaign to date',names[i],s.all);for(const [m,t] of Object.entries(s.months))add(m,names[i],t)}
 add('Fiscal YTD '+d.first,'Combined company',d.corporate.ytd);add('Campaign to date','Combined company',d.corporate.all);for(const [m,t] of Object.entries(d.corporate.months))add(m,'Combined company',t);return csv(rows)
}
export function conditionEvidenceCSV(g){
 const rows=[['Record','Shift','Tag / component','Open wear','Run-start wear','Close wear','Run hours','Reference','Detail','Cost','Downtime h']]
 for(const r of g.history||[]){for(const c of components){if(Number.isFinite(r.componentCondition?.close?.[c.id]))rows.push(['Condition',r.index+1,c.id,r.componentCondition.open[c.id],r.componentCondition.runStart[c.id],r.componentCondition.close[c.id],r.run,'','','',''])}for(const w of r.workOrders||[])rows.push(['Service',r.index+1,w.component||machines[w.asset],w.wear,'','','',w.plannedId||w.id,w.id,w.cost,w.duration])}
 for(const w of g.cmms?.orders||[])rows.push(['Work order',w.created+1,w.component||machines[w.asset],w.trigger?.wear,'','','',w.id,w.status+' · '+(w.source||'Manual')+(w.trigger?' · '+w.trigger.source:''),w.cost,w.duration]);return csv(rows)
}
