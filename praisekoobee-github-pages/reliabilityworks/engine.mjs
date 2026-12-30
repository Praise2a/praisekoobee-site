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
 s.assets[3].wear[0]=83;s.assets[3].age=502
 log(s,'Morning handover · High vibration on L01-04. Review the inspection and plan service.')
 return s
}
export const open=(s,i)=>s.orders.find(o=>o.i===i&&o.state!==5)
export const due=a=>a.policy===0?a.age>=a.interval:a.policy===1&&health(a)<32
export function inspect(s,a){
 const w=Math.max(...a.wear),r=[s.h,+(34+w*.54*s.load/100).toFixed(1),+(.8+w*w/980).toFixed(2),Math.round(28+1.65*a.wear[0]),Math.round(100-w)]
 if(a.readings.at(-1)?.[0]!==s.h)a.readings.push(r);if(a.readings.length>365)a.readings.shift()
 return r
}
export const stages=['Requested','Planned','Authorized','In progress','Verify','Closed']
export function request(s,i){
 const a=s.assets[i],old=open(s,i)
 if(old)return old
 const o={i,id:s.orders.length+1,at:s.h,when:s.h,part:bad(a),state:0,tech:-1,kind:a.stop?'Repair':'PM',due:s.h+Math.max(0,a.interval-a.age)+24,priority:a.critical?'High':'Normal'}
 s.orders.push(o);log(s,'WO '+o.id+' · '+tag(i)+' '+o.kind+' requested');return o
}
export function action(s,o,tech,when,permit=false){
 const a=s.assets[o.i],t=s.staff[tech]
 if(o.state===0){
  if(!t||t.trade!==o.part%3)return 'Select a qualified technician.'
  if(!Number.isInteger(when)||when<s.h)return 'Select a valid start hour.'
  o.tech=tech;o.when=when;o.duration=(o.kind==='Repair'?8:4)+3-t.skill
  if(s.orders.some(p=>p.tech===tech&&p.state>0&&p.state<4&&when<p.when+p.duration&&when+o.duration>p.when))return 'Technician booking overlaps another order.'
 }else if(o.state===1){
  if(!permit)return 'Confirm simulated safety clearance first.'
  o.clearance=s.h
 }else if(o.state===2){
  if(s.h<o.when)return 'Wait for the scheduled hour.'
  if(s.staff[o.tech].away>s.h||s.orders.some(p=>p.tech===o.tech&&p.state===3))return 'Technician unavailable.'
  if(!s.stock[o.part])return 'Part unavailable. Order from Stores.'
  s.stock[o.part]--;o.start=s.h;o.end=s.h+o.duration
  o.cost=o.duration*[42,48,55][o.part%3]
  s.cost[0]+=o.cost;a.cost+=o.cost
 }else if(o.state===4){
  if(!permit)return 'Confirm return-to-service verification.'
  a.wear[o.part]=0;a.wear=a.wear.map(w=>w*.76);a.age=0;a.stop=false
  if(o.kind==='Repair'){s.fixed++;s.repair+=o.duration}else{s.pm++;if(s.h<=o.due)s.ontime++}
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
 a.fail++;a.stop=true;s.fail++;a.lives.push(a.life);a.life=0
 const o=request(s,a.i)
 if(o.kind!=='Repair'){Object.assign(o,{part:bad(a),state:0,kind:'Repair',tech:-1,when:s.h})}
 log(s,tag(a.i)+' failed · '+parts[o.part]+' · review WO '+o.id)
}
export function step(s){
 let alert=false
 const before=s.good,oldDown=s.down
 for(const d of s.deliveries)if(!d.received&&d.eta<=s.h){s.stock[d.part]+=d.qty;d.received=true;log(s,parts[d.part]+' received')}
 const jobs=new Map(s.orders.filter(o=>o.state<5).map(o=>[o.i,o]))
 if(s.auto){
  for(const a of s.assets){
   let o=jobs.get(a.i)
   if(!o&&due(a)&&!a.stop){o=request(s,a.i);jobs.set(a.i,o)}
   if(!o||o.kind==='Repair'||a.critical)continue
   if(!o.state){
    const tech=s.staff.findIndex((t,j)=>t.trade===o.part%3&&t.away<=s.h&&!s.orders.some(p=>p.tech===j&&p.state>0&&p.state<4))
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
   a.hours++;a.age++;a.life++
   for(let j=0;j<5;j++)a.wear[j]+=(.014+.023*random(s))*(s.load/100)**2*(a.upgraded?.65:1)
   const w=100-health(a);worst=Math.max(worst,w)
   if(w>=100||random(s)<.000003+.00075*(w/100)**6){
    fault(s,a);alert=true
   }
  }
  const gross=1.8*s.load/100*(1-Math.max(0,worst-65)*.003)
  s.total+=gross;s.good+=gross*(.992-Math.max(0,worst-65)*.001)
 }
 s.h++
 for(const o of jobs.values())if(o.state===3&&o.end<=s.h){o.state=4;log(s,'WO '+o.id+' ready for verification');if(!s.auto||o.kind==='Repair'||s.assets[o.i].critical)alert=true}
 if(s.h%24===0){
  for(const a of s.assets)inspect(s,a)
  const e=random(s)
  if(e<.12){const t=s.staff[Math.floor(random(s)*s.staff.length)];t.away=s.h+24;log(s,t.name+' unavailable for new work for 24 h')}
  else if(e<.22){const d=s.deliveries.find(d=>!d.received);if(d){d.eta+=24;log(s,'Delivery delayed one day')}}
  else if(e<.34){const a=s.assets[Math.floor(random(s)*100)];a.wear[bad(a)]+=7;log(s,tag(a.i)+' contamination warning')}
 }
 if((s.h-1)%24===0)s.history.push({day:s.h-1,good:0,down:0})
 const day=s.history.at(-1);day.good+=s.good-before;day.down+=s.down-oldDown;day.cost=sum(s.cost)
 return alert&&s.pause
}
export function kpi(s){
 const div=(a,b)=>b?a/b:null
 return [div(s.run,10*s.h),div(s.total,1.8*s.run),div(s.good,s.total),div(s.good,18*s.h),div(s.run,s.fail),div(s.repair,s.fixed),div(s.ontime,s.pm+s.orders.filter(o=>o.kind==='PM'&&o.state!==5&&o.due<s.h).length)]
}
export function renewal(beta,eta,cp,cf,T){
 let area=0
 for(let i=0;i<600;i++)area+=Math.exp(-(((i+.5)*T/600/eta)**beta))*T/600
 const r=Math.exp(-((T/eta)**beta))
 return [T,r,(cp*r+cf*(1-r))/area,area]
}
