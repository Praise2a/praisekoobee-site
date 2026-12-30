import {eligible,skilled,workday,active} from './crew.mjs'
export const windows=[24,168,720,8760]
export const spans=['Day','Week','30 days','365 days']
export const duration=(s,o,tech=o.tech)=>(o.kind==='Repair'?8:4)+3-(s.staff[tech]?.skill??1)
export const startOf=o=>o.start??o.when
export const finishOf=o=>o.end??o.when+o.duration
export const overlap=(a,b,c,d)=>Math.max(0,Math.min(b,d)-Math.max(a,c))
export const week=h=>Math.floor(h/168)*168
export function conflicts(s,o,p,executing=false){
 const {tech,when,tool=0,after=0,window=0}=p
 const t=s.staff[tech],critical=[],warnings=[]
 if(!skilled(t,o.part%3))critical.push('Select a qualified technician.')
 if(!Number.isInteger(when)||when<s.h)critical.push('Start must be a future or current whole hour.')
 const end=when+(executing?o.duration:duration(s,o,tech))
 const reason=eligible(s,tech,when,end-when)
 if(reason)critical.push(reason)
 if(after){
  const pre=s.orders.find(x=>x.id===after)
  let node=pre,seen=new Set([o.id])
  while(node){
   if(seen.has(node.id)){critical.push('Circular dependency.');break}
   seen.add(node.id);node=s.orders.find(x=>x.id===node.after)
  }
  if(!pre||!pre.state||finishOf(pre)>when||executing&&pre.state!==5)critical.push('Predecessor must finish and be verified before start.')
 }
 if(window){
  const w=s.windows?.find(w=>w.id===window)
  if(!w||w.line!==Math.floor(o.i/10)+1||w.from>when||w.to<end)critical.push('Job falls outside its shutdown window.')
 }else if(o.kind!=='Repair')warnings.push('No production window assigned.')
 for(const next of s.orders){
  if(next.after===o.id&&next.state>0&&next.state<3&&next.when<end){
   if(executing)warnings.push('Reschedule dependent WO '+next.id+'.')
   else critical.push('Would delay dependent WO '+next.id+'.')
  }
 }
 const booked=s.orders.filter(x=>x.id!==o.id&&x.state>0&&x.state<4)
 for(const other of booked){
  if(!overlap(when,end,startOf(other),finishOf(other)))continue
  if(other.tech===tech)critical.push('Technician conflict with WO '+other.id+'.')
  if(tool&&other.tool===tool)critical.push('Shared tool booked on WO '+other.id+'.')
 }
 if(!o.reserved&&s.stock[o.part]<=s.orders.filter(x=>x.id!==o.id&&x.state<3&&x.part===o.part&&(x.reserved||(x.state>0&&(x.when<when||x.when===when&&x.id<o.id)))).length)warnings.push('Check material shortage.')
 if(end>o.due)warnings.push('Expected finish beyond deadline.')
 if(o.state<2)warnings.push('Clearance pending.')
 if(s.frozen?.[week(when)]&&!s.frozen[week(when)].some(x=>x.id===o.id))warnings.push('Addition to frozen schedule.')
 return {critical,warnings,end}
}
export function book(s,o,p,override=false){
 if(!o||o.state>2)return 'Select a pending order.'
 const r=conflicts(s,o,p)
 if(r.critical.length)return r.critical.join(' ')
 const changed=s.frozen?.[week(p.when)]||Object.values(s.frozen||{}).some(arr=>arr.some(x=>x.id===o.id))
 if(changed&&!override)return 'Frozen week. Confirm the change to retain the baseline and record an exception.'
 if(changed)(s.exceptions??=[]).push({at:s.h,id:o.id,from:o.when,to:p.when})
 Object.assign(o,{tech:p.tech,when:p.when,after:p.after||0,tool:p.tool||0,window:p.window||0,state:1,duration:r.end-p.when})
 delete o.clearance
 return ''
}
export function freeze(s,h){
 const w=week(h)
 if(w+168<=s.h||s.frozen?.[w])return 'Choose an open, unfrozen week.'
 const baseline=s.orders.filter(o=>o.state>0&&week(o.when)===w)
 if(!baseline.length)return 'Schedule work before freezing this week.'
 ;(s.frozen??={})[w]=baseline.map(o=>({id:o.id,tech:o.tech,when:o.when,duration:o.duration}))
 return ''
}
export function compliance(s,w){
 const rows=s.frozen?.[w]||[]
 const done=rows.filter(r=>{
 const o=s.orders[r.id-1]
 return o.state===5&&o.closed<=w+168&&o.start>=w
 }).length
 return [done,rows.length]
}
export function capacity(s,from,to){
 const c=s.capacity??{shift:8,days:5,utilization:75}
 const scheduled=s.orders.filter(o=>o.state>0)
 return s.staff.map((t,j)=>{
 let hours=0
 for(let h=Math.max(from,s.h,t.away,t.inspectionUntil??0);h<to;h++){
  if(active(t,h)&&workday(s,t,h))hours++
 }
 const jobs=scheduled.filter(x=>x.tech===j&&x.state<4)
 const load=jobs.reduce((v,o)=>v+overlap(startOf(o),finishOf(o),Math.max(from,s.h),to),0)
 return {hours,net:hours*c.utilization/100,load,jobs:jobs.length}
 })
}

export function forecast(s,from,to){
 const horizon=to-from, buckets=horizon<=24?8:horizon<=168?7:horizon<=720?10:12
 const rows=[]
 for(let i=0;i<buckets;i++){
  const start=from+Math.floor(horizon*i/buckets),end=from+Math.floor(horizon*(i+1)/buckets)
  const load=capacity(s,start,end)
  const net=load.reduce((n,v)=>n+v.net,0)
  const demand=load.reduce((n,v)=>n+v.load,0)
  const shortfall=load.reduce((n,v)=>n+Math.max(0,v.load-v.net),0)
  const downtime=new Set()
  for(const o of s.orders){
   if(!o.state||o.state>3)continue
   for(let h=Math.max(s.h,start,startOf(o));h<Math.min(end,finishOf(o));h++)
    downtime.add(Math.floor(o.i/10)+'/'+h)
  }
  rows.push({start,end,net,demand,shortfall,lost:1.8*downtime.size})
 }
 return rows
}
