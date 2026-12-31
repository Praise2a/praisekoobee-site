/* Industry Metrics dictionary. Data: window.KM from km-data.js (built by kpi-src/build.py). Hash routes:
   #/            browse (query: q, ind, cat, sq, dep, t, v, l)
   #/kpi/ID      one metric        #/industry/ID   one industry      #/steel   steel by process area
   #/compare     comparisons list  #/compare/ID    one comparison    #/connections[/ID]  KPI Connections
   #/az          A to Z index      #/about         coverage report */
(function(){
'use strict';
var D=window.KM, app=document.getElementById('km-app'); if(!D||!app) return;
var st=document.getElementById('km-static'); if(st) st.hidden=true;
var K={}, ORDER=D.k.map(function(k){K[k.id]=k; return k.id}), ORD={}; ORDER.forEach(function(id,i){ORD[id]=i});
var IND={}, CAT={}, SQ={}, DEP={}, SRC={};
D.ind.forEach(function(x){IND[x[0]]=x[1]}); D.cat.forEach(function(x){CAT[x[0]]=x}); D.sq.forEach(function(x){SQ[x[0]]=x[1]});
D.dep.forEach(function(x){DEP[x[0]]=x[1]}); D.src.forEach(function(x){SRC[x[0]]=x[1]});
var OUT={}, IN={}; D.edges.forEach(function(e){(OUT[e.a]=OUT[e.a]||[]).push(e);(IN[e.b]=IN[e.b]||[]).push(e)});
var CMPOF={}; D.comps.forEach(function(c){c.k.forEach(function(k){(CMPOF[k]=CMPOF[k]||[]).push(c)})});
var crumbTail=document.getElementById('km-crumb-tail');
var LIB={},LIBA={}; (D.libs||[]).forEach(function(L){LIB[L[0]]=L; L[3].forEach(function(a){LIBA[L[0]+'.'+a[0]]=[L[1],a[1],L[0],a[0]]})});
D.guides=D.guides||[]; D.dash=D.dash||[]; D.scen=D.scen||[];
function inLib(k,key){var l=k.lib||[]; if(!key)return true; if(LIB[key])return l.some(function(x){return x.indexOf(key+'.')===0});
  if(key==='cm.ocm')return l.some(function(x){return x.indexOf('cm.')===0&&x!=='cm.moc'}); return l.indexOf(key)>-1}
function libName(key){return LIB[key]?LIB[key][1]:key==='cm.ocm'?'Organizational Change Management':(LIBA[key]?LIBA[key][0]+': '+LIBA[key][1]:key)}
var KIND={math:'Mathematical relationship',corr:'Operational correlation',cause:'Potential causal relationship'};

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function norm(s){return String(s||'').toLowerCase().replace(/[^a-z0-9%]+/g,' ').trim()}
function parseHash(){var h=location.hash.replace(/^#\/?/,''),q={},p=h.split('?');(p[1]||'').split('&').forEach(function(kv){if(!kv)return;var i=kv.indexOf('=');q[decodeURIComponent(kv.slice(0,i))]=decodeURIComponent(kv.slice(i+1).replace(/\+/g,' '))});return {parts:p[0].split('/').filter(Boolean),q:q}}
function href(q){var s=[];['q','ind','cat','sq','dep','t','v','l','lib'].forEach(function(k){if(q[k])s.push(k+'='+encodeURIComponent(q[k]))});return '#/'+(s.length?'?'+s.join('&'):'')}
function kl(id){var k=K[id];return '<a href="#/kpi/'+id+'">'+esc(k.n)+(k.ab?' ('+esc(k.ab)+')':'')+'</a>'}
function sqBadges(k){return '<span class="km-sq">'+D.sq.map(function(s){var on=k.sq.indexOf(s[0])>-1;return on?'<b title="'+esc(s[1])+'" data-sq="'+s[0]+'">'+s[0]+'</b>':''}).join('')+'</span>'}
function list(a){return '<ul>'+(a||[]).map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>'}
function sec(id,t,body,open){return '<section class="km-sec" id="'+id+'"><h2>'+t+'</h2>'+body+'</section>'}
function indName(i){return i==='all'?'All industries (cross-industry metric)':IND[i]}
function setTitle(t){document.title=t+' | Industry Metrics | Praise Koobee'}
function crumbs(items){crumbTail.innerHTML=(items||[]).map(function(x){return '<span aria-hidden="true">/</span>'+(x[1]?'<a href="'+x[1]+'">'+esc(x[0])+'</a>':'<span aria-current="page">'+esc(x[0])+'</span>')}).join('')}

/* ---------- number handling ---------- */
function fmt(v,dp){if(!isFinite(v))return '\u2013';var d=dp==null?(Math.abs(v)>=100?1:2):dp;return v.toLocaleString('en-CA',{minimumFractionDigits:0,maximumFractionDigits:d})}
function dpOf(k){return k.dp!=null?parseInt(k.dp,10):(k.unit==='%'?1:null)}

/* Small arithmetic parser: + - * / ^ ( ) numbers names min max sqrt abs ln exp. No eval. */
function Parser(src){var i=0,s=src;function ws(){while(s[i]===' ')i++}
 function num(){ws();var m=/^\d*\.?\d+(e[-+]?\d+)?/i.exec(s.slice(i));if(m){i+=m[0].length;return {t:'n',v:parseFloat(m[0])}}var n=/^[a-zA-Z_][a-zA-Z0-9_]*/.exec(s.slice(i));if(n){i+=n[0].length;ws();if(s[i]==='('){i++;var args=[expr()];ws();while(s[i]===','){i++;args.push(expr());ws()}if(s[i]!==')')throw Error('paren');i++;return {t:'f',f:n[0],a:args}}return {t:'v',v:n[0]}}
  if(s[i]==='('){i++;var e=expr();ws();if(s[i]!==')')throw Error('paren');i++;return {t:'p',e:e}}if(s[i]==='-'){i++;return {t:'u',e:pow()}}throw Error('syntax at '+i)}
 function pow(){var a=num();ws();if(s[i]==='*'&&s[i+1]==='*'){i+=2;return {t:'b',o:'^',a:a,b:pow()}}if(s[i]==='^'){i++;return {t:'b',o:'^',a:a,b:pow()}}return a}
 function term(){var a=pow();ws();while((s[i]==='*'&&s[i+1]!=='*')||s[i]==='/'){var o=s[i++];a={t:'b',o:o,a:a,b:pow()};ws()}return a}
 function expr(){var a=term();ws();while(s[i]==='+'||s[i]==='-'){var o=s[i++];a={t:'b',o:o,a:a,b:term()};ws()}return a}
 var r=expr();ws();if(i<s.length)throw Error('syntax');return r}
var FN={min:Math.min,max:Math.max,sqrt:Math.sqrt,abs:Math.abs,ln:Math.log,exp:Math.exp};
function ev(n,env){switch(n.t){case 'n':return n.v;case 'v':if(!(n.v in env))throw Error('name '+n.v);return env[n.v];case 'p':return ev(n.e,env);case 'u':return -ev(n.e,env);
 case 'f':return FN[n.f].apply(null,n.a.map(function(x){return ev(x,env)}));
 case 'b':var a=ev(n.a,env),b=ev(n.b,env);if(n.o==='+')return a+b;if(n.o==='-')return a-b;if(n.o==='*')return a*b;if(n.o==='^')return Math.pow(a,b);if(b===0){var e=Error('div0');e.den=n.b;throw e}return a/b}}
function show(n,env,labels){switch(n.t){case 'n':return fmt(n.v,4);case 'v':return env&&n.v in env?fmt(env[n.v],4):(labels[n.v]||n.v);case 'p':return '('+show(n.e,env,labels)+')';case 'u':return '\u2212'+show(n.e,env,labels);
 case 'f':return n.f+'('+n.a.map(function(x){return show(x,env,labels)}).join(', ')+')';case 'b':return show(n.a,env,labels)+' '+({'*':'\u00d7','/':'\u00f7','-':'\u2212','+':'+','^':'^'})[n.o]+' '+show(n.b,env,labels)}}
function denName(n,labels){if(n.t==='v')return labels[n.v]||n.v;if(n.t==='p')return denName(n.e,labels);return show(n,null,labels)}

/* ---------- search ---------- */
var IDX=D.k.map(function(k){
  var hay=function(a){return norm((a||[]).join(' '))};
  return {id:k.id,n:norm(k.n),ab:norm(k.ab),aka:hay(k.aka),def:norm(k.def+' '+k.simple),f:norm(k.f+' '+(k.fx||[]).join(' ')+' '+(k.unit||'')),
   prob:norm((k.bad||[]).join(' ')+' '+(k.why||'')+' '+(k.q||'')),ind:norm(k.ind.map(indName).join(' ')),dep:norm(k.dept.map(function(d){return DEP[d]}).join(' ')),
   cat:norm(k.cat.map(function(c){return CAT[c][2]}).join(' ')+' '+(k.lib||[]).map(function(l){return LIBA[l]?LIBA[l][0]+' '+LIBA[l][1]:''}).join(' '))};
});
var STOP={why:1,are:1,we:1,our:1,is:1,the:1,a:1,an:1,of:1,to:1,in:1,on:1,for:1,and:1,how:1,what:1,do:1,does:1,i:1,my:1,so:1,too:1,keep:1,getting:1,it:1,its:1,with:1,at:1,by:1,much:1,many:1,can:1,should:1,which:1,metric:1,metrics:1,kpi:1,kpis:1};
function stem(w){if(w.length<5)return w;var r=w.replace(/ies$/,'y').replace(/(ing|ed|es|s)$/,'');if(/([a-z])\1$/.test(r)&&r.length>4)r=r.slice(0,-1);return r.length>=3?r:w}
function has(t,w){return (' '+t).indexOf(' '+w)>-1}
function score(ix,q){if(!q)return 1;var all=q.split(' ').filter(Boolean),ws=all.filter(function(w){return !STOP[w]});if(!ws.length)ws=all;var s=0,hits=0;
  for(var i=0;i<ws.length;i++){var w=ws[i],t=0;
  if(ix.ab===w)t+=60;if(ix.n===q)t+=80;if((' '+ix.n+' ').indexOf(' '+w)>-1)t+=25;if(ix.ab&&(' '+ix.ab+' ').indexOf(' '+w+' ')>-1)t+=30;
  if(has(ix.aka,w))t+=15;if(has(ix.def,w))t+=8;if(has(ix.f,w))t+=6;if(has(ix.prob,w))t+=3;if(has(ix.ind,w))t+=2;if(has(ix.dep,w))t+=2;if(has(ix.cat,w))t+=2;
  if(!t){var st=stem(w);if(st!==w){if((' '+ix.n+' ').indexOf(' '+st)>-1)t+=20;if(has(ix.aka,st))t+=12;if(has(ix.def,st))t+=6;if(has(ix.f,st))t+=4;if(has(ix.prob,st))t+=3}}
  if(t){hits++;s+=t}}
  return (hits===ws.length||(ws.length>1&&hits*2>=ws.length))?s*hits/ws.length:0}
function filter(q){var qq=norm(q.q),res=[],pass={},sc={};
  IDX.forEach(function(ix){var k=K[ix.id];
    if(q.ind&&k.ind.indexOf(q.ind)<0&&!(q.u!=='0'&&k.ind.indexOf('all')>-1&&q.v!=='industry'))return;
    if(q.lib&&!inLib(k,q.lib))return; if(q.cat&&k.cat.indexOf(q.cat)<0)return; if(q.sq&&k.sq.indexOf(q.sq)<0)return; if(q.dep&&k.dept.indexOf(q.dep)<0)return;
    if(q.t&&!(k.type===q.t||(q.t!=='both'&&k.type==='both')))return; if(q.l&&k.n.charAt(0).toUpperCase()!==q.l)return;
    pass[ix.id]=1; var s=score(ix,qq); if(s>0)sc[ix.id]=s});
  if(qq){ // bring in metrics joined by a connection to the strongest matches, so "downtime" also finds availability, MTBF, MTTR and OEE
    var hit=Object.keys(sc).sort(function(a,b){return sc[b]-sc[a]}), best=hit.length?sc[hit[0]]:0, front=hit.filter(function(id){return sc[id]>=best*0.6}).slice(0,6);
    [['math','corr'],['math']].forEach(function(kinds){var next=[];front.forEach(function(id){(OUT[id]||[]).concat(IN[id]||[]).forEach(function(e){if(kinds.indexOf(e.k)<0)return;var o=e.a===id?e.b:e.a,v=sc[id]*(e.k==='math'?0.7:0.4);
      if(pass[o]&&(!sc[o]||sc[o]<v)){sc[o]=v;next.push(o)}})});front=next});}
  res=Object.keys(sc).map(function(id){return {id:id,s:sc[id]}});
  if(qq)res.sort(function(a,b){return b.s-a.s||K[a.id].n.localeCompare(K[b.id].n)}); else res.sort(function(a,b){return ORD[a.id]-ORD[b.id]});
  return res.map(function(r){return r.id})}

/* ---------- cards ---------- */
function card(id,note){var k=K[id];return '<a class="km-card" href="#/kpi/'+id+'"><span class="km-card-top">'+(k.ab?'<span class="km-ab">'+esc(k.ab)+'</span>':'<span></span>')+sqBadges(k)+'</span>'+
 '<b class="km-card-n">'+esc(k.n)+'</b><span class="km-card-d">'+esc(note||k.def)+'</span><span class="km-card-f">'+esc(CAT[k.cat[0]][2])+' &middot; '+esc(D.types[k.type].split(',')[0])+(k.x?' &middot; <span class="km-calc-i">Calculator</span>':'')+'</span></a>'}
function grid(ids,limit,note){var s='<div class="km-grid">';ids.slice(0,limit||ids.length).forEach(function(id){s+=card(id,note&&note(id))});return s+'</div>'}

/* ---------- browse ---------- */
function opt(list,val,all){return '<option value="">'+all+'</option>'+list.map(function(x){return '<option value="'+x[0]+'"'+(x[0]===val?' selected':'')+'>'+esc(x[1])+'</option>'}).join('')}
var PAGE=48;
function libOpts(v){var h='<option value="">All metrics</option>';(D.libs||[]).forEach(function(L){h+='<optgroup label="'+esc(L[1])+'"><option value="'+L[0]+'"'+(v===L[0]?' selected':'')+'>All '+esc(L[1])+'</option>'+
  (L[0]==='cm'?'<option value="cm.ocm"'+(v==='cm.ocm'?' selected':'')+'>Organizational Change Management</option>':'')+
  L[3].map(function(a){var key=L[0]+'.'+a[0];return '<option value="'+key+'"'+(v===key?' selected':'')+'>'+esc(a[1])+'</option>'}).join('')+'</optgroup>'});return h}
function browse(q){
  setTitle('KPI and Metrics Dictionary'); crumbs([]);
  var ids=filter(q), v=q.v||'all', R=D.report;
  var h='<div class="page-head km-head"><div><span class="status-label"><i></i>Learning Hub &middot; Reference</span><h1 style="margin-top:20px">Industry <em>Metrics.</em></h1>'+
   '<p class="standfirst">Formulas, examples and what drives each one. Pick an industry, find the measures that matter there, see how each is calculated, work one out with your own numbers and see what moves it. Every worked example uses invented figures, and a benchmark appears only where a public source supports it.</p></div>'+
   '<dl class="km-facts"><div><dt>'+R.total+'</dt><dd>metrics, one record each</dd></div><div><dt>'+R.calc+'</dt><dd>with a working calculator</dd></div><div><dt>30</dt><dd>industries</dd></div><div><dt>'+R.edges+'</dt><dd>KPI connections</dd></div></dl></div>'+
   '<nav class="km-quick" aria-label="Ways in">'+(D.libs||[]).map(function(L){return '<a href="#/lib/'+L[0]+'">'+esc(L[1])+'</a>'}).join('')+'<a href="#/steel">Steel by process area</a><a href="#/compare">Compare metrics</a><a href="#/connections">KPI Connections</a><a href="#/az">A to Z index</a><a href="#/about">Coverage and sources</a></nav>';
  h+='<form class="km-bar" id="km-form" role="search"><div class="km-q"><label for="km-q">Search by name, abbreviation, formula or problem</label><input id="km-q" type="search" value="'+esc(q.q||'')+'" placeholder="For example: downtime, OEE, scrap, kWh per tonne" autocomplete="off"></div>'+
   '<div class="km-sel"><label>Industry<select id="km-ind">'+opt(D.ind,q.ind,'All industries')+'</select></label>'+
   '<label>Category<select id="km-cat">'+opt(D.cat.map(function(c){return [c[0],c[1]+'. '+c[2]]}),q.cat,'All categories')+'</select></label>'+
   '<label>SQCDME<select id="km-sq">'+opt(D.sq,q.sq,'All dimensions')+'</select></label>'+
   '<label>Specialist library<select id="km-lib">'+libOpts(q.lib)+'</select></label>'+
   '<label>Department<select id="km-dep">'+opt(D.dep,q.dep,'All departments')+'</select></label>'+
   '<label>Type<select id="km-t">'+opt([['leading','Leading'],['lagging','Lagging'],['both','Both, depending on use']],q.t,'Leading and lagging')+'</select></label></div>'+
   '<div class="km-views" role="group" aria-label="View">'+[['all','All metrics'],['industry','By industry'],['category','By category'],['sqcdme','By SQCDME']].map(function(x){return '<a href="'+href(Object.assign({},q,{v:x[0]==='all'?'':x[0]}))+'" aria-current="'+(v===x[0])+'">'+x[1]+'</a>'}).join('')+'</div>'+
   '<div class="km-az" aria-label="First letter">'+'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(function(L){var has=ORDER.some(function(id){return K[id].n.charAt(0).toUpperCase()===L});return has?'<a href="'+href(Object.assign({},q,{l:q.l===L?'':L}))+'" aria-current="'+(q.l===L)+'">'+L+'</a>':'<span>'+L+'</span>'}).join('')+'</div>'+
   '<p class="km-count" role="status">'+ids.length+' metric'+(ids.length===1?'':'s')+(q.q||q.ind||q.cat||q.sq||q.dep||q.t||q.l||q.lib?' match. <a href="#/">Clear all filters</a>':'')+'</p></form>';
  if(q.ind) h+='<p class="km-note">Showing metrics tagged for '+esc(IND[q.ind])+' and cross-industry metrics that apply to every industry. <a href="#/industry/'+q.ind+'">Open the '+esc(IND[q.ind])+' view</a> for industry notes.</p>';
  if(norm(q.q)&&ids.length>1) h+=searchLinks(ids.slice(0,14));
  if(!ids.length) h+='<div class="km-empty"><b>No metric matches.</b><p>Try a shorter word, an abbreviation such as MTTR, or clear a filter.</p></div>';
  else if(v==='all'){h+=grid(ids,(+q.more||1)*PAGE); if(ids.length>(+q.more||1)*PAGE) h+='<p class="km-more"><a class="btn btn-ghost" href="'+href(q)+(href(q).indexOf('?')>-1?'&':'?')+'more='+((+q.more||1)+1)+'">Show more</a></p>'}
  else {var groups=[];
    if(v==='industry') groups=D.ind.map(function(x){return [x[1],ids.filter(function(id){return K[id].ind.indexOf(x[0])>-1}),'#/industry/'+x[0]]}).concat([['Cross-industry metrics (apply to every industry)',ids.filter(function(id){return K[id].ind.indexOf('all')>-1})]]);
    if(v==='category') groups=D.cat.map(function(c){return [c[1]+'. '+c[2],ids.filter(function(id){return K[id].cat.indexOf(c[0])>-1})]});
    if(v==='sqcdme') groups=D.sq.map(function(s){return [s[0]+'. '+s[1],ids.filter(function(id){return K[id].sq.indexOf(s[0])>-1})]});
    groups.forEach(function(g){if(!g[1].length)return;h+='<section class="km-group"><h2>'+esc(g[0])+' <span>'+g[1].length+'</span></h2>'+grid(g[1],12)+(g[1].length>12?'<p class="km-more"><a href="'+(g[2]||href({cat:v==='category'?D.cat.filter(function(c){return g[0].indexOf(c[2])>-1})[0][0]:'',sq:v==='sqcdme'?g[0].charAt(0):'',q:q.q}))+'">See all '+g[1].length+' &rarr;</a></p>':'')+'</section>'})}
  app.innerHTML=h; wireForm(q);
}
function searchLinks(ids){var set={};ids.forEach(function(i){set[i]=1});var es=D.edges.filter(function(e){return set[e.a]&&set[e.b]});if(!es.length)return '';
  return '<details class="km-rel" open><summary>How these results connect ('+es.length+')</summary><ul>'+es.slice(0,12).map(function(e){return '<li>'+kl(e.a)+' <span class="km-arrow">'+(e.s==='+'?'raises':'lowers')+'</span> '+kl(e.b)+' <span class="km-kind km-'+e.k+'">'+KIND[e.k]+'</span></li>'}).join('')+'</ul><p class="km-small">Correlations and potential causes are not proof that one metric drives the other. <a href="#/connections/'+ids[0]+'">Open KPI Connections</a></p></details>'}
function wireForm(q){var f=document.getElementById('km-form');if(!f)return;var t;
  function go(){var n={q:document.getElementById('km-q').value.trim(),ind:val('km-ind'),cat:val('km-cat'),sq:val('km-sq'),dep:val('km-dep'),t:val('km-t'),lib:val('km-lib'),v:q.v,l:q.l};var h=href(n);if(h!==location.hash){history.replaceState(null,'',h);render(true)}}
  function val(id){return document.getElementById(id).value}
  f.addEventListener('submit',function(e){e.preventDefault();go()});
  ['km-ind','km-cat','km-sq','km-dep','km-t','km-lib'].forEach(function(id){document.getElementById(id).addEventListener('change',go)});
  var qi=document.getElementById('km-q');qi.addEventListener('input',function(){clearTimeout(t);t=setTimeout(go,250)});
}

/* ---------- calculator ---------- */
function calcBlock(k){
  var labels={}; (k.v||[]).forEach(function(v){labels[v.id]=v.l}); (k.st||[]).forEach(function(s){labels[s.id]=s.l});
  var h='<div class="km-calc" id="km-calc"><h3>Calculator</h3><p class="km-small">Prefilled with the illustrative example. Change any input; the result, the steps and the reading update as you type.</p><div class="km-inputs">';
  (k.v||[]).forEach(function(v){var r=v.rg.split('-');h+='<label><span>'+esc(v.l)+'</span><span class="km-in"><input type="number" inputmode="decimal" step="any" data-v="'+v.id+'" value="'+esc(v.e.replace(/,/g,''))+'"'+(r[0]!==''?' min="'+r[0]+'"':'')+(r[1]!==''&&r[1]!==undefined?' max="'+r[1]+'"':'')+' aria-describedby="u-'+v.id+'"><em id="u-'+v.id+'">'+esc(v.u)+'</em></span></label>'});
  h+='</div><div class="km-out" aria-live="polite" id="km-out"></div></div>';
  return h;
}
function runCalc(k){
  var box=document.getElementById('km-calc'); if(!box)return;
  var labels={}; (k.v||[]).forEach(function(v){labels[v.id]=v.l}); (k.st||[]).forEach(function(s){labels[s.id]=s.l});
  var out=document.getElementById('km-out'), dp=dpOf(k);
  function go(){
    var env={},bad=[];
    k.v.forEach(function(v){var el=box.querySelector('[data-v="'+v.id+'"]'),raw=el.value.trim(),x=parseFloat(raw),r=v.rg.split('-');
      var lo=r[0]===''?null:parseFloat(r[0]),hi=(r[1]===''||r[1]===undefined)?null:parseFloat(r[1]);
      var ok=raw!==''&&isFinite(x)&&(lo===null||x>=lo)&&(hi===null||x<=hi); el.setAttribute('aria-invalid',String(!ok));
      if(!ok)bad.push(v.l+(raw===''?' is empty':(!isFinite(x)?' is not a number':' must be '+(lo!==null&&hi!==null?'between '+lo+' and '+hi:(lo!==null?lo+' or more':hi+' or less'))))); else env[v.id]=x});
    if(bad.length){out.innerHTML='<p class="km-warn">'+bad.map(esc).join('. ')+'.</p>';return}
    // Explicit physical consistency checks for the listed metric definitions.
    // Other percentages are not blindly clamped: some ratios legitimately exceed 100%.
    var wrong='';
    if(k.id==='oee'&&env.stop>env.ppt)wrong='Stop time cannot exceed planned production time.';
    if((k.id==='oee'||k.id==='quality-rate')&&env.gc>env.tc)wrong='Good units cannot exceed total units.';
    if(k.id==='teep'&&env.ppt>env.cal)wrong='Planned production time cannot exceed calendar time.';
    if(k.id==='equipment-availability'&&env.dt>env.req)wrong='Downtime cannot exceed required time.';
    if(k.id==='first-pass-yield'&&env.ok>env.ent)wrong='Units passing first time cannot exceed units entering.';
    if(k.id==='defect-rate'&&env.d>env.n)wrong='Defective units cannot exceed units inspected.';
    if(k.id==='on-time-delivery'&&env.ot>env.n)wrong='Orders delivered on time cannot exceed orders delivered.';
    if(k.id==='5s-audit-score'&&env.p>env.m)wrong='Points scored cannot exceed the maximum points.';
    if((k.id==='process-capability-cp'||k.id==='process-capability-cpk'||k.id==='process-performance-pp'||k.id==='process-performance-ppk')&&env.usl<=env.lsl)wrong='The upper specification limit must be greater than the lower specification limit.';
    if(k.id==='npv'&&!Number.isInteger(env.n))wrong='Enter a whole number of annual cash flows for this even annual cash-flow example.';
    if(wrong){out.innerHTML='<p class="km-warn">'+esc(wrong)+'</p>';return}
    var steps='';
    try{
      (k.st||[]).forEach(function(s){
        // At zero discount, the annuity present-value factor is exactly n.
        // The ordinary nonzero-rate algebra divides by r and is undefined at r=0.
        if(k.id==='npv'&&s.id==='d'&&env.rt===0){
          env[s.id]=env.n;
          steps+='<li><b>'+esc(s.l)+'</b>: at 0% discount, each annual cash flow has weight 1, so the factor equals the number of annual cash flows = <b>'+fmt(env.n,4)+'</b>.</li>';
          return;
        }
        var t=Parser(s.x);env[s.id]=ev(t,env);steps+='<li><b>'+esc(s.l)+'</b> = '+esc(show(t,null,labels))+' = '+esc(show(t,env,labels))+' = <b>'+fmt(env[s.id],4)+(s.u?' '+esc(s.u):'')+'</b></li>'});
      var t=Parser(k.x),r=ev(t,env);
      if(!isFinite(r))throw Error('nf');
      steps+='<li><b>'+esc(k.ab||k.n)+'</b> = '+esc(show(t,null,labels))+' = '+esc(show(t,env,labels))+' = <b>'+fmt(r,dp)+' '+esc(k.unit)+'</b></li>';
      var tx=(k.r||'').replace(/\{r\}/g,fmt(r,dp)).replace(/\{([a-z0-9_]+)\}/gi,function(m,n){return n in env?fmt(env[n],dp):m});
      out.innerHTML='<p class="km-res"><span>Result</span><b>'+fmt(r,dp)+'</b> <em>'+esc(k.unit)+'</em></p><p class="km-dir">'+esc(D.dirs[k.dir])+'.</p>'+
        '<h4>Steps</h4><ol class="km-steps">'+steps+'</ol><h4>What it means</h4><p>'+esc(tx)+'</p>';
    }catch(e){out.innerHTML='<p class="km-warn">'+(e.message==='div0'?'This calculation divides by '+esc(denName(e.den,labels))+', which is zero with these inputs. Enter a value above zero.':'These inputs do not give a meaningful result. Check the values and units.')+'</p>'}
  }
  box.addEventListener('input',go); go();
}

/* ---------- connections graph ---------- */
function graph(id,big){
  var o=(OUT[id]||[]),i=(IN[id]||[]); if(!o.length&&!i.length)return '<p class="km-small">No connections recorded for this metric yet.</p>';
  var SHORT={math:'Formula',corr:'Moves with it',cause:'Possible cause'};
  function node(e,other,side){var k=K[other];
    return '<a class="km-net-n km-net-'+e.k+'" href="#/'+(big?'connections':'kpi')+'/'+other+'" title="'+esc(e.n)+'">'+
      '<span class="km-net-s" aria-label="'+(e.s==='+'?'moves the same way':'moves the opposite way')+'">'+(e.s==='+'?'+':'\u2212')+'</span>'+
      '<span class="km-net-t">'+esc(k.n)+(k.ab?' <small>'+esc(k.ab)+'</small>':'')+'</span>'+
      '<span class="km-net-k">'+SHORT[e.k]+'</span></a>'}
  function col(list,side,head){return '<div class="km-net-col km-net-'+side+'"><p class="km-net-h">'+head+'</p>'+
    (list.length?'<div class="km-net-list'+(list.length>1?' km-net-many':'')+'">'+list.map(function(e){return node(e,side==='in'?e.a:e.b,side)}).join('')+'</div>':'<p class="km-net-none">None recorded</p>')+'</div>'}
  var c=K[id];
  var s='<div class="km-net" role="group" aria-label="Connections for '+esc(c.n)+'">'+col(i,'in','What drives it')+
    '<div class="km-net-mid"><div class="km-net-c'+(i.length>1?' km-net-li':'')+(o.length>1?' km-net-lo':'')+'"><span>'+esc(c.n)+'</span>'+(c.ab?'<small>'+esc(c.ab)+'</small>':'')+'</div></div>'+
    col(o,'out','What it drives')+'</div>';
  s+='<p class="km-legend"><span><i class="km-math"></i>Formula: part of the calculation</span><span><i class="km-corr"></i>Moves with it: an operational correlation</span><span><i class="km-cause"></i>Possible cause: a mechanism to test</span><span>+ moves the same way, \u2212 moves the opposite way.</span></p>';
  return s;
}
function connText(id){var o=OUT[id]||[],i=IN[id]||[],h='';
  function li(e,other){return '<li>'+kl(other)+' <span class="km-kind km-'+e.k+'">'+KIND[e.k]+'</span><br><span class="km-small">'+esc(e.n)+'</span></li>'}
  var up=o.filter(function(e){return e.s==='+'}),dn=o.filter(function(e){return e.s==='-'});
  if(up.length)h+='<h4>When '+esc(K[id].ab||K[id].n)+' rises, it may raise</h4><ul class="km-cl">'+up.map(function(e){return li(e,e.b)}).join('')+'</ul>';
  if(dn.length)h+='<h4>When '+esc(K[id].ab||K[id].n)+' rises, it may lower</h4><ul class="km-cl">'+dn.map(function(e){return li(e,e.b)}).join('')+'</ul>';
  if(i.length)h+='<h4>What moves '+esc(K[id].ab||K[id].n)+'</h4><ul class="km-cl">'+i.map(function(e){return li(e,e.a).replace('</span><br>','</span> <span class="km-arrow">'+(e.s==='+'?'raises it':'lowers it')+'</span><br>')}).join('')+'</ul>';
  return h}

/* ---------- KPI page ---------- */
function kpi(id){var k=K[id]; if(!k){app.innerHTML='<div class="km-empty"><b>That metric is not in the dictionary.</b><p><a class="btn btn-ghost" href="#/">Back to all metrics</a></p></div>';return}
  setTitle(k.n+(k.ab?' ('+k.ab+')':'')); crumbs([[k.n]]);
  var h='<article class="km-kpi"><header class="km-khead"><p><a class="km-back" href="'+esc(last||'#/')+'">&larr; Back to results</a></p>'+
   '<span class="status-label"><i></i>'+k.cat.map(function(c){return esc(CAT[c][2])}).join(' &middot; ')+'</span><h1>'+esc(k.n)+(k.ab?' <em>('+esc(k.ab)+')</em>':'')+'</h1>'+
   (k.aka?'<p class="km-small">Also called: '+esc(k.aka.join(', '))+'</p>':'')+'<p class="km-defn">'+esc(k.def)+'</p>'+
   '<nav class="km-toc" aria-label="On this page">'+[['s-def','Definition'],['s-why','Why it matters'],['s-f','Formula'],['s-ex','Worked example'],['s-int','Interpretation'],['s-mis','Common mistakes'],['s-imp','Improvement'],['s-rel','Related KPIs'],['s-ind','Industry applications'],['s-facts','Fact sheet']].map(function(x){return '<a href="#/kpi/'+id+'" data-jump="'+x[0]+'">'+x[1]+'</a>'}).join('')+'</nav></header>';
  h+='<dl class="km-tags"><div><dt>SQCDME</dt><dd>'+k.sq.map(function(s){return esc(SQ[s])}).join(', ')+'</dd></div><div><dt>Type</dt><dd>'+esc(D.types[k.type])+'</dd></div><div><dt>Direction</dt><dd>'+esc(D.dirs[k.dir])+'</dd></div><div><dt>Unit</dt><dd>'+esc(k.unit)+'</dd></div></dl>'+(k.lib?'<p class="km-libs">'+k.lib.map(function(l){return '<a href="#/lib/'+LIBA[l][2]+'/'+LIBA[l][3]+'">'+esc(LIBA[l][0]+': '+LIBA[l][1])+'</a>'}).join('')+'</p>':'');
  h+=sec('s-def','A. Definition','<p>'+esc(k.def)+'</p><h3>In plain words</h3><p>'+esc(k.simple)+'</p><p class="km-q"><span>The management question it answers</span>'+esc(k.q)+'</p>'+(k.learn?'<p class="km-gl">Learn it in depth: <a href="'+esc(k.learn.split('|')[0].trim())+'">'+esc((k.learn.split('|')[1]||'').trim())+'</a></p>':'')+(k.gl?'<p class="km-gl">Also in the Glossary: '+k.gl.map(function(g){return '<a href="/library/glossary/#/term/'+g+'">'+esc((D.gln&&D.gln[g])||g.replace(/-/g,' '))+'</a>'}).join(', ')+'. The Glossary entry explains the idea; this page gives the formula, a worked example and a calculator.</p>':''));
  h+=sec('s-why','B. Why it matters','<p>'+esc(k.why)+'</p>');
  h+=sec('s-f','C. Formula','<p class="km-formula">'+esc(k.f)+'</p>'+(k.std?'<p class="km-std km-std-'+k.std+'"><b>'+esc(D.std[k.std].split(':')[0])+'.</b> '+esc(D.std[k.std].split(': ').slice(1).join(': '))+'</p>':'')+(k.fx?'<h3>What each term means</h3>'+list(k.fx):'')+(k.alt?'<h3>Alternative definitions</h3><p>'+esc(k.alt)+'</p>':'')+(k.nocalc?'<p class="km-note"><b>No calculator.</b> '+esc(k.nocalc)+'</p>':''));
  var ex=k.x?'<p class="km-ill">Illustrative example, invented figures.</p><p>'+esc(k.ex)+'</p>'+calcBlock(k):'<p class="km-ill">Illustrative example, invented figures.</p><p>'+esc(k.wex)+'</p>';
  h+=sec('s-ex','D. Worked example',ex);
  h+=sec('s-int','E. Interpretation','<p>'+esc(k.int)+'</p><p><b>'+esc(D.dirs[k.dir])+'.</b></p>'+bench(k));
  h+=sec('s-mis','F. Common mistakes',list(k.mis));
  h+=sec('s-imp','G. Improvement opportunities','<div class="km-two"><div><h3>Common causes of poor performance</h3>'+list(k.bad)+'</div><div><h3>Improvement actions</h3>'+list(k.act)+'</div></div>'+(k.inh&&(k.inh.indexOf('bad')>-1||k.inh.indexOf('act')>-1||k.inh.indexOf('mis')>-1)?'<p class="km-small">Some of this guidance is shared with similar metrics in the same family.</p>':''));
  var rel='<div class="km-grid km-grid-s">'+k.rel.map(function(r){return card(r)}).join('')+'</div>';
  if(CMPOF[id]) rel+='<p class="km-cmpl">Compare: '+CMPOF[id].map(function(c){return '<a href="#/compare/'+c.id+'">'+esc(c.n)+'</a>'}).join(' &middot; ')+'</p>';
  rel+='<h3>KPI Connections</h3>'+graph(id)+connText(id)+'<p><a href="#/connections/'+id+'">Explore from here in KPI Connections &rarr;</a></p>';
  h+=sec('s-rel','H. Related KPIs',rel);
  var apps=k.app||{}, inds=k.ind;
  var ia='<p>Used in: '+inds.map(function(i){return i==='all'?'every industry (cross-industry metric)':'<a href="#/industry/'+i+'">'+esc(IND[i])+'</a>'}).join(', ')+'.</p>';
  var ak=Object.keys(apps); if(ak.length) ia+='<dl class="km-apps">'+ak.map(function(i){return '<div><dt>'+esc(IND[i])+'</dt><dd>'+esc(apps[i])+'</dd></div>'}).join('')+'</dl>';
  h+=sec('s-ind','I. Industry applications',ia);
  h+=sec('s-facts','Fact sheet','<dl class="km-fact">'+
   fact('Applicable departments',k.dept.map(function(d){return DEP[d]}).join(', '))+fact('Typical owner',k.owner)+fact('KPI category',k.cat.map(function(c){return CAT[c][1]+'. '+CAT[c][2]}).join(', '))+
   fact('SQCDME',k.sq.map(function(s){return SQ[s]}).join(', '))+fact('KPI type',D.types[k.type])+fact('Unit',k.unit)+fact('Performance direction',D.dirs[k.dir])+
   fact('Measurement frequency',k.freq.join(', '))+fact('Data sources',k.src.map(function(s){return SRC[s]}).join(', '))+fact('Required data',k.v?k.v.map(function(v){return v.l+' ('+v.u+')'}).join('; '):(k.req||[]).join('; '))+
   fact('Visualization',D.viz[k.viz])+'</dl>'+'<h3>References</h3>'+refs(k));
  h+='</article>';
  app.innerHTML=h; if(k.x)runCalc(k); window.scrollTo(0,0);
}
function fact(a,b){return '<div><dt>'+esc(a)+'</dt><dd>'+esc(b)+'</dd></div>'}
function bench(k){if(!k.bm||!k.bm.length)return '<p class="km-bm-none"><b>Benchmark.</b> No verified benchmark available.</p>';
  return '<div class="km-bm"><h3>Published benchmark</h3>'+k.bm.map(function(b){var x=D.bm[b],r=D.refs[x.ref];return '<p><b>'+esc(x.value)+'</b><br><span class="km-small">'+esc(x.ind)+'. '+esc(x.cond)+' Data: '+esc(x.date)+'. Source: <a href="'+esc(r.url)+'" rel="noopener" target="_blank">'+esc(r.pub)+', '+esc(r.t)+'</a> ('+esc(r.year)+').</span></p>'}).join('')+'<p class="km-small">A published average describes the plants that reported it, not a target for yours.</p></div>'}
function refs(k){if(!k.ref||!k.ref.length)return '<p class="km-small">No external reference listed. The definition follows common practice; check the formula against your organization\u2019s own standard.</p>';
  return '<ul class="km-refs">'+k.ref.map(function(r){var x=D.refs[r];return '<li><a href="'+esc(x.url)+'" rel="noopener" target="_blank">'+esc(x.t)+'</a>. '+esc(x.pub)+', '+esc(x.year)+'.'+(x.note?' '+esc(x.note):'')+'</li>'}).join('')+'</ul>'}

/* ---------- industry ---------- */
function industry(id){if(!IND[id]){location.replace('#/');return}
  setTitle(IND[id]+' KPIs'); crumbs([['Industries','#/?v=industry'],[IND[id]]]);
  var own=ORDER.filter(function(k){return K[k].ind.indexOf(id)>-1}), uni=ORDER.filter(function(k){return K[k].ind.indexOf('all')>-1});
  var h='<div class="page-head"><span class="status-label"><i></i>Industry view</span><h1 style="margin-top:20px">'+esc(IND[id])+'</h1><p class="standfirst">'+own.length+' metrics tagged for this industry, grouped by category, with notes on how each is used here. '+uni.length+' cross-industry metrics, such as safety and people measures, apply as well and are listed at the end.</p>'+
   '<p class="km-quick"><a href="'+href({ind:id})+'">Search and filter within this industry</a>'+(id==='steel'?'<a href="#/steel">Steel by process area</a>':'')+'</p></div>';
  D.cat.forEach(function(c){var ids=own.filter(function(k){return K[k].cat[0]===c[0]});if(!ids.length)return;
    h+='<section class="km-group"><h2>'+esc(c[1]+'. '+c[2])+' <span>'+ids.length+'</span></h2>'+grid(ids,0,function(k){return (K[k].app&&K[k].app[id])||K[k].def})+'</section>'});
  h+='<details class="km-fold"><summary>Cross-industry metrics that also apply ('+uni.length+')</summary>'+grid(uni)+'</details>';
  var sc=D.scen.filter(function(x){return x.ind===id}); if(sc.length)h+='<section class="km-group"><h2>Project and change examples <span>'+sc.length+'</span></h2>'+sc.map(scenHTML).join('')+'</section>';
  app.innerHTML=h; window.scrollTo(0,0);
}

/* ---------- steel ---------- */
function steel(q){setTitle('Steel KPIs by process area'); crumbs([['Steel by process area']]);
  var r=q.route||'';
  var h='<div class="page-head"><span class="status-label"><i></i>Steel manufacturing</span><h1 style="margin-top:20px">Steel metrics by <em>process area.</em></h1>'+
   '<p class="standfirst">Not every plant runs every process. An integrated plant makes iron in a blast furnace and converts it in a basic oxygen furnace; an electric arc furnace plant melts scrap, often with direct reduced iron or pig iron. Rolling, pipe and finishing plants may buy their steel. Choose a route to see the areas that apply.</p>'+
   '<div class="km-views" role="group" aria-label="Route">'+[['','All areas'],['integrated','Integrated'],['eaf','EAF'],['downstream','Downstream'],['support','Support']].map(function(x){return '<a href="#/steel'+(x[0]?'?route='+x[0]:'')+'" aria-current="'+(r===x[0])+'">'+x[1]+'</a>'}).join('')+'</div></div>';
  D.steel.forEach(function(a,n){if(r&&!(a.route===r||(a.route==='both'&&(r==='integrated'||r==='eaf'))))return;
    h+='<section class="km-group km-area" id="a-'+a.id+'"><h2>'+(n+1)+'. '+esc(a.n)+' <span class="km-route">'+esc(D.routes[a.route])+'</span></h2><p>'+esc(a.why)+'</p>'+(a.note?'<p class="km-small">'+esc(a.note)+'</p>':'')+grid(a.k,0,function(k){return (K[k].app&&K[k].app.steel)||K[k].def})+'</section>'});
  app.innerHTML=h; window.scrollTo(0,0);
}

/* ---------- compare ---------- */
function compareList(){setTitle('Compare metrics'); crumbs([['Compare metrics']]);
  app.innerHTML='<div class="page-head"><span class="status-label"><i></i>Comparisons</span><h1 style="margin-top:20px">Metrics that get <em>confused.</em></h1><p class="standfirst">Pairs and sets of metrics with similar names or overlapping formulas, side by side: what each measures, how they differ and when to use which.</p></div>'+
   '<div class="km-grid">'+D.comps.map(function(c){return '<a class="km-card" href="#/compare/'+c.id+'"><b class="km-card-n">'+esc(c.n)+'</b><span class="km-card-d">'+esc(c.purpose)+'</span></a>'}).join('')+'</div>';window.scrollTo(0,0)}
function compare(id){var c=D.comps.filter(function(x){return x.id===id})[0]; if(!c){location.replace('#/compare');return}
  setTitle(c.n); crumbs([['Compare metrics','#/compare'],[c.n]]);
  var ks=c.k.map(function(x){return K[x]});
  function row(lab,fn){return '<tr><th scope="row">'+lab+'</th>'+ks.map(function(k){return '<td data-k="'+esc(k.ab||k.n)+'">'+fn(k)+'</td>'}).join('')+'</tr>'}
  var h='<div class="page-head"><span class="status-label"><i></i>Comparison</span><h1 style="margin-top:20px">'+esc(c.n)+'</h1><p class="standfirst">'+esc(c.purpose)+'</p></div>'+
   '<div class="km-tablewrap"><table class="km-cmp"><thead><tr><th></th>'+ks.map(function(k){return '<th scope="col"><a href="#/kpi/'+k.id+'">'+esc(k.ab||k.n)+'</a></th>'}).join('')+'</tr></thead><tbody>'+
   row('Definition',function(k){return esc(k.def)})+row('Formula',function(k){return '<span class="km-formula">'+esc(k.f)+'</span>'})+row('Purpose',function(k){return esc(k.why)})+
   row('Unit and direction',function(k){return esc(k.unit)+'. '+esc(D.dirs[k.dir])})+row('Type',function(k){return esc(D.types[k.type])})+row('Use it when',function(k){return esc(c.use[k.id])})+'</tbody></table></div>'+
   '<div class="km-two"><div><h2>Differences</h2>'+list(c.diff)+'</div><div><h2>Similarities</h2>'+list(c.sim)+'</div></div>'+
   '<section class="km-sec"><h2>Worked example</h2><p class="km-ill">Illustrative example, invented figures.</p><p>'+esc(c.ex)+'</p></section>';
  app.innerHTML=h; window.scrollTo(0,0)}

/* ---------- connections explorer ---------- */
function connections(id){var ids=ORDER.filter(function(k){return OUT[k]||IN[k]}); id=id&&K[id]?id:(K.oee?'oee':ids[0]);
  setTitle('KPI Connections'); crumbs([['KPI Connections','#/connections'],[K[id].n]]);
  var h='<div class="page-head"><span class="status-label"><i></i>KPI Connections</span><h1 style="margin-top:20px">How metrics <em>move each other.</em></h1>'+
   '<p class="standfirst">Pick a metric to see what drives it and what it drives. Click any box to move the centre. Solid lines are arithmetic: one metric is part of the other\u2019s formula. Dashed lines are operational correlations, and dotted lines are plausible causes. Neither of the last two is proof; test them against your own data.</p>'+
   '<label class="km-pick">Centre metric <select id="km-pick">'+ids.map(function(k){return '<option value="'+k+'"'+(k===id?' selected':'')+'>'+esc(K[k].n+(K[k].ab?' ('+K[k].ab+')':''))+'</option>'}).join('')+'</select></label></div>'+
   graph(id,true)+'<div class="km-conn">'+connText(id)+'</div><p><a class="btn btn-ghost" href="#/kpi/'+id+'">Open '+esc(K[id].ab||K[id].n)+'</a></p>';
  app.innerHTML=h; document.getElementById('km-pick').addEventListener('change',function(){location.hash='#/connections/'+this.value});
}


/* ---------- specialist libraries (project management, change management) ---------- */
function guideHTML(g){return '<section class="km-guide" id="g-'+g.id+'"><h2>'+esc(g.n)+'</h2>'+g.p.map(function(t){return '<p>'+esc(t)+'</p>'}).join('')+
  (g.li.length?'<ul>'+g.li.map(function(t){var i=t.indexOf(': ');return '<li>'+(i>0&&i<60?'<b>'+esc(t.slice(0,i))+':</b> '+esc(t.slice(i+2)):esc(t))+'</li>'}).join('')+'</ul>':'')+
  (g.row.length?'<div class="km-tablewrap"><table class="km-cov km-gtab"><tbody>'+g.row.map(function(r){return '<tr><th scope="row">'+esc(r[0])+'</th>'+r.slice(1).map(function(c){return '<td>'+esc(c)+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>':'')+
  (g.k.length?'<p class="km-small">Metrics: '+g.k.map(kl).join(', ')+'</p>':'')+(g.note?'<p class="km-small">'+esc(g.note)+'</p>':'')+'</section>'}
function libIds(key){return ORDER.filter(function(id){return inLib(K[id],key)})}
function library(L,area,sub){var Lb=LIB[L]; if(!Lb){location.replace('#/');return}
  if(area==='dash')return dashboard(L,sub); if(area==='scenarios')return scenarios(L);
  var key=area?(area==='ocm'?'cm.ocm':L+'.'+area):L; if(area&&area!=='ocm'&&!LIBA[key]){location.replace('#/lib/'+L);return}
  var title=area?(area==='ocm'?'Organizational Change Management':LIBA[key][1]):Lb[1];
  setTitle(title); crumbs(area?[[Lb[1],'#/lib/'+L],[title]]:[[Lb[1]]]);
  var ids=libIds(key), gs=D.guides.filter(function(g){return g.lib.indexOf(key)>-1}), ds=D.dash.filter(function(d){return d.lib.indexOf(key)>-1||(!area&&d.lib.some(function(x){return x===L||x.indexOf(L+'.')===0}))});
  var cs=D.comps.filter(function(c){return (c.lib||[]).some(function(x){return x===key||(!area&&(x===L||x.indexOf(L+'.')===0))})});
  var h='<div class="page-head"><span class="status-label"><i></i>'+esc(area?Lb[1]:'Specialist library')+'</span><h1 style="margin-top:20px">'+esc(title)+'</h1>'+
   '<p class="standfirst">'+(area?ids.length+' metrics in this area. Each has one master record, so a metric that also belongs to another area or industry opens the same page.':esc(Lb[2]))+'</p>'+
   '<p class="km-quick"><a href="'+href({lib:key})+'">Search and filter within '+esc(title)+'</a>'+(ds.length?'<a href="#/lib/'+L+'/dash/'+ds[0].id+'">Example dashboards</a>':'')+(D.scen.some(function(x){return x.lib.indexOf(L)>-1||x.lib.some(function(y){return y.indexOf(L+'.')===0})})?'<a href="#/lib/'+L+'/scenarios">Industry examples</a>':'')+'</p></div>';
  if(!area){
    if(L==='cm')h+='<div class="km-two km-split"><a class="km-card km-big" href="#/lib/cm/ocm"><b class="km-card-n">Organizational Change Management</b><span class="km-card-d">Whether people are ready for a change, understand it, adopt it, become proficient and keep working the new way.</span><span class="km-card-f">'+libIds('cm.ocm').length+' metrics</span></a><a class="km-card km-big" href="#/lib/cm/moc"><b class="km-card-n">Management of Change (MOC)</b><span class="km-card-d">Whether changes to plant, process, chemicals, equipment and procedures are reviewed, authorized, verified and closed safely.</span><span class="km-card-f">'+libIds('cm.moc').length+' metrics</span></a></div>';
    h+='<section class="km-group"><h2>Areas</h2><div class="km-grid">'+Lb[3].map(function(a){var kk=L+'.'+a[0],n=libIds(kk).length;return '<a class="km-card" href="#/lib/'+L+'/'+a[0]+'"><b class="km-card-n">'+esc(a[1])+'</b><span class="km-card-f">'+n+' metric'+(n===1?'':'s')+'</span></a>'}).join('')+'</div></section>';
    h+=gs.map(guideHTML).join('');
  } else if(area==='ocm'){
    h+=gs.map(guideHTML).join('');
    Lb[3].forEach(function(a){if(a[0]==='moc')return;var g=libIds(L+'.'+a[0]);if(!g.length)return;h+='<section class="km-group"><h2><a href="#/lib/'+L+'/'+a[0]+'">'+esc(a[1])+'</a> <span>'+g.length+'</span></h2>'+grid(g,0)+'</section>'});
  } else {
    h+=gs.map(guideHTML).join('')+'<section class="km-group"><h2>Metrics <span>'+ids.length+'</span></h2>'+grid(ids,0)+'</section>';
  }
  if(cs.length)h+='<section class="km-group"><h2>Comparisons</h2><div class="km-grid">'+cs.map(function(c){return '<a class="km-card" href="#/compare/'+c.id+'"><b class="km-card-n">'+esc(c.n)+'</b><span class="km-card-d">'+esc(c.purpose)+'</span></a>'}).join('')+'</div></section>';
  if(ds.length)h+='<section class="km-group"><h2>Example dashboards</h2><div class="km-grid">'+ds.map(function(d){return '<a class="km-card" href="#/lib/'+L+'/dash/'+d.id+'"><b class="km-card-n">'+esc(d.n)+'</b><span class="km-card-d">'+esc(d.purpose)+'</span><span class="km-card-f">Simulated data</span></a>'}).join('')+'</div></section>';
  app.innerHTML=h; window.scrollTo(0,0)}

function scenarios(L){var Lb=LIB[L]; setTitle(Lb[1]+' industry examples'); crumbs([[Lb[1],'#/lib/'+L],['Industry examples']]);
  var sc=D.scen.filter(function(x){return x.lib.some(function(y){return y===L||y.indexOf(L+'.')===0})});
  var by={};sc.forEach(function(x){(by[x.ind]=by[x.ind]||[]).push(x)});
  var order=Object.keys(by).sort(function(a,b){return a==='steel'?-1:b==='steel'?1:IND[a].localeCompare(IND[b])});
  var h='<div class="page-head"><span class="status-label"><i></i>'+esc(Lb[1])+'</span><h1 style="margin-top:20px">Industry <em>examples.</em></h1><p class="standfirst">How the metrics apply to typical '+(L==='pm'?'projects':'changes')+' in different industries. These are generic scenarios written for learning, not accounts of any real organization.</p>'+
   '<div class="km-az">'+order.map(function(i){return '<a href="#/lib/'+L+'/scenarios" data-jump="i-'+i+'">'+esc(IND[i])+'</a>'}).join('')+'</div></div>';
  order.forEach(function(i){h+='<section class="km-group" id="i-'+i+'"><h2>'+esc(IND[i])+' <span>'+by[i].length+'</span></h2>'+by[i].map(scenHTML).join('')+'</section>'});
  app.innerHTML=h; window.scrollTo(0,0)}
function scenHTML(x){function row(l,v){return v?'<div><dt>'+l+'</dt><dd>'+(Array.isArray(v)?esc(v.join(', ')):esc(v))+'</dd></div>':''}
  return '<article class="km-scen" id="s-'+x.id+'"><h3>'+esc(x.n)+'</h3><dl class="km-facts-l">'+row('Objective',x.obj)+row('Who is affected',x.who)+row('Measure how often',x.freq)+row('Data needed',x.data)+row('Expected outcome',x.out)+row('How to keep it',x.sus)+'</dl>'+
   '<p class="km-small">Metrics: '+x.k.map(kl).join(', ')+'</p>'+(x.note?'<p class="km-small">'+esc(x.note)+'</p>':'')+'</article>'}

/* example dashboards: simulated data, targets and the amber band can be changed and are kept in this browser */
function dashboard(L,id){var d=D.dash.filter(function(x){return x.id===id})[0],Lb=LIB[L]; if(!d){location.replace('#/lib/'+L);return}
  setTitle(d.n); crumbs([[Lb[1],'#/lib/'+L],['Dashboards'],[d.n]]);
  var others=D.dash.filter(function(x){return x.lib.some(function(y){return y===L||y.indexOf(L+'.')===0})});
  var store={}; try{store=JSON.parse(localStorage.getItem('km-dash-'+id)||'{}')}catch(e){}
  var h='<div class="page-head"><span class="status-label"><i></i>Example dashboard</span><h1 style="margin-top:20px">'+esc(d.n)+'</h1><p class="standfirst">'+esc(d.purpose)+'</p>'+
   '<p class="km-sim"><b>Simulated example.</b> Every figure on this page is invented to show the layout and the arithmetic. It is not the performance of any real organization.</p>'+
   '<div class="km-views" role="group" aria-label="Dashboards">'+others.map(function(x){return '<a href="#/lib/'+L+'/dash/'+x.id+'" aria-current="'+(x.id===id)+'">'+esc(x.n)+'</a>'}).join('')+'</div>'+
   '<div class="km-dctl"><label class="km-amber" for="km-amber"><span>Amber band, % of target</span><input type="number" id="km-amber" min="0" max="50" step="1" value="'+(store.amber!=null?store.amber:5)+'"></label><button type="button" class="km-reset" id="km-reset">Reset targets</button><p class="km-small">Type a target on any tile to change its colour. Your changes stay in this browser.</p></div></div>'+
   '<div class="km-dash" id="km-dash">'+d.tile.map(function(t,i){return tileHTML(t,i,store)}).join('')+'</div>'+(d.note?'<p class="km-small">'+esc(d.note)+'</p>':'');
  app.innerHTML=h; window.scrollTo(0,0);
  function save(){try{localStorage.setItem('km-dash-'+id,JSON.stringify(store))}catch(e){}}
  function upd(){var a=parseFloat(document.getElementById('km-amber').value);a=isFinite(a)?a/100:0.05;
    d.tile.forEach(function(t,i){if(t[0]!=='kpi'&&t[0]!=='trend')return;var el=document.getElementById('km-t'+i);if(!el)return;var k=K[t[1]],tg=parseFloat(el.querySelector('input').value),v=parseFloat(t[0]==='kpi'?t[3]:t[3].split(',').slice(-1)[0]);
      var rag=ragOf(v,tg,k.dir,a);el.setAttribute('data-rag',rag);el.querySelector('.km-rag').textContent=rag==='g'?'On target':rag==='a'?'Close to target':rag==='r'?'Off target':k.dir==='context'?'Read in context':'No target'})}
  app.querySelector('#km-dash').addEventListener('input',function(e){var t=e.target;if(t.dataset.i==null)return;store['t'+t.dataset.i]=t.value;save();upd()});
  document.getElementById('km-amber').addEventListener('input',function(){store.amber=this.value;save();upd()});
  document.getElementById('km-reset').addEventListener('click',function(){store={};save();dashboard(L,id)});
  upd()}
function ragOf(v,t,dir,a){if(!isFinite(v)||!isFinite(t)||dir==='context')return 'n';
  if(dir==='lower')return v<=t?'g':v<=t*(1+a)?'a':'r';
  if(dir==='range')return Math.abs(v-t)<=Math.abs(t)*a?'g':Math.abs(v-t)<=Math.abs(t)*a*2?'a':'r';
  return v>=t?'g':v>=t*(1-a)?'a':'r'}
function pairs(s){return String(s||'').split(';').filter(Boolean).map(function(x){var i=x.lastIndexOf(':');return [x.slice(0,i).trim(),x.slice(i+1).trim()]})}
function tileHTML(t,i,store){var kind=t[0];
  if(kind==='kpi'||kind==='trend'){var k=K[t[1]],tg=store['t'+i]!=null?store['t'+i]:t[4];
    var val=kind==='kpi'?t[3]:t[3].split(',').slice(-1)[0], sp=kind==='trend'?spark(t[3].split(',').map(Number),parseFloat(tg)):'';
    return '<div class="km-tile" id="km-t'+i+'" data-rag="n"><p class="km-tile-h"><a href="#/kpi/'+k.id+'">'+esc(t[2]||k.n)+'</a></p><p class="km-tile-v">'+esc(val)+' <small>'+esc(t[5]||k.unit)+'</small></p>'+sp+
     '<p class="km-tile-f"><span class="km-rag"></span><label>Target <input type="number" step="any" data-i="'+i+'" value="'+esc(tg)+'"></label></p></div>'}
  if(kind==='progress'){var done=+t[2],tot=+t[3],pc=tot?Math.round(done/tot*100):0;
    return '<div class="km-tile"><p class="km-tile-h">'+esc(t[1])+'</p><p class="km-tile-v">'+done+' <small>of '+tot+'</small></p><div class="km-pbar"><i style="width:'+Math.min(100,pc)+'%"></i></div><p class="km-tile-f">'+pc+'% complete</p></div>'}
  if(kind==='funnel'){var st=pairs(t[2]),mx=Math.max.apply(null,st.map(function(x){return +x[1]}));
    return '<div class="km-tile km-wide"><p class="km-tile-h">'+esc(t[1])+'</p>'+st.map(function(x,j){var w=mx?(+x[1]/mx*100):0,prev=j?+st[j-1][1]:null;return '<div class="km-fun"><span>'+esc(x[0])+'</span><div class="km-pbar"><i style="width:'+w+'%"></i></div><b>'+esc(x[1])+'</b>'+(prev?'<em>'+Math.round(+x[1]/prev*100)+'% of the step before</em>':'')+'</div>'}).join('')+'</div>'}
  if(kind==='bars'){var b=pairs(t[2]),m=Math.max.apply(null,b.map(function(x){return +x[1]}));
    return '<div class="km-tile km-wide"><p class="km-tile-h">'+esc(t[1])+'</p>'+b.map(function(x){return '<div class="km-fun"><span>'+esc(x[0])+'</span><div class="km-pbar"><i style="width:'+(m?+x[1]/m*100:0)+'%"></i></div><b>'+esc(x[1])+' '+esc(t[3]||'')+'</b></div>'}).join('')+'</div>'}
  if(kind==='heat'){var cols=t[2].split(','),rows=pairs(t[3]).map(function(r){return [r[0],r[1].split(',').map(Number)]}),mh=0;rows.forEach(function(r){r[1].forEach(function(v){if(v>mh)mh=v})});
    return '<div class="km-tile km-wide"><p class="km-tile-h">'+esc(t[1])+'</p><div class="km-tablewrap"><table class="km-heat"><thead><tr><th></th>'+cols.map(function(c){return '<th scope="col">'+esc(c)+'</th>'}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr><th scope="row">'+esc(r[0])+'</th>'+r[1].map(function(v){return '<td style="--h:'+(mh?v/mh:0).toFixed(2)+'">'+v+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div></div>'}
  if(kind==='gates'){var g=pairs(t[2]);var open=g.filter(function(x){return x[1]!=='done'}).length;
    return '<div class="km-tile km-wide"><p class="km-tile-h">'+esc(t[1])+'</p><p class="km-tile-f">'+(open?'<b class="km-red">'+open+' critical item'+(open===1?'':'s')+' open.</b> The start-up decision waits on these, whatever the average score.':'All critical items closed.')+'</p><ul class="km-gates">'+g.map(function(x){return '<li data-s="'+esc(x[1])+'"><span>'+(x[1]==='done'?'Closed':x[1]==='na'?'Not applicable':'Open')+'</span>'+esc(x[0])+'</li>'}).join('')+'</ul></div>'}
  return ''}
function spark(vals,tg){if(!vals.length)return '';var mn=Math.min.apply(null,vals.concat(isFinite(tg)?[tg]:[])),mx=Math.max.apply(null,vals.concat(isFinite(tg)?[tg]:[])),W=200,H=48;if(mx===mn)mx=mn+1;
  function y(v){return (H-4-(v-mn)/(mx-mn)*(H-8)).toFixed(1)}var pts=vals.map(function(v,i){return (vals.length===1?W/2:i*(W/(vals.length-1))).toFixed(1)+','+y(v)}).join(' ');
  return '<svg class="km-spark" viewBox="0 0 '+W+' '+H+'" aria-hidden="true">'+(isFinite(tg)?'<line x1="0" x2="'+W+'" y1="'+y(tg)+'" y2="'+y(tg)+'" class="km-spark-t"/>':'')+'<polyline points="'+pts+'" class="km-spark-l"/></svg>'}

/* ---------- A to Z ---------- */
function az(){setTitle('A to Z'); crumbs([['A to Z']]);
  var by={}; ORDER.forEach(function(id){var L=K[id].n.charAt(0).toUpperCase();(by[L]=by[L]||[]).push(id)});
  var Ls=Object.keys(by).sort();
  app.innerHTML='<div class="page-head"><span class="status-label"><i></i>Index</span><h1 style="margin-top:20px">A to <em>Z.</em></h1><p class="standfirst">Every metric in the dictionary, by name.</p><div class="km-az">'+Ls.map(function(L){return '<a href="#/az" data-jump="L-'+L+'">'+L+'</a>'}).join('')+'</div></div>'+
   Ls.map(function(L){return '<section class="km-azs" id="L-'+L+'"><h2>'+L+'</h2><ul>'+by[L].map(function(id){return '<li>'+kl(id)+'</li>'}).join('')+'</ul></section>'}).join('');window.scrollTo(0,0)}

/* ---------- about / coverage ---------- */
function about(){setTitle('Coverage and sources'); crumbs([['Coverage and sources']]); var R=D.report;
  function tbl(obj,name){return '<table class="km-cov"><tbody>'+Object.keys(obj).map(function(k){return '<tr><th scope="row">'+esc(name(k))+'</th><td>'+obj[k]+'</td></tr>'}).join('')+'</tbody></table>'}
  var h='<div class="page-head"><span class="status-label"><i></i>About this dictionary</span><h1 style="margin-top:20px">Coverage and <em>sources.</em></h1>'+
   '<p class="standfirst">What is in the dictionary, what each count means, and the rules the entries follow. Counts are of records that exist.</p></div>'+
   '<dl class="km-facts km-facts-wide"><div><dt>'+R.total+'</dt><dd>unique metrics</dd></div><div><dt>'+R.calc+'</dt><dd>with a calculator</dd></div><div><dt>'+R.bm+'</dt><dd>with a verified benchmark</dd></div><div><dt>'+R.ref+'</dt><dd>with a reference</dd></div><div><dt>'+R.uni+'</dt><dd>cross-industry</dd></div><div><dt>'+R.edges+'</dt><dd>connections</dd></div><div><dt>'+R.comps+'</dt><dd>comparisons</dd></div></dl>'+
   '<section class="km-sec"><h2>The rules</h2><ul><li>One record per metric. A metric used in several industries has one record with notes for each industry, not copies.</li><li>Worked examples and calculator defaults are invented and labelled as illustrative.</li><li>A benchmark appears only where a public source was read and checked. Every other metric says \u201cNo verified benchmark available.\u201d</li><li>Where organizations calculate a metric differently, the entry says so under Alternative definitions.</li><li>'+R.inh+' entries share part of their guidance on causes, actions or mistakes with other metrics in the same family; those pages say so.</li><li>No company or site is named as using a metric.</li></ul></section>'+
   '<div class="km-two"><section class="km-sec"><h2>Metrics by industry</h2><p class="km-small">Industry-tagged metrics. The '+R.uni+' cross-industry metrics apply to every industry as well.</p>'+tbl(R.by_ind,function(k){return IND[k]})+'</section>'+
   '<section class="km-sec"><h2>Metrics by category</h2>'+tbl(R.by_cat,function(k){return CAT[k][1]+'. '+CAT[k][2]})+'<h2 style="margin-top:28px">By SQCDME dimension</h2>'+tbl(R.by_sq,function(k){return SQ[k]})+'</section></div>'+
   '<section class="km-sec"><h2>Sources used</h2><ul class="km-refs">'+Object.keys(D.refs).map(function(r){var x=D.refs[r];return '<li><a href="'+esc(x.url)+'" rel="noopener" target="_blank">'+esc(x.t)+'</a>. '+esc(x.pub)+', '+esc(x.year)+'.'+(x.note?' '+esc(x.note):'')+'</li>'}).join('')+'</ul></section>'+
   (R.flagged.length?'<section class="km-sec"><h2>Entries to validate further</h2><ul>'+R.flagged.map(function(f){return '<li>'+kl(f[0])+': '+esc(f[1])+'</li>'}).join('')+'</ul></section>':'');
  app.innerHTML=h; window.scrollTo(0,0)}

/* ---------- router ---------- */
var last='#/';
function render(keepScroll){var r=parseHash(),p=r.parts;
  if(!p.length){last=location.hash||'#/';browse(r.q);if(!keepScroll)window.scrollTo(0,0);return}
  if(p[0]==='kpi')return kpi(p[1]); if(p[0]==='industry')return industry(p[1]); if(p[0]==='steel')return steel(r.q);
  if(p[0]==='compare')return p[1]?compare(p[1]):compareList(); if(p[0]==='connections')return connections(p[1]);
  if(p[0]==='lib')return library(p[1],p[2],p[3]); if(p[0]==='az')return az(); if(p[0]==='about')return about(); location.replace('#/');
}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-jump]');if(!a)return;var el=document.getElementById(a.getAttribute('data-jump'));if(el){e.preventDefault();el.scrollIntoView({behavior:'smooth',block:'start'})}});
window.addEventListener('hashchange',function(){render()});
render(true);
window.KMAPP={Parser:Parser,ev:ev,filter:filter,render:render};
})();
