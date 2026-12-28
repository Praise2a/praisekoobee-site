import {stabilityOutput} from './spc.js?v=nelson58'
import {procedure} from './guide.js?v=nelson58'
import {fixedStation} from './fixed.js?v=nelson58'
import {anovaTable,components,typeOne,linearity} from './session.js?v=nelson58'
import {agreementTables} from './agreement.js?v=nelson58'
import {diagnostics,intervals} from './diagnostics.js?v=nelson58'
import {assess} from './quality.js?v=nelson58'
import {avg,seq,people,crossed,rangeMethod,nested,expanded,bias,linear,stability,agreement} from './studies.js?v=nelson58'
import {cards,table,plot,f,pct} from './ui.js?v=nelson58'
import {fp} from '../doe-lab/stats.js'
const s=Math.sqrt
export function report(k,rows,P,O,R,method,tol,customOps,processSpread=null,recording=.0001){
 const labels=seq(P,i=>'P'+(i+1)),ops=customOps||people.slice(0,O),y=rows.map(t=>t.y)
 let issue=false,html='',score=0,metric='',interpret=''
 if([0,5,6].includes(k)){
 let variances,names,part,extra='',anova='',g
 if(k===0){
 const a=crossed(rows,P,O,R)
 variances=a.variance;part=3
 const pool=method===0&&a.anova[2][4]!==null&&a.anova[2][4]>.05
 if(pool){
 const [A,B,C,D]=a.anova,df=C[0]+D[0],ss=C[1]+D[1],v=ss/df
 variances=[v,Math.max(0,(B[2]-v)/(P*R)),0,Math.max(0,(A[2]-v)/(O*R))]
 extra='<h3>Two-Way ANOVA Table Without Interaction</h3><p>Interaction p exceeds 0.05. The reduced ANOVA pools interaction with repeatability.</p>'+table(['Reduced model','df','SS','MS','F','p'],[A,B].map((q,i)=>[[ 'Part','Operator'][i],q[0],f(q[1],6),f(q[2],6),f(q[2]/v),f(fp(q[2]/v,q[0],df))]).concat([['Repeatability',df,f(ss,6),f(v,6),'—','—'],['Total',rows.length-1,f(ss+A[1]+B[1],6),'—','—','—']]))
 }
 if(method===2){variances=rangeMethod(rows,P,O,R);extra='<p>Average and range estimate with finite-group d₂* constants. Interaction is not separately estimated. Range factors use moments of the normal range distribution.</p>'}
 names=['Repeatability','Operator','Part × operator','Part to part']
 if(pool||method===2)names[2]=''
 anova=method===2?'':'<h3>Two-Way ANOVA Table With Interaction</h3>'+table(['Source','df','SS','MS','F','p'],a.anova.map((r,i)=>[['Part','Operator','Part × operator','Repeatability'][i],r[0],...r.slice(1).map(v=>f(v,6))]).concat([['Total',rows.length-1,f(a.anova.reduce((t,r)=>t+r[1],0),6),'—','—','—']]))
 const [ve,vo,vi,vp]=variances,u=vp/(vp+ve),b=vp/(vp+ve+vo),c=vp/(vp+ve+vo+vi)
 extra+='<h3>Evaluate measurement process · EMP crossed</h3>'+cards([['ICC · no bias',f(u)],['ICC · with bias',f(b)],['ICC · full',f(c)],['Monitor class · full',c>=.8?'First':c>=.5?'Second':c>=.2?'Third':'Fourth'],['Test–retest σ',f(s(ve))],['Probable error',f(.67449*s(ve))]])+'<p>Operator impact '+f(u-b)+' · Combined impact '+f(u-c)+'. The full intraclass correlation estimates how much variation comes from parts. Class boundaries are 0.80, 0.50 and 0.20.</p>'
 extra+='<h3>EMP Classification</h3>'+table(['Intraclass correlation','ICC','Monitor class','Attenuation (%)'],[['Without bias',u],['With bias',b],['With bias and interaction',c]].map(([name,v])=>[name,f(v,6),Number.isFinite(v)?v>=.8?'First':v>=.5?'Second':v>=.2?'Third':'Fourth':'—',f(100*(1-s(v)),2)]))
 extra+=plot('Part × operator · mean thickness (mm)',seq(O,j=>a.cells.map(c=>c[j])),labels,ops)
 }else if(k===6&&method===3){
 const z=fixedStation(rows,P,O,R)
 names=z.names;part=0;variances=z.variance;anova=z.html
 extra='<p>Station variance is the population variance of the fitted station means. Part × Station and the three-way interaction are included in the residual.</p>'
 }else{
 const z=k===5?nested(rows,P,O,R):expanded(rows,P,O,R)
 names=k===5?['Operator','Part within operator','Repeatability']:['Part','Operator','Part × operator','Station','Part × station','Operator × station','Three-way interaction','Repeatability']
 part=k===5?1:0;variances=z.map(a=>a.v)
 anova=anovaTable(k===5?'Nested ANOVA Table':'Analysis of Variance',names,z,k===6)
 extra=k===5?'<p>Operators measure different samples. Differences in assigned part populations can confound the operator effect.</p>':'<p>Stations crossed with parts and operators. All factors are random. Every interaction is retained. All non-part components count toward measurement error.</p>'
 }
 const total=variances.reduce((x,z)=>x+z,0)
 g=total-variances[part]
 const ndc=g?Math.max(1,Math.floor(1.41*s(variances[part]/g))):null
 score=100*s(g/total);metric='% study variation'
 if(!(total>0))throw Error('No measurable variation. Select parts spanning the process and review instrument resolution.')
 const factors=[['Part','Random',k===5?P*O:P],['Operator','Random',O],...(k===6?[['Station',method===3?'Fixed':'Random',new Set(rows.map(t=>t.station)).size]]:[])]
 html=cards([['Gage R&R',f(score,2)+'%'],['% tolerance',f(600*s(g)/tol,2)+'%'],['Distinct categories',ndc??'—'],['Gage σ · mm',f(s(g))]])+
 '<h3>Factor Information</h3>'+table(['Factor','Type','Levels'],factors)+'<p>Replicates per cell = '+R+' · Observations = '+rows.length+'</p>'+anova+extra+components(names,variances,part,total,g,tol)+
 '<p>Negative variance estimates are set to zero. The part spread affects % study variation. Use the customer’s tolerance and risk when judging suitability.</p>'
 if(R>1)html+=diagnostics(k,rows,P,ops,R,names,variances,total,g,tol)
 else html+=plot('Measurements by station and part',seq(new Set(rows.map(t=>t.station)).size,j=>seq(P,i=>avg(rows.filter(t=>t.station===j&&t.i===i).map(t=>t.y)))),labels,seq(new Set(rows.map(t=>t.station)).size,i=>'Station '+(i+1)))+'<p>One replicate per cell. Within-cell range charts require repeat readings.</p>'
 issue=score>30
 interpret=(score<10?'Below the 10% study variation guideline.':score<=30?'Between 10% and 30%. Check the risk of a wrong decision.':'Above 30%. Investigate the measurement system before release.')+' '+(ndc===null?'Distinct categories are undefined when estimated gauge variation is zero. Check gauge resolution and repeat records. ':ndc<5?'Fewer than five distinct categories. ':'')+'Compare repeatability and operator effects.'
 }else if(k===1){
 const ref=rows[0].x,a=bias(rows),cg=.2*tol/(6*a.s),cgk=(.1*tol-Math.abs(a.m))/(3*a.s)
 score=Math.abs(a.m);metric='Absolute bias · mm'
 html=cards([['Bias · mm',f(a.m)],['Cg',f(cg,2)],['Cgk',f(cgk,2)],['Bias p-value',f(a.p)]])+
 typeOne(a,y,tol,cg,cgk,ref,recording)+plot('Run Chart of Measurements · Reference = '+ref+' mm',[y],seq(y.length,i=>i+1),[],[ref,ref-.1*tol,ref+.1*tol])+
 '<p>95% bias interval ['+f(a.lo)+', '+f(a.hi)+'] mm. Repeatability SD '+f(a.s)+' mm. Study variation '+f(6*a.s)+' mm. Cg allocates 20% of tolerance to six standard deviations. Cgk deducts absolute bias from the half allowance.</p>'
 const measured=Number.isFinite(a.p),valid=Number.isFinite(cgk)
 issue=!measured||!valid||a.p<.05||cgk<1.33
 interpret=(measured?(a.p<.05?'Bias differs significantly from zero. ':'No significant bias at 5%. '):'Bias significance is undefined with zero repeat spread; check resolution. ')+(valid?(cgk<1.33?'Below the training target of 1.33 for Cgk.':'Cgk meets the 1.33 training target.'):'Cgk cannot be estimated with zero repeat spread.')
 }else if(k===2){
 const a=linear(rows),groups=seq(P,i=>rows.filter(r=>r.i===i)),x=groups.map(g=>g[0].x),b=groups.map(bias)
 metric='Absolute slope';score=Math.abs(a.slope)
 html=cards([['Slope',f(a.slope)],['Slope p',f(a.p)],['Mean bias',f(avg(b.map(q=>q.m)))],['95% slope interval',f(a.lo,3)+' to '+f(a.hi,3)]])+
 linearity(rows,a,b,x,processSpread,method!==1)
 issue=!Number.isFinite(a.p)||a.p<.05
 interpret=!Number.isFinite(a.p)?'Slope significance is undefined; check repeat spread and range of the masters.':a.p<.05?'Bias changes across the measuring range. Check span calibration.':'No significant slope at 5%. Check individual master biases separately.'
 }else if(k===3){
 const a=stability(rows)
 metric='Monitoring signals';score=a.signals.filter(i=>i>20).length
 html=cards([['Center',f(a.c)],['LCL',f(a.lo)],['UCL',f(a.hi)],['Signals after 20',score]])+stabilityOutput(a,y)
 issue=!a.d||a.signals.length>0
 interpret=(!a.d?'Insufficient baseline variation. ':a.signals.some(n=>n<=20)?'Investigate baseline signals before relying on these limits. ':'')+score+' monitoring shifts flagged. Check the master, fixture and temperature log before adjusting the mill.'
 }else{
 const a=agreement(rows,P,O)
 metric='Overall disagreement %';score=100*(1-avg(a.map(q=>q.match)))
 html=cards([['Individual ratings vs standard',pct(1-score/100)],['False accepts',a.reduce((s,q)=>s+q.escapes,0)],['False rejects',a.reduce((s,q)=>s+q.rejects,0)]])+table(['Appraiser','Repeat agreement','Ratings vs standard','Cohen κ','False accept rate','False reject rate'],a.map((q,j)=>[people[j],pct(q.consistent),pct(q.match),f(q.kappa),pct(q.fa),pct(q.fr)]))
 const study=assess(rows.map(t=>['P'+(t.i+1),ops[t.j],t.y?'Accept':'Reject',t.x?'Accept':'Reject']),[])
 html='<h3>Attribute Agreement Analysis for Inspection Decision</h3>'+agreementTables(study)+intervals(study)+ '<h3>Individual Rating Diagnostics</h3>'+html
 issue=score>0
 interpret='Repeat agreement requires the same decision on every repeat. Accuracy compares each rating with the master. False acceptance puts the customer at risk. Inspect the highest error rate first.'
 }
 return {html:html+procedure(k),interpret,score,metric,issue}
}
