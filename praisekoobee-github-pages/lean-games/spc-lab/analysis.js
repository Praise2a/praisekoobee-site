let descriptions=ruleLabels(shiftTests)
function monitor(z){
 let pos=0,neg=0,w=0,k=0
 return z.map(v=>{
 if(v===null){pos=neg=w=k=0;return null}
 pos=Math.max(0,pos+v-.5);neg=Math.min(0,neg+v+.5)
 w=.2*v+.8*w
 return {pos,neg,w,h:3*Math.sqrt(.2/1.8*(1-.8**(2*++k)))}
 })
}
// Variable exposure is independent of the wall thickness sample.
function lot(i,severity){
 let key=5357+i*271
 const random=()=>{key=(1664525*key+1013904223)>>>0;return key/4294967296}
 let rejects=0,defects=0,fixed=0
 const rate=(.035+.135*severity)*(.65+.7*random())
 const size=[200,150,250,180,320,120,240][i%7]
 for(let j=0;j<320;j++){
 let q=0,p=random()
 while(p>Math.exp(-rate)){q++;p*=random()}
 if(j<size){defects+=q;rejects+=Number(q>0)}
 if(j<200)fixed+=q
 }
 return {rejects,defects,size,fixed}
}
const kinds=['P','NP','C','U','Laney P′','Laney U′']
function attribute(data,index){
 const type=['P','NP','C','U','LP','LU'][index]
 const lots=data.map(r=>index===2?[r.fixed,200]:[[0,1,4].includes(index)?r.rejects:r.defects,r.size])
 return lotLimits(type,lots,lots.slice(0,25),shiftTests[0]||3)
}
function normalCDF(x){
 const t=1/(1+.2316419*Math.abs(x))
 const tail=Math.exp(-.5*x*x)/Math.sqrt(2*Math.PI)*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+1.330274429*t))))
 return x<0?tail:1-tail
}
function quantile(p){
 let lo=-8,hi=8
 for(let i=0;i<40;i++){const m=(lo+hi)/2;if(normalCDF(m)<p)lo=m;else hi=m}
 return (lo+hi)/2
}
function normality(x){
 const m=mean(x),s=sd(x),N=x.length
 if(N<8||!s)return null
 const a=x.slice().sort((a,b)=>a-b).map(v=>(v-m)/s)
 const log=v=>Math.log(Math.max(1e-15,normalCDF(v)))
 const A=-N-a.reduce((r,v,i)=>r+(2*i+1)*(log(v)+log(-a[N-1-i])),0)/N
 const z=A*(1+.75/N+2.25/N**2)
 const p=z<.2?1-Math.exp(-13.436+101.14*z-223.73*z*z):z<.34?1-Math.exp(-8.318+42.796*z-59.938*z*z):z<.6?Math.exp(.9177-4.279*z-1.38*z*z):z<13?Math.exp(1.2937-5.709*z+.0186*z*z):0
 return {A,p}
}
function plot(title,series,bands=[],labels=[],dots=false){
 const all=series.concat(bands).flat().filter(Number.isFinite)
 if(!all.length)return '<h3>'+title+'</h3><p>Collect another sample.</p>'
 const lo=Math.min(...all),hi=Math.max(...all),count=series[0].length
 const X=i=>55+337*i/Math.max(1,count-1),Y=v=>141-118*(v-lo)/(hi-lo||1)
 let html='<h3>'+title+'</h3><svg role="img" aria-label="'+title+'" viewBox="0 0 406 173">'
 for(let i=0;i<=3;i++){
 const v=lo+(hi-lo)*i/3
 html+='<path stroke="#dce6e8" d="M54 '+Y(v)+'H396"/><text text-anchor="end" x="50" y="'+(Y(v)+4)+'">'+fmt(v,3)+'</text>'
 }
 const path=(a,c,marker)=>a.map((v,i)=>{
 if(!Number.isFinite(v))return ''
 const flag=bands.length>=2&&(v<bands[0][i]||v>bands.at(-1)[i])
 return (i&&Number.isFinite(a[i-1])&&(!dots||!marker)?'<path stroke="'+c+'" stroke-width="1.6" '+(!marker?'stroke-dasharray="4 3"':'')+' d="M'+X(i-1)+' '+Y(a[i-1])+'L'+X(i)+' '+Y(v)+'"/>':'')+
 (marker?'<circle r="'+(flag?3.7:dots?2:2.6)+'" cx="'+X(i)+'" cy="'+Y(v)+'" fill="'+(flag?'#bc3919':c)+'"><title>'+(labels[i]||i+1)+' · '+fmt(v,5)+'</title></circle>':'')
 }).join('')
 bands.forEach((a,i)=>html+=path(a,i===1&&bands.length===3?'#24826c':'#b35532',false))
 series.forEach((a,i)=>html+=path(a,['#125787','#98641d','#388675','#a24263','#633fa3'][i],true))
 return html+'<text x="55" y="164">'+(labels[0]||1)+'</text><text x="392" text-anchor="end" y="164">'+(labels.at(-1)||count)+'</text></svg>'
}
function sixpack(){
 const a=rows.slice(windowStart)
 if(a.length<2)return '<h2>Capability Sixpack</h2>Collect two samples after the correction.'
 const {data,values,within,overall,m}=indices(a),ad=normality(data),last=a.slice(-25)
 const loc=a.map(r=>r.m),spread=a.map((r,i)=>plan===2&&!i?null:r.v),labels=a.map((_,i)=>code(i+windowStart))
 const bands=i=>limits[i].map(v=>a.map(()=>v))
 const ordered=data.slice().sort((a,b)=>a-b),expected=ordered.map((_,i)=>m+overall*quantile((i+.5)/ordered.length))
 const intervals=[within,overall].map(v=>[m-3*v,m,m+3*v])
 return '<h2>Capability Sixpack</h2><p>'+data.length+' measurements · '+(windowStart?'after the latest intervention':'baseline and shift')+'. '+(a.some(r=>r.reason)?'Control signals present. Resolve instability before interpreting capability.':'Verify stability and independence before interpreting capability.')+'</p><div class="grid6">'+
 [plot(n===1?'Individuals':'Subgroup means',[loc],bands(0),labels),plot(['Range','Standard deviation','Moving range'][plan],[spread],bands(1),labels),
 plot('Last 25 samples · individual tubes',Array.from({length:n},(_,j)=>last.map(r=>r.x[j])),[L,U].map(v=>last.map(()=>v)),labels.slice(-25),true),
 '<h3>Thickness vs specifications</h3>'+histogram(data),
 plot('Normal Q–Q · ordered vs expected',[ordered],[expected],['Low rank','High rank'],true)+'<p>'+(ad?'Anderson–Darling A² '+fmt(ad.A)+' · approximate p '+(ad.p<.001?'&lt;0.001':fmt(ad.p))+' · '+(ad.p<.05?'Evidence against normality.':'Normality not rejected at 5%.'):'Need eight nonconstant readings.')+'</p>',
 '<h3>Capability · mean ± 3σ</h3>'+['Within','Overall'].map((v,i)=>'<p>'+v+' · '+intervals[i].map(x=>fmt(x)).join(' / ')+'</p>').join('')+'<p>'+values.map((v,i)=>['Cp','Cpk','Pp','Ppk','Cpm'][i]+' '+fmt(v,2)).join(' · ')+'</p>'].map(v=>'<div>'+v+'</div>').join('')+'</div><p>Dimensions in mm. Red points mark chart or specification breaches. The dashed Q–Q reference follows the fitted normal quantiles. Review the Capability tab to change specifications.</p>'
}
function advancedView(){
 const a=rows.slice(base),labels=a.map((_,i)=>'S'+(i+1))
 const data=a.map(r=>r.track)
 return '<h2>Detect small shifts</h2><p>Values are in baseline standard errors of the sample mean. Both charts restart after a process adjustment. A crossing pauses the line.</p>'+(a.length?plot('Two-sided CUSUM · k = 0.5, h = 5',[data.map(v=>v.pos),data.map(v=>v.neg)],[-5,5].map(v=>a.map(()=>v)),labels)+'<p>Blue accumulates upward changes. Gold accumulates downward changes. Investigate when either passes its dashed limit.</p>'+plot('EWMA · λ = 0.20',[data.map(v=>v.w)],[-1,1].map(s=>data.map(v=>v.h*s)),labels)+'<p>Each new sample contributes 20% of the moving average. Time-varying three-sigma limits start at the baseline mean.</p>':'Select Next sample to start monitoring.')
}
let kind=0
function attributes(){
 const points=attribute(rows,kind),last=points.at(-1),y=points.map(a=>a.v)
 const hits=points.flatMap((a,i)=>{
  const window=points.slice(i<base?0:base,i+1)
  const tests=nelson(window.map(t=>t.s?(t.v-t.c)/t.s:0),shiftTests,4,window.map(t=>t.v))
  return tests.length?[code(i)+' · N'+tests.join('/N')]:[]
 })
 return '<h2>Attribute inspection</h2><label>Chart<select id="kind">'+kinds.map((v,i)=>'<option '+(kind===i?'selected':'')+'>'+v+'</option>').join('')+'</select></label><p>Separate surface inspection · '+(kind===2?'Equal areas of 200 tubes. Use U for changing exposure.':'120–320 tubes per lot. Limits use the actual lot size and the pooled rate from the first 25 lots.')+'</p>'+
 plot(kinds[kind],[y],['l','c','u'].map(k=>points.map(t=>t[k])),rows.map((_,i)=>code(i)))+
 '<p>Latest lot · n = '+last.n+' · LCL '+fmt(last.l,5)+' · CL '+fmt(last.c,5)+' · UCL '+fmt(last.u,5)+(kind>=4?' · σZ '+fmt(last.sz):'')+'</p><p>Tests 1–4 · '+(hits.join(', ')||'No signals')+'</p><button onclick="openSPC(kind)">Inspect limits by lot and stage</button>'
}
