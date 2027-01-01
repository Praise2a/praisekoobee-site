from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(ignore_https_errors=True)
 p.on('pageerror',lambda e: print('ERR',str(e)[:160],flush=True))
 p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8079/')
 p.wait_for_selector('.tracks:not([inert]) ~ #analysisArea[aria-busy="false"]:not([inert]) #steps button:not([disabled])',timeout=8000)
 print(p.locator('#method option').count(),flush=True)
 import numpy as np
 from statsmodels.duration.hazard_regression import PHReg
 from scipy.optimize import minimize_scalar
 t=p.evaluate("""async()=>{const w=await import('./workshop.js?v=checks56');return Promise.all(w.lessonsPlus.slice(126,133).map(async a=>{const rows=Papa.parse(await(await fetch(a.file[0])).text(),{skipEmptyLines:true}).data.slice(1);return w.workshop(a,rows,a.file[1],a.cols,a.param?.[1]).tables}))}""")
 v=np.loadtxt('Pipe-Life.csv',delimiter=',',skiprows=1)
 fit=PHReg(v[:,0],v[:,3,None],status=v[:,1],ties='efron').fit()
 np.testing.assert_allclose(t[-1][1][2][0][:2],[fit.params[0],fit.bse[0]],rtol=1e-6)
 assert t[5][0][2][0][-1]=='998.906'
 intervals=np.loadtxt('Pipe-Intervals.csv',delimiter=',',skiprows=1)
 def loss(m):
  return -sum(np.log(np.exp(-a/m) if b<0 else np.exp(-a/m)/m if b==a else np.exp(-a/m)-np.exp(-b/m)) for a,b in intervals)
 np.testing.assert_allclose(t[0][1][2][0][0],minimize_scalar(loss,bounds=(1,1e5),method='bounded').x,rtol=1e-5)
 print('Interval MLE, Weibull plan, Cox Efron coefficient and SE passed',fit.params,fit.bse)
