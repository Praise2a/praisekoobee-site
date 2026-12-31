(() => {
 'use strict';
 const box=document.getElementById('insight-search'),clear=document.getElementById('insight-clear');
 if(!box||!clear)return;
 const filters=[...document.querySelectorAll('[data-filter]')], cards=[...document.querySelectorAll('.pk-insight-card')];
 const categories=new Set(filters.map(a=>a.dataset.filter)), status=document.getElementById('insight-status');
 const normalize=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const content=cards.map(c=>({node:c,topics:c.dataset.category.split(' '),search:normalize(c.dataset.search),article:c.dataset.kind==='Article'}));
 let category='all';
 function stateFromURL(){
  const u=new URL(location.href),v=u.searchParams.get('category');
  category=categories.has(v)?v:'all';box.value=u.searchParams.get('q')||'';render();
 }
 function updateURL(replace=false){
  const u=new URL(location.href);
  if(category==='all')u.searchParams.delete('category');else u.searchParams.set('category',category);
  if(box.value.trim())u.searchParams.set('q',box.value.trim());else u.searchParams.delete('q');
  if(u.href!==location.href)history[replace?'replaceState':'pushState'](null,'',u.href);
 }
 function render(){
  const terms=normalize(box.value).split(/\s+/).filter(Boolean);
  let a=0,b=0;
  content.forEach(c=>{
   const shown=(category==='all'||c.topics.includes(category))&&terms.every(t=>c.search.includes(t));
   c.node.hidden=!shown;
   if(shown){if(c.article)a++;else b++}
  });
  filters.forEach(f=>{if(f.dataset.filter===category)f.setAttribute('aria-current','true');else f.removeAttribute('aria-current')});
  document.getElementById('insight-article-group').hidden=a===0;
  document.getElementById('insight-related-group').hidden=b===0;
  document.getElementById('insight-article-count').textContent=String(a);
  document.getElementById('insight-related-count').textContent=String(b);
  document.getElementById('insight-empty').hidden=(a+b)>0;
  const topic=filters.find(f=>f.dataset.filter===category)?.textContent||'All topics';
  status.textContent=(a+b)+' matching '+(a+b===1?'entry':'entries')+' · '+a+' '+(a===1?'article':'articles')+' · '+b+' '+(b===1?'case study or related resource':'case studies or related resources')+' · '+topic+(a===0&&b>0?'. No dedicated article matches this selection; related resources are shown.':'');
 }
 filters.forEach(f=>f.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();category=f.dataset.filter;updateURL();render();
 }));
 box.addEventListener('input',()=>{updateURL(true);render()});
 clear.addEventListener('click',()=>{category='all';box.value='';updateURL();render();box.focus()});
 window.addEventListener('popstate',stateFromURL);stateFromURL();
})();
