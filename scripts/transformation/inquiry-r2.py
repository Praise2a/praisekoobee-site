"""Contact workflow tests using a mock HTTP provider, never sending an actual email."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from playwright.sync_api import sync_playwright
import threading,json,csv
ROOT=Path(__file__).resolve().parents[2]; PUBLIC=ROOT/'praisekoobee-github-pages'
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(PUBLIC)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)
areas=['Strategy Planning','Strategy Deployment','Strategy Execution','Operational Performance','Continuous Improvement','Performance Measurement','Maintenance and Reliability','Training and Capability Development','General Enquiry']
legacy=['Leadership Opportunities','Advisory Services','Strategy and Operational Excellence','The Koobee Method','Learning and Professional Development','Speaking and Collaboration']
routes=['/','/advisory/','/contact/']
widths=[320,375,390,430,768,1024,1366,1440,1920]
results=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(ROOT.parent/'browser-bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
 for theme in ('dark','light'):
  for width in widths:
   ctx=b.new_context(viewport={'width':width,'height':850})
   ctx.add_init_script(f"localStorage.setItem('pk-theme','{theme}')")
   # All submissions are intercepted. Do not call the real provider or any email service.
   captured=[]; mode=['success']
   def mock(route):
    data=route.request.post_data_json;captured.append({k:data.get(k) for k in ('name','email','org','area','detail','subject','from_name')})
    route.fulfill(status=200 if mode[0]=='success' else 422,json={'success':mode[0]=='success'},headers={'Access-Control-Allow-Origin':'*'})
   ctx.route('https://api.web3forms.com/submit',mock)
   page=ctx.new_page()
   for url in routes:
    captured.clear();mode[0]='success'
    page.goto(base+url+'?area=strategy-deployment',wait_until='domcontentloaded')
    field=page.locator('#eq-area');page.wait_for_function("document.getElementById('eq-area').value==='Strategy Deployment'")
    opts=field.locator('option').evaluate_all('(o)=>o.map(x=>x.value)')
    assert all(x in opts for x in areas+legacy),(url,opts)
    assert not page.locator('#eq-org').get_attribute('required')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(url,width,theme)
    if width in (390,1440):
     # Exact form validation and payload, then simulated failure preserves entered details.
     page.locator('#eq-email').fill('bad');page.locator('#enquireform button[type=submit]').click()
     assert not captured
     page.locator('#eq-email').fill('qa@example.invalid');page.locator('#eq-detail').fill('This is a local automated form test; never transmit it.')
     page.locator('#enquireform button[type=submit]').click();assert not captured
     page.locator('#eq-name').fill('Local QA');field.select_option('Maintenance and Reliability')
     mode[0]='failure';page.locator('#enquireform button[type=submit]').click()
     page.wait_for_function("document.getElementById('enquiremsg').textContent.includes('did not go through')")
     assert len(captured)==1 and captured[0]['area']=='Maintenance and Reliability'
     assert captured[0]['subject']=='Website enquiry' and captured[0]['from_name']=='praisekoobee.com'
     assert captured[0]['name']=='Local QA' and captured[0]['email']=='qa@example.invalid'
     assert 'local automated form test' in page.locator('#eq-detail').input_value()
     mode[0]='success';page.locator('#enquireform button[type=submit]').click()
     page.wait_for_function("document.getElementById('enquiremsg').textContent.includes('has been sent')")
     assert len(captured)==2 and page.locator('#eq-detail').input_value()==''
     if url=='/advisory/':
      links=page.locator('a[data-inquiry-area][href*="#enquire"]')
      assert links.count()>=3
      for link in links.all():
       if not link.is_visible(): continue
       v=link.get_attribute('data-inquiry-area')
       link.click();assert field.input_value()==v,(v,field.input_value())
    results.append([theme,width,url,'PASS',len(captured),'mock, no external send'])
   ctx.close()
   print(theme,width,'PASS',flush=True)
 b.close()
with (ROOT/'docs/transformation-20261231/inquiry-r2.csv').open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['theme','width','route','status','mock-submit-attempts','transport']);w.writerows(results)
print(len(results),'inquiry presentation/selection checks including mocked sends; no real delivery')
