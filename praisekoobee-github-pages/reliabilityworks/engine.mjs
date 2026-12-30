import {receive,assignLot,failureNotice} from './purchasing.mjs'
import {issue,carry,movement} from './inventory.mjs'
import {labor,eligible,skilled,active} from './crew.mjs'
import {conflicts,book,week} from "./planning.mjs"
import {taskCost,taskMinutes} from './pm.mjs'
export const names=['Coil handler','Slitter','Straightener','Forming stand','HF welder','Sizing mill','Flying saw','Hydrotester','Bundler','Cooling pump']
export const trades=['Mechanical','Electrical','Instrumentation']
export const parts=['Bearing','Drive','Sensor','Seal','Coupling']
export const strategies=['Interval PM','Condition based','Run to failure']
export const sum=a=>a.reduce((x,y)=>x+y,0)
export const mean=a=>sum(a)/a.length
export const random=s=>(s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0)/4294967296
export const date=(s,h=s.h)=>new Date(Date.parse(s.start+'T07:00Z')+h*3600000).toISOString().slice(0,16).replace('T',' ')
export const line=i=>1+Math.floor(i/10)
export const health=a=>Math.max(0,100-Math.max(...a.wear))
export const bad=a=>a.wear.indexOf(Math.max(...a.wear))
export const tag=i=>'L'+String(line(i)).padStart(2,'0')+'-'+String(i%10+1).padStart(2,'0')
export const log=(s,msg)=>{s.events.unshift([s.h,msg]);if(s.events.length>800)s.events.pop()}
export function create(start='2026-01-05',seed=247){
 const s={v:1,start,seed,initial:seed,h:0,budget:1500000,load:100,auto:false,pause:true,orders:[],tasks:[],events:[],deliveries:[],cost:[0,0,0,0],done:[],risks:[],history:[],notes:[],stock:[24,15,18,15,20],staff:Array.from({length:14},(_,i)=>({name:'Technician '+(i+1),trade:i<8?0:i<12?1:2,skill:i%3+1,away:0})),run:0,good:0,total:0,down:0,fail:0,repair:0,fixed:0,pm:0,ontime:0}
 s.assets=Array.from({length:100},(_,i)=>({i,wear:parts.map(()=>random(s)*49),hours:0,age:Math.floor(random(s)*330),interval:500,policy:0,critical:[0,4,7,9].includes(i%10),fail:0,stop:false,readings:[],life:0,lives:[],cost:0,down:0}))
 s.assets[3].dueAt=0;s.assets[3].wear[0]=83;s.assets[3].age=502
 log(s,'Morning handover · High vibration on L01-04. Review the inspection and plan service.')
 return s
}
export const open=(s,i)=>s.orders.find(o=>o.i===i&&o.state!==5)
export const due=a=>a.dueAt!=null||(a.policy===0?a.age>=a.interval:a.policy===1&&health(a)<32)
export function inspect(s,a){
 const w=Math.max(...a.wear),r=[s.h,+(34+w*.54*s.load/100).toFixed(1),+(.8+w*w/980).toFixed(2),Math.round(28+1.65*a.wear[0]),Math.round(100-w),
 +(50+a.wear[0]*.35).toFixed(1),+(a.wear[2]*.04).toFixed(2),+(a.wear[3]*.055).toFixed(2),+(a.wear[4]*.09).toFixed(1)]
 if(a.readings.at(-1)?.[0]!==s.h)a.readings.push(r);else a.readings[a.readings.length-1]=r;if(a.readings.length>365)a.readings.shift()
 return r
}
export const stages=['Requested','Planned','Authorized','In progress','Verify','Closed']
export function request(s,i){
 const a=s.assets[i],old=open(s,i)
 if(old)return old
 if(due(a))a.dueAt??=s.h
 const o={i,initialHealth:health(a),id:s.orders.length+1,at:s.h,when:s.h,part:bad(a),state:0,tech:-1,kind:a.stop?'Repair':'PM',due:a.stop?s.h+8:(a.dueAt??(s.h+(a.policy===0?Math.max(0,a.interval-a.age):0)))+24,priority:a.critical?'High':'Normal'}
 s.orders.push(o);log(s,'WO '+o.id+' · '+tag(i)+' '+o.kind+' requested');return o
}
export function action(s,o,tech,when,permit=false){
 const a=s.assets[o.i],t=s.staff[tech]
 if(o.state===0){
  const reason=book(s,o,{tech,when,tool:o.tool||0,after:o.after||0,window:o.window||0})
  if(reason)return reason.startsWith('Frozen')?'Use Planner to approve a frozen schedule exception.':reason
  log(s,'WO '+o.id+' · '+tag(o.i)+' planned')
  return ''
 }else if(o.state===1){
  if(!permit)return 'Confirm simulated safety clearance first.'
  o.clearance=s.h
 }else if(o.state===2){
  if(s.h<o.when)return 'Wait for the scheduled hour.'
  const conflict=conflicts(s,o,{...o,when:s.h},true).critical
  if(conflict.length)return conflict.join(' ')
  if((s.staff[o.tech].inspectionUntil??0)>s.h||s.staff[o.tech].away>s.h||s.orders.some(p=>p.tech===o.tech&&p.state===3))return 'Technician unavailable.'
  const error=issue(s,o);if(error)return error
  assignLot(s,o);o.start=s.h;o.end=s.h+o.duration
  const wage=labor(s,s.staff[o.tech],s.h,o.duration)
  o.cost=wage.charge;o.extra=wage.extra
  o.skill=s.staff[o.tech].skill
  o.restoration=.20+.04*o.skill
  s.cost[0]+=o.cost;a.cost+=o.cost
 }else if(o.state===4){
  if(!permit)return 'Confirm return-to-service verification.'
  a.installed??={}
  if(o.vendor!=null)a.installed[o.part]={vendor:o.vendor,po:o.po,expires:o.expires,installed:s.h}
  else delete a.installed[o.part]
  ;(a.quality??=[1,1,1,1,1])[o.part]=o.life||1
  a.wear[o.part]=0;a.wear=a.wear.map(w=>w*(1-(o.restoration??.24)));a.age=0;a.stop=false
  if(o.kind==='Corrective'&&a.dueAt!=null){s.pm++;if(s.h<=a.dueAt+24)s.ontime++}
  if(o.kind==='Repair'){s.fixed++;s.repair+=o.duration}else if(o.kind==='PM'){s.pm++;if(s.h<=o.due)s.ontime++}
  delete a.dueAt
  o.closed=s.h
 }else return 'Order is not actionable.'
 o.state++;log(s,'WO '+o.id+' · '+tag(o.i)+' '+stages[o.state]);return ''
}
export function buy(s,part,qty,fast){
 if(!Number.isInteger(qty)||qty<1||qty>200)return
 const amount=qty*[78,410,105,48,150][part]*(fast?1.4:1)
 s.cost[1]+=amount;s.deliveries.push({part,qty,eta:s.h+(fast?24:168),amount})
 log(s,'Purchase · '+qty+' × '+parts[part])
}
export function fault(s,a){
 if(a.stop||open(s,a.i)?.state>=3)return
 failureNotice(s,a,bad(a))
 if(a.dueAt!=null){s.missedPM=(s.missedPM||0)+1;delete a.dueAt}
 a.fail++;a.stop=true;s.fail++;a.lives.push(a.life);a.life=0
 const o=request(s,a.i)
 if(o.kind!=='Repair'){
  delete o.clearance;o.reserved=false
  if(s.frozen?.[week(o.when)])(s.exceptions??=[]).push({at:s.h,id:o.id,from:o.when,to:s.h})
  Object.assign(o,{part:bad(a),state:0,kind:'Repair',tech:-1,when:s.h,tool:0,after:0,window:0,due:s.h+8})
 }
 log(s,tag(a.i)+' failed · '+parts[o.part]+' · review WO '+o.id)
}
export function step(s){
 let alert=false
 const before=s.good,oldDown=s.down
 for(const a of s.assets)if(!a.stop&&due(a))a.dueAt??=s.h

 const jobs=new Map(s.orders.filter(o=>o.state<5).map(o=>[o.i,o]))
 if(s.auto){
  for(const a of s.assets){
   let o=jobs.get(a.i)
   if(!o&&due(a)&&!a.stop){o=request(s,a.i);jobs.set(a.i,o)}
   if(!o||o.review||o.kind==='Repair'||a.critical||o.manual)continue
   if(!o.state){
    const tech=s.staff.findIndex((t,j)=>skilled(t,o.part%3)&&!eligible(s,j,s.h,7-t.skill)&&!s.orders.some(p=>p.tech===j&&p.state>0&&p.state<4))
    if(tech>=0)action(s,o,tech,s.h)
   }
   if(o.state===1)action(s,o,0,0,true)
   if(o.state===2)action(s,o)
   if(o.state===4)action(s,o,0,0,true)
  }
 }
 for(let l=0;l<10;l++){
  const group=s.assets.slice(l*10,l*10+10)
  if(group.some(a=>a.stop||jobs.get(a.i)?.state>=3&&jobs.get(a.i)?.state<5)){
   s.down++;for(const a of group)if(a.stop||[3,4].includes(jobs.get(a.i)?.state))a.down++
   continue
  }
  s.run++
  let worst=0
  for(const a of group){
   a.cycles=(a.cycles??0)+Math.round(60*s.load/100);a.hours++;a.age++;a.life++
   for(let j=0;j<5;j++)a.wear[j]+=(.014+.023*random(s))*(s.load/100)**2*(a.upgraded?.65:1)/(a.quality?.[j]||1)
   const w=100-health(a);worst=Math.max(worst,w)
   if(w>=100||random(s)<.000003+.00075*(w/100)**6){
    fault(s,a);alert=true
   }
  }
  const gross=1.8*s.load/100*(1-Math.max(0,worst-65)*.003)
  for(const a of group)a.tonnes=(a.tonnes??0)+gross; s.total+=gross;s.good+=gross*(.992-Math.max(0,worst-65)*.001)
 }
 carry(s)
 s.h++
 for(const d of s.deliveries)if(!d.received&&!d.cancelled&&d.arrived==null&&d.eta<=s.h){receive(s,d);log(s,parts[d.part]+(d.received?' received':' awaiting inspection'))}
 for(const a of s.assets){
  if(!a.stop&&due(a)&&a.dueAt==null){
   a.dueAt=s.h
   const o=jobs.get(a.i)
   if(o?.kind==='PM'&&o.state!==5)o.due=Math.min(o.due,s.h+24)
  }
  if(a.plan&&inspectDue(s,a))alert=true
 }
 for(const o of jobs.values())if(o.state===3&&o.end<=s.h){o.state=4;log(s,'WO '+o.id+' ready for verification');if(o.review||!s.auto||o.kind==='Repair'||s.assets[o.i].critical)alert=true}
 if(s.h%24===0){
  for(const a of s.assets)inspect(s,a)
  const e=random(s)
  if(e<.12){const pool=s.staff.filter(t=>active(t,s.h));const t=pool[Math.floor(random(s)*pool.length)];t.away=Math.max(t.away,s.h+24);log(s,t.name+' unavailable for new work for 24 h')}
  else if(e<.22){const d=s.deliveries.find(d=>!d.received&&d.arrived==null&&d.v==null);if(d){d.eta+=24;log(s,'Delivery delayed one day')}}
  else if(e<.34){const a=s.assets[Math.floor(random(s)*100)];a.wear[bad(a)]+=7;log(s,tag(a.i)+' contamination warning')}
 }
 if((s.h-1)%24===0)s.history.push({day:s.h-1,good:0,down:0})
 const day=s.history.at(-1);day.good+=s.good-before;day.down+=s.down-oldDown;day.cost=sum(s.cost)
 return alert&&s.pause
}
export function kpi(s){
 const div=(a,b)=>b?a/b:null
 const unrequested=s.assets.filter(a=>a.dueAt!=null&&a.dueAt+24<s.h&&!open(s,a.i)).length
 return [div(s.run,10*s.h),div(s.total,1.8*s.run),div(s.good,s.total),div(s.good,18*s.h),div(s.run,s.fail),div(s.repair,s.fixed),div(s.ontime,s.pm+unrequested+(s.missedPM||0)+s.orders.filter(o=>o.kind==='PM'&&o.state!==5&&o.due<s.h).length)]
}
export function renewal(beta,eta,cp,cf,T){
 let area=0
 for(let i=0;i<600;i++)area+=Math.exp(-(((i+.5)*T/600/eta)**beta))*T/600
 const r=Math.exp(-((T/eta)**beta))
 return [T,r,(cp*r+cf*(1-r))/area,area]
}

// Inspection deadlines are independent of service intervals and work order closure.
export const bases=['Calendar hours','Operating hours','Gross tonnes','Calendar or operating hours','Calendar months','Production cycles','Condition threshold']
export const checks=[
 ['Temperature','°C',80,'below'],
 ['Vibration','mm/s',4.5,'below'],
 ['Oil particles','ppm',150,'below'],
 ['Health','%',35,'above'],
 ['Noise','dBA',75,'below'],['Reference error','%',2,'below'],
 ['Leakage','mL/min',3,'below'],['Speed deviation','%',5,'below']
]
export const fails=(r,j)=>j===3?r[j+1]<checks[j][2]:r[j+1]>checks[j][2]
function meters(s,a){return [s.h,a.hours,a.tonnes??0,0,s.h,a.cycles??0,health(a)]}
export function schedule(s,i,basis,interval,limit,grace,items,owner){
 if(!bases[basis]||![interval,grace,limit].every(Number.isInteger)||interval<1||interval>87600||limit<1||limit>87600||grace<0||grace>168||!items.length||new Set(items).size!==items.length||items.some(j=>!checks[j])||!s.staff[owner])return 'Choose tasks, an interval of 1–87,600 and a grace period of 0–168 hours.'
 if(basis===4&&interval>120)return 'Choose 1 to 120 calendar months.'
 if(basis===6&&interval>100)return 'Use a health threshold from 1 to 100 percent.'
 const a=s.assets[i]
 if(taskMinutes(items)>60)return 'Split the inspection into a round of 60 minutes or less.'
 if(a.plan?.trigger!=null)return 'Complete the due inspection before changing its schedule.'
 const revision=(a.pmRevision||0)+1
 a.pmRevision=revision
 a.plan={basis,interval,limit,grace,items,owner,revision,start:meters(s,a)}
 ;(a.plans??=[]).push({...a.plan,at:s.h})
 inspectDue(s,a)
 log(s,tag(i)+' inspection scheduled · '+bases[basis])
 return ''
}
export function distances(s,a){
 const p=a.plan,m=meters(s,a)
 if(p.basis===6)return [[6,health(a)-p.interval]]
 if(p.basis===4){
  const start=new Date(Date.parse(s.start+'T07:00Z')+p.start[0]*3600000)
  const next=new Date(start)
  next.setUTCDate(1);next.setUTCMonth(next.getUTCMonth()+p.interval)
  const end=new Date(next);end.setUTCMonth(end.getUTCMonth()+1,0)
  next.setUTCDate(Math.min(end.getUTCDate(),start.getUTCDate()))
  return [[0,(next-start)/3600000+p.start[0]-s.h]]
 }
 return (p.basis===3?[0,1]:[p.basis]).map(j=>[j,p.start[j]+(j===1&&p.basis===3?p.limit:p.interval)-m[j]])
}
export function inspectDue(s,a){
 const p=a.plan
 if(!p||p.trigger!=null)return false
 if(p.latched){
  if(health(a)>p.interval)p.latched=false
  return false
 }
 const hit=distances(s,a).find(([,left])=>left<=1e-8)
 if(!hit)return false
 p.trigger=s.h;p.deadline=s.h+p.grace;p.meter=hit[0]
 log(s,tag(a.i)+' checklist due · '+bases[p.meter])
 return true
}
export function complete(s,i,answers,memo){
 const a=s.assets[i],p=a.plan
 if(!p||p.trigger==null)return 'No open inspection.'
 const minutes=taskMinutes(p.items),cost=taskCost(p.items,labor(s,s.staff[p.owner],s.h,1).charge)
 const unavailable=eligible(s,p.owner,s.h,minutes/60)
 if(unavailable)return unavailable
 if((s.staff[p.owner].inspectionUntil??0)>s.h)return 'Inspector booked this hour. Reassign or advance the clock.'
 if(s.staff[p.owner].away>s.h||s.orders.some(o=>o.tech===p.owner&&o.state===3))return 'Inspector unavailable. Reassign the inspection.'
 const r=inspect(s,a)
 if(answers.length!==p.items.length||answers.some(x=>![1,2].includes(x)))return 'Record Pass or Fail for every task.'
 if(p.items.some((j,n)=>answers[n]!==1+Number(fails(r,j))))return 'Review your decisions against the displayed limits. Equality passes.'
 const defects=p.items.filter(j=>fails(r,j))
 if(defects.length&&!memo.trim())return 'Document the abnormal reading and proposed follow-up.'
 if(defects.length&&[3,4].includes(open(s,i)?.state))return 'Verify the ongoing maintenance first, then reassess.'
 const o=defects.length?request(s,i):null
 if(o){
  if(o.kind==='PM'&&a.dueAt==null)o.kind='Corrective'
  o.review=true;o.priority='High';o.due=Math.min(o.due,s.h+24)
  if(o.state>0){o.state=0;o.tech=-1;delete o.clearance}
 }
 s.staff[p.owner].inspectionUntil=s.h+Math.ceil(minutes/60)
 s.cost[0]+=cost;a.inspectionCost=(a.inspectionCost||0)+cost
 const record={i,cost,minutes,revision:p.revision,at:s.h,trigger:p.trigger,deadline:p.deadline,owner:p.owner,meter:p.meter,items:p.items,values:r,defects,memo:memo.trim().slice(0,240),wo:o?.id}
 ;(s.inspections??=[]).push(record)
 log(s,tag(i)+' inspection '+(o?'flagged · WO '+o.id:'passed'))
 p.start=meters(s,a);p.latched=p.basis===6&&health(a)<=p.interval;delete p.deadline;delete p.trigger;delete p.meter
 return ''
}
export function audit(s){
 const records=s.inspections||[],pending=s.assets.filter(a=>a.plan?.trigger!=null)
 const late=pending.filter(a=>s.h>a.plan.deadline)
 const timely=records.filter(r=>r.at<=r.deadline).length
 return {records,pending,late,timely,rate:records.length+late.length?timely/(records.length+late.length):null}
}
