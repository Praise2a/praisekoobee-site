import {qr,dot,avg,fp,t95,line,norm2} from './stats.js'
import {logit} from './methods.js'

export function boxCox(X,y){
 if(y.some(v=>!(v>0)))throw Error('Box–Cox requires a strictly positive response.')
 const logs=y.map(Math.log),mu=avg(logs)
 // Profile the Gaussian likelihood with the transformation Jacobian.
 const profile=Array.from({length:81},(_,i)=>{
 const lambda=(i-40)/20
 const z=lambda===0?logs:logs.map(v=>Math.expm1(lambda*v)/lambda)
 const fit=qr(X,z)
 if(!fit||!(fit.sse>1e-24*norm2(z)))throw Error('A replicated, full-rank fit with residual variation is required.')
 return {lambda,ll:y.length*((lambda-1)*mu-.5*Math.log(fit.sse/y.length))}
 })
 const best=profile.reduce((a,b)=>a.ll>b.ll?a:b)
 const support=profile.filter(v=>2*(best.ll-v.ll)<=3.841459)
 return {lambda:best.lambda,range:[support[0].lambda,support.at(-1).lambda],profile}
}

export function inference(X,y,settings,binary=false){
 const n=y.length,p=X[0].length,df=n-p
 const fit=binary?logit(X,y.map(v=>Math.round(v/2)),y.map(()=>50)):qr(X,y)
 if(!fit)throw Error('Fit unavailable. Check rank and add replicates if pass and fail outcomes are separated.')
 const info=binary?qr(X.map((x,i)=>x.map(v=>v*Math.sqrt(50*fit.p[i]*(1-fit.p[i])))),y):fit
 if(!info)throw Error('Information matrix is singular. Collect more independent observations.')
 const variance=binary?1:df>0&&fit.sse>1e-24*norm2(y)?fit.sse/df:null
 const crit=binary?1.95996398454:df?t95(df):null
 const diagnostics=X.map((x,i)=>{
 const h=info.leverage(x)*(binary?50*fit.p[i]*(1-fit.p[i]):1)
 const residual=binary?fit.res[i]:fit.residuals[i]
 const std=h<1-1e-9&&variance?residual/Math.sqrt(variance*(1-h)):null
 return {h,residual,std,cook:std===null||binary?null:std**2*h/(p*(1-h)),fitted:binary?100*fit.p[i]:y[i]-residual}
 })
 if(binary)return {fit,df,variance,info,crit,diagnostics}
 const total=norm2(y.map(v=>v-avg(y)))
 const groups=new Map()
 settings.forEach((x,i)=>{
 const key=x.map(v=>v.toFixed(10)).join(',')
 if(!groups.has(key))groups.set(key,[])
 groups.get(key).push(y[i])
 })
 const pure=[...groups.values()].reduce((s,g)=>s+norm2(g.map(v=>v-avg(g))),0)
 const pd=n-groups.size,ld=df-pd
 const anova=[line('Regression',p-1,Math.max(0,total-fit.sse),variance,df),line('Error',df,fit.sse)]
 if(pd){
 if(ld>0)anova.push(line('Lack of fit',ld,Math.max(0,fit.sse-pure),pure>1e-24*norm2(y)?pure/pd:null,pd))
 anova.push(line('Pure error',pd,pure))
 }
 anova.push(line('Total',n-1,total))
 const press=diagnostics.every(d=>d.h<1-1e-9)?norm2(diagnostics.map(d=>d.residual/(1-d.h))):null
 return {fit,df,variance,info,crit,diagnostics,anova,press,r2:total?1-fit.sse/total:null,adj:total&&df?1-fit.sse*(n-1)/(df*total):null,pred:total&&press!==null?1-press/total:null}
}

export function fitStudy(type,features,rows,j,options={}){
 const binary=type==='binary',spread=type==='spread',exact=type==='mix'&&j===1
 const all=type==='mix'?['A','B','C','AB','AC','BC']:['Constant','A','B','C',...type==='robust'?[]:['AB','AC','BC'],'A²','B²','C²']
 const full=x=>features(type,x)
 const indices=full(rows[0].x).map((_,i)=>i).filter(i=>!options.omit?.includes(all[i])||all[i].length===1||all[i]==='Constant')
 const vector=x=>{const v=full(x);return indices.map(i=>v[i])}
 const settings=rows.map(r=>r.x),X=settings.map(vector),raw=rows.map(r=>r.y[j])
 const profile=options.transform==='auto'?boxCox(X,raw):null
 const lambda=spread?0:profile?.lambda??(options.transform==='log'?0:null)
 if(lambda!==null&&raw.some(v=>v<=0))throw Error('Transformations require positive measurements.')
 // Center and scale automated powers for stable fitted values in engineering units.
 const G=profile?Math.exp(avg(raw.map(Math.log))):1
 const y=lambda===null?raw:raw.map(v=>G*(lambda===0?Math.log(v/G):Math.expm1(lambda*Math.log(v/G))/lambda))
 const result=inference(X,y,settings,binary)
 const {fit,info,df,crit}=result,variance=exact?null:result.variance
 const back=z=>binary?100/(1+Math.exp(-z)):lambda===null?z:lambda===0?G*Math.exp(z/G):1+lambda*z/G>0?G*Math.exp(Math.log1p(lambda*z/G)/lambda):null
 const terms=fit.b.map((b,i)=>{
 const se=variance===null?null:Math.sqrt(info.varB[i]*variance)
 return [all[indices[i]],b,se,se?fp((b/se)**2,1,binary?1e6:df):null,binary&&i?Math.exp(2*b):null]
 })
 return {...result,terms,profile,lambda,G,y,exact,predict:x=>back(dot(vector(x),fit.b)),
 interval:(x,newRun=false)=>{
 if(!variance||binary&&newRun)return []
 const v=vector(x),z=dot(v,fit.b),h=crit*Math.sqrt(variance*(info.leverage(v)+Number(newRun)))
 return [back(z-h),back(z+h)]
 }}
}
