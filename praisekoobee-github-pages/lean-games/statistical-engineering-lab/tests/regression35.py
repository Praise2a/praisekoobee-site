from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(ignore_https_errors=True)
 p.on('pageerror',lambda e: print('ERR',str(e)[:160],flush=True))
 p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8079/')
 p.wait_for_selector('.tracks:not([inert]) ~ #analysisArea[aria-busy="false"]:not([inert]) #steps button:not([disabled])',timeout=8000)
 print(p.locator('#method option').count(),flush=True)
 import csv,numpy as np,statsmodels.api as sm
 from statsmodels.miscmodels.ordinal_model import OrderedModel
 from scipy.optimize import curve_fit
 rows=list(csv.reader(open('Pipe-Cure.csv')))[1:]
 t=p.evaluate("""async r=>{const w=await import('./workshop.js?v=checks56');return w.lessonsPlus.slice(115,119).map(a=>w.workshop(a,r,['X','Y','Pull','Grade','Defect','Wall'],a.cols,a.param?.[1]).tables)}""",rows)
 r=np.array(rows)
 x,y,z,h=[r[:,i].astype(float) for i in (0,1,2,5)]
 def compare(a,b):
  print(a,b)
  assert np.allclose(a,b,atol=.00006)
 compare([float(v[1]) for v in t[0][2][2]],sm.OLS(z,sm.add_constant(np.c_[x,h])).fit().params)
 compare([float(v[1]) for v in t[1][2][2]],curve_fit(lambda x,a,b:a*(1-np.exp(-b*x)),x,y,p0=[65,.3])[0])
 order=np.unique(r[:,3],return_inverse=True)[1]
 fit=OrderedModel(order,x[:,None],distr='logit').fit(method='bfgs',disp=False,gtol=1e-7).params
 compare([float(v[1]) for v in t[2][1][2]],[fit[1],fit[1]+np.exp(fit[2]),-fit[0]])
 fit=sm.MNLogit(np.unique(r[:,4],return_inverse=True)[1],sm.add_constant(x)).fit(disp=False)
 compare([float(v[1]) for v in t[3][1][2] if v[1]],fit.params.T.flatten())
