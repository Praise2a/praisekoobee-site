// One authoritative maintenance measurement definition for live and period reporting.
// Compliance obligations are assessed once: at timely/late closure if earlier than
// the first overdue hour, at the first overdue hour, or at an explicit missed event.
// Integer-hour deadlines are inclusive; cohorts are (from,to], including campaign hour 0.
// A late closure never moves a previously missed obligation into a subsequent period.
// Labor is actual elapsed person-hours in [from,to), not job count or duration alone.
const finite=Number.isFinite
const div=(n,d)=>d>0?n/d:null
const within=(h,from,to)=>finite(h)&&(h>from||(from===0&&h===0))&&h<=to
export function workCrewSize(o){
 const n=Array.isArray(o.startedCrew)?new Set(o.startedCrew).size:new Set([o.tech,...(o.helpers||[])].filter(x=>Number.isInteger(x)&&x>=0)).size
 return n||Math.max(1,o.estimatedCrew||1)
}
export function missedService(s,a,reason){
 if(a.dueAt==null)return
 ;(s.pmMisses??=[]).push({i:a.i,trigger:a.dueAt,deadline:a.dueAt+24,at:s.h,reason})
 s.missedPM=(s.missedPM||0)+1
}
export function missedInspection(s,a,reason){
 const p=a.plan
 if(p?.trigger==null)return
 ;(s.inspectionMisses??=[]).push({i:a.i,trigger:p.trigger,deadline:p.deadline,at:s.h,revision:p.revision,reason})
}
function serviceRecords(s){
 const records=[],openAssets=new Set()
 for(const o of s.orders||[]){
  if(o.cancelled||!(o.kind==='PM'||o.pmDeadline!=null))continue
  const a=s.assets?.[o.i]
  const deadline=o.pmDeadline??(o.state<5&&a?.dueAt!=null?Math.min(o.due??Infinity,a.dueAt+24):o.due)
  const completed=o.state===5&&finite(o.closed)
  if(completed)records.push({i:o.i,wo:o.id,deadline,completed:o.closed,source:'order'})
  else if(o.state<5&&finite(deadline)){records.push({i:o.i,wo:o.id,deadline,source:'pending order'});openAssets.add(o.i)}
 }
 for(const a of s.assets||[])if(a.dueAt!=null&&!a.master?.retired&&!a.master?.disposed&&!openAssets.has(a.i))records.push({i:a.i,deadline:a.dueAt+24,source:'unrequested'})
 for(const r of s.pmMisses||[])records.push({i:r.i,deadline:r.deadline,missed:r.at,source:'missed'})
 return records
}
function inspectionRecords(s){
 return [
 ...(s.inspections||[]).map(r=>({i:r.i,deadline:r.deadline,completed:r.at,source:'checklist'})),
 ...(s.assets||[]).filter(a=>a.plan?.trigger!=null).map(a=>({i:a.i,deadline:a.plan.deadline,source:'pending checklist'})),
 ...(s.inspectionMisses||[]).map(r=>({i:r.i,deadline:r.deadline,missed:r.at,source:'missed checklist'}))]
}
function assess(records,from,to){
 let due=0,timely=0,overdue=0,missed=0,late=0
 for(const r of records){
  const deadline=finite(r.deadline)?r.deadline:Infinity
  const h=Math.max(0,Math.min(deadline+1,r.completed??Infinity,r.missed??Infinity))
  if(!within(h,from,to))continue
  due++
  if(finite(r.completed)&&r.completed<=deadline&&r.completed<=to)timely++
  else if(finite(r.missed)&&r.missed<=to)missed++
  else if(finite(r.completed)&&r.completed<=to)late++
  else overdue++
 }
 return {due,timely,overdue,missed,late}
}
// Older saves retain aggregate PM counters but not timestamped events for missed
// services or corrective closures. Reconcile only the unmatched aggregate residual;
// for an annual period subtract the saved opening residual. Never double count an
// obligation already represented by a source record or invent historical timestamps.
function recordedCounters(records,at){return {
  pm:records.filter(r=>r.source==='order'&&finite(r.completed)&&r.completed<=at).length,
  ontime:records.filter(r=>r.source==='order'&&finite(r.completed)&&r.completed<=at&&r.completed<=r.deadline).length,
  missedPM:records.filter(r=>r.source==='missed'&&r.missed<=at).length
 }}
function legacyResidual(s,records,from,to,baseline){
 const end=recordedCounters(records,to),start=recordedCounters(records,from)
 const residual=(key)=>{if(from>0&&!finite(baseline?.[key]))return 0;return Math.max(0,(s[key]||0)-end[key])-(from>0?Math.max(0,baseline[key]-start[key]):0)}
 if(to!==s.h||(from>0&&!baseline))return {due:0,timely:0,missed:0,late:0}
 const timely=Math.max(0,residual('ontime')),closed=Math.max(timely,residual('pm'),0),missed=Math.max(0,residual('missedPM'))
 return {due:closed+missed,timely,missed,late:closed-timely}
}
export function periodMaintenance(s,from=0,to=s.h,{legacyBaseline=null}={}){
 if(!finite(from)||!finite(to)||from<0||to<from)throw Error('Invalid maintenance measurement period.')
 const service=serviceRecords(s),pm=assess(service,from,to),inspection=assess(inspectionRecords(s),from,to)
 const legacy=legacyResidual(s,service,from,to,legacyBaseline)
 const historicalCounters=recordedCounters(service,s.h)
 const unmatchedHistorical=['pm','ontime','missedPM'].some(k=>(s[k]||0)>historicalCounters[k])
 const missingLegacyBaseline=from>0&&['pm','ontime','missedPM'].some(k=>!finite(legacyBaseline?.[k])&&(s[k]||0)>historicalCounters[k])
 const unassignableHistorical=to<s.h&&unmatchedHistorical
 const pmCoverageComplete=!missingLegacyBaseline&&!unassignableHistorical
 for(const key of ['due','timely','missed','late'])pm[key]+=legacy[key]
 let plannedLabor=0,emergencyLabor=0,inspectionLabor=0
 const overlap=(a,b)=>Math.max(0,Math.min(to,b)-Math.max(from,a))
 for(const o of s.orders||[])if(finite(o.start)){
  const end=finite(o.end)?o.end:finite(o.duration)?o.start+o.duration:to
  const paused=(o.workPauses||[]).filter(r=>Array.isArray(r)&&r.length===2&&finite(r[0])&&finite(r[1])&&r[1]>r[0]).map(r=>[Math.max(from,o.start,r[0]),Math.min(to,end,r[1])]).filter(r=>r[1]>r[0]).sort((a,b)=>a[0]-b[0]);let pausedHours=0,last=-Infinity;for(const [a,b] of paused){pausedHours+=Math.max(0,b-Math.max(a,last));last=Math.max(last,b)}
  const hours=Math.max(0,overlap(o.start,end)-pausedHours)*workCrewSize(o)
  if(o.startedEmergency??(o.kind==='Repair'||!!o.emergency))emergencyLabor+=hours
  else plannedLabor+=hours
 }
 // Inspection checklist records are separately reported in person-hours; they are
 // not a work-order labor classification and cannot inflate planned WO share.
 for(const r of s.inspections||[])if(finite(r.at)&&finite(r.minutes))inspectionLabor+=overlap(r.at,r.at+r.minutes/60)
 const workLabor=plannedLabor+emergencyLabor
 return {pm:div(pm.timely,pm.due),inspection:div(inspection.timely,inspection.due),plannedMaintenance:div(plannedLabor,workLabor),emergencyMaintenance:div(emergencyLabor,workLabor),plannedLabor,emergencyLabor,inspectionLabor,workLabor,pmDue:pm.due,pmTimely:pm.timely,inspectionDue:inspection.due,inspectionTimely:inspection.timely,pmDetail:pm,inspectionDetail:inspection,legacyPMObligations:legacy.due,pmCoverageComplete,legacyPMCoverage:unassignableHistorical?'Incomplete historical cohort: aggregate legacy obligations cannot be assigned to this window':missingLegacyBaseline?'Incomplete opening legacy counters; only dated evidence and known residuals included':legacy.due?'Includes unmatched legacy counters; historical obligation dates unavailable':'Dated obligation and work-order records'}
}
