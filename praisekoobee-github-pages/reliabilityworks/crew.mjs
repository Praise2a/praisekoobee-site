import {workCrew} from './asset-core.mjs?v=rw5'
export const shifts=['Day · 07:00','Evening · 15:00','Night · 23:00']
export const rate=t=>[42,48,55][t.trade]*(t.contractEnd!=null?1.6:1)
export const skilled=(t,trade)=>!!t&&(t.trade===trade||t.qualifications?.includes(trade))
export const active=(t,h)=>t.contractEnd==null||h<t.contractEnd
export const workday=(s,t,h)=>{
 const start=t.shift??0
 const local=h-start*8
 const dow=(new Date(s.start+'T00:00Z').getUTCDay()+6+Math.floor(local/24)+7)%7
 return local>=0&&dow<(s.capacity?.days??5)&&local%24<(s.capacity?.shift??8)
}
export function labor(s,t,start,duration){
 let extra=0
 for(let h=start;h<start+duration;h++)if(!workday(s,t,h))extra++
 return {extra,charge:rate(t)*(duration+extra*.5)}
}
export function recent(s,tech,at){
 let hours=0
 for(const o of s.orders){
  if(!workCrew(o).includes(tech)||o.start==null)continue
  hours+=Math.max(0,Math.min(at,o.end)-Math.max(at-24,o.start))
 }
 for(const r of s.inspections||[])if(r.owner===tech&&r.at<at&&r.at>=at-24)hours+=r.minutes/60||0
 return hours
}
export function eligible(s,tech,at,duration){
 const t=s.staff[tech]
 if(!t||!active(t,at+duration-1))return 'No active contract covering the job.'
 if(t.away>at||t.inspectionUntil>at)return 'Technician unavailable.'
 const {extra}=labor(s,t,at,duration)
 if(extra&&(t.overtimeUntil??0)<at+duration)return 'Off shift. Authorize overtime or choose another start.'
 if(recent(s,tech,at)+duration>12)return 'Fatigue limit · maximum 12 work hours in a rolling 24 h.'
 return ''
}
export function recruit(s,trade,skill,shift,days){
 if(![0,1,2].includes(trade)||![1,2,3].includes(skill)||![0,1,2].includes(shift)||!Number.isInteger(days)||days<0||days>365)return 'Invalid staffing parameters.'
 const fee=days?400:1500+skill*500
 if(s.cost.reduce((x,y)=>x+y,0)+fee>s.budget)return 'Recruitment exceeds available funding.'
 s.staff.push({name:(days?'Contractor ':'Technician ')+(s.staff.length+1),trade,skill,shift,away:s.h,contractEnd:days?s.h+days*24:null})
 s.cost[4]=(s.cost[4]||0)+fee
 return ''
}
export function personnel(s,id,type,value){
 const t=s.staff[id]
 if(!t||!active(t,s.h))return 'Select an active team member.'
 const busy=s.orders.some(o=>workCrew(o).includes(id)&&o.state>0&&o.state<=3)
 if(type==='overtime'){
  if(![8,24,48,168].includes(value))return 'Choose an authorization period.'
  t.overtimeUntil=s.h+value;return ''
 }
 if(busy||t.inspectionUntil>s.h)return 'Reassign planned work or finish the current assignment first.'
 if(type==='shift'){
  if(!shifts[value])return 'Invalid shift.'
  t.shift=value;return ''
 }
 if(t.away>s.h)return 'Unavailable until hour '+t.away+'.'
 if(type==='away'){
  if(!Number.isInteger(value)||value<1||value>720)return 'Use 1 to 720 hours.'
  t.away=s.h+value;return ''
 }
 if(t.contractEnd!=null)return 'Only employees can be enrolled.'
 if(type==='qualify'){
  if(![0,1,2].includes(value)||skilled(t,value))return 'Choose a new trade.'
  ;(t.qualifications??=[]).push(value);t.away=s.h+24;s.cost[2]+=1800;return ''
 }
 if(type==='train'&&t.skill<3){t.skill++;t.away=s.h+8;s.cost[2]+=600;return ''}
 return 'Training level already attained.'
}
export function performance(s,j){
 const orders=s.orders.filter(o=>workCrew(o).includes(j)&&o.start!=null)
 const closed=orders.filter(o=>o.state===5)
 const hours=orders.reduce((n,o)=>n+Math.max(0,Math.min(s.h,o.end)-o.start),0)
 const repeat=closed.filter(o=>s.orders.some(p=>p.kind==='Repair'&&p.i===o.i&&p.part===o.part&&p.at>=o.closed&&p.at<o.closed+48))
 return [closed.length,hours,orders.reduce((n,o)=>n+(o.crewCosts?.find(x=>x.tech===j)?.extra??o.extra??0),0),repeat.length,orders.reduce((n,o)=>n+(o.crewCosts?.find(x=>x.tech===j)?.cost??o.cost),0)]
}
