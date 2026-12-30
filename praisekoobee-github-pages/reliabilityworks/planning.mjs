import {eligible,skilled,workday,active,labor} from './crew.mjs?v=rw3'
import {assetLine,assetMaster,workCrew,workTools,requiredMaterials,serviceCatalog,priorities,operational} from './asset-core.mjs?v=rw3'
export const windows=[24,168,720,8760]
export const spans=['Day','Week','30 days','365 days']
export const duration=(s,o,tech=o.tech)=>o.serviceType?Math.max(1,Math.min(12,(serviceCatalog[o.serviceType]?.hours??4)+2-(s.staff[tech]?.skill??1))):(o.kind==='Repair'?8:4)+3-(s.staff[tech]?.skill??1)
export const startOf=o=>o.start??o.when
export const finishOf=o=>o.end??o.when+o.duration
export const overlap=(a,b,c,d)=>Math.max(0,Math.min(b,d)-Math.max(a,c))
export const week=h=>Math.floor(h/168)*168
export function conflicts(s,o,p,executing=false){
 const {tech,when,tool=0,after=0,window=0}=p
 const crew=workCrew({...o,...p}),kit=workTools({...o,...p})
 const t=s.staff[tech],critical=[],warnings=[]
 if(!skilled(t,o.part%3))critical.push('Select a qualified technician.')
 if(!operational(s.assets[o.i]))critical.push('Asset is retired.')
 if(o.approval==='Pending'||o.approval==='Rejected')critical.push('Work request must be approved before planning.')
 if((p.helpers||[]).includes(tech)||new Set(p.helpers||[]).size!==(p.helpers||[]).length||crew.some(j=>!s.staff[j]))critical.push('Choose distinct available crew members.')
 if((o.requiredTrades||[]).some(k=>!crew.some(j=>skilled(s.staff[j],k))))critical.push('Required trade coverage is incomplete.')
 if(!Number.isInteger(when)||when<s.h)critical.push('Start must be a future or current whole hour.')
 const end=when+(executing?o.duration:duration(s,o,tech))
 for(const j of crew.length?crew:[tech]){const reason=eligible(s,j,when,end-when);if(reason)critical.push(reason)}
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
  if(!w||w.line!==assetLine(s.assets[o.i])||w.from>when||w.to<end)critical.push('Job falls outside its shutdown window.')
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
  if(workCrew(other).some(j=>crew.includes(j)))critical.push('Technician conflict with WO '+other.id+'.')
  if(workTools(other).some(j=>kit.includes(j)))critical.push('Shared tool conflict: booked on WO '+other.id+'.')
 }
 for(const m of requiredMaterials(o)){
  const commitments=s.orders.filter(x=>x.id!==o.id&&x.state<3&&(x.reserved||x.state>0&&(x.when<when||x.when===when&&x.id<o.id))).reduce((n,x)=>n+requiredMaterials(x).filter(y=>y.part===m.part).reduce((t,y)=>t+y.qty,0),0)
  if(s.stock[m.part]-commitments<m.qty)warnings.push('Check material shortage (part '+(m.part+1)+').')
 }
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
 Object.assign(o,{tech:p.tech,helpers:[...(p.helpers||[])],when:p.when,after:p.after||0,tool:p.tool||0,tools:[...(p.tools||[])],window:p.window||0,state:1,duration:r.end-p.when})
 const scope=serviceCatalog[o.serviceType],fee=scope?(o.serviceType==='equipment'?assetMaster(s,s.assets[o.i]).replacement:scope.fee):0
 o.estimatedLabor=workCrew(o).length*o.duration;o.estimatedCost=workCrew(o).reduce((n,j)=>n+labor(s,s.staff[j],p.when,o.duration).charge,0)+requiredMaterials(o).reduce((n,m)=>n+m.qty*[78,410,105,48,150][m.part],0)+fee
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
 const jobs=scheduled.filter(x=>workCrew(x).includes(j)&&x.state<4)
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
    downtime.add(assetLine(s.assets[o.i])+'/'+h)
  }
  rows.push({start,end,net,demand,shortfall,lost:(s.nominalRate??1.8)*downtime.size})
 }
 return rows
}


// Greedy resource-leveling proposal. Evaluate alternatives on an isolated copy;
// apply only explicitly accepted feasible jobs and keep frozen schedules intact.
export function levelSchedule(s,from=s.h,horizon=168,apply=false){
 if(!Number.isInteger(from)||from<s.h||!Number.isInteger(horizon)||horizon<1||horizon>8760)return {scheduled:[],unplanned:[],error:'Choose a future whole-hour start and 1–8,760 hour horizon.'}
 const copy=structuredClone(s),queue=copy.orders.filter(o=>o.state===0&&o.approval!=='Pending'&&o.approval!=='Rejected')
 const rank=x=>priorities.indexOf(x.priority)
 queue.sort((a,b)=>rank(b)-rank(a)||a.due-b.due||a.id-b.id)
 const scheduled=[],unplanned=[]
 let waiting=queue.slice(),passes=0
 while(waiting.length&&passes++<=queue.length){
  let progress=false
  const again=[]
  for(const o of waiting){
   if(o.after&&copy.orders.find(p=>p.id===o.after)?.state===0){again.push(o);continue}
   const minStart=Math.max(from,o.after?(finishOf(copy.orders.find(p=>p.id===o.after)||o)||from):from)
   let plan
   for(let h=minStart;h<from+horizon&&!plan;h++){
    for(let tech=0;tech<copy.staff.length;tech++){
     if(!skilled(copy.staff[tech],o.part%3)||week(h) in (copy.frozen||{}))continue
     const helperList=[...(o.helpers||[])].filter(j=>j!==tech)
     for(const trade of o.requiredTrades||[])if(![tech,...helperList].some(j=>skilled(copy.staff[j],trade))){
      const j=copy.staff.findIndex((t,i)=>i!==tech&&!helperList.includes(i)&&skilled(t,trade)&&!eligible(copy,i,h,duration(copy,o,tech)))
      if(j>=0)helperList.push(j)
     }
     const p={tech,helpers:helperList,when:h,tool:o.tool||0,tools:o.tools||[],after:o.after||0,window:o.window||0}
     const r=conflicts(copy,o,p)
     if(!r.critical.length&&r.end<=from+horizon&&!r.warnings.some(x=>x.startsWith('Check material shortage'))){plan=p;break}
    }
   }
   if(!plan){unplanned.push({id:o.id,reason:'No feasible crew, material, tool or window in horizon.'});continue}
   const result=book(copy,o,plan)
   if(result){unplanned.push({id:o.id,reason:result});continue}
   scheduled.push({id:o.id,...plan,duration:o.duration,cost:o.estimatedCost});progress=true
  }
  if(!progress){unplanned.push(...again.map(o=>({id:o.id,reason:'Unscheduled predecessor or circular dependency.'})));break}
  waiting=again
 }
 if(apply)for(const row of scheduled){const o=s.orders.find(o=>o.id===row.id);const error=book(s,o,row);if(error)throw Error(error);o.manual=true}
 return {scheduled,unplanned}
}
export function criticalPath(orders){
 const rows=orders.filter(o=>o.state<5),by=new Map(rows.map(o=>[o.id,o])),memo=new Map(),visiting=new Set()
 function earliest(o){
  if(memo.has(o.id))return memo.get(o.id)
  if(visiting.has(o.id))throw Error('Circular work dependency.')
  visiting.add(o.id);const pred=by.get(o.after),es=pred?earliest(pred).ef:0,d=Math.max(1,o.duration||4),row={id:o.id,es,ef:es+d,d}
  visiting.delete(o.id);memo.set(o.id,row);return row
 }
 for(const o of rows)earliest(o)
 const finish=Math.max(0,...[...memo.values()].map(x=>x.ef))
 for(const row of [...memo.values()].sort((a,b)=>b.es-a.es)){
  const followers=rows.filter(o=>o.after===row.id).map(o=>memo.get(o.id))
  row.lf=followers.length?Math.min(...followers.map(r=>r.ls)):finish;row.ls=row.lf-row.d;row.slack=row.ls-row.es
 }
 return {finish,rows:[...memo.values()].sort((a,b)=>a.id-b.id)}
}
