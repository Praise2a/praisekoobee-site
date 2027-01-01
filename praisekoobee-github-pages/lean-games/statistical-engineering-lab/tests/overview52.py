from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(ignore_https_errors=True)
 p.on('pageerror',lambda e: print('ERR',str(e)[:160],flush=True))
 p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8079/')
 p.wait_for_selector('.tracks:not([inert]) ~ #analysisArea[aria-busy="false"]:not([inert]) #steps button:not([disabled])',timeout=8000)
 print(p.locator('#method option').count(),flush=True)
 import numpy as np,csv
 from scipy.optimize import minimize
 from scipy.stats import lognorm,weibull_min
 p.set_default_timeout(5000)
 p.select_option('#method','176')
 rows=list(csv.reader(open('Pipe-Winding.csv')))[1:]
 data=np.array(rows,float)
 for name,dist in [('Lognormal',lognorm),('Weibull',weibull_min),('Exponential',None)]:
  p.select_option('#lifeModel',name)
  assert 'Hazard Function' in p.inner_text('#plot')
  assert 'NaN' not in p.locator('#plot').inner_html()
  out=p.evaluate("""async r=>{const w=await import('./workshop.js?v=checks56');const a=w.lessonsPlus.find(l=>l.key==='overview');return w.workshop(a,r,a.file[1],a.cols,0,[],95,document.querySelector('#lifeModel').value).tables[0][2]}""",rows)
  for i,fit in enumerate(out):
   x=data[:,2*i];e=data[:,2*i+1].astype(bool)
   if dist:
    def loss(par):
     m=dist(np.exp(par[0]),scale=np.exp(par[1]))
     return -m.logpdf(x[e]).sum()-m.logsf(x[~e]).sum()
    result=minimize(loss,[0,np.log(x.mean())],method='Nelder-Mead',options={'xatol':1e-9,'fatol':1e-9})
    assert result.success
    a,b=result.x
    ref=[b,np.exp(a)] if name=='Lognormal' else np.exp([a,b])
   else:ref=[1,x.sum()/e.sum()]
   np.testing.assert_allclose(fit[1:3],ref,rtol=1e-5)
 print('All six fits verified')
