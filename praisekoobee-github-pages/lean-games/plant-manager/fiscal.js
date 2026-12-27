import {parallelPlan,parallelPanel,requestLine,cancelLine,setLine,bookLineService,cancelLineService,parallelCSV} from './parallel-lines.js'
import {setOutbound,configureDocks,bookOutbound,cancelOutbound,outboundPlan,closeOutbound,outboundPanel,outboundCSV,outboundVisual} from './truck-scheduling.js'
import {configureStrategy,scheduleExpansion,cancelExpansion,strategyDirectAllowed,submitTender,markStrategy,closeStrategy,strategyPanel,strategyCSV} from './corporate-strategy.js'
import {metallurgyPlan,metallurgyCSV,quarantinedMetalT} from './metallurgy.js'
import {configureProcurement,approveContract,markProcurement,closeProcurement,procurementPanel,procurementCSV,quoteLabel,contractQuoteLabel} from './procurement.js'
import {configureInterlocks,acknowledgeTrip,requestVerification,cancelVerificationRequest,interlockPlan,closeInterlocks,interlockPanel,interlockCSV} from './interlocks.js'
import {departmentsPanel,departmentData} from './department-rooms.js'
import {configureFinishing,bookFinishCapacity,cancelFinishCapacity,finishingPlan,closeFinishing,finishingPanel,finishingCSV,finishingVisual} from './finishing.js'
import {portableDialog} from './portable-campaign.js'
import {configureDisruptions,disruptionPlan,scheduleMitigation,cancelMitigation,closeDisruptions,nextDisruptions,disruptionPanel,disruptionCSV} from './disruptions.js'
import {scheduleTraining,cancelTraining,setEmployeeObjective,reviewEmployee,leadershipDecision,competitiveReview,talentPanel,talentCSV,tuition} from './talent.js'
import {scheduleMSA,cancelMSA,scheduleGaugeCalibration,startDOE,cancelDOE,doePolicy,adoptDOE,beginRCA,setHeatManaged,scheduleHeatReview,configureMetallurgy,authorizeMetallurgyRecipe,markStudies,closeStudies,studiesPanel,msaWorksheet,studiesCSV} from './engineering-studies.js'
import {meetingData,recordMeeting,closeMeeting,meetingPanel,meetingCSV} from './management-meeting.js'
import {configureWeather,weatherPlan} from './weather-operations.js'
import {configureAuxiliary,queueAuxService,cancelAuxService,auxiliaryPlan,closeAuxiliary,auxiliaryPanel,auxiliaryCSV} from './auxiliary-scada.js'
import {configureFlow,flowPlan,closeFlow,productionFlowPanel,flowCSV} from './production-flow.js'
import {configureCredit,queueCollection,cancelCollection,markCredit,closeCredit,creditPanel,creditCSV} from './working-capital.js'
import {configurePredictive,triggerConditionOrders,predictivePlan,closePredictive,predictivePanel,reliabilityCSV,conditionEvidenceCSV} from './predictive-maintenance.js'
import {setSafetyTargets,safetyScorecardCSV} from './safety-scorecard.js'
import {pipe,initial,next,events,drawEvent,jobs,machines} from './engine.js'
import {renew} from './annual.js'
import {panel} from './safety.js'
import {enableSafetyManagement,reportObservation,investigateSafety,scheduleSafetyAction,completeSafetyTraining,verifySafetyAction,reviewSafetyEffectiveness,safetyManagementPlan,closeSafetyManagement,safetyManagementPanel,safetyManagementCSV} from './safety-management.js'
import {names,certificate} from './career.js'
import {campaignKey,legacySources,createCampaign,advanceCampaign,setClock,extendCampaign,reportRow,expenses,date,stamp,storageLabel} from './campaign.js'
import {playYear as playLegacyYear} from './legacy-fiscal.js'
import {livingState,clockLabel,radioMessages,departmentStatus} from './living-yard.js'
import {campus,campusDepartments} from './campus.js'
import {installSceneFullscreen} from './scene-fullscreen.js'
import {archiveThreshold,isArchive,parseStored,revisionOf,readCampaign,readPreviousCampaign,writeArchive} from './campaign-storage.js'
import {careerPanel,enableCareer,pauseCareer,syncAuthority,projectAllowed,actionAllowed,promotionStatus,answerInterview,setObjective,annualAppraisal,saveTargets,submitCapital,reviewCapital,recordCapitalOutcome,reconcileBoard,transferOrder,transferKit} from './executive.js'
import {financePanel,saveFinanceBudget,financeCSV} from './corporate-finance.js'
import {treasuryPanel,enableTreasury,scheduleFinancing,cancelFinancing,markFinancing,closeFinancing,treasuryCSV,loanProducts,financingAllowed,queuedFinancing,corporateDebt,corporateEquity} from './treasury.js'
import {traceProjection,commitTrace,tracePanel,traceLive,traceCSV} from './material-trace.js'
import {qualityProjection,commitQuality,setQualityEnabled,scheduleVerification,cancelVerification,qualityPanel,qualityCSV,verificationFee} from './quality-inspection.js'
import {enterprisePanel,setManagedSupply,placePurchase,cancelPurchase,plannedCoilDelivery,reconcilePurchases,planMaintenance,cancelMaintenance,dueMaintenance,reconcileMaintenance} from './enterprise.js'
import {ensureCampaignId,engineeringPanel,getStudy,applyUnifiedStudy,labRecordsCSV} from './engineering.js'
import {scadaFrame,liveSeries,scadaClose,scadaPanel,scadaHTML} from './scada.js'
import {componentFor} from './components.js'
import {setManagedParts,partPurchase,cancelPartPurchase,sparePlan,closeParts,sparePanel,spareCSV,partQuote,partsCommitted} from './spare-parts.js'
import {partLead,partFor,partSuppliers} from './spare-catalog.js'
import {physicalPlan,physicalPanel,bookPhysical,cancelPhysical,physicalCSV,physicalCommitted,syncPhysical} from './physical-logistics.js'
import {shiftLighting,lightingLabel} from './shift-lighting.js'
import {workforcePlan,setWorkforceEnabled,recordAbsence,endAbsence,assignRelief,releaseRelief,bookRelief,cancelRelief,closeWorkforce,workforcePanel,workforceRole,workforceCSV,assignedWorker} from './workforce.js'

const staffed=rows=>rows.reduce((sum,r)=>sum+(r.staffedHours??12),0)
const money=v=>v.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})
export function season(start){
 const g={start,index:0,mill:initial(),rows:[],speed:3600,span:'shift',pace:1,quality:true}
 const end=date(g)
 end.setUTCFullYear(end.getUTCFullYear()+1)
 g.limit=(end-date(g))/43200000
 return g
}
export function boundary(g){
 const d=date(g),i=g.index
 const month=Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1)
 return Math.min(g.limit,({shift:i+1,day:i-i%2+2,week:i-i%2+14,month:(month-date(g,0))/43200000,year:g.limit})[g.span])
}
export function operatingPlan(g){
 const s=g.mill,wear=Math.max(...s.wear),base=g.plan||{},automatic=g.auto!==false,booked=s.calendar?.[s.day]
 const hse=safetyManagementPlan(g),weather=weatherPlan(g),disruption=disruptionPlan(g),physical=physicalPlan(g,hse,weather,disruption),parts=sparePlan(g,hse,weather,disruption),workforce=workforcePlan(g),buy=!g.parts?.enabled&&(automatic?s.kits<2:!!base.buy)
 if(parts&&physical)parts.physical=physical
 const doe=doePolicy(g),flow=flowPlan(g,physical,hse,workforce),predictive=predictivePlan(g,{hse,parts,workforce,buy,booked}),work=predictive?(g.cmms?.orders||[]).find(w=>w.id===predictive.selected):dueMaintenance(g)
 return {...base,parallel:parallelPlan(g),outbound:outboundPlan(g),metallurgy:metallurgyPlan(g),physical,hse,predictive,flow,weather,disruption,finishing:finishingPlan(g),interlocks:interlockPlan(g),doe,extra:0,scadaHold:!!g.scadaHold,quality:g.quality,pace:doe?.pace??g.pace,cooling:doe?.cooling??base.cooling??0,project:projectAllowed(g,g.project||0)?(g.project||0)-1:-1,tech:booked?.tech??work?.tech??base.tech??0,slots:base.slots??2,delivery:plannedCoilDelivery(g,automatic?(s.stock-quarantinedMetalT(g)<250?240:0):(base.delivery??0)),drill:base.drill??-1,buy,parts,maintenanceReference:booked?null:work?.id,service:booked?.service??work?.asset??(automatic?(predictive?-1:wear>=70?s.wear.indexOf(wear):-1):(base.service??-1)),component:booked?null:work?.component??null,componentModel:!!s.components||(g.componentModel??!g.elapsed),workforce}
}
export function prepare(g,random=Math.random){
 g.componentModel??=!!g.mill.components||!g.elapsed
 const s={...g.mill,inspectionHold:!!(g.mill.inspectionHold||g.manualQualityHold),reviews:(g.labReviews||[]).filter(x=>x.index===g.index).map(x=>({...x,day:g.mill.day})),log:[],tasks:(g.actions||[]).filter(t=>t.closed==null||t.closed===g.index).map(t=>({created:true,due:g.mill.day+t.due-g.index,budget:t.budget,done:t.closed===g.index?g.mill.day:null}))}
 let plan=operatingPlan(g),base=next(s,plan,true)
 const auxiliary=auxiliaryPlan(g,base.log.at(-1),plan,random)
 if(auxiliary){plan={...plan,auxiliary};base=next(s,plan,true)}
 if(g.failureRoll==null)g.failureRoll=random()
 const failure=g.failureRoll<base.log.at(-1).risk,after=failure?next(s,plan,true,true):base
 const qa=qualityProjection(g,after.log.at(-1),after)
 if(!qa){markStudies(g,after.log.at(-1),plan.doe);markProcurement(g,after.log.at(-1),after);markStrategy(g,after.log.at(-1),after);markCredit(g,after.log.at(-1),after);markFinancing(g,after.log.at(-1));return after}
 const adjusted=qa.blocked.length||qa.globalHold||qa.fee?next(s,{...plan,qaBlockedOrders:qa.blocked,qaGlobalHold:qa.globalHold,qaVerificationCost:qa.fee},true,failure):after
 adjusted.log.at(-1).qaInspection=qa;markStudies(g,adjusted.log.at(-1),plan.doe);markProcurement(g,adjusted.log.at(-1),adjusted);markStrategy(g,adjusted.log.at(-1),adjusted);markCredit(g,adjusted.log.at(-1),adjusted);markFinancing(g,adjusted.log.at(-1));return adjusted
}
export function closeShift(g,after,random=Math.random,plant=0){
 const r=after.log.pop()
 r.misses=g.safetyMisses||0;r.stage=r.safety?4:0;if(r.safety)r.events.push('Safety review completed · '+r.misses+' incorrect responses');after.strikes=(after.strikes||0)+r.misses
 delete after.tasks
 closeSafetyManagement(g,r);closeStrategy(g,r);closeCredit(g,r,after);closeFinancing(g,r);closeMeeting(g,r)
 g.rows.push(reportRow({...g,mill:after},r,after.orders))
 reconcilePurchases(g,r);commitTrace(g,r,after,plant);closeProcurement(g,r);closeFlow(g,r);closeFinishing(g,r);closeOutbound(g,r);if((r.physical?.departures.some(s=>s.kind==='coil')||r.physical?.arrivals.some(s=>s.kind==='coil'))&&r.trace?.status!=='Reconciled')throw Error('Physical coil transfer could not reconcile');commitQuality(g,r);closeParts(g,r);reconcileMaintenance(g,r);closePredictive(g,r);if(r.parts?.deferred.length&&g.mill.calendar?.[g.mill.day]){const b=g.mill.calendar[g.mill.day];if(!g.cmms?.orders?.some(w=>['Scheduled','Overdue','Waiting for parts'].includes(w.status)&&w.asset===b.service&&!w.component)){g.cmms=structuredClone(g.cmms||{next:1,orders:[]});g.cmms.orders.push({id:'WO-'+String(g.cmms.next++).padStart(5,'0'),asset:b.service,tech:b.tech??0,created:g.index,due:g.index,status:'Waiting for parts',source:'Deferred engineering booking'})}}closeWorkforce(g,r);closeInterlocks(g,r);closeDisruptions(g,r);recordCapitalOutcome(g,r,after);r.scada=scadaClose(g,r,shiftVisual);closeAuxiliary(g,r);closeStudies(g,r);g.scadaAcks=[];after.inspectionHold=!!g.mill.inspectionHold;g.history??=[];g.history.push({...r,date:stamp(g),shift:g.index%2?'Night':'Day',index:g.index})
 g.index++;g.project=0
 g.plan??={};for(const k of ['rush','buy'])g.plan[k]=false;g.plan.service=-1;g.plan.drill=-1
 if(after.day>30){g.cycle=(g.cycle??0)+1;g.closedCycles??=[];g.closedCycles.push({cycle:g.cycle,orders:after.orders,contracts:after.contracts||[],reviews:after.reviews||[]});after.contracts=[];after.reviews=[];renew(after,g.cycle)}
 drawEvent(after,random())
 g.mill=after;nextDisruptions(g)
 if(r.predictive){r.predictive.generated=triggerConditionOrders(g);for(const id of r.predictive.generated)r.events.push(id+' created from recorded component condition for upcoming shift')}
 for(const k of ['failureRoll','auxRolls','stage','retry','choice','ack','elapsed','reviewed','safetyMisses','componentModel'])delete g[k]
}
// Derived from the same production row: no independent visual simulation clock.
export function shiftVisual(g,r,minutes){
 if(!r)return {hour:(g.index%2?19:7),active:false,good:0,yard:0,shipping:false,fault:false,service:false,phase:'Standby'}
 const elapsed=Math.min(r.hours,minutes/60),holdAt=r.stopAt||2
 const safety=r.safety&&elapsed>=holdAt&&elapsed<holdAt+r.safety
 const t=elapsed-(r.safety?Math.min(r.safety,Math.max(0,elapsed-holdAt)):0)
 let cursor=0,good=0,runHours=0,phase='Idle',orderId=null
 function step(h,label){const v=Math.min(h,Math.max(0,t-cursor));if(t>=cursor&&t<cursor+h)phase=label;cursor+=h;return v}
 step(r.pm,'Service');step(r.repair,'Repair');step(r.eventHours,'Disruption')
 for(const lot of (r.parallel?.primary?.lots||r.lots)){step(lot.setup,'Changeover');const hours=step(lot.hours,'Rolling');if(phase==='Rolling'&&hours<lot.hours&&t>=cursor-lot.hours)orderId=lot.id;good+=lot.hours?lot.good*hours/lot.hours:0;runHours+=hours}
 if(safety)phase='Safety hold';else if(r.hse?.lineHold&&phase==='Idle')phase='Safety management hold';else if(r.scadaHold&&phase==='Idle')phase='Manager line hold';else if(r.workforceHold&&phase==='Idle')phase='Workforce line hold';else if(r.interlocks?.rollingHold&&phase==='Idle')phase='Latched interlock hold'
 const primaryGood=good
 // Additional lines use their own timeline, not the primary line's cursor.
 for(const l of r.parallel?.lines||[]){
  let lineTime=Math.max(0,elapsed-Math.min(l.safety,Math.max(0,elapsed-holdAt))-l.pm-l.repair-l.eventHours)
  for(const lot of l.lots){lineTime-=lot.setup;const hours=Math.min(lot.hours,Math.max(0,lineTime));good+=lot.hours?lot.good*hours/lot.hours:0;lineTime-=lot.hours}
 }
 const receiving=elapsed<1&&(r.received+r.expedited+(r.transferInT||0))>0
 const outbound=outboundVisual(r,elapsed),shipping=outbound?outbound.shipping:elapsed>=Math.max(0,r.hours-.5)&&r.shipped>0
 return {hour:((g.index%2?19:7)+elapsed)%24,active:phase==='Rolling',good,primaryGood,yard:Math.max(0,r.openYard+good-(outbound?outbound.shipped:shipping?r.shipped:0)),shipping,receiving,elapsed,runHours,orderId,phase,fault:phase==='Repair'||!!safety||phase==='Safety management hold',service:phase==='Repair'||phase==='Service'}
}
const duties=['Recover missed tonnage','Inspect equipment wear','Review seam rejects','Verify corrective actions','Confirm loading slots','Review cash variance','Arrange relief crew']
const leads=['Luis · Production','Alex · Maintenance','Sam · Quality','Ada · Safety','Priya · Logistics','Maya · Finance','Jo · HR']
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const shiftName=(g,i)=>stamp(g,i)+(i%2?' night':' day')
function handoff(g,r,locked){
 const tasks=g.actions||[],open=tasks.filter(t=>t.closed==null)
 const reportRoles=['production','maintenance','quality','safety','logistics',null,null]
 const currentCrew=r?.workforce||workforcePlan(g)
 const shiftLeads=currentCrew?leads.map((lead,i)=>{const role=reportRoles[i],name=role&&assignedWorker(currentCrew,role)?.name;return role?(name||'Unstaffed')+' · '+lead.split(' · ')[1]:lead}):leads
 const last=g.rows.at(-1)
 const reports=r?[
  last?last.tons.toFixed(1)+' prime t last shift':r.good.toFixed(1)+' prime t forecast',
  machines[r.critical]+' · '+Math.round(r.risk*100)+'% failure risk'+(r.parts?' · '+r.parts.deferred.length+' PM parts deferrals':'')+(r.auxiliary?' · '+r.auxiliary.failures+' auxiliary faults forecast':''),
  (100*r.defect).toFixed(2)+'% rejects forecast'+(r.qaInspection?' · '+r.qaInspection.blocked.length+' quarantined orders':''),
  (r.safety?r.safety+' h safety drill':'No drill scheduled')+(r.hse?' · '+r.hse.holds.length+' persistent restriction(s) · '+r.hse.overdue.length+' overdue safety cases':''),
  r.waiting+' orders waiting after dispatch',
  money(r.cashNet??r.net)+' forecast cash flow',
  r.workforce?(r.workforce.filled+'/'+r.workforce.required+' posts covered · '+(r.workforce.rosterSize-r.workforce.present)+' absent · '+money(r.workforce.premium)+' relief'):r.incident===4?(g.mill.eventResponse?'Relief crew booked':'Slitter crew absent'):'Regular crew scheduled'
 ]:[]
 const options=items=>items.map((x,i)=>'<option value="'+i+'">'+x+'</option>').join('')
 const due=open.filter(t=>t.due<=g.index).length
 const spent=g.rows.reduce((a,b)=>a+(b.actionSpend||0)+(b.escalationCost||0),0)
 return '<details id="fyHandover" class="fyBrief" '+(!locked||due?'open':'')+'><summary>Shift handover · '+open.length+' open · '+due+' due or overdue · '+money(spent)+' spent</summary>'+
 (r?'<div class="roundtable">'+reports.map((text,i)=>'<div><b>'+shiftLeads[i]+'</b><p>'+text+'</p></div>').join('')+'</div>':'')+
 (r&&!locked?'<div class="row"><label>Action <select id="duty">'+options(duties)+'</select></label><label>Owner <select id="owner">'+options(shiftLeads)+'</select></label>'+
 '<label>Due date <input required id="dueDate" type="date" min="'+stamp(g)+'" value="'+stamp(g,Math.min(g.index+1,g.limit-1))+'" max="'+stamp(g,g.limit-1)+'"></label>'+
 '<label>Shift <select id="dueShift"><option value="0">Day</option><option value="1" '+(!(g.index%2)||g.index===g.limit-1?'selected':'')+'>Night</option></select></label>'+
 '<label>Budget ($) <input required type="number" min="0" step="1" value="0" id="fyBudget"></label><button id="assignFY">Assign</button></div>'+
 '<p>Complete before starting a shift to charge its budget. Each overdue action costs $250 per shift until closed. Actions do not release safety holds or perform repairs.</p>':'')+
 tasks.map((t,i)=>t.closed!=null?'':'<p class="'+(t.due<g.index?'alert':'note')+'">'+duties[t.duty]+(t.note?' · '+esc(t.note):'')+' · '+shiftLeads[t.owner]+' · '+money(t.budget)+' · '+(t.due<g.index?'Overdue':'Due')+' '+shiftName(g,t.due)+(locked?'':' <button data-finish="'+i+'">Complete</button>')+'</p>').join('')+
 (tasks.length>open.length?'<details><summary>Completed actions</summary>'+tasks.filter(t=>t.closed!=null).reverse().map(t=>'<p>'+shiftName(g,t.closed)+' · '+duties[t.duty]+(t.note?' · '+esc(t.note):'')+' · '+(g.workforce?leads[t.owner].split(' · ')[1]:leads[t.owner])+' · '+money(t.budget)+'</p>').join('')+'</details>':'')+'</details>'
}
export async function playYear(site,name,onClose=()=>{},storage=localStorage){
 let loaded,archived=false
 try{archived=isArchive(parseStored(storage.getItem(campaignKey)));loaded=await readCampaign(storage,campaignKey)}
 catch(e){
  const unavailable=document.createElement('dialog');unavailable.className='fiscal unifiedCampaign';document.body.append(unavailable)
  unavailable.innerHTML='<h2>Campaign save unavailable</h2><p>The existing save could not be verified. It has not been overwritten. Try reopening this browser or export the previous archived revision if available.</p><p id="archiveRecoveryStatus" role="status"></p><button id="downloadPrior">Download previous archive</button> <button id="closeArchiveError">Close</button>'
  unavailable.querySelector('#downloadPrior').onclick=async()=>{const status=unavailable.querySelector('#archiveRecoveryStatus');try{const prior=await readPreviousCampaign(storage,campaignKey);if(!prior){status.textContent='No previous archived revision is available.';return}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(prior,null,2)],{type:'application/json'}));a.download='ERW-previous-campaign.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);status.textContent='Previous revision downloaded.'}catch{status.textContent='The browser archive is currently inaccessible.'}}
  unavailable.querySelector('#closeArchiveError').onclick=()=>unavailable.close();unavailable.onclose=()=>unavailable.remove();unavailable.showModal();return
 }
 let parallelOpen=false,parallelFeedback='',outboundOpen=false,outboundFeedback=''
 let campaign=loaded,active=campaign?.active??site,g=campaign?.mills[active],running=false,tick=0,after,forecasts=[],lastSave=0,preview=null,previewHost=null,previewFrame=0,error='',visualOpen=false,cameraIndex=0,operationsOpen=false,lineOpen=false,lineView='plant',line=null,lineHost=null,disposeLineFullscreen=null,overviewMode=false,overview=null,overviewHost=null,disposeOverview=null,overviewSelected=-1,labsOpen=false,enterpriseOpen=false,procurementOpen=false,procurementFeedback='',predictOpen=false,predictFeedback='',workforceOpen=false,talentOpen=false,talentFeedback='',disruptionsOpen=false,disruptionFeedback='',workforceFeedback='',spareOpen=false,spareFeedback='',physicalOpen=false,physicalFeedback='',treasuryOpen=false,treasuryFeedback='',creditOpen=false,creditFeedback='',flowOpen=false,flowFeedback='',finishOpen=false,finishFeedback='',auxOpen=false,auxFeedback='',meetingOpen=false,meetingFeedback='',roomOpen=false,roomKind='workshop',departmentRoom=null,departmentHost=null,roomLoad=0,disposeDeptFullscreen=null,meetingRoom=null,meetingHost=null,disposeMeetingFullscreen=null,studiesOpen=false,studiesFeedback='',hseOpen=false,hseFeedback='',enterpriseFeedback='',traceOpen=false,traceQuery='',traceForecast=null,qualityOpen=false,qualityFeedback='',qualitySelection={sku:0,key:'wall'},financeOpen=false,financeScope='corporate',financePeriod='all',financeFeedback='',careerOpen=false,careerFeedback='',interlockOpen=false,interlockFeedback='',scadaOpen=false,scadaSelected='welder',scadaKey=''
 let strategyOpen=false,strategyFeedback=''
 let savedRevision=campaign?.revision??0,conflicted=false,saving=null,saveQueued=false,saveFailed=false,closing=false
 const sources=legacySources(storage),box=document.createElement('dialog')
 box.className='fiscal unifiedCampaign';document.body.append(box)
 const find=id=>box.querySelector('#'+id)
 const button=(id,label)=>'<button id="'+id+'">'+label+'</button>'
 const storageFailure=e=>{running=false;saveFailed=true;if(String(e?.message).includes('Another tab')){conflicted=true;error='Another tab has newer campaign progress. Close and reopen this view.'}else error='Browser storage unavailable. Export the unified save before closing.';if(find('fySaveStatus'))find('fySaveStatus').textContent=error;if(find('fyCloseUnsaved')&&!conflicted)find('fyCloseUnsaved').hidden=false}
 const saved=()=>{saveFailed=false;error='';if(find('fyCloseUnsaved'))find('fyCloseUnsaved').hidden=true;if(find('fySaveStatus'))find('fySaveStatus').textContent=archived?'Saved to browser archive · both mills':'Saved locally · both mills'}
 const save=()=>{
  if(!campaign||conflicted)return
  ensureCampaignId(campaign);campaign.active=active
  if(saving){saveQueued=true;return saving}
  try{
   if(revisionOf(storage.getItem(campaignKey))!==savedRevision)throw Error('Another tab has newer campaign progress.')
   if(!archived){
    campaign.revision=savedRevision+1;const raw=JSON.stringify(campaign)
    if(raw.length<archiveThreshold){try{storage.setItem(campaignKey,raw);savedRevision=campaign.revision;saved();return}catch(e){if(!globalThis.indexedDB)throw e}}
    archived=true
   }
   const snapshot=structuredClone(campaign);snapshot.revision=savedRevision+1
   if(find('fySaveStatus'))find('fySaveStatus').textContent='Saving both mills to browser archive…'
   saving=writeArchive(storage,campaignKey,snapshot,savedRevision).then(()=>{savedRevision=snapshot.revision;campaign.revision=savedRevision;saved()}).catch(storageFailure).finally(()=>{saving=null;if(saveQueued&&!conflicted&&!saveFailed){saveQueued=false;save()}})
   return saving
  }catch(e){storageFailure(e)}
 }
 async function requestClose(){
  if(closing)return;closing=true;running=false;save()
  while(saving)await saving
  if(saveFailed&&!conflicted){closing=false;return}
  box.close()
 }
 const selectMill=i=>{active=i;g=campaign.mills[i];campaign.active=i;enterpriseFeedback='';predictFeedback='';workforceFeedback='';qualityFeedback='';spareFeedback='';physicalFeedback='';treasuryFeedback='';creditFeedback='';flowFeedback='';auxFeedback='';meetingFeedback='';studiesFeedback='';hseFeedback=''}
 const clockPatch=patch=>{setClock(campaign,patch);g=campaign.mills[active]}
 function setup(){
  const counts=sources.legacy.map((m,i)=>names[i]+': '+(m?.log?.length||0)+' closed shifts').join(' · ')
  const fiscal=sources.fiscal.map((f,i)=>f?'<option value="fiscal'+i+'" '+(f.elapsed?'disabled':'')+'>'+names[i]+' saved financial year · '+f.start+' · '+f.index+' shifts'+(f.elapsed?' (shift in progress)':'')+'</option>':'').join('')
  box.innerHTML='<h2>Unified industrial campaign</h2><p>One shared day/night clock for North and South. Both mills close each shift together. Choose which prior history to carry forward; original browser saves are retained unchanged.</p><label>Starting point <select id="source"><option value="legacy" '+(sources.old?.live?'disabled':'')+'>Continue 30-day campaign'+(sources.old?.live?' (finish current shift first)':'')+'</option>'+fiscal+'<option value="fresh">Start a new unified campaign</option></select></label><p>'+counts+'</p><label>First month (undated 30-day records are mapped to sequential shift slots) <input type="month" id="startMonth" required min="2000-01" max="2099-12" value="'+new Date().toISOString().slice(0,7)+'"></label><p>Matching fiscal calendars can be combined; different or in-progress fiscal saves remain separate backups. Missing historic shifts are not fabricated.</p><p id="migrationError" role="alert"></p>'+button('begin','Start unified campaign')+' <a class="guideLink" href="help.html" target="_blank" rel="noopener">Help Guide ↗</a>'+' '+button('exit','Close')+(sources.fiscal[site]?button('oldYear','Open original '+names[site]+' year'):'')+button('backup','Export original saves')+' '+button('fyPortable','Import portable campaign')
 }
 function holdReason(m,a){
  const r=a.log.at(-1)
  return m.mill.event&&!m.choice?'Event decision':r.safety&&(m.stage||0)<3?'Safety exercise':r.failures&&!m.ack?'Failure acknowledgment':(m.actions||[]).some(t=>t.closed==null&&t.due<=m.index)&&m.reviewed!==m.index?'Handover review':''
 }
 function drawPreview(){
  if(roomOpen&&departmentRoom)departmentRoom.update(departmentData(campaign,active,after?.log.at(-1),roomKind))
  if(!box.open||!find('fyYard')||(!visualOpen&&!lineOpen&&!find('fyTraceability')?.open))return
  const r=after?.log.at(-1),v=shiftVisual(g,r,g.elapsed||0),state=livingState(g,r,v,!running),journey=traceLive(traceForecast,r,v,state);state.trace=journey
  if(overview&&overviewMode&&visualOpen)overview((g.index*720+(g.elapsed||0))/4,v.hour,v.active&&running,v.yard,v.shipping,{name:names[active],selected:overviewSelected,coils:state.coilStock,phase:v.phase,fault:v.fault,receiving:state.receiving,weather:state.weather});
  if(preview&&visualOpen&&!overviewMode)preview.draw((g.index*720+(g.elapsed||0))/4,v.hour,v.active&&running,v.yard,v.shipping,v.fault,v.service,state)
  if(line&&lineOpen){const phaseFault=v.phase==='Repair',failing=phaseFault?['forming','welder','saw'][r.station]:'',order=g.mill.orders.find(o=>o.id===v.orderId),inspection=state.current.find(e=>e.kind==='inspection'),finish=finishingVisual(r,v.elapsed||0,running);line.update({finishActivity:finish,enhancedCrew:true,workforceCoverage:r?.workforce?.coverage??null,lightingHour:v.hour,lightingWeather:state.weather,crewChecks:running&&v.active||!!inspection,transferProgress:v.good/3,yardTons:v.yard,inspecting:!!inspection||!!finish?.inspection,inspectionProgress:finish?.inspection?finish.fraction:inspection?Math.max(0,Math.min(1,((v.elapsed||0)-inspection.start)/(inspection.end-inspection.start))):0,materialReceiving:state.receiving||state.staging,receivingProgress:Math.min(1,v.elapsed||0),productSku:order?.sku,orderLabel:order?'#'+order.id+' · '+pipe[order.sku].name+(journey.batchTag?' · '+journey.batchTag:''):'No active order',running:running&&v.active,unsafe:v.fault,reject:!!(v.active&&r.defect>.03),reading:v.active?Math.round(100*r.pace)+'%':'HOLD',call:failing?'fault-'+failing:'',values:{speed:running&&v.active?20*r.pace:0},readouts:finish?.readouts||{inspection:v.active?Math.round(10000*r.defect)/100+'% reject risk':'HOLD',lab:v.active?'SAMPLE':'READY'},simulatedSeconds:(g.index*720+(g.elapsed||0))*60,simulatedTravel:(v.runHours||0)*3600*r.pace});find('fyLineStatus').textContent=lightingLabel(shiftLighting(v.hour,state.weather))+' · '+v.phase+' · '+v.good.toFixed(1)+' prime t · '+Math.round(100*r.pace)+'% requested model throughput'+(running?'':' · paused') }
  const finishHUD=find('fyFinishHUD');if(finishHUD)finishHUD.textContent=finishingVisual(r,v.elapsed||0,running)?.label||'Standard finishing assumed; enable Pipe finishing to manage real simulated downstream capacities.'
  for(const [id,value] of [['fyTraceLive',journey.yard],['fyYardTrace',journey.yard],['fyLineTrace',journey.line]]){const el=find(id);if(el)el.textContent=value}
  const label=find('fyVisualStatus');if(label)label.textContent=lightingLabel(shiftLighting(v.hour,state.weather))+' · '+v.phase+' · '+v.good.toFixed(1)+' prime t · '+v.yard.toFixed(1)+' t yard · '+state.weather+(running?'':' · paused')
  const metrics=find('fyYardMetrics');if(metrics)metrics.textContent=state.coilStock.toFixed(1)+' t coil balance · '+((r?.received||0)+(r?.expedited||0)+(r?.transferInT||0)).toFixed(0)+' t inbound this shift · '+(r?.shipped||0).toFixed(1)+' t customer dispatch'+(r?.transferOutT?' · '+r.transferOutT.toFixed(1)+' t interplant outbound':'')+(state.muster?' · Training muster '+state.musterCount+' / '+state.presentCrew:'')
  const dept=find('fyDept');if(dept&&r){const d=departmentStatus(cameraIndex===11?0:cameraIndex===12?8:cameraIndex,g,r);const html='<strong>'+esc(d.name)+'</strong><span>'+esc(d.summary)+'</span><small>'+esc(d.help)+'</small><button data-jump="'+(cameraIndex===5?'fySpares':cameraIndex===6?'fyQuality':'fyOperations')+'">'+(cameraIndex===5?'Maintenance stores':cameraIndex===6?'Quality laboratory':'Operations plan')+'</button>';if(dept.dataset.rendered!==html){dept.innerHTML=html;dept.dataset.rendered=html}}
  const radio=find('fyRadio');if(radio){const messages=radioMessages(state.all,g.index,v.elapsed||0,r?.workforce);const html=messages.map(e=>'<div><time>'+e.time+'</time> <b>'+esc(e.speaker)+'</b> · '+esc(e.message)+'</div>').join('');if(radio.dataset.rendered!==html){radio.innerHTML=html;radio.dataset.rendered=html}}
  const feed=find('fyTimeline');if(feed){
   const cards=(list,caption)=>'<section><b>'+caption+'</b>'+(list.length?list.map(e=>'<div><time>'+clockLabel(g.index,e.start)+'</time><span><strong>'+esc(e.title)+'</strong><small>'+esc(e.detail)+'</small></span></div>').join(''):'<small>None in this interval</small>')+'</section>'
   const html=cards(state.current,'Happening now')+cards(state.upcoming,'Upcoming')+cards(state.completed,'Completed in this shift')
   if(feed.dataset.rendered!==html){feed.innerHTML=html;feed.dataset.rendered=html}
  }
 }
 function operatingControls(r,locked){
  const p=g.plan||{},q=g.mill.orders.filter(o=>o.release<=g.mill.day&&!o.ship&&o.left>1e-7),option=(n,v,label)=>'<option value="'+n+'" '+(n===v?'selected':'')+'>'+label+'</option>'
  return '<details id="fyOperations" class="fyOperations"><summary>Operations plan · '+q.length+' released orders · '+r.waiting+' awaiting dispatch</summary><fieldset '+(locked?'disabled':'')+'><div class="row"><label>Dispatch slots <select id="fySlots">'+[0,1,2,3].map(n=>option(n,p.slots??2,n)).join('')+'</select></label><label><input type="checkbox" id="fyRush" '+(p.rush?'checked':'')+'> Express coils · $3,200</label><label><input type="checkbox" id="fySecond" '+(p.second?'checked':'')+'> Slitting relief · $1,800</label></div><div class="row"><label>Power mode <select id="fyPower">'+['Full power','Demand limit','Economy'].map((v,i)=>option(i,p.power??0,v)).join('')+'</select></label><label>Air mode <select id="fyAir">'+['Standard','Economy'].map((v,i)=>option(i,p.air??0,v)).join('')+'</select></label><label>Cooling <select id="fyCooling">'+['Standard','Economy','Enhanced'].map((v,i)=>option(i,p.cooling??0,v)).join('')+'</select></label></div><p>Plan forecasts update before a shift; the plan is locked after the clock starts.</p><div class="scroll"><table><tr><th>Order</th><th>Pipe</th><th>Remaining t</th><th>Demand day due</th><th>Priority</th></tr>'+q.map((o,i)=>'<tr><td>#'+o.id+'</td><td>'+pipe[o.sku].name+'</td><td>'+o.left.toFixed(1)+'</td><td>'+o.due+'</td><td><button data-priority="'+o.id+'" '+(!i?'disabled':'')+'>Run first</button></td></tr>').join('')+'</table></div></fieldset></details>'
 }
 function drawScada(){
  if(!box.open||!scadaOpen||!find('scadaFlow')||!after)return
  const r=after.log.at(-1),key=[active,g.index,Math.floor(g.elapsed||0),scadaSelected,running,g.pace,g.scadaHold,g.manualQualityHold,g.scadaAcks?.length,r.good,r.cost,r.response].join('|');if(key===scadaKey&&find('scadaFlow').dataset.rendered)return;scadaKey=key;const v=shiftVisual(g,r,g.elapsed||0),frame=scadaFrame(g,r,{...v,running}),series=liveSeries(g,r,scadaSelected,g.elapsed||0,shiftVisual),parts=scadaHTML(g,r,frame,scadaSelected,series,running||!!g.elapsed)
  for(const [id,value] of [['scadaFlow',parts.flow],['scadaUtilities',parts.utilities],['scadaAsset',parts.asset],['scadaAlarms',parts.alarm],['scadaTrend',parts.trend]]){const el=find(id);if(el.dataset.rendered!==value){el.innerHTML=value;el.dataset.rendered=value}}
  const status=find('scadaAndon');status.textContent=parts.status;status.dataset.signal=parts.status.toLowerCase()
 }
 function report(){
  const totals={}
  let cash=0,tons=0
  for(const r of g.rows){
   const m=r.date.slice(0,7),t=totals[m]??={count:0,tons:0,cash:0,earned:0,staffed:0}
   t.count++;t.staffed+=r.staffedHours??12;t.tons+=r.tons;t.cash+=(r.cashNet??r.net);t.earned+=r.earned
   cash+=(r.cashNet??r.net);tons+=r.tons
  }
  return '<h3>Campaign to date · '+g.index+' / '+g.limit+' shifts · '+tons.toFixed(1)+' prime t · '+money(cash)+' cash flow</h3>'+
  '<progress max="'+g.limit+'" value="'+g.index+'"></progress>'+
  '<div class="scroll"><table><tr><th>Month</th><th>Shifts</th><th>Prime t</th><th>OEE</th><th>Net cash</th></tr>'+
  Object.entries(totals).reverse().map(([m,t])=>'<tr><td>'+m+'</td><td>'+t.count+'</td><td>'+t.tons.toFixed(1)+'</td><td>'+(100*t.earned/(t.staffed)).toFixed(1)+'%</td><td>'+money(t.cash)+'</td></tr>').join('')+'</table></div>'
 }
 function clock(){
  const minutes=Math.floor(g.elapsed||0)+(g.index%2?1140:420)
  find('fyClock').textContent=stamp(g,g.index+2*Math.floor(minutes/1440))+' · '+String(Math.floor(minutes/60)%24).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');drawPreview();drawScada()
 }
 function controls(k,labels){
  return '<select id="fy'+k+'">'+Object.entries(labels).map(([v,l])=>'<option value="'+v+'" '+(String(g[k])===v?'selected':'')+'>'+l+'</option>').join('')+'</select>'
 }
 function render(){
  if(!campaign)return setup()
  g=campaign.mills[active]
  parallelOpen=find('fyParallel')?.open??parallelOpen;outboundOpen=find('fyOutbound')?.open??outboundOpen
  strategyOpen=find('fyStrategy')?.open??strategyOpen
  visualOpen=find('fyVisual')?.open??visualOpen;operationsOpen=box.querySelector('.fyOperations')?.open??operationsOpen;lineOpen=find('fyLine')?.open??lineOpen;scadaOpen=find('fyScada')?.open??scadaOpen;interlockOpen=find('fyInterlocks')?.open??interlockOpen;labsOpen=find('fyLabs')?.open??labsOpen;enterpriseOpen=find('fyEnterprise')?.open??enterpriseOpen;procurementOpen=find('fyProcurement')?.open??procurementOpen;predictOpen=find('fyPredictive')?.open??predictOpen;spareOpen=find('fySpares')?.open??spareOpen;physicalOpen=find('fyPhysical')?.open??physicalOpen;workforceOpen=find('fyWorkforce')?.open??workforceOpen;talentOpen=find('fyTalent')?.open??talentOpen;disruptionsOpen=find('fyDisruptions')?.open??disruptionsOpen;traceOpen=find('fyTraceability')?.open??traceOpen;qualityOpen=find('fyQuality')?.open??qualityOpen;financeOpen=find('fyFinance')?.open??financeOpen;treasuryOpen=find('fyTreasury')?.open??treasuryOpen;creditOpen=find('fyCredit')?.open??creditOpen;flowOpen=find('fyProductionFlow')?.open??flowOpen;finishOpen=find('fyFinishing')?.open??finishOpen;auxOpen=find('fyAuxiliary')?.open??auxOpen;roomOpen=find('fyDepartments')?.open??roomOpen;meetingOpen=find('fyMeeting')?.open??meetingOpen;studiesOpen=find('fyStudies')?.open??studiesOpen;hseOpen=find('fyHSE')?.open??hseOpen;careerOpen=find('fyCareer')?.open??careerOpen;syncAuthority(campaign);syncPhysical(campaign);ensureCampaignId(campaign)
  const done=g.index>=g.limit,prev=g.rows.at(-1)
  if(!done){forecasts=campaign.mills.map(m=>prepare(m));after=forecasts[active];traceForecast=traceProjection(g,after.log.at(-1),after,active)}
  else{forecasts=[];after=null;traceForecast=null;running=false}
  const holds=done?[]:campaign.mills.map((m,i)=>holdReason(m,forecasts[i]))
  // Resolve a new shift's hold state before composing navigation and reports.
  if(holds.some(Boolean))running=false
  const corporate=campaign.mills.flatMap(m=>m.rows),total=key=>corporate.reduce((v,r)=>v+(r[key]||0),0)
  const staffed=corporate.reduce((v,r)=>v+(r.staffedHours??12),0)
  box.innerHTML='<header class="fyHero"><div><small>PRAISE KOOBEE · INDUSTRIAL SIMULATION</small><h2>Corporate operations <span>'+ (done?'Year closed':g.index%2?'NIGHT SHIFT':'DAY SHIFT')+'</span></h2><p>Shared shift '+(g.index+1)+' · '+stamp(g,g.index)+' · '+names[active]+' selected</p></div>'+button('exit','Save and close')+'</header><div class="fyPortfolio">'+campaign.mills.map((m,i)=>'<button data-mill="'+i+'" aria-pressed="'+(i===active)+'"><div><b>'+names[i]+'</b><span class="fyReady '+(!done&&holds[i]?'fyHold':'')+'">'+(done?'Closed':holds[i]||'Ready')+'</span></div><span>'+m.rows.length+' recorded shift'+(m.rows.length===1?'':'s')+'</span><span>'+m.mill.stock.toFixed(1)+' t coils · '+m.mill.kits+' kits</span></button>').join('')+'</div><div class="fyKPIs"><div><small>Corporate prime output</small><b>'+total('tons').toFixed(1)+' t</b></div><div><small>Net cash flow</small><b class="'+(total('net')<0?'fyNegative':'')+'">'+money(corporate.reduce((n,r)=>n+(r.cashNet??r.net),0))+'</b></div><div><small>Combined OEE</small><b>'+(staffed?(100*total('earned')/staffed).toFixed(1)+'%':'—')+'</b></div><div><small>Shared shift index</small><b>'+g.index+' / '+g.limit+'</b></div></div>'+
  '<div class="fyQuickNav"><a class="guideLink" href="help.html" target="_blank" rel="noopener">Help Guide ↗</a><button id="fyWorkspaceToggle">'+(box.classList.contains('fyWorkspaceExpanded')?'Restore workspace':'Expand workspace')+'</button><button id="fyPortable">Backup &amp; restore</button><button data-jump="fyPanel">Shift control</button><button data-jump="fyVisual">3D industrial yard</button><button data-jump="fyMeeting">Management meeting room</button><button data-jump="fyDepartments">Department interiors</button><button data-jump="fyLine">Pipe mill interior</button><button data-jump="fyScada">SCADA control room</button><button data-jump="fyInterlocks">Process interlocks</button><button data-jump="fyAuxiliary">Extended SCADA</button><button data-jump="fyLabs">Engineering labs</button><button data-jump="fyStudies">Engineering evidence studio</button><button data-jump="fyEnterprise">ERP &amp; CMMS</button><button data-jump="fyProcurement">Supplier strategy</button><button data-jump="fyPredictive">Predictive maintenance</button><button data-jump="fySpares">Maintenance stores</button><button data-jump="fyOutbound">Truck scheduling</button><button data-jump="fyPhysical">Interplant logistics</button><button data-jump="fyWorkforce">Workforce &amp; staffing</button><button data-jump="fyTalent">People development</button><button data-jump="fyDisruptions">Disruptions &amp; demand</button><button data-jump="fyHSE">Safety &amp; incidents</button><button data-jump="fyTraceability">Material genealogy</button><button data-jump="fyProductionFlow">Production flow &amp; MRP</button><button data-jump="fyFinishing">Pipe finishing</button><button data-jump="fyQuality">Quality laboratory</button><button data-jump="fyFinance">Finance</button><button data-jump="fyTreasury">Treasury &amp; funding</button><button data-jump="fyCredit">Trade finance &amp; invoices</button><button data-jump="fyStrategy">Corporate strategy</button><button data-jump="fyCareer">Executive career</button><button data-jump="fyParallel">Multi-line manufacturing</button><button data-jump="fyOperations">Operations plan</button>'+(prev&&!running?'<button data-jump="fyReview">Reports</button>':'')+'</div><h3 class="fyPlantHeading">'+names[active]+'</h3><div id="fyPanel"></div>'+report()+(prev?'<p>Last recorded shift · '+prev.date+' '+prev.shift+' · '+prev.event+' · '+prev.tons.toFixed(1)+' prime t · '+money(prev.cashNet??prev.net)+'</p>'+button('download','Export mill history CSV'):'')+' '+(corporate.length?button('corporateCSV','Export both mills CSV'):'')+(done?button('extend','Continue another year'):'')+button('backup','Export original saves')+' '+button('campaignBackup','Export unified save')+'<p id="fySaveStatus" role="status"></p><button id="fyCloseUnsaved" hidden>Close without saving latest changes</button>'+(error?'<p class="alert">'+error+'</p>':'')
  if(prev&&!running)box.insertAdjacentHTML('beforeend','<section id="fyReview">'+review(g.rows,undefined,undefined,undefined,undefined,undefined,undefined,undefined,g.start)+'</section>')
  if(done){
   // Live controls are not available after the final shift; retain report
   // navigation and provide a prominent path into the next operating year.
   for(const id of ['fyVisual','fyLine','fyScada','fyLabs','fyEnterprise','fyOperations'])box.querySelector('.fyQuickNav [data-jump="'+id+'"]')?.remove()
   box.querySelector('.fyQuickNav [data-jump="fyPanel"]').textContent='Year-end review'
   find('fyPanel').innerHTML='<section class="fyYearEnd"><h3>Financial year '+campaign.years+' complete</h3><p>Both plants have closed their final shift. Review the recorded performance below, complete the annual appraisal in Executive career, or continue the same campaign into the next financial year. All operating records are retained.</p>'+button('extendTop','Continue into the next year')+'</section>'+studiesPanel(campaign,active,null,true,studiesFeedback)+meetingPanel(campaign,active,null,true,meetingFeedback)+departmentsPanel(campaign,active,null,roomKind)+auxiliaryPanel(campaign,active,null,true,auxFeedback)+interlockPanel(campaign,active,null,true,interlockFeedback)+productionFlowPanel(campaign,active,null,[],true,flowFeedback)+finishingPanel(campaign,active,null,true,finishFeedback)+predictivePanel(campaign,active,null,true,predictFeedback)+workforcePanel(g,null,true,workforceFeedback)+talentPanel(campaign,active,true,talentFeedback)+disruptionPanel(campaign,active,null,true,disruptionFeedback)+safetyManagementPanel(campaign,active,null,true,hseFeedback)+procurementPanel(campaign,active,null,true,procurementFeedback)+sparePanel(campaign,active,null,true,spareFeedback)+physicalPanel(campaign,active,null,true,physicalFeedback)+tracePanel(g,active,null,traceQuery)+qualityPanel(campaign,active,null,true,qualitySelection,qualityFeedback)+financePanel(campaign,financeScope,financePeriod,true,financeFeedback)+treasuryPanel(campaign,active,null,true,treasuryFeedback)+creditPanel(campaign,active,null,true,creditFeedback)+careerPanel(campaign,active,false,careerFeedback)+strategyPanel(campaign,active,null,true,strategyFeedback,strategyOpen)+outboundPanel(campaign,active,null,true,outboundFeedback)+parallelPanel(campaign,active,null,true,parallelFeedback)+handoff(g,null,true);find('fyProcurement').open=procurementOpen;find('fyPredictive').open=predictOpen;find('fyWorkforce').open=workforceOpen;find('fyTalent').open=talentOpen;find('fyDisruptions').open=disruptionsOpen;find('fyHSE').open=hseOpen;find('fySpares').open=spareOpen;find('fyPhysical').open=physicalOpen;find('fyTraceability').open=traceOpen;find('fyQuality').open=qualityOpen;find('fyTraceability').ontoggle=()=>{traceOpen=!!find('fyTraceability')?.open;if(traceOpen)drawPreview()};find('fyFinance').open=financeOpen;find('fyTreasury').open=treasuryOpen;find('fyCredit').open=creditOpen;find('fyProductionFlow').open=flowOpen;find('fyFinishing').open=finishOpen;find('fyAuxiliary').open=auxOpen;find('fyInterlocks').open=interlockOpen;find('fyStudies').open=studiesOpen;find('fyCareer').open=careerOpen;find('fyParallel').open=parallelOpen;find('fyOutbound').open=outboundOpen;setupMeeting();setupDepartments();save();return}
  const r=after.log.at(-1),e=events[g.mill.event]
  const decision=g.mill.event&&!g.choice,safety=r.safety&&(g.stage||0)<3,fault=r.failures&&!g.ack
  const handoverHold=holds[active]==='Handover review',hold=decision||safety||fault||handoverHold,peerHold=holds[1-active]
  find('fyPanel').innerHTML='<h3 id="fyClock"></h3><p>'+e[0]+' · '+e[1]+'</p>'+
  (decision?'<div class="alert">'+button('normal','Standard response')+' '+button('cover',e[2])+'</div>':
   safety?'<div class="alert">'+panel({...r,day:Math.floor(g.index/2)+1,stage:[0,1,3][g.stage||0],retry:g.retry})+'</div>':
   fault?'<div class="alert">'+machines[r.station]+' failure · '+r.repair+' h repair '+button('fyAck','Acknowledge repair')+'</div>':handoverHold?'<div class="note">Due actions are waiting for your review. '+button('reviewHandover','Review handover and continue')+'</div>':'')+
  '<p>Shift projection · '+r.good.toFixed(1)+' prime t · '+money(r.cashNet??r.net)+' net cash · '+r.response+'</p>'+(r.hse?.holds.length?'<div class="alert">Managed safety restrictions affect this shift. <button data-jump="fyHSE">Review safety register</button></div>':'')+(r.workforce&&(r.workforce.lineHold||r.workforce.dispatchHold||r.workforce.receivingHold)?'<div class="alert">Staffing restrictions affect this shift. <button data-jump="fyWorkforce">Review coverage</button></div>':'')+
  '<fieldset class="row" '+(running||g.elapsed?'disabled':'')+'><label>Mill pace '+controls('pace',['88%','96%','100%'])+'</label><label><input type="checkbox" id="quality" '+(g.quality?'checked':'')+'> Extra checks</label>'+
  (g.mill.event===12&&!g.mill.eventResponse?'<span>Capital spending frozen</span>':'<label>One-time investment '+controls('project',Object.fromEntries([[0,'None'],...jobs.map(([name,cost],i)=>[i+1,name+' · '+money(cost)]).filter(([id])=>!g.mill.installed.includes(id-1))]))+'</label>')+'</fieldset>'+
  '<div class="row"><label>Run through '+controls('span',{shift:'One shift',day:'End of day',week:'Seven days',month:'Month end',year:'Year end'})+'</label><label>Speed '+controls('speed',{1:'1× real time',5:'5×',10:'10×',50:'50×',3600:'1 hour/sec',43200:'1 shift/sec',432000:'10 shifts/sec'})+'</label>'+
  (running?button('pause','Pause both mills'):hold?'':peerHold?'<button data-mill="'+(1-active)+'">Resolve '+names[1-active]+' · '+peerHold+'</button>':button('go',g.target>g.index?'Resume both mills':'Run both mills'))+'</div>'+
  '<p>Both mills advance on the same clock. Either mill’s event, failure or safety drill pauses the run. Due actions require review. Each plant retains its own orders, stock, wear and cash. Both mills save together.</p><div class="row"><label><input id="fyauto" type="checkbox" '+(g.auto!==false?'checked':'')+' '+(running||g.elapsed?'disabled':'')+'> '+(g.erp?.enabled?'Automatic service (managed coil orders)':'Automatic replenishment and service')+'</label></div>'+(g.auto===false?'<fieldset class="row" '+(running||g.elapsed?'disabled':'')+'><label>Delivery (t) <select id="fyDelivery" '+(g.erp?.enabled?'disabled':'')+'>'+[0,120,240,360].map(v=>'<option '+((g.plan.delivery??0)===v?'selected':'')+'>'+v+'</option>').join('')+'</select></label><label>Service <select id="fyService">'+['None',...machines].map((v,i)=>'<option value="'+(i-1)+'" '+((g.plan.service??-1)===i-1?'selected':'')+'>'+v+'</option>').join('')+'</select></label><label><input id="fyBuy" type="checkbox" '+(g.plan.buy?'checked':'')+'> Purchase kit</label></fieldset>':'')+'<details id="fyVisual" '+(visualOpen?'open':'')+'><summary>Industrial yard &amp; plant overview</summary><div class="fyYardHUD"><b id="fyVisualStatus"></b><small id="fyYardMetrics"></small><small id="fyYardTrace" class="fyTraceHud"></small><label>View <select id="fyYardView"><option value="3d">3D yard</option><option value="overview">Plant overview</option></select></label><label>Department <select id="fyCamera"><option>Aerial</option><option>Coil crane</option><option>Forklift tracking</option><option>Truck loading</option><option>Slitting</option><option>Maintenance workshop</option><option>Quality laboratory</option><option>Utilities</option><option>Security gate</option><option>Management office</option><option>Yard crew / walkway</option><option>Campus orbit (360°)</option><option>Employee parking</option></select></label></div><div id="fyYard"></div><div id="fyDept" class="fyDept"></div><p class="muted">Select a building to focus its department. The overview uses the same clock and balances as the 3D yard. Public traffic is illustrative; scheduled steel carriers follow the shared shift. Weather affects actual logistics when enabled in the meeting room. In 3D, drag to rotate and scroll to zoom, or choose Walk the facility for the marked visitor corridor.</p><div id="fyTimeline" aria-label="Shift activity timeline"></div><div class="fyRadio"><b>Plant radio · shift activity</b><div id="fyRadio" role="log"></div></div></details><details id="fyLine" '+(lineOpen?'open':'')+'> <summary>Inside the ERW pipe mill</summary><div class="fyYardHUD"><b id="fyLineStatus"></b><small id="fyLineTrace" class="fyTraceHud"></small><small id="fyFinishHUD" class="fyTraceHud"></small><button data-jump="fyFinishing">Finishing operations</button><label>Station <select id="fyLineCamera"><option value="plant">Full mill</option><option value="walkthrough">Walkthrough perspective</option><option value="dispatch">Dispatch station</option><option value="coil">Coil warehouse</option><option value="coilcar">Rail-guided coil car</option><option value="accumulator">Strip accumulator</option><option value="runout">Powered runout conveyor</option><option value="bundler">Chain transfer and bundling</option><option value="uncoiler">Uncoiler</option><option value="forming">Forming stands</option><option value="welder">HF welder</option><option value="squeeze">Squeeze rolls</option><option value="annealer">Annealing</option><option value="cooling">Cooling</option><option value="saw">Cutoff saw</option><option value="lathe">Threading</option><option value="coating">Coating</option><option value="inspection">Inspection</option><option value="lab">Quality lab</option></select></label></div><div id="fyLineHost"></div><p class="muted">Visual machine activity follows the selected mill’s shared shift and actual phase. Extended SCADA adds auxiliary faults and restrictions when enabled. Use the visitor walkthrough to inspect stations along the marked interior aisle.</p></details>'
  find('fyspan').disabled=running
  find('fyPanel').insertAdjacentHTML('beforeend',meetingPanel(campaign,active,r,running||!!g.elapsed,meetingFeedback)+departmentsPanel(campaign,active,r,roomKind)+scadaPanel(g,running||!!g.elapsed)+auxiliaryPanel(campaign,active,r,running||!!g.elapsed,auxFeedback)+interlockPanel(campaign,active,r,running||!!g.elapsed,interlockFeedback)+engineeringPanel(campaign,active,r,storage,running||!!g.elapsed)+studiesPanel(campaign,active,r,running||!!g.elapsed,studiesFeedback)+enterprisePanel(g,r,running||!!g.elapsed,enterpriseFeedback)+procurementPanel(campaign,active,r,running||!!g.elapsed,procurementFeedback)+predictivePanel(campaign,active,r,running||!!g.elapsed,predictFeedback)+sparePanel(campaign,active,r,running||!!g.elapsed,spareFeedback)+physicalPanel(campaign,active,r,running||!!g.elapsed,physicalFeedback)+talentPanel(campaign,active,running||!!g.elapsed,talentFeedback)+disruptionPanel(campaign,active,r,running||!!g.elapsed,disruptionFeedback)+workforcePanel(g,r,running||!!g.elapsed,workforceFeedback,fee=>actionAllowed(campaign,fee+partsCommitted(g)+(g.qa?.pending?.length||0)*verificationFee+physicalCommitted(g)))+safetyManagementPanel(campaign,active,r,running||!!g.elapsed,hseFeedback)+tracePanel(g,active,traceForecast,traceQuery)+productionFlowPanel(campaign,active,r,forecasts,running||!!g.elapsed,flowFeedback)+finishingPanel(campaign,active,r,running||!!g.elapsed,finishFeedback)+qualityPanel(campaign,active,r,running||!!g.elapsed,qualitySelection,qualityFeedback)+financePanel(campaign,financeScope,financePeriod,running||!!g.elapsed,financeFeedback)+treasuryPanel(campaign,active,r,running||!!g.elapsed,treasuryFeedback)+creditPanel(campaign,active,r,running||!!g.elapsed,creditFeedback)+careerPanel(campaign,active,running||!!g.elapsed,careerFeedback)+strategyPanel(campaign,active,r,running||!!g.elapsed,strategyFeedback,strategyOpen)+outboundPanel(campaign,active,r,running||!!g.elapsed,outboundFeedback)+parallelPanel(campaign,active,r,running||!!g.elapsed,parallelFeedback)+operatingControls(r,running||!!g.elapsed)+handoff(g,r,running||!!g.elapsed));find('fyScada').open=scadaOpen;find('fyScada').ontoggle=()=>{scadaOpen=!!find('fyScada')?.open;if(scadaOpen)drawScada()};box.querySelector('.fyOperations').open=operationsOpen;find('fyLabs').open=labsOpen;find('fyEnterprise').open=enterpriseOpen;find('fyProcurement').open=procurementOpen;find('fyPredictive').open=predictOpen;find('fyWorkforce').open=workforceOpen;find('fyTalent').open=talentOpen;find('fyDisruptions').open=disruptionsOpen;find('fyHSE').open=hseOpen;find('fySpares').open=spareOpen;find('fyPhysical').open=physicalOpen;find('fyTraceability').open=traceOpen;find('fyQuality').open=qualityOpen;find('fyTraceability').ontoggle=()=>{traceOpen=!!find('fyTraceability')?.open;if(traceOpen)drawPreview()};find('fyFinance').open=financeOpen;find('fyTreasury').open=treasuryOpen;find('fyCredit').open=creditOpen;find('fyProductionFlow').open=flowOpen;find('fyFinishing').open=finishOpen;find('fyAuxiliary').open=auxOpen;find('fyInterlocks').open=interlockOpen;find('fyStudies').open=studiesOpen;find('fyCareer').open=careerOpen;find('fyParallel').open=parallelOpen;find('fyOutbound').open=outboundOpen
  setupMeeting();setupDepartments()
  const yard=find('fyYard');if(previewHost)yard.append(previewHost);if(overviewHost)yard.append(overviewHost)
  find('fyCamera').selectedIndex=cameraIndex;find('fyYardView').value=overviewMode?'overview':'3d'
  find('fyVisual').ontoggle=()=>{visualOpen=!!find('fyVisual')?.open;if(visualOpen)showYard();else preview?.setAudioActive(false)}
  if(visualOpen)showYard();else preview?.setAudioActive(false)
  if(lineHost)find('fyLineHost').append(lineHost);find('fyLineCamera').value=lineView
  find('fyLine').ontoggle=async()=>{lineOpen=!!find('fyLine')?.open;if(!lineOpen)return;if(line){drawPreview();return}try{const {createFactory}=await import('../doe-lab/factory.js');if(!find('fyLineHost')||line)return;lineHost=document.createElement('div');lineHost.className='fyLineCanvas';find('fyLineHost').append(lineHost);line=createFactory(lineHost,id=>{lineView=id;find('fyLineCamera').value=id;line.focus(id)},undefined,undefined,{enhanced:true,soundBoost:1.7,walkNavigation:true,onWalkVisit:visitMill});disposeLineFullscreen=installSceneFullscreen(lineHost);line.focus(lineView);drawPreview()}catch{if(find('fyLineHost'))find('fyLineHost').textContent='Mill interior view is unavailable on this device.'}}
  clock();save()
 }
 function jumpSection(id){const go=()=>{const section=find(id);if(section){if(section.tagName==='DETAILS')section.open=true;section.scrollIntoView({block:'start',behavior:'smooth'})}};if(document.fullscreenElement)document.exitFullscreen().catch(()=>{}).finally(go);else go()}
 function visitYard(id){if(id==='workshop'||id==='quality'){openRoom(id);return}const targets={receiving:'fyTraceability',gate:'fyPhysical',slitting:'fyProductionFlow',line:'fyLine',workshop:'fySpares',dispatch:g.outbound?.enabled?'fyOutbound':'fyProductionFlow',quality:'fyQuality',utilities:'fyAuxiliary',office:'fyMeeting'};jumpSection(targets[id]||'fyOperations')}
 function visitMill(id){if(g.finishing?.enabled&&['dispatch','lathe','coating','runout','bundler'].includes(id)){jumpSection('fyFinishing');return}if(id==='coil'||id==='dispatch'){jumpSection('fyProductionFlow');return}if(id==='inspection'){jumpSection('fyQuality');return}scadaSelected=id;scadaKey='';jumpSection('fyScada');drawScada()}
 function openRoom(kind){if(roomKind!==kind){roomKind=kind;disposeDepartment();roomOpen=true;render()}roomOpen=true;jumpSection('fyDepartments');showDepartment()}
 function disposeDepartment(){roomLoad++;disposeDeptFullscreen?.();disposeDeptFullscreen=null;departmentRoom?.dispose?.();departmentRoom=null;departmentHost?.remove();departmentHost=null}
 function setupDepartments(){const details=find('fyDepartments');if(!details)return;details.open=roomOpen;if(departmentHost)find('fyDepartmentHost')?.append(departmentHost);details.ontoggle=()=>{roomOpen=!!find('fyDepartments')?.open;if(roomOpen)showDepartment()};if(roomOpen)showDepartment()}
 async function showDepartment(){const host=find('fyDepartmentHost');if(!host||!roomOpen)return;if(departmentRoom){departmentRoom.update(departmentData(campaign,active,after?.log.at(-1),roomKind));return}if(departmentHost)return;const generation=++roomLoad;departmentHost=document.createElement('div');departmentHost.className='fyDepartmentScene';host.append(departmentHost);try{const {createDepartmentRoom}=await import('./department-room-scene.js');if(generation!==roomLoad||!box.open)return;departmentRoom=createDepartmentRoom(departmentHost,roomKind,id=>jumpSection(id));disposeDeptFullscreen=installSceneFullscreen(departmentHost);departmentRoom.update(departmentData(campaign,active,after?.log.at(-1),roomKind))}catch{if(generation===roomLoad&&departmentHost)departmentHost.textContent='3D unavailable on this device. Use the live department cards below.'}}
 function setupMeeting(){const details=find('fyMeeting');if(!details)return;details.open=meetingOpen;if(meetingHost&&find('fyMeetingHost'))find('fyMeetingHost').append(meetingHost);details.ontoggle=()=>{meetingOpen=!!find('fyMeeting')?.open;if(meetingOpen)showMeeting()};if(meetingOpen)showMeeting()}
 async function showMeeting(){const host=find('fyMeetingHost');if(!host||!meetingOpen)return;if(meetingRoom){meetingRoom.update(meetingData(campaign,active,after?.log.at(-1)));return}if(meetingHost)return;meetingHost=document.createElement('div');meetingHost.className='fyMeetingCanvas';host.append(meetingHost);try{const {createMeetingRoom}=await import('./meeting-room-scene.js');if(!box.open||!meetingHost)return;meetingRoom=createMeetingRoom(meetingHost,jumpSection);disposeMeetingFullscreen=installSceneFullscreen(meetingHost);meetingRoom.update(meetingData(campaign,active,after?.log.at(-1)))}catch{meetingHost.textContent='3D meeting room is unavailable in this rendering mode. The interactive department briefings and meeting record below remain fully available.';meetingHost.classList.add('meetingFallback')}}
 async function showYard(){
  const yard=find('fyYard');if(!yard||!visualOpen)return
  if(previewHost)previewHost.hidden=overviewMode;preview?.setAudioActive(!overviewMode&&visualOpen)
  if(overviewHost)overviewHost.hidden=!overviewMode
  if(overviewMode){
   if(!overview){overviewHost=document.createElement('div');overviewHost.className='fyOverviewCanvas';const cv=document.createElement('canvas');cv.setAttribute('aria-label','Interactive plant overview. Use the department selector for keyboard navigation.');overviewHost.append(cv);yard.append(overviewHost);disposeOverview=installSceneFullscreen(overviewHost);const rotate=document.createElement('button');rotate.type='button';rotate.className='campusOrbitButton';rotate.textContent='↻ Rotate in 3D';rotate.onclick=()=>{if(document.fullscreenElement===overviewHost)document.exitFullscreen().catch(()=>{});overviewHost.classList.remove('sceneExpanded');overviewMode=false;cameraIndex=11;find('fyYardView').value='3d';find('fyCamera').selectedIndex=11;preview?.view(11);showYard()};overviewHost.append(rotate);overview=campus(cv,id=>{
     overviewSelected=id;const target=campusDepartments.find(d=>d[0]===id)?.[2]
     if(target==='line'){if(document.fullscreenElement===overviewHost)document.exitFullscreen().catch(()=>{});overviewHost.classList.remove('sceneExpanded');find('fyLine').open=true;find('fyLine').scrollIntoView({block:'start'});return}
     if(typeof target==='number'){cameraIndex=target;find('fyCamera').selectedIndex=target;preview?.view(target);drawPreview()}
    })}
   overviewHost.hidden=false;drawPreview();return
  }
  if(preview){previewHost.hidden=false;drawPreview();return}
  try{const {grounds}=await import('./grounds.js');if(!find('fyYard')||preview||overviewMode||!box.open)return
   previewHost=document.createElement('div');previewHost.className='fyYardCanvas';find('fyYard').append(previewHost);preview=grounds(previewHost,id=>{if(id==='line'){find('fyLine').open=true;find('fyLine').scrollIntoView({block:'start'});return}cameraIndex=Number(id);find('fyCamera').selectedIndex=cameraIndex;preview.view(cameraIndex);drawPreview()},{walkNavigation:true,onWalkVisit:visitYard});preview.view(cameraIndex);drawPreview()
  }catch{previewHost?.remove();previewHost=null;overviewMode=true;find('fyYardView').value='overview';showYard()}
 }
 box.onchange=e=>{
  e.stopPropagation()
  const {value,checked}=e.target;const id=e.target.id.replace(/^fy/,'')
  if(!g)return
  if(['reportMonth','reportShift','lossScope','lossUnit','trendMetric'].includes(id)){
   find('fyReview').innerHTML=review(g.rows,find('reportMonth').value,id==='reportMonth'?null:find('reportShift').value,find('lossScope').value,find('lossUnit').value,find('trendMetric').value,id==='reportMonth'||id==='reportShift'?null:find('rangeStart')?.dataset.applied,id==='reportMonth'||id==='reportShift'?null:find('rangeEnd')?.dataset.applied,g.start)
   find(id).focus({preventScroll:true})
   return
  }
  if(id==='TenderRate')return
  if(id.startsWith('Contract')){const q=find('fyContractQuote');if(q)q.textContent=contractQuoteLabel(Number(find('fyContractSupplier').value),Number(find('fyContractVolume').value),Number(find('fyContractDuration').value));return}
  if(id.startsWith('Talent')||id.startsWith('parallel')||id.startsWith('Outbound')||id==='FinishExtra')return
  if(id==='TraceSearch'||id==='QASku'||id==='QAMetric')return
  if(id==='rangeStart'||id==='rangeEnd'){find('rangeEnd').setCustomValidity('');return}
  if(id==='duty')find('owner').value=value
  if(['duty','owner','dueDate','dueShift','Budget'].includes(id))return
  if(id==='FinanceScope'||id==='FinancePeriod'){if(id==='FinanceScope')financeScope=value;else financePeriod=value;financeFeedback='';financeOpen=true;render();return}
  if(e.target.hasAttribute('data-finbudget')||e.target.hasAttribute('data-careertarget')||['CapMill','CapJob','CapBenefit','TransferOrder','CareerRecipient'].includes(id))return
  if(id==='WeatherOps'){if(!running&&!g.elapsed)configureWeather(g,checked);meetingOpen=true;render();return}
  if(id==='ManagedSupply'){if(!running&&!g.elapsed)setManagedSupply(g,checked);render();return}
  if(['FundingType','FundingAmount','LoanProduct'].includes(id)){find('fyFundingQuoteResult').textContent='Selection changed. Review the updated funding quote.';return}
  if(['SparePart','SpareSupplier','SpareQty'].includes(id)){find('fySpareQuoteResult').textContent='Selection changed. Review the updated quote.';return}
  if(['POSupplier','POQty'].includes(id)){const q=find('fyPOCommercial');if(q)q.textContent=quoteLabel(g,Number(find('fyPOSupplier').value),Number(find('fyPOQty').value));return}
  if(['POSupplier','POQty','WOAsset','WODue','WOTech','AbsenceEmployee','AbsenceReason','AbsenceCount','ReliefAssignment','PaidRelief','MSAProduct','MSAMetric','DOEProduct','RCACase','HeatManaged','MetallurgyEnabled','MetalRecipe','AuxEnabled','AuxAuto','AuxAsset','FlowEnabled','FlowCapacity','FlowStage','CreditCustomer','CreditSupplier','CreditTax','PredictEnabled','PredictThreshold','PredictHorizon','HSEType','HSEOutcome','RIFRTarget','NearMissTarget','RepayLoan','RepayAmount','TransferCoil','TransferPart','TransferQty'].includes(id))return
  if(id==='ScadaPace'&&!running&&!g.elapsed)g.pace=Number(value)
  if(id==='LineHold'&&!running&&!g.elapsed)g.scadaHold=checked
  if(id==='DispatchHold'&&!running&&!g.elapsed)g.manualQualityHold=checked
  if(id==='LineCamera'){lineView=value;line?.focus(value);drawPreview();return}
  if(id==='YardView'){overviewMode=value==='overview';showYard();return}
  if(id==='Camera'){cameraIndex=e.target.selectedIndex;overviewSelected=campusDepartments.find(d=>d[2]===cameraIndex)?.[0]??-1;preview?.view(cameraIndex);drawPreview();return}
  if(id==='span'){clockPatch({span:value});clockPatch({target:boundary(g)})}
  if(id==='speed')clockPatch({speed:Number(value)})
  if(id==='project'&&(!projectAllowed(g,Number(value))||!strategyDirectAllowed(campaign,active,Number(value)))){careerFeedback='This project exceeds delegated capital authority or conflicts with a funded strategic expansion. Review the corporate capital allocation.';careerOpen=true;if(find('fyCareer'))find('fyCareer').open=true;render();find('fyCareer')?.scrollIntoView({block:'start'});return}
  if(id==='pace'||id==='project')g[id]=Number(value)
  if(id==='auto')g.auto=checked
  if(id==='Delivery')g.plan.delivery=Number(value)
  if(id==='Service')g.plan.service=Number(value)
  if(id==='Buy')g.plan.buy=checked
  if(['Slots','Power','Air','Cooling'].includes(id)&&!running&&!g.elapsed)g.plan[id.toLowerCase()]=Number(value)
  if(['Rush','Second'].includes(id)&&!running&&!g.elapsed)g.plan[id.toLowerCase()]=checked
  if(id==='quality')g.quality=checked
  render()
 }
 box.addEventListener('keydown',e=>{if(e.target.id==='fyTraceSearch'&&e.key==='Enter'){e.preventDefault();find('fyTraceFind')?.click()}})
 box.onclick=e=>{
  e.stopPropagation()
  const b=e.target.closest('button')
  if(!b)return
  if(conflicted&&!['exit','backup','campaignBackup','download','corporateCSV','downloadRange'].includes(b.id))return
  if(b.dataset.inspect||b.dataset.both){
   const target=b.dataset.inspect||b.dataset.both
   find('reportShift').value=target
   find('lossScope').value=b.hasAttribute('data-day')?'Selected date':'Selected shift'
   const offset=b.closest('.dailyTrend').querySelector('.scroll').scrollLeft
   find('reportShift').dispatchEvent(new Event('change',{bubbles:true}))
   const chart=box.querySelector('.dailyTrend')
   chart.querySelector('.scroll').scrollLeft=offset
   chart.querySelector('[aria-pressed="true"]').focus({preventScroll:true})
   return
  }
  if(b.id==='fyPortable'){
   if(closing||document.querySelector('dialog.portableCampaign[open]'))return
   running=false
   if(campaign){render();save()}
   ;(async()=>{while(saving)await saving;if(saveFailed||conflicted)return
    await portableDialog({storage,key:campaignKey,current:campaign,preflight:c=>{if(c.index<c.limit)for(const m of c.mills)prepare({...m},()=>.99)},onImported:restored=>{
     campaign=restored;savedRevision=restored.revision;archived=true;conflicted=saveFailed=false;saveQueued=false;selectMill(restored.active);render()
    }})
   })().catch(storageFailure)
   return
  }
  if(b.id==='exit'){requestClose();return}
  if(b.id==='fyCloseUnsaved'&&saveFailed&&!saving){closing=true;running=false;box.close();return}
  if(b.id==='oldYear'){box.close();playLegacyYear(site,name);return}
  if(b.id==='backup'||b.id==='campaignBackup'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(b.id==='campaignBackup'?campaign:{legacy:sources.old,fiscal:sources.fiscal})],{type:'application/json'}));a.download=b.id==='campaignBackup'?'ERW-unified-campaign.json':'ERW-original-saves.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);return}
  if(b.id==='fyWorkspaceToggle'){box.classList.toggle('fyWorkspaceExpanded');b.textContent=box.classList.contains('fyWorkspaceExpanded')?'Restore workspace':'Expand workspace';return}
  if(b.dataset.careercert!==undefined){const input=find('fyCareerRecipient'),award=campaign.profile?.awards?.[Number(b.dataset.careercert)];if(award&&input){input.setCustomValidity(input.value.trim()?'':'Enter a recipient name.');if(input.reportValidity())certificate(award,input.value.trim())}return}
  if(b.id==='fyEnableCareer'||b.id==='fyPauseCareer'||b.dataset.interview!==undefined||b.dataset.objective||b.dataset.appraisal||b.id==='fySaveTargets'||b.id==='fySubmitCapital'||b.dataset.capreview||b.id==='fySendOrder'||b.id==='fySendKit'){
   if(running||g.elapsed)return
   if(b.id==='fyEnableCareer')careerFeedback=enableCareer(campaign)?'Graded career mode enabled.':'Career mode already active.'
   if(b.id==='fyPauseCareer')careerFeedback=pauseCareer(campaign)?'Open practice restored; career history retained.':'Career mode unavailable.'
   if(b.dataset.interview!==undefined){const status=promotionStatus(campaign);if(status.eligible)careerFeedback=answerInterview(campaign,Number(b.dataset.interview))?'Interview passed. Promotion recorded!':'Interview unsuccessful. Review and try again after the next shift.'}
   if(b.dataset.objective)careerFeedback=setObjective(campaign,b.dataset.objective)?'Development objective recorded.':'Objective unavailable.'
   if(b.dataset.appraisal)careerFeedback=annualAppraisal(campaign,Number(b.dataset.appraisal))?'Annual appraisal recorded.':'Annual appraisal not available.'
   if(b.id==='fySaveTargets'){const v=Object.fromEntries([...box.querySelectorAll('[data-careertarget]')].map(e=>[e.dataset.careertarget,e.value]));careerFeedback=saveTargets(campaign,v)?'Corporate targets saved.':'Target values or authority invalid.'}
   if(b.id==='fySubmitCapital')careerFeedback=submitCapital(campaign,Number(find('fyCapMill').value),Number(find('fyCapJob').value),Number(find('fyCapBenefit').value))?'Capital request submitted for simulated board review.':'Request unavailable or invalid.'
   if(b.dataset.capreview)careerFeedback=reviewCapital(campaign,b.dataset.capreview)
   if(b.id==='fySendOrder')careerFeedback=transferOrder(campaign,active,Number(find('fyTransferOrder').value))?'Production order assigned to peer mill.':'Order unavailable or outside role authority.'
   if(b.id==='fySendKit')careerFeedback=transferKit(campaign,active)?'Repair kit transferred to peer mill.':'Transfer unavailable or outside role authority.'
   careerOpen=true;render();return
  }
  if(b.id==='fyRoomWorkshop'||b.id==='fyRoomQuality'){openRoom(b.id==='fyRoomWorkshop'?'workshop':'quality');return}
  if(b.id==='parallelCSV'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([parallelCSV(g)],{type:'text/csv'}));a.download=names[active]+'-manufacturing-lines.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return}
  if(b.dataset.lineRequest||b.dataset.lineCancel||b.dataset.lineSave||b.dataset.lineService||b.dataset.lineCancelService){
   if(running||g.elapsed||g.index>=g.limit)return
   const id=b.dataset.lineRequest||b.dataset.lineCancel||b.dataset.lineSave||b.dataset.lineService||b.dataset.lineCancelService
   let ok=false
   if(b.dataset.lineRequest)ok=requestLine(campaign,active,id,g.project?jobs[g.project-1]?.[1]||0:0)
   if(b.dataset.lineCancel)ok=cancelLine(g,id)
   if(b.dataset.lineSave){const input=find('parallelAllocation'+id);if(!input.reportValidity())return;ok=setLine(g,id,{active:find('parallelActive'+id).checked,pace:Number(find('parallelPace'+id).value),sku:Number(find('parallelSku'+id).value),allocation:Number(input.value)})}
   if(b.dataset.lineService)ok=bookLineService(campaign,active,id)
   if(b.dataset.lineCancelService)ok=cancelLineService(g,id)
   parallelFeedback=ok?'Line plan updated; the next shared shift posts actual costs and results.':'Request unavailable or exceeds delegated authority.'
   parallelOpen=true;render();return
  }
  if(b.id==='fyStrategyCSV'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([strategyCSV(campaign)],{type:'text/csv'}));a.download='corporate-strategy-register.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return}
  if(b.id==='fyEnableStrategy'||b.id==='fySubmitTender'||b.dataset.strategyExpand||b.dataset.strategyCancel){if(running||g.elapsed||g.index>=g.limit)return;const ok=b.id==='fyEnableStrategy'?configureStrategy(campaign,active):b.id==='fySubmitTender'?submitTender(campaign,active,Number(find('fyTenderRate').value)):b.dataset.strategyExpand?scheduleExpansion(campaign,active,b.dataset.strategyExpand):cancelExpansion(campaign,active,b.dataset.strategyCancel);strategyFeedback=ok?'Strategy decision recorded. Forecast and actual ledger updated at shift close.':'Decision unavailable: check authority, funding, capital allocation and tender availability.';strategyOpen=true;render();return}
  if(b.id==='fyProcurementCSV'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([procurementCSV(g)],{type:'text/csv'}));a.download=names[active]+'-supplier-strategy.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return}
  if(b.id==='fyProcurementToggle'||b.id==='fyContractApprove'){if(running||g.elapsed)return;const ok=b.id==='fyProcurementToggle'?configureProcurement(g,active,!g.procurement?.enabled):approveContract(campaign,active,Number(find('fyContractSupplier').value),Number(find('fyContractVolume').value),Number(find('fyContractDuration').value));procurementFeedback=ok?'Supplier decision recorded. New purchase orders use current quotes.':'Supplier decision unavailable; check managed purchasing, authority, current commitments and campaign term.';procurementOpen=true;if(find('fyProcurement'))find('fyProcurement').open=true;render();return}
  if(b.id==='fyInterlockCSV'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([interlockCSV(g)],{type:'text/csv'}));a.download=names[active]+'-interlock-register.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return}
  if(b.id==='fyInterlockToggle'||b.dataset.tripAck||b.dataset.tripVerify||b.dataset.tripCancel){if(running||g.elapsed)return;const ok=b.id==='fyInterlockToggle'?configureInterlocks(g,!g.interlocks?.enabled):b.dataset.tripAck?acknowledgeTrip(g,b.dataset.tripAck):b.dataset.tripCancel?cancelVerificationRequest(g,b.dataset.tripCancel):requestVerification(campaign,active,b.dataset.tripVerify,(workforcePlan(g)?.premium||0)+(workforcePlan(g)?.training?.fee||0)+(g.qa?.pending?.length||0)*verificationFee+partsCommitted(g)+physicalCommitted(g));interlockFeedback=ok?'Interlock plan recorded; forecast recalculated.':'Decision unavailable or outside delegated authority.';interlockOpen=true;if(find('fyInterlocks'))find('fyInterlocks').open=true;render();return}
  if(b.id==='fyOutboundCSV'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([outboundCSV(g)],{type:'text/csv'}));a.download=names[active]+'-outbound-docks.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return}
  if(b.dataset.outboundcancel||['fyOutboundToggle','fyOutboundApply','fyOutboundBook'].includes(b.id)){
   if(running||g.elapsed)return;
   const ok=b.dataset.outboundcancel?cancelOutbound(g,b.dataset.outboundcancel):b.id==='fyOutboundToggle'?setOutbound(g,!g.outbound?.enabled):b.id==='fyOutboundApply'?configureDocks(g,Number(find('fyOutboundDock').value)):bookOutbound(campaign,active,Number(find('fyOutboundOrder').value),Number(find('fyOutboundOffset').value),(workforcePlan(g)?.premium||0)+(workforcePlan(g)?.training?.fee||0)+(g.qa?.pending?.length||0)*verificationFee+partsCommitted(g)+physicalCommitted(g));
   outboundFeedback=ok?'Outbound dock plan updated.':'Cannot apply: check remaining dock capacity, open appointments and delegated authority.';outboundOpen=true;if(find('fyOutbound'))find('fyOutbound').open=true;render();return
  }
  if(b.id==='fyFinishCSV'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([finishingCSV(g)],{type:'text/csv'}));a.download=names[active]+'-finishing.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return}
  if(['fyFinishToggle','fyFinishBook','fyFinishCancel'].includes(b.id)){if(running||g.elapsed)return;const ok=b.id==='fyFinishToggle'?configureFinishing(g,active,!g.finishing?.enabled):b.id==='fyFinishCancel'?cancelFinishCapacity(g):bookFinishCapacity(campaign,active,find('fyFinishExtra').value,(workforcePlan(g)?.premium||0)+(workforcePlan(g)?.training?.fee||0)+(g.qa?.pending?.length||0)*verificationFee+partsCommitted(g)+physicalCommitted(g));finishFeedback=ok?'Finishing shift plan recalculated.':'Cannot apply while unfinished stock is held, or authority is exceeded.';finishOpen=true;if(find('fyFinishing'))find('fyFinishing').open=true;render();return}
  if(b.id==='fyDisruptionsCSV'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([disruptionCSV(g)],{type:'text/csv'}));a.download=names[active]+'-disruptions.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return}
  if(b.id==='fyToggleDisruptions'||b.dataset.disruptionMitigate||b.dataset.disruptionCancel){if(running||g.elapsed)return;let ok;if(b.id==='fyToggleDisruptions')ok=configureDisruptions(g,active,!g.disruptions?.enabled);else if(b.dataset.disruptionMitigate)ok=scheduleMitigation(campaign,active,b.dataset.disruptionMitigate,(workforcePlan(g)?.premium||0)+(workforcePlan(g)?.training?.fee||0)+(g.qa?.pending?.length||0)*verificationFee+partsCommitted(g)+physicalCommitted(g));else ok=cancelMitigation(g,b.dataset.disruptionCancel);disruptionFeedback=ok?'Scenario decision recorded; shift forecast recalculated.':'Decision unavailable or outside delegated authority.';disruptionsOpen=true;if(find('fyDisruptions'))find('fyDisruptions').open=true;render();return}
  if(b.id==='fyTalentCSV'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([talentCSV(g)],{type:'text/csv'}));a.download=names[active]+'-people-development.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return}
  if(['fyTalentTrain','fyTalentCancel','fyTalentSetObjective','fyTalentReview'].includes(b.id)||b.dataset.talentScenario!=null||b.dataset.talentCapital){if(running||g.elapsed)return;let ok=false;if(b.id==='fyTalentTrain'){const [employee,role]=find('fyTalentCourse').value.split('|');ok=scheduleTraining(campaign,active,employee,role,(workforcePlan(g)?.premium||0)+(g.qa?.pending?.length||0)*verificationFee+partsCommitted(g)+physicalCommitted(g))}if(b.id==='fyTalentCancel')ok=cancelTraining(g);if(b.id==='fyTalentSetObjective')ok=setEmployeeObjective(g,find('fyTalentEmployee').value,find('fyTalentObjective').value);if(b.id==='fyTalentReview')ok=reviewEmployee(g,find('fyTalentReviewEmployee').value,Number(find('fyTalentYear').value));if(b.dataset.talentScenario!=null)ok=leadershipDecision(g,find('fyTalentLeadEmployee').value,Number(b.dataset.talentScenario),Number(find('fyTalentScenario'+b.dataset.talentScenario).value));talentFeedback=b.dataset.talentCapital?competitiveReview(campaign,b.dataset.talentCapital):ok?'Development decision recorded against actual shift evidence.':'Decision unavailable or exceeds authority.';talentOpen=true;if(find('fyTalent'))find('fyTalent').open=true;render();return}
  if(b.id==='fyWorkforceCSV'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([workforceCSV(g)],{type:'text/csv'}));a.download=names[active]+'-shift-attendance.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return}
  if(['fyEnableWorkforce','fyDisableWorkforce','fyRecordAbsence','fyAssignRelief','fyBookRelief'].includes(b.id)||b.dataset.endAbsence||b.dataset.releaseRelief||b.dataset.cancelRelief){
   if(running||g.elapsed||g.index>=g.limit)return
   let ok=false
   if(b.id==='fyEnableWorkforce')ok=setWorkforceEnabled(g,active,true)
   if(b.id==='fyDisableWorkforce')ok=setWorkforceEnabled(g,active,false)
   if(b.id==='fyRecordAbsence')ok=recordAbsence(g,find('fyAbsenceEmployee').value,find('fyAbsenceReason').value,Number(find('fyAbsenceCount').value))
   if(b.dataset.endAbsence)ok=endAbsence(g,b.dataset.endAbsence)
   if(b.id==='fyAssignRelief'){const [employee,role]=find('fyReliefAssignment').value.split('|');ok=assignRelief(g,employee,role)}
   if(b.dataset.releaseRelief)ok=releaseRelief(g,b.dataset.releaseRelief)
   if(b.id==='fyBookRelief'){
    const role=find('fyPaidRelief').value,fee=workforceRole(role)?.fee??Infinity
    ok=actionAllowed(campaign,(workforcePlan(g)?.premium||0)+(workforcePlan(g)?.training?.fee||0)+fee+(g.qa?.pending?.length||0)*verificationFee+partsCommitted(g)+physicalCommitted(g))&&bookRelief(g,role)
   }
   if(b.dataset.cancelRelief)ok=cancelRelief(g,b.dataset.cancelRelief)
   workforceFeedback=ok?'Staffing plan updated. Shift forecast recalculated.':'This staffing change is unavailable or exceeds delegated authority; review current coverage and bookings.'
   workforceOpen=true;if(find('fyWorkforce'))find('fyWorkforce').open=true;render();return
  }
  if(['fyReliabilityCSV','fyConditionCSV'].includes(b.id)){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([b.id==='fyReliabilityCSV'?reliabilityCSV(campaign):conditionEvidenceCSV(g)],{type:'text/csv'}));a.download=b.id==='fyReliabilityCSV'?'Corporate-reliability-scorecard.csv':names[active]+'-condition-evidence.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return}
  if(b.id==='fySavePredictive'){if(running||g.elapsed||g.index>=g.limit)return;const enabled=find('fyPredictEnabled').checked,ok=configurePredictive(g,enabled,Number(find('fyPredictThreshold').value),Number(find('fyPredictHorizon').value));predictFeedback=ok?(enabled?'Condition policy saved. Actual queue and shift forecast updated.':'Condition-triggered creation disabled. Existing orders retained.'):'Policy update unavailable during an active or completed shift.';predictOpen=true;render();return}
  if(['fyStudiesCSV','fyMSAWorksheet','fyMetallurgyCSV'].includes(b.id)){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([b.id==='fyMSAWorksheet'?msaWorksheet(g):b.id==='fyMetallurgyCSV'?metallurgyCSV(g):studiesCSV(g)],{type:'text/csv'}));a.download=names[active]+(b.id==='fyMSAWorksheet'?'-repeated-gauge.csv':b.id==='fyMetallurgyCSV'?'-metallurgy-evidence.csv':'-applied-engineering.csv');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return}
  if(['fyScheduleMSA','fyCancelMSA','fyGaugeCalibrate','fyStartDOE','fyCancelDOE','fyAdoptDOE','fyStartRCA','fySaveHeat','fyApplyMetallurgy','fySaveMetalRecipe'].includes(b.id)||b.dataset.heatReview){if(running||g.elapsed||g.index>=g.limit)return;let ok=false;if(b.id==='fyScheduleMSA')ok=scheduleMSA(campaign,active,Number(find('fyMSAProduct').value),find('fyMSAMetric').value);if(b.id==='fyCancelMSA')ok=cancelMSA(g);if(b.id==='fyGaugeCalibrate')ok=scheduleGaugeCalibration(campaign,active);if(b.id==='fyStartDOE')ok=startDOE(g,Number(find('fyDOEProduct').value));if(b.id==='fyCancelDOE')ok=cancelDOE(g);if(b.id==='fyAdoptDOE')ok=adoptDOE(g);if(b.id==='fyStartRCA')ok=beginRCA(campaign,active,find('fyRCACase').value);if(b.id==='fySaveHeat')ok=setHeatManaged(g,find('fyHeatManaged').checked);if(b.id==='fyApplyMetallurgy')ok=configureMetallurgy(g,find('fyMetallurgyEnabled').checked);if(b.id==='fySaveMetalRecipe')ok=authorizeMetallurgyRecipe(campaign,active,find('fyMetalRecipe').value);if(b.dataset.heatReview)ok=scheduleHeatReview(campaign,active,b.dataset.heatReview);studiesFeedback=ok?'Applied study updated. Current shared-shift forecast recalculated.':'Action unavailable: review actual sample/case evidence, qualifications, delegated budget, or required managed strip buffer.';studiesOpen=true;render();return}
  if(b.id==='fyMeetingCSV'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([meetingCSV(g)],{type:'text/csv'}));a.download=names[active]+'-meeting-weather.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return}
  if(b.id==='fyRecordMeeting'){if(running||g.elapsed||g.index>=g.limit)return;meetingFeedback=recordMeeting(campaign,active,after?.log.at(-1))?'Meeting recorded against this shared shift. Actual production results attach automatically at close.':'Meeting already recorded or current shift unavailable.';meetingOpen=true;render();return}
  if(b.id==='fyAuxCSV'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([auxiliaryCSV(g)],{type:'text/csv'}));a.download=names[active]+'-auxiliary-scada.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return}
  if(['fySaveAux','fyAuxService','fyAuxCancel'].includes(b.id)){if(running||g.elapsed||g.index>=g.limit)return;let ok=false;if(b.id==='fySaveAux')ok=configureAuxiliary(g,active,find('fyAuxEnabled').checked,find('fyAuxAuto').checked);if(b.id==='fyAuxService')ok=queueAuxService(g,find('fyAuxAsset').value);if(b.id==='fyAuxCancel')ok=cancelAuxService(g);auxFeedback=ok?'Auxiliary policy updated. Both mill forecasts recalculated.':'Action unavailable; review queued service or shift status.';auxOpen=true;render();return}
  if(b.id==='fyFlowCSV'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([flowCSV(campaign,active,after?.log.at(-1))],{type:'text/csv'}));a.download=names[active]+'-physical-production-flow.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return}
  if(b.id==='fySaveFlow'){if(running||g.elapsed||g.index>=g.limit)return;const ok=configureFlow(g,active,find('fyFlowEnabled').checked,Number(find('fyFlowCapacity').value),find('fyFlowStage').checked);flowFeedback=ok?'Material flow policy saved. Both plant forecasts recalculated.':'Cannot reduce or disable while prepared strip exceeds capacity. Pause preparation and drain the buffer first.';flowOpen=true;render();return}
  if(b.id==='fyCreditCSV'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([creditCSV(g)],{type:'text/csv'}));a.download=names[active]+'-working-capital.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return}
  if(b.id==='fyCreditPolicy'||b.dataset.creditcollect||b.dataset.creditcancel){if(running||g.elapsed||g.index>=g.limit)return;let ok=false;if(b.id==='fyCreditPolicy')ok=configureCredit(g,active,Number(find('fyCreditCustomer').value),Number(find('fyCreditSupplier').value),Number(find('fyCreditTax').value));if(b.dataset.creditcollect)ok=queueCollection(g,b.dataset.creditcollect);if(b.dataset.creditcancel)ok=cancelCollection(g,b.dataset.creditcancel);creditFeedback=ok?'Trade finance plan saved. Actual cash forecast recalculated.':'Action unavailable: review invoice status, accepted terms and the current shift.';creditOpen=true;render();return}
  if(b.id==='fySafetyScoreCSV'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([safetyScorecardCSV(campaign)],{type:'text/csv'}));a.download='Corporate-safety-scorecard.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return}
  if(b.id==='fyHSECSV'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([safetyManagementCSV(g)],{type:'text/csv'}));a.download=names[active]+'-safety-register.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return}
  if(['fyEnableHSE','fyReportHSE','fySaveSafetyTargets'].includes(b.id)||b.dataset.hseanswer||b.dataset.hseassign||b.dataset.hsetrain||b.dataset.hseverify||b.dataset.hsereview){
   if(running||g.elapsed||g.index>=g.limit)return
   let ok=false,attempt=false
   if(b.id==='fyEnableHSE')ok=enableSafetyManagement(g,active)
   if(b.id==='fyReportHSE')ok=reportObservation(g,find('fyHSEType').value,find('fyHSEOutcome').value)
   if(b.id==='fySaveSafetyTargets')ok=setSafetyTargets(campaign,find('fyRIFRTarget').valueAsNumber,find('fyNearMissTarget').valueAsNumber)
   if(b.dataset.hseanswer){const [id,choice]=b.dataset.hseanswer.split('|');attempt=true;ok=investigateSafety(g,id,Number(choice))}
   if(b.dataset.hseassign)ok=scheduleSafetyAction(campaign,active,b.dataset.hseassign)
   if(b.dataset.hsetrain){const [id,choice]=b.dataset.hsetrain.split('|');attempt=true;ok=completeSafetyTraining(g,id,Number(choice))}
   if(b.dataset.hseverify){const [id,choice]=b.dataset.hseverify.split('|');attempt=true;ok=verifySafetyAction(g,id,Number(choice))}
   if(b.dataset.hsereview)ok=reviewSafetyEffectiveness(g,b.dataset.hsereview)
   hseFeedback=b.id==='fySaveSafetyTargets'?(ok?'Shared safety targets saved.':'Enter a valid RIFR target (0 to 1,000) and an integer reporting target (0 to 120).'):ok?'Safety register updated. Both plant forecasts recalculated.':attempt?'Training response or verification not accepted. Review the evidence and required crew coverage.':'Action unavailable: check case status, due review, duplicate observation or staffing.';hseOpen=true;render();return
  }
  if(b.id==='fyTreasuryCSV'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([treasuryCSV(g)],{type:'text/csv'}));a.download=names[active]+'-treasury-transactions.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return}
  if(b.id==='fyFundingQuote'){const amount=Number(find('fyFundingAmount').value),type=find('fyFundingType').value,product=loanProducts[Number(find('fyLoanProduct').value)],ok=Number.isInteger(amount)&&amount>=1000&&amount<=250000&&amount%1000===0,authority=financingAllowed(campaign)&&actionAllowed(campaign,queuedFinancing(g)+amount);find('fyFundingQuoteResult').textContent=!ok?'Enter $1,000 to $250,000 in $1,000 increments.':type==='Equity'?money(amount)+' equity contribution · no interest or principal'+(authority?' · Within delegated authority':' · Above delegated authority'):money(amount)+' principal · '+(product.rate*100).toFixed(1)+'% fictional APR · '+product.months+' × 30-day periods · '+money(amount/product.months)+' approximate scheduled principal per billing period · '+(amount*product.rate/730).toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2})+' initial interest per shift'+(authority?' · Within delegated authority':' · Above delegated authority');return}
  if(['fyEnableTreasury','fyQueueFunding','fyQueueRepayment'].includes(b.id)||b.dataset.cancelfin){if(running||g.elapsed||g.index>=g.limit)return;let ok=false;if(b.id==='fyEnableTreasury')ok=enableTreasury(g,active);if(b.id==='fyQueueFunding')ok=scheduleFinancing(campaign,active,find('fyFundingType').value,Number(find('fyFundingAmount').value),Number(find('fyLoanProduct').value));if(b.id==='fyQueueRepayment')ok=scheduleFinancing(campaign,active,'Repay',Number(find('fyRepayAmount').value),find('fyRepayLoan').value);if(b.dataset.cancelfin)ok=cancelFinancing(campaign,active,b.dataset.cancelfin);treasuryFeedback=ok?'Treasury plan saved. Shift cash forecast recalculated.':'Financing change unavailable: check amount, delegated authority, loan balance or corporate ceiling.';treasuryOpen=true;render();return}
  if(b.id==='fyPhysicalCSV'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([physicalCSV(campaign)],{type:'text/csv'}));a.download='ERW-interplant-logistics.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return}
  if(['fyBookCoil','fyBookParts'].includes(b.id)||b.dataset.cancelphysical){if(running||g.elapsed||g.index>=g.limit)return;let ok=false;if(b.id==='fyBookCoil')ok=bookPhysical(campaign,active,'coil',find('fyTransferCoil').value);if(b.id==='fyBookParts')ok=bookPhysical(campaign,active,'spare',find('fyTransferPart').value,Number(find('fyTransferQty').value));if(b.dataset.cancelphysical)ok=cancelPhysical(campaign,b.dataset.cancelphysical);physicalFeedback=ok?'Transfer reservation updated. Both plant forecasts recalculated.':'Transfer unavailable: check unreserved stock, receiving stores, authority or remaining campaign time.';physicalOpen=true;render();return}
  if(b.id==='fySpareCSV'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([spareCSV(g)],{type:'text/csv'}));a.download=names[active]+'-spare-parts-transactions.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return}
  if(b.id==='fySpareQuote'){const id=find('fySparePart').value,supplier=Number(find('fySpareSupplier').value),qty=Number(find('fySpareQty').value),quote=partQuote(id,supplier,qty),lead=partLead(id,supplier),allowed=actionAllowed(campaign,partsCommitted(g)+quote+(workforcePlan(g)?.premium||0)+(g.qa?.pending?.length||0)*verificationFee+physicalCommitted(g));find('fySpareQuoteResult').textContent=partFor(id).sku+' · '+qty+' pack(s) · '+lead+(lead===1?' shift lead · ':' shifts lead · ')+money(quote)+' commitment · '+money(partSuppliers[supplier].freight)+' freight on receipt'+(allowed?' · Within delegated authority':' · Exceeds delegated authority');return}
  if(['fyEnableSpares','fyDisableSpares','fySparePO'].includes(b.id)||b.dataset.sparecancel){
   if(running||g.elapsed||g.index>=g.limit)return
   let ok=false;if(b.id==='fyEnableSpares')ok=setManagedParts(g,active,true);if(b.id==='fyDisableSpares')ok=setManagedParts(g,active,false);if(b.id==='fySparePO')ok=partPurchase(campaign,active,find('fySparePart').value,Number(find('fySpareSupplier').value),Number(find('fySpareQty').value));if(b.dataset.sparecancel)ok=cancelPartPurchase(g,b.dataset.sparecancel)
   spareFeedback=ok?'Maintenance stores updated. Shift forecast recalculated.':'Change unavailable: check delegated authority, open orders, stock limit or remaining campaign time.';spareOpen=true;render();return
  }
  if(['fyQAExport','fyQASubgroups'].includes(b.id)){
   const sku=Number(find('fyQASku').value),key=find('fyQAMetric').value,sub=b.id==='fyQASubgroups',a=document.createElement('a');a.href=URL.createObjectURL(new Blob([qualityCSV(g,sku,key,sub)],{type:'text/csv'}));a.download=names[active]+(sub?'-SPC-'+sku+'-'+key:'-inspection-register')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return
  }
  if(b.id==='fyQAChart'){qualitySelection={sku:Number(find('fyQASku').value),key:find('fyQAMetric').value};qualityOpen=true;render();return}
  if(['fyEnableQuality','fyDisableQuality'].includes(b.id)||b.dataset.qaverify||b.dataset.qacancel){
   if(running||g.elapsed||g.index>=g.limit)return
   let ok=false
   if(b.id==='fyEnableQuality')ok=setQualityEnabled(g,active,true)
   if(b.id==='fyDisableQuality')ok=setQualityEnabled(g,active,false)
   if(b.dataset.qaverify)ok=scheduleVerification(g,b.dataset.qaverify,actionAllowed(campaign,(g.qa.pending.length+1)*verificationFee+(workforcePlan(g)?.premium||0)+partsCommitted(g)))
   if(b.dataset.qacancel)ok=cancelVerification(g,b.dataset.qacancel)
   qualityFeedback=ok?'Inspection plan saved. Shift forecast recalculated.':'Inspection change unavailable. Check staffing, measurement restrictions, open holds and spending authority.';qualityOpen=true;render();return
  }
  if(b.id==='fyTraceFind'){traceQuery=find('fyTraceSearch')?.value.trim()||'';traceOpen=true;if(find('fyTraceability'))find('fyTraceability').open=true;render();return}
  if(b.id==='fyTraceExport'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([traceCSV(g)],{type:'text/csv'}));a.download=(active?'south':'north')+'-material-genealogy.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return}
  if(b.id==='fyFinanceExport'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([financeCSV(campaign,financeScope,financePeriod)],{type:'text/csv'}));a.download='ERW-'+financeScope+'-'+financePeriod+'-statements.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return}
  if(b.id==='fySaveBudget'){if(running||g.elapsed||financeScope==='corporate')return;const values=Object.fromEntries([...box.querySelectorAll('[data-finbudget]')].map(e=>[e.dataset.finbudget,e.value]));financeFeedback=saveFinanceBudget(campaign.mills[Number(financeScope)],financePeriod,values)?'Monthly departmental budget saved.':'Enter valid, nonnegative budgets.';financeOpen=true;render();return}
  if(b.id==='fyCreatePO'||b.id==='fyCreateWO'||b.dataset.pocancel||b.dataset.wocancel){
   if(running||g.elapsed)return
   if(b.id==='fyCreatePO')enterpriseFeedback=placePurchase(g,Number(find('fyPOSupplier').value),Number(find('fyPOQty').value))?'Purchase order scheduled.':'Cannot schedule this PO: check managed supply, pipeline limit or campaign end.'
   if(b.id==='fyCreateWO'){const value=find('fyWOAsset').value,part=value.startsWith('component:')?componentFor(value.slice(10)):null;enterpriseFeedback=planMaintenance(g,part?.asset??Number(value),Number(find('fyWODue').value),Number(find('fyWOTech').value),part?.id??null)?'Maintenance work order scheduled.':'Cannot schedule this work order: check duplicate bookings, queue limit or campaign end.'}
   if(b.dataset.pocancel)enterpriseFeedback=cancelPurchase(g,b.dataset.pocancel)?'Purchase order cancelled.':'This purchase order is no longer cancellable.'
   if(b.dataset.wocancel)enterpriseFeedback=cancelMaintenance(g,b.dataset.wocancel)?'Work order cancelled.':'This work order is no longer cancellable.'
   enterpriseOpen=true;render();return
  }
  if(b.dataset.labexport!==undefined){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([labRecordsCSV(g,Number(b.dataset.labexport))],{type:'text/csv'}));a.download=names[active]+'-engineering-records.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return}
  if(b.dataset.labapprove!==undefined){if(running||g.elapsed)return;const i=Number(b.dataset.labapprove),d=getStudy(storage,campaign,active,i);if(applyUnifiedStudy(campaign,active,i,d)){labsOpen=true;render()}return}
  if(b.dataset.componentWo){
   if(running||g.elapsed)return
   const part=componentFor(b.dataset.componentWo)
   if(part)enterpriseFeedback=planMaintenance(g,part.asset,0,1,part.id)?'Targeted component service scheduled for this shift.':'Cannot schedule this component: an overlapping work order, queue limit or campaign end.'
   scadaOpen=true;enterpriseOpen=true;if(find('fyEnterprise'))find('fyEnterprise').open=true;render();return
  }
  if(b.dataset.scadaAsset){scadaSelected=b.dataset.scadaAsset;drawScada();return}
  if(b.dataset.scadaCamera){lineView=b.dataset.scadaCamera;const section=find('fyLine');section.open=true;find('fyLineCamera').value=lineView;line?.focus(lineView);section.scrollIntoView({block:'start'});return}
  if(b.dataset.ackalarm){const r=after.log.at(-1),frame=scadaFrame(g,r,{...shiftVisual(g,r,g.elapsed||0),running});const alarm=frame.alarms.find(a=>a.id===b.dataset.ackalarm);if(alarm&&!alarm.ack){g.scadaAcks??=[];g.scadaAcks.push({id:alarm.id,index:g.index,minute:g.elapsed||0,asset:alarm.asset});save();drawScada()}return}
  if(b.dataset.jump){jumpSection(b.dataset.jump);return}
  if(b.dataset.mill!=null){selectMill(Number(b.dataset.mill));render();return}
  if(b.dataset.priority!=null){if(running||g.elapsed)return;const pos=g.mill.orders.findIndex(o=>o.id===Number(b.dataset.priority));if(pos>0)g.mill.orders.unshift(...g.mill.orders.splice(pos,1));render();return}
  if(b.id==='begin'){
   const mode=find('source').value,month=find('startMonth').value
   if(!mode.startsWith('fiscal')&&!find('startMonth').reportValidity())return
   try{campaign=createCampaign(month,sources,mode.startsWith('fiscal')?'fiscal':mode,mode.startsWith('fiscal')?Number(mode.at(-1)):site);selectMill(campaign.active);save()}
   catch(err){find('migrationError').textContent=err.message;return}
  }
  if(b.id==='extend'||b.id==='extendTop'){if(campaign.index<campaign.limit)return;extendCampaign(campaign);for(const m of campaign.mills)triggerConditionOrders(m,'Opening condition after campaign extension');selectMill(active)}
  if(b.id==='applyDates'){
   const start=find('rangeStart'),end=find('rangeEnd')
   end.setCustomValidity(start.value>end.value?'Choose an end date on or after the start date.':'')
   if(!start.reportValidity()||!end.reportValidity())return
   start.dataset.applied=start.value
   end.dataset.applied=end.value
   find('lossScope').dispatchEvent(new Event('change',{bubbles:true}))
   return
  }
  if(b.id==='download'||b.id==='downloadRange'||b.id==='corporateCSV'){
   const selected=b.id==='corporateCSV'?campaign.mills.flatMap((m,i)=>m.rows.map(r=>({...r,plant:names[i]}))):b.id==='downloadRange'?dateRange(g.rows,find('rangeStart').dataset.applied,find('rangeEnd').dataset.applied):g.rows
   if(!selected.length)return
   const records=selected.map(r=>({...r,...factorColumns(r)}))
   const keys=[...new Set(records.flatMap(Object.keys))]
   const csv=[keys,...records.map(r=>keys.map(k=>r[k]))].map(row=>row.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(',')).join('\r\n')
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}))
   a.download=(b.id==='corporateCSV'?'corporate-':'mill-')+(b.id==='downloadRange'?selected[0].date+'-to-'+selected.at(-1).date:g.start)+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
   return
  }
  if(b.id==='assignFY'){
   const input=find('dueDate'),shift=find('dueShift')
   shift.setCustomValidity('')
   if(!input.reportValidity()||!find('fyBudget').reportValidity())return
   const due=(input.valueAsNumber-date(g,0))/43200000+Number(shift.value)
   if(due<g.index){shift.setCustomValidity('Choose this shift or a later one.');shift.reportValidity();return}
   if(!actionAllowed(campaign,+find('fyBudget').value)){careerFeedback='Handover budget exceeds delegated role authority.';careerOpen=true;if(find('fyCareer'))find('fyCareer').open=true;render();find('fyCareer')?.scrollIntoView({block:'start'});return}
   g.actions??=[]
   g.actions.push({duty:+find('duty').value,owner:+find('owner').value,budget:+find('fyBudget').value,due})
  }
  if(b.dataset.finish!=null)g.actions[b.dataset.finish].closed=g.index
  if(b.id==='normal'||b.id==='cover'){g.choice=true;g.mill.eventResponse=b.id==='cover'}
  if(b.dataset.response!=null){
   g.retry=b.dataset.response!=='0'
   if(!g.retry)g.stage=(g.stage||0)+1;else g.safetyMisses=(g.safetyMisses||0)+1
  }
  if(b.id==='fyAck')g.ack=true
  if(b.id==='reviewHandover')g.reviewed=g.index
  if(b.id==='go'){
   // Never advance either plant while a required decision at either plant is outstanding.
   if(campaign.mills.some((m,i)=>holdReason(m,forecasts[i])))return
   campaign.mills.forEach(m=>m.reviewed=m.index);if(!(g.target>g.index))clockPatch({target:boundary(g)});running=true;tick=performance.now()
  }
  if(b.id==='pause')running=false
  render()
 }
 const timer=setInterval(()=>{
  if(!running||!box.open||conflicted)return
  const now=performance.now()
  clockPatch({elapsed:(g.elapsed||0)+Math.min(250,now-tick)*g.speed/60000})
  tick=now
  if(g.elapsed>=720){
   campaign=advanceCampaign(campaign,forecasts,closeShift);reconcileBoard(campaign);selectMill(active)
   if(g.index>=g.target)running=false
   save();render()
  }else{
   clock()
   if(now-lastSave>3000){save();lastSave=now}
  }
 },100)
 const storageChange=e=>{if(campaign&&e.key?.startsWith('erw.study.'+campaign.uid+'.'+active+'.'+g.index+'.')&&!running&&!g.elapsed){render();return}if(e.key===campaignKey&&!conflicted){conflicted=true;running=false;error='Another tab updated this campaign. Close and reopen this view.';render()}}
 window.addEventListener('storage',storageChange)
 box.oncancel=e=>{e.preventDefault();requestClose()}
 box.onclose=()=>{window.removeEventListener('storage',storageChange);clearInterval(timer);preview?.dispose?.();disposeOverview?.();disposeLineFullscreen?.();line?.dispose?.();disposeMeetingFullscreen?.();meetingRoom?.dispose?.();disposeDepartment();if(!closing)save();box.remove();onClose(campaign)}
 render();box.showModal();if(find('fyClock'))clock()
}

function review(rows,month,selected,scope='Month',unit='Hours',metricName='OEE',from,to,origin=rows[0].date.slice(0,7)){
 const months=[...new Set(rows.map(r=>r.date.slice(0,7)))].reverse()
 month=month||months[0]
 const list=rows.filter(r=>r.date.startsWith(month))
 const options=(items,chosen)=>items.map(k=>'<option '+(k===chosen?'selected':'')+'>'+k+'</option>').join('')
 const label=r=>r.date+' · '+r.shift
 const shift=list.find(r=>label(r)===selected)||list.at(-1)
 const sum=(group,key)=>group.reduce((a,r)=>a+r[key],0)
 const fmt=v=>v.toFixed(2)
 const day=list.filter(r=>r.date===shift.date)
 const daily=scope==='Selected date',weekly=scope==='Rolling week',ytd=scope==='Year to date',quarter=scope==='Fiscal quarter'
 const elapsedStart=Number(shift.date.slice(0,4))-(Number(shift.date.slice(5,7))<Number(origin.slice(5,7))?1:0)+'-'+origin.slice(5,7)+'-01'
 const elapsed=rows.slice(0,rows.indexOf(shift)+1).filter(r=>r.date>=elapsedStart)
 const week=weekRows(rows,shift.date)
 const custom=scope==='Custom range'
 const rangeFrom=from||list[0].date,rangeTo=to||shift.date
 const chosen=custom?dateRange(rows,rangeFrom,rangeTo):[]
 const q=quarter?quarterWindow(elapsed,elapsedStart):null
 const groups=[list.filter(r=>r.shift==='Day'),list.filter(r=>r.shift==='Night'),list,[shift],day,week,elapsed,q?.current,chosen]
 const subset=groups[reviewScopes.indexOf(scope)]
 const range=custom?chosen:quarter?q.current:ytd?elapsed:weekly?week:day
 const columns=daily||weekly||ytd||quarter||custom?[range.filter(r=>r.shift==='Day'),range.filter(r=>r.shift==='Night'),range]:groups.slice(0,4)
 const period=custom?rangeFrom+' – '+rangeTo:quarter?'Q'+q.number+' · '+range[0].date+' through '+label(shift):ytd?elapsed[0].date+' through '+label(shift):weekly?week[0].date+' – '+shift.date+(week.length<14?' · Partial week':''):daily?shift.date+' · '+(day.length===2?'Both shifts':'Partial day'):scope==='Selected shift'?label(shift):month+' · '+scope
 const row=(title,read)=>'<tr><td>'+title+'</td>'+columns.map(group=>'<td>'+(group.length?read(group):'—')+'</td>').join('')+'</tr>'
 const metric=(title,key,format=fmt)=>row(title,g=>g.every(r=>r[key]!=null)?format(sum(g,key)):'—')
 const loss=(title,read)=>row(title,g=>fmt(Math.max(0,g.reduce((a,r)=>a+read(r),0))))
 return '<h3>Monthly operations review</h3><div class="row"><label>Month <select id="reportMonth">'+options(months,month)+'</select></label><label>Selected shift <select id="reportShift">'+options(list.map(label).reverse(),label(shift))+'</select></label></div>'+
 dailyTrend(list,shift,metricName,options,scope)+(custom?rangePicker(rows,chosen,rangeFrom,rangeTo):'')+lossChart(groups,scope,options,period,unit)+(quarter?quarterReport(q,period):ytd?yearReview(elapsed,period):weekly?weekReport(week,weekRows(rows,shift.date,7),period):'')+factorPanel(subset,period)+waterfall(subset,period)+mixReport(subset,period)+(weekly||ytd||quarter||custom?'<h3>Shift comparison · '+period+'</h3>':daily?'<h3>'+period+'</h3>'+day.map(r=>'<p><b>'+r.shift+'</b> · '+r.event+' · '+r.response+'</p>').join(''):'<p>Selected shift · '+shift.event+' · '+shift.response+'</p>')+'<div class="scroll"><table><thead><tr><th>Measure</th><th>Day</th><th>Night</th>'+(custom?'<th>Range total</th>':quarter?'<th>Quarter</th>':ytd?'<th>Year to date</th>':weekly?'<th>Week total</th>':daily?'<th>Daily total</th>':'<th>Month</th><th>Selected</th>')+'</tr></thead><tbody>'+
 row('Closed shifts',g=>g.length)+metric('Prime tons','tons')+metric('Capacity · t','capacityT')+metric('Gross · t','grossT')+metric('Rejects · t','rejectT')+
 row('Prime t / shift',g=>fmt(sum(g,'tons')/g.length))+
 factorNames.slice(0,3).map(k=>row(k,g=>percent(effectiveness(g)[k]))).join('')+
 row('OEE',g=>fmt(100*sum(g,'earned')/staffed(g))+'%')+
 metric('Run hours','hours')+metric('Productive hours','earned')+
 loss('Total lost hours',r=>(r.staffedHours??12)-r.earned)+
 metric('Repairs · h','repair')+metric('Safety · h','safety')+
 metric('Service · h','pm')+metric('Changeovers · h','setup')+metric('Event holds · h','eventHours')+metric('Idle · h','idle')+
 loss('Speed and rejects · h',r=>r.hours-r.earned)+
 metric('Receipts','receipts',money)+metric('Recognized operating & capital cost','cost',money)+row('Actual cash outflow incl. tax',g=>money(g.reduce((n,r)=>n+(r.cashOutflow??r.cost??0),0)))+metric('Net cash before financing','net',money)+row('Loan proceeds',g=>money(g.reduce((n,r)=>n+(r.loanDraw||0),0)))+row('Equity contributions',g=>money(g.reduce((n,r)=>n+(r.equityContribution||0),0)))+row('Interest paid',g=>money(g.reduce((n,r)=>n+(r.interestPaid||0),0)))+row('Principal repayments',g=>money(g.reduce((n,r)=>n+(r.principalPaid||0),0)))+row('Net cash after financing',g=>money(g.reduce((n,r)=>n+(r.cashNet??r.net),0)))+
 Object.entries(expenses).map(([key,title])=>metric(title,key,money)).join('')+
 '</tbody></table></div><p>Each shift contributes its recorded staffed hours. Night shifts belong to their start date. Cash follows receipt and payment dates. Operating expenses below are recognized costs; managed credit terms and tax can defer actual cash payments. Financing and interest payments are shown separately; operating comparisons use cash before financing. Dashes indicate missing data or no closed shifts. Dollar values are rounded.</p>'
}

export function rankedLosses(rows,tons=false){
 const counts=new Map()
 let factor=1
 function add(name,h){if(h>1e-9)counts.set(name,(counts.get(name)||0)+h*factor)}
 for(const r of rows){
  factor=tons?r.mixTPH:1
  add('Repair',r.repair)
  add('Safety',r.safety)
  if(r.pm==null)add('Other stops',(r.staffedHours??12)-r.hours-r.repair-r.safety)
  else{
   add('Service',r.pm)
   add('Setup',r.setup)
   add('Events',r.eventHours)
   add('Idle',r.idle)
  }
  if(tons){factor=1;add('Speed',r.speedT);add('Rejects',r.rejectT)}
  else if(r.speedLoss==null)add('Speed + rejects',r.hours-r.earned)
  else{
   add('Speed',r.speedLoss)
   add('Rejects',r.qualityLoss)
  }
 }
 return [...counts].sort((a,b)=>b[1]-a[1])
}
function lossChart(groups,scope,options,period,unit){
 const names=reviewScopes
 const rows=groups[names.indexOf(scope)]
 const tons=unit==='Metric tons',suffix=tons?' t':' h'
 const covered=tons?rows.filter(r=>r.mixTPH!=null):rows
 const data=rankedLosses(covered,tons)
 const head='<section class="fyPareto"><div class="row"><h3>Production losses · Pareto</h3><label>View <select id="lossScope">'+options(names,scope)+'</select></label><label>Unit <select id="lossUnit">'+options(['Hours','Metric tons'],unit)+'</select></label></div>'+
 (covered.length<rows.length?'<p>Excluded '+(rows.length-covered.length)+' older shifts without recorded mix rates.</p>':'')
 if(rows.length&&!covered.length)return head+'<p>Complete a new shift to see tonnage.</p></section>'
 if(!data.length)return head+'<p>'+(rows.length?'No lost time.':'No closed shifts in this group.')+'</p></section>'
 const total=data.reduce((v,[,h])=>v+h,0)
 const max=Math.ceil(data[0][1]*10)/10
 const step=620/data.length
 let running=0,points=[],bars='',labels='',axis=''
 for(let i=0;i<=5;i++){
  const y=214-36*i
  axis+='<path d="M64 '+y+'h620" stroke="#d9e5eb"/><text x="56" y="'+(y+4)+'" text-anchor="end">'+Number((max*i/5).toFixed(2))+'</text><text x="692" y="'+(y+4)+'">'+20*i+'%</text>'
 }
 data.forEach(([name,h],i)=>{
  const x=64+step*(i+.5),height=h/max*180,w=Math.min(76,step*.66)
  running+=h
  const pct=100*running/total,y=214-1.8*pct
  points.push(x+','+y)
  bars+='<rect x="'+(x-w/2)+'" y="'+(214-height)+'" width="'+w+'" height="'+height+'" fill="#16659b"><title>'+name+' · '+h.toFixed(2)+suffix+'</title></rect>'
  labels+='<circle cx="'+x+'" cy="'+y+'" r="4" fill="#b4450c" stroke="white"/><text text-anchor="middle" x="'+x+'" y="234">'+name+'</text><text text-anchor="middle" x="'+x+'" y="252" font-weight="bold">'+h.toFixed(2)+suffix+'</text><text text-anchor="middle" x="'+x+'" y="270" fill="#a23b09">'+pct.toFixed(1)+'%</text>'
 })
 return head+'<p>'+period+' · <b>'+total.toFixed(2)+suffix+' lost</b> across '+covered.length+' closed shifts. '+data[0][0]+' accounts for '+(100*data[0][1]/total).toFixed(1)+'%.</p>'+
 '<div class="scroll"><svg role="img" aria-label="Lost '+unit+' and cumulative percentage by category" viewBox="0 0 740 282" style="width:100%;min-width:'+Math.max(570,data.length*89)+'px;font:12px Arial;fill:#103354"><text x="64" y="16">'+unit+' lost</text><text x="684" y="16" text-anchor="end" fill="#a23b09">Cumulative share</text>'+axis+bars+'<polyline points="'+points.join(' ')+'" stroke="#ba480d" stroke-width="2.5" fill="none"/>'+labels+'</svg></div>'+
 (tons?'<p>'+covered.reduce((s,r)=>s+r.capacityT,0).toFixed(2)+' t potential − '+total.toFixed(2)+' t losses = '+covered.reduce((s,r)=>s+r.tons,0).toFixed(2)+' t prime</p><small>Rejects are gross tons minus prime tons. Speed and stops estimate lost capacity at each shift’s run-time-weighted ideal rate. Shifts without production use the last configured pipe rate.</small></section>':
 '<small>Speed and rejects use equivalent hours at each pipe’s ideal rate. Older shifts group losses where details were unavailable. Safety time includes required drills.</small></section>')
}

export function capacityStages(rows){
 const stages=[['Scheduled',0,0],['After stops',0,0],['After speed loss',0,0],['Prime output',0,0]]
 for(const r of rows){
  stages[0][1]+=r.staffedHours??12
  stages[0][2]+=r.capacityT
  stages[1][1]+=r.hours
  stages[1][2]+=r.hours*r.mixTPH
  stages[2][1]+=r.earned+r.qualityLoss
  stages[2][2]+=r.grossT
  stages[3][1]+=r.earned
  stages[3][2]+=r.tons
 }
 return stages
}
function waterfall(rows,title){
 if(!rows.length)return ''
 const eligible=rows.filter(r=>r.mixTPH!=null)
 const stages=capacityStages(eligible)
 const fmt=x=>x.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
 function bars(k,unit,color){
  const max=stages[0][k]
  const ticks=[0,.25,.5,.75,1].map(f=>'<span>'+Number((f*max).toFixed(1)).toLocaleString('en-US')+'</span>').join('')
  return '<div class="fySteps"><b>Stage</b><div class="fyTicks">'+ticks+'</div><b>Remaining '+unit+'</b><b>Lost '+unit+'</b>'+
  stages.map((stage,i)=>{
   const left=stage[k],loss=i?Math.max(0,stages[i-1][k]-left):0
   return '<span>'+stage[0]+'</span><div class="fyTrack"><i style="background:'+color+';width:'+100*left/max+'%"></i><i style="background:#eca72c;width:'+100*loss/max+'%"></i></div><b>'+fmt(left)+'</b><span>'+(i?fmt(loss):'—')+'</span>'
  }).join('')+'</div>'
 }
 return '<section class="fyBridge"><h3>Capacity waterfall · '+title+'</h3>'+
 (eligible.length<rows.length?'<p>Both charts cover '+eligible.length+' of '+rows.length+' shifts. Earlier shifts lack pipe mix records.</p>':'')+
 (eligible.length?'<div class="scroll">'+bars(1,'h','#16659b')+bars(2,'t','#007870')+'</div><p>Gold shows the loss at each step. The final two stages use ideal-rate equivalent hours. Tons move from estimated capacity at the shift mix to gross pipe and then prime pipe.</p>':'')+'</section>'
}

export function productSummary(rows){
 const recorded=rows.filter(r=>r[pipe[0].name+' run h']!=null)
 const planned=staffed(recorded)
 const products=pipe.map(({name,rate})=>{
  const sum=key=>recorded.reduce((v,r)=>v+r[name+' '+key],0)
  const hours=sum('run h'),gross=sum('gross t'),good=sum('prime t')
  return {name,rate,hours,gross,good,speed:Math.max(0,hours*rate-gross),reject:Math.max(0,gross-good),earned:good/rate,points:planned?100*good/rate/planned:0}
 })
 return {products,planned,recorded}
}
function mixReport(rows,period){
 if(!rows.length)return ''
 const {products,planned,recorded}=productSummary(rows)
 const head='<section class="fyMix"><h3>Pipe mix · '+period+'</h3>'
 if(!planned)return head+'<p>Complete a new shift to start recording output by pipe size.</p></section>'
 const fields=['hours','gross','speed','reject','good','earned','points']
 const total=Object.fromEntries(fields.map(k=>[k,products.reduce((s,p)=>s+p[k],0)]))
 const fmt=x=>x.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
 const row=p=>'<tr><th scope="row">'+p.name+'</th><td>'+(p.rate||'—')+'</td>'+fields.map(k=>'<td>'+fmt(p[k])+'</td>').join('')+'</tr>'
 return head+'<p><b>'+fmt(total.points)+'% line OEE</b> · '+fmt(total.earned)+' productive hours ÷ '+planned+' scheduled hours</p>'+
 (recorded.length<rows.length?'<p>Excluded '+(rows.length-recorded.length)+' earlier shifts without product records.</p>':'')+
 '<div class="scroll"><table><thead><tr><th>Pipe</th><th>Ideal t/h</th><th>Run h</th><th>Gross t</th><th>Speed loss t</th><th>Reject t</th><th>Prime t</th><th>Good h</th><th>OEE pp</th></tr></thead><tbody>'+
 products.map(row).join('')+'</tbody><tfoot>'+row({...total,name:'Line'})+'</tfoot></table></div>'+
 '<p>Good hours equal prime tons divided by each pipe’s ideal rate. The OEE column shows each product’s contribution in percentage points. All products share the full shift denominator, including stopped time. Speed loss covers running time only.</p></section>'
}

export function effectiveness(rows){
 const planned=staffed(rows)
 const sum=k=>rows.reduce((v,r)=>v+r[k],0)
 const run=sum('hours'),good=sum('earned')
 const net=rows.every(r=>r.qualityLoss!=null)?good+sum('qualityLoss'):null
 const ratio=(a,b)=>a!=null&&b>0?a/b:null
 return {planned,run,net,good,Availability:ratio(run,planned),Performance:ratio(net,run),Quality:ratio(good,net),OEE:ratio(good,planned)}
}
const factorNames=['Availability','Performance','Quality','OEE']
const percent=v=>v==null?'—':(100*v).toFixed(2)+'%'
function factorColumns(r){
 const f=effectiveness([r])
 return Object.fromEntries(factorNames.map(k=>[k+' (%)',f[k]==null?'':(100*f[k]).toFixed(5)]))
}
function factorPanel(rows,period){
 if(!rows.length)return ''
 const f=effectiveness(rows)
 const hours=[f.planned,f.run,f.net,f.good]
 const labels=['Run ÷ planned','Net ÷ run','Good ÷ net','Good ÷ planned']
 const cards=factorNames.map((name,i)=>{
  const a=hours[Math.min(i+1,3)],b=hours[i%3]
  return '<div><b>'+name+'</b><strong>'+percent(f[name])+'</strong>'+labels[i]+'<br>'+(a==null||b==null?'Unavailable':a.toFixed(2)+' / '+b.toFixed(2)+' h')+'</div>'
 }).join('')
 const lost=hours.slice(1).map((v,i)=>hours[i]-v)
 const max=lost.indexOf(Math.max(...lost))
 const explain=f.net==null?'Earlier shifts lack separate speed and quality records.':!f.run?'No run time. Performance and quality are undefined.':lost[max]<1e-8?'No productive time lost.':'Largest loss · '+factorNames[max]+' · '+lost[max].toFixed(2)+' h ('+(100*lost[max]/f.planned).toFixed(2)+' percentage points of scheduled time).'
 return '<section class="fyFactors"><h3>OEE factors · '+period+'</h3><div>'+cards+'</div><p>'+explain+'</p><small>Each shift contributes its recorded planned hours. Net and good hours use each pipe’s ideal rate. Availability × performance × quality gives line OEE when all factors are defined.</small></section>'
}

function dailyTrend(rows,selected,metric,options,scope){
 const days=new Map()
 for(const r of rows){
  if(!days.has(r.date))days.set(r.date,[])
  days.get(r.date).push(r)
 }
 const points=[...days].map(([date,group])=>({date,group,value:effectiveness(group)[metric]}))
 const active=points.find(p=>p.date===selected.date)
 const label=r=>r.date+' · '+r.shift
 const width=Math.max(650,points.length*22)
 const bars=points.map(({date,value,group})=>{
  const title=date+' · '+percent(value)+' · '+group.length+' shifts'
  const target=group.find(r=>r.shift===selected.shift)||group[0]
  return '<button data-day title="'+title+'" aria-label="'+title+'" aria-pressed="'+(date===active.date)+'" data-both="'+label(target)+'"><i style="height:'+(value||0)*100+'%"></i><span>'+date.slice(-2)+'</span>'+(value==null?'<b>—</b>':'')+'</button>'
 }).join('')
 return '<section class="dailyTrend"><div class="row"><h3>Daily trend · '+selected.date.slice(0,7)+'</h3><label>Measure <select id="trendMetric">'+options(['OEE','Availability','Performance','Quality'],metric)+'</select></label><strong>Month · '+percent(effectiveness(rows)[metric])+'</strong></div>'+
 '<div class="scroll"><div class="dayAxis" style="min-width:'+width+'px">'+[100,75,50,25,0].map(v=>'<span style="bottom:'+v+'%">'+v+'%</span>').join('')+bars+'</div></div>'+
 '<div class="row"><b>'+active.date+' · '+percent(active.value)+'</b><button data-day data-both="'+label(selected)+'" class="'+(scope==='Selected date'?'primary':'')+'">'+(active.group.length===2?'Both shifts':'Partial day')+'</button>'+active.group.map(r=>'<button data-inspect="'+label(r)+'" class="'+(scope==='Selected shift'&&r===selected?'primary':'')+'">'+r.shift+' · '+percent(effectiveness([r])[metric])+'</button>').join('')+'</div>'+
 '<p>Each bar combines closed shifts by start date. Select a bar for the daily total or a crew for one shift. A dash indicates unavailable data or an undefined rate.</p></section>'
}

const reviewScopes=['Day','Night','Month','Selected shift','Selected date','Rolling week','Year to date','Fiscal quarter','Custom range']
export function weekRows(rows,date,offset=0){
 const end=Date.parse(date)-offset*86400000
 return rows.filter(r=>{
  const time=Date.parse(r.date)
  return time<=end&&time>=end-6*86400000
 })
}
function weekReport(current,prior,period){
 const sum=(rows,k)=>rows.reduce((v,r)=>v+r[k],0)
 const comparable=current.length===14&&prior.length===14
 const number=x=>x.toFixed(2)
 const metrics=[
  ['OEE',g=>effectiveness(g).OEE,percent],
  ['Prime tons',g=>sum(g,'tons'),number],
  ['Hours lost',g=>staffed(g)-sum(g,'earned'),number],
  ['Net cash before financing',g=>Math.round(sum(g,'net')*100)/100,v=>v.toLocaleString('en-US',{style:'currency',currency:'USD'})]
 ]
 const lines=metrics.map(([name,read,fmt])=>{
  const now=read(current),then=comparable?read(prior):0
  const diff=now-then
  const change=name==='OEE'?number(diff*100)+' pp':fmt(diff)
  return '<tr><th>'+name+'</th><td>'+fmt(now)+'</td><td>'+(comparable?fmt(then):'—')+'</td><td>'+(comparable?(diff>0?'+':'')+change:'—')+'</td></tr>'
 }).join('')
 return '<section class="fyBridge fyWeek"><h3>Rolling week · '+period+'</h3><p>'+current.length+' closed shifts · '+staffed(current)+' scheduled hours. The window ends on the selected shift’s start date and includes all closed shifts on that date.</p>'+
 '<div class="scroll"><table><thead><tr><th>Measure</th><th>This week</th><th>Previous week</th><th>Change</th></tr></thead><tbody>'+lines+'</tbody></table></div><p>'+
 (comparable?'Previous week · '+prior[0].date+' – '+prior.at(-1).date+'. OEE change is in percentage points.':'Comparison appears when both weeks have 14 closed shifts.')+'</p></section>'
}

function yearReview(rows,period){
 const monthly=new Map()
 for(const r of rows){
  const key=r.date.slice(0,7)
  if(!monthly.has(key))monthly.set(key,[])
  monthly.get(key).push(r)
 }
 const sum=(group,key)=>group.reduce((total,r)=>total+r[key],0)
 const number=x=>x.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
 let cash=0
 const line=(name,group)=>{
  const f=effectiveness(group)
  return '<tr><th scope="row">'+name+'</th><td>'+group.length+'</td><td>'+number(sum(group,'tons'))+'</td><td>'+percent(f.OEE)+'</td><td>'+number(f.planned-f.good)+'</td><td>'+money(sum(group,'net'))+'</td><td>'+money(cash)+'</td></tr>'
 }
 const body=Array.from(monthly,([name,group])=>{
  cash+=sum(group,'net')
  return line(name,group)
 }).join('')
 return '<section class="fyBridge fyYear"><h3>Financial year to date · '+period+'</h3><p>'+rows.length+' closed shifts · '+staffed(rows)+' scheduled hours. Change the selected month and shift to move the cutoff.</p>'+
 '<div class="scroll"><table><thead><tr><th>Month</th><th>Shifts</th><th>Prime t</th><th>OEE</th><th>Lost h</th><th>Cash before financing</th><th>Cumulative cash before financing</th></tr></thead><tbody>'+body+'</tbody><tfoot>'+line('Total',rows)+'</tfoot></table></div>'+
 '<small>OEE uses total productive hours divided by scheduled hours. Cash accumulates from the first shift of this financial year. Night shifts count toward their start date.</small></section>'
}

export function quarterWindow(elapsed,originDate=elapsed[0].date){
 const month=r=>Number(r.date.slice(0,4))*12+Number(r.date.slice(5,7))-1
 const origin=month({date:originDate})
 const index=r=>Math.floor((month(r)-origin)/3)
 const last=elapsed.at(-1),i=index(last)
 const current=elapsed.filter(r=>index(r)===i)
 const previous=elapsed.filter(r=>index(r)===i-1)
 const end=new Date(last.date)
 end.setUTCDate(end.getUTCDate()+1)
 const complete=last.shift==='Night'&&index({date:end.toISOString()})>i
 const prior=complete?previous:previous.slice(0,current.length)
 return {number:i+1,current,prior,complete,compare:prior.length>0&&(complete||prior.length===current.length)}
}
function quarterReport(q,period){
 const {current,prior,compare,complete}=q
 const sum=(rows,k)=>rows.reduce((s,r)=>s+r[k],0)
 const decimal=x=>x.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
 const metrics=[
  ['Closed shifts',r=>r.length,String],
  ['OEE',r=>100*effectiveness(r).OEE,x=>decimal(x)+'%'],
  ['Prime tons',r=>sum(r,'tons'),decimal],
  ['Prime tons per shift',r=>sum(r,'tons')/r.length,decimal],
  ['Lost hours',r=>staffed(r)-sum(r,'earned'),decimal],
  ['Net cash before financing',r=>Math.round(sum(r,'net')),money],
  ['Net cash before financing per shift',r=>Math.round(sum(r,'net')/r.length),money]
 ]
 const lines=metrics.map(([name,read,fmt])=>{
  const now=read(current),then=compare?read(prior):0,d=now-then
  const change=name==='OEE'?decimal(d)+' pp':fmt(d)
  return '<tr><th>'+name+'</th><td>'+fmt(now)+'</td><td>'+(compare?fmt(then):'—')+'</td><td>'+(compare?(d>0?'+':'')+change:'—')+'</td></tr>'
 }).join('')
 const note=!q.number||q.number===1?'No earlier quarter in this financial year.':!compare?'The previous quarter has fewer shifts. Full-quarter comparison resumes at quarter close.':
  'Q'+(q.number-1)+' · '+prior[0].date+' through '+prior.at(-1).date+' · '+prior.at(-1).shift+'. '+(complete?'Both quarters are closed. Per-shift figures account for different lengths.':'The comparison uses the same number of closed shifts from each quarter’s start.')
 return '<section class="fyBridge fyQuarter"><h3>'+period+'</h3><p>'+(complete?'Closed quarter':'Quarter to date')+' · '+staffed(current)+' scheduled hours</p><div class="scroll"><table><thead><tr><th>Measure</th><th>Q'+q.number+'</th><th>Previous quarter</th><th>Change</th></tr></thead><tbody>'+lines+'</tbody></table></div><p>'+note+'</p><small>Quarters start every three months from the financial year start. OEE change is in percentage points (pp).</small></section>'
}

export function dateRange(rows,from,to){
 return rows.filter(r=>r.date>=from&&r.date<=to)
}
function rangePicker(rows,chosen,start,end){
 const input=(id,label,date)=>'<label>'+label+' <input type="date" required id="'+id+'" min="'+rows[0].date+'" max="'+rows.at(-1).date+'" value="'+date+'" data-applied="'+date+'"></label>'
  const sum=k=>chosen.reduce((v,r)=>v+r[k],0)
 return '<section class="fyBridge fyRange"><h3>Custom production period</h3><div class="row">'+
  input('rangeStart','From',start)+input('rangeEnd','Through',end)+
  '<button class="primary" id="applyDates">Apply dates</button><button id="downloadRange" '+(!chosen.length?'disabled':'')+'>Export range CSV</button></div>'+
  '<p>Applied · '+start+' – '+end+' · '+chosen.length+' closed shifts · '+staffed(chosen)+' scheduled hours</p>'+
  '<b>'+sum('tons').toFixed(2)+' prime t · '+percent(effectiveness(chosen).OEE)+' OEE · '+money(sum('net'))+' cash before financing</b>'+
  '<p>Both dates are included. Night shifts use their start date. The reports below and range export use the applied dates. The daily chart above shows the selected month.</p></section>'
}
