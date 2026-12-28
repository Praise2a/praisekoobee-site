export const lessons=[
['One-way ANOVA','Stat → ANOVA → One-Way','Select one stacked response and one categorical factor (X). Choose equal variances. Request residual plots and Tukey comparisons.','Analysis of variance compares independent group means. Points are group means and the bars are individual confidence intervals using the pooled standard deviation. Inspect sampling independence, residual normality and similar spreads. Consider Welch’s test if variances differ.','What does a significant overall F test support?','At least one population mean differs','All pairs differ','A separate simultaneous comparison is needed to identify specific pairs.'],
['Display descriptive statistics','Stat → Basic Statistics → Display Descriptive Statistics','Choose a numeric variable. Select mean, standard deviation, quartiles and standard error.','The mean estimates center. The sample standard deviation s uses n − 1 degrees of freedom. The standard error measures precision of the mean under independent sampling. Quartiles here use interpolated positions (n + 1)p clipped to the sample.','Which statistic describes individual measurement spread?','Sample standard deviation','Standard error of the mean','Increasing sample size generally reduces the standard error even when the process spread stays the same.'],
['Histogram','Graph → Histogram → Simple','Select the response as the graph variable. Compare different interval widths in the graph editor.','Each bar counts observations in an interval. Intervals include their left boundary and the last includes its upper boundary. Look for gaps or multiple peaks. Pooling different shifts can hide the cause of variation.','What does a tall bar indicate?','Many observations in one interval','An observation outside specification','The vertical scale measures frequency. A specification requires an external engineering requirement.'],
['Boxplot','Graph → Boxplot → One Y → With Groups','Set the response as the graph variable and the shift as the grouping factor (X).','The box spans the middle half. The line marks the median. Whiskers reach observed values within 1.5 interquartile ranges of the box. Check isolated points against the source record before excluding anything.','What does the horizontal line inside a box represent?','Median','Mean','The median divides the ordered sample into halves.'],
['Individual value plot','Graph → Individual Value Plot → One Y → With Groups','Select the response and a categorical factor (X).','Each dot is one reading. Repeated values are spread horizontally. Compare spread and overlap before interpreting group differences.','Do separated dots prove a shift caused a change?','No, check grade and coil differences','Yes, separation proves causation','Shift assignments can be confounded with material or product mix.'],
['Scatterplot','Graph → Scatterplot → Simple','Select a numeric Y response and a meaningful numeric X predictor. Avoid arbitrary identifiers.','Each point represents one matched X and Y pair. Pearson correlation r standardizes covariance by the two sample standard deviations. Look for curvature, clusters and influential points. Use incoming strip thickness as X in the example.','Can a curved relationship have near-zero correlation?','Yes','No','Pearson correlation measures linear association.'],
['1-sample t','Stat → Basic Statistics → 1-Sample t','Select one sample in a column and enter the hypothesized mean. Choose a two-sided alternative.','Use independent measurements with a roughly normal population for small samples. The confidence interval estimates the population mean. It cannot certify individual tubes.','Does a large p-value establish equivalence?','No, define a margin and test equivalence','Yes','Failure to reject a difference can also reflect a small sample.'],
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
export function analyze(k,rows,y,x,target,confidence,settings={}){
 const grouped=[0,3,4].includes(k),paired=[5,7].includes(k),p=1-confidence/100
 check(!(grouped||paired)||x!==y,'Choose two different columns.')
 const num=(v,i)=>{check(/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(v)&&Number.isFinite(+v)&&Math.abs(+v)<1e50,'Expected a numeric reading at row '+(i+1)+'. Check your column selection.');return +v}
 if(k>=15)return spread(k,rows,y,x,target,confidence,settings,num)
 if(k>=10)return compareMeans(k,rows,y,x,target,confidence,settings,num)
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
 const tables=[],model={data,all,keys,groups,tables,k,confidence}
 const summary=(label,g)=>[label,g.n,g.m,g.s,g.se,g.lo,g.q1,g.med,g.q3,g.hi]
 const stats=()=>tables.push(['Descriptive statistics',['Sample','N','Mean','StDev','SE Mean','Min','Q1','Median','Q3','Max'],grouped?groups.map((g,i)=>summary(keys[i],g)):[summary('All',all)]])
 if(k===0){
  const f=groups.length-1,d=n-groups.length,e=sum(groups.map(g=>g.ss)),b=sum(groups.map(g=>g.n*(g.m-m)**2))
  check(f>0&&groups.every(g=>g.n>=2),'Use two or more groups with at least two readings each.')
  check(e>0,'Within-group variation is zero. The pooled F test is undefined.')
  const F=b/f/(e/d),pv=F===0?1:jStat.centralF.cdf(1/F,d,f)
  tables.push(['Analysis of variance',['Source','DF','Adj SS','Adj MS','F','P'],[['Factor',f,b,b/f,F,pv],['Error',d,e,e/d],['Total',n-1,b+e]]],['Model summary',['S','R² (%)','Adjusted R² (%)'],[[Math.sqrt(e/d),100*b/(b+e),100*(1-e/d/((b+e)/(n-1)))]]])
  model.note=(pv<p?'Evidence of different means. Use simultaneous comparisons to locate the differences.':'Insufficient evidence of different means.')+' Pooled F test at α = '+fmt(p)+'.'
  const critical=jStat.studentt.inv(1-p/2,d)
  for(const g of groups){
   const margin=critical*Math.sqrt(e/d/g.n)
   g.limits=[g.m-margin,g.m+margin]
  }
  model.significant=[]
  stats()
  if(groups.length<=8){
   const q=jStat.tukey.inv(confidence/100,groups.length,d),pairs=[]
   for(let j=0;j<groups.length;j++)for(let i=j+1;i<groups.length;i++){
    const delta=groups[i].m-groups[j].m,h=q*Math.sqrt(e/d/2*(1/groups[i].n+1/groups[j].n))
    if(Math.abs(delta)>h)model.significant.push([i,j])
    pairs.push([keys[i]+' − '+keys[j],delta,delta-h,delta+h,Math.abs(delta)>h?'Yes':'No'])
   }
   tables.push(['Tukey · '+confidence+'% simultaneous intervals',['Pair','Difference','Lower','Upper','Excludes zero'],pairs])
  }
 }else if(k===6){
  check(Number.isFinite(target)&&se>0,'Enter a target and use a sample with nonzero spread.')
  const t=(m-target)/se,h=jStat.studentt.inv(1-p/2,n-1)*se,pv=2*jStat.studentt.cdf(-Math.abs(t),n-1)
  model.comparison={estimate:m,lower:m-h,upper:m+h,target,confidence,pv,df:n-1,se,t}
  tables.push(['Two-sided test · '+confidence+'% interval',['Target','Mean','Lower','Upper','T','DF','P'],[[target,m,m-h,m+h,t,n-1,pv]]])
  model.note=pv<p?'Evidence that the population mean differs from the target.':'Insufficient evidence of a difference from the target.'
  stats()
 }else if(paired){
  if(k===7)check(n>=3,"A fitted line report needs at least three complete pairs.")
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
 ['Graphical summary','Stat → Basic Statistics → Graphical Summary','Choose Wall_mm under Variables. Set the confidence level and review the histogram, boxplot and mean interval.','The red normal curve estimates expected bin counts. The box covers the middle 50% of observations. The interval below estimates the population mean assuming independent normal sampling.','Does a narrow confidence interval for the mean guarantee all tubes meet specification?','No, individual readings can vary widely','Yes, the interval contains every tube','Compare individual values to specifications and check stability before evaluating capability.'],
 ['Normality test','Stat → Basic Statistics → Normality Test','Select Wall_mm and choose Anderson–Darling. Compare the probability plot with the fitted line and read the test statistic and p-value.','Each point compares an ordered reading with its cumulative plotting position. A normal sample should fall roughly along the fitted line. Tail departures, curvature and clusters merit investigation.','Does a p-value of 0.20 prove normality at α = 0.05?','No, the test found insufficient evidence against normality','Yes, the population is certainly normal','Inspect the plot and sampling process as well. Small samples have limited power.']
)

// Evaluate log Φ directly in the far left tail to avoid cancellation.
export function logPhi(z){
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

lessons.push(
 ['2-sample t','Stat → Basic Statistics → 2-Sample t','Subset the worksheet to the two planned shifts. Select both samples in one column, enter Wall_mm and Shift, and leave equal variances unchecked. Confirm the subtraction order.','Welch’s test compares independent group means. On the optional interval plot, the dot estimates the first mean minus the second. The dashed line marks the hypothesized difference.','Must both shifts have the same sample size?','No, each contributes its own sampling variance','Yes, each tube needs a match','Independent samples can differ in size. Each should represent its own population.'],
 ['Paired t','Stat → Basic Statistics → Paired t','Select Strip_mm as sample 1 and Wall_mm as sample 2. Set the hypothesized difference to zero and choose the two-sided alternative.','The dot estimates the mean within-tube change. The interval describes uncertainty about that mean. The test uses the spread of differences across complete pairs.','One tube lacks its final reading. What should you do?','Exclude that pair and investigate why it is missing','Pair its first reading with the next tube','Both measurements must correspond to the same unit.'],
 ['1-sample Z','Stat → Basic Statistics → 1-Sample Z','Choose Reference_mm. Enter 0.02 for the known standard deviation and test a mean of 5.00 using the two-sided alternative.','The interval uses the supplied population standard deviation. Compare the target line with the interval limits. The sample standard deviation is descriptive only.','Can you enter this sample’s standard deviation as the known population value?','No, use a one-sample t test when estimating spread from this sample','Yes, if the value has enough decimals','Knowing the population spread is a separate assumption.']
)

function compareMeans(k,rows,y,x,target,confidence,settings,num){
 const {sigma,first,second}=settings
 check(Number.isFinite(target),'Enter a finite hypothesized value.')
 const data=[],groups=[],names=[],firstValues=[],secondValues=[],points=[]
 const add=(name,a)=>{
  check(a.length>=2,'At least two complete observations per sample are required.')
  groups.push(describe(a));names.push(name)
 }
 if(k===10){
  check(y!==x&&first&&second&&first!==second,'Select a factor and two distinct levels.')
  for(const key of [first,second]){
   const a=[]
   rows.forEach((r,i)=>{if(r[x].trim()===key&&r[y].trim()){const value=num(r[y].trim(),i);a.push(value);points.push({x:key,y:value,i:i+1})}})
   add(key,a);data.push(...a)
  }
 }else{
  check(k!==11||x!==y,'Select two different paired measurements.')
  rows.forEach((r,i)=>{
   if(!r[y].trim()||(k===11&&!r[x].trim()))return
   if(k===11){firstValues.push(num(r[y].trim(),i));secondValues.push(num(r[x].trim(),i))}
   data.push(num(r[y].trim(),i)-(k===11?num(r[x].trim(),i):0))
  })
  add(k===11?'Differences':'Sample',data)
 }
 const [a,b]=groups
 let estimate=a.m,se=a.se,df=a.n-1
 if(k===10){
  const u=a.ss/(a.n-1)/a.n,v=b.ss/(b.n-1)/b.n
  estimate-=b.m;se=Math.sqrt(u+v)
  df=(u+v)**2/(u*u/(a.n-1)+v*v/(b.n-1))
 }
 if(k===12){
  check(Number.isFinite(sigma)&&sigma>0,'Enter a positive known population standard deviation.')
  se=sigma/Math.sqrt(a.n)
 }
 check(se>0&&Number.isFinite(se),'Zero standard error. Check the measurements and pairing.')
 const alpha=1-confidence/100,t=(estimate-target)/se
 const z=k===12,crit=z?jStat.normal.inv(1-alpha/2,0,1):jStat.studentt.inv(1-alpha/2,df)
 const pv=z?jStat.erfc(Math.abs(t)/Math.SQRT2):2*jStat.studentt.cdf(-Math.abs(t),df)
 const lower=estimate-crit*se,upper=estimate+crit*se
 const tables=[
 ['Sample statistics',['Sample','N','Mean','StDev'],groups.map((g,i)=>[names[i],g.n,g.m,g.s])],
 [k===10?'Welch · '+first+' − '+second:k===11?'Paired differences · first − second':'Known population spread · σ = '+fmt(sigma),
 ['Estimate','Null value','SE',z?'Z':'T','DF','P'],[[estimate,target,se,t,z?'—':df,pv<1e-12?'< 10⁻¹²':pv]]],
 [confidence+'% confidence interval',['Lower','Upper'],[[lower,upper]]]]
 const note=(pv<alpha?'Reject the null hypothesis.':'Insufficient evidence to reject the null hypothesis.')+' Two-sided test at α = '+fmt(alpha)+'.'
 return {k,tables,note,all:describe(data),points,keys:names,sigma,confidence,samples:k===11?[describe(firstValues),describe(secondValues)]:groups,comparison:{estimate,lower,upper,target,confidence,pv,df,se,t}}
}

lessons.push(
 ['1 proportion','Stat → Basic Statistics → 1 Proportion','Use summarized counts.','The dot is the observed proportion of rejected tubes. Compare the Wilson interval with the dashed reference. The displayed scale is percent.','What counts as one event?','One tube rejected on first inspection','Every weld flaw, even on the same tube','A proportion counts affected units once. Multiple defects on a tube do not create extra trials.'],
 ['2 proportions','Stat → Basic Statistics → 2 Proportions','Use independent sample counts.','The estimate is the first rate minus the second, in percentage points. Zero means equal rates. The interval uses separate variance estimates.','Can you use this test on the same tubes inspected twice?','No, the results are paired','Yes, if both sample sizes match','Use a matched binary analysis such as McNemar’s test for repeated classification of the same units.']
)

lessons.push(
 ['1 Variance','Stat → Basic Statistics → 1 Variance','Test a standard deviation.','The red line marks the reference standard deviation. The interval assumes independent normal readings. Outliers can change both limits substantially.','What does σ measure?','Population spread in the original units','Distance from the nominal mean','A process can be centered and still vary too much.'],
 ['2 Variances','Stat → Basic Statistics → 2 Variances','Compare two independent samples.','The point estimates the ratio of standard deviations in the selected order. The F interval assumes independent normal samples. Reversing the order reciprocates the ratio.','What does a ratio of 2 mean?','The first sample standard deviation is twice the second','The first variance is twice the second','The corresponding variance ratio is 4.'],
 ['Test for Equal Variances','Stat → ANOVA → Test for Equal Variances','Compare independent groups.','Points show sample standard deviations with simultaneous normal-theory intervals. Use the global test to assess differences. Bartlett is sensitive to nonnormality.','Can a significant global test identify a specific pair?','No, investigate with adjusted comparisons','Yes, choose the two most distant points','Selecting extremes after viewing the data inflates false positives.']
)
function spread(k,rows,y,x,target,confidence,{first,second},num){
 const one=k===15,two=k===16,alpha=1-confidence/100
 check(one||x!==y,'Select different response and factor columns.')
 if(one||two)check(Number.isFinite(target)&&target>0,'Enter a positive hypothesized value.')
 if(two)check(first&&second&&first!==second,'Choose two distinct samples.')
 const bins=new Map(one?[['Sample',[]]]:two?[[first,[]],[second,[]]]:[])
 rows.forEach((row,i)=>{
  const key=one?'Sample':row[x].trim(),v=row[y].trim()
  if(!key||!v||(two&&!bins.has(key)))return
  if(!bins.has(key))bins.set(key,[])
  bins.get(key).push(num(v,i))
 })
 const g=bins.size,keys=[...bins.keys()]
 check(one||two||(g>=3&&g<=20),'Use 3–20 groups here. For two groups select 2 Variances.')
 const chi=jStat.chisquare,F=jStat.centralF,tail=alpha/(2*g)
 const groups=[...bins.values()].map(v=>{
  check(v.length>=2&&Math.min(...v)<Math.max(...v),'Each sample needs at least two observations with positive spread.')
  const a=describe(v),df=a.n-1
  return {...a,df,lower:Math.sqrt(a.ss/chi.inv(1-tail,df)),upper:Math.sqrt(a.ss/chi.inv(tail,df))}
 })
 const n=sum(groups.map(a=>a.n)),d=n-g,[a,b]=groups,tests=[]
 let estimate=a.s,lower=a.lower,upper=a.upper
 if(one){
  const stat=a.ss/target**2,p=chi.cdf(stat,d)
  tests.push(['Chi-Square',d,stat,2*Math.min(p,1-p)])
 }else if(two){
  estimate=a.s/b.s
  const stat=(estimate/target)**2
  lower=estimate/Math.sqrt(F.inv(1-alpha/2,a.df,b.df))
  upper=estimate/Math.sqrt(F.inv(alpha/2,a.df,b.df))
  tests.push(['F',a.df+', '+b.df,stat,Math.min(1,2*F.cdf(stat,a.df,b.df),2*F.cdf(1/stat,b.df,a.df))])
 }else{
  const z=groups.map(a=>describe(a.v.map(v=>Math.abs(v-a.med))))
  const center=sum(z.map(a=>a.n*a.m))/n,within=sum(z.map(a=>a.ss))
  check(within>0,'Levene’s test needs variation in absolute deviations within groups.')
  const w=sum(z.map(a=>a.n*(a.m-center)**2))/(g-1)/(within/d)
  const t=Math.max(0,(d*Math.log(sum(groups.map(a=>a.ss))/d)-sum(groups.map(a=>a.df*Math.log(a.ss/a.df))))/(1+(sum(groups.map(a=>1/a.df))-1/d)/(3*(g-1))))
  tests.push(['Levene',g-1+', '+d,w,w?F.cdf(1/w,d,g-1):1],['Bartlett',g-1,t,1-chi.cdf(t,g-1)])
 }
 const [name,,,p]=tests[0]
 const claim=one?'σ differs from '+fmt(target):two?'σ₁/σ₂ differs from '+fmt(target):'spread differs across groups'
 const note=name+' test at α = '+fmt(alpha)+(p<alpha?' provides evidence that ':' gives insufficient evidence that ')+claim+'. A nonsignificant result does not establish equality.'
 return {k,all:{n},keys,groups,confidence,target,estimate,lower,upper,tests,note}
}

lessons.push(['Power and Sample Size · 1-Sample Z','Stat → Power and Sample Size → 1-Sample Z','Plan a test against a fixed mean.','The curve shows detection probability for each true shift. At zero the rejection probability equals α. The orange point marks the planned positive shift. Equal negative shifts have the same power. Assume independent normal readings and a known population standard deviation.','What does 90% power mean for the specified shift?','About 9 in 10 repeated studies detect that shift','The process has a 90% chance of being on target','Power is conditional on a particular true shift and sampling design.'])

for(const [name,q,right,wrong,why] of [
 ['1-Sample t','Why plan with t when pilot data provide a spread estimate?','The study will estimate the unknown population spread','A pilot estimate makes population spread known','Estimating spread adds uncertainty, especially with few tubes.'],
 ['2-Sample t','The output gives 86 per group. How many independent tubes are needed?','172','86','This balanced design assigns 86 tubes to each of two groups.'],
 ['Paired t','Which variability estimate belongs in this design?','Standard deviation of within-tube differences','Standard deviation of all readings pooled together','Pairing removes shared tube effects. Preserve the link between readings.']
])lessons.push(['Power and Sample Size · '+name,'Stat → Power and Sample Size → '+name,'Plan a two-sided test.','The horizontal axis shows the true signed difference. The orange point marks power at the planned difference. At zero the curve reaches α. Power depends on the assumed spread and independent sampling units.',q,right,wrong,why])

for(const [name,guide,q,right,wrong,why] of [
 ['1 Proportion','The horizontal axis is the true reject fraction. Power is α at the historical rate. Normal approximations need enough expected events and non-events.','What represents a 3% rejection rate?','0.03','3','Enter the probability as a fraction of one.'],
 ['2 Proportions','The baseline stays fixed as the comparison rate varies. Two independent samples of equal size are assumed. Sparse counts weaken the normal approximation.','If n = 500 per line, how many tubes are required?','1,000','500','Allocate the full sample size to each line.'],
 ['1 Variance','At an SD ratio of 1 the null holds. Normality is essential for the chi-square calculation.','What variance ratio corresponds to an SD ratio of 0.8?','0.64','0.8','Variance is the square of the standard deviation.'],
 ['2 Variances','The F curve assumes independent normal groups. Ratios on either side of 1 represent opposite directions.','Which spread belongs in the numerator?','The first group’s standard deviation','The larger standard deviation in every study','Predefine the order to preserve the engineering interpretation.'],
 ['One-Way ANOVA','The horizontal axis is the largest gap between population means. Intermediate means are placed at the midpoint for conservative power. Assume independent normal errors and common variance.','Does adequate global power guarantee power for every pair?','No','Yes','Plan specific pairwise contrasts separately.']
])lessons.push(['Power and Sample Size · '+name,'Stat → Power and Sample Size → '+name,'Plan the study before sampling.',guide+' The orange point marks the selected design.',q,right,wrong,why])

for(const [name,meaning,q,right,wrong,why] of [
 ['I-MR','Individuals and Moving Range','Which readings form the moving range at observation 8?','7 and 8','8 and 9','Each moving range ends at the current observation.'],
 ['Xbar-R','Subgroup Mean and Range','Which chart should you review first?','The range chart','The mean chart','Unstable ranges can distort the limits for means.'],
 ['Xbar-S','Subgroup Mean and Standard Deviation','What does S measure?','Variation within each subgroup','Variation between subgroup means','Each S uses all readings within one subgroup.']
])lessons.push([name,'Stat → Control Charts → Variables Charts for '+(name==='I-MR'?'Individuals':'Subgroups')+' → '+name,'Use time-ordered data.',meaning+'. Inspect the lower panel first. Green marks the center line (CL). Red lines are upper and lower control limits (UCL and LCL). A red square marks the ending point of a selected test signal. Customer specifications are separate.',q,right,wrong,why])

for(const [name,meaning,q,right,wrong,why] of [
 ['P','Fraction of tubes rejected','How many times is one tube with three flaws counted?','Once','Three times','Each tube has a single pass or fail outcome.'],
 ['NP','Number of tubes rejected','What is plotted for 8 rejects among 200 tubes?','8','0.04','NP uses a count. The P chart uses a fraction.'],
 ['C','Number of defects per fixed inspection area','When is a C chart appropriate?','Equal inspection opportunity','Different inspected lengths each period','Use a U chart when exposure changes.'],
 ['U','Defects per unit of exposure','How many defects per metre are 12 indications over 80 m?','0.15','6.67','Divide defects by inspected length.']
])lessons.push([name,'Stat → Control Charts → Attributes Charts → '+name,'Keep inspection order.',meaning+'. Green shows the expected value. Red lines show three-sigma limits. Red squares mark the last point of each detected pattern. Tests 2–4 look for runs, trends and alternation.',q,right,wrong,why])

lessons.push(['Normal Capability Analysis','Stat → Quality Tools → Capability Analysis → Normal','Use measurements in production order.','The histogram shows observed frequencies. The dashed curve uses within-subgroup variation and the solid curve uses overall variation. Compare both with the lower specification limit (LSL), upper specification limit (USL) and target. Specifications come from engineering requirements. Control limits come from the process.','Which index reflects overall spread and proximity to the nearest specification?','Ppk','Cp','Ppk uses the overall standard deviation and the nearer specification. Cp compares the tolerance width with six within-process standard deviations.'])

lessons.push(
 ['Nonnormal Capability Analysis','Stat → Quality Tools → Capability Analysis → Nonnormal','Fit positive readings.','Compare the fitted curve with observed counts and check the tails on the quantile plot. Overall performance assumes stable production and a suitable distribution.','Why can two distributions produce different expected rejects?','Their fitted tail probabilities differ','They change the measured rejects','Observed counts stay fixed when the model changes.'],
 ['Individual Distribution Identification','Stat → Quality Tools → Individual Distribution Identification','Compare candidate models.','In each quantile plot the horizontal axis shows fitted values and the vertical axis shows ordered observations. Consistent tail curvature indicates misfit.','Does the smallest AIC prove a model fits?','No','Yes','Akaike information criterion ranks candidates. Even the strongest candidate can fit poorly.'],
 ['Box-Cox Transformation','Stat → Control Charts → Box-Cox Transformation','Use individual measurements in production order.','The green line marks the minimum standardized variation. The red point shows the chosen power. Compare original and transformed quantiles.','Which power gives the natural logarithm?','0','1','At λ = 0 the log transformation is used. A power of 1 preserves the original units.'],
 ['Normal Capability Sixpack','Stat → Quality Tools → Capability Sixpack → Normal','Check the time sequence and fit.','Review the left panels for stability, then check the histogram and normal quantiles. The last panel compares within and overall six-sigma spreads with the specification interval.','What takes priority when a control chart signals?','Investigate the affected period','Declare capability from Cpk alone','Unstable data can make projections unreliable.']
)

for(const [name,method,guide,q,right,wrong,why] of [
 ['Crossed Gage R&R','Gage R&R Study (Crossed)','Compare variance contributions and study variation separately. Nonparallel operator profiles suggest a part-specific effect.','Which design is crossed?','Every operator measures every part','Each operator measures different parts','The shared parts separate operator differences from part differences.'],
 ['Type 1 gage','Type 1 Gage Study','Check measurement order, the certified reference and the study allowance. Cg measures precision. Cgk also penalizes bias.','Which index accounts for bias?','Cgk','Cg','A precise gage can consistently read high.'],
 ['Linearity and bias','Gage Linearity and Bias Study','Read the fitted bias against the zero line. Confidence bands refer to the mean bias at each reference.','What does a significant slope suggest?','Bias changes with reference size','Only a constant offset','A constant correction cannot remove a systematic slope.'],
 ['Gage stability','','Read moving ranges first. Check individual readings for points beyond three sigma and runs of nine on one side.','Can a stable gage be biased?','Yes','No','A constant offset can persist without a change in stability.']
])lessons.push([name,method?'Stat → Quality Tools → Gage Study → '+method:'Stat → Control Charts → Variables Charts for Individuals → I-MR','Use the measurement study worksheet.',guide,q,right,wrong,why])

lessons.push(
 ['Nested Gage R&R','Stat → Quality Tools → Gage Study → Gage R&R Study (Nested)','Assign different batches to each operator.','Read the range chart first. Each batch belongs to one operator, so an operator-by-batch interaction cannot be estimated separately. The component bars compare variance, spread and tolerance.','When is a nested design appropriate?','Each operator tests separate homogeneous batches','Every operator measures the same marked pipes','Treat comparable specimens within a batch as replicates only when their variation is negligible.'],
 ['Attribute agreement','Stat → Quality Tools → Attribute Agreement Analysis','Use repeated categorical ratings.','The left panel measures consistency over trials. The right measures agreement with the known standard. Exact binomial limits quantify uncertainty. Fleiss’ kappa adjusts for chance agreement.','Can a consistent inspector classify the same defect incorrectly twice?','Yes','No','Repeatability alone does not demonstrate accuracy.'])

lessons.push(
 ['Binomial Capability Analysis','Stat → Quality Tools → Capability Analysis → Binomial','Count rejected tubes by lot.','Check the P chart before interpreting percent defective and parts per million (PPM).','A tube fails two tests. How many defective tubes does it represent?','One','Two','The response counts distinct rejected tubes.'],
 ['Poisson Capability Analysis','Stat → Quality Tools → Capability Analysis → Poisson','Count weld indications per metre.','Check the U chart before interpreting defects per unit (DPU).','What is the rate for six indications across 120 metres?','0.05 defects per metre','5% defective tubes','One tube can have several defects. The exposure here is length.'])

for(const t of ['P′','U′'])lessons.push(['Laney '+t+' Chart','Stat → Control Charts → Attributes Charts → Laney '+t,'Keep samples in inspection order.','Compare Sigma Z with 1 and inspect the adjusted limits.',t==='P′'?'What does Sigma Z above 1 do to the P chart limits?':'What does Sigma Z below 1 do to the U chart limits?',t==='P′'?'Widens them':'Narrows them',t==='P′'?'Narrows them':'Widens them','Sigma Z multiplies the conventional standard error. The pooled center stays fixed.'])
