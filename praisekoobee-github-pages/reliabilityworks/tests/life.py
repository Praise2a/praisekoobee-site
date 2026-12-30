import subprocess,json,numpy as np
from scipy import stats
for x,c in [([14,20,32,38,62,101,198],[24,27,36,80]),([10,11,15,22,42,42,52,59,70,72],[]),([45,70,90,120,165],[45,48,58,65,79,110,110,188,260])]:
 data=[[v,1] for v in x]+[[v,0] for v in c]
 code="import {fit,km} from './life.mjs';const x="+json.dumps(data)+";console.log(JSON.stringify([fit(x),km(x)]))"
 results,km=json.loads(subprocess.check_output(['node','--input-type=module','-e',code]))
 sample=stats.CensoredData(uncensored=x,right=c)
 surv=stats.ecdf(sample).sf
 assert np.allclose([r[4] for r in km],surv.probabilities)
 assert len(results)==4
 for row in results:
  family=row['name']
  dist={'Weibull':stats.weibull_min,'Exponential':stats.expon,'Lognormal':stats.lognorm,'Normal':stats.norm}[family]
  params=dist.fit(sample,**({} if family=='Normal' else {'floc':0}))
  ll=sum(dist.logpdf(x,*params))+sum(dist.logsf(c,*params))
  assert abs(row['ll']-ll)<1e-5,(family,row,ll)
  assert np.isclose(row['b10'],dist.ppf(.1,*params),rtol=.0002),(family,row)
print('SciPy reference checks passed')
