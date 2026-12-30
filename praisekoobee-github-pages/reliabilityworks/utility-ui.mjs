import {utilitySpecs,ensureUtilities,utilityDue,utilityBlocks,requestUtility,authorizeUtility,startUtility,verifyUtility,faultUtility,setBackup,refuelBackup,inspectUtility,orderUtilityKits} from './utilities.mjs?v=rw6'
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const num=(v,d=1)=>Number.isFinite(v)?v.toLocaleString('en-US',{maximumFractionDigits:d}):'—'
const money=v=>Number.isFinite(v)?'$'+num(v,0):'—'
const date=(s,h)=>h==null?'—':new Date(Date.parse(s.start+'T07:00Z')+h*3600000).toISOString().slice(0,16).replace('T',' ')
const table=(h,r)=>'<div class="scroll"><table><thead><tr>'+h.split('|').map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+r.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const box=(t,c)=>'<article><h3>'+esc(t)+'</h3>'+c+'</article>'
const b=(t,a,v='')=>'<button data-a="entUtility'+a+'" data-v="'+esc(v)+'">'+esc(t)+'</button>'
const check=(id,t)=>'<label><input id="'+id+'" type="checkbox"> '+esc(t)+'</label>'
const checked=id=>!!document.getElementById(id)?.checked
const status=x=>x.failed?'Functional failure':x.offline?'Maintenance outage':x.health<75?'Degraded':'Available'
export function utilityPage(s){
 const u=ensureUtilities(s)
 if(!u)return ''
 const affected=Array.from({length:10},(_,i)=>[i+1,utilityBlocks(s,i+1).map(k=>utilitySpecs[k].name).join(' · ')||'All utility dependencies available'])
 return box('Utilities control room · nine independent systems',
 '<p>Each system has an independent condition, duty/standby wear rate, maintenance frequency, corrective duration, service cost, and effect on defined production lines. Utility failures stop dependent lines only. The standard production ledger includes these losses exactly once.</p>'+
 table('System|Condition|Status|Monitored function|Dependent lines|Hours available / elapsed|Failures|Service status|Actual spend|Action',u.systems.map(x=>{
 const d=utilitySpecs[x.i],q=u.jobs.find(v=>v.i===x.i&&v.status!=='Closed'&&v.status!=='Cancelled')
 return [esc(d.name),num(x.health)+'%<br><progress max="100" value="'+x.health+'"></progress>',status(x),esc(d.signal),d.lines.join(', '),num(x.hours)+' / '+num(x.hours+x.downHours),x.failures,q?'WO U-'+q.id+' · '+esc(q.status):utilityDue(s,x.i)?'Service due':'Current',money(x.spend),q?'Review request below':b(x.failed?'Request corrective':'Request service','Request',x.i)]
 })))+
 box('Current utility dependencies · production lines',table('Line|Blocking utilities',affected.map(r=>[r[0],esc(r[1])]))+
 '<p>Actual allocated utility-blocked line-hours: <strong>'+num(u.affectedLineHours)+'</strong> (planned service '+num(u.plannedAffectedLineHours||0)+' h; other '+num(u.affectedLineHours-(u.plannedAffectedLineHours||0))+' h). Allocated loss is counted once per planned line-hour even if several utility failures occur. System-attribution counts can overlap.</p>'+
 table('System|Attributed blocked line-hours|Offline system hours',u.systems.map(x=>[utilitySpecs[x.i].name,num(u.bySystem[x.i]),num(x.downHours)])))+
 box('Standby emergency power · limited production provision','<p>Automatic transfer: '+(u.backup.automatic?'Enabled':'Disabled')+' · Available modeled fuel '+num(u.backup.hours)+' / '+u.backup.max+' h · Historical duty '+num(u.backup.used)+' h</p>'+
 b(u.backup.automatic?'Disable automatic transfer':'Enable automatic transfer','Backup')+b('Restore modeled fuel provision · when normal power restored','Refuel')+
 '<p>When electrical distribution is unavailable, an available standby unit can supply lines 1–3 for at most 24 h. Other utility restrictions still apply. Fuel replenishment is permitted in the simulation only after normal power and standby equipment have been restored. It is charged to consumables at $75 per replacement duty-hour. No physical switching, fuel-handling or electrical procedure is instructed.</p>')+
 box('Utility inspection and material-kit logistics',table('System|Latest inspection|Current modeled condition|Available corrective kits|Order action',u.systems.map(x=>{
 const d=utilitySpecs[x.i],last=x.inspections?.at(-1)
 return [esc(d.name),last?date(s,last.h)+' · '+num(last.condition)+'% · '+(last.available?'Available':'Unavailable'):'No recorded inspection',num(x.health)+'%',x.kits??2,'<label>Inspection evidence <input id="entUtilityInspect'+x.i+'" maxlength="160"></label>'+b('Record modeled inspection','Inspect',x.i)+'<label>Repair kits <input type="number" min="1" max="5" id="entUtilityKit'+x.i+'" value="1"></label>'+check('entUtilityExpedite'+x.i,'Expedite · 6 h')+b('Order kits','Kit',x.i)]
 }))+table('Kit order|System|Qty|Booked consumable cost|Due|Receipt status',(u.kitOrders||[]).slice(-40).reverse().map(j=>[j.id,utilitySpecs[j.i].name,j.qty,money(j.amount),date(s,j.eta),j.received!=null?'Received '+date(s,j.received):'In transit']))+
 '<p>Corrective utility work consumes one modeled material kit. Initial prepositioned kits are teaching consumables; replenishment charges actual simulated consumable funding and arrives after 24 h (6 h expedited). Measurements record normalized modeled condition and availability, not field pressure, voltage or certified life-safety test results.</p>')+
 box('Utility service and recovery workflow',
 '<p>Separate external qualified utility specialist capacity: up to two simultaneous interventions. No internal technician is charged or double-booked for these contractor tasks. Requests remain open through simulated authorization, work and verification. Utility outages continue until authorized handback; the clock cannot restart an unavailable utility automatically.</p>'+
 (u.jobs.filter(v=>v.status!=='Closed'&&v.status!=='Cancelled').map(j=>{
 const d=utilitySpecs[j.i],prefix='entUtility'+j.id
 let action=''
 if(j.status==='Requested')action=check(prefix+'Permit','Simulated authorization recorded')+check(prefix+'Qualified','Qualified external specialist assigned')+check(prefix+'Site','Simulated site review complete')+b('Authorize work','Authorize',j.id)
 else if(j.status==='Authorized')action=b('Start utility intervention','Start',j.id)
 else if(j.status==='In progress')action='Work in progress · due '+date(s,j.end)
 else if(j.status==='Awaiting verification')action=check(prefix+'Maintenance','Maintenance acceptance recorded')+check(prefix+'Operation','Operations readiness recorded')+check(prefix+'Safety','Simulated safety handback approved')+b('Verify and return to service','Verify',j.id)
 return '<section><h4>U-'+j.id+' · '+esc(d.name)+' · '+esc(j.status)+'</h4><p>'+j.kind+' · '+esc(j.discipline)+' · '+j.duration+' h · '+money(j.estimate)+' estimate · requested '+date(s,j.requested)+'</p>'+action+'</section>'
 }).join('')||'<p>No open utility requests.</p>')+
 table('WO|System|Type|Started|Completed|Actual',u.jobs.filter(j=>j.status==='Closed').slice(-30).reverse().map(j=>[j.id,utilitySpecs[j.i].name,j.kind,date(s,j.started),date(s,j.closed),money(j.actual)]))+
 '<p class="tip">All clearances and conditions are simulated learning records, not legal certification, real maintenance instructions, or permission to handle energized systems.</p>')+
 box('Utility scenario and incident record',
 '<p>Run a safe simulated fault scenario to practice response and measure lost production. This changes only the saved browser campaign.</p>'+
 '<label>Utility scenario <select id="entUtilityScenario">'+utilitySpecs.map((d,i)=>'<option value="'+i+'">'+esc(d.name)+'</option>').join('')+'</select></label>'+b('Inject utility fault','Inject')+
 table('Time|Utility incident or decision|Details',u.events.slice(-60).reverse().map(r=>[date(s,r.h),esc(r.title),esc(r.detail)])))
}
export function handleUtility(s,a,v){
 const i=Number(v),prefix='entUtility'+i;let message=''
 switch(a){
 case 'entUtilityRequest':message=requestUtility(s,i);break
 case 'entUtilityAuthorize':message=authorizeUtility(s,i,checked(prefix+'Permit'),checked(prefix+'Qualified'),checked(prefix+'Site'));break
 case 'entUtilityStart':message=startUtility(s,i);break
 case 'entUtilityVerify':message=verifyUtility(s,i,checked(prefix+'Maintenance'),checked(prefix+'Operation'),checked(prefix+'Safety'));break
 case 'entUtilityBackup':message=setBackup(s,!ensureUtilities(s).backup.automatic);break
 case 'entUtilityRefuel':message=refuelBackup(s);break
 case 'entUtilityInspect':message=inspectUtility(s,i,document.getElementById('entUtilityInspect'+i)?.value||'');break
 case 'entUtilityKit':message=orderUtilityKits(s,i,Number(document.getElementById('entUtilityKit'+i)?.value),checked('entUtilityExpedite'+i));break
 case 'entUtilityInject':{const unit=Number(document.getElementById('entUtilityScenario')?.value);if(confirm('Inject a simulated utility failure into this local campaign?'))message=faultUtility(s,unit)?'Scenario fault recorded. Review the generated work request.':'Utility is already unavailable.';break}
 default:return {handled:false}
 }
 return {handled:true,message:message||'Utility decision saved to campaign.'}
}
