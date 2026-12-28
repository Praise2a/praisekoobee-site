import {esc} from './plot.js?v=steps23'
const sum=v=>v.reduce((a,b)=>a+b,0),avg=v=>sum(v)/v.length
const sq=x=>x*x,ss=v=>{const m=avg(v);return sum(v.map(x=>sq(x-m)))}
const ensure=(test,msg)=>{if(!test)throw Error(msg)}
export const sampleFiles={
 stations:['Pipe-Stations.csv',['Tube','Operator','Station','Wall_mm']],
 analytic:['Pipe-GoNoGo.csv',['Coupon','Certified_mm','Accepted']]
}
export function gaugeStudy(key,rows,ids,limit,table,stats){
 const col=(i,numeric=false)=>rows.map((r,j)=>{
  const t=r[ids[i]]?.trim()
  ensure(t&&t!=='*'&&(!numeric||Number.isFinite(+t)),'Check the input in row '+(j+1)+'. Provide complete readings and identifiers.')
  return numeric?Number(t):t
 })
 const y=col(0,true)
 if(key==='analytic'){
  ensure(Number.isFinite(limit),'Enter a finite lower specification limit.')
  const x=col(1,true),part=col(2)
  ensure(new Set(part).size===rows.length&&new Set(x).size===rows.length,'Provide a unique ID and reference for each part.')
  ensure(y.every(v=>Number.isInteger(v)&&v>=0&&v<=20),'Enter acceptance counts from 0 through 20.')
  const all=x.map((v,i)=>[part[i],v,y[i]]).sort((a,b)=>a[1]-b[1])
  const first=all.findIndex(r=>r[2]>0),subset=all.slice(first-1,first+7)
  ensure(first>0&&subset.length===8&&subset[7][2]===20&&all.slice(first+6).every(r=>r[2]===20)&&subset.slice(1,-1).every(r=>r[2]>0&&r[2]<20),'For this AIAG design use six partial counts between a zero and a full count of 20. Verify the lower-limit direction.')
  const ref=subset.map(r=>r[1]),probs=subset.map(([,v,c])=>(c+(c<10?.5:c===10?0:-.5))/20)
  const scores=probs.map(v=>jStat.normal.inv(v,0,1)),mx=avg(ref),my=avg(scores)
  const b=sum(ref.map((v,i)=>(v-mx)*(scores[i]-my)))/ss(ref),a=my-b*mx
  ensure(b>0,'The acceptance curve must rise for this lower-limit study.')
  const fit=ref.map(v=>a+b*v),bias=limit+a/b,span=2*jStat.normal.inv(.995,0,1)/b,adjusted=span/1.08
  const t=31.3*Math.abs(bias)/adjusted,p=2*jStat.studentt.cdf(-t,19)
  stats({Bias:bias,'Pre-adjusted repeatability':span,Repeatability:adjusted,'50% threshold':-a/b},'Attribute Gage Study · Analytic Method')
  const r2=1-sum(fit.map((v,i)=>sq(v-scores[i])))/ss(scores)
  stats({Constant:a,Slope:b,'R-sq (%)':100*r2},'Fitted line · normal scores')
  stats({'Approx. T':t,DF:19,'P-Value':p},'AIAG test of bias = 0')
  table('Points used in the fit',['Part','Reference','Accepted','Adjusted probability','Normal score'],subset.map((row,i)=>[...row,probs[i],scores[i]]))
  const note=(p<.05?'Evidence of a nonzero bias. Check calibration before release.':'Insufficient evidence of bias at α = 0.05. Compare uncertainty with the tolerance.')+' The fit uses the two nearest bounding parts and six partial counts. The calculation uses the published 31.3 multiplier. T and the p-value can differ slightly from Minitab’s displayed output.'
  return {note,chart:{gauge:true,ref,probs,scores,fit,a,b,limit,bias,span,adjusted,t,p,r2}}
 }
 const part=col(1),operator=col(2),station=col(3),n=y.length
 const groups=[part,operator,station].map(v=>[...new Set(v)].sort((a,b)=>a.localeCompare(b,'en',{numeric:true})))
 const [P,O,S]=groups.map(v=>v.length),r=n/(P*O*S),m=avg(y)
 ensure(P>1&&O>1&&S>1&&P<=100&&O<=20&&S<=20&&Number.isInteger(r),'Supply a crossed design with 2–100 parts, 2–20 operators and 2–20 stations and equal replication.')
 const cells=new Map()
 y.forEach((v,i)=>{
  const id=JSON.stringify([part[i],operator[i],station[i]])
  cells.set(id,(cells.get(id)||0)+1)
 })
 ensure(cells.size===P*O*S&&[...cells.values()].every(c=>c===r),'Every part, operator and station combination must have the same number of readings.')
 const cols=[part,operator,station]
 function between(terms){
  const sums=new Map()
  y.forEach((v,i)=>{
   const id=JSON.stringify(terms.map(j=>cols[j][i]))
   sums.set(id,(sums.get(id)||0)+(v-m))
  })
  return sum([...sums.values()].map(sq))*sums.size/n
 }
 const [p,o,s]=cols.map((v,i)=>between([i]))
 const sums=[p,o,s,Math.max(0,between([0,1])-p-o),Math.max(0,between([1,2])-o-s)]
 const dfs=[P-1,O-1,S-1,(P-1)*(O-1),(O-1)*(S-1)]
 const names=['Part','Operator','Station (fixed)','Part × Operator','Operator × Station']
 const error=ss(y)-sum(sums),df=n-1-sum(dfs),mse=error/df,ms=sums.map((v,i)=>v/dfs[i])
 ensure(mse>1e-18,'Residual variation is zero. Review readings and trial replication.')
 const pv=i=>jStat.centralF.cdf(mse/ms[i],df,dfs[i])
 const keep=[true,true,true,ms[3]>0&&pv(3)<.05,ms[4]>0&&pv(4)<.05]
 table('Initial interaction tests',['Source','DF','SS','MS','F','P-Value','Decision'],[3,4].map(i=>[names[i],dfs[i],sums[i],ms[i],ms[i]/mse,ms[i]>0?pv(i):1,keep[i]?'Retain':'Pool']))
 const pooled=error+sum(sums.filter((v,i)=>!keep[i])),pooledDF=df+sum(dfs.filter((v,i)=>!keep[i])),e=pooled/pooledDF
 table('ANOVA · terms used for variation',['Source','DF','SS','MS'],[...names.map((name,i)=>[name,dfs[i],sums[i],ms[i]]).filter((v,i)=>keep[i]),['Repeatability',pooledDF,pooled,e],['Total',n-1,ss(y),'']])
 const po=keep[3]?ms[3]:e,os=keep[4]?ms[4]:e
 const parts=Math.max(0,(ms[0]-po)/(O*S*r))
 const ops=Math.max(0,(ms[1]-po-os+e)/(P*S*r))
 const fixed=s/n,poVar=Math.max(0,(po-e)/(S*r)),osVar=Math.max(0,(os-e)/(P*r))
 const repro=ops+fixed+poVar+osVar,grr=e+repro,total=grr+parts,ndc=Math.max(1,Math.floor(1.41*Math.sqrt(parts/grr)))
 const sources=[['Total Gage R&R',grr],['Repeatability',e],['Reproducibility',repro],['Operator',ops],['Station',fixed]]
 if(keep[3])sources.push([names[3],poVar])
 if(keep[4])sources.push([names[4],osVar])
 sources.push(['Part-to-part',parts],['Total variation',total])
 table('Gage evaluation',['Source','VarComp','%Contribution','StdDev','Study Var (6σ)','%Study Var'],sources.map(([name,v])=>[name,v,100*v/total,Math.sqrt(v),6*Math.sqrt(v),100*Math.sqrt(v/total)]))
 stats({'Distinct categories':ndc,'Replicates per cell':r,'Parts':P,'Operators':O,'Stations':S})
 const [partsList,opsList]=groups
 const grouped=opsList.map(op=>partsList.map(id=>y.filter((v,i)=>part[i]===id&&operator[i]===op)))
 const means=grouped.map(row=>row.map(avg))
 const expanded={k:39,ops:opsList,parts:partsList,cells:grouped,means,sources,total,summary:P+' parts × '+O+' operators × '+S+' stations × '+r+' repeats'}
 const note='Gage R&R accounts for '+(100*Math.sqrt(grr/total)).toFixed(2)+'% of study variation. Station variance is the population variance of the fitted station means. Negative random variance components are set to zero. Evaluate operator technique and fixture consistency before release.'
 return {note,chart:{expanded:S*r<=8?expanded:null,kind:'bar',labels:['Total R&R','Repeatability','Reproducibility','Part-to-part'],x:[1,2,3,4],y:[grr,e,repro,parts].map(v=>100*Math.sqrt(v/total)),xlabel:'Components overlap · percentages are not additive',ylabel:'% Study variation'}}
}
export function acceptancePlot(c,title,color){
 const {ref,limit,a,b,scores,fit,probs}=c
 const lo=Math.min(ref[0],limit),hi=Math.max(ref.at(-1),limit),X=x=>90+350*(x-lo)/(hi-lo),left=Math.min(lo,(-3-a)/b),right=Math.max(hi,(3-a)/b),U=x=>535+236*(x-left)/(right-left)
 const span=Math.max(2.5,...fit.map(Math.abs)),Y=z=>268-166*z/span
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 515" role="img" font-family="Arial" font-size="13" text-anchor="middle" fill="#19344a"><rect width="820" height="515" fill="white"/>'
 const text=(x,y,t,size=13)=>{svg+='<text x="'+x+'" y="'+y+'" font-size="'+size+'">'+esc(t)+'</text>'}
 const line=(x,y,u,v,stroke)=>{svg+='<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+stroke+'" stroke-width="1.5"/>'}
 text(410,28,title.slice(0,70),18);text(265,66,'Percent acceptance · normal probability scale',15)
 const fmt=x=>Number(x.toPrecision(6))
 const rows=[['Bias',c.bias],['Pre-adjusted repeatability',c.span],['Repeatability',c.adjusted],['Constant',a],['Slope',b],['R-sq',c.r2],['Approx. T',c.t],['DF',19],['P-Value',c.p]]
 rows.forEach(([name,value],i)=>{
  const y=62+i*23
  svg+='<text x="502" y="'+y+'" text-anchor="start">'+name+'</text><text x="795" y="'+y+'" text-anchor="end">'+fmt(value)+'</text>'
 })
 text(650,276,'T ≈ 31.3 × |bias| / repeatability',13)
 for(const t of [1,5,20,50,80,95,99]){
  const y=Y(jStat.normal.inv(t/100,0,1))
  line(88,y,442,y,'#d9e0e7');text(60,y+4,t+'%')
 }
 line(X(ref[0]),Y(fit[0]),X(ref.at(-1)),Y(fit.at(-1)),'#b43425')
 ref.forEach((v,i)=>{svg+='<circle cx="'+X(v)+'" cy="'+Y(scores[i])+'" r="4" fill="'+color+'"><title>'+esc(v)+' · '+(probs[i]*100).toFixed(1)+'%</title></circle>'})
 text(650,310,'Fitted probability of acceptance',15)
 for(const p of [0,.5,1]){line(535,434-95*p,771,434-95*p,'#d9e0e7');text(512,438-95*p,p)}
 const path=Array.from({length:161},(_,i)=>{const t=left+i*(right-left)/160;return U(t)+','+(434-95*jStat.normal.cdf(a+b*t,0,1))})
 svg+='<polyline points="'+path.join(' ')+'" fill="none" stroke="'+color+'" stroke-width="2.5"/>'
 line(U(limit),339,U(limit),434,'#b43425');text(U(limit),331,'Lower limit')
 for(let i=0;i<=5;i++){const v=lo+(hi-lo)*i/5;text(X(v),458,Number(v.toPrecision(5)))}
 for(let j=0;j<3;j++){const v=left+(right-left)*j/2;text(U(v),458,fmt(v))}
 text(265,489,'Reference value of measured part');text(653,489,'Reference value of measured part')
 return svg+'</svg>'
}
