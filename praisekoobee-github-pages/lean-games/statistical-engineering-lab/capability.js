import {analyze,fmt,logPhi} from './methods.js?v=cap16'
import {control} from './control.js?v=attr15'
import {esc} from './plot.js?v=ci13'

export function capability(rows,y,n,l,t,u,combined){
 if(![l,u,t].every(Number.isFinite)||!(l<t&&t<u))throw Error('Enter both specification limits and a target strictly between them.')
 if(!Number.isInteger(n)||n<1||n>100)throw Error('Use a whole subgroup size from 1 through 100.')
 const chart=control(n===1?27:n<=8?28:29,rows,y,n)
 const {all,normal}=analyze(9,rows,y,y,0,95)
 const {m,s,v}=all
 const w=combined??chart.sigma
 const rms=Math.sqrt(v.reduce((sum,x)=>sum+(x-t)**2,0)/v.length)
 const cpm=Math.min(t-l,u-t)/(3*rms)
 function fit(sd){
  const zl=(m-l)/sd,zu=(u-m)/sd
  const tails=[Math.exp(logPhi(-zl)),Math.exp(logPhi(-zu))]
  const total=tails[0]+tails[1]
  return {sd,spread:(u-l)/(6*sd),lower:zl/3,upper:zu/3,nearest:Math.min(zl,zu),pk:Math.min(zl,zu)/3,
   bench:total>0&&total<1?-jStat.normal.inv(total,0,1):NaN,tails}
 }
 const within=fit(w),overall=fit(s)
 const observed=[v.filter(x=>x<l).length/v.length,v.filter(x=>x>u).length/v.length]
 const alerts=chart.panels.filter(p=>p.flags.length).map(p=>p.name+' at '+p.flags.join(', '))
 const risk=alerts.length||normal.pv<.05
 const note='Cpk = '+fmt(within.pk)+' and Ppk = '+fmt(overall.pk)+'. '+
  (alerts.length?'Test 1 signals on '+alerts.join(' and ')+'. ':'No three-sigma signals in the initial screen. ')+
  (normal.pv<.05?'Anderson–Darling indicates a departure from normality. ':'The normality test found insufficient evidence against a normal model. ')+
  (risk?'Treat indices and fitted tails as exploratory. Investigate before making a capability claim.':'Verify stability, measurement quality and customer criteria before release.')
 return {all,n,l,t,u,within,overall,cpm,observed,normal,note,method:n===1?'Average moving range (2)':n<=8?'Rbar':'Sbar'}
}
function table(title,headers,rows){
 return '<h3>'+title+'</h3><div class="scroll"><table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+(typeof x==='number'?fmt(x):x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
export function capabilityReport(m){
 const {all,l,t,u,within:w,overall:o,cpm,observed,normal}=m
 return table('Process Data',['LSL','Target','USL','Sample Mean','Sample N','StDev (Within)','StDev (Overall)'],[[l,t,u,all.m,all.n,w.sd,o.sd]])+
 table('Capability Indices',['Variation','Spread','Lower','Upper','Nearest limit','Target-adjusted'],[
 ['Within','Cp '+fmt(w.spread),'CPL '+fmt(w.lower),'CPU '+fmt(w.upper),'Cpk '+fmt(w.pk),'—'],
 ['Overall','Pp '+fmt(o.spread),'PPL '+fmt(o.lower),'PPU '+fmt(o.upper),'Ppk '+fmt(o.pk),'Cpm '+fmt(cpm)]])+
 table('Performance · Parts per million',['Measure','Observed','Expected Within','Expected Overall'],['Below LSL','Above USL','Total'].map((label,i)=>[label,...[observed,w.tails,o.tails].map(v=>1e6*(i===2?v[0]+v[1]:v[i]))]))+
 table('Sigma levels',['Model','Z nearest','Z.Bench'],[['Within',w.nearest,w.bench],['Overall',o.nearest,o.bench]])+
 '<p>Z nearest measures distance to the closer limit. Z.Bench converts both fitted tails to one normal score. No 1.5σ shift is added. A dash indicates an unavailable value.</p>'+
 table('Normality · Anderson–Darling',['A²','Approx. P','α'],[[normal.ad,normal.pv<.0001?'&lt; 0.0001':normal.pv,.05]])
}
export function capabilityPlot(m,title,color,y){
 const {all:{v,n,m:mean},l,t,u,within,overall}=m
 const sd=Math.max(within.sd,overall.sd)
 const bins=Math.ceil(Math.sqrt(n)),width=(v[n-1]-v[0])/bins
 const counts=Array(bins).fill(0)
 v.forEach(x=>counts[Math.min(bins-1,Math.floor((x-v[0])/width))]++)
 const left=Math.min(l,v[0],mean-3.6*sd),right=Math.max(u,v[n-1],mean+3.6*sd)
 const X=x=>104+604*(x-left)/(right-left)
 const density=(x,s)=>n*width*jStat.normal.pdf(x,mean,s)
 const max=Math.ceil(Math.max(...counts,density(mean,within.sd),density(mean,overall.sd))*1.08)
 const Y=q=>387-275*q/max
 const text=(x,y,s,size=13,fill='#20374b')=>'<text x="'+x+'" y="'+y+'" fill="'+fill+'" font-size="'+size+'">'+esc(s)+'</text>'
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 492" role="img" aria-label="'+esc(title)+'" font-family="Arial" text-anchor="middle"><rect width="800" height="492" fill="white"/>'+text(400,28,title.slice(0,66),19)+
 '<path d="M245 54h38" stroke="#b52d2d" stroke-width="2"/><path d="M433 54h38" stroke="#103e84" stroke-width="2" stroke-dasharray="6 4"/>'+text(326,59,'Overall')+text(528,59,m.combined?'B/W':'Within')+
 '<text transform="translate(23 248) rotate(-90)" fill="#20374b" font-size="14">Frequency</text>'
 for(let i=0;i<=5;i++){
  const q=Math.round(max*i/5)
  svg+='<path d="M72 '+Y(q)+'H740" stroke="#dde3eb"/>'+text(54,Y(q)+4,q)+text(104+i*604/5,410,fmt(left+i*(right-left)/5))
 }
 counts.forEach((q,i)=>{
  const a=v[0]+i*width
  svg+='<rect x="'+X(a)+'" y="'+Y(q)+'" width="'+(X(a+width)-X(a))+'" height="'+(387-Y(q))+'" fill="'+color+'" fill-opacity=".32" stroke="'+color+'"><title>'+fmt(a)+' to '+fmt(a+width)+' · '+q+'</title></rect>'
 })
 for(const [s,c,dash] of [[overall.sd,'#b52d2d','none'],[within.sd,'#103e84','6 4']]){
  const points=Array.from({length:401},(_,i)=>{const x=Math.min(right,Math.max(left,mean+s*(i-200)/40));return X(x)+','+Y(density(x,s))})
  svg+='<polyline points="'+points.join(' ')+'" stroke="'+c+'" stroke-width="2.3" stroke-dasharray="'+dash+'" fill="none"/>'
 }
 for(const [x,label,c] of [[l,'LSL','#a82b24'],[u,'USL','#a82b24'],[t,'Target','#147654']]){
  svg+='<path stroke="'+c+'" stroke-width="1.6" stroke-dasharray="5 4" d="M'+X(x)+' 105V387"/>'+text(X(x),label==='Target'?82:99,label,13,c)
 }
 return svg+text(400,437,y.slice(0,60),15)+text(400,468,'Cp '+fmt(within.spread)+'    ·    Cpk '+fmt(within.pk)+'    ·    Pp '+fmt(overall.spread)+'    ·    Ppk '+fmt(overall.pk)+'    ·    Cpm '+fmt(m.cpm),14)+'</svg>'
}
