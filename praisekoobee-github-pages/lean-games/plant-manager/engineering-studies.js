// Actual campaign-linked teaching studies. Measurements are fictional retained
// sample references and generated repeat readings, not real metrology or MTCs.
// DOE records observed model outcomes under authorized factor settings;
// recurrence checks do not assert causal proof or real safety authorization.
import {pipe} from './engine.js'
import {qualityGroups,characteristics,specs,scheduleVerification} from './quality-inspection.js'
import {crossed,avg,sd} from '../msa-lab/studies.js'
import {planMaintenance,placePurchase} from './enterprise.js'
import {queueAuxService,auxiliaryFor} from './auxiliary-scada.js'
import {stamp} from './campaign.js'
import {names} from './career.js'
import {actionAllowed} from './executive.js'
import {stagedT} from './production-flow.js'
import {metallurgyEnabled,metallurgyFee,recipes,heatAssay,closeMetallurgy,metallurgySection} from './metallurgy.js'
const n=(v,d=2)=>Number.isFinite(v)?Number(v.toFixed(d)).toLocaleString('en-US'):'—',money=v=>Number(v||0).toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0),round=v=>Math.round(v*100000)/100000
const init=()=>({version:1,next:1,msa:null,msaHistory:[],calibrated:false,calibrate:false,doe:null,doeHistory:[],rca:[],heatManaged:false,heats:[],heatPending:[]})
const state=g=>g.studies||init(),mutable=g=>{g.studies=structuredClone(state(g));return g.studies}
const valid=(g)=>!g.elapsed&&g.index<g.limit
const authorized=(c,fee)=>actionAllowed(c,fee)
const rand=key=>{let h=2166136261;for(const ch of key)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;return()=>((h=(Math.imul(h,1664525)+1013904223)>>>0)/4294967296)}
export const studyFees={msa:250,calibration:450,heat:175}
const heatFee=s=>s.metallurgy?.enabled?metallurgyFee:studyFees.heat
const pendingFees=(s,index)=> (s.msa?.status==='Scheduled'?studyFees.msa:0)+(s.calibrate?studyFees.calibration:0)+s.heatPending.length*heatFee(s)+(s.metallurgy?.recipeIndex===index?(recipes[s.metallurgy.recipe]?.fee||0):0)
export function msaParts(g,sku,key){
 const groups=qualityGroups(g,sku,key,2);return groups.flatMap(group=>group.readings.map((v,i)=>({batch:group.batch,part:group.batch+'-P'+(i+1),reference:v,index:group.index}))).slice(-10)
}
export function scheduleMSA(c,plant,sku,key){
 const g=c.mills[plant],s=state(g),parts=msaParts(g,sku,key)
 if(!valid(g)||s.msa?.status==='Scheduled'||parts.length<5||!authorized(c,pendingFees(s,g.index)+studyFees.msa))return false
 const t=mutable(g);if(t.msa)t.msaHistory.push(t.msa);t.msa={id:'MSA-'+String(t.next++).padStart(5,'0'),status:'Scheduled',sku,key,parts,requested:g.index};return true
}
export function scheduleGaugeCalibration(c,plant){
 const g=c.mills[plant],s=state(g)
 if(!valid(g)||s.calibrate||s.calibrated||!s.msa?.result||!authorized(c,pendingFees(s,g.index)+studyFees.calibration))return false
 mutable(g).calibrate=true;return true
}
export function cancelMSA(g){if(!valid(g)||g.studies?.msa?.status!=='Scheduled')return false;const t=mutable(g);t.msa.status='Cancelled';t.msa.closed=g.index;return true}
function measureRepeat(study,calibrated){
 const j=characteristics.findIndex(x=>x.key===study.key),tol=specs(study.sku)[j][1],rows=[]
 const random=rand(study.id+':'+study.parts.map(x=>x.part).join('|')+':'+calibrated)
 // Two modeled appraisers each measure the same retained coupon twice.
 // The original process sample is a model reference, not a certified master.
 for(let r=0;r<2;r++)for(const [i,p] of study.parts.entries())for(let j=0;j<2;j++){
  const bias=(j-.5)*tol*(calibrated?.022:.18),interaction=(i%3-1)*(j-.5)*tol*(calibrated?.005:.035),noise=(random()+random()+random()-1.5)*tol*(calibrated?.035:.12)
  rows.push({i,j,r,part:p.part,batch:p.batch,reference:p.reference,y:round(p.reference+bias+interaction+noise)})
 }
 const stats=crossed(rows,study.parts.length,2,2)
 return {rows,calibrated,parts:study.parts.length,operators:2,repeats:2,studyVariation:stats.sv,ndc:stats.ndc,tolerancePercent:100*6*Math.sqrt(stats.g)/(2*tol),variance:stats.variance,anova:stats.anova}
}
const treatments=[{pace:0,cooling:0,label:'88% · standard cooling'},{pace:2,cooling:0,label:'100% · standard cooling'},{pace:0,cooling:2,label:'88% · boosted cooling'},{pace:2,cooling:2,label:'100% · boosted cooling'}]
const doeOrder=[0,3,1,2,2,1,3,0]
export function startDOE(g,sku){
 const s=state(g)
 if(!valid(g)||!pipe[sku]||s.doe?.status==='Running'||!g.mill.orders.some(o=>o.sku===sku&&!o.ship&&o.left>0))return false
 const t=mutable(g);if(t.doe)t.doeHistory.push(t.doe);t.doe={id:'DOE-'+String(t.next++).padStart(5,'0'),sku,status:'Running',requested:g.index,order:doeOrder.slice(),runs:[],attempts:0,last:null};return true
}
export function cancelDOE(g){if(!valid(g)||g.studies?.doe?.status!=='Running')return false;mutable(g).doe.status='Cancelled';return true}
export function doePolicy(g){
 const d=state(g).doe;if(d?.status!=='Running'||d.runs.length>=d.order.length)return null
 const code=d.order[d.runs.length],t=treatments[code]
 // No other SKU is deliberately changed when the study product is not released.
 if(!g.mill.orders.some(o=>o.sku===d.sku&&!o.ship&&o.left>0&&o.release<=g.mill.day))return null
 return {id:d.id,code,...t,sku:d.sku,run:d.runs.length+1}
}
export function doeSummary(d){
 if(!d?.runs?.length)return null
 const groups=treatments.map((t,code)=>{const rows=d.runs.filter(r=>r.code===code),gross=sum(rows,r=>r.gross),prime=sum(rows,r=>r.prime),h=sum(rows,r=>r.run);return {...t,code,count:rows.length,gross,prime,reject:gross?100*(gross-prime)/gross:null,rate:h?prime/h:null}})
 if(groups.some(x=>x.reject==null))return {groups,best:null,effects:null}
 const y=groups.map(x=>x.reject),best=groups.slice().sort((a,b)=>a.reject-b.reject||b.rate-a.rate)[0]
 return {groups,best,effects:{pace:(y[1]+y[3]-y[0]-y[2])/2,cooling:(y[2]+y[3]-y[0]-y[1])/2,interaction:(y[3]-y[2]-y[1]+y[0])/2}}
}
export function adoptDOE(g){
 const d=state(g).doe,summary=doeSummary(d)
 if(!valid(g)||d?.status!=='Complete'||d.adopted!=null||!summary?.best)return false
 const t=mutable(g);t.doe.adopted=g.index;t.doe.adoptedTreatment=summary.best.code;g.pace=summary.best.pace;g.plan={...(g.plan||{}),cooling:summary.best.cooling};return true
}
function doeResult(g,row,policy){
 if(!policy)return null
 const orderMap=new Map(g.mill.orders.map(o=>[o.id,o])),lots=(row.lots||[]).filter(x=>(!x.line||x.line==='A')&&orderMap.get(x.id)?.sku===policy.sku),gross=sum(lots,x=>x.hours*pipe[policy.sku].rate*row.pace),prime=sum(lots,x=>x.good),run=sum(lots,x=>x.hours)
 const reason=gross<=1e-7?'Selected SKU did not produce':Math.abs(row.pace-[.88,.96,1][policy.pace])>1e-6?'Actual effective pace constrained':row.utilities.cooling!==policy.cooling?'Cooling factor changed':row.failures||row.auxiliary?.failures?'Equipment breakdown affected treatment':row.incident===8||row.incident===11||row.disruption?.rejectAdd?'Independent process disturbance affected treatment':''
 return {id:policy.id,code:policy.code,index:g.index,status:reason?'Deferred':'Recorded',reason,gross,prime,run,actualPace:row.pace,cooling:row.utilities.cooling,energyPerTon:row.good>0?row.kWh/row.good:null,reject:gross>0?100*(gross-prime)/gross:null}
}
export function rcaCandidates(g){
 const result=[]
 for(const r of (g.history||[]).slice(-35).reverse()){
  for(const w of r.workOrders||[])if(w.id.startsWith('CM-'))result.push({id:r.index+':core:'+w.asset+':'+(w.component||''),index:r.index,kind:'core',asset:w.asset,component:w.component||null,title:'Core breakdown · '+(w.component||w.asset),evidence:r.date+' · '+n(w.duration)+' h corrective repair'})
  for(const w of r.auxiliary?.work||[])if(w.type==='CM')result.push({id:r.index+':aux:'+w.asset,index:r.index,kind:'aux',asset:w.asset,title:'Auxiliary fault · '+auxiliaryFor(w.asset)?.name,evidence:r.date+' · '+money(w.cost)+' repair'})
  for(const h of g.qa?.holds||[])if(h.index===r.index)result.push({id:r.index+':quality:'+h.batch,index:r.index,kind:'quality',batch:h.batch,sku:h.sku,title:'Quality quarantine · '+h.batch,evidence:h.reason})
  if(r.purchaseDeferred>0||r.incident===1)result.push({id:r.index+':supply',index:r.index,kind:'supply',title:'Material supply delay',evidence:r.date+' · '+(r.purchaseDeferred||0)+' delayed POs'})
 }
 return result.filter(x=>!state(g).rca.some(r=>r.source.id===x.id)).slice(0,25)
}
export function beginRCA(c,plant,id){
 const g=c.mills[plant],src=rcaCandidates(g).find(x=>x.id===id)
 if(!valid(g)||!src)return false
 let ref
 if(src.kind==='core'){if(!planMaintenance(g,src.asset,0,0,src.component))return false;ref=g.cmms.orders.at(-1).id}
 if(src.kind==='aux'){if(!queueAuxService(g,src.asset))return false;ref=g.auxiliary.pending.id}
 if(src.kind==='quality'){if(!scheduleVerification(g,src.batch,authorized(c,180)))return false;ref=src.batch}
 if(src.kind==='supply'){if(!placePurchase(g,0,120))return false;ref=g.erp.orders.at(-1).id}
 const t=mutable(g);t.rca.push({id:'RCA-'+String(t.next++).padStart(5,'0'),source:src,reference:ref,started:g.index,status:'Awaiting intervention',observations:[]});return true
}
function recurrence(src,r){
 if(src.kind==='core')return (r.workOrders||[]).some(w=>w.id.startsWith('CM-')&&w.asset===src.asset&&(!src.component||w.component===src.component))
 if(src.kind==='aux')return (r.auxiliary?.work||[]).some(w=>w.type==='CM'&&w.asset===src.asset)
 if(src.kind==='quality')return (r.qaInspection?.samples||[]).some(s=>s.sku===src.sku&&s.status!=='Process sample passed')
 return r.purchaseDeferred>0||r.incident===1
}
function intervention(case_,r,g){
 const s=case_.source
 if(s.kind==='core'){const w=(r.workOrders||[]).find(w=>w.plannedId===case_.reference);if(w)return {cost:w.cost,hours:w.duration,detail:'Actual preventive work completed'}}
 if(s.kind==='aux'){const w=r.auxiliary?.work.find(w=>w.id===case_.reference);if(w)return {cost:w.cost,hours:w.duration,detail:'Actual auxiliary service completed'}}
 if(s.kind==='quality'){const v=r.qaInspection?.verified?.find(v=>v.batch===case_.reference&&v.status==='Verified release');if(v)return {cost:180,detail:'Paid sorted-prime verification released batch'}}
 if(s.kind==='supply'){const p=(r.purchaseReceipts||[]).find(p=>p.id===case_.reference);if(p&&g.erp.orders.find(o=>o.id===case_.reference)?.status==='Received')return {cost:0,detail:'Actual complete consigned material receipt'}}
 return null
}
function opportunity(src,r){
 if(src.kind==='core'||src.kind==='aux')return r.run>0
 if(src.kind==='quality')return (r.qaInspection?.samples||[]).some(s=>s.sku===src.sku&&s.values)
 return r.received>0||r.purchaseDeferred>0||r.incident===1
}
export function setHeatManaged(g,enabled){
 if(!valid(g)||!enabled&&metallurgyEnabled(g)||enabled&&(!g.flow?.enabled||!g.trace||g.trace.invalid||stagedT(g)>1e-6)||!enabled&&state(g).heatPending.length)return false
 const s=mutable(g);s.heatManaged=enabled
 if(enabled)for(const x of g.trace?.raw||[])if(!x.opening&&!s.heats.some(h=>h.heat===x.heat))s.heats.push({heat:x.heat,source:x.source,receipt:x.receipt,first:g.index,status:'Awaiting review'})
 return true
}
export function configureMetallurgy(g,enable){
 const s=state(g)
 if(!valid(g)||s.heatPending.length||stagedT(g)>1e-6)return false
 if(!!s.metallurgy?.enabled===!!enable)return true
 if(enable){
  if(!g.flow?.enabled||!g.trace||g.trace.invalid||!setHeatManaged(g,true))return false
  const m=mutable(g);m.metallurgy={enabled:true,started:g.index,recipe:'standard',recipeIndex:g.index}
  // A prior plain review is not chemistry evidence. Re-open only remaining
  // physically available heats (never rewrite past closed output or assays).
  for(const h of m.heats)if(!h.assay&&h.status==='Released'&&g.trace.raw.some(x=>!x.opening&&x.heat===h.heat&&x.remaining>0)){h.status='Awaiting review';delete h.reviewed}
  return true
 }
 if((s.heats||[]).some(h=>h.status==='Quarantined'&&g.trace?.raw?.some(x=>x.heat===h.heat&&!x.opening&&x.remaining>1e-6)))return false
 mutable(g).metallurgy={...s.metallurgy,enabled:false,recipe:'standard',recipeIndex:g.index};return true
}
export function authorizeMetallurgyRecipe(c,plant,recipe){
 const g=c.mills[plant],s=state(g),r=recipes[recipe],old=s.metallurgy?.recipeIndex===g.index?(recipes[s.metallurgy.recipe]?.fee||0):0
 if(!valid(g)||!s.metallurgy?.enabled||!r||!authorized(c,pendingFees(s,g.index)-old+r.fee))return false
 const t=mutable(g);t.metallurgy.recipe=recipe;t.metallurgy.recipeIndex=g.index;return true
}
export function scheduleHeatReview(c,plant,heat){
 const g=c.mills[plant],s=state(g)
 if(!valid(g)||!s.heatManaged||s.heatPending.includes(heat)||s.heatPending.length>=3||!s.heats.some(h=>h.heat===heat&&h.status==='Awaiting review')||!g.trace?.raw?.some(x=>x.heat===heat&&x.remaining>0)||!authorized(c,pendingFees(s,g.index)+heatFee(s)))return false
 mutable(g).heatPending.push(heat);return true
}
function heatEvidence(heat,index){
 const random=rand(heat+':heat-review')
 // Deliberately fictional within-range reference indices, not real chemistry,
 // grade, nominal strength, certificates or a release for actual steel.
 return {heat,index,strengthIndex:round(.88+random()*.10),surfaceIndex:round(.91+random()*.08),status:'Released',fee:studyFees.heat}
}
export const studyAvailable=row=>!row.hse?.siteHold&&!row.auxiliary?.inspectHold&&row.workforce?.qualityAvailable!==false
export function markStudies(g,row,policy){
 const s=state(g),available=studyAvailable(row),record={version:1,msa:null,calibration:false,heats:[],doe:doeResult(g,row,policy),rca:[],fee:0,deferred:[]}
 if(s.calibrate){if(available){record.calibration=true;record.fee+=studyFees.calibration}else record.deferred.push('Gauge calibration · qualified QA unavailable')}
 if(s.msa?.status==='Scheduled'){if(available){record.msa={id:s.msa.id,result:measureRepeat(s.msa,s.calibrated||record.calibration)};record.fee+=studyFees.msa}else record.deferred.push('Repeated-gauge study · qualified QA unavailable')}
 if(s.heatManaged&&s.heatPending.length){
  const advanced=metallurgyEnabled(g)
  if(available&&(!advanced||!row.inspectionHold&&!row.interlocks?.dispatchHold)){
   record.heats=s.heatPending.map(x=>{const baseline=heatEvidence(x,g.index);if(!advanced)return baseline;const assay=heatAssay(x,g.index);return {...baseline,assay,fee:assay.fee,status:assay.status}})
   record.fee+=sum(record.heats,h=>h.fee)
  }else record.deferred.push('Heat reference review · qualified QA unavailable')
 }
 if(!g.studies&&!record.doe)return
 row.studies=record;row.checks+=record.fee;row.cost+=record.fee;row.ebitda-=record.fee;row.net-=record.fee
 if(record.fee)row.events.push('Engineering study work forecast · '+money(record.fee))
}
export function closeStudies(g,r){
 closeMetallurgy(g,r)
 if(!g.studies||!r.studies)return
 const s=mutable(g),record=r.studies
 if(record.calibration){s.calibrated=true;s.calibrate=false;r.events.push('Simulated gauge calibration completed')}
 if(record.msa){s.msa={...s.msa,status:'Complete',completed:g.index,result:record.msa.result};r.events.push(s.msa.id+' · repeated-gauge measurements posted')}
 if(record.doe&&s.doe?.status==='Running'){
  s.doe.attempts++;s.doe.last=record.doe;if(record.doe.status==='Recorded')s.doe.runs.push(record.doe);if(s.doe.runs.length===s.doe.order.length){s.doe.status='Complete';s.doe.completed=g.index}
 }
 if(s.heatManaged){
  for(const rec of r.trace?.receipts||[])if(!rec.opening&&!s.heats.some(h=>h.heat===rec.heat))s.heats.push({heat:rec.heat,source:rec.source,receipt:rec.id,first:g.index,status:'Awaiting review'})
  for(const x of r.trace?.transfersIn||[])if(!x.coil.opening&&!s.heats.some(h=>h.heat===x.coil.heat))s.heats.push({heat:x.coil.heat,source:x.coil.source,receipt:x.coil.receipt,first:g.index,status:'Awaiting review'})
  for(const test of record.heats){const h=s.heats.find(v=>v.heat===test.heat);if(h)Object.assign(h,test,{reviewed:g.index});s.heatPending=s.heatPending.filter(x=>x!==test.heat);if(test.assay)r.events.push(test.heat+' · fictional chemistry assay '+test.status)}
  if(s.metallurgy?.recipeIndex===g.index){s.metallurgy.recipe='standard';s.metallurgy.recipeIndex=null}
 }
 for(const x of s.rca){
  if(x.status==='Awaiting intervention'){const ev=intervention(x,r,g);if(ev){x.status='Monitoring';x.intervention={index:g.index,...ev};record.rca.push({id:x.id,status:x.status,detail:ev.detail})}
   else if(x.source.kind==='core'&&g.cmms?.orders?.find(w=>w.id===x.reference)?.status==='Cancelled'||x.source.kind==='aux'&&!g.auxiliary?.pending||x.source.kind==='supply'&&g.erp?.orders?.find(w=>w.id===x.reference)?.status==='Cancelled'){x.status='Intervention cancelled';x.completed=g.index;record.rca.push({id:x.id,status:x.status,detail:'No completed corrective work counted'})}}
  else if(x.status==='Monitoring'&&opportunity(x.source,r)){
   x.observations.push({index:g.index,repeat:recurrence(x.source,r)})
   if(x.observations.length>=4){x.status=x.observations.some(v=>v.repeat)?'Repeat observed':'Sustained in 4 observed shifts';x.completed=g.index;record.rca.push({id:x.id,status:x.status,detail:'Four duty-relevant closed shifts reviewed'})}
  }
 }
}
export function empiricalEvidence(g){
 const rows=(g.history||[]).slice(-60),producing=rows.filter(r=>r.gross>0),gross=sum(producing,r=>r.gross),prime=sum(producing,r=>r.good),hours=sum(rows,r=>r.hours||0),run=sum(rows,r=>r.run||0),fa=sum(rows,r=>r.failures||0),repair=sum(rows,r=>r.repair||0)
 const groups=rows.flatMap(r=>(r.qaInspection?.samples||[]).filter(s=>s.values)),arrivals=rows.flatMap(r=>(r.purchaseReceipts||[]).map(p=>({id:p.id,shift:r.index}))),completedPO=(g.erp?.orders||[]).filter(p=>p.closed!=null&&p.closed>=(rows[0]?.index??g.index))
 const checked=producing.filter(r=>r.quality),unchecked=producing.filter(r=>!r.quality),reject=a=>sum(a,r=>r.gross)>0?100*sum(a,r=>r.scrap)/sum(a,r=>r.gross):null
 return {rows:rows.length,groups:groups.length,prime,gross,reject:gross?100*(gross-prime)/gross:null,oee:hours?100*sum(rows,r=>r.earned||0)/hours:null,mtbf:fa?run/fa:null,mttr:fa?repair/fa:null,lead:completedPO.length?avg(completedPO.map(p=>p.closed-p.ordered)):null,arrivals:arrivals.length,primeSD:rows.length>1?sd(rows.map(r=>r.good)):null,checks:reject(checked),noChecks:reject(unchecked),checksN:checked.length,noChecksN:unchecked.length}
}
const table=(heads,rows,empty)=>'<div class="scroll hseScroll studyTable" tabindex="0"><table><thead><tr>'+heads.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+(rows.length?rows.map(r=>'<tr>'+r.map(v=>'<td>'+(v&&typeof v==='object'?v.html:esc(v))+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+heads.length+'">'+esc(empty)+'</td></tr>')+'</tbody></table></div>'
const card=(label,value,sub)=>'<article><small>'+esc(label)+'</small><b>'+esc(value)+'</b><span>'+esc(sub)+'</span></article>'
const options=(rows)=>rows.map(([v,l])=>'<option value="'+esc(v)+'">'+esc(l)+'</option>').join('')
const products=()=>options(pipe.map((p,i)=>[i,p.name]))
export function studiesPanel(c,plant,r,locked,feedback=''){
 const g=c.mills[plant],s=state(g),opsLocked=locked||g.index>=g.limit,msa=s.msa,result=msa?.result,doe=s.doe,summary=doeSummary(doe),policy=doePolicy(g),candidates=rcaCandidates(g),e=empiricalEvidence(g),heatCost=heatFee(s),heats=s.heats.slice().reverse().slice(0,60)
 return '<details id="fyStudies" class="fyEnterprise fyStudies"><summary>Engineering evidence studio · linked MSA, DOE, RCA and heat review</summary><section class="fyEnterpriseBlock"><div class="studyHero"><div><small>ENGINEERING / VERIFIED SIMULATION EVIDENCE</small><h3>'+esc(names[plant])+' · Applied engineering studies</h3><p>Schedule paid gauge studies, run real modeled factor trials, review physical heat references and verify actual intervention outcomes. Every result is tied to the shared shift, not a separate exercise clock.</p></div><b>CAMPAIGN LINKED</b></div>'+(feedback?'<p class="note" role="status">'+esc(feedback)+'</p>':'')+'<div class="studyCards">'+card('Posted dimensional groups',e.groups,e.rows+' recent recorded shifts')+card('Prime output',n(e.prime)+' t',n(e.reject)+'% weighted reject loss')+card('Actual OEE',n(e.oee)+'%',n(e.mtbf)+' h core MTBF')+card('Supply lead time',n(e.lead)+' shifts',e.arrivals+' recorded PO receipts')+'</div><p>Advanced standalone lab tools remain available; use the real evidence exports below and in Engineering Labs. No unavailable history or actual customer specifications are fabricated.</p><button data-jump="fyLabs">Open all nine engineering labs</button></section><section class="fyEnterpriseBlock"><h3>Repeated-gauge study · crossed MSA</h3><p>Use 5–10 retained coupon references from the latest two actual measured product subgroups. Two fictional calibrated appraisers repeat each same coupon twice, with modeled repeatability and operator bias. Posted $250 study requires available QA; $450 calibration changes only future gauge variation, not physical pipe or automatic product release rules.</p><div class="row"><label>Product <select id="fyMSAProduct">'+products()+'</select></label><label>Characteristic <select id="fyMSAMetric">'+options(characteristics.map(m=>[m.key,m.name]))+'</select></label><button id="fyScheduleMSA" '+(opsLocked||msa?.status==='Scheduled'?'disabled':'')+'>Schedule repeated-gauge study · $250</button><button id="fyCancelMSA" '+(opsLocked||msa?.status!=='Scheduled'?'disabled':'')+'>Cancel study</button><button id="fyGaugeCalibrate" '+(opsLocked||!result||s.calibrated||s.calibrate?'disabled':'')+'>Schedule calibration · $450</button></div><p><b>Gauge:</b> '+(s.calibrated?'Modeled calibration completed':s.calibrate?'Calibration queued':'Standard modeled variation')+' · '+esc(msa?.status||'No study')+'</p>'+(result?'<div class="studyCards">'+card('% study variation GRR',n(result.studyVariation)+'%','Crossed ANOVA estimate')+card('% tolerance GRR',n(result.tolerancePercent)+'%','6σ / fictional tolerance width')+card('Distinct categories',n(result.ndc,0),result.parts+' coupon references')+card('Complete repeats',result.rows.length,'2 appraisers × 2 trials')+'</div>'+table(['Coupon','Batch','Appraiser','Repeat','Reference','Reading'],result.rows.slice(0,40).map(x=>[x.part,x.batch,x.j+1,x.r+1,n(x.reference,4),n(x.y,4)]),'No posted repeats.')+'<button id="fyMSAWorksheet">Export repeated-gauge worksheet CSV</button>':'<p>No posted repeated-gauge study yet. Enable managed quality and complete a producing shift first.</p>')+'</section><section class="fyEnterpriseBlock"><h3>Two-factor production trial · DOE</h3><p>Balanced 2 × 2 training trial (88%/100% pace, standard/boosted cooling), two actual qualifying shifts per treatment. Only the selected SKU counts; unavailable product, constrained speed, independent breakdown or process disturbance defers that trial. Results use actual prime/gross output and run hours, not invented responses.</p><div class="row"><label>Trial product <select id="fyDOEProduct">'+products()+'</select></label><button id="fyStartDOE" '+(opsLocked||doe?.status==='Running'?'disabled':'')+'>Start eight-run campaign trial</button><button id="fyCancelDOE" '+(opsLocked||doe?.status!=='Running'?'disabled':'')+'>Cancel trial</button><button id="fyAdoptDOE" '+(opsLocked||doe?.status!=='Complete'||doe.adopted!=null?'disabled':'')+'>Adopt lowest observed reject treatment</button></div><p><b>'+esc(doe?.status||'No trial')+'</b> · '+(doe?.runs.length||0)+'/8 qualifying shifts '+(policy?' · Current factor plan: '+esc(policy.label):'')+(doe?.last?.reason?' · Last attempt deferred: '+esc(doe.last.reason):'')+'</p>'+(summary?table(['Treatment','Qualifying shifts','Gross tons','Prime tons','Weighted reject %','Prime t / run hour'],summary.groups.map(t=>[t.label,t.count,n(t.gross),n(t.prime),n(t.reject),n(t.rate)]),'No qualifying data.'): '')+(summary?.effects?'<div class="studyCards">'+card('Pace main effect',n(summary.effects.pace)+' pp','Observed reject contrast')+card('Cooling main effect',n(summary.effects.cooling)+' pp','Observed reject contrast')+card('Interaction',n(summary.effects.interaction)+' pp','Descriptive factorial contrast')+card('Best observed treatment',summary.best.label,'User approval applies actual operating factors')+'</div>':'')+'<p class="muted">The trial overrides the actual pace and cooling settings while a selected product is released. The other operating decisions remain accountable. Observed contrasts are not proof of causation because equipment wear and industrial conditions change between shifts. Adoption changes the actual operating plan; no fictional savings or permanent unrealized defect reduction is booked.</p></section><section class="fyEnterpriseBlock"><h3>Root-cause follow-up · verify intervention and recurrence</h3><p>Choose a real recorded breakdown, quarantined batch or supplier delay. The matching CMMS service, batch verification or supplier order is scheduled in the existing operating system. An intervention must actually post, then four duty-relevant closed shifts are observed for recurrence. No root cause is established just by correlation.</p><div class="row"><label>Recorded case <select id="fyRCACase">'+options(candidates.map(x=>[x.id,x.title+' · shift '+(x.index+1)]))+'</select></label><button id="fyStartRCA" '+(opsLocked||!candidates.length?'disabled':'')+'>Open follow-up and schedule intervention</button></div>'+table(['Case','Recorded evidence','Actual intervention reference','Status','Observed shifts','Repeat count'],s.rca.slice().reverse().slice(0,30).map(x=>[x.id,x.source.title+' · '+x.source.evidence,x.reference+(x.intervention?' · '+x.intervention.detail:''),x.status,x.observations.length,x.observations.filter(v=>v.repeat).length]),'No recorded RCA follow-up.')+'</section>'+metallurgySection(g,r,opsLocked)+'<section class="fyEnterpriseBlock"><h3>Physical heat reference review · simulated QA</h3><p>Optional release gate for managed strip preparation. Enable only when the strip buffer is empty. Known receipt/transfer heat references await paid modeled review; opening unknown steel remains explicitly untracked. '+money(heatCost)+' fictional check posts only with available QA. Generated indices or chemistry are fictional training data, never actual measurements or a mill test certificate.</p><div class="row"><label><input id="fyHeatManaged" type="checkbox" '+(s.heatManaged?'checked':'')+' '+(opsLocked?'disabled':'')+'> Require reviewed heat references for managed strip preparation</label><button id="fySaveHeat" '+(opsLocked?'disabled':'')+'>Apply heat policy</button></div>'+table(['Heat ID','Receipt / source','Disposition','Reviewed shift','Strength index','Surface index','Action'],heats.map(h=>[h.heat,h.receipt+' · '+h.source,h.status,h.reviewed==null?'—':String(h.reviewed+1),n(h.strengthIndex,4),n(h.surfaceIndex,4),{html:h.status==='Awaiting review'&&!opsLocked&&g.trace?.raw?.some(x=>x.heat===h.heat&&x.remaining>0)?(s.heatPending.includes(h.heat)?'Queued':'<button data-heat-review="'+esc(h.heat)+'">Queue review · '+money(heatCost)+'</button>'):'—'}]),'No known heat records in the optional review program.')+'</section><section class="fyEnterpriseBlock"><h3>Empirical study evidence · recent actual records</h3>'+table(['Lab domain','Recorded metric','Scope'],[['MSA',result?result.rows.length+' repeated gauge readings':'No completed repeat worksheet','Reference-based simulated repeat readings'],['SPC',e.groups+' actual process subgroups','Managed quality subgroups'],['DOE',(doe?.runs.length||0)+' qualifying trials','Actual selected factors'],['OEE',n(e.oee)+'%','Earned / staffed hours'],['Reliability',n(e.mtbf)+' h MTBF · '+n(e.mttr)+' h MTTR','Core actual failures'],['RCA',s.rca.length+' follow-up cases','Intervention and recurrence'],['Supply chain',n(e.lead)+' shifts mean PO lead','Actual completed POs'],['Monte Carlo input',n(e.primeSD)+' t sample SD','Actual recent shift variability; no synthetic distribution asserted'],['Inference',n(e.checks)+'% vs '+n(e.noChecks)+'% rejects','With checks '+e.checksN+' / without '+e.noChecksN+' producing shifts; observational']],'No actual study evidence.')+'<button id="fyStudiesCSV">Export applied engineering evidence CSV</button></section></details>'
}
const csv=rows=>rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')
export function msaWorksheet(g){const m=state(g).msa;return csv([['Part','Operator','Repeat','Measurement','Reference','Batch'],...(m?.result?.rows||[]).map(x=>[x.part,x.j+1,x.r+1,x.y,x.reference,x.batch])])}
export function studiesCSV(g){
 const s=state(g),rows=[['Study','Reference','Shift','Status','Evidence','Value']]
 for(const m of [...s.msaHistory,...(s.msa?[s.msa]:[])])for(const x of m.result?.rows||[])rows.push(['MSA',m.id,m.completed+1,'Repeated gauge',x.part+' appraiser '+(x.j+1)+' trial '+(x.r+1),x.y])
 for(const d of [...s.doeHistory,...(s.doe?[s.doe]:[])])for(const r of d.runs)rows.push(['DOE',d.id,r.index+1,'Actual qualifying run',treatments[r.code].label+' · gross '+r.gross,r.reject])
 for(const x of s.rca){rows.push(['RCA',x.id,x.started+1,x.status,x.source.title,x.reference]);for(const v of x.observations)rows.push(['RCA monitoring',x.id,v.index+1,v.repeat?'Repeated':'No repeat',x.source.title,''])}
 for(const h of s.heats)rows.push(['Heat reference',h.heat,(h.reviewed??h.first)+1,h.status,h.receipt,h.strengthIndex??''])
 return csv(rows)
}
