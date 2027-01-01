import {names as choices} from './identify.js'
import {graphs} from './graphs.mjs?v=output1'
import {companion} from './companion.mjs'
import {when} from './when.mjs'
import {studyFor} from './teaching.js?v=life52'
import {reportFile,decorate} from './workbookReport.js?v=analyticsname1'
import {academy} from './exams.js?v=checks56'
import {minitab} from './worksheet.js?v=graph29'
import {training} from './curriculum.js?v=cases1'
import {lessonsPlus,setup,guidePlus,workshop,figure} from './workshop.js?v=checks56'
const extra=i=>lessonsPlus[i-49]
import {countCap,countPlot} from './countCap.js?v=steps23'
import {agreement,agreementPlot} from './agreement.js?v=laney21'
import {msa,msaPlot} from './msa.js?v=msa32'
let gageData=[]
import {advanced,advancedPlot,advancedReport} from './advanced.js?v=charts1'
let coating
const positiveStudy=i=>i>=35&&i<=37
import {capability,capabilityReport,capabilityPlot} from './capability.js?v=laney21'
import {attributes,attributeReport,attributePlot} from './attributes.js?v=checks56'
import {rules} from './signals.js?v=laney21'
let inspections
let operations
const additionalSheets={}
const exampleFor=i=>extra(i)?.file?additionalSheets[extra(i).key]:i>=49?operations:i>=45?inspections:i>=39?gageData[i-39]:positiveStudy(i)?coating:i>=30&&i<=33?inspections:i>=27?controlData:example
function selectedTests(){return [...document.querySelectorAll('#testChoices input:checked')].map(el=>+el.value)}
import {control,controlPlot,controlReport} from './control.js?v=laney21'
let controlData
const planning=i=>i>=18&&i<27
import {designs,design,designReport} from './design.js?v=laney21'
import {plan,planReport,planPlot} from './power.js?v=laney21'
import {spreadPlot} from './report.js?v=laney21'
const countStudy=i=>i===13||i===14
import {rates,rateReport,ratePlot} from './rates.js?v=laney21'
import {procedure as guide} from './procedures.js?v=charts1'
import {report} from './report.js?v=laney21'
import {foundation} from './notation.js?v=laney21'
import {studies} from './studies.js?v=charts1'
import {analyze,lessons,fmt} from './methods.js?v=qa20261228'
import {esc,plot} from './plot.js?v=fit46'
const $=id=>document.getElementById(id),dialog=document.querySelector('dialog')
let columns,rows,model,example,done=new Set(),k=0
try{done=new Set(JSON.parse(localStorage.getItem('sel.progress')||'[]'))}catch{}
const operationNames=['Sample','Strip_mm','Shift','Wall_mm','Reference_mm','Line','Decision','Coil','Indication','Dispatch_t','Weld_defects','Weld_metres','Hold_event','Incoming_fraction','Bearing_hours','Failed','Incident_day','Incident_time_days']
for(const a of lessonsPlus){
 a.lesson.topic=a.topic;a.lesson.family=a.family;a.lesson.field=a.field;lessons.push(a.lesson)
 studies.push(studyFor(a,a.file?.[1]||operationNames))
}
let refreshPath
const score=()=>{$('score').textContent=done.size+' / '+lessons.length;refreshPath?.()}
score()
$('method').innerHTML=lessons.map(([s],i)=>'<option value="'+i+'">'+s+'</option>').join('')
const removed=[]
function load(data,name,swap=false){
 const [header,...body]=data.map(r=>r.map(c=>c instanceof Date?c.toISOString():String(c??'').trim()))
 if(!header?.length||header.some(c=>!c)||new Set(header).size!==header.length||!body.length)throw Error('Provide unique column headings and data rows.')
 if(body.length>2000||header.length>30||body.some(r=>r.length!==header.length))throw Error('Use a rectangular worksheet up to 2,000 rows and 30 columns.')
 $('sigma').value=''
 removed.length=0
 columns=header;rows=body
 $('filename').textContent=name
 for(const id of ['response','factor','gageExtra','standardCol'])$(id).innerHTML=columns.map((c,i)=>'<option value="'+i+'">'+esc(c)+'</option>').join('')
 $('response').value=columns.length-1
 $('factor').value=Math.max(0,columns.length-2)
 if(swap){sheet();return}
 $('method').value=columns.length<2?1:0
 $('mode').selectedIndex=0
 sheet();method()
}
function sheet(){
 $('undo').hidden=!removed.length
 $('undo').disabled=$('add').disabled=rows.length>=2000
 $('size').textContent=rows.length+' rows × '+columns.length
 $('sheet').innerHTML='<table><thead><tr><th>#</th>'+columns.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr><td><button data-remove="'+i+'" aria-label="Remove row '+(i+1)+'" title="Remove row '+(i+1)+'">−</button>'+(i+1)+'</td>'+r.map((v,j)=>'<td><input aria-label="Row '+(i+1)+' '+esc(columns[j])+'" data-row="'+i+'" data-col="'+j+'" value="'+esc(v)+'"></td>').join('')+'</tr>').join('')+'</tbody></table>'
}
function invalidate(reason='Data or settings changed. Run analysis to update the report.'){
 levels()
 $('pointInfo').hidden=true
 $('waiting').textContent=''
 $('exportBox').hidden=true;model=null;if(step===7)showStep(step);$('msg').textContent=reason;$('result').textContent='';$('plot').textContent='';$('counts').textContent='';$('heading').textContent='';$('actions').hidden=$('settings').hidden=true
}
function refreshRows(index){
 sheet()
 showStep(step)
 invalidate()
 const buttons=$('sheet').querySelectorAll('[data-remove]')
 const focus=buttons[Math.min(index,buttons.length-1)]||$('undo')
 focus.focus({preventScroll:true})
 focus.closest('tr')?.scrollIntoView({block:'nearest'})
}
$('sheet').onclick=e=>{
 const button=e.target.closest('[data-remove]')
 if(!button||challenge())return
 const index=Number(button.dataset.remove)
 removed.push({index,row:rows.splice(index,1)[0]})
 refreshRows(index)
}
$('undo').onclick=()=>{
 if(challenge()||!removed.length||rows.length>=2000)return
 const {index,row}=removed.pop()
 rows.splice(index,0,row)
 refreshRows(index)
}
$('sheet').oninput=e=>{const d=e.target.dataset;rows[d.row][d.col]=e.target.value;showStep(step);invalidate()}
$('add').onclick=()=>{if(rows.length>=2000)return;rows.push(columns.map(()=>''));sheet();showStep(step);invalidate();$('sheet').querySelector('tr:last-child td input').focus()}
const guided=()=>$('mode').selectedIndex===0
const challenge=()=>$('mode').selectedIndex===2
const sample=()=>[...Object.values(additionalSheets),operations,example,controlData,inspections,coating,...gageData].some(data=>JSON.stringify([columns,...rows])===JSON.stringify(data))
const steps=['Overview','Problem Statement','Theory','Data Collection','Minitab Procedure','Analysis','Graphs','Interpretation','Recommendations','Assessment']
let step=1
function interpret(){
 const {all,groups,keys,data,note}=model
 if(k>=13)return model.note
 if(model.comparison)return 'Estimate = '+fmt(model.comparison.estimate)+' · Interval ['+fmt(model.comparison.lower)+', '+fmt(model.comparison.upper)+']. '+note
 if(k===0)return note+' '+keys.map((key,j)=>key+' · x̄ = '+fmt(groups[j].m)).join(' · ')+'.'
 if(k===1)return 'Mean x̄ = '+fmt(all.m)+' · Median x̃ = '+fmt(all.med)+' · Standard deviation s = '+fmt(all.s)+'.'
 if(k===2)return 'The '+all.n+' observations range from '+fmt(all.lo)+' to '+fmt(all.hi)+'. Compare the frequencies across that range.'
 if(k===3)return 'Interquartile ranges · '+groups.map((g,j)=>keys[j]+' = '+fmt(g.q3-g.q1)).join(' · ')
 if(k===4)return 'Observed ranges · '+groups.map((g,j)=>keys[j]+' = '+fmt(g.lo)+' to '+fmt(g.hi)).join(' · ')
 if(k===5)return 'Pearson r = '+fmt(model.tables[0][2][0][1])+'. '+note
 if(k===8||k===9)return 'A² = '+fmt(model.normal.ad)+'. '+note
 if(k===6)return 'x̄ − μ₀ = '+fmt(all.m-$('target').valueAsNumber)+'. '+note
 return 'Expected change per +0.01 X = '+fmt(.01*model.slope)+' units of Y. '+note
}
function showStep(i){
 step=i
 $('toolUsage').textContent=when[k]
 const a=studies[k], [name,path,procedure,concept,q,,wrong]=lessons[k]
 const sections=[
  [name,a.title,a.aim,'Why this method?',a.why],
  [a.title,'Problem statement',a.problem,'Business impact',a.impact,'Study objective',a.aim],
  ['Method selection',name,a.why,'Mathematical foundation',extra(k)?katex.renderToString(extra(k).formula,{displayMode:true,trust:false}):foundation(k),'Conditions and limits',concept],
  k>=18?['Sampling plan','Sampling units',a.sample]:countStudy(k)?['Sampling plan','Count inspection outcomes',a.sample,'Check the design','Use independent random samples and one consistent rejection rule. Avoid repeated trials on the same tube.']:['Sampling plan','Measurement system','Use a calibrated ultrasonic thickness gage at a defined position. Verify repeatability and reproducibility. Keep the original readings and investigate missing values.', 'Sampling units',a.sample,'Before expanding the study','Define the smallest meaningful change and justify sample size using precision or power. The 15 synthetic tubes illustrate the workflow.'],
  [name+' in Minitab'],
  extra(k)?['Run the analysis','Example inputs',a.sample,'Analysis settings',extra(k).guide]:k>=45?['Run the analysis','Inspection plan',a.sample]:k>=39?['Run the analysis','Measurement plan',a.sample]:positiveStudy(k)?['Run the analysis','Positive readings',a.sample]:k>=34?['Run the analysis','Specifications','Enter engineering limits and a target in the same units as the response. Use size 1 for individual readings, 2–8 for Rbar or 9–100 for Sbar. Run the analysis.']:k>=27?['Run the analysis','Production sequence','Select a numeric response in time order. Keep consecutive rows together and run the analysis.']:planning(k)?['Run the analysis','Study design','Choose a quantity to solve for. Enter the remaining assumptions and run the analysis.']:countStudy(k)?['Run the analysis','Summarized data','Enter the event and trial counts. Check the confidence level and select Run analysis.']:['Run the analysis','Worksheet','Review your columns and settings below. Select Run analysis to calculate the current results.'],
  ['Read the figure','Graph guide',extra(k)?a.read:concept,'Check the evidence','Use the worksheet units and verify the axis scales. Select a plotted observation with a tooltip to inspect its value.'],
  ['Interpret the evidence','Reading the results',a.read,'Decision check',done.has(k)?lessons[k][7]:'State which numerical result would change your recommendation.'],
  ['Engineering decision','Follow-up and verification',a.act],
  ['Check your reasoning','Independent practice','Save a baseline report. Repeat on another lot or change one input on a copy. Record the numerical change, explain whether the action changes and identify one limitation.','Common mistake to avoid',done.has(k)?wrong:'Complete the knowledge check before reviewing the misconception.','Assessment',q]
 ]
 const [title,...parts]=sections[i]
 const detail=i===4?(extra(k)?guidePlus(extra(k),operationNames):guide(k)):parts.map((v,j)=>i===2&&j===3?'</p>'+v:j%2?' <span>'+v+'</span></p>':'<p><b>'+v+'</b>').join('')
 const hint=!guided()&&![1,5,9].includes(i)
 const live=i===7?(model?'<p class="note">'+esc(interpret())+'</p>':'<p>Run the current worksheet to see its interpretation.</p>'):''
 $('brief').innerHTML=live+'<h2>'+title+'</h2>'+(hint?'<details><summary>Show optional hint</summary>'+detail+'</details>':detail)+
 '<small>'+(extra(k)&&sample()?'Synthetic ERW mill · '+esc(extra(k).file?.[1].join(' · ')||'Operations worksheet'):positiveStudy(k)?'Positive measurements · Example coating thickness in µm.':k>=30&&k<=33?'Inspection data · One row per sample in time order.':planning(k)?'Prospective study · Uses planning assumptions only.':countStudy(k)?'Synthetic inspection case · Calculations use the entered counts only.':sample()?'Synthetic ERW pipe mill case · Measurements in mm':'Example case only · The worksheet has changed. Check the units, sampling plan and study question before applying this guidance.')+'</small>'
 Array.from($('steps').children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
}
steps.forEach((name,i)=>{
 const b=$('steps').children[i]||document.createElement('button');b.textContent=name;b.disabled=true
 b.onclick=()=>{
  showStep(i)
  if(i===5){$('method').focus();$('method').scrollIntoView({block:'center'})}
  if(i===6){if(!model)run();$(model?'plot':'msg').scrollIntoView({block:'center'})}
  if(i===9){$('lesson').hidden=false;$('lesson').scrollIntoView({block:'center'})}
 }
 if(!b.isConnected)$('steps').append(b)
})
$('case').innerHTML=studies.map((s,i)=>'<option value="'+i+'">'+esc(s.title)+'</option>').join('')
$('choice').innerHTML='<option value="">Select a method</option>'+[...$('method').options].sort((a,b)=>a.text.localeCompare(b.text)).map(o=>o.outerHTML).join('')
function startCase(){
 const index=+$('case').value,a=studies[index]
 // The unseen case must use its own worksheet, not the previous lesson's sample.
 // Keep the sample read-only while the learner selects and defends a method.
 if(exampleFor(index)!==undefined){
  load(exampleFor(index),'Pipe mill · Investigation worksheet',true)
  for(const cell of document.querySelectorAll('#sheet input'))cell.readOnly=true
 }
 document.body.classList.toggle('countStudy',noSheet(index))
 $('prompt').innerHTML='<p>'+a.problem+'</p><p>'+a.aim+'</p><small>Synthetic pipe mill data</small>'
 $('reason').value=$('judgment').textContent=$('choice').value=''
 document.body.classList.add('blind')
 invalidate('')
}
$('case').onchange=startCase
$('mode').onchange=()=>{
 if(challenge()&&!sample()){
  if(!confirm('The challenge uses the original example. Replace the current sheet? Export first to keep your edits.')){$('mode').selectedIndex=0;method();return}
  load(example,'Pipe mill · Wall thickness');$('mode').selectedIndex=2
 }
 if(challenge())$('case').selectedIndex=Math.floor(Math.random()*studies.length)
 method()
}
$('choice').onchange=$('reason').oninput=()=>{
 $('judgment').textContent=''
 document.body.classList.add('blind')
 invalidate('')
}
$('submit').onclick=()=>{
 if(!$('choice').value||$('reason').value.trim().length<15){$('judgment').textContent='Choose a method and explain your reasoning in at least 15 characters.';return}
 if($('choice').value!==$('case').value){$('judgment').textContent='Try another primary method. Consider whether the objective asks for a test, a prediction or a specific visual comparison.';return}
 $('method').value=$('choice').value
 method(true)
 $('judgment').textContent='Method matches this exercise. Self-review your explanation against the rationale below. '+studies[k].why+' Review your inputs and run the study.'
}
function levels(reset=false){
 if(![10,16].includes(k))return
 const keys=[...new Set(rows.map(r=>r[$('factor').value].trim()).filter(Boolean))]
 for(const [i,id] of ['first','second'].entries()){
  const el=$(id),old=el.value
  el.replaceChildren(...keys.map(v=>new Option(v,v)))
  el.value=!reset&&keys.includes(old)?old:keys[i]??''
 }
}
const countFields=['e1','n1','e2','n2','p0']
function resetCounts(){
 const vals=k===13?[27,450,12,420,.04]:[24,400,12,420,.04]
 countFields.forEach((id,i)=>$(id).value=vals[i])
}
function inputs(){
 return [['e1','n1'],['e2','n2']].map(pair=>pair.map(id=>$(id).valueAsNumber))
}
$('resetCounts').onclick=()=>{resetCounts();if(guided())run();else invalidate()}
for(const id of countFields){
 $(id).oninput=()=>invalidate('Counts changed. Run analysis to update the report.')
 $(id).onchange=()=>{if(guided())run()}
}
const noSheet=i=>countStudy(i)||planning(i)
function setupPlan(reset){
 const spec=designs[k-22]
 $('planG').parentElement.hidden=k!==26
 $('planDir').parentElement.hidden=true
 $('planD').parentElement.firstChild.nodeValue=spec?spec[1]:'Difference |Δ| (mm)'
 $('solve').options[2].textContent=spec?spec[1]:'Detectable difference'

 $('planN').parentElement.firstChild.nodeValue=k===20?'Sample size per group':k===21?'Number of complete pairs':'Sample size'
 $('planS').parentElement.firstChild.nodeValue=['Known σ','Planning SD','Common within-group SD','SD of paired differences'][k-18]+' (mm)'

 if(reset){
  $('solve').value='n'
  $('planG').value=3
  $('planDir').value=k===22||k===23||k===24?'lower':'upper'
  ;[spec?.[4]??30,spec?.[5]??.01,.9,spec?.[6]??.02,.05].forEach((v,i)=>$('plan'+'NDPSA'[i]).value=v)
 }
 $('planS').parentElement.hidden=!!spec&&!spec[2]
 if(spec){
  $('planS').parentElement.firstChild.nodeValue=spec[2]||''
  $('planN').parentElement.firstChild.nodeValue=[23,25,26].includes(k)?'Sample size per group':'Sample size'
  $('planDir').parentElement.hidden=k===26||$('solve').value!=='d'
 }
 for(const id of 'NDP')$('plan'+id).parentElement.hidden=$('solve').value===id.toLowerCase()
}
$('planning').oninput=()=>{setupPlan(false);invalidate()}
$('planning').onchange=()=>{if(guided())run()}
$('resetPlan').onclick=()=>{setupPlan(true);invalidate();if(guided())run()}
function method(unlocked=false){
 $('caseGuide').hidden=true
 const previous=k
 $('method').disabled=challenge()
 for(const cell of document.querySelectorAll("#sheet input"))cell.readOnly=challenge()
 document.body.classList.toggle('blind',challenge()&&unlocked!==true)
 $('challenge').hidden=!challenge()
 $('toolUsage').parentElement.hidden=$('steps').hidden=$('brief').hidden=challenge()
 $('badge').textContent=challenge()?'Independent investigation':'Study brief · '+(+$('method').value+1)+' of '+lessons.length
 if(challenge()&&unlocked!==true){startCase();return}
 k=Number($('method').value)
 if(sample()&&columns[0]!==exampleFor(k)[0][0]){
  load(exampleFor(k),extra(k)?.file?extra(k).file[0]:extra(k)?'Pipe mill · Operations':k>=45?'Pipe mill · Inspections':k>=39?'Pipe mill · Measurement study':positiveStudy(k)?'Pipe mill · Coating thickness':k>=27?'Pipe mill · Control charts':'Pipe mill · Wall thickness',true)
  for(const cell of document.querySelectorAll('#sheet input'))cell.readOnly=challenge()
 }
 $('gageExtra').parentElement.hidden=![39,41,43,44].includes(k)
 $('gageExtraLabel').textContent=k===44?'Appraiser (X₂)':[39,43].includes(k)?'Operator (X₂)':'Reference column (X)'
 $('standardCol').parentElement.hidden=k!==44
 $('standardLabel').textContent=extra(k)?.key==='stations'?'Station (X₃)':'Known standard'
 $('gageRef').parentElement.hidden=![40,42].includes(k)
 $('gageWidth').parentElement.hidden=![39,40,41,43].includes(k)
 $('gageWidthLabel').textContent=k===41?'Process variation (6σ)':'Tolerance width (USL − LSL)'
 if(k>=39&&(previous!==k||challenge())){
  $('gageRef').value=5
  $('gageWidth').value=k===41?.12:.10
 }
 $('capSettings').hidden=![34,35,38].includes(k)
 $('nominal').parentElement.hidden=k===35
 $('lifeOptions').hidden=true
 $('compareFits').hidden=k!==36
 $('dist').parentElement.hidden=k!==35
 $('lambda').parentElement.hidden=k!==37
 if(previous!==k||challenge()){
  $('dist').value='Lognormal'
  $('lambda').value='auto'
 }
 $('subgroup').min=k>=34?1:2
 $('subgroup').parentElement.hidden=k>=39||k<28||(k>=30&&k<=33)||positiveStudy(k)
 if(k>=34&&(previous!==k||challenge())){
  $('lsl').value=extra(k)?.key==='bwcap'?47:k===35?50:4.95
  $('nominal').value=extra(k)?.key==='bwcap'?50:5
  $('usl').value=extra(k)?.key==='bwcap'?53:k===35?180:5.05
 }
 $('special').hidden=k<27||k>=34&&k<47
 if(k>=27&&(previous!==k||challenge())){
  $('testChoices').innerHTML=rules.slice(0,k>=47||k>=30&&k<=33?4:8).map((name,i)=>'<label><input type="checkbox" value="'+(i+1)+'" '+(i?'':'checked')+'>'+ (i+1)+' · '+name+'</label>').join('')
  $('testHint').textContent=(k<30?'Tests 5–8 apply only to the upper chart. ':'')+'More tests increase false alarms. Select before reviewing data.'
 }
 if(previous!==k||challenge())$('subgroup').value=k===29?10:5
 document.body.classList.toggle('countStudy',noSheet(k))
 $('planning').hidden=!planning(k)
 $('download').hidden=planning(k)
 if(planning(k)&&(previous!==k||challenge()))setupPlan(true)
 $('rates').hidden=!countStudy(k)
 $('sample2').hidden=k!==14
 $('baseRate').hidden=k!==13
 $('response').parentElement.hidden=noSheet(k)
 if(countStudy(k)&&(previous!==k||challenge()))resetCounts()
 $('download').textContent=countStudy(k)?'Export counts':'Export CSV'
 $('axisMin').value=$('axisMax').value=''
 $('fitOptions').hidden=k!==7
 $('refOptions').hidden=![0,3,4,5,7].includes(k)
 $('bands').selectedIndex=0;$('referenceY').value=''
 $('chartSub').value=$('chartFoot').value=$('custom').value=''
 $('alternate').checked=false
 $('intervalSwitch').hidden=![6,10,11,12].includes(k)
 $('by').hidden=![0,3,4,5,7,10,11,16,17,30,31,33,39,41,43,44,45,46,47,48].includes(k)
 $('levels').hidden=![10,16].includes(k)
 $('known').hidden=k!==12
 $('ylabel').textContent=(k===45||k===47)?'Defectives (Y)':(k===46||k===48)?'Defects (Y)':k>=30&&k<=33?'Count (Y)':k===11?'First reading (Y₁)':'Response (Y)'
 $('nullLabel').textContent=k===15?'Hypothesized σ₀':k===16?'Hypothesized ratio σ₁/σ₂':[10,11].includes(k)?'Hypothesized difference (Δ₀)':'Target mean (μ₀)'
 if(previous!==k){$('target').value=k===15?0.02:k===16?1:[10,11].includes(k)?0:5;$('sigma').value=''}
 $('xlabel').textContent=k>=45?'Sample size column':k===44?'Sample (X₁)':k===43?'Batch (X₁)':k===39?'Part (X₁)':k===41?'Part ID':k>=30&&k<=33?(k===33?'Exposure column':'Inspected count column'):k===11?'Second reading (Y₂)':[5,7].includes(k)?'Predictor (X)':'Factor (X)'
 if(sample()){
  if(k>=39)$('gageExtra').value=2
  if(k===44)$('standardCol').value=3
  $('factor').value=(k===45||k===47)?1:(k===46||k===48)?5:k>=39?0:k>=30&&k<=33?[1,7,0,5][k-30]:k===11?3:[5,7].includes(k)?1:2
  $('response').value=(k===45||k===47)?2:(k===46||k===48)?6:k>=30&&k<=33?[2,3,4,6][k-30]:k>=27?1:k===11?1:[12,15].includes(k)?4:3
  $('target').value=k===15?0.02:k===16?1:[10,11].includes(k)?0:5
  $('sigma').value=0.02
  $('level').value=95
 }else if([5,7].includes(k)&&!rows.every(r=>Number.isFinite(+r[$('factor').value])))$('factor').value=0
 levels(true)
 $('param').hidden=![6,10,11,12,15,16].includes(k);$('confidence').hidden=![0,6,7,8,9,10,11,12,13,14,15,16,17].includes(k)
 if(extra(k))setup(extra(k),columns,$,sample())
 const [title,path,steps,concept,q,right,wrong,why]=lessons[k]
 $('lesson').innerHTML='<span class="tag">Assessment · '+(k+1)+' of '+lessons.length+'</span><h3>Knowledge check</h3><p>'+q+'</p><div id="options"></div><p role="status" id="feedback"></p>'
 $('teach').click()
 showStep(1)
 const answers=[right,wrong]
 if(k%2===0)answers.reverse()
 for(const answer of answers){
  const b=document.createElement('button');b.textContent=answer
  b.onclick=()=>{
   if(answer===right){done.add(k);score();try{localStorage.setItem('sel.progress',JSON.stringify([...done]))}catch{}}
   $('feedback').textContent=(answer===right?'Correct. ':'Try again. ')+why
  }
  $('options').append(b)
 }
 if(guided())run()
 else{invalidate('');$('waiting').textContent='Review the worksheet, choose your settings and run the analysis.'}
}
function draw(){
 $('pointInfo').hidden=true
 $('vertical').hidden=true
 $('axisMessage').textContent=''
 if(model){
  const axis=(low,high,min,max)=>{
   $('vertical').hidden=false
   const a=$('axisMin').valueAsNumber,b=$('axisMax').valueAsNumber
   $('axisMin').placeholder=fmt(low);$('axisMax').placeholder=fmt(high)
   const l=Number.isFinite(a)?a:low,h=Number.isFinite(b)?b:high
   if(l>=h||l>min+1e-12||h<max-1e-12||!Number.isFinite(h-l)){
    $('axisMessage').textContent='Automatic scale retained. Include all readings and limits from '+fmt(min)+' through '+fmt(max)+'.'
    return null
   }
   return Number.isFinite(a)||Number.isFinite(b)?[l,h]:null
  }
  model.axis=axis
  if(model.chart)model.chart.axisEditor=axis
 }
 renderPlot()
 decorate()
}
function renderPlot(){
 $('saveInterval').hidden=true
 if(!model)return
 const y=columns[$('response').value],x=columns[$('factor').value]
 if(extra(k)){model.chart.customTitle=$('custom').value;$('plot').innerHTML=figure(model,$('custom').value||lessons[k][0]+' · '+y,$('color').value);return}
 if(k>=47){$('plot').innerHTML=attributePlot(model,$('custom').value||lessons[k][0]+' of '+y,$('color').value);return}
 if(k>=45){$('plot').innerHTML=countPlot(model,$('custom').value||lessons[k][0]+' · '+y,$('color').value);return}
 if(k===44){$('plot').innerHTML=agreementPlot(model,$('custom').value||'Assessment Agreement',$('color').value);return}
 if(k>=39){$('plot').innerHTML=msaPlot(model,$('custom').value||lessons[k][0]+' · '+y,$('color').value);return}
 if(k>=35){$('plot').innerHTML=advancedPlot(model,$('custom').value||lessons[k][0]+' · '+y,$('color').value);return}
 if(k===34){$('plot').innerHTML=capabilityPlot(model,$('custom').value||'Process Capability Report for '+y,$('color').value,y);return}
 if(k>=30){$('plot').innerHTML=attributePlot(model,$('custom').value||lessons[k][0]+' Chart of '+y,$('color').value);return}
 if(k>=27){$('plot').innerHTML=controlPlot(model,$('custom').value||lessons[k][0]+' Chart of '+y,$('color').value);return}
 if(planning(k)){$('plot').innerHTML=planPlot(model,$('custom').value,$('color').value);return}
 if(k>=15){$('plot').innerHTML=spreadPlot(model,y,$('custom').value,$('color').value);return}
 if(countStudy(k)){$('plot').innerHTML=ratePlot(model,$('custom').value,$('color').value);return}
 const tukey=k===0&&!!model.tables[3]
 $('intervalSwitch').hidden=!tukey&&!model.comparison
 $('switchLabel').textContent=tukey?'Show Tukey simultaneous intervals':'Show supplementary confidence interval plot'
 const useCI=$('alternate').checked&&(tukey||!!model.comparison)
 const variable=k===11?y+' − '+x:y
 const graphTitle=['Interval Plot of '+y+' vs '+x,'Histogram of '+y,'Histogram of '+y,'Boxplot of '+y,'Individual Value Plot of '+y,'Scatterplot of '+y+' vs '+x,'Histogram of '+y,'Fitted Line Plot','Summary Report for '+y,'Probability Plot of '+y,'Individual Value Plot of '+y,'Histogram of Differences','Histogram of '+y][k]
 const graph={...model,bands:$('bands').selectedIndex,reference:$('referenceY').valueAsNumber,showInterval:useCI&&tukey}
 if(k===10){
  graph.groups=model.samples
  graph.data=model.points
 }
 const title=useCI&&tukey?'Tukey Simultaneous '+model.confidence+'% CIs':graphTitle
 const color=$('color').value
 let charts=plot(graph,$('custom').value||title,variable,x,color)
 if(useCI&&model.comparison){
  charts+=plot({...graph,showInterval:true},'Interval Plot of '+variable,variable,x,color)
  $('saveInterval').hidden=false
 }
 $('plot').innerHTML=charts
}
graphs(()=>({rows,columns}))
$('fitChoices').innerHTML=choices.map((name,i)=>'<label><input type="checkbox" value="'+i+'" '+([0,6,9,4].includes(i)?'checked':'')+'> '+name+'</label>').join('')
$('compareFits').onchange=()=>{
 $('fitChoices').hidden=$('fitMode').value!=='pick'
 if(guided())run();else invalidate()
}
function run(){
 invalidate('')
 const y=+$('response').value,x=+$('factor').value
 try{
  model=extra(k)?workshop(extra(k),rows,columns,[y,x,+$('gageExtra').value,+$('standardCol').value],$('target').valueAsNumber,['lsl','nominal','usl'].map(id=>$(id).valueAsNumber),+$('level').value,$('lifeModel').value):k>=47?attributes(k,rows,y,x,selectedTests()):k>=45?countCap(k,rows,y,x):k===44?agreement(rows,y,x,+$('gageExtra').value,+$('standardCol').value):k>=39?msa(k,rows,y,x,+$('gageExtra').value,$('gageRef').valueAsNumber,$('gageWidth').valueAsNumber):k>=35?advanced(k,rows,y,+$('subgroup').value,...['lsl','nominal','usl'].map(id=>$(id).valueAsNumber),$('dist').value,$('lambda').value,k===36&&$('fitMode').value==='pick'?[...$('fitChoices').querySelectorAll('input:checked')].map(el=>+el.value):undefined):k===34?capability(rows,y,+$('subgroup').value,...['lsl','nominal','usl'].map(id=>$(id).valueAsNumber)):k>=30?attributes(k,rows,y,x,selectedTests()):k>=27?control(k,rows,y,+$('subgroup').value,selectedTests()):planning(k)?(k>=22?design:plan)($('solve').value,...[...'NDPSA'].map(id=>Number($('plan'+id).value)),k,+$('planG').value,$('planDir').value):countStudy(k)?rates(k,inputs(),k===13?$('p0').valueAsNumber:0,+$('level').value):analyze(k,rows,y,x,$('target').valueAsNumber,+$('level').value,{sigma:$('sigma').valueAsNumber,first:$('first').value,second:$('second').value})
  $('heading').textContent=planning(k)?lessons[k][0]:countStudy(k)?lessons[k][0]+' · Pipe rejection':lessons[k][0]+' · '+columns[y]+($('by').hidden?'':(k===11?' − ':' by ')+columns[x])
  $('counts').textContent=k>=39?model.summary:k===36?model.v.length+' measurements · '+model.models.length+' charts':positiveStudy(k)?rows.length+' positive measurements':k>=34?rows.length+' readings · Subgroup size '+model.n+' · '+model.method:k>=30?rows.length+' inspections in worksheet order':k>=27?rows.length+' readings · '+(k===27?'Moving range of 2':model.panels[0].values.length+' subgroups of '+model.n):k===26?model.spread:planning(k)?'Two-sided · '+model.spread:countStudy(k)?model.all.n+' trials · '+model.confidence+'% confidence':model.all.n+(k===11?' complete pairs · ':' observations · ')+(rows.length-model.all.n)+([10,16].includes(k)?' rows outside comparison or incomplete':' omitted')+($('confidence').hidden?'':' · '+$('level').value+'% confidence')
  $('result').innerHTML=(k>=39?model.html:k>=35?advancedReport(model):k===34?capabilityReport(model):k>=30?attributeReport(model):k>=27?controlReport(model):k>=22?designReport(model):planning(k)?planReport(model):countStudy(k)?rateReport(model):report(model,columns[y],columns[x],rows.length-model.all.n))+(model.note?'<p class="note">'+esc(model.note)+'</p>':'')
  $('saveTable').hidden=!model.tables||!extra(k);$('exportBox').hidden=k!==37;$('actions').hidden=false;draw();if(step===7)showStep(step)
  if(challenge()){
   const debrief=document.createElement('div')
   debrief.innerHTML='<h3>Defend your recommendation</h3><p>'+studies[k].read+'</p><label>Record one estimate, a limitation and your verification plan<textarea rows="3"></textarea></label><details><summary>Compare with the engineering follow-up</summary><p>'+studies[k].act+'</p></details>'
   $('result').append(debrief)
  }
 }catch(e){invalidate(e.message)}
}
$('run').onclick=run;$('method').onchange=method
for(const id of ['lifeModel','standardCol','gageExtra','gageRef','gageWidth','dist','lambda','lsl','nominal','usl','subgroup','response','factor','target','level','sigma','first','second'])$(id).onchange=()=>{$('custom').value='';if(guided())run();else invalidate()}
$('sigma').oninput=$('target').oninput=()=>invalidate()
for(const id of ['teach','stats'])$(id).onclick=()=>{
 $('lesson').hidden=id==='stats'
 $('study').hidden=id==='stats'&&!challenge()
 document.body.classList.toggle('statistical',id==='stats')
 for(const b of ['teach','stats'])$(b).setAttribute('aria-pressed',b===id)
}
$('special').onchange=()=>{if(guided())run();else invalidate()}
$('axisMin').oninput=$('axisMax').oninput=draw
$('axisAuto').onclick=()=>{$('axisMin').value=$('axisMax').value='';draw()}
$('plot').addEventListener('click',e=>{
 const tip=e.target.querySelector('title')
 if(!tip||e.target.tagName.toLowerCase()==='svg')return
 $('pointInfo').textContent=tip.textContent
 $('pointInfo').hidden=false
})
$('bands').onchange=$('referenceY').oninput=$('alternate').onchange=draw
$('edit').onclick=()=>{$('settings').hidden=!$('settings').hidden}
$('plot').ondblclick=$('edit').onclick
$('custom').oninput=$('chartSub').oninput=$('chartFoot').oninput=$('color').oninput=draw
$('reportFile').onclick=()=>{
 if(!model)return
 const [title,path,,,,,,why]=lessons[k]
 reportFile({title,study:studies[k],comment:interpret(),theory:extra(k)?katex.renderToString(extra(k).formula,{displayMode:true,trust:false}):foundation(k),path,question:lessons[k][4],explanation:done.has(k)?why:'Complete the knowledge check to include its explanation.',download})
}
function download(name,text,type){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
$('exportBox').onclick=()=>{if(model?.k===37)download('box-cox.csv',Papa.unparse([['Row','Original','Lambda','Transformed'],...model.values.map((v,i)=>[i+1,model.raw[i],model.lambda,v])]),'text/csv')}
$('saveTable').onclick=()=>download('results.csv',Papa.unparse(model.tables.flatMap(([title,heads,data])=>[[title],heads,...data,[]]),{escapeFormulae:true}),'text/csv')
$('svg').onclick=()=>download('chart.svg',$('plot').firstElementChild.outerHTML,'image/svg+xml')
$('saveInterval').onclick=()=>download('confidence-interval.svg',$('plot').lastElementChild.outerHTML,'image/svg+xml')
$('download').onclick=()=>countStudy(k)?download('inspection-counts.csv',Papa.unparse([['Sample','Events','Trials'],...inputs().slice(0,k===13?1:2).map((v,i)=>[i+1,...v])]),'text/csv'):download('worksheet.csv',Papa.unparse([columns,...rows],{escapeFormulae:/^\s*(?:[=+@]|-(?![\d.]))/}),'text/csv')
$('restore').onclick=()=>{if(confirm('Replace this worksheet with the pipe mill example?')){load(exampleFor(k),extra(k)?.file?extra(k).file[0]:extra(k)?'Pipe mill · Operations':k>=45?'Pipe mill · Inspections':k>=39?'Pipe mill · Measurement study':positiveStudy(k)?'Pipe mill · Coating thickness':k>=27?'Pipe mill · Control charts':'Pipe mill · Wall thickness',true);method()}}
$('importBtn').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 try{
  if(file.size>2000000)throw Error('Choose a file under 2 MB.')
  let data
  if(/\.mwx$/i.test(file.name))data=await minitab(file)
  else if(/\.xlsx$/i.test(file.name))data=await excel(file)
  else{
   const parsed=Papa.parse(await file.text(),{skipEmptyLines:'greedy',delimitersToGuess:[',',';','\t']})
   if(parsed.errors.some(e=>e.code!=='UndetectableDelimiter'))throw Error('Check CSV quotes and delimiters.')
   data=parsed.data
  }
  if(confirm('Replace the current worksheet? Excel and MWX use the first sheet. MWX imports numeric and text values only. Verify date encoding and missing values.'))load(data,file.name)
 }catch(err){$('msg').textContent='Import failed. '+err.message}
 e.target.value=''
}
import {install as installTraining} from './training.mjs?v=cases1'
function selectLesson(i){
 $('mode').selectedIndex=0;$('method').value=i;$('teach').click();method();$('method').focus()
}
try{
 // Independent example worksheets have no fetch-order dependency. Load in parallel.
 const csv=async url=>{const res=await fetch(url);if(!res.ok)throw Error('Example worksheet failed to load: '+url.split('?')[0]);return Papa.parse(await res.text(),{skipEmptyLines:true}).data}
 const [extras,ops,gages,coat,inspect,control,shift]=await Promise.all([
  Promise.all(lessonsPlus.filter(a=>a.file).map(async a=>[a.key,await csv(a.file[0])])),
  csv('Pipe-Operations.csv?v=graph29'),
  Promise.all(['GRR','Bias','Linearity','Stability','Nested','Agreement'].map(name=>csv('Pipe-'+name+'.csv'))),
  csv('Pipe-Coating.csv'),csv('Pipe-Inspection.csv'),csv('Pipe-Control.csv'),csv('Pipe-Shifts.csv?v=laney21')
 ])
 Object.assign(additionalSheets,Object.fromEntries(extras))
 operations=ops;gageData=gages;coating=coat;inspections=inspect;controlData=control;example=shift
 load(example,'Pipe mill · Wall thickness')
 for(const b of $('steps').children)b.disabled=false
 $('analysisArea').inert=false
 $('analysisArea').setAttribute('aria-busy','false')
 $('catalog').disabled=false
 const topics=await (await fetch('topics.json')).json()
 refreshPath=training(lessons,done,selectLesson,download,operations,controlData,topics)
 academy(lessons,topics,download)
 document.querySelector('.tracks').inert=false
 $('assessments').inert=false
 installTraining(lessons,selectLesson,download,refreshPath.desktopTasks)
 const params=new URLSearchParams(location.search)
 const selected=params.get('study'),design=params.get('design')
 if(selected!==null&&/^\d+$/.test(selected)&&+selected<lessons.length){
   const i=+selected
   selectLesson(i)
   const plan=$('planning')
   const config=Array.from(plan.querySelectorAll('input,select')).filter(el=>el.getClientRects().length).map(el=>[el.id,el.value])
   const exportExample=countStudy(i)?[['Sample','Events','Trials'],...inputs().slice(0,i===13?1:2).map((v,j)=>[j+1,...v])]:i>=18&&i<=26?[['Parameter','Value'],...config]:exampleFor(i)
   companion(i,studies[i],lessons[i],step=>$('steps').children[step].click(),()=>download('study-'+(i+1)+'.csv',Papa.unparse(exportExample),'text/csv'))
   $('caseGuide').scrollIntoView({block:'start'})
 }else if(design!==null){
   const entry=refreshPath.desktopTasks.find(e=>String(e.field)===design)
   if(entry){
    entry.task()
    if($('designer')){
     $('seedValue').value=700+entry.field
     $('generate').click()
     const note=document.createElement('div')
     note.className='worked'
     note.innerHTML='<h3>Worked example · '+entry.title+'</h3><p>Start with the randomized run sheet. Download it before changing the simulated responses. Read the fitted output below the table, then try the decision check.</p><p><b>When to avoid and common mistakes</b> · Do not treat repeated readings on the same experimental unit as independent runs. Respect the design restrictions and check for aliasing before assigning effects.</p><p><b>Independent practice</b> · Generate a second run order, compare the response estimates and propose a confirmation run. Explain which effects you would act on.</p>'
     $('designer').prepend(note)
    }
    $('fieldwork').scrollIntoView({block:'start'})
   }
 }
}catch(e){
 const workspaceReady=$('analysisArea').getAttribute('aria-busy')==='false'
 $('msg').textContent=e.message
 if(!workspaceReady){
  $('analysisArea').setAttribute('aria-busy','false')
  $('analysisArea').inert=false
  $('badge').textContent='Unable to prepare example'
  // Keep controls inactive without data; reload recovers transient failures.
  $('analysisArea').querySelectorAll('button,input,select,textarea').forEach(el=>el.disabled=true)
 }else{
  // Curriculum failure must not disable a working native browser lab.
  $('msg').textContent='Learning tracks could not load. The browser lab is available. '+e.message
 }
}
