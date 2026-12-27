// Actual data briefing for the visitor rooms. No invented inventory, sample
// values or maintainers: unmanaged registers explicitly report that state.
import {names} from './career.js'
import {partCatalog,countPart} from './spare-catalog.js'
import {stamp} from './campaign.js'
const n=v=>Number(v||0).toFixed(1)
export const roomStations={
 workshop:[{id:'stores',name:'Spare parts cage',x:-5,target:'fySpares'},{id:'bench',name:'Maintenance workbench',x:0,target:'fyEnterprise'},{id:'monitor',name:'Reliability station',x:5,target:'fyPredictive'}],
 quality:[{id:'samples',name:'Sample receiving',x:-5,target:'fyTraceability'},{id:'test',name:'Measurement bench',x:0,target:'fyQuality'},{id:'evidence',name:'Engineering evidence station',x:5,target:'fyStudies'}]
}
export function departmentData(c,plant,r,kind){
 const g=c.mills[plant],last=g.history.at(-1),part=g.parts,qa=g.qa
 const open=(g.cmms?.orders||[]).filter(w=>['Scheduled','Overdue','Waiting for parts'].includes(w.status))
 const recent=(g.history||[]).slice(-20).flatMap(x=>x.qaInspection?.samples||[]).filter(x=>x.values).at(-1)
 const panels=kind==='workshop'?[
  {title:'Spare parts inventory',lines:part?.enabled?[...partCatalog.slice(0,3).map(p=>p.sku+': '+countPart(part.lots,p.id)+' packs'),'Open POs: '+part.orders.filter(o=>['Open','Delayed'].includes(o.status)).length]:['Managed stores not enabled','Repair kits: '+g.mill.kits,'Enable the stores register for lot counts']},
  {title:'Maintenance work queue',lines:['Open work orders: '+open.length,...open.slice(0,2).map(w=>w.id+' · '+w.status),r?'Forecast PM: '+n(r.pm)+' h / repair: '+n(r.repair)+' h':'Campaign year closed']},
  {title:'Reliability & condition',lines:['Forming wear: '+n(g.mill.wear[0])+'%','Welder wear: '+n(g.mill.wear[1])+'%','Saw wear: '+n(g.mill.wear[2])+'%',last?'Last maintenance: $'+n(last.maintenance):'No recorded shift']}
 ]:[
  {title:'Sample receiving & genealogy',lines:[qa?.enabled?'Managed inspection active':'Managed inspection not enabled','Retained holds: '+(qa?.holds.length||0),'Traceable batches in yard: '+(g.trace?.finished.length||0),r?'Forecast prime: '+n(r.good)+' t':'Campaign year closed']},
  {title:'Measurement & verification',lines:recent?['Retained batch '+recent.batch,'Status: '+recent.status,'Wall readings: '+(recent.values.wall?recent.values.wall.length:0),'Inspector: '+(recent.inspector?.name||recent.inspector||'Recorded inspection')]:['No retained measured subgroup','Enable managed quality and close a shift','No readings invented']},
  {title:'Engineering evidence',lines:['Repeated-gauge study: '+(g.studies?.msa?.status||'Not scheduled'),'DOE: '+(g.studies?.doe?.status||'Not started'),'RCA cases: '+(g.studies?.rca.length||0),'Heat review: '+(g.studies?.heatManaged?'Managed':'Not enabled')]}
 ]
 return {kind,plant:names[plant],index:g.index,date:stamp(g),shift:g.index%2?'Night':'Day',hour:(g.index%2?19:7)+(g.elapsed||0)/60,panels}
}
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function departmentsPanel(c,plant,r,kind){
 const d=departmentData(c,plant,r,kind)
 return '<details id="fyDepartments" class="fyEnterprise fyStudies"><summary>Walkable maintenance &amp; quality buildings</summary><section class="fyEnterpriseBlock"><div class="studyHero"><div><small>INDUSTRIAL FACILITY / DEPARTMENT VISIT</small><h3>'+esc(d.plant)+' · '+(kind==='workshop'?'Maintenance workshop':'Quality laboratory')+'</h3><p>Walk through a marked visitor aisle, inspect department boards and open the corresponding actual simulator workflow. Equipment is illustrative and cannot be operated by the visitor.</p></div></div><div class="portableActions"><button id="fyRoomWorkshop" aria-pressed="'+(kind==='workshop')+'">Maintenance workshop</button> <button id="fyRoomQuality" aria-pressed="'+(kind==='quality')+'">Quality laboratory</button></div><div id="fyDepartmentHost" class="fyDepartmentCanvas"></div><p id="fyDepartmentStatus" role="status">'+esc(d.date+' · '+d.shift+' shift · shared #'+(d.index+1))+'</p><div class="studyCards">'+d.panels.map((x,i)=>'<article><small>'+esc(roomStations[kind][i].name)+'</small><b>'+esc(x.title)+'</b>'+x.lines.map(v=>'<span>'+esc(v)+'</span>').join('')+'<button data-jump="'+roomStations[kind][i].target+'">Open workflow</button></article>').join('')+'</div></section></details>'
}
