// Fictional shift roster and coverage. All staffing rules and costs are training
// assumptions. They do not constitute real plant staffing or safety guidance.
import {skillsFor,activeTraining,closeTalent} from './talent.js'
import {stamp} from './campaign.js'
export const workforceRoles=[
 {id:'production',name:'Production',required:3,fee:1250,consequence:'Two operators cap pace at 88%; fewer stop rolling.'},
 {id:'slitting',name:'Slitting & coil entry',required:2,fee:1200,consequence:'One caps base slitting at 160 t; independent slitting relief adds capacity.'},
 {id:'maintenance',name:'Maintenance',required:2,fee:1600,consequence:'One adds 0.5 h per job; none defers PM and triggers costly emergency repair.'},
 {id:'quality',name:'Quality',required:1,fee:1450,consequence:'No inspector blocks dispatch and extra checks.'},
 {id:'logistics',name:'Logistics',required:2,fee:1100,consequence:'One limits dispatch to one slot; none blocks receiving and dispatch.'},
 {id:'safety',name:'Safety',required:1,fee:1550,consequence:'Missing coverage prevents rolling and material movements in the simulation.'},
 {id:'supervisor',name:'Shift supervisor',required:1,fee:1750,consequence:'Missing coverage prevents rolling and material movements in the simulation.'},
 {id:'security',name:'Site security',required:1,fee:950,consequence:'No coverage blocks deliveries and outgoing shipments.'}
]
export const workforceRole=id=>workforceRoles.find(r=>r.id===id)
export const absenceReasons=['Sick leave','Vacation','Training assignment','Authorized leave']
const firstNames=[
 ['Luis M.','Noah K.','Amara T.','Ben H.','Chidi O.','Alex R.','Eva P.','Sam J.','Priya S.','Omar D.','Ada W.','Maya L.','Ethan F.','Jo G.','Kai B.'],
 ['Mateo R.','Ivy C.','Jordan E.','Aisha A.','Dylan M.','Leo K.','Nia J.','Grace P.','Zara T.','Finn S.','Lena D.','David H.','Owen L.','Riley V.','Tariq N.'],
 ['Mason P.','Elena G.','Jamal A.','Sofia R.','Isaac C.','Andre M.','Mira V.','Tess B.','Rohan L.','Liam W.','Nora J.','Caleb S.','Will K.','Avery D.','Amir E.'],
 ['Hugo N.','Luca S.','Faye O.','Mina A.','Reed T.','Joel C.','Kira M.','Lila D.','Sanjay P.','Theo G.','Eli R.','Sasha W.','Zane F.','Morgan J.','Ari V.']
]
const countRequired=workforceRoles.reduce((n,r)=>n+r.required,0)
export function crewRoster(plant,index){
 const p=plant===1?1:0,night=Math.abs(index%2),prefix=(p?'S':'N')+'-'+(night?'N':'D'),names=firstNames[p*2+night],roster=[]
 for(const role of workforceRoles)for(let i=0;i<role.required;i++){const n=roster.length;roster.push({id:prefix+'-'+String(n+1).padStart(2,'0'),name:names[n],role:role.id,skills:[role.id]})}
 for(const skills of [['production','slitting','logistics'],['maintenance','quality','logistics']]){const n=roster.length;roster.push({id:prefix+'-'+String(n+1).padStart(2,'0'),name:names[n],role:'relief',skills})}
 return roster
}
const activeAbsence=(a,index)=>a.cancelledAt==null&&a.first<=index&&index<=a.last&&(index-a.first)%2===0
const futureAbsence=(a,index)=>a.cancelledAt==null&&a.last>=index
const planned=(g)=>g.workforce?.enabled?g.workforce:null
export function setWorkforceEnabled(g,plant,enabled){
 if(g.index>=g.limit||g.elapsed)return false
 const w=g.workforce
 if(w?.enabled===enabled)return false
 if(!enabled&&w&&(w.absences.some(a=>futureAbsence(a,g.index))||w.assignments.length||w.external.length||g.talent?.training.some(t=>t.status==='Scheduled')))return false
 g.workforce??={plant:plant===1?1:0,enabled:false,absences:[],assignments:[],external:[],next:1}
 g.workforce.enabled=!!enabled;return true
}
export function workforcePlan(g){
 const w=planned(g);if(!w)return null
 const roster=crewRoster(w.plant,g.index),absent=new Map(w.absences.filter(a=>activeAbsence(a,g.index)).map(a=>[a.employee,a]))
 // Integrate the existing industrial slitter-absence event with an actual
 // roster post. The event response's relief crew is charged by eventCost,
 // never a second time in labor.
 const eventSlitter=g.mill?.event===4?roster.find(p=>p.role==='slitting'&&!absent.has(p.id)):null
 if(eventSlitter)absent.set(eventSlitter.id,{reason:'Industrial event · slitter absence'})

 const people=roster.map(p=>({...p,skills:skillsFor(g,p),status:absent.has(p.id)?'Absent':p.role==='relief'?'Standby':'Present',absence:absent.get(p.id)?.reason??null,assigned:p.role==='relief'||absent.has(p.id)?null:p.role}))
 const training=activeTraining(g,people);if(training?.completed){const trainee=people.find(p=>p.id===training.employee);trainee.status='Training';trainee.assigned=null}
 const coverage=Object.fromEntries(workforceRoles.map(r=>[r.id,people.filter(p=>p.status==='Present'&&p.role===r.id).length]))
 const external=[];let premium=0
 if(eventSlitter&&g.mill.eventResponse){coverage.slitting++;external.push({role:'slitting',id:'EVENT-RELIEF-'+g.index,active:true,source:'event',premium:0})}
 // Relief workers may cover only a skill they are assigned and only one post.
 for(const a of w.assignments){
  const p=people.find(x=>x.id===a.employee&&x.status==='Standby'),role=workforceRole(a.role)
  if(!p||!role||!p.skills.includes(a.role)||coverage[a.role]>=role.required)continue
  p.status='Covering';p.assigned=a.role;coverage[a.role]++
 }
 for(const a of w.external){
  const role=workforceRole(a.role)
  if(!role)continue
  // The booking is paid once accepted, even if the vacancy is later filled.
  premium+=role.fee
  if(coverage[a.role]<role.required){external.push({role:a.role,id:a.id,active:true,source:'booked',premium:role.fee});coverage[a.role]++}
  else external.push({role:a.role,id:a.id,active:false,source:'booked',premium:role.fee})
 }
 const gaps=workforceRoles.filter(role=>coverage[role.id]<role.required).map(role=>({role:role.id,missing:role.required-coverage[role.id]}))
 const filled=countRequired-gaps.reduce((n,g)=>n+g.missing,0),present=people.filter(p=>p.status!=='Absent').length
 const reasons=[]
 if(coverage.production<2)reasons.push('Production coverage below minimum')
 if(!coverage.safety)reasons.push('Safety coverage missing')
 if(!coverage.supervisor)reasons.push('Shift supervisor unavailable')
 const lineHold=reasons.length>0
 const dispatchHold=!coverage.quality||!coverage.logistics||!coverage.security||!coverage.safety||!coverage.supervisor
 const receivingHold=!coverage.logistics||!coverage.security||!coverage.safety||!coverage.supervisor
 const paceCap=coverage.production<3?.88:1
 return {...(training?{training}:{}),plant:w.plant,crew:g.index%2?'Night crew':'Day crew',people,coverage,gaps,filled,required:countRequired,present,rosterSize:people.length,external,premium,lineHold,holdReasons:reasons,dispatchHold,receivingHold,qualityAvailable:coverage.quality>0,maintenanceHold:!coverage.safety||!coverage.supervisor,paceCap,slitLimit:coverage.slitting<2?160*coverage.slitting:null,maxSlots:coverage.logistics<2?coverage.logistics:3,maintenance:coverage.maintenance}
}
export function recordAbsence(g,employee,reason,count=1){
 const w=planned(g);if(!w||g.elapsed||!absenceReasons.includes(reason)||![1,2,3,5].includes(count)||g.index+2*(count-1)>=g.limit)return false
 if(!crewRoster(w.plant,g.index).some(p=>p.id===employee)||w.absences.some(a=>a.employee===employee&&futureAbsence(a,g.index)))return false
 // A booked relief employee may later become unavailable: retain the absence
 // and release that unperformed assignment. Paid external bookings stay charged.
 w.assignments=w.assignments.filter(a=>a.employee!==employee)
 w.absences.push({id:'ABS-'+String(w.next++).padStart(5,'0'),employee,reason,first:g.index,last:g.index+2*(count-1),cancelledAt:null});return true
}
export function endAbsence(g,id){
 const w=planned(g),a=w?.absences.find(a=>a.id===id&&futureAbsence(a,g.index))
 if(!a||g.elapsed)return false
 a.cancelledAt=g.index;return true
}
export function assignRelief(g,employee,role){
 const w=planned(g),plan=workforcePlan(g),p=plan?.people.find(p=>p.id===employee&&p.status==='Standby')
 if(!w||g.elapsed||!p||!p.skills.includes(role)||!plan.gaps.some(g=>g.role===role))return false
 w.assignments.push({employee,role});return true
}
export function releaseRelief(g,employee){
 const w=planned(g);if(!w||g.elapsed||!w.assignments.some(a=>a.employee===employee))return false
 w.assignments=w.assignments.filter(a=>a.employee!==employee);return true
}
export function bookRelief(g,role){
 const w=planned(g),plan=workforcePlan(g)
 if(!w||g.elapsed||!plan.gaps.some(g=>g.role===role)||!workforceRole(role))return false
 w.external.push({id:'REL-'+String(w.next++).padStart(5,'0'),role});return true
}
export function cancelRelief(g,id){
 const w=planned(g);if(!w||g.elapsed||!w.external.some(a=>a.id===id))return false
 w.external=w.external.filter(a=>a.id!==id);return true
}
export function closeWorkforce(g,r){
 if(r)closeTalent(g,r)
 if(!g.workforce)return
 g.workforce={...g.workforce,assignments:[],external:[],absences:g.workforce.absences.slice()}
}
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const money=v=>'$'+Number(v||0).toLocaleString('en-US',{maximumFractionDigits:0})
const options=list=>list.map(([v,name])=>'<option value="'+esc(v)+'">'+esc(name)+'</option>').join('')
const dateShift=(g,i)=>stamp(g,i)+' '+(i%2?'Night':'Day')
const roleName=r=>workforceRole(r)?.name||'Cross-trained relief'
export function assignedWorker(workforce,role,n=0){
 if(!workforce)return null
 const p=workforce.people.filter(p=>p.status!=='Absent'&&p.assigned===role)
 if(p[n])return {id:p[n].id,name:p[n].name}
 const ext=workforce.external.filter(p=>p.active&&p.role===role)[n-p.length]
 return ext?{id:ext.id,name:'Qualified relief · '+roleName(role)}:null
}
export function workforceCSV(g){
 const rows=[['Date','Shift','Employee / relief ID','Name','Home role','Assigned role','Attendance','Reason','Premium USD']]
 for(const r of g.history||[]){if(!r.workforce)continue;for(const p of r.workforce.people)rows.push([r.date,r.shift,p.id,p.name,p.role,p.assigned,p.status,p.absence,0]);for(const e of r.workforce.external)rows.push([r.date,r.shift,e.id,'Qualified relief',e.role,e.active?e.role:'',e.active?'Covering':'Booked standby',e.source==='event'?'Industrial event response; cost posted under event expenses':'',e.premium])}
 return rows.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')
}
export function workforcePanel(g,r,locked,feedback='',allowPremium=()=>true){
 const plan=workforcePlan(g),history=(g.history||[]).filter(x=>x.workforce),w=g.workforce
 const status=(kind,text)=>'<span class="workforceStatus" data-kind="'+kind+'">'+esc(text)+'</span>'
 const card=(title,value,detail)=>'<div><small>'+esc(title)+'</small><b>'+esc(value)+'</b><span>'+esc(detail)+'</span></div>'
 const heading='<div class="workforceHero"><div><small>PEOPLE &amp; SHIFT MANAGEMENT</small><h3>Workforce control centre</h3><p>Separate named crews for each mill and day/night shift. All staff and operating assumptions are fictional.</p></div><b>'+esc(g.index%2?'NIGHT':'DAY')+'</b></div>'
 const historyUI='<section class="workforceBlock"><h3>Closed shift attendance &amp; operational record</h3><div class="row"><button id="fyWorkforceCSV" '+(!history.length?'disabled':'')+'>Export attendance CSV ↓</button><small>'+history.length+' tracked shifts · earlier untracked shifts are not fabricated</small></div><div class="scroll"><table><thead><tr><th>Shift</th><th>Posts covered</th><th>Absent</th><th>Relief cost</th><th>Prime t</th><th>Dispatched t</th></tr></thead><tbody>'+(history.length?history.slice(-12).reverse().map(h=>'<tr><td>'+esc(h.date)+' '+esc(h.shift)+'</td><td>'+h.workforce.filled+' / '+h.workforce.required+'</td><td>'+(h.workforce.rosterSize-h.workforce.present)+'</td><td>'+money(h.workforce.premium)+'</td><td>'+h.good.toFixed(1)+'</td><td>'+h.shipped.toFixed(1)+'</td></tr>').join(''):'<tr><td colspan="6">No tracked shifts have closed yet.</td></tr>')+'</tbody></table></div></section>'
 if(g.index>=g.limit)return '<details id="fyWorkforce" class="fyWorkforce"><summary>Workforce &amp; shift staffing · year closed</summary>'+heading+historyUI+'</details>'
 if(!plan)return '<details id="fyWorkforce" class="fyWorkforce"><summary>Workforce &amp; shift staffing</summary>'+heading+'<section class="workforceBlock"><h3>Activate roster management</h3><p>Existing campaigns keep their standard staffing until you activate this module. Once active, recorded absences, role coverage and paid relief change the same shift forecast and closed financial records.</p><button id="fyEnableWorkforce" '+(locked?'disabled':'')+'>Enable managed workforce</button></section>'+historyUI+'</details>'
 const gaps=plan.gaps,absences=(w.absences||[]).filter(a=>futureAbsence(a,g.index)),available=plan.people.filter(p=>p.status!=='Absent'),floaters=plan.people.filter(p=>p.status==='Standby')
 const reliefOptions=floaters.flatMap(p=>p.skills.filter(k=>gaps.some(g=>g.role===k)).map(k=>[p.id+'|'+k,p.name+' → '+roleName(k)]))
 const paidOptions=gaps.map(gap=>[gap.role,roleName(gap.role)+' · '+money(workforceRole(gap.role).fee)]).filter(([id])=>allowPremium(plan.premium+workforceRole(id).fee))
 const disabled=locked?'disabled':''
 return '<details id="fyWorkforce" class="fyWorkforce"><summary>Workforce &amp; shift staffing · '+plan.filled+'/'+plan.required+' posts covered</summary>'+heading+(feedback?'<p class="note" role="status">'+esc(feedback)+'</p>':'')+'<div class="workforceKPIs">'+card('Required coverage',plan.filled+'/'+plan.required,'Operational posts filled')+card('Roster present',plan.present+'/'+plan.rosterSize,plan.crew)+card('Open vacancies',gaps.reduce((n,g)=>n+g.missing,0),gaps.length?'Coverage decisions required':'All posts covered')+card('Paid relief',money(plan.premium),'Added to shift labor')+'</div>'+
 '<section class="workforceBlock"><h3>Department coverage &amp; operating consequences</h3>'+(plan.lineHold?'<p class="alert">Simulated rolling hold: '+esc(plan.holdReasons.join('; '))+'. You may close the shift without production, or restore qualified coverage first.</p>':'')+(plan.dispatchHold?'<p class="alert">Dispatch held by missing roster coverage; independent quality and safety restrictions remain.</p>':'')+'<div class="workforceRoles">'+workforceRoles.map(role=>{const got=plan.coverage[role.id],gap=got<role.required;return '<article data-workforce-role="'+role.id+'"><div><b>'+esc(role.name)+'</b>'+status(gap?'gap':'covered',got+'/'+role.required)+'</div><div class="workforceProgress"><i style="width:'+Math.min(100,got/role.required*100)+'%"></i></div><small>'+esc(role.consequence)+'</small></article>'}).join('')+'</div>'+(r?'<p class="note">Current forecast: '+r.good.toFixed(1)+' prime t · '+r.shipped.toFixed(1)+' t shipped · '+money(r.labor)+' labor · '+money(r.net)+' net cash</p>':'')+'</section>'+
 '<section class="workforceBlock"><h3>Shift crew &amp; skills register</h3><p>Record an absence at shift start; it applies to this employee’s own crew for the selected number of shifts.</p><fieldset '+disabled+'><div class="row"><label>Employee <select id="fyAbsenceEmployee">'+options(available.map(p=>[p.id,p.name+' · '+roleName(p.role)]))+'</select></label><label>Reason <select id="fyAbsenceReason">'+options(absenceReasons.map(s=>[s,s]))+'</select></label><label>Duration <select id="fyAbsenceCount">'+options([1,2,3,5].map(n=>[n,n+' crew shift'+(n===1?'':'s')]))+'</select></label><button id="fyRecordAbsence" '+(!available.length?'disabled':'')+'>Record absence</button></div></fieldset><div class="scroll"><table><thead><tr><th>Employee</th><th>Home role / skills</th><th>Assigned duty</th><th>Attendance</th></tr></thead><tbody>'+plan.people.map(p=>'<tr><td><b>'+esc(p.name)+'</b><small>'+esc(p.id)+'</small></td><td>'+esc(roleName(p.role))+(p.role==='relief'?'<small>'+esc(p.skills.map(roleName).join(', '))+'</small>':'')+'</td><td>'+esc(p.status==='Absent'?'Not on duty':p.status==='Training'?'Training with mentor':p.assigned?roleName(p.assigned):'Available relief')+'</td><td>'+status(p.status.toLowerCase(),p.status)+(p.absence?'<small>'+esc(p.absence)+'</small>':'')+'</td></tr>').join('')+'</tbody></table></div>'+(absences.length?'<h4>Active or upcoming absence records</h4>'+absences.map(a=>'<div class="workforceRecord"><span>'+esc(crewRoster(w.plant,a.first).find(p=>p.id===a.employee)?.name||a.employee)+' · '+esc(a.reason)+'<small>'+esc(dateShift(g,a.first))+' to '+esc(dateShift(g,a.last))+'</small></span><button data-end-absence="'+esc(a.id)+'" '+disabled+'>End absence</button></div>').join(''):'')+'</section>'+
 '<section class="workforceBlock"><h3>Coverage decisions</h3><p>Use qualified cross-trained staff before booking paid external relief. Each relief person fills one compatible role per shift.</p><fieldset '+disabled+'><div class="row"><label>Internal relief <select id="fyReliefAssignment">'+options(reliefOptions.length?reliefOptions:[['','No eligible vacancy']])+'</select></label><button id="fyAssignRelief" '+(!reliefOptions.length?'disabled':'')+'>Assign relief</button><label>External qualified relief <select id="fyPaidRelief">'+options(paidOptions.length?paidOptions:[['','No eligible vacancy / authority']])+'</select></label><button id="fyBookRelief" '+(!paidOptions.length?'disabled':'')+'>Book paid relief</button></div></fieldset>'+w.assignments.map(a=>'<div class="workforceRecord"><span>'+esc(plan.people.find(p=>p.id===a.employee)?.name||a.employee)+' → '+esc(roleName(a.role))+'</span><button data-release-relief="'+esc(a.employee)+'" '+disabled+'>Release</button></div>').join('')+plan.external.map(e=>'<div class="workforceRecord"><span>'+esc(e.id)+' · '+esc(roleName(e.role))+' · '+(e.source==='event'?'Event response':' '+money(e.premium))+' · '+(e.active?'covering':'booked standby')+'</span>'+(e.source==='event'?'<small>Charged as event response, not labor</small>':'<button data-cancel-relief="'+esc(e.id)+'" '+disabled+'>Cancel booking</button>')+'</div>').join('')+'</section>'+historyUI+
 '<button id="fyDisableWorkforce" '+(locked||absences.length||w.external.length||w.assignments.length?'disabled':'')+'>Return to standard staffing</button></details>'
}
