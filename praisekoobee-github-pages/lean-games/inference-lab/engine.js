const J=jStat, mean=J.mean,sum=J.sum,sd=x=>J.stdev(x,true),sq=x=>x*x,seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)),trans=x=>x[0].map((_,i)=>x.map(r=>r[i])),dot=(a,b)=>sum(a.map((v,i)=>v*b[i])),ss=x=>{const m=mean(x);return sum(x.map(v=>sq(v-m)))},norm=z=>J.normal.cdf(z,0,1),inv=p=>J.normal.inv(p,0,1),zt=z=>2*norm(-Math.abs(z)),tt=(t,d)=>2*J.studentt.cdf(-Math.abs(t),d),ft=(v,a,b)=>v===0?1:J.centralF.cdf(1/v,b,a),ct=(v,d)=>1-J.chisquare.cdf(v,d)
function ok(c,s='Check the sample size, column variation and model rank.'){if(!c)throw Error(s)}
function ties(x){let m=new Map;for(let v of x)m.set(v,(m.get(v)||0)+1);return sum([...m.values()].map(v=>v**3-v))}
function solve(id,rows,a=.05,h=0,sigma=1){
 ok(Array.isArray(rows)&&rows.length>=4&&Array.isArray(rows[0])&&rows[0].length>=1&&rows[0].length<=8&&rows.every(r=>Array.isArray(r)&&r.length===rows[0].length&&r.every(Number.isFinite)),'Use at least four complete numeric rows and one to eight columns.')
 ok(Number.isFinite(a)&&a>0&&a<1,'Choose a significance level between zero and one.')
 let cols=trans(rows),[x,y,z]=cols,n=x.length,k=cols.length,m=mean(x),s=sd(x),d=n-1,q=inv(1-a/2),r={stats:{},tables:[],plot:[seq(n,i=>i+1),x,'Observation order','Column A']},stats=r.stats
 const test=(key,val,p,df)=>{ok(Number.isFinite(val)&&Number.isFinite(p));stats[key]=val;if(df!=null)stats.df=df;r.p=Math.max(0,Math.min(p,1))}
 const ci=(v,w)=>{ok(Number.isFinite(w));stats.Estimate=v;stats.Lower=v-w;stats.Upper=v+w}
 const table=(head,body)=>r.tables.push([head,body])
 const line=(v,se,df)=>{ok(se>0,'The test has zero standard error. Inspect the measurements or matched differences; uncertainty cannot be estimated.');ci(v,se*(df?J.studentt.inv(1-a/2,df):q));test(df?'t':'Z',(v-h)/se,df?tt((v-h)/se,df):zt((v-h)/se),df)}
 const paired=()=>x.map((v,i)=>v-y[i])
 ok(n>=4&&k<=8,'Use at least four rows and at most eight columns.')
 if(['welch','pair','twoP','ratio','mw','signed','pearson','spearman','linear','poly'].includes(id))ok(k===2,'This method needs exactly two columns.')
 if(['desc','normal','fit'].includes(id)){
 table(['Column','N','Mean','SD','Median','Min','Max'],cols.map((v,i)=>[String.fromCharCode(65+i),n,mean(v),sd(v),J.median(v),Math.min(...v),Math.max(...v)]))
 if(id==='desc'){ci(m,J.studentt.inv(1-a/2,d)*s/Math.sqrt(n));r.hist=x;r.box=cols}
 else if(id==='normal'){
 ok(n>=8&&s>0,'Use at least eight varied observations.')
 let u=x.map(v=>norm((v-m)/s)).sort((a,b)=>a-b),A=(-n-sum(u.map((v,i)=>(2*i+1)*Math.log(Math.max(v*(1-u[n-i-1]),1e-300))))/n)*(1+.75/n+2.25/n**2)
 test('Adjusted A²',A,A<.2?1-Math.exp(-13.436+101.14*A-223.73*A*A):A<.34?1-Math.exp(-8.318+42.796*A-59.938*A*A):A<.6?Math.exp(.9177-4.279*A-1.38*A*A):A>13?0:Math.exp(1.2937-5.709*A+.0186*A*A))
 r.plot=[seq(n,i=>inv((i+.5)/n)),[...x].sort((a,b)=>a-b),'Normal quantile','Ordered A']
 }else{
 ok(s>0);let fits=[]
 for(let log of [false,true]){
 if(log&&Math.min(...x)<=0)continue
 let v=log?x.map(Math.log):x,b=Math.sqrt(ss(v)/n)
 fits.push([log?'Lognormal':'Normal',mean(v),b,4+n*(Math.log(2*Math.PI*b*b)+1)+(log?2*sum(v):0)])
 }
 if(Math.min(...x)>0)fits.push(['Exponential',m,'—',2+2*n*(1+Math.log(m))])
 table(['Family','Location / mean','Scale','AIC'],fits.sort((a,b)=>a[3]-b[3]));r.hist=x
 }
 }else if(['one','known','pair','welch'].includes(id)){
 const summary=cols.map((col,i)=>[String.fromCharCode(65+i),col])
 if(id==='pair')summary.push(['A − B',paired()])
 table(['Column','N','Mean','SD','SE Mean'],summary.map(([name,col])=>[name,n,mean(col),sd(col),(id==='known'?sigma:sd(col))/Math.sqrt(n)]))
 if(id==='welch'){let u=s*s/n,v=sd(y)**2/n;line(m-mean(y),Math.sqrt(u+v),d*sq(u+v)/(u*u+v*v))}
 else{let v=id==='pair'?paired():x;if(id==='known')ok(sigma>0,'Known σ must be positive.');line(mean(v),(id==='known'?sigma:sd(v))/Math.sqrt(n),id==='known'?null:d);r.plot[1]=v;if(id==='pair')r.plot[3]='A − B';r.hist=v}
 if(y)r.box=cols
 }else if(['oneP','twoP'].includes(id)){
 ok(cols.flat().every(v=>v===0||v===1),'Use 1 for a defect and 0 for a pass.')
 let p=id==='oneP'?h:(m+mean(y))/2
 ok(p>0&&p<1,id==='oneP'?'The reference probability must be between zero and one.':'The pooled proportion is zero or one; this normal approximation is undefined. Seek an exact analysis.')
 let v=id==='oneP'?m-h:m-mean(y),se=Math.sqrt(p*(1-p)*(id==='oneP'?1:2)/n)
 const bounds=t=>{let c=(t+q*q/(2*n))/(1+q*q/n),w=q*Math.sqrt(t*(1-t)/n+q*q/(4*n*n))/(1+q*q/n);return [c-w,c+w]}
 let [l,u]=bounds(m)
 if(id==='twoP'){let t=mean(y),[L,U]=bounds(t);stats.Estimate=v;stats.Lower=v-Math.hypot(m-l,U-t);stats.Upper=v+Math.hypot(u-m,t-L)}
 else Object.assign(stats,{Estimate:m,Lower:l,Upper:u})
 test('Z',v/se,zt(v/se));if(n*Math.min(p,1-p)<5)r.warn='Sparse expected counts. Treat the normal approximation as unreliable and use an exact test before deciding.'
 table(['Sample','Defects','Total','Rate'],cols.map((v,i)=>[i?'B':'A',sum(v),n,mean(v)]))
 }else if(id==='variance'){ok(h>0&&s>0,'Enter a positive reference SD and varied readings.');let v=d*s*s/h**2;test('χ²',v,2*Math.min(ct(v,d),J.chisquare.cdf(v,d)),d);stats.SD=s}
 else if(id==='ratio'){ok(s*sd(y)>0);let v=s*s/sd(y)**2;test('F',v,2*ft(Math.max(v,1/v),d,d));stats['df each']=d;r.box=cols}
 else if(['anova','levene','kw','friedman'].includes(id)){
 ok(k>=2,'Use at least two group columns.');r.box=cols
 let N=n*k
 if(id==='kw'||id==='friedman'){
 let block=id==="friedman",allRanks=J.rank(rows.flat()),rank=block?trans(rows.map(v=>J.rank(v))):trans(seq(n,i=>allRanks.slice(i*k,i*k+k)))
 let correction=1-(block?sum(rows.map(ties))/(n*(k**3-k)):ties(rows.flat())/(N**3-N))
 let stat=12*n*ss(rank.map(mean))/(block?k*(k+1):N*(N+1))
 test(block?'Q':'H',stat/correction,ct(stat/correction,k-1),k-1)
 }else{
 let g=id==='levene'?cols.map(v=>v.map(t=>Math.abs(t-J.median(v)))):cols
 let means=g.map(mean),between=n*ss(means),within=sum(g.map(ss)),ms=within/(N-k)
 ok(ms>0,'Within-group error variance is zero; an F test cannot estimate uncertainty.')
 let F=between/(k-1)/ms
 test('F',F,ft(F,k-1,N-k));table(['Source','df','SS','MS'],[['Groups',k-1,between,between/(k-1)],['Error',N-k,within,ms],['Total',N-1,between+within,'—']])
 if(id==='anova'){
 let pairs=[]
 means.forEach((v,i)=>means.slice(i+1).forEach((w,j)=>pairs.push([String.fromCharCode(65+i)+' − '+String.fromCharCode(66+i+j),v-w,1-J.tukey.cdf(Math.abs(v-w)/Math.sqrt(ms/n),k,N-k)])))
 table(['Tukey HSD','Difference','Adjusted p'],pairs)
 }
 }
 }else if(id==='mw'||id==='signed'){
 if(id==='mw'){
 let u=sum(J.rank(x.concat(y)).slice(0,n))-n*(n+1)/2,b=2*n
 test('U',u,zt((u-n*n/2)/Math.sqrt(n*n/12*(b+1-ties(x.concat(y))/(b*(b-1))))))
 }else{
 let v=paired().filter(Boolean),l=v.length,w=v.map(Math.abs),rank=J.rank(w),t=sum(rank.map((a,i)=>v[i]>0?a:0))
 ok(l>=5,'Need five nonzero differences.');test('W+',t,zt((t-l*(l+1)/4)/Math.sqrt(l*(l+1)*(2*l+1)/24-ties(w)/48)))
 }
 r.box=cols
 }else if(['pearson','spearman'].includes(id)){
 let v=id==='pearson'?J.corrcoeff(x,y):J.corrcoeff(J.rank(x),J.rank(y))
 stats.r=v;stats.Covariance=J.covariance(x,y)
 test('t',v*Math.sqrt((n-2)/Math.max(1e-16,1-v*v)),tt(v*Math.sqrt((n-2)/Math.max(1e-16,1-v*v)),n-2),n-2)
 r.plot=[x,y,'A','B']
 }else model(id,rows,a,r,test,table)
 return r
}
function model(id,rows,a,r,test,table){
 let y=rows.map(v=>v[0]),n=y.length,log=id==='logit',two=id==='twoWay'
 ok(rows[0].length>=2&&sd(y)>0,'Enter a varied response followed by predictors.')
 let X=rows.map(([_,...v])=>[1,...v]),labels=X[0].map((_,i)=>i?'X'+i:'Intercept')
 if(two){
 ok(X[0].length===3&&X.every(([,b,c])=>Math.abs(b)===1&&Math.abs(c)===1),'Use two factors coded −1 and +1.')
 X=X.map(([_,b,c])=>[1,b,c,b*c]);labels=['Intercept','B','C','B × C']
 ok(trans(X).slice(1).every(v=>sum(v)===0),'Use equal replication at all four combinations.')
 }
 if(id==='poly'){X=X.map(([_,b])=>[1,b,b*b]);labels=['Intercept','X','X²']}
 if(log)ok(y.every(v=>v===0||v===1),'Response must be binary.')
 let k=X[0].length,d=n-k,b=Array(k).fill(0),G,fit,res
 ok(d>1)
 for(let it=0;it<60;it++){
 fit=X.map(row=>log?1/(1+Math.exp(-dot(row,b))):dot(row,b))
 res=y.map((v,i)=>v-fit[i])
 let C=trans(X),M=C.map(u=>C.map(v=>sum(v.map((t,i)=>t*u[i]*(log?fit[i]*(1-fit[i]):1)))))
 G=J.inv(M.map(v=>v.slice()))
 ok(G.every((v,i)=>v[i]>0&&M.every((u,j)=>Math.abs(dot(v,u)-Number(i===j))<1e-4)),'Unstable fit. Check collinear predictors, scaling or separated classes.')
 let score=C.map(v=>dot(v,res)),delta=G.map(v=>dot(v,score))
 if(Math.max(...delta.map(Math.abs))<1e-8)break
 ok(it<59,'Model did not converge.')
 b=b.map((v,i)=>v+delta[i])
 }
 let e=dot(res,res),ms=e/d,T=ss(y),q=log?inv(1-a/2):J.studentt.inv(1-a/2,d)
 if(log){
 let m=mean(y),lr=2*sum(y.map((v,i)=>Math.log(v?fit[i]/m:(1-fit[i])/(1-m))))
 test('LR χ²',lr,ct(lr,k-1),k-1)
 }else{
 ok(ms>0&&e>64*Number.EPSILON**2*Math.max(T,dot(y,y)),'Residual error variance is zero at calculation precision; an exact fit cannot estimate uncertainty.')
 let F=Math.max(0,T-e)/(k-1)/ms;test('F',F,ft(F,k-1,d));r.stats['R²']=1-e/T;r.stats['Adj. R²']=1-ms*(n-1)/T;r.stats.S=Math.sqrt(ms)
 table(['Source','df','SS','MS'],[['Model',k-1,T-e,(T-e)/(k-1)],['Error',d,e,ms],['Total',n-1,T,'—']])
 }
 table(['Term','Coef','SE','Lower','Upper','p',...(log?['Odds ratio']:[])],b.map((v,i)=>{let se=Math.sqrt(G[i][i]*(log?1:ms));return [labels[i],v,se,v-q*se,v+q*se,log?zt(v/se):tt(v/se,d),...(log?[Math.exp(v)]:[])]}))
 r.plot=[fit,res,log?'Predicted probability':'Fitted value','Residual']
 r.pred=fit
}
