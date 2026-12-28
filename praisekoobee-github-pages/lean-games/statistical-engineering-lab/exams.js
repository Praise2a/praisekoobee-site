import {esc} from './plot.js?v=steps23'
import {mapTopics} from './learning.js?v=desk42'
const titles=['Yellow Belt','Green Belt','Black Belt','Master Black Belt']
const stages=[[0],[1,2],[3],[4]]
const shuffle=a=>{
 const b=a.slice()
 for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}
 return b
}
const pick=n=>Math.floor(Math.random()*n)
function practical(level){
 const a=5+pick(10),b=20+pick(12),c=100+pick(30)
 const cases=[
  [['A pipe lot contains '+c+' tubes. '+a+' fail ultrasonic testing. Find first-pass yield (%).',100*(c-a)/c,'Divide first-pass good count by total count and multiply by 100.'],
   ['Five diameter readings in mm are '+[c-1,c,c+1,c+2,c+3].join(', ')+'. Find the sample mean (mm).',c+1,'Divide the sum of all five measurements by five.']],
  [['A stable wall gauge process has LSL = 4, USL = 6, mean = 5.2 mm and within σ = '+a/100+' mm. Calculate Cpk.',.8/(3*a/100),'Use the nearer specification distance divided by three within standard deviations.'],
   ['The mill inspects '+c+' pipes on Monday and '+b+' on Tuesday. There are '+a+' and 2 nonconforming pipes, respectively. Find the pooled P chart center line as a percentage.',100*(a+2)/(c+b),'Divide total nonconforming by total inspected.']],
  [['In a balanced 2² weld trial, the means at (−,−), (+,−), (−,+), (+,+) are '+[c,c+a,c+b,c+b+a+4].join(', ')+'. Calculate the main effect of A in MPa. A is the first sign.',a+2,'Subtract the average at low A from the average at high A.'],
   ['A coating model with an intercept uses '+c+' observations, two predictors and residual sum of squares '+b+'. Calculate residual standard error.',Math.sqrt(b/(c-3)),'Take the square root of SSE divided by N minus three fitted coefficients.']],
  [['Mill bearing life follows a Weibull model with shape 2 and scale '+c+' days. Find survival at '+b+' days (%).',100*Math.exp(-((b/c)**2)),'Multiply exp(−(time / scale)²) by 100.'],
   ['A weld alarm detects '+b+' actual defects and misses '+a+'. It also raises 12 false alarms. Find sensitivity (%).',100*b/(b+a),'Sensitivity is true positives divided by all actual positives, expressed as a percentage.']]
 ]
 return cases[level].map(([prompt,answer,why])=>({prompt,answer,why,area:'Applied calculations'}))
}
const correct=(q,v)=>q.options?v===q.answer:String(v??'').trim()!==''&&Number.isFinite(+v)&&Math.abs(+v-q.answer)<.00501
export function academy(lessons,topics,download){
 const root=document.getElementById('examBody'),key='sel.assessments.v1'
 const state=JSON.parse(localStorage.getItem(key)||'{"history":[]}')
 const save=()=>localStorage.setItem(key,JSON.stringify(state))
 const items=mapTopics(topics,lessons,[])
 const pools=stages.map(group=>items.filter(t=>group.includes(t.stage)).flatMap(t=>t.labs.map(i=>{
  const [name,,,,prompt,answer,wrong,why]=lessons[i]
  return {name,prompt,answer,options:[answer,wrong],why,area:t.family}
 })).filter(q=>q.prompt&&q.answer&&q.options[1]&&q.answer!==q.options[1]))
 let timer
 const button=(id,txt)=>'<button id="'+id+'" type="button">'+txt+'</button>'
 const id=k=>root.querySelector('#'+k)
 function certificate(r){
  const label=titles[r.level]
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 740" width="1100" height="740"><rect width="1100" height="740" fill="#f9fbfc"/><rect x="32" y="32" width="1036" height="676" fill="none" stroke="#0b6470" stroke-width="5"/><g text-anchor="middle" font-family="Georgia" fill="#123451">'+[[116,26,'Statistical Engineering Lab'],[206,52,'Certificate of achievement'],[294,23,'Awarded to'],[364,Math.min(47,860/r.name.length),r.name],[438,24,'for passing the internal assessment'],[512,42,label],[575,24,r.score+'%   ·   '+r.date.slice(0,10)],[644,18,'Independent training record • No external accreditation or Minitab endorsement']].map(([y,s,t])=>'<text x="550" y="'+y+'" font-size="'+s+'">'+esc(t)+'</text>').join('')+'</g></svg>'
  download(label+' certificate.svg',svg,'image/svg+xml')
 }
 function dashboard(){
  clearInterval(timer)
  const h=state.history
  root.innerHTML='<p>Eight randomized knowledge questions and two numerical assignments per attempt. Allow 20 minutes. Pass with at least 80% and both calculations correct. The clock continues if you leave. Records and names stay in this browser. Certificates document independent lab assessments only.</p><div class="bar"><label>Learner name <input maxlength="48" id="learner" autocomplete="off"></label><label>Assessment <select id="belt">'+titles.map((t,i)=>'<option value="'+i+'">'+t+'</option>').join('')+'</select></label>'+button('takeExam','Start timed assessment')+'</div><p id="examMsg" role="status"></p><div id="reportCard"></div>'
  const card=()=>{
   const name=id('learner').value.trim(),records=h.filter(r=>r.name===name)
   const scores={}
   records.forEach(r=>r.results.forEach(v=>{
    const s=scores[v.area]??=[0,0];s[1]++;if(v.ok)s[0]++
   }))
   id('reportCard').innerHTML='<h3>Competency summary</h3>'+(records.length?'<div class="scroll"><table><thead><tr><th>Area</th><th>Correct</th><th>Accuracy</th></tr></thead><tbody>'+Object.entries(scores).map(([k,[a,b]])=>'<tr><td>'+esc(k)+'</td><td>'+a+' / '+b+'</td><td>'+Math.round(100*a/b)+'%</td></tr>').join('')+'</tbody></table></div><h3>Attempt history</h3>'+records.map((r,i)=>'<p>'+r.date.slice(0,10)+' · '+titles[r.level]+' · '+r.score+'% · '+(r.pass?'Passed '+button('cert'+i,'Download certificate'):'Practice required')+' '+button('review'+i,'Review answers')+'</p>').join('')+button('records','Export learner record'):'<p>No attempts recorded for this name.</p>')
   records.forEach((r,i)=>{
    if(r.pass)id('cert'+i).onclick=()=>certificate(r)
    id('review'+i).onclick=()=>review(r)
   })
   if(records.length)id('records').onclick=()=>download('assessment-record.json',JSON.stringify(records,null,2),'application/json')
  }
  id('learner').value=h.at(-1)?.name||''
  id('learner').oninput=card;card()
  id('takeExam').onclick=()=>{
   const name=id('learner').value.trim(),level=+id('belt').value
   if(!name){id('examMsg').textContent='Enter the name for your individual record.';return}
   const unique=[...new Map(shuffle(pools[level]).map(q=>[q.prompt,q])).values()]
   if(unique.length<8){id('examMsg').textContent='Insufficient unique questions.';return}
   const questions=unique.slice(0,8).map(q=>({...q,options:shuffle(q.options)})).concat(practical(level))
   state.active={name,level,until:Date.now()+1200000,questions,answers:{}}
   save();run()
  }
 }
 function review(r){
  root.innerHTML='<h3>'+titles[r.level]+' · '+r.score+'% · '+(r.pass?'Passed':'Practice required')+'</h3>'+button('backExam','Return to assessments')+(r.pass?' '+button('certificate','Download certificate'):'')+r.results.map((q,i)=>'<p><b>'+(i+1)+'. '+esc(q.prompt)+'</b><br>'+(q.ok?'Correct':'Review')+' · Your answer '+esc(String(q.value||'—'))+' · Expected '+esc(String(q.answer))+'<br>'+esc(q.why||'')+'</p>').join('')
  id('backExam').onclick=dashboard
  if(r.pass)id('certificate').onclick=()=>certificate(r)
 }
 function run(){
  const {level,name,until,questions,answers}=state.active
  function finish(){
   clearInterval(timer)
   const results=questions.map((q,i)=>({...q,value:answers[i],ok:correct(q,answers[i]),answer:q.options?q.answer:q.answer.toFixed(2)}))
   const score=results.filter(q=>q.ok).length*10
   const r={level,name,date:new Date().toISOString(),results,score,pass:score>=80&&results.slice(-2).every(q=>q.ok)}
   state.history.push(r);delete state.active;save();review(r)
  }
  root.innerHTML='<h3>'+titles[level]+' · '+esc(name)+' · <span id="examRemaining"></span></h3>'+questions.map((q,i)=>'<fieldset><legend>'+(i+1)+'. '+esc(q.name||'Mill assignment')+'</legend><p>'+esc(q.prompt)+'</p>'+(q.options?q.options.map((v,j)=>'<label><input type="radio" name="q'+i+'" value="'+j+'" '+(answers[i]===v?'checked':'')+'> '+esc(v)+'</label>').join(''):'<label>Round to two decimals <input type="number" name="q'+i+'" step="any" value="'+esc(answers[i]||'')+'"></label>')+'</fieldset>').join('')+button('gradeExam','Submit and grade')
  root.querySelectorAll('input').forEach(el=>el.oninput=()=>{
   if(Date.now()>=until){finish();return}
   const i=+el.name.slice(1)
   answers[i]=questions[i].options?questions[i].options[+el.value]:el.value;save()
  })
  id('gradeExam').onclick=finish
  const tick=()=>{
   const s=Math.ceil((until-Date.now())/1000)
   if(s<=0){finish();return}
   id('examRemaining').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' remaining'
  }
  timer=setInterval(tick,1000);tick()
 }
 if(state.active){root.parentElement.open=true;run()}else dashboard()
}
