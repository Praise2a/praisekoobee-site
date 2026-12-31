/* Read only actual existing lesson marks. Never initialize or normalize course storage. */
(() => {
  'use strict';
  const section = document.getElementById('pathways');
  if (!section) return;
  const leanKeys = new Set(['fs','wf','jd','lb','jk','kz','pk','vm','sw','oee','tpm','toc'].map(k => k+'.progress.v1'));
  const cache = new Map();
  const own = (object, key) => Object.prototype.hasOwnProperty.call(object,key);
  function store(key,kind) {
    if (!((kind==='lean' && leanKeys.has(key)) || (kind==='six' && key==='pk-ssl-v1'))) return null;
    if (cache.has(key)) return cache.get(key);
    let data=null;
    try{
      const raw = localStorage.getItem(key);
      if (raw!==null) {
        const parsed=JSON.parse(raw);
        if(parsed && parsed.v===1 && parsed.lessons && typeof parsed.lessons==='object' && !Array.isArray(parsed.lessons)) data=parsed.lessons;
      }
    }catch(e){/* unavailable or invalid: no evidence, not failed or zero mastery */}
    cache.set(key,data);
    return data;
  }
  function refresh() {
    cache.clear();
    section.querySelectorAll('.path-card').forEach(card => {
      card.querySelectorAll('.path-mark').forEach(mark => mark.remove());
      const summary=card.querySelector('.path-progress');
      const links=Array.from(card.querySelectorAll('a[data-pathway-lesson]'));
      const seen=new Set();
      let count=0,known=0,total=0;
      for (const a of links) {
        const {pathwayKey:key,pathwayKind:kind,pathwayLesson:id}=a.dataset;
        const identity=key+':'+id;
        if(seen.has(identity)) continue;
        seen.add(identity); total++;
        const marks=store(key,kind);
        if(!marks)continue;
        known++;
        const mark=own(marks,id)?marks[id]:undefined;
        if(typeof mark==='number' && Number.isFinite(mark) && mark>0){
          count++;
          const badge=document.createElement('span');
          badge.className='path-mark';badge.textContent=' · Saved lesson mark';
          a.insertAdjacentElement('afterend',badge);
        }
      }
      if(!summary) return;
      if(known===0){summary.hidden=true;summary.textContent='';return;}
      summary.textContent=count+' recorded lesson mark'+(count===1?'':'s')+' · '+known+' of '+total+' linked lesson'+(total===1?'':'s')+' with readable saved course records. Not a pathway completion score.';
      summary.hidden=false;
    });
  }
  refresh();
  window.addEventListener('pageshow',refresh);
  window.addEventListener('storage',event=> {if(event.key===null || leanKeys.has(event.key) || event.key==='pk-ssl-v1')refresh()});
})();

/* Expose historical deep links and native objective disclosures even when their
   parent resource directory is initially folded. No progress writes. */
(() => {
 const reveal=()=>{
   let id;try{id=decodeURIComponent(location.hash.slice(1))}catch{return}
   const target=document.getElementById(id);
   if(!target||!target.closest('main'))return;
   let opened=false;
   if(target instanceof HTMLDetailsElement&&!target.open){target.open=true;opened=true}
   for(let el=target.parentElement;el;el=el.parentElement){
     if(el instanceof HTMLDetailsElement&&!el.open){el.open=true;opened=true}
   }
   if(opened)requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
 };
 window.addEventListener('hashchange',reveal);
 window.addEventListener('pageshow',reveal);
 reveal();
})();
