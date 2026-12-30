import {bindLiveShutdown,syncLiveLinks,substituteLiveAsset,mobilizationNeed,mobilizeLive,authorizeLiveOvertime,reviewLiveRequests,reviseChangedLiveRequests,reserveLiveMaterials,planLiveSchedule,reviseDisruptedPlans,extendLiveWindow,liveReadiness,approveLiveReadiness,authorizeLivePermits,startLiveReady,verifyLiveJobs,advanceLiveShutdown,resolveLiveDisruption,liveMetrics,acceptLiveShutdown} from './shutdown-live.mjs?v=rw7'
/* Scoped state-backed worksheets and interactive shutdown console. */
import {riskBook,defaults,riskValue,classFor,rpn,priority,saveCriticality,fmeaSave,rcmDecision,saveRCM,linkImprovement,autonomousPlan,pillars,permitTypes,permitChecklist,approvePermit,handback,latestPermit,setSafetyStrict,declareHazards,requiredPermitTypes,raiseSafetyHold,releaseSafetyHold,activeSafetyHolds,recordSafetyIncident,closeSafetyIncident,faultTree,pareto,recurringRate,newShutdown,advanceShutdown,resolveShutdown,shutdownMetrics,scheduleRisk} from './risk-system.mjs?v=rw7'
import {tag,names,parts,health,bad,request,log,date,stages,inspect,checks} from './engine.mjs?v=rw7'
let selectedPermitWO=0,page='criticality',selectedFmea=null,selectedRca=null,permitType=0,selectedHandback=null,shutdownRisk=null,shutdownRiskSource=null,photoDraft=null,scenarioDraft=null,draftAsset=null
const $=id=>document.getElementById(id),val=id=>Number($(id)?.value),str=id=>String($(id)?.value??''),ck=id=>!!$(id)?.checked
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),clean=v=>String(v??'').replace(/[<>&]/g,'').trim().slice(0,1200)
const num=(v,d=1)=>v==null||!Number.isFinite(v)?'—':v.toLocaleString('en-US',{maximumFractionDigits:d}),money=v=>'$'+num(v,0),pct=x=>num(x*100)+'%'
const asset=s=>tag(s.i)+' · '+names[s.i%10],namesFor=s=>s.staff.map(x=>x.name)
const b=(t,a,v='',cls='')=>'<button class="'+cls+'" data-a="rx'+a+'" data-v="'+esc(v)+'">'+esc(t)+'</button>'
const select=(id,arr,v=0,label=id)=>'<label>'+esc(label)+' <select id="'+id+'">'+arr.map((x,i)=>'<option value="'+i+'" '+(Number(v)===i?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>'
const inp=(id,label,v='',type='text',min='',max='',step='')=>'<label>'+esc(label)+' <input id="'+id+'" type="'+type+'" value="'+esc(v)+'" '+(type==='text'?'maxlength="1200"':'min="'+min+'" max="'+max+'" step="'+(step||'1')+'"')+'></label>'
const text=(id,label,v='')=>'<label class="rxtext">'+esc(label)+'<textarea id="'+id+'" rows="2" maxlength="1200">'+esc(v)+'</textarea></label>'
const chk=(id,t,v=false)=>'<label><input id="'+id+'" type="checkbox" '+(v?'checked':'')+'>'+esc(t)+'</label>'
const card=(t,h)=>'<article class="rxcard"><h3>'+esc(t)+'</h3>'+h+'</article>'
const tip=t=>'<p class="tip">'+esc(t)+'</p>'
const table=(head,rows)=>'<div class="scroll rxtable"><table><thead><tr>'+head.split('|').map(t=>'<th>'+esc(t)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(t=>'<td>'+t+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const cells=r=>r.map(esc)
const fields=['Safety','Environment','Production','Quality','Maintenance cost','Spare availability','Repair duration','Lack of redundancy','Regulatory']
const rating=(id,t,v=1,max=5)=>inp(id,t,v,'number',1,max)
const staff=(s,p='rxowner',v=0)=>select(p,namesFor(s),v,'Responsible person')
const actionData=(s,p='rx',r={})=>staff(s,p+'owner',r.owner)+inp(p+'deadline','Deadline (campaign h)',Math.max(s.h,r.deadline??s.h+48),'number',s.h,1e8)+inp(p+'budget','Approved budget ($)',r.budget??0,'number',0,1e8)
const recordFields=(p='rx')=>({owner:val(p+'owner'),deadline:val(p+'deadline'),budget:val(p+'budget')})
const navAsset=(s,i)=>select('rxasset',s.assets.map(asset),i,'Equipment')+b('Select asset','selectAsset')
const link=t=>'<button data-a="go" data-v="'+esc(t)+'">'+esc(t)+'</button>'
const headersFor=(title,labels,a)=>'<div class="row"><b>'+esc(title)+'</b>'+labels.map(([k,v])=>b(v,'subpage',k,page===k?'active':'')).join('')+'</div>'
const riskViews=[['criticality','Criticality & risk'],['fmea','FMEA worksheet'],['rcm','RCM decisions']]
function matrix(book,s,r){
 let rows=[]
 for(let p=5;p>=1;p--){
  rows.push([esc(p),...Array.from({length:5},(_,j)=>{let c=j+1,k=p*c,cl=k>=15?'high':k>=6?'med':'low',count=Object.values(book.criticality).filter(x=>(x.verified?x.rp:x.p)===p&&Math.max(...(x.verified?x.rc:x.c))===c).length
   return '<button class="rxmatrix '+cl+(p===r.p&&c===Math.max(...r.c)?' selected':'')+'" title="Set likelihood '+p+', production consequence '+c+'" data-a="rxmatrix" data-v="'+p+'-'+c+'">'+k+'<small>'+count+' assets</small></button>'
  })])
 }
 return table('Likelihood|1|2|3|4|5',rows)
}
function criticality(s,i){
 const book=riskBook(s),a=s.assets[i],r=book.criticality[i]||defaults(a)
 const rows=s.assets.map(a=>{const x=book.criticality[a.i]||defaults(a),p=x.verified?x.rp:x.p,c=x.verified?x.rc:x.c;return {a,p,c,k:riskValue(p,c),cl:classFor(p,c,x.override),reviewed:!!book.criticality[a.i]}}).sort((a,b)=>a.cl.localeCompare(b.cl)||b.k-a.k)
 return card('Equipment criticality · '+asset(a),navAsset(s,i)+tip('Likelihood and consequence scale 1=low, 5=severe. Risk is likelihood × maximum consequence. A≥15, B≥6, C<6; safety/regulatory 5 or mandatory override remains A. Residual ratings replace baseline only when verified.')+
 '<div class="rxgrid">'+rating('rxp','Likelihood',r.p)+fields.map((t,j)=>rating('rxc'+j,t,r.c[j])).join('')+chk('rxoverride','Mandatory safety or regulatory override',r.override)+'</div><h4>Five-by-five risk matrix · reviewed assets</h4>'+matrix(book,s,r)+
 '<h4>Mitigation and residual assessment</h4>'+text('rxmitigation','Mitigation, measured evidence and follow-up',r.mitigation)+actionData(s,'rxcost',r)+'<div class="rxgrid">'+rating('rxrp','Residual likelihood',r.rp)+fields.map((t,j)=>rating('rxrc'+j,'Residual '+t,r.rc[j])).join('')+'</div>'+chk('rxverified','Mitigation implemented and verified against evidence',r.verified)+b('Save & apply criticality','saveCritical','','primary')+(book.criticality[i]?b('Assign mitigation to action board','linkCriticalTask')+b('Link mitigation to CMMS','linkCriticalWO')+'<p>Linked action '+esc(r.task??'—')+' · WO '+esc(r.wo??'—')+'</p>':'')+
 '<p>Initial risk <b>'+riskValue(r.p,r.c)+' ('+classFor(r.p,r.c,r.override)+')</b> · Residual risk <b>'+riskValue(r.rp,r.rc)+' ('+classFor(r.rp,r.rc,r.override)+')</b> · '+(r.verified?'Verified':'Unverified')+'</p><h4>Reassessment history</h4>'+table('Hour|Initial|Residual|Verified',(r.review||[]).map(t=>cells([t.h,riskValue(t.p,t.c),riskValue(t.rp,t.rc),t.verified?'Yes':'No']))))+
 card('Fleet ranking · A/B/C',table('Equipment|Risk score|Class|Status',rows.map(x=>[b(asset(x.a),'selectAsset',x.a.i),x.k,'<span class="rxpill '+(x.cl==='A'?'high':x.cl==='B'?'med':'low')+'">'+x.cl+'</span>',x.reviewed?'Reviewed':'Provisional'])))
}
const fmeaKeys=['function','functional','mode','effect','cause','prevent','detect','action','evidence']
const fmeaLabels=['Required function','Functional failure','Failure mode','Effects (local/plant/customer)','Possible cause','Prevention controls','Detection controls','Recommended action','Verification evidence']
function fmea(s,i){
 const a=s.assets[i],book=riskBook(s),found=book.fmea.find(r=>r.id===selectedFmea&&r.i===i),r=found||{part:bad(a),function:'Maintain required '+names[i%10].toLowerCase()+' function',functional:'Loss of required function',mode:parts[bad(a)]+' deterioration',effect:'Production interruption; review other consequences',cause:'Unverified',prevent:'Current scheduled maintenance',detect:'Condition inspection',action:'Validate cause and review maintenance plan',x:[7,4,5],rx:[7,3,3],owner:0,deadline:s.h+72,budget:0,evidence:'',verified:false}
 return card('Failure Mode & Effects Analysis · '+asset(a),navAsset(s,i)+b('New worksheet','newFMEA')+tip('RPN = severity × occurrence × detection. High severity must be reviewed even when RPN is low. Priority uses a disclosed training heuristic, not an official proprietary Action Priority table.')+
 select('rxpart',parts,r.part,'Component')+'<div class="rxgrid">'+fmeaKeys.map((k,j)=>text('rxf'+k,fmeaLabels[j],r[k])).join('')+'</div><h4>Initial & proposed ratings (1–10)</h4><div class="rxgrid">'+['Severity','Occurrence','Detection'].map((t,j)=>rating('rxf'+j,t,r.x[j],10)).join('')+['Severity','Occurrence','Detection'].map((t,j)=>rating('rxfr'+j,'Revised '+t,r.rx[j],10)).join('')+'</div>'+actionData(s,'rxf',r)+chk('rxfverified','Action implemented and evidence verified',r.verified)+b('Save FMEA & assessment','saveFMEA','','primary')+(found?b('Assign FMEA action to ledger','linkFMEATask')+b('Link FMEA action to CMMS','linkFMEAWO')+'<p>Linked action '+esc(found.task??'—')+' · WO '+esc(found.wo??'—')+'</p>':'')+b('Print FMEA report','print')+
 '<p>Initial RPN <b>'+rpn(r.x)+'</b> ('+priority(r.x)+') · Proposed residual <b>'+rpn(r.rx)+'</b> ('+priority(r.rx)+') · '+(r.verified?'Verified':'Unverified')+'</p><div class="rxbar"><span style="width:'+rpn(r.x)/10+'%">'+rpn(r.x)+'</span></div><div class="rxbar residual"><span style="width:'+rpn(r.rx)/10+'%">'+rpn(r.rx)+'</span></div>')+
 card('FMEA action ledger',table('ID|Asset|Part|Mode|RPN|Priority|Residual|Owner|Deadline|Budget|Action status',book.fmea.map(x=>[b('FMEA '+x.id,'openFMEA',x.id),esc(tag(x.i)),esc(parts[x.part]),esc(x.mode),rpn(x.x),esc(priority(x.x)),rpn(x.rx),esc(s.staff[x.owner]?.name),esc(date(s,x.deadline)),money(x.budget),x.verified?'Verified':x.deadline<s.h?'Overdue':'Open'])))+tip('Existing basic FMEA records remain available below.')
}
const rcmKeys=['function','functional','cause','effect','consequences','proactive','fallback']
const rcmLabels=['1. Required function and performance standard','2. Functional failure','3. Failure mode / cause','4. What happens on failure?','5. Why does the failure matter?','6. What can predict or prevent failure?','7. Default action if proactive task unsuitable']
function rcm(s,i){
 const b0=riskBook(s),r=b0.rcm.filter(x=>x.i===i).at(-1)||{function:'Maintain required '+names[i%10].toLowerCase()+' function',functional:'Loss of output or quality',cause:parts[bad(s.assets[i])]+' deterioration',effect:'Temporary line interruption',consequences:'Review safety, environment and production',proactive:'Condition monitoring and interval service',fallback:'Engineering review if no feasible preventive task',consequence:2,detectable:true,ageRelated:true,feasible:true,restore:false,taskCost:200,frequency:12,failCost:14500,failProb:.2,interval:500}
 const d=rcmDecision(r)
 return card('RCM information & decision worksheet · '+asset(s.assets[i]),navAsset(s,i)+tip('Complete all seven questions. Safety and hidden protective functions are not accepted on economic grounds alone. The training tree selects a feasible proactive task or escalates design/operational review.')+
 '<div class="rxgrid">'+rcmKeys.map((k,j)=>text('rxrcm'+k,rcmLabels[j],r[k])).join('')+'</div>'+
 select('rxconsequence',['Hidden protective function','Safety / environment','Operational','Non-operational economic'],r.consequence,'Consequence')+chk('rxdetect','Detectable deterioration',r.detectable)+chk('rxage','Age-related mechanism',r.ageRelated)+chk('rxfeasible','Technically feasible task',r.feasible)+chk('rxrestore','Restoration rather than replacement',r.restore)+
 '<div class="rxgrid">'+inp('rxTaskCost','Cost per task ($)',r.taskCost,'number',0,1e8)+inp('rxFrequency','Tasks per year',r.frequency,'number',0,8760)+inp('rxFailCost','Expected failure cost ($)',r.failCost,'number',0,1e8)+inp('rxFailProb','Annual failure probability (0–1)',r.failProb,'number',0,1,'.01')+inp('rxInterval','Proactive interval (h)',r.interval,'number',24,5000)+inp('rxrcmThreshold','Condition threshold (%)',r.threshold??50,'number',10,95)+inp('rxrcmLead','Predictive lead (h)',r.lead??72,'number',1,720)+staff(s,'rxrcmowner',r.owner??0)+'</div>'+
 '<p><b>Last assessed decision: '+esc(d.decision)+'</b> · '+esc(d.reason)+' Annual task cost '+money(d.cost)+' vs estimated annual failure exposure '+money(d.benefit)+'.'+(d.service?' Actual planned service '+esc(d.service)+'; applying creates a new approved strategy revision.':'')+'</p>'+b('Evaluate & save','saveRCM')+b('Evaluate & apply feasible policy','applyRCM','','primary')+b('Print RCM implementation report','print'))+
 card('RCM decision register',table('Asset|Hour|Consequence|Decision|Task cost|Failure exposure|Implementation|Reason',b0.rcm.map(x=>cells([tag(x.i),x.at,['Hidden','Safety / environment','Operational','Economic'][x.consequence],x.decision,money(x.cost),money(x.benefit),x.applied?'Applied revision '+x.revision:'Assessment only',x.reason]))))
}
const fish=['Method','Machine','Material','Measurement','People','Environment']
const eight=['Team','Problem description','Containment','Verified root cause','Corrective action selection','Implement and validate','Prevent recurrence','Recognize and close']
const caseKits=[
 {name:'Live campaign evidence',problem:'',data:[]},
 {name:'Recurring bearing damage',problem:'Training case: a drive-end bearing was replaced twice in 60 days; vibration rose again. Investigate why the corrective repair did not prevent recurrence.',data:[['Previous replacement','Two work orders, similar failure mode'],['Recent inspection','Vibration rose at drive end; lubricant sample contains debris'],['Maintenance history','Seal replaced on first intervention only; route change not recorded'],['Operator statement','Abnormal sound observed after high-load shift']]},
 {name:'Intermittent position sensor trips',problem:'Training case: intermittent position alarms stop a production cell during the afternoon shift. Distinguish a drifting sensor from an actual process problem.',data:[['Alarm','Trips clustered after afternoon warm-up'],['Reference measurement','Reference stable during fault reproduction'],['Inspection','Connector intermittency observed during approved check'],['Maintenance history','A harness reroute was completed before first event']]},
 {name:'Cooling system underperformance',problem:'Training case: equipment temperature increases during production while coolant demand stays constant. Use pressure, flow and maintenance history to assess alternative causes.',data:[['Trend','Flow declined from 50 to 31 L/min'],['Pressure trend','Pressure differential rose during same interval'],['Inspection','Filter found partially obstructed in training inspection'],['Operator statement','Temperature alarms follow restart after cleaning work']]}
]
const validPhoto=x=>x?.data&&/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x.data)&&x.data.length<420000
const photoMarkup=x=>validPhoto(x)?'<figure><img style="max-width:min(100%,430px);max-height:280px;border-radius:8px" alt="Locally attached investigation evidence" src="'+x.data+'"><figcaption>'+esc(x.name)+' · local evidence</figcaption></figure>':'<p>No photo attached. Optional local JPG, PNG or WebP, ≤300 KB. Saved only in this campaign and exported backup.</p>'
if(typeof document!=='undefined')document.addEventListener('change',e=>{
 if(e.target.id!=='rxphotoFile')return
 const file=e.target.files?.[0],out=$('rxphotoPreview')
 if(!file)return
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>300000){if(out)out.textContent='Choose JPG, PNG or WebP no larger than 300 KB.';return}
 const reader=new FileReader();reader.onload=()=>{const x={name:clean(file.name),data:String(reader.result)};if(validPhoto(x)){photoDraft=x;if($('rxphotoPreview'))$('rxphotoPreview').innerHTML=photoMarkup(x)}};reader.readAsDataURL(file)
})
function rcaFishbone(x){
 const width=790,height=310,labels=['Method','Machine','Material','Measurement','People','Environment']
 const trim=t=>safeSvg(t,24)
 const lines=labels.map((name,j)=>{const top=j<3,col=j%3,px=76+col*188,py=top?58:252,end=px+120,slope=top?1:-1
 const value=x.fish?.[j]||'Not assessed';return '<g><title>'+esc(name+': '+value)+'</title><rect x="'+(px-27)+'" y="'+(py-32)+'" width="155" height="45" rx="6" fill="#edf5f5" stroke="#8bb7b6"/><text x="'+(px+50)+'" y="'+(py-14)+'" text-anchor="middle" font-weight="700">'+name+'</text><text x="'+(px+50)+'" y="'+(py+2)+'" text-anchor="middle" font-size="10">'+trim(value)+'</text><path d="M'+(px+30)+' '+(py+slope*14)+' L'+end+' 155" stroke="#1a716c" stroke-width="2" fill="none"/></g>'}).join('')
 return '<svg viewBox="0 0 '+width+' '+height+'" role="img" aria-label="Ishikawa fishbone diagram of recorded potential causes" style="width:100%;background:#f8fbfb;border:1px solid #d8e5e5;border-radius:8px"><path d="M30 155H646" stroke="#174a53" stroke-width="4"/><path d="M630 146L646 155L630 164Z" fill="#174a53"/>'+lines+'<rect x="648" y="119" width="137" height="72" rx="8" fill="#174a53"/><text x="716" y="145" style="fill:white" text-anchor="middle" font-weight="700">Effect / problem</text><text x="716" y="163" style="fill:white" text-anchor="middle" font-size="10">'+trim(x.problem||'Undefined problem')+'</text><title>'+esc(x.problem||'Problem not defined')+'</title></svg><p>Saved branches are potential causes, not verified findings. Review evidence independently before linking a corrective action.</p>'
}
function safeSvg(v,n){const t=String(v??'').trim();return esc(t.length>n?t.slice(0,n-1)+'…':t)}
function rcaFaultTree(x){
 const p=faultTree(x.pa,x.pb,x.gate)
 return '<svg viewBox="0 0 580 225" role="img" aria-label="Two-event simplified fault tree with probability calculation" style="width:100%;background:#f6fafb;border:1px solid #d8e2e7;border-radius:8px"><rect x="185" y="12" width="210" height="53" rx="7" fill="#174a53"/><text x="290" y="33" text-anchor="middle" style="fill:white" font-weight="700">Top event probability</text><text x="290" y="51" text-anchor="middle" style="fill:white">'+pct(p)+'</text><path d="M290 65V80 M290 110V133H145V153 M290 133H435V153" stroke="#537884" stroke-width="2" fill="none"/><rect x="263" y="80" width="54" height="30" rx="15" fill="#dbefec" stroke="#40867f"/><text x="290" y="100" text-anchor="middle" font-weight="700">'+esc(x.gate)+'</text><rect x="63" y="153" width="164" height="50" rx="7" fill="#e8f0f4" stroke="#83a6ba"/><text x="145" y="174" text-anchor="middle">Basic event A</text><text x="145" y="191" text-anchor="middle">'+pct(x.pa)+'</text><rect x="353" y="153" width="164" height="50" rx="7" fill="#e8f0f4" stroke="#83a6ba"/><text x="435" y="174" text-anchor="middle">Basic event B</text><text x="435" y="191" text-anchor="middle">'+pct(x.pb)+'</text></svg>'
}
function failureAnalysis(s,i){
 const book=riskBook(s),a=s.assets[i],x=book.investigations.find(x=>x.id===selectedRca&&x.i===i)||{problem:'Abnormal '+parts[bad(a)].toLowerCase()+' condition at '+tag(i),why:['','','','',''],fish:['','','','','',''],changes:'',barriers:'',physical:'',human:'',organizational:'',statement:'',evidence:'',photoRef:'',action:'',followup:'',d8:Array(8).fill(''),owner:0,deadline:s.h+48,budget:0,baselineFails:a.fail,baselineHours:a.hours,gate:'OR',pa:.2,pb:.1,closed:false,verified:false}
 const p=pareto(s,i),max=Math.max(1,...p.map(t=>t.count)),related=s.orders.filter(o=>o.i===i),events=(s.events||[]).filter(e=>String(e[1]).includes(tag(i))).slice(0,30),r=inspect(s,a)
 if(draftAsset!==i){draftAsset=i;photoDraft=null;scenarioDraft=null}
 const scenario=caseKits[scenarioDraft??x.trainingScenario??0]||caseKits[0],shot=photoDraft??x.photo
 return card('Root cause investigation · '+asset(a),navAsset(s,i)+b('New investigation','newRCA')+select('rxscenario',caseKits.map(x=>x.name),scenarioDraft??x.trainingScenario??0,'Investigation case')+b('Load selected case evidence','loadScenario')+'<div id="rxscenarioEvidence">'+(scenario.data.length?tip('Synthetic case exercise; evidence below is not from your live campaign.')+table('Evidence|Training observation',scenario.data.map(cells)):'<p>Live campaign evidence selected.</p>')+'</div>'+tip('This worksheet separates evidence, possible causes and verified root cause. Example questions are not evidence. Link actual simulated work, readings, statements and evidence references; validate recurrence after sufficient operating exposure.')+
 '<p>Observed failures '+a.fail+' · Operating hours '+num(a.hours)+' · Wear '+num(100-health(a))+'% · Last reading '+esc(date(s,r[0]))+'</p>'+text('rxproblem','Problem and immediate containment',x.problem)+
 '<h4>Evidence and timeline</h4>'+table('Hour|Event',events.map(e=>[e[0],esc(e[1])]))+table('Work order|Type|Component|State|Start|Closed',related.map(o=>cells([o.id,o.kind,parts[o.part],stages[o.state],o.start??'—',o.closed??'—'])))+
 table('Signal|Current reading',[['Temperature',num(r[1])+' °C'],['Vibration',num(r[2])+' mm/s'],['Contamination',num(r[3])+' ppm'],['Health',num(r[4])+'%']].map(cells))+
 '<div class="rxgrid">'+text('rxstatement','Operator / technician statement (simulated observation)',x.statement)+text('rxevidence','Evidence, failure tests and reference IDs',x.evidence)+text('rxphoto','Photo/document reference (local identifier)',x.photoRef)+'</div><label>Attach local failure photo <input type="file" id="rxphotoFile" accept="image/jpeg,image/png,image/webp"></label>'+b('Remove attached photo','removePhoto')+'<div id="rxphotoPreview">'+photoMarkup(shot)+'</div><h4>Pareto · repair work orders by component</h4>'+table('Component|Repairs|Frequency|Cumulative',p.map(y=>[esc(y.name),y.count,'<div class="rxbar"><span style="width:'+y.count/max*100+'%">'+y.count+'</span></div>',pct(y.cumulative)]))+
 '<h4>Five Whys</h4><div class="rxgrid">'+x.why.map((t,j)=>text('rxwhy'+j,'Why '+(j+1)+'? evidence link',t)).join('')+'</div><h4>Ishikawa / fishbone</h4><div class="rxgrid">'+fish.map((k,j)=>text('rxfish'+j,k,x.fish[j])).join('')+'</div>'+rcaFishbone(x)+
 '<h4>Event and causal factor review</h4><div class="rxgrid">'+text('rxchange','Change analysis: before / after',x.changes)+text('rxbarrier','Barrier analysis: expected / failed / improved',x.barriers)+text('rxphysical','Physical root cause',x.physical)+text('rxhuman','Human / work-system factor',x.human)+text('rxorganization','Organizational contributing factor',x.organizational)+'</div>'+
 '<h4>Fault tree (independent events training model)</h4>'+inp('rxpa','Event A probability',x.pa,'number',0,1,'.01')+inp('rxpb','Event B probability',x.pb,'number',0,1,'.01')+select('rxgate',['OR','AND'],x.gate==='AND'?1:0,'Gate')+'<p>Last top-event estimate: <b>'+pct(faultTree(x.pa,x.pb,x.gate))+'</b>; AND = A×B; OR = 1−(1−A)(1−B). Confirm independence before using.</p>'+rcaFaultTree(x)+
 '<h4>CAPA and effectiveness / A3</h4>'+text('rxaction','Corrective and preventive action',x.action)+actionData(s,'rxca',x)+text('rxfollowup','Follow-up evidence and recurrence monitoring',x.followup)+
 (scenario.data.length?'<p>Training case: document proposed effectiveness test and observation period; live campaign recurrence metrics are not applied to synthetic evidence.</p>':'<p>Baseline rate (failures/1,000 operating h): '+num(recurringRate(x.baselineFails,x.baselineHours))+'; post-investigation rate '+num(recurringRate(a.fail-x.baselineFails,a.hours-x.baselineHours))+'. No inference when exposure is zero.</p>')+chk('rxrcaverified','Evidence supports cause and implemented action',x.verified)+chk('rxrcaclosed','Effectiveness reviewed; close investigation',x.closed)+
 '<details><summary>8D structured report</summary><div class="rxgrid">'+eight.map((t,j)=>text('rxd'+j,'D'+(j+1)+' '+t,x.d8?.[j])).join('')+'</div></details>'+b('Save investigation','saveRCA','','primary')+(x.id?b('Assign CAPA to action board','linkRCATask')+b('Link CAPA to CMMS','linkRCAWO')+'<p>Linked action '+esc(x.task??'—')+' · WO '+esc(x.wo??'—')+'</p>':'')+b('Print RCA / A3 / 8D report','print'))+
 card('Investigation register',table('ID|Asset|Problem|Owner|Deadline|Status|Budget',book.investigations.map(x=>[b('RCA '+x.id,'openRCA',x.id),...cells([tag(x.i),x.problem,s.staff[x.owner]?.name,date(s,x.deadline),x.closed?'Closed':x.deadline<s.h?'Overdue':'Open',money(x.budget)])])))
}
const tpmActivities=['5S workplace organization','Cleaning and inspection standard','Abnormality tag','One-point lesson','Focused improvement project','Defect elimination campaign','Daily maintenance meeting','Early equipment / office improvement']
function tpm(s,i){
 const rb=riskBook(s),a=s.assets[i],skill=rb.skills[i]||{}
 return card('TPM · operator-centered improvement · '+asset(a),navAsset(s,i)+tip('Assign and document all eight pillar activities. Only authorized work is created in CMMS; operator checks are observations, not repairs or actual maintenance clearance.')+
 table('Pillar|Open|Completed',pillars.map((p,j)=>cells([p,rb.tpm.filter(t=>t.pillar===j&&!t.done).length,rb.tpm.filter(t=>t.pillar===j&&t.done).length])))+
 select('rxtpillar',pillars,0,'Pillar')+select('rxtactivity',tpmActivities,0,'Activity')+text('rxtstandard','Standard / one-point lesson and target')+actionData(s,'rxt')+b('Assign TPM action','saveTPM','','primary')+
 '<h4>5S audit & autonomous maintenance</h4>'+staff(s,'rxautoowner')+select('rxautoservice',['Cleaning','Lubrication','Visual inspection'],0,'Approved simulated operator-led task')+inp('rxautointerval','Calendar interval (h)',168,'number',1,87600)+chk('rxautoreview','Planner has reviewed simulated scope and operator competence')+b('Apply approved autonomous program to asset','applyAutonomous')+'<div class="rxgrid">'+['Sort','Set in order','Shine','Standardize','Sustain'].map((n,j)=>rating('rx5s'+j,n,3)).join('')+'</div>'+text('rx5sobs','Observed condition / action')+b('Record 5S audit','save5S')+
 text('rxtag','Abnormality description / observation')+select('rxtagseverity',['Minor','Major','Urgent'],1,'Tag priority')+staff(s,'rxtagowner')+b('Create tag','createTag')+b('Request corrective work from tag','tagWork')+
 '<h4>Operator skills matrix</h4>'+staff(s,'rxskillstaff')+rating('rxskill','Observed competence (1–5)',3)+select('rxskilltask',['5S','Inspection','Abnormality detection','One-point lesson','Quality standard'],0,'Skill')+b('Save training assessment','saveSkill')+
 table('Staff|Skill|Level|Hour',Object.values(skill).map(x=>cells([s.staff[x.staff]?.name,x.task,x.level,x.at])))+table('5S audit hour|Sort|Set in order|Shine|Standardize|Sustain|Score|Observation',(rb.fiveS||[]).filter(x=>x.i===i).map(x=>cells([x.at,...x.ratings,x.score+'%',x.text]))))+
 card('TPM action board and visual management',table('Asset|Pillar|Task|Owner|Deadline|Budget|Status',rb.tpm.map((x,j)=>[...cells([tag(x.i),pillars[x.pillar],x.task,s.staff[x.owner]?.name,date(s,x.deadline),money(x.budget)]),x.done?'Complete':b(x.deadline<s.h?'Overdue — verify':'Verify complete','finishTPM',j)]))+text('rxtverify','Completion evidence for selected action')+table('Tag|Asset|Priority|Observation|Owner|Status',rb.tags.map((x,j)=>[...cells([j+1,tag(x.i),x.priority,x.text,s.staff[x.owner]?.name]),x.closed?'Closed':b('Close / verified','closeTag',j)])))
}
function safety(s,i){
 const rb=riskBook(s),pending=s.orders.filter(o=>o.state<=2),verifiable=rb.permits.filter(x=>x===latestPermit(s,x.wo)&&x.status==='Approved'&&s.orders.find(o=>o.id===x.wo)?.state===4)
 const selected=pending[Math.min(selectedPermitWO,Math.max(0,pending.length-1))]
 const p=verifiable.find(x=>x.id===selectedHandback)||verifiable[0],required=permitChecklist(permitType)
 return card('Safety administration · simulated permits and incident review',tip('Training only. This does not establish safe real equipment or regulatory compliance. Real permits require site-specific procedures and authorized personnel. No simulation button authorizes real work.')+
 chk('rxstrict','Require documented permits for all work, including routine automation',rb.safetyStrict)+b('Save control','strictSafety')+
 '<h4>Documented task permit</h4>'+select('rxpermitwo',pending.map(o=>'WO '+o.id+' · '+tag(o.i)+' · '+o.kind),selectedPermitWO,'Pending order')+b('Load work scope','selectPermitWO')+'<p>Mandatory hazards: '+esc(selected?requiredPermitTypes(s,selected).map(t=>permitTypes[t]).join(', ')||'None declared; basic clearance unless strict mode enabled':'No pending work')+'</p><details><summary>Declare simulated hazard scenario before authorization</summary>'+permitTypes.map((t,j)=>chk('rxdeclare'+j,t)).join('')+text('rxdeclareevidence','Scenario assessment and evidence reference')+b('Declare required hazards','declareHazards')+'</details>'+select('rxpermittype',permitTypes,permitType,'Permit type')+b('Load permit checklist','setPermitType')+staff(s,'rxpermitowner')+text('rxjsa','Job safety analysis and job steps')+text('rxhazards','Task-specific hazards and required controls')+
 '<div class="rxgrid">'+required.map((t,j)=>chk('rxpermit'+j,t)).join('')+'</div><h4>Additional task-specific hazard approvals</h4>'+permitTypes.map((t,j)=>j===permitType?'':'<div class="row">'+chk('rxhazard'+j,'Include '+t)+chk('rxhazardok'+j,'Required controls reviewed')+'</div>').join('')+b('Approve simulated permit','savePermit','','primary')+
 (p?'<h4>Return-to-service verification · WO '+p.wo+'</h4>'+select('rxhandback',verifiable.map(x=>'WO '+x.wo+' · permit '+x.id),verifiable.indexOf(p),'Pending handback')+b('Select','setHandback')+['Maintenance scope verified','Functional and acceptance tests reviewed','Guarding/clearance and work-area review','Authorized handback documented'].map((t,j)=>chk('rxhb'+j,t)).join('')+text('rxhbevidence','Evidence of acceptance tests')+b('Verify simulated handback','saveHandback'):'<p>No approved permit currently awaiting return-to-service verification.</p>')+
 table('Permit|WO|Primary & extra hazard types|Reviewer|Status|Hour',rb.permits.map(x=>cells([x.id,x.wo,[x.type,...(x.extraTypes||[])].map(j=>permitTypes[j]).join(' / '),s.staff[x.owner]?.name,x.status,x.at]))))+
 card('Simulated emergency response · stop-work and recovery',tip('Fictional emergency control only. A declared hold blocks maintenance transitions and the affected line until separately reviewed; this is not a real emergency response procedure.')+navAsset(s,i)+staff(s,'rxholdowner')+text('rxholdevidence','Simulated report and response evidence')+b('Raise emergency stop-work hold','raiseHold')+table('Hold|Asset|Raised|Status', (rb.safetyHolds||[]).map(h=>cells([h.id,tag(h.i),date(s,h.raised),h.released?'Released':'STOP WORK'])))+(activeSafetyHolds(s).length?select('rxreleaseid',activeSafetyHolds(s).map(h=>'Hold '+h.id+' · '+tag(h.i)),0,'Hold for review')+staff(s,'rxreleaseowner')+['Authorized response review completed','Affected personnel and area reviewed','Residual risks and restart authorization reviewed'].map((t,j)=>chk('rxrelease'+j,t)).join('')+text('rxreleaseevidence','Evidence and authorization reference')+b('Review and clear simulated hold','releaseHold'):'<p>No active simulated emergency holds.</p>'))+
 card('Near misses, simulated violations & safety audits','<p><b>Safety activity</b> · Near misses '+rb.incidents.filter(x=>x.type==='Near miss').length+' · Serious simulated violations '+rb.incidents.filter(x=>x.severity==='Serious simulated violation').length+' · Corrective action completion '+(rb.incidents.length?pct(rb.incidents.filter(x=>x.closed).length/rb.incidents.length):'—')+' · Overdue '+rb.incidents.filter(x=>!x.closed&&x.deadline<s.h).length+'</p>'+navAsset(s,i)+select('rxincidenttype',['Near miss','Incident','Audit finding','Regulatory finding','Hazard report'],0,'Report type')+select('rxincidentsev',['Observation','Minor','Major','Serious simulated violation'],0,'Severity')+text('rxincidenttext','Report and evidence')+text('rxincidentaction','Containment, escalation and corrective action')+actionData(s,'rxinc')+b('Record incident','saveIncident')+
 '<h4>Safety inspection / audit</h4>'+['Permits and isolation records','Machine guarding and PPE','Emergency arrangements','Contractor training','Overdue safety-critical tasks','Incident corrective actions'].map((t,j)=>chk('rxaudit'+j,t)).join('')+text('rxauditmemo','Audit evidence / nonconformance')+b('Record audit','saveAudit')+
 table('Asset|Type|Severity|Report|Owner|Deadline|Status',rb.incidents.map((x,j)=>[...cells([tag(x.i),x.type,x.severity,x.text,s.staff[x.owner]?.name,date(s,x.deadline)]),x.closed?'Closed':b('Close with verification','closeIncident',j)+b('Assign corrective action','linkIncidentTask',j)+b('Link work order','linkIncidentWO',j)]))+text('rxincidentverify','Closure / effectiveness evidence')+text('rxincidentinvestigation','Documented cause investigation (required for Major or Serious)')+
 table('Hour|Audit score|Evidence',rb.audits.map(x=>cells([x.at,x.score+'%',x.text]))))
}
function shutdownNetwork(sh){
 const w=1280,h=630,points=new Map(),scale=31,offset=54
 const rows=sh.schedule.rows
 for(const t of rows){
  const pos=t.line?45+(t.line-1)*59:312,j=(t.id-2)%8+1,branch=t.line?([5,7].includes(j)?13:[4,6].includes(j)?-13:0):0
  points.set(t.id,{x:offset+t.es*scale,y:pos+branch,tx:offset+t.es*scale+22})
 }
 const lines=rows.flatMap(t=>t.deps.map(dep=>{const a=points.get(dep),b=points.get(t.id);return '<path d="M'+(a.x+41)+' '+a.y+' C'+(a.x+61)+' '+a.y+' '+(b.x-21)+' '+b.y+' '+b.x+' '+b.y+'" fill="none" stroke="'+(t.critical?'#a33b35':'#8eacb6')+'" stroke-width="'+(t.critical?'2':'1')+'" marker-end="url(#rxArrow)"/>'})).join('')
 return '<div class="scroll"><svg role="img" aria-label="Critical path network for 85 turnaround tasks" viewBox="0 0 '+w+' '+h+'" style="min-width:1000px;max-width:none;height:auto"><defs><marker id="rxArrow" markerWidth="5" markerHeight="5" refX="5" refY="2.5" orient="auto"><path d="M0 0 L5 2.5 0 5Z" fill="#768e96"/></marker></defs>'+lines+rows.map(t=>{const p=points.get(t.id);return '<g><title>'+esc(t.id+' '+t.name+' — ES '+t.es+', EF '+t.ef+', float '+t.slack)+'</title><rect x="'+p.x+'" y="'+(p.y-11)+'" width="41" height="22" rx="4" fill="'+(t.critical?'#f0b6b6':'#cbe6df')+'" stroke="'+(t.critical?'#9f342d':'#39827c')+'"/><text x="'+p.tx+'" y="'+(p.y+4)+'" font-size="10" text-anchor="middle">'+t.id+'</text></g>'}).join('')+'</svg></div><p>Unlevelled CPM network by earliest start and line. Hover over activity numbers for dependencies and timing; red nodes indicate critical activities.</p>'
}
function liveShutdownPanel(s,sh){
 const live=sh.live
 if(!live)return card('Link all 85 WBS activities to live CMMS',
  tip('Optional integrated execution. Creates distinct simulated work requests, retains unrelated orders, tracks actual campaign hours, permits, materials, crew, costs and verified job closures. The existing standalone practice remains separate.')+
  inp('rxlivestart','Campaign start hour',s.h,'number',s.h,s.h+87600)+chk('rxliveoutage','Approve a 72-hour planned production exclusion for all lines',true)+b('Bind 85 activities to live CMMS','bindLiveShutdown','','primary'))
 const m=liveMetrics(s,sh),staffing=mobilizationNeed(s,live),issues=liveReadiness(s,sh),orderFor=id=>s.orders.find(o=>o.id===live.links[id]?.wo)
 const rows=sh.rows.map(t=>{
  const o=orderFor(t.id),status=!o?'Unlinked':o.cancelled?'Rejected':stages[o.state]+(o.state===0?' / '+(o.approval||'Scope review'):'')+(o.state>=3&&o.start!=null?' · actual':'')
  return [t.id,esc(t.name),o?esc(tag(o.i)):'—',o?'WO '+o.id:'—',esc(t.deps.join(', ')||'—'),o?.state>0?esc(date(s,o.when)):'—',o?.start==null?'—':esc(date(s,o.start)),o?.closed==null?'—':esc(date(s,o.closed)),esc(status),esc(live.blocked[t.id]||live.planBlockers?.find(x=>x.startsWith(t.id+':'))||live.executionBlockers?.find(x=>x.startsWith(t.id+':'))||'')]
 })
 return card('Live turnaround · campaign command center',
  tip('Training only. These actual campaign jobs execute through CMMS, not through the standalone challenge clock. The 72-hour exclusion stays fixed; approved overruns after its end incur line downtime until final simulated handback. All predecessor jobs and permits are enforced by the engine.')+
 '<div class="rxkpi">'+[['Linked',m.linked+'/85'],['Reviewed',m.approved+'/85'],['Planned',m.planned+'/85'],['Verified complete',m.completed+'/85'],['Elapsed',m.elapsed+' h'],['Earliest forecast',m.forecast==null?'Incomplete plan':m.forecast+' h'],['Actual overrun',m.late+' h'],['PV',money(m.pv)],['EV',money(m.ev)],['AC work consumption',money(m.ac)],['Budget',money(sh.budget)],['Budget variance',money(sh.budget-m.ac)],['Minimum forecast overrun',m.predictedLate==null?'—':m.predictedLate+' h'],['SPI',num(m.spi,2)],['CPI',num(m.cpi,2)],['Campaign cash change',money(m.cashDelta)],['Additional contribution exposure',money(m.late*sh.lossRate)]].map(([k,v])=>'<div>'+esc(k)+'<b>'+esc(v)+'</b></div>').join('')+'</div>'+
 '<p>Window '+esc(date(s,live.start))+' → '+esc(date(s,live.allowedEnd))+' · Original target '+esc(date(s,live.targetEnd))+' · '+(live.exclusion?'Planned production exclusion recorded.':'No full-plant exclusion selected.')+'</p>'+
 '<h4>1. Scope, resources, work requests</h4>'+
 b('Sync or retry missing WBS links','syncLive')+inp('rxsubactivity','Unlinked WBS activity ID',1,'number',1,85)+select('rxsubasset',s.assets.map(asset),0,'Substitute asset')+b('Link substitute','subLive')+
 '<p>Active staff covering window: '+staffing.intern+' internal / '+staffing.contract+' contract. Mobilization target 24 / 35; estimated additional recruitment '+money(staffing.cost)+'. Actual recruitment posts to campaign ledger.</p>'+b('Mobilize required staff','mobilizeLive')+b('Authorize 168 h simulated overtime','liveOT')+
 chk('rxreviewall','I reviewed the linked scope, materials and WBS work requests')+b('Review/approve linked requests','reviewLive')+b('Reassess changed failure scopes','reviseLiveScopes')+b('Reserve complete materials','reserveLive')+link('Stores')+link('Workforce')+
 '<h4>2. Schedule and authorize</h4>'+b('Resource-level approved WBS orders','planLive','','primary')+b('Reopen/replan unstarted orders','replanLive')+inp('rxliveextend','Approved work-window extension (h)',24,'number',1,168)+b('Extend work window','extendLive')+link('Planner')+link('Work orders')+
 '<p>Actual crew roles, fatigue, contracts, two lifting cranes and stock reservations constrain the live schedule. Replanning invalidates unstarted task-specific permits; frozen schedules remain subject to Planner exceptions.</p>'+
 staff(s,'rxliveowner')+text('rxlivejsa','Simulated permit review evidence for planned jobs')+
 ['Job hazards reviewed for each selected WBS scope','PPE and competency reviewed','Energy isolation and stored energy requirements reviewed','Applicable task permits and emergency plan reviewed','Area, guarding and affected-personnel review','Specific mechanical, electrical or lift requirements reviewed','Contractor induction and authorization reviewed'].map((t,j)=>chk('rxlivepermit'+j,t)).join('')+b('Approve documented permits & authorize planned orders','authorizeLive')+link('Safety')+
 '<h4>3. Readiness and live execution</h4>'+['All 85 WBS activities and dependencies reviewed','Simulated permit and verification plan reviewed','Crew and contractor mobilization reviewed','Materials and cranes reviewed','Production and budget authorization reviewed'].map((t,j)=>chk('rxliveready'+j,t,live.ready)).join('')+b('Confirm live readiness','readyLive')+
 (issues.length?tip(issues.length+' unresolved planning-readiness items; '+issues.slice(0,3).join(' ')):'<p>All linked orders are approved and planned or in execution.</p>')+
 (live.pending?tip('Pending event: '+live.pending.name+' · wait '+live.pending.delay+' h / '+money(live.pending.cost))+b('Wait / absorb delay','resolveLive','wait')+b('Expedite, higher cost','resolveLive','expedite'):'')+
 (live.accepted?'<p><b>Live turnaround accepted at '+esc(date(s,live.acceptedAt))+'.</b></p>':b('Start authorized ready work','startLive','','primary')+b('Advance actual campaign 1 h','advanceLive',1)+b('Advance actual campaign 8 h','advanceLive',8)+b('Advance actual campaign 24 h','advanceLive',24))+
 '<h4>4. Verification and final handback</h4>'+['Work scope and completion findings reviewed','Functional and acceptance tests reviewed','Protection/guarding and area review documented','Simulated authorized handback documented'].map((t,j)=>chk('rxlivecheck'+j,t)).join('')+text('rxliveevidence','Actual simulated observations, acceptance tests and completion report')+b('Verify and close completed linked work','verifyLive')+
 '<p>Final release requires 85 actual closed verified WOs and resolution of linked maintenance-induced condition warnings. No real equipment authorization is implied.</p>'+b('Accept final live handback','finishLive','','primary')+
 table('Disruption|Dec |Delay h|Until|Actual cash',live.events.map(x=>cells([x.name,x.choice,x.delay,date(s,x.until),money(x.cost)])))+
 table('Revision activity|Hour|Change',live.scopeChanges.map(x=>cells([x.activity,x.at,x.text])))+
 card('Actual live WBS milestones',table('WBS|Activity|Asset|CMMS WO|Predecessors|Booked|Actual start|Verified finish|Status|Constraint',rows)))
}

function shutdown(s){
 const sh=riskBook(s).shutdown
 if(!sh)return card('Annual shutdown challenge','<p>Plan and execute 85 activities in a 72-hour window with 24 internal technicians, 35 contractors, two cranes and $350,000. Additional production loss is $8,000/hour. Dedicated scenario; completion does not pretend to execute live work orders.</p>'+b('Generate turnaround scenario','newShutdown','','primary'))
 const m=shutdownMetrics(sh),cost=sh.plannedCost,span=Math.max(72,sh.schedule.finish),cpmFinish=Math.max(...sh.schedule.rows.map(t=>t.ef)),events=sh.events||[]
 const peak=k=>Math.max(0,...sh.schedule.usage.map(x=>x[k]||0))
 return liveShutdownPanel(s,sh)+card(sh.live?'Standalone 72-hour baseline reference · not actual execution':'Turnaround command center · 85 activities',tip('Training exercise uses renewable-resource leveling and 72-hour target. CPM excludes resource constraints; commitments and lost production are kept distinct. Recommissioning requires simulated readiness and acceptance, not actual authorization.')+
 (sh.live?(sh.live.accepted?b('Archive accepted scope & start new','newShutdown'):'')+'<p>Live CMMS binding is active; use the live controls above. The original 72-hour CPM/PERT training baseline is preserved below.</p>':b('Reset scenario','newShutdown')+b('Create live requests for selected line','shutdownTransfer')+select('rxshutdownline',Array.from({length:10},(_,j)=>'Line '+(j+1)),0,'Line'))+
 '<div class="rxkpi">'+(sh.live?[['Window','72 h'],['CPM duration',cpmFinish+' h'],['Resource-leveled baseline',sh.schedule.finish+' h'],['Plan cost',money(cost)],['Budget',money(sh.budget)]]:[['Window','72 h'],['CPM duration',cpmFinish+' h'],['Resource-leveled baseline',sh.schedule.finish+' h'],['Elapsed',sh.elapsed+' h'],['Forecast',m.forecast+' h'],['Activities complete',m.completed+'/85'],['Plan cost',money(cost)],['Budget',money(sh.budget)],['Extra production loss forecast',money(m.late*sh.lossRate)],['Cost forecast',money(m.predictedCost)]]).map(([k,v])=>'<div>'+esc(k)+'<b>'+esc(v)+'</b></div>').join('')+'</div>'+
 (sh.live?'': '<h4>Readiness gate</h4>'+['Scope and dependencies reviewed','Simulated permits, protection and verification plans ready','Workforce and contractor mobilization reviewed','Material readiness and lifting resources reviewed','Budget and production window confirmed'].map((t,j)=>chk('rxready'+j,t,sh.ready)).join('')+(sh.ready?'<p>Readiness approved.</p>':b('Approve readiness','readyShutdown'))+
 '<h4>Execution & emergency scope</h4>'+(sh.pending?tip(sh.pending.name+' · '+sh.pending.delay+' h wait / '+money(sh.pending.cost)+' direct cost')+b('Wait and absorb delay','resolveShutdown','wait')+b('Expedite — higher cost','resolveShutdown','expedite'):sh.finished?'<p>Execution complete. Review handback.</p>':b('Advance one hour','advanceShutdown',1)+b('Advance eight hours','advanceShutdown',8,'primary'))+
 table('Event|Hour|Decision|Delay|Cost',events.map(x=>cells([x.name,x.at,x.choice,x.delay+' h',money(x.cost)]))))+
 (sh.live?'<h4>Baseline schedule risk study</h4>':'<h4>Earned value & schedule risk</h4><div class="rxkpi">'+[['PV',money(m.pv)],['EV',money(m.ev)],['AC',money(m.ac)],['SPI',num(m.spi,2)],['CPI',num(m.cpi,2)],['SV',money(m.ev-m.pv)],['CV',money(m.ev-m.ac)]].map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')+'</div>')+
 b('Run 200 PERT / triangular scenarios','runShutdownRisk')+(shutdownRisk&&shutdownRiskSource===sh?'<p>Levelled finish P50 '+shutdownRisk.p50+' h · P90 '+shutdownRisk.p90+' h · On-time probability '+pct(shutdownRisk.onTime)+'</p>':'')+
 (sh.live?'': '<h4>Recommissioning & handover</h4>'+(sh.finished?['Functional tests verified in training','Quality release reviewed','Protection, guarding and simulated handback reviewed','Actual costs and event changes reviewed'].map((t,j)=>chk('rxreturn'+j,t,sh.recommissioned)).join('')+(sh.recommissioned?'<p><b>Scenario accepted.</b> '+(m.forecast<=sh.window?'On time.':'Overrun '+m.late+' h.')+' '+(m.predictedCost<=sh.budget?'Within direct budget.':'Direct budget exceeded.')+'</p>':b('Accept and finish','finishShutdown')):'<p>Complete all activities before recommissioning.</p>'))+b('Print shutdown performance report','print'))+
 card('CPM network diagram',shutdownNetwork(sh))+card('WBS / CPM / PERT / resource schedule','<p>Resource maxima: internal '+peak('crew')+'/24 · contractors '+peak('contract')+'/35 · cranes '+peak('crane')+'/2. Red = critical path under unlevelled CPM; Gantt = resource leveled.</p>'+table('ID|WBS activity|Dependency|CPM ES|EF|Float|PERT h|Crew|Contractors|Crane|Cost|Gantt',sh.schedule.rows.map(t=>[t.id,esc((t.line?'L'+t.line+' · ':'Plant · ')+t.name),esc(t.deps.join(', ')||'–'),t.es,t.ef,t.critical?'<b style="color:#a32524">0 critical</b>':t.slack,num(t.pert,2),t.crew,t.contract,t.crane,money(t.cost),'<div class="rxgantt"><span style="left:'+t.start/span*100+'%;width:'+t.d/span*100+'%;background:'+(t.critical?'#ad3a35':'#126e68')+'">'+t.start+'–'+t.end+'</span></div>'])))
}
export function riskView(s,i,tab){
 if(tab==='FMEA & RCM')return '<div class="rxwork">'+headersFor('Reliability design review',riskViews)+(page==='criticality'?criticality(s,i):page==='fmea'?fmea(s,i):rcm(s,i))+'</div>'
 if(tab==='Failure analysis')return '<div class="rxwork">'+failureAnalysis(s,i)+'</div>'
 if(tab==='TPM')return '<div class="rxwork">'+tpm(s,i)+'</div>'
 if(tab==='Safety')return '<div class="rxwork">'+safety(s,i)+'</div>'
 if(tab==='Shutdown')return '<div class="rxwork">'+shutdown(s)+'</div>'
 return ''
}
const okay=(s,p)=>{const o=recordFields(p);return Number.isInteger(o.owner)&&o.owner>=0&&o.owner<s.staff.length&&Number.isFinite(o.deadline)&&o.deadline>=s.h&&o.deadline<=1e8&&Number.isFinite(o.budget)&&o.budget>=0&&o.budget<=1e8}
function send(ctx,result,msg){ctx.note(result||msg);if(!result)ctx.render();return true}
// Called after simulation clock has been paused by the host's normal click handling.
export function handleRiskAction(ctx,action,v){
 if(!action.startsWith('rx'))return false
 const {s,i}=ctx,rb=riskBook(s),a=s.assets[i],id=Number(v)
 const error=m=>{ctx.note(m);return true},render=()=>{ctx.render();return true},save=(r,m)=>send(ctx,r,m)
 switch(action.slice(2)){
 case 'selectAsset':{
  const j=v===''?val('rxasset'):id;if(!s.assets[j])return error('Choose a valid asset.');ctx.select(j);selectedFmea=null;selectedRca=null;photoDraft=null;scenarioDraft=null;return render()
 }
 case 'subpage':page=v;return render()
 case 'matrix':{const [p,c]=v.split('-').map(Number);$('rxp').value=p;$('rxc2').value=c;return true}
 case 'linkCriticalTask':case 'linkCriticalWO':{const x=rb.criticality[i];if(!x)return error('Save assessment first.');x.i=i;return save(linkImprovement(s,x,'Criticality mitigation',action==='rxlinkCriticalWO'),'Mitigation linked.')}
 case 'saveCritical':return save(saveCriticality(s,i,{p:val('rxp'),c:fields.map((_,j)=>val('rxc'+j)),rp:val('rxrp'),rc:fields.map((_,j)=>val('rxrc'+j)),override:ck('rxoverride'),mitigation:str('rxmitigation'),verified:ck('rxverified'),...recordFields('rxcost')}),'Criticality and review history updated.')
 case 'newFMEA':selectedFmea=null;return render()
 case 'openFMEA':{const r=rb.fmea.find(x=>x.id===id);if(!r)return error('Worksheet not available.');selectedFmea=id;ctx.select(r.i);page='fmea';return render()}
 case 'linkFMEATask':case 'linkFMEAWO':{const x=rb.fmea.find(x=>x.id===selectedFmea&&x.i===i);return save(linkImprovement(s,x,'FMEA',action==='rxlinkFMEAWO'),'FMEA action linked.')}
 case 'saveFMEA':{
  const result=fmeaSave(s,i,{id:rb.fmea.find(x=>x.id===selectedFmea&&x.i===i)?.id,part:val('rxpart'),...Object.fromEntries(fmeaKeys.map(k=>[k,str('rxf'+k)])),x:[0,1,2].map(j=>val('rxf'+j)),rx:[0,1,2].map(j=>val('rxfr'+j)),verified:ck('rxfverified'),...recordFields('rxf')})
  if(!result)selectedFmea=rb.fmea.find(x=>x.id===selectedFmea&&x.i===i)?.id??rb.fmea.at(-1).id
  return save(result,'FMEA action and residual rating saved.')
 }
 case 'saveRCM':case 'applyRCM':return save(saveRCM(s,i,{...Object.fromEntries(rcmKeys.map(k=>[k,str('rxrcm'+k)])),consequence:val('rxconsequence'),detectable:ck('rxdetect'),ageRelated:ck('rxage'),feasible:ck('rxfeasible'),restore:ck('rxrestore'),taskCost:val('rxTaskCost'),frequency:val('rxFrequency'),failCost:val('rxFailCost'),failProb:val('rxFailProb'),interval:val('rxInterval'),threshold:val('rxrcmThreshold'),lead:val('rxrcmLead'),owner:val('rxrcmowner')},action==='rxapplyRCM'),'RCM decision documented.')
 case 'newRCA':selectedRca=null;photoDraft=null;scenarioDraft=null;return render()
 case 'openRCA':{const x=rb.investigations.find(t=>t.id===id);if(!x)return error('Investigation not available.');selectedRca=x.id;photoDraft=null;scenarioDraft=null;ctx.select(x.i);return render()}
 case 'loadScenario':{
  const j=val('rxscenario'),kit=caseKits[j];if(!kit)return error('Choose an investigation case.')
  scenarioDraft=j
  if(j>0){$('rxproblem').value=kit.problem;$('rxscenarioEvidence').innerHTML=tip('Synthetic case exercise; evidence below is not from the live campaign.')+table('Evidence|Training observation',kit.data.map(cells))}
  else $('rxscenarioEvidence').textContent='Live campaign evidence selected. Review existing problem text and remove any prior synthetic case observations.'
  return true
 }
 case 'removePhoto':photoDraft={data:'',name:''};$('rxphotoPreview').innerHTML=photoMarkup(null);return true
 case 'linkRCATask':case 'linkRCAWO':{const x=rb.investigations.find(x=>x.id===selectedRca&&x.i===i);return save(linkImprovement(s,x,'RCA CAPA',action==='rxlinkRCAWO'),'CAPA linked.')}
 case 'saveRCA':{
  if(!okay(s,'rxca')||!clean(str('rxproblem'))||!Number.isFinite(val('rxpa'))||val('rxpa')<0||val('rxpa')>1||!Number.isFinite(val('rxpb'))||val('rxpb')<0||val('rxpb')>1)return error('Complete problem, owner, deadline, budget and valid probabilities.')
  if(ck('rxrcaverified')&&(!clean(str('rxevidence'))||!clean(str('rxphysical'))||!clean(str('rxaction'))))return error('Verified cause requires evidence, physical root cause and corrective action.')
  if(ck('rxrcaclosed')&&(!ck('rxrcaverified')||!clean(str('rxfollowup'))))return error('Closure requires verified cause, action and follow-up evidence.')
  const prev=rb.investigations.find(x=>x.id===selectedRca&&x.i===i)
  if(ck('rxrcaclosed')&&prev?.task!=null&&!s.tasks[prev.task]?.closed)return error('Close the assigned corrective action first.')
  if(ck('rxrcaclosed')&&prev?.wo&&!s.orders.some(o=>o.id===prev.wo&&o.state===5&&!o.cancelled&&o.closed!=null))return error('Verify and close linked corrective work before closing the investigation.')
  if(ck('rxrcaclosed')&&!(scenarioDraft??prev?.trainingScenario??0)&&!(prev&&a.hours>prev.baselineHours))return error('Collect post-investigation operating exposure before verifying effectiveness on live equipment.')
  const rec={i,id:prev?.id??rb.investigations.length+1,at:prev?.at??s.h,updated:s.h,wo:prev?.wo??null,task:prev?.task??null,problem:clean(str('rxproblem')),why:Array.from({length:5},(_,j)=>clean(str('rxwhy'+j))),fish:Array.from({length:6},(_,j)=>clean(str('rxfish'+j))),changes:clean(str('rxchange')),barriers:clean(str('rxbarrier')),physical:clean(str('rxphysical')),human:clean(str('rxhuman')),organizational:clean(str('rxorganization')),statement:clean(str('rxstatement')),evidence:clean(str('rxevidence')),photoRef:clean(str('rxphoto')),photo:photoDraft??prev?.photo??null,trainingScenario:scenarioDraft??prev?.trainingScenario??0,action:clean(str('rxaction')),followup:clean(str('rxfollowup')),d8:Array.from({length:8},(_,j)=>clean(str('rxd'+j))),...recordFields('rxca'),baselineFails:prev?.baselineFails??a.fail,baselineHours:prev?.baselineHours??a.hours,gate:val('rxgate')===1?'AND':'OR',pa:val('rxpa'),pb:val('rxpb'),verified:ck('rxrcaverified'),closed:ck('rxrcaclosed')}
  if(prev)Object.assign(prev,rec);else rb.investigations.push(rec);selectedRca=rec.id;photoDraft=null;scenarioDraft=null
  log(s,tag(i)+' RCA '+rec.id+' saved');return save('','Investigation saved; evidence and recurrence records retained.')
 }
 case 'applyAutonomous':if(!ck('rxautoreview'))return error('Confirm planner review before applying.');return save(autonomousPlan(s,i,val('rxautoowner'),val('rxautointerval'),['clean','lubricate','inspect'][val('rxautoservice')]),'Approved simulated autonomous program applied; subsequent work follows CMMS controls.')
 case 'saveTPM':{
  if(!okay(s,'rxt')||!clean(str('rxtstandard'))||!pillars[val('rxtpillar')]||!tpmActivities[val('rxtactivity')])return error('Choose pillar, activity, standard, owner, deadline and budget.')
  rb.tpm.push({i,at:s.h,pillar:val('rxtpillar'),task:tpmActivities[val('rxtactivity')],standard:clean(str('rxtstandard')),...recordFields('rxt'),done:false});log(s,tag(i)+' TPM action assigned');return save('','TPM action assigned.')
 }
 case 'save5S':{
  const ratings=Array.from({length:5},(_,j)=>val('rx5s'+j));if(!ratings.every(n=>Number.isInteger(n)&&n>=1&&n<=5)||!clean(str('rx5sobs')))return error('Rate all 5S items and record observation.')
  ;(rb.fiveS??=[]).push({i,at:s.h,ratings,score:sumLocal(ratings)*4,text:clean(str('rx5sobs'))});log(s,tag(i)+' 5S result '+sumLocal(ratings)*4+'%');return save('','5S audit saved · '+sumLocal(ratings)*4+'%.')
 }
 case 'createTag':case 'tagWork':{
  const t=clean(str('rxtag')),owner=val('rxtagowner');if(!t||!s.staff[owner])return error('Describe the abnormality and assign an owner.')
  const item={i,at:s.h,priority:['Minor','Major','Urgent'][val('rxtagseverity')],text:t,owner,closed:false};if(action==='rxtagWork'){const existing=s.orders.find(o=>o.i===i&&o.state<5),o=existing||request(s,i);if(!o)return error('Equipment is unavailable for a new work request.');item.wo=o.id;if(!existing){o.review=true;o.manual=true}}
  rb.tags.push(item);log(s,tag(i)+' TPM abnormality tagged');return save('','Tag recorded'+(item.wo?' · WO '+item.wo:'')+'.')
 }
 case 'finishTPM':{
  if(!rb.tpm[id]||!clean(str('rxtverify')))return error('Enter completion evidence before verifying.')
  rb.tpm[id].done=true;rb.tpm[id].evidence=clean(str('rxtverify'));rb.tpm[id].completed=s.h;return save('','TPM action verified.')
 }
 case 'closeTag':{
  if(!rb.tags[id])return error('Tag not found.');if(rb.tags[id].wo&&!s.orders.some(o=>o.id===rb.tags[id].wo&&o.state===5&&!o.cancelled&&o.closed!=null))return error('Verify and close linked work before removing the abnormality tag.');if(!clean(str('rxtverify')))return error('Enter closure evidence in Completion evidence.')
  rb.tags[id].closed=true;rb.tags[id].evidence=clean(str('rxtverify'));rb.tags[id].completed=s.h;return save('','Abnormality verified closed.')
 }
 case 'saveSkill':{
  const staffId=val('rxskillstaff'),level=val('rxskill'),task=['5S','Inspection','Abnormality detection','One-point lesson','Quality standard'][val('rxskilltask')]
  if(!s.staff[staffId]||!Number.isInteger(level)||level<1||level>5||!task)return error('Select staff, valid skill and level.')
  const skill=rb.skills[i]??={};skill[staffId+'-'+task]={staff:staffId,level,task,at:s.h};return save('','Operator competence assessment saved.')
 }
 case 'strictSafety':{const gate=setSafetyStrict(s,ck('rxstrict'));if(gate)return error(gate);log(s,'Documented permit requirement '+(rb.safetyStrict?'enabled':'disabled'));return save('','Permit control saved.')}
 case 'selectPermitWO':selectedPermitWO=val('rxpermitwo');return render()
 case 'setPermitType':selectedPermitWO=val('rxpermitwo');permitType=val('rxpermittype');return render()
 case 'declareHazards':{selectedPermitWO=val('rxpermitwo');const wo=s.orders.filter(o=>o.state<=2)[selectedPermitWO]?.id;return save(declareHazards(s,wo,permitTypes.map((_,j)=>j).filter(j=>ck('rxdeclare'+j)),str('rxdeclareevidence')),'Required scenario hazards saved.') }
 case 'raiseHold':return save(raiseSafetyHold(s,i,val('rxholdowner'),str('rxholdevidence')),'Simulated stop-work hold active.')
 case 'releaseHold':return save(releaseSafetyHold(s,activeSafetyHolds(s)[val('rxreleaseid')]?.id,val('rxreleaseowner'),Array.from({length:3},(_,j)=>ck('rxrelease'+j)),str('rxreleaseevidence')),'Emergency hold reviewed; normal task authorization still required.')
 case 'savePermit':{
  if(val('rxpermittype')!==permitType)return error('Load the selected permit checklist before approval.')
  const pending=s.orders.filter(o=>o.state<=2),wo=pending[val('rxpermitwo')]?.id
  return save(approvePermit(s,{wo,type:permitType,owner:val('rxpermitowner'),jsa:str('rxjsa'),hazards:str('rxhazards'),extraTypes:permitTypes.map((_,j)=>j).filter(j=>j!==permitType&&ck('rxhazard'+j)),checks:[...Array.from({length:6},(_,j)=>ck('rxpermit'+j)),...permitTypes.map((_,j)=>j).filter(j=>j!==permitType&&ck('rxhazard'+j)).map(j=>ck('rxhazardok'+j))]}),'Simulated permit approved.')
 }
 case 'setHandback':{const pp=rb.permits.filter(x=>x===latestPermit(s,x.wo)&&x.status==='Approved'&&s.orders.find(o=>o.id===x.wo)?.state===4);selectedHandback=pp[val('rxhandback')]?.id;return render()}
 case 'saveHandback':{const pp=rb.permits.filter(x=>x===latestPermit(s,x.wo)&&x.status==='Approved'&&s.orders.find(o=>o.id===x.wo)?.state===4);return save(handback(s,pp[val('rxhandback')]?.id,Array.from({length:4},(_,j)=>ck('rxhb'+j)),str('rxhbevidence')),'Simulated handback verified. Close work order through CMMS.')}
 case 'saveIncident':{
  const n=clean(str('rxincidenttext')),act=clean(str('rxincidentaction'));if(!n||!act||!okay(s,'rxinc'))return error('Record incident, containment, owner, deadline and budget.')
  const type=['Near miss','Incident','Audit finding','Regulatory finding','Hazard report'][val('rxincidenttype')],severity=['Observation','Minor','Major','Serious simulated violation'][val('rxincidentsev')]
  if(!type||!severity)return error('Select valid report type and severity.')
  return save(recordSafetyIncident(s,{i,type,severity,text:n,action:act,...recordFields('rxinc')}),'Safety report recorded.')
 }
 case 'linkIncidentTask':case 'linkIncidentWO':return save(linkImprovement(s,rb.incidents[id],'Safety corrective action',action==='rxlinkIncidentWO'),'Safety corrective action linked.')
 case 'closeIncident':return save(closeSafetyIncident(s,id,str('rxincidentverify'),str('rxincidentinvestigation')),'Incident closed with evidence.')
 case 'saveAudit':{
  const checks=Array.from({length:6},(_,j)=>ck('rxaudit'+j)),memo=clean(str('rxauditmemo'));if(!memo)return error('Record audit evidence or nonconformance.')
  rb.audits.push({at:s.h,checks,score:Math.round(checks.filter(Boolean).length/6*100),text:memo});return save('','Safety audit recorded.')
 }
 case 'newShutdown':{
  if(rb.shutdown?.live&&!rb.shutdown.live.accepted)return error('Linked live turnaround is still active. Complete its work and final handback before starting another scope.')
  if(rb.shutdown&&!confirm('Replace this turnaround exercise? Export/print the current report first to keep it.'))return true
  if(rb.shutdown?.live?.accepted)(rb.shutdownHistory??=[]).push(rb.shutdown)
  newShutdown(s);shutdownRisk=null;shutdownRiskSource=null;return save('','Turnaround scope generated.')
 }
 case 'readyShutdown':if(!Array.from({length:5},(_,j)=>ck('rxready'+j)).every(Boolean))return error('Complete all five simulated readiness checks.');rb.shutdown.ready=true;return save('','Readiness approved.')
 case 'advanceShutdown':if(rb.shutdown.live)return error('Use actual campaign clock in live mode.');return save(advanceShutdown(rb.shutdown,id),'Shutdown advanced.')
 case 'resolveShutdown':return save(resolveShutdown(rb.shutdown,v),'Event response recorded.')
 case 'runShutdownRisk':shutdownRisk=scheduleRisk(rb.shutdown);shutdownRiskSource=rb.shutdown;return render()
 case 'finishShutdown':{
  if(!rb.shutdown.finished||!Array.from({length:4},(_,j)=>ck('rxreturn'+j)).every(Boolean))return error('Finish the scope and confirm all simulated handback checks.')
  rb.shutdown.recommissioned=true;log(s,'Turnaround training exercise accepted');return save('','Shutdown exercise completed and accepted.')
 }
 case 'bindLiveShutdown':return save(bindLiveShutdown(s,rb.shutdown,val('rxlivestart'),ck('rxliveoutage')),'Live WBS work requests created; review blockers and scope.')
 case 'syncLive':syncLiveLinks(s,rb.shutdown);return save('','Live links refreshed; existing work was not overwritten.')
 case 'subLive':return save(substituteLiveAsset(s,rb.shutdown,val('rxsubactivity'),val('rxsubasset')),'Substitute asset linked.')
 case 'mobilizeLive':return save(mobilizeLive(s,rb.shutdown),'Crew mobilization recorded.')
 case 'liveOT':return save(authorizeLiveOvertime(s,rb.shutdown),'Training overtime authorized.')
 case 'reviewLive':if(!ck('rxreviewall'))return error('Review linked scope before approving.');{const x=reviewLiveRequests(s,rb.shutdown);return save('',x.approved+' requests approved; '+x.blocked.join(' '))}
 case 'reviseLiveScopes':{const x=reviseChangedLiveRequests(s,rb.shutdown);return save('',x.revised+' changed breakdown scopes reassessed; '+x.blocked.join(' '))}
 case 'reserveLive':{const x=reserveLiveMaterials(s,rb.shutdown);return save('',x.reserved+' material reservations created. '+x.blocked.join(' '))}
 case 'planLive':{const x=planLiveSchedule(s,rb.shutdown);return save('',x.planned+' actual jobs scheduled; '+x.blocked.length+' blockers. '+x.blocked.slice(0,3).join(' '))}
 case 'replanLive':{const x=reviseDisruptedPlans(s,rb.shutdown);return save('',x.changed.length+' unstarted work plans reopened; '+x.blocked.join(' '))}
 case 'extendLive':return save(extendLiveWindow(s,rb.shutdown,val('rxliveextend')),'Work window extended without changing 72 h baseline.')
 case 'authorizeLive':{const x=authorizeLivePermits(s,rb.shutdown,val('rxliveowner'),Array.from({length:7},(_,j)=>ck('rxlivepermit'+j)),str('rxlivejsa'));return save('',x.authorized+' actual WOs authorized. '+x.blocked.join(' '))}
 case 'readyLive':return save(approveLiveReadiness(s,rb.shutdown,Array.from({length:5},(_,j)=>ck('rxliveready'+j))),'Live readiness confirmed.')
 case 'startLive':{const x=startLiveReady(s,rb.shutdown);return save('',x.started+' actual WOs started; '+x.blocked.length+' blocked. '+x.blocked.slice(0,3).join(' '))}
 case 'advanceLive':{const x=advanceLiveShutdown(s,rb.shutdown,id);return typeof x==='string'?error(x):save('',x.advanced+' actual campaign hours advanced. Review completed work and alerts.')}
 case 'resolveLive':return save(resolveLiveDisruption(s,rb.shutdown,v),'Simulated disruption response recorded in actual campaign ledger.')
 case 'verifyLive':{const x=verifyLiveJobs(s,rb.shutdown,Array.from({length:4},(_,j)=>ck('rxlivecheck'+j)),str('rxliveevidence'));return save('',x.verified+' actual WOs verified closed. '+x.blocked.join(' '))}
 case 'finishLive':return save(acceptLiveShutdown(s,rb.shutdown,Array.from({length:4},(_,j)=>ck('rxlivecheck'+j)),str('rxliveevidence')),'Live turnaround accepted; actual production hold released.')
 case 'shutdownTransfer':{
  const l=val('rxshutdownline');if(!Number.isInteger(l)||l<0||l>9)return error('Choose line 1–10.')
  const group=s.assets.filter(a=>Math.floor(a.i/10)===l)
  group.forEach(a=>{const wo=request(s,a.i);if(wo)wo.manual=true});log(s,'Turnaround training plan · live service requests for line '+(l+1));return save('','Created/reused '+group.length+' live service requests. Plan and authorize them in CMMS.')
 }
 case 'print':window.print();return true
 default:return false
 }
}
const sumLocal=a=>a.reduce((x,y)=>x+y,0)
