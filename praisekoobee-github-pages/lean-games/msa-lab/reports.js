import {diagnostics,intervals} from './diagnostics.js'
import {assess} from './quality.js'
import {avg,seq,people,crossed,rangeMethod,nested,expanded,bias,linear,stability,agreement} from './studies.js'
import {cards,table,plot,f,pct} from './ui.js'
import {fp} from '../doe-lab/stats.js'
const s=Math.sqrt
export function report(k,rows,P,O,R,method,tol,customOps){
 const labels=seq(P,i=>'P'+(i+1)),ops=customOps||people.slice(0,O),y=rows.map(t=>t.y)
 let issue=false,html='',score=0,metric='',interpret=''
 if([0,5,6].includes(k)){
 let variances,names,part,extra='',anova='',g
 if(k===0){
 const a=crossed(rows,P,O,R)
 variances=a.variance;part=3
 const pool=method===0&&a.anova[2][4]>.05
 if(pool){
 const [A,B,C,D]=a.anova,df=C[0]+D[0],ss=C[1]+D[1],v=ss/df
 variances=[v,Math.max(0,(B[2]-v)/(P*R)),0,Math.max(0,(A[2]-v)/(O*R))]
 extra='<p>Interaction p exceeds 0.05. The reduced ANOVA pools interaction with repeatability.</p>'+table(['Reduced model','df','SS','MS','F','p'],[A,B].map((q,i)=>[[ 'Part','Operator'][i],q[0],f(q[1],6),f(q[2],6),f(q[2]/v),f(fp(q[2]/v,q[0],df))]).concat([['Residual',df,f(ss,6),f(v,6),'—','—']]))
 }
 if(method===2){variances=rangeMethod(rows,P,O,R);extra='<p>Average and range estimate with finite-group d₂* constants. Interaction is not separately estimated. Range factors use moments of the normal range distribution.</p>'}
 names=['Repeatability','Operator','Part × operator','Part to part']
 anova='<h3>Full two-way ANOVA</h3>'+table(['Source','df','SS','MS','F','p'],a.anova.map((r,i)=>[['Part','Operator','Part × operator','Repeatability'][i],r[0],...r.slice(1).map(v=>f(v,6))]))
 const [ve,vo,vi,vp]=variances,u=vp/(vp+ve),b=vp/(vp+ve+vo),c=vp/(vp+ve+vo+vi)
 extra+='<h3>Evaluate measurement process · EMP crossed</h3>'+cards([['ICC · no bias',f(u)],['ICC · with bias',f(b)],['ICC · full',f(c)],['Monitor class · full',c>=.8?'First':c>=.5?'Second':c>=.2?'Third':'Fourth'],['Test–retest σ',f(s(ve))],['Probable error',f(.67449*s(ve))]])+'<p>Operator impact '+f(u-b)+' · Combined impact '+f(u-c)+'. The full intraclass correlation estimates how much variation comes from parts. Class boundaries are 0.80, 0.50 and 0.20.</p>'
 extra+=plot('Part × operator · mean thickness (mm)',seq(O,j=>a.cells.map(c=>c[j])),labels,ops)
 }else{
 const z=k===5?nested(rows,P,O,R):expanded(rows,P,O,R)
 names=k===5?['Operator','Part within operator','Repeatability']:['Part','Operator','Part × operator','Station','Part × station','Operator × station','Three-way interaction','Repeatability']
 part=k===5?1:0;variances=z.map(a=>a.v)
 anova='<h3>Balanced random-effects ANOVA</h3>'+table(['Source','df','SS','MS',...(k===5?['p']:[])],z.map((a,i)=>[names[i],a.df,f(a.sum,6),f(a.ms,6),...(k===5?[f(a.p)]:[])]))
 extra=k===5?'<p>Operators measure different samples. Differences in assigned part populations can confound the operator effect.</p>':'<p>Stations crossed with parts and operators. All factors are random. Every interaction is retained. All non-part components count toward measurement error.</p>'
 }
 const total=variances.reduce((x,z)=>x+z,0)
 g=total-variances[part]
 const ndc=g?Math.max(1,Math.floor(1.41*s(variances[part]/g))):null
 score=100*s(g/total);metric='% study variation'
 if(!(total>0))throw Error('No measurable variation. Select parts spanning the process and review instrument resolution.')
 const component=(name,v)=>[name,f(v,7),pct(v/total),f(s(v)),f(6*s(v)),pct(s(v/total)),pct(6*s(v)/tol)]
 html=cards([['Gage R&R',f(score,2)+'%'],['% tolerance',f(600*s(g)/tol,2)+'%'],['Distinct categories',ndc??'—'],['Gage σ · mm',f(s(g))]])+
 table(['Component','Variance','Contribution','SD','6 × SD','% study','% tolerance'],[component('Total Gage R&R',g),component('Reproducibility',Math.max(0,g-variances[k===0?0:variances.length-1])),...variances.map((v,i)=>component(names[i],v)),component('Total variation',total)])+
 '<p>Negative variance estimates are set to zero. The part spread affects % study variation. Use the customer’s tolerance and risk when judging suitability.</p>'+anova+extra
 html+=diagnostics(k,rows,P,ops,R,names,variances,total,g,tol)
 issue=score>30
 interpret=(score<10?'Below the 10% study variation guideline.':score<=30?'Between 10% and 30%. Check the risk of a wrong decision.':'Above 30%. Investigate the measurement system before release.')+' '+(ndc===null?'Distinct categories are undefined when estimated gauge variation is zero. Check gauge resolution and repeat records. ':ndc<5?'Fewer than five distinct categories. ':'')+'Compare repeatability and operator effects.'
 }else if(k===1){
 const a=bias(rows),cg=.2*tol/(6*a.s),cgk=(.1*tol-Math.abs(a.m))/(3*a.s)
 score=Math.abs(a.m);metric='Absolute bias · mm'
 html=cards([['Bias · mm',f(a.m)],['Cg',f(cg,2)],['Cgk',f(cgk,2)],['Bias p-value',f(a.p)]])+
 plot('Repeated readings on the 5 mm master',[y],seq(y.length,i=>i+1),[],[5,5-.1*tol,5+.1*tol])+
 '<p>95% bias interval ['+f(a.lo)+', '+f(a.hi)+'] mm. Repeatability SD '+f(a.s)+' mm. Study variation '+f(6*a.s)+' mm. Cg allocates 20% of tolerance to six standard deviations. Cgk deducts absolute bias from the half allowance.</p>'
 const measured=Number.isFinite(a.p),valid=Number.isFinite(cgk)
 issue=!measured||!valid||a.p<.05||cgk<1.33
 interpret=(measured?(a.p<.05?'Bias differs significantly from zero. ':'No significant bias at 5%. '):'Bias significance is undefined with zero repeat spread; check resolution. ')+(valid?(cgk<1.33?'Below the training target of 1.33 for Cgk.':'Cgk meets the 1.33 training target.'):'Cgk cannot be estimated with zero repeat spread.')
 }else if(k===2){
 const a=linear(rows),groups=seq(P,i=>rows.filter(r=>r.i===i)),x=groups.map(g=>g[0].x),b=groups.map(bias)
 metric='Absolute slope';score=Math.abs(a.slope)
 html=cards([['Slope',f(a.slope)],['Slope p',f(a.p)],['Mean bias',f(avg(b.map(q=>q.m)))],['95% slope interval',f(a.lo,3)+' to '+f(a.hi,3)]])+
 plot('Bias vs reference · mm',[b.map(q=>q.m),x.map(a.fit)],x.map(v=>f(v,2)),['Mean bias','Fitted line'],[0])+table(['Master','Bias','95% lower','95% upper','p'],b.map((q,i)=>[x[i],f(q.m),f(q.lo),f(q.hi),f(q.p)]))
 issue=!Number.isFinite(a.p)||a.p<.05
 interpret=!Number.isFinite(a.p)?'Slope significance is undefined; check repeat spread and range of the masters.':a.p<.05?'Bias changes across the measuring range. Check span calibration.':'No significant slope at 5%. Check individual master biases separately.'
 }else if(k===3){
 const a=stability(rows)
 metric='Monitoring signals';score=a.signals.filter(i=>i>20).length
 html=cards([['Center',f(a.c)],['LCL',f(a.lo)],['UCL',f(a.hi)],['Signals after 20',score]])+plot('Reference readings by shift · mm',[y],seq(P,i=>i+1),[],[a.lo,a.c,a.hi])+plot('Moving range · mm',[a.mr],seq(P,i=>i+2),[],[a.d,3.267*a.d])
 issue=score>0
 interpret='Frozen I–MR limits from shifts 1–20. Three-sigma signals on either chart at shifts '+(a.signals.join(', ')||'none')+'. Review the reference and environmental log before adjusting.'
 }else{
 const a=agreement(rows,P,O)
 metric='Overall disagreement %';score=100*(1-avg(a.map(q=>q.match)))
 html=cards([['Vs standard',pct(1-score/100)],['False accepts',a.reduce((s,q)=>s+q.escapes,0)],['False rejects',a.reduce((s,q)=>s+q.rejects,0)]])+table(['Appraiser','Repeat agreement','Vs standard','Cohen κ','False accept rate','False reject rate'],a.map((q,j)=>[people[j],pct(q.consistent),pct(q.match),f(q.kappa),pct(q.fa),pct(q.fr)]))
 html+=intervals(assess(rows.map(t=>[String(t.i),people[t.j],String(t.y),String(t.x)]),[]))
 issue=score>0
 interpret='Repeat agreement requires the same decision on every repeat. Accuracy compares each rating with the master. False acceptance puts the customer at risk. Inspect the highest error rate first.'
 }
 return {html,interpret,score,metric,issue}
}
