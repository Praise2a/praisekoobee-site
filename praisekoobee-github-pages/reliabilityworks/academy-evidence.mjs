// Evidence checks verify recorded simulator activity, not real-world competence or authorship.
const count=(v)=>Array.isArray(v)?v.length:v&&typeof v==='object'?Object.keys(v).length:0
const list=v=>Array.isArray(v)?v:[]
const some=(v,fn)=>list(v).some(fn)
export function practicalCheck(s,i,assetIndex){
 const a=s.assets[assetIndex]??s.assets[0],r=s.rwRisk??{},e=s.enterprise??{},m=s.management??{},orders=list(s.orders),assetOrders=orders.filter(o=>o.i===a.i),logs=list(s.events)
 const match=(re)=>logs.find(x=>re.test(String(x[1])))
 const closed=assetOrders.filter(o=>o.state===5&&o.closed!=null),qualified=assetOrders.filter(o=>o.tech>=0&&o.when!=null&&o.duration>0&&o.state>=1&&o.state<6)
 const ins=list(s.inspections).filter(x=>x.i===a.i&&Array.isArray(x.values)&&x.values.length>1),surveys=list(a.surveys),readings=list(a.readings),runs=[...list(s.academyRuns),...list(m.experiments)]
 const run=(k)=>runs.filter(x=>k.includes(x.kind??x.type)&&(x.i??x.asset)===a.i)
 const recorded=(description,requirement,ids)=>({passed:ids.length>0,requirement,observed:ids.length?description+' · '+ids.slice(-3).join('; '):'No matching completed record yet',records:ids.slice(-3)})
 const rec=(desc,req,v,f=x=>x.id!=null?'ID '+x.id:x.at!=null?'Hour '+x.at:x.h!=null?'Hour '+x.h:'Recorded entry')=>recorded(desc,req,list(v).map(f))
 const event=(description,req,re)=>recorded(description,req,match(re)?['Hour '+match(re)[0]+' · '+String(match(re)[1]).slice(0,120)]:[])
 const campaign=(req,min=24)=>recorded('Campaign advanced',req,s.h>=min&&s.history?.length?['Hour '+s.h+'; '+s.history.length+' daily records']:[])
 const plan=()=>recorded('Stored maintenance strategy','Save an explicit PM/inspection plan for the selected asset.',a.plan?.revision!=null?['Inspection revision '+a.plan.revision]:a.servicePlan?.revision!=null?['Service revision '+a.servicePlan.revision]:a.strategy?.history?.length?['Strategy revisions '+a.strategy.history.length]:a.policyConfig?['Policy configuration stored']:[])
 const inspection=()=>rec('Submitted inspection','Complete and submit the selected asset’s inspection with recorded readings and findings.',ins,x=>'Asset '+x.i+' · hour '+x.at+' · revision '+x.revision)
 const survey=()=>rec('Recorded condition survey','Record a condition survey for the selected asset in Diagnostic lab.',surveys,x=>'Asset '+a.i+' · hour '+x.h)
 const order=()=>rec('Verified work-order closure','Complete and verify a work order for the selected asset.',closed,x=>'WO '+x.id+' closed at '+x.closed)
 const planning=()=>rec('Scheduled work','Plan/schedule at least one selected-asset job with technician, time and duration.',qualified,x=>'WO '+x.id+' · hour '+x.when)
 const trend=()=>recorded('Repeated observations','Record at least two selected-asset observations at different simulated hours.',new Set(readings.map(x=>x[0])).size>1?[''+readings.length+' observations; hours '+readings[0][0]+'–'+readings.at(-1)[0]]:[])
 const runCheck=(k,req)=>rec('Completed analytical run',req,run(k),x=>(x.kind??x.type)+' run at '+(x.h??x.at??'recorded hour'))
 const risk=()=>rec('Saved risk worksheet','Save a complete FMEA or RCM decision for the selected asset.',[...list(r.fmea),...list(r.rcm)].filter(x=>x.i===a.i))
 const rca=()=>rec('Saved investigation','Save an investigation for the selected asset including cause and evidence.',list(r.investigations).filter(x=>x.i===a.i&&x.problem&&x.evidence))
 const budget=()=>recorded('Budget/financial record','Save period budget, capital proposal or recorded finance expenditure.',[...Object.keys(e.monthBudgets??{}).map(x=>'Budget '+x),...list(e.capitalProjects).map(x=>'Capital proposal '+(x.id??x.name??'')),...list(e.ledger).filter(x=>x.kind!=='Opening migration').map(x=>'Ledger hour '+x.h)].filter(Boolean))
 const policyExperiment=()=>runCheck(['experiment','pm','pf','compare'],'Complete a valid comparison run in Experiments, PM review or P–F study.')
 const qualification=()=>recorded('Workforce development/change','Record workforce training, review or recruitment rather than count the opening staff.',[...list(e.staffReviews).map(x=>'Staff review '+(x.h??'')),...s.staff.filter(t=>t.name?.startsWith('Contractor')).map(t=>t.name),...(match(/train(ing|ed)|recruit|hired/i)?['Activity hour '+match(/train(ing|ed)|recruit|hired/i)[0]]:[])])
 const stock=()=>rec('Recorded stock movement','Record a stock count, transfer or purchase/reservation movement in Stores.',[...list(s.moves),...list(s.binTransfers),...list(s.rebuildLedger)],x=>Array.isArray(x)?'Hour '+x[0]+' · part '+x[1]:'Hour '+(x.h??'recorded'))
 const stats=()=>runCheck(['statistics','life'],'Complete a valid statistics or lifetime study and save the result.')
 const checks=[
  ()=>campaign('Advance at least one modeled day and review the produced maintenance report.'),survey,order,plan,
  ()=>recorded('Asset record reviewed','Register or edit a selected asset master record.',a.masterRevisions?.length?['Master revision '+a.masterRevisions.length+' · asset '+a.i]:[]),trend,
  ()=>rec('Authorization record','Obtain a simulated recorded safety authorization; real work is outside scope.',[...list(r.permits).filter(x=>x.asset===a.i),...assetOrders.filter(x=>x.clearance!=null)]),
  inspection,
  ()=>recorded('Asset documentation','Attach a controlled training document to the selected asset or record.',[...list(a.documents).filter(x=>!x.archived).map(x=>x.name??'Asset document'),...list(a.master?.documents).filter(x=>!x.archived).map(x=>x.name??'Master document'),...list(s.documents).filter(x=>x.i===a.i||x.asset===a.i).map(x=>x.name??'Document')]),
  ()=>campaign('Advance one day and review shift or daily performance report.'),
  plan,plan,plan,inspection,survey,planning,planning,survey,()=>policyExperiment(),()=>recorded('PM program evidence','Record both a submitted inspection and verified maintenance closure on the selected asset.',ins.length&&closed.length?['Inspection hour '+ins.at(-1).at,'WO '+closed.at(-1).id]:[]),
  ()=>rec('Work identification record','Create a work request linked to the selected asset.',assetOrders),
  ()=>rec('Request review','Approve/reject or progress a selected-asset work request with a recorded review.',assetOrders.filter(x=>x.reviewed!=null||x.reviewStatus||x.state>=1)),
  order,planning,
  ()=>recorded('Frozen schedule','Save a frozen weekly schedule with at least one planned work order.',Object.entries(s.frozen??{}).filter(([,v])=>list(v).length).map(([k,v])=>'Week '+k+' · '+v.length+' scheduled orders')),
  qualification,planning,stock,
  ()=>rec('Procurement decision','Record a procurement request and approval, shipment or receipt.',[...list(s.requests).filter(x=>x.state!=='Pending'),...list(s.deliveries)]),
  planning,
  survey,()=>runCheck(['pf'],'Complete a valid P–F detection study.'),
  survey,()=>runCheck(['diagnostic','spectrum'],'Capture a diagnostic waveform/spectrum and retain the run.'),survey,survey,survey,survey,trend,
  ()=>recorded('Predictive investigation evidence','Save a condition survey and linked selected-asset work order.',surveys.length&&assetOrders.length?['Survey hour '+surveys.at(-1).h,'WO '+assetOrders.at(-1).id]:[]),
  stats,()=>campaign('Advance one day to record operating exposure and any failure/repair history.'),stats,stats,stats,
  ()=>runCheck(['statistics','experiment'],'Save a valid reliability block/series-parallel or experiment run.'),
  risk,rca,rca,
  ()=>recorded('Controlled improvement outcome','Complete a matched baseline comparison or saved experimental confirmation.',m.baselineScenario?.result?['Matched baseline comparison recorded']:run(['experiment','compare']).length?['Completed controlled trial']:[]),
  risk,
  ()=>rec('TPM improvement action','Close a saved TPM action with evidence.',list(r.tpm).filter(x=>x.i===a.i&&x.done)),
  policyExperiment,policyExperiment,policyExperiment,policyExperiment,stats,budget,
  ()=>recorded('Shutdown decision evidence','Complete the shutdown simulation or save a frozen/closed shutdown record.',r.shutdown?.complete||r.shutdown?.finished||r.shutdown?.status==='Complete'||r.shutdown?.status==='Completed'?['Shutdown marked complete']:r.shutdown?.history?.length?['Shutdown history entries '+r.shutdown.history.length]:[]),
  ()=>recorded('Project resource/verification evidence','Record a shutdown or maintenance project action and verified selected-asset work.',closed.length&&(r.shutdown||s.tasks?.some(t=>t.closed))?['Closed WO '+closed.at(-1).id,'Project/action recorded']:[]),
  qualification,budget,budget,budget,budget,qualification,
  ()=>recorded('Asset lifecycle decision','Capture a saved lifecycle investment or master record.',[...list(e.capitalProjects).map(x=>'Capital proposal '+(x.id??x.name??'')),...(a.master&&Object.keys(a.master).length?['Selected asset master recorded']:[])]),
  ()=>rec('Recorded safety or maintenance audit','Save an audit or submitted inspection record.',[...list(r.audits),...ins]),
  ()=>rec('Portfolio decision','Record regional/corporate portfolio assessment or management review.',[...list(m.portfolio),...list(m.reviews)]),
  ()=>recorded('Annual campaign report','Advance a simulated year and obtain the campaign performance evidence.',s.h>=8760&&s.history?.length?['Hour '+s.h+' · '+s.history.length+' daily records']:[])
 ]
 const result=(checks[i]??(()=>campaign('Advance campaign and capture a report.')))()
 return {...result,campaignHour:s.h,asset:a.i,module:i+1,provisional:!result.passed,feedback:result.passed?'Matching simulator activity exists. Review the learner’s notes and the linked record; this check does not establish quality of the physical work or learner authorship.':'Provisional practical assessment. Complete the required simulated task, then recapture evidence; learner notes alone do not establish competence.'}
}
