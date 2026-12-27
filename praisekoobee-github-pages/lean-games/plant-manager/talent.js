// Fictional workforce learning and evidence-based development; not a trade credential.
import {crewRoster,workforceRoles,workforcePlan} from './workforce.js'
import {actionAllowed,capitalPool,reviewCapital} from './executive.js'
import {yearLimit} from './campaign.js'
import {names} from './career.js'
const init=()=>({version:1,next:1,training:[],qualifications:[],objectives:[],reviews:[],leadership:[]})
const state=g=>g.talent||init(),mutable=g=>g.talent??=init(),valid=g=>g&&g.index<g.limit&&!g.elapsed&&g.workforce?.enabled
const courseRoles=['production','slitting','maintenance','quality','logistics']
export const tuition=650
const roster=(g,plant=g.workforce?.plant||0)=>[...crewRoster(plant,0),...crewRoster(plant,1)]
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const money=v=>'$'+Number(v||0).toLocaleString('en-US',{maximumFractionDigits:0})
const nameRole=id=>workforceRoles.find(r=>r.id===id)?.name||'Relief'
export function skillsFor(g,p){
 return [...new Set([...p.skills,...state(g).qualifications.filter(q=>q.employee===p.id&&q.completed<g.index&&q.expires>=g.index).map(q=>q.role)])]
}
export function activeTraining(g,people){
 const t=state(g).training.find(x=>x.status==='Scheduled'&&x.index===g.index)
 if(!t)return null
 const trainee=people.find(p=>p.id===t.employee&&p.status==='Standby'),coach=people.find(p=>p.role==='supervisor'&&p.status==='Present'),mentor=people.find(p=>p.assigned===t.role&&p.status==='Present')
 return {...t,completed:!!(trainee&&coach&&mentor),fee:trainee&&coach&&mentor?tuition:0,mentor:mentor?.id??null,supervisor:coach?.id??null}
}
export function trainingOptions(g){
 if(!valid(g))return []
 return workforcePlan(g).people.filter(p=>p.status==='Standby').flatMap(p=>courseRoles.filter(role=>!p.skills.includes(role)).map(role=>({employee:p.id,role,name:p.name+' → '+nameRole(role)})))
}
export function scheduleTraining(c,plant,employee,role,otherCommitment=0){
 const g=c.mills[plant];if(!g)return false;const s=state(g)
 if(!valid(g)||s.training.some(x=>x.status==='Scheduled')||!trainingOptions(g).some(x=>x.employee===employee&&x.role===role)||!actionAllowed(c,otherCommitment+tuition))return false
 const t=mutable(g);t.training.push({id:'TR-'+String(t.next++).padStart(5,'0'),employee,role,index:g.index,status:'Scheduled'});return true
}
export function cancelTraining(g){if(!valid(g))return false;const x=state(g).training.find(x=>x.status==='Scheduled');if(!x)return false;x.status='Cancelled';return true}
export function closeTalent(g,r){
 if(!g.talent||!r.workforce)return
 g.talent=structuredClone(g.talent);const t=g.talent.training.find(x=>x.status==='Scheduled'&&x.index===g.index);if(t){const actual=r.workforce.training;t.status=actual?.completed?'Complete':'Deferred';t.closed=g.index;t.fee=actual?.fee||0;t.mentor=actual?.mentor??null;t.supervisor=actual?.supervisor??null
 if(actual?.completed)g.talent.qualifications.push({employee:t.employee,role:t.role,completed:g.index,expires:g.index+730,reference:t.id})}
}
export function employeeEvidence(g,employee,from=0,to=g.index){
 const rows=(g.history||[]).filter(r=>r.index>=from&&r.index<to).map(r=>({r,p:r.workforce?.people.find(p=>p.id===employee)})).filter(x=>x.p)
 const mentoring=state(g).training.filter(x=>x.mentor===employee&&x.status==='Complete'&&x.closed>=from&&x.closed<to).length
 const training=state(g).training.filter(x=>x.employee===employee&&x.status==='Complete'&&x.closed>=from&&x.closed<to)
 return {observed:rows.length,present:rows.filter(x=>x.p.status!=='Absent').length,authorizedAbsence:rows.filter(x=>x.p.status==='Absent').length,cover:rows.filter(x=>x.p.status==='Covering').length,training:training.length,mentoring,trainingCost:training.reduce((n,x)=>n+x.fee,0),hours:rows.filter(x=>x.p.status!=='Absent').reduce((n,x)=>n+x.r.hours,0)}
}
const objectiveTypes={cross:'Complete a new cross-training qualification',cover:'Cover two actual qualified vacancies',coaching:'Mentor one verified cross-training shift'}
export function setEmployeeObjective(g,employee,type){
 if(!valid(g)||!roster(g).some(p=>p.id===employee)||!objectiveTypes[type]||state(g).objectives.some(o=>o.employee===employee&&o.type===type&&o.closed==null))return false
 const s=mutable(g);s.objectives.push({id:'OBJ-'+s.next++,employee,type,index:g.index,closed:null});return true
}
export function objectiveEvidence(g,o){
 const e=employeeEvidence(g,o.employee,o.index),actual=o.type==='cover'?e.cover:o.type==='coaching'?e.mentoring:e.training,target=o.type==='cover'?2:1
 return {actual,target,met:actual>=target}
}
export function reviewEmployee(g,employee,year){
 if(!g.workforce?.enabled||g.elapsed||!roster(g).some(x=>x.id===employee)||!Number.isInteger(year)||year<1||yearLimit(g.start,year)>g.index||state(g).reviews.some(x=>x.employee===employee&&x.year===year))return false
 const from=year===1?0:yearLimit(g.start,year-1),to=yearLimit(g.start,year),e=employeeEvidence(g,employee,from,to)
 if(!e.observed)return false
 const s=mutable(g),objectives=s.objectives.filter(x=>x.employee===employee&&x.index<to).map(o=>{const v=employeeEvidence(g,o.employee,Math.max(o.index,from),to),actual=o.type==='cover'?v.cover:o.type==='coaching'?v.mentoring:v.training,target=o.type==='cover'?2:1;return {id:o.id,type:o.type,actual,target,met:actual>=target}})
 s.reviews.push({employee,year,from,to,recorded:g.index,evidence:e,objectives,development:!e.training&&!e.cover?'Discuss a suitable skills-development plan':'Review learning and coverage evidence with employee'});return true
}
// Scenario decisions are recorded explicitly and generate real, measurable
// employee development objectives rather than granting qualifications or scores.
const scenarios=[
 ['A standby operator wants to develop a new skill. Coverage is full today.','Schedule controlled development with a qualified mentor.','Allocate an unsupported critical duty immediately.','cross'],
 ['A department has recurring gaps. Which longer-term response is appropriate?','Develop and verify eligible relief coverage before assigning work.','Treat every worker as already trained.','cover'],
 ['The supervisor is planning a development review.','Review recorded performance and coaching with the employee.','Rate all employees using the plant’s total output.','coaching']
]
export function leadershipDecision(g,employee,scenario,answer){
 if(!valid(g)||!roster(g).some(x=>x.id===employee)||!scenarios[scenario]||![0,1].includes(answer)||state(g).leadership.some(x=>x.index===g.index&&x.scenario===scenario))return false
 const s=mutable(g),pass=answer===0,objective=pass&&setEmployeeObjective(g,employee,scenarios[scenario][3])
 s.leadership.push({employee,scenario,answer,pass,objective:objective?s.objectives.at(-1).id:null,index:g.index});return true
}
// Board comparisons use closed-shift evidence; a proposal remains an estimate.
// Do not imply correlation is a verified causal return after installation.
export function capitalComparison(c){
 const requests=c.executive?.requests||[]
 return requests.map(x=>{const g=c.mills[x.mill],baseline=(g.history||[]).filter(r=>r.index<x.index).slice(-30),after=x.status==='Installed'?(g.history||[]).filter(r=>r.index>x.closed).slice(0,30):[],metric=rows=>rows.length?{shifts:rows.length,gross:rows.reduce((n,r)=>n+r.gross,0),net:rows.reduce((n,r)=>n+r.net,0)/rows.length,reject:rows.reduce((n,r)=>n+r.scrap,0),stop:rows.reduce((n,r)=>n+r.pm+r.repair+r.eventHours,0)}:null
 return {...x,payback:x.cost/x.benefit,base:metric(baseline),review:metric(after)}
 }).sort((a,b)=>a.payback-b.payback)
}
export function competitiveReview(c,id){
 if(!c.executive?.enabled||(c.profile?.level||0)<5||c.elapsed)return 'Plant manager authority or higher required.'
 const candidates=capitalComparison(c).filter(x=>x.status==='Pending'&&x.payback<=3&&x.base?.shifts>=5&&x.cost<=capitalPool(c).available&&!c.mills[x.mill].project)
 if(!candidates.length||candidates[0].id!==id)return 'Review eligible comparative cases; the lowest estimated payback with recorded baseline receives first consideration.'
 const response=reviewCapital(c,id);if(c.executive.requests.find(x=>x.id===id)?.status==='Approved')c.executive.requests.find(x=>x.id===id).competitive={index:c.index,baseline:candidates[0].base,rank:1,candidates:candidates.map(x=>({id:x.id,payback:x.payback,mill:x.mill}))}
 return response
}
const option=(v,label)=>'<option value="'+esc(v)+'">'+esc(label)+'</option>'
const table=(headers,rows)=>'<div class="studyTable"><table><thead><tr>'+headers.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
export function talentPanel(c,plant,locked,feedback=''){
 const g=c.mills[plant];if(!g)return false;const s=state(g),all=roster(g,plant),choices=trainingOptions(g),off=locked||!valid(g)?'disabled':'',selected=all.map(p=>option(p.id,p.name+' · '+p.id)).join(''),years=Math.max(0,...Array.from({length:c.years||1},(_,i)=>i+1).filter(y=>yearLimit(c.start,y)<=c.index)),pending=s.training.find(x=>x.status==='Scheduled')
 const board=capitalComparison(c),pool=capitalPool(c)
 return '<details id="fyTalent" class="fyEnterprise fyStudies"><summary>People development &amp; corporate investment evidence</summary><section class="fyEnterpriseBlock"><div class="studyHero"><div><small>LEADERSHIP / COMPETENCY / CAPITAL</small><h3>'+esc(names[plant])+' · People &amp; strategy</h3><p>Fictional training qualifications change actual relief eligibility. Appraisals use tracked individual records, not plant-wide KPI attribution.</p></div></div>'+(feedback?'<p role="status">'+esc(feedback)+'</p>':'')+(!g.workforce?.enabled?'<p>Enable managed workforce to use the individual development register.</p>':'')+'</section>'+
 '<section class="fyEnterpriseBlock"><h3>Individual skills matrix</h3><p>Home skills are baseline assumptions; additional skills expire 730 shared shifts after verified completion. Critical safety and supervisor posts are not cross-trained by this module.</p>'+table(['Crew / employee','Home role','Current qualified roles','Recorded shifts','Qualified cover','Training'],all.map(p=>{const e=employeeEvidence(g,p.id);return [p.id+' · '+p.name,nameRole(p.role),skillsFor(g,p).map(nameRole).join(', '),e.observed,e.cover,e.training]}))+'</section>'+
 '<section class="fyEnterpriseBlock"><h3>Cross-training · '+money(tuition)+'</h3><p>One current standby employee trains for this shift with the present qualified mentor and supervisor. They cannot cover a vacancy during training. Fee posts to shift labor only when training occurs.</p><fieldset '+off+'><label>Course <select id="fyTalentCourse">'+(choices.length?choices.map(x=>option(x.employee+'|'+x.role,x.name)).join(''):option('','No available trainee'))+'</select></label><button id="fyTalentTrain" '+(!choices.length||pending?'disabled':'')+'>Schedule training</button><button id="fyTalentCancel" '+(!pending?'disabled':'')+'>Cancel scheduled training</button></fieldset>'+table(['Reference','Employee','Role','Status','Actual cost'],s.training.slice(-12).reverse().map(t=>[t.id,t.employee,nameRole(t.role),t.status,money(t.fee)]))+'</section>'+
 '<section class="fyEnterpriseBlock"><h3>Development objectives &amp; annual individual appraisals</h3><fieldset '+off+'><label>Employee <select id="fyTalentEmployee">'+selected+'</select></label><label>Objective <select id="fyTalentObjective">'+Object.entries(objectiveTypes).map(([v,n])=>option(v,n)).join('')+'</select></label><button id="fyTalentSetObjective">Set objective</button></fieldset><fieldset '+(!years||!g.workforce?.enabled||g.elapsed?'disabled':'')+'><label>Employee <select id="fyTalentReviewEmployee">'+selected+'</select></label><label>Completed year <select id="fyTalentYear">'+Array.from({length:years},(_,i)=>option(i+1,'Year '+(i+1))).join('')+'</select></label><button id="fyTalentReview">Record annual appraisal</button></fieldset>'+table(['Employee','Objective','Actual / target','Status'],s.objectives.map(o=>{const v=objectiveEvidence(g,o);return [o.employee,objectiveTypes[o.type],v.actual+' / '+v.target,v.met?'Achieved':'Open']}))+table(['Year','Employee','Observed / attended','Cover / training','Development recommendation'],s.reviews.slice(-15).map(r=>[r.year,r.employee,r.evidence.observed+' / '+r.evidence.present,r.evidence.cover+' / '+r.evidence.training,r.development]))+'</section>'+
 '<section class="fyEnterpriseBlock"><h3>Leadership decision practice</h3><fieldset '+off+'><label>Employee <select id="fyTalentLeadEmployee">'+selected+'</select></label>'+scenarios.map((v,i)=>'<article><p>'+esc(v[0])+'</p><label><select id="fyTalentScenario'+i+'">'+option(0,v[1])+option(1,v[2])+'</select></label><button data-talent-scenario="'+i+'">Record decision</button></article>').join('')+'</fieldset>'+table(['Shift','Employee','Decision','Linked objective'],s.leadership.slice(-10).map(x=>[x.index,x.employee,x.pass?'Evidence-based':'Needs review',x.objective||'—']))+'</section>'+
 '<section class="fyEnterpriseBlock"><h3>Corporate investment comparison · both mills</h3><p>Available shared board allocation '+money(pool.available)+'. Ranking uses proposed simple payback and at least five recorded baseline shifts. Actual post-installation outcomes are observed, not claimed as causal savings.</p>'+table(['Case / plant','Status','Investment','Estimated years','Baseline net / shift','Post net / shift'],board.map(x=>[x.id+' · '+names[x.mill],x.status,money(x.cost),x.payback.toFixed(2),x.base?money(x.base.net)+' ('+x.base.shifts+')':'No evidence',x.review?money(x.review.net)+' ('+x.review.shifts+')':'Not yet observed']))+board.filter(x=>x.status==='Pending').map(x=>'<button data-talent-capital="'+esc(x.id)+'" '+(locked?'disabled':'')+'>Review comparative case '+esc(x.id)+'</button>').join('')+'<p><button data-jump="fyCareer">Open executive capital proposals</button> <button id="fyTalentCSV">Export individual development records</button></p></section></details>'
}
export function talentCSV(g){const s=state(g),rows=[['Type','Employee','Reference','Role / objective','Status / actual','Cost / target']];for(const x of s.training)rows.push(['Training',x.employee,x.id,x.role,x.status,x.fee]);for(const x of s.qualifications)rows.push(['Qualification',x.employee,x.reference,x.role,'Completed '+x.completed,'Expires '+x.expires]);for(const x of s.objectives){const e=objectiveEvidence(g,x);rows.push(['Objective',x.employee,x.id,x.type,e.actual,e.target])}for(const x of s.reviews)rows.push(['Appraisal',x.employee,x.year,x.development,x.evidence.present,x.evidence.observed]);for(const x of s.leadership)rows.push(['Leadership',x.employee,x.index,x.scenario,x.pass,x.objective]);return rows.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')}
