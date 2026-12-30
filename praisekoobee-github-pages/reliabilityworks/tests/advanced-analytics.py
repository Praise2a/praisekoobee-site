import subprocess,json,numpy as np
from scipy import stats,special,integrate,optimize
code="""import {descriptive,regression,welch,anova,imr,growth,factorial,accelerated,reliabilityBlock,lifeDetails,optimizeInterval} from './analytics.mjs';import {fit} from './life.mjs';const rows=[[1,2],[2,5],[3,4],[4,8],[5,9]],a=[8.2,9.1,7.8,8.8],b=[11,9.8,10.4,12.1],c=[4,6,5,5],life=[[200,1],[350,0],[410,1],[525,1],[640,1],[748,0],[821,1],[900,0],[1050,1]],models=fit(life);console.log(JSON.stringify({reg:regression(rows),welch:welch(a,b),anova:anova([a,b,c]),zero:anova([[1,2,3],[2,2,2],[3,2,1]]),imr:imr([10,11,9,11,10]),growth:growth([20,90,170,320,540],750),fact:factorial([[-1,-1,10],[-1,-1,12],[-1,1,14],[-1,1,15],[1,-1,8],[1,-1,9],[1,1,20],[1,1,21]]),details:models.map(m=>({name:m.name,params:m.params,details:lifeDetails(m,life,500)})),opt:optimizeInterval({beta:3.2,eta:2500,pm:450,fail:2500,plannedHours:2,repairHours:10,loss:1200,lower:24,upper:12000}).best,block:reliabilityBlock([.97,.93,.95])}))"""
r=json.loads(subprocess.check_output(['node','--input-type=module','-e',code]))
close=lambda a,b,rtol=1e-5: np.testing.assert_allclose(a,b,rtol=rtol,atol=1e-8)
x=np.array([1,2,3,4,5]);y=np.array([2,5,4,8,9]);l=stats.linregress(x,y)
close(r['reg']['slope'],l.slope);close(r['reg']['p'],l.pvalue);close(r['reg']['se'],l.stderr)
a=[8.2,9.1,7.8,8.8];b=[11,9.8,10.4,12.1];c=[4,6,5,5]
w=stats.ttest_ind(a,b,equal_var=False);close(r['welch']['t'],w.statistic);close(r['welch']['p'],w.pvalue)
F=stats.f_oneway(a,b,c);close(r['anova']['f'],F.statistic);close(r['anova']['p'],F.pvalue);close(r['zero']['p'],1)
close(r['imr']['sigma'],np.mean(np.abs(np.diff([10,11,9,11,10])))/1.128)
beta=5/sum(np.log(750/np.array([20,90,170,320,540])));close(r['growth']['beta'],beta)
for m in r['details']:
 p=m['params'];name=m['name']
 if name=='Weibull':d=stats.weibull_min(p[0],scale=p[1])
 elif name=='Exponential':d=stats.expon(scale=p[0])
 elif name=='Lognormal':d=stats.lognorm(p[1],scale=np.exp(p[0]))
 else:d=stats.norm(*p)
 close(m['details']['mean'],d.mean());close(m['details']['hazard'],d.pdf(500)/d.sf(500));close([q[1] for q in m['details']['quantiles']],d.ppf([.01,.1,.5,.9]),rtol=2e-4)
 assert all(v is not None and v>0 for v in m['details']['se']),m
def rate(t):
 R=np.exp(-(t/2500)**3.2)
 uptime=integrate.quad(lambda u: np.exp(-(u/2500)**3.2),0,t)[0]
 down=R*2+(1-R)*10
 return (R*450+(1-R)*2500+1200*down)/(uptime+down)
o=optimize.minimize_scalar(rate,bounds=(24,12000),method='bounded')
close(r['opt']['cost'],o.fun,rtol=1e-5);close(r['opt']['t'],o.x,rtol=2e-4)
close(r['block']['series'],np.prod([.97,.93,.95]));close(r['block']['parallel'],1-np.prod([.03,.07,.05]))
print('SciPy independently verified regression, Welch, ANOVA, I-MR, NHPP, lifetime mean/hazard/percentiles, finite SE, continuous renewal optimum and RBD.')
