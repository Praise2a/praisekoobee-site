const sections=[
 ['Structure and function',['Process item / system','Process step / operation','Work element / component','Function and requirement (include units)','Scope boundary / interfaces','Operating state']],
 ['Failure chain',['Failure mode','Local effect','Next-level effect','End user / safety / regulatory effect','Special characteristic / classification','Cause / failure mechanism','Evidence / source']],
 ['Existing controls and risk',['Current prevention controls','Current detection controls','Severity','Occurrence','Detection','Rating rationale / data','Risk disposition']],
 ['Action plan',['Recommended prevention action','Recommended detection action','Interim containment / escalation','Responsible owner','Target date','Status','Action reference']],
 ['Implementation and residual risk',['Action taken','Completion date','Verification method and acceptance criteria','Verification result / evidence ID','Revised prevention controls','Revised detection controls','Revised severity','Revised occurrence','Revised detection','Residual risk decision and rationale','Risk approver','Approval date','Control plan / work instruction update','Follow-up owner and date']]
]
const fields=sections.flatMap(a=>a[1])
const extraPF=['FMEA type','Model year / product family','Key date','Page / total','Original date']
const headerFields=[...extraPF,'Document number','Revision','Revision date','Status','Organization / site','Department','Customer / program','Product / line','System boundary and exclusions','Operating assumptions / mission','Scope and objective','Design / process reference','Applicable standard and edition','Customer-specific requirements','Rating criteria / revision','Prepared by','Cross-functional team','Responsible engineer','Review date','Reviewed by','Approval date','Approved by','Next review','Change history / reason']
const ratings=['Severity','Occurrence','Detection','Revised severity','Revised occurrence','Revised detection']
const dates=['Original date','Key date','Revision date','Review date','Approval date','Next review','Target date','Completion date']
const RPN=(row,j=0)=>{const v=ratings.slice(j,j+3).map(k=>Number(row[k]));return v.every(x=>Number.isInteger(x)&&x>=1&&x<=10)?v.reduce((a,b)=>a*b):null}
const empty=keys=>Object.fromEntries(keys.map(k=>[k,'']))
const dateNow=()=>new Date().toISOString().slice(0,10)
const storageKey='northline-reliability-v1'
function draft(){
 const i=idx('asset'),key='A'+(i+1)
 if(!files[key]){
 const meta={...empty(headerFields),'FMEA type':'Process FMEA','Page / total':'1 / 1','Original date':dateNow(),'Document number':'REL-PFMEA-'+String(i+1).padStart(2,'0'),Revision:'01','Revision date':dateNow(),Status:'Draft','Organization / site':'Northline Steel & Tube · simulated','Product / line':asset.name,'Scope and objective':'Review the functional failure of '+asset.name+' and define controls for the next operating year.','Operating assumptions / mission':'8,760 calendar hours. Replacement restores the component to new condition.','Applicable standard and edition':'IEC 60812:2018 · general reference, verification pending','Rating criteria / revision':'Training scale v1 · confirm against site procedure','Change history / reason':'01 · Initial simulation exercise'}
 const row={...empty(fields),ID:'F001','Process item / system':'Tube manufacturing','Process step / operation':asset.name,'Work element / component':asset.mode.split(' ')[0],'Function and requirement (include units)':'','Operating state':'Production','Failure mode':asset.mode,'Local effect':asset.effect,'Cause / failure mechanism':asset.cause,'Current prevention controls':asset.prevent,'Current detection controls':asset.detect,'Evidence / source':'Illustrative scenario only',Status:'Open'}
 files[key]={meta,rows:[row],sequence:1,selected:0}
 }
 return files[key]
}
function persist(){
 try{localStorage.setItem(storageKey,JSON.stringify(files));return 'Draft stored on this browser.'}catch{return 'Browser storage unavailable. Export your records before closing.'}
}
function validateFiles(data){
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error()
 const clean={}
 for(const [k,v] of Object.entries(data)){
 check(/^A[1-8]$/.test(k)&&v.rows.length>0&&v.rows.length<=500,'Invalid asset or row count.')
 const read=(o,keys)=>Object.fromEntries(keys.map(key=>{check(typeof o[key]==='string'&&o[key].length<(key==='Function and requirement (include units)'?40000:20000),'Invalid field.');return [key,o[key]]}))
 const rows=v.rows.map(t=>{
 const combined='Function and requirement (include units)'
 if(!Object.hasOwn(t,combined)){
  check(typeof t.Function==='string'&&typeof t['Requirement and units']==='string','Invalid function or requirement.')
  t={...t,[combined]:[t.Function,t['Requirement and units']].filter(Boolean).join('\n')}
 }
 return read(t,['ID',...fields])
 })
 check(rows.every(r=>/^F\d+$/.test(r.ID))&&new Set(rows.map(r=>r.ID)).size===rows.length,'Row IDs must be unique.')
 clean[k]={meta:read({...empty(extraPF),...v.meta},headerFields),rows,selected:0,sequence:Math.max(...rows.map(r=>+r.ID.slice(1)))}
 }
 return clean
}
function restoreRecords(){try{files=validateFiles(JSON.parse(localStorage.getItem(storageKey)||'{}'))}catch{}}
function entry(key,v,scope){
 const attrs=' aria-label="'+esc(key)+'" data-scope="'+scope+'" data-key="'+esc(key)+'"'
 let field
 if(ratings.includes(key))field='<select'+attrs+'>'+['',1,2,3,4,5,6,7,8,9,10].map(n=>'<option '+(String(n)===v?'selected':'')+'>'+n+'</option>').join('')+'</select>'
 else if(key==='Status')field='<select'+attrs+'>'+(scope==='meta'?['Draft','In review','Reviewed','Superseded']:['Open','Assigned','In progress','Implemented','Verified','Closed','Superseded']).map(x=>'<option '+(x===v?'selected':'')+'>'+x+'</option>').join('')+'</select>'
 else if(dates.includes(key))field='<input type="date"'+attrs+' value="'+esc(v)+'">'
 else if(key==='Function and requirement (include units)')field='<textarea rows="5" maxlength="39999" placeholder="State the task, limit and units"'+attrs+'>'+esc(v)+'</textarea>'
 else field='<textarea maxlength="8000"'+attrs+'>'+esc(v)+'</textarea>'
 return '<label>'+key+field+'</label>'
}
const pfCols=['Process step / function and requirements','Potential failure mode','Potential effects of failure','SEV','Classification','Potential causes','OCC','Current prevention controls','Current detection controls','DET','RPN','Recommended actions','Responsible owner','Target date','Action taken','Completion date','SEV','OCC','DET','RPN']
const pfGroups=[[1,3],[6],[7,8,9],[15],[10],[11],[16],[13],[14],[17],[],[20,21],[23],[24],[27],[28],[33],[34],[35],[]]
const pfMeta=['FMEA type','Item / process','Model year / product family','Process responsibility','Key date','Core team','FMEA number','Page / total','Prepared by','Original date','Revision date']
const pfKeys=['FMEA type','Product / line','Model year / product family','Responsible engineer','Key date','Cross-functional team','Document number','Page / total','Prepared by','Original date','Revision date']
function pfMatrix(d,print=false){
 const head=pfKeys.map((key,j)=>print?'<div><b>'+pfMeta[j]+'</b> · '+esc(d.meta[key]||'—')+'</div>':entry(key,d.meta[key],'meta').replace('<label>'+key+'<','<label>'+pfMeta[j]+'<')).join('')
 const narrow=j=>[3,6,9,10,16,17,18,19].includes(j)
 const body=d.rows.map((r,i)=>'<tr>'+pfGroups.map((keys,j)=>{
 const risk=!keys.length
 const cell=risk?'<output id="pf'+i+'x'+j+'">'+(RPN(r,j===10?0:3)??'—')+'</output>':keys.map(k=>{
 const key=fields[k]
 return print?esc(r[key]||'—'):entry(key,r[key],'row').replace('data-scope','data-index="'+i+'" data-scope')
 }).join(print?'<br>':'')
 return '<td class="'+(risk?'riskCell':'')+'" data-label="'+(j>=14?'After action · ':'')+pfCols[j]+'">'+(j===0?'<b>'+r.ID+'</b>':'')+cell+(j===0&&!print?'<button data-remove="'+i+'">Remove row</button>':'')+'</td>'
 }).join('')+'</tr>').join('')
 return '<div class="relPF"><h3>Process failure mode and effects analysis</h3><div class="formgrid">'+head+'</div><div class="pfScroll"><table><colgroup>'+pfCols.map((_,j)=>'<col class="'+(narrow(j)?'narrow':'')+'">').join('')+'</colgroup><thead><tr><th colspan="11">Current process risk</th><th colspan="3">Action plan</th><th colspan="6">Action results</th></tr><tr>'+pfCols.map((v,j)=>'<th class="'+(narrow(j)?'narrow':'')+'">'+v+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table></div></div>'
}
function recordEditor(){
 const d=draft(),row=d.rows[d.selected]
 if(!d.meta['FMEA type'])d.meta['FMEA type']='Process FMEA'
 const form=$('form')
 form.innerHTML=note('Process FMEA · controlled training draft. Use one row per cause, effect and control combination. Confirm applicable ratings and requirements with the responsible team. This record is not authorization to operate.')+
 pfMatrix(d)+
 '<details><summary>1 · Document control, scope, team and revision history</summary><div class="formgrid">'+headerFields.filter(k=>!pfKeys.includes(k)).map(k=>entry(k,d.meta[k],'meta')).join('')+'</div></details>'+
 '<details><summary>2 · Training rating guide and escalation rules</summary><p>Apply your approved rating tables before operational use. Illustrative severity ranges are 1 negligible, 2–3 minor disruption, 4–6 loss of performance, 7–8 loss of primary function, 9–10 safety or regulatory consequences. Occurrence increases from 1 remote through 5 occasional to 10 recurrent. Detection increases from 1 almost certain detection through 5 moderate to 10 no effective detection. Document the basis for every rating. Escalate potential safety effects independently of RPN. Reduce severity only when the consequence changes.</p><p>RPN = S × O × D. This product is separate from AIAG &amp; VDA Action Priority. No proprietary AP table is assumed.</p></details>'+
 '<div class="fields">'+select('rowID','Selected row for details and risk review',d.rows.map(t=>t.ID+' · '+(t['Failure mode']||'New failure mode').slice(0,45)),d.selected)+'<button id="newRow">Add row</button><button id="copyRow">Add related cause</button></div><div id="scores"></div>'+
 sections.map(([title,keys],i)=>'<details ><summary>'+title+'</summary><div class="formgrid">'+keys.filter(k=>!pfGroups.flat().includes(fields.indexOf(k))).map(k=>entry(k,row[k],'row')).join('')+'</div></details>').join('')+
 '<p id="saved" class="note"></p><div class="toolbar"><button class="primary" id="sheet">Export complete PFMEA ↓</button><button id="print">Print full record / PDF</button></div>'
 function update(){
 const a=RPN(row),b=RPN(row,3)
 const warnings=[]
 if(+row.Severity>=9||+row['Revised severity']>=9)warnings.push('Escalate safety and regulatory effects regardless of score.')
 if(b&&+row['Revised severity']<+row.Severity)warnings.push('Document the design change that reduced the consequence.')
 if(row['Target date']&&row['Target date']<dateNow()&&!['Closed','Superseded'].includes(row.Status))warnings.push('Action overdue.')
 if(row.Status==='Closed'&&(!a||!b||!row['Action taken']||!row['Verification result / evidence ID']||!row['Risk approver']||!row['Approval date']))warnings.push('Closure incomplete. Ratings, evidence or approval missing.')
 $('scores').innerHTML=cards([['Original RPN',a??'Unrated'],['Revised RPN',b??'Unrated'],['RPN change',a&&b?b-a:'—'],['Blank row fields',fields.filter(k=>!row[k].trim()).length]])+warnings.map(t=>note(t,true)).join('')
 $('saved').textContent=persist()+' Save case exports editable FMEA records for all eight asset slots with data. Simulation progress is session-only.'
 }
 form.oninput=e=>{
  const {key,scope,index}=e.target.dataset
  if(!key)return
  const target=index==null?row:d.rows[index]
  ;(scope==='meta'?d.meta:target)[key]=e.target.value
  if(index!=null){
   for(const j of [10,19])$('pf'+index+'x'+j).textContent=RPN(target,j===10?0:3)??'—'
   if(key==='Failure mode')$('rowID').options[index].textContent=target.ID+' · '+target[key].slice(0,45)
  }
  update()
 }
 form.querySelectorAll('[data-remove]').forEach(button=>button.onclick=()=>{
  const i=Number(button.dataset.remove)
  if(!confirm('Remove '+d.rows[i].ID+' and its details?'))return
  d.rows.splice(i,1)
  if(!d.rows.length)return add(false)
  d.selected=Math.max(0,d.rows.indexOf(row))
  recordEditor()
 })
 $('rowID').onchange=()=>{d.selected=idx('rowID');recordEditor()}
 function add(copy){
 const next=empty(fields);next.ID='F'+String(++d.sequence).padStart(3,'0');next.Status='Open'
 if(copy)for(const key of fields.slice(0,fields.indexOf('Cause / failure mechanism')))next[key]=row[key]
 d.selected=d.rows.push(next)-1;recordEditor()
 }
 $('newRow').onclick=()=>add(false);$('copyRow').onclick=()=>add(true)
 $('sheet').onclick=()=>csv('PFMEA-'+d.meta['Document number'],[[...headerFields,'ID',...fields.map(k=>k==='Status'?'Action status':k),'RPN','Revised RPN'],...d.rows.map(r=>[...headerFields.map(k=>d.meta[k]),r.ID,...fields.map(k=>r[k]),RPN(r),RPN(r,3)])])
 $('print').onclick=()=>{
 const paper=document.createElement('div');paper.id='paper'
 const block=(obj,keys)=>'<div class="formgrid">'+keys.map(k=>'<div><b>'+k+'</b><br>'+esc(obj[k]||'—')+'</div>').join('')+'</div>'
 paper.innerHTML='<style>@page{size:A3 landscape;margin:12mm}</style><h1>Process FMEA · Training record</h1>'+pfMatrix(d,true)+'<h2 style="break-before:page">Document control</h2>'+block(d.meta,headerFields)+d.rows.map(r=>'<article><h2>'+r.ID+' · '+esc(r['Failure mode'])+'</h2><p>Original RPN '+(RPN(r)??'—')+' · Revised RPN '+(RPN(r,3)??'—')+'</p>'+sections.map(([t,keys])=>'<h3>'+t+'</h3>'+block(r,keys)).join('')+'</article>').join('')
 document.body.append(paper);window.print();paper.remove()
 }
 update()
}
function risk(){
 $('form').innerHTML='<p>Model a cooling circuit with two independent pumps, a shared supply and a common-cause outage. Enter mission reliability for each item.</p><div class="fields">'+number('p1','Pump A',.96)+number('p2','Pump B',.93)+number('supply','Supply',.99)+number('common','Common outage probability',.01)+select('logic','Pump logic',['Either pump runs','Both pumps required'])+'<button id="solve">Recalculate</button></div>'
 $('solve').onclick=()=>{
 try{
 const a=num('p1',0,1),b=num('p2',0,1),s=num('supply',0,1),q=num('common',0,1),both=idx('logic')
 const pair=both?a*b:1-(1-a)*(1-b),R=(1-q)*s*pair
 const block=(x,y,t)=>'<rect x="'+x+'" y="'+y+'" width="112" height="36" rx="5" fill="#e0f1ed" stroke="#13796b"/><text x="'+(x+56)+'" y="'+(y+22)+'" text-anchor="middle">'+t+'</text>'
 $('output').innerHTML=cards([['System reliability',pct(R)],['Top event probability',pct(1-R)],['Pump subsystem',pct(pair)]])+
 '<h3>Reliability block diagram</h3><svg viewBox="0 0 570 150"><path d="M4 75H290 '+(both?'H565':'V31H468V119H290V75 M468 75H566')+'" stroke="#165063" fill="none" stroke-width="2"/>'+block(15,57,'Supply')+block(151,57,'Shared barrier')+block(both?297:323,both?57:13,'Pump A')+block(both?437:323,both?57:101,'Pump B')+'</svg><h3>Fault tree · loss of cooling</h3>'+note('TOP · OR gate → supply failure, common outage, or pump subsystem failure.<br>Pump subsystem · '+(both?'OR':'AND')+' gate → A fails '+(both?'or':'and')+' B fails.')+
 '<p>Minimal cut sets · {Supply}, {Common}, '+(both?'{A}, {B}':'{A, B}')+'. The shared barrier represents survival of the common outage event. Pump reliabilities are conditional on shared services being available. No repair or standby switching delay during the mission.</p>'
 }catch(e){$('output').textContent=e.message}
 };$('solve').click()
}
