// Local simulated departmental review and support-task workflows.
import {active} from './crew.mjs?v=rw6'
const validDue=(s,due)=>Number.isInteger(due)&&due>s.h&&due<=s.h+8760
const sum=x=>x.reduce((n,v)=>n+(Number(v)||0),0)
const taskTypes={Planner:['Scope / capacity review','Shutdown sequence review'], 'Reliability engineer':['Condition investigation','Maintenance strategy review'], Supervisor:['Shift work review','Quality and handback review']}
const hourly={Planner:65,'Reliability engineer':85,Supervisor:75}
export function reviewDepartment(s,meetingHour,department,decision,note,owner,due){
 const e=s.enterprise,row=e?.meetings.find(x=>x.h===meetingHour)
 if(!row||row.closed!=null||!row.data?.some(x=>x[0]===department)||!['Reviewed','Escalate'].includes(decision))return 'Select an open meeting and a departmental decision.'
 const text=String(note||'').trim().slice(0,220)
 if(decision==='Escalate'&&(!text||!Number.isInteger(owner)||!s.staff[owner]||!active(s.staff[owner],s.h)||!validDue(s,due)))return 'Escalation requires evidence, available owner and future deadline.'
 const reviews=row.reviews??={}
 if(reviews[department])return 'That department already has a recorded decision in this meeting.'
 const entry={department,decision,note:text,h:s.h}
 if(decision==='Escalate'){
  const task={id:0,text:department+' escalation: '+text,owner,deadline:due,amount:0,priority:'High',resources:'Department review',created:s.h,meeting:row.h,department}
  s.tasks.push(task);entry.actionIndex=s.tasks.length-1;entry.owner=owner;entry.due=due
 }
 reviews[department]=entry;return ''
}
export function closeDepartmentMeeting(s,h,summary){
 const row=s.enterprise?.meetings.find(x=>x.h===h)
 if(!row||row.closed!=null)return 'Select an open departmental meeting.'
 if(row.data.some(x=>!row.reviews?.[x[0]]))return 'Every departmental representative must be reviewed or escalated before closing.'
 if(!String(summary||'').trim())return 'Record the chair summary and handover.'
 row.summary=String(summary).trim().slice(0,250);row.closed=s.h
 return ''
}
export const supportTaskOptions=role=>taskTypes[role]||[]
export function assignSupportTask(s,person,type,reference,duration){
 const e=s.enterprise,t=e?.support[person]
 if(!t||!taskTypes[t.role]?.includes(type)||!Number.isInteger(duration)||duration<1||duration>12||t.status==='Resigned')return 'Choose a valid role-specific assignment of 1–12 h.'
 const jobs=e.supportJobs??=[]
 if(jobs.some(j=>j.person===person&&j.state!=='Reviewed'))return 'Finish and review that support specialist’s current assignment first.'
 if(!String(reference||'').trim())return 'Enter a work order, equipment ID or decision reference.'
 const local=(s.h-(t.shift||0)*8+24000000)%24
 if(local>=8||local+duration>8)return 'Support task must fit the employee’s assigned eight-hour shift.'
 const cost=duration*hourly[t.role]
 if(sum(s.cost)+cost>s.budget)return 'Insufficient maintenance funding for support labor.'
 s.cost[0]=(s.cost[0]||0)+cost
 jobs.push({id:jobs.length+1,person,role:t.role,type,reference:String(reference).slice(0,100),start:s.h,end:s.h+duration,cost,state:'In progress'})
 return ''
}
export function supportHour(s){
 for(const x of s.enterprise?.supportJobs||[])if(x.state==='In progress'&&x.end<=s.h)x.state='Awaiting review'
}
export function verifySupportTask(s,id,evidence){
 const e=s.enterprise,j=e?.supportJobs?.find(x=>x.id===id)
 if(!j||j.state!=='Awaiting review'||!String(evidence||'').trim())return 'Record review evidence after the modeled task duration.'
 j.evidence=String(evidence).slice(0,250);j.closed=s.h;j.state='Reviewed'
 const number=String(j.reference).match(/^(?:WO\s*)?(\d+)$/i)
 if(number&&j.role!=='Reliability engineer'){
  const o=s.orders.find(o=>o.id===+number[1]);if(o)(o.supportReviews??=[]).push({id:j.id,role:j.role,type:j.type,h:s.h,evidence:j.evidence})
 }else if(number&&j.role==='Reliability engineer'){
  const a=s.assets[+number[1]-1];if(a)(a.supportReviews??=[]).push({id:j.id,role:j.role,type:j.type,h:s.h,evidence:j.evidence})
 }
 // Review evidence does not bypass equipment permits or work verification.
 return ''
}
export function contractorMetrics(s,id){
 const t=s.staff[id],jobs=s.orders.filter(o=>o.tech===id||o.helpers?.includes(id)),closed=jobs.filter(o=>o.state===5&&!o.cancelled&&o.closed!=null)
 const eligible=closed.filter(o=>Number.isFinite(o.due)),onTime=eligible.filter(o=>o.closed<=o.due).length
 const repeat=closed.filter(o=>s.orders.some(p=>p!==o&&p.i===o.i&&p.part===o.part&&p.kind==='Repair'&&p.at>=o.closed&&p.at<o.closed+48)).length
 const cost=jobs.reduce((n,o)=>n+(o.crewCosts?.find(x=>x.tech===id)?.cost??(o.tech===id?o.cost||0:0)),0)
 return {active:!!t&&active(t,s.h),jobs:jobs.length,closed:closed.length,onTime:eligible.length?onTime/eligible.length:null,repeat,cost}
}
export function contractorReview(s,id,decision,evidence){
 const t=s.staff[id],e=s.enterprise
 if(!t||t.contractEnd==null||!String(evidence||'').trim()||!['Retain','Conditional review','Suspend'].includes(decision))return 'Choose contractor, decision and evidence.'
 if(decision==='Suspend'){
  if(s.orders.some(o=>(o.tech===id||o.helpers?.includes(id))&&o.state>0&&o.state<5))return 'Reassign outstanding work before suspending the contractor.'
  t.away=Math.max(t.away,t.contractEnd)
 }
 ;(e.contractorReviews??=[]).push({id,h:s.h,decision,evidence:String(evidence).slice(0,200),metrics:contractorMetrics(s,id)})
 return ''
}
