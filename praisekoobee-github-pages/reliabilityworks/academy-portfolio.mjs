import {curriculum} from './academy-content.mjs?v=rw5'
import {lessons} from './lessons.mjs?v=rw5'
import {alignment} from './academy-standards.mjs?v=rw5'
const esc=v=>String(v??'—').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const arr=v=>Array.isArray(v)?v:[]
const stages=['Fundamentals','PM practitioner','Planner/scheduler','Predictive specialist','Reliability engineer','Advanced engineering','Management']
export function academyPortfolio(s){
 const modules=curriculum.map((_,i)=>{
  const legacy=s.done.includes(i),r=s.academy?.[i],p=s.academyPracticum?.[i],last=arr(p?.attempts).at(-1),review=arr(p?.reviews).at(-1),best=arr(p?.attempts).length?Math.max(...p.attempts.map(a=>a.score)):null
  return {i:i+1,title:lessons[i][0],stage:1+Math.floor(i/10),legacy,concept:!!r?.conceptPassed,evidence:!!r?.evidence?.competency?.passed&&!!r?.evidence?.notes,best,last:last?.score??null,review:review?.total??null,accepted:!!review?.recommendation,reviewer:review?.reviewer??null,at:review?.at??last?.at??null}
 })
 const groups=stages.map((name,i)=>{const rows=modules.filter(x=>x.stage===i+1),exams=arr(s.academyExams?.[i]);return {stage:i+1,name,legacy:rows.filter(x=>x.legacy).length,concept:rows.filter(x=>x.concept).length,evidence:rows.filter(x=>x.evidence).length,practical:rows.filter(x=>x.best===100).length,accepted:rows.filter(x=>x.accepted).length,examAttempts:exams.length,bestExam:exams.length?Math.max(...exams.map(x=>x.score)):null}})
 const standards=alignment.map((v,i)=>{const history=arr(s.academyStandards?.[i]),r=history.at(-1);return {reference:v.code,stage:r?.status??'Public catalogue map only',checked:r?.checked??null,reviewer:r?.reviewer??null,sourceFingerprint:r?.source?.sha256??null}})
 return {campaign:{seed:s.initial,hour:s.h,start:s.start},modules,groups,standards}
}
function table(headers,rows){return '<div class="academy-table"><table><thead><tr>'+headers.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
const yn=x=>x?'Recorded':'Open'
export function portfolioPanel(s){
 const p=academyPortfolio(s)
 return '<details class="academy-portfolio"><summary>Academy assessment portfolio · all 70 modules, seven exams and 18 standards references</summary><p>Current campaign '+esc(p.campaign.seed)+' · hour '+esc(p.campaign.hour)+'. Legacy exercise, recorded evidence, automatic practical marks and local instructor acceptance are separate. No grade or local reviewer record constitutes professional qualification.</p><button type="button" data-academy-portfolio="csv">Export assessment portfolio CSV</button><button type="button" data-academy-portfolio="print">Print portfolio</button><h4>Stage dashboard</h4>'+table(['Stage','Original exercise /10','Concept /10','Evidence /10','Practicum /10','Local acceptance /10','Exam attempts','Best exam %'],p.groups.map(x=>[x.stage+' · '+x.name,x.legacy,x.concept,x.evidence,x.practical,x.accepted,x.examAttempts,x.bestExam]))+'<h4>Module-level gradebook</h4>'+table(['Module','Exercise','Concept','Task evidence','Best /100','Latest /100','Review /8','Local review','Reviewer','Review hour'],p.modules.map(x=>[x.i+' · '+x.title,yn(x.legacy),yn(x.concept),yn(x.evidence),x.best,x.last,x.review,x.accepted?'Acceptance recommended':'Open / revision',x.reviewer,x.at]))+'<h4>Standards reference review</h4>'+table(['Reference','Review stage','Date checked','Reviewer','Source fingerprint'],p.standards.map(x=>[x.reference,x.stage,x.checked,x.reviewer,x.sourceFingerprint]))+'</details>'
}
const csvCell=v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"'
export function portfolioCSV(s){
 const p=academyPortfolio(s),rows=[['ReliabilityWorks Academy portfolio','Local training records — not certification'],['Campaign seed',p.campaign.seed,'Campaign hour',p.campaign.hour,'Start',p.campaign.start],[],['Module','Title','Stage','Original exercise','Concept','Task evidence','Best prac score','Last prac score','Instructor rating /8','Acceptance recommended','Reviewer','Hour'],...p.modules.map(x=>[x.i,x.title,x.stage,x.legacy,x.concept,x.evidence,x.best,x.last,x.review,x.accepted,x.reviewer,x.at]),[],['Stage','Original exercises','Decision checks','Task evidence','Practicums','Local acceptance','Exam attempts','Best exam'],...p.groups.map(x=>[x.stage,x.legacy,x.concept,x.evidence,x.practical,x.accepted,x.examAttempts,x.bestExam]),[],['Standard','Local review status','Checked date','Reviewer','SHA-256 of authorized local file'],...p.standards.map(x=>[x.reference,x.stage,x.checked,x.reviewer,x.sourceFingerprint])]
 return rows.map(x=>x.map(csvCell).join(',')).join('\r\n')
}
let live=null
export function connectPortfolio(s){live=s}
if(typeof document!=='undefined')document.addEventListener('click',ev=>{const el=ev.target.closest('[data-academy-portfolio]');if(!el||!live)return;const act=el.dataset.academyPortfolio;if(act==='print')return window.print();if(act==='csv'){const a=document.createElement('a'),u=URL.createObjectURL(new Blob([portfolioCSV(live)],{type:'text/csv;charset=utf-8'}));a.href=u;a.download='reliabilityworks-academy-portfolio.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}})
