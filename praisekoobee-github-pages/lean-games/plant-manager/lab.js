import {playYear} from './fiscal.js'
import {hasCampaign} from './campaign.js'
import {installSceneFullscreen} from './scene-fullscreen.js'
import {capturePlan,planReview,utilities,liveUtilities,utilityColumns} from './utilities.js'
import {inbox,current as request,decide} from './orders.js'
import {annual,exportYear} from './annual.js'
import {closeDay,reviewPeriod} from './period.js'
import {names,roles,newMill,board,review,promote,certificate} from './career.js'
import {dashboard,readStudy,applyStudy} from './exchange.js'
import {finance} from './finance.js'
import {drills,panel,record,scenario} from './safety.js'
import {events,booking} from './engine.js'
import {calendar,report} from './maintenance.js'
import {schedule,move} from './planning.js'
import {grounds} from './grounds.js'
import {radio} from './radio.js'
import {campus} from './campus.js'
let live=null,alerts=[]
import {createFactory} from '../doe-lab/factory.js'
import {inventory,initial,queue,stats,next,pipe,cases,jobs,machines,stations} from './engine.js'
const $=id=>document.getElementById(id)
const num=n=>n.toLocaleString('en-US',{maximumFractionDigits:1}),money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}),pct=n=>n===null?'—':num(n*100)+'%'
const line=(a,b)=>'<div class="line"><span>'+a+'</span><b>'+b+'</b></div>'
const bar=n=>'<div class="bar"><i class="'+(n>65?'hot':'')+'" style="width:'+Math.min(100,n)+'%"></i></div>'
const grid=(heads,rows)=>'<div class="scroll"><table><thead><tr>'+heads.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const btn=(key,label,disabled=false,cls='')=>'<button class="'+cls+'" data-action="'+key+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const pick=(key,label,values)=>'<label>'+label+'<select data-field="'+key+'">'+values.map(([v,name])=>'<option value="'+v+'" '+(plan[key]===v?'selected':'')+'>'+name+'</option>').join('')+'</select></label>'
const tabs=['Safety','Scheduling','Maintenance','Quality','Engineering','Manager','Material flow','Finance','Labs','Career','Year plan','Orders','Utilities']
const defaults=()=>({power:0,air:0,cooling:0,span:1,drill:-1,tech:0,delivery:240,slots:1,pace:1,quality:false,extra:0,buy:false,project:-1,service:-1})
const key='erw.manager.v2'
let s=initial(),plan=defaults(),tab=0,busy=false,feedback=''
let site=0,other={s:newMill(1),plan:defaults(),alerts:[]},profile={level:0,awards:[],moves:[]}
const plants=()=>site?[other.s,s]:[s,other.s]
try{const save=JSON.parse(localStorage.getItem(key));if(save){site=save.site||0;other=save.other||other;profile=save.profile||profile;live=save.live;alerts=save.alerts||[];s=save.s;plan=save.plan;tab=s.day>30?5:s.cleared?1:0}}catch{}
const plant=createFactory($('floor'),id=>{if([...$('camera').options].some(o=>o.value===id))focus(id)},undefined,undefined,{soundBoost:1.7})
installSceneFullscreen($('floor'))
installSceneFullscreen($('yard'))
let outside
const transmit=radio()
function focus(id){
 $('outside').hidden=id!=='outside'
 if(id==='outside'&&!outside){
  try{outside=grounds($('world'),id=>{const area=({1:0,5:1,7:2,6:3,line:4,3:5,4:6,8:7,9:8,12:7})[id];if(area===undefined)return;$('area').selectedIndex=area;if(area===4)focus('plant');else if(id===12){$('angle').selectedIndex=6;outside?.view(12)}else if(id===8){$('angle').selectedIndex=7;outside?.view(8)}},{sound:()=>plant.sound,audible:()=>!document.querySelector('dialog.unifiedCampaign[open]')})}
  catch{
   $('world').textContent='3D rendering unavailable. Select Plant overview to use the animated map.'
   $('angle').disabled=true
  }
 }
 $('camera').value=id;$('yard').hidden=id!=='site'
 $('floor').hidden=id==='site'||id==='outside'
 outside?.setAudioActive(id==='outside');plant.sound?.sync();if(!$('floor').hidden)plant.focus(id)
}
$('angle').onchange=()=>outside?.view($('angle').selectedIndex===5?11:$('angle').selectedIndex===6?12:$('angle').selectedIndex===7?8:$('angle').selectedIndex)
$('campusOrbit').onclick=()=>{if(document.fullscreenElement===$('yard'))document.exitFullscreen().catch(()=>{});$('yard').classList.remove('sceneExpanded');focus('outside');$('angle').selectedIndex=5;outside?.view(11)}
$('camera').onchange=()=>focus($('camera').value)
focus('site')
function save(){
 if(hasCampaign()){ $('saveStatus').textContent='Legacy snapshot · Unified campaign owns the live clock';return }
 s.linkId??=Date.now().toString(36)+Math.random().toString(36).slice(2)
 if(live)live.after.linkId=s.linkId
 try{localStorage.setItem(key,JSON.stringify({s,plan,live,alerts,site,other,profile}));$('saveStatus').textContent='Saved in this browser · '+s.log.length+' shifts closed'}
 catch{$('saveStatus').textContent='Browser storage unavailable. Export before leaving.'}
}
const hazard=()=>cases[(s.day-1)%cases.length]
function safety(){
 const [question,...answers]=hazard()
 const correct=(s.day*7+Math.floor(s.day/4))%3
 const drill=drills[scenario(s.day,plan.drill)]
 return pick('drill','Mid-shift exercise',[[-1,'Campaign calendar'],...drills.map((d,i)=>[i,d[0]])])+
 (drill?'<p class="note">'+drill[1]+' · '+drill[0]+' · '+drill[10]+' h scheduled hold. Respond in the control room.</p>':'<p>No scheduled drill today. Select one for additional practice.</p>')+
 '<h2>Pre-shift safety check</h2><p>'+question+'</p>'+
 (s.cleared?'<div class="note"><b>Cleared for this simulation</b><p>'+answers[0]+'</p>'+answers[3]+'</div>'+btn('tab1','Review production queue →',false,'primary'):
 '<small>Choose the best response. An unsafe choice keeps the mill stopped.</small>'+[0,1,2].map(i=>btn('answer'+((i-correct+3)%3),answers[(i-correct+3)%3],false,'choice')).join('')+(feedback?'<div role="alert" class="alert">'+feedback+'</div>':''))+
 '<p class="muted">Training only. Authorized personnel must verify site controls before any real restart.</p>'+record(s)
}
function logistics(r){
 return '<h2>Material flow · shift forecast</h2><p>Coils arrive before startup. The slitter prepares strip in scheduled pipe order. Unused coils carry forward.</p>'+
 pick('delivery','Gate booking · $550 per delivery',[[0,'Skip delivery'],[120,'120 t'],[240,'240 t'],[360,'360 t']])+
 btn('rush',plan.rush?'Cancel express delivery':'Express 120 t · $3,200')+
 line('Opening + received + express',[r.opening,r.received,r.expedited].map(num).join(' + ')+' t')+
 line('Slitter capacity',r.slitLimit+' t')+btn('second',plan.second?'Release relief crew':'Relief crew · +160 t · $1,800')+
 line('Strip consumed',num(r.gross)+' t')+line('Coils remaining',num(r.stock)+' t')+
 '<h3>Finished goods and dispatch</h3><p>Ship complete orders by earliest due date. One carrier booking covers one order. The first slot is included.</p>'+
 pick('slots','Carrier bookings',[[0,'Hold all loads'],[1,'1 order'],[2,'2 orders · +$900'],[3,'3 orders · +$1,800']])+
 line('Available after disruptions',r.slots+' slots')+line('Shipped',num(r.shipped)+' t')+line('Closing yard',num(r.yard)+' t · '+r.waiting+' ready orders')+
 grid(['Order','Pipe','In yard now','Due'],s.orders.filter(o=>!o.ship&&o.release<=s.day).map(o=>[o.id,pipe[o.sku].name,num(o.qty-o.left)+' t',o.due]))+
 line('Delivery, relief and booking fees',money(r.freight))
}
function financial(){
 const total=k=>s.log.reduce((v,r)=>v+(r[k]??0),0)
 const e=total('ebitda'),sales=total('sales'),good=total('good')
 return '<h3>Financial statement · closed shifts</h3>'+
 [['Invoiced sales',sales],['Steel consumed',total('steel')],['Change in yard value',680*inventory(s)],['Labor',total('labor')],['Electricity',total('energy')],['Makeup water',total('waterCost')],['Service and parts',total('maintenance')],['Quality checks',total('checks')],['Logistics and relief',total('freight')],['Late penalties',total('late')],['Industrial events',total('eventCost')],['Meeting actions',total('actionSpend')],['Overdue coordination',total('escalationCost')],['EBITDA',e],['Capital projects',total('investment')],['Outstanding invoices',s.receivable||0],['Scrap steel · included above',total('scrapCost')]].map(([k,v])=>line(k,money(v))).join('')+
 line('EBITDA margin',sales?pct(e/sales):'—')+line('Operating spend per prime ton',good?money((total('cost')-total('investment'))/good):'—')+
 '<p>EBITDA means earnings before interest, taxes, depreciation and amortization. Add the change in finished stock at steel cost to sales and subtract operating spending. Cash also deducts projects and excludes unpaid invoices. Final invoices remain collectible after day 30.</p>'
}
const actions=['Maintenance · inspect wear','Logistics · verify coil coverage','Quality · investigate rejects','Sales · confirm transport','Safety · review near miss','Production · recover tonnage','Finance · review energy cost','HR · arrange relief coverage']
const owners=['Alex · Maintenance','Priya · Logistics','Sam · Quality','Eli · Sales','Ada · Safety','Luis · Production','Maya · Finance','Jo · HR']
const safeText=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function register(){
 const tasks=s.tasks||[],open=tasks.filter(t=>!t.done),due=open.filter(t=>t.due<s.day)
 const total=list=>money(list.reduce((v,t)=>v+(t.budget||0),0))
 const options=list=>list.map((x,i)=>'<option value="'+i+'">'+x+'</option>').join('')
 const form='<div class="fininputs"><label>Action<select id="task">'+options(actions)+'</select></label>'+
 '<label>Responsible lead<select id="lead">'+options(owners)+'</select></label>'+
 '<label>Due day<input id="deadline" type="number" required min="'+s.day+'" max="30" value="'+Math.min(30,s.day+1)+'"></label>'+
 '<label>Budget ($)<input id="allocation" type="number" required min="0" step="1" value="0"></label>'+
 '<label>Instructions<input id="instructions" maxlength="140" placeholder="Optional follow-up"></label></div>'+
 btn('assign','Assign action',false,'primary')+
 '<p>Open budgets are commitments. Completing an action charges its full budget to the upcoming shift. Each new action still overdue at shift start adds $250 in coordination costs per shift. These training costs do not perform repairs or release safety holds.</p>'
 const list=tasks.map((t,i)=>[t,i]).reverse().sort(([a],[b])=>Number(!!a.done)-Number(!!b.done)||a.due-b.due)
 return '<h3>Action register · '+open.length+' open · '+due.length+' overdue · '+total(open)+' committed</h3>'+
 (s.day<=30?form:'')+(tasks.length?grid(['Assignment','Lead','Due','Budget','Status'],list.map(([t,i])=>[
 actions[t.id]+(t.note?'<br>'+safeText(t.note):''),owners[t.owner??t.id],t.due,money(t.budget||0),
 t.done?'Closed day '+t.done:s.day>30?'Unresolved':btn('close'+i,t.due<s.day?'Overdue · complete':'Mark complete')
 ])):'')
}
function eventPanel(r){
 const e=events[s.event||0]
 const history=s.log.filter(x=>x.incident).reverse()
 return (r&&s.event?'<div class="alert"><b>'+e[0]+'</b> · '+e[1]+'<p>'+
 btn('incidentDefault','Standard response',!s.eventResponse)+' '+btn('incidentCover',e[2],!!s.eventResponse)+'</p>Selected · '+r.response+
 ' · Direct expense '+money(r.eventCost)+' · '+num(r.eventHours)+' h hold · Forecast '+num(r.good)+' prime t · Net cash '+money(r.net)+'</div>':'')+
 '<details><summary>Industrial events · '+history.length+' recorded</summary><p>After day one, each event has a 4% chance per shift. There is a 52% chance of no event. Choose one response before starting. These simulated conditions last one shift. Orders and equipment wear carry forward. Breakdowns are assessed separately.</p>'+
 grid(['Event','Standard response','Alternative'],events.slice(1).map(([name,impact,choice])=>[name,impact,choice]))+
 (history.length?grid(['Day','Event','Response','Hold h','Direct cost','Shift net cash'],history.map(x=>[x.day,x.condition,x.response,num(x.eventHours),money(x.eventCost),money(x.net)])):'')+
 '<p>Direct costs include response fees and steel surcharges. Electricity, scrap, freight and late charges remain in their regular accounts.</p></details>'
}
function briefing(r,last){
 const weekday=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][(s.day-1)%7]
 const delta=last?.planned_good==null?'':Math.abs(last.good-last.planned_good)<.05?'On plan':num(Math.abs(last.good-last.planned_good))+' t '+(last.good<last.planned_good?'below':'above')+' plan'
 const reports=[
 ['Production',delta||num(r.good)+' prime t forecast',1,5],
 ['Maintenance',machines[r.critical]+' · '+pct(r.risk)+' failure risk',2,0],
 ['Quality',last?.gross?pct(last.scrap/last.gross)+' scrap last shift':pct(r.defect)+' rejects forecast',3,2],
 ['Safety',(last?.safety&&last.drill===0?'Forklift near miss drill yesterday · ':'')+(s.cleared?'Check passed':'Check required'),0,4],
 ['Logistics',r.waiting+' orders waiting · '+num(r.stock)+' t coils projected',6,1],
 ['Finance',last?.planned_utilitySpend!=null?'Last utilities '+money(last.energy+last.waterCost)+' vs '+money(last.planned_utilitySpend)+' planned':money(r.receipts)+' due in',7,6],
 ['HR',s.event===4?'Slitter crew absent':'Slitter crew scheduled',6,7]]
 return '<div class="row"><h2>'+weekday+' · 07:00 · Day '+s.day+' · Conference room</h2><strong>'+r.condition+'</strong></div>'+
 eventPanel(r)+'<div class="roundtable">'+reports.map(([name,value,id,task])=>'<div><b>'+name+'</b><p>'+value+'</p>'+btn('tab'+id,'Review')+' '+btn('delegate'+task,'Assign')+'</div>').join('')+'</div>'+
 (r.blocked?'<p class="alert">'+r.blocked+' · '+num(r.idle)+' h idle forecast.</p>':'')+register()
}


let dragged
const ticket=e=>e.target.closest('[data-ticket]')
$('work').ondragstart=e=>{
 dragged=Number(ticket(e)?.dataset.ticket)
 if(dragged)e.dataTransfer.setData('text/plain',String(dragged))
}
$('work').ondragover=e=>{if(ticket(e)&&dragged)e.preventDefault()}
$('work').ondrop=e=>{
 e.preventDefault()
 if(!hasCampaign()&&!busy&&dragged&&ticket(e)){move(s,dragged,Number(ticket(e).dataset.ticket));render()}
 dragged=null
}
$('work').ondragend=()=>{dragged=null}
$('work').onclick=e=>{
 if(!hasCampaign()&&!busy&&e.target.dataset.to){
  move(s,Number(ticket(e).dataset.ticket),Number(e.target.dataset.to))
  render()
 }
}
function scheduling(r){
 const q=queue(s)
 return schedule(s,plan)+'<h3>Today’s work orders</h3><p>Each size step takes '+(s.installed.includes(0)||plan.project===0?'0.5':'1.25')+' h. Switching between 4″ and 8″ takes two steps.</p>'+
 (q.length?grid(['Order','Pipe','Due','Open t','Est. today t','Priority'],q.map((o,i)=>['#'+o.id,pipe[o.sku].name,'Day '+o.due+(o.due<s.day?' · late':''),num(o.left),num(r.lots.find(x=>x.id===o.id)?.good||0),btn('first'+o.id,i?'Run first':'First',!i)])):'<p class="note">No released tons left to roll. Check dispatch. Use spare capacity for service.</p>')+
 '<h3>Capacity plan · '+r.hours+' hours</h3><div class="timeline">'+[r.run,r.setup,r.pm,r.safety,r.eventHours,r.idle].map((n,i)=>'<div style="background:'+['#09746b','#d98929','#37649a','#b43227','#7546a0','#dce5ed'][i]+';width:'+100*n/r.hours+'%"></div>').join('')+'</div><p>Run '+num(r.run)+' h · Setup '+num(r.setup)+' h · Service '+num(r.pm)+' h · Safety '+num(r.safety)+' h · Event '+num(r.eventHours)+' h · Idle '+num(r.idle)+' h</p>'+
 '<details><summary>All customer orders and due dates</summary>'+grid(['Order','Pipe','Release','Due','Order t','Shipped'],s.orders.slice().sort((a,b)=>a.id-b.id).map(o=>[o.id,pipe[o.sku].name,o.release,o.due,o.qty,o.ship?'Day '+o.ship:o.left?'Open':'Ready']))+'</details>'
}
function maintenance(a){
 return '<h2>Total productive maintenance</h2><p>One crew can service one asset per shift. Wear above 60% increases failure risk. Each intervention uses one kit. Without a kit, add 1.5 h and $2,600 for emergency supply.</p>'+
 '<div class="assets">'+machines.map((name,i)=>'<div class="asset"><b>'+name+'</b>'+bar(s.wear[i])+'<small>'+num(s.wear[i])+'% wear</small>'+btn('inspect'+i,'View')+' '+btn('service'+i,plan.service===i?'Cancel service':'Service',false,plan.service===i?'primary':'')+'</div>').join('')+'</div>'+
 calendar(s,plan)+ '<p>Base preventive service costs '+(s.installed.includes(2)||plan.project===2?'$1,100 and 0.5 h':'$1,650 and 1 h')+'. A failure costs $5,200 and 3 h before any kit shortage. Service restores wear to 5% before running.</p>'+
 btn('buy',plan.buy?'Cancel kit order':'Buy one kit · $1,200',s.kits>=4)+' '+s.kits+' kits on hand'+line('Maintenance budget left',money(100000-a.pm))+line('Breakdowns',a.fail)+line('Mean time between failures',a.fail?num(a.run/a.fail)+' run h':'No failures yet')+line('Mean time to repair',a.fail?num(a.repair/a.fail)+' h':'No repairs yet')+
 '<small>Estimates use total running and corrective downtime hours divided by breakdown count.</small>'+report(s)
}
function quality(a,r){
 return '<h2>First-pass quality</h2><p>Every pipe receives required inspection. Extra process checks reduce rejects by up to 1.2 percentage points. A worn welder and maximum speed increase scrap.</p>'+btn('quality',plan.quality?'Remove extra checks':'Add process checks · $850',false,'primary')+line('Expected reject rate',pct(r.defect))+line('Expected scrap',num(r.scrap)+' t')+line('Steel at risk today',money(r.scrap*680))+line('Scrap to date',num(a.scrap)+' t')+line('First-pass yield',a.good+a.scrap?pct(a.good/(a.good+a.scrap)):'—')+
 '<h3>Pipe standards</h3>'+grid(['Product','Ideal t/h','Price per ton'],pipe.map(p=>[p.name,p.rate,money(p.price)]))
}
function engineering(){
 if(s.event===12&&!s.eventResponse)return '<h2>Capital freeze</h2><p>New projects are blocked today. Use the funding exception in the morning meeting to restore approvals.</p>'
 return '<h2>Engineering projects</h2>'+btn('tab7','Review project returns →')+'<p>Approve one project per day. Benefits begin this shift and last through day 30. Projects use operating cash, separate from maintenance.</p>'+jobs.map(([name,price,description],i)=>'<div class="asset"><b>'+name+'</b><p>'+description+'</p>'+btn('project'+i,s.installed.includes(i)?'Installed':plan.project===i?'Withdraw approval':'Approve · '+money(price),s.installed.includes(i),plan.project===i?'primary':'')+'</div>').join('')
}
function manager(a){
 const final=s.day>30
 const passed=a.cash>0&&a.delivery>=.95&&a.pm<=100000&&a.oee>=.8&&s.orders.every(o=>o.ship)
 const lost=[['Event holds',s.log.reduce((v,r)=>v+(r.eventHours||0),0)],['Safety drills',s.log.reduce((v,r)=>v+(r.safety||0),0)],['Preventive service',a.service],['Breakdowns',a.repair],['Size changes',a.setup],['Material delays',s.log.reduce((v,r)=>v+(r.blocked?r.idle:0),0)],['No orders / idle',s.log.reduce((v,r)=>v+(r.blocked?0:r.idle),0)],['Speed and rejects',a.run-s.log.reduce((v,r)=>v+r.earned,0)]].sort((x,y)=>y[1]-x[1])
 return '<h2>'+(final?(passed?'Campaign won':'Campaign complete · targets missed'):'Plant manager scorecard')+'</h2>'+planReview(s.log,grid)+line('Orders shipped',s.orders.filter(o=>o.ship).length+' / '+s.orders.length)+line('Delivery · target ≥ 95%',pct(a.delivery))+line('OEE · target ≥ 80%',pct(a.oee))+line('Maintenance · limit $100,000',money(a.pm))+line('Safety responses to review',s.strikes)+line('Customer receipts',money(s.log.reduce((n,r)=>n+r.receipts,0)))+line('Total outflow',money(s.log.reduce((n,r)=>n+r.cost,0)))+line('Net cash · target above $0',money(a.cash))+
 financial()+(final?record(s)+report(s):'')+'<h3>Production hours lost</h3>'+lost.map(([name,h])=>line(name,num(h)+' h')+bar(a.h?100*h/a.h:0)).join('')+
 (a.h?'<p class="note">Largest loss · '+lost[0][0]+'. '+({'Event holds':'Review disruption responses at the morning meeting.','Safety drills':'Reserve drill time and review corrective actions before planning additional work.','Material delays':'Check coil coverage and slitting capacity before booking overtime.','Size changes':'Group compatible orders when due dates allow.','Preventive service':'Compare service hours with the failures avoided.','Breakdowns':'Inspect the highest wear asset and stock a kit.','No orders / idle':'Reduce overtime when demand is covered.','Speed and rejects':'Review welder wear and the cost of extra process checks.'})[lost[0][0]]+'</p>':'<p>Complete a shift to see the largest loss.</p>')
}
const headers=['Day','Coils t','Yard t','Sent t','Invoices','Receipts','Good t','Scrap t','Setup h','Service h','Repair h','Safety h','Idle h','OEE','Cash flow']
function trend(){
 const scale=Math.max(320,...s.log.map(r=>r.good))
 const bars=s.log.map((r,i)=>{
  const h=135*r.good/scale,x=57+i*30
  return '<rect x="'+x+'" y="'+(155-h)+'" width="21" height="'+h+'" fill="#08766e"><title>Day '+r.day+' · '+num(r.good)+' t · '+pct(r.earned/r.hours)+' OEE</title></rect><circle cx="'+(x+10)+'" cy="'+(155-135*r.earned/r.hours)+'" r="4" fill="#b64712"/>'
 }).join('')
 return '<h3>Daily output and effectiveness</h3><small>Teal bars · prime tons (left) &nbsp; Orange dots · OEE (right) &nbsp; Dashed line · 80% target</small><div class="scroll"><svg role="img" aria-label="Prime tons and OEE by day" viewBox="0 0 1000 190" style="min-width:800px;width:100%" fill="#334b63" font-size="14">'+
 [0,.5,1].map(v=>'<path d="M50 '+(155-135*v)+'h900" stroke="#cad6da"/><text text-anchor="end" x="45" y="'+(160-135*v)+'">'+num(v*scale)+'</text><text x="954" y="'+(160-135*v)+'">'+v*100+'%</text>').join('')+
 bars+'<path d="M50 47h900" stroke="#b64712" stroke-dasharray="5 4"/>'+Array.from({length:30},(_,i)=>'<text x="'+(67+i*30)+'" y="178" text-anchor="middle">'+(i+1)+'</text>').join('')+'</svg></div>'
}
let openingUnified=false
function openUnified(section){if(busy){$('status').textContent='Finish the current shift before opening the unified campaign.';return}if(openingUnified||document.querySelector('dialog.unifiedCampaign[open]'))return;openingUnified=true;playYear(site,names[site],()=>render()).then(()=>{if(typeof section==='string'){const target=document.querySelector('dialog.unifiedCampaign[open] #'+section);if(target){target.open=true;target.scrollIntoView({block:'start'})}}}).finally(()=>{openingUnified=false})}
$('unified').onclick=openUnified
function render(){
 const a=stats(s),end=s.day>30,last=s.log.at(-1)
 if(end&&tab!==7&&tab!==9&&tab!==10&&tab!==11&&tab!==12)tab=5
 promote(profile,review(plants()),site)
 $('portfolio').textContent=hasCampaign()?'Executive career ▾':'Career · '+names[site]+' · Level '+(profile.level+1)+' · '+roles[profile.level]+' ▾'
 $('reset').textContent='Restart '+names[site]
 $('date').textContent=end?'Day 30 · Final review':'Day '+s.day+' of 30 · '+queue(s).length+' open orders'
 $('metrics').innerHTML=[['Net cash',money(a.cash),a.cash<0],['Maintenance left',money(100000-a.pm),a.pm>100000],['OEE',pct(a.oee),a.h&&a.oee<.8],['Availability',pct(a.availability)],['On time',pct(a.delivery),a.delivery!==null&&a.delivery<.95],['Prime output',num(a.good)+' t']].map(([k,v,w])=>'<div class="card '+(w?'warn':'')+'"><small>'+k+'</small><b>'+v+'</b></div>').join('')
 $('nav').innerHTML=tabs.map((name,i)=>btn('tab'+i,name+(i===0&&s.cleared?' ✓':''),end&&i!==5&&i!==7&&i!==9&&i!==10&&i!==11&&i!==12,i===tab?'active':'')).join('')
 $('last').innerHTML=last?'<b>Day '+last.day+' closed</b> · '+num(last.good)+' prime t · '+num(last.scrap)+' scrap t · '+money(last.net)+' cash flow. '+last.events.join(' · ')+(last.late?' · Late charges '+money(last.late):''):''
 const r=end?null:next(s,plan,true).log.at(-1)
 $('work').innerHTML=[safety,()=>scheduling(r),()=>maintenance(a),()=>quality(a,r),engineering,()=>manager(a),()=>logistics(r),()=>finance(s,plan),()=>dashboard(s,plan),()=>board(plants(),site,profile),()=>btn('playYear','Open unified campaign · both mills',false,'primary')+annual(s,plan,names[site]),()=>inbox(s,site,plan),()=>utilities(s,plan,r,end?null:next(s,{...plan,power:0,air:0,cooling:0},true).log.at(-1),pick,grid,settings=>next(s,{...plan,...settings},true).log.at(-1))][tab]()
 const offer=request(s,site)
 $('meeting').innerHTML=end?register()+eventPanel(null):briefing(r,last)+(offer?'<div class="note">Rush request · '+offer.customer+' · '+offer.qty+' t due day '+offer.due+' '+btn('tab11','Review offer →')+'</div>':'')
 $('status').textContent=end?'Campaign complete':s.cleared?'Safety cleared · Ready':'Safety hold · Check required'
 $('plan').innerHTML=end?'<h2>Final review</h2><p>Export the shift history to compare campaigns. Start a new campaign to play again.</p>':'<h2>Day '+s.day+' · Shift plan</h2>'+
 pick('pace','Mill speed',[[0,'88% · Low wear'],[1,'96% · Balanced'],[2,'100% · Maximum']])+pick('extra','Staffed time',[[0,'12 h · Standard'],[2,'14 h · +$1,700'],[4,'16 h · +$3,400']])+
 '<small>Forecast assumes no breakdown.</small>'+line('Safety hold',r.safety+' h')+line('Prime output',num(r.good)+' t')+line('Cash flow',money(r.net))+line('Service',plan.service<0?'None':machines[plan.service])+line('Maintenance cost',money(r.maintenance))+line('Extra checks',plan.quality?'Yes':'No')+line('Project',plan.project<0?'None':jobs[plan.project][0])+
 '<div class="'+(r.risk>.2?'alert':'note')+'">'+machines[r.critical]+' · '+pct(r.risk)+' failure risk</div>'
 if(!end&&s.inspectionHold)$('plan').innerHTML+='<div class="alert">Inspection hold · dispatch blocked. Review Gage R&R in Labs.</div>'
 $('periodReport').innerHTML=reviewPeriod(s)
 if(!end){
  const remaining=31-s.day
  $('plan').innerHTML+=s.period?'<div class="note">Guided run · days '+s.period.start+'–'+s.period.end+'<p>Review today’s conditions and safety check before continuing.</p>'+btn('endPeriod','End after last closed day')+'</div>':
   pick('span','Run length',[[1,'One shift · one day'],...(remaining>7?[[7,'One week · 7 shifts']]:[]),...(remaining>1?[[30,'Through day 30 · '+remaining+' shifts']]:[])])+
   (plan.span>1?'<small>Each morning pauses for safety and plan review. Staffing, speed, checks, regular deliveries, relief and carrier slots carry over. One-time purchases reset. Calendar service still applies.</small>':'')
 }
 if(r?.utilities)$('plan').innerHTML+=line('Effective speed',pct(r.pace))+line('Utilities',money(r.energy+r.waterCost))+btn('tab12','Manage utilities')
 $('run').hidden=end
 $('run').textContent=s.cleared?(s.period?'▶ Continue · day '+s.day:plan.span>1?'▶ Start guided run':'▶ Run day '+s.day):'Review safety check →'
 $('csv').disabled=!last
 $('history').innerHTML=last?trend()+grid(headers,[...s.log].reverse().map(r=>[r.day,num(r.stock),num(r.yard),num(r.shipped),money(r.sales),money(r.receipts),...[r.good,r.scrap,r.setup,r.pm,r.repair,r.safety||0,r.idle].map(num),pct(r.earned/r.hours),money(r.net)])):'Close your first shift to begin the production record.'
 const migrated=hasCampaign();$('legacyBanner').hidden=!migrated;$('reset').disabled=migrated;$('run').hidden=migrated||end;
 if(migrated){$('date').textContent='Legacy history · '+names[site];$('status').textContent='Read-only legacy snapshot';$('meeting').inert=true;$('plan').inert=true;for(const el of $('work').querySelectorAll('input,select,button'))if(el.dataset.action!=='playYear'&&el.dataset.action!=='switchMill'&&!el.dataset.action?.startsWith('award')&&el.id!=='recipient')el.disabled=true}
 save()
}
function scene(){
 plant.update({unsafe:!s.cleared&&s.day<=30,running:false,call:'',reading:s.day>30?'DONE':s.cleared?'READY':'HOLD',values:{speed:0}})
}
$('meeting').onchange=e=>{if(e.target.id==='task')$('lead').value=e.target.value}
document.addEventListener('click',e=>{
 const action=e.target.closest('[data-action]')?.dataset.action
 if(!action||busy)return
 if(hasCampaign()&&e.target.closest('#portfolio'))return openUnified('fyCareer')
 if(hasCampaign()&&!action.startsWith('tab')&&!['switchMill','playYear','exportYear'].includes(action)&&!action.startsWith('award'))return
 const i=Number(action.slice(-1))
 if(action.startsWith('tab')){
  tab=Number(action.slice(3))
  if(e.target.closest('#meeting,#portfolio,#plan'))$('nav').scrollIntoView({block:'start'})
 }
 if(action.startsWith('offer')){
  const offer=request(s,site),choice=action.slice(5)
  if(!offer||!confirm((choice==='decline'?'Decline':'Accept')+' #'+offer.id+' for '+offer.customer+'? This decision is final for this campaign.'))return
  decide(s,site,choice)
 }
 if(action==='incidentDefault'||action==='incidentCover')s.eventResponse=action==='incidentCover'
 if(action==='standardUtilities')Object.assign(plan,{power:0,air:0,cooling:0})
 if(/^utility[012][01][012]$/.test(action)){const [power,air,cooling]=action.slice(7).split("").map(Number);Object.assign(plan,{power,air,cooling})}
 if(action==='switchMill'){
  const current={s,plan,alerts}
  s=other.s;$('speed').value=s.clockRate||'60';plan=other.plan;alerts=other.alerts;other=current;site=1-site
  transmit();historyData=[];feedback='';selected=1;focus('site');scene()
 }
 if(action==='sendKit'&&s.kits>0&&other.s.kits<4&&s.day<=30&&other.s.day<=30){
  s.kits--;other.s.kits++
  if(other.s.kits===4)other.plan.buy=false
  profile.moves.push({from:site,day:s.day,toDay:other.s.day})
 }
 if(action.startsWith('award')){
  const input=$('recipient')
  input.setCustomValidity(input.value.trim()?'':'Enter a recipient name.')
  if(input.reportValidity())certificate(profile.awards.find(a=>a.level===i),input.value.trim())
  return
 }
 if(action==='endPeriod'&&s.period){
  s.period.end=s.day-1
  if(s.period.end>=s.period.start){s.periodHistory??=[];s.periodHistory.push(s.period)}
  delete s.period
  plan.span=1
 }
 if(action==='playYear')return openUnified()
 if(action==='exportYear')return exportYear(s,plan,names[site])
 if(action==='resetYear'){
  const {year,month,seed}=s.annual||{}
  s.annual={year,month,seed}
 }
 if(action.startsWith('delegate')){
  $('task').value=$('lead').value=i
  $('instructions').focus()
  return
 }
 if(action==='assign'){
  if(!$('deadline').reportValidity()||!$('allocation').reportValidity())return
  s.tasks??=[]
  s.tasks.push({id:+$('task').value,owner:+$('lead').value,note:$('instructions').value.trim(),due:+$('deadline').value,budget:+$('allocation').value,created:s.day})
 }
 if(action.startsWith('close'))s.tasks[Number(action.slice(5))].done=s.day
 if(action==='rush'||action==='second')plan[action]=!plan[action]
 if(action.startsWith('study')){
  const result=readStudy(s,i)??(i>=3?{value:1,stamp:Date.now()}:null)
  applyStudy(s,plan,i,result)
  if(i===3)tab=1
  if(i===8)tab=3
 }
 if(action.startsWith('answer')){
  if(i===0){s.cleared=true;feedback='';scene()}
  else{s.strikes++;feedback='Hold remains. '+hazard()[4];focus(stations[hazard()[5]]);plant.update({unsafe:true,call:'fault-'+stations[hazard()[5]],reading:'HOLD'})}
 }
 if(action.startsWith('first'))s.orders.unshift(...s.orders.splice(s.orders.findIndex(o=>o.id===+action.slice(5)),1))
 if(action.startsWith('inspect'))return focus(stations[i])
 if(action.startsWith('service')){plan.service=plan.service===i?-1:i;focus(stations[i])}
 if(action.startsWith('project'))plan.project=plan.project===i?-1:i
 if(action==='buy'||action==='quality')plan[action]=!plan[action]
 render()
})
$('work').onchange=$('plan').onchange=e=>{
 if(hasCampaign()&&e.target.id!=='recipient')return
 if(e.target.id==="reviewDay"){
  const panel=e.target.closest(".planReview"),expanded=panel.querySelector("details")?.open
  panel.outerHTML=planReview(s.log,grid,Number(e.target.value))
  if(expanded)$("work").querySelector(".planReview details").open=true
  $("reviewDay").focus({preventScroll:true})
  return
 }
 if(e.target.id==="recipient")return
 const {day,field}=e.target.dataset
 const value=Number(e.target.value)
 const fin=e.target.dataset.fin
 if(e.target.dataset.year){
  s.annual??={}
  s.annual[e.target.dataset.year]=value
 }else if(fin){
  if(!e.target.value||!e.target.checkValidity()){e.target.value='';e.target.required=true;e.target.reportValidity();return}
  if(fin==='annual'){s.savings??={};s.savings[s.caseId??0]=value}
  else s[fin]=value
 }else if(day){
  s.calendar??={}
  if(value===-1)delete s.calendar[day]
  else s.calendar[day]={service:value%3,tech:Math.floor(value/3)}
 }else if(field)plan[field]=value
 render()
}
// CONTROL
let paused=true,waiting=false,selected=1,historyData=[],lastPhase='',motion=0,plantLightingMinute=-1
const map=campus($('campus'),i=>{
 $('area').selectedIndex=i
 if(i===4){if(document.fullscreenElement===$('yard'))document.exitFullscreen().catch(()=>{});$('yard').classList.remove('sceneExpanded');return focus('plant')}
})
$('area').selectedIndex=4
Array.from($('stream').children).forEach((button,i)=>button.onclick=()=>{
 if(i===2||i===3)focus(i===2?'forming':'inspection')
 else{focus('site');$('area').selectedIndex=i===4?5:0}
 if(!busy&&s.day<=30){
  tab=[6,6,1,3,6][i];render();$('nav').scrollIntoView({block:'nearest'})
 }
})
machines.forEach((name,i)=>{
 const button=document.createElement('button')
 button.onclick=()=>{selected=i;focus(stations[i])}
 $('assets').append(button)
})
function lock(value){
 busy=value
 document.querySelector('.layout').inert=value
 $('meeting').inert=value
 $('reset').disabled=value;$('portfolio').disabled=value
 if(value)$('run').textContent='Shift in progress'
 $('runProgress').textContent=value?'Day '+s.day+(s.period?' · guided run through day '+s.period.end:''):''
 lastPhase=''
}
$('incident').onclick=e=>{
 const choice=e.target.dataset.response
 if(choice===undefined||!live)return
 const r=live.after.log.at(-1)
 if(!r.safety||live.time<r.stopAt||![0,1,3].includes(r.stage))return
 r.retry=choice!=='0'
 if(r.retry){r.misses++;live.after.strikes++}
 else{
  r.stage++
  if(r.stage===2||r.stage===4)paused=false
  if(r.stage===4){
   r.clearance=drills[r.drill][8]
   r.action=drills[r.drill][6]
   r.events.push('Release verified · '+r.misses+(r.misses===1?' retry':' retries'))
  }
 }
 display();save()
}
function display(){
 const r=live?.after.log.at(-1),elapsed=live?.time||0
 const hold=!!r?.safety&&elapsed>=r.stopAt&&r.stage<4
 const time=elapsed-(r?.safety?Math.min(r.safety,Math.max(0,elapsed-r.stopAt)):0)
 const lockout=hold&&r.stage!==2
 if(lockout)paused=true
 const incident=$('incident')
 incident.hidden=!hold
 if(hold){
  const html=panel(r)
  if(incident.dataset.state!==html){
   incident.innerHTML=html;incident.dataset.state=html
   if(lockout)incident.scrollIntoView({block:'center'})
   save()
  }
 }else incident.dataset.state=''
 let cursor=0,good=0,run=0,phase='Idle'
 function step(length,name){
  const part=Math.min(length,Math.max(0,time-cursor))
  if(time>=cursor&&time<cursor+length)phase=name
  cursor+=length
  return part
 }
 if(r){
  step(r.pm,'Service · '+machines[plan.service])
  step(r.repair,'Repair · '+machines[r.station])
  if(r.eventHours)step(r.eventHours,r.condition)
  for(const lot of r.lots){
   step(lot.setup,'Changeover · #'+lot.id)
   const hours=step(lot.hours,'Rolling · #'+lot.id)
   good+=lot.good*hours/lot.hours
   run+=hours
  }
 }
 const yard=inventory(s)+good,coils=r?r.opening+r.received+r.expedited-good/(1-r.defect):s.stock??350
 if(r&&phase==='Idle'&&r.blocked)phase=r.blocked
 if(hold)phase=r.stage===3?'Verify release':r.stage===2?'Corrective work':'Safety hold'
 const hour=7+elapsed,clock=[Math.floor(hour),Math.floor(hour*60)%60].map(n=>String(n).padStart(2,'0')).join(':')
 if(!$('floor').hidden&&plantLightingMinute!==Math.floor(hour*60)){plantLightingMinute=Math.floor(hour*60);plant.update({lightingHour:hour})}
 const fault=phase.startsWith('Repair'),rolling=phase.startsWith('Rolling'),active=rolling&&!paused
 if(fault&&!live.ack&&!waiting){
  waiting=paused=true;selected=r.station
  if(!live.logged)alerts.unshift('Day '+s.day+' · '+clock+' · '+machines[selected]+' failure · '+r.repair+' h repair')
  live.logged=true;alerts.length=Math.min(3,alerts.length)
  save()
 }
 const label=waiting?'Breakdown · '+machines[r.station]:phase
 if(live&&lastPhase!==label+paused){
  lastPhase=label+paused
  if(hold)transmit(s.day,clock,'Control',r.stage===3?'Hold for release verification.':r.stage===2?'Corrective action in progress.':'Training drill. '+drills[r.drill][0]+'. Line on hold.')
  else if(waiting)transmit(s.day,clock,'Control',machines[r.station]+' down. Maintenance to line one.')
  else if(!paused){
   if(fault)transmit(s.day,clock,'Maintenance','Crew dispatched. Repair in progress.')
   else if(rolling)transmit(s.day,clock,'Control','Rolling order '+phase.split('#')[1]+'.')
   else if(r.blocked===phase)transmit(s.day,clock,'Stores',phase+'. Mill stopped.')
   else if(phase.startsWith('Service'))transmit(s.day,clock,'Maintenance','Planned service started.')
   else if(phase.startsWith('Changeover'))transmit(s.day,clock,'Control','Size change underway.')
  }
  $('status').textContent=(paused?'Paused · ':'')+label
  plant.update({running:active,unsafe:fault||hold,reading:active?pct(r.pace):fault?'FAULT':'HOLD',values:{speed:active?20*r.pace:0},call:waiting?'fault-'+stations[r.station]:''})
 }
 $('clock').textContent=s.day>30?'Closed':clock
 $('output').textContent=live?num(good)+' t good · '+num(run)+' h run · '+num(yard)+' t in yard':s.log.length?'Last shift · '+num(s.log.at(-1).good)+' t good':'Shift starts at 07:00'
 $('progress').value=r?elapsed/r.hours:s.day>30?1:0
 $('pause').disabled=!busy||waiting||lockout
 $('pause').textContent=busy&&paused?'Resume':'Pause'
 $('ack').hidden=!waiting
 const readings=machines.map((name,i)=>{
  const base=r&&((plan.service===i&&time>=r.pm)||(r.failures&&r.station===i&&time>=r.pm+r.repair))?5:s.wear[i]
  const wear=base+(r?.run?(live.after.wear[i]-base)*run/r.run:0)
  const temp=rolling?32+wear*.44+12*r.pace+2*Math.sin(time*8+i):25
  const vibration=rolling?(.6+wear*.044)*r.pace:0
  const b=$('assets').children[i]
  b.setAttribute('aria-pressed',i===selected)
  b.innerHTML=name+' · <em>'+(fault&&i===r.station?'FAULT':wear>60?'WATCH':rolling?'RUN':'STOP')+'</em> <br>'+num(100-wear)+'% health · '+num(temp)+' °C · '+num(vibration)+' mm/s'
  return [temp,vibration,100-wear]
 })
 if(live&&!paused)historyData.push(readings)
 if(historyData.length>60)historyData.shift()
 const channel=$('channel').selectedIndex,scale=[100,6,100][channel]
 $('trace').textContent=machines[selected]+' · 0–'+scale+[' °C',' mm/s','%'][channel]+' · last 60 samples'
 $('trend').innerHTML='<polyline fill="none" stroke="#60ecd0" stroke-width="2.5" points="'+historyData.map((a,i)=>[900-(historyData.length-i-1)*15,45-45*a[selected][channel]/scale]).join(' ')+'"/>'
 const state=hold?phase.toUpperCase():waiting?'FAULT':paused&&live?'PAUSED':fault?'REPAIR':active?'RUNNING':live?phase:s.day>30?'CLOSED':s.cleared?'READY':'SAFETY HOLD'
 const andon=$('andon')
 andon.dataset.signal=waiting||hold?'red':active?'green':'amber'
 andon.textContent=state+(r?' · '+num(good)+' t prime · '+num(good*r.defect/(1-r.defect))+' t scrap · '+num(r.hours-elapsed)+' h left':'')
 const message=alerts.length?'Alarm log · '+alerts.join('  /  '):'No breakdowns recorded'
 if($('alarm').textContent!==message)$('alarm').textContent=message
 const current=s.orders.find(o=>phase.endsWith('#'+o.id))
 const gross=r?good/(1-r.defect):0
 const stream=['Coils · '+num(coils)+' t','Slit · '+num(gross)+' t',current?pipe[current.sku].name:'Mill · '+(busy?phase:'Standby'),'Scrap · '+num(gross-good)+' t','Yard · '+num(yard)+' t']
 stream.forEach((value,i)=>{
  const b=$('stream').children[i]
  if(b.textContent!==value)b.textContent=value
 })
 $('meters').textContent=liveUtilities(r,elapsed,run,rolling)
 const shipped=s.orders.filter(o=>o.ship).length
 $('detail').textContent=[num(coils)+' t of coils',s.kits+' repair kits at shift start',$('meters').textContent||'Standby · Open Utilities for controls',num(r?good*r.defect/(1-r.defect):0)+' t rejects this shift',live?label:'Select the mill on the map for station cameras',num(yard)+' t in yard · '+shipped+' orders shipped',num(gross)+' t processed this shift','Security and shift access point','Management offices · review shift reports'][$('area').selectedIndex]
 if(active&&r.defect>.03&&!live.warned&&run>.6){
  live.warned=true
  transmit(s.day,clock,'Quality','Rejects above three percent. Review weld inspection.')
 }
 if(!$('outside').hidden&&!document.querySelector('dialog.unifiedCampaign[open]'))outside?.draw(motion,hour,active,yard,!!r&&r.sales>0&&good>=r.good-.01,fault||hold,phase.startsWith('Service')||fault)
 if(!$('yard').hidden)map(motion,hour,active,yard,!!r&&r.sales>0&&good>=r.good-.01,{name:names[site],selected:$('area').selectedIndex,coils,phase:state,fault:hold||fault||waiting||state==='SAFETY HOLD',receiving:!!r&&elapsed<1&&(r.received+r.expedited)>0})
}
$('pause').onclick=()=>{paused=!paused;display();save()}
$('ack').onclick=()=>{
 live.ack=true;waiting=paused=false;alerts[0]+=' · acknowledged';display();save()
}
$('run').onclick=()=>{
 if(hasCampaign()||busy||s.day>30)return
 if(!s.cleared){tab=0;render();$('work').scrollIntoView({block:'nearest'});return}
 if(!s.period&&plan.span>1)s.period={start:s.day,end:Math.min(30,s.day+plan.span-1)}
 live={after:next(s,plan),time:0}
 capturePlan(live.after.log.at(-1),next(s,plan,true).log.at(-1))
 lock(true);paused=false;historyData=[];display();save()
 document.querySelector('.console').scrollIntoView({block:'center'})
}
let lastTick=performance.now(),saved=0
setInterval(()=>{
 const now=performance.now(),dt=Math.min(.35,(now-lastTick)/1000)
 lastTick=now
 if(!busy||!paused)motion+=dt
 if(busy&&!paused){
  const r=live.after.log.at(-1)
  live.time+=dt*Number($('speed').value)/60
  if(r.failures&&!live.ack)live.time=Math.min(r.pm,live.time)
  if(r.safety&&r.stage<4){
   if(r.stage<2)live.time=Math.min(live.time,r.stopAt)
   else if(live.time>=r.stopAt+r.safety){
    live.time=r.stopAt+r.safety
    r.stage=3
   }
  }
  if(live.time>=r.hours){
   transmit(s.day,(7+r.hours)+':00','Dispatch',r.shipped?Math.round(r.shipped)+' tons dispatched.':'No shipments this shift.')
   s=live.after;live=null;paused=true;feedback='';tab=0
   const guided=!!s.period
   plan=closeDay(s,plan,defaults,booking)
   lock(false);scene();render()
   if(guided)$(s.period?'meeting':'periodReport').scrollIntoView({block:'start'})
  }else if(now-saved>1000){saved=now;save()}
 }
 display()
},100)
$('reset').onclick=()=>{
 if(hasCampaign()||busy||!confirm('Restart '+names[site]+' on day 1? This clears only this mill’s operating history and plan. The other mill and career awards are retained.'))return
 transmit();alerts=[];historyData=[];s=newMill(site);$('speed').value='60';plan=defaults();feedback='';tab=0;focus('site');scene();render()
}
$('csv').onclick=()=>{
 const records=s.log.map((r,i)=>({...r,...utilityColumns(r,s.log[i-1])}))
 const keys=[...new Set(records.flatMap(Object.keys))]
 const rows=[keys,...records.map(r=>keys.map(k=>typeof r[k]==='object'?JSON.stringify(r[k]):r[k]))]
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv'}))
 a.download=names[site].replace(' ','-')+'-shifts.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
window.addEventListener('storage',e=>{
 if(!busy&&s.day<=30&&e.key?.startsWith('mill.study.'+s.linkId+'.'+s.day+'.')){
  if(tab===8)$('work').innerHTML=dashboard(s,plan)
  else $('status').textContent='Study received · Open Labs to review'
 }
})
scene();render()
if(live)lock(true)
if([...$('speed').options].some(o=>o.value===s.clockRate))$('speed').value=s.clockRate
$('speed').onchange=()=>{
 s.clockRate=$('speed').value
 if(live)live.after.clockRate=s.clockRate
 save()
}
display()
const view=new URLSearchParams(location.search).get('view');if(view==='campaign'||(hasCampaign()&&!view))requestAnimationFrame(openUnified)
if(!live&&['career','year','orders','utilities','manager'].includes(view)){
 tab=view==="manager"?5:view==='utilities'?12:view==='orders'?11:view==='year'?10:9
 render()
 requestAnimationFrame(()=>$('nav').scrollIntoView({block:'start'}))
}
