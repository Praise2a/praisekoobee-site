// Central classroom is optional. Public GitHub Pages remains fully usable offline.
const $=id=>document.getElementById(id),v=id=>$(id)?.value??'',esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const input=(label,id,type='text')=>'<label>'+esc(label)+' <input id="'+id+'" type="'+type+'" '+(type==='password'?'autocomplete="current-password"':'')+'></label>'
const btn=(label,action,value='')=>'<button data-a="mgOnline'+action+'" data-v="'+esc(value)+'">'+esc(label)+'</button>'
const choose=(label,id,rows)=>'<label>'+esc(label)+' <select id="'+id+'">'+rows.map(([a,b])=>'<option value="'+esc(a)+'">'+esc(b)+'</option>').join('')+'</select></label>'
const table=(head,rows)=>'<div class="scroll"><table><thead><tr>'+head.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const cells=xs=>xs.map(esc)
const date=x=>x?new Date(x).toLocaleString():'—'
export function createOnlineClassroom(ctx){
 let health=null,hostedURL=null,me=null,classes=[],assignments=[],cloud=[],personal=null,classId=0,active=null,busy=false,status='',polling=false,checked=false
 const api=async(route,data)=>{const r=await fetch('./api/'+route,data===undefined?{cache:'no-store',credentials:'same-origin'}:{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify(data)});if(!r.headers.get('content-type')?.includes('application/json'))throw Error('Central service not installed on this host.');const j=await r.json();if(!r.ok)throw Error(j.error||'Classroom service unavailable.');return j}
 const msg=t=>{status=t;ctx.note(t);if($('rwOnlineStatus'))$('rwOnlineStatus').textContent=t}
 const paint=()=>{if($('rwOnlineContent'))$('rwOnlineContent').innerHTML=content()}
 const refresh=async()=>{cloud=await api('cloud-campaigns');classes=await api('classes');if(!classes.some(c=>c.id===classId))classId=classes[0]?.id||0;assignments=classId?await api('assignments?class='+classId):[];paint()}
 const activity=s=>s.classroomOnline?.assignment
 const modeOptions=[['academy','Academy'],['equipment','Equipment laboratory'],['planner','Planner'],['open','Open simulator'],['challenge','Challenge'],['career','Career']]
 function content(){
  if(!checked)return '<p>Checking central classroom service…</p>'
  if(!health)return '<p>The public static site does not have a classroom server. Your local classroom and campaign saves still work. Central accounts are available when ReliabilityWorks is hosted with its authenticated classroom service.</p>'+(hostedURL?'<p><a href="'+esc(hostedURL)+'" rel="noopener noreferrer">Open the configured HTTPS classroom</a> (sign in on the classroom host itself).</p>':'<p><strong>Production host not configured.</strong> Ask the site owner to activate the authenticated service; no cloud login is available on this static page.</p>')+btn('Check service','Check')
  if(!me)return '<div class="mg-inline">'+input('Username','rwOnlineUser')+input('Display name (new account)','rwOnlineName')+input('Password','rwOnlinePassword','password')+'</div>'+btn('Sign in','Login')+'<hr>'+input('Class invitation (new student)','rwOnlineInvite')+btn('Register student','Register')+btn('Register invited instructor','RegisterInstructor')+(health.setupRequired?input('Private instructor setup key','rwOnlineSetup','password')+btn('Set up instructor account','Setup'):'')+'<p>Passwords are transmitted only to this host. The classroom is optional.</p>'
  const student=me.role==='student'
  let html='<p><strong>'+esc(me.name)+'</strong> · '+esc(me.role)+' '+btn('Sign out','Logout')+'</p>'
  html+='<section class="mg-card"><h3>Private cross-device campaigns</h3><p>These are visible only to your own account. Sync is explicitly enabled by saving or opening a central campaign; classroom-assigned campaigns use their assessment workflow.</p>'+input('Private campaign name','rwOnlinePersonalName')+btn('Save current as central campaign','SavePersonal')+table(['Campaign','Clock','Saved','Action'],cloud.map(r=>[...cells([r.name,'H'+r.hour,date(r.updated)]),btn('Open central copy','OpenPersonal',r.id)]))+(personal?'<p>Automatic private sync · '+esc(personal.name)+'</p>'+btn('Sync private campaign now','SyncPersonal')+btn('Disconnect private sync','DisconnectPersonal'):'')+'</section>'
  html+=student?input('Join invitation','rwOnlineJoin')+btn('Join class','Join'):input('New classroom name','rwOnlineClassName')+btn('Create central classroom','Create')+btn('Invite another instructor','InviteInstructor')
  html+=choose('Classroom','rwOnlineClass',classes.map(c=>[c.id,c.name]))+btn('Open class','Class')+btn('Refresh monitoring','Refresh')
  const c=classes.find(c=>c.id===classId);if(!c)return html+'<p>No classroom selected.</p>'
  if(!student)html+='<p>Private enrollment code: <code style="overflow-wrap:anywhere">'+esc(c.invite)+'</code> (share only with intended students). '+btn('Rotate invitation','Rotate')+'</p>'+input('Assignment title','rwOnlineTitle')+input('Submission deadline','rwOnlineDeadline','datetime-local')+choose('Mode','rwOnlineMode',modeOptions)+'<label><input id="rwOnlineExam" type="checkbox"> Examination assignment (deadline, single submission, review required)</label>'+btn('Publish current campaign to class','Publish')
  if(student){
   html+=table(['Assignment','Deadline','Central status','Action'],assignments.map(a=>[...cells([a.title+(a.exam?' · Examination':''),date(a.deadline),a.progress?.submitted?'Submitted':a.progress?'Saved H'+a.progress.hour:'Not started']),btn(a.progress?'Open central copy':'Start assignment','Open',a.id)+(a.progress?.review?'<p>Instructor: '+esc(a.progress.review)+'</p>':'')]))
   if(active)html+='<p>Active monitored assignment: '+esc(active.title)+' · revision '+active.revision+(active.submitted?' · submitted':'')+'</p>'+btn('Sync now','Sync')+btn('Check instructor events','Events')+btn('Submit final assessment','Submit')+'<p>Monitoring sends only the active assigned campaign to this classroom, every 30 seconds and on explicit sync. Submission is final. Do not close before sync succeeds.</p>'
  }else{
   for(const a of assignments){const rows=(a.progress||[]).sort((x,y)=>(y.score??-1)-(x.score??-1));html+='<section class="mg-card"><h3>'+esc(a.title)+(a.exam?' · Examination':'')+'</h3><p>Deadline '+esc(date(a.deadline))+' · Seed '+esc(a.seed)+'</p>'+table(['Learner','Hour','Score','Evidence','Last sync','Status','Report'],rows.map((p,i)=>[...cells([(i+1)+'. '+p.name,p.hour??'—',p.score??'—',p.coverage==null?'—':p.coverage+'%',date(p.updated),p.reviewed?'Reviewed':p.submitted?'Submitted':p.revision?'Working':'Not started']),p.revision?btn('Download campaign','Report',a.id+':'+p.student):'—']))+choose('Event recipient','rwOnlineRecipient'+a.id,[[0,'Every student'],...rows.map(p=>[p.student,p.name])])+choose('Event type','rwOnlineEvent'+a.id,[['fault','Equipment failure'],['shortage','Spare parts shortage']])+choose('Asset','rwOnlineAsset'+a.id,ctx.state().assets.map((x,i)=>[i,x.master?.name??'Asset '+(i+1)]))+btn('Inject training event','Inject',a.id)+choose('Student submission','rwOnlineReviewStudent'+a.id,rows.filter(p=>p.submitted).map(p=>[p.student,p.name]))+input('Review feedback','rwOnlineReview'+a.id)+btn('Save instructor review','Review',a.id)+'</section>'}
   html+='<p>Ranking uses server-calculated provisional campaign-to-date training scores from uploaded campaign records. Manual review required. This is not a tamper-proof or proctored examination.</p>'
  }
  return html
 }
 const page=()=>'<article class="mg-card"><h3>Authenticated online classroom</h3><p id="rwOnlineStatus" role="status">'+esc(status)+'</p><div id="rwOnlineContent">'+content()+'</div></article>'
 async function check(){
  try{health=await api('health');if(health?.service!=='ReliabilityWorks Classroom'||health.version!==1||typeof health.setupRequired!=='boolean')throw Error('Incompatible classroom service.');try{me=await api('me')}catch{me=null}if(me)await refresh();const personalLink=ctx.primary().cloudPersonal;if(me&&personalLink?.owner===me.id)personal={...personalLink};const link=ctx.primary().classroomOnline;if(me?.role==='student'&&link){active={...link};if(active.student!==me.id)active=null;else{const current=await api('scenario?assignment='+active.assignment);if(current.revision!==active.revision)msg('Central copy differs. Open the central assignment before syncing.');else active.submitted=current.submitted}}}catch{health=null;me=null;try{const r=await fetch('./classroom-host.json',{cache:'no-store',credentials:'same-origin'});if(r.ok){const cfg=await r.json();if(cfg.status==='verified'&&typeof cfg.url==='string'){const u=new URL(cfg.url);if(u.protocol==='https:'&&!u.username&&!u.password&&!u.search&&!u.hash&&u.pathname==='/reliabilityworks/')hostedURL=u.href}}}catch{hostedURL=null}}checked=true;paint()
 }
 async function events(){
  if(!active||active.submitted||activity(ctx.primary())!==active.assignment)return
  const list=await api('events?assignment='+active.assignment),s=ctx.primary(),link=s.classroomOnline;link.events??=[]
  let changed=false
  for(const e of list){if(link.events.includes(e.id))continue;const asset=s.assets[e.asset];if(!asset)continue
   if(e.kind==='fault')ctx.engineTools.fault(s,asset)
   else if(e.kind==='shortage')s.stock[asset.wear.indexOf(Math.max(...asset.wear))]=0
   ctx.engineTools.log(s,'Instructor event '+e.id+' applied: '+e.kind+' / asset '+(e.asset+1));link.events.push(e.id);changed=true
  }
  if(changed){ctx.save?.();msg('New instructor training event recorded.');}
 }
 async function sync(submit=false){
  if(!active||active.submitted||activity(ctx.primary())!==active.assignment)throw Error('Open an assigned campaign first.')
  await events();const s=ctx.primary(),old=active.revision
  const result=await api('sync',{assignment:active.assignment,revision:old,scenario:s,submit})
  active.revision=result.revision;active.submitted=result.submitted;Object.assign(s.classroomOnline,active);ctx.save?.()
  msg((submit?'Submitted final assessment':'Central campaign saved')+' · '+date(Date.now())+' · revision '+result.revision)
  if($('rwOnlineContent')){await refresh()}
 }
 async function handle(action,value){
  if(busy)return;busy=true
  try{
   if(action==='Check'){await check();return}
   if(['Login','Register','RegisterInstructor','Setup'].includes(action)){const data={username:v('rwOnlineUser'),name:v('rwOnlineName'),password:v('rwOnlinePassword'),invite:v('rwOnlineInvite'),setupKey:v('rwOnlineSetup')};me=await api(action==='RegisterInstructor'?'register-instructor':action.toLowerCase(),data);await refresh();msg('Signed in as '+me.name);return}
   if(action==='Logout'){await api('logout',{});me=null;active=null;personal=null;cloud=[];classes=[];assignments=[];paint();msg('Signed out. Local campaign retained.');return}
   if(action==='InviteInstructor'){const r=await api('invite-instructor',{});msg('One-time instructor invitation, expires in 24 hours: '+r.invite);return}
   if(action==='Rotate'){if(confirm('Rotate the student enrollment code? Existing students keep their access.')){await api('rotate-invite',{class:classId});await refresh();msg('Enrollment code rotated.')}return}
   if(action==='Create'){const r=await api('class',{name:v('rwOnlineClassName')});classId=r.id;await refresh();return}
   if(action==='Join'){const r=await api('join',{invite:v('rwOnlineJoin')});classId=r.id;await refresh();return}
   if(action==='Class'){classId=+v('rwOnlineClass');await refresh();return}
   if(action==='Refresh'){await refresh();msg('Classroom refreshed.');return}
   if(action==='Publish'){const scenario=structuredClone(ctx.primary());delete scenario.classroomOnline;delete scenario.cloudPersonal;const mode=v('rwOnlineMode');(scenario.management??={}).mode=mode;const deadline=Date.parse(v('rwOnlineDeadline'));if(!Number.isFinite(deadline))throw Error('Choose a future deadline.');await api('assignment',{class:classId,title:v('rwOnlineTitle'),deadline,mode,exam:$('rwOnlineExam').checked,scenario});await refresh();msg('Assignment published to enrolled students.');return}
   if(action==='Open'){const a=await api('scenario?assignment='+Number(value));if(!ctx.validate(a.scenario))throw Error('Central scenario failed validation.');if(!confirm('Open this assigned campaign? Your current campaign will be archived locally. Its progress will be shared with your instructor.'))return
    if(!await ctx.archive('Before opening classroom assignment'))throw Error('Current local campaign could not be archived.')
    active={assignment:a.id,title:a.title,revision:a.revision,student:me.id,submitted:a.submitted,exam:a.exam}
    delete a.scenario.cloudPersonal;personal=null;Object.assign(a.scenario.classroomOnline??={},active);ctx.replace(a.scenario,'Instructor');ctx.render();if(!active.submitted){await sync()}else msg('Submitted central copy opened.');return}
   if(action==='SavePersonal'){if(ctx.primary().classroomOnline)throw Error('An assigned campaign uses its classroom sync workflow.');const name=v('rwOnlinePersonalName');if(!name.trim())throw Error('Enter a private campaign name.');if(!confirm('Save a private backup to your authenticated account and enable automatic synchronization?'))return;const r=await api('cloud-campaign',{name,scenario:ctx.primary()});personal={...r,owner:me.id};ctx.primary().cloudPersonal={...personal};ctx.save?.();await refresh();msg('Private central campaign saved.');return}
   if(action==='OpenPersonal'){const r=await api('cloud-campaign?id='+Number(value));if(!ctx.validate(r.snapshot))throw Error('Central campaign failed validation.');if(!confirm('Open this private central campaign? Your current campaign will be archived locally.'))return;if(!await ctx.archive('Before opening central campaign'))throw Error('Could not archive current campaign.');active=null;personal={id:r.id,revision:r.revision,name:r.name,owner:me.id};delete r.snapshot.classroomOnline;r.snapshot.cloudPersonal={...personal};ctx.replace(r.snapshot,'Instructor');ctx.render();msg('Private central campaign opened.');return}
   if(action==='SyncPersonal'){await syncPersonal();return}
   if(action==='DisconnectPersonal'){delete ctx.primary().cloudPersonal;personal=null;ctx.save?.();paint();msg('Automatic private sync disconnected. Central copy preserved.');return}
   if(action==='Sync'){await sync();return}
   if(action==='Events'){await events();msg('Instructor events checked.');return}
   if(action==='Submit'){if(confirm('Submit this assessment? It cannot be updated after submission.'))await sync(true);return}
   if(action==='Report'){const [a,id]=value.split(':');const r=await api('student-report?assignment='+a+'&student='+id);ctx.download('classroom-assignment-'+a+'-student-'+id+'.json',JSON.stringify(r),'application/json');return}
   if(action==='Inject'){if(!confirm('Queue this simulated event for the selected student sessions?'))return;await api('event',{assignment:+value,student:+v('rwOnlineRecipient'+value)||null,kind:v('rwOnlineEvent'+value),asset:+v('rwOnlineAsset'+value)});msg('Instructor event queued. Applied when students next sync.');return}
   if(action==='Review'){await api('review',{assignment:+value,student:+v('rwOnlineReviewStudent'+value),review:v('rwOnlineReview'+value)});await refresh();msg('Review recorded.');return}
  }catch(e){msg(e.message)}finally{busy=false}
 }
 async function syncPersonal(){
  const s=ctx.primary()
  if(!personal||s.cloudPersonal?.id!==personal.id||personal.owner!==me?.id||s.classroomOnline)throw Error('Open an explicit private central campaign first.')
  const r=await api('cloud-campaign',{id:personal.id,revision:personal.revision,scenario:s})
  personal={...r,owner:me.id};Object.assign(s.cloudPersonal,personal);ctx.save?.();msg('Private central copy saved · revision '+r.revision);if($('rwOnlineContent'))await refresh()
 }
 function afterRender(tab){if((tab==='Instructor'||ctx.primary().classroomOnline||ctx.primary().cloudPersonal)&&!checked&&!polling){polling=true;check().finally(()=>{polling=false})}}
 // Never transmit a personal, unassigned campaign. A student must explicitly open an assignment.
 setInterval(async()=>{if(!me||busy)return;const assigned=me.role==='student'&&active&&!active.submitted&&activity(ctx.primary())===active.assignment,privateCloud=personal&&ctx.primary().cloudPersonal?.id===personal.id&&!ctx.primary().classroomOnline;if(!assigned&&!privateCloud)return;busy=true;try{if(assigned)await sync();else await syncPersonal()}catch(e){msg('Central sync paused: '+e.message)}finally{busy=false}},30000)
 return {page,afterRender,handle}
}
