// Shared engineering evidence bridge. All records refer to one campaign, mill and
// absolute shift. Lab results are proposals until an authorized simulation review.
import {projectAllowed} from './executive.js'
import {labs,describe,canApply} from './exchange.js'
import {machines,queue} from './engine.js'
import {names} from './career.js'
import {stamp} from './campaign.js'
import {componentFor} from './components.js'
export const labNames=['Measurement systems','Statistical process control','Designed experiments','Equipment effectiveness','Reliability','Root cause analysis','Supply chain','Monte Carlo','Statistical inference']
const actions=['Apply Gage R&R decision','Enable extra inspection checks','Approve weld process trial · $18,000','Record OEE review','Schedule highest-wear asset','Assign corrective-action investigation','Request express coils · $3,200','Select conservative line pace','Enable quality checks']
export const campaignStudyKey=(id,mill,shift,lab)=>'erw.study.'+id+'.'+mill+'.'+shift+'.'+lab
export function ensureCampaignId(c){if(!c.uid)c.uid=globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);return c.uid}
const sum=(a,k)=>a.reduce((v,r)=>v+(Number.isFinite(r[k])?r[k]:0),0),n=v=>Number.isFinite(v)?v.toFixed(1):'—',pct=(numerator,denominator)=>denominator>0?n(100*numerator/denominator)+'%':'—'
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function labEvidence(g,r){
 const rows=(g.history||[]).filter(x=>Number.isFinite(x.hours)),running=rows.filter(x=>x.gross>0),h=sum(rows,'hours'),run=sum(rows,'run'),gross=sum(rows,'gross'),reject=sum(rows,'scrap'),actualFailures=sum(rows,'failures'),repair=sum(rows,'repair'),wear=g.mill.wear||[],critical=wear.indexOf(Math.max(...wear)),withChecks=running.filter(x=>x.quality===true),withoutChecks=running.filter(x=>x.quality===false)
 const hseActions=rows.reduce((n,r)=>n+(r.hse?.actions.length||0),0),hseHolds=sum(rows,'safetyManagementHours')
 const groups=rows.reduce((n,r)=>n+(r.qaInspection?.samples||[]).filter(s=>s.values).length,0)
 const latest=running.at(-1),issues=rows.filter(x=>x.failures||x.eventHours||x.scrap>5).slice(-5).reverse()
 const partDeferrals=rows.reduce((n,r)=>n+(r.parts?.deferred?.length||0),0),partDelay=sum(rows.map(r=>({delay:r.parts?.emergencyHours||0})),'delay')
 const lastPartRepair=rows.slice().reverse().flatMap(x=>x.workOrders||[]).find(w=>w.component&&w.id?.startsWith('CM-')),criticalPart=componentFor(r?.criticalComponent)
 return [
  'Measurement-system hold: '+(g.mill.inspectionHold?'active':'not active')+'. Independent manual dispatch hold: '+(g.manualQualityHold?'active':'not active')+'. Complete a Gage R&R exercise; process groups are not repeated-gauge studies.',
  running.length?running.length+' completed producing shifts · weighted reject rate '+pct(reject,gross)+' · last producing shift '+pct(latest.scrap,latest.gross)+'. '+(groups?groups+' posted simulated dimensional subgroups available in Quality laboratory.':'Shift totals are not measured subgroups; enable managed inspection for evidence.')+'':'No producing shifts yet. Complete a shift to obtain a reject-rate record.',
  'Weld process trial: '+(g.mill.installed.includes(1)?'installed (persistent modeled reduction in rejects)':'not installed')+'. '+(r?'Current forecast rejects '+pct(r.scrap,r.gross)+'. ':'')+'Use the linked DOE study to validate a training recommendation; approval charges the simulation capital budget.',
  rows.length?rows.length+' closed shifts · OEE/OOE '+pct(sum(rows,'earned'),h)+' · run utilization '+pct(run,h)+' · TEEP '+pct(sum(rows,'earned'),Math.max(12*(g.index||0),h))+'. Shared campaign elapsed time includes gaps; no missing shifts invented.':'Close a shift to measure effectiveness.',
  n(run)+' run h · '+actualFailures+' actual modeled failures · MTBF '+(actualFailures?n(run/actualFailures)+' h':'not estimable')+' · MTTR '+(actualFailures?n(repair/actualFailures)+' h':'not estimable')+' · highest wear '+(machines[critical]||'—')+' '+n(wear[critical])+'%.'+(criticalPart?' Current forecast exposure: '+criticalPart.name+'.':'')+(lastPartRepair?' Last recorded component failure: '+componentFor(lastPartRepair.component)?.name+'.':'')+(g.parts?.enabled?' Managed stores: '+partDeferrals+' parts-related PM deferrals, '+n(partDelay)+' h emergency part delay recorded.':'')+(g.predictive?.enabled?' Condition planning active: '+(g.cmms?.orders||[]).filter(x=>x.source==='Predictive condition monitor'&&['Scheduled','Overdue','Waiting for parts'].includes(x.status)).length+' open condition-triggered work orders; actual dispatch evidence is included in reliability export.':''),
  'Total scrap '+n(reject)+' t · '+issues.length+' recent loss records. '+(issues[0]?('Latest: '+(issues[0].condition||'Normal')+', '+n(issues[0].repair)+' h repair, '+n(issues[0].scrap)+' t scrap. '):'')+(g.hse?.enabled?' Managed safety: '+hseActions+' recorded corrective actions and '+n(hseHolds)+' modeled safety management hold hours. ':'')+'Correlations and event records do not establish root cause.',
  'Actual coil balance '+n(g.mill.stock)+' t · '+queue(g.mill).length+' released orders. '+(r?'Next shift forecast: '+n((r.received||0)+(r.expedited||0)+(r.transferInT||0))+' t inbound, '+n(r.stock)+' t closing stock, '+n(r.shipped)+' t dispatch.':''),
  r?'Current modeled breakdown probability '+pct(r.risk,1)+' · forecast '+n(r.good)+' prime t, cash before financing '+n(r.net)+' USD. A single forecast is not a distribution; use the lab to explore scenario risk.':'No active forecast.',
  'Observed weighted rejects: with checks '+pct(sum(withChecks,'scrap'),sum(withChecks,'gross'))+' ('+withChecks.length+' shifts), without checks '+pct(sum(withoutChecks,'scrap'),sum(withoutChecks,'gross'))+' ('+withoutChecks.length+' shifts). Observational comparison, not a causal experiment.'
 ]
}
export function validStudy(d,c,mill,i){
 return !!d&&d.campaign===c.uid&&d.mill===mill&&d.shift===c.index&&d.lab===i&&Number.isFinite(d.stamp)&&Number.isFinite(d.value)&&d.value>=0&&d.value<=(i===0?101:i===1?30:1)&&(i<3||d.value===1)
}
export function getStudy(storage,c,mill,i){try{const d=JSON.parse(storage.getItem(campaignStudyKey(c.uid,mill,c.index,i)));return validStudy(d,c,mill,i)?d:null}catch{return null}}
export function applyUnifiedStudy(c,mill,i,d){
 if(!validStudy(d,c,mill,i)||c.elapsed||c.index>=c.limit||!canApply(i,d.value))return false
 const g=c.mills[mill];if(!g||g.labReviews?.some(x=>x.lab===i&&x.index===c.index&&(i!==0||x.stamp===d.stamp)))return false
 if(i===2&&(!projectAllowed(g,2)||g.mill.installed.includes(1)||(g.mill.event===12&&!g.mill.eventResponse)||(g.project&&g.project!==2)))return false
 if(i===0)g.mill.inspectionHold=d.value>30
 if(i===1||i===8)g.quality=true
 if(i===2)g.project=2
 if(i===4){const asset=g.mill.wear.indexOf(Math.max(...g.mill.wear));g.mill.calendar??={};g.mill.calendar[g.mill.day]={service:asset,tech:g.plan?.tech??0}}
 if(i===5){g.actions??=[];g.actions.push({duty:0,owner:2,due:g.index+1,budget:0,note:'Engineering RCA investigation; verify evidence before corrective action',closed:null})}
 if(i===6){g.plan??={};g.plan.rush=true}
 if(i===7)g.pace=0
 g.labReviews??=[];g.labReviews.push({index:c.index,date:stamp(g),shift:c.index%2?'Night':'Day',lab:i,value:d.value,decision:actions[i],stamp:d.stamp,scope:mill});return true
}
export function labRecordsCSV(g,lab){
 const history=g.history||[],common=['date','shift','index'],fields=lab===4?['run','failures','station','repair','pm','risk','critical','criticalComponent','endWear','componentCondition','workOrders','parts','predictive','auxiliary','studies']:lab===6?['opening','received','expedited','transferInT','transferOutT','reservedCoilT','physical','gross','stock','openYard','yard','shipped','waiting','blocked']:lab===3?['hours','run','earned','setup','repair','pm','safety','eventHours','idle','gross','good','scrap']:lab===5?['condition','response','events','workOrders','repair','scrap','eventHours','hse','safetyManagementHours','auxiliary','studies']:['hours','gross','good','scrap','defect','quality','pace','endWear','condition','risk','net','labDecisions','studies']
 const keys=[...common,...fields],cell=v=>'"'+String(v==null?'':typeof v==='object'?JSON.stringify(v):v).replaceAll('"','""')+'"'
 return [keys,...history.map(x=>keys.map(k=>x[k]))].map(x=>x.map(cell).join(',')).join('\r\n')
}
export function engineeringPanel(c,mill,r,storage,locked){
 const g=c.mills[mill],evidence=labEvidence(g,r),review=(g.labReviews||[]).slice(-30).reverse()
 return '<details id="fyLabs" class="fyEngineering"><summary>Integrated engineering labs · '+(g.history||[]).length+' recorded shifts</summary><div class="fyLabHeader"><b>'+esc(names[mill])+' · '+stamp(g)+' · '+(c.index%2?'Night':'Day')+' shift</b><span>Campaign-linked evidence • proposals require manager approval</span></div><p>Every link opens the selected mill and shared shift. Download actual closed-shift records for analysis, or send a result back for approval. Training exercises are separate from actual production measurements. <button data-jump="fyStudies">Open applied engineering evidence studio</button></p><div class="fyLabGrid">'+labs.map((lab,i)=>{
  const d=getStudy(storage,c,mill,i),applied=(g.labReviews||[]).some(x=>x.index===c.index&&x.lab===i&&(i!==0||x.stamp===d?.stamp)),href='../'+lab+'-lab/?campaign='+encodeURIComponent(c.uid)+'&plant='+mill+'&shift='+c.index
  return '<section><small>ENGINEERING LAB '+String(i+1).padStart(2,'0')+'</small><h3>'+labNames[i]+'</h3><p>'+esc(evidence[i])+'</p>'+(d?'<p class="fyLabResult">'+esc(i<3?describe(i,d.value):'Recommendation submitted')+(applied?' · Approved':i===2&&!projectAllowed(g,2)?' · Corporate capital approval required':' · Awaiting review')+'</p>':'')+'<div class="fyLabActions"><a href="'+href+'" target="_blank" rel="noopener">Open lab ↗</a><button data-labexport="'+i+'">Export records ↓</button>'+(d&&!applied&&!locked&&canApply(i,d.value)&&!(i===2&&(!projectAllowed(g,2)||g.mill.installed.includes(1)||(g.project&&g.project!==2)||(g.mill.event===12&&!g.mill.eventResponse)))?'<button class="fyLabApprove" data-labapprove="'+i+'">'+actions[i]+'</button>':'')+'</div></section>'
 }).join('')+'</div><h3>Engineering decision register</h3>'+(review.length?'<div class="scroll"><table><tr><th>Shift</th><th>Study</th><th>Approved decision</th></tr>'+review.map(x=>'<tr><td>'+esc(x.date)+' '+esc(x.shift)+'</td><td>'+esc(labNames[x.lab])+'</td><td>'+esc(x.decision)+'</td></tr>').join('')+'</table></div>':'<p>No engineering decisions recorded yet.</p>')+'</details>'
}
