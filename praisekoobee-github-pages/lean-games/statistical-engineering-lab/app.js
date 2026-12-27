import {readMWX} from './mwx.js?v=straight17'
import {attribute,attributeExample,attributePlot,attributeReport} from './attribute.js?v=straight17'
const attributeStudy=i=>i>=30&&i<=33,chartStudy=i=>i>=27&&i<=33
import {spc,spcExample,spcPlot,spcReport,controlTestOutput} from './spc.js?v=straight17'
const spcStudy=i=>i>=27&&i<=29, planningStudy=i=>i>=18&&i<=26
import {designs,design,designReport} from './design.js?v=straight17'
import {plan,planReport,planPlot} from './power.js?v=straight17'
import {spreadPlot} from './report.js?v=straight17'
const countStudy=i=>i===13||i===14
import {rates,rateReport,ratePlot} from './rates.js?v=straight17'
import {procedure as guide} from './procedures.js?v=straight17'
import {report} from './report.js?v=straight17'
import {foundation} from './notation.js?v=straight17'
import {studies} from './studies.js?v=straight17'
import {analyze,lessons,fmt} from './methods.js?v=straight17'
import {esc,plot} from './plot.js?v=straight17'
const $=id=>document.getElementById(id),dialog=document.querySelector('dialog')
let columns,rows,model,topics=[],example,activeExample,done=new Set(),k=0
try{done=new Set(JSON.parse(localStorage.getItem('sel.progress')||'[]'))}catch{}
const score=()=>$('score').textContent=done.size+' / '+lessons.length
score()
$('method').innerHTML=lessons.map(([s],i)=>'<option value="'+i+'">'+s+'</option>').join('')
const removed=[]
function load(data,name,selected=null,mode=null,render=true){
 const [header,...body]=data.map(r=>r.map(c=>c instanceof Date?c.toISOString():String(c??'').trim()))
 if(!header?.length||header.some(c=>!c)||new Set(header).size!==header.length||!body.length)throw Error('Provide unique column headings and data rows.')
 if(body.length>2000||header.length>30||body.some(r=>r.length!==header.length))throw Error('Use a rectangular worksheet up to 2,000 rows and 30 columns.')
 $('sigma').value=''
 removed.length=0
 columns=header;rows=body
 $('filename').textContent=name
 for(const id of ['response','factor'])$(id).innerHTML=columns.map((c,i)=>'<option value="'+i+'">'+esc(c)+'</option>').join('')
 $('response').value=columns.length-1
 $('factor').value=Math.max(0,columns.length-2)
 $('method').value=selected??(columns.length<2?1:0)
 $('mode').selectedIndex=mode??0
 activeExample=name.startsWith('SPC example')?selected:name==='Pipe mill · Wall thickness'?'base':null
 sheet();if(render)method()
}
function sheet(){
 $('undo').hidden=!removed.length
 $('undo').disabled=$('add').disabled=rows.length>=2000
 $('size').textContent=rows.length+' rows × '+columns.length
 $('sheet').innerHTML='<table><thead><tr><th>#</th>'+columns.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr><td><button data-remove="'+i+'" aria-label="Remove row '+(i+1)+'" title="Remove row '+(i+1)+'">−</button>'+(i+1)+'</td>'+r.map((v,j)=>'<td><input aria-label="Row '+(i+1)+' '+esc(columns[j])+'" data-row="'+i+'" data-col="'+j+'" value="'+esc(v)+'"></td>').join('')+'</tr>').join('')+'</tbody></table>'
}
function invalidate(reason='Data or settings changed. Run analysis to update the report.'){
 levels()
 $('waiting').textContent=''
 model=null;if(step===7)showStep(step);$('msg').textContent=reason;$('result').textContent='';$('plot').textContent='';$('chartTestOutput').textContent='';$('counts').textContent='';$('heading').textContent='';$('actions').hidden=$('settings').hidden=true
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
const sample=()=>JSON.stringify([columns,...rows])===JSON.stringify(example)
const variableExample=i=>i===30||i===33
const chartExample=(i,unequal=false)=>spcStudy(i)?spcExample(i):attributeExample(i,unequal)
const pristine=()=>sample()||(chartStudy(activeExample)&&[false,...(variableExample(activeExample)?[true]:[])].some(v=>JSON.stringify([columns,...rows])===JSON.stringify(chartExample(activeExample,v))))
function caseExample(i,mode=$('mode').selectedIndex,unequal=mode===2&&variableExample(i)){
 if(chartStudy(i))load(chartExample(i,unequal),'SPC example · '+(mode===2?'Chronological measurements':lessons[i][0]+(variableExample(i)?unequal?' · Unequal sample sizes':' · Equal sample sizes':'')),i,mode,false)
 else load(example,'Pipe mill · Wall thickness',i,mode,false)
}
function setupSPC(reset){
 const individual=k===27
 if(reset){$('subgroupSource').value=spcStudy(activeExample)?'id':'size';$('subgroupSize').value=k===28?5:10;$('hMean').value=$('hSigma').value='';document.querySelectorAll('.spc-rule').forEach(e=>e.checked=e.value==='1')}
 $('subgroupSource').parentElement.hidden=individual
 $('subgroupSize').parentElement.hidden=individual||$('subgroupSource').value==='id'
 $('subgroupSize').max=k===28?25:100
 $('by').hidden=individual||$('subgroupSource').value!=='id'
}
$('spcSettings').onchange=()=>{setupSPC(false);if(guided())run();else invalidate()}
$('spcSettings').oninput=()=>invalidate()
function setupAttribute(reset){
 if(reset){$('attributeSource').value=attributeStudy(activeExample)?'column':columns.length===1?'fixed':'column';$('attributeSize').value=k===32?50:k===33?50:200;$('attributeHistory').value='';$('pLimitBasis').value='actual';$('pLimitSize').value=k===33?'50':'200';document.querySelectorAll('.attribute-rule').forEach(e=>e.checked=e.value==='1')}
 $('pLimitSettings').hidden=!variableExample(k);$('pLimitSize').step=k===33?'any':'1';$('pLimitSize').min=k===33?'0.000001':'1';$('pLimitSize').parentElement.hidden=$('pLimitBasis').value!=='assumed'
 $('attributeSize').parentElement.hidden=$('attributeSource').value!=='fixed'
 $('by').hidden=$('attributeSource').value!=='column'
 $('xlabel').textContent=k<32?'Inspected units (denominator)':'Inspection exposure (denominator)'
 $('ylabel').textContent=k<32?'Defective units (count Y)':'Defects (count Y)'
 $('attributeHistoryLabel').textContent=k<32?'Historical proportion (optional)':k===32?'Historical mean defects per subgroup (optional)':'Historical defects per unit (optional)'
 $('attributeHistory').max=k<32?'1':''
 $('attributeSize').step=k<32?'1':'any'
 $('attributeHint').textContent=k===32?'C requires equal inspection exposure; the size is checked only, not used to divide the count.':'Use actual inspection exposure. Each row is one subgroup.'
}
$('attributeSettings').oninput=()=>invalidate()
$('attributeSettings').onchange=()=>{setupAttribute(false);if(guided())run();else invalidate()}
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
 const a=studies[k], [name,path,procedure,concept]=lessons[k]
 const sections=[
  [name,a.title,a.aim,'Why this method?',a.why],
  [a.title,'Problem statement',a.problem,'Business impact',a.impact,'Study objective',a.aim],
  ['Method selection',name,a.why,'Mathematical foundation',foundation(k),'Conditions and limits',concept],
  planningStudy(k)?['Sampling plan','Sampling units',a.sample]:countStudy(k)?['Sampling plan','Count inspection outcomes',a.sample,'Check the design','Use independent random samples and one consistent rejection rule. Avoid repeated trials on the same tube.']:attributeStudy(k)?['Sampling plan','Inspection system','Use a consistent defect definition and inspection sensitivity. Preserve collection order and compare like inspection opportunities.','Sampling units',a.sample]:spcStudy(k)?['Sampling plan','Measurement system','Use a calibrated gage and retain chronological order. Never sort readings by value.','Sampling units',a.sample]:['Sampling plan','Measurement system','Use a calibrated ultrasonic thickness gage at a defined position. Verify repeatability and reproducibility. Keep the original readings and investigate missing values.', 'Sampling units',a.sample,'Before expanding the study','Define the smallest meaningful change and justify sample size using precision or power. The 15 synthetic tubes illustrate the workflow.'],
  [name+' in Minitab'],
  planningStudy(k)?['Run the analysis','Study design','Choose a quantity to solve for. Enter the remaining assumptions and run the analysis.']:countStudy(k)?['Run the analysis','Summarized data','Enter the event and trial counts. Check the confidence level and select Run analysis.']:['Run the analysis','Worksheet','Review your columns and settings below. Select Run analysis to calculate the current results.'],
  ['Read the figure','Graph guide',concept],
  ['Interpret the evidence','Reading the results',a.read],
  ['Engineering decision','Follow-up and verification',a.act],
  ['Check your reasoning','Practice','Answer the question below and explain what additional data would change your decision.']
 ]
 const [title,...parts]=sections[i]
 const detail=i===4?guide(k):parts.map((v,j)=>i===2&&j===3?'</p>'+v:j%2?' <span>'+v+'</span></p>':'<p><b>'+v+'</b>').join('')
 const hint=!guided()&&![1,5,9].includes(i)
 const live=i===7?(model?'<p class="note">'+esc(interpret())+'</p>':'<p>Run the current worksheet to see its interpretation.</p>'):''
 $('brief').innerHTML=live+'<h2>'+title+'</h2>'+(hint?'<details><summary>Show optional hint</summary>'+detail+'</details>':detail)+
 '<small>'+(planningStudy(k)?'Prospective study · Uses planning assumptions only.':countStudy(k)?'Synthetic inspection case · Calculations use the entered counts only.':pristine()?'Synthetic ERW pipe mill case · Measurements in mm':'Example case only · The worksheet has changed. Check the units, sampling plan and study question before applying this guidance.')+'</small>'
 Array.from($('steps').children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
}
steps.forEach((name,i)=>{
 const b=document.createElement('button');b.textContent=name
 b.onclick=()=>{
  showStep(i)
  if(i===5){$('method').focus();$('method').scrollIntoView({block:'center'})}
  if(i===6){if(!model)run();$(model?'plot':'msg').scrollIntoView({block:'center'})}
  if(i===9){$('lesson').hidden=false;$('lesson').scrollIntoView({block:'center'})}
 }
 $('steps').append(b)
})
$('case').innerHTML=studies.map((s,i)=>'<option value="'+i+'">'+esc(s.title)+'</option>').join('')
$('choice').innerHTML='<option value="">Select a method</option>'+[...$('method').options].sort((a,b)=>a.text.localeCompare(b.text)).map(o=>o.outerHTML).join('')
function startCase(){
 const ci=+$('case').value;caseExample(ci,2);$('method').disabled=true;for(const cell of document.querySelectorAll('#sheet input'))cell.readOnly=true;const a=studies[ci]
 document.body.classList.toggle('countStudy',noSheet(+$('case').value))
 $('prompt').innerHTML='<p>'+a.problem+'</p><p>'+a.aim+'</p><small>Synthetic pipe mill data</small>'
 $('reason').value=$('judgment').textContent=$('choice').value=''
 document.body.classList.add('blind')
 invalidate('')
}
$('case').onchange=startCase
$('mode').onchange=()=>{
 if(challenge()&&!pristine()){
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
const noSheet=i=>countStudy(i)||planningStudy(i)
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
 const previous=k
 $('loadUnequal').hidden=challenge();$('method').disabled=challenge()
 for(const cell of document.querySelectorAll("#sheet input"))cell.readOnly=challenge()
 document.body.classList.toggle('blind',challenge()&&unlocked!==true)
 $('challenge').hidden=!challenge()
 $('steps').hidden=$('brief').hidden=challenge()
 $('badge').textContent=challenge()?'Independent investigation':'Study brief · '+(+$('method').value+1)+' of '+lessons.length
 if(challenge()&&unlocked!==true){startCase();return}
 const selected=Number($('method').value)
 if(!challenge()&&pristine()&&((chartStudy(selected)&&activeExample!==selected)||(!chartStudy(selected)&&chartStudy(activeExample))))caseExample(selected)
 k=selected
 $('loadUnequal').hidden=!variableExample(k)||challenge()
 document.body.classList.toggle('countStudy',noSheet(k))
 $('planning').hidden=!planningStudy(k);$('spcSettings').hidden=!spcStudy(k);$('attributeSettings').hidden=!attributeStudy(k)
 $('download').hidden=planningStudy(k)
 if(planningStudy(k)&&(previous!==k||challenge()))setupPlan(true)
 $('rates').hidden=!countStudy(k)
 $('sample2').hidden=k!==14
 $('baseRate').hidden=k!==13
 $('response').parentElement.hidden=noSheet(k)
 if(countStudy(k)&&(previous!==k||challenge()))resetCounts()
 $('download').textContent=countStudy(k)?'Export counts':'Export CSV'
 $('custom').value=''
 $('alternate').checked=false
 $('intervalSwitch').hidden=![6,10,11,12].includes(k)
 $('by').hidden=![0,3,4,5,7,10,11,16,17].includes(k)
 $('levels').hidden=![10,16].includes(k)
 $('known').hidden=k!==12
 $('ylabel').textContent=k===11?'First reading (Y₁)':'Response (Y)'
 $('nullLabel').textContent=k===15?'Hypothesized σ₀':k===16?'Hypothesized ratio σ₁/σ₂':[10,11].includes(k)?'Hypothesized difference (Δ₀)':'Target mean (μ₀)'
 if(previous!==k){$('target').value=k===15?0.02:k===16?1:[10,11].includes(k)?0:5;$('sigma').value=''}
 $('xlabel').textContent=k===11?'Second reading (Y₂)':[5,7].includes(k)?'Predictor (X)':'Factor (X)'
 if(sample()){
  $('factor').value=k===11?3:[5,7].includes(k)?1:2
  $('response').value=k===11?1:[12,15].includes(k)?4:3
  $('target').value=k===15?0.02:k===16?1:[10,11].includes(k)?0:5
  $('sigma').value=0.02
  $('level').value=95
 }else if([5,7].includes(k)&&!rows.every(r=>Number.isFinite(+r[$('factor').value])))$('factor').value=0
 if(spcStudy(k)){$('xlabel').textContent='Subgroup identifier';setupSPC(previous!==k||challenge());if(columns.length>1&&spcStudy(activeExample)){$('factor').value=0;$('response').value=1}}
 if(attributeStudy(k)){setupAttribute(previous!==k||challenge());if(attributeStudy(activeExample)){$('factor').value=0;$('response').value=1}}
 levels(true)
 $('param').hidden=![6,10,11,12,15,16].includes(k);$('confidence').hidden=![0,6,8,9,10,11,12,13,14,15,16,17].includes(k)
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
 $('saveInterval').hidden=true;$('saveLocation').hidden=true;$('saveInterval').textContent='Save interval plot ↓';$('svg').textContent='Save graph ↓'
 if(!model)return
 if(attributeStudy(k)){$('plot').innerHTML=attributePlot(model,$('custom').value,$('color').value,columns[$('response').value]);return}
 if(spcStudy(k)){$('plot').innerHTML=spcPlot(model,$('custom').value,$('color').value,columns[$('response').value]);$('saveInterval').hidden=false;$('saveLocation').hidden=false;$('svg').textContent='Save paired chart ↓';$('saveInterval').textContent='Save variation chart ↓';return}
 const y=columns[$('response').value],x=columns[$('factor').value]
 if(planningStudy(k)){$('plot').innerHTML=planPlot(model,$('custom').value,$('color').value);return}
 if(k>=15){$('plot').innerHTML=spreadPlot(model,y,$('custom').value,$('color').value);return}
 if(countStudy(k)){$('plot').innerHTML=ratePlot(model,$('custom').value,$('color').value);return}
 const tukey=k===0&&!!model.tables[3]
 $('intervalSwitch').hidden=!tukey&&!model.comparison
 $('switchLabel').textContent=tukey?'Show Tukey simultaneous intervals':'Show supplementary confidence interval plot'
 const useCI=$('alternate').checked&&(tukey||!!model.comparison)
 const variable=k===11?y+' − '+x:y
 const graphTitle=['Interval Plot of '+y+' vs '+x,'Histogram of '+y,'Histogram of '+y,'Boxplot of '+y,'Individual Value Plot of '+y,'Scatterplot of '+y+' vs '+x,'Histogram of '+y,'Fitted Line Plot','Summary Report for '+y,'Probability Plot of '+y,'Individual Value Plot of '+y,'Histogram of Differences','Histogram of '+y][k]
 const graph={...model,showInterval:useCI&&tukey}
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
function run(){
 invalidate('')
 const y=+$('response').value,x=+$('factor').value
 try{
  model=attributeStudy(k)?attribute(k,rows,y,x,{source:$('attributeSource').value,size:$('attributeSize').value,history:$('attributeHistory').value,limitSize:variableExample(k)&&$('pLimitBasis').value==='assumed'?$('pLimitSize').value:null,tests:[...document.querySelectorAll('.attribute-rule:checked')].map(e=>+e.value)}):spcStudy(k)?spc(k,rows,y,x,{group:$('subgroupSource').value,size:$('subgroupSize').value,hMean:$('hMean').value,hSigma:$('hSigma').value,tests:[...document.querySelectorAll('.spc-rule:checked')].map(e=>+e.value)}):planningStudy(k)?(k>=22?design:plan)($('solve').value,...[...'NDPSA'].map(id=>Number($('plan'+id).value)),k,+$('planG').value,$('planDir').value):countStudy(k)?rates(k,inputs(),k===13?$('p0').valueAsNumber:0,+$('level').value):analyze(k,rows,y,x,$('target').valueAsNumber,+$('level').value,{sigma:$('sigma').valueAsNumber,first:$('first').value,second:$('second').value})
  $('heading').textContent=attributeStudy(k)?lessons[k][0]+' Chart of '+columns[y]:spcStudy(k)?lessons[k][0]+' Chart of '+columns[y]:planningStudy(k)?lessons[k][0]:countStudy(k)?lessons[k][0]+' · Pipe rejection':lessons[k][0]+' · '+columns[y]+($('by').hidden?'':(k===11?' − ':' by ')+columns[x])
  $('counts').textContent=attributeStudy(k)?model.points.length+' subgroups · '+fmt(model.exposure)+' inspection exposure · '+(model.historical?'Historical':'Estimated')+' baseline':spcStudy(k)?model.all.n+' measurements · '+model.upper.length+' chart points · '+(model.historicSigma?'Historical σ':'Estimated within-process σ'):k===26?model.spread:planningStudy(k)?'Two-sided · '+model.spread:countStudy(k)?model.all.n+' trials · '+model.confidence+'% confidence':model.all.n+(k===11?' complete pairs · ':' observations · ')+(rows.length-model.all.n)+([10,16].includes(k)?' rows outside comparison or incomplete':' omitted')+($('confidence').hidden?'':' · '+$('level').value+'% confidence')
  $('result').innerHTML=(attributeStudy(k)?attributeReport(model):spcStudy(k)?spcReport(model):k>=22?designReport(model):planningStudy(k)?planReport(model):countStudy(k)?rateReport(model):report(model,columns[y],columns[x],rows.length-model.all.n))+(model.note?'<p class="note">'+esc(model.note)+'</p>':'')
  $('actions').hidden=false;draw()
  if(chartStudy(k)){
   $('result').classList.add('chart-training-output')
   $('chartTestOutput').innerHTML=controlTestOutput(attributeStudy(k)?[{name:model.name+' Chart of '+columns[y],points:model.points}]:[{name:(k===27?'I':'Xbar')+' Chart of '+columns[y],points:model.upper},{name:(k===27?'MR':k===28?'R':'S')+' Chart of '+columns[y],points:model.lower}])
  }else $('result').classList.remove('chart-training-output')
  if(step===7)showStep(step)
  if(challenge()){
   const debrief=document.createElement('div')
   debrief.innerHTML='<h3>Defend your recommendation</h3><p>'+studies[k].read+'</p><label>Record one estimate, a limitation and your verification plan<textarea rows="3"></textarea></label><details><summary>Compare with the engineering follow-up</summary><p>'+studies[k].act+'</p></details>'
   $('result').append(debrief)
  }
 }catch(e){invalidate(e.message)}
}
$('run').onclick=run;$('method').onchange=method
for(const id of ['response','factor','target','level','sigma','first','second'])$(id).onchange=()=>{$('custom').value='';if(guided())run();else invalidate()}
$('sigma').oninput=$('target').oninput=()=>invalidate()
for(const id of ['teach','stats'])$(id).onclick=()=>{
 $('lesson').hidden=id==='stats'
 $('study').hidden=id==='stats'&&!challenge()
 document.body.classList.toggle('statistical',id==='stats')
 for(const b of ['teach','stats'])$(b).setAttribute('aria-pressed',b===id)
}
$('alternate').onchange=draw
$('edit').onclick=()=>{$('settings').hidden=!$('settings').hidden}
$('plot').ondblclick=$('edit').onclick
$('custom').oninput=$('color').oninput=draw
function download(name,text,type){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
$('svg').onclick=()=>download('chart.svg',$('plot').firstElementChild.outerHTML,'image/svg+xml')
$('saveInterval').onclick=()=>download(spcStudy(k)?'variation-chart.svg':'confidence-interval.svg',spcStudy(k)?spcPlot(model,$('custom').value,$('color').value,columns[$('response').value],'lower'):$('plot').lastElementChild.outerHTML,'image/svg+xml')
$('saveLocation').onclick=()=>download('location-chart.svg',spcPlot(model,$('custom').value,$('color').value,columns[$('response').value],'upper'),'image/svg+xml')
$('download').onclick=()=>countStudy(k)?download('inspection-counts.csv',Papa.unparse([['Sample','Events','Trials'],...inputs().slice(0,k===13?1:2).map((v,i)=>[i+1,...v])]),'text/csv'):download('worksheet.csv',Papa.unparse([columns,...rows],{escapeFormulae:/^\s*(?:[=+@]|-(?![\d.]))/}),'text/csv')
$('restore').onclick=()=>{if(confirm('Replace this worksheet with the selected study example?')){caseExample(k);if(spcStudy(k))setupSPC(true);if(attributeStudy(k))setupAttribute(true);method()}}
$('loadUnequal').onclick=()=>{if(variableExample(k)&&!challenge()&&confirm('Replace this worksheet with the unequal sample-size example?')){caseExample(k,$('mode').selectedIndex,true);setupAttribute(true);method()}}
$('importBtn').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 try{
  if(file.size>2000000)throw Error('Choose a file under 2 MB.')
  let data
  if(/\.mwx$/i.test(file.name))data=await readMWX(file)
  else if(/\.xlsx$/i.test(file.name))data=await excel(file)
  else{
   const parsed=Papa.parse(await file.text(),{skipEmptyLines:'greedy',delimitersToGuess:[',',';','\t']})
   if(parsed.errors.some(e=>e.code!=='UndetectableDelimiter'))throw Error('Check CSV quotes and delimiters.')
   data=parsed.data
  }
  if(confirm('Replace the current worksheet? Excel and MWX imports use the first worksheet.'))load(data,file.name,chartStudy(k)?k:null);if(attributeStudy(k)){setupAttribute(true);if(guided())run()}
 }catch(err){$('msg').textContent='Import failed. '+err.message}
 e.target.value=''
}
function list(){
 const q=$('search').value.toLowerCase()
 $('progress').textContent=done.size+' of '+lessons.length+' knowledge checks passed · Saved in this browser'
 $('list').innerHTML='<h3>Available lessons</h3>'
 lessons.forEach(([name,path],i)=>{
  if(!(name+path).toLowerCase().includes(q))return
  const b=document.createElement('button');b.textContent=(done.has(i)?'✓ ':'')+name
  b.onclick=()=>{dialog.close();$('mode').selectedIndex=0;$('method').value=i;$('teach').click();method();$('method').focus()}
  $('list').append(b)
 })
 const groups=new Map()
 for(const [family,item] of topics){
  if(lessons.some(([name])=>name.toLowerCase()===item.toLowerCase())||!(family+item).toLowerCase().includes(q))continue
  if(!groups.has(family))groups.set(family,[])
  groups.get(family).push(item)
 }
 if(groups.size)$('list').insertAdjacentHTML('beforeend','<h3>Planned topics</h3>'+[...groups].map(([family,items])=>'<p><b>'+esc(family)+'</b><br>'+esc(items.join(' · '))+'</p>').join(''))
}
$('catalog').onclick=()=>{list();dialog.showModal()}
$('search').oninput=list
try{
 example=Papa.parse(await (await fetch('Pipe-Shifts.csv?v=straight17')).text(),{skipEmptyLines:true}).data
 load(example,'Pipe mill · Wall thickness')
 topics=await (await fetch('topics.json')).json()
}catch(e){$('msg').textContent=e.message}
