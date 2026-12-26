import {machines,crews} from './engine.js'
import {outlook} from './planning.js'

const n=v=>v.toLocaleString('en-US',{maximumFractionDigits:2})
const usd=v=>'$'+n(v)
const opt=(value,label,current)=>'<option value="'+value+'" '+(current===value?'selected':'')+'>'+label+'</option>'
const table=(heads,rows)=>'<div class="scroll"><table><thead><tr>'+heads.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'

export function calendar(s,plan){
 const {days}=outlook(s,plan)
 const options=crews.flatMap(c=>machines.map(m=>m+' · '+c.split(' ')[0]))
 const ranked=machines.map((name,i)=>({name,i,wear:s.wear[i]})).sort((a,b)=>b.wear-a.wear)
 const backlog=ranked.filter(a=>a.wear>60&&a.i!==plan.service)
 const rows=days.map((r,i)=>{
  const job=r.workOrders[0]
  const value=job?job.asset+3*job.tech:-1
  const assignment=i?'<select aria-label="Service day '+r.day+'" data-day="'+r.day+'">'+opt(-1,'No service',value)+options.map((label,k)=>opt(k,label,value)).join('')+'</select>':(job?options[value]:'No service')
  return ['D'+r.day,assignment,n(r.pm)+' h',job&&!job.stocked?'Expedite':r.closeKits,usd(r.maintenance),n(r.good)+' t']
 })
 return '<h3>Maintenance calendar · one crew per shift</h3>'+
 '<label>Today’s technician<select data-field="tech">'+crews.map((name,i)=>opt(i,name,plan.tech||0)).join('')+'</select></label>'+
 '<p>Alex charges the base rate. Ben adds $650 per job and saves 15 minutes on preventive work or one hour on repairs. The assigned technician also handles breakdowns.</p>'+
 '<div class="'+(backlog.length?'alert':'note')+'">Wear backlog · '+(backlog.map(a=>a.name+' '+n(a.wear)+'%').join(' · ')||'All assets above 60% wear covered today')+'</div>'+
 '<p>Use Service above for today. Future bookings run automatically with the selected technician when you start that day. Choose No service to cancel.</p>'+
 table(['Day','Preventive work','Stop','Kits left','Spend','Prime'],rows)+
 '<small>Forecast excludes new failures. Spend includes kit purchases. Expedited kits arrive during the stop.</small>'+
 '<h3>Condition forecast · ranked by current wear</h3>'+
 table(['Equipment','Wear now','Next shift end above 60%','Closing wear D'+days.at(-1).day],ranked.map(a=>{
  const first=days.find(r=>r.endWear[a.i]>60)
  return [a.name,n(a.wear)+'%',first?'D'+first.day:'None in forecast',n(days.at(-1).endWear[a.i])+'%']
 }))
}
export function report(s){
 let run=0,fail=0,repair=0,spent=0,good=0
 const orders=[],trend=[]
 for(const r of s.log){
  run+=r.run;fail+=r.failures;repair+=r.repair;spent+=r.maintenance;good+=r.good
  for(const j of r.workOrders||[])orders.push([j.id,machines[j.asset],crews[j.tech].split(' ')[0],n(j.wear)+'%',n(j.duration),j.stocked?'Stock':'Express',usd(j.cost)])
  trend.push([r.day,fail?run/fail:null,fail?repair/fail:null])
 }
 const counts=machines.map((name,i)=>({name,count:s.log.filter(r=>r.failures&&r.station===i).length})).sort((a,b)=>b.count-a.count)
 let total=0
 const pareto=counts.map(({name,count})=>{
  total+=count
  return [name,'<div class="failureBar"><i style="width:'+100*count/(counts[0].count||1)+'%"></i></div>',count,fail?n(100*total/fail)+'%':'—']
 })
 function chart(index,title){
  const values=trend.filter(a=>a[index]!==null)
  if(!values.length)return ''
  const max=Math.max(...values.map(a=>a[index]))
  const points=values.map(a=>[20+(a[0]-1)*360/Math.max(1,s.log.length-1),81-70*a[index]/max,a])
  return '<div><b>'+title+' · '+n(values.at(-1)[index])+' h</b><svg viewBox="0 0 400 94" width="100%" role="img" aria-label="'+title+' by day"><path d="M20 11V81H385" fill="none" stroke="#a5bccc"/><polyline stroke="#02786b" stroke-width="2" fill="none" points="'+points.map(([x,y])=>x+','+y).join(' ')+'"/>'+points.map(([x,y,a])=>'<circle cx="'+x+'" cy="'+y+'" r="3" fill="#195d9e"><title>Day '+a[0]+' · '+n(a[index])+' h</title></circle>').join('')+'</svg><small>Day 1–'+s.log.length+' · scale 0–'+n(max)+' h</small></div>'
 }
 return '<h3>Reliability · closed shifts</h3><p>Maintenance per prime ton · '+(good?usd(spent/good):'—')+' &nbsp; | &nbsp; '+fail+' failures · '+n(repair)+' repair hours</p>'+
 (fail?'<div class="reliability">'+chart(1,'Mean time between failures')+chart(2,'Mean time to repair')+'</div><p>Cumulative estimates from the first breakdown onward. Hover over a point for its day and value.</p><h3>Failure Pareto</h3>'+table(['Asset','Failures','Count','Cumulative'],pareto):'<p>No failures recorded. Repair trends and the failure Pareto begin after the first breakdown.</p>')+
 '<h3>Closed work orders</h3>'+(orders.length?table(['Job','Asset','Lead','Wear in','Hours','Kit','Cost'],orders.reverse()):'<p>No jobs logged yet.</p>')+
 '<small>PM · preventive maintenance. CM · corrective maintenance. Earlier saves retain totals but may lack job details.</small>'+
 '<details><summary>Weibull reliability exercise</summary><p>Compare assumed bearing lives. Shape 2.5 models increasing hazard. Characteristic life is 150 run hours. These training assumptions are independent of the simulator’s wear rules and are not fitted to the shift log.</p>'+
 table(['Bearing age','Survival from new','Failure in next 12 run h if still working'],[0,48,96,144,192].map(t=>{
  const R=h=>Math.exp(-Math.pow(h/150,2.5))
  return [t+' h',n(R(t)*100)+'%',n((1-R(t+12)/R(t))*100)+'%']
 }))+'<p>Survival R(t) = exp(−(t/150)^2.5). Conditional failure probability = 1 − R(t + 12)/R(t).</p></details>'
}
