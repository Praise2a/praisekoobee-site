import json, subprocess, numpy as np
from scipy import stats
life=[[120,1],[210,1],[290,1],[340,0],[450,1],[600,0]]
pairs=[[1,1.2],[2,2.1],[3,3.4],[4,4.3],[5,5.5]]
episodes=[[80,1,1],[90,1,1],[100,1,0],[110,1,1],[0,0,0],[0,0,0],[0,0,1],[0,0,0]]
code="""import {calibrateLifetime,calibrateSensor,calibrateDetection,computeReferenceMetrics} from './reference-calibration.mjs';let life=%s,pairs=%s,episodes=%s;console.log(JSON.stringify({life:calibrateLifetime(life),sensor:calibrateSensor(pairs),detect:calibrateDetection(episodes),references:[computeReferenceMetrics(0,[[1],[2],[3],[4],[5]]),computeReferenceMetrics(4,pairs),computeReferenceMetrics(11,life)]}))"""%(json.dumps(life),json.dumps(pairs),json.dumps(episodes))
r=json.loads(subprocess.check_output(['node','--input-type=module','-e',code]))
cd=stats.CensoredData(uncensored=[t for t,e in life if e],right=[t for t,e in life if not e])
shape,_,scale=stats.weibull_min.fit(cd,floc=0)
np.testing.assert_allclose([r['life']['shape'],r['life']['scale']],[shape,scale],rtol=1e-4)
v=stats.weibull_min(shape,scale=scale)
np.testing.assert_allclose([r['life']['mean'],r['life']['b10']],[v.mean(),v.ppf(.1)],rtol=1e-4)
x,y=np.array(pairs).T
g=stats.linregress(x,y)
np.testing.assert_allclose([r['sensor']['slope'],r['sensor']['intercept'],r['sensor']['r2']],[g.slope,g.intercept,g.rvalue**2],rtol=1e-8)
d=r['detect']
for metric,k,n in [('sensitivity',3,4),('falseAlarm',1,4)]:
 ci=stats.binomtest(k,n).proportion_ci(method='wilson')
 np.testing.assert_allclose(d[metric+'CI'],[ci.low,ci.high],atol=1e-9)
print('SciPy independent Weibull right-censored MLE, reliability quantiles, sensor regression, and Wilson intervals verified. No Minitab desktop output used.')
