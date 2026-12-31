/* Educational context for original resource routes. Read-only; no learner storage. */
(() => {
  'use strict';
  const app = document.getElementById('km-app') || document.getElementById('gl-app');
  const qa = document.getElementById('view-qa');
  const assessment = location.pathname==='/assessment/' && document.querySelector('main');
  if (!app && !qa && !assessment) return;
  const safe = u=>typeof u==='string' && u.startsWith('/') && !u.startsWith('//');
  function make(links,key){
    const panel=document.createElement('section');
    panel.className='lib-resource-panel';panel.dataset.libraryLinkPanel=key;
    const heading=document.createElement('h2');heading.textContent='Connected learning and practice';panel.append(heading);
    const p=document.createElement('p');
    p.textContent='Explore these related resources. A simulation can illustrate a concept without calculating this exact measure.';
    panel.append(p);
    const list=document.createElement('ul');
    for(const item of links){
      if(!Array.isArray(item)||item.length!==3||!safe(item[0]))continue;
      const [url,title,type]=item;
      const li=document.createElement('li'),label=document.createElement('span'),a=document.createElement('a');
      label.textContent=type;a.href=url;a.textContent=title;li.append(label,a);list.append(li);
    }
    if(!list.children.length)return null;
    panel.append(list);
    return panel;
  }
  fetch('/library/resource-links-data.json?v=1',{credentials:'same-origin'})
    .then(r=>{if(!r.ok)throw new Error('resource index');return r.json()})
    .then(data=>{
      function update(){
        if(app){
          const match=location.hash.match(/^#\/(kpi|term)\/([a-z0-9-]+)(?:\?.*)?$/);
          if(!match)return;
          const [_,kind,id]=match;
          const article=app.querySelector(kind==='kpi'?'.km-kpi':'.gl-term');
          if(!article)return; // wait for the original asynchronous glossary renderer
          const list=(kind==='kpi'?data.metrics:data.terms)?.[id];
          const key=kind+':'+id;
          const previous=article.querySelector('.lib-resource-panel[data-library-link-panel]');
          if(previous?.dataset.libraryLinkPanel===key)return;
          if(previous)previous.remove();
          if(!Array.isArray(list)||!list.length)return;
          // Avoid duplicate hrefs already provided by the original resource's content.
          const existing=new Set(Array.from(article.querySelectorAll('a[href]'),a=>a.href));
          const novel=list.filter(item=>safe(item[0])&&!existing.has(new URL(item[0],location.origin).href));
          const panel=make(novel,key);
          if(!panel)return;
          const before=kind==='kpi'?article.querySelector('#s-rel'):Array.from(article.querySelectorAll('section')).find(s=>/^Related (?:Lean )?concepts/.test(s.querySelector('h2')?.textContent||''))||article.querySelector('.gl-pn');
          if(before&&before.parentNode)before.parentNode.insertBefore(panel,before);else article.append(panel);
        }
        if(qa){
          for(const [id,links] of Object.entries(data.qa||{})){
            const group=Array.from(qa.querySelectorAll('section[data-g]')).find(s=>s.dataset.g===id);
            if(!group||group.querySelector('.lib-resource-panel'))continue;
            const panel=make(links,'qa:'+id);if(panel)group.append(panel);
          }
        }
        if(assessment&&!assessment.querySelector('.lib-resource-panel')){
          const panel=make(data.assessment,'assessment');
          if(panel){
            const wrap=document.createElement('div');wrap.className='wrap';wrap.append(panel);assessment.append(wrap);
          }
        }
      }
      update();
      if(app){
        const observer=new MutationObserver(update);observer.observe(app,{childList:true,subtree:true});
        window.addEventListener('hashchange',update);
      }
    }).catch(()=>{/* the original library works independently when enhancements are unavailable */});
})();
