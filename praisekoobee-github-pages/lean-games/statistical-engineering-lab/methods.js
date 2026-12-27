export const lessons=[
['One-way ANOVA','Stat → ANOVA → One-Way','Select one stacked response and one categorical factor. Choose equal variances. Request residual plots and Tukey comparisons.','Analysis of variance compares independent group means. F = (between-group sum of squares ÷ factor degrees of freedom) ÷ (error sum of squares ÷ error degrees of freedom). The orange lines are fitted group means. Inspect sampling independence, residual normality and similar spreads. Consider Welch’s test if variances differ.','What does a significant overall F test support?','At least one population mean differs','All pairs differ','A separate simultaneous comparison is needed to identify specific pairs.'],
['Display descriptive statistics','Stat → Basic Statistics → Display Descriptive Statistics','Choose a numeric variable. Select mean, standard deviation, quartiles and standard error.','The mean estimates center. The sample standard deviation s uses n − 1 degrees of freedom. Standard error = s ÷ √n measures precision of the mean under independent sampling. Quartiles here use interpolated positions (n + 1)p clipped to the sample.','Which statistic describes individual measurement spread?','Sample standard deviation','Standard error of the mean','Increasing sample size generally reduces the standard error even when the process spread stays the same.'],
['Histogram','Graph → Histogram → Simple','Select the response as the graph variable. Compare different interval widths in the graph editor.','Each bar counts observations in an interval. Intervals include their left boundary and the last includes its upper boundary. Look for gaps or multiple peaks. Pooling different shifts can hide the cause of variation.','What does a tall bar indicate?','Many observations in one interval','An observation outside specification','The vertical scale measures frequency. A specification requires an external engineering requirement.'],
['Boxplot','Graph → Boxplot → One Y → With Groups','Set the response as the graph variable and the shift as the grouping variable.','The box spans the middle half. The line marks the median. Whiskers reach observed values within 1.5 interquartile ranges of the box. Check isolated points against the source record before excluding anything.','What does the horizontal line inside a box represent?','Median','Mean','The median divides the ordered sample into halves.'],
['Individual value plot','Graph → Individual Value Plot → One Y → With Groups','Select the response and a categorical grouping variable.','Each dot is one reading. Repeated values are spread horizontally. Orange marks show means. Compare spread and overlap before interpreting group differences.','Do separated dots prove a shift caused a change?','No, check grade and coil differences','Yes, separation proves causation','Shift assignments can be confounded with material or product mix.'],
['Scatterplot','Graph → Scatterplot → Simple','Select a numeric Y response and a meaningful numeric X predictor. Avoid arbitrary identifiers.','Each point represents one matched X and Y pair. Pearson correlation r standardizes covariance by the two sample standard deviations. Look for curvature, clusters and influential points. Tube ID in the demo is only an index.','Can a curved relationship have near-zero correlation?','Yes','No','Pearson correlation measures linear association.'],
['1-sample t','Stat → Basic Statistics → 1-Sample t','Select one sample in a column and enter the hypothesized mean. Choose a two-sided alternative.','Use independent measurements with a roughly normal population for small samples. t = (mean − target) ÷ standard error. The confidence interval estimates the population mean. It cannot certify individual tubes.','Does a large p-value establish equivalence?','No, define a margin and test equivalence','Yes','Failure to reject a difference can also reflect a small sample.'],
['Fitted line','Stat → Regression → Fitted Line Plot','Select numeric Y and X and choose a linear model. Inspect the residual plots.','Least squares minimizes the sum of squared residuals. The slope estimates change in Y per unit X. R² measures the share of sample Y variation explained. Check linearity, independent errors and constant spread. Avoid extrapolation.','Should you model a numeric serial number as a physical cause?','No','Yes','Choose a measured process variable and account for sampling design.']
]
export const fmt=x=>!Number.isFinite(x)?'—':x!==0&&(Math.abs(x)<.0001||Math.abs(x)>=1e7)?x.toExponential(4):String(+x.toPrecision(6))
const sum=a=>a.reduce((v,x)=>v+x,0),mean=a=>sum(a)/a.length
function check(ok,msg){if(!ok)throw Error(msg)}
function describe(a){
 const v=a.slice().sort((a,b)=>a-b),n=v.length,m=mean(v),ss=sum(v.map(x=>(x-m)**2)),s=Math.sqrt(ss/(n-1))
 function q(p){const h=Math.max(0,Math.min(n-1,(n+1)*p-1)),i=Math.floor(h);return v[i]+(h-i)*((v[i+1]??v[i])-v[i])}
 return {v,n,m,ss,s,se:s/Math.sqrt(n),lo:v[0],hi:v[n-1],q1:q(.25),med:q(.5),q3:q(.75)}
}
export function analyze(k,rows,y,x,target,confidence){
 const grouped=[0,3,4].includes(k),paired=[5,7].includes(k),p=1-confidence/100
 check(!(grouped||paired)||x!==y,'Choose two different columns.')
 const num=(v,i)=>{check(/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(v)&&Number.isFinite(+v)&&Math.abs(+v)<1e50,'Expected a numeric reading at row '+(i+1)+'. Check your column selection.');return +v}
 const data=[]
 rows.forEach((row,i)=>{
  const a=row[y].trim(),b=row[x].trim()
  if(!a||((grouped||paired)&&!b))return
  data.push({y:num(a,i),x:paired?num(b,i):b,i:i+1})
 })
 check(data.length>=2,'At least two complete observations are required.')
 const all=describe(data.map(d=>d.y)),{m,n,se,ss}=all
 const keys=grouped?[...new Set(data.map(d=>d.x))]:[]
 check(keys.length<=15,'Choose a factor with at most 15 levels.')
 const groups=keys.map(key=>describe(data.filter(d=>d.x===key).map(d=>d.y)))
 const tables=[],model={data,all,keys,groups,tables,k}
 const summary=(label,g)=>[label,g.n,g.m,g.s,g.se,g.lo,g.q1,g.med,g.q3,g.hi]
 const stats=()=>tables.push(['Descriptive statistics',['Sample','N','Mean','StDev','SE Mean','Min','Q1','Median','Q3','Max'],grouped?groups.map((g,i)=>summary(keys[i],g)):[summary('All',all)]])
 if(k===0){
  const f=groups.length-1,d=n-groups.length,e=sum(groups.map(g=>g.ss)),b=sum(groups.map(g=>g.n*(g.m-m)**2))
  check(f>0&&groups.every(g=>g.n>=2),'Use two or more groups with at least two readings each.')
  check(e>0,'Within-group variation is zero. The pooled F test is undefined.')
  const F=b/f/(e/d),pv=jStat.centralF.cdf(1/F,d,f)
  tables.push(['Analysis of variance',['Source','DF','Adj SS','Adj MS','F','P'],[['Factor',f,b,b/f,F,pv],['Error',d,e,e/d],['Total',n-1,b+e]]],['Model summary',['S','R² (%)','Adjusted R² (%)'],[[Math.sqrt(e/d),100*b/(b+e),100*(1-e/d/((b+e)/(n-1)))]]])
  model.note=(pv<p?'Evidence of different means. Use simultaneous comparisons to locate the differences.':'Insufficient evidence of different means.')+' Pooled F test at α = '+fmt(p)+'.'
  stats()
  if(groups.length<=8){
   const q=jStat.tukey.inv(confidence/100,groups.length,d),pairs=[]
   for(let i=0;i<groups.length;i++)for(let j=0;j<i;j++){
    const delta=groups[i].m-groups[j].m,h=q*Math.sqrt(e/d/2*(1/groups[i].n+1/groups[j].n))
    pairs.push([keys[i]+' − '+keys[j],delta,delta-h,delta+h,Math.abs(delta)>h?'Yes':'No'])
   }
   tables.push(['Tukey · '+confidence+'% simultaneous intervals',['Pair','Difference','Lower','Upper','Excludes zero'],pairs])
  }
 }else if(k===6){
  check(Number.isFinite(target)&&se>0,'Enter a target and use a sample with nonzero spread.')
  const t=(m-target)/se,h=jStat.studentt.inv(1-p/2,n-1)*se,pv=2*jStat.studentt.cdf(-Math.abs(t),n-1)
  tables.push(['Two-sided test · '+confidence+'% interval',['Target','Mean','Lower','Upper','T','DF','P'],[[target,m,m-h,m+h,t,n-1,pv]]])
  model.note=pv<p?'Evidence that the population mean differs from the target.':'Insufficient evidence of a difference from the target.'
  stats()
 }else if(paired){
  const u=describe(data.map(d=>d.x)),cov=sum(data.map(d=>(d.x-u.m)*(d.y-m)))
  check(u.ss>0&&ss>0,'Both columns must have variation.')
  const slope=cov/u.ss,r=cov/Math.sqrt(ss*u.ss)
  Object.assign(model,{slope,intercept:m-slope*u.m,u})
  tables.push(['Linear association',['N','Pearson r','Slope','Intercept','R² (%)'],[[n,r,slope,model.intercept,100*r*r]]])
  model.note='Observed X range '+fmt(u.lo)+' to '+fmt(u.hi)+'. Check for outliers and nonlinear patterns.'
 }else {if(k===8||k===9)normalStudy(model,confidence);stats()}
 return model
}

lessons.push(
 ['Graphical summary','Stat → Basic Statistics → Graphical Summary','Choose Wall_mm under Variables. Set the confidence level and review the histogram, boxplot and mean interval.','The orange normal curve estimates expected bin counts. The box covers the middle 50% of observations. The interval below estimates the population mean assuming independent normal sampling.','Does a narrow confidence interval for the mean guarantee all tubes meet specification?','No, individual readings can vary widely','Yes, the interval contains every tube','Compare individual values to specifications and check stability before evaluating capability.'],
 ['Normality test','Stat → Basic Statistics → Normality Test','Select Wall_mm and choose Anderson–Darling. Compare the probability plot with the fitted line and read the test statistic and p-value.','Each point compares an ordered reading with its cumulative plotting position. A normal sample should fall roughly along the fitted line. Tail departures, curvature and clusters merit investigation.','Does a p-value of 0.20 prove normality at α = 0.05?','No, the test found insufficient evidence against normality','Yes, the population is certainly normal','Inspect the plot and sampling process as well. Small samples have limited power.']
)

// Evaluate log Φ directly in the far left tail to avoid cancellation.
function logPhi(z){
 if(z < -6){
  let tail=0
  for(let i=30;i>0;i--)tail=i/(-z+tail)
  return -.5*z*z-.5*Math.log(2*Math.PI)-Math.log(-z+tail)
 }
 return Math.log(jStat.normal.cdf(z,0,1))
}
function normalStudy(model,confidence){
 const {all:{v,n,m,s,se,lo,hi},tables,k}=model
 check(n>=8,'Use at least eight complete observations for the normality assessment.')
 check(hi>lo&&s>0,'Normality requires variation. Check the measurement resolution.')
 let total=0
 for(let i=0;i<n;i++){
  total+=(2*i+1)*(logPhi((v[i]-m)/s)+logPhi((m-v[n-1-i])/s))
 }
 const ad=-n-total/n
 // Stephens correction and piecewise approximation for estimated normal parameters.
 const a=ad*(1+.75/n+2.25/(n*n))
 const pv=a<.2?-Math.expm1(-13.436+101.14*a-223.73*a*a):
  a<.34?-Math.expm1(-8.318+42.796*a-59.938*a*a):
  a<.6?Math.exp(.9177-4.279*a-1.38*a*a):
  a>13?0:Math.exp(1.2937-5.709*a+.0186*a*a)
 const alpha=(100-confidence)/100
 model.normal={ad,pv,confidence}
 tables.push(['Anderson–Darling · estimated normal parameters',['N','A²','Adjusted A²','Approx. P','α'],[[n,ad,a,pv<.0001?'< 0.0001':pv,alpha]]])
 model.note=(pv<alpha?'Evidence against normality. Investigate the distribution before using normal estimates.':'Insufficient evidence against normality. This does not establish a normal distribution.')+' Test level '+(100-confidence)+'%.'
 if(k===8){
  const h=se*jStat.studentt.inv(1-alpha/2,n-1)
  model.normal.interval=[m-h,m+h]
  tables.push([confidence+'% confidence interval for the mean',['Lower','Mean','Upper'],[[m-h,m,m+h]]])
 }
}
