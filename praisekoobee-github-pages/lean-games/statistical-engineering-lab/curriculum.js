import {evidenceReport} from './evidence.js?v=analyticsname1'
import {practice} from "./practice.js?v=auto53"
import {learning} from './learning.js?v=auto53'
import {capstone} from './capstones.js?v=qa20261228'
import {experiment} from './experiments.js?v=constraints50'
import {fieldwork} from './fieldwork.js?v=graph29'
import {esc} from './plot.js?v=steps23'
const $=id=>document.getElementById(id)
const key='sel.fieldnotes.v1'
const id=i=>fieldwork[i].slice(0,2).join(' / ')
const projects=fieldwork.findIndex(([family])=>family==='Applied projects')
const root='https://support.minitab.com'
const guide=root+'/en-us/minitab/help-and-how-to/'
let records={},current=0,lastExercise=0,lastProject=projects
try{records=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
const record=i=>records[id(i)]||{}
const passed=i=>record(i).passed===true
const finished=i=>passed(i)&&record(i).reviewed
const count=()=>fieldwork.filter((_,i)=>finished(i)).length
const projectTasks=[
 ['Define','Name the customer, define a hold and specify the reporting period.'],
 ['Measure','Reconcile unique sample IDs and calculate the fraction held on each line.'],
 ['Analyze','Compare the two-by-two table with Fisher’s test. Separate hold outcomes from indication frequency.'],
 ['Improve','Propose one change and specify a comparison group and a minimum worthwhile reduction.'],
 ['Control','Assign the owner, sample frequency, escalation rule and first review date.']
]
const rubrics=[
 projectTasks,
 [['Scope','Define the component, failure event, time unit and service decision.'],['Exposure','Record the censor code, number of failures and number still operating.'],['Analysis','Compare Kaplan–Meier with Weibull estimates at a common time.'],['Decision','Address uncertainty and cost before recommending a service interval.']],
 [['Measurement','Document calibration, sampling order and engineering specifications.'],['Stability','Investigate any control signals. Preserve both the baseline and the diagnostic findings.'],['Capability','Report within and overall variation, Cpk and Ppk, including whether the comparison is defensible.'],['Confirmation','Specify the next independent sample and a measurable improvement target.']],
 [['Training','Use periods 1–52. Preserve the final eight outcomes for testing.'],['Models','Compare linear trend and a seasonal method against the seasonal naive benchmark.'],['Testing','Generate eight fixed-origin forecasts. Report mean absolute error for each method.'],['Decision','Explain the cost of underforecasting and when to refit.']]
]
export function training(lessons,done,select,download,operations,control,topics){
 const box=$('fieldwork'),area=$('analysisArea'),catalog=$('catalog'),dialog=$('catalogDialog')
 const links={14:[1,71],31:[45,46],32:[5,72],36:[0],37:[90],38:[92],40:[92],41:[109],45:[109],54:[27,28,29],55:[28,29],61:[27,30],62:[34],65:[68],80:[91,92],105:[112],106:[113],111:[100,101,102],123:[74,76,78,93,30],125:[27,34,38],126:[103,104,107,108]}
 lessons.forEach((lesson,i)=>{if(Number.isInteger(lesson.field))links[lesson.field]=[i,...(links[lesson.field]||[])]})
 links[124]=[123,124,125]
 const familyNames=[...new Set(fieldwork.map(r=>r[0]))]
 const familyOf=i=>fieldwork[i][0]
 const save=()=>{
  try{localStorage.setItem(key,JSON.stringify(records));$('savedState').textContent='Saved in this browser.'}
  catch{$('savedState').textContent='Browser storage unavailable. Export your portfolio before leaving.'}
 }
 let badge
 function dashboard(){
  badge?.()
  $('score').textContent=done.size+' / '+lessons.length
  $('fieldCount').textContent=fieldwork.slice(0,projects).filter((_,i)=>finished(i)).length+' / '+projects
  $('portfolioCount').textContent=fieldwork.slice(projects).filter((_,i)=>finished(i+projects)).length+' / 4'
 }
 function switchTo(i){
  $('learning').hidden=true;$('pathOpen').setAttribute('aria-pressed','false')
  if(dialog.open)dialog.close()
  current=i;if(i<projects)lastExercise=i;else lastProject=i
  area.hidden=true;box.hidden=false
  $('labOpen').setAttribute('aria-pressed','false')
  $('fieldOpen').setAttribute('aria-pressed',String(i<projects))
  $('projectOpen').setAttribute('aria-pressed',String(i>=projects))
  const [family,name,url,task,q,right,wrong,why,path,label,file]=fieldwork[i]
  const data=record(i),project=i>=projects
  const rubric=rubrics[i-projects]||[['Inputs','Describe the data, units and assumptions needed for this task.'],['Evidence','Record the output, a figure or a numerical check and what it shows.'],['Decision','State one limitation and how you would verify your conclusion.']]
  const support='<a target="_blank" rel="noopener" href="'+guide+url+'">'+esc(label)+' ↗</a>'
  box.innerHTML='<div class="bar"><label>Topic family<select id="family"></select></label><label>Exercise<select id="exercise"></select></label><button id="reportEntry">Download evidence report</button><button id="printEntry">Print exercise</button></div>'+
   '<p class="tag">'+(project?'Applied project '+(i-projects+1)+' of 4':'Minitab practice · '+(i+1)+' of '+projects)+'</p><h2>'+esc(name)+'</h2><p>'+esc(task)+'</p>'+
   '<h3>Study materials</h3>'+(path?'<p class="note">'+esc(path)+'</p>':'')+
   '<p>'+support+(file?' · <a href="'+root+file+'">Official example worksheet (.MWX)</a>':'')+'</p>'+
   '<p><a href="Pipe-Operations.csv" download>Pipe operations CSV</a> · <a href="Pipe-Control.csv" download>Control study CSV</a> · <a href="Pipe-Inspection.csv" download>Inspection CSV</a></p>'+
   '<small>Use Minitab for the desktop procedure. Some tools require separate licenses. The reference may use a different dataset from the exercise. The browser checks your answer and saves your notes. Review your own calculations against the linked example.</small>'+
   '<div id="related"></div><h3>Decision check</h3><p>'+esc(q)+'</p><div id="choices"></div><p id="explain" role="status"></p>'+
   '<h3>Evidence record</h3><p>Record your own results. Save a portfolio copy before clearing browser data.</p>'+
   rubric.map(([title,prompt],j)=>'<label>'+esc(title)+'<small>'+esc(prompt)+'</small><textarea rows="3" maxlength="4000" data-note="'+j+'">'+esc(data.notes?.[j]||'')+'</textarea></label>').join('')+
   '<label class="review"><input type="checkbox" id="reviewed"> I checked the evidence and assumptions against the instructions.</label><p id="savedState" role="status"></p>'+
   '<div class="bar"><button id="prevTask">← Previous</button><button id="portfolio">Export portfolio</button><button id="nextTask">Next exercise →</button></div>'
  practice(i,$("related"),download,operations)
  experiment(i,$("related"),download)
  capstone(i-projects,$("related"),download,operations,control)
  familyNames.forEach(f=>$('family').add(new Option(f,f)))
  $('family').value=family
  $('family').onchange=()=>switchTo(fieldwork.findIndex(v=>v[0]===$('family').value))
  fieldwork.forEach(([f,t],j)=>{if(f===family)$('exercise').add(new Option((finished(j)?'✓ ':'')+t,j))})
  $('exercise').value=i
  $('exercise').onchange=()=>switchTo(+$('exercise').value)
  function update(){
   data.notes=[...box.querySelectorAll('textarea[data-note]')].map(t=>t.value)
   const ready=data.passed&&data.notes.every(t=>t.trim().length>=15)
   $('reviewed').disabled=!ready
   if(!ready)$('reviewed').checked=false
   data.reviewed=$('reviewed').checked
   records[id(i)]=data
   $('explain').textContent=data.passed?'Correct. '+why:''
   $('reviewed').parentElement.title='Pass the check and enter at least 15 characters in each evidence field.'
   $('exercise').selectedOptions[0].textContent=(finished(i)?'✓ ':'')+name
   dashboard()
  }
  $('reviewed').checked=!!data.reviewed
  update()
  function commit(){
   update();save()
   $('savedState').textContent+=finished(i)?' Exercise recorded.':' To complete, pass the check, write at least 15 characters in each field and confirm your review.'
  }
  $('savedState').textContent=finished(i)?'Exercise recorded.':'Pass the check, write at least 15 characters in each field and confirm your review.'
  for(const b of box.querySelectorAll('textarea[data-note]'))b.oninput=()=>{$('reviewed').checked=false;commit()}
  $('reviewed').onchange=commit
  for(const answer of i%2?[wrong,right]:[right,wrong]){
   const b=document.createElement('button');b.textContent=answer
   b.onclick=()=>{if(answer===right){data.passed=true;commit()}else $('explain').textContent='Review the task and try again. '+why}
   $('choices').append(b)
  }
  for(const j of links[i]||[]){
   if(!lessons[j])continue
   const b=document.createElement('button');b.textContent='Open lab · '+lessons[j][0]
   b.onclick=()=>{showLab();select(j)}
   $('related').append(b)
  }
  $('prevTask').disabled=i===0
  $('prevTask').onclick=()=>switchTo(i-1)
  $('nextTask').disabled=i===fieldwork.length-1
  $('nextTask').onclick=()=>switchTo(i+1)
  $("reportEntry").onclick=()=>evidenceReport(box,name,family,finished(i),download)
  $('printEntry').onclick=()=>{
   for(const t of box.querySelectorAll('textarea[data-note]')){t.style.height='auto';t.style.height=t.scrollHeight+8+'px'}
   print()
  }
  $('portfolio').onclick=()=>{
   const lines=['Applied Statistics & Analytics Lab',new Date().toISOString().slice(0,10),'Browser knowledge checks passed '+done.size+' / '+lessons.length,...[...done].map(j=>lessons[j]?.[0]),'','Exercises reviewed '+fieldwork.slice(0,projects).filter((_,i)=>finished(i)).length+' / '+projects]
   fieldwork.forEach(([f,t,url,task],j)=>{
    const r=record(j)
    if(!r.passed&&!r.notes?.some(Boolean))return
    lines.push('',f+' · '+t,finished(j)?'Self-reviewed':'Draft',task,guide+url,...(r.notes||[]).map((v,h)=>(rubrics[j-projects]?.[h]?.[0]||['Inputs','Evidence','Decision'][h])+' — '+v))
   })
   download('statistical-engineering-portfolio.txt',lines.join('\n'),'text/plain')
  }
  box.scrollIntoView({block:'start'})
 }
 function showLab(){
  $('learning').hidden=true;$('pathOpen').setAttribute('aria-pressed','false')
  box.hidden=true;area.hidden=false
  for(const b of ['labOpen','fieldOpen','projectOpen'])$(b).setAttribute('aria-pressed',String(b==='labOpen'))
 }
 $('labOpen').onclick=showLab
 $('fieldOpen').onclick=()=>switchTo(lastExercise)
 $('projectOpen').onclick=()=>switchTo(lastProject)
 function list(){
  const q=$('search').value.trim().toLowerCase()
  $('progress').textContent=done.size+' of '+lessons.length+' browser checks passed · '+count()+' of '+fieldwork.length+' exercises self-reviewed'
  const list=$('list')
  list.replaceChildren()
  function group(title,items){
   if(!items.length)return
   const d=document.createElement('details'),h=document.createElement('summary')
   h.textContent=title+' ('+items.length+')'
   d.open=!!q;d.append(h)
   for(const [label,action] of items){
    const b=document.createElement('button')
    b.textContent=label;b.onclick=action;d.append(b)
   }
   list.append(d)
  }
  const families=new Map()
  lessons.forEach(([name,path],i)=>{
   const family=lessons[i].family||path.split(' → ')[1]||'General'
   if(!(family+' '+name+' '+path).toLowerCase().includes(q))return
   if(!families.has(family))families.set(family,[])
   families.get(family).push([(done.has(i)?'✓ ':'')+name,()=>{dialog.close();showLab();select(i)}])
  })
  for(const [f,items] of families)group('Browser · '+f,items)
  for(const f of familyNames)group((f==='Applied projects'?'':'Minitab · ')+f,fieldwork.flatMap(([family,name],j)=>family===f&&(family+' '+name).toLowerCase().includes(q)?[[(finished(j)?'✓ ':'')+name,()=>switchTo(j)]]:[]))
  if(!list.childElementCount)list.textContent='No matches. Try a shorter search.'
 }
 catalog.onclick=()=>{list();dialog.showModal()}
 $('search').oninput=list
 badge=learning({topics,lessons,fieldwork,done,finished,openTask:switchTo,openLab:i=>{showLab();select(i)},download})
 dashboard()
 return badge
}
