import {booking,queue,next,pipe} from './engine.js'

// Forecast on copies, retaining the current day's disruptions and decisions.
export function outlook(s,plan){
 const days=[]
 let state=s
 while(days.length<7&&state.day<=30){
  state=next(state,days.length?{...plan,drill:-1,...booking(state),buy:false,project:-1,rush:false}:plan,true)
  days.push(state.log.at(-1))
  state.event=0
 }
 return {days,orders:state.orders}
}
export function move(s,id,target){
 const q=queue(s),from=q.findIndex(o=>o.id===id),to=q.findIndex(o=>o.id===target)
 if(from<0||to<0||from===to)return
 q.splice(to,0,...q.splice(from,1))
 const ids=new Set(q.map(o=>o.id))
 s.orders=s.orders.map(o=>ids.has(o.id)?q.shift():o)
}
const fmt=n=>n.toFixed(1)
export function schedule(s,plan){
 const {days,orders}=outlook(s,plan)
 const end=days.at(-1).day
 const list=queue(s)
 const bars=days.map(r=>{
  let time=7
  const bar=(hours,type,label)=>{
   if(!hours)return ''
   const start=time;time+=hours
   const stamp=h=>new Date(Math.round(h*60)*60000).toISOString().slice(11,16)
   return '<span class="'+type+'" style="width:'+100*hours/16+'%" title="'+label+' · '+stamp(start)+'–'+stamp(time)+'">'+(hours>=1.8?label:'')+'</span>'
  }
  const segment=(hours,type,label)=>{
   const gap=7+r.stopAt-time
   if(!r.safety||gap<0||gap>=hours)return bar(hours,type,label)
   return bar(gap,type,label)+bar(r.safety,'drill','Safety hold')+bar(hours-gap,type,label)
  }
  return '<div class="dayrow"><b>D'+r.day+'</b><div>'+segment(r.pm,'pm','Service')+segment(r.eventHours,'idle',r.condition)+
   r.lots.map(l=>segment(l.setup,'setup','Setup')+segment(l.hours,'sku'+orders.find(o=>o.id===l.id).sku,'#'+l.id)).join('')+
   segment(r.idle,'idle',r.blocked||'Idle')+'</div><b>'+fmt(r.good)+' t</b></div>'
 }).join('')
 const cards=list.map((o,i)=>{
  const ship=orders.find(x=>x.id===o.id).ship
  const risk=ship?ship>o.due:o.due<=end
  return '<div class="ticket sku'+o.sku+'" draggable="true" data-ticket="'+o.id+'"><b>⠿ #'+o.id+' · '+pipe[o.sku].name+'</b><span>Due D'+o.due+' · '+fmt(o.left)+' t left</span><strong class="'+(risk?'late':'')+'">'+(ship?'Ship D'+ship:'Beyond D'+end)+(risk?' · Late':'')+'</strong><div>'+
   [-1,1].map(d=>'<button aria-label="Move order '+o.id+(d<0?' up':' down')+'" '+(list[i+d]?'data-to="'+list[i+d].id+'"':'disabled')+'>'+(d<0?'↑':'↓')+'</button>').join('')+'</div></div>'
 }).join('')
 const penalty=days.reduce((v,r)=>v+r.late,0)
 return '<h2>Production sequence</h2><p>Drag a released order onto another position or use the arrows. The mill follows this sequence. Shipments go by earliest due date.</p>'+cards+
 '<h3>Shift schedule · days '+s.day+'–'+end+'</h3><div class="scroll"><div class="gantt"><div class="ticks">'+[7,11,15,19,23].map(n=>'<span>'+String(n).padStart(2,'0')+':00</span>').join('')+'</div>'+bars+'</div></div>'+
 '<p>Teal · 4″ standard &nbsp; Blue · 6″ structural &nbsp; Purple · 8″ heavy wall<br>Red · safety hold &nbsp; Gold · setup &nbsp; Navy · service &nbsp; Gray · idle &nbsp; White · off shift</p>'+
 '<div class="'+(penalty?'alert':'note')+'">Forecast · '+fmt(days.reduce((v,r)=>v+r.good,0))+' prime t · '+fmt(days.reduce((v,r)=>v+r.setup,0))+' setup h · $'+penalty.toLocaleString('en-US')+' late charges</div>'+
 '<p>Forecast repeats today’s staffing, pace, checks, regular deliveries, relief crew and carrier bookings. Calendar service is included. Kit purchases and express coils apply today only. No new disruptions or failures assumed.</p>'
}
