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
 from scipy.stats import f
 rows=list(csv.reader(open('Pipe-Dimensions.csv')))[1:]
 data=p.evaluate("""async r=>{const w=await import('./workshop.js?v=checks56');return w.lessonsPlus.slice(119,122).map(a=>w.workshop(a,r,['OD','Wall','Sample'],a.cols,10).tables)}""",rows)
 pairs=np.array(rows,float)[:,:2].reshape(-1,5,2)
 cov=np.array([np.cov(v.T) for v in pairs])
 inv=np.linalg.inv(cov.mean(axis=0))
 d=pairs.mean(axis=1)-pairs.mean(axis=(0,1))
 z=np.zeros(2);expected=[]
 for i,v in enumerate(d):
  z=.8*z+.2*v
  expected.append([5*v@inv@v,np.linalg.det(cov[i]),45*z@inv@z/(1-.8**(2*(i+1)))])
 for i,t in enumerate(data):
  np.testing.assert_allclose([v[-1] for v in t[-1][2]],np.array(expected)[:,i],rtol=1e-8)
  print(t[2][2])
 np.testing.assert_allclose(data[0][1][2][0][-1],192/99*f.isf(.00134989803156746,2,99),rtol=1e-6)
