/* Enhance the existing static directory only after the shared catalog loads. */
import {CATEGORIES,LEVELS,TYPES,FAVORITES_KEY,RECENTS_KEY,buildIndex,select,readFilters,filterURL,defaultFilters,hasFilters,cleanFavorites,cleanRecents} from './discovery-model.mjs?v=2';

const controls=document.getElementById('sim-discovery');
const form=document.getElementById('sim-filter-form');
const box=document.getElementById('sim-filter-results');
const grid=document.getElementById('sim-results-grid');
const heading=document.getElementById('sim-results-heading');
const status=document.getElementById('sim-results-status');
const storageNote=document.getElementById('sim-storage-note');
const empty=document.getElementById('sim-empty-results');
const shareStatus=document.getElementById('sim-share-status');
const fallback=document.getElementById('sim-share-fallback');
const manualURL=document.getElementById('sim-share-url');
const query=document.getElementById('sim-query');
const category=document.getElementById('sim-category');
const level=document.getElementById('sim-level');
const type=document.getElementById('sim-type');
const view=document.getElementById('sim-view');
const groups=[...document.querySelectorAll('.sim-group')];

function addOptions(field,options){for(const label of options){let o=document.createElement('option');o.value=label;o.textContent=label;field.append(o);}}
function loadStored(key,clean){
 try{return clean(JSON.parse(localStorage.getItem(key)||'[]'));}catch{return clean([]);}
}
function writeStored(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}}
function storageAvailable(){try{void localStorage.getItem(FAVORITES_KEY);return true;}catch{return false;}}
let state=readFilters(location.href);

async function start(){
 if(!controls||!form||!box||!grid||!groups.length)return;
 const res=await fetch(new URL('./catalog.json?v=games35r',import.meta.url),{credentials:'same-origin'});
 if(!res.ok)throw new Error('Catalog unavailable');
 const data=await res.json(); if(!data||data.schemaVersion!==1||!Array.isArray(data.entries))throw new Error('Catalog format unsupported');
 const cards=new Map();
 for(const group of groups){
  const host=group.querySelector('.sim-grid');
  for(const card of host.querySelectorAll('[data-sim-id]')){
   const id=card.getAttribute('data-sim-id');
   cards.set(id,{card,host,button:null,matched:null});
  }
 }
 const catalog=data.entries.filter(x=>x&&typeof x.id==='string'&&typeof x.title==='string'&&cards.has(x.id));
 if(catalog.length!==cards.size||new Set(catalog.map(x=>x.id)).size!==cards.size)throw new Error('Directory does not match catalog');
 const allowed=new Set(catalog.map(x=>x.id));
 const cleanF=x=>cleanFavorites(x,allowed),cleanR=x=>cleanRecents(x,allowed);
 const index=buildIndex(catalog);
 const byId=new Map(catalog.map(x=>[x.id,x]));
 let memoryOnly=!storageAvailable();
 let favorites=loadStored(FAVORITES_KEY,cleanF),recent=loadStored(RECENTS_KEY,cleanR);

 function updateStorageNote(){
  storageNote.textContent=memoryOnly
   ?'Browser storage is unavailable. Favorites and recently launched items work in this tab until it closes or reloads; no course progress or personal saved items are included in copied links.'
   :'Favorites and recently launched items are saved only in this browser. Recently launched lists applications opened from this directory, not your full browsing history. A copied filter link never includes your personal saved items or course progress.';
 }
 function persist(key,val){if(!writeStored(key,val)){memoryOnly=true;updateStorageNote();}}
 function favoriteButton(id){
  const title=byId.get(id).title;
  const b=document.createElement('button'); b.type='button';b.className='sim-favorite';b.dataset.favoriteId=id;
  b.addEventListener('click',()=>{
   const selected=favorites.includes(id);
   favorites=selected?favorites.filter(x=>x!==id):cleanF([...favorites,id]);
   persist(FAVORITES_KEY,favorites);syncFavorite(id);
   if(state.view==='favorites'){render();heading.focus({preventScroll:true});}
  });
  cards.get(id).card.querySelector('.sim-actions').append(b);return b;
 }
 function syncFavorite(id){
  const b=cards.get(id).button;
  if(!b)return;
  const checked=favorites.includes(id);b.setAttribute('aria-pressed',String(checked));
  b.setAttribute('aria-label','Favorite '+byId.get(id).title);
  b.title=checked?'Remove from favorites':'Add to favorites';
  const icon=document.createElement('span');icon.className='sim-favorite-icon';icon.setAttribute('aria-hidden','true');icon.textContent=checked?'★':'☆';
  const label=document.createElement('span');label.textContent=checked?'Favorited':'Favorite';
  b.replaceChildren(icon,label);
 }
 function markRecent(id){
  if(!allowed.has(id))return;
  recent=cleanR([{id,at:Date.now()},...recent.filter(x=>x.id!==id)]);
  persist(RECENTS_KEY,recent);
 }
 function readForm(){return {q:query.value.slice(0,160),category:category.value,difficulty:level.value,type:type.value,view:view.value};}
 function syncForm(){
  query.value=state.q;category.value=state.category;level.value=state.difficulty;type.value=state.type;view.value=state.view;
 }
 function syncURL(){
  try{const next=filterURL(location.href,state);if(next.href!==location.href)history.replaceState(history.state,'',next);}catch{/* filtering still works without URL updates */}
 }
 function placeCard(info,host){
  // Moving the actual node preserves details and the original launch/help links.
  host.append(info.card);
 }
 function hideMatches(info){if(info.matched){info.matched.remove();info.matched=null;}}
 function showMatches(id,found){
  const info=cards.get(id);hideMatches(info);
  if(!state.q.trim()||!found.length)return;
  const urls=new Set([...info.card.querySelectorAll('.sim-lessons a[href]')].map(a=>a.getAttribute('href')));
  const safe=found.filter(l=>urls.has(l.lesson.url));if(!safe.length)return;
  const section=document.createElement('section');section.className='sim-lesson-matches';
  const h=document.createElement('h4'); h.textContent='Matching course lessons ('+safe.length+')';section.append(h);
  const ul=document.createElement('ul');
  for(const l of safe.slice(0,4)){
   const li=document.createElement('li'),a=document.createElement('a');a.href=l.lesson.url;a.textContent=l.lesson.lessonTitle;
   li.append(a);const level=document.createElement('span');level.className='sim-lesson-level';level.textContent=' · Level '+l.lesson.level;li.append(level);ul.append(li);
  }
  section.append(ul);const note=document.createElement('p');
  note.textContent=(safe.length>4?'Open the complete lesson list below for more results. ':'')+'Later course lessons may require normal progression.';
  section.append(note);const root=info.card.querySelector('.sim-card-body');
  root.insertBefore(section,root.querySelector('.sim-lessons'));info.matched=section;
 }
 function messageForEmpty(){
  if(state.view==='favorites'&&!favorites.length)return 'No favorites yet. Choose Favorite on an application card to save it in this browser.';
  if(state.view==='recent'&&!recent.length)return 'No launches recorded yet. Open an application from this directory to start your list.';
  if(state.view==='updated'&&!catalog.some(x=>x.lastMeaningfulUpdate))return 'No verified application update dates are available in the catalog. Switch to All applications to discover the existing resources.';
  return 'No applications match these filters. Try removing a filter, searching with a shorter technical term, or clearing filters to browse the directory.';
 }
 function render(){
  const matches=select(index,state,favorites,recent);
  const active=hasFilters(state);
  if(active){
   // Restore cards first, then move only the matched ones into one ordered grid.
   // Relative DOM order of results is relevance (or chosen date ordering).
   for(const info of cards.values()){hideMatches(info);placeCard(info,info.host);}
   for(const group of groups)group.hidden=true;
   box.hidden=false;
   const title={favorites:'My favorites',recent:'Recently launched',updated:'Applications with verified update dates',all:'Filtered simulations'}[state.view];
   heading.textContent=title+' ('+matches.length+')';
   for(const found of matches){placeCard(cards.get(found.entry.id),grid);showMatches(found.entry.id,found.lessons);}
   empty.hidden=!!matches.length;
   empty.textContent=matches.length?'':messageForEmpty();
  } else {
   for(const info of cards.values()){hideMatches(info);placeCard(info,info.host);}
   for(const group of groups)group.hidden=false;
   box.hidden=true;empty.hidden=true;
  }
  status.textContent=active?
   matches.length+' of '+catalog.length+' simulations shown'+(state.q.trim()?' “'+state.q.trim()+'”':'')+'.'
   :catalog.length+' launch destinations across four collections.';
 }
 function change(){
  state=readForm();syncURL();render();
  fallback.hidden=true;shareStatus.textContent='';
 }
 function clear(){
  state=defaultFilters();syncForm();syncURL();render();
  fallback.hidden=true;shareStatus.textContent='';
 }
 async function share(){
  const url=filterURL(location.href,state);url.hash='';
  try{
   if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');
   await navigator.clipboard.writeText(url.href);
   fallback.hidden=true;shareStatus.textContent='Filter link copied.';
  }catch{
   manualURL.value=url.href;fallback.hidden=false;manualURL.focus();manualURL.select();
   shareStatus.textContent='Copy the selected link manually.';
  }
 }

 addOptions(category,CATEGORIES);addOptions(level,LEVELS);addOptions(type,TYPES);
 for(const [id,info] of cards){info.button=favoriteButton(id);syncFavorite(id);}
 updateStorageNote();
 function focusResults(){
  const target=hasFilters(state)?heading:document.getElementById('engineering-labs-heading');
  target.tabIndex=-1;
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'start'});
 }
 form.addEventListener('submit',e=>{e.preventDefault();change();focusResults();});
 document.getElementById('sim-edit').addEventListener('click',()=>{
  query.focus({preventScroll:true});
  query.scrollIntoView({block:'center'});
 });
 query.addEventListener('input',change);
 for(const field of [category,level,type,view])field.addEventListener('change',change);
 document.getElementById('sim-clear').addEventListener('click',()=>{clear();query.focus();});
 document.getElementById('sim-share').addEventListener('click',share);
 const anchorNavigation=e=>{
  const a=e.target.closest?.('a[href]');if(!a)return;
  if(a.classList.contains('sim-launch')){
   const id=a.closest('[data-sim-id]')?.getAttribute('data-sim-id');
   if(id)markRecent(id);
   return;
  }
  // Related resources and recommended sequences use original in-page links.
  // If an active filter hides their destination, restore the complete directory
  // before following the browser's ordinary hash navigation.
  const href=a.getAttribute('href');
  if(e.type==='click'&&href?.startsWith('#')&&hasFilters(state)){
   const id=href.slice(1);
   if(cards.has(id)||groups.some(g=>g.id===id))clear();
  }
 };
 document.addEventListener('click',anchorNavigation);
 document.addEventListener('auxclick',e=>{if(e.button===1)anchorNavigation(e);});
 window.addEventListener('popstate',()=>{state=readFilters(location.href);syncForm();render();});
 window.addEventListener('storage',e=>{
  if(e.key===FAVORITES_KEY){favorites=loadStored(FAVORITES_KEY,cleanF);for(const id of allowed)syncFavorite(id);if(state.view==='favorites')render();}
  if(e.key===RECENTS_KEY){recent=loadStored(RECENTS_KEY,cleanR);if(state.view==='recent')render();}
 });
 window.addEventListener('pageshow',e=>{
  if(e.persisted&&!memoryOnly){favorites=loadStored(FAVORITES_KEY,cleanF);recent=loadStored(RECENTS_KEY,cleanR);for(const id of allowed)syncFavorite(id);render();}
 });
 syncForm();render();controls.hidden=false;
}
start().catch(()=>{
 // Progressive enhancement: the complete static directory and learning paths
 // remain readable and launchable when the catalog or a JS feature is unavailable.
 if(controls)controls.hidden=true;
 if(box)box.hidden=true;
 const staticHosts=new Map([
  ['Management simulator',document.querySelector('#management-simulators .sim-grid')],
  ['Engineering Lab',document.querySelector('#engineering-labs .sim-grid')],
  ['Lean Game',document.querySelector('#lean-games .sim-grid')],
  ['Embedded simulator',document.querySelector('#course-simulators .sim-grid')]
 ]);
 for(const card of document.querySelectorAll('[data-sim-id]')){
  const host=staticHosts.get(card.getAttribute('data-type'));
  if(host&&card.parentElement!==host)host.append(card);
  card.querySelector('.sim-favorite')?.remove();card.querySelector('.sim-lesson-matches')?.remove();
 }
 for(const group of groups)group.hidden=false;
});
