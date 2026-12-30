import {lessons} from './lessons.mjs?v=rw3'
import {curriculum} from './academy-content.mjs?v=rw3'
const safe=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
export const examPass=80
export function examOptions(i,attempt=0){const c=curriculum[i],a=[c.correct,...c.distractors],shift=(i+attempt)%3;return a.map((_,j)=>a[(j+shift)%3])}
export function examHistory(s,stage){return s.academyExams?.[stage]??[]}
export function gradeExam(s,stage,answers){
 if(!Number.isInteger(stage)||stage<0||stage>6||!Array.isArray(answers)||answers.length!==10)return {error:'Choose a stage and complete all ten questions.'}
 const attempts=examHistory(s,stage),attempt=attempts.length
 const result=answers.map((a,j)=>{
  const i=10*stage+j,raw=String(a.numeric??'').trim(),numeric=Number(raw),decision=+a.decision,opts=examOptions(i,attempt)
  if(!raw||!Number.isFinite(numeric)||a.decision==null||a.decision===''||!Number.isInteger(decision)||decision<0||decision>=opts.length)return null
  return {i,numeric,decision:opts[decision],numericCorrect:Math.abs(numeric-Number(lessons[i][2]))<=.001,decisionCorrect:opts[decision]===curriculum[i].correct}
 })
 if(result.some(x=>!x))return {error:'Complete each numerical response and decision choice before submission.'}
 const correct=result.reduce((v,x)=>v+Number(x.numericCorrect)+Number(x.decisionCorrect),0),score=5*correct
 const record={at:s.h,attempt:attempt+1,correct,total:20,score,passed:score>=examPass,results:result}
 ;(s.academyExams??={})[stage]=[...attempts,record]
 return record
}
const b=(t,action,stage)=>'<button type="button" data-academy-exam="'+action+'" data-stage="'+stage+'">'+safe(t)+'</button>'
let openStage=null,context=null
function review(record){if(!record)return '';return '<div class="academy-exam-review"><h4>Recorded attempt '+record.attempt+' · '+record.score+'% · '+(record.passed?'Passed':'Needs review')+'</h4><p>Score '+record.correct+' of '+record.total+' · campaign hour '+record.at+' · pass threshold '+examPass+'%. This local training score is independent of career exercise passes.</p>'+record.results.map(x=>'<details><summary>Module '+(x.i+1)+' · numerical '+(x.numericCorrect?'✓':'review')+' · decision '+(x.decisionCorrect?'✓':'review')+'</summary><p>Numerical answer: '+safe(x.numeric)+' · correct '+safe(lessons[x.i][2])+' · '+safe(lessons[x.i][3])+'</p><p>Your decision: '+safe(x.decision)+' · correct '+safe(curriculum[x.i].correct)+'</p></details>').join('')+'</div>'}
function renderForm(stage,at){return '<section class="academy-exam-form"><h4>Stage '+(stage+1)+' exam · 20 scored responses</h4><p>Complete ten numerical questions and ten best-decision choices. Feedback appears only after submission. Leave the stage without submitting to discard an incomplete attempt.</p>'+Array.from({length:10},(_,j)=>{const i=stage*10+j,c=curriculum[i],l=lessons[i];return '<fieldset><legend>Module '+(i+1)+' · '+safe(l[0])+'</legend><p>'+safe(l[1])+'</p><label>Numerical answer <input id="examNumeric'+j+'" type="number" step="any" autocomplete="off"></label><p><strong>'+safe(c.question)+'</strong></p>'+examOptions(i,at).map((v,k)=>'<label class="academy-option"><input type="radio" name="examDecision'+j+'" value="'+k+'"> '+safe(v)+'</label>').join('')+'</fieldset>'}).join('')+'<p id="academyExamFeedback" role="status"></p>'+b('Submit and grade','submit',stage)+b('Cancel attempt','cancel',stage)+'</section>'}
export function examPanel(s,stages){
 return '<section class="academy-exams"><h3>Seven-stage exam centre</h3><p>Each stage contains 10 numerical and 10 decision responses drawn from its curriculum. Pass mark: '+examPass+'%. Attempts and per-question results are saved in the campaign; stage exams are separate from the 70 lesson exercises. This is local training, not a proctored certification exam.</p><div class="academy-exam-grid">'+stages.map((t,j)=>{const history=examHistory(s,j),last=history.at(-1),best=history.length?Math.max(...history.map(x=>x.score)):null;return '<div class="academy-exam-stage"><h4>Stage '+(j+1)+' · '+safe(t)+'</h4><p>'+(last?'Best '+best+'% · '+history.length+' attempt'+(history.length!==1?'s':''):'Not attempted')+'</p>'+b(openStage===j?'Restart attempt':'Start exam','open',j)+(last?'<details><summary>Review results ('+history.length+' attempts)</summary>'+history.slice().reverse().map(review).join('')+'</details>':'')+'</div>'}).join('')+'</div>'+(openStage==null?'':renderForm(openStage,examHistory(s,openStage).length))+'</section>'
}
export function connectExam(s,lesson,asset,callbacks,renderPage){if(typeof document==='undefined')return;if(context&&context.s!==s)openStage=null;context={s,lesson,asset,callbacks,renderPage}}
if(typeof document!=='undefined')document.addEventListener('click',ev=>{
 const btn=ev.target.closest('[data-academy-exam]');if(!btn||!context)return
 const stage=Number(btn.dataset.stage),action=btn.dataset.academyExam;if(!Number.isInteger(stage)||stage<0||stage>6)return
 const {s,lesson,asset,callbacks,renderPage}=context
 if(action==='open'){openStage=stage}
 if(action==='cancel'){openStage=null}
 if(action==='submit'){
  if(openStage!==stage)return
  const answers=Array.from({length:10},(_,j)=>({numeric:document.getElementById('examNumeric'+j)?.value,decision:document.querySelector('input[name="examDecision'+j+'"]:checked')?.value}))
  const result=gradeExam(s,stage,answers)
  if(result.error){const feedback=document.getElementById('academyExamFeedback');if(feedback)feedback.textContent=result.error;return}
  openStage=null
  if(callbacks?.save)callbacks.save();else try{localStorage.setItem('rw.campaign.1',JSON.stringify(s))}catch{}
 }
 if(callbacks?.render)callbacks.render();else{const page=document.querySelector('.academy-page');if(page)page.outerHTML=renderPage(s,lesson,asset,callbacks)}
 requestAnimationFrame(()=>document.querySelector(openStage==null?'.academy-exams':'.academy-exam-form')?.scrollIntoView({behavior:'instant',block:'start'}))
})
