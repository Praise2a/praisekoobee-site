/* Shared local site search. One source-generated index for Learning Hub and /search/.
   No tracking, cookies, external services, or learner-state access. */
(function (root, factory) {
  const api=factory();
  if(typeof module==='object' && module.exports) module.exports=api;
  if(root.document) {
    root.PKSearch=api;
    const start=()=>api.mount(root.document);
    if(root.document.readyState==='loading')root.document.addEventListener('DOMContentLoaded',start,{once:true});
    else start();
  }
})(typeof window==='undefined'?globalThis:window,function(){
  'use strict';
  const INDEX='/search/search-index.json?v=transformation-r4', PACKED='/search/search-index.json.gz?v=transformation-r4';
  const GROUPS=['All','Courses','Lessons','Simulations','Reference','Templates','Frameworks','Articles & case studies','Assessments','Help guides','Site pages'];
  const PAGE_SIZE=24;
  const norm=v=>String(v||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ').trim().replace(/ +/g,' ');
  function tokens(s){return norm(s).split(' ').filter(Boolean);}
  function compile(data){
    const aliases=Object.entries(data.aliases||{}).map(([k,vs])=>[norm(k),...vs.map(norm)]);
    return {aliases,entries:data.entries.map(e=>({
      record:e, title:norm(e.n), words:tokens(e.n), desc:norm(e.d),
      keywords:(e.k||[]).map(norm), related:(e.r||[]).map(norm), meta:norm(e.m)
    }))};
  }
  function expansions(query,aliases){
    const q=norm(query);
    const exact=aliases.find(a=>a.includes(q));
    if(exact)return [exact];
    // Multiword technical phrase first; individual words otherwise. All query units must match.
    const ts=q.split(' ').filter(Boolean),res=[];
    while(ts.length){
      let hit=null,size=0;
      for(let n=Math.min(8,ts.length);n>0;n--){
        const phrase=ts.slice(0,n).join(' ');const a=aliases.find(x=>x.includes(phrase));
        if(a){hit=a;size=n;break;}
      }
      if(hit){res.push(hit);ts.splice(0,size);}
      else res.push([ts.shift()]);
    }
    return res;
  }
  const phrase=(h,n)=>(' '+h+' ').includes(' '+n+' ');
  function matchAny(h,n){return h===n?3:phrase(h,n)?2:n.length>=2&&h.includes(n)?1:0;}
  function score(row,units,q){
    let total=0;
    for(const unit of units){
      let best=0;
      for(const term of unit){
        if(!term)continue;
        const t=matchAny(row.title,term);
        if(t)best=Math.max(best,[0,45,86,170][t]);
        if(row.words.some(w=>term.length>=2&&w.startsWith(term)))best=Math.max(best,45);
        for(const k of row.keywords){
          const m=matchAny(k,term);
          if(m)best=Math.max(best,[0,19,41,62][m]);
        }
        const d=matchAny(row.desc,term);
        if(d)best=Math.max(best,[0,9,27,42][d]);
        const m=matchAny(row.meta,term);
        if(m)best=Math.max(best,[0,5,15,18][m]);
        for(const r of row.related){
          const x=matchAny(r,term);
          if(x)best=Math.max(best,[0,2,8,12][x]);
        }
      }
      if(!best)return 0;
      total+=best;
    }
    // Exact phrases win, then exact title token matches. Stable ranking across browsers.
    if(row.title===q)total+=240;
    else if(phrase(row.title,q))total+=35;
    if(row.record.t==='Industry metric'||row.record.t==='Glossary term')total+=3;
    return total;
  }
  function rank(index,query,group='All'){
    const q=norm(query),units=expansions(query,index.aliases);
    if(!q&&group==='All')return [];
    const rows=[];
    for(const row of index.entries){
      if(group!=='All'&&!row.record.g.includes(group))continue;
      const s=q?score(row,units,q):1;
      if(s>0) rows.push({score:s,record:row.record});
    }
    rows.sort((a,b)=>b.score-a.score||a.record.n.localeCompare(b.record.n,'en')||a.record.u.localeCompare(b.record.u,'en'));
    if(group!=='All'||!q||rows.length<=PAGE_SIZE)return rows.map(r=>r.record);
    // Keep strongest results first. Make the first screen useful for practical work:
    // one or two excellent matches of distinct resource types before a long lesson list.
    const first=rows.slice(0,6),seen=new Set(first.map(x=>x.record.u));
    const buckets=[['Industry metric',1],['Glossary term',1],['Engineering Lab',2],['Lean Game',1],['Embedded simulator',1],['Course',1],['Lean Sensei lesson',2],['Six Sigma lesson',2],['Article',1],['Case study',1],['Template',1],['Framework',1],['Help guide',1],['Assessment',1]];
    for(const [type,n] of buckets){
      let take=Math.max(0,n-first.filter(x=>x.record.t===type).length);
      for(const item of rows){
        if(!take||first.length>=PAGE_SIZE)break;
        if(item.record.t===type&&!seen.has(item.record.u)){
          first.push(item);seen.add(item.record.u);take--;
        }
      }
    }
    return first.concat(rows.filter(x=>!seen.has(x.record.u))).map(x=>x.record);
  }
  function highlight(doc,node,value,query,index){
    const parts=new Set(tokens(query).filter(t=>t.length>=2));
    for(const a of expansions(query,index.aliases))for(const term of a)if(term.length>=2)parts.add(term);
    if(!parts.size){node.textContent=value;return;}
    const pattern=new RegExp([...parts].sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'gi');
    let p=0,m;while((m=pattern.exec(value))!==null){
      if(m.index>p)node.appendChild(doc.createTextNode(value.slice(p,m.index)));
      const el=doc.createElement('mark');el.textContent=m[0];node.appendChild(el);p=m.index+m[0].length;
    }
    if(p<value.length)node.appendChild(doc.createTextNode(value.slice(p)));
  }
  let loading;
  async function loadIndex(){
    // No work until a query/category needs the index. A plain JSON copy remains
    // the source of truth and fallback on unsupported browsers or stale hosting.
    if(typeof DecompressionStream==='function'){
      try{
        const r=await fetch(PACKED,{credentials:'same-origin'});
        if(!r.ok)throw Error('Packed search index unavailable');
        const bytes=new Uint8Array(await r.arrayBuffer());
        // Some hosts automatically decode Content-Encoding:gzip; don't decode twice.
        const data=(bytes[0]===0x1f&&bytes[1]===0x8b)
          ? await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
          : JSON.parse(new TextDecoder().decode(bytes));
        return compile(data);
      }catch(e){/* retry source JSON below */}
    }
    const response=await fetch(INDEX,{credentials:'same-origin'});
    if(!response.ok)throw Error('Search could not load');
    return compile(await response.json());
  }
  function load(){return loading||(loading=loadIndex().catch(err=>{loading=null;throw err;}));}
  function mount(doc){
    const bar=doc.getElementById('hx-bar');if(!bar)return;
    const input=doc.getElementById('hx-q'),list=doc.getElementById('hx-list'),count=doc.getElementById('hx-count'),types=bar.querySelector('.hx-types');
    const clear=doc.getElementById('hx-clear'),more=doc.getElementById('hx-more'),retry=doc.getElementById('hx-retry');
    const allPage=doc.body.dataset.route==='search';
    let group='All',index=null,limit=PAGE_SIZE,result=[],state=0;
    const queryURL=new URL(location.href);
    if(queryURL.searchParams.has('q'))input.value=queryURL.searchParams.get('q').slice(0,200);
    if(GROUPS.includes(queryURL.searchParams.get('category')))group=queryURL.searchParams.get('category');
    const setUrl=()=>{
      if(!allPage)return;
      doc.documentElement.classList.remove('pk-search-initial-query');
      const u=new URL(location.href);
      input.value.trim()?u.searchParams.set('q',input.value.trim()):u.searchParams.delete('q');
      group==='All'?u.searchParams.delete('category'):u.searchParams.set('category',group);
      history.replaceState(null,'',u);
    };
    const buttonSet=()=>types.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.group===group)));
    for(const g of GROUPS){let button=[...types.querySelectorAll('button')].find(b=>b.dataset.group===g);if(!button){button=doc.createElement('button');button.type='button';button.textContent=g;button.dataset.group=g;types.appendChild(button);}button.disabled=false;button.addEventListener('click',()=>{group=g;buttonSet();limit=PAGE_SIZE;setUrl();render();});}
    function row(e){
      const li=doc.createElement('li'),a=doc.createElement('a'),type=doc.createElement('span'),title=doc.createElement('b'),desc=doc.createElement('small');
      a.href=e.u;type.className='hx-t';type.textContent=e.t;highlight(doc,title,e.n,input.value,index);highlight(doc,desc,e.d,input.value,index);
      a.append(type,title,desc);
      const terms=expansions(input.value,index.aliases).flat().filter(Boolean);
      const related=(e.r||[]).filter(r=>terms.some(t=>phrase(norm(r),t)));
      const relation=related.length?'Related topic: '+related.slice(0,3).join(' · '):'';
      if(e.m||relation){const m=doc.createElement('span');m.className='hx-m';m.textContent=[e.m,relation].filter(Boolean).join(' · ');a.append(m);}
      li.appendChild(a);return li;
    }
    function update(){
      if(!index)return;list.textContent='';list.hidden=!result.length;
      const q=input.value.trim(),total=result.length;
      if(!q&&group==='All'){count.textContent='Search a topic, acronym or title, or browse a resource category.';more.hidden=true;return;}
      if(!total){count.textContent='No matching resources. Try a shorter term, its acronym or a different category. Examples: OEE, SPC, kanban.';more.hidden=true;return;}
      const visible=Math.min(limit,total);
      count.textContent=total+' resource'+(total===1?'':'s')+' found · showing '+visible;
      for(const e of result.slice(0,visible))list.appendChild(row(e));
      more.hidden=visible>=total;
    }
    function render(){
      const n=++state;
      list.hidden=true;list.textContent='';more.hidden=true;retry.hidden=true;
      clear.hidden=!(input.value||group!=='All');
      if(!input.value.trim()&&group==='All'){
        count.textContent='Search a topic, acronym or title, or browse a resource category.';
        return;
      }
      const finish=idx=>{if(n!==state)return;index=idx;result=rank(index,input.value,group);update();};
      if(index){finish(index);return;}
      count.textContent='Loading the resource index…';
      load().then(finish,()=>{if(n!==state)return;count.textContent='The resource index could not load. Try again or open the Learning Hub below.';retry.hidden=false;});
    }
    input.addEventListener('input',()=>{limit=PAGE_SIZE;setUrl();render();});
    input.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key==='ArrowDown'){const a=list.querySelector('a');if(a){e.preventDefault();a.focus();}}});
    list.addEventListener('keydown',e=>{
      if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
      const links=[...list.querySelectorAll('a')],i=links.indexOf(doc.activeElement);if(i<0)return;
      e.preventDefault();
      if(e.key==='ArrowUp'&&i===0){input.focus();return;}
      const next=e.key==='Home'?0:e.key==='End'?links.length-1:e.key==='ArrowUp'?i-1:Math.min(links.length-1,i+1);
      links[next]?.focus();
    });
    clear.addEventListener('click',()=>{input.value='';group='All';buttonSet();limit=PAGE_SIZE;setUrl();render();input.focus();});
    retry.addEventListener('click',render);
    more.addEventListener('click',()=>{
      const old=limit;limit+=PAGE_SIZE;update();list.querySelectorAll('a')[old]?.focus();
    });
    input.disabled=false;buttonSet();bar.hidden=false;render();
  }
  return {compile,rank,expansions,highlight,mount,GROUPS,PAGE_SIZE};
});
