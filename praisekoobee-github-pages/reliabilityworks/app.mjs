import {createMeetingAudio} from './shift-meeting-audio.mjs?v=2'
import {latestMeeting} from './enterprise.mjs?v=rw7'
import {clockControl,minutes,nextMinute,snapshotPause,pauseReason,executeMinuteEvents,dailySnapshot} from './clock-controls.mjs?v=rw7'
import {warehouseUI,handleWarehouse} from './warehouse-ui.mjs?v=rw7'
import {allReadings,allEvents} from './history.mjs?v=rw7'
import {restoreActive,saveActive,confirmNew} from './persistence.mjs?v=rw7'
import {ensureManagement,managementTick,advancePortfolio,authorize,initializeYear,annualReview} from './management.mjs?v=rw7'
import {createManagementUI,validateCampaign} from './management-ui.mjs?v=transformation-r5'
import {riskView,handleRiskAction} from './risk-ui.mjs?v=rw7'
import {assetType,assetLine,assetName,assetMaster,operational,healthBand,serviceCatalog,strategies as policySpecs,configureStrategy,saveMaster,retireMaster,editWork,reviewRequest,requiredMaterials,workCrew,attachTrainingDocument,archiveTrainingDocument,measurementCatalog,inspectionMeasure,oemTemplate,calibrationTemplate,importOEM,activateOEM,adoptOEMService,importCalibration,activateCalibration} from './asset-core.mjs?v=rw7'
import {assetRegisterUI,readMaster,requestEditor,readRequest,orderScope,pmStrategyUI,oemAndCalibrationUI} from './core-ui.mjs?v=rw7'
import {levelSchedule,criticalPath,optimizeSchedule,emergencyReplan,predecessors} from './planning.mjs?v=rw7'
import {initializeEnterprise,syncFinance,calendarDuration,enterpriseKPIs,openingBenchmark,businessEvent,investments} from './enterprise.mjs?v=rw7'
import {renderProduction,renderFinance,renderMeeting,workforceExtra,storesExtra,purchasingExtra,enterpriseAction} from './enterprise-ui.mjs?v=rw8-meeting'
import {km,fit as fitLife} from './life.mjs?v=rw7'
import {detectionStudy,combinedDetectionStudy,remainingLifeTrend} from './detection.mjs?v=rw7'
import {trace,statistics,fft,faults,instrumentsFor,advancedTrace,thermalTypes,thermogram,oilReview,assessInstrument,motorCurrentSignature,recordConditionSurvey} from './diagnostics.mjs?v=rw7'
import {regression as trendFit} from './analytics.mjs?v=rw7'
import {statsWorkbook,statLoad,statRun,statisticalCSV,lifeSupplement,experimentalProtocols,expLoad,expLink,expOpen,expRun,expCSV,experimentReportCSV,scoreExperiment,lifetimeReportCSV,graphPNG,intervalReport} from './analytical-ui.mjs?v=rw7'
import {adoptExperiment} from './experiment-records.mjs?v=rw7'
import {referencePanel,calibrationPanel,referenceAction} from './reference-ui.mjs?v=rw7'
import {vendors,warranty,quote,requisition,decide,release,claim,reviewSupplier} from './purchasing.mjs?v=rw7'
import {classify,ledger,prices,types,configureStock,reserve,reconcile,refurbish} from './inventory.mjs?v=rw7'
import {personnel,recruit,shifts,skilled,active,workday,recent,performance as performanceFor,rate,labor} from './crew.mjs?v=rw7'
import {forecast,windows,spans,week,startOf,finishOf,overlap,conflicts,book,capacity,freeze,compliance} from './planning.mjs?v=rw7'
import {handbook,instruments,templates,taskMinutes,taskCost,hourly,serviceReview,study} from './pm.mjs?v=rw7'
import {bases,checks,distances,complete,audit,schedule,random,create,step,action,request,buy,inspect,tag,line,names,trades,parts,strategies,health,bad,open,due,stages,sum,mean,log,fault,renewal,date,kpi} from './engine.mjs?v=rw7'
import {lessons} from './lessons.mjs?v=rw7'
import {academyPage,markNumeric,markConcept,captureAcademy} from './academy.mjs?v=rw7'
const academyStyle=document.createElement('link');academyStyle.rel='stylesheet';academyStyle.href='academy.css?v=rw7';document.head.append(academyStyle)
const $=id=>document.getElementById(id),key='rw.campaign.1'
let s=await restoreActive(validateCampaign)||create(),tab='Plant overview',id=3,view=0,draw,lesson=0,timer,remaining=0,topic=0
let rootCampaign=s,activeSite=0
function selectSite(site){
 const plant=site===0?null:ensureManagement(rootCampaign).portfolio.find(p=>p.id===site)
 if(site!==0&&!plant)return false
 activeSite=site;s=plant?plant.campaign:rootCampaign;id=Math.min(3,s.assets.length-1);view=0;tab='Plant overview';ensureManagement(s);return true
}
function allSites(){return [rootCampaign,...ensureManagement(rootCampaign).portfolio.map(p=>p.campaign)]}
let lastRunPause=''
function advanceAll(){
 let why=''
 for(const plant of allSites()){
  initializeYear(plant,enterpriseKPIs)
  const before=snapshotPause(plant),legacy=step(plant)
  if(plant.h%8760===0)annualReview(plant,kpi,enterpriseKPIs)
  if(plant.h%24===0)dailySnapshot(plant)
  const reason=pauseReason(plant,before,legacy);why||=reason
 }
 return why
}
function advanceClock(requested){
 let left=requested
 const tools={inspect,fault,log}
 while(left>0){
  const sites=allSites()
  let why=''
  for(const plant of sites){const result=executeMinuteEvents(plant,tools);why||=result}
  if(why){lastRunPause=why;break}
  const now=minutes(rootCampaign),next=Math.min(...sites.map(nextMinute)),boundary=60-(rootCampaign.minute||0)
  const delta=Math.min(left,boundary,Math.max(0,next-now))
  if(delta<=0)break
  const elapsed=(rootCampaign.minute||0)+delta;left-=delta
  for(const plant of sites)plant.minute=elapsed%60
  if(elapsed===60){why=advanceAll();if(why){lastRunPause=why;break}}
  why='';for(const plant of sites){const result=executeMinuteEvents(plant,tools);why||=result}
  if(why){lastRunPause=why;break}
 }
 return requested-left
}

const groups={'START':['Home','Guided day','Clock & calendar','Help Guide'],'OPERATIONS':['Plant overview','Asset register','Equipment lab','Shift meeting','Production','Safety'],MAINTENANCE:['Work orders','PM plans','Inspections','PM review','Planner','Workforce','Stores','Purchasing','Shutdown'],RELIABILITY:['Condition monitoring','Diagnostic lab','P–F study','Failure analysis','FMEA & RCM','TPM','Lifetime data','Statistics','Experiments','Baseline comparison'],MANAGEMENT:['Finance','Scorecard','Reports','Career','Challenges','Corporate portfolio'],LEARNING:['Academy','Instructor','Campaigns']}
const pages=Object.values(groups).flat()
const num=(v,d=1)=>v==null||!Number.isFinite(v)?'—':v.toLocaleString('en-US',{maximumFractionDigits:d}),pct=v=>v==null?'—':num(v*100)+'%',money=v=>'$'+num(v,0)
const esc=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const btn=(text,a,v='',cls='')=>'<button class="'+cls+'" data-a="'+a+'" data-v="'+v+'">'+text+'</button>'
const select=(name,items,v=0)=>'<select aria-label="'+name+'" id="'+name+'">'+items.map((x,i)=>'<option value="'+i+'" '+(v===i?'selected':'')+'>'+x+'</option>').join('')+'</select>'
const field=(name,v,min=1,max=10000000)=>'<label>'+name+' <input type="number" id="'+name+'" min="'+min+'" max="'+max+'" value="'+v+'"></label>'
const val=n=>+$(n).value
const box=(t,c)=>'<article><h3>'+t+'</h3>'+c+'</article>',cols=(...a)=>'<div class="cols">'+a.join('')+'</div>',tip=t=>'<p class="tip">'+t+'</p>'
function table(head,rows){return '<div class="scroll"><table><thead><tr>'+head.split('|').map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function chart(data,label,x='Day'){
 if(!data.length)return '<p>Advance the clock to collect readings.</p>'
 const max=Math.max(1,...data.map(r=>r[1])),X=i=>65+i*450/Math.max(1,data.length-1),Y=y=>194-y/max*155
 return '<svg viewBox="0 0 560 242" role="img" aria-label="'+label+'"><text x="65" y="19">'+label+'</text>'+[0,.25,.5,.75,1].map(k=>'<path stroke="#dae2e9" d="M60 '+Y(k*max)+'h460"/><text x="55" text-anchor="end" y="'+(Y(k*max)+4)+'">'+num(k*max,2)+'</text>').join('')+'<polyline stroke="#087f79" stroke-width="2" fill="none" points="'+data.map((r,i)=>X(i)+','+Y(r[1])).join(' ')+'"/>'+data.map(([a,b],i)=>'<circle cx="'+X(i)+'" cy="'+Y(b)+'" r="3" fill="#17577c"><title>'+a+' · '+num(b,3)+'</title></circle>'+(i%Math.ceil(data.length/6)?'':'<text x="'+X(i)+'" y="213">'+a+'</text>')).join('')+'<text x="250" y="237">'+x+'</text></svg>'
}
const note=t=>$('msg').textContent=t
function save(){try{saveActive(JSON.stringify(rootCampaign),note)}catch{note('Local save failed. Download a backup from Campaigns.')}}
const asset=i=>tag(i)+' · '+assetName(s.assets[i]),pick=i=>btn(asset(i),'asset',i)
const jobs=()=>s.orders.filter(o=>o.state<5)
const status=a=>!operational(a)?a.master?.disposed?'Disposed':'Retired':a.stop?'Failed':open(s,a.i)?stages[open(s,a.i).state]:due(a)?'PM due':health(a)<35?'Warning':'Available'
const technician=t=>t.name+' · '+trades[t.trade]
const roles='Trainee|Technician|Senior technician|Planner|Scheduler|Supervisor|PdM specialist|Reliability engineer|Senior engineer|Superintendent|Maintenance manager|Engineering manager|Plant reliability manager|Regional manager|Corporate director'.split('|')
const score=()=>Math.min(14,Math.floor(s.done.length/5),s.orders.filter(o=>o.state===5).length)
const summary=()=>table('Time|Activity',s.events.slice(0,60).map(([h,t])=>[date(s,h),esc(t)])).replace('<div class="scroll">','<div class="scroll" tabindex="0" role="region" aria-label="Scrollable activity log">')
function pmReview(a){
 const r=serviceReview(s,a),[purpose,mode,signal,hours]=handbook[assetType(a)]
 return box('Program review · '+asset(id),select('equipment',s.assets.map(a=>asset(a.i)),id)+btn('Select','pick')+btn('Checklist','inspectAsset',id)+btn('Print review','print')+
 '<p>'+purpose+' · '+(a.critical?'Critical A':'Standard B')+' · '+a.hours+' running hours · '+a.fail+' failures</p>'+
 '<p>Simulated supplier sheet RW–'+(assetType(a)+1)+' recommends reviewing '+mode.toLowerCase()+' every '+hours+' operating hours. Check '+signal.toLowerCase()+'. Compare with your local history before changing intervals. These fictional recommendations apply only to this exercise.</p>')+
 cols(box('Effectiveness indicators',table('Measure|Result',[
 ['Completed checks',r.visits.length],['Checks with findings',r.findings.length],['Late inspections',r.late.length],['Inspection expenses',money(r.costs)],['Service labor',money(a.cost)],['PM at ≥80% health',r.early.length],['Repeat repairs within 48 h',r.repeated.length],['Repairs without inspection link',r.missed.length]])),
 box('Review decisions',[
 r.early.length?'Review early replacements for unnecessary cost. Compare longer intervals.':'No high-health replacements recorded.',
 r.repeated.length?'Review maintenance quality and unresolved causes. Timing alone cannot prove a maintenance-induced failure.':'No repeat repairs inside 48 hours.',
 r.missed.length?'Check whether the plan covers the failure mode and whether inspection frequency allows time to intervene.':'No unlinked closed repairs.',
 r.late.length?'Review crew capacity and task duration before shortening the interval.':'No late completed rounds.'
 ].map(v=>'<p>'+v+'</p>').join('')))+
 box('Replacement interval experiment','<p>Test when extra preventive work costs more than it saves. Compare the current plan and supplier interval with alternatives using paired Weibull lifetimes. Each trial begins with a new component. An early defect after planned work restricts the next life to 12 h. This experiment runs separately from plant wear.</p>'+
 '<div class="row">'+field('Horizon',8760,24,87600)+field('Trials',30,2,100)+field('Shape',3.2,0.2,10)+field('Scale',2500,100,50000)+field('Loss',1200,0,1000000)+field('Induced',1,0,100)+'</div>'+
 '<p>Horizon and scale in hours. Loss in dollars per unavailable hour. Induced risk in percent per preventive replacement. Each planned job costs $450 and 2 h. A breakdown costs $2,500 and 10 h.</p>'+
 '<label>Intervals (operating hours) <input id="intervals" value="'+[...new Set([a.interval,hours,250,500,750,1000,1250,1500,2000,2500])].join(', ')+'"></label>'+btn('Compare intervals','runPM','','primary')+'<div id="trialResults"></div>')+
 box('Revision history',table('Revision|Created|Trigger|Tasks|Inspector',(a.plans||[]).slice().reverse().map(p=>[p.revision,date(s,p.at),p.interval+' '+bases[p.basis]+(p.basis===3?' / '+p.limit+' operating h':''),p.items.map(j=>checks[j][0]).join(' · '),s.staff[p.owner].name])))+
 box('Service evidence',table('WO|Component|Initial health|Closed|Labor',r.orders.map(o=>[o.id,parts[o.part],pct(o.initialHealth==null?null:o.initialHealth/100),date(s,o.closed),money(o.cost)])))
}
let trials=[]
function runPM(){
 const intervals=$('intervals').value.split(',').map(Number)
 if(intervals.length>20)return note('Compare up to 20 intervals at a time.')
 try{
 trials=study({seed:s.initial,horizon:val('Horizon'),trials:val('Trials'),beta:val('Shape'),eta:val('Scale'),loss:val('Loss'),induced:val('Induced'),intervals})
 }catch(e){return note(e.message)}
 const best=trials.reduce((a,b)=>a.cost<b.cost?a:b)
 const title=r=>Number.isFinite(r.interval)?r.interval+' h':'Run to failure'
 $('trialResults').innerHTML=tip('Lowest mean cost · '+title(best)+' at '+money(best.cost)+'. Estimates vary by seed. Compare uncertainty and risk before choosing a setting.')+
 table('Interval|Mean PM|Failures|Induced|Lost h|Availability|Cost|SE cost|Action',trials.map(r=>[title(r),num(r.pm),num(r.fail,2),num(r.ind,2),num(r.down),pct(r.availability),money(r.cost),money(r.se),Number.isFinite(r.interval)?btn('Use interval','adopt',r.interval):'Benchmark']))+
 '<p>Mean values across trials. SE cost is the sample standard deviation divided by √n. Each lost hour is counted only inside the selected horizon. Using an interval affects future PM requests for this asset only.</p>'+
 btn('Export trial costs','trialCSV')
 recordAnalysisEvidence('pm','interval optimization trial')
}
function resources(){
 if(!$('resourcePreview'))return
 const tasks=checks.map((_,j)=>j).filter(j=>$('task'+j).checked)
 const cost=taskCost(tasks,labor(s,s.staff[val('inspector')],s.h,1).charge)
 $('resourcePreview').textContent=taskMinutes(tasks)+' min · $'+cost.toFixed(2)+' per visit · '+tasks.map(j=>instruments[j][0]).join(' / ')
}
document.addEventListener('change',e=>{if(e.target.id==='inspector'||e.target.id.startsWith('task'))resources()})

function inspectionPage(a){
 const {records,pending,late,timely,rate,assessed,missed}=audit(s),p=a.plan
 const details=records.filter(r=>r.i===id),owner=p?.owner??0
 const choices=select('inspector',s.staff.map(technician),owner)
 const dueNow=p?.trigger!=null
 const review=box('Task effectiveness · '+tag(id),table('Task|Checks|Flags|Outstanding orders|Review',checks.map(([n],j)=>{
 const jobs=details.filter(r=>r.items.includes(j)),bad=jobs.filter(r=>r.defects.includes(j)),pending=new Set(bad.filter(r=>s.orders[r.wo-1]?.state!==5).map(r=>r.wo))
 return [n,jobs.length,bad.length,pending.size,pending.size?'Review open work':bad.length>1?'Check recurring cause':jobs.length>=5&&!bad.length?'Review sampling cost':'Build history']
 }))+'<p>Repeated passes alone do not justify removing safety checks. Compare the failure mechanism, interval and detection history.</p>')
 const readings=inspect(s,a),measures=checks.map((_,j)=>inspectionMeasure(s,a,j,readings[j+1]))
 const fields=checks.map(([n,u,l,d],j)=>'<label><input type="checkbox" id="task'+j+'" '+((p?p.items.includes(j):j<4)?'checked':'')+'> '+n+' · '+(measures[j].direction==='max'?'≤ ':'≥ ')+measures[j].limit+' '+u+'</label>').join('')
 const scope=box('Maintenance basis · '+tag(id),'<p>'+['Deliver coils','Cut strip to width','Flatten strip','Form the tube','Join the seam','Control diameter','Cut to length','Verify pressure integrity','Secure bundles','Maintain cooling flow'][assetType(a)]+' · '+(a.critical?'Critical A':'Standard B')+' · '+a.fail+' recorded failures · '+a.hours+' operating hours.</p><p>Most worn component · '+parts[bad(a)]+'. Review '+['bearing wear and contamination','drive heating','instrument drift','seal loss','coupling misalignment'][bad(a)]+'. Compare previous readings and service history before selecting a frequency. Training limits are simulated.</p>'+btn('Sensor history','go','Condition monitoring')+btn('Failure modes','go','FMEA & RCM'))
 const instructions=dueNow?box('Inspection due · '+date(s,p.trigger),tip('Complete by '+date(s,p.deadline)+' · '+bases[p.meter]+'. Evaluate each reading against the training limits. Equality passes.')+
 choices+btn('Reassign','reassign')+table('Check|Raw observation|Applied measurement|Acceptable limit / source|Decision',p.items.map(j=>{const m=measures[j];return [checks[j][0],num(m.raw,3)+' '+checks[j][1],num(m.value,3)+' '+checks[j][1]+(m.calibration?' · ref #'+m.calibration:''),(m.direction==='min'?'≥ ':'≤ ')+m.limit+' '+checks[j][1]+'<br><small>'+esc(m.source)+(m.blocked?' · '+esc(m.blocked):'')+'</small>',select('decision'+j,['Choose','Pass','Fail'])]}))+
 '<label>Findings and next action <input maxlength="240" id="memo" placeholder="Document defects"></label>'+btn('Submit inspection','submitCheck','','primary')):box(p?'Edit recurring inspection':'Create recurring inspection',
 '<p>Choose one or more checks. The next interval begins when the checklist closes. One overdue checklist stays open until reviewed.</p><div class="row">'+select('basis',bases,p?.basis)+field('Every',p?.interval??24,1,87600)+'<span id="limitBox" '+(p?.basis===3?'':'hidden')+'>'+field('OperatingLimit',p?.limit??16,1,87600)+'</span>'+field('Grace',p?.grace??8,0,168)+' h '+choices+'</div><p id="basisHint">'+hints[p?.basis??0]+'</p>'+btn('Use supplier checklist','template')+fields+'<p id="resourcePreview"></p><div>'+btn('Save inspection schedule','schedule','','primary')+(p?btn('Retire schedule','retire'):'')+'</div>')
 return box('Inspection rounds · '+asset(id),select('equipment',s.assets.map(a=>asset(a.i)),id)+btn('Select','pick')+btn('Service intervals','go','PM plans')+btn('Review effectiveness','go','PM review')+btn('Export inspection CSV','checksCSV')+
 '<p>'+pending.length+' pending · '+late.length+' overdue · '+timely+' timely · '+assessed+' assessed · '+missed+' explicitly missed · '+pct(rate)+' inspection compliance</p><p>Timely checklists ÷ assessed obligations (verified, overdue or explicitly missed). Service order compliance is reported separately.</p>')+
 scope+instructions+oemAndCalibrationUI(s,a)+box('Inspection schedule',table('Asset|Inspector|Trigger|Next review|Status',s.assets.filter(a=>a.plan).sort((a,b)=>(a.plan.deadline??Infinity)-(b.plan.deadline??Infinity)).map(a=>{
 const p=a.plan
 return [btn(tag(a.i),'inspectAsset',a.i),s.staff[p.owner].name,bases[p.basis],p.trigger!=null?date(s,p.deadline):p.latched?'Awaiting recovery':distances(s,a).map(([j,n])=>num(n,2)+' '+(j===6?'health points':bases[j].toLowerCase())+' left').join(' or '),p.trigger==null?'Scheduled':s.h>p.deadline?'Overdue':'Due']
 })))+review+box('Completed inspections · '+tag(id),table('Date|Inspector|Observations|Finding|Work order|Timeliness',details.slice().reverse().map(r=>[date(s,r.at),s.staff[r.owner].name,r.items.map(j=>checks[j][0]+' '+r.values[j+1]+' '+checks[j][1]+' · '+(r.defects.includes(j)?'Fail':'Pass')).join('<br>'),esc(r.memo),r.wo?btn('WO '+r.wo+' · '+stages[s.orders[r.wo-1].state],'go','Work orders'):'—',r.at<=r.deadline?'On time':'Late'])))
}
const hints=['Calendar hours include shutdowns. Daily = 24, weekly = 168, fixed 30 days = 720.','Counts hours only when the line runs.','Uses gross production of the selected line.','Enter calendar hours and operating-hour limit. The first limit reached triggers the inspection.','Monthly = 1, quarterly = 3, semiannual = 6, annual = 12. Short months use the last available day.','One simulated cycle per minute at full load. Counts only running time.','Enter minimum health %. Trigger at or below the threshold. Re-arm after recovery.']
document.addEventListener('change',e=>{
 if(e.target.id==='basis'){
 $('limitBox').hidden=val('basis')!==3
 $('basisHint').textContent=hints[val('basis')]
 }
})

function overview(a){
 const r=inspect(s,a),o=open(s,id)
 return (audit(s).pending.length?tip(btn(audit(s).pending.length+' inspections due','inspectAsset',audit(s).pending[0].i)):'' )+cols(box(asset(id),'<b>'+status(a)+' · '+num(health(a))+'% health</b> <progress value="'+health(a)+'" max="100"></progress><p>'+r[1]+' °C &nbsp; / &nbsp; '+r[2]+' mm/s &nbsp; / &nbsp; '+a.age+' h since service</p>'+btn('Inspect asset','go','Equipment lab')+btn(o?'Review WO '+o.id:'Request work','request',id,'primary')),
 box('Shift priorities',s.assets.filter(a=>a.stop||health(a)<35||due(a)).sort((a,b)=>Number(b.stop)-Number(a.stop)||health(a)-health(b)).slice(0,5).map(a=>'<div>'+pick(a.i)+' '+status(a)+'</div>').join('')||'No pending exceptions.'),
 box('Handover','<p>'+esc(s.events[0][1])+'</p>'+btn('Review briefing','go','Shift meeting')+btn('Start training','go','Academy')))+box('Activity log',summary())
}
let coreNewAsset=false,coreAssetFilters={search:'',filterLine:0,filterDepartment:'',filterStatus:'all'},coreEditRequest=0
function orders(){
 return box('Maintenance queue · '+jobs().length+' open','<p>Request → Approval → Plan → Authorize → Start → Verify → Close. Detailed requests include a separate review; standard equipment requests retain the fast workflow. Job times use elapsed hours from the campaign start. All costs are simulated.</p>'+btn('Open planner','go','Planner')+btn('Request for '+asset(id),'request',id)+btn('Browse assets','go','Asset register')+btn('Check stores','go','Stores'))+requestEditor(s,id,coreEditRequest)+
 jobs().map(o=>{
 const a=s.assets[o.i],n=o.id
 return box('WO '+n+' · '+o.kind+' · '+stages[o.state],pick(o.i)+(o.review?tip('Inspection findings · '+(s.inspections||[]).filter(r=>r.wo===o.id).map(r=>r.defects.map(j=>checks[j][0]).join(', ')+' — '+esc(r.memo)).join(' / ')):'')+' '+parts[o.part]+' · '+trades[o.part%3]+' · '+o.priority+' priority · Due '+date(s,o.due)+(o.state<3&&requiredMaterials(o).length?btn(o.reserved?'Release materials':'Reserve materials','reserve',o.id):'')+orderScope(s,o)+'<p>'+(o.state===0?select('tech'+n,s.staff.map(technician),s.staff.findIndex(t=>skilled(t,o.part%3)&&active(t,s.h)&&(t.inspectionUntil??0)<=s.h&&t.away<=s.h))+field('Hour'+n,s.h,s.h):technician(s.staff[o.tech])+' · '+o.duration+' h · '+date(s,o.when))+'</p>'+
 ([1,4].includes(o.state)?'<label><input type="checkbox" id="ok'+n+'"> '+(o.state===1?'Simulated permit, isolation and crew qualifications reviewed':'Simulated acceptance test passed and handback approved')+'</label>':'')+(o.state===4&&o.documented?'<label>Technician completion findings<textarea id="rwCompletion'+n+'" maxlength="500" rows="3" placeholder="Document actual findings and verification">'+esc(o.completionReport||'')+'</textarea></label>':'')+
 (o.state===3?'Complete at '+date(s,o.end):o.approval==='Pending'?tip('Approve the request before planning.'):btn(['Plan','Authorize','Start','','Verify and close'][o.state],'work',n,'primary')))
 }).join('')+box('Work history',table('WO|Asset|Activity|State|Start hour|Finish hour|Estimate|Actual|Variance|Follow-up',s.orders.slice().reverse().map(o=>[o.id,tag(o.i),serviceCatalog[o.serviceType]?.name||o.kind,o.cancelled?'Rejected':stages[o.state],o.start??'—',o.closed??'—',o.estimatedCost==null?'—':money(o.estimatedCost),o.actualCost==null?'—':money(o.actualCost),o.costVariance==null?'—':money(o.costVariance),o.state===5?orderScope(s,o):'—'])))
}
function equipment(a){
 const r=inspect(s,a)
 return box('Asset file · '+asset(id),select('equipment',s.assets.map(a=>asset(a.i)),id)+btn('Select','pick')+btn('Request work','request',id,'primary')+btn('Maintenance plan','go','PM plans')+btn('Diagnostic instruments','go','Diagnostic lab')+btn('Inspect and record','inspectAsset',id)+
 '<p>'+status(a)+' · '+a.hours+' operating h · '+a.fail+' failures · '+a.down+' h unavailable · '+money(a.cost)+' in repair and service labor</p>')+
 cols(box('Component inspection',table('Assembly|Health|Condition',parts.map((p,i)=>[p,pct(Math.max(0,1-a.wear[i]/100)),i===bad(a)?'Highest wear':'Monitor']))+btn('Investigate','go','Failure analysis')),
 box('Simulated instrument readings',table('Instrument|Reading|Training alert',[['Temperature',r[1]+' °C','80 °C'],['Vibration',r[2]+' mm/s','4.5 mm/s'],['Oil particles',r[3]+' ppm','150 ppm']])+btn('Condition history','go','Condition monitoring')))
}
function report(){return managementUI.page('Reports')}
const managementUI=createManagementUI({
 state:()=>s,primary:()=>rootCampaign,activeSite:()=>activeSite,selectSite,assetId:()=>id,kpi,enterprise:enterpriseKPIs,openingBenchmark,create,
 save,engineTools:{fault,request,log,health,inspect,step,businessEvent,advancePortfolio:t=>advancePortfolio(t,step)},lessonTitles:lessons.map(x=>x[0]),setTab:t=>{tab=t},render:()=>render(),note:t=>note(t),
 replace:(t,target='Plant overview')=>{halt();confirmNew();rootCampaign=s=t;activeSite=0;ensureManagement(s);id=3;tab=target;view=0},download:(...args)=>download(...args)
})
ensureManagement(s)

function render(){
 meetingAudio.onRender()
 initializeEnterprise(s);syncFinance(s)
 const a=s.assets[id],k=kpi(s),enterpriseKPI=enterpriseKPIs(s)
 $('title').textContent=tab;const site=ensureManagement(rootCampaign).portfolio.find(p=>p.id===activeSite);$('siteLabel').textContent=site?site.name.toUpperCase()+' / REGIONAL SITE '+site.id:'NORTHLINE STEEL / MILL 01';$('clock').textContent=new Date(Date.parse(s.start+'T07:00Z')+(s.h*60+(s.minute||0))*60000).toISOString().slice(0,16).replace('T',' ')+' · H'+s.h+(s.minute?':'+String(s.minute).padStart(2,'0'):'')
 $('metrics').innerHTML=['Availability','OEE','Prime output','Failures','Open orders','Funds left'].map((t,i)=>'<div>'+t+'<b>'+[pct(enterpriseKPI.availability),pct(enterpriseKPI.oee),num(s.good)+' t',s.fail,jobs().length,money(s.budget-sum(s.cost))][i]+'</b></div>').join('')
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.v===tab))
 if(window.matchMedia('(max-width:850px)').matches){const nav=document.querySelector('nav'),chosen=nav?.querySelector('button.active');if(chosen&&nav.dataset.activeScreen!==tab){nav.dataset.activeScreen=tab;const a=chosen.getBoundingClientRect(),n=nav.getBoundingClientRect();if(a.left<n.left||a.right>n.right)nav.scrollLeft+=a.left-n.left-8}}
 $('plant').hidden=!['Plant overview','Equipment lab'].includes(tab)
 if(!$('plant').hidden){
 $('bay').textContent='LINE '+(a.master?.line??line(id))+'   /   '+(a.master?.name??names[a.master?.type??id%10])
 $('strip').innerHTML=s.assets.filter(q=>(q.master?.line??line(q.i))===(a.master?.line??line(id))).map(a=>btn(tag(a.i),'focus',a.i,a.i===id?'active':'')).join('')
 draw?.(s,id,view,tab)
 }
 $('interrupt').checked=s.pause
 const m=ensureManagement(s);initializeYear(s,enterpriseKPIs);if(m.challenge?.status==='Active')managementTick(s,managementUI.campaignCard())
 $('page').innerHTML=content(a);resources();if(tab==='Purchasing')quotation()
 managementUI.afterRender(tab)
 if(tab==='Lifetime data')importLife([a])
 if(tab==='Diagnostic lab'){thermal(a);$('signal').hidden=hiddenSignal;capture()}
 save()
}
let windowType=1,origin=null,chosen=0
const tools=['No shared tool','Mill crane','Alignment kit','Thermal camera','Lift platform','Mill crane 2']
const optionList=(name,rows,v)=>'<select id="'+name+'" aria-label="'+name+'">'+rows.map(([id,label])=>'<option value="'+id+'" '+(id===v?'selected':'')+'>'+label+'</option>').join('')+'</select>'
function capacityReport(from,to){
 const data=forecast(s,from,to)
 const peak=Math.max(1,...data.flatMap(r=>[r.net,r.demand]))
 const intervals=data.map(r=>[date(s,r.start),date(s,r.end),num(r.net),num(r.demand),num(r.shortfall),num(r.lost),
 '<div style="width:150px"><div style="height:8px;background:#00766c;width:'+100*r.net/peak+'%"></div><div style="height:8px;background:#c05b21;width:'+100*r.demand/peak+'%"></div></div>'])
 const pending=jobs().filter(o=>o.state<3).sort((a,b)=>a.due-b.due)
 return box('Maintenance capacity and production exposure',tip('Green shows productive hours and orange shows assigned hours. Extra hours are summed by technician. Concurrent jobs on one line count once toward capacity lost at 1.8 t/h. Past hours and unbooked work are excluded.')+
 table('From|Until|Available h|Assigned h|Extra h|At risk t|0 – '+num(peak)+' h',intervals)+btn('Download forecast CSV','forecastCSV')+btn('Print schedule','print'))+
 box('Backlog · '+pending.length+' waiting to start',table('WO|Equipment|Priority|Waiting|Due|Status|Materials|Action',pending.map(o=>[o.id,tag(o.i),o.kind==='Repair'?'Emergency':o.priority,s.h-o.at+' h',date(s,o.due),o.due<s.h?'Overdue':stages[o.state],parts[o.part]+' · '+s.stock[o.part]+' left',btn('Plan','editSlot',o.id)])))
}

function planner(){
 const from=origin??week(s.h),span=windows[windowType],to=from+span
 const pending=jobs().filter(o=>o.state<3).sort((a,b)=>Number(b.kind==='Repair')-Number(a.kind==='Repair')||a.due-b.due)
 const selected=pending.find(o=>o.id===chosen)??pending[0]
 chosen=selected?.id??0
 const scheduled=s.orders.filter(o=>o.state>0&&overlap(startOf(o),finishOf(o),from,to)).sort((a,b)=>startOf(a)-startOf(b))
 const list=(s.windows||[]).filter(w=>w.to>s.h)
 const c=s.capacity??{shift:8,days:5,utilization:75},loads=capacity(s,from,to)
 const total=sum(loads.map(l=>l.net)),assigned=sum(loads.map(l=>l.load))
 const baseline=week(from),[done,count]=compliance(s,baseline)
 const editor=!selected?tip('Request work from an equipment file or request all due PM to start planning.'):
 '<div class="row">'+optionList('job',pending.map(o=>[o.id,'WO '+o.id+' · '+tag(o.i)+' · '+o.kind]),chosen)+
 select('worker',s.staff.map(technician),selected.tech>=0?selected.tech:s.staff.findIndex(t=>t.trade===selected.part%3))+
 optionList('rwHelper1',[[-1,'No assistant'],...s.staff.map((t,j)=>[j,technician(t)])],selected.helpers?.[0]??-1)+optionList('rwHelper2',[[-1,'No second assistant'],...s.staff.map((t,j)=>[j,technician(t)])],selected.helpers?.[1]??-1)+
 field('StartHour',Math.max(s.h,selected.when),s.h)+select('tool',tools,selected.tool)+select('rwTool2',tools,selected.tools?.[0]??0)+
 optionList('predecessor',[[0,'No predecessor'],...s.orders.filter(o=>o.id!==chosen&&o.state!==5&&!o.cancelled).map(o=>[o.id,'After WO '+o.id])],selected.after)+optionList('rwPredecessor2',[[0,'No second predecessor'],...s.orders.filter(o=>o.id!==chosen&&o.state!==5&&!o.cancelled).map(o=>[o.id,'Also after WO '+o.id])],selected.predecessors?.[0]??0)+
 optionList('outage',[[0,'No shutdown window'],...list.filter(w=>w.line===assetLine(s.assets[selected.i])).map(w=>[w.id,'H'+w.from+'–'+w.to])],selected.window)+
 btn('Check conflicts','checkSlot')+btn('Schedule','book','','primary')+'</div><p>Required · '+trades[selected.part%3]+' · '+parts[selected.part]+' · deadline '+date(s,selected.due)+'. Rescheduling clears previous authorization.</p><div id="conflictText"></div>'
 return box('Schedule · '+date(s,from)+' to '+date(s,to),select('period',spans,windowType)+btn('Previous','prevWindow')+btn('Current','thisWindow')+btn('Next','nextWindow')+btn('Request due PM','allPM')+btn('Work orders','go','Work orders')+
 '<p>Elapsed hours '+from+'–'+to+' · '+num(assigned)+' h assigned / '+num(total)+' productive h remaining. Select a bar to edit or drag a pending job along its row. Use StartHour for precise changes.</p>'+
 '<div class="scroll"><div class="gantt"><div class="axis">'+Array.from({length:8},(_,j)=>'<span>H'+Math.round(from+span*j/8)+'</span>').join('')+'</div>'+
 scheduled.map(o=>{
 const left=Math.max(0,startOf(o)-from)*100/span,width=overlap(startOf(o),finishOf(o),from,to)*100/span
 const flags=o.state<3?conflicts(s,o,{...o,when:Math.max(s.h,o.when)}):null
 return '<div class="jobline"><b>WO '+o.id+' · '+tag(o.i)+'</b><div class="track" data-job="'+o.id+'"><button title="'+technician(s.staff[o.tech])+' · '+date(s,startOf(o))+' · '+o.duration+' h" data-a="editSlot" data-v="'+o.id+'" draggable="'+(o.state<3)+'" style="left:'+left+'%;width:'+width+'%;background:'+(o.state===5?'#607285':flags?.critical.length?'#ae4022':o.kind==='Repair'?'#be6724':'#00756b')+'">'+o.duration+'h</button></div></div>'
 }).join('')+'</div></div>'+(scheduled.length?'':'<p>No jobs booked in this period.</p>'))+
 box('Plan work · '+pending.length+' awaiting start',editor)+
 box('Resource-constrained scheduling and critical path',field('rwLevelStart',Math.max(s.h,from),s.h)+field('rwLevelHours',168,1,8760)+
 '<p>Optimization minimizes explicit training planning points: priority-weighted unplanned work, 8× weighted late hours, weighted wait, estimated cost / $1,000 and distinct scheduled-production outage line-hours. Search exhaustively for ≤4 jobs / ≤48 h when within the evaluation budget; otherwise show a feasible incumbent and lower bound.</p><label><input type="checkbox" id="rwStrictWindows"> Require a shutdown window for planned work</label>'+
 btn('Preview optimized assignments','coreLevelPreview')+btn('Apply feasible schedule','coreLevelApply','','primary')+btn('Analyze critical path','coreCPM')+
 '<h4>Emergency replanning</h4><p>Releases unstarted lower-priority planned jobs only in the selected horizon. Optionally allow explicit exceptions for authorized work and frozen baselines. Any affected documented permit requires re-review before execution.</p><label><input type="checkbox" id="rwAllowAuthorized"> Include authorized work; reauthorize before start</label> <label><input type="checkbox" id="rwAllowFrozen"> Permit frozen-baseline exceptions (recorded)</label>'+
 btn('Preview emergency replan','coreEmergencyPreview')+btn('Apply emergency replan','coreEmergencyApply','','primary')+'<p>Preview never changes the campaign. Apply recomputes and validates against the current schedule; no approved work starts automatically.</p><div id="rwLevelResults"></div>')+
 box('Weekly baseline · '+date(s,baseline),count?'Closed within week · '+done+' of '+count+' ('+pct(done/count)+')'+table('Order|Frozen hour|Latest hour|Change|Status',s.frozen[baseline].map(r=>{
 const o=s.orders[r.id-1]
 return [r.id,r.when,o.when,o.when-r.when,stages[o.state]]
 })):btn('Freeze this week','freeze',baseline)+tip('The baseline includes booked orders starting this week. Approved exceptions preserve the original target.'))+
 box('Capacity forecast · shifts start at 07:00',field('ShiftHours',c.shift,1,24)+field('DaysPerWeek',c.days,1,7)+field('ProductivePercent',c.utilization,1,100)+btn('Update capacity','capacity')+
 '<p>Working days start on Monday. Off-shift work requires overtime approval. Check trade coverage in Workforce.</p>'+
 table('Crew|Available h|Productive h|Assigned h|Remaining h|Load',loads.map((l,i)=>[technician(s.staff[i]),l.hours,num(l.net),l.load,num(l.net-l.load),l.load>l.net?'Over capacity':l.net?pct(l.load/l.net):'Off shift'])))+
 capacityReport(from,to)+box('Schedule exceptions',table('Recorded|WO|Previous start|New start',(s.exceptions||[]).slice().reverse().map(e=>[date(s,e.at),e.id,date(s,e.from),e.deferred?'Deferred / exception':date(s,e.to)])))+
 box('Production windows',field('WindowLine',assetLine(s.assets[id]),1,10)+field('FromHour',s.h,s.h)+field('ToHour',s.h+8,s.h+1)+btn('Add window','window')+
 table('Line|Start|Finish|Hours',list.map(w=>[w.line,date(s,w.from),date(s,w.to),w.to-w.from])))
}
function previewSlot(apply){
 const o=s.orders[chosen-1],p={tech:val('worker'),helpers:[val('rwHelper1'),val('rwHelper2')].filter(x=>x>=0),when:val('StartHour'),tool:val('tool'),tools:[val('rwTool2')].filter(Boolean),after:val('predecessor'),predecessors:[val('rwPredecessor2')].filter(Boolean),window:val('outage')}
 const r=conflicts(s,o,p)
 const messages=[...r.critical,...r.warnings]
 $('conflictText').innerHTML=tip('Finish H'+r.end+' · '+(messages.join(' ')||'No conflicts found.'))
 if(!apply||r.critical.length)return
 let error=book(s,o,p)
 if(error.startsWith('Frozen')&&confirm(error))error=book(s,o,p,true)
 if(error)return note(error)
 o.manual=true
 log(s,'WO '+o.id+' scheduled H'+p.when+'–'+r.end)
 note('Scheduled WO '+o.id+'. Review clearance and start in Work orders. '+r.warnings.join(' '))
 render()
}
document.addEventListener('change',e=>{
 if(e.target.id==='policy'&&$('rwPlanService')){
  const p=policySpecs[val('policy')];if(p){$('rwPlanService').value=p.task;$('rwPolicyExplanation').textContent=p.why+' Trigger: '+p.basis+'.';if(p.basis==='Calendar hours')$('rwServiceBasis').value=0;else if(p.basis==='Operating hours')$('rwServiceBasis').value=1}
 }
 if(tab==='Purchasing'&&['part','Quantity'].includes(e.target.id))quotation()
 if(e.target.id==='member'){person=val('member');render()}
 if(e.target.id==='job'){chosen=val('job');render()}
 if(e.target.id==='period'){windowType=val('period');origin=Math.floor(s.h/windows[windowType])*windows[windowType];render()}
})
document.addEventListener('dragstart',e=>{
 if(e.target.dataset.a==='editSlot')e.dataTransfer.setData('text/plain',e.target.dataset.v)
})
document.addEventListener('dragover',e=>{if(e.target.closest('.track'))e.preventDefault()})
document.addEventListener('drop',e=>{
 const el=e.target.closest('.track')
 if(!el)return
 e.preventDefault()
 if(e.dataTransfer.getData('text/plain')!==el.dataset.job)return
 const o=s.orders[+el.dataset.job-1]
 if(!o||o.state>2)return
 const rect=el.getBoundingClientRect()
 const hour=(origin??week(s.h))+Math.round((e.clientX-rect.left)/rect.width*windows[windowType])
 halt();chosen=o.id;render();$('StartHour').value=hour;previewSlot(true)
})

let person=0
function staffPage(){
 initializeEnterprise(s)
 if(!s.staff[person])person=0
 const t=s.staff[person]||s.staff[0],pick=select('member',s.staff.map(technician),person)
 const free=(t,i)=>active(t,s.h)&&t.away<=s.h&&!((t.inspectionUntil??0)>s.h)&&!jobs().some(o=>o.tech===i&&o.state===3)
 const coverage=trades.map((trade,k)=>{
 const pool=s.staff.filter((t,i)=>free(t,i)&&skilled(t,k))
 const experts=pool.filter(t=>t.skill===3&&t.contractEnd==null)
 return [trade,...shifts.map((_,j)=>pool.filter(t=>(t.shift??0)===j).length),experts.length,experts.length<2?'Train a backup':'Covered']
 })
 return box('Shift coverage and succession',table('Trade|Day|Evening|Night|Senior employees|Continuity',coverage)+
 '<p>Available qualified staff by assigned shift. Cross-trained employees appear in each trade. Check actual capacity in Planner.</p>')+
 cols(box('Staff assignment',pick+'<p>'+technician(t)+' · Level '+t.skill+' · $'+num(rate(t),2)+'/h · '+(t.contractEnd==null?'Employee':'Contract through '+date(s,t.contractEnd))+'</p>'+
 select('shift',shifts,t.shift??0)+btn('Assign shift','crew','shift')+'<div>'+field('LeaveHours',24,1,720)+btn('Record absence','crew','away')+'</div>'+
 '<div>'+select('OT',['8 hours','24 hours','48 hours','7 days'])+btn('Authorize overtime','crew','overtime')+'</div><p>Off-shift hours cost 1.5×. The simulation restricts work to 12 h in 24 h. Authorization ends at '+(t.overtimeUntil>s.h?date(s,t.overtimeUntil):'—')+'.</p>'+
 btn('Improve skill · 8 h · $600','crew','train')+'<div>'+select('cert',trades)+btn('Cross-train · 24 h · $1,800','crew','qualify')+'</div>'),
 box('Recruit or contract',select('newTrade',trades)+select('newSkill',['Junior','Intermediate','Senior'])+select('newShift',shifts)+field('ContractDays',0,0,365)+btn('Add team member','hire','','primary')+
 '<p>Enter zero days for an employee. Recruitment costs $2,000–3,000 by skill. A contractor costs $400 to mobilize plus 1.6× hourly rates. Chargeable labor applies to work performed.</p>'+btn('Review capacity','go','Planner')))+
 box('Succession plan · '+t.name,select('successor',s.staff.map(technician),t.successor??person)+btn('Assign backup','successor')+'<p>The backup must be a different employee qualified in the primary trade. Review names after training or extended absences.</p>'+table('Lead|Backup|Trade|Coverage',s.staff.filter(x=>x.successor!=null).map(x=>[x.name,s.staff[x.successor].name,trades[x.trade],free(s.staff[x.successor],x.successor)?'Available':'Review'])) )+
 box('Skills matrix',table('Name|Mechanical|Electrical|Instrumentation|Shift|Status|Hours in last 24',s.staff.map((t,i)=>[btn(t.name,'staffMember',i),...trades.map((_,j)=>skilled(t,j)?(t.trade===j?'Primary':'Qualified'):'—'),shifts[t.shift??0],!active(t,s.h)?'Expired':t.away>s.h?'Away until '+date(s,t.away):free(t,i)?workday(s,t,s.h)?'Available':'Off shift':'On task',num(recent(s,i,s.h))])))+
 box('Work order performance',table('Employee|Closed|Hours worked|OT booked|Repeat within 48 h|Labor',s.staff.map((t,j)=>{
 const [c,h,o,r,cost]=performanceFor(s,j)
 return [t.name,c,h,o,r,money(cost)]
 }))+'<p>Repeat repairs flag a need for review. They do not establish technician fault.</p>')+workforceExtra(s,person)
}

let sku=0
function stockPage(){
 initializeEnterprise(s)
 const rows=classify(s),x=rows.find(r=>r.i===sku),out=rows.reduce((n,r)=>n+r.issued,0)
 return box('Inventory · '+money(sum(rows.map(r=>r.value)))+' at standard cost',
 '<p>Carrying expense '+money(s.carrying||0)+' · '+(s.stockouts||0)+' stockouts · '+out+' issues. Holding expense is an economic estimate outside the cash budget.</p>'+
 table('Part|Type|On hand|Reserved|Free|Open jobs|Inbound|Position|Order suggestion',rows.map(r=>[btn(parts[r.i],'sku',r.i,r.i===sku?'active':''),types[r.type],s.stock[r.i],r.reserved,r.free,r.pending.length,r.incoming,r.position,r.order||'—']))+
 btn('Purchase stock','go','Purchasing')+btn('Movement CSV','movesCSV'))+
 cols(box(parts[sku]+' · stock policy',select('spareClass',types,x.type)+field('Min',x.min,0)+field('Max',x.max)+field('Safety',x.safety,0)+field('LeadDays',x.lead)+field('DemandPerYear',x.annual,0)+field('OrderFee',x.fee,0)+field('HoldingPercent',x.holding)+btn('Save policy','stockPolicy')),
 box('Replenishment calculation','<p>Economic order quantity = √(2DS/H) → '+x.eoq+' units. D = '+x.annual+' per year, S = '+money(x.fee)+' per order and H = $'+num(prices[sku]*x.holding/100,2)+' per unit-year.</p><p>Reorder point = '+x.annual+' × '+x.lead+' / 365 + '+x.safety+' → '+x.rop+' units, rounded up. Position includes inbound stock less all pending demand. Order suggestions respect maximum position.</p>'))+
 box('Count and repair · '+parts[sku],field('Count',s.stock[sku],0)+btn('Post count','countStock')+' · '+(s.cores?.[sku]||0)+' cores '+btn('Rebuild one · 72 h · '+money(prices[sku]*.35),'rebuild')+
 table('WO|Asset|Due|Material assignment',x.pending.map(o=>[o.id,tag(o.i),date(s,o.due),btn(o.reserved?'Release':'Reserve','reserve',o.id)])))+
 box('ABC and XYZ analysis',table('Part|Annual demand value|ABC|Issues|CV|XYZ',rows.map(r=>[parts[r.i],money(r.annualValue),r.abc,r.issued,pct(r.cv),r.xyz]))+
 '<p>Annual demand value ranks items into A, B and C using cumulative shares before each item of 80% and 95%. XYZ uses the coefficient of variation of 12 consecutive 730-hour issue counts. X ≤ 50%, Y ≤ 100%, Z above 100%. A full year with positive demand is required.</p>')+
 box('Stock movements',table('Date|Part|Change|Balance|Source',(s.moves||[]).slice(-100).reverse().map(([h,i,d,b,r])=>[date(s,h),parts[i],d,b,esc(r)])))+storesExtra(s,sku)+warehouseUI(s,sku)
}

function purchasePage(){
 initializeEnterprise(s)
 const rows=s.deliveries.map((d,i)=>[d.id||'—',parts[d.part],d.source||'Standard',d.qty,d.arrived!=null?date(s,d.arrived):date(s,d.eta),money(d.amount),d.state|| (d.received?'Received':'In transit'),d.received?d.accepted??d.qty:'—',d.received?d.rejected||0:'—',d.state==='Quarantine'?btn('Inspect and release','releaseLot',i):d.rejected&&d.received&&!d.claimed?btn('File claim','claimLot',i):d.claimed?'Claim filed':'—'])
 return box('Request quotations · '+parts[sku],select('part',parts,sku)+field('Quantity',Math.min(200,Math.max(1,ledger(s,sku).order||5)),1,200)+btn('Compare quotes','quotes')+btn('Warehouse','go','Stores')+'<div id="quotes"></div><p>Supplier quality is the simulated acceptance probability per unit. Life factors adjust wear after installation. Prices include the order fee. All vendors are fictional.</p>')+
 box('Requisitions',table('Request|Part|Supplier|Units|Total|Decision',(s.requests||[]).map(r=>[r.id,parts[r.part],vendors[r.v].name,r.qty,money(r.amount),r.state==='Pending'?btn('Approve','approve',r.id)+btn('Decline','decline',r.id):r.state])))+
 box('Receipts and warranty',tip('Purchased goods remain quarantined until you inspect the shipment. Claims replace rejected units after 24 h at no charge. Replacements also require inspection.')+table('PO|Part|Supplier|Units|Arrival|Total|Status|Passed|Rejected|Action',rows.reverse()))+
 box('Installed parts · supplier warranty',table('Asset|Part|PO|Installed|Coverage through|Condition',s.assets.flatMap(a=>Object.entries(a.installed||{}).map(([i,v])=>[pick(a.i),parts[i],v.po,date(s,v.installed),date(s,v.expires),v.failed!=null?'Failed':s.h>v.expires?'Expired':'Covered']))))+
 box('Warranty notices','<p>Coverage begins at receipt. File within 168 hours of a covered failure. Warranty replacements require incoming inspection and a separate maintenance order for installation.</p>'+table('PO|Asset|Part|Failure|Status',(s.claims||[]).map((x,j)=>[x.po,tag(x.i),parts[x.part],date(s,x.failed),x.sent!=null?'Filed':s.h-x.failed>168?'Expired':btn('File warranty','warranty',j)])))+
 box('Supplier qualification',table('Supplier|Arrivals|On time|Pass rate|Warranty days|Action',vendors.map((v,i)=>{
 const received=s.deliveries.filter(d=>d.v===i&&d.arrived!=null),checked=received.filter(d=>d.received)
 return [v.name,received.length,received.length?pct(received.filter(d=>d.arrived<=d.promised).length/received.length):'—',checked.length?pct(sum(checked.map(d=>d.accepted))/sum(checked.map(d=>d.qty))):'—',v.warranty,btn(s.suspended?.[i]?'Reinstate':'Suspend','qualifyVendor',i)]
 })))+
 box('Contractor performance',table('Provider|Trade|End|Orders closed|Labor|Repeat repairs|Review',s.staff.flatMap((t,i)=>{
 if(t.contractEnd==null)return []
 const [n,,,repeats,c]=performanceFor(s,i)
 return [[t.name,trades[t.trade],date(s,t.contractEnd),n,money(c),repeats,!n?'No completed jobs':repeats?'Review service':'Monitor']]
 }))+btn('Contract labor','go','Workforce'))+purchasingExtra(s,sku)
}
function quotation(){
 const q=val('Quantity'),part=val('part')
 if(!Number.isInteger(q)||q<1||q>200)return note('Choose 1–200 units.')
 $('quotes').innerHTML=table('Supplier|Lead h|Quality|On time|Life factor|Total|Request',vendors.map((v,i)=>{
 const r=quote(s,part,q,i)
 return [v.name,r.lead,pct(v.quality),pct(v.onTime),v.life+'×','$'+num(r.amount,2),s.suspended?.[i]?'Suspended':btn('Request','requisition',i)]
 }))
}

let defect=0,series=[]
function diagnosticPage(a){
 const catalog=instrumentsFor(s,a)
 const rpm=Math.round(catalog[1][2]/60)*60
 return box('Condition survey · '+asset(id),select('equipment',s.assets.map(a=>asset(a.i)),id)+btn('Select','pick')+btn('Readings','go','Condition monitoring')+
 tip('Simulated estimates based on wear and load. Limits are illustrative. Use multiple readings to confirm the suspected cause. The signal exercise below is a separate experiment.')+
 table('Instrument|Measurement|Value|Limit|Review',catalog.map(([n,m,v,u,l])=>[n,m,num(v,2)+' '+u,l==null?'Reference':num(l),l!=null&&v>l?'Investigate':'Monitor']))+
 btn('Record survey','survey')+btn('Request work','request',id)+btn('Export survey','surveyCSV'))+
 cols(box('Thermal camera · equipment scan','<p>Select equipment thermogram and adjust apparent temperature settings. Select a region on the map to sample a reading. This is a synthetic radiance model.</p>'+select('thermalType',thermalTypes)+field('Ambient',25,0,70)+field('Reflected',25,0,100)+field('Emissivity',.95,.1,1)+field('CameraEmissivity',.95,.1,1)+btn('Scan thermogram','thermalScan')+'<div id="therm"></div><b id="temp">Select a location</b>'),
 box('Previous surveys',table('Hour|Peak °C|Flags|Iron ppm|Water ppm',(a.surveys||[]).slice().reverse().map(v=>[v.h,num(v.peak),v.flags,num(v.iron),num(v.water)]))+
 chart((a.surveys||[]).slice(-24).map((v,i)=>[i+1,v.iron]),'Wear debris · Fe ppm','Survey')))+
 box('Oil analysis · sample interpretation','<p>Choose a sampling point, capture a sample and compare cumulative particle counts. This model assumes consistent, representative sampling; use manufacturer limits in practice.</p>'+select('oilLocation',['Reservoir sample port','Return-line sample port','Supply-line sample port'])+btn('Collect simulated sample','oilSample')+field('ViscosityChange',catalog[8][2],-100,100)+field('Moisture',catalog[9][2],0,1000000)+field('Particles4',catalog[15][2],0,10000000)+field('Particles6',Math.floor(catalog[15][2]/3),0,10000000)+field('Particles14',Math.floor(catalog[15][2]/20),0,10000000)+btn('Interpret sample','oilInterpret','', 'primary')+'<div id="oilResults"></div>')+
 box('Instrument-specific observations','<p>Choose the instrument and enter the sample location or measurement setup. Readings below reflect the live asset’s simulated condition. Choose process connection for phase currents, pressure/flow and oil, drive end for alignment or acoustic screening, and reference standard for the pulse-echo training coupon. Calibration and repeatability inputs are standard uncertainties in % of reading; resolution is in the displayed unit. Equipment thresholds are fictional teaching profiles, not OEM specifications.</p>'+select('instrumentPick',catalog.map(r=>r[0]))+select('instrumentLocation',['Drive end','Non-drive end','Process connection','Reference standard'])+field('ReferenceError',0,-20,20)+field('CalibrationUncertainty',1,0,20)+field('RepeatabilityUncertainty',1,0,20)+field('InstrumentResolution',.01,.0001,100)+btn('Take measurement','instrumentMeasure')+'<div id="instrumentResult"></div>')+
 box('Vibration analyzer · simulated test bench',select('signal',faults,defect)+select('rpm',Array.from({length:31},(_,i)=>(i+15)*60+' rpm'),Math.max(0,Math.min(30,rpm/60-15)))+select('channel',['Velocity · mm/s','Acceleration · m/s²','Displacement · μm','Envelope · mm/s'])+'<details><summary>Analyzer configuration</summary><p>Set sensor mounting, direction, sample rate and bearing geometry. High-order defects above Nyquist are rejected.</p>'+select('sampleRate',['1024 Hz','2048 Hz','4096 Hz','8192 Hz'],2)+select('sampleCount',['1024 samples','2048 samples','4096 samples','8192 samples'],2)+field('RollingElements',8,3,40)+field('DiameterRatio',.25,.05,.95)+field('ContactAngle',0,0,80)+select('Axis',['Horizontal radial','Vertical radial','Axial'])+select('Mount',['Stud mount','Magnetic mount','Handheld probe'])+select('Location',['Bearing housing','Drive end','Remote frame'])+'</details>'+btn('Capture','capture')+btn('Blind test','blind')+btn('Signal CSV','signalCSV')+
 '<p>Configurable sample duration and resolution · single-sided peak amplitudes. Displacement uses centered integration. Acceleration uses central differences. Envelope uses band-limited FFT analytic-signal demodulation. Use appropriate anti-aliasing and windows in field measurement.</p><div id="signalPlots"></div>')+
 box('Interpretation','<p>Compare 1× shaft speed with 2× and higher harmonics. A strong 1× response may reflect imbalance or resonance. Sweep speed and watch for a peak near a natural frequency. Misalignment often increases 2×. Looseness can add multiple harmonics. Look for repeating impacts and modulation in the envelope.</p><p>Default geometry: eight rolling elements, a diameter ratio of 0.25 and zero contact angle. Outer race frequency = n/2 × f × (1 − ratio × cos θ). Inner race frequency = n/2 × f × (1 + ratio × cos θ). Compare the sidebands separated by shaft frequency. Confirm with other evidence.</p>'+
 select('guess',faults)+btn('Check diagnosis','diagnose')+'<p id="diagnosis"></p>')
}
let hiddenSignal=false,signalData
const heat=(a,x,y)=>25+(14+Math.max(a.wear[0],a.wear[1])*.64)*Math.exp(-((y-.5)**2)*9)*(.32+.68*Math.max(Math.exp(-((x-.26)**2)*38)*(.42+a.wear[0]*.007),Math.exp(-((x-.74)**2)*38)*(.42+a.wear[1]*.007)))
function thermal(a){
 try{let cells=''
 for(let j=0;j<18;j++)for(let i=0;i<36;i++){
 const {actual,apparent:t}=thermogram(a.wear,val('thermalType'),i/35,j/17,{ambient:val('Ambient'),reflected:val('Reflected'),emissivity:val('Emissivity'),assumed:val('CameraEmissivity')}),h=Math.max(0,245-3.7*(t-25))
 cells+='<rect x="'+i*10+'" y="'+j*10+'" width="10.2" height="10.2" fill="hsl('+h+',85%,48%)" data-t="'+t.toFixed(1)+'"/>'
 }
 $('therm').innerHTML='<svg viewBox="0 0 360 180">'+cells+'</svg>'
 $('therm').onclick=e=>{if(e.target.dataset.t)$('temp').textContent=e.target.dataset.t+' °C apparent · '+thermalTypes[val('thermalType')]}
 }catch(e){$('temp').textContent=e.message}
}
function plotSignal(values,maxX,xLabel,title){
 const low=Math.min(0,...values),high=Math.max(1e-9,...values),x=i=>63+456*i/(values.length-1),y=v=>180-145*(v-low)/(high-low)
 return '<svg viewBox="0 0 545 228"><text x="62" y="17">'+title+'</text>'+[0,.25,.5,.75,1].map(q=>'<path d="M63 '+y(low+q*(high-low))+'h456" stroke="#d8e1ea"/><text x="55" text-anchor="end" y="'+(y(low+q*(high-low))+4)+'">'+num(low+q*(high-low),2)+'</text><text x="'+(63+456*q)+'" text-anchor="middle" y="200">'+num(q*maxX)+'</text>').join('')+'<polyline stroke="#116f98" fill="none" stroke-width="1.3" points="'+values.map((v,i)=>x(i)+','+y(v)).join(' ')+'"/><text x="252" y="222">'+xLabel+'</text></svg>'
}
function capture(){
 signalData=null
 if(!hiddenSignal)defect=val('signal')
 const rpm=(val('rpm')+15)*60,channel=val('channel');let t
 try{t=advancedTrace({rpm,mode:defect,fs:[1024,2048,4096,8192][val('sampleRate')],n:[1024,2048,4096,8192][val('sampleCount')],elements:val('RollingElements'),ratio:val('DiameterRatio'),angle:val('ContactAngle'),axis:val('Axis'),mount:val('Mount'),location:val('Location'),seed:s.initial})}catch(e){$('signalPlots').textContent=e.message;return}
 const df=t.fs/t.n
 const y=[t.wave,t.acceleration,t.displacement,t.envelope][channel],spec=fft(y),stats=statistics(y)
 const units=['mm/s','m/s²','μm','mm/s'][channel]
 const top=spec.map((v,i)=>[i,v]).slice(1).sort((a,b)=>b[1]-a[1]).slice(0,6)
 signalData={y,spec,units,rpm,fs:t.fs,df}
 series.push({rpm,spec,channel,df})
 if(series.length>8)series.shift()
 const rows=series.filter(v=>v.channel===channel)
 const max=Math.max(1e-9,...rows.map(v=>Math.max(...v.spec)))
 $('signalPlots').innerHTML=table('Shaft Hz|Outer Hz|Inner Hz|Ball spin Hz|Cage Hz|Resolution Hz|RMS|Peak|Crest factor|Kurtosis',[[t.f,num(t.bpfo,2),num(t.bpfi,2),num(t.bsf,2),num(t.ftf,2),num(df,2),...[stats.rms,stats.peak,stats.crest,stats.kurtosis].map(v=>num(v,3))]])+
 cols(plotSignal(y.slice(0,Math.min(y.length,513)),(Math.min(y.length,513)-1)*1000/t.fs,'Time (ms)','Waveform · '+units),plotSignal(spec.slice(0,Math.min(spec.length,1501)),(Math.min(spec.length,1501)-1)*df,'Frequency (Hz)','FFT · '+units))+
 table('Peak Hz|Amplitude ('+units+')|Order',top.map(([j,v])=>[num(j*df,2),num(v,4),num(j*df/t.f,2)]))+
 '<h3>Speed waterfall · '+units+'</h3><p>Capture multiple speeds. Each trace uses the same scale of 0 to '+num(max,2)+' '+units+'. Most recent capture at bottom.</p><svg viewBox="0 0 570 '+(rows.length*49+40)+'">'+rows.map((r,j)=>'<text x="2" y="'+(j*49+30)+'">'+r.rpm+' rpm</text><polyline fill="none" stroke="#006b64" points="'+r.spec.slice(0,Math.min(r.spec.length,Math.floor(300/r.df)+1)).map((v,i)=>(80+1.5*i*r.df)+','+(j*49+45-42*v/max)).join(' ')+'"/>').join('')+[0,100,200,300].map(f=>'<text x="'+(80+1.5*f)+'" text-anchor="middle" y="'+(rows.length*49+17)+'">'+f+' Hz</text>').join('')+'</svg>'
}

function pfPage(a){
 return box('Potential to functional failure · '+asset(id),'<p>A deterioration mechanism first becomes detectable at P. At F the equipment loses its required function. An alarm must leave enough time to arrange an intervention. Find an interval that balances detection, risk and cost.</p>'+
 select('method',['Vibration · 120 h','Thermal · 72 h','Oil · 168 h','Operator round · 24 h'])+btn('Load training case','method')+
 '<label style="display:block;max-width:100%;margin:4px 0">Optional fitted detection profile <select id="pfCalProfile" style="display:block;width:min(100%,440px);min-width:0"><option value="0">Teaching assumptions</option>'+ (s.calibrationRecords||[]).filter(r=>r.asset===a.i&&r.kind==='detection').map(r=>'<option value="'+r.id+'">#'+r.id+' · '+esc(r.instrument)+' · '+esc(r.category)+'</option>').join('')+'</select></label>'+btn('Load calibration assumptions','pfUseCalibration')+'<div id="pfCalibrationNote"></div>'+
 '<div>'+field('PFhours',120)+field('Variation',20,0,90)+field('Sensitivity',90,0,100)+field('FalseAlarm',3,0,100)+field('LeadHours',24,0,2000)+'</div>'+
 '<p>Variation is a uniform ± percentage about P–F hours. Sensitivity and false alarm probability are percentages per check. Lead time includes parts and labor preparation.</p>'+
 field('CheckCost',32)+field('PlannedCost',2850)+field('BreakdownCost',14500)+
 '<p><label>Intervals in hours <input id="intervalList" value="4,8,12,24,36,48,72,96,120,168"></label>'+btn('Run 500 scenarios','pfRun','','primary')+'</p><div id="pfResults"></div>')+
 box('Combined detection technologies', '<p>Test multiple instruments together on the same episodes. Enable one or more and choose inspection intervals. Conditional detections are assumed independent. The technology parameters are illustrative, not calibrated to actual assets.</p>'+['Vibration','Thermal','Oil analysis','Operator rounds'].map((n,j)=>'<label><input type="checkbox" id="multiMethod'+j+'" '+(j<2?'checked':'')+'> '+n+'</label>'+field('MultiInterval'+j,[60,72,168,24][j],1,2000)).join('')+btn('Compare combined technologies','pfCombined','','primary')+'<div id="multiResult"></div>')+
 box('Actual campaign deterioration and RUL screen', '<p>Stored health observations for this asset. A simple local linear extrapolation estimates time to the illustrative 20% health threshold; it is not a verified remaining-life model. Use repeated stable degradation readings before fitting.</p>'+chart(a.readings.map(r=>[r[0],r[4]]),'Observed health (%)','Campaign hours')+btn('Trend estimate','pfTrend')+'<div id="pfTrendResult"></div>')+
 box('Study assumptions','<p>Each scenario begins with 168 healthy hours and a random inspection phase. Each false alarm adds one verification cost. Checks stop at first detection or failure. A late detection incurs the breakdown cost. The comparison uses one degradation episode per scenario, not an annual cost rate. Review risk limits before choosing a schedule.</p>')
}
let pfRows=[],pfMethod=0
function runPF(){
 const opt={pf:val('PFhours'),spread:val('Variation'),sensitivity:val('Sensitivity'),falseAlarm:val('FalseAlarm'),lead:val('LeadHours'),check:val('CheckCost'),repair:val('PlannedCost'),failure:val('BreakdownCost'),seed:s.initial,intervals:$('intervalList').value.split(',').map(Number)}
 try{pfRows=detectionStudy(opt)}catch(e){$('pfResults').textContent=e.message;return}
 pfMethod=val('method')
 const best=pfRows.reduce((a,b)=>a.cost<b.cost?a:b)
 const last=Math.max(90,460-370*opt.lead/opt.pf)
 $('pfResults').innerHTML='<svg viewBox="0 0 530 192"><rect x="90" y="42" width="'+(last-90)+'" height="113" fill="#d4f3ea"/><rect x="'+last+'" y="42" width="'+(460-last)+'" height="113" fill="#ffe6cc"/><path d="M15 42 H90 Q350 45 460 155" fill="none" stroke="#0e516c" stroke-width="3"/><path d="M'+last+' 38V155" stroke="#b43916" stroke-dasharray="4 3"/><text x="12" y="22">Condition · nominal P–F window</text><text x="90" y="174">P · 0 h</text><text x="455" text-anchor="end" y="174">F · '+opt.pf+' h</text><text x="265" y="119" text-anchor="middle">Latest timely alarm · '+(opt.lead>opt.pf?'before P':num(opt.pf-opt.lead)+' h after P')+'</text></svg>'+
 tip('Lowest simulated cost · '+best.every+' h at '+money(best.cost)+' per episode. Timely detection '+pct(best.timely/best.runs)+'.')+
 table('Interval h|Detected|Timely|Late|Missed|False alarms|Mean lead h¹|Mean cost|Schedule',pfRows.map(r=>[r.every,pct(r.detected/r.runs),pct(r.timely/r.runs),r.late,r.missed,r.alarms,num(r.margin),money(r.cost),btn('Draft','draftPF',r.every)]))+
 '<p>¹ Among detections only. Counts cover 500 episodes. Draft opens a calendar checklist for review. It leaves existing deadlines unchanged until saved.</p>'+btn('Export study','pfDownload')
 const calibration=(s.calibrationRecords||[]).find(x=>x.id===Number($('pfCalProfile')?.value)&&x.asset===id&&x.kind==='detection')
 const d=calibration?.result,matched=d&&Math.abs(d.meanPF-opt.pf)<1e-8&&Math.abs(100*Math.sqrt(3)*d.sdPF/d.meanPF-opt.spread)<1e-8&&Math.abs(d.sensitivity*100-opt.sensitivity)<1e-8&&Math.abs(d.falseAlarm*100-opt.falseAlarm)<1e-8
 if(matched)$('pfResults').innerHTML+=tip('Evidence-linked profile #'+calibration.id+' ('+esc(calibration.category)+'); results are a synthetic uniform-window study based on sample estimates, not field validation.')
 recordAnalysisEvidence('pf',matched?'single-technology calibrated profile #'+calibration.id:'single-technology detection study')
}

function recordAnalysisEvidence(kind,method,extra={}){const runs=(s.academyRuns??=[]);runs.push({kind,h:s.h,i:id,method:String(method).replaceAll('&','and'),...extra});if(runs.length>160)runs.shift();save()}
let lifeRows=[]
function lifePage(){
 return box('Lifetime worksheet · '+asset(id),select('equipment',s.assets.map(a=>asset(a.i)),id)+btn('Select','pick')+
 '<p>Each row is a positive operating time in hours and an event code. Use 1 for failure and 0 for a unit still operating when observation ended. Paste two spreadsheet columns without a header.</p>'+
 btn('Load selected machine','lifeOne')+btn('Load same equipment across lines','lifeFleet')+btn('Load teaching data','lifeExample')+
 '<p><textarea style="width:100%" rows="7" aria-label="Duration and event" id="lifeData" placeholder="120 1&#10;155 0"></textarea></p>'+
 field('MissionHours',500)+btn('Analyze reliability','lifeCalc','','primary')+btn('Export inputs','lifeCSV')+btn('Export fitted report CSV','lifeFitCSV')+btn('Print','print')+
 tip('Campaign data are operating intervals between failures plus the ongoing interval. Servicing, repeated observations and correlated line loads can violate independent lifetime assumptions. Treat these fits as exploratory. The supplied example uses independent simulated units.')+
 '<div id="lifeReport"></div>')
}
function importLife(assets){
 const observations=assets.flatMap(a=>[...a.lives.filter(t=>t>0).map(t=>[t,1]),...(a.life>0?[[a.life,0]]:[])])
 $('lifeData').value=observations.map(r=>r.join('\t')).join('\n')
 $('lifeReport').textContent=observations.length?'Loaded '+observations.length+' intervals.':'No positive exposure yet. Advance the plant or load the example.'
}
function analyzeLife(){
 const output=$('lifeReport'),h=val('MissionHours')
 try{
 if(h<=0||!Number.isFinite(h))throw Error('Enter a positive mission time.')
 const rows=$('lifeData').value.trim().split(/\r?\n/).filter(v=>v.trim()).map(line=>line.trim().split(/[,;\s]+/).map(x=>x===''?NaN:Number(x)))
 const curve=km(rows),models=fitLife(rows),events=sum(rows.map(r=>r[1]))
 lifeRows=rows
 const end=curve.at(-1)[0],X=x=>58+443*x/end,Y=y=>226-191*y
 const grid=[0,.25,.5,.75,1].map(k=>'<path stroke="#dde6ea" d="M58 '+Y(k)+'H501"/><text x="50" y="'+(Y(k)+4)+'" text-anchor="end">'+pct(k)+'</text><text x="'+X(k)+'" y="245" text-anchor="middle">'+num(k*end)+'</text>').join('')
 const path=j=>'M58 35'+curve.map(r=>' H'+X(r[0])+' V'+Y(r[j])).join('')
 const marks=curve.filter(r=>r[3]).map(r=>'<path d="M'+X(r[0])+' '+(Y(r[4])-5)+'v10" stroke="#c45614" stroke-width="2"/>').join('')
 const graph='<svg viewBox="0 0 545 278"><text x="58" y="18">Kaplan–Meier survival · dashed 95% limits</text>'+grid+'<path fill="none" stroke="#87949c" stroke-dasharray="4 3" d="'+path(5)+path(6)+'"/><path fill="none" stroke="#096992" stroke-width="2" d="'+path(4)+'"/>'+marks+'<text x="215" y="265">Operating hours</text></svg>'
 const risk=curve.findLast(r=>r[0]<=h)
 output.innerHTML='<h3>Analysis summary</h3>'+table('Observations|Failures|Censored|Exposure h|Survival at '+h+' h',[[rows.length,events,rows.length-events,num(sum(rows.map(r=>r[0]))),h>end?'Outside follow-up':pct(risk?.[4]??1)]])+graph+
 '<p>Orange marks are censoring times. The risk set drops by all events and withdrawals after each time. Greenwood log–log limits are pointwise. At survival 0 or 1 the boundary intervals are omitted from the table.</p>'+
 table('Time h|At risk|Failed|Censored|Survival|95% lower|95% upper|Cumulative hazard',curve.map(([t,n,d,c,v,l,u,b])=>[t,n,d,c,pct(v),v>0&&v<1?pct(l):'—',v>0&&v<1?pct(u):'—',num(b,4)]))+
 '<h3>Maximum likelihood estimates</h3>'+(models.length?table('Distribution|Parameters|Log likelihood|AIC|B10 h|R('+h+')',models.map(m=>[m.name,m.params.map(v=>num(v,5)).join(' / '),num(m.ll,5),num(m.aic,3),num(m.b10,3),pct(m.survival(h))])):'No observed failure. Parametric estimates are unavailable.')+
 '<p>Parameters are exponential mean, Weibull shape and scale, lognormal log-location and log-scale, or normal mean and standard deviation. B10 is the tenth percentile. AIC = 2k − 2 log L. Smaller values indicate better relative fit on these observations. Normal models allow negative lifetimes. Check support and diagnostics before making decisions.</p>'+
 (models.length<4?tip('Some estimates were omitted. Check for sparse or identical failures and nonconvergence.'):'')+
 (h>end?tip('The mission time exceeds follow-up. Distribution estimates are extrapolations.'):'')+lifeSupplement(models,rows,curve,h)+btn('Export survival chart PNG','lifePNG')
 recordAnalysisEvidence('statistics','lifetime')
 }catch(e){output.textContent=e.message;lifeRows=[]}
}

function content(a){
 if(['Home','Guided day','Clock & calendar','Baseline comparison','Help Guide','Scorecard','Corporate portfolio','Career','Challenges','Instructor','Campaigns','Reports'].includes(tab))return managementUI.page(tab)
 switch(tab){
 case 'Plant overview':return overview(a)
 case 'Asset register':return assetRegisterUI(s,a,{newAsset:coreNewAsset,...coreAssetFilters})
 case 'Equipment lab':return equipment(a)
 case 'Work orders':return orders()
 case 'Reports':return report()
 case 'Production':return renderProduction(s)+box('Production line constraints',table('Line|Constraint|Operating hours|Lost capacity (t)',Array.from({length:10},(_,l)=>{
 const g=s.assets.filter(a=>operational(a)&&assetLine(a)===l+1),b=g.find(a=>a.stop||[3,4].includes(open(s,a.i)?.state)),hours=g.length?Math.max(...g.map(a=>a.hours)):0;return [l+1,b?pick(b.i):'Clear',hours,num(Math.max(0,s.h-hours)*(s.nominalRate??1.8))]
 })))
 case 'Safety':return riskView(s,id,tab)+box('Safety desk',tip('Training decisions only. Real work requires site procedures and qualified authorization. A failed unit stays locked until verified. Critical PM and repairs require manual clearance.')+table('WO|Equipment|Clearance hour|Status',jobs().map(o=>[o.id,tag(o.i),o.clearance??'Pending',stages[o.state]]))+btn('Review permits','go','Work orders'))
 case 'PM review':return pmReview(a)
 case 'Inspections':return inspectionPage(a)
 case 'PM plans':return box(asset(id),btn('Inspection schedule','inspectAsset',id)+btn('Program review','go','PM review')+btn(s.auto?'Disable routine automation':'Enable routine automation','auto')+'<p>Automation requests due work and simulates permits and verification for noncritical approved PM only. Review critical work manually.</p>')+pmStrategyUI(a,s)+box('Due now',table('Asset|Since service|Deadline|Policy|Action',s.assets.filter(a=>!a.stop&&due(a)).map(a=>[pick(a.i),a.age+' h',date(s,(a.dueAt??s.h)+24),strategies[a.policy],btn('Request','request',a.i)])))
 case 'Planner':return planner()
 case 'Shutdown':return riskView(s,id,tab)+box('Schedule · next 72 hours',btn('Manage work','go','Work orders')+btn('Request due PM','allPM')+table('WO|Equipment|Technician|Start|Duration|72 h window',jobs().map(o=>[o.id,tag(o.i),o.tech<0?'Unassigned':s.staff[o.tech].name,date(s,o.when),o.duration||'—','<div style="width:240px;background:#edf1f6"><div style="background:#13827e;height:15px;margin-left:'+Math.min(100,Math.max(0,o.when-s.h)*100/72)+'%;width:'+Math.min(100,Math.max(0,Math.min(72,o.when-s.h+(o.duration||0))-Math.max(0,o.when-s.h))*100/72)+'%"></div></div>'])))+box('Turnaround scope',field('Line',line(id),1,10)+btn('Request all ten services','shutdown')+'<p>Review each job and align start hours to share downtime. Concurrent jobs need different technicians.</p>')
 case 'Workforce':return staffPage()
 case 'Stores':return stockPage()
 case 'Purchasing':return purchasePage()
 case 'P–F study':return pfPage(a)+calibrationPanel(s,a)
 case 'Lifetime data':return lifePage()+referencePanel('lifetime',s)+calibrationPanel(s,a)
 case 'Diagnostic lab':return diagnosticPage(a)+calibrationPanel(s,a)
 case 'Condition monitoring':inspect(s,a);return box(asset(id)+' · daily and inspection readings',btn('Inspect','go','Equipment lab')+btn('Export full condition history','historyCSV')+'<p>'+ (a.readingArchive?.count||0)+' archived observations; most recent '+a.readings.length+' displayed. Full exact readings remain available for export.</p>')+cols(...['Temperature °C','Vibration mm/s','Oil contamination ppm','Health %'].map((n,i)=>box(n,chart(a.readings.slice(-24).map((r,j)=>[j+1,r[i+1]]),n,'Reading'))))+box('Sensor history',table('Hour|°C|mm/s|ppm|Health %|dBA|Error %|Leak mL/min|Speed Δ %',a.readings.slice().reverse()))
 case 'Finance':return renderFinance(s,id)+box('Existing reliability upgrade · '+asset(id),'Reduce future wear by 35% for $4,500. '+(a.upgraded?'Installed':btn('Upgrade','upgrade')))
 default:return learning(a)
 }
}
const stageNames=['Fundamentals','Preventive maintenance','Planning','Predictive maintenance','Reliability','Advanced engineering','Leadership']
function learning(a){
 switch(tab){
 case 'Academy':return academyPage(s,lesson,id,{save,render})
 case 'Shift meeting':return renderMeeting(s)
 case 'TPM':case 'Failure analysis':return riskView(s,id,tab)+box(tab==='Shift meeting'?'Shift briefing':tab==='TPM'?'Operator improvement board':'Investigation · '+asset(id),'<p>'+jobs().length+' open jobs · '+s.assets.filter(due).length+' due assets · '+s.stock.filter(q=>q<5).length+' parts below minimum</p>'+pick(id)+' · '+parts[bad(a)]+' has highest wear. Confirm cause with evidence.'+btn('Readings','go','Condition monitoring')+'<p><input id="action" placeholder="Finding and follow-up" maxlength="160"> '+select('owner',s.staff.map(technician))+field('Deadline',s.h+24,0)+field('Funding',0,0)+btn('Assign','task')+'</p>'+table('Asset|Finding / action|Owner|Deadline|Budget|Status',s.tasks.map((t,i)=>[tag(t.id),esc(t.text),s.staff[t.owner].name,date(s,t.deadline),money(t.amount),t.closed?'Closed':btn(t.deadline<s.h?'Overdue · close':'Close','close',i)])))+box('Evidence log',summary())
 case 'FMEA & RCM':return riskView(s,id,tab)+box('Failure Mode and Effects Analysis · '+asset(id),select('failure',parts)+field('Severity',7,1,10)+field('Occurrence',4,1,10)+field('Detection',5,1,10)+btn('Assess','risk')+tip('Risk priority number = S × O × D. Review severe effects independently. Use condition monitoring for detectable wear and interval service for age-related wear. Review hidden protective functions separately.')+table('Asset|Part|S|O|D|RPN|Decision',s.risks.map(r=>[pick(r.i),parts[r.part],...r.x,r.x.reduce((x,y)=>x*y),btn('Review plan','riskPlan',r.i)])))
 case 'Statistics':case 'Experiments':return (tab==='Statistics'?statsWorkbook()+referencePanel('stats',s):experimentalProtocols(s.initial,s,a)+calibrationPanel(s,a))+btn('Analyze censored lifetimes','go','Lifetime data')+box('Weibull age replacement · '+asset(id),'<p>Compare preventive and failure costs including lost contribution. Model assumes independent, as-new renewals. Enter illustrative shape β and scale η or fit the recorded failure intervals.</p>'+field('Shape',3.2)+field('Scale',2500)+field('Preventive',2850)+field('Failure',14500)+field('PlannedHours',2,0,1000)+field('RepairHours',10,0,1000)+field('LossRate',900,0,1000000)+field('AgeLow',24,1,50000)+field('AgeHigh',15000,2,1000000)+btn('Calculate','calc','','primary')+btn('Fit complete intervals','fit')+btn('Fit including open interval','fitCensored')+tip('Observed intervals (h) · '+(a.lives.join(', ')||'No failures yet')+'. Active interval '+a.life+' h is right-censored. Complete-only estimates exclude this interval and may be biased. The simulated wear process includes maintenance effects.')+'<div id="results"></div>')+box('Strategy trial · independent copy',field('Hours',720,1,8760)+btn('Compare policies','compare')+'<p>Compare three policies on identical starting equipment over the selected horizon. For this trial, service is instantaneous, PM costs $2,850 and failures cost $14,500. Campaign funds stay unchanged.</p><div id="comp"></div>')
 default:return ''
 }
}
function calc(fit){
 const lives=s.assets[id].lives.filter(v=>v>0)
 if(fit){
 if(new Set(lives).size<2)return note('Two distinct positive intervals are required.')
 const ln=lives.map(Math.log),max=Math.max(...ln)
 let lo=.01,hi=100
 for(let i=0;i<70;i++){
 const b=(lo+hi)/2,w=ln.map(x=>Math.exp(b*(x-max)))
 if(sum(w.map((v,j)=>v*ln[j]))/sum(w)-mean(ln)>1/b)hi=b;else lo=b
 }
 $('Shape').value=lo;$('Scale').value=Math.exp(max+Math.log(mean(ln.map(x=>Math.exp(lo*(x-max)))))/lo)
 }
 const b=val('Shape'),e=val('Scale'),p=val('Preventive'),f=val('Failure')
 if(![b,e,p,f].every(x=>x>0&&Number.isFinite(x)))return note('Use positive parameters.')
 let optimization
 try{optimization=intervalReport({beta:b,eta:e,pm:p,fail:f,plannedHours:val('PlannedHours'),repairHours:val('RepairHours'),loss:val('LossRate'),lower:val('AgeLow'),upper:val('AgeHigh')})}catch(err){return note(err.message)}
 const data=Array.from({length:40},(_,i)=>renewal(b,e,p,f,(i+1)*e/16))
 const best=data.reduce((a,b)=>a[2]<b[2]?a:b)
 $('results').innerHTML=tip('Lowest tested cost · '+num(best[0])+' h at $'+num(best[2],3)+'/operating h. B10 life '+num(e*(-Math.log(.9))**(1/b))+' h. Check the tested bounds before adopting an interval.')+
 '<p>R(t) = exp[−(t/η)ᵝ]. Cost rate = [CₚR(T) + C𝒻(1 − R(T))] / ∫₀ᵀ R(t) dt.</p>'+cols(chart(data.map(r=>[num(r[0]),r[2]]),'Cost per operating hour ($)','Interval (h)'),chart(data.map(r=>[num(r[0]),100*r[1]]),'Survival (%)','Age (h)'))+table('Interval h|R(T)|Cost / h|Expected uptime h',data.map(r=>[num(r[0]),pct(r[1]),num(r[2],3),num(r[3])]))+optimization+btn('Export optimization PNG','optimizationPNG')
 recordAnalysisEvidence('pm','continuous renewal economics')
}
function download(name,content,type='text/plain'){
 const a=document.createElement('a');a.download='ReliabilityWorks-'+s.h+'-'+name;a.href=URL.createObjectURL(new Blob([content],{type}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
const halt=()=>{clearTimeout(timer);timer=null;$('play').textContent='▶ Run'}
const meetingAudio=createMeetingAudio({state:()=>s,latest:latestMeeting,pauseClock:halt,isMeeting:()=>tab==='Shift meeting'})

function run(hours){
 meetingAudio.stop('Simulation resumed.');halt();lastRunPause=''
 const timed=hours===Infinity
 for(const plant of allSites())clockControl(plant).lastRunStart=plant.h
 remaining=timed?Infinity:Math.max(1,Math.round(hours*60))
 function tick(){
  const speed=val('speed'),batch=timed?(speed===0?1:Math.max(1,speed)*60):48*60
  const requested=Math.min(remaining,batch),advanced=advanceClock(requested)
  remaining-=advanced
  if(lastRunPause||remaining<=0||advanced===0){
   halt();for(const plant of allSites())dailySnapshot(plant,lastRunPause?'Interrupted run':'Completed run')
   note(lastRunPause?'Paused for review · '+lastRunPause:'Period complete · Automatic report recorded.')
  }else timer=setTimeout(tick,timed?(speed===0?60000:1000):20)
  render()
 }
 $('play').textContent='Running'
 if(!timed&&remaining<60)tick()
 else timer=setTimeout(tick,timed?(val('speed')?1000:60000):0)
}
$('play').onclick=()=>run(Infinity)
$('pause').onclick=()=>{halt();for(const plant of allSites())dailySnapshot(plant,'Manual pause');save();note('Paused at '+date(s)+' · Report recorded')}
$('advance').onclick=()=>run(calendarDuration(s,$('span').value))
$('span').innerHTML=[1,8,24,168,'month','quarter','year','five','ten',0.25,1/60].map((h,i)=>'<option value="'+h+'">'+['Hour','Shift · 8 h','Day','Week','Calendar month','Calendar quarter','Calendar year','5 calendar years','10 calendar years','15 minutes','1 minute'][i]+'</option>').join('')
$('interrupt').onchange=()=>{s.pause=$('interrupt').checked;save()}
$('view').onclick=()=>{view=view===1?0:1;render()}
$('zoom').onclick=()=>{view=view===2?0:2;render()}
document.querySelector('nav').innerHTML=Object.entries(groups).map(([g,n])=>'<small>'+g+'</small>'+n.map(t=>btn(t,'go',t)).join('')).join('')
document.addEventListener('focusin',e=>{if(e.target.closest('#page')&&timer){halt();if(!e.target.closest('[data-meeting-audio]'))note('Clock paused for editing.')}})
document.addEventListener('pointerdown',e=>{if(tab==='Shift meeting'&&e.target.closest('[data-meeting-audio]')&&timer){halt()}},true)
document.addEventListener('input',e=>{if(e.target.id==='rwMeetingVolume')meetingAudio.changeVolume(e.target.value)})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&meetingAudio.active)meetingAudio.stop('Meeting audio stopped because the page was hidden.')})
window.addEventListener('pagehide',()=>meetingAudio.stop('',false,true))
document.addEventListener('click',e=>{
 const audioButton=e.target.closest('[data-meeting-audio]');if(audioButton){if(!audioButton.disabled)meetingAudio.action(audioButton.dataset.meetingAudio,audioButton);return}
 const b=e.target.closest('[data-a]');if(!b)return
 const {a,v}=b.dataset,i=+v
 meetingAudio.stop('',false,true);halt();note('')
 const unit=s.assets[id]
 if(a.startsWith('rwRef')||a.startsWith('rwCal')){const result=referenceAction(a,s,unit);if(result.handled){if(result.save)save();return}}
 if(a.startsWith('mg')){managementUI.handle(a,v);return}
 if(ensureManagement(rootCampaign).mode==='career'){
  const raw={coreWhApprovePurchase:[s.warehouse?.purchaseRequests?.find(x=>x.id===i)?.amount??0,5],coreWhCoreRebuild:[Number($('whRepairCost')?.value||0),5],entAdvancedOperatingFunding:[Number($('entOperatingFunding')?.value||0),10],upgrade:[4500,9],approve:[s.requests?.[i-1]?.amount??s.requests?.[i-1]?.cost??0,5],hire:[1500+(Number($('newSkill')?.value||0)+1)*500,5],task:[Number($('Funding')?.value||0),3],shutdown:[0,5],entCapital:[investments[i]?.assetType==='replace'?assetMaster(s,unit).replacement:investments[i]?.capital??0,9],entExpense:[Number($('entExpense')?.value||0),5],entRenewBudget:[Number($('entRenewal')?.value||0),10],entSupportHire:[8000,7],entMeetingAction:[Number($('entFunding')?.value||0),3]}[a]
  const o=a==='work'?s.orders[i-1]:null
  const rule=raw||(o?.state===1&&$('ok'+i)?.checked?[o.estimatedCost??0,5]:null)
  if(rule){const guard=authorize(rootCampaign,a+'-'+(Number.isFinite(i)?i:v)+'-'+id+'-site'+activeSite,rule[0],rule[1]);if(!guard.ok){if(activeSite)selectSite(0);tab='Career';render();return note(guard.reason)}}
 }
 if(handleWarehouse(s,a,v,{state:()=>s,render,note,download}))return
 if(handleRiskAction({s,i:id,select:j=>{id=j},render,note},a,v))return
 if(a.startsWith('ent')){const r=enterpriseAction(s,a,v,id,sku,person);if(r.handled){if(r.selectSku!=null)sku=r.selectSku;note(r.message);render();return}}
 switch(a){
 case 'go':tab=v;if(tab==='Asset register')coreNewAsset=false;if(tab==='Planner')origin=Math.floor(s.h/windows[windowType])*windows[windowType];break
 case 'asset':case 'focus':case 'riskPlan':id=i;tab=a==='asset'?'Equipment lab':a==='focus'?'Plant overview':'PM plans';break
 case 'pick':id=val('equipment');break
 case 'request':if(!request(s,i))return note('Select an active asset.');tab='Work orders';break
 case 'coreAssetNew':coreNewAsset=true;break
 case 'coreAssetSelect':if(!s.assets[i])return;id=i;coreNewAsset=false;break
 case 'coreAssetFilter':coreAssetFilters={search:$('rwAssetSearch').value.trim(),filterLine:val('rwAssetLine'),filterDepartment:$('rwAssetDepartment').value,filterStatus:$('rwAssetStatus').value};break
 case 'coreAssetSave':{
  const err=saveMaster(s,id,readMaster(),{register:v==='new'})
  if(err)return note(err)
  if(v==='new')id=s.assets.length-1
  coreNewAsset=false;log(s,tag(id)+' asset master registered / revised');note('Asset master saved.');break
 }
 case 'coreAssetRetire':{
  if(!confirm('Retire this asset? Historical records are retained.'))return
  const err=retireMaster(s,s.assets[i]);if(err)return note(err)
  log(s,tag(i)+' retired');note('Asset retired.');break
 }
 case 'coreAssetDispose':{
  if(!confirm('Record simulated disposal? This preserves the retired asset history.'))return
  const err=retireMaster(s,s.assets[i],true,val('rwSalvage'));if(err)return note(err)
  log(s,tag(i)+' disposal recorded');note('Disposal recorded.');break
 }
 case 'coreOemTemplate':case 'coreCalTemplate':return download(a==='coreOemTemplate'?'oem-template.json':'calibration-template.json',JSON.stringify(a==='coreOemTemplate'?oemTemplate(s,unit):calibrationTemplate(s),null,2),'application/json')
 case 'coreOemImport':case 'coreCalImport':{
  const file=$(a==='coreOemImport'?'rwOemFile':'rwCalibrationFile')?.files?.[0],campaign=s,target=unit
  if(!file||file.size>65536)return note('Select a JSON reference file of at most 64 KiB.')
  file.text().then(async text=>{
   let digest=''
   if(globalThis.crypto?.subtle)try{digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),x=>x.toString(16).padStart(2,'0')).join('')}catch{}
   if(s!==campaign)return
   const result=a==='coreOemImport'?importOEM(s,target,text,{fileName:file.name,sha256:digest}):importCalibration(s,target,text,{fileName:file.name,sha256:digest})
   if(!result)log(s,tag(target.i)+' user reference data imported and schema validated')
   note(result||'Reference imported; review before applying.');render()
  }).catch(()=>note('Cannot read the reference file.'))
  return
 }
 case 'coreOemApprove':{
  if(!confirm('Apply or withdraw this user-supplied OEM record in the training simulation? Authenticity and applicability must be reviewed by the user.'))return
  const err=activateOEM(s,unit,i);if(err)return note(err);log(s,tag(id)+' OEM training applicability revised');note('Training inspection source updated.');break
 }
 case 'coreOemPlan':{
  if(!confirm('Adopt the approved documented maintenance recommendation into the simulated plan?'))return
  const err=adoptOEMService(s,unit,i);if(err)return note(err);log(s,tag(id)+' documented PM recommendation adopted');note('Approved training recommendation adopted.');break
 }
 case 'coreCalApprove':{
  const err=activateCalibration(s,unit,i);if(err)return note(err);log(s,tag(id)+' instrument correction selection updated');note('Training reference correction selection updated.');break
 }
 case 'coreDocAdd':case 'coreDocDownload':case 'coreDocArchive':{
  const [kind,index,docid]=v.split('-'),record=kind==='asset'?s.assets[+index]:s.orders[+index-1],doc=record?.documents?.find(d=>d.id===+docid)
  if(!record)return note('Document record not found.')
  if(a==='coreDocDownload'){if(!doc)return note('Document not found.');return download(doc.name,doc.text,'text/plain')}
  if(a==='coreDocArchive'){
   if(!confirm('Archive this training document? The historical content is retained.'))return
   const err=archiveTrainingDocument(record,+docid);if(err)return note(err);note('Document archived.');break
  }
  const file=$('rwDoc-'+kind+'-'+index)?.files?.[0],campaign=s
  if(!file||file.size>32768)return note('Select a text training document of at most 32 KiB.')
  file.text().then(text=>{if(s!==campaign)return;const err=attachTrainingDocument(s,record,{name:file.name,text});note(err||'Document attached to current campaign.');render()}).catch(()=>note('Cannot read this document.'))
  return
 }
 case 'coreEditRequest':coreEditRequest=i;break
 case 'coreCancelEdit':coreEditRequest=0;break
 case 'coreSubmitRequest':{
  const details=readRequest(),a=s.assets[details.asset],old=open(s,details.asset)
  if(!a||!operational(a)||i&&old?.id!==i)return note('Choose the same active work request and equipment.')
  if(old&&old.state!==0)return note('Existing work is planned. Reopen a completed record or revise after it is released.')
  // Validate on an isolated draft before creating a persistent work order.
  const candidate=old?structuredClone(old):{i:details.asset,state:0,kind:a.stop?'Repair':'PM'}
  if(serviceCatalog[details.serviceType]?.materials&&!details.materials.some(m=>m.part===details.part&&m.qty>=1))return note('Include the selected component in the required material list.')
  const err=editWork(s,candidate,details);if(err)return note(err)
  const o=old||request(s,details.asset)
  Object.assign(o,candidate,{id:o.id,at:o.at,i:o.i,initialHealth:o.initialHealth})
  coreEditRequest=0;log(s,'WO '+o.id+' submitted for separate request approval');note('Work request awaiting planner review.');break
 }
 case 'coreRequestReview':case 'coreRequestReject':{
 const o=s.orders[i-1],err=reviewRequest(s,o,a==='coreRequestReview')
  if(err)return note(err)
  log(s,'WO '+i+' '+o.approval.toLowerCase());note('Request decision recorded.');break
 }
 case 'coreReopen':{
  const previous=s.orders[i-1]
  if(!previous||previous.state!==5||open(s,previous.i)||!operational(s.assets[previous.i]))return note('Close existing work and choose an active asset.')
  const o=request(s,previous.i);o.followUp=previous.id;o.documented=true;o.approval='Pending';o.requestedBy='Maintenance planner';o.scope='Follow-up to WO '+previous.id+(previous.scope?' · '+previous.scope:'')
  o.priority=previous.priority;o.serviceType=previous.serviceType||'replace';o.materials=requiredMaterials(previous);o.failureCode=previous.failureCode||'Unknown';o.causeCode='Unverified';o.remedyCode=previous.remedyCode||'Replace';o.documentRef=previous.documentRef||'';coreEditRequest=o.id;tab='Work orders';log(s,'WO '+o.id+' reopened as follow-up to '+previous.id);note('Review the new follow-up request.');break
 }
 case 'coreLevelPreview':case 'coreLevelApply':case 'coreEmergencyPreview':case 'coreEmergencyApply':{
  const from=val('rwLevelStart'),horizon=val('rwLevelHours'),apply=a.endsWith('Apply'),emergency=a.startsWith('coreEmergency'),strictWindows=$('rwStrictWindows').checked,allowFrozen=emergency&&$('rwAllowFrozen').checked,includeAuthorized=emergency&&$('rwAllowAuthorized').checked
  if(apply&&!confirm(emergency?'Apply the emergency replan? Released and changed work will require fresh authorization; approved exceptions are recorded.':'Apply feasible schedule assignments to the pending orders? Frozen weeks remain unchanged.'))return
  const opts={apply,strictWindows,allowFrozen,includeAuthorized}
  const result=emergency?emergencyReplan(s,from,horizon,opts):optimizeSchedule(s,from,horizon,opts)
  if(result.error)return note(result.error)
  if(apply){log(s,result.scheduled.length+' orders resource leveled'+(emergency?' · emergency replan':''));render()}
  const q=result.metrics
  $('rwLevelResults').innerHTML=tip(esc(result.solver)+' · '+result.scheduled.length+' feasible · '+result.unplanned.length+' unplanned. Objective '+num(q.objective,2)+' points · lower bound '+num(result.lowerBound,2)+' · gap upper bound '+num(result.gap,2)+'%. '+(result.exact?'Global optimum proven for this modeled instance.':'Not proven globally optimal.'))+
  table('Planning metric|Result',[['Estimated cost',money(q.cost)],['Weighted late hours',num(q.weightedTardiness)],['Weighted wait hours',num(q.weightedWait)],['Lost scheduled production line-hours',num(q.lostLineHours)],['Unscheduled penalty',num(q.unscheduledPenalty)],['Search nodes / evaluations',result.visits+' / '+result.evaluations]])+
  table('WO|Start|Finish|Crew|Estimated cost',result.scheduled.map(o=>[o.id,date(s,o.when),date(s,o.when+o.duration),[o.tech,...o.helpers].map(j=>esc(s.staff[j].name)).join(' / '),money(o.cost)]))+table('Unplanned WO|Reason',result.unplanned.map(o=>[o.id,esc(o.reason)]))+(result.changes.length?table('Released WO|Previous start|Proposed start|Authorization',result.changes.map(o=>[o.id,date(s,o.oldStart),o.newStart==null?'Deferred / awaiting planning':date(s,o.newStart),'Re-review required'])):'')
  save();return
 }
 case 'coreCPM':try{
  const r=criticalPath(jobs());$('rwLevelResults').innerHTML=tip('Dependency-only minimum duration: '+r.finish+' h. Resource leveling and windows can extend this.')+table('WO|Early start|Early finish|Late start|Late finish|Slack|Critical?',r.rows.map(x=>[x.id,x.es,x.ef,x.ls,x.lf,x.slack,x.slack===0?'Yes':'No']));return
 }catch(error){return note(error.message)}

 case 'inspectAsset':id=i;tab='Inspections';break
 case 'template':
 checks.forEach((_,j)=>$('task'+j).checked=templates[assetType(s.assets[id])].includes(j))
 $('basis').value=1;$('basis').dispatchEvent(new Event('change',{bubbles:true}));$('Every').value=handbook[assetType(s.assets[id])][3];resources();return
 case 'runPM':return runPM()
 case 'trialCSV':return download('trials.csv',['Interval (h),Trial,Total cost ($)',...trials.flatMap(r=>r.samples.map((x,j)=>[Number.isFinite(r.interval)?r.interval:'Run to failure',j+1,x].join(',')))].join('\n'),'text/csv')
 case 'adopt':
 if(!trials.some(r=>r.interval===i))return
 unit.policy=0;unit.interval=i;log(s,tag(id)+' adopted interval '+i+' h');tab='PM plans';note('Plan updated. Review existing work orders separately.');break
 case 'schedule':{
  const message=schedule(s,id,val('basis'),val('Every'),val('OperatingLimit'),val('Grace'),checks.map((_,j)=>j).filter(j=>$('task'+j).checked),val('inspector'))
  if(message)return note(message)
  note('Recurring schedule saved for '+asset(id));break
 }
 case 'retire':if(unit.plan?.trigger==null&&confirm('Retire this schedule and keep its inspection history?'))delete unit.plan;break
 case 'reassign':unit.plan.owner=val('inspector');log(s,tag(id)+' inspector reassigned');break
 case 'submitCheck':{
  if(unit.plan.owner!==val('inspector'))return note('Confirm the new inspector with Reassign before submitting.')
  const message=complete(s,id,unit.plan.items.map(j=>val('decision'+j)),$('memo').value)
  if(message)return note(message)
  const o=s.inspections.at(-1).wo
  note(o?'Defects linked to WO '+o+'. Review the scope before service.':'Inspection passed. Next interval started.')
  if(o)tab='Work orders'
  break
 }
 case 'checksCSV':return download('inspections.csv',['Asset,Triggered,Deadline,Completed,Inspector,Task,Raw,Value,Unit,Limit,Direction,Source,Calibration,Result,WO,Timely',...audit(s).records.flatMap(r=>r.items.map(j=>{const e=r.limitEvidence?.find(x=>x.j===j);return [tag(r.i),date(s,r.trigger),date(s,r.deadline),date(s,r.at),s.staff[r.owner].name,checks[j][0],r.rawValues?.[j+1]??r.values[j+1],r.values[j+1],checks[j][1],e?.limit??checks[j][2],e?.direction??(checks[j][3]==='above'?'min':'max'),e?.source??'Trainer limit',e?.calibration??'',r.defects.includes(j)?'Fail':'Pass',r.wo||'',r.at<=r.deadline].map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')}))].join('\n'),'text/csv')
 case 'forecastCSV':{
 const start=origin??week(s.h)
 return download('capacity.csv',['From,Until,Available hours,Assigned hours,Extra hours,Lost capacity t',...forecast(s,start,start+windows[windowType]).map(r=>[date(s,r.start),date(s,r.end),r.net,r.demand,r.shortfall,r.lost].join(','))].join('\n'),'text/csv')
 }
 case 'editSlot':if(s.orders[i-1].state>2)return note('Only pending work can be rescheduled.');chosen=i;break
 case 'book':case 'checkSlot':return previewSlot(a==='book')
 case 'prevWindow':origin=Math.max(0,(origin??week(s.h))-windows[windowType]);break
 case 'nextWindow':origin=(origin??week(s.h))+windows[windowType];break
 case 'thisWindow':origin=Math.floor(s.h/windows[windowType])*windows[windowType];break
 case 'freeze':note(freeze(s,i)||'Weekly baseline saved.');break
 case 'window':{
 const line=val('WindowLine'),from=val('FromHour'),to=val('ToHour')
 if(![line,from,to].every(Number.isInteger)||line<1||line>10||from<s.h||to<=from||to>10000000)return note('Select a valid line and future window.')
 const list=s.windows??=[]
 list.push({id:list.length+1,line,from,to});break
 }
 case 'capacity':{
 const shift=val('ShiftHours'),days=val('DaysPerWeek'),utilization=val('ProductivePercent')
 if(![shift,days,utilization].every(Number.isInteger)||shift<1||shift>24||days<1||days>7||utilization<1||utilization>100)return note('Use 1–24 shift hours, 1–7 days and 1–100% productivity.')
 s.capacity={shift,days,utilization};break
 }
 case 'work':{
 const o=s.orders[i-1]
  if(o.state===4&&o.documented)o.completionReport=$('rwCompletion'+i)?.value.trim().slice(0,500)||o.completionReport||''
 const reason=action(s,o,+$('tech'+i)?.value,+$('Hour'+i)?.value,$('ok'+i)?.checked)
 if(!reason)o.manual=true
 note(reason);break
 }
 case 'load':if(val('Load')>=60&&val('Load')<=100)s.load=val('Load');else note('Choose 60 to 100%.');break
 case 'auto':s.auto=!s.auto;break
 case 'allPM':s.assets.filter(a=>!a.stop&&due(a)).forEach(a=>request(s,a.i));tab='Work orders';break
 case 'shutdown':if(!Number.isInteger(val('Line'))||val('Line')<1||val('Line')>10)return note('Choose line 1–10.')
 s.assets.filter(a=>operational(a)&&assetLine(a)===val('Line')).forEach(a=>request(s,a.i));tab='Work orders';break
 case 'pm':case 'fleet':{
 const policy=val('policy'),interval=val('Interval'),basis=val('rwServiceBasis'),threshold=val('rwHealthThreshold'),lead=val('rwLead'),service=$('rwPlanService').value
 if(!$('rwPlanApproval').checked)return note('Confirm planner review before approval.')
 const assets=s.assets.filter(t=>operational(t)&&(a==='pm'?id===t.i:assetType(t)===assetType(unit)))
 const config={policy,interval,basis,threshold,lead,service,operatingLimit:val('rwOperatingLimit'),owner:val('rwPlanOwner'),tool:val('rwPlanTool')}
 for(const t of assets){const err=configureStrategy(s,structuredClone(t),config);if(err)return note(tag(t.i)+' · '+err)}
 for(const t of assets)configureStrategy(s,t,config)
 log(s,asset(id)+' approved strategy revision · '+strategies[policy]);note(assets.length+' maintenance plan(s) saved.');break
 }
 case 'staffMember':person=i;break
 case 'crew':{
 const value={shift:val('shift'),away:val('LeaveHours'),overtime:[8,24,48,168][val('OT')],qualify:val('cert')}[v]
 const message=personnel(s,person,v,value)
 if(message)return note(message)
 log(s,s.staff[person].name+' · '+v);note('Staff record updated.');break
 }
 case 'successor':{
 const j=val('successor'),candidate=s.staff[j],t=s.staff[person]
 if(j===person||candidate.contractEnd!=null||!skilled(candidate,t.trade))return note('Select another qualified employee.')
 t.successor=j;log(s,candidate.name+' assigned as backup to '+t.name);break
 }
 case 'hire':{
 const reason=recruit(s,val('newTrade'),val('newSkill')+1,val('newShift'),val('ContractDays'))
 if(reason)return note(reason)
 person=s.staff.length-1;log(s,s.staff[person].name+' joined the crew');note('Added '+s.staff[person].name);break
 }
 case 'sku':sku=i;break
 case 'stockPolicy':note(configureStock(s,sku,{min:val('Min'),max:val('Max'),lead:val('LeadDays'),safety:val('Safety'),annual:val('DemandPerYear'),fee:val('OrderFee'),holding:val('HoldingPercent'),type:val('spareClass')})||'Stock policy saved.');break
 case 'countStock':note(reconcile(s,sku,val('Count'))||'Cycle count recorded.');break
 case 'reserve':note(reserve(s,s.orders[i-1])||'Reservation updated.');break
 case 'rebuild':note(refurbish(s,sku)||'Rebuild booked.');break
 case 'historyCSV':return download('condition-history.csv',['Hour,Temperature C,Vibration mm/s,Oil ppm,Health %,Noise dBA,Error %,Leak mL/min,Speed delta %,Lubrication %,Mounting mm,Electrical ripple,Cooling temperature',...allReadings(unit).map(r=>r.join(','))].join('\n'),'text/csv')
 case 'movesCSV':return download('moves.csv',['Date,Part,Change,Balance,Reason',...(s.moves||[]).map(([h,i,d,b,r])=>[date(s,h),parts[i],d,b,r].join(','))].join('\n'),'text/csv')
 case 'method':{
 const row=[[120,90,32],[72,85,18],[168,92,45],[24,70,8]][val('method')]
 ;['PFhours','Sensitivity','CheckCost'].forEach((k,j)=>$(k).value=row[j]);$('pfResults').textContent='';return
 }
 case 'pfUseCalibration':{const r=(s.calibrationRecords||[]).find(x=>x.id===val('pfCalProfile')&&x.asset===id&&x.kind==='detection');if(!r)return note('Select a saved compatible detection calibration.');const d=r.result,spread=100*Math.sqrt(3)*d.sdPF/d.meanPF;if(!(d.meanPF>0&&d.meanPF<=2000&&spread<=90)){ $('pfCalibrationNote').textContent='Recorded spread or mean exceeds the teaching uniform model limits; revise the P–F model instead of clipping evidence.';return} $('PFhours').value=d.meanPF;$('Variation').value=spread;$('Sensitivity').value=d.sensitivity*100;$('FalseAlarm').value=d.falseAlarm*100;$('pfCalibrationNote').textContent='Calibrated assumptions from record #'+r.id+': sample mean P–F, uniform approximation matching sample SD, sensitivity and false alarm rate. Check confidence bounds in calibration record. No live policy changed.';return}
 case 'pfRun':return runPF()
 case 'pfCombined':{try{let methods=[[90,3,32],[85,2,18],[92,4,45],[70,5,8]].map((r,j)=>({interval:val('MultiInterval'+j),sensitivity:r[0],falseAlarm:r[1],check:r[2],enabled:$('multiMethod'+j).checked})).filter(m=>m.enabled);let r=combinedDetectionStudy({pf:val('PFhours'),spread:val('Variation'),lead:val('LeadHours'),repair:val('PlannedCost'),failure:val('BreakdownCost'),seed:s.initial,methods});$('multiResult').innerHTML=table('Episodes|Detected|Timely|Late|Missed|False alarms|Mean lead h|Cost per episode',[[r.runs,pct(r.detected/r.runs),pct(r.timely/r.runs),r.late,r.missed,r.alarms,num(r.margin),money(r.cost)]])+tip('Check whether the improved timely detection justifies inspection demand. Review the labor and inventory constraints before drafting a plan.');recordAnalysisEvidence('pf','combined-technology detection study')}catch(err){$('multiResult').textContent=err.message}return}
 case 'pfTrend':{try{let rows=unit.readings.slice(-24).map(r=>[r[0],r[4]]);const t=remainingLifeTrend(rows);$('pfTrendResult').innerHTML=table('Readings|Slope %/h|95% slope CI|R²|Fitted health|Estimated h to 20%|Approx. 95% mean-crossing CI',[[t.n,num(t.slope,5),t.slopeCI.map(v=>num(v,5)).join(' – '),num(t.r2,3),num(t.health),t.estimate==null?'Not estimated':num(t.estimate,1),t.interval?.map(v=>num(v,1)).join(' – ')??'Unavailable']])+tip(t.warning+' Use one stable degradation episode; repairs, operating changes and nonlinear wear invalidate extrapolation.');recordAnalysisEvidence('pf','exploratory remaining-life trend')}catch(e){$('pfTrendResult').textContent=e.message}return}
 case 'pfDownload':return download('PF.csv',['Interval h,Scenarios,Detected,Timely,Late,Missed,False alarms,Checks,Mean lead h,Mean cost',...pfRows.map(r=>Object.values(r).join(','))].join('\n'),'text/csv')
 case 'draftPF':
 if(unit.plan?.trigger!=null)return note('Close the pending checklist before changing its interval.')
 tab='Inspections';render();$('basis').value=0;$('basis').dispatchEvent(new Event('change',{bubbles:true}));$('Every').value=i
 $('task'+[1,0,2,3][pfMethod]).checked=true;resources();note('Review the proposed interval and checks. Save to apply.');return
 case 'lifeOne':return importLife([unit])
 case 'lifeFleet':return importLife(s.assets.filter(a=>a.i%10===id%10))
 case 'lifeExample':$('lifeData').value='200 1\n350 0\n410 1\n410 0\n525 1\n640 1\n748 0\n821 1\n900 0\n1050 1';return analyzeLife()
 case 'lifeCalc':return analyzeLife()
 case 'lifeFitCSV':{analyzeLife();if(!lifeRows.length)return note('Analyze a valid lifetime worksheet first.');const h=val('MissionHours');return download('fitted-lifetime-report.csv',lifetimeReportCSV(fitLife(lifeRows),lifeRows,km(lifeRows),h),'text/csv')}
 case 'lifeCSV':analyzeLife();if(lifeRows.length)return download('life.csv',['Hours,Event',...lifeRows.map(r=>r.join(','))].join('\n'),'text/csv');return
 case 'thermalScan':return thermal(unit)
 case 'oilSample':{const d=instrumentsFor(s,unit),factor=[1,1.4,.75][val('oilLocation')],count=Math.round(d[15][2]*factor);$('ViscosityChange').value=d[8][2].toFixed(2);$('Moisture').value=Math.round(d[9][2]*factor);$('Particles4').value=count;$('Particles6').value=Math.round(count/3);$('Particles14').value=Math.round(count/20);$('oilResults').textContent='Simulated sample collected. Interpret it before deciding.';return}
 case 'oilInterpret':{try{const r=oilReview(unit.wear[0],28+1.65*unit.wear[0],val('ViscosityChange'),val('Moisture'),val('Particles4'),val('Particles6'),val('Particles14'));$('oilResults').innerHTML=tip('ISO 4406-style cleanliness classification: '+esc(r.iso))+table('Finding|Interpretation',r.flags.map((v,j)=>[j+1,esc(v)]))+'<p>'+esc(r.advice)+'</p>'}catch(e){$('oilResults').textContent=e.message}return}
 case 'instrumentMeasure':{try{const r=assessInstrument({catalog:instrumentsFor(s,unit),assetType:unit.master?.type??unit.i%10,index:val('instrumentPick'),location:val('instrumentLocation'),referenceError:val('ReferenceError'),sigmaCalibration:val('CalibrationUncertainty'),sigmaRepeatability:val('RepeatabilityUncertainty'),resolution:val('InstrumentResolution')});$('instrumentResult').innerHTML=table('Instrument|Measurement point|Reference|Observed with error|Teaching limit|Review',[[r.instrument,esc(r.loc),num(r.target,3)+' '+r.unit,num(r.reading,3)+' '+r.unit,r.limit==null?'Reference':num(r.limit,3),esc(r.review)]])+table('Raw modeled quantity|Value|Unit',r.raw.map(([n,v,u])=>[n,num(v,6),u]))+table('Asset training profile|Standard uncertainty|Expanded uncertainty (k=2)|Measurement range',[[r.asset,num(r.standard,4),num(r.expanded,4),num(r.low,4)+' – '+num(r.high,4)+' '+r.unit]])+tip(esc(r.method)+' Measurement threshold and uncertainty are illustrative for the selected equipment; no field certification.');if(r.valid&&val('instrumentPick')===2){const mc=motorCurrentSignature({driveWear:unit.wear[1],meanCurrent:r.raw[3][1]});$('instrumentResult').innerHTML+='<h4>Motor current signature · synthetic induction motor</h4><p>60 Hz supply, 2.5% assumed slip, resolution '+num(mc.df)+' Hz. Sidebands at supply × (1 ± 2 × slip); Hann window with coherent-gain correction. Energy near predicted sidebands is a teaching example, not a confirmed rotor fault.</p>'+table('Expected Hz|Nearest bin Hz|Peak current A',mc.peaks.map(row=>row.map(v=>num(v,3))))+plotSignal(mc.spectrum.slice(0,161),80,'Frequency (Hz)','Motor current spectrum · peak A')}if(r.valid)recordAnalysisEvidence('diagnostics',r.instrument+' measurement',{instrument:r.instrument})}catch(e){$('instrumentResult').textContent=e.message}return}
 case 'statLoad':return statLoad()
 case 'statRun':if(statRun(fitLife,s.initial)){const method=$('statMethod').selectedOptions[0].textContent,rows=$('statData').value.trim().split(/\r?\n/).filter(x=>x.trim());const nums=rows.flatMap(x=>x.trim().split(/[,;\s]+/).map(Number));recordAnalysisEvidence('statistics',method,{rowCount:rows.length,...(/block diagram|RBD/i.test(method)&&nums.length<=20&&nums.every(Number.isFinite)?{values:nums}:{})})}return
 case 'statCSV':return download('statistical-data.csv',statisticalCSV(),'text/csv')
 case 'statPNG':graphPNG('statReport').catch(e=>note(e.message));return
 case 'expLoad':return expLoad(s,unit)
 case 'expLink':return expLink(s,unit,true)
 case 'expOpen':return expOpen(s,unit)
 case 'expScore':if(scoreExperiment(s,unit))save();else note('Choose a conclusion after running the experiment.');return
 case 'expRecordCSV':{const csv=experimentReportCSV(s,unit);return csv?download('saved-experiment-report.csv',csv,'text/csv'):note('Select a saved record.')}
 case 'expAdopt':{const approved=$('expApproval')?.checked===true;if(!approved)return note('Approve the exact setting before applying.');const error=adoptExperiment(s,unit,i,approved,{schedule,log,configureStrategy:typeof configureStrategy==='function'?configureStrategy:undefined});if(error)return note(error);save();note('Approved experiment setting saved. Review the work order/PM plan as applicable.');expOpen(s,unit);return}
 case 'expRun':if(expRun(false,s,unit))recordAnalysisEvidence('experiment',$('expProtocol').selectedOptions[0].textContent);return
 case 'expConfirm':if(expRun(true,s,unit))recordAnalysisEvidence('experiment',$('expProtocol').selectedOptions[0].textContent+' · confirmation');return
 case 'expCSV':{let csv=expCSV();return csv?download('experiment.csv',csv,'text/csv'):note('Run an experiment first.')}
 case 'expPNG':graphPNG('expReport').catch(e=>note(e.message));return
 case 'lifePNG':graphPNG('lifeReport').catch(e=>note(e.message));return
 case 'optimizationPNG':graphPNG('results').catch(e=>note(e.message));return
 case 'capture':capture();if(signalData)recordAnalysisEvidence('diagnostics','vibration capture',{rpm:signalData.rpm});return
 case 'survey':{
 if(!recordConditionSurvey(s,unit))return note('A survey is already recorded for this hour.')
 log(s,tag(id)+' condition survey recorded');break
 }
 case 'surveyCSV':return download('survey.csv',['Asset,Hour,Instrument,Reading,Value,Unit,Limit',...instrumentsFor(s,unit).map(r=>[tag(id),s.h,...r].join(','))].join('\n'),'text/csv')
 case 'signalCSV':if(!signalData)return note('Capture a valid signal first.');return download('signal.csv',['rpm,Time s,Signal '+signalData.units+',Frequency Hz,Peak amplitude',...signalData.y.map((y,j)=>[signalData.rpm,j/signalData.fs,y,j<signalData.spec.length?j*signalData.df:'',signalData.spec[j]??''].join(','))].join('\n'),'text/csv')
 case 'blind':hiddenSignal=true;defect=Math.floor(Math.random()*faults.length);series=[];$('signal').hidden=true;$('diagnosis').textContent='Change speed or channel and capture again before diagnosing.';return capture()
 case 'diagnose':$('diagnosis').textContent=(val('guess')===defect?'Correct · ':'Recheck the spectrum · ')+faults[defect];hiddenSignal=false;$('signal').hidden=false;$('signal').value=defect;return
 case 'quotes':return quotation()
 case 'requisition':sku=val('part');note(requisition(s,sku,val('Quantity'),i)||'Requisition awaiting approval.');break
 case 'approve':case 'decline':note(decide(s,s.requests[i-1],a==='approve')||'Decision recorded.');break
 case 'releaseLot':note(release(s,s.deliveries[i])||'Inspection recorded. Passing units released.');break
 case 'warranty':note(warranty(s,i)||'Warranty replacement due in 24 hours.');break
 case 'claimLot':note(claim(s,s.deliveries[i])||'Replacement shipment booked.');break
 case 'qualifyVendor':{const decision=s.suspended?.[i]?'Reinstate':'Suspend';const error=reviewSupplier(s,i,decision,'Qualification control decision from purchasing screen');if(error)return note(error);note('Supplier qualification review recorded.');break}
 case 'upgrade':if(unit.upgraded)return note('Already installed.');if(sum(s.cost)+4500>s.budget)return note('Insufficient maintenance funds.');unit.upgraded=true;s.cost[3]+=4500;break
 case 'npv':{
 const n=val('Years'),r=val('Rate')/100
 if(!(n>0&&n<=100&&r>=0))return note('Check inputs.')
 $('npv').textContent='Net present value '+money(val('AnnualSavings')*(r?(1-(1+r)**-n)/r:n)-val('Capital'));return
 }
 case 'task':if(!$('action').value.trim()||val('Funding')<0||val('Deadline')<s.h)return note('Enter a finding, a future deadline and nonnegative funding.')
 s.tasks.push({id,text:$('action').value,owner:val('owner'),deadline:val('Deadline'),amount:val('Funding')});break
 case 'close':s.tasks[i].closed=true;break
 case 'risk':{
 const x=['Severity','Occurrence','Detection'].map(val)
 if(!x.every(n=>Number.isInteger(n)&&n>=1&&n<=10))return note('Ratings run from 1 to 10.')
 s.risks.push({i:id,part:val('failure'),x});break
 }
 case 'lesson':lesson=val('lesson');break
 case 'academySelect':if(Number.isInteger(i)&&i>=0&&i<lessons.length)lesson=i;break
 case 'next':lesson=(lesson+1)%lessons.length;break
 case 'answer':{
 const result=markNumeric(s,lesson,$('Answer').value)
 if(!result.valid){$('feedback').textContent='Enter a finite numerical answer.';return}
 note(result.passed?'Correct · lesson passed.':'Review the method · '+lessons[lesson][3]);save();break
 }
 case 'academyAssess':{
 const checked=document.querySelector('input[name="academyKnowledge"]:checked')
 if(!checked)return note('Select one decision before assessing.')
 markConcept(s,lesson,checked.value);note('Decision assessment recorded.');save();break
 }
 case 'academyCapture':captureAcademy(s,lesson,id,$('academyEvidence').value);note('Campaign evidence captured for this module.');save();break
 case 'fault':case 'shortage':id=val('equipment');if(a==='fault')fault(s,s.assets[id]);else note(reconcile(s,bad(s.assets[id]),0,'Instructor adjustment'));tab='Plant overview';break
 case 'new':if(!$('start').value||val('Budget')<=0||!confirm('Replace this local campaign? Download a backup first to keep it.'))return
 confirmNew();rootCampaign=s=create($('start').value,val('Seed'));activeSite=0;s.budget=val('Budget');id=3;tab='Plant overview';break
 case 'backup':return download('campaign.json',JSON.stringify(rootCampaign),'application/json')
 case 'print':return window.print()
 case 'word':return download('report.doc','<meta charset="utf-8"><h1>ReliabilityWorks</h1>'+report().replace(/<button.*?<\/button>/g,''),'application/msword')
 case 'csv':return download('daily.csv',['Day start,Good tonnes,Lost line hours,Cumulative cost',...s.history.map(d=>[date(s,d.day),d.good,d.down,d.cost].join(','))].join('\n'),'text/csv')
 case 'woCSV':return download('work.csv',['Order,Asset,Type,State,Requested,Started,Closed,Labor',...s.orders.map(o=>[o.id,tag(o.i),o.kind,stages[o.state],o.at,o.start,o.closed,o.cost].join(','))].join('\n'),'text/csv')
 case 'calc':case 'fit':return calc(a==='fit')
 case 'fitCensored':{const rows=[...unit.lives.filter(t=>t>0).map(t=>[t,1]),...(unit.life>0?[[unit.life,0]]:[])];if(!rows.length)return note('No positive recorded exposure.');const w=fitLife(rows).find(m=>m.name==='Weibull');if(!w)return note('Weibull fit requires enough distinct observed failures.');$('Shape').value=w.params[0];$('Scale').value=w.params[1];return calc(false)}
 case 'compare':{
 const h=val('Hours');if(!Number.isInteger(h)||h<1||h>8760)return note('Choose 1–8760 hours.')
 $('comp').innerHTML=table('Policy|PM|Failures|Cost',strategies.slice(0,3).map((name,policy)=>{
 const copy=structuredClone(unit),stream={seed:s.initial};delete copy.dueAt
 let pm=0,f=0
 for(let j=0;j<h;j++){
 copy.age++;copy.policy=policy
 copy.wear=copy.wear.map(w=>w+.014+.023*random(stream))
 const fail=random(stream)<.000003+.00075*((100-health(copy))/100)**6||health(copy)===0
 if(fail||due(copy)){if(fail)f++;else pm++;copy.age=0;copy.wear=parts.map(()=>0)}
 }
 return [name,pm,f,money(pm*2850+f*14500)]
 }));return
 }
 }
 render()
 if(['go','asset','request','riskPlan'].includes(a))window.scrollTo(0,0)
})
document.addEventListener('change',async e=>{
 if(e.target.id==='mgSubmissionFile'){await managementUI.onFile(e);return}
 if(e.target.id!=='restore'||!e.target.files.length)return
 try{
 const parsed=JSON.parse(await e.target.files[0].text()),t=parsed.format==='rw.assignment.1'?parsed.scenario:parsed
 if(!validateCampaign(t))throw Error()
 if(!confirm('Restore over the current campaign?'))return
 const old=rootCampaign,oldSite=activeSite
 try{halt();confirmNew();rootCampaign=s=t;activeSite=0;ensureManagement(s);id=Math.min(id,s.assets.length-1);tab='Plant overview';render();note('Campaign restored.')}catch{rootCampaign=old;selectSite(oldSite);render();throw Error()}
 }catch{note('Cannot restore this backup. Use an unedited ReliabilityWorks JSON file.')}
})
render()
import('./plant.mjs?v=rw7').then(({factory})=>{
 draw=factory($('mill'),i=>{if(Number.isInteger(i)&&i>=0&&i<s.assets.length){id=i;render()}});render()
}).catch(()=>{$('mill').hidden=true;note('3D unavailable. Select equipment using the line buttons.')})
