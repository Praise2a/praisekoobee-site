"""Independent scalar renewal event reference for 20 experimental factors.
Compare every raw outcome for two horizons and two seeds; SciPy paired t intervals."""
import json, subprocess, math
import numpy as np
from scipy import stats
raw=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""import {runProtocol,protocols} from './protocols.mjs';console.log(JSON.stringify([247,31811].flatMap(seed=>[720,8760].flatMap(horizon=>protocols.map(p=>runProtocol({protocol:p.id,values:[p.baseline,p.a,p.b],horizon,replications:12,seed}))))))"""]))
# Independently represent each factor in experiment order; percentages transformed to proportions.
# Column map: policy, interval, lubrication, loading, inspection, restoration, skill,
# stock, redundancy, staffing, monitor, quality, queue, replacement, shutdown,
# budget, Weibull shape, induced risk, autonomous, improvement.
order=[0,2,1,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19]
def run(study,level,T,seed):
 c=[1,800,250,85,120,.85,2,.85,0,2,0,1,24,0,72,math.inf,2.5,.03,0,0]
 idx=order[study]
 c[idx]=level/100 if idx in [5,7,11,17] else level
 if study in (4,10):c[0]=2
 pol,age,grease,load,inspect,restore,skill,stock,backup,staff,monitor,quality,queue,replacement,shutdown,budget,shape,risk,autonomy,upgrade=c
 life_scale=2500*quality*(85/load)**1.3*(1+.20*autonomy+.35*upgrade)*min(1.2,(250/grease)**.15)*(.8+.2*restore)
 rate=1.8*load/100*.985
 paid=T*(staff*1.15+.35*autonomy)
 direct=paid+4500*monitor+6000*backup+8500*replacement+4500*upgrade
 clock=outage=production=lost=0.
 nfail=npm=checks=stockout=0
 early=False
 state=seed
 def sample():
  nonlocal state
  state=(1664525*state+1013904223)%2**32
  return (state+.5)/2**32
 cycle=0
 while clock<T:
  cycle+=1
  U,detect,available,induced=[sample() for _ in range(4)]
  duration=life_scale*(1 if cycle>1 or replacement else .68)*(-math.log(U))**(1/shape)
  if early:duration=min(duration,12)
  planned_age=math.inf
  if pol==1:planned_age=age+queue
  elif pol==2:
   threshold=min(.99,(1-math.exp(-120/inspect))*(1.35 if monitor else .9)+.15)
   if detect<threshold:planned_age=max(1,duration-48+queue/4)
  if direct-paid>budget:planned_age=math.inf
  elapsed=min(T-clock,planned_age,duration)
  direct+=22*math.floor(elapsed/grease)
  if pol==2:
   visits=math.floor(elapsed/inspect);checks+=visits;direct+=visits*(8 if monitor else 30)
  production+=elapsed*rate;clock+=elapsed
  if clock>=T-1e-9:break
  preventive=planned_age<duration
  downtime=(4 if preventive else 18)*(2/skill)**.4+max(0,2/staff-1)*5+queue*(.04 if preventive else .12)
  if not preventive and available>stock:
   downtime+=36;stockout+=1;direct+=180
  if preventive:downtime+=max(0,72-shutdown)*.08+max(0,shutdown-72)*.025
  direct+=(450 if preventive else 2500)*(.65+.35*quality)*(.9+.1*restore)
  npm+=int(preventive);nfail+=int(not preventive)
  actual=min(downtime,T-clock);clock+=actual
  production+=actual*.88*backup*rate
  outage+=actual*(.12 if backup else 1)
  early=preventive and induced<risk+(1-restore)*.10
 lost=900*outage
 return dict(cost=direct+lost,direct=direct,loss=lost,failures=nfail,pm=npm,outage=outage,good=production,stockouts=stockout,checks=checks,availability=1-outage/T)

def close(a,b):np.testing.assert_allclose(a,b,rtol=2e-10,atol=1e-8)
comparisons=0
for d in raw:
 seed,T,p=d['seed'],d['horizon'],d['protocol']['id']
 ref=[]
 for row in d['rows']:
  actual=[]
  for j,x in enumerate(row['samples']):
   y=run(p,row['value'],T,(seed+(j+1)*0x9e3779b1)%2**32)
   for k,v in y.items():close(x[k],v);comparisons+=1
   actual.append(y)
   close(x['good'],T*x['availability']*1.8*(row['value'] if p==3 else 85)/100*.985)
  for k,v in row['metrics'].items():close(v,np.mean([z[k] for z in actual]))
  costs=np.array([z['cost'] for z in actual])
  if not ref:ref=costs.tolist()
  delta=costs-ref;mean=delta.mean();se=stats.sem(delta);half=stats.t.ppf(.975,len(delta)-1)*se
  close([row['delta'],row['se'],row['low'],row['high']],[mean,se,mean-half,mean+half])
 assert d['recommendation']['index']==np.argmin([r['metrics']['cost'] for r in d['rows']])
 # All factors must change some output at teaching horizon when their values differ.
 if T==8760:
  assert any(d['rows'][0]['metrics'][k]!=d['rows'][1]['metrics'][k] for k in d['rows'][0]['metrics']),p
print(f'PASS: 20 protocols, 2 horizons × 2 seeds × 3 arms × 12 replications; {comparisons} independent raw outcome comparisons, all summary and paired confidence intervals, selected recommendation, production/availability reconciliation.')
