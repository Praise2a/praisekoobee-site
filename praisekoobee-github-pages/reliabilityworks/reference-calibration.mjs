// Numerical reference import and evidence calibration. Never represents a teaching dataset as Minitab or field data.
import {descriptive,regression,welch,anova,imr,reliabilityBlock,growth,factorial,accelerated,lifeDetails,tCritical} from './analytics.mjs?v=rw7'
import {fit,km,validate} from './life.mjs?v=rw7'
const avg=x=>x.reduce((a,b)=>a+b,0)/x.length
const finiteNumbers=r=>Array.isArray(r)&&r.every(Number.isFinite)
export const referenceMethods=[
 ['Descriptive statistics','Sample standard deviation (n−1); linear type-7 quartiles'],
 ['Power-law reliability growth','Time-truncated NHPP; MLE; cumulative failure hours; observation end specified'],
 ['Warranty life analysis','2-parameter Weibull/lognormal/normal and 1-parameter exponential MLE; right censor code 0; forecast expected claims'],
 ['Accelerated life regression','Complete observations; Arrhenius inverse absolute temperature; OLS; 95% two-sided coefficient CI'],
 ['Simple linear regression','OLS with intercept; 95% two-sided slope CI'],
 ['Welch two-sample t','Unequal variances; two-sided; difference group 1 minus group 2; 95% CI'],
 ['One-way fixed-effects ANOVA','One-way fixed effects; equal variances; no covariates; two-sided group comparison via omnibus F'],
 ['I-MR control chart','Individuals with moving range length 2; historical limits estimated from all input values; ±3 sigma; no excluded rows'],
 ['2² full-factorial DOE','Coded −1/+1 factors, balanced complete replicated cells, include A B AB; pure-error SE; two-sided tests'],
 ['Series/parallel reliability','Independent component-success probabilities; active redundancy; no common cause'],
 ['Monte Carlo uncertainty','Triangular min/mode/max, 2000 replications, teaching RNG; numeric identity across different RNGs is not expected'],
 ['Lifetime / survival analysis','2-parameter Weibull/lognormal/normal and 1-parameter exponential MLE; right censor code 0; KM with pointwise Greenwood log-log limits at 95%']
]
export function parseNumericWorksheet(text,columns,max=5000){
 if(typeof text!=='string'||text.length>750000)throw Error('Worksheet text is missing or too large.')
 const r=text.trim().split(/\r?\n/).filter(v=>v.trim()).map((line,i)=>{const cells=line.trim().split(/[,;\t ]+/);if(cells.length!==columns||cells.some(v=>v===''||!Number.isFinite(Number(v))))throw Error('Invalid numeric worksheet row '+(i+1)+': expected '+columns+' finite values.');return cells.map(Number)})
 if(!r.length||r.length>max)throw Error('Supply 1–'+max+' rows.')
 return r
}
export const methodColumns=i=>[1,1,2,2,2,2,2,1,3,1,3,2][i]
export const sameWorksheet=(a,b)=>a.length===b.length&&a.every((r,i)=>r.length===b[i].length&&r.every((v,j)=>v===b[i][j]))
const metric=(key,value,unit='dimensionless')=>({key,value:Number.isFinite(value)?value:null,unit})
const count=(key,value)=>metric(key,value,'count')
const value=(key,v,u)=>metric(key,v,u||'input')
function lifetimeMetrics(rows,mission,claim,fleet,warranty=false){
 validate(rows);if(!(mission>0&&Number.isFinite(mission)))throw Error('Positive mission time required.')
 const curve=km(rows),models=fit(rows),out=[count('Observations',rows.length),count('Failures',rows.filter(r=>r[1]).length),count('Censored',rows.filter(r=>!r[1]).length),metric('Total exposure',rows.reduce((n,r)=>n+r[0],0),'h')]
 if(!warranty){
  let last=curve.findLast(r=>r[0]<=mission);out.push(metric('KM reliability at mission',mission>curve.at(-1)[0]?null:last?.[4]??1))
  // Each original unique time row is individualized for exact reference comparison.
  for(const r of curve){let key='KM t='+r[0]+'h';out.push(count(key+' at risk',r[1]),count(key+' failures',r[2]),count(key+' censored',r[3]),metric(key+' survival',r[4]),metric(key+' lower 95%',r[4]>0&&r[4]<1?r[5]:null),metric(key+' upper 95%',r[4]>0&&r[4]<1?r[6]:null),metric(key+' cumulative hazard',r[7]))}
 }
 for(const m of models){const name=m.name,d=lifeDetails(m,rows,mission),param=name==='Weibull'?['Shape','Scale']:name==='Exponential'?['Mean']:['Location','Scale'],unit=name==='Weibull'?['dimensionless','h']:name==='Lognormal'?['log(h)','dimensionless']:name==='Exponential'?['h']:['h','h']
  out.push(metric(name+' log likelihood',m.ll,'log likelihood'),metric(name+' AIC',m.aic),metric(name+' MTTF',d.mean,'h'),metric(name+' B1',d.quantiles[0][1],'h'),metric(name+' B10',d.quantiles[1][1],'h'),metric(name+' median',d.quantiles[2][1],'h'),metric(name+' B90',d.quantiles[3][1],'h'),metric(name+' R at mission',m.survival(mission)),metric(name+' hazard at mission',d.hazard,'1/h'))
  if(warranty)out.push(metric(name+' expected claims',fleet*(1-m.survival(mission)),'count'),metric(name+' expected warranty cost',claim*fleet*(1-m.survival(mission)),'USD (model)'))
  m.params.forEach((v,j)=>out.push(metric(name+' '+param[j],v,unit[j]),metric(name+' '+param[j]+' SE',d.se[j],unit[j]),metric(name+' '+param[j]+' lower 95%',d.ci[j][0],unit[j]),metric(name+' '+param[j]+' upper 95%',d.ci[j][1],unit[j])))
 }
 return out
}
export function computeReferenceMetrics(method,rows,options={}){
 if(!referenceMethods[method]||!Array.isArray(rows)||!rows.length||rows.length>5000||rows.some(r=>!finiteNumbers(r)||r.length!==methodColumns(method)))throw Error('Invalid worksheet or reference method.')
 const o={mission:1000,temp:40,claim:2500,fleet:100,seed:247,unit:'input',...options},u=o.unit
 if(typeof u!=='string'||!u.trim()||u.length>40||/[\r\n,]/.test(u))throw Error('Enter a short explicit measurement unit, without commas.')
 let metrics=[]
 if(method===0){const d=descriptive(rows.flat());metrics=[count('N',d.n),...['mean','sd','se','min','q1','median','q3','max'].map(k=>value(k,d[k],u))]}
 else if(method===1){const g=growth(rows.flat(),o.mission);metrics=[metric('Shape beta',g.beta),metric('Scale coefficient',g.lambda,'h^-beta'),metric('Observed failure rate',g.observedRate,'1/h'),metric('Current failure intensity',g.intensity,'1/h'),metric('Instantaneous MTBF',g.mtbf,'h')]}
 else if(method===2||method===11)metrics=lifetimeMetrics(rows,o.mission,o.claim,o.fleet,method===2)
 else if(method===3){const r=accelerated(rows);metrics=[metric('Intercept',r.intercept,'log(h)'),metric('Slope',r.slope,'K/1000'),metric('R-squared',r.r2),metric('p-value',r.p),metric('Activation energy',r.activationEV,'eV'),metric('Predicted geometric life',r.predict(o.temp),'h')]}
 else if(method===4){const r=regression(rows);metrics=[value('Intercept',r.intercept,u),metric('Slope',r.slope,u+'/predictor unit'),metric('Slope SE',r.se,u+'/predictor unit'),metric('Slope lower 95%',r.slopeLow,u+'/predictor unit'),metric('Slope upper 95%',r.slopeHigh,u+'/predictor unit'),metric('R-squared',r.r2),metric('p-value',r.p)]}
 else if(method===5||method===6){const ids=[...new Set(rows.map(r=>r[0]))].sort((a,b)=>a-b),groups=ids.map(id=>rows.filter(r=>r[0]===id).map(r=>r[1]))
  if(method===5){if(groups.length!==2)throw Error('Two groups required.');const r=welch(...groups);metrics=[value('Mean difference',r.difference,u),metric('t statistic',r.t),metric('Degrees of freedom',r.df),metric('p-value',r.p),value('Difference lower 95%',r.low,u),value('Difference upper 95%',r.high,u)]}
  else{const r=anova(groups);metrics=[metric('Between SS',r.ssb,u+'²'),metric('Within SS',r.ssw,u+'²'),count('Between DF',r.dfBetween),count('Within DF',r.dfWithin),metric('Between MS',r.ssb/r.dfBetween,u+'²'),metric('Within MS',r.ssw/r.dfWithin,u+'²'),metric('F statistic',r.f),metric('p-value',r.p)]}}
 else if(method===7){const r=imr(rows.flat());metrics=[value('Individuals center',r.center,u),value('Individuals LCL',r.lcl,u),value('Individuals UCL',r.ucl,u),value('Estimated sigma',r.sigma,u),value('Moving range center',r.mrCenter,u),value('Moving range UCL',r.mrUcl,u),count('Signals',r.points.filter(p=>p[2]).length)]}
 else if(method===8){const r=factorial(rows);metrics=[value('Grand mean',r.grand,u),value('Factor A effect',r.A,u),value('Factor B effect',r.B,u),value('AB effect',r.AB,u),value('Effect SE',r.se,u),count('Pure error DF',r.df),...r.p.map((v,i)=>metric(['Factor A p','Factor B p','AB p'][i],v))]}
 else if(method===9){const r=reliabilityBlock(rows.flat());metrics=[metric('Series reliability',r.series),metric('Parallel reliability',r.parallel),metric('Series failure probability',1-r.series),metric('Parallel failure probability',1-r.parallel)]}
 else {if(rows.length!==1)throw Error('One triangular input row required.');let [a,b,c]=rows[0];if(!(a<=b&&b<=c&&c>a))throw Error('Use ordered min/mode/max.');metrics=[value('Theoretical mean',(a+b+c)/3,u),value('Theoretical SD',Math.sqrt((a*a+b*b+c*c-a*b-a*c-b*c)/18),u)]}
 return {method,methodName:referenceMethods[method][0],settings:referenceMethods[method][1]+(method===1||method===2||method===11?' · mission/end '+o.mission+' h':'')+(method===2?' · '+o.fleet+' at risk · '+o.claim+' USD per claim':'')+(method===3?' · use temperature '+o.temp+' °C':'')+' · measurement unit '+u,rows,metrics}
}
// RFC 4180-compatible line parser, bounded length, supports doubled quotes. Text keys are exact.
function splitCSV(line){let cells=[],txt='',quoted=false;for(let i=0;i<line.length;i++){let ch=line[i];if(ch==='"'){if(quoted&&line[i+1]==='"'){txt+='"';i++}else quoted=!quoted}else if(ch===','&&!quoted){cells.push(txt.trim());txt=''}else txt+=ch}if(quoted)throw Error('Unmatched CSV quote.');cells.push(txt.trim());return cells}
const csvRow=row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')
export function referenceTemplate(report,local=false){return [csvRow(['Metric','Unit','Value','Displayed decimals']),...report.metrics.filter(m=>m.value!=null).map(m=>csvRow([m.key,m.unit,local?m.value:'',local?'17':'']))].join('\n')}
export function parseReferenceCSV(text){
 if(typeof text!=='string'||text.length>3000000)throw Error('Reference CSV missing or exceeds size limit.')
 let rows=text.trim().split(/\r?\n/).filter(x=>x.trim()),head=rows.shift()?.replace(/^\ufeff/,'')
 if(!head||splitCSV(head).join('|').toLowerCase()!=='metric|unit|value|displayed decimals')throw Error('Use the four-column reference template header.')
 const result=new Map()
 for(let j=0;j<rows.length;j++){const r=splitCSV(rows[j]);if(r.length!==4||!r[0]||!r[1]||result.has(r[0]))throw Error('Reference metric row '+(j+2)+' is invalid or duplicated.')
  if(!r[2]&&!r[3])continue
  let decimals=Number(r[3]),v=Number(r[2]);if(!r[2]||!r[3]||!Number.isFinite(v)||!Number.isInteger(decimals)||decimals<0||decimals>17)throw Error('Reference value and displayed precision must be numeric on row '+(j+2)+'. Convert percent units and inequality displays before comparing.')
  result.set(r[0],{unit:r[1],v,decimals})}
 if(!result.size)throw Error('Paste actual reference output; blank template is not a comparison.')
 return result
}
export function compareReference(report,{referenceWorksheet,version,source,settings,confirmed=false,absolute=1e-8,relative=1e-6,referenceCSV}){
 if(!confirmed)throw Error('Confirm that source, version, identical input data and method/options were checked against the actual external output.')
 if(typeof version!=='string'||version.trim().length<2||version.length>120||typeof source!=='string'||source.trim().length<3||source.length>240)throw Error('Provide the software version/build and actual source file/report identifier.')
 if(settings?.trim()!==report.settings)throw Error('Method/options metadata do not match this app run. Compare only equivalent settings.')
 if(!sameWorksheet(report.rows,referenceWorksheet))throw Error('Reference input worksheet does not exactly match this run (including row order and right censoring).')
 if(![absolute,relative].every(Number.isFinite)||absolute<0||relative<0||absolute>1||relative>.01)throw Error('Tolerance limits: 0–1 absolute and 0–1% relative.')
 const ref=parseReferenceCSV(referenceCSV),seen=new Set(),rows=[]
 for(const m of report.metrics){seen.add(m.key);let r=ref.get(m.key);if(m.value==null){rows.push({key:m.key,unit:m.unit,local:null,reference:r?.v??null,status:'Unavailable'});continue}
  if(!r){rows.push({key:m.key,unit:m.unit,local:m.value,reference:null,status:'Not supplied'});continue}
  if(r.unit!==m.unit){rows.push({key:m.key,unit:m.unit,local:m.value,reference:r.v,status:'Unit mismatch'});continue}
  let error=Math.abs(m.value-r.v),tolerance=Math.max(absolute,relative*Math.abs(r.v),.5*10**(-r.decimals))
  rows.push({key:m.key,unit:m.unit,local:m.value,reference:r.v,error,tolerance,decimals:r.decimals,status:error<=tolerance?'Within tolerance':'Outside tolerance'})
 }
 for(const [key,r] of ref)if(!seen.has(key))rows.push({key,unit:r.unit,reference:r.v,status:'Unknown reference metric'})
 const counts={matched:rows.filter(x=>x.status==='Within tolerance').length,failed:rows.filter(x=>x.status==='Outside tolerance').length,unitMismatch:rows.filter(x=>x.status==='Unit mismatch').length,missing:rows.filter(x=>x.status==='Not supplied').length,unavailable:rows.filter(x=>x.status==='Unavailable').length,unknown:rows.filter(x=>x.status==='Unknown reference metric').length}
 return {source:source.trim(),version:version.trim(),settings,method:report.methodName,counts,rows,complete:counts.failed===0&&counts.unitMismatch===0&&counts.missing===0&&counts.unknown===0&&counts.matched>0}
}
export function comparisonCSV(r){return [csvRow(['Reference software version',r.version,'Source',r.source]),csvRow(['Method',r.method,'Settings',r.settings]),csvRow(['Metric','Unit','Local value','Imported reference','Absolute difference','Allowed difference','Displayed decimals','Result']),...r.rows.map(v=>csvRow([v.key,v.unit,v.local,v.reference,v.error,v.tolerance,v.decimals,v.status]))].join('\n')}

// Calibration accepts traceable measurements; never invent observations or promote them to certification.
export function calibrateLifetime(rows){validate(rows);const failures=rows.filter(r=>r[1]).length;if(failures<3||new Set(rows.filter(r=>r[1]).map(r=>r[0])).size<3)throw Error('At least three distinct observed failures are required for asset lifetime calibration. Retain censoring flags.')
 const models=fit(rows),weibull=models.find(m=>m.name==='Weibull');if(!weibull)throw Error('No finite Weibull fit; inspect censoring, exposure and failures.')
 const details=lifeDetails(weibull,rows,Math.max(...rows.map(r=>r[0])))
 return {rows:rows.length,failures,censored:rows.length-failures,exposure:rows.reduce((n,r)=>n+r[0],0),shape:weibull.params[0],scale:weibull.params[1],aic:weibull.aic,se:details.se,ci:details.ci,mean:details.mean,b10:weibull.b10,comparison:models.map(m=>({name:m.name,aic:m.aic})),best:models[0].name}
}
export function calibrateSensor(rows){
 if(!Array.isArray(rows)||rows.length<4||rows.some(r=>!finiteNumbers(r)||r.length!==2))throw Error('Supply at least four reference, measured pairs in the same unit.')
 const ref=rows.map(r=>r[0]),measured=rows.map(r=>r[1]);if(new Set(ref).size<3)throw Error('Calibration must span at least three distinct reference values.')
 const r=regression(rows);if(!(r.slope>0))throw Error('A positive response slope is required to invert calibration. Investigate instrument performance.')
 const error=rows.map(([x,y])=>y-x),bias=avg(error),rmse=Math.sqrt(avg(error.map(x=>x*x))),s=Math.sqrt(error.reduce((s,v)=>s+(v-bias)**2,0)/(error.length-1)),half=tCritical(error.length-1)*s/Math.sqrt(error.length)
 return {n:rows.length,intercept:r.intercept,slope:r.slope,slopeCI:[r.slopeLow,r.slopeHigh],r2:r.r2,bias,biasCI:[bias-half,bias+half],rmse,referenceRange:[Math.min(...ref),Math.max(...ref)],measuredRange:[Math.min(...measured),Math.max(...measured)]}
}
export function correctedReading(calibration,reading){
 if(!calibration||!Number.isFinite(reading)||!(calibration.slope>0))throw Error('A valid saved calibration and measurement are required.')
 let corrected=(reading-calibration.intercept)/calibration.slope,[lo,hi]=calibration.referenceRange
 return {corrected,extrapolated:corrected<lo||corrected>hi}
}
// Each labeled P-F row: positive-to-functional failure window (h; 0 for reference negative),
// true defect label, instrument alarm label. Observed lead is from potential to functional failure.
const wilson=(n,N)=>{if(!N)return null;const z=1.95996398454,p=n/N,d=1+z*z/N,c=(p+z*z/(2*N))/d,m=z*Math.sqrt(p*(1-p)/N+z*z/(4*N*N))/d;return [Math.max(0,c-m),Math.min(1,c+m)]}
export function calibrateDetection(rows){
 if(!Array.isArray(rows)||rows.length<8||rows.some(r=>!finiteNumbers(r)||r.length!==3||![0,1].includes(r[1])||![0,1].includes(r[2])||(r[1]===1?r[0]<=0:r[0]!==0)))throw Error('Supply ≥8 labeled episodes: P–F window h, true defect flag, alarm flag. Positive windows required for true defects; zero for healthy references.')
 const positives=rows.filter(r=>r[1]),negatives=rows.filter(r=>!r[1]);if(positives.length<4||negatives.length<4)throw Error('At least four true defects and four healthy reference episodes are required.')
 const tp=positives.filter(r=>r[2]).length,fp=negatives.filter(r=>r[2]).length,w=positives.map(r=>r[0]),m=avg(w),sd=Math.sqrt(w.reduce((n,v)=>n+(v-m)**2,0)/(w.length-1))
 return {n:rows.length,positives:positives.length,negatives:negatives.length,tp,fp,meanPF:m,sdPF:sd,rangePF:[Math.min(...w),Math.max(...w)],sensitivity:tp/positives.length,falseAlarm:fp/negatives.length,sensitivityCI:wilson(tp,positives.length),falseAlarmCI:wilson(fp,negatives.length)}
}
export function saveCalibration(s,a,{kind,rows,source,unit,instrument='',actual,confirmed}){
 if(!s||!a||!['lifetime','sensor','detection'].includes(kind)||typeof source!=='string'||source.trim().length<3||source.length>240||typeof unit!=='string'||!unit.trim()||unit.length>40||typeof confirmed!=='boolean'||!confirmed||!Array.isArray(rows)||rows.length>1000)throw Error('Provide an identified source, measurement unit, evidence category and explicit confirmation. Limit 1000 observations.')
 if((kind==='lifetime'||kind==='detection')&&unit!=='h')throw Error('Lifetime and P–F calibration require hours.')
 if((kind==='sensor'||kind==='detection')&&(!instrument.trim()||instrument.length>100))throw Error('Identify the physical instrument/measurement point.')
 const result=kind==='lifetime'?calibrateLifetime(rows):kind==='sensor'?calibrateSensor(rows):calibrateDetection(rows)
 const record={id:(s.calibrationSequence??0)+1,asset:a.i,hour:s.h,kind,source:source.trim(),unit:unit.trim(),instrument:instrument.trim(),category:actual?'User-supplied field/reference data (unverified provenance)':'Simulation/teaching data',actual:!!actual,rows:rows.map(r=>[...r]),result}
 s.calibrationSequence=record.id;const list=s.calibrationRecords??=[];list.push(record);if(list.length>30)list.shift();return record
}
export function calibrationCSV(r){return [csvRow(['Calibration record',r.id,'Asset',r.asset,'Hour',r.hour]),csvRow(['Source',r.source,'Category',r.category,'Kind',r.kind,'Instrument',r.instrument,'Unit',r.unit]),csvRow(['Statistic','Value']),...Object.entries(r.result).map(([k,v])=>csvRow([k,typeof v==='object'?JSON.stringify(v):v])),csvRow(['Input worksheet records']),...r.rows.map(csvRow)].join('\n')}
