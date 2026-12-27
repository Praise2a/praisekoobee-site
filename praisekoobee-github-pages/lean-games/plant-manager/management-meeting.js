// Interactive management roundtable: forecast and closed facts reference the
// same plant, shared shift, named crew and persistent handover actions.
import {names} from './career.js'
import {stamp} from './campaign.js'
import {workforcePlan,assignedWorker} from './workforce.js'
import {weatherFor} from './living-yard.js'
const n=(v,d=1)=>Number.isFinite(v)?Number(v.toFixed(d)).toLocaleString('en-US'):'—',money=v=>Number.isFinite(v)?v.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}):'—',esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const meetingDepartments=[
 {id:'production',name:'Production',role:'production',jump:'fyProductionFlow',fallback:'Production lead'},
 {id:'maintenance',name:'Maintenance',role:'maintenance',jump:'fyPredictive',fallback:'Maintenance lead'},
 {id:'quality',name:'Quality',role:'quality',jump:'fyQuality',fallback:'Quality lead'},
 {id:'safety',name:'Safety',role:'safety',jump:'fyHSE',fallback:'Safety lead'},
 {id:'logistics',name:'Logistics',role:'logistics',jump:'fyPhysical',fallback:'Logistics lead'},
 {id:'finance',name:'Finance',role:null,jump:'fyFinance',fallback:'Finance representative'},
 {id:'workforce',name:'Workforce',role:'supervisor',jump:'fyWorkforce',fallback:'Shift supervisor'}
]
export function meetingData(c,plant,r){
 const g=c.mills[plant],last=g.history?.at(-1),w=r?.workforce||workforcePlan(g),open=(g.actions||[]).filter(x=>x.closed==null),due=open.filter(x=>x.due<=g.index).length,weather=weatherFor(stamp(g)),recorded=(g.meetings||[]).find(m=>m.index===g.index)
 const entries=[
  [n(r?.good)+' t',last?n(last.good)+' t last shift':'No closed shift yet'],
  [r?n(r.pm+r.repair)+' h planned/core repair':'—',r?.auxiliary?r.auxiliary.failures+' auxiliary faults':r?.parts?r.parts.deferred.length+' parts deferrals':'Core maintenance'],
  [r?n(r.defect*100)+'% rejects':'—',r?.qaInspection?r.qaInspection.blocked.length+' quarantined order(s)':'Standard inspection'],
  [r?.hse?.holds?.length?String(r.hse.holds.length)+' hold(s)':r?.safety?n(r.safety)+' h exercise':'No managed hold',due+' due handover actions'],
  [r?n(r.shipped)+' t':'—',r?r.slots+' projected carrier slots':'No forecast'],
  [money(r?.cashNet??r?.net),last?money(last.cashNet??last.net)+' last shift':'Forecast only'],
  [w?w.filled+'/'+w.required+' covered':'Standard crew',w?(w.rosterSize-w.present)+' absent':'No roster mode']
 ]
 const departments=meetingDepartments.map((d,i)=>({...d,attendee:d.role&&w?assignedWorker(w,d.role)?.name||'Unstaffed':d.fallback,value:entries[i][0],detail:entries[i][1]}))
 return {plant,plantName:names[plant],index:g.index,date:stamp(g),shift:g.index%2?'Night':'Day',weather,departments,open:open.length,due,recorded:!!recorded,forecast:r?{good:r.good,shipped:r.shipped,net:r.cashNet??r.net,scrap:r.scrap,coreFaults:r.failures+(r.parallel?.lineFailures||0),auxFaults:r.auxiliary?.failures||0,oee:100*(r.parallel?.combined?.earned??r.earned)/(r.parallel?.combined?.hours??r.hours)}:null,last:last?{index:last.index,good:last.good,shipped:last.shipped,net:last.cashNet??last.net,scrap:last.scrap}:null}
}
export function recordMeeting(c,plant,r){
 const g=c.mills[plant];if(!r||c.elapsed||g.elapsed||g.index>=g.limit||g.meetings?.some(m=>m.index===g.index))return false
 const data=meetingData(c,plant,r),record={version:1,index:g.index,date:data.date,shift:data.shift,plant,managerRole:c.executive?.enabled?'Career role '+(c.profile?.level??0):'Open-practice plant manager',weather:data.weather,attendees:data.departments.map(d=>({department:d.name,attendee:d.attendee})),forecast:data.forecast,openActions:data.open,dueActions:data.due}
 g.meetings=[...(g.meetings||[]),record];return true
}
export function closeMeeting(g,r){
 const record=(g.meetings||[]).find(x=>x.index===g.index);if(!record)return
 const actual={good:r.good,shipped:r.shipped,net:r.cashNet??r.net,scrap:r.scrap,coreFaults:r.failures+(r.parallel?.lineFailures||0),auxFaults:r.auxiliary?.failures||0,oee:100*(r.parallel?.combined?.earned??r.earned)/(r.parallel?.combined?.hours??r.hours)}
 r.meeting={...record,actual};g.meetings=g.meetings.map(x=>x.index===g.index?{...x,actual}:x);r.events.push('Recorded department meeting · actual shift outcome attached')
}
export function meetingPanel(c,plant,r,locked,feedback=''){
 const g=c.mills[plant],d=meetingData(c,plant,r),weather=r?.weatherOps,history=(g.meetings||[]).slice(-12).reverse(),opsLocked=locked||g.index>=g.limit
 return '<details id="fyMeeting" class="fyEnterprise fyMeeting"><summary>Management meeting room · interactive shift roundtable</summary><section class="fyEnterpriseBlock"><div class="meetingHero"><div><small>MANAGEMENT OFFICE / DAILY PRODUCTION MEETING</small><h3>'+esc(d.plantName)+' · '+esc(d.shift)+' shift briefing</h3><p>'+esc(d.date)+' · Shared shift '+(d.index+1)+' · '+esc(d.weather)+' · '+(d.recorded?'Meeting recorded':'Meeting not yet recorded')+'</p></div><button id="fyRecordMeeting" '+(opsLocked||d.recorded||!r?'disabled':'')+'>'+(d.recorded?'Meeting recorded':'Record this shift meeting')+'</button></div>'+(feedback?'<p class="note" role="status">'+esc(feedback)+'</p>':'')+'<div id="fyMeetingHost" class="fyMeetingHost"></div><p class="muted">Select a department seat, dashboard tile, or the cards below to open its actual operating workflow. The screen displays simulated shift forecasts, not fabricated past performance. The meeting record attaches actual results when the shared shift closes.</p><div class="meetingReviewCards">'+d.departments.map(x=>'<button data-jump="'+esc(x.jump)+'"><small>'+esc(x.name)+' · '+esc(x.attendee)+'</small><b>'+esc(x.value)+'</b><span>'+esc(x.detail)+'</span></button>').join('')+'</div><div class="row"><button data-jump="fyHandover">Open handover action register · '+d.open+' open / '+d.due+' due</button><button data-jump="fyOperations">Open shift operating plan</button><button data-jump="fyReview">Open actual performance reports</button></div></section><section class="fyEnterpriseBlock"><h3>Weather-linked plant operations</h3><p>Weather is the same simulated condition visible in all 3D views. Optional logistics effects use the shared shift clock and affect actual quantities, slots, delay records and yard preparation expense.</p><label><input type="checkbox" id="fyWeatherOps" '+(g.weatherOps?.enabled?'checked':'')+' '+(opsLocked?'disabled':'')+'> Enable modeled weather effects on this mill</label><p><b>Forecast:</b> '+esc(weather?.reason||d.weather+' · visual only')+(weather?' · '+money(weather.extraCost)+' actual modeled yard preparation forecast':'')+'</p><p class="muted">Fictional policy: daytime snow reduces incoming material and dispatch slots; night snow suspends scheduled carrier movements; rain limits loading slots. Existing coil reserves, workforce, inspection and safety holds remain independent. These are game rules, not real logistics or operating guidance.</p></section><section class="fyEnterpriseBlock"><h3>Recorded management meetings</h3><div class="scroll hseScroll meetingTable"><table><thead><tr><th>Shift</th><th>Forecast prime</th><th>Actual prime</th><th>Forecast net cash</th><th>Actual net cash</th><th>Due actions at meeting</th><th>Status</th></tr></thead><tbody>'+(history.length?history.map(m=>'<tr><td>'+esc(m.date)+' '+esc(m.shift)+'</td><td>'+n(m.forecast?.good)+' t</td><td>'+n(m.actual?.good)+(m.actual?' t':'')+'</td><td>'+money(m.forecast?.net)+'</td><td>'+money(m.actual?.net)+'</td><td>'+m.dueActions+'</td><td>'+ (m.actual?'Posted':'Pending shared shift close')+'</td></tr>').join(''):'<tr><td colspan="7">No recorded shift meeting yet.</td></tr>')+'</tbody></table></div><button id="fyMeetingCSV">Export meeting and weather records CSV</button></section></details>'
}
export function meetingCSV(g){
 const rows=[['Type','Date / shift','Index','Forecast prime t','Actual prime t','Forecast net cash','Actual net cash','Open actions','Due actions','Weather','Detail']]
 for(const m of g.meetings||[])rows.push(['Meeting',m.date+' '+m.shift,m.index+1,m.forecast?.good,m.actual?.good,m.forecast?.net,m.actual?.net,m.openActions,m.dueActions,m.weather,m.attendees.map(a=>a.department+': '+a.attendee).join('; ')])
 for(const r of g.history||[])if(r.weatherOps)rows.push(['Weather operation',r.date+' '+r.shift,r.index+1,'',r.good,'',r.cashNet??r.net,'','',r.weatherOps.weather,r.weatherOps.reason+' · preparation cost '+r.weatherOps.extraCost])
 return rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')
}
