import {betaI,fp,logGamma,qr,term,avg,norm2,sum,seq} from './stats.js'
import {fmt,table,call,btn,select,esc} from './ui.js'
// Two-sided test of one orthogonal high-minus-low contrast.
// Poisson mixture of beta survival probabilities for the noncentral F.
export function power(n,df,delta,sd,alpha){
 if(df<1||n<1||sd<=0||alpha<=0||alpha>=1||delta<0)return null
 let lo=0,hi=1
 while(fp(hi,1,df)>alpha)hi*=2
 for(let j=0;j<54;j++){
 const f=(lo+hi)/2
 if(fp(f,1,df)>alpha)lo=f;else hi=f
 }
 const mu=n*(delta/sd)**2/8
 if(mu===0)return alpha
 if(mu>1e5)return 1
 const width=12*Math.sqrt(mu+1)+30
 let p=0,w=0
 for(let i=Math.max(0,Math.floor(mu-width));i<=mu+width;i++){
 const weight=Math.exp(i*Math.log(mu)-mu-logGamma(i+1))
 if(weight<1e-16)continue
 w+=weight;p+=weight*betaI(df/2,i+.5,df/(df+hi))
 }
 return Math.min(1,p/w)
}
export function sizing(cfg,inputs){
 const {base,terms,centers,blocks,reps,limit,slots}=cfg
 const {delta,sd,alpha,target}=inputs
 if(![delta,sd,alpha,target].every(Number.isFinite)||delta<=0||sd<=0||alpha<.001||alpha>.2||target<=alpha||target>=1)return '<p class="warn">Use positive effect and SD, α from 0.001 to 0.20 and a target between α and 1.</p>'
 const calculate=r=>{
 const n=base*r,df=n+centers-terms-(centers?1:0)-(blocks-1)
 return {r,n:n+centers,df,p:power(n,df,delta,sd,alpha)}
 }
 const current=calculate(reps)
 let best=null
 for(let r=blocks;r<=100;r++){const trial=calculate(r);if(trial.p>=target){best=trial;break}}
 const show=v=>v===null?'No error df':(100*v).toFixed(1)+'%'
 const list=[...new Set([blocks,blocks+1,blocks+2,reps,best?.r].filter(Boolean))].sort((a,b)=>a-b)
 let sensitivity=''
 if(current.df>0){
 let low=0,high=500
 for(let i=0;i<36;i++){
 const mid=(low+high)/2
 if(power(base*reps,current.df,mid,1,alpha)<target)low=mid;else high=mid
 }
 sensitivity='<p>Smallest detectable high–low difference at '+show(target)+' power · '+fmt(high*sd,5)+' response units.</p>'
 }
 const points=seq(10,i=>calculate(blocks+i)).filter(v=>v.p!==null)
 const curve='<svg viewBox="0 0 320 124" width="100%" role="img" aria-label="Power by complete sets. The dashed line marks target power."><g font-size="10" fill="currentColor"><text x="2" y="14">100%</text><text x="9" y="100">0%</text><path d="M34 10V98H310" fill="none" stroke="currentColor"/><path d="M34 '+(98-88*target)+'H310" stroke="var(--accent)" stroke-dasharray="4 3"/><polyline stroke="var(--aqua)" fill="none" stroke-width="2" points="'+points.map(v=>[38+(v.r-blocks)*29,98-v.p*88].join(',')).join(' ')+'"/>'+points.map(v=>'<circle cx="'+(38+(v.r-blocks)*29)+'" cy="'+(98-v.p*88)+'" r="3" fill="var(--aqua)"/><text text-anchor="middle" x="'+(38+(v.r-blocks)*29)+'" y="110">'+v.r+'</text>').join('')+'<text x="122" y="122">Complete sets</text></g></svg>'
 const tooMany=best&&(best.r>limit||best.n>slots)
 return call('<b>Planned power · '+show(current.p)+'</b><p>'+(best?'Minimum for target · '+best.r+' complete sets, '+best.n+' experimental runs, '+show(best.p)+' power.':'Target unmet within 100 sets.')+'</p>'+
 (tooMany?'<span class="warn">Outside this scenario’s capacity. Review resources or choose a different design.</span>':best&&best.r!==reps?btn('usePower:'+best.r,'Use '+best.r+' sets'):'')+
 sensitivity+curve+table(['Sets','Runs','Error df','Power'],list.map(r=>{const v=calculate(r);return [r,v.n,v.df,show(v.p)]})))
}
export function planner(cfg,inputs){
 if(!cfg)return call('The two-level power model does not apply to this design. Plan precision using its specific model and error structure.')
 const field=(key,label)=>'<label class="field">'+label+'<input type="number" step="any" data-power="'+key+'" value="'+esc(inputs[key])+'"></label>'
 return '<details id="powerPlan"><summary><b>Power and sample size · plan replication</b></summary><p>Stat › Power and Sample Size · '+cfg.method+'</p><div class="grid">'+field('delta','Smallest relevant high–low difference')+field('sd','Historical SD of independent run means')+field('alpha','Significance level α')+field('target','Desired power')+'</div><div id="powerResult">'+sizing(cfg,inputs)+'</div><p class="sm">Gold dashed line · target power. α applies to planning only. Mission reports use 95% intervals. Illustrative defaults. Use pilot or historical estimates in response units. Two-sided noncentral F test for one preselected, estimable main effect with normal independent errors. '+cfg.description+' Centers add error information after fitting curvature. Confirmation runs are excluded. Assumes the same blocks for each candidate, with at least one design set per block. No multiple-testing adjustment. Aliasing can still bias a result.</p></details>'
}
export function point(id,x){
 if(!x)return ''
 if(id==='2D'||id.startsWith('5'))return 'Combination'
 if(id.startsWith('4'))return x.every(z=>Math.abs(z-1/3)<1e-7)?'Centroid':'Blend'
 if(x.every(z=>z===0))return 'Center'
 if(id==='3A'&&x.filter(z=>z!==0).length===1)return 'Axial'
 if(id==='3B')return 'Edge'
 if(id==='1B')return 'Screen'
 return 'Corner'
}
// Balanced crossed random-effects ANOVA with interaction retained.
export function gaugeStudy(data){
 const p=data.length,o=data[0].length,r=data[0][0].length
 const grand=avg(data.flat(2)),parts=data.map(d=>avg(d.flat())),ops=seq(o,j=>avg(data.flatMap(d=>d[j])))
 let error=0,interaction=0
 data.forEach((part,i)=>part.forEach((cell,j)=>{
 const mean=avg(cell);error+=norm2(cell.map(v=>v-mean));interaction+=r*(mean-parts[i]-ops[j]+grand)**2
 }))
 const ve=error/(p*o*(r-1)),msi=interaction/((p-1)*(o-1))
 const vi=Math.max(0,(msi-ve)/r),vo=Math.max(0,(p*r*norm2(ops.map(v=>v-grand))/(o-1)-msi)/(p*r))
 const vp=Math.max(0,(o*r*norm2(parts.map(v=>v-grand))/(p-1)-msi)/(o*r))
 const total=ve+vi+vo+vp
 return {ve,vo,vi,vp,percent:total?100*Math.sqrt((ve+vi+vo)/total):null}
}
export function gaugeData(m,poor){
 const unit=m.id.startsWith('5')?.5:m.sd
 return seq(10,i=>seq(3,j=>seq(2,k=>m.reference+unit*((i-4.5)*.8+(poor?.84:.055)*(j-1)+Math.sin(117*i+13*j+4*k)*(poor?.65:.08)))))
}
export function gaugeExercise(m,poor){
 const data=gaugeData(m,poor)
 const v=gaugeStudy(data)
 return '<p>Ten reference parts, three operators, two readings each. Simulated values in '+m.unit+'. Choose a gauge and decide whether to release it under this exercise’s 10% study variation limit.</p>'+
 btn('gage:0','Gauge Q1',poor?'':'chosen')+btn('gage:1','Gauge Q2',poor?'chosen':'')+
 table(['Source','Estimated SD'],[['Repeatability',fmt(Math.sqrt(v.ve),5)],['Operator',fmt(Math.sqrt(v.vo),5)],['Part × operator',fmt(Math.sqrt(v.vi),5)],['Part',fmt(Math.sqrt(v.vp),5)]])+
 call('Total Gage R&amp;R · <b>'+fmt(v.percent,2)+'% of study variation</b>')+btn('gAnswer:'+Number(poor)+'-0','Release')+btn('gAnswer:'+Number(poor)+'-1','Investigate')+'<p id="gFeedback" role="status"></p>'+
 '<details><summary>Review the measurements</summary>'+table(['Part','Operator A','Operator B','Operator C'],data.map((d,i)=>[i+1,...d.map(a=>a.map(v=>fmt(v,5)).join(' / '))]))+'</details><p class="sm">Balanced crossed ANOVA. The interaction stays in the model. Negative component estimates are set to zero. The limit is a training assumption. Evaluate bias separately.</p>'
}
export function press(X,y){
 const model=qr(X,y)
 if(!model)return null
 const total=norm2(y.map(v=>v-avg(y)))
 const residuals=model.residuals.map((v,i)=>{const d=1-model.leverage(X[i]);return d<1e-9?NaN:v/d})
 const predicted=1-norm2(residuals)/total
 const df=y.length-X[0].length
 return {predicted:Number.isFinite(predicted)?predicted:null,adj:df>0&&total?1-model.sse*(y.length-1)/(df*total):null,df,model}
}
function percent(v){return Number.isFinite(v)?fmt(v*100,1)+'%':'Unavailable'}
export function logit(X,events,counts){
 let b=X[0].map(()=>0)
 for(let iteration=0;iteration<60;iteration++){
 const eta=X.map(row=>sum(row.map((z,i)=>z*b[i])))
 if(eta.some(z=>Math.abs(z)>25))return null
 const p=eta.map(z=>1/(1+Math.exp(-z)))
 const w=p.map((v,i)=>Math.sqrt(counts[i]*v*(1-v)))
 const z=eta.map((v,i)=>v*w[i]+(events[i]-counts[i]*p[i])/w[i])
 const fit=qr(X.map((row,i)=>row.map(x=>x*w[i])),z)
 if(!fit)return null
 if(Math.max(...fit.b.map((v,i)=>Math.abs(v-b[i])))<1e-8){
 const dev=p.map((v,i)=>{
 const n=counts[i],a=events[i],c=n-a
 return 2*((a?a*Math.log(a/(n*v)):0)+(c?c*Math.log(c/(n*(1-v))):0))
 })
 return {b:fit.b,p,deviance:sum(dev),res:dev.map((v,i)=>Math.sign(events[i]-counts[i]*p[i])*Math.sqrt(Math.max(0,v)))}
 }
 b=fit.b
 }
 return null
}
export function batchReport(rows,names){
 if(rows.length<4)return ''
 const k=names.length,groups=new Map()
 for(const r of rows){
 const key=r.x.join(',')
 if(!groups.has(key))groups.set(key,[])
 groups.get(key).push(r)
 }
 const cells=[...groups.values()],X=cells.map(g=>[1,...g[0].x])
 const events=cells.map(g=>g.filter(r=>r.reject).length),counts=cells.map(g=>g.length)
 const sd=cells.map(g=>g.length<2?null:Math.sqrt(norm2(g.map(r=>r.y-avg(g.map(q=>q.y))))/(g.length-1)))
 const fit=logit(X,events,counts)
 const populated=sd.map((v,i)=>v>0?i:null).filter(v=>v!==null)
 const spread=populated.length>k+1?press(populated.map(i=>X[i]),populated.map(i=>Math.log(sd[i]))):null
 const binary=fit?call('Grouped binomial logit · residual deviance '+fmt(fit.deviance)+' on '+(X.length-k-1)+' df. Odds ratios compare high with low, controlling for the other factors. Sparse counts make estimates unstable.')+table(['Control','Logit coefficient','Reject odds ratio'],names.map((v,i)=>[v,fmt(fit.b[i+1]),fmt(Math.exp(2*fit.b[i+1]))])):call('No stable logistic estimate. The outcomes may be perfectly separated or all alike. Collect overlapping pass and fail results before interpreting odds ratios.')
 return '<details><summary>Analyze variability and binary outcomes</summary><p>Each independent run contributes one pass or hold. The within-setting SD uses independent run means. Coded factors follow the worksheet order.</p>'+
 table(['Coded settings','Events','Trials','Hold rate','SD','Deviance residual'],cells.map((g,i)=>[g[0].x.join(' / '),events[i],counts[i],percent(events[i]/counts[i]),fmt(sd[i]),fmt(fit?.res[i])]))+
 '<h3>Variability</h3>'+(spread?noteSpread(spread,names):call('Replicate the design to compare spread. Each setting needs at least two independent trials.'))+
 '<h3>Probability of a hold</h3>'+binary+'<p class="sm">Exploratory main-effects models. Interaction, curvature and dependence can invalidate these summaries. They do not replace the mission model.</p></details>'
}
function noteSpread(fit,names){
 return '<p>Unweighted regression of log SD on coded main effects for settings with positive SD. A ratio below one suggests lower spread at high level. Treat small groups cautiously.</p>'+table(['Factor','Estimated high / low SD'],names.map((n,i)=>[n,fmt(Math.exp(2*fit.model.b[i+1]))]))
}
export function compareModels(rows){
 const y=rows.map(r=>r.y),X=rows.map(({x:[a,b,c]})=>[1,a,b,c,a*b,a*c,b*c,a*b*c,+(a===0&&b===0&&c===0)])
 const models=[['All interactions',[0,1,2,3,4,5,6,7,8]],['Two-way interactions',[0,1,2,3,4,5,6,8]],['Main effects and AB',[0,1,2,3,4,8]],['Main effects',[0,1,2,3,8]]]
 return '<details><summary>Compare reduced models · predicted R²</summary><p>All models keep the center contrast. Compare adjusted R² with leave-one-run-out predicted R². A wide gap warrants checking overfitting. Retain parents of interactions. Saturated corners prevent independent prediction checks.</p>'+
 table(['Model','Error df','Adjusted R²','Predicted R²'],models.map(([label,cols])=>{
 const fit=press(X.map(row=>cols.map(i=>row[i])),y)
 return [label,fit?.df??'—',percent(fit?.adj),percent(fit?.predicted)]
 }))+'<p>Exploratory comparison only. Confirmation uses the original prespecified model.</p></details>'
}
export function methodChecks(){
 const checks=[]
 function verify(name,got,want){checks.push({name,pass:Math.abs(got-want)<1e-7,detail:fmt(got,7)+' vs '+fmt(want,7)})}
 verify('Full factorial power',power(16,11,1.5,1,.05),.7795951791525892)
 verify('Screening power',power(12,3,4,2,.05),.6435432101659212)
 verify('Crossed gauge repeat variance',gaugeStudy([[[1,3],[2,4]],[[6,8],[7,9]]]).ve,2)
 verify('PRESS for exact line',press([[1,0],[1,1],[1,2],[1,3]],[1,3,5,7]).predicted,1)
 verify('Binomial log odds',logit([[1,-1],[1,1]],[2,8],[10,10]).b[1],Math.log(4))
 return checks
}
