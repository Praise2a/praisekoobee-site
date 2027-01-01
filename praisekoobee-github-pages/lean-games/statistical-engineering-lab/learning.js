import {when,fieldUse} from './when.mjs'
import {practicalIds} from './practice.js?v=auto53'
import {esc} from './plot.js?v=steps23'
// Original lesson indices are stable because progress is saved with these IDs.
const legacy=[
 97,57,36,39,41,44,62,110,59,60,63,64,61,65,66,67,68,101,
 61,88,89,90,91,91,67,68,92,129,130,131,134,135,136,137,
 149,150,155,156,154,122,125,126,129,123,127,152,153,138,139
]
const stages=[
 ['Fundamentals','Prepare a reliable worksheet and choose a graph that answers the question.',['Orientation','Data','Calc','Graphs']],
 ['Statistical inference','Estimate effects, test assumptions and plan a sample before collecting data.',['Basic statistics','Tables','Nonparametric','Equivalence','Power','Resampling']],
 ['Green Belt · process control','Verify the measurement system, investigate instability and assess capability.',['Measurement systems','Control charts','Capability','Quality tools']],
 ['Black Belt · experimentation','Fit models, design trials and confirm improvements with independent observations.',['ANOVA','Regression','DOE','Optimization']],
 ['Master Black Belt · advanced methods','Evaluate model risk, reliability, forecasts and reproducible workflows.',['Reliability','Multivariate','Time series','Predictive analytics','Assistant and automation']],
 ['Applied projects','Connect a business decision to the data, analysis, limitations and follow-up plan.',['Applied projects']]
]
export function mapTopics(topics,lessons,fieldwork){
 const items=topics.map(([family,name],i)=>{
  const field=fieldwork.findIndex(([f,n])=>family===f&&name===n)
  const labs=[]
  lessons.forEach((l,j)=>{
   if(j<legacy.length?legacy[j]===i:l.family===family&&l.topic===name)labs.push(j)
  })
  return {i,family,name,field,labs,stage:stages.findIndex(s=>s[2].includes(family))}
 })
 return items
}
export function learning({topics,lessons,fieldwork,done,finished,openTask,openLab,download}){
 const items=mapTopics(topics,lessons,fieldwork)
 const $=id=>document.getElementById(id)
 const host=$('learning')
 const complete=o=>o.labs.every(i=>done.has(i))&&(o.field<0||finished(o.field))&&(o.labs.length>0||o.field>=0)
 const progress=()=>items.filter(complete).length+' / '+items.length
 const badge=()=>{$('pathCount').textContent=progress()}
 function draw(){
  const q=$('topicFilter').value.toLowerCase().trim()
  const area=$('pathSections')
  area.replaceChildren()
  const next=items.filter(o=>!complete(o)).sort((a,b)=>a.stage-b.stage)[0]
  const button=$('resumeTopic')
  button.disabled=!next
  button.textContent=next?'Continue · '+next.name:'All topics reviewed'
  button.onclick=()=>{
   const i=next.labs.find(j=>!done.has(j))
   if(i!=null)openLab(i);else openTask(next.field)
  }
  $('totalPath').textContent=progress()+' topics complete'
  for(const [level,[title,goal,families]] of stages.entries()){
   const all=items.filter(o=>o.stage===level),total=all.filter(complete).length
   const visible=all.filter(o=>(title+' '+o.family+' '+o.name).toLowerCase().includes(q)&&(!$('remaining').checked||!complete(o)))
   if(!visible.length)continue
   const section=document.createElement('details')
   section.open=q!==''||next?.stage===level
   section.innerHTML='<summary>'+(level+1)+' · '+title+' <span>'+total+' / '+all.length+'</span></summary><progress value="'+total+'" max="'+all.length+'"></progress><p>'+goal+'</p>'
   for(const f of families){
    const rows=visible.filter(o=>o.family===f)
    if(!rows.length)continue
    const h=document.createElement('h3');h.textContent=f;section.append(h)
    for(const o of rows){
     const row=document.createElement('div')
     row.className='pathRow'
     row.innerHTML='<strong>'+(complete(o)?'✓ ':'')+esc(o.name)+'<small class="pathUse">When to use · '+esc(o.labs.length?o.labs.map(i=>when[i]).join(' '):fieldUse(lessons,o.family,o.name))+'</small></strong>'
     function add(label,pass,onclick){
      const b=document.createElement('button');b.textContent=(pass?'✓ ':'')+label;b.onclick=onclick;row.append(b)
     }
     o.labs.forEach(i=>add(o.labs.length>1?lessons[i][0]:'Browser lab',done.has(i),()=>openLab(i)))
     if(o.field>=0)add(o.stage===5?'Open project':practicalIds.includes(o.field)?'Interactive practice':'Minitab practice',finished(o.field),()=>openTask(o.field))
     section.append(row)
    }
   }
   area.append(section)
  }
  if(!area.childElementCount)area.textContent='No matching topics. Change your search or the unfinished filter.'
 }
 host.innerHTML='<h2>From fundamentals to Master Black Belt</h2><div class="bar"><strong id="totalPath"></strong><button id="resumeTopic"></button><button id="pathExport">Export progress CSV</button></div><p>Pass the knowledge checks and self-review the evidence requested for each topic. A topic with both activities needs both. Progress stays in this browser and represents training practice, not professional certification.</p><div class="bar"><input id="topicFilter" type="search" placeholder="Find a topic or family" aria-label="Find a topic or family"><label><input id="remaining" type="checkbox"> Unfinished only</label></div><div id="pathSections"></div>'
 $('topicFilter').oninput=$('remaining').onchange=draw
 $('pathExport').onclick=()=>download('training-progress.csv',Papa.unparse([['Stage','Family','Topic','Browser checks passed','Browser checks required','Practice reviewed','Complete'],...items.map(o=>[stages[o.stage][0],o.family,o.name,o.labs.filter(j=>done.has(j)).length,o.labs.length,o.field<0?'N/A':finished(o.field)?'Yes':'No',complete(o)?'Yes':'No'])]),'text/csv')
 $('pathOpen').onclick=()=>{
  $('analysisArea').hidden=$('fieldwork').hidden=true;host.hidden=false
  for(const b of document.querySelectorAll('.tracks button'))b.setAttribute('aria-pressed',String(b.id==='pathOpen'))
  draw()
 }
 badge()
 return badge
}
