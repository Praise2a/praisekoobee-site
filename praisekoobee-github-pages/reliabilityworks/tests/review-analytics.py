"""Independent quantitative review. Run from reliabilityworks/ with SciPy/NumPy installed.
Comparison tolerances follow stated numerical precision, not Minitab output."""
import json, subprocess, math
import numpy as np
from scipy import stats, optimize, integrate
from scipy.special import gamma
R=lambda x:json.loads(subprocess.check_output(['node','--input-type=module','-e',x]))
close=lambda a,b,rtol=1e-8,atol=1e-10: np.testing.assert_allclose(a,b,rtol=rtol,atol=atol)
data=[[25,1],[40,0],[40,1],[50,1],[75,0],[100,1],[120,0],[210,1]]
r=R("""import {fit,km} from './life.mjs';import {computeReferenceMetrics as m} from './reference-calibration.mjs';import {lifeDetails,accelerated,optimizeInterval} from './analytics.mjs';let x=%s;let designs=[[[1],[3],[7],[10],[12]],[[22],[63],[124],[260],[405]],x,[[60,1900],[60,1750],[80,920],[80,875],[100,440],[100,410]],[[2,5],[4,6],[3,8],[7,14],[8,10]],[[1,1],[1,2],[1,5],[1,7],[2,3],[2,8],[2,11],[2,15]],[[1,1],[1,3],[2,2],[2,9],[3,5],[3,5],[3,10]],[[2.1],[2.0],[2.3],[2.2],[2.4],[2.1],[2.3],[2.4],[3.7],[2.3],[2.4],[2.1]],[[-1,-1,10],[-1,-1,12],[-1,1,14],[-1,1,15],[1,-1,8],[1,-1,9],[1,1,20],[1,1,21]],[[.95],[.9],[.7]],[[500,1500,3500]],x];console.log(JSON.stringify({reports:designs.map((d,i)=>m(i,d,{mission:1500,temp:40})),models:fit(x).map(f=>({name:f.name,p:f.params,ll:f.ll,detail:lifeDetails(f,x,95),grid:[10,40,70,100,140,210].map(t=>[f.survival(t),lifeDetails(f,x,95).hazardAt(t)])})),km:km(x),renewals:[.25,1,2.7,7].map(beta=>optimizeInterval({beta,eta:1500,pm:450,fail:2500,plannedHours:2,repairHours:10,loss:1200,lower:24,upper:20000}))}))"""%json.dumps(data))
reports=r['reports']; M=lambda i,k: next(v['value'] for v in reports[i]['metrics'] if v['key']==k)
x=np.array([1,3,7,10,12]); close(M(0,'mean'),x.mean());close(M(0,'sd'),x.std(ddof=1));close([M(0,k) for k in ['q1','median','q3']],np.quantile(x,[.25,.5,.75]))
events=np.array([22,63,124,260,405]);beta=len(events)/np.log(1500/events).sum();close(M(1,'Shape beta'),beta);close(M(1,'Current failure intensity'),len(events)*beta/1500)
life=stats.CensoredData(uncensored=[t for t,e in data if e],right=[t for t,e in data if not e])
cd=stats.ecdf(life);close([v[4] for v in r['km']],cd.sf.probabilities)
for row in r['km']:
 t,n,d,c,s,low,high,nh=row
 if 0<s<1:
  g=sum(q[2]/(q[1]*(q[1]-q[2])) for q in r['km'] if q[0]<=t and q[1]>q[2])
  z=stats.norm.ppf(.975)*math.sqrt(g)/abs(math.log(s))
  close([low,high],[s**math.exp(z),s**math.exp(-z)])
families={'Normal':stats.norm,'Lognormal':stats.lognorm,'Weibull':stats.weibull_min,'Exponential':stats.expon}
for m in r['models']:
 name,p=m['name'],m['p'];dist=families[name];par=dist.fit(life,**({} if name=='Normal' else {'floc':0}))
 if name=='Normal': manual=dist(*p)
 elif name=='Lognormal': manual=dist(p[1],scale=np.exp(p[0]))
 elif name=='Weibull': manual=dist(p[0],scale=p[1])
 else: manual=dist(scale=p[0])
 ref=dist(*par);f=life._uncensored;c=life._right
 close(m['ll'],sum(ref.logpdf(f))+sum(ref.logsf(c)),rtol=1e-7)
 close(m['detail']['mean'],ref.mean(),rtol=3e-4);close([q[1] for q in m['detail']['quantiles']],ref.ppf([.01,.1,.5,.9]),rtol=3e-4)
 times=np.array([10,40,70,100,140,210]);close(np.array(m['grid'])[:,0],manual.sf(times),rtol=2e-6);close(np.array(m['grid'])[:,1],manual.pdf(times)/manual.sf(times),rtol=2e-6)
 close(M(2,name+' expected claims'),100*(1-manual.sf(1500)),rtol=2e-6)
 # Independent numerical Hessian in reported parameter coordinates; compare transformed SE.
 q=np.array(p,float);j=np.arange(len(q));step=np.maximum(abs(q),1)*2e-4
 def nll(v):
  if name=='Normal': d=stats.norm(*v)
  elif name=='Lognormal': d=stats.lognorm(v[1],scale=np.exp(v[0]))
  elif name=='Weibull': d=stats.weibull_min(v[0],scale=v[1])
  else:d=stats.expon(scale=v[0])
  return -sum(d.logpdf(f))-sum(d.logsf(c))
 h=np.empty((len(q),len(q)))
 for a in j:
  A=np.eye(len(q))[a]*step[a]
  for b in j:
   B=np.eye(len(q))[b]*step[b]
   h[a,b]=(nll(q+A+B)-nll(q+A-B)-nll(q-A+B)+nll(q-A-B))/(4*step[a]*step[b])
 se=np.sqrt(np.diag(np.linalg.inv(h)));close(m['detail']['se'],se,rtol=3e-3)
 for k,pp in enumerate(q):
  delta=stats.norm.ppf(.975)*se[k]
  expected=[pp-delta,pp+delta] if name in ['Normal','Lognormal'] and k==0 else [pp*math.exp(-delta/pp),pp*math.exp(delta/pp)]
  close(m['detail']['ci'][k],expected,rtol=4e-3)
x,y=np.array([[60,1900],[60,1750],[80,920],[80,875],[100,440],[100,410]]).T
l=stats.linregress(1000/(x+273.15),np.log(y));close(M(3,'Activation energy'),l.slope*1000*8.617333262e-5);close(M(3,'Predicted geometric life'),np.exp(l.intercept+l.slope*1000/313.15));close(M(3,'p-value'),l.pvalue)
x,y=np.array([[2,5],[4,6],[3,8],[7,14],[8,10]]).T;l=stats.linregress(x,y);close(M(4,'Slope'),l.slope);close(M(4,'p-value'),l.pvalue);close([M(4,'Slope lower 95%'),M(4,'Slope upper 95%')],l.slope+np.array([-1,1])*stats.t.ppf(.975,3)*l.stderr)
w=stats.ttest_ind([1,2,5,7],[3,8,11,15],equal_var=False);close(M(5,'t statistic'),w.statistic);close(M(5,'p-value'),w.pvalue);close([M(5,'Difference lower 95%'),M(5,'Difference upper 95%')],w.confidence_interval())
a=stats.f_oneway([1,3],[2,9],[5,5,10]);close(M(6,'F statistic'),a.statistic);close(M(6,'p-value'),a.pvalue)
x=np.array([2.1,2.0,2.3,2.2,2.4,2.1,2.3,2.4,3.7,2.3,2.4,2.1]);mr=np.abs(np.diff(x)).mean();close(M(7,'Individuals UCL'),x.mean()+3*mr/1.128);close(M(7,'Moving range UCL'),3.267*mr)
z=np.array([[-1,-1,10],[-1,-1,12],[-1,1,14],[-1,1,15],[1,-1,8],[1,-1,9],[1,1,20],[1,1,21]]);X=np.c_[np.ones(8),z[:,:2],z[:,0]*z[:,1]];b=np.linalg.lstsq(X,z[:,2],rcond=None)[0];v=(z[:,2]-X@b)@(z[:,2]-X@b)/4;se=np.sqrt(np.diag(v*np.linalg.inv(X.T@X)))*2
close([M(8,k) for k in ['Factor A effect','Factor B effect','AB effect']],2*b[1:]);close(M(8,'Effect SE'),se[1]);close([M(8,k) for k in ['Factor A p','Factor B p','AB p']],2*stats.t.sf(abs(2*b[1:]/se[1:]),4))
close([M(9,'Series reliability'),M(9,'Parallel reliability')],[.95*.9*.7,1-.05*.1*.3]);tri=stats.triang(1/3,loc=500,scale=3000);close([M(10,'Theoretical mean'),M(10,'Theoretical SD')],[tri.mean(),tri.std()])
for b,o in zip([.25,1,2.7,7],r['renewals']):
 for p in o['points'][::9]:
  t=p['t'];rr=math.exp(-(t/1500)**b);up=integrate.quad(lambda x:math.exp(-(x/1500)**b),0,t)[0];down=rr*2+(1-rr)*10
  close(p['up'],up,rtol=5e-6);close(p['cost'],(rr*450+(1-rr)*2500+1200*down)/(up+down),rtol=5e-6)
print('PASS: all 12 reference methods including censored/tied KM + Greenwood CI; four distributions with independent MLEs, pointwise hazard/survival, observed SE and parameter CI; four renewal shapes with independent quadrature. No Minitab desktop data used.')
# Actual Monte Carlo output, not only theoretical reference row. Reproduce teaching RNG and inverse CDF against SciPy.
mc=R("import {triangularStudy} from './analytics.mjs';console.log(JSON.stringify(triangularStudy(500,1500,3500,247)))")
state=247;u=[]
for i in range(2000):
 state=(1664525*state+1013904223)%2**32
 u.append((state+.5)/2**32)
values=tri.ppf(np.array(u))
close(mc['values'],values);close([mc['mean'],mc['sd'],mc['p5'],mc['median'],mc['p95']],[values.mean(),values.std(ddof=1),*np.quantile(values,[.05,.5,.95])])
assert abs(values.mean()-tri.mean())<3*tri.std()/np.sqrt(2000)
print('PASS: all 2,000 actual Monte Carlo draws, empirical mean/SD and type-7 P5/P50/P95 against SciPy inverse CDF with identical random uniforms.')
