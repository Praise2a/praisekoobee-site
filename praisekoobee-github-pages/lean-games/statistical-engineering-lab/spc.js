// Independent educational implementation of variable control charts.
// Minitab published d2 and d3 constants (rounded to the shown precision).
const d2=[0,0,1.128,1.693,2.059,2.326,2.534,2.704,2.847,2.970,3.078,3.173,3.258,3.336,3.407,3.472,3.532,3.588,3.640,3.689,3.735,3.778,3.819,3.858,3.895,3.931]
const d3=[0,0,.8525,.8884,.8798,.8641,.848,.8332,.8198,.8078,.7971,.7873,.7785,.7704,.763,.7562,.7499,.7441,.7386,.7335,.7287,.7242,.7199,.7159,.7121,.7084]
const mean=x=>x.reduce((a,b)=>a+b,0)/x.length
const sd=x=>Math.sqrt(x.reduce((a,b)=>a+(b-mean(x))**2,0)/(x.length-1))
const range=x=>Math.max(...x)-Math.min(...x)
export function c4(n){let c=n%2===0?Math.sqrt(2/Math.PI):Math.sqrt(Math.PI)/2;for(let j=n%2===0?2:3;j<n;j+=2)c*=j/Math.sqrt((j-1)*(j+1));return c}
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const fmt=x=>Number.isFinite(x)?Number(x.toPrecision(6)).toString():'—'
const number=(v,i)=>{if(String(v??'').trim()===''||!Number.isFinite(Number(v)))throw Error('Row '+(i+1)+': enter a valid numeric response. Missing values must be investigated before charting; chronological gaps are not silently bridged.');return Number(v)}
export function spcExample(k){
 const n=k===27?1:k===28?5:10,rows=[]
 let seed=20261227;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 for(let i=0;i<25;i++)for(let j=0;j<n;j++){
  let z=Math.sqrt(-2*Math.log(Math.max(rand(),1e-12)))*Math.cos(2*Math.PI*rand())
  let value=5+.009*z+(i===18?(k===27?.065:.035):0)
  rows.push([String(i+1),value.toFixed(4)])
 }
 return [[k===27?'Tube sequence':'Subgroup','Wall thickness (mm)'],...rows]
}
// Minitab standard special-cause rule definitions. Each signal is recorded at the window end.
export const ruleDefaults=[3,9,6,14,2,4,15,8]
export function controlRules(points,selected=[1],nRules=8){
 const tests=new Set(selected.filter(t=>t>=1&&t<=nRules))
 for(let i=0;i<points.length;i++){
  const p=points[i];p.tests=[]
  const win=n=>i+1>=n?points.slice(i+1-n,i+1):[]
  const z=q=>q.se>0?(q.v-q.cl)/q.se:0
  const epsilon=Number.EPSILON*8*Math.max(Math.abs(p.v),Math.abs(p.ucl),Math.abs(p.lcl),Number.MIN_VALUE)
  if(tests.has(1)&&(p.v>p.ucl+epsilon||p.v<p.lcl-epsilon))p.tests.push(1)
  let w=win(9);if(tests.has(2)&&w.length&&(w.every(q=>q.v>q.cl)||w.every(q=>q.v<q.cl)))p.tests.push(2)
  w=win(6);if(tests.has(3)&&w.length&&(w.every((q,j)=>!j||q.v>w[j-1].v)||w.every((q,j)=>!j||q.v<w[j-1].v)))p.tests.push(3)
  w=win(14);if(tests.has(4)&&w.length&&w.every((q,j)=>!j||(q.v!==w[j-1].v&&(j===1||(q.v-w[j-1].v)*(w[j-1].v-w[j-2].v)<0))))p.tests.push(4)
  w=win(3);if(tests.has(5)&&w.length&&(w.filter(q=>z(q)>2).length>=2||w.filter(q=>z(q)<-2).length>=2))p.tests.push(5)
  w=win(5);if(tests.has(6)&&w.length&&(w.filter(q=>z(q)>1).length>=4||w.filter(q=>z(q)<-1).length>=4))p.tests.push(6)
  w=win(15);if(tests.has(7)&&w.length&&w.every(q=>Math.abs(z(q))<1))p.tests.push(7)
  w=win(8);if(tests.has(8)&&w.length&&w.every(q=>Math.abs(z(q))>1))p.tests.push(8)
 }
}
export function spc(k,rows,y,x,opt={}){
 if(!rows.length)throw Error('Enter chronological measurements.')
 const data=rows.map((r,i)=>number(r[y],i)),individual=k===27
 const precision=Math.min(9,Math.max(...rows.map(r=>{const [digits,e]=String(r[y]).toLowerCase().split("e");return Math.max(0,(digits.split(".")[1]?.length||0)-Number(e||0))})))
 const max=k===28?25:100
 let groups=[]
 if(individual){
  if(data.length<2)throw Error('I-MR requires at least two observations.')
  groups=data.map((v,i)=>({id:String(i+1),a:[v]}))
 }else if(opt.group==='id'){
  if(x===y)throw Error('Choose a separate subgroup identifier column.')
  const seen=new Set()
  rows.forEach((r,i)=>{
   const id=String(r[x]??'').trim()
   if(!id)throw Error('Row '+(i+1)+': subgroup identifier is missing.')
   if(groups.at(-1)?.id!==id){if(seen.has(id))throw Error('Subgroup '+id+' is not contiguous. Sort by collection order without rearranging measurements.');seen.add(id);groups.push({id,a:[]})}
   groups.at(-1).a.push(data[i])
  })
 }else{
  const n=Number(opt.size)
  if(!Number.isInteger(n)||n<2||n>max)throw Error('Subgroup size must be a whole number from 2 to '+max+'.')
  if(data.length%n)throw Error('The worksheet does not contain complete subgroups of '+n+'. Complete the final subgroup or use a subgroup identifier.')
  for(let i=0;i<data.length;i+=n)groups.push({id:String(groups.length+1),a:data.slice(i,i+n)})
 }
 if(groups.length<2)throw Error('At least two chronological subgroups are required.')
 if(!individual&&groups.some(g=>g.a.length<2||g.a.length>max))throw Error('Every subgroup must contain 2–'+max+' observations.')
 const constants=n=>k===29?[c4(n),Math.sqrt(1-c4(n)**2)]:[d2[n],d3[n]]
 const spread=individual?data.slice(1).map((v,i)=>({id:String(i+2),n:2,v:Math.abs(v-data[i])})):groups.map(g=>({id:g.id,n:g.a.length,v:k===29?sd(g.a):range(g.a)}))
 const total=spread.reduce((s,g)=>{const [a,b]=constants(g.n);return s+(a/b)**2},0)
 const est=spread.reduce((s,g)=>{const [a,b]=constants(g.n);return s+(a/b)**2*g.v/a},0)/total
 const historicMean=String(opt.hMean??'').trim()!=='',historicSigma=String(opt.hSigma??'').trim()!==''
 const mu=historicMean?Number(opt.hMean):mean(data),sigma=historicSigma?Number(opt.hSigma):est
 if(!Number.isFinite(mu)||!Number.isFinite(sigma)||sigma<=0)throw Error('Enter a finite historical mean and a positive standard deviation, or supply observations with nonzero within-process variation.')
 const upper=groups.map(g=>({id:g.id,n:g.a.length,v:mean(g.a),se:sigma/Math.sqrt(g.a.length),cl:mu,lcl:mu-3*sigma/Math.sqrt(g.a.length),ucl:mu+3*sigma/Math.sqrt(g.a.length)}))
 const lower=spread.map(g=>{const [a,b]=constants(g.n);return {...g,se:b*sigma,cl:a*sigma,lcl:Math.max(0,(a-3*b)*sigma),ucl:(a+3*b)*sigma}})
 const selected=opt.tests??(opt.extra?[1,2,3,4]:[1]);controlRules(upper,selected,8);controlRules(lower,selected,4)
 const numSignals=p=>p.filter(q=>q.tests.length).length
 const m=numSignals(upper),v=numSignals(lower)
 return {k,mu,sigma,est,upper,lower,groups,precision,all:{n:data.length},historicMean,historicSigma,extra:selected.length>1,selected,variable:!individual&&new Set(groups.map(g=>g.a.length)).size>1,note:v?'Variation chart: '+v+' signal point(s). Investigate special causes in within-process variability before interpreting the location chart ('+m+' signal point(s)).':m?'Variation chart: no enabled-test signal. Location chart: '+m+' signal point(s). Investigate changes in process location; the chart does not establish the cause.':'No signal under the enabled tests. This does not prove stability or capability; collect additional chronological evidence and confirm the measurement system.'}
}
const chartNames=k=>k===27?['Individuals Chart','Moving Range Chart']:k===28?['X̄ Chart','R Chart']:['X̄ Chart','S Chart']
export const controlTable=(h,r)=>'<div class="spc-table"><table><thead><tr>'+h.map(v=>'<th>'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+r.map(row=>'<tr>'+row.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
export function spcReport(m){
 const names=chartNames(m.k),bounds=p=>['LCL','CL','UCL'].map((s,i)=>{let v=p.map(x=>x[s.toLowerCase()]);return fmt(Math.min(...v))+(Math.min(...v)!==Math.max(...v)?' – '+fmt(Math.max(...v)):'')})
 const sig=[m.upper,m.lower].flatMap((p,i)=>p.filter(q=>q.tests.length).map(q=>[names[i],q.id,fmt(q.v),q.tests.join(', ')]))
 const first=m.upper[0],v=m.lower[0]
 return '<h3>Process parameters</h3>'+controlTable(['Estimate','Value','Source'],[['Process mean μ',fmt(m.mu),m.historicMean?'Historical':'All observations'],['Within-process σ',fmt(m.sigma),m.historicSigma?'Historical':m.k===27?'Average moving range / d₂':m.k===28?'Range estimate':'Standard deviation estimate'],['Measurements',m.all.n,'Chronological'],['Chart points',m.upper.length,'Location']])+
 '<h3>Control limits'+(m.variable?' (vary by subgroup size)':'')+'</h3>'+controlTable(['Chart','LCL','Center line','UCL'],[[names[1],...bounds(m.lower)],[names[0],...bounds(m.upper)]])+
 '<h3>Special-cause tests</h3><p>Enabled tests: '+(m.selected.join(', ')||'none')+'. Tests 1–8 apply to the location chart; Tests 1–4 apply to variation.'+' Signals are investigative clues, not proof of a root cause.</p>'+
 (sig.length?controlTable(['Chart','Point / subgroup','Observed statistic','Test'],sig):'<p>No points failed the enabled tests.</p>')+
 '<details><summary>Worked calculation and chart data</summary><p>First location point: '+fmt(first.v)+'; lower limit = '+fmt(m.mu)+' − 3 × '+fmt(m.sigma)+' / √'+first.n+' = '+fmt(first.lcl)+'. First variation point: '+fmt(v.v)+', center = '+fmt(v.cl)+'.</p>'+controlTable(['Point','n','Statistic','LCL','CL','UCL','Tests'],m.upper.map(q=>[q.id,q.n,fmt(q.v),fmt(q.lcl),fmt(q.cl),fmt(q.ucl),q.tests.join(', ')||'—']))+controlTable(['Point','n','Variation','LCL','CL','UCL','Tests'],m.lower.map(q=>[q.id,q.n,fmt(q.v),fmt(q.lcl),fmt(q.cl),fmt(q.ucl),q.tests.join(', ')||'—']))+'</details><p><small>Control limits are not engineering specification limits. Estimates use the indicated within-subgroup method and published rounded constants; no automatic exclusion of signals.</small></p>'
}
// Original SVG rendering, using the statistical conventions of the documented Minitab examples.
const chartText=(x,y,s,extra='')=>'<text x="'+x+'" y="'+y+'" '+extra+'>'+esc(s)+'</text>'
const chartSVG=(title,w,h,body)=>'<svg class="control-chart" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(title)+'" style="background:#fff;font:14px Arial,sans-serif;color:#202020"><rect class="chart-bg" width="100%" height="100%" fill="#fff"/>'+chartText(w/2,24,title,'text-anchor="middle" font-size="20" font-weight="normal" fill="#202020"')+body+'</svg>'
function controlPanel(points,{w=880,h=256,offset=36,axis='Sample',ylabel='Value',center='CL',nonnegative=false,maximum=Infinity,total=points.length,firstIndex=0,color='#0054a6',precision=null,trimCenter=false,tickDecimals=null}={}){
 const left=83,right=w-120,top=10,bottom=h-39
 const vals=points.flatMap(p=>[p.v,p.lcl,p.ucl]),min=Math.min(...vals),max=Math.max(...vals)
 const pad=(max-min||Math.max(1,Math.abs(max)))*.065
 const lo=nonnegative?Math.max(0,min-pad):min-pad,hi=Math.min(maximum,max+pad)
 const interval=(right-left)/Math.max(total,1),xp=i=>left+interval*(i+.5),yp=v=>top+(hi-v)/(hi-lo)*(bottom-top)
 const span=hi-lo,rough=span/4,exp=10**Math.floor(Math.log10(rough)),step=[1,2,2.5,5,10].map(v=>v*exp).find(v=>v>=rough*.82)||10*exp
 const tickFmt=v=>tickDecimals!==null?(step<1e-8&&v!==0?v.toExponential(2):v.toFixed(Math.min(12,Math.max(tickDecimals,-Math.floor(Math.log10(step))+1)))):Number(v.toPrecision(6)).toString()
 let svg='<g class="control-panel" transform="translate(0 '+offset+')"><rect class="plot-frame" x="'+left+'" y="'+top+'" width="'+(right-left)+'" height="'+(bottom-top)+'" fill="none" stroke="#8a8a8a" stroke-width="1"/>'
 for(let t=Math.ceil(lo/step-1e-9)*step;t<=hi+step*1e-8;t+=step){
  const y=yp(t);svg+='<line x1="'+(left-5)+'" x2="'+left+'" y1="'+y+'" y2="'+y+'" stroke="#666"/>'+chartText(left-9,y+4,tickFmt(t),'text-anchor="end" font-size="12" fill="#333"')
 }
 const keys=['ucl','cl','lcl'],rightLabels=[]
 for(const key of keys){
  const y=yp(points.at(-1)[key]);let d='M '+(left+interval*firstIndex)+' '+yp(points[0][key])
  points.forEach((p,i)=>{const edge=left+interval*(firstIndex+i+1);d+=' H '+edge;if(i+1<points.length)d+=' V '+yp(points[i+1][key])})
  // The line spans the complete shared time axis, while MR has no first observation.
  if(firstIndex&&points.every(p=>p[key]===points[0][key]))d='M '+left+' '+yp(points[0][key])+' H '+right
  svg+='<path d="'+d+'" fill="none" stroke="'+(key==='cl'?'#14802e':'#c8232b')+'" stroke-width="1.25"/>'
  const value=points.at(-1)[key],display=precision===null?fmt(value):value===0?'0':Math.abs(value)<.5*10**(-precision)?value.toExponential(3):trimCenter&&key==='cl'?String(Number(value.toFixed(precision))):value.toFixed(precision)
  rightLabels.push({y,text:(key==='cl'?center:key.toUpperCase())+'='+display,color:key==='cl'?'#176529':'#333'})
 }
 // Keep coincident or close labels readable without altering the plotted limits.
 rightLabels.sort((a,b)=>a.y-b.y)
 rightLabels.forEach((v,i)=>{const y=Math.max(v.y,i?rightLabels[i-1].labelY+14:top);v.labelY=y;svg+=chartText(right+7,y+4,v.text,'font-size="12" fill="'+v.color+'"')})
 const coords=points.map((p,i)=>xp(i+firstIndex)+','+yp(p.v)).join(' ')
 svg+='<polyline points="'+coords+'" fill="none" stroke="'+esc(color)+'" stroke-width="1.25"/>'
 points.forEach((p,i)=>{
  const x=xp(i+firstIndex),y=yp(p.v),flag=p.tests.length>0,tip='<title>'+esc('Sample '+(i+firstIndex+1)+' · ID '+p.id+(p.d!==undefined?' · Count '+p.d+' · Inspected '+fmt(p.n)+(p.limitN!==p.n?' · Assumed limit size '+fmt(p.limitN):''):'')+' · Value '+fmt(p.v)+' · LCL '+fmt(p.lcl)+' · CL '+fmt(p.cl)+' · UCL '+fmt(p.ucl)+(flag?' · Tests '+p.tests.join(', '):''))+'</title>'
  if(flag){svg+='<rect class="signal-marker" x="'+(x-4)+'" y="'+(y-4)+'" width="8" height="8" fill="#c8232b">'+tip+'</rect>'+chartText(x,y-9,p.tests[0],'text-anchor="middle" fill="#b91c1c" font-size="11"')}
  else svg+='<circle cx="'+x+'" cy="'+y+'" r="3.6" fill="'+esc(color)+'">'+tip+'</circle>'
 })
 const stride=Math.max(1,Math.ceil(total/14))
 for(let i=0;i<total;i++)if(i%stride===0||i===total-1){const x=xp(i);svg+='<line x1="'+x+'" x2="'+x+'" y1="'+bottom+'" y2="'+(bottom+4)+'" stroke="#8a8a8a"/>'+chartText(x,bottom+17,i+1,'text-anchor="middle" fill="#333" font-size="11"')}
 svg+=chartText((left+right)/2,h-5,axis,'text-anchor="middle" font-size="13" fill="#222"')
 svg+=chartText(19,(top+bottom)/2,ylabel,'text-anchor="middle" transform="rotate(-90 19 '+((top+bottom)/2)+')" font-size="13" fill="#222"')
 return svg+'</g>'
}
export function spcPlot(m,title,color,variable='Wall thickness (mm)',panel='both'){
 const names=m.k===27?['I-MR','Individual Value','Moving Range','X̄','MR̄','Observation']:m.k===28?['Xbar-R','Sample Mean','Sample Range','X̄','R̄','Sample']:['Xbar-S','Sample Mean','Sample StDev','X̄','S̄','Sample']
 const headline=title||names[0]+' Chart of '+variable,w=880,h=256,common={w,h,axis:names[5],color,total:m.upper.length}
 const upper=offset=>controlPanel(m.upper,{...common,offset,ylabel:names[1],center:names[3],precision:Math.min(10,m.precision+(m.k===28?2:1))})
 const lower=offset=>controlPanel(m.lower,{...common,offset,ylabel:names[2],center:names[4],nonnegative:true,firstIndex:m.k===27?1:0,precision:Math.min(10,m.precision+(m.k===29?1:2)),trimCenter:m.k===28})
 if(panel==='upper')return chartSVG(headline+' — '+names[1],w,h+42,upper(35))
 if(panel==='lower')return chartSVG(headline+' — '+names[2],w,h+42,lower(35))
 return chartSVG(headline,w,h*2+50+(m.variable?19:0),upper(35)+lower(35+h+7)+(m.variable?chartText(14,h*2+59,'Tests are performed with unequal subgroup sizes.','font-size="12" font-style="italic" fill="#555"'):'') )
}
export function controlPlot(points,name,subtitle,title,color,nonnegative=false,xLabel='Sample',maximum=Infinity,center='CL',precision=4,variable=false,options={}){
 const w=880,h=385,headline=title||name
 const footer=options.annotation||(variable?'Tests are performed with unequal sample sizes.':'')
 return chartSVG(headline,w,h+(footer?16:0),controlPanel(points,{w,h:h-53,offset:36,axis:xLabel,ylabel:subtitle,center,nonnegative,maximum,color,precision,tickDecimals:options.tickDecimals??null})+(footer?chartText(14,h+3,footer,'font-size="12" font-style="italic" fill="#555"'):''))
}

export function controlTestOutput(series){
 const labels={1:'One point beyond the three-sigma control limits.',2:'Nine consecutive points on the same side of the center line.',3:'Six consecutive points increasing or decreasing.',4:'Fourteen consecutive points alternating up and down.',5:'Two of three points beyond two standard deviations on the same side.',6:'Four of five points beyond one standard deviation on the same side.',7:'Fifteen consecutive points within one standard deviation of the center.',8:'Eight consecutive points more than one standard deviation from the center, either side.'}
 return series.map(({name,points})=>{
  const tests=[1,2,3,4].map(n=>({n,ids:points.filter(p=>p.tests.includes(n)).map(p=>p.id)})).filter(r=>r.ids.length)
  return '<section class="chart-test-output"><h3>Test Results for '+esc(name)+'</h3>'+(tests.length?tests.map(t=>'<p><strong>TEST '+t.n+'.</strong> '+labels[t.n]+'<br>Test failed at points: '+esc(t.ids.join(', '))+'</p>').join(''):'<p>No failures for the enabled tests.</p>')+'</section>'
 }).join('')
}
