import {f,table,esc,plot} from './ui.js'
import {fp,t95} from '../doe-lab/stats.js'
import {avg,sd,seq,rangeConstants} from './studies.js?v=session57'
const sum=a=>a.reduce((s,v)=>s+v,0)
const pval=p=>Number.isFinite(p)?p.toFixed(3):'—'
export function anovaTable(title,names,terms,expanded=false){
 const rows=terms.map((a,i)=>{
  const mask=a.mask
  let den=terms[i+1]?.ms,df=terms[i+1]?.df
  if(expanded){
   const higher=terms.filter(t=>t.mask!==8&&t.mask!==mask&&(t.mask&mask)===mask)
   if(higher.length===3){
    den=sum(higher.map(t=>t.ms*(t.mask===7?-1:1)))
    df=den*den/sum(higher.map(t=>t.ms**2/t.df))
   }else if(i<terms.length-1){
    const h=higher[0]||terms.at(-1);den=h.ms;df=h.df
   }
  }
  const F=den>0?a.ms/den:null
  return [names[i],a.df,f(a.sum,7),...(expanded?[f(a.sum,7)]:[]),f(a.ms,7),f(F,3),pval(F===null?null:fp(F,a.df,df)),...(expanded?[f(df,2)]:[])]
 })
 return '<h3>'+title+'</h3>'+table(['Source','DF',...(expanded?['Seq SS','Adj SS','Adj MS']:['SS','MS']),'F','P',...(expanded?['Den DF']:[])],[...rows,['Total',sum(terms.map(v=>v.df)),f(sum(terms.map(v=>v.sum)),7),...Array(rows[0].length-3).fill('—')]])+(expanded?'<p>Balanced random effects with all interactions retained. Main effects use approximate Satterthwaite denominator degrees of freedom. A nonpositive denominator leaves the test undefined.</p>':'')
}
export function components(names,v,part,total,g,tol){
 const error=part===3?0:v.length-1
 const list=[['Total Gage R&R',g],['Repeatability',v[error]],['Reproducibility',Math.max(0,g-v[error])],...names.flatMap((n,i)=>!n||i===part||i===error||part===1?[]:[[n,v[i]]]),['Part-To-Part',v[part]],['Total Variation',total]]
 return '<h3>Variance Components</h3>'+table(['Source','VarComp','%Contribution (of VarComp)'],list.map(([n,x])=>[n,f(x,8),f(100*x/total,2)]))+
 '<h3>Gage Evaluation</h3>'+table(['Source','StdDev (SD)','Study Var (6 × SD)','%Study Var (%SV)','%Tolerance (SV/Toler)'],list.map(([n,x])=>[n,f(Math.sqrt(x),7),f(6*Math.sqrt(x),7),f(100*Math.sqrt(x/total),2),f(600*Math.sqrt(x)/tol,2)]))+
 '<p>Process tolerance = '+f(tol)+' mm · Number of Distinct Categories = '+(g>0?Math.max(1,Math.floor(1.41*Math.sqrt(v[part]/g))):'—')+'</p>'
}
export function typeOne(a,y,tol,cg,cgk,ref,recording){
 return '<h3>Type 1 Gage Study · Wall thickness (mm)</h3>'+table(['N','Reference','Mean','StDev','Study Var (6 × SD)','Tolerance','Resolution'],[[y.length,ref,f(avg(y),6),f(a.s,6),f(6*a.s,6),tol,recording??'—']])+
 '<h3>Test of Bias</h3>'+table(['Bias','SE Bias','95% CI for Bias','T','DF','P'],[[f(a.m,6),f(a.s/Math.sqrt(y.length),6),'('+f(a.lo,6)+', '+f(a.hi,6)+')',f(a.s?a.m*Math.sqrt(y.length)/a.s:null),y.length-1,pval(a.p)]])+
 '<h3>Capability</h3>'+table(['Cg','Cgk','%Var (Repeatability)','%Var (Repeatability and Bias)'],[[f(cg,3),f(cgk,3),f(600*a.s/tol,2),f(cgk>0?20/cgk:null,2)]])+
 '<p>Reference limits = '+f(ref-.1*tol,7)+' and '+f(ref+.1*tol,7)+' mm. Resolution is shown only for simulated data.</p>'
}
export function linearity(rows,a,b,x,processSpread,range=true){
 const n=rows.length,df=n-2,xm=avg(rows.map(t=>t.x)),xx=sum(rows.map(t=>(t.x-xm)**2))
 const errors=rows.map(t=>t.y-t.x-a.fit(t.x)),sse=sum(errors.map(v=>v*v)),s=Math.sqrt(sse/df),m=avg(rows.map(t=>t.y-t.x))
 const coeff=[['Constant',a.fit(0),s*Math.sqrt(1/n+xm*xm/xx)],['Slope',a.slope,s/Math.sqrt(xx)]]
 const pred=v=>t95(df)*s*Math.sqrt(1/n+(v-xm)**2/xx)
 const ss=sum(rows.map(t=>(t.y-t.x-m)**2))
 const groups=x.map(v=>rows.filter(t=>t.x===v).map(t=>t.y)),r=n/x.length
 const spans=groups.map(g=>Math.max(...g)-Math.min(...g))
 function estimate(v,j){
  const pooled=j<0,count=pooled?n:r
  const {factor,df:gamma}=rangeConstants(r,pooled?x.length:1)
  const sigma=range?(pooled?avg(spans):spans[j])/factor:pooled?Math.sqrt(avg(b.map(t=>t.s*t.s))):b[j].s
  const df=range?gamma:pooled?n-x.length:r-1
  const se=sigma/Math.sqrt(count),h=t95(df)*se
  return [pooled?'Average':f(x[j]),f(v,6),...percent(v),f(sigma,6),df,f(v-h,6),f(v+h,6),pval(se?fp((v/se)**2,1,df):null)]
 }
 const percent=v=>processSpread?[f(100*Math.abs(v)/processSpread,1)]:[]
 const details=b.map((v,j)=>estimate(v.m,j))
 const dots=seq(rows.length/x.length,i=>x.map(v=>rows.filter(t=>t.x===v)[i].y-v))
 return '<h3>Gage Linearity</h3>'+table(['Predictor','Coef','SE Coef','T','P'],coeff.map(([name,v,e])=>[name,f(v,7),f(e,7),f(e?v/e:null,3),pval(e?fp((v/e)**2,1,df):null)]))+
 table(['S','R-Sq','Linearity as % of process variation'],[[f(s,7),ss?f(100*(1-sse/ss),2)+'%':'—',f(100*Math.abs(a.slope),2)+'%']])+
 (processSpread?'<p>Process variation = '+processSpread+' mm · Linearity = '+f(Math.abs(a.slope)*processSpread,6)+' mm</p>':'')+
 '<h3>Gage Bias</h3>'+table(['Reference','Bias',...(processSpread?['%Bias']:[]),'Repeatability SD','DF','95% Lower','95% Upper','P'],[estimate(m,-1),...details])+
 '<p>Bias tests use '+(range?'sample ranges with finite-group range factors and approximate equivalent degrees of freedom':'sample standard deviations with pooled within-master variance for average bias')+'. When the slope is significant, interpret each reference separately.</p>'+
 plot('Bias by reference · individual readings (mm)',dots,x.map(v=>f(v,2)),[],[0],true)+
 plot('Fitted bias and 95% confidence limits',[x.map(a.fit),x.map(v=>a.fit(v)-pred(v)),x.map(v=>a.fit(v)+pred(v))],x.map(v=>f(v,2)),['Fit','Lower','Upper'],[0])
}
export function stabilityOutput(a,y){
 const rows=[['Individuals',a.lo,a.c,a.hi],['Moving Range',0,a.d,3.267*a.d]]
 const flags=[]
 y.forEach((v,i)=>{
  if(v<a.lo||v>a.hi)flags.push(['Individuals',i+1,f(v,6),v>a.hi?'Above UCL':'Below LCL'])
  if(i&&a.mr[i-1]>3.267*a.d)flags.push(['Moving Range',i+1,f(a.mr[i-1],6),'Above UCL'])
 })
 return '<h3>I-MR Chart of Reference Readings</h3><p>Historical estimates from shifts 1–20 · moving range length = 2 · estimated σ = '+f(a.d/1.128379167,7)+' mm.</p>'+table(['Chart','LCL','Center Line','UCL'],rows.map(([name,...v])=>[name,...v.map(x=>f(x,6))]))+
 '<h3>Test Results · Test 1</h3>'+(flags.length?table(['Chart','Shift','Value','Signal'],flags):'<p>No points outside the control limits.</p>')+
 '<details><summary>Individual values and moving ranges</summary>'+table(['Shift','Phase','Reading','MR'],y.map((v,i)=>[i+1,i<20?'Baseline':'Monitoring',f(v),f(a.mr[i-1])]))+'</details>'
}
