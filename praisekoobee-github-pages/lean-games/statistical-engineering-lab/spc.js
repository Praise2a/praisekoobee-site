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
function flags(points,extra){
 for(let i=0;i<points.length;i++){
  const p=points[i];p.tests=[]
  if(p.v>p.ucl||p.v<p.lcl)p.tests.push(1)
  if(!extra)continue
  const win=n=>i+1>=n?points.slice(i+1-n,i+1):[]
  let w=win(9);if(w.length&&(w.every(q=>q.v>q.cl)||w.every(q=>q.v<q.cl)))p.tests.push(2)
  w=win(6);if(w.length&&(w.every((q,j)=>!j||q.v>w[j-1].v)||w.every((q,j)=>!j||q.v<w[j-1].v)))p.tests.push(3)
  w=win(14);if(w.length&&w.every((q,j)=>!j||(q.v!==w[j-1].v&&(j===1||(q.v-w[j-1].v)*(w[j-1].v-w[j-2].v)<0))))p.tests.push(4)
 }
}
export function spc(k,rows,y,x,opt={}){
 if(!rows.length)throw Error('Enter chronological measurements.')
 const data=rows.map((r,i)=>number(r[y],i)),individual=k===27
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
 const upper=groups.map(g=>({id:g.id,n:g.a.length,v:mean(g.a),cl:mu,lcl:mu-3*sigma/Math.sqrt(g.a.length),ucl:mu+3*sigma/Math.sqrt(g.a.length)}))
 const lower=spread.map(g=>{const [a,b]=constants(g.n);return {...g,cl:a*sigma,lcl:Math.max(0,(a-3*b)*sigma),ucl:(a+3*b)*sigma}})
 flags(upper,opt.extra);flags(lower,false)
 const numSignals=p=>p.filter(q=>q.tests.length).length
 const m=numSignals(upper),v=numSignals(lower)
 return {k,mu,sigma,est,upper,lower,groups,all:{n:data.length},historicMean,historicSigma,extra:!!opt.extra,variable:!individual&&new Set(groups.map(g=>g.a.length)).size>1,note:v?'Variation chart: '+v+' signal point(s). Investigate special causes in within-process variability before interpreting the location chart ('+m+' signal point(s)).':m?'Variation chart: no enabled-test signal. Location chart: '+m+' signal point(s). Investigate changes in process location; the chart does not establish the cause.':'No signal under the enabled tests. This does not prove stability or capability; collect additional chronological evidence and confirm the measurement system.'}
}
const chartNames=k=>k===27?['Individuals Chart','Moving Range Chart']:k===28?['X̄ Chart','R Chart']:['X̄ Chart','S Chart']
const table=(h,r)=>'<div class="spc-table"><table><thead><tr>'+h.map(v=>'<th>'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+r.map(row=>'<tr>'+row.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
export function spcReport(m){
 const names=chartNames(m.k),bounds=p=>['LCL','CL','UCL'].map((s,i)=>{let v=p.map(x=>x[s.toLowerCase()]);return fmt(Math.min(...v))+(Math.min(...v)!==Math.max(...v)?' – '+fmt(Math.max(...v)):'')})
 const sig=[m.upper,m.lower].flatMap((p,i)=>p.filter(q=>q.tests.length).map(q=>[names[i],q.id,fmt(q.v),q.tests.join(', ')]))
 const first=m.upper[0],v=m.lower[0]
 return '<h3>Process parameters</h3>'+table(['Estimate','Value','Source'],[['Process mean μ',fmt(m.mu),m.historicMean?'Historical':'All observations'],['Within-process σ',fmt(m.sigma),m.historicSigma?'Historical':m.k===27?'Average moving range / d₂':m.k===28?'Range estimate':'Standard deviation estimate'],['Measurements',m.all.n,'Chronological'],['Chart points',m.upper.length,'Location']])+
 '<h3>Control limits'+(m.variable?' (vary by subgroup size)':'')+'</h3>'+table(['Chart','LCL','Center line','UCL'],[[names[1],...bounds(m.lower)],[names[0],...bounds(m.upper)]])+
 '<h3>Special-cause tests</h3><p>Test 1: point beyond 3σ limits on both charts.'+(m.extra?' Location chart also uses test 2 (9 on one side), test 3 (6 increasing/decreasing) and test 4 (14 alternating).':'')+' Signals are investigative clues, not proof of a root cause.</p>'+
 (sig.length?table(['Chart','Point / subgroup','Observed statistic','Test'],sig):'<p>No points failed the enabled tests.</p>')+
 '<details><summary>Worked calculation and chart data</summary><p>First location point: '+fmt(first.v)+'; lower limit = '+fmt(m.mu)+' − 3 × '+fmt(m.sigma)+' / √'+first.n+' = '+fmt(first.lcl)+'. First variation point: '+fmt(v.v)+', center = '+fmt(v.cl)+'.</p>'+table(['Point','n','Statistic','LCL','CL','UCL','Tests'],m.upper.map(q=>[q.id,q.n,fmt(q.v),fmt(q.lcl),fmt(q.cl),fmt(q.ucl),q.tests.join(', ')||'—']))+table(['Point','n','Variation','LCL','CL','UCL','Tests'],m.lower.map(q=>[q.id,q.n,fmt(q.v),fmt(q.lcl),fmt(q.cl),fmt(q.ucl),q.tests.join(', ')||'—']))+'</details><p><small>Control limits are not engineering specification limits. Estimates use the indicated within-subgroup method and published rounded constants; no automatic exclusion of signals.</small></p>'
}
export function spcPlot(m,title,color){
 const names=chartNames(m.k)
 return [m.upper,m.lower].map((points,ci)=>{
  const W=940,H=300,L=76,R=145,T=56,B=48,right=W-R,bottom=H-B
  const vals=points.flatMap(p=>[p.v,p.lcl,p.ucl]),min=Math.min(...vals),max=Math.max(...vals),pad=(max-min||1)*.10,lo=ci?Math.max(0,min-pad):min-pad,hi=max+pad
  const xp=i=>L+(right-L)*(points.length===1?.5:i/(points.length-1)),yp=v=>T+(hi-v)/(hi-lo)*(bottom-T)
  const line=key=>points.map((p,i)=>xp(i).toFixed(2)+','+yp(p[key]).toFixed(2)).join(' ')
  const text=(x,y,s,extra='')=>'<text x="'+x+'" y="'+y+'" '+extra+'>'+esc(s)+'</text>'
  let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(names[ci])+'" style="background:white;font:13px system-ui,sans-serif;color:#1e293b"><rect width="100%" height="100%" fill="#fff"/>'+text(W/2,25,(title?title+' · ':'')+names[ci],'text-anchor="middle" font-size="19" font-weight="600" fill="#172b42"')+text(W/2,43,ci?'Within-process variation':'Process location','text-anchor="middle" fill="#64748b" font-size="12"')
  for(let j=0;j<=4;j++){const val=lo+(hi-lo)*j/4,y=yp(val);svg+='<line x1="'+L+'" x2="'+right+'" y1="'+y+'" y2="'+y+'" stroke="#e2e8f0"/>'+text(L-8,y+4,fmt(val),'text-anchor="end" fill="#64748b" font-size="11"')}
  for(const key of ['ucl','cl','lcl']){svg+='<polyline points="'+line(key)+'" fill="none" stroke="'+(key==='cl'?'#17825b':'#287a68')+'" stroke-width="1.5" stroke-dasharray="'+(key==='cl'?'0':'5 4')+'"/>'+text(right+8,yp(points.at(-1)[key])+4,key.toUpperCase()+'='+fmt(points.at(-1)[key]),'fill="#17664b" font-size="12"')}
  svg+='<polyline points="'+line('v')+'" fill="none" stroke="'+esc(color||'#0054a6')+'" stroke-width="1.6"/>'
  const stride=Math.max(1,Math.ceil(points.length/12))
  points.forEach((p,i)=>{const x=xp(i),y=yp(p.v),flag=p.tests.length>0;svg+='<circle cx="'+x+'" cy="'+y+'" r="'+(flag?4.5:3)+'" fill="'+(flag?'#bc3434':esc(color||'#0054a6'))+'"><title>'+esc('Point '+p.id+': '+fmt(p.v)+(flag?' · Tests '+p.tests.join(', '):''))+'</title></circle>';if(flag)svg+=text(x,y-8,p.tests.join(','),'text-anchor="middle" fill="#b91c1c" font-size="11" font-weight="bold"');if(i%stride===0||i===points.length-1)svg+=text(x,bottom+16,p.id,'text-anchor="middle" fill="#64748b" font-size="11"')})
  return svg+text(W/2,H-10,m.k===27?'Observation (collection order)':'Subgroup (collection order)','text-anchor="middle" fill="#334155"')+'</svg>'
 }).join('')
}
