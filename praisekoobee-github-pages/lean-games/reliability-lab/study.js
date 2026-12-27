const lifeChoices=['Distribution ID plot','Distribution overview plot','Parametric distribution analysis','Nonparametric distribution analysis']
const relMenus=[
 ['Test plans',2,['Demonstration','Estimation','Accelerated life test plan']],
 ['Distribution analysis · Right censoring',1,lifeChoices],
 ['Distribution analysis · Arbitrary censoring',1,lifeChoices],
 ['Warranty analysis',5,['Pre-process warranty data','Warranty prediction']],
 ['Repairable system analysis',6,['Parametric growth curve','Nonparametric growth curve']],
 ['Accelerated life testing',3,['Accelerated life testing']],
 ['Regression with life data',4,['Regression with life data']],
 ['Cox regression',4,['Fixed predictors only','Counting process form']],
 ['Probit analysis',4,['Probit analysis']]
]
let analysisChoice=null
function openAnalysis(value){
 const [group,index]=value.split('-').map(Number)
 const [category,page,names]=relMenus[group]
 analysisChoice={group,index,title:category===names[index]?category:category+' · '+names[index]}
 navigate(page,true)
}
function inspectionSample(rows){
 const width=Math.max(1,Math.round(asset.eta/5))
 return rows.map(([l,u,n],i)=>{
  if(u===null||i%4===0)return [l,u,n]
  const lower=Math.floor(l/width)*width
  return [lower||null,lower+width,n]
 })
}
function survivalSteps(points){
 const curve=[[0,1]]
 for(const p of points)curve.push([p.t,curve.at(-1)[1]],[p.t,p.s])
 return curve
}
function nonparametricReport(data,right){
 const raw=right?Rel.km(data):Rel.turnbull(data),points=right?raw:raw.points
 const label=right?'Kaplan–Meier':'Turnbull'
 const median=points.find(p=>p.s<=.5)?.t
 const curve=survivalSteps(points)
 return summary([['Units',sum(data.map(r=>r[2]))],['Estimator',label],['Median '+(right?'':'endpoint ')+'· h',median??'Not reached']])+
 split(graph('Survival probability',[[label,curve]]),graph('Cumulative failure probability',[[label,curve.map(([t,s])=>[t,1-s])]]))+
 (right?recordTable(['Hours','At risk','Failed','Censored','Survival','95% lower','95% upper'],points.map(p=>[p.t,p.n,p.d,p.c,pct(p.s),pct(p.lo),pct(p.hi)]))+
 detail('Actuarial life table',recordTable(['Through h','Adjusted risk','Failed','Censored','Survival'],Rel.grouped(data,points.at(-1).t/8).map(v=>[f(v.t),v.at,v.d,v.c,pct(v.s)]))):
 note('Mass is displayed at interval endpoints. Failure times within a band are unknown. '+(raw.diff>1e-8?'Iteration limit reached. Treat estimates as provisional.':''))+
 recordTable(['Endpoint · h','Probability mass','Survival'],points.map(p=>[p.t,pct(p.mass),pct(p.s)])))
}
function identifyLife(data,right,fits){
 const points=right?Rel.km(data):Rel.turnbull(data).points
 const ranked=fits.filter(Boolean).sort((a,b)=>a.aic-b.aic)
 check(ranked.length,'No candidate fit converged.')
 const best=ranked.find(m=>!m.edge)
 return note('Lowest AIC among non-boundary fits · '+(best?Rel.families[best.id]:'none')+'. Compare probability plots for systematic departures. '+(right?'Points use Kaplan–Meier estimates.':'Points use Turnbull right endpoints. Timing within intervals is uncertain.'))+
 recordTable(['Family','Log likelihood','AIC','Threshold · h','Fit status'],[...ranked.map(m=>[Rel.families[m.id],f(m.ll),f(m.aic),f(m.th),m.edge?'Boundary':'Candidate']),...fits.flatMap((m,i)=>m?[]:[[Rel.families[i],'—','—','—','Unavailable']])])+
 split(...ranked.map(m=>{
 const logTime=(m.id>=7?m.id-7:m.id)<4
 const xy=points.filter(p=>p.s>0&&p.s<1&&p.t>m.th&&(right?p.d:p.mass>1e-6)).map(p=>[logTime?Math.log(p.t-m.th):p.t,Rel.quant(m.id,1-p.s)])
 return graph(Rel.families[m.id]+' · AIC '+f(m.aic),[['Observed',xy,'dot'],['Fit',xy.map(([x])=>[x,(x-m.mu)/m.b])]],logTime?'ln(hours − threshold)':'Hours')
 }))
}
function parseData(cols,allow=false){
 const lines=$('data').value.trim().split(/\r?\n/)
 check(lines.length>0&&lines.length<=500,'Enter 1–500 rows.')
 return lines.map((l,i)=>{
 const r=l.trim().split(/[\t,]/).map(v=>v.trim())
 check(r.length===cols&&r.every(v=>allow&&v==='*'||v!==''&&Number.isFinite(+v)),'Check columns and numbers in row '+(i+1)+'.')
 return r.map(v=>v==='*'?null:+v)
 })
}
const rowsText=a=>a.map(r=>r.map(v=>v??'*').join(', ')).join('\n')
const linesChart=(t,fn,n=80)=>seq(n+1,i=>[i*t/n,fn(i*t/n)])
const detail=(title,content)=>'<details><summary>'+title+'</summary>'+content+'</details>'
const split=(...items)=>'<div class="split">'+items.join('')+'</div>'
const methodLink='https://support.minitab.com/en-us/minitab/help-and-how-to/statistical-modeling/reliability/how-to/'
const outTitle=(text)=>'<h3>'+text+'</h3>'
let results
function study(page){
 const el=$('form'),a=asset,g=random(seed+851),life=a.eta
 const group=analysisChoice?.group,mode=analysisChoice?.index
 const examples=()=>group===2?inspectionSample(historyData):historyData.map(([x,t,w])=>[x,t,w])
 const field=(items)=>'<div class="fields">'+items+'</div>'
 const input=(label,data)=>detail('Edit observations · '+data.length+' rows','<p>'+label+' Use commas or tabs, no header. * means an open bound.</p><textarea id="data" aria-label="Observations" rows="7">'+esc(rowsText(data))+'</textarea>')
 const model=()=>select('dist','Life distribution',['Weibull','Lognormal','Loglogistic'])
 const mission=()=>number('h','Mission duration · h',Math.round(life*.6))
 let compute,build
 if(page===1){
 el.innerHTML='<p>Compare first failures with units still operating at inspection. A surviving unit contributes exposure through its last observation.</p>'+field(select('dist','Distribution',Rel.families)+mission()+number('ageNow','Current age · h',Math.round(life*.4)))+input('Lower bound, upper bound, count. Exact failure 800,800,1 · right 800,*,1 · left *,800,1 · interval 600,800,1.',examples())
 if(group===2)el.insertAdjacentHTML('afterbegin',note('Inspection example · Exact failures and interval observations with right censoring. A missing lower bound indicates left censoring.'))
 compute=lifeReport
 }else if(page===2){
 el.innerHTML=field(select('design','Test objective',['Demonstration','Estimation','Accelerated life plan'])+number('rel','Target survival %',90)+number('shape','Assumed Weibull shape',2)+mission()+number('duration','Test duration · h',Math.round(life*.8))+number('maxFail','Allowed failures',0)+number('precision','Relative half-width %',15)+number('stress','High stress / use stress',1.8)+number('exponent','Power exponent',2))
 compute=planReport
 }else if(page===3||page===4){
 const opts=page===3?['Arrhenius · °C','Inverse temperature · °C','Inverse power · positive stress','Linear']:['Regression with life data','Cox · fixed predictor','Cox · start–stop','Probit · stress response']
 el.innerHTML=field(select('reg','Method',opts))+'<div id="modelForm"></div>'
 build=()=>{
 const i=idx('reg'),alt=page===3,x=alt?i<2?[65,85,105]:[1.2,1.5,1.8]:[0,1]
 const rnd=random(seed+30)
 const raw=seq(60,j=>{
 const v=x[j%x.length],scale=alt?life*(i<2?Math.exp(4800*(1/(v+273.16)-1/313.16)):v**-2):life*Math.exp(-.45*v)
 const t=Math.max(.1,+f(scale*(-Math.log(rnd.u()))**(1/a.b),2)),cap=Math.round(life*(alt?.55:1.1))
 return [Math.min(t,cap),Number(t<=cap),v]
 })
 let label='Time, failure indicator (1 failure or 0 censored), predictor.',data=raw
 if(!alt&&i===2){
 label='Start, stop, event (1 or 0), predictor. Each interval is (start, stop].'
 data=raw.flatMap(([t,e,v])=>t>400?[[0,400,0,v],[400,t,e,v]]:[[0,t,e,v]])
 }
 if(!alt&&i===3){label='Stress level, failures, trials.';data=[1,3,6,12,16,19,20].map((k,j)=>[45+5*j,k,20])}
 $('modelForm').innerHTML=field((alt||!i?model()+number('use',alt?'Use condition':'Predictor value',alt?i<2?40:1:0):'')+(alt||i<3?mission():''))+input(label,data)
 }
 if(group===7||group===8)$('reg').selectedIndex=group===7?mode+1:3
 build();compute=()=>regression(page===3)
 }else if(page===5){
 el.innerHTML='<p>One row per shipment cohort. Convert first claims and surviving units into censored service records. Forecast incremental claims on the remaining installed base.</p>'+field(model()+number('term','Warranty hours',3600)+number('future','Forecast window · h',600)+number('unitCost','Cost per claim · $',a.fail))+
 input('Units shipped, current age, then consecutive counts of first claims in equal age bands up to the current age.',[[180,1600,1,4,7,10],[200,1200,0,3,4],[220,800,1,2],[240,400,1]])
 compute=warranty
 }else if(page===6){
 const events=seq(4,i=>{let t=0,arr=[];for(let j=1;j<=9;j++){t+=Math.round((260+rnd()*440)*(1+j*.09));if(t<year)arr.push([i+1,t,1])}return [...arr,[i+1,year,0]]}).flat()
 function rnd(){return g.u()}
 el.innerHTML='<p>Follow individual machines through recurrent failures and minimal repairs. Each system needs one terminal observation.</p>'+input('System number, cumulative operating hours, event (1 failure, 0 end of observation).',events)
 compute=growth
 }else if(page===7){
 el.innerHTML=field(number('pc','Planned cost · $',a.pm)+number('fc','Failure cost · $',a.fail)+number('loss','Lost margin · $/h',a.loss)+number('now','Current age · h',Math.round(life*.4)))
 compute=maintenance
 }else return methods()
 const key=()=>page+'-'+(group===2?'interval-':'')+(idxSafe('reg'))
 function idxSafe(id){return $(id)?idx(id):0}
 function restore(){for(const [id,v] of Object.entries(cached[key()]||{}))if($(id))$(id).value=v}
 el.insertAdjacentHTML('beforeend','<div class="toolbar" id="actions"><button id="analyze" class="primary">Run analysis</button><button id="export">Export results ↓</button><button id="raw">Input CSV ↓</button><button id="paperBtn">Print report</button></div>')
 let refreshTimer
 const run=()=>{
 clearTimeout(refreshTimer)
 results=[['Reliability Engineering Lab','Simulation'],['Asset',asset.name],['Case seed',seed],['Analysis',analysisChoice?.title||pages[page]]]
 $('output').innerHTML=''
 try{
 for(const t of el.querySelectorAll('select,input'))results.push([t.parentElement.firstChild.textContent,t.value])
 $('output').innerHTML=compute()
 if($('send'))$('send').onclick=applyPolicy
 $('export').disabled=$('paperBtn').disabled=false
 }catch(e){$('output').textContent=e.message;$('export').disabled=$('paperBtn').disabled=true}
 }
 function remember(){cached[key()]=Object.fromEntries([...el.querySelectorAll('select,input,textarea')].filter(t=>t.id!=='reg').map(t=>[t.id,t.value]))}
 if(build)$('reg').onchange=()=>{build();restore();run()}
 el.oninput=e=>{if(e.target.id==='reg')return;remember();$('export').disabled=$('paperBtn').disabled=true;$('output').innerHTML=note('Updating analysis…')
 clearTimeout(refreshTimer)
 refreshTimer=setTimeout(()=>{if(el.isConnected&&$('analyze')?.onclick===run)run()},350)
 }
 $('raw').hidden=!$('data')
 $('raw').onclick=()=>{try{csv('Reliability-input',$('data').value.split('\n').map(l=>l.split(/[,\t]/).map(v=>v.trim())))}catch(e){alert(e.message)}}
 $('analyze').onclick=run;$('export').onclick=()=>csv('Reliability-'+(analysisChoice?.title||pages[page]),results)
 reportControls(page)
 restore()
 if(group===3&&mode===0)for(const id of ['dist','future','unitCost'])$(id).closest('label').hidden=true
 if(page===1&&(mode===0||mode===3))for(const id of ['dist','h','ageNow'])$(id).closest('label').hidden=true
 if(group===0)$('design').selectedIndex=mode
 if(group===0||group>=6)$(group===0?'design':'reg').disabled=true
 run()
}
function recordTable(h,rows){results.push([],h,...rows);return table(h,rows)}
function summary(rows){results.push(...rows);return cards(rows)}
function lifeReport(){
 const data=parseData(3,true),id=idx('dist')
 check(data.every(([l,u,n])=>(l===null||l>0)&&(u===null||u>0)&&(l!==null||u!==null)&&(l===null||u===null||u>=l)&&Number.isInteger(n)&&n>0&&n<=1e6),'Use positive hours and counts. Provide at least one bound and order the endpoints.')
 const right=data.every(([l,u])=>l!==null&&(u===null||l===u))
 const choice=analysisChoice?.index
 check(analysisChoice?.group!==1||right,'Select arbitrary censoring for left or interval observations.')
 if(choice===3)return nonparametricReport(data,right)
 const max=Math.max(...data.map(r=>r[1]??r[0]))
 const failures=sum(data.filter(r=>r[1]!==null).map(r=>r[2]))
 check(failures>=3&&new Set(data.map(r=>r[1]??r[0])).size>=3,'Collect at least three failures and three distinct observation times.')
 const fits=Rel.families.map((_,i)=>{if(choice>0&&i!==id)return null;try{return Rel.fit(data,i)}catch{return null}})
 if(choice===0)return identifyLife(data,right,fits)
 const m=fits[id]
 check(m,'No stable fit for this family. Review the bounds or choose a different distribution.')
 const ranked=fits.filter(v=>v&&!v.edge).sort((a,b)=>a.aic-b.aic)
 const t=num('h',1,1e8),age=num('ageNow',0,1e8)
 const end=Math.max(max,t),prob=m.S(t),cond=Math.exp(m.ls(age+t)-m.ls(age))
 const q=m.q(.1),median=m.q(.5),k=id>=7?id-7:id
 const terms=k<=1?['Scale η','Shape β']:['Location μ','Scale σ']
 let html=summary([['Failures',failures],['Right censored',sum(data.filter(r=>!r[1]).map(r=>r[2]))],['Survival at '+t+' h',pct(prob)],['B10 life · h',f(q,0)],['Median life · h',f(median,0)],['Next mission survival',pct(cond)]])
 html+=note('At age '+age+' h, the model estimates '+pct(cond)+' survival for another '+t+' hours. B10 is the age by which 10% are expected to fail. '+(t+age>max?'The mission extends beyond observed exposure. ':'')+(m.edge?'The threshold is near a constraint. Treat this fit as exploratory. ':'')+(k>=4?'This family can assign probability to negative lifetimes. Check support.':''),t+age>max||m.edge)
 const raw=right?Rel.km(data):Rel.turnbull(data),points=right?raw:raw.points
 let curve=[[0,1]]
 for(const p of points)curve.push([p.t,curve.at(-1)[1]],[p.t,p.s])
 const xy=points.filter(p=>p.s<1&&p.s>0&&(right?p.d:p.mass>1e-6)&&p.t>m.th).map(p=>[k<4?Math.log(p.t-m.th):p.t,Rel.quant(id,1-p.s)])
 html+=split(graph('Survival probability',[[Rel.families[id],linesChart(end,m.S)],[right?'Kaplan–Meier':'Turnbull',curve]]),
 graph('Hazard per 1,000 operating hours',[[Rel.families[id],linesChart(end,x=>1000*Math.exp(m.lh(x))).slice(1)]]),
 graph('Cumulative failure probability',[['P(T ≤ t)',linesChart(end,x=>1-m.S(x))]]),
 graph('Probability plot · standardized quantiles',[['Observed',xy,'dot'],['Fit',xy.map(([x])=>[x,(x-m.mu)/m.b])]],k<4?'ln(hours − threshold)':'Hours'))
 if(choice===1)return html+graph('Probability density per hour',[[Rel.families[id],linesChart(end,x=>Math.exp(m.lh(x)+m.ls(x))).slice(1)]])
 if(choice===2)return html+recordTable(['Parameter','Estimate'],[...m.parameters.map((v,i)=>[terms[i],f(v,5)]),['Threshold',f(m.th)],['Log likelihood',f(m.ll)],['AIC',f(m.aic)]])+recordTable(['Percent failed','Life · hours'],[1,5,10,25,50,75,90,95,99].map(p=>[p,f(m.q(p/100))]))
 html+=outTitle('Distribution identification · maximum likelihood')+'<p>Lowest AIC among non-boundary fits · '+(ranked.length?Rel.families[ranked[0].id]:'none')+'. Select the family above to inspect its curves. AIC alone cannot confirm the physical failure mechanism.</p>'+
 recordTable(['Distribution','Log likelihood','AIC','η or μ','β or σ','Threshold h'],fits.map((v,i)=>v?[Rel.families[i]+(v.edge?' *':''),f(v.ll),f(v.aic),...v.parameters.map(a=>f(a,4)),i>=7?f(v.th):'—']:[Rel.families[i],'Unavailable']))+
 '<p class="note">Weibull and exponential use η and β (exponential β = 1). Other models use location and scale, on log time for log families. Shifted models constrain thresholds between zero and the earliest failure upper bound. * Boundary estimate. Probability plots use empirical survival steps.</p>'
 if(right){
 const intervals=Rel.grouped(data,max/8)
 html+=detail('Kaplan–Meier · Greenwood log–log 95% limits',recordTable(['Hours','At risk','Failed','Censored','Survival','Lower','Upper'],points.map(p=>[p.t,p.n,p.d,p.c,pct(p.s),pct(p.lo),pct(p.hi)])))+
 detail('Actuarial life table · half withdrawals',recordTable(['Through h','Adjusted risk','Failed','Censored','Survival'],intervals.map(v=>[f(v.t),v.at,v.d,v.c,pct(v.s)])))
 }else html+=detail('Turnbull interval estimates',note('Mass is shown at right endpoints. Within-interval timing is unidentified. '+(raw.diff>1e-8?'Iteration cap reached. Interpret cautiously.':''))+recordTable(['Endpoint','Mass','Survival'],points.map(p=>[p.t,pct(p.mass),pct(p.s)])))
 return html
}
function planReport(){
 const mode=idx('design'),R=num('rel',1,99.999)/100,b=num('shape',.1,12),mission=num('h',1,1e6),duration=num('duration',1,1e6),allowed=num('maxFail',0,40,true),precision=num('precision',1,90)/100
 const factor=mode===2?num('stress',1,10)**num('exponent',.1,8):1
 const ratio=(duration*factor/mission)**b
 const fail=1-R**ratio
 const n=mode===1?Math.ceil((1.96/b/precision)**2/fail):Rel.demonstrate(R,allowed,ratio)
 check(Number.isFinite(n)&&n<=1e6,'Increase test duration to obtain a feasible plan.')
 const power=p=>Rel.binomial(n,allowed,1-p**ratio)
 const curve=seq(81,i=>{const v=1-(1-R)*2*(1-i/80);return [Math.max(.000001,v),power(Math.max(.000001,v))]})
 return summary([['Units required',n],['Test hours each',duration],['Expected failures',f(n*fail)],['Acceleration factor',f(factor)]])+
 (mode===1?note('Approximate two-sided 95% precision plan for Weibull scale with fixed shape. Uses expected failure information at the assumed reliability. Verify coverage before committing a small test.')+recordTable(['Precision measure','Estimate'],[['Target relative half-width',pct(precision)],['Expected failures',f(n*fail)],['Approximate planned relative half-width',pct(1.96/(b*Math.sqrt(n*fail)))]]):
 note('Test all '+n+' units through '+duration+' hours. Pass if at most '+allowed+' fail. At the reliability boundary the pass probability is '+pct(power(R))+'. One-sided 95% demonstration with fixed Weibull shape.'+(mode===2?' Known inverse-power acceleration is assumed. Verify identical failure modes at both stresses.':''))+
 graph('Probability of passing',[['Pass',curve]],'True survival at mission time')+recordTable(['True survival','P(pass)'],curve.filter((_,i)=>i%10===0).map(r=>r.map(pct))))+
 '<p>Assumes independent, non-replaced units and a common time stop. Inputs for allowed failures apply to demonstration plans. Precision applies to estimation only.</p>'
}
function regression(alt){
 const i=idx('reg'),rows=parseData(!alt&&i===2?4:3)
 check(rows.length>=4,'Enter four or more rows.')
 if(!alt&&i===3){
 check(rows.every(([,d,n])=>Number.isInteger(d)&&Number.isInteger(n)&&n>0&&d>=0&&d<=n),'Use integer failures from zero through trials.')
 const r=Rel.probit(rows),sorted=rows.slice().sort((a,b)=>a[0]-b[0])
 return summary([['Probit slope',f(r.slope,4)],['10% failure stress',f(r.q(.1))],['50% failure stress',f(r.q(.5))],['Deviance',f(r.dev)]])+
 graph('Binary stress response',[['Observed',sorted.map(([x,d,n])=>[x,d/n]),'dot'],['Fitted',sorted.map(([x])=>[x,r.at(x)])]],'Stress')+
 recordTable(['Stress','Failures','Trials','Fitted probability'],sorted.map(([x,d,n])=>[x,d,n,pct(r.at(x))]))+note('Grouped binomial maximum likelihood with a normal link. Each unit contributes one independent pass or fail.')
 }
 if(!alt&&i>0){
 const data=rows.map(r=>i===1?[0,...r]:r)
 check(data.every(([a,b,d,x])=>a>=0&&b>a&&[0,1].includes(d)&&[0,1].includes(x)),'Enter valid increasing hours and a binary event and group indicator.')
 const r=Rel.cox(data),hr=Math.exp(r.b),p=z=>f(2*Phi(-Math.sqrt(z)),4)
 return summary([['Hazard ratio',f(hr)],['95% lower',f(Math.exp(r.b-1.96*r.se))],['95% upper',f(Math.exp(r.b+1.96*r.se))],['PH trend p',f(r.ph,4)]])+
 note('Group 1 has an estimated '+f(hr)+' times the instantaneous hazard of group 0. Review proportionality before interpreting a constant ratio. Breslow ties, one binary covariate and model-based errors. Start–stop rows must describe valid risk sets. No cluster-robust inference.')+
 graph('Cox survival · Breslow baseline',[0,1].map(j=>['Group '+j,r.steps.flatMap((v,i)=>[[v[0],i?r.steps[i-1][j+1]:1],[v[0],v[j+1]]])]))+
 recordTable(['Test','χ² · 1 df','p'],[['Likelihood ratio',r.lr],['Wald',(r.b/r.se)**2],['Score',r.scoreTest]].map(([s,z])=>[s,f(z,3),p(z)]))+'<p>PH trend uses an efficient score for a group × log(time) interaction.</p>'
 }
 check(rows.every(([t,d])=>t>0&&[0,1].includes(d))&&sum(rows.map(r=>r[1]))>=3,'Use positive times, binary status and at least three failures.')
 const use=num('use'),t=num('h',1,1e7),id=[0,2,3][idx('dist')]
 const T=alt?[x=>11604.53/(x+273.16),x=>1/(x+273.16),Math.log,x=>x][i]:x=>x
 if(alt&&i<2)check([use,...rows.map(v=>v[2])].every(v=>v> -273.16),'Temperature must exceed absolute zero.')
 const fit=Rel.aft(rows.map(([h,d,x])=>[h,d?h:null,x]),id,T)
 const model=fit.at(use),levels=[...new Set([use,...rows.map(r=>r[2])])].sort((a,b)=>a-b)
 check(Number.isFinite(model.q(.5))&&model.q(.5)>0,'Check prediction range and stress units.')
 const horizon=Math.max(t,...rows.map(v=>v[0]))
 return summary([['Slope',f(fit.slope,5)],['Intercept',f(fit.intercept,4)],['Use median · h',f(model.q(.5))],['Mission survival',pct(model.S(t))]])+
 graph('Survival at predictor levels',levels.slice(0,5).map(x=>['x = '+x,linesChart(horizon,fit.at(x).S)]))+
 recordTable(['Predictor','B10 · h','Median · h','Survival','Time ratio vs use'],levels.map(x=>{const m=fit.at(x);return [x,f(m.q(.1)),f(m.q(.5)),pct(m.S(t)),f(m.q(.5)/model.q(.5),3)]}))+
 note('Right-censored accelerated failure time model with common log-scale dispersion. Log likelihood '+f(fit.ll)+'. Log location = intercept + slope × transformed predictor. Extrapolation assumes the same failure mechanism across levels. Plot shows up to five levels.')
}
function warranty(){
 const term=num('term',1,1e7),data=[],cohorts=[]
 for(const [n,age,...claims] of parseWarranty()){
 const alive=n-sum(claims),d=age/claims.length
 check(age>0&&age<=term&&alive>=0&&n>0&&[n,...claims].every(v=>Number.isInteger(v)&&v>=0),'Use nonnegative integer counts within shipments and ages within warranty.')
 claims.forEach((v,j)=>{if(v)data.push([j?j*d:null,(j+1)*d,v])})
 if(alive)data.push([age,null,alive])
 cohorts.push({n,age,alive})
 }
 if(analysisChoice?.index===0)return summary([['Shipped',sum(cohorts.map(c=>c.n))],['Surviving',sum(cohorts.map(c=>c.alive))],['First claims',sum(cohorts.map(c=>c.n-c.alive))]])+note('A missing upper bound marks a surviving unit. A missing lower bound marks a first-band claim.')+recordTable(['Lower bound','Upper bound','Frequency'],data.map(r=>r.map(v=>v??'*')))
 check(sum(data.filter(v=>v[1]).map(v=>v[2]))>=3,'Insufficient claims.')
 const future=num('future',1,1e7),cost=num('unitCost',0,1e9)
 const fit=Rel.fit(data,[0,2,3][idx('dist')])
 function predict(c,h){return -Math.expm1(fit.ls(Math.min(term,c.age+h))-fit.ls(c.age))}
 const expected=h=>sum(cohorts.map(c=>c.alive*predict(c,h)))
 const e=expected(future)
 return summary([['Survivors',sum(cohorts.map(c=>c.alive))],['Future claims',f(e,1)],['Expected cost',money(cost*e)],['Median life · h',f(fit.q(.5),0)]])+
 graph('Expected additional claims',[['Installed base',linesChart(future,expected)]],'Future hours')+
 recordTable(['Shipped','Age','At risk','Conditional risk','Claims'],cohorts.map(c=>[c.n,c.age,c.alive,pct(predict(c,future)),f(c.alive*predict(c,future))]))+
 detail('Preprocessed warranty records',recordTable(['Lower','Upper','Count'],data.map(r=>r.map(v=>v??'*'))))+
 note('Intervals represent first claims. Remaining units are right censored at current age. Conditional forecasts stop at warranty expiry. No delayed reporting, repeat claims or new shipments.')
}
function parseWarranty(){
 const lines=$('data').value.trim().split(/\r?\n/)
 check(lines.length<=100,'Use at most 100 cohorts.')
 return lines.map(l=>{const a=l.split(/[,\t]/);check(a.length>=3&&a.length<=60&&a.every(v=>v.trim()&&Number.isFinite(+v)),'Include shipments, age and at least one interval count.');return a.map(Number)})
}
function growth(){
 const rows=parseData(3)
 const systems=[...new Set(rows.map(v=>v[0]))].map(id=>{
 const g=rows.filter(v=>v[0]===id),ends=g.filter(v=>v[2]===0),ev=g.filter(v=>v[2]===1).map(v=>v[1])
 check(ends.length===1&&g.length===ev.length+1&&ends[0][1]>0&&ev.every(t=>t>0&&t<ends[0][1]),'Each unit needs one end time after all failures. Use event codes 1 and 0.')
 return {T:ends[0][1],ev}
 })
 const event=systems.flatMap(v=>v.ev).sort((a,b)=>a-b),n=event.length,T=Math.max(...systems.map(s=>s.T)),exposure=sum(systems.map(s=>s.T))
 if(analysisChoice?.index===1){
 let total=0,curve=[[0,0]]
 const rows=[...new Set(event)].map(t=>{
 const d=event.filter(v=>v===t).length,r=systems.filter(v=>v.T>=t).length
 curve.push([t,total]);total+=d/r;curve.push([t,total])
 return [t,r,d,f(d/r,4),f(total,4)]
 })
 curve.push([T,total])
 return summary([['Systems',systems.length],['Events',n],['Mean cumulative failures',f(total,3)]])+graph('Nonparametric growth curve',[['Mean cumulative function',curve]])+recordTable(['Hours','At risk','Failures','Increment','Mean cumulative'],rows)
 }
 check(n>=3,'At least three recurrent events are required.')
 const standardized=systems.flatMap(v=>v.ev.map(t=>t/v.T)).sort((a,b)=>a-b)
 const trend=(avg(standardized)-.5)*Math.sqrt(12*n),mil=-2*sum(standardized.map(Math.log))
 const ad=-n-sum(standardized.map((v,i)=>(2*i+1)*(Math.log(v)+Math.log1p(-standardized[n-i-1]))))/n
 const target=avg(event.map(t=>Math.log(t/T)))
 let lo=.001,hi=100
 for(let j=0;j<70;j++){
 const b=(lo+hi)/2,w=systems.map(v=>(v.T/T)**b)
 const score=1/b+target-sum(w.map((v,i)=>v*Math.log(systems[i].T/T)))/sum(w)
 if(score>0)lo=b;else hi=b
 }
 const b=(lo+hi)/2,scale=n/sum(systems.map(v=>(v.T/T)**b))
 let m=0
 const pts=[...new Set(event)].map(t=>{
 const d=event.filter(v=>v===t).length,r=systems.filter(v=>v.T>=t).length
 m+=d/r;return [t,r,d,m]
 })
 if(analysisChoice?.index===0)return summary([['Events',n],['Shape β',f(b,4)],['Scale η · h',f(T/scale**(1/b))],['MTBF · h',f(exposure/n)]])+note('Power-law process with time-terminated observation. Shape below one indicates declining event intensity. Above one indicates increasing intensity.')+split(graph('Parametric growth curve',[['Expected failures',linesChart(T,x=>scale*(x/T)**b)],['Observed mean',pts.map(r=>[r[0],r[3]]),'dot']]),graph('Event intensity per 1,000 h',[['Power law',linesChart(T,x=>1000*b*scale/T*(x/T)**(b-1)).slice(1)]]))+recordTable(['Hours','Predicted cumulative failures','Observed mean'],pts.map(r=>[r[0],f(scale*(r[0]/T)**b),f(r[3])]))
 return summary([['Events',n],['MTBF · h',f(exposure/n)],['Power-law shape',f(b,3)],['Laplace p',f(2*Phi(-Math.abs(trend)),4)]])+
 note('A shape below 1 suggests declining repair intensity. Above 1 suggests deterioration. '+(Math.abs(trend)<1.96?'The Laplace test does not detect a linear time trend at 5%.':'Investigate the time trend before budgeting from constant MTBF.'))+
 split(graph('Mean cumulative failures',[['Nonparametric',pts.flatMap(([t,,,y],i)=>[[t,i?pts[i-1][3]:0],[t,y]])],['Power law',linesChart(T,t=>scale*(t/T)**b)],['Constant rate',linesChart(T,t=>n*t/exposure)]]),
 graph('Expected failures per 1,000 h',[['Power law',linesChart(T,t=>1000*b*scale/T*(t/T)**(b-1)).slice(1)],['Constant rate',linesChart(T,()=>1000*n/exposure)]]))+
 recordTable(['Trend statistic','Value'],[['Laplace z',f(trend,3)],['Military T · '+2*n+' df',f(mil,3)],['Uniform-time A²',f(ad,3)]])+
 detail('Risk sets and nonparametric growth',recordTable(['Time','At risk','Events','Mean cumulative'],pts.map(([t,r,d,y])=>[t,r,d,f(y,4)])))+
 '<p>Time-terminated systems with independent observation, exact event times and minimal repairs. Trend statistics pool times divided by each system’s observation horizon. MTBF is exposure divided by events.</p>'
}
let recommended
function maintenance(){
 const pc=num('pc',0,1e8),fc=num('fc',0,1e8),loss=num('loss',0,1e8),age=num('now',0,1e7)
 const m=baseline,h=asset.repair
 const calc=t=>{
 const p=m.S(t),up=t*avg(seq(500,i=>m.S((i+.5)*t/500))),down=p*h/4+(1-p)*h
 return [t,year*(p*pc+(1-p)*fc+down*loss)/(up+down),up/(up+down)]
 }
 const grid=seq(80,i=>calc(Math.max(1,Math.round(m.q(.5)*(i+1)/20))))
 const ref=calc(m.q(.9999999)),best=grid.reduce((a,b)=>a[1]<b[1]?a:b)
 recommended=best[1]<ref[1]*.999?best[0]:0
 const good=recommended?best:ref
 const remain=m.q(1-.5*m.S(age))-age
 return summary([['Recommended',recommended?recommended+' h':'Run to failure'],['Annual cost',money(good[1])],['Availability',pct(good[2])],['Median remaining life',Number.isFinite(remain)?f(remain,0)+' h':'Beyond fit']])+
 '<button class="primary" id="send">Apply policy &amp; replay year</button>'+
 note('Fleet Weibull shape '+f(m.parameters[1])+'. Expected savings vs failure-only replacement · '+money(ref[1]-good[1])+' per year. Search uses the original 48 simulated records. Cost edits apply to this sensitivity analysis only. Replay uses the asset’s original costs.')+
 split(graph('Annual cost · $',[['Age policy',grid.map(r=>r.slice(0,2))],['Failure only',grid.map(r=>[r[0],ref[1]])]],'Replacement age · h'),
 graph('Bathtub curve · illustrative hazard',[['Combined',linesChart(100,x=>.2+2*Math.exp(-x/8)+1.8*(x/100)**6)],['Early defects',linesChart(100,x=>2*Math.exp(-x/8))],['Wear',linesChart(100,x=>1.8*(x/100)**6)]],'Relative age · teaching example'))+
 detail('Cost curve and availability',recordTable(['Age h','Annual cost','Availability'],grid.map(([t,c,a])=>[t,money(c),pct(a)])))+
 '<p>Renewal cost rate uses expected uptime from the survival integral plus expected downtime. Failure-only cost uses the fitted 99.99999th percentile as a numerical cutoff. The bathtub illustration is conceptual. A single Weibull hazard is monotone or constant.</p>'
}
function applyPolicy(){
 $('policy').selectedIndex=recommended?1:0
 if(recommended){interval=recommended;$('age').value=interval}
 restartYear();navigate(0)
}
function methods(){
 const groups=[
 ['demonstration-test-plan','Demonstration test plan','Fixed-time binomial plan, fixed Weibull shape, permitted failures, 95% confidence.'],
 ['estimation-test-plan','Estimation test plan','Approximate scale precision with fixed shape and expected failures.'],
 ['accelerated-life-test-plan','Accelerated life test plan','Single elevated stress, known inverse-power acceleration, demonstration objective.'],
 ['accelerated-life-testing','Accelerated life testing','One stress with linear, Arrhenius, inverse temperature or log-power link.'],
 ['regression-with-life-data','Regression with life data','Single continuous predictor, common dispersion, right censoring.'],
 ['cox-regression/with-fixed-predictors-only','Cox regression','Fixed or start–stop input, one binary predictor, Breslow ties, Wald, likelihood ratio and score tests.'],
 ['probit-analysis','Probit analysis','Grouped binary responses and a normal link.'],
 ['distribution-id-plot','Distribution identification','Eleven families compared by likelihood and AIC. Constrained thresholds.'],
 ['distribution-overview-plot','Distribution overview','Probability, hazard, survival and cumulative failure plots.'],
 ['parametric-distribution-analysis','Parametric life analysis','Numerical maximum likelihood for exact, left, right and interval observations.'],
 ['nonparametric-distribution-analysis','Nonparametric life analysis','Kaplan–Meier, Greenwood limits, actuarial and endpoint Turnbull estimates.'],
 ['pre-process-warranty-data','Preprocess warranty','Age-band cohorts to first-claim intervals and censored survivors.'],
 ['warranty-prediction','Warranty prediction','Conditional claim counts and costs for existing units.'],
 ['parametric-growth-curve','Parametric growth','Time-terminated power law and homogeneous Poisson models with trend diagnostics.'],
 ['nonparametric-growth-curve','Nonparametric growth','Risk-set mean cumulative function for exact repair events.']]
 $('output').innerHTML=note('Independent teaching implementation. These families follow the public Minitab Reliability/Survival topic list. Full software equivalence is unverified. Limits include no multiple-predictor selection, robust clustered Cox inference, full OEM report suites, multi-stress optimal allocation or interval repair models.',true)+groups.map(([path,title,description])=>'<div class="group"><a target="_blank" rel="noopener" href="'+methodLink+path+'/before-you-start/overview/"><b>'+title+' ↗</b></a><p>'+description+'</p></div>').join('')+'<p><a href="https://webstore.iec.ch/en/publication/26359" target="_blank" rel="noopener">IEC 60812:2018 ↗</a> is a general reference for the original FMEA worksheet. No standards certification or site approval is implied.</p>'
}

function reportControls(page){
 const names=['Document ID','Revision','Revision date','Site / department','Prepared by','Scope and decision required','Data source and collection period','Applicable procedure and edition','Acceptance criteria','Assumptions and limitations','Conclusion and disposition','Action owner and due date','Independent reviewer and date','Approval reference and date','Revision history']
 const box=document.createElement('details')
 box.className='noPrint'
 box.innerHTML='<summary>Report details · complete before export</summary><p>Training draft. Entries apply to this analysis until you switch views. Export to keep a copy. Recheck conclusions after changing inputs.</p><div class="fields">'+names.map(n=>'<label>'+n+'<textarea rows="2"></textarea></label>').join('')+'</div>'
 box.id='reportMeta';$('reportMeta')?.remove();$('form').after(box)
 const data=()=>[['Record','Training draft · '+(analysisChoice?.title||pages[page])],['Generated UTC',new Date().toISOString()],...Array.from(box.querySelectorAll('textarea'),(t,i)=>[names[i],t.value.trim()||'Not recorded'])]
 const inputs=()=> $('data')?[[ $('data').closest('details').querySelector('p').textContent ],...$('data').value.split(/\r?\n/).map((l,i)=>[i+1,l])]:[]
 $('export').onclick=()=>csv('Reliability-'+(analysisChoice?.title||pages[page]),[...data(),...results,...inputs()])
 $('paperBtn').onclick=()=>{
 const paper=document.createElement('div')
 paper.id='paper'
 const raw=inputs()
 paper.innerHTML='<h1>'+esc(analysisChoice?.title||pages[page])+'</h1>'+table(['Document control','Entry'],[...data(),...results.slice(0,4)])+'<h2>Analysis settings</h2>'+table(['Parameter','Value'],Array.from($('form').querySelectorAll('input,select'),t=>[t.parentElement.firstChild.textContent,t.selectedOptions?.[0]?.textContent??t.value]))+$('output').innerHTML+(raw.length?'<h2>Input record</h2><p>'+esc(raw[0][0])+'</p>'+table(['Row','Observations'],raw.slice(1)):'')
 paper.querySelectorAll('details').forEach(d=>d.open=true)
 document.body.append(paper)
 try{window.print()}finally{paper.remove()}
 }
}
