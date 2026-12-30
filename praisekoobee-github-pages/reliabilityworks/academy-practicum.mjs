import {periodMaintenance,workCrewSize} from './maintenance-period.mjs?v=rw7'
import {liveMetrics} from './shutdown-live.mjs?v=rw7'
// Independent grading uses frozen campaign records. All calculations and ratings are local training.
import {curriculum} from './academy-content.mjs?v=rw7'
import {practicalCheck} from './academy-evidence.mjs?v=rw7'
import {enterpriseKPIs,annualFinance} from './enterprise.mjs?v=rw7'
import {ledger,settings,prices} from './inventory.mjs?v=rw7'
import {capacity} from './planning.mjs?v=rw7'
import {shutdownMetrics} from './risk-system.mjs?v=rw7'
import {fit,km} from './life.mjs?v=rw7'
const arr=v=>Array.isArray(v)?v:[]
const sum=v=>v.reduce((a,b)=>a+(Number.isFinite(b)?b:0),0)
const div=(a,b)=>b>0&&Number.isFinite(a)?a/b:null
const pct=(a,b)=>finite(a)?div(a*100,b):null
const last=v=>v.at(-1)
const finite=v=>typeof v==='number'&&Number.isFinite(v)
const esc=v=>String(v??'—').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const n=v=>finite(v)?Number(v.toFixed(6)).toLocaleString('en-US',{maximumFractionDigits:6}):'Unavailable'
const metric=(prompt,formula,rows,answer,unit,scope='Campaign observation')=>({prompt,formula,rows,answer:finite(answer)?answer:null,unit,scope})
const missing=(message)=>metric(message,'Required recorded values first',[],null,'')
export function practicalSpec(s,i,assetIndex){
 const a=s.assets[assetIndex]??s.assets[0],e=s.enterprise||{},r=s.rwRisk||{},m=s.management||{},orders=arr(s.orders),wo=orders.filter(x=>x.i===a.i&&!x.cancelled),closed=wo.filter(x=>x.state===5&&finite(x.closed)),job=last(closed),planned=last(wo.filter(x=>x.state>=1&&finite(x.duration)&&x.tech>=0)),survey=last(arr(a.surveys)),readings=arr(a.readings),cur=last(readings),prior=readings.slice(0,-1).findLast(x=>finite(x?.[0])&&finite(cur?.[0])&&x[0]<cur[0]),ins=last(arr(s.inspections).filter(x=>x.i===a.i)),stockPart=Math.max(0,Math.min(4,a.wear.indexOf(Math.max(...a.wear)))),stock=s.stock?.[stockPart],catalog=settings(s,stockPart),fmea=last(arr(r.fmea).filter(x=>x.i===a.i)),rcm=last(arr(r.rcm).filter(x=>x.i===a.i)),invest=last(arr(r.investigations).filter(x=>x.i===a.i)),failure=arr(a.lives).filter(x=>finite(x)&&x>0),life=[...failure.map(x=>[x,1]),...(a.life>0?[[a.life,0]]:[])],spend=sum(s.cost||[]),crew=o=>workCrewSize(o)
 let k={};try{k=enterpriseKPIs(s)}catch{}
 const record=(ids)=>last(arr(s.experimentRecords).filter(x=>x.asset===a.i&&(!ids||ids.includes(x.input?.protocol))&&x.result?.rows?.length>1))
 const compare=(ids,focus='cost')=>{
  const x=record(ids);if(!x)return missing('Run and save the specified matched experiment for this asset.')
  const rows=x.result.rows,b=rows[0],c=rows[1],p=focus==='availability'?100:1,f=focus==='availability'?'percentage points':focus==='failures'?'failures':'$'
  return metric('Calculate alternative A minus matched baseline '+(focus==='cost'?'economic cost':focus)+' from saved experiment '+x.id+'.','Alternative A − baseline'+(p===100?' (fraction × 100)':''),[['Saved experiment ID',x.id],['Protocol',x.input.protocol+1],['Replications',x.input.replications],['Seed',x.input.seed],['Baseline '+focus,p*b.metrics[focus]],['Alternative A '+focus,p*c.metrics[focus]],['Confirmation seed',x.confirmation?.input?.seed??'Not yet confirmed']],p*(c.metrics[focus]-b.metrics[focus]),f,'Saved synthetic matched experiment; not causal live campaign evidence')
 }
 const ratio=(prompt,formula,a,b,la,lb,unit='%')=>metric(prompt,formula,[[la,a??null],[lb,b??null]],unit==='%'?pct(a,b):div(a,b),unit)
 const num=(prompt,value,label,unit='count')=>metric(prompt,'Read the matching stored value; do not substitute missing data.',[[label,value??null]],value,unit)
 const diff=(prompt,formula,x,y,lx,ly,unit)=>metric(prompt,formula,[[lx,x??null],[ly,y??null]],finite(x)&&finite(y)?x-y:null,unit)
 const difference=(labels,indices,unit)=>prior&&cur?diff(labels,'Latest − previous at recorded measurement hours',cur[indices],prior[indices],'Latest '+unit,'Previous '+unit,unit):missing('Record two selected-asset readings at different hours.')
 const latest=(idx,prompt,unit)=>cur?num(prompt,cur[idx],'Latest recorded '+unit,unit):missing('Collect a selected-asset condition reading.')
 const pmPlan=a.servicePlan||a.plan,serviceInterval=a.servicePlan?a.interval:a.plan?.interval,scheduled=orders.filter(o=>!o.cancelled&&o.state>=1&&finite(o.duration)&&o.tech>=0),open=orders.filter(o=>o.state<5),qty=arr(s.requests).filter(x=>x.state!=='Pending'),frozen=Object.entries(s.frozen??{}).flatMap(([week,v])=>arr(Array.isArray(v)?v:v?.jobs).map(x=>({...x,week:+week}))).filter(x=>x.week+168<=s.h)
 const personnel=()=>{try{return capacity(s,s.h,s.h+168)}catch{return []}}
 const statRun=(name)=>last(arr(s.academyRuns).filter(x=>x.i===a.i&&String(x.method??'').toLowerCase().includes(name.toLowerCase())))
 const history=arr(s.history),firstDay=history[0],lastDay=last(history)
 const cap=last(arr(e.capitalProjects)),review=last(arr(m.reviews)),sh=r.shutdown
 const refs=()=>wo.map(o=>o.id)
 // Each module has a specific applied calculation whose input comes from the documented campaign.
 const tasks=[
  ()=>ratio('Calculate operational availability over the recorded planned line-hour exposure.','100 × running line-hours / planned line-hours',s.run,e.plannedHours,'Running line-hours','Planned line-hours'),
  ()=>diff('Calculate latest recorded health margin relative to the illustrative 60% review reference.','Health index − training review reference',cur?.[4],60,'Recorded health %','Illustrative reference %','points'),
  ()=>job?diff('Calculate elapsed closure delay after the recorded work finished.','Closure hour − end of active work',job.closed,job.end??(job.start+job.duration),'Closure hour','Scheduled work end hour','h'):missing('Complete and verify a work order.'),
  ()=>compare([0]),
  ()=>num('How many registered maintainable assets exist in this campaign?',s.assets.filter(z=>!z.master?.retired&&!z.master?.disposed).length,'Registered non-retired assets'),
  ()=>difference('Calculate the change in recorded vibration since the previous observation.',2,'mm/s'),
  ()=>{const p=arr(r.permits).filter(x=>x.asset===a.i);return num('Count the selected asset’s approved or verified simulated permits.',p.filter(x=>['approved','handback verified','closed'].includes(String(x.status).toLowerCase())).length,'Qualifying permits')},
  ()=>ins?ratio('Calculate the fraction of inspection items flagged for follow-up.','100 × flagged defects / inspection items',arr(ins.defects).length,arr(ins.items).length,'Defects','Checked items'):missing('Submit a selected-asset inspection.'),
  ()=>{const docs=[...arr(a.documents),...arr(a.master?.documents),...arr(s.documents).filter(x=>x.i===a.i||x.asset===a.i)].filter(x=>!x.archived);return docs.length?num('Count distinct current training documents for selected asset, excluding archived copies.',new Set(docs.map(x=>x.id??x.name??x.title??JSON.stringify(x))).size,'Distinct active documents'):missing('Attach a current selected-asset document.')},
  ()=>firstDay?num('What recorded good output was achieved in the latest daily ledger?',lastDay.good,'Latest historical day output','t'):missing('Advance the campaign to collect a daily ledger.'),
  ()=>pmPlan?num('Identify the number of saved revisions of the current preventive service scope.',pmPlan.revision,'Recorded plan revision'):missing('Save a PM scope.'),
  ()=>pmPlan?diff('Calculate remaining operating hours to service if the active plan uses operating-hour age.','Operating-hour interval − service age (negative is overdue)',pmPlan.basis===1?serviceInterval:null,a.servicePlan&&finite(a.servicePlan.start?.[1])&&finite(a.hours)?a.hours-a.servicePlan.start[1]:a.age,'Interval (operating hours)','Current service age (operating hours)','h'):missing('Save an operating-hour age-based plan.'),
  ()=>pmPlan?num('Read the scheduled interval from the approved service or inspection record.',serviceInterval,'Recorded interval in its configured basis','basis units'):missing('Save a planned interval.'),
  ()=>ins?diff('How many submitted inspection items did not flag a defect?','Item count − defect count',arr(ins.items).length,arr(ins.defects).length,'Submitted item count','Flagged items','items'):missing('Complete an inspection with recorded item results.'),
  ()=>difference('Calculate the change in oil contamination proxy between two selected-asset observations.',3,'ppm'),
  ()=>planned?metric('Calculate planned person-hours for the selected scheduled job.','Duration × assigned people',[['Duration h',planned.duration],['Assigned people',crew(planned)],['WO',planned.id]],planned.duration*crew(planned),'person-hours'):missing('Schedule a job for the selected asset.'),
  ()=>{const c=personnel();return c.length?num('Find total available net electrical-trade person-hours during the next 168 hours.',sum(c.map((x,j)=>s.staff[j]?.trade===1?x.net:0)),'Forecast net electrical capacity','person-hours'):missing('Open Planner and calculate available trade capacity.')},
  ()=>latest(7,'Read the latest simulated leakage indicator for the selected asset; this is a training proxy, not a pressure test.','simulated leakage units'),
  ()=>{const p=periodMaintenance(s);return metric('Calculate preventive maintenance compliance using the same assessed-obligation cohort as the live dashboard.','100 × timely assessed PM / all assessed PM obligations',[['Timely obligations',p.pmTimely],['Assessed obligations',p.pmDue],['Overdue open',p.pmDetail.overdue],['Explicit misses',p.pmDetail.missed],['Late completions',p.pmDetail.late]],p.pmCoverageComplete===false||p.pm==null?null:100*p.pm,'%','Recorded campaign obligation population; '+p.legacyPMCoverage)},
  ()=>record([0,2,4])?compare([0,2,4]):metric('Calculate submitted inspection plus verified work records for this selected asset.','Inspection count + closed work-order count',[['Inspections',arr(s.inspections).filter(x=>x.i===a.i).length],['Verified closed work',closed.length]],arr(s.inspections).filter(x=>x.i===a.i).length+closed.length,'records'),
  ()=>num('Count selected-asset maintenance requests in the CMMS history.',wo.length,'Noncancelled selected-asset requests'),
  ()=>num('Count reviewed/progressed selected-asset requests.',wo.filter(x=>x.reviewed!=null||x.reviewStatus||x.state>=1).length,'Requests with review/progress evidence'),
  ()=>ratio('Calculate verified closure rate for the selected asset.','100 × verified closed / noncancelled work orders',closed.length,wo.length,'Verified closure records','Selected asset work orders'),
  ()=>planned?metric('Calculate planned labor charge using scheduled duration and stated estimated charge rate.','Duration × crew × illustrative $42 per person-hour',[['Scheduled duration',planned.duration],['Assigned crew',crew(planned)],['Training estimator $/person-hour',42],['WO',planned.id]],planned.duration*crew(planned)*42,'$ estimate','Actual job plan with explicitly illustrative labor rate; does not replace posted actual costs'):missing('Schedule a selected-asset job.'),
  ()=>frozen.length?ratio('Calculate frozen schedule compliance in fully elapsed weeks.','100 × eligible jobs completed in frozen time window / frozen jobs',frozen.filter(x=>{const o=orders.find(y=>y.id===x.id);return o?.state===5&&o.closed<=x.week+168&&o.start>=x.week}).length,frozen.length,'Compliant frozen jobs','Frozen jobs from closed weeks'):missing('Freeze a schedule and advance beyond that week.'),
  ()=>{const p=personnel();return p.length?num('Total productive capacity for the next 168 hours?',sum(p.map(x=>x.net)),'Forecast net person-hours (all staff)','person-hours/week'):missing('Collect capacity forecast.')},
  ()=>metric('Calculate backlog weeks using the campaign’s pending work effort and effective weekly capacity.','Backlog hours / weekly capacity',[['Work backlog h',k.backlogHours??null],['Implied capacity h/week',k.backlogWeeks>0?k.backlogHours/k.backlogWeeks:null]],k.backlogWeeks,'weeks'),
  ()=>metric('Calculate reorder point from the selected component’s stocked policy.','Ceil(annual demand × lead days /365 + safety stock)',[['Annual demand units',catalog.annual],['Lead days',catalog.lead],['Safety stock units',catalog.safety],['On hand',stock]],Math.ceil(catalog.annual*catalog.lead/365+catalog.safety),'units'),
  ()=>{const q=last(qty)||last(arr(s.deliveries));return q?ratio('Calculate landed amount per ordered unit for last confirmed procurement record.','Total procurement amount / ordered quantity',q.amount,q.qty,'Recorded order amount $','Units ordered','$/unit'):missing('Approve a requisition or record a delivery.')},
  ()=>{const p=personnel();return p.length?diff('Calculate next-week scheduling margin. Negative means capacity shortfall.','Forecast productive capacity − scheduled load',sum(p.map(x=>x.net)),sum(p.map(x=>x.load)),'Capacity h','Scheduled load h','person-hours'):missing('Collect schedule and capacity forecast.')},
  ()=>difference('Calculate latest change in observed condition health index.',4,'% index points'),
  ()=>{const x=last(arr(s.academyRuns).filter(x=>x.i===a.i&&x.kind==='pf'));const rec=record([4,10]);return rec?compare([4,10],'failures'):x?num('Count valid P–F study runs recorded against the selected asset.',arr(s.academyRuns).filter(z=>z.i===a.i&&z.kind==='pf').length,'Recorded valid P–F trial runs'):missing('Run a P–F detection study or saved inspection-frequency experiment.')},
  ()=>latest(2,'Identify the selected asset’s latest recorded simulated vibration velocity; no universal ISO alert limit is assumed.','mm/s'),
  ()=>{const x=statRun('spectrum')||last(arr(s.academyRuns).filter(x=>['diagnostic','diagnostics'].includes(x.kind)&&x.i===a.i));const rpm=x?.rpm;return finite(rpm)?metric('Calculate shaft frequency from saved signal speed.','RPM / 60',[['Recorded shaft RPM',rpm]],rpm/60,'Hz'):missing('Capture a signal with saved RPM evidence; method-only records cannot validate frequency arithmetic.')},
  ()=>survey&&cur?diff('Calculate recorded survey peak versus selected asset’s last recorded temperature.','Thermogram peak − recorded overall temperature',survey.peak,cur[1],'Recorded thermal peak °C','Latest asset temperature °C','°C'):missing('Record a thermal condition survey and asset temperature.'),
  ()=>survey?num('Read the iron wear-debris indicator in the latest stored survey.',survey.iron,'Survey iron indicator','ppm'):missing('Save a condition survey.'),
  ()=>ins?num('Count abnormal submitted inspection items that need review (not a leak-rate estimate).',arr(ins.defects).length,'Flagged inspection tasks'):missing('Submit inspection findings.'),
  ()=>difference('Calculate the change in the recorded drive-related condition proxy.',11,'training units'),
  ()=>prior&&cur&&prior[4]>cur[4]&&cur[0]>prior[0]?metric('Estimate remaining time until the health index reaches the illustrative 40% threshold; assume constant observed decline.','(Latest health−40)/(previous health−latest health) × elapsed h',[['Previous health %',prior[4]],['Latest health %',cur[4]],['Elapsed observation h',cur[0]-prior[0]],['Training threshold %',40]],Math.max(0,(cur[4]-40)*(cur[0]-prior[0])/(prior[4]-cur[4])),'h','Linear scenario; not a guaranteed prognosis'):missing('Two measurements with a positive health decline are required.'),
  ()=>survey?num('Read the recorded condition-survey anomaly flag count.',survey.flags,'Flagged instrument indications'):missing('Save a validated condition survey.'),
  ()=>life.length?metric('Calculate the empirical survival estimate at the final recorded event/censoring time (Kaplan–Meier).','Multiply survival factors (1 − events/risk set) in ascending recorded exposure',[['Completed lifetimes h',failure.join(', ')],['Right-censored interval h',a.life>0?a.life:'none']],100*last(km(life))[4],'% survival','Observed selected-asset lifetime sample'):missing('Collect positive observed/censored service lifetimes.'),
  ()=>ratio('Calculate selected-asset empirical MTBF (not plant-line exposure).','Asset operating h / observed failures',a.hours,a.fail,'Asset operating hours','Recorded asset failures','h/failure'),
  ()=>failure.length&&life.length?metric('Estimate exponential survival for a 100 h mission from a constant-hazard fit to failures and right-censored exposure.','100 × exp(−100 × observed failures / total exposure h)',[['Completed failure times h',failure.join(', ')],['Right-censored interval h',a.life>0?a.life:0],['Observed failures',failure.length],['Total exposure h',sum(life.map(x=>x[0]))],['Mission h',100]],100*Math.exp(-100*failure.length/sum(life.map(x=>x[0]))),'%','Model assumes constant hazard and noninformative right censoring; compare fit with empirical survival'):missing('Collect at least one completed lifetime and any positive censored exposure.'),
  ()=>{if(!failure.length)return missing('Collect failures and right-censored exposure for Weibull fitting.');let model;try{model=fit(life).find(x=>x.name==='Weibull')}catch{}if(!model)return missing('Insufficient distinct observations for Weibull fitting.');return metric('Read the Weibull model survival estimate at 100 operating hours.','100 × exp[−(100 / scale)^shape]',[['Fitted shape β',model.params[0]],['Fitted scale η (h)',model.params[1]],['Mission h',100]],100*model.survival(100),'%','Model estimate from selected-asset observations including right censoring')},
  ()=>metric('Count right-censored observations in the selected-asset lifetime dataset.','Count currently surviving positive interval(s)',[['Completed observed failures',failure.length],['Current open service interval h',a.life??0]],a.life>0?1:0,'observations'),
  ()=>{const x=statRun('block');return x?.values?.length>=2?metric('Calculate independent series reliability for saved component reliabilities.','100 × product(component reliabilities)',[['Component reliability inputs',x.values.join(', ')]],100*x.values.reduce((n,v)=>n*v,1),'%'):missing('Save a reliability-block calculation with recorded component inputs. Method-only evidence is not enough to verify the result.')},
  ()=>fmea?metric('Calculate the selected worksheet’s initial risk priority number.','Severity × occurrence × detection',[['Severity',fmea.x[0]],['Occurrence',fmea.x[1]],['Detection',fmea.x[2]],['FMEA ID',fmea.id]],fmea.x.reduce((n,v)=>n*v,1),'RPN points'):missing('Save a selected-asset FMEA worksheet.'),
  ()=>invest&&finite(invest.pa)&&finite(invest.pb)?metric('Calculate independent AND-gate event probability from the saved investigation inputs.','100 × p(A) × p(B)',[['p(A)',invest.pa],['p(B)',invest.pb]],100*invest.pa*invest.pb,'% probability','Conditional independent-event model, not a verified causal fault tree'):missing('Save investigation with two fault-tree event probabilities.'),
  ()=>invest?num('Count completed Five Whys entries in this saved RCA (not proof of verified causation).',arr(invest.why).filter(x=>String(x??'').trim()).length,'Nonblank causal entries'):missing('Save a root cause investigation.'),
  ()=>{const x=m.baselineScenario?.result;if(x?.differences&&finite(x.differences.good))return num('Read good-output difference from matched baseline comparison.',x.differences.good,'Recorded good-output difference','t');return compare([19])},
  ()=>rcm?metric('Compute annual economic exposure avoided minus recurring proactive-task cost in saved RCM worksheet.','Failure cost × estimated annual probability − task cost × annual frequency',[['Failure loss estimate',rcm.failCost],['Annual probability',rcm.failProb],['Cost per task',rcm.taskCost],['Frequency per year',rcm.frequency]],rcm.failCost*rcm.failProb-rcm.taskCost*rcm.frequency,'$/year','Illustrative RCM economics; safety/hidden risk not accepted economically'):missing('Save a selected-asset RCM worksheet.'),
  ()=>metric('Calculate OEE from recorded good output, planned line-hour exposure and nominal line rate.','100 × good output / (planned line-hours × nominal rate)',[['Good output t',s.good],['Planned line-hours',e.plannedHours??null],['Nominal t/line-hour',s.nominalRate??1.8]],finite(k.oee)?100*k.oee:null,'%'),
  ()=>compare([2,4]),
  ()=>compare([0,5,6,10,12]),
  ()=>{const x=record();return x?metric('How many matched arm trials were modeled in this saved run?','Replications × number of compared arms',[['Replicates/arm',x.input.replications],['Arm count',x.result.rows.length]],x.input.replications*x.result.rows.length,'arm trials','Saved synthetic Monte Carlo design'):missing('Run a matched replicated experiment.')},
  ()=>{const x=statRun('design of experiments');return x?.rowCount?num('Count the observed factorial design runs from the saved DOE worksheet.',x.rowCount,'Saved design row count','runs'):missing('Run and retain factorial design with saved observation count.')},
  ()=>{if(history.length<2)return missing('Advance two days to observe exposure history.');return ratio('Calculate observed selected-asset failure frequency per 1,000 operating hours over recorded asset exposure.','1,000 × failures / recorded asset operating hours',(a.fail??0)*1000,a.hours,'Failures × 1000','Asset run hours','failures/1000 h')},
  ()=>compare([5,11,13,15]),
  ()=>{if(!sh?.schedule)return missing('Create and complete a shutdown scenario.');let z=sh.live?liveMetrics(s,sh):shutdownMetrics(sh);return diff('Calculate forecast shutdown time overrun against planned window. Negative means forecast spare time.','Forecast elapsed duration − planned window',z.forecast,sh.window,'Forecast total hours','Planned window hours','h')},
  ()=>{if(!sh?.schedule)return missing('Complete shutdown activity and project verification.');let z=sh.live?liveMetrics(s,sh):shutdownMetrics(sh);return sh.live?diff('Calculate recorded live direct cost variance against the approved shutdown budget. Negative means below budget.','Recorded live direct cost − approved shutdown budget',z.ac,sh.budget,'Recorded actual direct cost $','Approved shutdown budget $','$'):diff('Calculate forecast cost overrun against baseline shutdown cost.','Forecast total cost − planned cost',z.predictedCost,sh.plannedCost,'Forecast cost $','Baseline planned cost $','$')},
  ()=>ratio('Calculate fraction of current staff with simulated skill level ≥3.','100 × count/ staff headcount',s.staff.filter(x=>x.skill>=3).length,s.staff.length,'Staff with skill ≥3','Total registered staff'),
  ()=>{const f=annualFinance(s);return metric('Calculate equal monthly funding reference from current approved annual budget (does not replace monthly allocations).','Annual funding / 12',[['Current management year',f.year],['Approved annual budget $',f.budget],['Months',12]],f.approved&&finite(f.budget)?f.budget/12:null,'$/month')},
  ()=>{const f=annualFinance(s);return diff('Calculate current management-year overrun; negative means under budget.','Current-year actual expenditure − current-year allocation',f.actual,f.budget,'Current-year expenditure $','Current-year approved allocation $','$')},
  ()=>a.master?metric('Calculate stated selected-asset acquisition plus installation capital cost.','Acquisition cost + installation cost',[['Acquisition cost',a.master.acquisitionCost],['Installation cost',a.master.installationCost]],finite(a.master.acquisitionCost)&&finite(a.master.installationCost)?a.master.acquisitionCost+a.master.installationCost:null,'$ historical training estimate','Capital component only, not complete discounted lifecycle cost'):missing('Register/review the validated asset master cost components.'),
  ()=>cap?num('Read the actual approved simulated capital expenditure.',cap.cost,'Last approved capital project $','$'):missing('Approve a supported training capital proposal.'),
  ()=>diff('Count staff still below simulated skill level 3.','Staff count − skill level ≥3',s.staff.length,s.staff.filter(x=>x.skill>=3).length,'Staff','Skill ≥3','employees'),
  ()=>ratio('Calculate maintenance cost as percentage of recorded replacement asset value.','100 × cumulative direct cost / fleet replacement asset value',spend,k.replacementAssetValue,'Actual cumulative spend $','Fleet replacement asset value $'),
  ()=>ratio('Calculate fraction of closed orders with recorded authorization/acceptance timestamps.','100 × closed orders containing clearance and closure / closed orders',orders.filter(o=>o.state===5&&!o.cancelled&&finite(o.closed)&&finite(o.clearance)&&finite(o.start)&&o.clearance<=o.start).length,orders.filter(o=>o.state===5&&!o.cancelled&&finite(o.closed)).length,'Closed with recorded clearance','Noncancelled verified closures'),
  ()=>num('Count recorded regional/corporate portfolio plant entries.',arr(m.portfolio).length,'Recorded portfolio plants'),
  ()=>{const target=m.targets?.annualTonnes??120000,good=finite(m.yearBase?.fields?.good)?s.good-m.yearBase.fields.good:s.h<8760?s.good:null;return metric('Calculate remaining good-output tonnes against the current management-year target (negative means exceeded target).','Annual target − recorded year-to-date good output',[['Target tonnes',target],['Year-to-date good output t',good]],finite(good)?target-good:null,'tonnes remaining')}
 ]
 if(tasks.length!==70)throw Error('Practicum does not contain 70 task definitions.')
 let data;try{data=tasks[i]()}catch(error){data=missing('Required source record is incomplete: revisit the linked practice area.')}
 const check=practicalCheck(s,i,assetIndex)
 return {...data,module:i+1,asset:a.i,h:s.h,seed:s.initial,recordCheck:check,ready:check.passed&&finite(data.answer),sourceVersion:'rw-practicum-2'}
}

export function practicalRecord(s,i){return s.academyPracticum?.[i]??{attempts:[]}}
const local=(s,i)=>(s.academyPracticum??={})[i]??={attempts:[]}
const clean=v=>String(v??'').trim().slice(0,1800)
export function freezePracticum(s,i,assetIndex){
 const spec=practicalSpec(s,i,assetIndex);if(!spec.ready)return {error:!spec.recordCheck.passed?spec.recordCheck.feedback:'Required recorded numerical values are unavailable; collect the indicated inputs first.'}
 const out=local(s,i);out.frozen={...spec,records:[...spec.recordCheck.records],at:s.h};return {frozen:out.frozen}
}
export function gradePracticum(s,i,{answer,recordRef,limitations,explanation}){
 const p=local(s,i),f=p.frozen
 if(!f?.ready||!finite(f.answer))return {error:'Freeze a valid recorded case before grading.'}
 const raw=String(answer??'').trim(),value=Number(raw),text=clean(explanation)
 if(!raw||!finite(value)||!text||!recordRef||!limitations)return {error:'Enter the numerical result, select the matching evidence and interpretation boundary, and provide an engineering rationale.'}
 const tolerance=Math.max(.011,Math.abs(f.answer)*.00001),numeric=Math.abs(value-f.answer)<=tolerance
 const trace=f.records.includes(recordRef)
 const boundary=limitations==='bounded'
 const score=60*Number(numeric)+20*Number(trace)+20*Number(boundary)
 const attempt={id:(p.sequence??0)+1,at:s.h,frozenAt:f.at,module:i+1,asset:f.asset,answer:value,expected:f.answer,unit:f.unit,formula:f.formula,prompt:f.prompt,sourceRows:[...f.rows],records:[...f.records],scope:f.scope,recordRef,limitations,explanation:text,numeric,trace,boundary,score,passed:numeric&&trace&&boundary}
 p.sequence=attempt.id;p.attempts.push(attempt);if(p.attempts.length>20)p.attempts.shift()
 return attempt
}
export const instructorCriteria=[
 ['Recorded evidence','0 missing or inconsistent; 1 relevant but incomplete; 2 matching source/asset/time and reproducible record.'],
 ['Calculation and assumptions','0 unsupported; 1 correct result with incomplete basis; 2 independently recalculated with units and material assumptions.'],
 ['Interpretation and limitations','0 overclaims or ignores missing data; 1 partly bounded; 2 explains uncertainty, alternative causes and missing evidence.'],
 ['Maintenance decision and follow-up','0 unsafe/unsupported; 1 relevant but missing verification; 2 feasible risk-conscious decision, validation plan and cost/benefit logic.']
]
export function instructorReview(s,i,attemptId,entry){
 const p=local(s,i),attempt=p.attempts.find(a=>a.id===attemptId)
 if(!attempt)return {error:'Select a saved practicum submission.'}
 const reviewer=clean(entry.reviewer).slice(0,120),role=clean(entry.role).slice(0,180),evidence=clean(entry.evidence),feedback=clean(entry.feedback),ratings=entry.ratings
 if(!reviewer||!role||!evidence||!feedback||!Array.isArray(ratings)||ratings.length!==4||ratings.some(x=>!Number.isInteger(x)||x<0||x>2))return {error:'Complete reviewer identity/role, all four ratings, referenced evidence and feedback.'}
 const total=sum(ratings),recommendation=attempt.passed&&total>=6&&ratings.every(r=>r>0)&&entry.safe===true
 const result={at:s.h,attempt:attemptId,reviewer,role,evidence,ratings:[...ratings],total,feedback,safeConfirmed:entry.safe===true,recommendation,status:recommendation?'Local instructor acceptance recommended':'Revision requested / not accepted',auth:'Locally recorded reviewer; not authenticated or independently verified'}
 ;(p.reviews??=[]).push(result);if(p.reviews.length>30)p.reviews.shift()
 return result
}
const b=(t,act)=>'<button type="button" data-academy-practicum="'+act+'">'+esc(t)+'</button>'
function table(rows){return '<div class="academy-table"><table><thead><tr><th>Recorded input</th><th>Value</th></tr></thead><tbody>'+rows.map(([a,b])=>'<tr><td>'+esc(a)+'</td><td>'+esc(typeof b==='number'?n(b):b)+'</td></tr>').join('')+'</tbody></table></div>'}
const box=(t,html)=>'<section class="academy-prac-box"><h4>'+esc(t)+'</h4>'+html+'</section>'
const inp=(id,label,type='text')=>'<label>'+esc(label)+' <input type="'+type+'" id="'+id+'" '+(type==='number'?'step="any"':'maxlength="180"')+'></label>'
const textarea=(id,label)=>'<label class="academy-evidence-label">'+esc(label)+'<textarea id="'+id+'" rows="3" maxlength="1800"></textarea></label>'
const radio=(name,options)=>options.map(([v,t])=>'<label class="academy-option"><input type="radio" name="'+name+'" value="'+esc(v)+'"> '+esc(t)+'</label>').join('')
const p=t=>'<p>'+esc(t)+'</p>'
const resultView=x=>'<details class="academy-prac-result"><summary>Attempt '+x.id+' · '+x.score+' / 100 · '+(x.passed?'Automatic check passed':'Revision required')+'</summary>'+p(x.prompt)+table(x.sourceRows)+p('Submitted '+n(x.answer)+' '+x.unit+'; expected '+n(x.expected)+' '+x.unit+'; method '+x.formula+'.')+p('Numeric calculation: '+(x.numeric?'60/60':'0/60')+'; traceability: '+(x.trace?'20/20':'0/20')+'; interpretation boundary: '+(x.boundary?'20/20':'0/20')+'.')+p('Evidence selected: '+x.recordRef)+p('Learner reasoning: '+x.explanation)+p('Frozen hour '+x.frozenAt+' · submitted hour '+x.at+' · asset '+x.asset+' · '+x.scope)+'</details>'
export function practicumPanel(s,i,assetIndex){
 const spec=practicalSpec(s,i,assetIndex),record=practicalRecord(s,i),f=record.frozen,c=curriculum[i],attempts=arr(record.attempts),reviews=arr(record.reviews)
 const active=box('1. Capture a valid live-data assignment',p(spec.prompt)+p(spec.recordCheck.requirement)+p(spec.recordCheck.observed)+p(spec.scope)+table(spec.rows)+p(spec.ready?'Ready: freeze these recorded inputs before answering.':'Provisional: required record or numeric inputs not available. Complete the linked simulator activity; no fabricated values are accepted.')+b('Freeze current evidence','freeze'))
 const answer=f?.ready?box('2. Complete the frozen engineering calculation',p('Frozen campaign seed '+f.seed+' · asset '+f.asset+' · hour '+f.h)+p(f.prompt)+table(f.rows)+p('Formula / basis: '+f.formula)+'<p>Give the result to two decimal places or better using '+esc(f.unit)+'. No live values change the frozen marking key.</p>'+inp('academyPracAnswer','Calculated result','number')+'<fieldset><legend>Select one matching source record</legend>'+radio('academyPracRef',[[...f.records].at(-1),...['An unrelated vendor brochure','A different campaign without matching asset/time']].map(x=>[x,x]))+'</fieldset><fieldset><legend>Interpretation boundary</legend>'+radio('academyPracLimit',[['guaranteed','The number proves future reliability or physical safety without further work.'],['bounded','The result is conditional on recorded model inputs; verify assumptions, risk and follow-up evidence before acting.'],['ignore','Unrecorded inputs and uncertainty can be ignored if the number is favorable.']])+'</fieldset>'+textarea('academyPracExplanation','Decision rationale, uncertainty, verification and financial implication')+b('Grade frozen practicum','grade')):box('2. Complete the frozen engineering calculation',p('No valid case frozen yet.'))
 const review=attempts.length?box('3. Local instructor assessment',p('A reviewer assesses the learner submission and matching frozen records. This is an instructor-entered training receipt, not an authenticated professional certification.')+'<label>Submission <select id="academyReviewAttempt">'+attempts.slice().reverse().map(x=>'<option value="'+x.id+'">Attempt '+x.id+' · '+x.score+'%</option>').join('')+'</select></label>'+inp('academyReviewer','Reviewer name')+inp('academyReviewerRole','Role or relevant qualification')+instructorCriteria.map(([t,desc],j)=>'<label class="academy-criterion">'+esc(t)+' <select id="academyReview'+j+'"><option value="">Choose rating</option><option value="0">0 — insufficient</option><option value="1">1 — partly supported</option><option value="2">2 — supported</option></select><small>'+esc(desc)+'</small></label>').join('')+textarea('academyReviewEvidence','Reviewed evidence / source identifiers')+textarea('academyReviewFeedback','Feedback and required revision')+'<label><input id="academyReviewSafe" type="checkbox"> Reviewer checked safety, consequence and authorization boundaries.</label>'+b('Record instructor review','review')+reviews.slice().reverse().map(x=>'<details><summary>Review of attempt '+x.attempt+' · '+x.total+'/8 · '+esc(x.status)+'</summary>'+p(x.reviewer+' · '+x.role+' · hour '+x.at)+p(x.evidence)+p(x.feedback)+p(x.auth)+'</details>').join('')):box('3. Local instructor assessment',p('Submit a scored practicum first.'))
 return '<section class="academy-practicum"><h3>Live practicum · '+iPlus(i)+' · graded evidence</h3>'+p('This is separate from the legacy 70 numerical lesson passes. Automatic scoring: calculation 60, traceability 20, interpretation boundary 20. Instructor review: four criteria rated 0–2; an acceptance recommendation requires correct automatic score, ≥6/8, no zero criterion and reviewer safety-boundary confirmation.')+'<div class="academy-prac-grid">'+active+answer+review+'</div><p id="academyPracStatus" role="status"></p><h4>Frozen submission history</h4>'+(attempts.length?attempts.slice().reverse().map(resultView).join(''):p('No submissions recorded.'))+'<details class="academy-trainer-guide"><summary>Trainer lesson pack · facilitator notes</summary>'+p('Suggested session: 5 minutes context and prior knowledge; 10 minutes worked example; 20 minutes simulator practice; 10 minutes independent frozen calculation; 10 minutes review and reflection.')+p('Opening discussion: '+c.context)+p('Demonstrate '+c.formula+' with the stated example: '+c.worked)+p('Learner assignment: '+c.practice)+p('Expected practical artifact: '+spec.recordCheck.requirement+' Independent numerical check: '+spec.prompt)+p('Ask learner to address the limitation: '+c.mistake)+p('Expected decision principle: '+c.recommendation)+p('Coach financial interpretation: '+c.finance)+p('Assessment: use evidence, calculation, interpretation and decision rubric above; require learner to revisit the simulator after unsatisfactory evidence. Do not infer real site competence from a training acceptance.')+p('For differentiation, beginners use the worked example and one verified record; advanced learners compare multiple seeds/exposure periods and challenge assumptions. For formal workplace approval, involve qualified personnel and licensed procedures.')+b('Print trainer/module pack','print')+'</details></section>'
}
const iPlus=i=>i+1
let context=null
export function connectPracticum(s,i,assetIndex,callbacks,renderPage){if(typeof document==='undefined')return;context={s,i,assetIndex,callbacks,renderPage}}
function get(id){return document.getElementById(id)}
function selected(name){return document.querySelector('input[name="'+name+'"]:checked')?.value}
function renderSaved(message,scroll=true){
 const {s,i,assetIndex,callbacks,renderPage}=context
 if(callbacks?.save)callbacks.save();else try{localStorage.setItem('rw.campaign.1',JSON.stringify(s))}catch{}
 if(callbacks?.render)callbacks.render();else{const el=document.querySelector('.academy-page');if(el)el.outerHTML=renderPage(s,i,assetIndex,callbacks)}
 const msg=get('academyPracStatus');if(msg)msg.textContent=message
 if(scroll)requestAnimationFrame(()=>document.querySelector('.academy-practicum')?.scrollIntoView({block:'start'}))
}
if(typeof document!=='undefined')document.addEventListener('click',ev=>{
 const el=ev.target.closest('[data-academy-practicum]');if(!el||!context)return
 const {s,i,assetIndex}=context,act=el.dataset.academyPracticum;let out
 if(act==='print'){window.print();return}
 if(act==='freeze')out=freezePracticum(s,i,assetIndex)
 if(act==='grade')out=gradePracticum(s,i,{answer:get('academyPracAnswer')?.value,recordRef:selected('academyPracRef'),limitations:selected('academyPracLimit'),explanation:get('academyPracExplanation')?.value})
 if(act==='review')out=instructorReview(s,i,+get('academyReviewAttempt')?.value,{reviewer:get('academyReviewer')?.value,role:get('academyReviewerRole')?.value,evidence:get('academyReviewEvidence')?.value,feedback:get('academyReviewFeedback')?.value,ratings:Array.from({length:4},(_,j)=>get('academyReview'+j)?.value===''?NaN:+get('academyReview'+j)?.value),safe:get('academyReviewSafe')?.checked})
 if(!out)return
 if(out.error){const msg=get('academyPracStatus');if(msg)msg.textContent=out.error;return}
 renderSaved(act==='freeze'?'Evidence frozen. Complete the calculation below.':act==='grade'?'Submission scored: '+out.score+'/100. Review recorded feedback and revise if required.':'Instructor review recorded: '+out.status)
})
