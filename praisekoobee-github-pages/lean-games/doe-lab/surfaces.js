// Decision support for response surfaces and mixtures. Both maps use fitted models.
import {renderAnalysis} from './charts.js';

const alpha=8**.25, eps=1e-8;
const sq3=Math.sqrt(3);
const code=k=>'ABC'[k];
const fmt=(x,n=3)=>Number.isFinite(x)?String(+x.toFixed(n)):'—';
const mixture=id=>id.startsWith('4');
const radius=(id,rows)=>id==='3A'&&rows.some(r=>r.x.some(v=>Math.abs(v)>1+eps))?alpha:1;
const valid=(id,x,r)=>{
  if(!Array.isArray(x)||x.length!==3||!x.every(Number.isFinite))return false;
  if(mixture(id)){
    const [lo,hi]=id==='4C'?[.15,.55]:[0,1];
    return Math.abs(x[0]+x[1]+x[2]-1)<=eps&&x.every(v=>v>=lo-eps&&v<=hi+eps);
  }
  const [a,b,c]=x.map(Math.abs).sort((v,w)=>w-v);
  if(id==='3B')return a<=1+eps&&a+b+c<=2+eps;
  return id==='3A' && a+(r-1)*b<=r+eps;
};
export function supported(id,x,rows=[]){return valid(id,x,radius(id,rows));}

function sectionVertices(id,r,hold) {
  // 4C is the intersection of the ternary simplex and the three component limits.
  if(id==='4C')return [[.55,.3],[.55,.15],[.3,.15],[.15,.3],[.15,.55],[.3,.55]];
  if(mixture(id))return [[1,0],[0,1],[0,0]];
  const h=Math.abs(hold);
  if(id==='3B'){
    const a=1-h;
    return [[1,a],[a,1],[-a,1],[-1,a],[-1,-a],[-a,-1],[a,-1],[1,-a]];
  }
  if(r===1||h>=1){
    const a=r===1?1:Math.max(0,(r-h)/(r-1));
    return [[a,a],[-a,a],[-a,-a],[a,-a]];
  }
  const d=r-(r-1)*h;
  return [[d,h],[1,1],[h,d],[-h,d],[-1,1],[-d,h],[-d,-h],[-1,-1],[-h,-d],[h,-d],[1,-1],[d,-h]];
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const fixed=(v,n=1)=>v.toFixed(n);
const xy=p=>fixed(p[0])+','+fixed(p[1]);
const text=(x,y,v,align='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+align+'">'+esc(v)+'</text>';
const line=(a,b)=>'M'+xy(a)+'L'+xy(b);
const svg=(label,body,h=372)=>'<svg viewBox="0 0 404 '+h+'" role="img" aria-label="'+esc(label)+'">'+body+'</svg>';
const axis=p=>'<path d="'+p+'" stroke="var(--line)" stroke-width="1" fill="none"/>';
const spiral=(p,q,a)=>p.map((x,i)=>x+(q[i]-x)*a);
const actual=(factor,v)=>factor.levels[1]+v*(factor.levels[2]-factor.levels[0])/2;

function coordinates(s){
  const {mix,r,k,x}=s, i=(k+1)%3,j=(k+2)%3;
  if(mix)return {
    project:([a,b])=>[377-350*(b+a/2),331-175*sq3*a],
    decode:([u,v])=>[(331-v)/(175*sq3),(377-u)/350-(331-v)/(350*sq3)],
    settings:([a,b])=>[a,b,1-a-b], pair:x=>x.slice(0,2)
  };
  return {
    project:([a,b])=>[223+a*145/r,166-b*145/r],
    decode:([u,v])=>[(u-223)*r/145,(166-v)*r/145],
    settings:([a,b])=>{const t=[...x];t[i]=a;t[j]=b;return t;},
    pair:p=>[p[i],p[j]]
  };
}
function grid(s,coords) {
  const {mix,k,m,r}=s;
  if(mix){
    const vertices=[[1,0],[0,1],[0,0]];
    const outside='M'+vertices.map(coords.project).map(xy).join('L')+'Z';
    return axis(outside)+text(202,18,'A 100%')+text(26,355,'B 100%','start')+text(378,355,'C 100%','end');
  }
  const i=(k+1)%3, j=(k+2)%3;
  const setting=(q,v)=>fmt(actual(m.factors[q],v),2);
  let html='';
  for(const v of [-r,-r/2,0,r/2,r]){
    const [x,y]=coords.project([v,v]);
    html+=axis(line([x,21],[x,311])+line([78,y],[368,y]));
    html+=text(x,332,setting(i,v))+text(70,y+4,setting(j,v),'end');
  }
  const name=q=>code(q)+' · '+m.factors[q].name+' ('+m.factors[q].unit+')';
  return html+text(223,359,name(i))+'<g transform="translate(17,166) rotate(-90)">'+text(0,0,name(j))+'</g>';
}
// Join adjacent contour segments before stroking, so the dashed limit
// has a continuous pattern across the individual mesh triangles.
function connectSegments(segments) {
  const lookup=new Map();
  for(const edge of segments)for(const v of edge){
    if(!lookup.has(v))lookup.set(v,new Set());
    lookup.get(v).add(edge);
  }
  let d='';
  function trace(v) {
    const options=lookup.get(v);
    if(!options.size)return;
    d+='M'+v;
    while(lookup.get(v).size){
      const edge=lookup.get(v).values().next().value;
      edge.forEach(p=>lookup.get(p).delete(edge));
      v=edge[edge[0]===v?1:0];d+='L'+v;
    }
  }
  for(const [v,options] of lookup)if(options.size===1)trace(v);
  for(const v of lookup.keys())trace(v);
  return d;
}
function contour(s,coords){
  // Split a convex slice into a fan. Subdivide each triangle onto a barycentric grid,
  // interpolate contour crossings along mesh edges and group polygons by colour.
  const {id,r,mix,k,x,fits,goal,which,rows}=s;
  const polygon=sectionVertices(id,r,x[k]);
  const origin=mix?[1/3,1/3]:[0,0];
  const n=mix?19:12,triangles=[];
  let min=Infinity,max=-Infinity;
  function node(p){
    const u=coords.settings(p);
    const v=fits.map(f=>f.predict(u).mean);
    min=Math.min(min,v[which]);max=Math.max(max,v[which]);
    return {point:coords.project(p),v};
  }
  polygon.forEach((a,t)=>{
    const b=polygon[(t+1)%polygon.length];
    if(Math.abs((a[0]-origin[0])*(b[1]-origin[1])-(b[0]-origin[0])*(a[1]-origin[1]))<1e-10)return;
    const g=seq(n+1,i=>seq(n+1-i,j=>node(origin.map((v,d)=>v+((a[d]-v)*i+(b[d]-v)*j)/n))));
    for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){
      triangles.push([g[i][j],g[i+1][j],g[i][j+1]]);
      if(i+j<n-1)triangles.push([g[i+1][j],g[i][j+1],g[i+1][j+1]]);
    }
  });
  if(!triangles.length){
    min=max=fits[which].predict(x).mean;
  }
  const colors=['#273f69','#235471','#206875','#207872','#308d75','#51a271','#79b06a','#9dbf68','#c7d074','#f6da82'];
  const bands=colors.map(()=>''),iso=seq(5,i=>min+(max-min)*(i+1)/6);
  const edges=['','',''],limitSegments=[];
  function contourEdge(tri,dim,target,index){
    let first;
    for(let j=0;j<3;j++){
      const p=tri[j],q=tri[(j+1)%3],a=p.v[dim],b=q.v[dim];
      if((a<target)===(b<target))continue;
      const crossing=spiral(p.point,q.point,(target-a)/(b-a));
      if(first&&index===1)limitSegments.push([xy(first),xy(crossing)]);
      else if(first) edges[index]+=line(first,crossing);
      else first=crossing;
    }
  }
  for(const tri of triangles){
    const val=tri.reduce((a,b)=>a+b.v[which],0)/3;
    const band=Math.max(0,Math.min(colors.length-1,Math.floor((val-min)/(max-min||1)*colors.length)));
    bands[band]+='M'+tri.map(v=>xy(v.point)).join('L')+'Z';
    for(const target of iso)contourEdge(tri,which,target,2);
    contourEdge(tri,0,goal[0],0);
    contourEdge(tri,1,goal[1],1);
  }
  edges[1]=connectSegments(limitSegments);
  let html=grid(s,coords);
  html+=bands.map((d,i)=>'<path d="'+d+'" stroke="'+colors[i]+'" stroke-width=".8" fill="'+colors[i]+'"/>').join('');
  html+='<g fill="none" stroke-linejoin="round"><path d="'+edges[2]+'" stroke="#152129" stroke-width="1" opacity=".58"/>'+
    '<path d="'+edges[0]+'" stroke="#5e2d24" stroke-width="4"/>'+
    '<path d="'+edges[0]+'" stroke="#fa7e61" stroke-width="2.8"/>'+
    '<path d="'+edges[1]+'" stroke="#20262d" stroke-width="3.6"/>'+
    '<path d="'+edges[1]+'" stroke="#fff" stroke-width="2.4" stroke-dasharray="6 3"/></g>';
  const seen=new Set();
  for(const row of rows){
    if(!mix&&Math.abs(row.x[k]-x[k])>eps)continue;
    const pos=coords.project(coords.pair(row.x));
    if(seen.has(xy(pos)))continue;
    seen.add(xy(pos));
    html+='<circle cx="'+pos[0]+'" cy="'+pos[1]+'" r="3.9" fill="#182130" stroke="white" stroke-width="1.35"/>';
  }
  if(mix&&id==='4C')html+=text(202,133,'Out of bounds');
  html+='<g data-ds-point><circle r="7.5" fill="none" stroke="#13181b" stroke-width="5"/><circle r="7.5" fill="none" stroke="#fff" stroke-width="2.5"/><circle r="2" fill="#fff"/></g>';
  return svg('Fitted '+s.labels[which]+' with target boundaries',html)+
    '<div class="ds-scale"><div></div><span>'+[min,(min+max)/2,max].map(v=>'<b>'+fmt(v,2)+'</b>').join('')+'</span></div>';
}

function profiles(s,coords){
  const {k,x,m,id,r,which,fits}=s;
  const i=(k+1)%3,j=(k+2)%3;
  const poly=sectionVertices(id,r,x[k]);
  const limit=Math.max(...poly.map(v=>v[0]));
  if(limit<.01)return '<p class="ds-note">Move off the axial tip to compare curves.</p>';
  const levels=[-.8*limit,0,.8*limit];
  const curves=levels.map(v=>seq(81,n=>[-limit+2*limit*n/80,v]).map(coords.settings).filter(u=>valid(id,u,r)).map(u=>[u[i],fits[which].predict(u).mean]));
  const all=curves.flat().map(a=>a[1]),lo=Math.min(...all),hi=Math.max(...all);
  const X=z=>218+z*146/limit,Y=z=>163-137*(z-lo)/(hi-lo||1);
  const format=(q,z)=>fmt(actual(m.factors[q],z),2);
  const colors=['var(--aqua)','var(--accent)','var(--ink)'];
  let html='';
  for(let n=0;n<4;n++){
    const v=lo+(hi-lo)*n/3;
    html+=axis(line([72,Y(v)],[364,Y(v)]))+text(63,Y(v)+4,fmt(v,2),'end');
  }
  for(const v of [-limit,0,limit])html+=text(X(v),187,format(i,v));
  html+=text(218,214,m.factors[i].name+' ('+m.factors[i].unit+')');
  curves.forEach((arr,n)=>{
    if(arr.length)html+='<polyline fill="none" stroke="'+colors[n]+'" stroke-width="2.6" stroke-dasharray="'+['none','7 3','3 4'][n]+'" points="'+arr.map(([a,b])=>xy([X(a),Y(b)])).join(' ')+'"/>';
  });
  return svg('Fitted interaction curves for '+s.labels[which],html,225)+
    '<div class="ds-legend">'+levels.map((v,n)=>'<span style="color:'+colors[n]+'">'+['━','– –','···'][n]+' '+code(j)+' = '+format(j,v)+'</span>').join('')+'</div>'+
    '<p class="ds-note">Vertical axis · '+esc(s.labels[which])+'. Compare slopes at different '+esc(m.factors[j].name)+' levels. Each curve stops at the boundary of the design.</p>';
}

// Coarse grid plus local mesh refinement. Use constrained fitted means only,
// keeping off-grid points outside the hull out of the candidate pool.
// Equal-weight composite of two linear desirabilities on the fitted means.
export function desirability(values,limits,ideals){
 const each=values.map((v,i)=>Math.max(0,Math.min(1,(v-limits[i])/(ideals[i]-limits[i]))))
 return {each,total:Math.sqrt(each[0]*each[1])}
}
function optimize(s){
  const {mix,r,goal,id,fits}=s;
  let best=null,bestValue=Infinity,shortfall=Infinity;
  function test(x) {
    if(!valid(id,x,r))return;
    const q=fits[0].predict(x).mean,price=fits[1].predict(x).mean;
    if(!Number.isFinite(q)||!Number.isFinite(price))return;
    const loss=Math.max(0,(goal[0]-q)/goal[0])+Math.max(0,(price-goal[1])/goal[1]);
    if(s.ideals){
      const penalty=1-desirability([q,price],goal,s.ideals).total
      if(penalty<shortfall){best=x;shortfall=penalty}
      return
    }
    if(loss<shortfall||(loss===shortfall&&price<bestValue)){best=x;shortfall=loss;bestValue=price;}
  }
  test(s.x);
  for(const row of s.rows)test(row.x);
  if(mix){
    for(let i=0;i<=100;i++)for(let j=0;j<=100-i;j++)test([i/100,j/100,(100-i-j)/100]);
  }else{
    for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++)for(let k=-9;k<=9;k++)test([r*i/9,r*j/9,r*k/9]);
  }
  for(let h=mix?.005:r/18;h>=.0001;h/=2){
    const base=best;
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
      if(mix)test([base[0]+h*i,base[1]+h*j,base[2]-h*(i+j)]);
      else for(let k=-2;k<=2;k++)test([base[0]+h*i,base[1]+h*j,base[2]+h*k]);
    }
  }
  return {best,shortfall};
}

export function renderSurface(container,mission,rows,fit,fit2,onSelect){
  const m=mission,id=m.id,mix=mixture(id),r=radius(id,rows),f=m.factors;
  const labels=[m.response+(m.unit?' · '+m.unit:''),m.response2+(m.unit2?' · '+m.unit2:'')];
  const s={m,id,mix,r,rows,labels,goal:mix?[94,4]:[525,530],fits:[fit,fit2],x:mix?[1/3,1/3,1/3]:[0,0,0],which:0,k:2};
  const root=document.createElement('div'); root.className='doe-surfaces';container.replaceChildren(root);
  if(s.fits.some(g=>!g?.terms?.length)) {
    root.textContent='Both responses need a valid model. '+s.fits.filter(g=>!g?.terms?.length).flatMap(g=>g?.notes||[]).join(' ');return;
  }
  const unit=i=>mix?'%':f[i].unit;
  const val=(i,x)=>mix?100*x:actual(f[i],x);
  const lo=i=>mix?(id==='4C'?15:0):val(i,-r);
  const hi=i=>mix?(id==='4C'?55:100):val(i,r);
  root.innerHTML='<div class="ds-controls">'+labels.map((l,k)=>'<button type="button" data-ds-fit="'+k+'">'+esc(l)+'</button>').join('')+'</div>'+
    '<div class="ds-layout"><div class="ds-panel"><b class="ds-label">'+(mix?'Mixture contour':'Response contour')+'</b>'+
    (mix?'':'<label class="ds-select">Hold at selected value<select>'+f.map((a,i)=>'<option value="'+i+'" '+(i===2?'selected':'')+'>'+code(i)+' · '+esc(a.name)+'</option>').join('')+'</select></label>')+
    '<div class="ds-map"></div><div class="ds-legend"><b>≥ '+s.goal[0]+' '+esc(m.unit)+'</b><b>≤ '+s.goal[1]+' '+esc(m.unit2)+'</b></div>'+
    '<p class="ds-note">Select a position on the map or set values manually. Dots mark tested settings on this slice. The ring marks your candidate. Lines show fitted target boundaries if they cross this slice.</p>'+
    '<p class="ds-note">'+(mix?'Read the triangle towards each pure component. The blends total 100%. '+(id==='4C'?'The coloured hexagon limits each component to 15–55%.':''):
      'Contour colours and interaction curves use the selected response. Untested regions beyond the design hull are excluded.')+'</p></div>'+
    '<div class="ds-panel"><b class="ds-label">Two-response optimizer</b>'+
    '<p class="ds-note">Minimize '+esc(m.response2)+' subject to both targets. '+(mix?'Changing a component adjusts a second component to balance the blend.':'Review settings in engineering units.')+'</p>'+
    f.map((a,i)=>'<div class="ds-entry"><label>'+code(i)+' · '+esc(a.name)+' '+esc(unit(i))+'</label>'+
      '<input type="number" min="'+lo(i)+'" max="'+hi(i)+'" step="any" aria-label="'+esc(a.name)+' '+esc(unit(i))+'">'+
      '<input type="range" min="'+lo(i)+'" max="'+hi(i)+'" step="any" aria-label="Adjust '+esc(a.name)+'"></div>').join('')+
    '<div class="ds-values" aria-live="polite"></div>'+
    '<label class="field">Extra margin above the minimum '+esc(m.response)+' ('+esc(m.unit)+')<input class="ds-margin" type="number" min="0" step="any" value="0"></label>'+
    '<button type="button" class="ds-search">Search for a feasible minimum</button>'+
    '<div class="ds-status" role="status"></div>'+
    (m.desirability?'<div class="ds-desire"><b>Composite desirability</b><p class="ds-note">Each score rises linearly from 0 at its specification limit to 1 at your preferred value. D is their geometric mean. This separate search uses the original limits.</p>'+
      labels.map((v,i)=>'<label>Preferred '+esc(v)+'<input type="number" data-ideal="'+i+'" step="any" value="'+(mix?[96,3.5]:[540,500])[i]+'"></label>').join('')+
      '<div class="ds-score"></div><button type="button" class="ds-max">Maximize desirability</button></div>':'')+
    '<button class="main ds-go" type="button">Use these settings</button>'+
    '<p class="ds-note">Approximate grid search with local refinement. Targets use fitted means. Each 95% prediction interval covers the mean of '+(m.confirmN||3)+' fresh trials under model assumptions. It excludes selection uncertainty. Confirm independently.</p></div></div>'+
    (mix?'':'<div class="ds-panel ds-profile"><b class="ds-label">Fitted interaction</b><div></div></div>')+
    '<div class="ds-report"></div>';
  const select=q=>root.querySelector(q),map=select('.ds-map'),status=select('.ds-status'),go=select('.ds-go');
  const inputs=[...root.querySelectorAll('.ds-entry')];
  const buttons=[...root.querySelectorAll('[data-ds-fit]')];
  let coords,frame;
  function ideals(){
    const a=[...root.querySelectorAll('[data-ideal]')].map(el=>el.valueAsNumber)
    return a.every(Number.isFinite)&&a[0]>s.goal[0]&&a[1]<s.goal[1]?a:null
  }
  if(m.desirability){
    root.querySelectorAll('[data-ideal]').forEach(el=>el.oninput=display)
    select('.ds-max').onclick=()=>{
      const targets=ideals()
      if(!targets)return
      const {best,shortfall}=optimize({...s,ideals:targets})
      apply(best,shortfall>=1?'No positive composite score found.':'Highest composite score found in the supported search.')
    }
  }
  function display(){
    inputs.forEach((el,i)=>{
      const v=val(i,s.x[i]);
      el.querySelector('[type=number]').value=fmt(v,5);
      el.querySelector('[type=range]').value=String(v);
    });
    const q=s.fits.map(g=>g.predict(s.x,m.confirmN||3));
    const ok=q.map((p,i)=>!p.extrapolation&&(i?p.mean<=s.goal[i]+eps:p.mean>=s.goal[i]-eps));
    select('.ds-values').innerHTML=q.map(({mean,lo,hi},i)=>'<div class="ds-readout'+(ok[i]?'':' ds-fail')+'">'+esc(labels[i])+' · '+(ok[i]?'meets':'misses')+' '+(i?'≤ ':'≥ ')+s.goal[i]+
      '<strong>'+fmt(mean,4)+'</strong><small>'+(Number.isFinite(lo)&&Number.isFinite(hi)?'95% PI ['+fmt(lo,3)+', '+fmt(hi,3)+']':mix&&i===1&&!fit2.sse?'Calculated blend price':'Interval unavailable')+'</small></div>').join('');
    if(m.desirability){
      const targets=ideals(),score=targets&&desirability(q.map(v=>v.mean),s.goal,targets)
      select('.ds-max').disabled=!targets
      select('.ds-score').innerHTML=score?'<p>d₁ '+fmt(score.each[0])+' · d₂ '+fmt(score.each[1])+' · <b>D '+fmt(score.total)+'</b></p><progress aria-label="Composite desirability" max="1" value="'+score.total+'"></progress>':'Choose a higher first target and a lower second target than the limits.'
    }
    const pt=select('[data-ds-point]');
    if(pt)pt.setAttribute('transform','translate('+xy(coords.project(coords.pair(s.x)))+')');
  }
  function draw(){
    coords=coordinates(s);map.innerHTML=contour(s,coords);
    if(!mix)select('.ds-profile div').innerHTML=profiles(s,coords);
    display();
  }
  function apply(candidate,msg=''){
    if(!valid(id,candidate,r)){
      status.textContent='Outside the experimental region. Previous settings retained.';
      display();return;
    }
    status.textContent=msg;
    const moved=!mix&&candidate[s.k]!==s.x[s.k];
    s.x=candidate;
    if(moved){
      cancelAnimationFrame(frame);frame=requestAnimationFrame(draw);
    }
    display();
  }
  function setValue(i,n){
    if(!Number.isFinite(n)||n<lo(i)-eps||n>hi(i)+eps){status.textContent='Use a setting between '+fmt(lo(i))+' and '+fmt(hi(i))+'.';display();return;}
    const a=s.x.slice();
    if(mix){
      const j=i===2?1:2,k=3-i-j;
      a[i]=n/100;a[j]=Math.max(lo(j)/100,Math.min(hi(j)/100,1-a[i]-a[k]));a[k]=1-a[i]-a[j];
    } else a[i]=(n-f[i].levels[1])*2/(f[i].levels[2]-f[i].levels[0]);
    apply(a);
  }
  inputs.forEach((el,i)=>{
    el.querySelector('[type=number]').onchange=e=>setValue(i,e.target.valueAsNumber);
    el.querySelector('[type=range]').oninput=e=>setValue(i,e.target.valueAsNumber);
  });
  function switchFit(i){
    s.which=i;buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
    draw();
    renderAnalysis(select('.ds-report'),i?{...m,response:m.response2,unit:m.unit2}:m,i?rows.map(r=>({...r,y:r.y2})):rows,s.fits[i]);
  }
  buttons.forEach((b,i)=>b.onclick=()=>switchFit(i));
  if(!mix)select('select').onchange=e=>{s.k=+e.target.value;draw();};
  select('.ds-search').onclick=()=>{
    const margin=select('.ds-margin').valueAsNumber;
    if(!Number.isFinite(margin)||margin<0){select('.ds-status').textContent='Use a nonnegative margin.';return}
    const {best,shortfall}=optimize({...s,goal:[s.goal[0]+margin,s.goal[1]]});
    apply(best,shortfall>eps?'No feasible point found with this margin. Showing the smallest proportional target shortfall in this search.':'Lowest fitted cost or energy found with this margin. Check interval width before confirming.');
  };
  map.onclick=e=>{
    const target=map.querySelector('svg');
    if(!target.contains(e.target))return;
    const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(target.getScreenCTM().inverse());
    apply(coords.settings(coords.decode([pt.x,pt.y])));
  };
  go.onclick=()=>onSelect(s.x.slice());
  switchFit(0);
}

// Reference for scoring a feasible operating point. Same grid and refinement as the interactive search.
export function objectiveMinimum(id,rows,fit,fit2){
 const mix=mixture(id),goal=mix?[94,4]:[525,530]
 const {best,shortfall}=optimize({id,mix,goal,r:radius(id,rows),fits:[fit,fit2],rows,x:rows[0].x})
 return shortfall<1e-7?fit2.predict(best).mean:null
}
