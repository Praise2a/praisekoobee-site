/* Use the existing dashboard curriculum and native progress model through a
   read-only, course-only adapter. No storage initialization or migration. */
import {buildDashboard, validResourceUrl} from '/dashboard/model.mjs';
const list=document.getElementById('hub-resume');
const status=document.getElementById('hub-resume-status');
const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
function renderCard(c){
 const card=node('article',undefined,'hub-resume-card'),h=node('h3',c.title);
 const detail=node('p',c.done+' / '+c.total+' lessons recorded · '+c.progress+'% '+(c.kind==='Lean Sensei'?'course progress':'lesson completion'));
 const progress=node('progress');progress.max=100;progress.value=c.progress;progress.setAttribute('aria-label',c.title+' recorded progress');
 const a=node('a',c.next.label, 'hub-textlink');a.href=c.next.url;card.append(h,detail,progress,a);return card;
}
let meta,allowed;
function refresh(){
 if(!meta||!list||!status)return;
 try{
  const model=buildDashboard({getItem:k=>allowed.has(k)?window.localStorage.getItem(k):null},meta,{entries:[]});
  const started=model.courses.filter(c=>c.started&&c.available&&c.next&&validResourceUrl(c.next.url)).sort((a,b)=>b.latest-a.latest);
  let selected=started.filter(c=>c.progress<100).slice(0,2);if(!selected.length)selected=started.slice(0,2);
  if(selected.length){
   status.textContent='Recent supported course records on this browser. Progress reflects native course evidence, not a credential.';
   list.replaceChildren(...selected.map(renderCard));
  }else{
   status.textContent=model.summary.knownProgress?'No supported saved course activity yet. Start a course below.':'Some saved course records are unavailable. Open My Learning or start a course below.';
   list.replaceChildren(...[['Lean Sensei','Explore the twelve existing courses.','/lean-sensei/','Browse Lean courses →'],['Six Sigma Sensei','Explore the four existing belt courses.','/six-sigma-sensei/','Browse Six Sigma courses →']].map(data=>{
    const card=node('article',undefined,'hub-resume-card'),a=node('a',data[3]);a.href=data[2];card.append(node('h3',data[0]),node('p',data[1]),a);return card;
   }));
  }
  const courses=new Map(model.courses.map(c=>[c.id,c]));
  for(const a of document.querySelectorAll('[data-hub-course]')){
   const c=courses.get(a.dataset.hubCourse),mark=a.querySelector('.hub-course-mark');
   if(!mark||!c)continue;
   mark.hidden=!c.started||!c.available;
   mark.textContent=mark.hidden?'':c.done+' / '+c.total+' recorded · '+c.progress+'%';
  }
 }catch{status.textContent='Saved course records could not be read. Your existing progress has not been changed. Open My Learning to review it.';}
}
async function load(){
 try{
  const r=await fetch('/dashboard/curriculum.json?v=1');if(!r.ok)throw Error();
  meta=await r.json();if(meta.schemaVersion!==1||!Array.isArray(meta.lean)||!Array.isArray(meta.sixSigma))throw Error();
  allowed=new Set([...meta.lean.map(c=>c.key),'pk-ssl-v1','pk-ssz-v1',...meta.sixSigma.map(c=>'pk-ssp-v1:'+c.id)]);
  refresh();
 }catch{status.textContent='Curriculum progress is unavailable. Existing course links remain available.';}
}
load();
window.addEventListener('pageshow',refresh);
window.addEventListener('storage',e=>{if(allowed&&(e.key===null||allowed.has(e.key)))refresh()});
