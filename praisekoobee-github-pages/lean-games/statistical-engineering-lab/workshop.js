import {overview,overviewPlot} from './overview.js?v=life52'
import {variableRoles} from './teaching.js?v=learn46'
import {johnson,johnsonGraph} from './johnson.js?v=j41'
import {multi,multiRun,multiFile,treePlot} from './multiLab.js?v=multi40'
import {lifeFiles,life} from './lifeLab.js?v=qa20261228'
import {plans,quality,bones} from './qualityLab.js?v=var45'
import {joint,jointChart} from './multivariateSPC.js?v=joint36'
import {regress,regression} from './regressionLab.js?v=reg35'
import {advanced,anova} from './advancedAnova.js?v=av34'
import {control,controlPlot} from './control.js?v=bw33'
import {capability,capabilityPlot} from './capability.js?v=bw33'
const rollStudy=k=>['imrr','between','bwcap'].includes(k)
import {msaPlot} from './msa.js?v=msa32'
import {sampleFiles,gaugeStudy,acceptancePlot} from './gauges.js?v=checks56'
import {monitoring,graphic} from './graphics.js?v=checks56'
import {predictive} from './predictive.js?v=graph29'
import {modules} from './modules.js?v=life52'
import {esc} from './plot.js?v=steps23'
import {fmt} from './methods.js?v=qa20261228'

export const lessonsPlus=modules.map(([family,key,topic,url,cols,question,guide,formula,quiz,right,wrong,path,field,why])=>{
 const name=['Equivalence','Control charts','Time series'].includes(family)?family+' · '+topic:topic
 return {file:key==='johnson'?['Pipe-CoatWeight.csv',['Coat_g_m2']]:multi[key]?multiFile:lifeFiles[key]?lifeFiles[key]:plans[key]?plans[key]:joint.includes(key)?['Pipe-Dimensions.csv',['OD_mm','Wall_mm','Sample']]:regress.includes(key)?['Pipe-Cure.csv',['Cure_min','Coating_um','Pull_MPa','Grade','Defect','Thickness_mm']]:advanced[key]?['Pipe-Welds.csv',['Strength_MPa','Procedure','Coil','Heat_kJ','Hardness_HV']]:rollStudy(key)?['Pipe-Rolls.csv',['Roll','Coating_um']]:sampleFiles[key],family,key,field,topic,url,cols,question,guide,formula,path,name,lesson:[name,path,guide,guide,quiz,right,wrong,why||guide],
 param:({johnson:['P-value criterion',.1],accelerate:['Use temperature (°C)',40],demoLife:['Confidence (%)',95],claims:['Forecast months',12],growth:['Observation end (h)',1000],variablesPlan:['Lot size',2500],crossover:['Equivalence margin',.05],mewma:['Upper control limit',10],selection:['Alpha to enter and remove',.15],saturate:['Starting rate',.3],analytic:['Lower tolerance limit',4.95],stage:['Last row before intervention',30],cartC:['Tree depth',3],cartR:['Tree depth',3],validateTree:['Tree depth',3],forest:['Trees',50],roc:['Trees',50],boost:['Trees',30],seed:['Seed',27],random:['Seed',27],rate:['Null rate',.03],subset:['Review threshold',5],recode:['Review threshold',5],cdf:['Threshold',5],pdf:['Evaluation point',5],inv:['Probability',.95],sign:['Median under H₀',5],wilcox:['Center under H₀',5],predict:['New X',5.05],eq1:['Margin ±',.05],eq2:['Margin ±',.05],eqp:['Margin ±',.05],boot:['Seed',27],perm:['Seed',27]})[key]}
})
export function setup(extra,columns,$,sample){
 const {cols,param,key}=extra
 $('by').hidden=cols.length<2
 $('gageExtra').parentElement.hidden=cols.length<3
 $('special').hidden=true
 $('xlabel').textContent='Second column (X)'
 $('ylabel').textContent='Input (Y)'
 $('gageExtraLabel').textContent=key==='fried'?'Block':'Third column (X₂)'
 $('param').hidden=!param
 if(param){$('nullLabel').textContent=param[0];$('target').value=param[1]}
 if(key==='johnson'){
  $('ylabel').textContent='Measurement (Y)'
 }else if(multi[key]){
  cols.forEach((c,i)=>$(['ylabel','xlabel','gageExtraLabel'][i]).textContent=key==='lda2'&&!i?'Group (Y)':'Variable '+(i+1))
 }else if(lifeFiles[key]){
  const names=key==='overview'?['Time (sample 1)','Event (sample 1)','Time (sample 2)','Event (sample 2)']:lifeFiles[key][1]
  if(key==='overview'){
   $('standardCol').parentElement.hidden=false
   $('lifeOptions').hidden=false
  }
  cols.forEach((c,i)=>$(['ylabel','xlabel','gageExtraLabel','standardLabel'][i]).textContent=names[c].replaceAll('_',' '))
 }else if(plans[key]){
  $('confidence').hidden=key!=='precisionN'
  $('standardCol').parentElement.hidden=cols.length<4
  const names={precisionN:['Planning standard deviation','Margin of error'],fishbone:['Potential cause','Category','Verification action'],variablesPlan:['AQL (ppm)','RQL (ppm)','Lower specification limit','Historical standard deviation'],crossover:['Period 1','Period 2','Sequence']}[key]
  names.forEach((v,i)=>$(['ylabel','xlabel','gageExtraLabel','standardLabel'][i]).textContent=v)
 }else if(joint.includes(key)){
  $('ylabel').textContent='Characteristic (X₁)'
  $('xlabel').textContent='Characteristic (X₂)'
  $('gageExtraLabel').textContent='Subgroup ID'
 }else if(regress.includes(key)){
  $('ylabel').textContent='Response (Y)'
  $('xlabel').textContent='Predictor (X₁)'
  $('gageExtraLabel').textContent='Predictor (X₂)'
 }else if(advanced[key]){
  $('ylabel').textContent=key==='multiY'?'Response (Y₁)':'Response (Y)'
  $('xlabel').textContent='Factor (X₁)'
  $('gageExtraLabel').textContent=advanced[key]
 }else if(rollStudy(key)){
  $('ylabel').textContent='Measurement (Y)'
  $('xlabel').textContent='Subgroup ID (X)'
  $('capSettings').hidden=key!=='bwcap'
 }else if(extra.file){
  $('standardCol').parentElement.hidden=cols.length<4
  $('ylabel').textContent=key==='stations'?'Measurement (Y)':'Accepted out of 20 (Y)'
  $('xlabel').textContent=key==='stations'?'Part (X₁)':'Reference (X)'
  $('gageExtraLabel').textContent=key==='stations'?'Operator (X₂)':'Part ID'
 }
 if(sample)cols.forEach((c,i)=>$(['response','factor','gageExtra','standardCol'][i]).value=c)
}
export function guidePlus(a,columns){
 const vars=a.cols.map((c,i)=>variableRoles(a)[i]+' = '+esc((a.file?.[1]||columns)[c])).join(' · ')
 const opt=a.param?' Default '+a.param.join(' = ')+'.':''
 return '<div class="procedure"><p class="note">'+a.path+'</p><ol><li>Open the <a href="'+(a.file?.[0]||'Pipe-Operations.csv')+'" download>example worksheet</a>. Preserve its original row order.</li><li>'+vars+'. '+(a.key==='fried'?'Use X as treatment and X₂ as block. ':['mw','perm'].includes(a.key)?'Unstack Y by X for separate sample columns. ':a.key==='fisher'?'Select Fisher’s exact test under Other Stats. ':'')+a.guide+opt+'</li><li>Run the command and compare the result with the lab. Published examples may use different data, estimators or defaults.</li></ol><a target="_blank" rel="noopener" href="https://support.minitab.com/en-us/minitab/help-and-how-to/'+a.url+'">Minitab Support ↗</a></div>'
}
const sum=a=>a.reduce((s,v)=>s+v,0),avg=a=>sum(a)/a.length,sq=x=>x*x,ss=a=>{const m=avg(a);return sum(a.map(x=>sq(x-m)))},variance=a=>ss(a)/(a.length-1)
const sorted=a=>a.slice().sort((a,b)=>a-b),unique=a=>[...new Set(a)],med=a=>jStat.median(a)
const seq=n=>Array.from({length:n},(_,i)=>i)
function ranks(a){
 const b=sorted(a)
 return a.map(v=>1+(b.indexOf(v)+b.lastIndexOf(v))/2)
}
const ties=a=>sum(unique(a).map(v=>{const t=a.filter(x=>x===v).length;return t**3-t}))
const requireValue=(v,msg='Insufficient variation. Check the selected columns.')=>{if(!v)throw Error(msg)}
const show=v=>typeof v==='number'?fmt(v):esc(v??'')
export function workshop(a,rows,headers,indices,param,specs=[47,50,53],level=95,distribution="Lognormal"){
 const {key:k,cols,family}=a,is=(...keys)=>keys.includes(k)
 const n=rows.length,I=seq(n),ids=indices.slice(0,cols.length)
 requireValue(n>=4&&new Set(ids).size===cols.length&&ids.every(i=>headers[i]),'Select distinct input columns and at least four rows.')
 if(k==="overview")return overview(rows,ids,headers,distribution)
 if(a.param)requireValue(Number.isFinite(param),'Supply a finite parameter.')
 const [yn,xn,zn]=ids.map(i=>headers[i])
 const col=(j,cat)=>rows.map((r,i)=>{
  const s=r[ids[j]]?.trim()
  if(k==='missing')return s
  requireValue(s&&s!=='*'&&(cat||Number.isFinite(+s)),'Check '+headers[ids[j]]+' in row '+(i+1)+'. Supply complete '+(cat?'categories.':'numeric values.'))
  return cat?s:+s
 })
 const cat=multi[k]?.includes(0)||is('fishbone','ordinal3','nominal3','missing','bar','pie','tally','pareto','fit','chi','cross','fisher'),group=multi[k]?.includes(1)||is('fishbone')||advanced[k]||rollStudy(k)||is('stations','vari','panels','tukey','games','aggregate','split','balanced','heat','chi','cross','fisher','unstack','interval','store','main','interaction','mw','mood','kw','fried','eq2','perm','welch')
 const y=col(0,cat),x=ids.length>1?col(1,group):[],z=ids.length>2?col(2,multi[k]?.includes(2)||is('fishbone','crossover')||joint.includes(k)||is('nested2','fixed2','randomBlock','analytic','stations','fried','interaction','balanced','heat','vari')):[]
 const m=cat?0:avg(y),s=cat?0:Math.sqrt(variance(y)),X=I.map(i=>i+1)
 const groups=group?unique(x):[],parts=groups.map(g=>I.filter(i=>x[i]===g)),G=parts.map(p=>p.map(i=>y[i])),g=groups.length
 if(group&&!rollStudy(k)&&k!=='stations')requireValue(g>=2&&g<=30,'Select a factor with 2–30 levels.')
 let html='',tables=[],note='',chart={x:X,y,kind:'line',xlabel:'Observation',ylabel:yn}
 const table=(title,heads,data)=>{
  tables.push([title,heads,data])
  const markup='<div class="scroll"><table><thead><tr>'+heads.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+data.map(r=>'<tr>'+r.map(v=>'<td>'+show(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
  html+='<h3>'+esc(title)+'</h3>'+(data.length>12?'<details><summary>Inspect '+data.length+' rows</summary>'+markup+'</details>':markup)
 }
 function stats(obj,title='Statistics'){table(title,Object.keys(obj),[Object.values(obj)])}
 function test(obj,p,warning=''){
  requireValue(Number.isFinite(p))
  p=Math.max(0,Math.min(1,p))
  stats({...obj,'P-Value':p<.0005?'<0.0005':p},'Test')
  note=(p<.05?'Reject H₀ at α = 0.05.':'Insufficient evidence to reject H₀ at α = 0.05.')+' '+warning
 }
 const normalP=z=>2*jStat.normal.cdf(-Math.abs(z),0,1)
 const chiP=(v,df)=>1-jStat.chisquare.cdf(Math.max(0,v),df)
 function categories(labels,values,ylabel='Count',kind='bar'){
  requireValue(labels.length<=60,'Use at most 60 categories for this display.')
  chart={x:labels.map((_,i)=>i+1),labels,y:values,kind,xlabel:group?xn:yn,ylabel}
 }
 function transform(values,label){
  chart.y=values;chart.ylabel=label
  table('Worksheet results',['Row',yn,label],I.map(i=>[i+1,y[i],values[i]]))
 }
 function histogram(values,label){
  const lo=Math.min(...values),w=(Math.max(...values)-lo)/24||1,b=seq(24).map(()=>0)
  values.forEach(v=>b[Math.min(23,Math.floor((v-lo)/w))]++)
  chart={kind:'bar',x:b.map((_,i)=>lo+(i+.5)*w),y:b,xlabel:label,ylabel:'Frequency'}
 }
 const dist=v=>jStat.normal.cdf(v,m,s)
 if(k==='johnson'){
  const result=johnson(y,param,table)
  chart=result.chart;note=result.note
 }else if(multi[k]){
  const result=multiRun(k,[y,x,z].slice(0,ids.length),[yn,xn,zn].slice(0,ids.length),table)
  chart=result.chart;note=result.note
 }else if(lifeFiles[k]){
  const result=life(k,y,x,z,param,table,stats)
  chart=result.chart;note=result.note
 }else if(plans[k]){
  const result=quality(k,y,x,z,ids.length>3?col(3,false):[],param,table,level)
  chart=result.chart;note=result.note
 }else if(joint.includes(k)){
  const result=jointChart(k,y,x,z,yn,xn,zn,param,table)
  chart=result.chart;note=result.note
 }else if(regress.includes(k)){
  const result=regression(k,y,x,z,yn,xn,zn,table,param)
  chart=result.chart;note=result.note
 }else if(advanced[k]){
  const result=anova(k,y,x,z,yn,xn,zn,table,stats)
  chart=result.chart;note=result.note
 }else if(rollStudy(k)){
  const size=G[0].length
  requireValue(g>=3&&size>=2&&size<=100&&parts.every(p=>p.length===size&&p.at(-1)-p[0]===size-1),'Use at least three consecutive subgroups of equal size (2–100 readings each). Keep each ID together.')
  const within=control(size<=8?28:29,rows,ids[0],size)
  const means=control(27,G.map(v=>[String(avg(v))]),0,1)
  const panels=[...means.panels,within.panels[1]]
  panels[0].name='Subgroup Mean'
  const w=k==='bwcap'?Math.sqrt(avg(G.map(v=>variance(v)))):within.sigma,b=Math.sqrt(Math.max(0,means.sigma**2-w*w/size)),bw=Math.hypot(w,b)
  stats({Subgroups:g,Size:size,'Within σ':w,'Between σ':b,'B/W σ':bw,'Overall σ':s},'Process variation')
  table('Control limits · Test 1',['Chart','LCL','Center','UCL','Flagged IDs'],panels.map(p=>[p.name,p.lo,p.center,p.hi,p.flags.map(i=>x[(i-1)*size]).join(', ')||'None']))
  note=panels.some(p=>p.flags.length)?'Investigate flagged subgroups before using these estimates for release.':'No Test 1 signals. Verify independence and stable variation over a longer run.'
  if(k==='bwcap'){
   const fit=capability(rows,ids[0],size,...specs,bw)
   const {within:c,overall:o,observed}=fit
   stats({LSL:fit.l,Target:fit.t,USL:fit.u,Mean:m,N:n},'Process data')
   stats({Cp:c.spread,CPL:c.lower,CPU:c.upper,Cpk:c.pk},'Potential capability · B/W')
   stats({Pp:o.spread,PPL:o.lower,PPU:o.upper,Ppk:o.pk,Cpm:fit.cpm},'Overall capability')
   table('Performance in parts per million',['Tail','Observed','Expected B/W','Expected overall'],['Below LSL','Above USL','Total'].map((label,i)=>[label,...[observed,c.tails,o.tails].map(v=>1e6*(i===2?v[0]+v[1]:v[i]))]))
   if(fit.normal.pv<.05)note+=' The Anderson–Darling test indicates nonnormality. Treat normal tail predictions as exploratory.'
   chart={bwFit:fit,yn}
  }else{
   chart={bwPanels:panels}
   if(k==='between')note+=' Between-roll differences account for '+(100*(b/bw)**2).toFixed(1)+'% of combined variance. Compare coil suppliers and coating settings before assigning a cause.'
   table('Subgroup details',[xn,'Mean','Moving range',panels[2].name],G.map((v,i)=>[x[i*size],...panels.map(p=>p.values[i+1-p.offset]??'—')]))
  }
 }else if(is('stations','analytic')){
  const result=gaugeStudy(k,rows,ids,param,table,stats)
  chart=result.chart;note=result.note
 }else if(is('rareG','rareT','stage')){
  chart=monitoring(k,y,param,stats,table);note=chart.note
 }else if(is('matrixPlot','marginal','panels','contour','surface')){
  const series=k==='panels'?[y]:k==='marginal'?[y,x]:[y,x,z],names=[yn,xn,zn]
  requireValue(series.every(v=>ss(v)>0),'Each measurement must vary.')
  chart={style:k,series,names,groups,factor:x}
  if(k==='panels'){
   requireValue(g<=12,'Use at most twelve panels.')
   table('Panel summaries',[xn,'N','Mean','StDev'],G.map((v,i)=>[groups[i],v.length,avg(v),v.length>1?Math.sqrt(variance(v)):'—']))
  }else{
   table('Variable ranges',['Name','Minimum','Mean','Maximum'],series.map((v,i)=>[names[i],Math.min(...v),avg(v),Math.max(...v)]))
   const centered=series.map(v=>{const m=avg(v);return v.map(t=>t-m)})
   table('Correlations',['Variable',...names.slice(0,series.length)],centered.map((v,i)=>[names[i],...centered.map(w=>sum(v.map((t,j)=>t*w[j]))/Math.sqrt(sum(v.map(sq))*sum(w.map(sq))))]))
  }
 }else if(k==='runs'){
  const median=med(y),signs=y.map(v=>Math.sign(v-median)).filter(Boolean),directions=y.slice(1).map((v,i)=>Math.sign(v-y[i])).filter(Boolean)
  const count=v=>v.filter((t,i)=>!i||v[i-1]!==t).length
  stats({Median:median,'Runs around median':count(signs),'Runs up or down':count(directions),'Ties at median':n-signs.length})
  chart.refs=[median]
 }else if(k==='arima'){
  requireValue(n>=8,'Use at least eight equally spaced observations.')
  const lag=y.slice(0,-1),values=y.slice(1),u=avg(lag),v=avg(values)
  requireValue(ss(lag)>0)
  const phi=sum(lag.map((t,i)=>(t-u)*(values[i]-v)))/ss(lag),b=v-phi*u
  const fit=lag.map(t=>b+phi*t),e=fit.map((t,i)=>values[i]-t),sd=Math.sqrt(sum(e.map(sq))/(n-3))
  stats({Constant:b,'AR(1)':phi,'Residual StDev':sd},'Conditional least squares')
  let next=y.at(-1),w=0
  const forecast=seq(5).map(i=>{
   next=b+phi*next;w=1+phi*phi*w
   const half=1.96*sd*Math.sqrt(w)
   return [n+i+1,next,next-half,next+half]
  })
  table('Forecasts · approximate 95% prediction intervals',['Period','Forecast','Lower','Upper'],forecast)
  table('Residuals',['Period','Fit','Error'],fit.map((t,i)=>[i+2,t,e[i]]))
  chart.other=[null,...fit];chart.otherName='AR(1) fit'
  note=(Math.abs(phi)>=1?'Nonstationary estimate. Reconsider differencing. ':'Check residual autocorrelation. ')+'Intervals assume Gaussian innovations and fixed fitted coefficients.'
 }else if(k==='accept'){
  requireValue(y.every(v=>v>=0&&v<=1),'Use defect fractions from zero to one.')
  const prob=(size,c,p)=>p<=0?1:p>=1?0:jStat.binomial.cdf(c,size,p)
  let size=1,c=0
  for(;size<=1000;size++){
   while(c<size&&prob(size,c,.01)<.95)c++
   if(prob(size,c,.06)<=.1)break
  }
  requireValue(size<=1000)
  stats({Sample:size,Accept:c,Reject:c+1,'Producer risk':1-prob(size,c,.01),'Consumer risk':prob(size,c,.06)})
  const grid=sorted(y)
  chart={x:grid,y:grid.map(v=>prob(size,c,v)),kind:'line',probability:true,xlabel:'Fraction defective',ylabel:'Probability of acceptance'}
  note='Randomly inspect '+size+' units. Accept at most '+c+' defectives. This example assumes independent units in a large lot.'
 }else
 if(family==='Predictive analytics'){
  const result=predictive(k,y,[x,z],[xn,zn],param,table,stats)
  chart=result.chart;note=result.note
 }else if(k==='missing'){
  const counts=rows.map(r=>ids.filter(i=>!r[i]?.trim()||r[i].trim()==='*').length)
  stats({Rows:n,'Complete pairs':counts.filter(t=>t===0).length,'Missing cells':sum(counts)})
  categories(['Complete','One missing','Both missing'],[0,1,2].map(v=>counts.filter(c=>c===v).length))
 }else if(is('copy','validate')){
  transform(k==='copy'?y:y.map(v=>+(v<4.7||v>5.3)),k==='copy'?'Copy':'Review flag')
  if(k==='validate')stats({Flagged:sum(chart.y),Reviewed:n})
 }else if(is('random','seed')){
  requireValue(Number.isSafeInteger(param),'Use a whole-number seed.')
  let state=param>>>0
  const values=I.map(()=>{state=(1664525*state+1013904223)>>>0;return jStat.normal.inv((state+.5)/4294967296,k==='seed'?0:m,k==='seed'?1:s)})
  if(k==='random')requireValue(s>0)
  transform(values,'Simulated')
  stats({Seed:param,Mean:avg(values),StDev:Math.sqrt(variance(values))})
 }else if(is('matrix','bubble','corr')){
  chart={x,y,kind:'scatter',xlabel:xn,ylabel:yn}
  if(k==='bubble'){
   requireValue(z.every(v=>v>0),'Use positive bubble sizes.')
   chart.area=z;chart.sizeLabel=zn
   stats({N:n,'Minimum size':Math.min(...z),'Maximum size':Math.max(...z)})
  }else if(k==='matrix'){
   const xy=sum(I.map(i=>x[i]*y[i]))
   table('Transpose product',['Column',yn,xn],[[yn,sum(y.map(sq)),xy],[xn,xy,sum(x.map(sq))]])
  }else{
   requireValue(ss(x)>0&&s>0)
   const mx=avg(x),r=sum(I.map(i=>(x[i]-mx)*(y[i]-m)))/Math.sqrt(ss(x)*ss(y)),df=n-2
   test({N:n,'Pearson r':r,DF:df},2*jStat.studentt.cdf(-Math.abs(r)*Math.sqrt(df/Math.max(1e-16,1-r*r)),df),'H₀ is zero population correlation.')
  }
 }else if(is('aggregate','split')){
  table('Group summaries',[xn,'N','Total','Mean'],G.map((v,i)=>[groups[i],v.length,sum(v),avg(v)]))
  if(k==='split')parts.forEach((p,i)=>table(groups[i],headers,p.map(j=>rows[j])))
  else stats({'Weighted mean':m,N:n})
  categories(groups,k==='split'?G.map(v=>v.length):G.map(avg),k==='split'?'Count':'Mean '+yn)
 }else if(k==='rate'){
  requireValue(y.every(Number.isInteger)&&Math.min(...y)>=0&&x.every(v=>v>0)&&param>0,'Enter nonnegative integer counts, positive exposures and a positive null rate.')
  const d=sum(y),ex=sum(x),lambda=param*ex
  stats({Events:d,Exposure:ex,Rate:d/ex,'Lower 95%':d?jStat.chisquare.inv(.025,2*d)/(2*ex):0,'Upper 95%':jStat.chisquare.inv(.975,2*d+2)/(2*ex)})
  test({'Null rate':param},2*Math.min(1-jStat.lowRegGamma(d+1,lambda),d?jStat.lowRegGamma(d,lambda):1),'Two-sided exact Poisson test.')
  chart.y=y.map((v,i)=>v/x[i]);chart.refs=[param];chart.ylabel='Events per exposure unit'
 }else if(k==='oc'){
  requireValue(y.every(v=>v>=0&&v<=1),'Use defect fractions from zero to one.')
  const grid=sorted(y),plan=(n,c)=>grid.map(p=>p===0?1:p===1?0:jStat.binomial.cdf(c,n,p))
  chart={probability:true,x:grid,y:plan(50,1),other:plan(100,2),primary:'n = 50, c = 1',otherName:'n = 100, c = 2',kind:'line',xlabel:'Fraction defective',ylabel:'Acceptance probability'}
  table('Operating characteristics',['Fraction defective','n = 50, c = 1','n = 100, c = 2'],grid.map((v,i)=>[v,chart.y[i],chart.other[i]]))
 }else if(is('tukey','games')){
  requireValue(G.every(v=>v.length>=2&&variance(v)>0),'Each group must have at least two distinct observations.')
  const pooled=sum(G.map(ss))/(n-g),pairs=[]
  for(let i=0;i<g;i++)for(let j=i+1;j<g;j++){
   const u=G[i],v=G[j],d=avg(u)-avg(v),a=variance(u)/u.length,b=variance(v)/v.length
   const df=k==='tukey'?n-g:sq(a+b)/(sq(a)/(u.length-1)+sq(b)/(v.length-1))
   const se=Math.sqrt((k==='tukey'?pooled*(1/u.length+1/v.length):a+b)/2)
   const half=jStat.tukey.inv(.95,g,df)*se
   requireValue(Number.isFinite(half),'The studentized range requires more residual degrees of freedom.')
   pairs.push([groups[i]+' − '+groups[j],d,df,d-half,d+half,Math.max(0,1-jStat.tukey.cdf(Math.abs(d)/se,g,df))])
  }
  table('Simultaneous comparisons',['Pair','Difference','DF','Lower 95%','Upper 95%','Adjusted P'],pairs)
  categories(pairs.slice(0,15).map(r=>r[0]),pairs.slice(0,15).map(r=>r[1]),'Difference','scatter')
  chart.margin=pairs.slice(0,15).map(r=>r[4]-r[1]);chart.refs=[0]
  if(pairs.length>15)note='The figure shows the first 15 contrasts. The table contains all pairs.'
 }else if(is('balanced','heat')){
  const levels=unique(z),h=levels.length
  requireValue(h>=2&&h<=12&&g<=15,'Use 2–15 row levels and 2–12 column levels.')
  const grid=parts.map(p=>levels.map(l=>p.filter(i=>z[i]===l).map(i=>y[i])))
  requireValue(grid.flat().every(v=>v.length),'Supply at least one observation per cell.')
  const means=grid.map(r=>r.map(avg))
  table('Cell means',[xn,...levels],means.map((r,i)=>[groups[i],...r]))
  table('Cell counts',[xn,...levels],grid.map((r,i)=>[groups[i],...r.map(v=>v.length)]))
  chart={kind:'heat',grid:means,levels,groups,xlabel:zn,ylabel:xn}
  if(k==='balanced'){
   const rep=grid[0][0].length
   requireValue(rep>=2&&grid.flat().every(v=>v.length===rep),'Use equal replication of at least two per cell.')
   const A=h*rep*ss(G.map(avg)),B=g*rep*ss(levels.map((_,j)=>avg(means.map(r=>r[j]))))
   const E=sum(grid.flat().map(ss)),df=n-g*h,M=E/df
   requireValue(M>0)
   const terms=[[xn,A,g-1],[zn,B,h-1],[xn+' × '+zn,Math.max(0,ss(y)-E-A-B),(g-1)*(h-1)]]
   table('Analysis of variance',['Source','DF','SS','MS','F','P-Value'],[...terms.map(([label,v,d])=>[label,d,v,v/d,v/d/M,1-jStat.centralF.cdf(v/d/M,d,df)]),['Error',df,E,M],['Total',n-1,ss(y)]])
  }
 }else if(is('survive','weib','kmLife')){
  requireValue(y.every(v=>v>0)&&x.every(v=>v===1||v===0)&&sum(x)>0,'Use positive life times and an event indicator of 1 for failure or 0 for censoring. Include at least one failure.')
  let risk=n,S=1,greenwood=0,median=null,area=0,prev=0
  const times=unique(sorted(y)),pathX=[0],pathY=[1],events=sum(x)
  const life=times.map(t=>{
   const at=I.filter(i=>y[i]===t),d=sum(at.map(i=>x[i])),c=at.length-d
   area+=(t-prev)*S;prev=t
   pathX.push(t,t);pathY.push(S)
   S*=1-d/risk;pathY.push(S)
   if(S<=.5&&median===null)median=t
   if(risk>d)greenwood+=d/(risk*(risk-d))
   const se=S*Math.sqrt(greenwood)
   const row=[t,risk,d,c,S,se,Math.max(0,S-1.96*se),Math.min(1,S+1.96*se)]
   risk-=at.length;return row
  })
  stats({Failures:events,Censored:n-events,Median:median??'Not reached','Restricted mean':area,'Through time':prev},'Kaplan–Meier estimates')
  chart={x:pathX,y:pathY,kind:'step',probability:true,xlabel:yn,ylabel:'Survival probability'}
  if(k==='weib'){
   const logs=y.map(Math.log),maxLog=Math.max(...logs),fail=sum(logs.map((v,i)=>v*x[i]))/events
   const weights=b=>logs.map(v=>Math.exp(b*(v-maxLog)))
   const score=b=>{const w=weights(b);return 1/b+fail-sum(w.map((v,i)=>v*logs[i]))/sum(w)}
   let l=.0001,u=1
   while(u<1e5&&score(u)>0)u*=2
   requireValue(score(u)<0&&events>=2,'Insufficient distinct failures to estimate the Weibull shape.')
   for(let i=0;i<70;i++){const t=(l+u)/2;if(score(t)>0)l=t;else u=t}
   const shape=(u+l)/2,scale=Math.exp(maxLog+Math.log(sum(weights(shape))/events)/shape)
   stats({Shape:shape,Scale:scale,B10:scale*(-Math.log(.9))**(1/shape),Median:scale*Math.log(2)**(1/shape)},'Weibull maximum likelihood')
   chart.other=pathX.map(t=>Math.exp(-((t/scale)**shape)));chart.otherName='Weibull fit';chart.primary='Kaplan–Meier'
  }
  table('Survival by time',['Time','At risk','Failed','Censored','S(t)','SE','Lower 95%','Upper 95%'],life)
  note='The restricted mean integrates survival only through '+fmt(prev)+'. The median requires survival to reach 50%.'
 }else if(is('binary','pois')){
  const bin=k==='binary',ex=bin?I.map(()=>1):z
  requireValue(x.length&&variance(x)>0&&ex.every(v=>v>0)&&y.every(v=>Number.isInteger(v)&&v>=0&&(!bin||v<=1))&&sum(y)>0&&(!bin||sum(y)<n),'Use variable X, valid counts, positive exposures and both outcomes for a binary response.')
  const mu=avg(x),sd=Math.sqrt(variance(x)),t=x.map(v=>(v-mu)/sd)
  let intercept=bin?Math.log(m/(1-m)):Math.log(sum(y)/sum(ex)),slope=0,info,fit,converged=false
  const link=v=>bin?1/(1+Math.exp(-v)):Math.exp(v)
  for(let it=0;it<80;it++){
   fit=t.map((v,i)=>ex[i]*link(intercept+slope*v))
   const w=fit.map(v=>bin?v*(1-v):v),A=sum(w),B=sum(w.map((v,i)=>v*t[i])),C=sum(w.map((v,i)=>v*t[i]*t[i])),D=A*C-B*B
   requireValue(D>1e-12&&Number.isFinite(D),'Fit unstable. Check separation and predictor spread.')
   const r=y.map((v,i)=>v-fit[i]),r0=sum(r),r1=sum(r.map((v,i)=>v*t[i]))
   const da=(C*r0-B*r1)/D,db=(A*r1-B*r0)/D
   info=[A,B,C,D]
   if(Math.abs(da)+Math.abs(db)<1e-9){converged=true;break}
   intercept+=da;slope+=db
  }
  requireValue(converged,'No convergence. Check for separation or extreme observations.')
  const [A,B,C,D]=info,b=slope/sd,b0=intercept-mu*b
  const se=[Math.sqrt((C+2*B*mu/sd+A*sq(mu/sd))/D),Math.sqrt(A/D)/sd]
  table('Coefficients',['Term','Coef','SE','Z','P-Value'],[b0,b].map((v,i)=>[i?xn:'Constant',v,se[i],v/se[i],normalP(v/se[i])]))
  stats({[bin?'Odds ratio':'Rate ratio']:Math.exp(b),'Lower 95%':Math.exp(b-1.96*se[1]),'Upper 95%':Math.exp(b+1.96*se[1]),'Pearson / DF':sum(fit.map((v,i)=>sq(y[i]-v)/(bin?v*(1-v):v)))/(n-2)})
  const order=I.slice().sort((a,b)=>x[a]-x[b])
  chart={probability:bin,x:order.map(i=>x[i]),y:order.map(i=>y[i]/ex[i]),other:order.map(i=>fit[i]/ex[i]),otherName:'Model',kind:'scatter',xlabel:xn,ylabel:bin?'Event':'Rate'}
 }else if(k==='best'){
  requireValue(n>=5&&s>0)
  const results=[[x],[z],[x,z]].map(predictors=>{
   const design=I.map(i=>[1,...predictors.map(v=>v[i])]),p=design[0].length
   const product=(r,q)=>sum(r.map((v,i)=>v*q[i])),tr=seq(p).map(j=>design.map(r=>r[j]))
   const matrix=tr.map(r=>tr.map(v=>product(r,v)))
   requireValue(Math.abs(jStat.det(matrix))>1e-10,'Predictors must vary independently.')
   const inv=jStat.inv(matrix),beta=inv.map(r=>product(r,tr.map(c=>product(c,y)))),e=design.map((r,i)=>y[i]-product(r,beta))
   const press=sum(design.map((r,i)=>sq(e[i]/(1-product(r,inv.map(v=>product(v,r)))))))
   requireValue(Number.isFinite(press),'A high-leverage point prevents leave-one-out prediction.')
   return [predictors.map(v=>v===x?xn:zn).join(' + '),100*(1-sum(e.map(sq))/ss(y)),100*(1-sum(e.map(sq))/(n-p)/sq(s)),press,100*(1-press/ss(y))]
  })
  table('All predictor subsets',['Terms','R² %','Adjusted R² %','PRESS','Predicted R² %'],results)
  categories(results.map(r=>r[0]),results.map(r=>r[3]),'PRESS')
  chart.xlabel='Predictors'
 }else
 if(is('rank','standard','row','calc','recode','lag','diff')){
  if(k==='standard')requireValue(s>0)
  transform(({rank:()=>ranks(y),standard:()=>y.map(v=>(v-m)/s),row:()=>y.map((v,i)=>(v+x[i])/2),calc:()=>y.map((v,i)=>v-x[i]),recode:()=>y.map(v=>+(v<param)),lag:()=>I.map(i=>i?y[i-1]:null),diff:()=>I.map(i=>i?y[i]-y[i-1]:null)})[k](),a.topic)
 }else if(is('sort','subset')){
  const order=k==='sort'?I.sort((i,j)=>y[i]-y[j]):I.filter(i=>y[i]<param)
  table('Selected rows',headers,order.map(i=>rows[i]))
  stats({Retained:order.length,Total:n})
  chart.y=order.length?order.map(i=>y[i]):y
  chart.x=chart.y.map((_,i)=>i+1)
  if(!order.length)note='No rows meet the condition. The graph shows the original data.'
 }else if(k==='stack'){
  const values=y.concat(x)
  table('Stacked worksheet',['Source','Reading'],values.map((v,i)=>[i<n?yn:xn,v]))
  chart={x:values.map((_,i)=>i+1),y:values,ylabel:'Reading',xlabel:'Stacked row',kind:'scatter'}
 }else if(k==='unstack'){
  table('Unstacked worksheet',groups,seq(Math.max(...G.map(v=>v.length))).map(i=>G.map(v=>v[i])))
  categories(groups,G.map(v=>v.length))
 }else if(k==='transpose'){
  table('Transposed worksheet',['Source',...X],[ [yn,...y],[xn,...x] ])
  chart.other=x;chart.otherName=xn
 }else if(k==='column'){
  stats({N:n,Mean:m,StDev:s,Variance:s*s,Minimum:Math.min(...y),Median:med(y),Maximum:Math.max(...y)})
  chart.refs=[m]
 }else if(is('pdf','cdf','inv')){
  requireValue(s>0)
  if(k==='inv')requireValue(param>0&&param<1,'Enter a probability between zero and one.')
  const q=k==='inv'?jStat.normal.inv(param,m,s):param,fn=k==='pdf'?v=>jStat.normal.pdf(v,m,s):dist
  stats({Mean:m,StDev:s,Value:q,[k==='pdf'?'Density':'Cumulative probability']:fn(q)})
  const axis=seq(121).map(i=>m+s*(i/15-4))
  chart={probability:k!=='pdf',x:axis,y:axis.map(fn),xlabel:yn,ylabel:k==='pdf'?'Density':'Probability',kind:'line',mark:q}
 }else if(is('dot','stem','ecdf','prob','sym')){
  const b=sorted(y),v=unique(b),counts=v.map(t=>y.filter(w=>w===t).length)
  if(k==='dot'){chart={x:b,y:b.map((v,i)=>i-b.indexOf(v)+1),kind:'scatter',xlabel:yn,ylabel:'Stack'};table('Frequencies',[yn,'Count'],v.map((t,i)=>[t,counts[i]]))}
  if(k==='stem'){
   const stems=new Map()
   for(const t of b){const num=Math.round(Math.abs(t)*100),key=(t<0?'−':'')+Math.floor(num/10);stems.set(key,(stems.get(key)||'')+num%10+' ')}
   table('Leaf unit = 0.01 · 50 | 2 means 5.02',['Stem','Leaves'],[...stems]);histogram(y,yn)
  }
  if(k==='ecdf'){
   chart={probability:true,x:b.flatMap(v=>[v,v]),y:I.flatMap(i=>[i/n,(i+1)/n]),kind:'line',xlabel:yn,ylabel:'Cumulative fraction'}
   table('Empirical distribution',[yn,'Fₙ'],v.map(t=>[t,(b.lastIndexOf(t)+1)/n]))
  }
  if(k==='prob'){
   requireValue(s>0)
   const scores=I.map(i=>jStat.normal.inv((i+.7)/(n+.4),0,1))
   chart={x:b,y:scores,kind:'scatter',xlabel:yn,ylabel:'Normal score',other:b.map(t=>(t-m)/s),otherName:'Normal fit'}
   stats({N:n,Mean:m,StDev:s})
  }
  if(k==='sym'){
   const h=seq(Math.floor(n/2)),d=h.map(i=>med(y)-b[i])
   chart={x:d,y:h.map(i=>b[n-1-i]-med(y)),kind:'scatter',xlabel:'Below median',ylabel:'Above median',other:d,otherName:'Equality'}
   stats({Median:med(y),Pairs:h.length})
  }
 }else if(is('tally','fit','bar','pie','pareto')){
  const labels=unique(y),count=v=>y.filter(t=>t===v).length
  if(k==='pareto')labels.sort((u,v)=>count(v)-count(u))
  const freq=labels.map(count),cum=freq.map((_,i)=>sum(freq.slice(0,i+1))*100/n)
  categories(labels,freq,'Count',k==='pie'?'pie':'bar')
  if(k==='pareto')chart.cumulative=cum
  table('Frequencies',[yn,'Count','Percent','Cum %'],labels.map((v,i)=>[v,freq[i],100*freq[i]/n,cum[i]]))
  if(k==='fit'){
   requireValue(freq.length>1)
   const v=sum(freq.map(o=>sq(o-n/freq.length)/(n/freq.length)))
   test({'Chi-Square':v,DF:freq.length-1,Expected:n/freq.length},chiP(v,freq.length-1),n/freq.length<5?'Small expected counts. Treat the approximation cautiously.':'H₀ assumes equal shares.')
  }
 }else if(is('chi','cross','fisher','mood')){
  const values=k==='mood'?y.map(v=>v>med(y)?'Above':'At or below'):y,levels=unique(values)
  requireValue(levels.length>=2&&levels.length<=30,'Use 2–30 response categories.')
  const cells=parts.map(p=>levels.map(l=>p.filter(i=>values[i]===l).length)),totals=levels.map((_,j)=>sum(cells.map(r=>r[j])))
  const expected=parts.map(p=>totals.map(v=>v*p.length/n))
  table('Observed counts',[xn,...levels,'Total'],cells.map((r,i)=>[groups[i],...r,parts[i].length]))
  table('Expected counts',[xn,...levels],expected.map((r,i)=>[groups[i],...r]))
  table('Row percentages',[xn,...levels],cells.map((r,i)=>[groups[i],...r.map(t=>100*t/parts[i].length)]))
  categories(groups,cells.map((r,i)=>100*r[0]/parts[i].length),'% '+levels[0])
  const df=(g-1)*(levels.length-1),v=sum(cells.map((r,i)=>sum(r.map((o,j)=>sq(o-expected[i][j])/expected[i][j]))))
  if(k==='fisher'){
   requireValue(g===2&&levels.length===2,'Fisher requires exactly two categories in each column.')
   const lf=[0];for(let i=1;i<=n;i++)lf[i]=lf[i-1]+Math.log(i)
   const choose=(n,r)=>lf[n]-lf[r]-lf[n-r],r=parts[0].length,c=totals[0]
   const logp=t=>choose(r,t)+choose(n-r,c-t)-choose(n,c),obs=logp(cells[0][0])
   let p=0
   for(let t=Math.max(0,c+r-n);t<=Math.min(r,c);t++)if(logp(t)<=obs+1e-9)p+=Math.exp(logp(t))
   test({N:n,'Table probability':Math.exp(obs)},p,'Two-sided conditional test of independence.')
  }else if(k!=='cross')test({'Chi-Square':v,DF:df},chiP(v,df),expected.flat().some(t=>t<5)?'Expected counts below five. Check the approximation.':'H₀ assumes independence.')
 }else if(is('sign','wilcox','outlier')){
  requireValue(s>0)
  if(k==='outlier'){
   const d=y.map(v=>Math.abs(v-m)/s),G=Math.max(...d),t=Math.sqrt(n*(n-2)*G*G/Math.max(1e-15,sq(n-1)-n*G*G))
   test({N:n,Row:d.indexOf(G)+1,G},2*n*jStat.studentt.cdf(-t,n-2),'Two-sided Grubbs test for one outlier.')
   chart.refs=[m]
  }else{
   const d=y.map(v=>v-param).filter(v=>v!==0),r=ranks(d.map(v=>+Math.abs(v).toPrecision(12))),pos=d.filter(v=>v>0).length
   requireValue(d.length>0)
   chart.refs=[param]
   if(k==='sign')test({Below:d.length-pos,Equal:n-d.length,Above:pos,Median:med(y)},2*jStat.binomial.cdf(Math.min(pos,d.length-pos),d.length,.5),'Exact two-sided sign test.')
   else{
    const w=sum(r.filter((_,i)=>d[i]>0)),z=Math.max(0,Math.abs(w-sum(r)/2)-.5)/Math.sqrt(sum(r.map(sq))/4)
    test({N:d.length,'W+':w,'Absolute Z':z},normalP(z),'Normal approximation for the signed ranks.')
   }
  }
 }else if(is('vari','interval','store','main','interaction','welch','mw','kw','fried')){
  requireValue(G.every(v=>v.length>1),'Each level needs at least two readings.')
  const means=G.map(avg),ns=G.map(v=>v.length),vs=G.map(variance),margin=ns.map((v,i)=>jStat.studentt.inv(.975,v-1)*Math.sqrt(vs[i]/v))
  table('Descriptive statistics',[xn,'N','Mean','StDev','Median','Lower 95%','Upper 95%'],G.map((v,i)=>[groups[i],v.length,means[i],Math.sqrt(vs[i]),med(v),means[i]-margin[i],means[i]+margin[i]]))
  categories(groups,means,'Mean '+yn,k==='main'?'line':'scatter')
  if(is('interval','welch','store'))chart.margin=margin
  if(k==='main')chart.refs=[m]
  if(is('interaction','vari')){
   const levels=unique(z)
   requireValue(levels.length===2,'Select a second factor with two levels.')
   const values=levels.map(l=>parts.map(p=>avg(p.filter(i=>z[i]===l).map(i=>y[i]))))
   requireValue(values.flat().every(Number.isFinite),'Supply every factor combination.')
   chart.kind='line';chart.y=values[0];chart.other=values[1];chart.otherName=levels[1];chart.primary=levels[0]
   if(k==='vari'){chart.refs=[m];table('Shift means',[xn,'Mean'],groups.map((v,i)=>[v,means[i]]))}
   table('Cell means',[xn,...levels],groups.map((v,i)=>[v,values[0][i],values[1][i]]))
  }
  if(k==='welch'){
   requireValue(vs.every(v=>v>0))
   const w=vs.map((v,i)=>ns[i]/v),W=sum(w),mw=sum(means.map((v,i)=>w[i]*v))/W
   const t=sum(w.map((v,i)=>sq(1-v/W)/(ns[i]-1)))/(g*g-1),df=1/(3*t)
   const F=sum(means.map((v,i)=>w[i]*sq(v-mw)))/(g-1)/(1+2*(g-2)*t)
   test({F,DF1:g-1,DF2:df},1-jStat.centralF.cdf(F,g-1,df),'H₀ assumes equal means.')
  }
  if(is('mw','kw','fried')){
   let r=ranks(y),corr=1-ties(y)/(n**3-n)
   if(k==='fried'){
    const blocks=unique(z)
    corr=1
    for(const b of blocks){
     const p=I.filter(i=>z[i]===b)
     requireValue(p.length===g&&unique(p.map(i=>x[i])).length===g,'Use one response per treatment and block.')
     const vals=p.map(i=>y[i]),br=ranks(vals)
     corr-=ties(vals)/(blocks.length*(g**3-g))
     p.forEach((i,j)=>r[i]=br[j])
    }
   }
   requireValue(corr>1e-10)
   const R=parts.map(p=>sum(p.map(i=>r[i])))
   categories(groups,R.map((v,i)=>v/ns[i]),'Mean rank')
   table('Ranks',[xn,'Sum','Mean'],groups.map((v,i)=>[v,R[i],R[i]/ns[i]]))
   if(k==='mw'){
    requireValue(g===2,'Select two independent groups.')
    const u=R[0]-ns[0]*(ns[0]+1)/2,prod=ns[0]*ns[1]
    test({W:R[0],U:u},normalP(Math.max(0,Math.abs(u-prod/2)-.5)/Math.sqrt(prod*(n+1)*corr/12)),'Two-sided normal approximation.')
   }else{
    const h=Math.max(0,(k==='fried'?12*sum(R.map(sq))/(n*(g+1))-3*n/g*(g+1):12*sum(R.map((v,i)=>v*v/ns[i]))/(n*(n+1))-3*(n+1))/corr)
    test({[k==='fried'?'S':'H']:h,DF:g-1},chiP(h,g-1),'Tie-adjusted chi-square approximation.')
   }
  }
 }else if(is('eq1','eq2','eqp')){
  requireValue(param>0,'Specify a positive equivalence margin.')
  let d,df=n-1,se
  if(k==='eq2'){
   requireValue(g===2&&G.every(v=>v.length>=2),'Use two groups with at least two observations each.')
   const q=G.map(v=>variance(v)/v.length)
   d=avg(G[0])-avg(G[1]);se=Math.sqrt(sum(q));df=sq(sum(q))/sum(q.map((v,i)=>v*v/(G[i].length-1)))
  }else{
   const v=y.map((t,i)=>t-(k==='eq1'?5:x[i]))
   d=avg(v);se=Math.sqrt(variance(v)/n)
  }
  requireValue(se>0)
  const lo=(d+param)/se,hi=(d-param)/se,p1=jStat.studentt.cdf(-lo,df),p2=jStat.studentt.cdf(hi,df),half=jStat.studentt.inv(.95,df)*se
  stats({Difference:d,SE:se,DF:df,'Lower 90%':d-half,'Upper 90%':d+half})
  table('Two one-sided tests',['Alternative','T','P-Value'],[['Difference > '+(-param),lo,p1],['Difference < '+param,hi,p2]])
  note=(Math.max(p1,p2)<.05?'Equivalence demonstrated':'Equivalence not established')+' at α = 0.05. '+(g?groups[0]+' minus '+groups[1]+'.':'')
  chart={x:[1],labels:['Difference'],y:[d],margin:[half],refs:[-param,param],kind:'scatter',ylabel:'90% interval',xlabel:'Equivalence margins'}
 }else if(is('boot','perm')){
  requireValue(Number.isSafeInteger(param),'Enter an integer seed.')
  let state=param>>>0
  const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
  if(k==='perm')requireValue(g===2,'Select two independent groups.')
  const observed=k==='boot'?m:avg(G[0])-avg(G[1])
  const vals=sorted(seq(2000).map(()=>{
   if(k==='boot')return avg(I.map(()=>y[Math.floor(random()*n)]))
   const v=y.slice()
   for(let i=n-1;i>0;i--){const j=Math.floor(random()*(i+1));[v[i],v[j]]=[v[j],v[i]]}
   return avg(v.slice(0,G[0].length))-avg(v.slice(G[0].length))
  }))
  histogram(vals,k==='boot'?'Resampled mean':'Permuted difference')
  if(k==='boot')stats({Mean:m,SE:Math.sqrt(variance(vals)),'Lower 95%':vals[49],'Upper 95%':vals[1949],Seed:param})
  else test({Difference:observed,Shuffles:2000,Seed:param},(1+vals.filter(t=>Math.abs(t)>=Math.abs(observed)-1e-12).length)/2001,'Monte Carlo result for exchangeable observations.')
 }else if(is('ewma','cusum','mac')){
  const sigma=avg(y.slice(1).map((v,i)=>Math.abs(v-y[i])))/1.128
  requireValue(sigma>0)
  let level=m,up=0,down=0
  const neg=[],stat=y.map((v,i)=>{
   if(k==='mac')return avg(y.slice(Math.max(0,i-2),i+1))
   if(k==='ewma')return level=.2*v+.8*level
   const d=(v-m)/sigma
   down=Math.min(0,down+d+.5);neg.push(down)
   return up=Math.max(0,up+d-.5)
  })
  const center=k==='cusum'?0:m,dist=X.map(t=>k==='cusum'?5:3*sigma*(k==='mac'?1/Math.sqrt(Math.min(3,t)):Math.sqrt((1-.8**(2*t))/9)))
  const high=dist.map(d=>center+d),low=dist.map(d=>center-d)
  const signals=I.filter(i=>stat[i]>high[i]||(neg[i]??stat[i])<low[i])
  chart={...chart,y:stat,high,low,refs:[center],signals,ylabel:a.topic}
  if(neg.length){chart.other=neg;chart.otherName='Lower sum'}
  stats({'Process mean':m,'Within σ':sigma,Signals:signals.length})
  table('Chart data',['Sample','Statistic',...(neg.length?['Lower sum']:[]),'Lower','Upper'],I.map(i=>[i+1,stat[i],...(neg.length?[neg[i]]:[]),low[i],high[i]]))
  note=signals.length?'Investigate samples '+signals.map(i=>i+1).join(', ')+'.':'No limit crossings under these settings.'
 }else if(is('acf','pacf','ccf')){
  const other=k==='ccf'?x:y,b=avg(other),den=Math.sqrt(ss(y)*ss(other)),h=Math.min(24,Math.floor(n/4))
  requireValue(den>0)
  const corr=l=>sum(I.map(i=>i-l<0||i-l>=n?0:(y[i]-m)*(other[i-l]-b)))/den
  const lags=k==='ccf'?seq(2*h+1).map(i=>i-h):X.slice(0,h),r=lags.map(corr)
  let phi=[]
  const vals=k!=='pacf'?r:r.map((v,i)=>{
   const denom=1-sum(phi.map((t,j)=>t*r[j]))
   requireValue(denom>1e-12)
   const last=(v-sum(phi.map((t,j)=>t*r[i-j-1])))/denom
   phi=[...phi.map((t,j)=>t-last*phi[i-j-1]),last]
   return last
  })
  const limit=1.96/Math.sqrt(n)
  chart={x:lags,y:vals,kind:'bar',xlabel:'Lag',ylabel:a.topic,refs:[-limit,limit]}
  table('Lag statistics',['Lag','Coefficient'],lags.map((v,i)=>[v,vals[i]]))
  note='Approximate individual white-noise reference limits ±'+fmt(limit)+'. Inspect multiple lags cautiously.'
 }else if(is('trend','ma','ses','des','decomp','winters')){
  let fit=[],forecast
  if(k==='trend'){
   const slope=sum(X.map((v,i)=>(v-avg(X))*(y[i]-m)))/ss(X),b=m-slope*avg(X)
   fit=X.map(v=>b+slope*v);forecast=b+slope*(n+1)
   stats({Intercept:b,Slope:slope},'Linear trend')
  }else if(k==='ma'){
   fit=I.map(i=>i<3?null:avg(y.slice(i-3,i)));forecast=avg(y.slice(-3))
  }else if(k==='decomp'){
   requireValue(n>=12,'Supply three or more complete four-period cycles.')
   const centered=I.map(i=>i<2||i>n-3?null:(avg(y.slice(i-2,i+2))+avg(y.slice(i-1,i+3)))/2)
   const raw=seq(4).map(j=>avg(I.filter(i=>centered[i]!=null&&i%4===j).map(i=>y[i]-centered[i])))
   const seasonal=raw.map(v=>v-avg(raw)),adj=y.map((v,i)=>v-seasonal[i%4])
   const slope=sum(I.map((v,i)=>(v-avg(I))*(adj[i]-avg(adj))))/ss(I)
   fit=I.map(i=>avg(adj)+slope*(i-avg(I))+seasonal[i%4]);forecast=avg(adj)+slope*(n-avg(I))+seasonal[n%4]
   stats(Object.fromEntries(seasonal.map((v,i)=>['Season '+(i+1),v])),'Seasonal components')
  }else{
   const start=k==='ses'?1:k==='des'?2:8
   requireValue(n>start,'Supply more than two complete cycles.')
   let t=start===1?0:start===2?y[1]-y[0]:(avg(y.slice(4,8))-avg(y.slice(0,4)))/4
   let level=start===8?avg(y.slice(4,8))+1.5*t:y[start-1]
   const seasonal=seq(4).map(i=>start===8?y[i]-avg(y.slice(0,4))-(i-1.5)*t:0)
   fit=I.map(i=>{
    if(i<start)return null
    const pred=level+t+seasonal[i%4],old=level
    level=.2*(y[i]-seasonal[i%4])+.8*(level+t)
    if(start>1)t=.2*(level-old)+.8*t
    if(start===8)seasonal[i%4]=.2*(y[i]-level)+.8*seasonal[i%4]
    return pred
   })
   forecast=level+t+seasonal[n%4]
  }
  const errors=I.filter(i=>fit[i]!=null).map(i=>y[i]-fit[i])
  stats({Period:n+1,Forecast:forecast,MAD:avg(errors.map(Math.abs)),MSD:avg(errors.map(sq))},'Next period and in-sample errors')
  chart.other=fit;chart.otherName='Fitted'
  table('Model history',['Period','Actual','Fit','Residual'],I.map(i=>[i+1,y[i],fit[i],fit[i]==null?null:y[i]-fit[i]]))
 }else if(is('cov','multi','diag','predict','pca','km')){
  const mx=avg(x),vx=variance(x),cov=sum(x.map((v,i)=>(v-mx)*(y[i]-m)))/(n-1)
  chart={x,y,xlabel:xn,ylabel:yn,kind:'scatter'}
  if(k==='cov')table('Covariance matrix',['Variable',xn,yn],[[xn,vx,cov],[yn,cov,s*s]])
  else if(is('pca','km')){
   requireValue(vx>0&&s>0)
   const points=I.map(i=>[(x[i]-mx)/Math.sqrt(vx),(y[i]-m)/s])
   if(k==='pca'){
    const r=cov/Math.sqrt(vx)/s,sign=r<0?-1:1
    const scores=points.map(([u,v])=>[(u+sign*v)/Math.SQRT2,(u-sign*v)/Math.SQRT2])
    table('Eigenanalysis',['Component','Eigenvalue','Proportion',xn,yn],[1,-1].map((q,i)=>[i+1,1+q*Math.abs(r),(1+q*Math.abs(r))/2,1/Math.SQRT2,q*sign/Math.SQRT2]))
    chart={x:scores.map(p=>p[0]),y:scores.map(p=>p[1]),kind:'scatter',xlabel:'PC1',ylabel:'PC2'}
   }else{
    const d=(p,q)=>sq(p[0]-q[0])+sq(p[1]-q[1])
    let centers=[points[0],points.reduce((a,b)=>d(b,points[0])>d(a,points[0])?b:a)],labels=[]
    for(let it=0;it<100;it++){
     const next=points.map(p=>+(d(p,centers[1])<d(p,centers[0])))
     if(next.every((l,i)=>l===labels[i]))break
     labels=next
     requireValue(unique(labels).length===2)
     centers=[0,1].map(l=>[0,1].map(j=>avg(points.filter((_,i)=>labels[i]===l).map(p=>p[j]))))
    }
    chart.classes=labels
    table('Standardized centroids',['Cluster','N',xn,yn],centers.map((c,i)=>[i+1,labels.filter(v=>v===i).length,...c]))
    table('Membership',['Row','Cluster'],labels.map((v,i)=>[i+1,v+1]))
   }
  }else{
   requireValue(vx>0&&s>0)
   const A=I.map(i=>[1,x[i],...(k==='multi'?[z[i]]:[])]),p=A[0].length,df=n-p
   const dot=(a,b)=>sum(a.map((v,i)=>v*b[i])),cols=seq(p).map(j=>A.map(r=>r[j])),xtx=cols.map(c=>cols.map(b=>dot(c,b)))
   requireValue(Math.abs(jStat.det(xtx))>1e-10,'Predictors must vary independently.')
   const inv=jStat.inv(xtx),rhs=cols.map(c=>dot(c,y)),beta=inv.map(r=>dot(r,rhs))
   const leverage=r=>dot(r,inv.map(v=>dot(v,r))),fits=A.map(r=>dot(r,beta)),e=y.map((v,i)=>v-fits[i]),mse=sum(e.map(sq))/df
   requireValue(mse>1e-20)
   table('Coefficients',['Term','Coef','SE Coef','T','P-Value'],beta.map((v,i)=>{
    const se=Math.sqrt(mse*inv[i][i]),t=v/se
    return [['Constant',xn,zn][i],v,se,t,2*jStat.studentt.cdf(-Math.abs(t),df)]
   }))
   stats({S:Math.sqrt(mse),'R-sq (%)':100*(1-mse*df/ss(y)),DF:df},'Model summary')
   chart={x:fits,y:e,kind:'scatter',xlabel:'Fitted value',ylabel:'Residual',refs:[0]}
   if(k==='predict'){
    const r=[1,param],fit=dot(beta,r),h=leverage(r),t=jStat.studentt.inv(.975,df)*Math.sqrt(mse)
    stats({X:param,Fit:fit,'Lower CI':fit-t*Math.sqrt(h),'Upper CI':fit+t*Math.sqrt(h),'Lower PI':fit-t*Math.sqrt(1+h),'Upper PI':fit+t*Math.sqrt(1+h)},'95% intervals')
    if(param<Math.min(...x)||param>Math.max(...x))note='Extrapolation. The chosen X lies outside the observed range.'
   }
   table('Diagnostics',['Row','Fit','Residual','Leverage','Cook D'],A.map((r,i)=>{const h=leverage(r);return [i+1,fits[i],e[i],h,sq(e[i])*h/(p*mse*sq(1-h))]}))
  }
 }else if(k==='series')stats({N:n,First:y[0],Last:y[n-1],Mean:m})
 else throw Error('Unknown method.')
 note=note||a.guide
 return {summary:n+' observations · '+family,html:html+(html.includes(esc(note))?'':'<p class="note">'+esc(note)+'</p>'),note,chart,tables}
}

export function figure({chart:c},title,color){
 if(c.lifePanels)return overviewPlot(c,c.customTitle,color)
 if(c.johnson)return johnsonGraph(c.johnson,title);  if(c.tree)return treePlot(c)
 if(c.branches)return bones(c.branches)
 if(c.bwPanels)return controlPlot({panels:c.bwPanels},title,color)
 if(c.bwFit)return capabilityPlot({...c.bwFit,combined:true},title,color,c.yn)
 if(c.expanded)return msaPlot(c.expanded,title,color)
 if(c.gauge)return acceptancePlot(c,title,color)
 if(c.style||c.monitor)return graphic(c,title,color)
 const {x,y,kind,other,margin,labels,refs=[],high=[],low=[]}=c
 const orange='#b44816',green='#137854',red='#b6222b'
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 448" role="img" aria-label="'+esc(title)+'" font-family="Arial" font-size="13" fill="#223547"><rect width="820" height="448" fill="white"/>'
 function text(x,y,str,sz=13,anchor='middle',fill='#223547'){svg+='<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+sz+'" fill="'+fill+'">'+esc(str)+'</text>'}
 function line(x,y,u,v,stroke,w=1){svg+='<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'}
 text(410,28,title.slice(0,73),19)
 if(kind==='heat'){
  const vals=c.grid.flat(),lo=Math.min(...vals),range=Math.max(...vals)-lo||1
  const width=610/c.levels.length,height=320/c.groups.length
  c.levels.forEach((label,j)=>text(137+(j+.5)*width,62,label.slice(0,9)))
  c.grid.forEach((r,i)=>{
   text(127,79+(i+.5)*height,c.groups[i].slice(0,12),12,'end')
   r.forEach((v,j)=>{
    const t=(v-lo)/range,h=94-63*t
    svg+='<rect x="'+(137+j*width)+'" y="'+(74+i*height)+'" width="'+width+'" height="'+height+'" fill="hsl(202,65%,'+h+'%)" stroke="white"/>'
    text(137+(j+.5)*width,79+(i+.5)*height,Number(v.toPrecision(4)),12,'middle',h<55?'white':'#14364b')
   })
  })
  text(440,424,c.xlabel+' · darker cells indicate larger means')
  return svg+'</svg>'
 }
 if(kind==='pie'){
  let start=-Math.PI/2
  const total=sum(y)
  y.forEach((v,i)=>{
   const end=start+2*Math.PI*v/total,hue='hsl('+((205+137*i)%360)+',58%,43%)'
   const point=t=>[260+158*Math.cos(t),235+158*Math.sin(t)].join(' ')
   svg+=v===total?'<circle cx="260" cy="235" r="158" fill="'+color+'"/>':'<path fill="'+hue+'" stroke="white" d="M260 235L'+point(start)+'A158 158 0 '+(v>total/2?1:0)+' 1 '+point(end)+'Z"><title>'+esc(labels[i])+'</title></path>'
   if(i<16)text(473,75+21*i,labels[i].slice(0,25)+' · '+(100*v/total).toFixed(1)+'%',14,'start',v===total?color:hue)
   start=end
  })
  return svg+'</svg>'
 }
 const values=[...y,...(other||[]),...refs,...high,...low].filter(Number.isFinite)
 if(margin)y.forEach((v,i)=>values.push(v-margin[i],v+margin[i]))
 if(kind==='bar')values.push(0)
 const min=Math.min(...values),max=Math.max(...values),pad=(max-min||Math.abs(max)||1)*.09
 let bottom=c.probability?0:kind==='bar'&&min>=0?0:min-pad,top=c.probability?1:c.cumulative?sum(y):max+pad
 if(!c.cumulative&&c.axisEditor){
  const limits=c.axisEditor(bottom,top,min,max)
  if(limits)[bottom,top]=limits
 }
 const x0=Math.min(...x),x1=Math.max(...x),gap=labels?.length||kind==='bar'?(x1-x0||1)/Math.max(1,x.length-1)*.55:(x1-x0||1)*.035
 const X=t=>99+620*(t-x0+gap)/(x1-x0+2*gap),Y=t=>355-285*(t-bottom)/(top-bottom)
 const short=v=>Number(v.toPrecision(4))
 svg+='<rect x="99" y="70" width="620" height="285" fill="none" stroke="#7e8b95"/>'
 for(let j=0;j<=5;j++){
  const t=bottom+(top-bottom)*j/5
  line(99,Y(t),719,Y(t),'#dde2e9');text(90,Y(t)+4,short(t),12,'end')
  if(c.cumulative)text(729,Y(t)+4,j*20+'%',12,'start')
 }
 const ticks=c.joint?unique(seq(6).map(i=>Math.round(x0+(x1-x0)*i/5))):labels||kind==='bar'||x0===x1?unique(sorted(x)):seq(6).map(i=>x0+(x1-x0)*i/5),stride=Math.max(1,Math.ceil(ticks.length/(labels?7:9)))
 ticks.forEach((t,i)=>{if(i%stride===0)text(X(t),377,labels?String(labels[i]).slice(0,11):short(t),12)})
 text(410,411,c.xlabel.slice(0,72),15)
 svg+='<text transform="translate(20 215) rotate(-90)" text-anchor="middle">'+esc(c.ylabel.slice(0,38))+'</text>'
 if(!c.joint&&Number.isFinite(c.center))line(99,Y(c.center),719,Y(c.center),green,1.5)
 if(c.joint){
  const marks=[['UCL',refs[1],red]]
  if(c.center!==null)marks.push(['CL',c.center,green],['LCL',refs[0],red])
  let last=58
  for(const [name,v,hue] of marks){
   last=Math.max(last+16,Y(v)+4)
   line(99,Y(v),719,Y(v),hue,1.5)
   text(723,last,name+'='+short(v),11,'start',hue)
  }
 }else refs.forEach(v=>line(99,Y(v),719,Y(v),refs.length>1?red:green,1.5))
 if(c.mark>=x0&&c.mark<=x1)line(X(c.mark),70,X(c.mark),355,orange,2)
 const path=(a,t)=>{svg+='<polyline fill="none" stroke="'+t+'" stroke-width="1.8" points="'+a.map((v,i)=>v==null?'':X(x[i])+','+Y(v)).join(' ')+'"/>'}
 if(kind==='line'||kind==='step')path(y,color)
 if(high.length){path(high,red);path(low,red)}
 const flags=new Set(c.signals)
 const maxSize=c.area?Math.max(...c.area):1
 if(c.area)text(410,52,'Bubble area = '+c.sizeLabel+' · Maximum '+fmt(maxSize))
 y.forEach((v,i)=>{
  if(v==null)return
  const a=X(x[i]),b=Y(v),w=500/x.length
  if(c.pointNames)text(a,b-8,c.pointNames[i].slice(0,22),11,a<164?'start':a>655?'end':'middle')
  const tip='<title>'+esc(labels?.[i]??fmt(x[i]))+' · '+fmt(v)+'</title>'
  if(kind==='step'&&i>0&&i%2===0&&y[i-1]===v)line(a,b-4,a,b+4,color,1.4)
  if(margin)for(const sign of [-1,1]){
   const t=Y(v+sign*margin[i]);line(a,b,a,t,color,2);line(a-7,t,a+7,t,color,2)
  }
  if(c.area)svg+='<circle cx="'+a+'" cy="'+b+'" r="'+(17*Math.sqrt(c.area[i]/maxSize))+'" stroke="'+color+'" fill="'+color+'" fill-opacity=".25"><title>'+esc(c.sizeLabel)+' · '+fmt(c.area[i])+'</title></circle>'
  else if(kind==='bar')svg+='<rect x="'+(a-w/2)+'" y="'+Math.min(b,Y(0))+'" width="'+w+'" height="'+Math.abs(Y(0)-b)+'" fill="'+color+'">'+tip+'</rect>'
  else if(flags.has(i))svg+='<rect x="'+(a-4)+'" y="'+(b-4)+'" width="8" height="8" fill="'+red+'">'+tip+'</rect>'
  else if(kind!=='step'&&(x.length<200||kind==='scatter'))svg+='<circle cx="'+a+'" cy="'+b+'" r="3" fill="'+(c.classes?.[i]?orange:color)+'">'+tip+'</circle>'
 })
 if(other||c.classes||c.cumulative){
  if(other)path(other,orange)
  if(c.cumulative)path(c.cumulative.map(v=>v*top/100),orange)
  text(296,54,String(c.primary||(c.classes?'Cluster 1':c.ylabel)).slice(0,26),13,'middle',color)
  text(515,54,String(c.otherName||(c.classes?'Cluster 2':'Cumulative %')).slice(0,26),13,'middle',orange)
 }
 return svg+'</svg>'
}
