import {fieldwork} from './fieldwork.js?v=graph29'
import {esc} from './plot.js?v=steps23'
import {mapTopics} from './learning.js?v=auto53'
const titles=['Yellow Belt','Green Belt','Black Belt','Master Black Belt']
const stages=[[0],[1,2],[3],[4]]
const shuffle=a=>{
 const b=a.slice()
 for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}
 return b
}
const pick=n=>Math.floor(Math.random()*n)
function caseBank(level,a,b,c){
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
 const more=[
  [
   ['A coil change starts at 23:50 and ends at 00:'+b+' the next day. How many minutes was the line stopped?',10+b,'Add the ten minutes before midnight to the minutes after midnight.'],
   ['A line produces '+c+' pipes in '+a+' minutes. At a constant rate how many pipes per hour is that?',c*60/a,'Divide by elapsed minutes and multiply by 60.'],
   ['A quality team records '+a+' cut defects, '+b+' seam defects and '+c+' surface defects. What percentage of all defects are seam defects?',100*b/(a+b+c),'Divide the seam count by all three defect counts.'],
   ['Two shifts process '+a+' and '+b+' tons with mean wall thicknesses 5.1 and 4.9 mm. Find the tonnage-weighted mean thickness in mm.',(5.1*a+4.9*b)/(a+b),'Weight each mean by its tonnage and divide by total tons.'],
   ['The range of a diameter sample is required. Readings in mm are '+[c,c+a,c-2,c+b,c+4].join(', ')+'. Find the range in mm.',b+2,'Subtract the minimum reading from the maximum.'],
   ['A batch has '+c+' pipes and '+a+' recorded defects. Each pipe has four defect opportunities. Find defects per million opportunities.',a*1e6/(4*c),'Divide defects by four times the pipe count and multiply by one million.']
  ],
  [
   ['The average moving range for successive wall readings is '+a/100+' mm. Use d₂ = 1.128. Estimate within-process σ in mm.',a/100/1.128,'Divide the mean moving range by d₂.'],
   ['A stable normally distributed diameter has tolerance width '+b/10+' mm and within σ = '+a/100+' mm. Find Cp.',(b/10)/(6*a/100),'Cp is tolerance width divided by six within standard deviations.'],
   ['A weld sample shows '+b+' defects in '+c+' metres. Find defects per 100 metres.',100*b/c,'Divide defect count by inspected length and multiply by 100.'],
   ['For a 95% two-sided mean interval with known σ = '+a+' MPa, desired half-width 2 MPa and z = 1.96, find the minimum whole sample size.',Math.ceil((1.96*a/2)**2),'Square zσ divided by the margin and round up.'],
   ['The stable defect proportion is 0.05. Find the upper three-sigma P chart limit in percent for '+c+' inspected tubes.',100*(.05+3*Math.sqrt(.05*.95/c)),'Add three binomial standard errors to the historical proportion, then convert to percent.'],
   ['The gage variance is '+a+' and total variance is '+c+' in the same squared units. Find percent study variation for the gage.',100*Math.sqrt(a/c),'Study variation uses the ratio of standard deviations. Take the square root of the variance ratio.']
  ],
  [
   ['In a weld trial the treatment sum of squares is '+c+' with 2 DF. Error sum of squares is '+b+' with 12 DF. Calculate the F statistic.',6*c/b,'Divide the treatment mean square by the error mean square.'],
   ['A fitted tensile model has total sum of squares '+c+' and residual sum of squares '+b+'. Find R² in percent.',100*(1-b/c),'Subtract residual SS divided by total SS from one, then multiply by 100.'],
   ['A factorial experiment has three factors at two levels, '+a+' complete replicates and three additional center runs in total. Find the run count.',8*a+3,'Each replicate requires eight combinations. Add the three center runs once.'],
   ['The fitted model in coded units is Y = '+c+' + '+a+'A − 2B + 3AB. Predict Y at A = 1 and B = −1.',c+a-1,'Substitute both signs, including their product in the interaction term.'],
   ['For a mixture with A = '+a+'% and B = '+b+'%, find the required percentage of C.',100-a-b,'The component percentages sum to 100.'],
   ['A fitted logistic coefficient for speed is '+a/100+'. What is the odds ratio for a five-unit increase, holding other predictors fixed?',Math.exp(5*a/100),'Exponentiate the coefficient times the five-unit change.']
  ],
  [
   ['A right-censored exponential bearing study records '+a+' independent failures over '+c*100+' total exposure hours. Estimate mean lifetime in hours.',c*100/a,'Divide total exposure including censored exposure by the number of failures.'],
   ['A forecast has errors '+a+', −'+b+' and 0 tons. Calculate the root mean squared error in tons.',Math.sqrt((a*a+b*b)/3),'Average the three squared errors, then take the square root.'],
   ['A classifier correctly flags '+b+' defective welds but flags '+a+' conforming welds too. Find positive predictive value in percent.',100*b/(b+a),'Divide true positives by all positive predictions.'],
   ['The first two eigenvalues of a three-variable correlation matrix are 1.6 and '+((b+10)/40).toFixed(3)+'. What percent of total variance do they explain?',100*(1.6+(b+10)/40)/3,'Divide their sum by the trace of the correlation matrix, which is three.'],
   ['A two-response optimization gives individual desirabilities '+a/20+' and '+b/40+'. Calculate the equal-weight composite desirability.',Math.sqrt(a*b/800),'Take the geometric mean of the two desirabilities.'],
   ['A reliability demonstration assumes exponential life with target mean '+c+' hours. At 95% confidence and zero failures, find the required total exposure hours.',-c*Math.log(.05),'Multiply the target mean by the negative natural log of the allowed 5% tail probability.']
  ]
 ]
 return [...cases[level],...more[level]]
}
function practical(level){
 return shuffle(caseBank(level,5+pick(10),20+pick(12),100+pick(30))).slice(0,2).map(([prompt,answer,why])=>({prompt,answer,why,area:'Applied calculations'}))

}
const correct=(q,v)=>q.options?v===q.answer:String(v??'').trim()!==''&&Number.isFinite(+v)&&Math.abs(+v-q.answer)<.00501
export function academy(lessons,topics,download){
 const root=document.getElementById('examBody'),key='sel.assessments.v1'
 const state=JSON.parse(localStorage.getItem(key)||'{"history":[]}')
 const save=()=>localStorage.setItem(key,JSON.stringify(state))
 const items=mapTopics(topics,lessons,fieldwork)
 const pools=stages.map(group=>items.filter(t=>group.includes(t.stage)).flatMap(t=>{
  const questions=t.labs.map(i=>{
  const [name,,,,prompt,answer,wrong,why]=lessons[i]
  return {name,prompt,answer,options:[answer,wrong],why,area:t.family}
  })
  if(t.field>=0){
   const [,name,,,prompt,answer,wrong,why]=fieldwork[t.field]
   questions.push({name,prompt,answer,options:[answer,wrong],why,area:t.family})
  }
  return questions
 }).filter(q=>q.prompt&&q.answer&&q.options[1]&&q.answer!==q.options[1]))
 let timer
 const button=(id,txt)=>'<button id="'+id+'" type="button">'+txt+'</button>'
 const id=k=>root.querySelector('#'+k)
 function certificate(r){
  const label=titles[r.level]
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 740" width="1100" height="740"><rect width="1100" height="740" fill="#f9fbfc"/><rect x="32" y="32" width="1036" height="676" fill="none" stroke="#0b6470" stroke-width="5"/><g text-anchor="middle" font-family="Georgia" fill="#123451">'+[[116,26,'Applied Statistics & Analytics Lab'],[206,52,'Certificate of achievement'],[294,23,'Awarded to'],[364,Math.min(47,860/r.name.length),r.name],[438,24,'for passing the internal assessment'],[512,42,label],[575,24,r.score+'%   ·   '+r.date.slice(0,10)],[644,18,'Independent training record • No external accreditation or Minitab endorsement']].map(([y,s,t])=>'<text x="550" y="'+y+'" font-size="'+s+'">'+esc(t)+'</text>').join('')+'</g></svg>'
  download(label+' certificate.svg',svg,'image/svg+xml')
 }
 function dashboard(){
  clearInterval(timer)
  const h=state.history
  root.innerHTML='<p>Eight knowledge questions across subject areas and two numerical assignments drawn from eight industrial cases per level. Allow 20 minutes. Pass with at least 80% and both calculations correct. The clock continues if you leave. Records and names stay in this browser. Certificates document independent lab assessments only.</p><div class="bar"><label>Learner name <input maxlength="48" id="learner" autocomplete="off"></label><label>Assessment <select id="belt">'+titles.map((t,i)=>'<option value="'+i+'">'+t+'</option>').join('')+'</select></label>'+button('takeExam','Start timed assessment')+'</div><p id="examMsg" role="status"></p><div id="reportCard"></div>'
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
   const areas=new Set()
   const spread=unique.filter(q=>{if(areas.has(q.area))return false;areas.add(q.area);return true})
   const questions=shuffle([...spread,...unique.filter(q=>!spread.includes(q))].slice(0,8)).map(q=>({...q,options:shuffle(q.options)})).concat(practical(level))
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
