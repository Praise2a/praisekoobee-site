import {assetMaster,assetLine,assetType,assetName,assetTag,healthBand,operational,departments,equipmentNames,componentBOM,strategies as policySpecs,serviceCatalog,serviceKeys,priorities,failureCodes,causeCodes,remedyCodes,plannedTask,requiredMaterials,workCrew,workTools,profile,lifeCycle,trainingManual,measurementCatalog,approvedOEM,inspectionMeasure,equipmentAgeYears,deteriorationFactors,idleDeterioration} from './asset-core.mjs?v=rw7'
const e=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const num=v=>Number.isFinite(v)?v.toLocaleString('en-US',{maximumFractionDigits:1}):'—'
const money=v=>'$'+num(v)
const box=(t,c)=>'<article><h3>'+t+'</h3>'+c+'</article>'
const button=(t,a,v='',cl='')=>'<button type="button" class="'+cl+'" data-a="'+a+'" data-v="'+v+'">'+t+'</button>'
const select=(id,items,v)=>'<label>'+e(id.replace(/^rw/,''))+' <select id="'+id+'">'+items.map(([k,x])=>'<option value="'+e(k)+'" '+(String(k)===String(v)?'selected':'')+'>'+e(x)+'</option>').join('')+'</select></label>'
const indexed=(id,items,v)=>select(id,items.map((x,i)=>[i,x]),v)
const text=(id,title,value='',max=100,type='text')=>'<label>'+e(title)+'<input id="'+id+'" type="'+type+'" value="'+e(value)+'" maxlength="'+max+'"></label>'
const number=(id,title,value,min,max,step='1')=>'<label>'+e(title)+'<input id="'+id+'" type="number" value="'+e(value)+'" min="'+min+'" max="'+max+'" step="'+step+'"></label>'
const area=(id,title,value='',max=350)=>'<label>'+e(title)+'<textarea id="'+id+'" rows="3" maxlength="'+max+'">'+e(value)+'</textarea></label>'
const table=(head,rows)=>'<div class="scroll"><table><thead><tr>'+head.split('|').map(x=>'<th>'+e(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const row=(...c)=>'<div class="rw-editor-grid">'+c.join('')+'</div>'
export function assetRegisterUI(s,a,{newAsset=false,search='',filterLine=0,filterDepartment='',filterStatus='all'}={}){
 const m=assetMaster(s,a),day=new Date(Date.parse(s.start+'T07:00Z')+s.h*3600000).toISOString().slice(0,10),form=newAsset?{...m,name:equipmentNames[m.type],serial:'RW-'+String(s.assets.length+1).padStart(4,'0'),installed:day,notes:'',retired:false,disposed:false}:m
 const active=s.assets.filter(operational)
 const matches=s.assets.filter(z=>{
  const mz=assetMaster(s,z),key=[assetTag(z),mz.name,mz.serial,mz.department,mz.manufacturer].join(' ').toLowerCase()
  return (!search||key.includes(search.toLowerCase()))&&(!filterLine||assetLine(z)===filterLine)&&(!filterDepartment||mz.department===filterDepartment)&&(filterStatus==='all'||(filterStatus==='active')===operational(z))
 })
 const options=[...new Set([...departments,...s.assets.map(z=>assetMaster(s,z).department)])]
 const h=Math.max(0,100-Math.max(...a.wear)),past=a.master?.previousInstallations||[],costs=lifeCycle(s,a),manual=trainingManual(a)
 const status=operational(a)?(a.stop?'Failed':healthBand(h)):(m.disposed?'Disposed':'Retired')
 const lines=Array.from({length:10},(_,i)=>[i+1,'Line '+(i+1)])
 const formFields=row(text('rwName','Equipment name',form.name),indexed('rwType',equipmentNames,form.type),select('rwLine',lines,form.line),text('rwDepartment','Department',form.department),text('rwManufacturer','Manufacturer',form.manufacturer),text('rwModel','Model',form.model),text('rwSerial','Serial number',form.serial),text('rwInstalled','Installation date',form.installed,10,'date'),number('rwReplacement','Replacement value $',form.replacement,0,1e9),number('rwAcquisitionCost','Recorded acquisition cost $',form.acquisitionCost,0,1e9),number('rwInstallationCost','Recorded installation cost $',form.installationCost,0,1e9),number('rwAnnualOperatingCost','Annual operating cost estimate $',form.annualOperatingCost,0,1e9),select('rwCriticality',[['A','A – High / critical'],['B','B – Standard'],['C','C – Low']],form.criticality),indexed('rwTeam',['Mechanical','Electrical','Instrumentation'],form.team),text('rwManual','Maintenance manual reference',form.manual),text('rwDrawing','Engineering drawing reference',form.drawing),area('rwMasterNotes','Asset master notes',form.notes))
 const environment=row(number('rwTemperature','Ambient temperature °C',form.temperature,-20,65,.1),number('rwMoisture','Relative moisture %',form.moisture,0,100,1),number('rwDust','Contamination multiplier',form.dust,.1,3,.1),number('rwLubrication','Lubrication quality %',form.lubrication,0,100),number('rwAlignment','Alignment quality %',form.alignment,0,100),number('rwInstallation','Installation quality %',form.installation,0,100),number('rwMaintenance','Maintenance quality %',form.maintenance,0,100),number('rwOperator','Operator practices %',form.operator,0,100),number('rwMechanicalLoad','Mechanical loading % of reference',form.mechanicalLoad,50,150))
 return box('Asset hierarchy · '+active.length+' active / '+s.assets.length+' registered',
  '<p>Training plant → department → line → equipment → maintainable subsystem. Each register entry has a persistent identity and master record.</p>'+
  row(text('rwAssetSearch','Search equipment, tag, serial or manufacturer',search),select('rwAssetLine',[[0,'All lines'],...lines],filterLine),select('rwAssetDepartment',[['','All departments'],...options.map(x=>[x,x])],filterDepartment),select('rwAssetStatus',[['all','All statuses'],['active','Active'],['retired','Retired / disposed']],filterStatus))+
  button('Apply filters','coreAssetFilter')+button('Register equipment','coreAssetNew','','primary')+button('Equipment laboratory','go','Equipment lab')+
  '<p>'+matches.length+' matching records</p>'+
  table('Equipment|Department / line|Class|Condition|Operating hours|Maintenance strategy|Replacement value|Action',matches.map(z=>{const d=assetMaster(s,z),h=Math.max(0,100-Math.max(...z.wear));return [e(assetTag(z)+' · '+assetName(z)),e(d.department+' / Line '+assetLine(z)),e(d.criticality),operational(z)?e(healthBand(h)+' · '+num(h)+'%'):d.disposed?'Disposed':'Retired',num(z.hours),e(policySpecs[z.policy]?.name||'—'),money(d.replacement),button('Asset master','coreAssetSelect',z.i)]})))+
  box((newAsset?'Register an additional asset':'Asset master · '+e(assetTag(a)+' '+assetName(a))),(!newAsset?'<p><b>'+e(status)+'</b> · '+num(a.age)+' h since service · installed '+e(m.installed)+' · '+(a.masterRevisions?.length||0)+' master revisions</p>':'<p>Register new or replacement equipment with a valid unique serial. Original line positions stay intact; additional equipment participates in its chosen line.</p>')+
   formFields+'<details><summary>Operating environment and practices (training)</summary>'+environment+'<p>Mechanical loading (50–150%) changes stress independently of production speed (the simulation Load control and product mix). Age, ambient temperature, moisture, contamination, practices and component quality modify wear. Engineering factors are illustrative training assumptions, not calibrated equipment limits.</p></details>'+
   ((newAsset||operational(a))?button(newAsset?'Register equipment':'Save asset master','coreAssetSave',newAsset?'new':a.i,'primary'):'')+
   (newAsset?button('Cancel','coreAssetSelect',a.i):operational(a)?button('Retire equipment','coreAssetRetire',a.i):!m.disposed?row(number('rwSalvage','Simulated salvage value $',0,0,m.replacement))+button('Record disposal','coreAssetDispose',a.i):'<p>Disposal recorded · salvage '+money(m.salvage||0)+'. Salvage is retained in the life-cycle record, not counted as maintenance cash expenditure.</p>'))+
  (!newAsset?box('Equipment bill of materials · '+e(assetTag(a)),table('Part ID|Subsystem|Component|Qty|Generic stores group|Wear',componentBOM(a).map((x,j)=>[e(x.sku),e(x.subsystem),e(x.name),x.qty,e(x.name)+' · '+num(s.stock[j])+' stocked',num(a.wear[j])+'%']))+'<p>Linked original training manual: '+e(m.manual)+' · drawing '+e(m.drawing)+'. The machine-specific BOM points to the compatible stock category used by the maintenance engine.</p>')+
   box('Equipment training manual and conceptual drawing','<p><b>'+e(manual.name)+'</b> · '+e(manual.purpose)+'</p><p>Typical failure: '+e(manual.mode)+'. Inspection focus: '+e(manual.checks)+'.</p><ol>'+manual.steps.map(x=>'<li>'+e(x)+'</li>').join('')+'</ol><p><b>Verification:</b> '+e(manual.verification)+'</p>'+equipmentDrawing(a)+'<p>'+e(manual.disclaimer)+'</p>')+
   box('Asset documentation / evidence',documentDesk(a,'asset',a.i))+oemAndCalibrationUI(s,a)+
   box('Deterioration and service evidence',deteriorationEvidence(s,a))+box('Service and life-cycle record',table('Metric|Value',[['Replacement value',money(m.replacement)],['Acquisition & installation cost',money(costs.capital)],['Operating cost estimate to date',money(costs.operation)],['Asset downtime exposure estimate (non-additive)',money(costs.loss)],['Total life-cycle cost including estimates',money(costs.total)],['Operating hours',num(a.hours)],['Calendar campaign hours',num(a.calendarHours??s.h)],['Starts after interruption',num(a.starts||0)],['Recorded failures',num(a.fail)],['Maintenance labor & service',money(a.cost||0)],['Inspection spend',money(a.inspectionCost||0)],['Spare-part issue value',money(a.materialUsageCost||0)],['Maintenance-induced warnings',num(a.maintenanceInduced?.length||0)],['Confirmed maintenance-induced failures',num(a.maintenanceInducedFailures?.length||0)],['Prior installation dates',e(past.join(', ')||'None')],['Last closed service',e(s.orders.filter(o=>o.i===a.i&&o.closed!=null).at(-1)?.closed??'No record')],['Status',e(status)]])+
   table('Revision h|Name|Manufacturer|Class|Reference',(a.masterRevisions||[]).slice().reverse().map(r=>[r.at,e(r.record.name),e(r.record.manufacturer),e(r.record.criticality),e(r.record.manual)]))):'')
}

function deteriorationEvidence(s,a){
 const current={...a,physicalAgeYears:a.physicalAgeYears??equipmentAgeYears(s,a)},ages=a.componentAges??Array(5).fill(a.age||0),speed=s.load??100
 const fmt=x=>Number(x).toFixed(4)
 const factors=deteriorationFactors(current,0,speed,.5)
 return '<p>Installed calendar age: <b>'+num(current.physicalAgeYears)+' years</b> · Speed setting: <b>'+num(speed)+'%</b> · PM service meter: <b>'+num(a.age)+' h</b>. Component virtual age is a separate imperfect-restoration exposure, not the PM meter.</p>'+
 table('Component|Wear %|Virtual operating age h|Installed quality factor|Expected running wear points/h at speed setting|Idle wear points/h',componentBOM(a).map((b,j)=>[e(b.name),num(a.wear[j]),num(ages[j]),fmt(a.quality?.[j]||1),fmt(Object.values(deteriorationFactors(current,j,speed,.5)).reduce((x,y)=>x*y,1)),fmt(idleDeterioration(current,j))]))+
 '<details><summary>Bearing factor breakdown (illustrative mean draw)</summary>'+table('Influence|Multiplier or base',Object.entries(factors).map(([k,v])=>[e(k),fmt(v)]))+'</details>'+
 (a.inducedDefect?'<p><b>Open maintenance-induced defect:</b> WO '+a.inducedDefect.wo+' · '+e(componentBOM(a)[a.inducedDefect.component]?.name)+' · '+num(a.inducedDefect.remaining)+' further operating hours to modelled failure if not corrected.</p>':'<p>No open maintenance-induced defect recorded.</p>')+
 '<p>Standby coverage: '+(a.standbyInstalled?'Installed · '+num(Math.max(0,(a.standbyUntil??s.h)-s.h))+' h of active coverage remaining':'Not installed')+' · Cumulative standby operating hours: '+num(a.standbyHours||0)+'.</p>'+
 '<p>Wear rates use synthetic training coefficients; they are not measured or certified field predictions. Idle corrosion does not add operating hours. Asset downtime exposure cannot be summed across line equipment because interruptions can overlap.</p>'
}
export function readMaster(doc=document){
 const v=id=>doc.getElementById(id).value
 return Object.fromEntries(['Name','Type','Line','Department','Manufacturer','Model','Serial','Installed','Replacement','AcquisitionCost','InstallationCost','AnnualOperatingCost','Criticality','Team','Manual','Drawing','MasterNotes','Temperature','Moisture','Dust','Lubrication','Alignment','Installation','Maintenance','Operator','MechanicalLoad'].map(k=>[k==='MasterNotes'?'notes':k[0].toLowerCase()+k.slice(1),v('rw'+k)]))
}
export function requestEditor(s,id,selected=0){
 const o=s.orders.find(x=>x.id===selected&&x.state===0),a=s.assets[o?.i??id],type=o?.serviceType||'replace',materials=o?.materials||[{part:o?.part??a.wear.indexOf(Math.max(...a.wear)),qty:1}],active=s.assets.filter(operational)
 return box(o?'Edit work request WO '+o.id:'Create detailed work request',
 '<p>Document the request, classify the problem, select maintenance activity and all resources. Submit to the independent simulated planner for approval.</p>'+
 row(select('rwRequestAsset',active.map(z=>[z.i,assetTag(z)+' · '+assetName(z)]),a.i),text('rwRequestedBy','Requested by',o?.requestedBy||'Production supervisor'),select('rwPriority',priorities.map(x=>[x,x]),o?.priority||(a.critical?'High':'Normal')),number('rwDue','Due at campaign hour',o?.due??s.h+24,s.h,10000000),select('rwServiceType',serviceKeys.map(k=>[k,serviceCatalog[k].name]),type),indexed('rwComponent',['Bearing','Drive','Sensor','Seal','Coupling'],o?.part??a.wear.indexOf(Math.max(...a.wear))),select('rwFailureCode',failureCodes.map(x=>[x,x]),o?.failureCode||'Unknown'),select('rwCauseCode',causeCodes.map(x=>[x,x]),o?.causeCode||'Unverified'),select('rwRemedyCode',remedyCodes.map(x=>[x,x]),o?.remedyCode||'Replace'),text('rwDocumentRef','Manual / drawing / document reference',o?.documentRef||'',200),area('rwScope','Job plan scope and acceptance criteria',o?.scope||''))+
 '<h4>Planned materials (quantities)</h4>'+row(...['Bearing','Drive','Sensor','Seal','Coupling'].map((n,j)=>number('rwMaterial'+j,n,materials.find(m=>m.part===j)?.qty||0,0,10)))+
 '<p>Required trade coverage: '+['Mechanical','Electrical','Instrumentation'].map((n,j)=>'<label><input type="checkbox" id="rwTrade'+j+'" '+(o?.requiredTrades?.includes(j)?'checked':'')+'> '+n+'</label>').join(' · ')+'</p>'+
 button('Submit for review','coreSubmitRequest',o?.id||0,'primary')+(o?button('Cancel edit','coreCancelEdit'):''))
}
export function readRequest(doc=document){
 const v=id=>doc.getElementById(id).value
 return {asset:+v('rwRequestAsset'),requestedBy:v('rwRequestedBy'),scope:v('rwScope'),priority:v('rwPriority'),serviceType:v('rwServiceType'),part:+v('rwComponent'),due:+v('rwDue'),failureCode:v('rwFailureCode'),causeCode:v('rwCauseCode'),remedyCode:v('rwRemedyCode'),documentRef:v('rwDocumentRef'),
 materials:Array.from({length:5},(_,part)=>({part,qty:+v('rwMaterial'+part)})).filter(m=>m.qty!==0),requiredTrades:[0,1,2].filter(j=>doc.getElementById('rwTrade'+j).checked)}
}
function equipmentDrawing(a){
 const items=componentBOM(a),colors=['#1c857e','#265b78','#8f5e29','#5750a0','#526776']
 return '<svg class="rw-concept-drawing" viewBox="0 0 680 225" role="img" aria-label="Conceptual functional layout of '+e(assetName(a))+'"><rect width="680" height="225" rx="8" fill="#eef7f8"/><text x="20" y="30" font-size="14" font-weight="700" fill="#183d49">'+e(assetName(a))+' · functional reference (not to scale)</text>'+items.map((m,j)=>'<g><rect x="'+(18+j*132)+'" y="65" width="120" height="85" fill="'+colors[j]+'" rx="8"/><text x="'+(78+j*132)+'" y="90" text-anchor="middle" fill="white" font-size="11" font-weight="700">'+e(m.name)+'</text><circle cx="'+(78+j*132)+'" cy="117" r="15" fill="none" stroke="white" stroke-width="3"/><text x="'+(78+j*132)+'" y="170" text-anchor="middle" font-size="10" fill="#183d49">'+e(m.sku)+'</text></g>'+(j<4?'<path d="M'+(138+j*132)+' 110h12" stroke="#183d49" stroke-width="3"/>':'')).join('')+'<text x="20" y="203" fill="#385b65" font-size="11">Fictional identification sketch; not a production or assembly drawing.</text></svg>'
}
export function documentDesk(record,kind,id){
 const key=kind+'-'+id,docs=record.documents||[]
 return '<p>Attach a local TXT, Markdown or CSV training note (≤32 KiB). Documents stay in the campaign file; no external upload.</p><label>Technical evidence <input type="file" accept=".txt,.md,.csv,text/plain,text/csv" id="rwDoc-'+key+'"></label>'+button('Attach document','coreDocAdd',key)+
 table('Hour|Document|Status|Action',docs.slice().reverse().map(d=>[d.at,e(d.name)+(d.kind?' · '+e(d.kind):''),d.archived?'Archived':'Current',button('Download','coreDocDownload',key+'-'+d.id)+(d.archived?'':button('Archive','coreDocArchive',key+'-'+d.id))]))
}
export function orderScope(s,o){
 const crew=workCrew(o),tools=workTools(o),mats=requiredMaterials(o)
 return '<details '+(o.documented&&o.state<5?'open':'')+'><summary>Job scope / material and labor record</summary>'+
 '<p><b>Request review:</b> '+e(o.approval||'Standard workflow')+' · '+e(o.requestedBy||'Plant work request')+' '+(o.reviewer?' · '+e(o.reviewer):'')+'</p>'+
 (o.scope?'<p><b>Job plan:</b> '+e(o.scope)+'</p>':'')+
 '<p>Activity: '+e(serviceCatalog[o.serviceType]?.name||'Component replacement')+' · Failure / cause / remedy: '+e([o.failureCode||'Unknown',o.causeCode||'Unverified',o.remedyCode||'Replace'].join(' / '))+'</p>'+
 '<p>Materials: '+(mats.map(m=>e(['Bearing','Drive','Sensor','Seal','Coupling'][m.part])+' × '+m.qty).join(', ')||'Consumables only / no spare')+' · Crew: '+(crew.map(j=>e(s.staff[j].name)).join(', ')||'Not assigned')+' · Shared tools: '+(tools.join(', ')||'None')+'</p>'+
 (o.documentRef?'<p>Linked job documentation: '+e(o.documentRef)+'</p>':'')+
 (o.estimatedCost!=null?'<p>Estimated '+money(o.estimatedCost)+' · estimated labor '+num(o.estimatedLabor)+' h.</p>':'')+
 (o.actualCost!=null?'<p>Actual '+money(o.actualCost)+' · variance '+money(o.costVariance)+' · actual labor '+num(o.actualLabor)+' h · verified health '+num(o.verifiedHealth)+'%.</p>':'')+
 (o.completionReport?'<p>Completion findings: '+e(o.completionReport)+'</p>':'')+documentDesk(o,'order',o.id)+
 (o.state===0?button('Edit detailed request','coreEditRequest',o.id):'')+
 (o.approval==='Pending'?button('Approve request','coreRequestReview',o.id,'primary')+button('Reject request','coreRequestReject',o.id):'')+
 (o.state===5?button('Create follow-up / reopen','coreReopen',o.id):'')+
 '</details>'
}
export function pmStrategyUI(a,s){
 const h=Math.max(0,100-Math.max(...a.wear)),p=a.servicePlan,policy=policySpecs[a.policy]||policySpecs[0],tgt=p?.threshold??32,wearRate=a.readings?.length>=2?Math.max(.005,(a.readings[0][4]-a.readings.at(-1)[4])/Math.max(1,a.readings.at(-1)[0]-a.readings[0][0])):.035
 const remaining=Math.max(0,(h-tgt)/wearRate),fit=profile(a)
 return box('Maintenance strategy decision · '+e(assetTag(a)),
 '<p><b>'+e(healthBand(h))+'</b> · health '+num(h)+'% · estimated hours until selected threshold '+num(remaining)+' (training projection; observed trend required to confirm). Equipment profile: illustrative Weibull shape '+fit[5]+', scale '+fit[6]+' h.</p>'+
 row(indexed('policy',policySpecs.map(x=>x.name),a.policy),number('Interval','Interval (meter units / months)',a.interval,1,87600),indexed('rwServiceBasis',['Calendar hours','Operating hours','Gross tonnes','Production cycles','Calendar months','Calendar or operating hours','Health threshold'],p?.basis??1),number('rwOperatingLimit','Combined operating-hour limit',p?.operatingLimit??500,1,87600),number('rwHealthThreshold','Health threshold %',tgt,10,95),number('rwLead','Predictive lead hours',p?.lead??72,1,720),select('rwPlanService',serviceKeys.map(k=>[k,serviceCatalog[k].name]),p?.service||plannedTask(a)),select('rwPlanOwner',s.staff.map((t,j)=>[j,t.name]),p?.owner??0),indexed('rwPlanTool',['No shared tool','Mill crane','Alignment kit','Thermal camera','Lift platform'],p?.tool??0))+
 '<p>Calendar-hour examples: daily 24, weekly 168. Calendar-month examples: monthly 1, quarterly 3, semiannual 6, annual 12. For combined frequency, either the calendar interval or operating-hour limit triggers service.</p><div id="rwPolicyExplanation" class="tip">'+e(policy.why)+' Trigger: '+e(policy.basis)+'.</div>'+
 '<label><input type="checkbox" id="rwPlanApproval"> Planner reviewed the task applicability, resource requirements and safety consequences.</label>'+
 button('Approve & save plan','pm','','primary')+button('Apply to same machines','fleet')+
 '<details><summary>Strategy decision tree and fictional model</summary><p>For critical equipment, select proactive or condition-monitoring tasks. For age-related deterioration, choose planned replacement. For measurable deterioration, choose a threshold or predictive lead time. Hidden protection failures require proof tests. Recurrent failures warrant engineering improvement rather than repeated replacement. Low-consequence equipment can be run to failure only after an acceptable recovery plan.</p>'+
 table('Strategy|Trigger|Typical activity',policySpecs.map(x=>[e(x.name),e(x.basis),e(serviceCatalog[x.task].name)]))+'</details>'+
 table('Approved revision|Policy|Basis|Interval|Health threshold|Activity|Created hour',(a.serviceRevisions||[]).slice().reverse().map(r=>[r.revision,e(policySpecs[r.policy]?.name),['Calendar h','Operating h','Tonnes','Cycles','Months','Calendar / op hours','Condition'][r.basis],r.interval,r.threshold+'%',e(serviceCatalog[r.service]?.name),r.created])))
}

export function oemAndCalibrationUI(s,a){
 const master=assetMaster(s,a),approved=approvedOEM(s,a),rows=a.oemRecords||[],cal=a.calibrationRecords||[]
 return box('OEM and instrument reference register',
 '<p>Current equipment identity: '+e(master.manufacturer)+' · '+e(master.model)+' · '+e(master.serial)+'. Import original authorized manufacturer data or a user-provided reference check; the simulator checks schema, units and asset applicability, not authenticity or certification. All use is for the training model.</p>'+
 '<details><summary>Supported inspection measurements / units</summary>'+table('Measurement key|Description|Unit|Direction|Default trainer limit',measurementCatalog.map(m=>[e(m[0]),e(m[1]),e(m[2]),e(m[3]),m[4]]))+'</details>'+
 button('Download blank OEM JSON template','coreOemTemplate',a.i)+
 '<label>OEM data JSON (≤64 KiB)<input type="file" accept=".json,application/json" id="rwOemFile"></label>'+button('Import OEM data','coreOemImport',a.i,'primary')+
 '<p>Active training limit revision: '+(approved?e(approved.documentReference+' · '+approved.revision):'No imported data currently applied; trainer limits remain illustrative.')+'</p>'+
 table('Imported date / hour|Document / source|Equipment|Limits|Status|Actions',rows.slice().reverse().map(o=>[o.at,e(o.documentTitle+' · '+o.documentReference+' rev '+o.revision+' · issue '+o.issuedDate+' · '+o.source)+(o.sha256?'<br><small>SHA-256 '+e(o.sha256)+'</small>':''),e(o.manufacturer+' '+o.model+(o.serial?' · '+o.serial:'')),o.limits.map(l=>e(l.measurement+' '+(l.direction==='min'?'≥':'≤')+' '+l.value+' '+l.unit)).join('<br>')||'PM recommendation only',e(o.status),button(a.oemActive===o.id?'Withdraw approval':'Approve training application','coreOemApprove',o.id)+(o.service?button('Adopt documented PM recommendation','coreOemPlan',o.id):'')]))+
 '<h4>Calibration / reference-check evidence</h4><p>Import instrument ID, certificate reference, measured and reference value, allowable tolerance and validity. A passing, current reference can be selected for explicit training correction; raw simulated observations are retained beside corrected values.</p>'+button('Download blank calibration JSON template','coreCalTemplate',a.i)+
 '<label>Calibration records JSON (≤64 KiB)<input type="file" accept=".json,application/json" id="rwCalibrationFile"></label>'+button('Import calibration records','coreCalImport',a.i,'primary')+
 table('Instrument / measurement|Reference|Observed|Error / tolerance|Validity|Record / provenance|Action',cal.slice().reverse().map(c=>[e(c.instrumentId+' · '+c.measurement),num(c.referenceValue)+' '+e(c.unit),num(c.observedValue)+' '+e(c.unit),num(c.error)+' / '+num(c.tolerance),c.pass?(s.h>c.validUntil?'Expired':'Pass · valid to H'+c.validUntil):'Fail',e(c.certificateReference+' · '+c.referenceStandard+' · '+c.engineer)+(c.sha256?'<br><small>SHA-256 '+e(c.sha256)+'</small>':''),button(a.activeCalibrations?.[c.measurement]===c.id?'Deactivate correction':'Use in training inspection','coreCalApprove',c.id)]))+
 '<p>Changes do not back-edit earlier inspection records. Nonconforming or expired selected corrections block new checklist acceptance until corrected or deactivated.</p>')
}
