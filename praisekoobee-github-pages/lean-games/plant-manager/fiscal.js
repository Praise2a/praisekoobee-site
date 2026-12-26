import {initial,next,events,drawEvent,jobs,machines} from './engine.js'
import {renew} from './annual.js'
import {panel} from './safety.js'

const date=(game,index=game.index)=>new Date(Date.parse(game.start+'-01T00:00Z')+Math.floor(index/2)*86400000)
const stamp=(g,i)=>date(g,i).toISOString().slice(0,10)
const money=v=>v.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})
export function season(start){
 const g={start,index:0,mill:initial(),rows:[],speed:3600,span:'shift',pace:1,quality:true}
 const end=date(g)
 end.setUTCFullYear(end.getUTCFullYear()+1)
 g.limit=(end-date(g))/43200000
 return g
}
export function boundary(g){
 const d=date(g),i=g.index
 const month=Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1)
 return Math.min(g.limit,({shift:i+1,day:i-i%2+2,week:i-i%2+14,month:(month-date(g,0))/43200000,year:g.limit})[g.span])
}
export function prepare(g,random=Math.random){
 const s=g.mill,wear=Math.max(...s.wear)
 const plan={extra:0,quality:g.quality,pace:g.pace,project:(g.project||0)-1,tech:0,slots:2,delivery:s.stock<250?240:0,drill:-1,buy:s.kits<2,service:wear>=70?s.wear.indexOf(wear):-1}
 const after=next(s,plan,true)
 if(g.failureRoll==null)g.failureRoll=random()
 return g.failureRoll<after.log[0].risk?next(s,plan,true,true):after
}
export function closeShift(g,after,random=Math.random){
 const r=after.log.pop()
 g.rows.push({date:stamp(g),shift:g.index%2?'Night':'Day',tons:r.good,hours:r.run,net:r.net,event:r.condition,response:r.response,repair:r.repair,safety:r.safety,earned:r.earned,investment:r.investment})
 g.index++;g.project=0
 if(after.day>30&&g.index<g.limit)renew(after,g.index/30)
 if(g.index<g.limit)drawEvent(after,random())
 g.mill=after
 for(const k of ['failureRoll','stage','retry','choice','ack','elapsed'])delete g[k]
}
export function playYear(site,name){
 const key='erw.fiscal.v1.'+site
 let g=JSON.parse(localStorage.getItem(key)||'null'),running=false,tick=0,after,lastSave=0
 const box=document.createElement('dialog')
 box.className='fiscal'
 document.body.append(box)
 const find=id=>box.querySelector('#'+id)
 const button=(id,label)=>'<button id="'+id+'">'+label+'</button>'
 const save=()=>{if(g)localStorage.setItem(key,JSON.stringify(g))}
 function setup(){
  box.innerHTML='<h2>'+name+' · Financial year</h2><p>Start a separate mill with 12-hour shifts at 07:00 and 19:00. Your 30-day campaign stays intact.</p><label>First month <input type="month" id="startMonth" required min="2000-01" max="2099-12" value="'+new Date().toISOString().slice(0,7)+'"></label> '+button('begin','Start year')+' '+button('exit','Close')
 }
 function report(){
  const totals={}
  let cash=0,tons=0
  for(const r of g.rows){
   const m=r.date.slice(0,7),t=totals[m]??={count:0,tons:0,cash:0,earned:0}
   t.count++;t.tons+=r.tons;t.cash+=r.net;t.earned+=r.earned
   cash+=r.net;tons+=r.tons
  }
  return '<h3>Year to date · '+g.index+' / '+g.limit+' shifts · '+tons.toFixed(1)+' prime t · '+money(cash)+' cash flow</h3>'+
  '<progress max="'+g.limit+'" value="'+g.index+'"></progress>'+
  '<div class="scroll"><table><tr><th>Month</th><th>Shifts</th><th>Prime t</th><th>OEE</th><th>Net cash</th></tr>'+
  Object.entries(totals).reverse().map(([m,t])=>'<tr><td>'+m+'</td><td>'+t.count+'</td><td>'+t.tons.toFixed(1)+'</td><td>'+(100*t.earned/(12*t.count)).toFixed(1)+'%</td><td>'+money(t.cash)+'</td></tr>').join('')+'</table></div>'
 }
 function clock(){
  const minutes=Math.floor(g.elapsed||0)+(g.index%2?1140:420)
  find('fyClock').textContent=stamp(g,g.index+2*Math.floor(minutes/1440))+' · '+String(Math.floor(minutes/60)%24).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')
 }
 function controls(k,labels){
  return '<select id="fy'+k+'">'+Object.entries(labels).map(([v,l])=>'<option value="'+v+'" '+(String(g[k])===v?'selected':'')+'>'+l+'</option>').join('')+'</select>'
 }
 function render(){
  if(!g)return setup()
  const done=g.index>=g.limit,prev=g.rows.at(-1)
  box.innerHTML='<div class="row"><h2>'+name+' · '+(done?'Year closed':g.index%2?'Night shift':'Day shift')+'</h2>'+button('exit','Save and close')+'</div>'+
  '<div id="fyPanel"></div>'+report()+(prev?'<p>Last shift · '+prev.date+' '+prev.shift+' · '+prev.event+' · '+prev.tons.toFixed(1)+' prime t · '+money(prev.net)+'</p>'+button('download','Export year CSV'):'')+' '+button('restart','New year')
  if(done)return
  after=prepare(g)
  const r=after.log[0],e=events[g.mill.event]
  const decision=g.mill.event&&!g.choice
  const safety=r.safety&&(g.stage||0)<3
  const fault=r.failures&&!g.ack
  const hold=decision||safety||fault
  if(hold)running=false
  find('fyPanel').innerHTML='<h3 id="fyClock"></h3><p>'+e[0]+' · '+e[1]+'</p>'+
  (decision?'<div class="alert">'+button('normal','Standard response')+' '+button('cover',e[2])+'</div>':
   safety?'<div class="alert">'+panel({...r,day:Math.floor(g.index/2)+1,stage:[0,1,3][g.stage||0],retry:g.retry})+'</div>':
   fault?'<div class="alert">'+machines[r.station]+' failure · '+r.repair+' h repair '+button('fyAck','Acknowledge repair')+'</div>':'')+
  '<p>Shift projection · '+r.good.toFixed(1)+' prime t · '+money(r.net)+' net cash · '+r.response+'</p>'+
  '<fieldset class="row" '+(running||g.elapsed?'disabled':'')+'><label>Mill pace '+controls('pace',['88%','96%','100%'])+'</label><label><input type="checkbox" id="quality" '+(g.quality?'checked':'')+'> Extra checks</label>'+
  (g.mill.event===12&&!g.mill.eventResponse?'<span>Capital spending frozen</span>':'<label>One-time investment '+controls('project',Object.fromEntries([[0,'None'],...jobs.map(([name,cost],i)=>[i+1,name+' · '+money(cost)]).filter(([id])=>!g.mill.installed.includes(id-1))]))+'</label>')+'</fieldset>'+
  '<div class="row"><label>Run through '+controls('span',{shift:'One shift',day:'End of day',week:'Seven days',month:'Month end',year:'Year end'})+'</label><label>Speed '+controls('speed',{1:'1× real time',5:'5×',10:'10×',50:'50×',3600:'1 hour/sec',43200:'1 shift/sec',432000:'10 shifts/sec'})+'</label>'+
  (running?button('pause','Pause'):hold?'':button('go',g.target>g.index?'Resume':'Run'))+'</div>'+
  '<p>Runs pause for events, failures and safety drills. Night shifts count toward their start date. Each 30-shift cycle renews demand. Automatic service starts at 70% wear. Supplies and kits replenish automatically. This separate year saves in this browser.</p>'
  find('fyspan').disabled=running
  clock()
  save()
 }
 box.onchange=e=>{
  e.stopPropagation()
  const {value,checked}=e.target;const id=e.target.id.replace(/^fy/,'')
  if(!g)return
  if(id==='span'){g.span=value;g.target=boundary(g)}
  if(id==='speed'||id==='pace'||id==='project')g[id]=Number(value)
  if(id==='quality')g.quality=checked
  render()
 }
 box.onclick=e=>{
  e.stopPropagation()
  const b=e.target.closest('button')
  if(!b)return
  if(b.id==='exit'){box.close();return}
  if(b.id==='restart'){
   if(!confirm('Replace this financial year and its saved results?'))return
   running=false;g=null;localStorage.removeItem(key)
  }
  if(b.id==='begin'){
   if(!find('startMonth').reportValidity()||!/^20\d\d-(0[1-9]|1[012])$/.test(find('startMonth').value))return
   g=season(find('startMonth').value)
  }
  if(b.id==='download'){
   const keys=Object.keys(g.rows[0])
   const csv=[keys,...g.rows.map(r=>keys.map(k=>r[k]))].map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}))
   a.download='mill-'+g.start+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
   return
  }
  if(b.id==='normal'||b.id==='cover'){g.choice=true;g.mill.eventResponse=b.id==='cover'}
  if(b.dataset.response!=null){
   g.retry=b.dataset.response!=='0'
   if(!g.retry)g.stage=(g.stage||0)+1
  }
  if(b.id==='fyAck')g.ack=true
  if(b.id==='go'){if(!(g.target>g.index))g.target=boundary(g);running=true;tick=performance.now()}
  if(b.id==='pause')running=false
  render()
 }
 const timer=setInterval(()=>{
  if(!running||!box.open)return
  const now=performance.now()
  g.elapsed=(g.elapsed||0)+Math.min(250,now-tick)*g.speed/60000
  tick=now
  if(g.elapsed>=720){
   closeShift(g,after)
   if(g.index>=g.target)running=false
   save();render()
  }else{
   clock()
   if(now-lastSave>3000){save();lastSave=now}
  }
 },100)
 box.onclose=()=>{clearInterval(timer);save();box.remove()}
 render();box.showModal()
}
