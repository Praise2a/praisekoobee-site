// Optional graded career mode. Open practice retains the existing unrestricted
// operating controls. Role authority applies to simulated discretionary requests.
import {roles,names,careerAward,awardIdentity,reportingManager} from './career.js'
import {jobs,queue} from './engine.js'
import {stamp,yearLimit} from './campaign.js'
export const roleAuthority=[
 {cap:0,action:0,scope:'Production records and process analysis',duties:'Analyze rejects, observe equipment, complete engineering evidence and propose improvements.'},
 {cap:0,action:1000,scope:'Shift team and handover',duties:'Coordinate safe handovers, prioritize orders, verify clearances and escalate deviations.'},
 {cap:12000,action:3000,scope:'Maintenance and asset reliability',duties:'Schedule preventive work, manage repair kit capacity and investigate recurring failures.'},
 {cap:15000,action:5000,scope:'Production performance',duties:'Balance product mix, throughput, staffing, setup loss and quality performance.'},
 {cap:18000,action:10000,scope:'Cross-functional plant operations',duties:'Coordinate maintenance, production, logistics and engineering; authorize interplant order assignments.'},
 {cap:25000,action:25000,scope:'Site profitability and operating plan',duties:'Own plant budgets, cash, service level, capital cases and performance reviews.'},
 {cap:60000,action:75000,scope:'Multiple plants and corporate goals',duties:'Coordinate both mills, review consolidated statements and balance investment priorities.'},
 {cap:150000,action:250000,scope:'Corporate direction and strategy',duties:'Set corporate targets, allocate investment and develop long-term management performance.'}
]
const gates=[[2,35],[4,45],[8,50],[16,55],[30,60],[60,65],[120,70]]
const interviews=[
 ['A near-miss is reported during a shift handover. What is the supervisor’s priority?',['Continue work until the end of the shift','Establish safe status, document the issue and coordinate a verified handover','Change the production target without investigating'],1],
 ['The welder shows increasing wear and repeated downtime. What should the maintenance leader do?',['Review condition and failure records, schedule qualified intervention and check spares','Ignore the readings until the next breakdown','Raise production speed to recover the losses'],0],
 ['The production plan is behind and weld rejects are rising. What is the appropriate manager response?',['Ship unverified product to meet the target','Disable inspection to increase production','Review the process evidence, quality restrictions and capacity plan before reprioritizing'],2],
 ['One mill has a customer order it cannot start while its peer has spare capacity. What is the best operations decision?',['Evaluate capability, due dates and available capacity, then reassign an eligible unstarted order','Duplicate the order at both mills','Transfer partially produced material without traceability'],0],
 ['Capital funds are limited and two departments request investments. What should a plant manager compare?',['Only the manager’s personal preference','Risk, validated benefit, payback, quality and available funds','Only the largest purchase cost'],1],
 ['The two mills show different profitability and service performance. What should a general manager review?',['Only combined cash with no plant details','The higher-performing plant only','Consolidated results with plant-level drivers and cross-functional actions'],2],
 ['The board seeks sustained performance over several years. What should a director establish?',['Balanced corporate targets, accountable development objectives and evidence-based investment priorities','A single production tonnage target at any cost','Independent calendars that hide resource conflicts'],0]
]
export const objectiveSpecs=[
 ['oee','Increase equipment effectiveness','Achieve at least 80% OEE over recorded objective-period shifts.'],
 ['quality','Improve process quality','Maintain a weighted reject rate of 2.5% or less during producing shifts.'],
 ['safety','Strengthen safety leadership','Complete at least five shared shifts with no recorded incorrect safety responses, including managed training exercises.'],
 ['maintenance','Develop asset management','Complete at least three actual preventive maintenance work orders.'],
 ['engineering','Build engineering capability','Record at least two approved engineering lab decisions.'],
 ['cash','Develop commercial accountability','Generate positive combined net cash over the objective period.']
]
const finite=v=>Number.isFinite(v),sum=(rows,k)=>rows.reduce((a,r)=>a+(finite(r[k])?r[k]:0),0),pct=v=>finite(v)?(v*100).toFixed(1)+'%':'—',money=v=>v.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const defaults=()=>({oee:.8,reject:.025,safety:0,cash:0,penaltyFree:.95})
const level=c=>Math.max(0,Math.min(7,c.profile?.level||0))
export function enableCareer(c){
 if(c.executive?.enabled)return false
 if(c.executive){c.executive.enabled=true;syncAuthority(c);return true}
 c.profile??={level:0,awards:[],moves:[]};c.profile.awards??=[];c.profile.moves??=[]
 c.executive={enabled:true,started:c.index,interviews:[],objectives:[],appraisals:[],requests:[],nextRequest:1,targets:defaults()}
 syncAuthority(c);return true
}
export function pauseCareer(c){if(!c.executive?.enabled||c.elapsed)return false;c.executive.enabled=false;syncAuthority(c);return true}
export function syncAuthority(c){
 for(const g of c.mills){if(c.executive?.enabled)g.capitalAuthority=roleAuthority[level(c)].cap;else delete g.capitalAuthority}
}
export function projectAllowed(g,project){
 if(!project)return true
 const job=jobs[project-1];if(!job)return false
 return g.capitalAuthority===undefined||job[1]+(g.mill.parallel?.lines||[]).reduce((n,l)=>n+(l.pending&&!l.installed?(l.id==='B'?24000:42000):0),0)<=g.capitalAuthority||(g.capitalAuthorization?.project===project-1&&g.capitalAuthorization?.index===g.index)
}
export function actionAllowed(c,budget){return !c.executive?.enabled||budget<=roleAuthority[level(c)].action}
export function careerMetrics(c,from=0,to=Number.MAX_SAFE_INTEGER){
 const per=c.mills.map(g=>(g.history||[]).filter(r=>Number.isInteger(r.index)&&r.index>=from&&r.index<to&&finite(r.hours)))
 const rows=per.flat(),h=rows.reduce((n,r)=>n+(r.parallel?.combined?.hours??r.hours),0),gross=sum(rows,'gross'),misses=sum(rows,'misses')+rows.reduce((n,r)=>n+(r.hse?.errors||0),0),oee=h?rows.reduce((n,r)=>n+(r.parallel?.combined?.earned??r.earned),0)/h:null,reject=gross?sum(rows,'scrap')/gross:null,penaltyFree=rows.length?rows.filter(r=>(r.late||0)===0).length/rows.length:null,net=sum(rows,'net')
 const s=rows.length?Math.round(Math.min(25,25*(oee||0)/.8)+(reject===null?0:Math.min(25,25*.025/Math.max(.0001,reject)))+Math.max(0,20-misses*2)+(net>=0?15:0)+Math.min(15,15*(penaltyFree||0)/.95)):null
 const pm=rows.reduce((a,r)=>a+(r.workOrders||[]).filter(w=>w.id?.startsWith('PM-')).length+(r.parallel?.lines||[]).filter(l=>l.serviceHours>0).length,0),engineered=c.mills.reduce((a,g)=>a+(g.labReviews||[]).filter(x=>x.index>=from&&x.index<to).length,0)
 const hseCorrective=rows.reduce((n,r)=>n+(r.hse?.actions.length||0),0),hseVerified=rows.reduce((n,r)=>n+(r.hse?.postedEvents||[]).filter(e=>e.type==='Simulated restriction released').length,0),safetyScopeHoldHours=sum(rows,'safetyManagementHours')
 return {hseCorrective,hseVerified,safetyScopeHoldHours,count:rows.length,paired:Math.min(...per.map(p=>p.length)),score:s,oee,reject,misses,net,penaltyFree,pm,engineered,gross,failures:sum(rows,'failures')+rows.reduce((n,r)=>n+(r.parallel?.lineFailures||0),0),late:sum(rows,'late')}
}
export function promotionStatus(c){
 const l=level(c),m=careerMetrics(c),gate=gates[l],attempt=c.executive?.interviews?.filter(x=>x.target===l+1).at(-1)
 return {eligible:!!c.executive?.enabled&&l<7&&m.paired>=gate[0]&&m.score>=gate[1]&&(!attempt||attempt.index<c.index),level:l,gate,metrics:m,attempt}
}
export function answerInterview(c,answer){
 const p=promotionStatus(c);if(!p.eligible||![0,1,2].includes(answer)||c.elapsed)return false
 const pass=answer===interviews[p.level][2],date=stamp(c.mills[0])
 c.executive.interviews.push({target:p.level+1,index:c.index,date,score:p.metrics.score,answer,passed:pass})
 if(pass){c.profile.level=p.level+1;c.profile.awards.push(careerAward(p.level+1,p.metrics.score,p.metrics.count,date,c.active));syncAuthority(c)}
 return pass
}
export function setObjective(c,id){if(!c.executive?.enabled||!objectiveSpecs.some(o=>o[0]===id)||c.executive.objectives.some(x=>x.id===id)||c.elapsed)return false;c.executive.objectives.push({id,index:c.index,date:stamp(c.mills[0])});return true}
function objectiveProgress(c,o){
 const m=careerMetrics(c,o.index),result={oee:[pct(m.oee),m.oee>=.8&&m.paired>=2],quality:[pct(m.reject),m.reject!==null&&m.reject<=.025&&m.paired>=2],safety:[m.misses+' errors / '+m.paired+' shared shifts',m.paired>=5&&m.misses===0],maintenance:[m.pm+' PM work orders',m.pm>=3],engineering:[m.engineered+' approved decisions',m.engineered>=2],cash:[money(m.net),m.paired>=2&&m.net>0]}[o.id]
 return result||['—',false]
}
export function annualAppraisal(c,y){
 if(!c.executive?.enabled||!Number.isInteger(y)||y<1||yearLimit(c.start,y)>c.index||c.executive.appraisals.some(a=>a.year===y))return false
 const from=y===1?0:yearLimit(c.start,y-1),to=yearLimit(c.start,y),m=careerMetrics(c,from,to)
 if(!m.count)return false
 c.executive.appraisals.push({year:y,from,to,role:level(c),date:stamp(c.mills[0]),targets:{...c.executive.targets},...m});return true
}
export function saveTargets(c,v){
 if(!c.executive?.enabled||level(c)<6||c.elapsed)return false
 const t={oee:Number(v.oee)/100,reject:Number(v.reject)/100,safety:Number(v.safety),cash:Number(v.cash),penaltyFree:Number(v.penaltyFree)/100}
 if(!Object.values(t).every(finite)||t.oee<0||t.oee>1||t.reject<0||t.reject>1||!Number.isInteger(t.safety)||t.safety<0||Math.abs(t.cash)>1e9||t.penaltyFree<0||t.penaltyFree>1)return false
 c.executive.targets=t;return true
}
export function submitCapital(c,mill,job,benefit){
 if(!c.executive?.enabled||c.elapsed||c.index>=c.limit||!c.mills[mill]||!jobs[job]||!finite(benefit)||benefit<=0||benefit>1e9||c.mills[mill].mill.installed.includes(job)||c.executive.requests.some(r=>r.mill===mill&&r.job===job&&['Pending','Approved'].includes(r.status)))return false
 const e=c.executive;e.requests.push({id:'CAP-'+String(e.nextRequest++).padStart(4,'0'),mill,job,benefit,cost:jobs[job][1],index:c.index,date:stamp(c.mills[0]),status:'Pending'});return true
}
export function capitalPool(c){const month=stamp(c.mills[0]).slice(0,7),actual=c.mills.reduce((a,g)=>a+sum((g.history||[]).filter(r=>r.date?.slice(0,7)===month),'investment'),0),committed=(c.executive?.requests||[]).filter(r=>r.status==='Approved'&&r.approvedIndex===c.index).reduce((a,r)=>a+r.cost,0)+c.mills.reduce((n,g)=>n+(g.strategy?.projects||[]).filter(p=>p.status==='Approved'&&p.approved===g.index).reduce((s,p)=>s+p.cost,0),0)+c.mills.reduce((n,g)=>n+(g.mill.parallel?.lines||[]).filter(l=>l.pending&&!l.installed).reduce((s,l)=>s+(l.id==='B'?24000:l.id==='C'?42000:0),0),0);return {limit:30000,actual,committed,available:Math.max(0,30000-actual-committed)}}
export function reviewCapital(c,id){
 const r=c.executive?.requests.find(x=>x.id===id);if(!c.executive?.enabled||!r||r.status!=='Pending'||c.elapsed||c.index>=c.limit)return 'No pending request.'
 const g=c.mills[r.mill],pool=capitalPool(c)
 if(g.mill.installed.includes(r.job)){r.status='Rejected';r.reason='Already installed';return r.reason}
 if(r.cost/r.benefit>3){r.status='Rejected';r.reason='Business case exceeds three-year simple payback';return r.reason}
 if(g.project||g.strategy?.projects.some(p=>p.status==='Approved'&&p.approved===g.index)||r.cost>pool.available){return 'Deferred: insufficient available board allocation or a project is already scheduled.'}
 if(g.mill.event===12&&!g.mill.eventResponse)return 'Deferred: capital spending is frozen this shift.'
 r.status='Approved';r.approvedIndex=c.index;r.reason='Simulated board approval: payback and shared allocation';g.project=r.job+1;g.capitalAuthorization={id:r.id,index:c.index,project:r.job};return r.reason
}
export function recordCapitalOutcome(g,r,after){
 const auth=g.capitalAuthorization
 if(auth?.index===g.index){r.capitalAuthorization={...auth,executed:after.installed.includes(auth.project)&&r.investment>0};delete g.capitalAuthorization}
}
export function reconcileBoard(c){
 if(!c.executive?.requests)return
 c.executive=structuredClone(c.executive)
 for(const g of c.mills){const a=g.history?.at(-1)?.capitalAuthorization;if(!a)continue;const r=c.executive.requests.find(x=>x.id===a.id&&x.status==='Approved');if(r){r.status=a.executed?'Installed':'Deferred';r.reason=a.executed?'Capital cost and installed effect recorded':'Project not executed; submit a revised request';r.closed=c.index-1}}
}
export function eligibleOrders(g){return queue(g.mill).filter(o=>Math.abs(o.left-o.qty)<1e-7&&!o.ship)}
export function transferAllowed(c){return !c.executive?.enabled||level(c)>=4}
export function transferOrder(c,from,id){
 if(c.elapsed||c.index>=c.limit||!transferAllowed(c)||![0,1].includes(from))return false
 const a=c.mills[from],b=c.mills[1-from],o=eligibleOrders(a).find(x=>x.id===id);if(!o)return false
 // Older campaigns could issue rush IDs from the highest current order ID.
 // Advance past every previously used transfer-range reference before allocating.
 let high=899999999;const observe=id=>{if(Number.isInteger(id)&&id>=900000000)high=Math.max(high,id)}
 for(const m of c.mills){for(const o of m.mill.orders)observe(o.id);for(const cycle of m.closedCycles||[])for(const o of cycle.orders||[])observe(o.id);for(const r of m.history||[])for(const l of r.lots||[])observe(l.id)}
 c.transfers??=[];for(const t of c.transfers){observe(t.source);observe(t.destination)}
 c.nextTransferOrder=Math.max(c.nextTransferOrder??900000000,high+1);const newId=c.nextTransferOrder++;a.mill.orders=a.mill.orders.filter(x=>x.id!==o.id);b.mill.orders.push({...o,id:newId,sourceOrder:o.sourceOrder??o.id,sourcePlant:o.sourcePlant??from,release:b.mill.day+(o.release-a.mill.day),due:b.mill.day+(o.due-a.mill.day)})
 c.transfers.push({type:'Production order',index:c.index,date:stamp(a),from,to:1-from,source:o.id,destination:newId,qty:o.qty});return true
}
export function transferKit(c,from){
 if(c.elapsed||c.index>=c.limit||!transferAllowed(c)||![0,1].includes(from))return false
 const a=c.mills[from],b=c.mills[1-from];if(a.mill.kits<1||b.mill.kits>=4)return false
 a.mill.kits--;b.mill.kits++;c.transfers??=[];c.transfers.push({type:'Repair kit',index:c.index,date:stamp(a),from,to:1-from,qty:1});return true
}
const roleBadge=(name,value)=>'<div><small>'+esc(name)+'</small><b>'+esc(value)+'</b></div>'
const table=(headers,rows)=>'<div class="scroll"><table><tr>'+headers.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</table></div>'
const btn=(id,label,disabled=false)=>'<button id="'+id+'" '+(disabled?'disabled':'')+'>'+esc(label)+'</button>'
export function careerPanel(c,active,locked,feedback=''){
 const opsLocked=locked||c.index>=c.limit;const l=level(c),e=c.executive,enabled=!!e?.enabled,m=careerMetrics(c),p=promotionStatus(c),auth=roleAuthority[l],target=e?.targets||defaults(),pool=capitalPool(c),g=c.mills[active],allows=transferAllowed(c),orders=eligibleOrders(g),transfers=(c.transfers||[]).slice(-20).reverse()
 const opt=(items)=>items.map(([v,label])=>'<option value="'+v+'">'+esc(label)+'</option>').join('')
 const completedYears=[];for(let y=1;y<=c.years;y++)if(yearLimit(c.start,y)<=c.index)completedYears.push(y)
 const appraisals=(e?.appraisals||[]).slice().reverse(),objectives=e?.objectives||[],requests=e?.requests||[]
 const actual=[['OEE',pct(m.oee),pct(target.oee)],['Weighted rejects',pct(m.reject),pct(target.reject)],['Safety response errors',m.misses,target.safety],['Cash before financing',money(m.net),money(target.cash)],['Penalty-free shifts',pct(m.penaltyFree),pct(target.penaltyFree)]]
 return '<details id="fyCareer" class="fyExecutive"><summary>Executive career · '+esc(roles[l])+'</summary><div class="fyCareerHero"><div><small>EXECUTIVE CAREER SIMULATION</small><h3>'+esc(roles[l])+'</h3><p>'+esc(auth.duties)+'</p></div><div><b>'+ (m.score===null?'—':m.score+'/100')+'</b><small>Recorded performance rating</small></div></div>'+
 '<div class="fyCareerRanks">'+roles.map((r,i)=>'<div class="'+(i===l?'current':i<l?'earned':'')+'"><span>'+String(i+1).padStart(2,'0')+'</span><b>'+esc(r)+'</b></div>').join('')+'</div>'+
 (enabled?'<p class="note">Graded career mode is active. Role authority applies to discretionary capital and handover spending, and interplant transfers. Both mills remain accessible for shared safety and shift decisions.</p>'+btn('fyPauseCareer','Return to open practice (keep career history)',locked):'<p>Open practice mode retains unrestricted existing controls. Enable graded career mode to apply role-specific spending authority and earn promotions. Existing saved role achievements are carried forward.</p>'+btn('fyEnableCareer','Enable graded career mode',locked))+
 (feedback?'<p role="status" class="note">'+esc(feedback)+'</p>':'')+
 '<div class="fyCareerKPIs">'+roleBadge('Delegated capital approval',enabled?money(auth.cap):'Open practice')+roleBadge('Handover action approval',enabled?money(auth.action):'Open practice')+roleBadge('Scope',auth.scope)+roleBadge('Paired recorded shifts',m.paired)+'</div>'+
 '<details class="fyCareerBlock"><summary>Management roles and delegated authority</summary>'+table(['Role','Reports to','Primary responsibility','Capital limit','Handover limit'],roles.map((name,i)=>[esc(name),esc(reportingManager(i)),esc(roleAuthority[i].duties),esc(money(roleAuthority[i].cap)),esc(money(roleAuthority[i].action))]))+'</details><section class="fyCareerBlock"><h3>Corporate performance scorecard</h3>'+table(['Metric','Recorded actual','Corporate target'],actual.map(row=>row.map(esc)))+'<p>Rating is a training measure: OEE, weighted rejects, safety errors, cash and penalty-free shifts. Actual on-time delivery is not inferred from penalties. Scores use the available closed shift records; borrowing and owner contributions do not inflate operating performance.</p><p>Managed safety evidence: '+m.hseCorrective+' corrective actions · '+m.hseVerified+' verified simulated releases · '+m.safetyScopeHoldHours.toFixed(1)+' modeled restriction hours.</p>'+
 (enabled&&l>=6&&!locked?'<div class="fyCareerTargets"><label>OEE (%) <input data-careertarget="oee" type="number" min="0" max="100" value="'+target.oee*100+'"></label><label>Reject target (%) <input data-careertarget="reject" type="number" min="0" max="100" step=".1" value="'+target.reject*100+'"></label><label>Safety errors <input data-careertarget="safety" type="number" min="0" value="'+target.safety+'"></label><label>Cash target ($) <input data-careertarget="cash" type="number" value="'+target.cash+'"></label><label>Penalty-free shifts (%) <input data-careertarget="penaltyFree" type="number" min="0" max="100" value="'+target.penaltyFree*100+'"></label></div>'+btn('fySaveTargets','Approve corporate targets'):'<small>Corporate target-setting authority begins at General Manager.</small>')+'</section>'+
 '<section class="fyCareerBlock"><h3>Promotion interview</h3>'+(l===7?'<p>Director of Operations is the highest career level.</p>':'<p>Next role: <b>'+esc(roles[l+1])+'</b> · eligibility requires '+p.gate[0]+' recorded shared shifts at both plants and a rating of '+p.gate[1]+' or higher.</p>'+
 (p.eligible&&!locked?'<b>'+esc(interviews[l][0])+'</b><div class="fyInterviewChoices">'+interviews[l][1].map((q,i)=>'<button data-interview="'+i+'">'+esc(q)+'</button>').join('')+'</div>':'<p>'+(p.attempt&&!p.attempt.passed&&p.attempt.index===c.index?'Interview unsuccessful. Review the scenario and complete another shift before trying again.':enabled?'Eligibility is evaluated from the actual shared plant records.':'Enable career mode to begin.')+'</p>'))+
 ((e?.interviews||[]).length?table(['Date','Candidate role','Rating','Result'],e.interviews.slice(-12).reverse().map(a=>[esc(a.date),esc(roles[a.target]),esc(a.score),a.passed?'Promoted':'Review and retry'])):'')+'</section>'+
 ((c.profile?.awards||[]).length?'<section class="fyCareerBlock"><h3>Career achievement certificates</h3><label>Recipient name <input id="fyCareerRecipient" maxlength="48" required placeholder="Your name"></label><div class="fyInterviewChoices">'+c.profile.awards.map((a,i)=>'<button data-careercert="'+i+'">Download '+esc(roles[a.level])+' certificate · '+esc(a.date)+' · '+esc(awardIdentity(a).site)+'</button>').join('')+'</div><small>Earlier certificates without a recorded plant display the two-mill portfolio. Simulator achievement only; not a professional qualification.</small></section>':'')+
 '<section class="fyCareerBlock"><h3>Management development objectives</h3><div class="fyObjectiveGrid">'+objectiveSpecs.map(([id,title,desc])=>{const objective=objectives.find(o=>o.id===id),r=objective?objectiveProgress(c,objective):null;return '<div><b>'+esc(title)+'</b><p>'+esc(desc)+'</p>'+(r?'<span class="fyObjectiveStatus '+(r[1]?'achieved':'')+'">'+esc(r[0])+' · '+(r[1]?'Target met':'In progress')+'</span>':'<button data-objective="'+id+'" '+(!enabled||locked?'disabled':'')+'>Set objective</button>')+'</div>'}).join('')+'</div></section>'+
 '<section class="fyCareerBlock"><h3>Annual performance appraisals</h3><p>Review each completed financial year using its actual recorded production and financial results. Annual reviews become permanent career history.</p>'+
 (completedYears.filter(y=>!appraisals.some(a=>a.year===y)).length?completedYears.filter(y=>!appraisals.some(a=>a.year===y)).map(y=>'<button data-appraisal="'+y+'" '+(!enabled||locked?'disabled':'')+'>Record year '+y+' appraisal</button>').join(' '):'<p>Complete a financial year to unlock its annual review.</p>')+
 (appraisals.length?table(['Year','Role at review','Rating','OEE','Rejects','Cash before financing'],appraisals.map(a=>[esc(a.year),esc(roles[a.role]),esc(a.score),esc(pct(a.oee)),esc(pct(a.reject)),esc(money(a.net))])):'')+'</section>'+
 '<section class="fyCareerBlock"><h3>Corporate investment competition</h3><p>Submit actual modeled projects for simulated board review. The shared monthly board allocation is '+money(pool.limit)+'. Business cases compete against funds already consumed or committed. Approval requires a simple payback no longer than three years; no real financial funding is involved.</p><div class="fyCareerKPIs">'+roleBadge('Corporate allocation remaining',money(pool.available))+roleBadge('Actual capital purchases',money(pool.actual))+roleBadge('Pending approved commitments',money(pool.committed))+'</div>'+
 (enabled?'<fieldset '+(opsLocked?'disabled':'')+'><div class="row"><label>Plant <select id="fyCapMill">'+opt(names.map((n,i)=>[i,n]))+'</select></label><label>Project <select id="fyCapJob">'+opt(jobs.map(([n,cost],i)=>[i,n+' · '+money(cost)]))+'</select></label><label>Assumed annual benefit ($) <input id="fyCapBenefit" type="number" min="1" max="1000000000" value="10000"></label>'+btn('fySubmitCapital','Submit capital business case')+'</div></fieldset>':'<p>Enable graded career mode to submit competing capital requests.</p>')+
 (requests.length?table(['Request','Plant','Project','Cost','Annual benefit','Payback','Status / decision'],requests.slice(-20).sort((a,b)=>a.status==='Pending'&&b.status==='Pending'?a.cost/a.benefit-b.cost/b.benefit:b.index-a.index).map(r=>[esc(r.id),esc(names[r.mill]),esc(jobs[r.job][0]),esc(money(r.cost)),esc(money(r.benefit)),esc((r.cost/r.benefit).toFixed(1)+' yr'),esc(r.status)+(r.reason?' · '+esc(r.reason):'')+(enabled&&!opsLocked&&r.status==='Pending'?' <button data-capreview="'+esc(r.id)+'">Board review</button>':'')])):'<p>No business cases submitted.</p>')+'</section>'+
 '<section class="fyCareerBlock"><h3>Interplant coordination · '+esc(names[active])+' → '+esc(names[1-active])+'</h3><p>Reassign eligible whole customer orders that have not begun production. The destination assumes the obligation, due date and quantity; this is schedule reassignment, not a physical shipment. One repair kit can also be moved within the simulated portfolio without a freight charge.</p>'+
 (!allows?'<p class="alert">Interplant transfer authority begins at Operations Manager.</p>':'')+
 '<fieldset '+(opsLocked||!allows?'disabled':'')+'><div class="row"><label>Unstarted released order <select id="fyTransferOrder">'+opt(orders.map(o=>[o.id,'#'+o.id+' · '+o.qty+' t · due in '+(o.due-g.mill.day)+' demand shifts']))+'</select></label>'+btn('fySendOrder','Reassign order',!orders.length)+btn('fySendKit','Transfer 1 repair kit',g.mill.kits<1||c.mills[1-active].mill.kits>=4)+'</div></fieldset>'+
 (transfers.length?table(['Shared shift','Type','From','To','Quantity','Reference'],transfers.map(t=>[esc(t.date+' · '+(t.index%2?'Night':'Day')),esc(t.type),esc(names[t.from]),esc(names[t.to]),esc(t.qty+(t.type==='Repair kit'?' kit':' t')),t.source==null?'—':esc('#'+t.source+' → #'+t.destination)])):'<p>No interplant transfers yet.</p>')+'</section></details>'
}
