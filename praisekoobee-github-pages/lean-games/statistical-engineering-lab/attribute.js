import {controlPlot,controlTable,controlRules} from './spc.js?v=straight17'
const sum=x=>x.reduce((a,b)=>a+b,0)
const fmt=x=>Number.isFinite(x)?Number(x.toPrecision(6)).toString():'—'
const names=['P','NP','C','U'],labels=['Proportion defective','Number defective','Defects per subgroup','Defects per inspected unit']
export function attributeExample(k,unequal=false){
 const j=k-30,counts=j===3?[8,13,12,9,7,14,10,11,15,8,12,9,13,10,6,12,11,14,31,9,10,13,7,16,11]:[9,11,7,10,12,8,13,8,11,10,12,9,10,8,11,13,9,12,31,10,8,14,9,12,10]
 return [[j<2?'Tubes inspected':'Inspection units',j<2?'Defective tubes':'Defect findings'],...counts.map((v,i)=>{
  const n=j===0?(unequal?160+(i*17%85):200):j===1?200:j===2?50:(unequal?35+(i*7%35):50)
  return [String(n),String(j===0?Math.round(v*n/200):j===3?Math.round(v*n/50):v)]
 })]
}
export function attribute(k,rows,y,x,opt={}){
 const j=k-30,binomial=j<2,isC=j===2
 if(j<0||j>3)throw Error('Unsupported attribute chart.')
 if(rows.length<2)throw Error('Enter at least two chronological inspection subgroups.')
 if(opt.source==='column'&&x===y)throw Error('Choose a separate inspection-size column.')
 const data=rows.map((r,i)=>{
  let raw=r[y],den=opt.source==='column'?r[x]:opt.size
  if(String(raw??'').trim()===''||!Number.isSafeInteger(Number(raw))||Number(raw)<0)throw Error('Row '+(i+1)+': enter a nonnegative whole count.')
  let d=Number(raw),n=Number(den)
  if(String(den??'').trim()===''||!Number.isFinite(n)||n<=0||(binomial&&!Number.isSafeInteger(n)))throw Error('Row '+(i+1)+': enter a positive '+(binomial?'whole number of inspected tubes.':'inspection exposure.'))
  if(binomial&&d>n)throw Error('Row '+(i+1)+': defective tubes cannot exceed tubes inspected. Use U or C for multiple defects per tube.')
  return {id:String(i+1),d,n}
 })
 const variable=new Set(data.map(r=>r.n)).size>1
 if(isC&&variable)throw Error('C chart requires equal inspection opportunity in every subgroup. Choose U chart for unequal inspection sizes.')
 const total=sum(data.map(r=>r.d)),exposure=sum(data.map(r=>r.n))
 const estimate=total/(isC?data.length:exposure)
 const historical=String(opt.history??'').trim()!=='',base=historical?Number(opt.history):estimate
 if(!Number.isFinite(base)||base<0||(binomial&&base>1))throw Error('Historical '+(binomial?'proportion must be between 0 and 1.':'defect mean must be nonnegative.'))
 const fixedLimit=(j===0||j===3)&&opt.limitSize!=null
 const limitSize=fixedLimit?Number(opt.limitSize):null
 if(fixedLimit&&(!Number.isFinite(limitSize)||limitSize<=0||(j===0&&!Number.isSafeInteger(limitSize))))throw Error(j===0?'Enter a positive whole assumed subgroup size for the P chart limits.':'Enter a positive assumed inspection exposure for the U chart limits.')
 const points=data.map(({id,d,n})=>{
  const v=j===0||j===3?d/n:d
  const cl=j===1?n*base:base
  const se=j===0?Math.sqrt(base*(1-base)/(limitSize??n)):j===1?Math.sqrt(n*base*(1-base)):isC?Math.sqrt(base):Math.sqrt(base/(limitSize??n))
  return {id,d,n,limitN:limitSize??n,v,cl,se,lcl:Math.max(0,cl-3*se),ucl:Math.min(j===0?1:j===1?n:Infinity,cl+3*se),tests:[]}
 })
 const degenerate=base===0||(binomial&&base===1)
 const selected=degenerate?[1]:(opt.tests??(opt.extra?[1,2,3,4]:[1]))
 controlRules(points,selected,4)
 const signals=points.filter(p=>p.tests.length)
 const sparse=points.some(p=>binomial?Math.min(p.n*base,p.n*(1-base))<5:(isC?base:base*p.n)<5)
 const warnings=[]
 if(degenerate)warnings.push('Baseline has zero modeled variation. Limits collapse; collect a longer baseline or use a suitable rare-event method.')
 if(sparse&&!degenerate)warnings.push('Some groups have small expected counts. Three-sigma limits may be inaccurate for sparse or highly discrete data.')
 if(fixedLimit&&variable){
  warnings.push('The assumed subgroup size affects control limits and signals only; each observed proportion or rate and the baseline still use actual inspected totals.')
  if(Math.min(...data.map(r=>r.n))/Math.max(...data.map(r=>r.n))<.75)warnings.push('Inspection sizes differ substantially. Minitab recommends using actual subgroup sizes when they differ significantly.')
 }
 if(points.length<25)warnings.push('Fewer than 25 groups: treat estimated limits as preliminary.')
 let note=signals.length?signals.length+' subgroup(s) signal under the enabled tests. Investigate the inspection and process records for special causes before changing process settings.':'No signals under the enabled tests. This is not proof of stability or product conformance.'
 return {k,j,name:names[j],label:labels[j],points,signals,base,estimate,historical,variable,fixedLimit,limitSize,exposure,total,extra:selected.length>1,selected,degenerate,warnings,note}
}
export function attributeReport(m){
 const range=key=>{const a=m.points.map(x=>x[key]);return fmt(Math.min(...a))+(Math.min(...a)===Math.max(...a)?'':' – '+fmt(Math.max(...a)))}
 const a=m.points[0],sample=m.j===0||m.j===3?fmt(a.d)+' / '+fmt(a.n)+' = '+fmt(a.v):fmt(a.d)
 const warning=m.warnings.length?'<div class="spc-warning"><strong>Assumption checks</strong><ul>'+m.warnings.map(w=>'<li>'+w+'</li>').join('')+'</ul></div>':''
 return '<h3>Process parameters</h3>'+controlTable(['Statistic','Value'],[['Inspection subgroups',m.points.length],[m.j<2?'Defective tubes':'Defects',fmt(m.total)],['Total inspection exposure',fmt(m.exposure)],['Observed '+(m.j<2?'proportion':m.j===2?'mean defects per subgroup':'defects per unit'),fmt(m.estimate)],['Control-chart baseline ('+(m.historical?'historical':'estimated')+')',fmt(m.base)]])+
 '<h3>Control limits'+(m.fixedLimit?' (assumed subgroup size '+m.limitSize+')':m.variable?' (subgroup-specific)':'')+'</h3>'+controlTable(['LCL','Center line','UCL'],[[range('lcl'),range('cl'),range('ucl')]])+
 ((m.j===0||m.j===3)?'<p class="chart-limit-note">'+(m.fixedLimit?'Straight limits calculated using assumed subgroup size '+m.limitSize+'. Actual subgroup proportions or rates are unchanged.':m.variable?'Limits change with each actual sample size. Right-edge labels are for the final subgroup; hover any point to see its own limits and inspection counts.':'Limits are constant because every subgroup has the same inspection size.')+'</p>':'')+'<h3>Special-cause tests</h3><p>Enabled tests: '+(m.selected.join(', ')||'none')+'.'+'</p>'+
 (m.signals.length?controlTable(['Subgroup','Count','Exposure','Plotted value','Tests'],m.signals.map(p=>[p.id,p.d,p.n,fmt(p.v),p.tests.join(', ')])):'<p>No points failed the enabled tests.</p>')+
 warning+'<details><summary>Worked calculation and chart data</summary><p>First point: '+sample+'. Center line = '+fmt(a.cl)+', modeled chart SD = '+fmt(a.se)+'. Calculate ±3 × '+fmt(a.se)+' around the center; truncate the lower limit at zero'+(m.j===0?' and upper limit at 1':m.j===1?' and upper limit at subgroup size':'')+'.</p>'+controlTable(['Subgroup','Count','Exposure','Plotted value','LCL','CL','UCL','Tests'],m.points.map(p=>[p.id,p.d,fmt(p.n),fmt(p.v),fmt(p.lcl),fmt(p.cl),fmt(p.ucl),p.tests.join(', ')||'—']))+'</details><p><small>Control limits differ from customer specifications. Check consistent inspection opportunity, independence and binomial or Poisson model fit; investigate overdispersion or underdispersion before relying on these limits.</small></p>'
}
export const attributePlot=(m,title,color,variable='Inspection counts')=>controlPlot(m.points,m.name+' Chart of '+variable,['Proportion','Sample Count','Sample Count','Sample Count Per Unit'][m.j],title,color,true,'Sample',m.j===0?1:Infinity,['P̄','NP̄','C̄','Ū'][m.j],m.j===0||m.j===3?4:2,m.variable,{tickDecimals:m.j===0||m.j===3?3:null,annotation:m.fixedLimit?'Control limits calculated assuming subgroup size '+m.limitSize+'.':null})
