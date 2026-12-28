const common=['Pipe-Life.csv',['Hours','Failed','Temp_C','Load_kN']]
export const lifeFiles={
 intervalLife:['Pipe-Intervals.csv',['Start_h','End_h']],overview:common,accelerate:common,coxOne:common,
 claims:['Pipe-Warranty.csv',['Installed','Returned','Exposure_months']],
 growth:['Pipe-Repairs.csv',['Cumulative_h']],
 demoLife:['Pipe-TestPlans.csv',['Shape','ScaleGoal_h','Units']]
}
const sum=v=>v.reduce((a,b)=>a+b,0),avg=v=>sum(v)/v.length
const range=n=>Array.from({length:n},(_,i)=>i)
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
export function life(k,y,x,z,param,table,stats){
 const n=y.length,I=range(n),positive=y.every(t=>t>0),end=Math.max(...y)
 const curve=(t,v,xlabel,ylabel)=>({kind:'line',x:t,y:v,xlabel,ylabel})
 const grid=max=>range(101).map(i=>max*i/100)
 const result=(chart,note)=>({chart,note})
 if(k==='demoLife'){
  check(positive&&param>0&&param<100&&x.every(v=>v>0)&&z.every(v=>Number.isInteger(v)&&v>0),'Use positive shapes, scale goals, whole unit counts and confidence between 0 and 100%.')
  const times=I.map(i=>x[i]*(-Math.log1p(-param/100)/z[i])**(1/y[i]))
  check(times.every(Number.isFinite),'Review extreme input values.')
  table('Substantiation Test Plan',['Shape','Scale Goal','Confidence','Failures','Sample Size','Testing Time'],I.map(i=>[y[i],x[i],param+'%',0,z[i],times[i].toFixed(3)]))
  return result({kind:'scatter',x:z,y:times,xlabel:'Sample Size',ylabel:'Testing Time (h)'},'Test each unit for at least the calculated duration. Round up to a feasible duration. One failure invalidates this zero-failure demonstration. Confirm that the assumed Weibull shape is justified.')
 }
 if(k==='growth'){
  check(positive&&param>=end&&I.every(i=>!i||y[i]>y[i-1]),'Enter increasing cumulative event times for one system. The observation end must cover every event.')
  const beta=n/sum(y.map(v=>Math.log(param/v))),eta=param/n**(1/beta)
  stats({'Shape':beta,'Scale':eta,'End time':param,'Rate at end':beta*n/param},'Power-Law Process · Maximum Likelihood')
  const t=[0,...y,param]
  return result({...curve(t,[0,...I.map(i=>i+1),n],'Cumulative hours','Cumulative failures'),kind:'scatter',other:t.map(v=>n*(v/param)**beta),primary:'Observed',otherName:'Power law'},'The fitted failure intensity '+(beta>1?'increases':beta<1?'decreases':'is constant')+' with age. Check for overhaul or duty-cycle changes before attributing the trend to repair quality.')
 }
 if(k==='claims'){
  check(positive&&param>0&&I.every(i=>Number.isInteger(y[i])&&Number.isInteger(x[i])&&x[i]>=0&&x[i]<=y[i]&&z[i]>0)&&sum(x)>0,'Use installed counts, first claims no greater than installations, positive total unit-months at risk and forecast horizon.')
  const rate=sum(x)/sum(z),remaining=sum(y)-sum(x),pred=t=>remaining*(-Math.expm1(-rate*t))
  stats({'Installed':sum(y),'First claims':sum(x),'At risk':remaining,'Failure rate':rate},'Exponential Model')
  const t=range(13).map(i=>param*i/12)
  table('Warranty Predictions',['Future months','Expected cumulative returns'],t.map(v=>[v,pred(v)]))
  return result(curve(t,t.map(pred),'Months ahead','Expected returns'),'Forecast for surviving installed units with constant hazard. Exclude repeat claims. No new shipments or coverage expirations are modeled.')
 }
 if(k==='intervalLife'){
  check(I.every(i=>y[i]>=0&&(x[i]===-1||x[i]>=y[i]&&x[i]>0))&&sum(y)>0&&x.some(t=>t>0),'Use positive equal endpoints for exact failures, zero start for left censoring and −1 end for right censoring. Include finite failures and positive exposure.')
  const score=r=>sum(I.map(i=>-y[i]+(x[i]===-1?0:x[i]===y[i]?1/r:(x[i]-y[i])/Math.expm1(r*(x[i]-y[i])))))
  let a=0,b=1
  while(score(b)>0&&b<1e10)b*=2
  check(score(b)<0,'No finite interior maximum. Check interval units.')
  for(let j=0;j<100;j++){const v=(a+b)/2;if(score(v)>0)a=v;else b=v}
  const rate=(a+b)/2
  const type=I.map(i=>x[i]===-1?'Right censored':x[i]===y[i]?'Exact failure':y[i]===0?'Left censored':'Interval censored')
  table('Censoring Information',['Censoring','Count'],[...new Set(type)].map(t=>[t,type.filter(v=>t===v).length]))
  stats({Mean:1/rate,Median:Math.LN2/rate,'Failure rate':rate},'Exponential Distribution · Maximum Likelihood')
  const t=grid(Math.max(end,...x))
  return result(curve(t,t.map(v=>Math.exp(-rate*v)),'Hours','Survival probability'),'Inspection windows contribute probability mass between bounds. The exponential model assumes constant hazard. Check this against maintenance history before scheduling replacement.')
 }
 check(positive&&x.every(v=>v===0||v===1)&&sum(x)>=2,'Use positive hours and at least two failures. Enter 1 for failure and 0 for right censoring.')
 const D=sum(x),rate=D/sum(y)
 if(k==='overview'){
  const t=grid(end)
  stats({'Failures':D,'Right censored':n-D,'Mean':1/rate,'Median':Math.LN2/rate,'B10':-Math.log(.9)/rate},'Exponential Distribution')
  const data=t.map(v=>[v,rate*Math.exp(-rate*v),Math.exp(-rate*v),rate,rate*v])
  table('Distribution Overview',['Time','PDF','Survival','Hazard','Cumulative Hazard'],data)
  return result({...curve(t,data.map(v=>v[2]),'Hours','Probability'),primary:'Survival',other:t.map(v=>-Math.expm1(-rate*v)),otherName:'Failure'},'Inspect the hazard assumption. B10 estimates the time by which 10% fail. A constant failure rate cannot describe progressive wear.')
 }
 if(k==='accelerate'){
  const temps=[...new Set(z)].sort((a,b)=>a-b)
  check(temps.length===2&&temps[0]>-273.15&&param> -273.15,'Use two distinct test temperatures and a use temperature above absolute zero.')
  const means=temps.map(t=>{
   const ids=I.filter(i=>z[i]===t),d=sum(ids.map(i=>x[i]))
   check(d>0,'Each stress group needs a failure.')
   return sum(ids.map(i=>y[i]))/d
  })
  const u=t=>1/(t+273.15),slope=Math.log(means[1]/means[0])/(u(temps[1])-u(temps[0]))
  const life=t=>means[0]*Math.exp(slope*(u(t)-u(temps[0])))
  check(Number.isFinite(life(param))&&life(param)>0,'Extrapolation is numerically unstable. Review stress levels.')
  table('Arrhenius Model',['Temperature °C','Mean life (h)','B10 (h)'],[...temps,param].map(t=>[t,life(t),-Math.log(.9)*life(t)]))
  const lo=Math.min(...temps,param),t=grid(Math.max(...temps,param)-lo).map(v=>lo+v)
  return result(curve(t,t.map(life),'Temperature (°C)','Mean life (h)'),'With two temperatures the Arrhenius line fits both group estimates exactly. Test a third stress and confirm the same failure mechanism before relying on extrapolation.')
 }
 const times=[...new Set(y.filter((_,i)=>x[i]))].sort((a,b)=>a-b)
 const center=avg(z),w=z.map(v=>v-center)
 const strata=times.map(t=>[I.filter(i=>y[i]===t&&x[i]),I.filter(i=>y[i]>=t)])
 function evaluate(b){
  let score=0,info=0,ll=0
  for(const [event,risk] of strata){
   const shift=Math.max(...risk.map(i=>b*w[i])),d=event.length
   const moment=ids=>range(3).map(j=>sum(ids.map(i=>w[i]**j*Math.exp(b*w[i]-shift))))
   const r=moment(risk),e=moment(event)
   score+=sum(event.map(i=>w[i]));ll+=sum(event.map(i=>b*w[i]-shift))
   for(let l=0;l<d;l++){
    const [s,m,v]=r.map((t,j)=>t-l*e[j]/d)
    score-=m/s;info+=v/s-(m/s)**2;ll-=Math.log(s)
   }
  }
  return {score,info,ll}
 }
 let b=0,fit
 for(let j=0;j<60;j++){
  fit=evaluate(b)
  check(fit.info>1e-12,'No information. Check predictor variation or separation.')
  const step=fit.score/fit.info
  if(Math.abs(step)<1e-9)break
  let h=1
  while(h>1e-8&&evaluate(b+step*h).ll<fit.ll-1e-12)h/=2
  b+=step*h
 }
 check(Math.abs(fit.score/fit.info)<1e-8,'No finite fit. Check separation.')
 const se=1/Math.sqrt(fit.info),hr=Math.exp(b)
 stats({'Events':D,'Censored':n-D,'Tie adjustment':'Efron'},'Method')
 table('Coefficients',['Coef','SE Coef','Z-Value','P-Value'],[[b,se,b/se,2*jStat.normal.cdf(-Math.abs(b/se),0,1)]])
 table('Hazard Ratios',['Change','Hazard Ratio','Lower 95%','Upper 95%'],[[1,hr,Math.exp(b-1.96*se),Math.exp(b+1.96*se)]])
 const t=grid(Math.max(...z)-Math.min(...z)).map(v=>v+Math.min(...z))
 return result(curve(t,t.map(v=>Math.exp(b*(v-center))),'Predictor','Hazard relative to mean'),'The ratio compares one-unit increases in the fixed predictor. Check proportional hazards and independent censoring. This is a relative risk model, not an absolute lifetime prediction.')
}
