(() => {
 'use strict';
 const f = document.getElementById('dift-form'), results = document.getElementById('dift-results'),
 error = document.getElementById('dift-error'), summary=document.getElementById('dift-summary');
 if (!f || !results) return;
 const val = name => f.elements[name].valueAsNumber, fmt=n=>n.toFixed(2),
 cuts=[[20,40,60,80],[.25,.5,1,2],[2,4,6,8],[-.25,0,.25,.5]];
 const eq=(a,b)=>Math.abs(a-b)<=1e-10;
 const score=(x,thresholds)=>1+thresholds.filter(t=>x>t||eq(x,t)).length;
 const median=a=>{const s=[...a].sort((a,b)=>a-b),n=s.length;return(s[(n-1)>>1]+s[n>>1])/2};
 const band=n=>n>=4?'Critical':n>=3?'High':n>=2?'Medium':'Low';
 const quadrant=(d,fr,md,mf)=>{
   if(eq(d,md)||eq(fr,mf))return 'Boundary — agree response';
   return fr>mf?(d>md?'Q1 — engineering/system correction':'Q2 — recurrence control'):(d>md?'Q3 — recovery planning':'Q4 — monitor');
 };
 function render(){
  results.replaceChildren();summary.textContent='';error.hidden=true;
  const st=val('st'),bst=val('bst'),raw=Array.from({length:4},(_,i)=>({name:'Reason '+String.fromCharCode(65+i),h:val('h'+i),n:val('n'+i),b:val('b'+i)}));
  if(!Number.isFinite(st)||!Number.isFinite(bst)||st<=0||bst<=0||!raw.every(x=>[x.h,x.n,x.b].every(Number.isFinite)&&x.h>0&&x.b>=0&&x.n>=1&&Number.isSafeInteger(x.n))||raw.reduce((s,x)=>s+x.h,0)>st||raw.reduce((s,x)=>s+x.b,0)>bst){
   error.textContent='Use positive scheduled time, positive current lost hours and integer positive event counts. Nonnegative baseline lost hours are allowed; each period’s total lost hours cannot exceed its scheduled hours. A zero-event reason has undefined average recovery duration and is outside this workbench.';
   error.hidden=false;return;
  }
  const rows=raw.map(x=>{
   const d=60*x.h/x.n,i=100*x.h/st,fr=100*x.n/st,t=i-100*x.b/bst;
   const sc=[d,i,fr,t].map((v,j)=>score(v,cuts[j]));
   const index=(sc[0]+4*sc[1]+2*sc[2]+3*sc[3])/10;
   return {...x,d,i,fr,t,sc,index}
  }).sort((a,b)=>b.index-a.index||a.name.localeCompare(b.name));
  const md=median(rows.map(x=>x.d)),mf=median(rows.map(x=>x.fr));
  summary.textContent='Frozen exercise population splits: '+fmt(md)+' min/event · '+fmt(mf)+' events/100 scheduled h. Recalculate after input changes, before reading this exercise ranking.';
  rows.forEach((x,j)=>{
   let rank=rows.findIndex(r=>eq(r.index,x.index))+1;
   const pRank=1+rows.filter(r=>r.h>x.h&&!eq(r.h,x.h)).length;
   const card=document.createElement('section');card.className='dp-card';card.dataset.reason=x.name;card.dataset.index=x.index;
   card.innerHTML='<h4>Rank '+rank+' · '+x.name+'</h4><p class="dp-value">'+x.index.toFixed(1)+' / 5 · '+band(x.index)+'</p><div class="dp-track" aria-hidden="true"><span style="width:'+(20*x.index)+'%"></span></div><dl><dt>Lost hours / Pareto rank</dt><dd>'+fmt(x.h)+' / '+pRank+'</dd><dt>D · min/event (score)</dt><dd>'+fmt(x.d)+' ('+x.sc[0]+')</dd><dt>I · % scheduled (score)</dt><dd>'+fmt(x.i)+' ('+x.sc[1]+')</dd><dt>F · events/100 h (score)</dt><dd>'+fmt(x.fr)+' ('+x.sc[2]+')</dd><dt>T · percentage points (score)</dt><dd>'+fmt(x.t)+' ('+x.sc[3]+')</dd></dl><p>'+quadrant(x.d,x.fr,md,mf)+'</p>';
   results.append(card);
  });
 }
 f.addEventListener('submit',e=>{e.preventDefault();render()});
 f.addEventListener('reset',()=>setTimeout(render,0));
 render();
})();
