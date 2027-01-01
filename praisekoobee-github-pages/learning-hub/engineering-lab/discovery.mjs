// Reuse the Simulation Center catalog and shared local activity history.
import {RECENTS_KEY,cleanRecents,levelsFor} from '/simulators/discovery-model.mjs';
const root=document.querySelector('#lg-root'),tools=document.querySelector('#eng-tools');
if(root&&tools)try{
 const response=await fetch('/simulators/catalog.json?v=2');if(!response.ok)throw Error('Catalog unavailable');
 const catalog=(await response.json()).entries, labs=catalog.filter(e=>e.type==='Engineering Lab'), ids=new Set(catalog.map(e=>e.id)), byId=new Map(labs.map(e=>[e.id,e]));
 if(labs.length!==11)throw Error('Catalog unavailable');const entries=[...root.querySelectorAll('[data-eng-id]')];
 const category=document.querySelector('#eng-category'),level=document.querySelector('#eng-level'),view=document.querySelector('#eng-view'),count=document.querySelector('#eng-count'),grid=root.querySelector('.lg-grid');
 const safeGet=k=>{try{return localStorage.getItem(k)}catch{return null}};
 const recent=()=>{try{return cleanRecents(JSON.parse(safeGet(RECENTS_KEY)||'[]'),ids)}catch{return []}};
 const addOption=(s,v)=>s.add(new Option(v,v)); [...new Set(labs.flatMap(e=>e.categories))].sort().forEach(v=>addOption(category,v)); ['Introductory','Intermediate','Advanced'].forEach(v=>addOption(level,v));
 const quick=root.querySelector('.eng-quick-categories');const quickButtons=[];
 if(quick){for(const [label,v] of [['All labs',''],['Quality','Quality engineering'],['Statistics','Statistical engineering'],['DOE','Design of Experiments'],['Reliability','Maintenance and reliability'],['Risk','Risk and decision analysis'],['Supply chain','Supply chain and inventory'],['Operations','Manufacturing operations'],['Problem-solving','Structured problem-solving']]){const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.category=v;b.addEventListener('click',()=>{category.value=v;render()});quick.append(b);quickButtons.push(b)}}
 let pending=[];
 function render(){
   const current=view.value==='recent'?new Map(cleanRecents([...recent(),...pending],ids).map(r=>[r.id,r.at])):null;let hits=0;
   const ordered=current?entries.slice().sort((a,b)=>(current.get(b.dataset.engId)||0)-(current.get(a.dataset.engId)||0)):entries;
   let cursor=grid.firstElementChild;
   for(const card of ordered){const e=byId.get(card.dataset.engId);card.hidden=!e||(category.value&&!e.categories.includes(category.value))||(level.value&&!levelsFor(e).includes(level.value))||(view.value==='recent'&&!current.has(e.id));if(!card.hidden)hits++;if(card!==cursor)grid.insertBefore(card,cursor);cursor=card.nextElementSibling}
   quickButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===category.value)));
   count.textContent=hits+' of '+labs.length+' laboratories'+(hits?'':' — try another category or clear filters.');
 }
 for(const el of [category,level,view])el.addEventListener('change',render);
 document.querySelector('#eng-clear').addEventListener('click',()=>{category.value=level.value='';view.value='all';render()});
 for(const card of entries){const a=card.querySelector('.lg-card');a?.addEventListener('click',()=>{const record={id:card.dataset.engId,at:Date.now()};const current=cleanRecents([record,...recent(),...pending],ids);try{localStorage.setItem(RECENTS_KEY,JSON.stringify(current))}catch{pending=current;document.querySelector('#eng-recent-note').textContent='Browser storage is unavailable; this visit can only track launches temporarily.'}})}
 // Existing native save entry points only. Do not copy/parse large campaign state.
 const resume=[
  ['statistical-engineering-lab','sel.workspace.v1','Open Statistics Lab (saved workspace detected)'],
  ['doe-lab','doe1.current','Open DOE Lab (saved mission detected)'],
 ];
 const used=new Set(),list=document.querySelector('#eng-resume-list');
 const hasKey=key=>{try{for(let i=0;i<localStorage.length;i++)if(localStorage.key(i)===key)return true}catch{}return false};
 for(const [id,key,label] of resume){if(used.has(id)||!hasKey(key))continue;const e=byId.get(id);if(!e)continue;used.add(id);const li=document.createElement('li'),a=document.createElement('a');a.href=e.url;a.textContent=label;li.append(a);list.append(li)}
 if(used.size)document.querySelector('#eng-resume').hidden=false;
 tools.hidden=false;render();
}catch{/* Leave the complete original static directory accessible if enhancement data cannot load. */}
