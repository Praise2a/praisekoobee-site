from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(ignore_https_errors=True)
 p.on('pageerror',lambda e: print('ERR',str(e)[:160],flush=True))
 p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8079/')
 p.wait_for_selector('.tracks:not([inert]) ~ #analysisArea[aria-busy="false"]:not([inert]) #steps button:not([disabled])',timeout=8000)
 print(p.locator('#method option').count(),flush=True)
 from scipy.stats import nct,norm
 import numpy as np
 a=p.evaluate("""async()=>{const w=await import('./workshop.js?v=checks56');const a=w.lessonsPlus.find(l=>l.key==='variablesPlan');const rows=Papa.parse(await(await fetch(a.file[0])).text(),{skipEmptyLines:true}).data.slice(1);return w.workshop(a,rows,a.file[1],a.cols,2500).tables}""")
 assert a[0][2][0][4:6]==[104,'3.55750']
 for known,unknown in zip(a[0][2],a[2][2]):
  A,B=norm.isf(np.array(known[:2])/1e6)
  c,d=norm.isf([.05,.1]);k=(c*B+d*A)/(c+d)
  n=np.ceil((1+k*k/2)*((c+d)/(A-B))**2)
  assert unknown[1]==n
  np.testing.assert_allclose(unknown[3:5],nct.sf(np.sqrt(n)*k,n-1,np.sqrt(n)*np.array([A,B])),atol=1e-7)
 print(a[2][2][0])
