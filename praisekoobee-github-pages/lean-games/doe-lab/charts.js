// Analysis uses the observations and fitted terms only. No process coefficients live here.
const finite = Number.isFinite;
const letter = i => String.fromCharCode(65 + i);
const mean = a => a.length ? a.reduce((s, v) => s + v, 0) / a.length : null;
const esc = value => String(value ?? '').replace(/[&<>"']/g,c =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = (v,n=3) => {
  if (!finite(v)) return '—';
  if (v && (Math.abs(v) < 10**-n || Math.abs(v) >= 1e5)) return v.toExponential(2);
  return String(+v.toFixed(n));
};
const pct = v => finite(v) ? (v*100).toFixed(1)+'%' : '—';
const sig = p => finite(p) && p < .05;
const pv = p => sig(p) ? '<span class="dr-p">'+(p < .001 ? '&lt;0.001' : p.toPrecision(3))+' *</span>' : finite(p) ? p.toFixed(3) : '—';
const unique = a => [...new Set(a)];
const coded = x => ({'-1':'−','0':'0','1':'+'}[x] ?? String(x));
const panel = (title,content) => '<div class="dr-plate"><h4 class="dr-title">'+esc(title)+'</h4>'+content+'</div>';
const hint = s => '<p class="dr-hint">'+esc(s)+'</p>';
const note = s => '<div class="dr-note">'+esc(s)+'</div>';
const pair = (a,b) => '<div class="dr-pairs">'+a+b+'</div>';
const disclosure = (title,content) => '<details class="dr-expanded"><summary>'+esc(title)+'</summary>'+content+'</details>';
function table(title, headers, rows) {
  const cell = (v,i) => i===0 ? '<th scope="row">'+v+'</th>' : '<td>'+v+'</td>';
  return '<div class="dr-scroll" tabindex="0" role="region" aria-label="'+esc(title)+'"><table aria-label="'+esc(title)+'"><thead><tr>'+
    headers.map(v=>'<th scope="col">'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+
    rows.map(r=>'<tr>'+r.map(cell).join('')+'</tr>').join('')+'</tbody></table></div>';
}
function select(label,options,selected) {
  return '<div class="dr-tools"><label>'+esc(label)+'<select>'+options.map((o,i)=>
    '<option value="'+i+'"'+(i===selected?' selected':'')+'>'+esc(o)+'</option>').join('')+'</select></label></div>';
}
// A compact SVG plotting layer. Coordinates are in pixels at the current chart width.
const txt = (x,y,s,align='middle',cls='') => '<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" class="'+cls+'">'+esc(s)+'</text>';
const line = (x1,y1,x2,y2,cls='dr-grid') => '<line class="'+cls+'" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"/>';
const svg = (name,w,h,body) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(name)+'">'+body+'</svg>';
const path = (points,stroke) => '<polyline fill="none" stroke="'+stroke+'" stroke-width="1.8" stroke-linejoin="round" points="'+points.map(a=>a.join(',')).join(' ')+'"/>';
const colors = ['var(--aqua)','var(--accent)','var(--ink)'];
function dot(x,y,i,title,r=4.5) {
  const props = ' fill="'+colors[i]+'" stroke="var(--base)" stroke-width="1.3"><title>'+esc(title)+'</title>';
  if (i===1) return '<rect x="'+(x-r)+'" y="'+(y-r)+'" width="'+(2*r)+'" height="'+(2*r)+'"'+props+'</rect>';
  if (i===2) return '<path d="M'+x+' '+(y-r-1)+'l'+(r+1)+' '+(2*r+1)+'h-'+(2*r+2)+'Z"'+props+'</path>';
  return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'"'+props+'</circle>';
}
function range(a) {
  const min=Math.min(...a),max=Math.max(...a),pad=(max-min)*.12||.1*Math.abs(min)||1;
  return [min-pad,max+pad];
}
function chart(name,w,series,opts={}) {
  const points=series.flatMap(s=>s.data).filter(p=>finite(p.y));
  if (!points.length) return hint('No observed values.');
  const [min,max]=opts.yr || range(points.map(p=>p.y));
  const [left,right]=opts.xr || range(points.map(p=>p.x));
  const h=opts.h || 240, l=58, r=w-18, t=16, b=h-50;
  const X=x=>l+(x-left)/(right-left)*(r-l), Y=y=>b-(y-min)/(max-min)*(b-t);
  let body='';
  for(let i=0;i<5;i++) {
    const y=min+(max-min)*i/4;
    body+=line(l,Y(y),r,Y(y))+txt(l-8,Y(y)+4,fmt(Math.abs(y)<1e-10*(max-min)?0:y,Math.abs(max-min)<.1?3:2),'end');
  }
  if(opts.zero && min<0 && max>0) body+=line(l,Y(0),r,Y(0),'dr-ref');
  if(opts.ref) body+=line(...opts.ref.flatMap(([x,y])=>[X(x),Y(y)]),'dr-ref');
  const ticks=opts.ticks || Array.from({length:w<360?3:5},(_,i)=>left+(right-left)*i/(w<360?2:4));
  for(const x of ticks) body+=txt(X(x),b+19,opts.tick?opts.tick(x):fmt(x,2));
  if(opts.xlabel) body+=txt((l+r)/2,h-5,opts.xlabel);
  for (const [i,s] of series.entries()) {
    if (s.connect) {
      for(let j=1;j<s.data.length;j++) {
        const a=s.data[j-1],d=s.data[j];
        if(finite(a.y)&&finite(d.y))body+=path([[X(a.x),Y(a.y)],[X(d.x),Y(d.y)]],colors[i]);
      }
    }
    for(const p of s.data) {
      if(!finite(p.y)) continue;
      const x=X(p.x),y=Y(p.y);
      body+=dot(x,y,i,p.title || fmt(p.y),opts.tiny?3.1:4.5);
      if (p.label) body+=txt(x,y-9,p.label,'middle','dr-data');
    }
  }
  return svg(name,w,h,body);
}
// Invert the standard normal CDF by bisection. Used only for display positions.
function normalScore(p) {
  let l=-7,r=7;
  for(let n=0;n<30;n++){
    const z=(l+r)/2, t=1/(1+.2316419*Math.abs(z));
    const tail=.39894228*Math.exp(-z*z/2)*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+1.330274429*t))));
    if((z<0?tail:1-tail)<p) l=z; else r=z;
  }
  return (l+r)/2;
}
function qq(w,entries,axisName,labels=false) {
  if(entries.length<3)return hint('At least three observations are needed.');
  const a=[...entries].sort((x,y)=>x.v-y.v);
  const xy=a.map(({v,id},i)=>({x:normalScore((i+.5)/a.length),y:v,title:id+' · '+fmt(v),label:labels&&a.length<17?id:''}));
  const q1=xy[Math.floor(a.length/4)], q3=xy[Math.floor(3*a.length/4)];
  const ref=[[q1.x,q1.y],[q3.x,q3.y]];
  return chart(axisName+' against expected normal quantiles',w,[{data:xy}],{ref,tiny:!labels,xlabel:'Expected normal quantile'});
}
const guide = (id,fold) => ({
  '1A':fold?'A mirrored fold separates main effects from two-factor interactions in a balanced design. Other interactions can still bias an individual interaction estimate.':
    'Plackett–Burman screening estimates main effects under a small-interaction assumption. A two-factor interaction can contribute to several main-effect estimates. Confirm promising effects in a follow-up design.',
  '1B':'The six linear terms are orthogonal to second-order terms in the complete design. A 13-run screen cannot estimate all 28 coefficients of a full quadratic. Check the included squares and treat inference in the presence of unmodelled curvature as exploratory.',
  '2A':'A centre point checks the overall departure from the factorial corner mean. A significant curvature term cannot identify which factor is curved. Add axial runs to estimate separate quadratic terms.',
  '2B':fold?'The complementary half breaks the original two-factor alias pairs. Compare the separate AB and CD estimates with the first fraction.':
    'Resolution IV · I = ABCD. The pairs AB = CD, AC = BD and AD = BC share columns. Each main effect shares a column with a three-factor interaction. Add the complementary half before attributing a paired effect to one cause.',
  '2C':'Temperature is set once per whole plot. Test its effect against between-plot variation. Subplot factors and their interactions use within-plot error. Repeated samples from one furnace setting cannot replace independent furnace resets.',
  '2D':'Supplier and die type are categories. Use the joint ANOVA test for each factor and interaction. Linear and quadratic contrasts encode categories and do not imply a numeric trend. Shifts are grouped by whole plot.'
})[id] || '';
function signName(x){return x>=0?' + ':' − ';}
function model(ctx){
  const {fit,terms,anova,id}=ctx;
  const contrast=id==='2D';
  const rows=terms.map(t=>[esc(t.name),fmt(t.b,4),fmt(t.se,4),fmt(t.t,3),fmt(t.df??fit.df),pv(t.p),esc(t.stratum||'')]);
  const showStratum=!!fit.wholeResiduals;
  if(!showStratum)rows.forEach(r=>r.pop());
  const eq=terms.filter(t=>finite(t.b)).map((t,i)=>(i===0?(t.b<0?'−':''):signName(t.b))+fmt(Math.abs(t.b),4)+(t.name==='Constant'?'':'·'+esc(t.name))).join('');
  const ar=anova.map(t=>[esc(t.name),fmt(t.df),fmt(t.ss,4),fmt(t.ms,4),fmt(t.f),pv(t.p),...(showStratum?[esc(t.stratum)]:[])]);
  return panel('Coded coefficients',table('Coefficient estimates', ['Term','Estimate','SE','t','df','p',...(showStratum?['Error stratum']:[])],rows)+
    hint('* p < 0.05, without multiplicity adjustment. A dash means unavailable or inapplicable. Estimates are rounded for display.')+
    (eq?'<div class="dr-code">ŷ = '+eq+'</div>':'')+
    hint(contrast?'A² and B² denote the contrast 3x² − 2 for level codes −1, 0, +1. Use category labels to recommend settings.':
      (id.startsWith('4')?'Substitute component fractions that sum to 1. ':'Substitute coded settings. ')+'Products represent interactions.'+(id==='2A'?' Curvature is 1 at the joint centre and 0 at a corner.':'')+
      (id==='2B'&&!ctx.fold?' Each paired coefficient multiplies a single shared column.':'')))+
    (ar.length?panel('Analysis of variance',table('ANOVA',['Source','df','SS','MS','F','p',...(showStratum?['Error stratum']:[])],ar)+
      hint('SS is variation attributed to a source. MS equals SS divided by its degrees of freedom. F compares that mean square with the appropriate error mean square.')):'')+
    (fit.notes||[]).map(note).join('');
}
function effects(ctx,plot){
  const {terms,id,anova}=ctx;
  // The categorical design uses joint term tests. Contrasts for a factor are not individual factors.
  const categorical=id==='2D';
  const treatment=terms.filter(t=>/^[A-K](?:[A-K²]|\/[A-K]{2})*$/.test(t.name)&&finite(t.b));
  const standardized=treatment.length && treatment.every(t=>finite(t.t));
  const metric=categorical?'f':standardized?'t':'b';
  const ranked=(categorical?anova.filter(t=>/^[ABC]{1,3}$/.test(t.name)):treatment)
    .filter(t=>finite(t[metric])).sort((a,b)=>Math.abs(b[metric])-Math.abs(a[metric]));
  const highest=ranked.length?Math.abs(ranked[0][metric]):0;
  const key=categorical?'F':standardized?'|t|':'|b|';
  let content='';
  if (ranked.length) {
    const bars=plot(w=>{
      const gap=28,h=gap*ranked.length+30
      return svg('Pareto · '+key,w,h,ranked.map((t,i)=>{
        const v=Math.abs(t[metric]),y=i*gap+8,len=(w-138)*v/(highest||1)
        return txt(55,y+14,t.name,'end')+'<rect x="62" y="'+y+'" width="'+Math.max(0,len)+'" height="18" fill="'+(sig(t.p)?'var(--accent)':'var(--aqua)')+'"><title>'+esc(t.name+' · '+key+' '+fmt(v,4))+'</title></rect>'+txt(w-3,y+14,fmt(v,2)+(sig(t.p)?' *':''),'end')
      }).join('')+txt(w/2,h-3,key))
    })
    content=panel(categorical?'Factor tests by F':standardized?'Pareto of standardized effects':'Ranked coefficient magnitudes',
      bars+hint('Bars show '+key+'. '+(metric==='b'?'Scale depends on coding. No common standardized ranking is available.':'* p < 0.05 using each term’s own error and degrees of freedom.')));
  }
  if(!categorical&&['1A','2A','2B'].includes(id)&&treatment.length>=5) {
    const values=treatment.map(t=>({id:t.name,v:t.b*2}));
    content=pair(content,panel('Normal plot of effects',
      plot(w=>qq(w,values,'Signed effect',true))+
      hint('Vertical axis shows signed effects. The dashed line joins the central half of ranked points. Departures suggest active terms if most effects are small. This is a visual screen.')));
  }
  if(ranked.length){
    const header=categorical?['Term','df','F','p']:['Term',...(['1A','2A','2B','2C'].includes(id)?['Effect']:['Estimate']),'t','p'];
    const rows=ranked.map(t=>categorical?[esc(t.name),fmt(t.df),fmt(t.f),pv(t.p)]:
      [esc(t.name),fmt(t.b*(id==='1B'?1:2)),fmt(t.t),pv(t.p)]);
    content+=panel(categorical?'Joint significance':'Direction and significance',table('Fitted effects',header,rows)+
      hint(categorical?'For a term with several contrasts, the joint F test assesses all contrasts together.':
      id==='1B'?'A linear coefficient gives the change per coded unit at the centre. A squared term measures curvature.':'For ±1 coding, an effect equals twice the coefficient. The direction of an interaction depends on both settings.'));
  }else content+=note('Insufficient estimable terms for a ranking. Inspect model diagnostics before interpreting the data.');
  const curvature=terms.find(t=>t.name==='Curvature');
  if(curvature)content+=note('Centre minus corner mean · '+fmt(curvature.b)+' '+ctx.unit+'   /   p = '+fmt(curvature.p,4)+'. See Model & ANOVA for the curvature test.');
  return content;
}
function values(levels,x) {
  return levels?.[levels.length===2?+(x>0):x+1] ?? coded(x);
}
function actual(ctx,i,v) {
  const factor=ctx.factors[i];
  const value=values(factor.levels,v);
  return (typeof value==='number'?fmt(value,4):String(value))+(factor.unit?' '+factor.unit:'');
}
const groupMean = rows => mean(rows.map(row=>row.y));
const labelFor = (ctx,i) => letter(i)+' · '+ctx.factors[i].name;
const levelsFor = (ctx,i) => (ctx.id==='1B'||(ctx.id==='2D'&&i<2))?[-1,0,1]:[-1,1];
const means = (rows,i,levels)=>levels.map(x=>{
  const group=rows.filter(row=>row.x[i]===x);
  return {x,y:groupMean(group),n:group.length};
});
function mainPlots(ctx,plot){
  const {id,factors,corners}=ctx;
  const data=factors.map((_,i)=>means(corners,i,levelsFor(ctx,i)));
  const limits=range(data.flat().map(p=>p.y).filter(finite));
  const caption='Observed means of '+ctx.response+'. All panels share one vertical scale. '+
    (id==='1B'?'Middle-level groups contain few runs. Use the regression terms to assess curvature.':
     id==='2D'?'Marker positions are categories, not a numeric continuum.':
     id==='2A'?'Joint centre runs are excluded from these corner comparisons.':'')+
    ' Marginal means do not adjust for blocks, imbalance or other factors.';
  const panels=data.map((d,i)=>{
    const levels=levelsFor(ctx,i);
    const labels=levels.map(x=>actual(ctx,i,x));
    const numeric=labels.every(s=>s.length<=6);
    const shown=d.map((p,k)=>({...p,label:fmt(p.y,2),title:labels[k]+' · '+fmt(p.y)}));
    const tab=d.map((p,k)=>[esc(labels[k]),p.n,fmt(p.y)]);
    return panel(labelFor(ctx,i),
      plot(w=>chart(labelFor(ctx,i)+' marginal means',w,[{data:shown,connect:id!=='2D'}],{
        yr:limits,xr:[-1.45,1.45],ticks:levels,tick:x=>numeric?actual(ctx,i,x):coded(x),h:185
      }))+table(labelFor(ctx,i),['Setting','Runs','Mean'],tab));
  });
  return note(caption)+'<div class="dr-pairs">'+panels.join('')+'</div>';
}
function interactions(ctx,plot,state){
  const {id,corners,factors,fold}=ctx;
  const pairs=factors.flatMap((_,i)=>factors.slice(i+1).map((_,k)=>[i,i+k+1])).filter(([a,b])=>id!=='1A'||(a===0&&b===1));
  const [i,j]=pairs[state.option];
  const name=([a,b])=>labelFor(ctx,a)+' × '+labelFor(ctx,b);
  const levels=levelsFor(ctx,i),groups=levelsFor(ctx,j);
  const lines=groups.map(x=>({data:means(corners.filter(row=>row.x[j]===x),i,levels),connect:true}));
  const legend='<div class="dr-key">'+groups.map((x,k)=>
    '<span><b style="color:'+colors[k]+'">'+['●','■','▲'][k]+'</b>'+letter(j)+' · '+esc(actual(ctx,j,x))+'</span>').join('')+'</div>';
  const labels=levels.map(x=>actual(ctx,i,x));
  const labelTick=x=>labels.every(n=>n.length<=7)?actual(ctx,i,x):coded(x);
  const byCell=lines.flatMap((s,a)=>s.data.map((p,b)=>[esc(labels[b]),esc(actual(ctx,j,groups[a])),p.n,fmt(p.y)]));
  const explanation='Compare the slopes. If they differ, the observed change in '+letter(i)+' depends on the level of '+letter(j)+'. Check the fitted interaction and its uncertainty in Model & ANOVA.'+
      (id==='2D'?' Connections aid comparison across named categories. Intermediate settings have no meaning.':'')+
      (id==='2B'&&!fold?' In this half fraction another two-factor interaction has the same contrast.':'')+
      (id==='1A'?' The AB contrast may still contain other interaction effects.':'');
  return (pairs.length>1?select('Compare',pairs.map(name),state.option):'')+
    pair(panel('Interaction · '+letter(i)+' × '+letter(j),legend+
      plot(w=>chart(name([i,j]),w,lines,{ticks:levels,xr:[-1.22,1.22],tick:labelTick,xlabel:letter(i)+' level'}))+
      hint(ctx.response+' on the vertical axis. Each line holds '+letter(j)+' at one setting.')),
    panel('Observed cell means',table('Pair means',[letter(i),letter(j),'Runs','Mean'],byCell)+
      hint('Values average over the remaining settings.'+(id==='2A'?' The joint centre is excluded.':''))))+note(explanation);
}
// Corner labels are observed means. No predictions are drawn at absent or forbidden settings.
function cube(ctx,plot,state){
  const {id,fold,corners}=ctx;
  const slice=id==='2B'&&fold, half=id==='2B'&&!fold;
  const data=[];
  for(const c of [-1,1])for(const b of [-1,1])for(const a of [-1,1]){
    const x=[a,b,c];
    const cell=corners.filter(r=>x.every((v,i)=>r.x[i]===v)&&(!slice||r.x[3]===2*state.option-1));
    if(id==='2B')x.push(slice?2*state.option-1:cell[0]?.x[3]);
    data.push({x,y:groupMean(cell),n:cell.length});
  }
  function diagram(w){
    const h=Math.min(360,w*.95+24);
    const xx=([a,,c])=>(a<0?40:w*.63)+(c>0?w*.19:0);
    const yy=([,b,c])=>(b<0?h-46:h*.36)-(c>0?h*.25:0);
    let body='';
    data.forEach(({x})=>{
      for(let k=0;k<3;k++)if(x[k]===-1){
        const end=x.slice();end[k]=1;
        body+=line(xx(x),yy(x),xx(end),yy(end),x[2]===1&&k<2?'dr-axis':'dr-grid');
      }
    });
    for(const {x,y} of data){
      const cx=xx(x),cy=yy(x);
      body+='<rect fill="var(--panel)" stroke="var(--line)" x="'+(cx-30)+'" y="'+(cy-13)+'" width="60" height="26" rx="4"/>';
      body+=txt(cx,cy+4,fmt(y,2),'middle','dr-data');
      if(half)body+=txt(cx,cy+26,'D'+coded(x[3]));
    }
    body+=txt((40+w*.63)/2,h-10,'A →')+txt(14,h*.59,'B ↑')+txt(w*.92,h*.48,'C ↗');
    return svg('Observed corner means. A increases to the right, B up and C toward the rear.',w,h,body);
  }
  return (slice?select('Fix D',[-1,1].map(x=>actual(ctx,3,x)),state.option):'')+
    pair(panel('Cube · observed means',plot(diagram)+hint('Low (−) to high (+). A increases rightward, B upward and C towards the back. '+
      (half?'Projected cube with a different D level at alternate corners.':id==='2A'?'Only factorial corners are shown.':''))),
    panel('Corner readings',table('Cube corner readings',[...ctx.factors.map((_,i)=>letter(i)),'Runs','Mean'],
      data.map(d=>[...d.x.map(coded),d.n,fmt(d.y)]))+
      hint(ctx.factors.map((_,i)=>letter(i)+' · '+actual(ctx,i,-1)+' to '+actual(ctx,i,1)).join('   /   '))));
}
function hist(w,a){
  const n=Math.min(12,Math.ceil(Math.sqrt(a.length)));
  const min=Math.min(...a),top=Math.max(...a),step=(top-min)/n;
  if(!step)return hint('No residual spread.');
  const bins=Array(n).fill(0);
  for(const v of a)bins[Math.min(n-1,Math.floor((v-min)/step))]++;
  const dx=(w-54)/n,peak=Math.max(...bins),h=238;
  let s=line(26,189,w-26,189,'dr-axis');
  bins.forEach((m,i)=>{
    const x=27+i*dx,dy=m*151/peak;
    s+='<rect x="'+x+'" y="'+(189-dy)+'" height="'+dy+'" width="'+(dx-2)+'" fill="var(--aqua)" opacity=".8"><title>'+
      fmt(min+i*step)+' to '+fmt(min+(i+1)*step)+' · '+m+'</title></rect>'+txt(x+dx/2,180-dy,m);
  });
  const ends=[0,Math.floor(n/2),n];
  for(const i of ends)s+=txt(26+i*dx,209,fmt(min+i*step,2));
  return svg('Histogram of residuals, count above each bin',w,h,s+txt(w/2,h-4,'Residual'));
}
function diagnostics(ctx,plot,state) {
  const {fit,rows}=ctx;
  if (!fit.df || fit.residuals?.length!==rows.length || !fit.sse) return note('No independent residual variation. Repeat runs with separate setups to evaluate uncertainty and diagnostics.');
  const split=!!fit.wholeResiduals, whole=split&&state.option===1;
  const all=rows.map((r,i)=>({order:r.order,block:r.block,fit:r.y-fit.residuals[i],actual:r.y,
    res:split?(whole?fit.wholeResiduals[i]:fit.subResiduals[i]):fit.residuals[i]}));
  const data=whole?unique(rows.map(r=>r.block)).map((block,i)=>{
    const g=all.filter(r=>r.block===block);
    return {order:i+1,block,fit:mean(g.map(d=>d.fit)),actual:mean(g.map(d=>d.actual)),res:g[0].res};
  }):all;
  const residuals=data.map(d=>d.res),yr=range([...residuals,0]);
  const forAxis=(axis,connect)=>[{data:data.map(d=>({x:d[axis],y:d.res,title:(whole?'Plot ':'Run ')+d.order+' · '+fmt(d.res)})),connect}];
  const order=unique([data[0].order,...[1,2,3,4].map(i=>data[Math.round((data.length-1)*i/4)].order)]);
  const msg=whole?'One point per whole plot. The plotted residual is the mean offset for the entire batch or shift window. Small samples make the normal plot especially uncertain.':
    split?'Each subplot residual excludes the whole-plot offset. Inspect both error levels before recommending settings.':'Residual = observed minus fitted. Check for time drift, curved bands, changes in spread and unusual observations.';
  return (split?select('Inspect error',['Within whole plots','Between whole plots'],state.option):'')+note(msg)+
    pair(panel('Residuals vs fitted',plot(w=>chart('Residuals by fitted value',w,forAxis('fit',false),{xlabel:'Fitted response',zero:true,yr,tiny:true}))),
      panel('Residuals vs order',plot(w=>chart('Residuals by run order',w,forAxis('order',true),{ticks:order,xlabel:whole?'Whole plot order':'Run order',zero:true,yr,tiny:true}))))+
    pair(panel('Normal plot of residuals',plot(w=>qq(w,data.map(d=>({v:d.res,id:d.order})),'Residual'))+
        hint('Vertical axis shows residuals. The dashed line joins the central half of ranked points. Look for bends or isolated tails.')),
      panel('Histogram · counts',plot(w=>hist(w,residuals))+hint('Small samples can produce uneven bars even when the errors are normal.')))+
    disclosure('Inspect residuals by '+(whole?'whole plot':'run'),table('Residual records',[whole?'Plot':'Run','Block','Observed','Fitted',split?'Raw residual':'Residual',...(split?['Selected error']:[])],
      data.map(d=>[d.order,esc(d.block??1),fmt(d.actual),fmt(d.fit),fmt(d.actual-d.fit,4),...(split?[fmt(d.res,4)]:[])])));
}

let serial=0;
const observers=new WeakMap();
export function renderAnalysis(container,mission,raw,fit){
  observers.get(container)?.disconnect();
  const rows=raw.map((row,i)=>({...row,order:i+1})).filter(r=>finite(r.y));
  const {terms=[],anova=[]}=fit||{};
  const {id}=mission,unit=mission.unit||'',response=mission.response+(unit?' ('+unit+')':'');
  const factors=mission.factors.slice(0,rows[0]?.x.length || 0);
  const corners=id==='2A'?rows.filter(r=>r.x.every(x=>Math.abs(x)===1)):rows;
  const fold=(id==='2B'&&!terms.some(t=>t.name.includes('/')))||(id==='1A'&&terms.some(t=>t.name==='AB'));
  const ctx={id,fit,terms,anova,rows,corners,factors,response,unit,fold};
  const root=document.createElement('div');
  root.className='doe-report';
  container.replaceChildren(root);
  if(!terms.length||!rows.length){
    root.innerHTML=note((fit?.notes||[]).join(' ') || 'Record responses for the planned runs to estimate a model.');
    return;
  }
  const tabs=[];
  if(['1A','1B','2A','2B','2C','2D'].includes(id)) tabs.push(['Effects',effects]);
  tabs.push(['Model & ANOVA',model]);
  if(['1A','1B','2A','2B','2C','2D'].includes(id)) tabs.push(['Main effects',mainPlots]);
  if(id.startsWith('2')||(id==='1A'&&fold))tabs.push(['Interactions',interactions]);
  if(['2A','2B','2C'].includes(id))tabs.push(['Cube',cube]);
  if(fit.df>0&&fit.sse>0&&fit.residuals?.length===rows.length)tabs.push(['Residuals',diagnostics]);
  const uid='doe-chart-'+(++serial),split=!!fit.wholeResiduals;
  const meters=[['Mean',fmt(groupMean(rows))],['R²',pct(fit.r2)],...(split?
    [['Whole df',fmt(terms[0]?.df)],['Subplot df',fmt(terms.find(t=>t.stratum==='Subplot')?.df)]]:
    [['Adjusted R²',pct(fit.adj)],['Error df',fmt(fit.df)]])];
  const info=guide(id,fold);
  const caveat=!fit.df?'No error degrees of freedom. A perfect fit here cannot establish significance. Replicate with independent resets.':null;
  root.innerHTML='<div class="dr-kicker">'+rows.length+' runs · '+esc(response)+'</div>'+
    '<div class="dr-summary">'+meters.map(([label,v])=>'<div class="dr-meter"><span>'+label+'</span><b>'+v+'</b></div>').join('')+'</div>'+
    '<div class="dr-tabs" role="tablist" aria-label="Analysis views">'+tabs.map(([title],i)=>'<button type="button" role="tab" id="'+uid+'-'+i+'" aria-controls="'+uid+'">'+esc(title)+'</button>').join('')+'</div>'+
    '<div id="'+uid+'" role="tabpanel" tabindex="0"><div class="dr-panels"></div></div>';
  const tabButtons=[...root.querySelectorAll('[role=tab]')];
  const region=root.querySelector('[role=tabpanel]'),output=region.firstElementChild;
  const plots=[],state={tab:0,option:0};
  function draw(){
    if(!root.isConnected){observer?.disconnect();return;}
    for(const el of output.querySelectorAll('[data-plot]')){
      const w=Math.round(el.clientWidth);
      if(w>0&&el.dataset.previous!==String(w)){
        el.dataset.previous=String(w);el.innerHTML=plots[+el.dataset.plot](w);
      }
    }
  }
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(draw):null;
  if(observer){observers.set(container,observer);observer.observe(root);}
  function update(){
    plots.length=0;
    const plot=fn=>'<div class="dr-plot" data-plot="'+(plots.push(fn)-1)+'"></div>';
    const render=tabs[state.tab][1];
    const legend='<div class="dr-key">'+factors.map((f,i)=>'<span><b>'+letter(i)+'</b>'+esc(f.name)+'</span>').join('')+'</div>';
    output.innerHTML=(caveat?note(caveat):'')+
      (render===effects&&info?note(info):'')+
      ([effects,model,cube].includes(render)?legend:'')+
      render(ctx,plot,state);
    draw();
  }
  function activate(tab){
    state.tab=tab;state.option=0;
    tabButtons.forEach((b,i)=>{b.setAttribute('aria-selected',i===tab?'true':'false');b.tabIndex=i===tab?0:-1;});
    region.setAttribute('aria-labelledby',tabButtons[tab].id);
    update();
  }
  output.onchange=e=>{
    if(e.target.tagName!=='SELECT')return;
    state.option=Number(e.target.value);update();
    output.querySelector('select')?.focus({preventScroll:true});
  };
  tabButtons.forEach((button,i)=>{
    button.onclick=()=>activate(i);
    button.onkeydown=e=>{
      const n=tabs.length;
      const next=({ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1})[e.key];
      if(Number.isInteger(next)){e.preventDefault();activate(next);tabButtons[next].focus();}
    };
  });
  activate(0);
}
export {normalScore}

// Reuse the mission diagnostics for advanced least-squares studies.
export function residualPanel(f){
 const rows=f.y.map((y,i)=>({y,order:i+1,block:f.blocks?.[i]??1}))
 return diagnostics({rows,fit:{...f.fit,df:f.df}},draw=>draw(420),{})
}
