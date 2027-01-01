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
function plot(title,series,bands=[],labels=[],dots=false,tests=null){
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
 const flag=tests?tests[i].length>0:bands.length>=2&&(v<bands[0][i]||v>bands.at(-1)[i])
 return (i&&Number.isFinite(a[i-1])&&(!dots||!marker)?'<path stroke="'+c+'" stroke-width="1.6" '+(!marker?'stroke-dasharray="4 3"':'')+' d="M'+X(i-1)+' '+Y(a[i-1])+'L'+X(i)+' '+Y(v)+'"/>':'')+
 (marker?'<circle r="'+(flag?3.7:dots?2:2.6)+'" cx="'+X(i)+'" cy="'+Y(v)+'" fill="'+(flag?'#bc3919':c)+'"><title>'+(labels[i]||i+1)+' · '+fmt(v,5)+(flag&&tests?' · Tests '+tests[i].join(', '):'')+'</title></circle>':'')
 }).join('')
 bands.forEach((a,i)=>html+=path(a,i===1&&bands.length===3?'#24826c':'#b35532',false))
 series.forEach((a,i)=>html+=path(a,['#125787','#98641d','#388675','#a24263','#633fa3'][i%5],true))
 return html+'<text x="55" y="164">'+(labels[0]||1)+'</text><text x="392" text-anchor="end" y="164">'+(labels.at(-1)||count)+'</text></svg>'
}
function sixpack(){
 const start=reportStart(),a=rows.slice(start)
 if(a.length<2)return '<h2>Capability Sixpack</h2>'+reportSummary()+'Collect at least two samples.'
 const {data,values,within,overall,m}=indices(a),ad=normality(data),last=a.slice(-25)
 const loc=a.map(r=>r.m),spread=a.map((r,i)=>plan===2&&!i?null:r.v),labels=a.map((_,i)=>code(i+start))
 const bands=i=>limits[i].map(v=>a.map(()=>v))
 const ordered=data.slice().sort((a,b)=>a-b),expected=ordered.map((_,i)=>m+overall*quantile((i+.5)/ordered.length))
 const intervals=[within,overall].map(v=>[m-3*v,m,m+3*v])
 return '<h2>Capability Sixpack</h2>'+reportSummary()+'<p>Limits from '+refName()+'. '+(a.some(r=>r.reason)?'Control signals present. Resolve instability before interpreting capability.':'Verify stability and independence before interpreting capability.')+'</p><div class="grid6">'+
 [plot(n===1?'Individuals':'Subgroup means',[loc],bands(0),labels,false,a.map(r=>r.rules)),plot(['Range','Standard deviation','Moving range'][plan],[spread],bands(1),labels,false,a.map(r=>r.spreadRules)),
 plot('Last '+last.length+' samples · individual tubes',Array.from({length:n},(_,j)=>last.map(r=>r.x[j])),[L,U].map(v=>last.map(()=>v)),labels.slice(-25),true),
 '<h3>Thickness vs specifications</h3>'+histogram(data),
 plot('Normal Q–Q · ordered vs expected',[ordered],[expected],['Low rank','High rank'],true)+'<p>'+(ad?'Anderson–Darling A² '+fmt(ad.A)+' · approximate p '+(ad.p<.001?'&lt;0.001':fmt(ad.p))+' · '+(ad.p<.05?'Evidence against normality.':'Normality not rejected at 5%.'):'Need eight nonconstant readings.')+'</p>',
 '<h3>Capability · mean ± 3σ</h3>'+['Within','Overall'].map((v,i)=>'<p>'+v+' · '+intervals[i].map(x=>fmt(x)).join(' / ')+'</p>').join('')+'<p>'+values.map((v,i)=>['Cp','Cpk','Pp','Ppk','Cpm'][i]+' '+fmt(v,2)).join(' · ')+'</p>'].map(v=>'<div>'+v+'</div>').join('')+'</div>'+capMath(indices(a))+'<p>Dimensions in mm. Red points mark location or spread tests and individual specification misses. CUSUM and EWMA have separate charts. The dashed Q–Q reference follows the fitted normal quantiles. Review the Capability tab to change specifications.</p>'
}
const decisionH=4
function controlOutput(title,axis,points,mode){
 const count=points.length,attr=mode==='lot',cu=mode==='cu',variable=mode==='variable'
 const vals=points.flatMap(p=>[p.l,p.u,p.v,p.other??p.v]).filter(Number.isFinite)
 const min=Math.min(...vals),max=Math.max(...vals),span=max-min||1
 const width=detailScale?Math.max(438,count*11):438,right=86+width
 const X=i=>86+(i+.5)*width/count,Y=v=>239-161*(v-min)/span
 const text=(x,y,t,color='#202833',align='middle')=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" text-anchor="'+align+'">'+t+'</text>'
 const path=(d,c,width=1.6)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+width+'"/>'
 const red='#ba2424',blue='#145ba4',green='#18804b'
 let g='<g font-size="18" font-weight="600">'+text(86+width/2,23,title)+'</g>'+text(86+width/2,43,variable?(byStage?'Stage estimates':refName())+'     ·     Subgroup size = '+n:attr?'Reference lots B1–B25     |     Production starts at S1':cu?'Upper (+) and lower (−) sums     ·     k = 0.5     h = '+decisionH:'λ = 0.20     ·     3σ limits')+'<rect x="86" y="54" width="'+width+'" height="207"  stroke="#90959a" fill="white"/>'
 const digits=variable?4:attr?([1,2].includes(kind)?2:5):cu?2:4
 for(let i=0;i<=4;i++){
  const v=min+i*span/4
  g+=text(78,Y(v)+4,fmt(v,digits===5?4:digits),undefined,'end')+path('M81 '+Y(v)+'h5','#626970',1)
 }
 g+='<g transform="translate(17 158) rotate(-90)">'+text(0,0,axis)+'</g>'+text(86+width/2,308,attr?'Lot':'Sample')
 for(let i=0;i<count;i++){
  if(i%Math.ceil(count/10)===0)g+=text(X(i),281,points[i].id)
  if(i&&points[i].restart&&(!variable||showGates)){
   const x=X(i-.5)
   g+='<path d="M'+x+' 54V261" stroke="#777" stroke-dasharray="5 4"/>'
  }
 }
 const last=points.at(-1)
 const labelY=Math.max(81,Math.min(230,Y(last.c)))
 for(const [key,color,name] of [['u',red,'UCL'],['c',green,'CL'],['l',red,'LCL'],['v',blue],...(cu?[['other','#a55a0e']]:[])]){
  let d=''
  points.forEach((p,i)=>{
   if(p[key]==null)return
   const y=Y(p[key]),start=!i||p.restart&&(!variable||byStage&&showGates)
   if((attr||variable)&&name)d+=(start?'M'+X(i-.5)+' '+y:'V'+y)+'H'+X(i+.5)
   else if(name)d+=(start?'M'+X(i-.5)+' '+y+'H'+X(i):'L'+X(i)+' '+y)+(i===count-1||points[i+1]?.restart?'H'+X(i+.5):'')
   else if(p[key]!=null)d+=(start||points[i-1][key]==null?'M':'L')+X(i)+' '+y
  })
  g+=path(d,color,name?1.5:1.9)
  if(name){
   if(last[key]==null)continue
   const y=key==='u'?Math.min(labelY-20,Y(last.u)):key==='l'?Math.max(labelY+20,Y(last.l)):labelY
   g+=text(right+7,y+4,name+'='+fmt(last[key],digits),color,'start')
  }else points.forEach((p,i)=>{
   if(p[key]==null)return
   const v=p[key],x=X(i),y=Y(v),radius=Math.min(4,width/count*.44),hit=attr||variable?p.tests.length:v>p.u||v<p.l
   const tip=p.id+' · '+fmt(v,5)+(p.n?' · n = '+p.n:'')+' · LCL '+fmt(p.l,5)+' · CL '+fmt(p.c,5)+' · UCL '+fmt(p.u,5)
   g+=(hit?'<rect x="'+(x-radius)+'" y="'+(y-radius)+'" width="'+(2*radius)+'" height="'+(2*radius)+'" fill="'+red+'"><title>'+tip+'</title></rect>'+(width/count>=10?text(x,y+(v<p.c?17:-9),p.tests?.[0]||1,red):''):'<circle cx="'+x+'" cy="'+y+'" r="'+Math.min(radius,3.5)+'" fill="'+color+'"><title>'+tip+'</title></circle>')
  })
 }
 const hits=points.filter(p=>attr||variable?p.tests.length:p.v>p.u||p.v<p.l||p.other<p.l)
 return '<div class="statFrame" tabindex="0" role="region" aria-label="Scrollable statistical chart"><svg role="img" aria-label="'+title+'" style="min-width:'+(right+116)+'px" viewBox="0 0 '+(right+116)+' 322" >'+g+'</svg></div><p><b>Signals</b> · '+(hits.map(p=>p.id+' ('+fmt(p.other<p.l?p.other:p.v,digits)+(p.tests?.length?', test '+p.tests.join(', '):'')+')').join(' · ')||'None')+'</p>'
}
function advancedView(){
 const a=rows.slice(base),mu=limits[0][1],se=(limits[0][2]-mu)/(shiftTests[0]||3)
 const series=cu=>a.map(({track:t,testStart},i)=>({id:'S'+(i+1),restart:testStart===i+base,...(cu?
  {v:t.pos,other:t.neg,c:0,u:decisionH,l:-decisionH}:
  {v:mu+se*t.w,c:mu,u:mu+se*t.h,l:mu-se*t.h})}))
 return '<h2>Detect small shifts</h2><p>Reference mean '+fmt(mu,5)+' mm · Standard error '+fmt(se,5)+' mm. Dashed dividers mark restarts after adjustments.</p>'+(a.length?
 controlOutput('CUSUM Chart of Wall Thickness','Cumulative sum (SE)',series(true),'cu')+timeMath(true)+
 controlOutput('EWMA Chart of Wall Thickness','EWMA (mm)',series(false),'ew')+timeMath(false)+
 '<p>Right-side limits apply to the latest sample. EWMA starts at the reference mean and assigns 20% weight to each new reading.</p>':'Select Next sample to start monitoring.')
}
let kind=0
function attributes(){
 const points=attribute(rows,kind),last=points.at(-1)
 points.forEach((a,i)=>{
  const window=points.slice(rows[i].testStart,i+1)
  const tests=nelson(window.map(t=>t.s?(t.v-t.c)/t.s:0),shiftTests,4,window.map(t=>t.v))
  Object.assign(a,{tests,id:code(i),restart:i>0&&rows[i].testStart===i})
  return tests
 })
 return '<h2>Attribute inspection</h2><label>Chart<select id="kind">'+kinds.map((v,i)=>'<option '+(kind===i?'selected':'')+'>'+v+'</option>').join('')+'</select></label><p>Independent surface lots · Alarm sequences restart after interventions. Surface flags are excluded from thickness totals. '+(kind===2?'Equal areas of 200 tubes. Use U for changing exposure.':'120–320 tubes per lot. Limits use the actual lot size and the pooled rate from the first 25 lots.')+'</p>'+
 controlOutput(kinds[kind]+' Chart of '+['Defective Tubes','Defective Tubes','Surface Defects','Surface Defects','Defective Tubes','Surface Defects'][kind],['Proportion','Defective count','Defects','Defects per tube','Proportion','Defects per tube'][kind],points,'lot')+lotMath(last)+
 '<p>Latest lot · n = '+last.n+' · LCL '+fmt(last.l,5)+' · CL '+fmt(last.c,5)+' · UCL '+fmt(last.u,5)+(kind>=4?' · σZ '+fmt(last.sz):'')+'</p><p>Right-side limits apply to the latest lot. Red squares mark signals.</p><button onclick="openSPC(kind)">Inspect limits by lot and stage</button>'
}
