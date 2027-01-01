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
 p.set_default_timeout(16000)
 p.click('#fieldOpen')
 p.select_option('#family','DOE')
 count=p.locator('#designType option').count()
 assert count==15
 for i in range(count):
  p.locator('#designType').select_option(index=i)
  p.fill('#replicates','3')
  p.click('#generate')
  h=p.locator('#designResults').inner_html()
  assert 'NaN' not in h and 'Infinity' not in h
  if 'Response map' in h:
   p.evaluate("document.querySelector('#designResults details:last-child button').click()")
   assert 'Composite desirability' in p.locator('#designResults').inner_html()
  if i==0:
   a=np.array(p.evaluate("""()=>[...document.querySelectorAll('#designTable tbody tr')].map(r=>[...r.querySelectorAll('td')].map(t=>+(t.querySelector('input')?.value||t.textContent)))"""))
   x=a[:,3:6];y=a[:,-1]
   X=np.c_[np.ones(len(x)),x,x[:,0]*x[:,1],x[:,0]*x[:,2],x[:,1]*x[:,2]]
   coef,rss,*_=np.linalg.lstsq(X,y,rcond=None)
   se=np.sqrt(np.linalg.inv(X.T@X).diagonal()*rss[0]/(len(x)-7))
   data=p.evaluate("""()=>[...document.querySelector('#designResults').querySelectorAll('table')].find(t=>t.textContent.includes('SE Coef')).querySelectorAll('tbody tr').length""")
   assert data==7
   fit=p.evaluate("""()=>[...[...document.querySelector('#designResults').querySelectorAll('table')].find(t=>t.textContent.includes('SE Coef')).querySelectorAll('tbody tr')].map(r=>[+r.cells[1].textContent,+r.cells[2].textContent])""")
   np.testing.assert_allclose(fit,np.c_[coef,se],atol=.000051)
 print(count,'designs passed')
