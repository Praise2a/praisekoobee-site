// Taguchi reports. The fitted model uses one summary per complete outer cycle.
const num=Number.isFinite;
const fmt=(v,n=3)=>num(v)?String(+v.toFixed(n)):'—';
const esc=str=>String(str??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const letter=i=>'ABC'[i];
const coded=v=>['−','0','+'][v+1];
const code=x=>x.map(coded).join(' ');
const setting=(m,x)=>x.map((v,i)=>letter(i)+' '+m.factors[i].levels[1+v]+' '+m.factors[i].unit).join(' · ');
const panel=(title,body)=>'<section class="dr-plate"><h4 class="dr-title">'+esc(title)+'</h4>'+body+'</section>';
const hint=body=>'<p class="dr-hint">'+esc(body)+'</p>';
const note=body=>'<div class="dr-note">'+esc(body)+'</div>';
const pair=(a,b)=>'<div class="dr-pairs">'+a+b+'</div>';
const select=(label,options,i)=>'<label>'+esc(label)+'<select>'+options.map((v,k)=>'<option value="'+k+'"'+(k===i?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>';
const table=(title,headers,rows)=>'<div class="dr-scroll" tabindex="0" role="region" aria-label="'+esc(title)+'"><table aria-label="'+esc(title)+'"><thead><tr>'+
  headers.map(v=>'<th scope="col">'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+
  rows.map(r=>'<tr>'+r.map((val,i)=>i?'<td>'+esc(val)+'</td>':'<th scope="row">'+esc(val)+'</th>').join('')+'</tr>').join('')+'</tbody></table></div>';
const text=(x,y,v,align='middle',cls='')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" class="'+cls+'">'+esc(v)+'</text>';
const line=(x,y,u,v,cls='dr-grid')=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" class="'+cls+'"/>';
const path=(points,cls='rb-path')=>'<polyline fill="none" class="'+cls+'" points="'+points.map(p=>p.join(',')).join(' ')+'"/>';
const dot=(x,y,title,r=4,cls='dr-datum')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" class="'+cls+'"><title>'+esc(title)+'</title></circle>';
const svg=(label,data)=>'<svg viewBox="0 0 376 225" role="img" aria-label="'+esc(label)+'">'+data+'</svg>';

function scale(values,ref){
  const a=values.filter(num);
  if(num(ref))a.push(ref);
  const min=Math.min(...a),max=Math.max(...a),pad=(max-min)*.14||Math.abs(max)*.01||1;
  const y=v=>174-156*(v-min+pad)/(max-min+2*pad);
  let grid='';
  const dec=Math.min(5,Math.max(1,Math.ceil(-Math.log10(pad))));
  for(let i=0;i<5;i++){
    const v=min-pad+(max-min+2*pad)*i/4;
    grid+=line(62,y(v),364,y(v))+text(55,y(v)+4,fmt(v,dec),'end');
  }
  if(num(ref))grid+=line(62,y(ref),364,y(ref),'dr-ref');
  return {y,grid};
}

function effectPanel(ctx,key,title){
  const {fit,m}=ctx;
  const sn=key==='sn',effects=fit.effects;
  const columns=effects.map(effect=>effect.levels.map(t=>t[key]));
  const complete=columns.flat().every(num);
  const deltas=columns.map(c=>c.every(num)?Math.max(...c)-Math.min(...c):null);
  const ranks=deltas.map(v=>complete?1+deltas.filter(a=>a>v+1e-10).length:'—');
  const {y,grid}=scale(columns.flat(),sn?null:m.target);
  let body=grid;
  if(complete)columns.forEach((c,i)=>{
    const points=c.map((v,j)=>[78+i*102+j*33,y(v)]);
    if(i)body+=line(points[0][0]-18,18,points[0][0]-18,174);
    body+=path(points);
    points.forEach(([x,u],j)=>{
      const str=m.factors[i].name+' '+m.factors[i].levels[j]+' · '+fmt(c[j],4);
      body+=text(x,192,coded(j-1));
      body+=dot(x,u,str,4.8,sn&&c[j]===Math.max(...c)?'rb-peak':'dr-datum');
    });
    body+=text(points[1][0],215,letter(i),'middle','dr-data');
  });
  const rows=columns.map((c,i)=>[letter(i),...c.map(v=>fmt(v)),fmt(deltas[i]),ranks[i]]);
  return panel(title,
    (complete?svg(title,body):hint('An incomplete S/N column prevents this comparison.'))+
    table(title,['Factor','Low','Mid','High','Δ','Rank'],rows)+
    hint(sn?'Gold dots mark the best observed level average for each control. Rank 1 has the largest change across levels.':'The dashed line marks the target. A useful adjustment control changes this response while keeping S/N nearly constant.'));
}

function candidates(ctx){
  const {fit,m}=ctx;
  const opts=[];
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
    const x=[i,j,k],p=fit.predict(x,3),gap=Math.abs(p.mean-m.target);
    if(num(p.sn)&&num(p.mean))opts.push({x,...p,gap,ok:gap<=m.tolerance+1e-10});
  }
  opts.sort((a,b)=>b.sn-a.sn || a.gap-b.gap);
  if(!opts.length)return {};
  const peak=opts[0],best=opts.find(a=>a.ok);
  const changed=t=>peak.x.map((v,i)=>t.x[i]===v?'':letter(i)).join('');
  const single=opts.find(t=>t.ok&&changed(t).length===1);
  const closest=opts.slice().sort((a,b)=>a.gap-b.gap||b.sn-a.sn)[0];
  return {peak,best,closest,single,changed};
}

function advise(ctx){
  const {m,fit,metric,unit}=ctx,{peak,best,single,closest,changed}=candidates(ctx);
  if(!peak)return note('No finite S/N prediction. Review the cycle summaries and investigate zero variation or zero signal.');
  const proposal=best||closest;
  const desc=t=>setting(m,t.x)+' · '+fmt(t.sn,2)+' dB · '+metric.toLowerCase()+' '+fmt(t.mean,4)+' '+unit+'.';
  const first='The highest predicted S/N across the 27 control combinations is at '+desc(peak);
  let action='';
  if(!best)action='No combination meets the fitted target. The closest setting is '+desc(closest)+' Review the control range before release.';
  else if(best===peak)action='The peak already meets the fitted target. Retain these levels and check the response on fresh stock.';
  else {
    const deltas=changed(best).split('').map(c=>{
      const i='ABC'.indexOf(c),f=m.factors[i];
      return f.name+' to '+f.levels[best.x[i]+1]+' '+f.unit;
    });
    action='Adjust '+deltas.join(' and ')+' for the highest S/N within tolerance. The predicted trade-off is '+fmt(peak.sn-best.sn,3)+' dB. ';
    if(changed(best).length>1)action+=single?'The strongest option that moves just one control is '+desc(single):'A single control change cannot reach the target from this peak.';
  }
  const tested=fit.groups.some(g=>g.x.every((v,i)=>v===proposal.x[i]));
  const controls=m.factors.map((f,i)=>select(letter(i)+' · '+f.name,f.levels.map(v=>v+' '+f.unit),proposal.x[i]+1)).join('');
  return pair(
    panel('1 · Maximize S/N',hint(first)+hint('Compare all three S/N profiles. Each plotted point averages three complete outer cycles. The fitted model combines those main effects.')),
    panel('2 · Target the '+metric.toLowerCase(),hint(action)+hint(tested?'The proposed setting appears in the L9. Its fitted response can differ from the observed trial.':'The L9 did not test the proposed combination. Use independent noise cycles to check for missed interactions.'))
  )+
  panel('Compare settings at a target of '+m.target+' ± '+m.tolerance+' '+unit,
    '<div class="dr-tools rb-controls">'+controls+'</div><div class="rb-prediction" aria-live="polite"></div>'+
    hint('Each interval estimates the range for the average of three new cycles. Choosing the best of 27 settings adds uncertainty beyond this interval.'));
}

function trialPlot(ctx,g,rows){
  const {m,dynamic}=ctx;
  const values=rows.map(r=>r.y);
  const targets=dynamic?[20*m.target,40*m.target,20*g.slope,40*g.slope]:[m.target,g.mean];
  const {y,grid}=scale(values.concat(targets)),X=i=>dynamic?78+(i-20)*13.5:72+i*40;
  let body=grid;
  if(dynamic){
    body+=line(X(20),y(20*m.target),X(40),y(40*m.target),'dr-ref');
    for(let j=0;j<8;j++){
      const group=rows.slice(3*j,3*j+3);
      body+=path(group.map(r=>[X(r.signal),y(r.y)]),'rb-trace');
    }
    body+=path([[X(20),y(20*g.slope)],[X(40),y(40*g.slope)]]);
    for(const v of [20,30,40])body+=text(X(v),193,v);
    body+=text(213,217,'Line speed · m/min');
  }else{
    body+=line(62,y(m.target),364,y(m.target),'dr-ref')+path([[62,y(g.mean)],[364,y(g.mean)]]);
    for(let i=0;i<8;i++)body+=text(X(i),193,i+1);
    body+=text(213,217,'Noise challenge');
  }
  rows.forEach((r,i)=>{
    body+=dot(X(dynamic?r.signal:i),y(r.y),code(r.noise)+' · '+fmt(r.y),dynamic?3.2:4.8);
  });
  const label=m.response+' · '+m.unit;
  return panel(label,svg(label,body)+hint(dynamic?'Each thin line follows one noise combination. The solid line fits the slope through zero. The dashed line is the target. Check for a systematic bend or offset.':'The solid line is the cycle mean. The dashed line marks the target. Look for repeated shifts when the same noise factor changes.'));
}

function noisePlot(ctx,g,rows){
  const {dynamic}=ctx;
  const res=r=>r.y-(dynamic?r.signal*g.slope:g.mean);
  const limit=Math.max(...rows.map(r=>Math.abs(res(r))))||1;
  const cells=dynamic?3:1,offset=i=>dynamic?124+95*i:211;
  let body=text(74,18,'Noise');
  seq(cells,k=>{
    body+=text(offset(k),18,dynamic?[20,30,40][k]:'Mean deviation');
  });
  for(let j=0;j<8;j++){
    const rr=rows.slice(cells*j,cells*(j+1)),top=29+24*j;
    body+=text(8,top+14,j+1,'start')+text(74,top+14,code(rr[0].noise),'end','dr-data');
    rr.forEach((r,k)=>{
      const v=res(r),color=v<0?'var(--aqua)':'var(--accent)',x=offset(k);
      body+='<rect x="'+(x-(dynamic?45:126))+'" y="'+top+'" width="'+(dynamic?90:252)+'" height="21" rx="3" fill="'+color+'" opacity="'+(.06+.29*Math.abs(v)/limit)+'"/>';
      body+=text(x,top+14,(v>0?'+':'')+fmt(v,3),'middle','dr-data');
    });
  }
  const label=dynamic?'Deviation from fitted line':'Deviation from cycle mean';
  return panel(label,svg(label,body)+hint('Noise signs run left to right from coil thickness to ambient temperature to operator. Minus denotes the low level and plus the high level. Colour intensity shows the absolute deviation within this cycle.'));
}

function inspect(ctx,i){
  const g=ctx.fit.groups[i];
  const sample=ctx.rows.filter(r=>r.x.every((v,j)=>v===g.x[j]))
    .sort((a,b)=>a.noise[0]-b.noise[0]||a.noise[1]-b.noise[1]||a.noise[2]-b.noise[2]||a.signal-b.signal);
  return pair(trialPlot(ctx,g,sample),noisePlot(ctx,g,sample));
}

function cycles(ctx){
  const {fit,dynamic,metric}=ctx;
  const data=fit.groups.map((g,i)=>[
    i+1,code(g.x),fmt(g.mean),...(dynamic?[fmt(g.slope,4),fmt(Math.sqrt(g.mse))]:[fmt(g.sd)]),fmt(g.sn,3),fmt(g[dynamic?'slope':'mean']-fit.predict(g.x).mean,4)
  ]);
  return panel('Observed L9 summaries',table('Observed cycle summaries',['Cycle','A B C','Mean',...(dynamic?['Slope','RMSE']:['SD']),'S/N (dB)',metric+' residual'],data)+
    hint('Residual is observed '+metric.toLowerCase()+' minus its fitted value from the additive control model. A large residual can signal a missed interaction. Two residual degrees of freedom provide limited evidence.'));
}

export function renderRobust(el,m,rows,fit){
  const dynamic=m.id==='5B';
  const ctx={m,rows,fit,dynamic,metric:dynamic?'Slope':'Mean',unit:dynamic?'mL/m':m.unit};
  const root=document.createElement('div');
  root.className='doe-report rb-report';
  el.replaceChildren(root);
  if(fit?.groups?.length!==9){root.textContent=fit?.notes?.join(' ')||'Complete all nine outer cycles.';return;}
  const keys=m.factors.map((f,i)=>'<span><b>'+letter(i)+'</b>'+esc(f.name)+' · '+esc(f.levels.join(' / '))+' '+esc(f.unit)+'</span>').join('');
  const options=fit.groups.map((g,i)=>(i+1)+' · '+code(g.x)+' · '+fmt(g.sn,2)+' dB');
  const defaultIndex=fit.groups.reduce((k,t,i)=>(t.sn??-Infinity)>(fit.groups[k].sn??-Infinity)?i:k,0);
  const plotTitle=ctx.metric+' · '+ctx.unit;
  root.innerHTML='<div class="dr-kicker">'+rows.length+' observations · 9 control settings · 8 noise combinations'+(dynamic?' · 3 signals':'')+'</div>'+
    '<div class="dr-panels"><div class="dr-key">'+keys+'</div>'+
    pair(effectPanel(ctx,'sn','Signal-to-noise ratio · dB'),effectPanel(ctx,dynamic?'slope':'mean',plotTitle))+
    advise(ctx)+
    '<div class="dr-tools rb-inspect">'+select('Inspect a tested L9 cycle',options,defaultIndex)+'</div>'+
    '<div class="rb-detail"></div>'+cycles(ctx)+
    panel('Calculation and assumptions',fit.notes.map(hint).join('')+
      hint('S/N uses the measured response units throughout. Compare dB values only within the same response definition and scale.'))+'</div>';
  const inspectSelect=root.querySelector('.rb-inspect select');
  function inspectCycle(){root.querySelector('.rb-detail').innerHTML=inspect(ctx,+inspectSelect.value);}
  inspectSelect.onchange=inspectCycle;inspectCycle();
  const controls=[...root.querySelectorAll('.rb-controls select')];
  if(!controls.length)return;
  function compare(){
    const x=controls.map(v=>+v.value-1),p=fit.predict(x,3);
    const status=Math.abs(p.mean-m.target)<=m.tolerance+1e-10?'within tolerance':'outside tolerance';
    const pi=num(p.lo)&&num(p.hi)?'95% PI ['+fmt(p.lo,4)+', '+fmt(p.hi,4)+']':'Prediction limits unavailable';
    const trial=fit.groups.findIndex(g=>g.x.every((v,j)=>v===x[j]));
    root.querySelector('.rb-prediction').innerHTML=note('Predicted S/N '+fmt(p.sn,3)+' dB · '+ctx.metric+' '+fmt(p.mean,4)+' '+ctx.unit+' · '+status+' · '+pi+' · '+(trial===-1?'Untested combination':'Tested in cycle '+(trial+1)));
  }
  controls.forEach(c=>c.onchange=compare);compare();
}
