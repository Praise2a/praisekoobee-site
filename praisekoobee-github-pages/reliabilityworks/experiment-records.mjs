// Campaign evidence links and auditable experiments; no changes to live state until approval.
import {protocols,runProtocol} from './protocols.mjs?v=rw7'
const sum=x=>x.reduce((a,b)=>a+b,0),avg=x=>x.length?sum(x)/x.length:null,finite=v=>Number.isFinite(v)?v:null,div=(n,d)=>d>0?n/d:null
const identity=s=>[s.start,s.initial].join('|')
const policyValue={0:1,1:2,2:0}
export function experimentEvidence(s,a,p){
 if(!s||!a||!protocols[p])throw Error('Select a valid live asset and experiment.')
 const jobs=(s.orders||[]).filter(o=>o.i===a.i),done=jobs.filter(o=>o.state===5),ins=(s.inspections||[]).filter(r=>r.i===a.i),pending=jobs.filter(o=>o.state<5),staff=(s.staff||[]).filter(t=>t.contractEnd==null||t.contractEnd>s.h),repair=done.filter(o=>o.kind==='Repair'),durations=done.map(o=>o.actualDuration??o.duration).filter(Number.isFinite),quality=a.quality?.length?avg(a.quality)*100:null
 const censored=a.life>0?1:0,health=100-Math.max(...a.wear),part=a.wear.indexOf(Math.max(...a.wear)),stock=s.stock?.[part]??null
 const rows=[['Campaign elapsed h',s.h],['Selected asset',a.i],['Operating h',a.hours??0],['Unavailable h',a.down??0],['Availability',div(a.hours??0,(a.hours??0)+(a.down??0))],['Current health %',Math.max(0,health)],['Recorded failures',a.fail??0],['Observed repair closures',repair.length],['Open work orders',pending.length],['Recorded maintenance labour / service cost $',a.cost??0],['Recorded inspection cost $',sum(ins.map(r=>r.cost||0))],['Completed inspections',ins.length],['Closed work duration h',sum(durations)],['Published fleet output t',s.good??0],['Plant cumulative spend $',sum(s.cost||[])],['Life intervals',a.lives?.filter(x=>x>0).length??0],['Open lifetime interval h',censored?a.life:null]]
 let factor=null,note='',extra=[]
 switch(p){
 case 0:factor=policyValue[a.policy]??null;note='Current selected strategy; only age/condition/reactive map exactly to this three-policy model.';extra=[['Strategy index',a.policy]];break
 case 1:factor=a.servicePlan?.service==='lubricate'&&a.servicePlan?.basis===1?a.interval:null;note='Approved operating-hour lubrication interval if present; otherwise use the synthetic reference.';extra=[['Lubrication strategy interval',factor]];break
 case 2:factor=a.policy===0&&(!a.servicePlan||a.servicePlan.basis===1)?a.interval:null;note='Current operating-hour age replacement interval if configured.';break
 case 3:factor=s.load;note='Current live plant load; simulated alternatives beyond 60–100% cannot be adopted.';break
 case 4:factor=a.plan?.basis===1?a.plan.interval:null;note='Operating-hour inspection schedule only. Other measurement bases do not have the same units.';extra=[['Inspection basis',a.plan?.basis??'Not configured']];break
 case 5:note='Restoration setting is not independently observed; use completed jobs and repeat-repair evidence as context.';extra=[['Repeat repairs within 48 h',repair.filter(o=>done.some(pr=>pr.id!==o.id&&pr.part===o.part&&pr.closed<=o.at&&o.at-pr.closed<=48)).length]];break
 case 6:factor=null;note='Individual skill is ordinal. The observed crew average is descriptive and cannot assign a qualification.';extra=[['Technician mean skill (descriptive)',avg(staff.map(t=>t.skill).filter(Number.isFinite))]];break
 case 7:note='Stock on hand is not a fill probability. Do not infer a fill rate without demand history.';extra=[['Weakest component stock',stock],['Campaign stockout events',s.stockouts??0]];break
 case 8:note='Redundancy is a hypothetical experimental option. Current line topology is not evidence of failure independence.';break
 case 9:note='Active crew count is plant-wide; experimental staffing is effective capacity for one component.';extra=[['Active plant staff',staff.length]];break
 case 10:note='Monitoring deployment and diagnostic evidence are logged; coverage proportion remains hypothetical.';extra=[['Asset monitoring records',ins.length],['Condition readings',a.readings?.length??0]];break
 case 11:factor=quality;note='Mean simulated installed quality multiplier, not independently measured lifetime or part specifications.';extra=[['Current quality multiplier %',quality]];break
 case 12:note='Pending queue ages report observed backlog; additional service waiting times are model assumptions.';extra=[['Mean pending age h',avg(pending.map(o=>Math.max(0,s.h-o.at)).filter(Number.isFinite))]];break
 case 13:note='Current equipment health/age are observed in campaign; replacement remains a separate capital decision.';extra=[['Current service age h',a.age??0]];break
 case 14:note='Scheduled line windows supply context; experimental allowance is not an approved shutdown.';extra=[['Recorded future maintenance windows',(s.windows||[]).filter(w=>w.to>=s.h).length]];break
 case 15:note='Plant budget cannot be treated as the component-level budget. Compare against actual spend, not an automatic allocation.';extra=[['Annual plant budget $',s.budget],['Remaining plant budget $',s.budget-sum(s.cost||[])]];break
 case 16:note='Observed failure lives are linked; shape is not observed directly, requires a fitted survival model with enough events.';break
 case 17:note='Repeat failures are evidence for investigation, not attribution to maintenance-induced causes.';extra=[['Repairs within 48h of prior closure',repair.filter(o=>done.some(pr=>pr.id!==o.id&&pr.part===o.part&&pr.closed<=o.at&&o.at-pr.closed<=48)).length]];break
 case 18:note='Autonomous maintenance skill and compliance do not imply actual care effectiveness.';extra=[['Operator/inspection checks logged',ins.length]];break
 case 19:factor=a.upgraded?1:0;note='Recorded installed upgrade status; alternative remains a model, not a capital authorization.';break
 }
 if(factor!=null&&(!Number.isFinite(factor)||factor<protocols[p].min||factor>protocols[p].max)){note+=' Observed factor is outside experiment bounds; retain default reference.';factor=null}
 return {campaign:identity(s),hour:s.h,asset:a.i,modelFactor:factor,note,rows:[...rows,...extra].map(([k,v])=>[k,typeof v==='number'?finite(v):v])}
}
const designKey=input=>JSON.stringify([input.protocol,input.values,input.horizon,input.replications,input.calibration?.id??null,input.calibration?.shape??null,input.calibration?.scale??null])
const brief=r=>({protocol:r.protocol.id,seed:r.seed,horizon:r.horizon,replications:r.replications,recommendation:r.recommendation.index,audit:r.audit,rows:r.rows.map(x=>({index:x.index,value:x.value,metrics:x.metrics,delta:x.delta,se:x.se,low:x.low,high:x.high}))})
export function runCampaignExperiment(s,a,input,confirmation=false,recordId=null){
 if(input.calibration){const c=(s.calibrationRecords||[]).find(x=>x.id===input.calibration.id&&x.asset===a.i&&x.kind==='lifetime');if(!c||c.result.shape!==input.calibration.shape||c.result.scale!==input.calibration.scale)throw Error('Choose a valid saved lifetime calibration for this exact asset.')}
 const evidence=experimentEvidence(s,a,input.protocol)
 const records=s.experimentRecords??=[]
 const previous=records.find(r=>r.id===recordId)
 if(confirmation&&(!previous||previous.campaign!==identity(s)||previous.asset!==a.i||designKey(previous.input)!==designKey(input)))throw Error('Run the matched baseline design for this asset before requesting a confirmation seed. The design must stay unchanged.')
 if(confirmation&&(previous.confirmation||previous.adopted))throw Error('Confirmation is already recorded. Start a new matched baseline design to conduct another confirmation; prior evidence is retained.')
 if(confirmation&&input.seed===previous.input.seed)throw Error('Confirmation seed must differ from the original baseline seed.')
 const result=runProtocol(input)
 if(confirmation){delete previous.interpretation;previous.confirmation={input:{...input,values:[...input.values]},result:brief(result),evidence};return {record:previous,result}}
 const id=(s.experimentSequence??0)+1;s.experimentSequence=id
 const record={id,campaign:identity(s),asset:a.i,hour:s.h,input:{...input,values:[...input.values]},evidence,result:brief(result)}
 records.push(record)
 if(records.length>40)records.shift()
 return {record,result}
}
export function recommendation(record){
 const c=record?.confirmation,b=record?.result,k=b?.recommendation
 if(!c||!k)return {eligible:false,reason:'Run a baseline design with a winning alternative and a separate confirmation seed.'}
 if(c.result.recommendation!==k)return {eligible:false,reason:'The independent confirmation selected a different best setting.'}
 const a=b.rows[k],ca=c.result.rows[k],b0=b.rows[0],c0=c.result.rows[0]
 if(![a.high,ca.high,a.metrics.availability,ca.metrics.availability,b0.metrics.availability,c0.metrics.availability].every(Number.isFinite)||a.high>=0||ca.high>=0)return {eligible:false,reason:'Both paired 95% cost-difference intervals must lie strictly below zero.'}
 if(a.metrics.availability<b0.metrics.availability-.01||ca.metrics.availability<c0.metrics.availability-.01)return {eligible:false,reason:'Candidate worsens modeled availability by more than one percentage point. Review manually.'}
 if(a.metrics.good<b0.metrics.good*.95||ca.metrics.good<c0.metrics.good*.95)return {eligible:false,reason:'Candidate reduces modeled good output by more than five percent. Review production commitments manually.'}
 if(![0,2,3,4].includes(record.input.protocol))return {eligible:false,reason:'This factor is a hypothesis; transfer through the corresponding approved live workflow rather than automatically changing it.'}
 return {eligible:true,setting:a.value,index:k,reason:'Matched and confirmation runs agree; paired cost intervals exclude zero and availability guard passes.'}
}
export function adoptionProposal(s,a,record){
 if(!record||record.campaign!==identity(s)||record.asset!==a.i)return {eligible:false,reason:'Select the original asset in this campaign.'}
 if(record.adopted)return {eligible:false,reason:'This experiment has already been adopted.'}
 let r=recommendation(record);if(!r.eligible)return r
 const p=record.input.protocol,v=r.setting
 if(a.retired||a.master?.status==='Retired'||a.master?.status==='Disposed')return {eligible:false,reason:'Asset is not active.'}
 if(s.orders?.some(o=>o.i===a.i&&o.state<5))return {eligible:false,reason:'Resolve open work orders before altering an experiment-driven plan.'}
 if(p===0){if(!Number.isInteger(v)||v<0||v>2||a.critical&&v===0)return {eligible:false,reason:'Safety-critical equipment cannot be assigned a reactive policy.'};return {...r,kind:'policy',value:[2,0,1][v],description:'Change selected asset strategy to '+['run to failure','interval preventive maintenance','condition based'][v]+'. No work is executed.'}}
 if(p===2){if(!Number.isInteger(v)||v<24||v>5000)return {eligible:false,reason:'Use a whole-hour interval of 24–5,000.'};return {...r,kind:'age',value:v,description:'Set selected asset preventive component replacement to '+v+' operating hours.'}}
 if(p===3){if(!Number.isInteger(v)||v<60||v>100)return {eligible:false,reason:'Live plant load is limited to 60–100%.'};return {...r,kind:'load',value:v,description:'Change the entire live plant load to '+v+'%. No other change.'}}
 if(!a.plan||a.plan.basis!==1||a.plan.trigger!=null||!Number.isInteger(v)||v<12||v>1000)return {eligible:false,reason:'An approved operating-hour inspection plan with no due checklist is required.'}
 return {...r,kind:'inspection',value:v,description:'Revise the existing operating-hour inspection interval to '+v+' h; keep its approved scope, owner and grace period.'}
}
export function adoptExperiment(s,a,id,confirmed,{configureStrategy,schedule,log}={}){
 const record=(s.experimentRecords||[]).find(r=>r.id===id),p=adoptionProposal(s,a,record)
 if(!confirmed)return 'Explicit approval is required.'
 if(!p.eligible)return p.reason
 if(p.kind==='load')s.load=p.value
 else if(p.kind==='inspection'){if(typeof schedule!=='function')return 'Inspection scheduling interface unavailable.';const x=a.plan,err=schedule(s,a.i,1,p.value,x.limit,x.grace,[...x.items],x.owner);if(err)return err}
 else{
  const kind=p.kind==='age'?0:p.value,interval=p.kind==='age'?p.value:Math.max(24,Math.min(5000,Number.isFinite(a.interval)?a.interval:500)),old=a.servicePlan
  if(typeof configureStrategy==='function'){
   const options={policy:kind,interval,basis:1,threshold:old?.threshold??32,lead:old?.lead??24,service:kind===1?'minor':'replace',operatingLimit:old?.operatingLimit??500,owner:old?.owner??0,tool:old?.tool??0}
   const err=configureStrategy(s,a,options);if(err)return err
  }else if(old)return 'The live strategy revision workflow is required.'
  else{a.policy=kind;a.interval=interval}
 }
 record.adopted={hour:s.h,asset:a.i,kind:p.kind,value:p.value,description:p.description}
 if(typeof log==='function')log(s,'Experiment '+id+' approved · '+p.description)
 return ''
}
export function recheckEvidence(s,record){const a=s.assets.find(x=>x.i===record.asset);if(!a||identity(s)!==record.campaign)throw Error('Original asset/campaign not available.');return experimentEvidence(s,a,record.input.protocol)}
export function observationDifference(record,current){const prev=Object.fromEntries(record.evidence.rows);return current.rows.map(([name,v])=>[name,prev[name]??null,v,typeof v==='number'&&typeof prev[name]==='number'?v-prev[name]:null])}

// Score the experimental process, not the size or sign of a simulated saving.
export function experimentRubric(record,answer=null){
 const b=record?.result,c=record?.confirmation?.result,a=b?.audit,n=b?.replications??0,win=b?.recommendation??0
 const paired=!!a&&a.orders.length===n&&a.orders.every(o=>o.length===3&&new Set(o).size===3&&o.every(x=>[0,1,2].includes(x)))
 const criteria=[
 ['Seeded randomized arm execution and paired episodes',15,paired],
 ['At least 12 matched replications',15,n>=12],
 ['A comparison with at least two distinct factor levels',10,(a?.distinctLevels??0)>=2],
 ['Single-factor control; preserved other model assumptions',15,a?.changed?.length===1&&a.controlled.length>=15],
 ['Financial cost and availability reconcile',15,a?.financialReconciled===true],
 ['Valid paired 95% intervals',10,a?.intervalsValid===true],
 ['Independent unchanged-design confirmation retained',10,!!c&&c.seed!==b.seed&&c.replications===n&&c.audit?.financialReconciled&&c.audit?.intervalsValid]
 ]
 let conclusion='unconfirmed'
 if(c){if(win&&c.recommendation===win&&b.rows[win].high<0&&c.rows[win].high<0)conclusion='supported';else conclusion='inconclusive'}
 const correct=answer!=null&&answer===conclusion
 criteria.push(['Interpretation matches recorded statistical evidence',10,correct])
 return {score:criteria.reduce((n,x)=>n+(x[2]?x[1]:0),0),criteria,conclusion,correct}
}
