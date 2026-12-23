/* Lean Glossary app. Data: ld-index.js (names, catalog, light fields) and ld-dNN.js (full text per category), generated from one source. */
(function(){
'use strict';
var LD=window.LD, $=function(s,r){return (r||document).querySelector(s)};
var KEY_S='pk-gl-saved', KEY_R='pk-gl-recent';
var CLS_ORDER=LD.classes;
var COURSES={waste:['/lean-sensei/eight-wastes-and-flow/','The Eight Wastes and Flow'],vsm:['/lean-sensei/value-stream-mapping/','Value Stream Mapping'],'5s':['/lean-sensei/5s-visual-management/','5S and Visual Management'],std:['/lean-sensei/standard-work/','Standard Work'],pull:['/lean-sensei/pull-kanban-and-heijunka/','Pull, Kanban and Heijunka'],kaizen:['/lean-sensei/kaizen-and-sustainment/','Kaizen and Sustainment'],oee:['/lean-sensei/oee-ooe-and-teep/','OEE, OOE and TEEP'],lb:['/lean-sensei/line-balancing/','Line Balancing'],jidoka:['/lean-sensei/jidoka/','Jidoka'],jishuken:['/lean-sensei/jishuken/','Jishuken']};
var GAMES={floor:['/lean-games/lean-factory-floor/','Lean Factory Floor'],opf:['/lean-games/one-piece-flow/','One-Piece Flow vs Batch'],smed:['/lean-games/smed-changeover/','SMED Changeover'],andon:['/lean-games/jidoka-andon/','Jidoka at the Andon'],vsmg:['/lean-games/value-stream-map/','Value Stream Map Builder'],'5sg':['/lean-games/5s-workplace/','5S Workplace Transformation']};
var ICONS=['<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>','<circle cx="10" cy="10" r="6"/><path d="M15 15l6 6"/>','<path d="M3 12h15M13 6l6 6-6 6"/>','<path d="M4 12a8 8 0 0 1 14-5M20 4v4h-4M20 12a8 8 0 0 1-14 5M4 20v-4h4"/>','<path d="M5 7h14M5 12h14M5 17h14"/>','<circle cx="12" cy="13" r="8"/><path d="M12 13V8M9 3h6"/>','<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>','<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>','<path d="M4 8h14l-4-4M20 16H6l4 4"/>','<path d="M12 4v6M12 10l-6 6M12 10l6 6M6 16v4M18 16v4"/>','<path d="M3 20h5v-5h5v-5h5V5"/>','<path d="M5 21V4M5 4h12l-3 4 3 4H5"/>','<path d="M4 20V10M10 20V4M16 20v-8M21 20H3"/>','<path d="M2 7h12v9H2zM14 10h5l3 3v3h-8z"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>','<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>','<path d="M3 21h18M5 21V8l7-4 7 4v13M9 21v-6h6v6M9 11h.01M15 11h.01"/>'];
var CAT={}; LD.cats.forEach(function(c){CAT[c[0]]=c});
var BYID={}; LD.c.forEach(function(c){BYID[c.id]=c});
function norm(s){return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\u3040-\u30ff\u4e00-\u9fff]+/g,' ').trim()}
function esc(s){return String(s).replace(/[&<>"']/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]})}
function letterOf(s){var ch=norm(s).charAt(0).toUpperCase(); if(!ch) return '#'; if(ch>='0'&&ch<='9') return '0-9'; if(ch>='A'&&ch<='Z') return ch; return '#'}
function lget(k){try{return JSON.parse(localStorage.getItem(k)||'[]')}catch(e){return []}}
function lset(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}

/* ---- rows and search index ---- */
var rows=[];
LD.c.forEach(function(c){
  var catNames=[CAT[c.cat][1]].concat((c.sec||[]).map(function(i){return CAT[i][1]}));
  var cat=LD.catalog.filter(function(r){return r[3]===c.id});
  c._cat=cat;
  var names=[c.n].concat(c.alt||[]);
  cat.forEach(function(r){names.push(r[1])});
  var seen={}, uniq=[]; names.forEach(function(n){var k=norm(n.replace(/\([^)]*\)/g,'')); if(k&&!seen[k]){seen[k]=1;uniq.push(n)}});
  c._names=uniq;
  c._nn=uniq.map(norm);
  c._hay=' '+norm(uniq.join(' | ')+' | '+(c.jp||'')+' | '+(c.org||'')+' | '+c.cls+' | '+catNames.join(' | ')+' | '+c.short)+' ';
  c._nums=c.nums.map(String);
  c._letter=letterOf(c.n);
  rows.push({k:norm(c.n),label:c.n,c:c,alias:false,letter:c._letter});
  uniq.slice(1).forEach(function(n){ rows.push({k:norm(n),label:n,c:c,alias:true,letter:letterOf(n)}) });
});
function cmp(a,b){var x=a.label.toLowerCase(),y=b.label.toLowerCase();return x<y?-1:x>y?1:0}
rows.sort(cmp);
var concepts=LD.c.slice().sort(function(a,b){return cmp({label:a.n},{label:b.n})});

function score(c,toks){
  var total=0;
  for(var i=0;i<toks.length;i++){
    var t=toks[i], s=0;
    if(/^\d+$/.test(t)&&c._nums.indexOf(t)>-1) s=90;
    for(var j=0;j<c._nn.length&&s<100;j++){
      var n=c._nn[j];
      if(n===t) s=Math.max(s,j===0?100:95);
      else if(n.indexOf(t+' ')===0||n.indexOf(t)===0) s=Math.max(s,j===0?80:70);
      else if((' '+n).indexOf(' '+t)>-1) s=Math.max(s,60);
      else if(n.indexOf(t)>-1) s=Math.max(s,40);
    }
    if(!s&&c._hay.indexOf(' '+t)>-1) s=15;
    if(!s&&t.length>3&&c._hay.indexOf(t)>-1) s=8;
    if(!s) return 0;
    total+=s;
  }
  return total;
}

/* ---- state in the address ---- */
function parse(){
  var h=location.hash.replace(/^#/,''), q={};
  if(h.indexOf('/term/')===0) return {view:'term',id:decodeURIComponent(h.slice(6))};
  if(h.indexOf('/systems')===0) return {view:'systems'};
  var i=h.indexOf('?'); if(i>-1){h.slice(i+1).split('&').forEach(function(p){var kv=p.split('=');if(kv[0])q[kv[0]]=decodeURIComponent((kv[1]||'').replace(/\+/g,' '))})}
  return {view:'list',q:q.q||'',cat:+q.cat||0,cls:q.cls||'',l:q.l||'',v:q.v==='cat'?'cat':'az',saved:q.saved==='1'};
}
function href(s){
  var p=[]; if(s.q)p.push('q='+encodeURIComponent(s.q)); if(s.cat)p.push('cat='+s.cat); if(s.cls)p.push('cls='+encodeURIComponent(s.cls)); if(s.l)p.push('l='+encodeURIComponent(s.l)); if(s.v==='cat')p.push('v=cat'); if(s.saved)p.push('saved=1');
  return '#/'+(p.length?'?'+p.join('&'):'');
}
var app=$('#gl-app'), lastList='#/', toastT;
function toast(m){var t=document.createElement('div');t.className='gl-toast';t.setAttribute('role','status');t.textContent=m;document.body.appendChild(t);clearTimeout(toastT);setTimeout(function(){t.remove()},1800)}

/* ---- list view ---- */
function renderList(s){
  lastList=location.hash||'#/'; try{sessionStorage.setItem('pk-gl-last',lastList)}catch(e){}
  var saved=lget(KEY_S), toks=norm(s.q).split(' ').filter(Boolean);
  var list=[], searching=toks.length>0;
  function ok(c){ return (!s.cat||c.cat===s.cat||(c.sec||[]).indexOf(s.cat)>-1||c._cat.some(function(r){return r[2]===s.cat}))&&(!s.cls||c.cls===s.cls)&&(!s.saved||saved.indexOf(c.id)>-1) }
  if(searching){
    concepts.forEach(function(c){ if(!ok(c)) return; var sc=score(c,toks); if(sc&&(!s.l||c._letter===s.l)) list.push({c:c,sc:sc}) });
    list.sort(function(a,b){return b.sc-a.sc||cmp({label:a.c.n},{label:b.c.n})});
  }else{
    rows.forEach(function(r){ if(ok(r.c)&&(!s.l||r.letter===s.l)) list.push({c:r.c,row:r}) });
  }
  var avail={}; rows.forEach(function(r){ if(ok(r.c)&&(!searching||score(r.c,toks))) avail[r.letter]=1 });
  var clsCount={}; LD.c.forEach(function(c){ if(!s.cat||c.cat===s.cat||(c.sec||[]).indexOf(s.cat)>-1||c._cat.some(function(r){return r[2]===s.cat})) clsCount[c.cls]=(clsCount[c.cls]||0)+1 });
  var h='';
  h+='<div class="gl-bar" role="search"><label class="gl-sr" for="gl-q">Search all Lean terms</label><input id="gl-q" type="search" autocomplete="off" placeholder="Search a term, acronym, Japanese word or catalog number" value="'+esc(s.q)+'">';
  h+='<label class="gl-sr" for="gl-cat">Category</label><select id="gl-cat"><option value="0">All '+LD.cats.length+' categories</option>'+LD.cats.map(function(c){return '<option value="'+c[0]+'"'+(s.cat===c[0]?' selected':'')+'>'+c[0]+'. '+esc(c[1])+'</option>'}).join('')+'</select>';
  h+='<label class="gl-sr" for="gl-cls">Classification</label><select id="gl-cls"><option value="">All classifications</option>'+CLS_ORDER.map(function(c){var n=clsCount[c]||0; return (n||s.cls===c)?'<option value="'+esc(c)+'"'+(s.cls===c?' selected':'')+'>'+esc(c)+' ('+n+')</option>':''}).join('')+'</select>';
  h+='<div class="gl-views" role="group" aria-label="View"><button class="gl-btn" type="button" data-v="az" aria-pressed="'+(s.v==='az')+'">A to Z</button><button class="gl-btn" type="button" data-v="cat" aria-pressed="'+(s.v==='cat')+'">'+LD.cats.length+' Categories</button><a class="gl-btn" href="#/systems">Company Systems</a><button class="gl-btn" type="button" data-saved aria-pressed="'+s.saved+'">Saved ('+saved.length+')</button></div>';
  h+='<span class="gl-count" id="gl-count" aria-live="polite"></span></div>';
  var count;
  if(s.v==='cat'&&!searching&&!s.cat&&!s.cls&&!s.l&&!s.saved){
    h+='<div class="gl-cards">'+LD.cats.map(function(c,i){
      var cn=LD.catalog.filter(function(r){return r[2]===c[0]}).length, un=LD.c.filter(function(x){return x.cat===c[0]}).length;
      return '<article class="gl-card"><svg viewBox="0 0 24 24" aria-hidden="true">'+ICONS[i]+'</svg><span class="no">Category '+c[0]+'</span><h3>'+esc(c[1])+'</h3><p>'+esc(c[2])+'</p><span class="num">'+(cn?cn+' catalog entries':un+' systems, not numbered in the catalog')+(cn&&un!==cn?' &middot; '+un+' unique concepts':'')+'</span><a class="go" href="'+href({v:'az',cat:c[0]})+'" aria-label="Explore '+esc(c[1])+'">Explore</a></article>'}).join('')+'</div>';
    count=LD.cats.length+' categories';
  }else{
    h+='<div class="gl-az" role="group" aria-label="Browse by letter"><button type="button" data-l="" aria-pressed="'+(!s.l)+'">All</button>'+['0-9'].concat('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')).map(function(L){return '<button type="button" data-l="'+L+'" aria-pressed="'+(s.l===L)+'"'+(avail[L]?'':' disabled')+'>'+L+'</button>'}).join('')+'</div>';
    var rec=lget(KEY_R).filter(function(id){return BYID[id]});
    if(!searching&&!s.cat&&!s.cls&&!s.l&&!s.saved&&rec.length) h+='<div class="gl-strip"><span>Recently viewed:</span>'+rec.map(function(id){return '<a class="gl-chip" href="#/term/'+id+'">'+esc(BYID[id].n)+'</a>'}).join('')+'</div>';
    if(s.cat) h+='<p class="gl-note"><b>'+esc(CAT[s.cat][1])+'.</b> '+esc(CAT[s.cat][2])+'</p>';
    if(!list.length){
      h+='<div class="gl-empty" role="status"><b>'+(s.saved&&!saved.length?'No saved terms yet.':'No terms match.')+'</b><br>'+(s.saved&&!saved.length?'Use the star on a term to keep it here.':'Check the spelling, try an acronym such as OEE or JIT, a Japanese word such as kaizen, or a catalog number. You can also clear the filters.')+'<p><a class="gl-btn" href="#/">Clear search and filters</a></p></div>';
      count='0 terms';
    }else{
      var cur='', n=0;
      h+='<ul class="gl-rows">';
      list.forEach(function(it){
        var c=it.c, r=it.row, lab=r?r.label:c.n;
        if(!searching){ var L=r.letter; if(L!==cur){ if(cur) h+=''; cur=L; h+='</ul><h2 class="gl-lh" id="gl-'+L+'">'+L+'</h2><ul class="gl-rows">'; } }
        if(r&&r.alias){
          h+='<li class="gl-row see"><div class="t"><span class="n" style="font-family:var(--display);font-size:1.15rem">'+esc(lab)+'</span><span class="k">see</span><a class="n" href="#/term/'+c.id+'">'+esc(c.n)+'</a></div></li>';
        }else{
          n++;
          var star=saved.indexOf(c.id)>-1;
          var matched=''; if(searching){ var low=norm(s.q); for(var i=1;i<c._names.length;i++){ if(norm(c._names[i]).indexOf(low)>-1){matched='<span class="m"> also known as '+esc(c._names[i])+'</span>';break} } }
          h+='<li class="gl-row"><div class="t"><a class="n" href="#/term/'+c.id+'">'+esc(c.n)+'</a>'+(c.jp?'<span class="jp">'+esc(c.jp.split('|')[0].trim()+(c.jp.split('|')[1]&&/[^\x00-\x7f]/.test(c.jp.split('|')[0])?' ('+c.jp.split('|')[1].trim()+')':''))+'</span>':'')+'<span class="k">'+esc(c.cls)+' &middot; '+esc(CAT[c.cat][1])+'</span><button class="gl-star" type="button" data-star="'+c.id+'" aria-pressed="'+star+'" aria-label="'+(star?'Remove bookmark: ':'Bookmark ')+esc(c.n)+'">'+(star?'\u2605':'\u2606')+'</button></div><div class="s">'+esc(c.short)+'</div>'+matched+'</li>';
        }
      });
      h+='</ul>';
      var cn=list.filter(function(it){return !(it.row&&it.row.alias)}).length;
      count=cn+' term'+(cn===1?'':'s')+(searching?' found':'');
    }
  }
  app.innerHTML=h;
  $('#gl-count').textContent=count;
  var q=$('#gl-q');
  q.addEventListener('input',function(){ s2({q:q.value},true) });
  $('#gl-cat').addEventListener('change',function(e){ s2({cat:+e.target.value}) });
  $('#gl-cls').addEventListener('change',function(e){ s2({cls:e.target.value}) });
  function s2(ch,keep){ var n=Object.assign({},s,ch); if(ch.q!==undefined||ch.cat!==undefined||ch.cls!==undefined){n.l=''} ; if(ch.q!==undefined&&ch.q) n.v='az'; history.replaceState(null,'',href(n)); if(keep){ var pos=q.selectionStart; render(); var q2=$('#gl-q'); q2.focus(); try{q2.setSelectionRange(pos,pos)}catch(e){} } else render(); }
  Array.prototype.forEach.call(app.querySelectorAll('[data-v]'),function(b){b.addEventListener('click',function(){ var n=Object.assign({},s,{v:b.getAttribute('data-v'),l:''}); if(n.v==='cat'){n.q='';n.cat=0;n.cls='';n.saved=false} location.hash=href(n) })});
  var sv=$('[data-saved]'); sv.addEventListener('click',function(){ location.hash=href(Object.assign({},s,{saved:!s.saved,v:'az',l:''})) });
  Array.prototype.forEach.call(app.querySelectorAll('[data-l]'),function(b){b.addEventListener('click',function(){ history.replaceState(null,'',href(Object.assign({},s,{l:b.getAttribute('data-l')}))); render(); var f=$('[data-l="'+b.getAttribute('data-l')+'"]'); if(f)f.focus() })});
  Array.prototype.forEach.call(app.querySelectorAll('[data-star]'),function(b){b.addEventListener('click',function(){ toggleSave(b.getAttribute('data-star')); var sc=window.scrollY; render(); window.scrollTo(0,sc); var f=$('[data-star="'+b.getAttribute('data-star')+'"]'); if(f)f.focus() })});
}
function toggleSave(id){ var a=lget(KEY_S), i=a.indexOf(id); if(i>-1)a.splice(i,1); else a.push(id); lset(KEY_S,a); return i===-1 }

/* ---- term view ---- */
function list(a,ordered){ if(!a||!a.length) return ''; return '<'+(ordered?'ol':'ul')+'>'+a.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</'+(ordered?'ol':'ul')+'>' }
function sec(t,body){ return body?'<section><h2>'+t+'</h2>'+body+'</section>':'' }
function para(t){ return t?'<p>'+esc(t).replace(/\n/g,'</p><p>')+'</p>':'' }
function loadDetail(c,cb){
  if(LD.det[c.id]) return cb();
  var s=document.createElement('script'); s.src=LD.base+'ld-d'+(c.cat<10?'0':'')+c.cat+'.js?v='+LD.ver; s.onload=cb; s.onerror=function(){ app.innerHTML='<div class="gl-empty" role="alert">The full entry could not be loaded. Check your connection and <a href="">reload</a>.</div>' }; document.head.appendChild(s);
}
function renderTerm(id){
  if(LD.redir&&LD.redir[id]){ location.replace('#/term/'+LD.redir[id]); return; }
  var c=BYID[id];
  if(!c){ app.innerHTML='<div class="gl-empty" role="status"><b>That term is not in the glossary.</b><p><a class="gl-btn" href="#/">Back to the A to Z index</a></p></div>'; return }
  document.title=c.n+' | Lean Glossary | Praise Koobee';
  app.innerHTML='<p class="gl-note">Loading entry\u2026</p>';
  loadDetail(c,function(){
    var d=LD.det[c.id], saved=lget(KEY_S).indexOf(c.id)>-1;
    var rec=lget(KEY_R).filter(function(x){return x!==c.id}); rec.unshift(c.id); lset(KEY_R,rec.slice(0,8));
    var back=''; try{back=sessionStorage.getItem('pk-gl-last')||''}catch(e){} back=back||'#/';
    var h='<article class="gl-term"><p><a class="gl-btn" href="'+esc(back)+'" id="gl-back">&larr; Back to results</a></p>';
    if(d.comp) h+='<figure class="gl-fig gl-comp"><div class="gl-comp-h">'+esc(c.acro&&!/^Not/.test(c.acro)?c.acro:c.n)+'</div><ul>'+d.comp.split('|').map(function(x){return '<li>'+esc(x.trim())+'</li>'}).join('')+'</ul><figcaption>Main components as the company or its source describes them. Original diagram, not a company drawing.</figcaption></figure>';
    var hasFig=(LD.figs||[]).indexOf(c.id)>-1; if(hasFig) h+='<figure class="gl-fig" id="gl-fig"></figure>';
    h+='<span class="status-label"><i></i>'+esc(c.cls)+' &middot; Category '+c.cat+'</span><h1>'+esc(c.n)+'</h1>';
    var alt=(c.alt||[]).filter(function(x){return norm(x.replace(/\([^)]*\)/g,''))!==norm(c.n.replace(/\([^)]*\)/g,''))}).join(', '); if(alt) h+='<p class="gl-note">Also called: '+esc(alt)+'</p>';
    h+='<div class="gl-meta"><a class="gl-chip" href="'+href({cat:c.cat,v:'az'})+'">'+esc(CAT[c.cat][1])+'</a>'+(c.sec||[]).map(function(i){return '<a class="gl-chip" href="'+href({cat:i,v:'az'})+'">'+esc(CAT[i][1])+'</a>'}).join('')+(c.nums.length?'<span class="gl-chip">Catalog '+c.nums.map(function(n){return '#'+n}).join(', ')+'</span>':(c.org?'<span class="gl-chip">Company system, not a numbered catalog entry</span>':'<span class="gl-chip">Added from the Lean Lexicon, not a numbered catalog entry</span>'))+'</div>';
    h+='<div class="gl-def" id="gl-short">'+esc(c.short)+'</div>';
    if(d.brief) h+='<p class="gl-note"><b>Short reference entry.</b> This term has a concise write-up. A fuller explanation is planned.</p>';
    h+='<div class="gl-acts"><button class="gl-btn" type="button" id="gl-copy">Copy definition</button><button class="gl-btn" type="button" id="gl-save" aria-pressed="'+saved+'">'+(saved?'\u2605 Saved':'\u2606 Save')+'</button><button class="gl-btn" type="button" id="gl-link">Copy link</button><button class="gl-btn" type="button" id="gl-print">Print</button></div>';
    if(c.jp){ var j=c.jp.split('|').map(function(x){return x.trim()}); var ja=/[^\x00-\x7f]/.test(j[0]); h+=sec('Japanese term','<div class="gl-jp">'+(ja?'<b lang="ja">'+esc(j[0])+'</b> '+(j[1]?esc(j[1]):'')+(j[2]?' &mdash; '+esc(j[2]):''):'<b>'+esc(j[0])+'</b>'+(j[1]?' &mdash; '+esc(j[1]):'')+' <span class="gl-nokanji">(romanised; script not independently verified)</span>')+'</div>'); }
    if(d.org){
      h+='<dl class="gl-sys"><div><dt>Organization</dt><dd>'+esc(d.org)+'</dd></div><div><dt>Acronym</dt><dd>'+esc(d.acro)+'</dd></div><div><dt>Classification</dt><dd>'+esc(c.cls)+'</dd></div></dl>';
      h+=sec('Explanation',para(d.detail));
      [['hist','Historical background'],['philo','Philosophy'],['princ','Core principles'],['struct','Operating structure'],['ci','Continuous improvement approach'],['tools','Lean tools used'],['lead','Leadership practices'],['engage','Employee engagement'],['perf','Performance management'],['strat','Strategy deployment'],['qual','Quality management'],['cust','Customer value'],['appl','Practical manufacturing applications'],['distinct','Distinctive characteristics'],['tps','Relationship to the Toyota Production System']].forEach(function(p){ h+=sec(p[1],para(d[p[0]])) });
    } else {
    h+=sec('Explanation',para(d.detail));
    h+=sec('Purpose',para(d.purpose));
    h+=sec('How it works',para(d.how));
    h+=sec('When to use it',para(d.when));
    h+=sec('How to apply it',list(d.apply,true));
    h+=sec('Manufacturing example',para(d.example));
    if(d.formula) h+=sec('Formula','<div class="gl-math">'+esc(d.formula)+'</div>');
    if(d.worked) h+=sec('Worked example','<div class="gl-math">'+esc(d.worked)+'</div>');
    }
    if(d.org&&d.verified) h+=sec('What is verified and what is general',para(d.verified));
    h+='<div class="gl-twocol"><div><h2>Benefits</h2>'+para(d.benefits)+'</div><div><h2>Limitations</h2>'+para(d.limits)+'</div></div>';
    if(!d.org) h+=sec('Common mistakes',list(d.mistakes));
    if(d.note) h+=sec('Notes on the definition',para(d.note));
    var rel=(c.rel||[]).filter(function(x){return BYID[x]});
    if(rel.length) h+=sec(d.org?'Related Lean concepts':'Related concepts',(d.org?'<p class="gl-note">These are related Lean concepts. They are part of the company system only where the sections above say so.</p>':'')+'<div class="gl-meta">'+rel.map(function(x){return '<a class="gl-chip" href="#/term/'+x+'">'+esc(BYID[x].n)+'</a>'}).join('')+'</div>');
    var tr=(c.learn||[]).filter(function(k){return COURSES[k]}), gm=(c.play||[]).filter(function(k){return GAMES[k]});
    if(tr.length) h+=sec('Related training','<ul>'+tr.map(function(k){return '<li><a href="'+COURSES[k][0]+'">Lean Sensei: '+esc(COURSES[k][1])+'</a></li>'}).join('')+'</ul>');
    if(gm.length) h+=sec('Related games','<ul>'+gm.map(function(k){return '<li><a href="'+GAMES[k][0]+'">'+esc(GAMES[k][1])+'</a></li>'}).join('')+'</ul>');
    var cat=c._cat; if(cat.length) h+=sec('Catalog references','<ul>'+cat.map(function(r){return '<li>#'+r[0]+' '+esc(r[1])+' (category '+r[2]+')</li>'}).join('')+'</ul>');
    if(d.refs&&d.refs.length) h+='<section class="gl-refs"><h2>References</h2><ul>'+d.refs.map(function(r){return '<li>'+(r.u?'<a href="'+esc(r.u)+'" rel="noopener">'+esc(r.t)+'</a>':esc(r.t))+'</li>'}).join('')+'</ul></section>';
    h+='<p class="gl-warn">Written for learning. Figures and examples are illustrations with stated assumptions, not measured results from any plant.</p>';
    var i=concepts.indexOf(c), p=concepts[i-1], n=concepts[i+1];
    h+='<nav class="gl-pn" aria-label="Neighbouring terms"><span>'+(p?'<a href="#/term/'+p.id+'">&larr; '+esc(p.n)+'</a>':'')+'</span><span>'+(n?'<a href="#/term/'+n.id+'">'+esc(n.n)+' &rarr;</a>':'')+'</span></nav></article>';
    app.innerHTML=h;
    (function(){ var first=document.querySelector('.gl-term > section'); Array.prototype.slice.call(document.querySelectorAll('.gl-term > figure.gl-fig')).forEach(function(f){ if(first) first.parentNode.insertBefore(f,first); }); })();
    $('#gl-copy').addEventListener('click',function(){ copy(c.n+': '+c.short,'Definition copied') });
    $('#gl-link').addEventListener('click',function(){ copy(location.href,'Link copied') });
    $('#gl-print').addEventListener('click',function(){ window.print() });
    $('#gl-save').addEventListener('click',function(){ var on=toggleSave(c.id); this.setAttribute('aria-pressed',on); this.textContent=on?'\u2605 Saved':'\u2606 Save'; toast(on?'Saved':'Removed from saved') });
    /* Label ink follows the shape underneath: cream on filled dark shapes, dark ink elsewhere, so no label is drawn cream on cream. */
    function fixInk(root){ try{ var lum=function(c){var m=c.match(/[\d.]+/g); if(!m||m.length<3) return null; var g=function(v){v/=255; return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)}; return .2126*g(+m[0])+.7152*g(+m[1])+.0722*g(+m[2])};
      Array.prototype.slice.call(root.querySelectorAll('svg')).forEach(function(svg){ var shapes=Array.prototype.slice.call(svg.querySelectorAll('rect,circle,ellipse,polygon,path')).map(function(e){ var b=e.getBBox(); return {e:e,b:b}; }).filter(function(o){ return o.b.width>8&&o.b.height>6; });
        Array.prototype.slice.call(svg.querySelectorAll('text')).forEach(function(t){ var b=t.getBBox(), cx=b.x+b.width/2, cy=b.y+b.height/2, bg=null;
          for(var i=shapes.length-1;i>=0;i--){ var o=shapes[i]; if(cx>=o.b.x&&cx<=o.b.x+o.b.width&&cy>=o.b.y&&cy<=o.b.y+o.b.height){ var fl=getComputedStyle(o.e).fill; if(fl&&fl!=='none'&&fl.indexOf('url')<0){ bg=lum(fl); break; } } }
          if(bg===null) bg=1; t.style.fill = bg<0.3 ? '#FFFCF7' : (t.getAttribute('class')==='f-m'?'#51483D':'#29241F'); }); }); }catch(e){} }
    if(hasFig){ var putFig=function(){ var f=LD.fig&&LD.fig[c.id], el=$('#gl-fig'); if(f&&el){ el.innerHTML=f.svg+'<figcaption>'+esc(f.cap)+'</figcaption>'; fixInk(el); } else if(el) el.remove(); };
      if(LD.fig) putFig(); else { var sc=document.createElement('script'); sc.src=LD.base+'ld-fig.js?v='+LD.ver; sc.onload=putFig; sc.onerror=function(){var el=$('#gl-fig'); if(el) el.remove()}; document.head.appendChild(sc); } }
    var hd=$('.gl-term h1'); hd.setAttribute('tabindex','-1'); hd.focus({preventScroll:true});
  });
}
function copy(t,msg){
  function fb(){ var a=document.createElement('textarea'); a.value=t; a.style.position='fixed'; a.style.opacity='0'; document.body.appendChild(a); a.select(); try{document.execCommand('copy');toast(msg)}catch(e){toast('Copy is not available here')} a.remove() }
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function(){toast(msg)},fb); else fb();
}

var DIMS=[['Primary philosophy','philo'],['System objectives','short'],['Production focus','appl'],['Business strategy integration','strat'],['Continuous improvement','ci'],['Leadership development','lead'],['Employee engagement','engage'],['Quality management','qual'],['Problem-solving','solve'],['Performance management','perf'],['Innovation','innov'],['Customer focus','cust'],['Standardization','std'],['Organizational deployment','deploy']];
function sysList(){ return concepts.filter(function(c){ return c.org }) }
function loadSys(cb){
  var need=[15,16].filter(function(n){return !document.querySelector('script[data-sys="'+n+'"]')&&!sysList().every(function(c){return c.cat!==n||LD.det[c.id]})});
  if(!need.length) return cb();
  var left=need.length;
  need.forEach(function(n){ var s=document.createElement('script'); s.setAttribute('data-sys',n); s.src=LD.base+'ld-d'+n+'.js?v='+LD.ver; s.onload=function(){ if(--left===0) cb() }; s.onerror=function(){ app.innerHTML='<div class="gl-empty" role="alert">The company systems could not be loaded. Check your connection and <a href="#/systems">try again</a>.</div>' }; document.head.appendChild(s) });
}
var cmpSel=['toyota-production-system','danaher-business-system','fortive-business-system'];
function cellText(c,f){
  var d=LD.det[c.id]||{}; var v=f==='short'?c.short:d[f];
  if(!v||/^Not (publicly|covered|described|stated|separately|listed)/i.test(v)) return '<span class="gl-nv">Not publicly verified.</span>';
  return esc(v);
}
function renderSystems(){
  document.title='Company Systems | Lean Glossary | Praise Koobee';
  app.innerHTML='<p class="gl-note">Loading company systems\u2026</p>';
  loadSys(function(){
    var L=sysList();
    var h='<article class="gl-term gl-systems"><p><a class="gl-btn" href="#/">&larr; Back to the glossary</a></p>';
    h+='<span class="status-label"><i></i>Category 16</span><h1>Lean Production Systems and Business Operating Systems</h1>';
    h+='<p class="gl-def">Explore how leading manufacturing organizations structure continuous improvement, operational excellence and business performance. Each card summarizes what the company says publicly about its own system.</p>';
    h+='<p class="gl-note">Facts here come from company websites, annual reports and investor material, with links on each entry. Where a company has not published something, the page says &ldquo;Not publicly verified.&rdquo; Nothing here ranks one company above another.</p>';
    h+='<div class="gl-cards">'+L.map(function(c){ return '<article class="gl-card"><span class="no">'+esc(c.org)+'</span><h3>'+esc(c.n)+'</h3><p>'+esc(c.short)+'</p><span class="num">'+(c.acro&&!/^Not/.test(c.acro)?esc(c.acro)+' &middot; ':'')+esc(c.cls)+'</span><a class="go" href="#/term/'+c.id+'" aria-label="Explore '+esc(c.n)+'">Explore</a></article>' }).join('')+'</div>';
    h+='<section><h2>Compare systems</h2><p>Tick two or more systems.</p><fieldset class="gl-pick"><legend class="gl-sr">Systems to compare</legend>'+L.map(function(c){ return '<label class="gl-chip"><input type="checkbox" value="'+c.id+'"'+(cmpSel.indexOf(c.id)>-1?' checked':'')+'> '+esc(c.acro&&!/^Not/.test(c.acro)?c.acro:c.n)+'</label>' }).join('')+'</fieldset><div id="gl-cmp" aria-live="polite"></div></section></article>';
    app.innerHTML=h;
    function draw(){
      var sel=L.filter(function(c){return cmpSel.indexOf(c.id)>-1});
      var el=$('#gl-cmp'); if(sel.length<2){ el.innerHTML='<p class="gl-note">Choose at least two systems to compare.</p>'; return }
      var t='<div class="gl-tw"><table class="gl-cmp"><caption class="gl-sr">Comparison of company systems</caption><thead><tr><th scope="col">Dimension</th>'+sel.map(function(c){return '<th scope="col"><a href="#/term/'+c.id+'">'+esc(c.n)+'</a><br><span>'+esc(c.org)+'</span></th>'}).join('')+'</tr></thead><tbody>';
      DIMS.forEach(function(r){ t+='<tr><th scope="row">'+r[0]+'</th>'+sel.map(function(c){return '<td>'+cellText(c,r[1])+'</td>'}).join('')+'</tr>' });
      el.innerHTML=t+'</tbody></table></div><p class="gl-note">Each cell repeats what the entry says about that company. Differences in how much a company publishes are not differences in how well it performs.</p>';
    }
    Array.prototype.forEach.call(app.querySelectorAll('.gl-pick input'),function(b){ b.addEventListener('change',function(){ cmpSel=Array.prototype.filter.call(app.querySelectorAll('.gl-pick input'),function(x){return x.checked}).map(function(x){return x.value}); draw() }) });
    draw();
    var hd=$('.gl-systems h1'); hd.setAttribute('tabindex','-1'); hd.focus({preventScroll:true});
  });
}
function render(){
  var s=parse();
  if(s.view==='term'){ renderTerm(s.id); }
  else if(s.view==='systems'){ renderSystems(); }
  else{ document.title='Lean Glossary | Praise Koobee'; renderList(s); }
}
window.addEventListener('hashchange',function(){ render(); var s=parse(); if(s.view==='term'||!s.q) window.scrollTo(0,$('#gl-top')?$('#gl-top').offsetTop-70:0) });
$('#gl-n-terms').textContent=LD.c.length; $('#gl-n-cat').textContent=LD.catalog.length; $('#gl-n-cats').textContent=LD.cats.length;
render();
})();
