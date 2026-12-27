// Fictional training scorecard. A person-case outcome is supplied by the
// scenario reporter, never inferred from a hazard, equipment failure or drill.
import {date,stamp} from './campaign.js'
import {names} from './career.js'
import {workforceRoles} from './workforce.js'
export const outcomes=[
 {id:'observation',label:'Hazard observation · no incident'},
 {id:'near-miss',label:'Near miss · no injury'},
 {id:'potential-sif',label:'High-potential near miss (pSIF) · no injury'},
 {id:'recordable',label:'Recordable injury · fictional case'},
 {id:'sif',label:'Serious injury / fatality (SIF) · fictional case'}
]
export const outcomeFor=id=>outcomes.find(o=>o.id===id)
export const defaultSafetyTargets={rifr:1,nearMiss:2}
export const safetyTargets=c=>c.safetyTargets||defaultSafetyTargets
export function setSafetyTargets(c,rifr,nearMiss){
 if(!Number.isFinite(rifr)||rifr<0||rifr>1000||!Number.isInteger(nearMiss)||nearMiss<0||nearMiss>120||c.mills.some(g=>g.elapsed)||c.index>=c.limit)return false
 c.safetyTargets={rifr,nearMiss};return true
}
const standardPosts=workforceRoles.reduce((n,r)=>n+r.required,0)
export function postedSafetyMetrics(g,r){
 const w=r.workforce
 // Standby employees on shift count once; an activated external relief worker
 // counts only once, absent people and unactivated bookings do not count.
 const people=(w?w.present+w.external.filter(x=>x.active).length:standardPosts-(r.incident===4&&r.response==='Standard'?1:0))+(r.parallel?.crew||0)
 const workedHours=people*r.hours
 const incidents=g.hse.cases.filter(x=>x.reported===g.index&&!x.exercise&&outcomeFor(x.outcome)&&x.outcome!=='observation').map(x=>({id:x.id,type:x.type,outcome:x.outcome}))
 return {version:1,workedHours,people,basis:w?'Managed crew attendance':'Standard modeled crew',...(r.parallel?{additionalLineCrew:r.parallel.crew}:{}),incidents}
}
const blank=()=>({shifts:0,hours:0,recordable:0,sif:0,nearMiss:0,potentialSif:0,excluded:0,standardShifts:0,managedShifts:0,actionTotal:0,actionCompleted:0,actionOverdue:0})
function addRow(t,r){
 const s=r.hse?.scorecard
 if(!s||!Number.isFinite(s.workedHours)||s.workedHours<0){t.excluded++;return t}
 t.shifts++;t.hours+=s.workedHours
 if(s.basis==='Managed crew attendance')t.managedShifts++;else t.standardShifts++
 for(const x of s.incidents||[]){if(['recordable','sif'].includes(x.outcome))t.recordable++;if(x.outcome==='sif')t.sif++;if(['near-miss','potential-sif'].includes(x.outcome))t.nearMiss++;if(x.outcome==='potential-sif')t.potentialSif++}
 return t
}
// Each case identifies one corrective action. The cohort is by report date;
// completed means the actual work posted, not just assigned or verified.
function addAction(t,x,endExclusive){
 t.actionTotal++
 const completed=Number.isInteger(x.completed)&&x.completed<endExclusive&&Number.isFinite(x.actualFee)
 if(completed)t.actionCompleted++
 else if(x.due<endExclusive)t.actionOverdue++
}
const rate=t=>t.hours>0?200000*t.recordable/t.hours:null
const finish=(t,targets)=>({...t,rifr:rate(t),nearMissTarget:targets.nearMiss*t.shifts/60,rifrTarget:targets.rifr,actionRate:t.actionTotal?100*t.actionCompleted/t.actionTotal:null,actionTarget:100,actionOutstanding:t.actionTotal-t.actionCompleted})
export function safetyScorecard(c){
 const targets=safetyTargets(c),last=date(c.mills[0],Math.max(0,c.index-1)),startMonth=Number(c.mills[0].start.slice(5,7))-1
 const year=last.getUTCFullYear()-(last.getUTCMonth()<startMonth?1:0),first=new Date(Date.UTC(year,startMonth,1)).toISOString().slice(0,7)
 const sites=c.mills.map(g=>{
  const ytd=blank(),all=blank(),months={}
  for(const r of g.history||[]){addRow(all,r);const month=r.date?.slice(0,7);if(!month||month<first)continue;addRow(ytd,r);addRow(months[month]??=blank(),r)}
  // Imported summary-only history isn't a complete classified incident record.
  const summaryOnly=Math.max(0,(g.rows?.length||0)-(g.history?.length||0))
  all.excluded+=summaryOnly
  const historyIndex=new Set((g.history||[]).map(r=>r.index))
  for(const r of g.rows||[]){const month=r.date?.slice(0,7);if(month>=first&&!historyIndex.has(r.index)){ytd.excluded++;(months[month]??=blank()).excluded++}}
  for(const x of g.hse?.cases||[]){
   if(!Number.isInteger(x.reported)||x.reported<0||x.reported>=c.index)continue
   const month=stamp(g,x.reported).slice(0,7)
   addAction(all,x,c.index)
   if(month<first)continue
   addAction(ytd,x,c.index)
   const start=new Date(month+'-01T00:00Z');start.setUTCMonth(start.getUTCMonth()+1)
   const end=Math.min(c.index,(start-date(g,0))/43200000)
   addAction(months[month]??=blank(),x,end)
  }
  return {ytd:finish(ytd,targets),all:finish(all,targets),months:Object.fromEntries(Object.entries(months).map(([m,v])=>[m,finish(v,targets)])),pending:(g.hse?.cases||[]).filter(x=>x.reported===g.index&&!x.exercise&&outcomeFor(x.outcome)&&x.outcome!=='observation').length}
 })
 function combine(key){const total=blank();for(const s of sites)for(const k of Object.keys(total))total[k]+=s[key][k];return finish(total,targets)}
 const months={}
 for(const s of sites)for(const [m,v] of Object.entries(s.months)){const t=months[m]??=blank();for(const k of Object.keys(t))t[k]+=v[k]}
 return {first,through:stamp(c.mills[0],Math.max(0,c.index-1)),sites,corporate:{ytd:combine('ytd'),all:combine('all'),months:Object.fromEntries(Object.entries(months).map(([m,v])=>[m,finish(v,targets)])),pending:sites.reduce((n,s)=>n+s.pending,0)},targets}
}
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const num=v=>Number(v).toLocaleString('en-US',{maximumFractionDigits:2})
const fmt=v=>v==null?'—':num(v)
const status=(has,ok)=>!has?'<span class="hseBadge">No exposure</span>':'<span class="hseBadge '+(ok?'':'hseWarn')+'">'+(ok?'On target':'Off target')+'</span>'
const cell=(a,b,s)=>'<div class="safetyMetric"><b>'+fmt(a)+'</b><small>'+esc(b)+'</small>'+s+'</div>'
const count=(t,k)=>t.shifts?t[k]:null
const reporting=(t)=>t.shifts?'<span class="hseBadge '+(t.nearMiss+1e-9>=t.nearMissTarget?'':'hseWarn')+'">'+(t.nearMiss+1e-9>=t.nearMissTarget?'Reporting pace met':'Below reporting pace')+'</span>':'<span class="hseBadge">No exposure</span>'
function actionMetric(t){return '<div class="safetyMetric"><b>'+(t.actionRate==null?'—':num(t.actionRate)+'%')+'</b><small>Target 100% · '+t.actionCompleted+'/'+t.actionTotal+' completed</small><small>'+t.actionOutstanding+' outstanding · '+t.actionOverdue+' overdue</small>'+(t.actionRate==null?'<span class="hseBadge">No actions</span>':status(true,t.actionRate>=100))+'</div>'}
function metricRows(t){return [
 cell(t.rifr,'Target ≤ '+num(t.rifrTarget),status(t.rifr!=null,t.rifr<=t.rifrTarget)),
 cell(count(t,'recordable'),'Recordable person-cases',''),
 cell(count(t,'sif'),'Target 0',status(t.shifts,t.sif===0)),
 cell(count(t,'nearMiss'),'Reporting target ≥ '+num(t.nearMissTarget),reporting(t)),
 cell(count(t,'potentialSif'),'Review every report',''),
 actionMetric(t),
 cell(t.shifts?t.hours:null,t.shifts+' covered shift'+(t.shifts===1?'':'s'),'')
]}
function compareRows(items){return items.map(([label,t])=>'<tr><th scope="row">'+esc(label)+'</th>'+metricRows(t).map(v=>'<td>'+v+'</td>').join('')+'<td>'+num(t.excluded)+' unmeasured</td></tr>').join('')}
const headings=['Scope','RIFR / 200k h','Recordables','SIF','Near misses','pSIF near misses','Corrective action completion','Person-hours','Coverage gap']
const table=rows=>'<div class="scroll hseScroll scoreScroll" tabindex="0"><table><thead><tr>'+headings.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>'
export function safetyScorecardPanel(c,plant,locked){
 const d=safetyScorecard(c),site=d.sites[plant],t=site.ytd
 const cards=[['RIFR',metricRows(t)[0]],['SIF',metricRows(t)[2]],['Near misses',metricRows(t)[3]],['pSIF near misses',metricRows(t)[4]],['Corrective actions',metricRows(t)[5]],['Person-hours',metricRows(t)[6]]]
 return '<section class="fyEnterpriseBlock safetyScorecard" id="fySafetyScorecard"><div class="scoreHeading"><div><small>EXECUTIVE SAFETY PERFORMANCE · ACTUAL VS TARGET</small><h3>'+esc(names[plant])+' · Safety scorecard</h3><p>Fiscal year to date · '+esc(d.first)+' through '+esc(d.through)+' · posted closed shifts only</p></div><strong>'+site.pending+' pending report(s)</strong></div><div class="safetyScoreCards">'+cards.map(([l,v])=>'<article><h4>'+l+'</h4>'+v+'</article>').join('')+'</div><p class="muted">Recordable Injury Frequency Rate (RIFR) = recordable injury person-cases × 200,000 ÷ modeled person-hours worked. A small exposure denominator can make early-period rates large. SIF is a serious injury or fatality and is included in recordables. pSIF is a high-potential near miss and is included in near misses, never in injuries. Neither hazards nor drill errors create an injury count.</p><h4>Corporate comparison · YTD actuals and targets</h4>'+table(compareRows([[names[0],d.sites[0].ytd],[names[1],d.sites[1].ytd],['Combined company',d.corporate.ytd]]))+'<p class="muted">Combined RIFR uses summed cases and person-hours. Corporate corrective completion uses summed completed and identified actions, not an average of plant percentages. Near-miss target is prorated to measured shifts (fractional targets indicate reporting pace), not a quota for unsafe events. Report honestly regardless of target. Unmeasured shifts do not contribute zero incidents or estimated historic hours. Corrective action completion = work actually posted ÷ identified case actions × 100; includes existing case records and follow-ups. Outstanding includes overdue; months use their own period-end status. Independent verification and effectiveness remain separate from work completion.</p><details class="scoreDetails"><summary>Monthly trend &amp; campaign history</summary><h4>'+esc(names[plant])+' · Monthly actual vs target</h4>'+table(compareRows(Object.entries(site.months).sort((a,b)=>b[0].localeCompare(a[0]))))+'<h4>Campaign to date</h4>'+table(compareRows([[names[0],d.sites[0].all],[names[1],d.sites[1].all],['Combined company',d.corporate.all]]))+ '<h4>Combined company · Monthly actual vs target</h4>'+table(compareRows(Object.entries(d.corporate.months).sort((a,b)=>b[0].localeCompare(a[0]))))+'</details><div class="scoreTargets"><h4>Training performance targets</h4><p>Shared plant targets; maximum RIFR and minimum near-miss reports per 60 measured shifts (30 days); SIF goal is always zero; corrective action completion goal is always 100%. Changes compare against the current target, including prior measured periods.</p><div class="row"><label>RIFR target <input id="fyRIFRTarget" type="number" min="0" max="1000" step=".01" value="'+esc(d.targets.rifr)+'" '+(locked?'disabled':'')+'></label><label>Near-miss reports / 60 shifts <input id="fyNearMissTarget" type="number" min="0" max="120" step="1" value="'+esc(d.targets.nearMiss)+'" '+(locked?'disabled':'')+'></label><button id="fySaveSafetyTargets" '+(locked?'disabled':'')+'>Save targets</button><button id="fySafetyScoreCSV">Export KPI scorecard CSV</button></div></div><p class="note">Simulation only: person-hours use recorded managed attendance (including on-duty standby and active relief) or the standard modeled 13-person crew adjusted for slitter absence, plus separately modeled staffed crews on commissioned production lines. These are not payroll records or regulatory injury reports. Reporting begins with the first closed managed-safety shift after this upgrade; prior data is marked unmeasured. <a href="https://www.bls.gov/iif/overview/compute-nonfatal-incidence-rates.htm" target="_blank" rel="noopener">Rate convention</a>.</p></section>'
}
export function safetyScorecardCSV(c){
 const d=safetyScorecard(c),rows=[['Period','Scope','Measured shifts','Unmeasured shifts','Person-hours','Managed shifts','Standard shifts','Recordable injuries','RIFR per 200000 h','RIFR target','SIF','SIF target','Near misses','Near miss reporting target','pSIF near misses','Corrective actions identified','Corrective actions completed','Corrective actions outstanding','Corrective actions overdue','Corrective action completion %','Corrective action completion target %']]
 const row=(period,scope,t)=>[period,scope,t.shifts,t.excluded,t.shifts?t.hours:'',t.managedShifts,t.standardShifts,t.shifts?t.recordable:'',t.rifr??'',t.rifrTarget,t.shifts?t.sif:'',0,t.shifts?t.nearMiss:'',t.nearMissTarget,t.shifts?t.potentialSif:'',t.actionTotal,t.actionCompleted,t.actionOutstanding,t.actionOverdue,t.actionRate??'',t.actionTarget]
 for(const [i,s] of d.sites.entries()){rows.push(row('Fiscal YTD '+d.first,names[i],s.ytd),row('Campaign to date',names[i],s.all));for(const [month,m] of Object.entries(s.months))rows.push(row(month,names[i],m))}
 rows.push(row('Fiscal YTD '+d.first,'Combined company',d.corporate.ytd),row('Campaign to date','Combined company',d.corporate.all));for(const [month,m] of Object.entries(d.corporate.months))rows.push(row(month,'Combined company',m))
 return rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')
}
