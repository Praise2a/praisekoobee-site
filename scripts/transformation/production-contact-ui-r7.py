"""Actual production contact UX; transport intercepted locally, never sends email."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json
ROOT=Path(__file__).resolve().parents[2];BASE='https://praisekoobee.com';rows=[]
with sync_playwright() as w:
 opt={'executable_path':str(ROOT.parent/'browser-bin/chromium'),'args':['--no-sandbox','--disable-dev-shm-usage','--disable-webgl']}
 if os.environ.get('HTTPS_PROXY'):opt['proxy']={'server':os.environ['HTTPS_PROXY']}
 b=w.chromium.launch(**opt)
 for width,theme in [(390,'light'),(1440,'dark')]:
  c=b.new_context(viewport={'width':width,'height':850},ignore_https_errors=True);p=c.new_page();calls=[];state={'success':False}
  def intercept(route):
   if route.request.method=='OPTIONS':
    route.fulfill(status=204,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type,Accept'});return
   d=route.request.post_data_json
   # Verify expected shape and public form configuration without retaining key.
   assert isinstance(d.get('access_key'),str) and d['access_key']
   calls.append({k:d.get(k) for k in ['name','email','org','area','detail','subject']})
   route.fulfill(status=200 if state['success'] else 400,json={'success':state['success']},headers={'Access-Control-Allow-Origin':'*'})
  c.route('https://api.web3forms.com/**',intercept)
  assert p.goto(BASE+'/contact/?theme='+theme+'&v=release7-verified',wait_until='domcontentloaded',timeout=45000).ok
  assert p.locator('a[href="mailto:brief@praisekoobee.com"]').count()>0
  p.locator('#enquireform button[type=submit]').click();p.locator('#enquiremsg').wait_for();assert 'email address' in p.locator('#enquiremsg').inner_text()
  assert len(calls)==0
  for sel,val in {'#eq-name':'Release QA','#eq-email':'qa@example.invalid','#eq-org':'','#eq-detail':'Release 7 QA test only — please disregard. This verifies the contact-form UI.'}.items():p.locator(sel).fill(val)
  p.locator('#eq-area').select_option(label='Maintenance and Reliability');p.locator('#enquireform button[type=submit]').click()
  p.wait_for_function("document.querySelector('#enquiremsg').textContent.includes('did not go through')")
  assert len(calls)==1 and p.locator('#eq-email').input_value()=='qa@example.invalid'
  state['success']=True;p.locator('#enquireform button[type=submit]').click();p.wait_for_function("document.querySelector('#enquiremsg').textContent.includes('Your message has been sent')")
  assert len(calls)==2 and p.locator('#eq-name').input_value()=='' and calls[1]['area']=='Maintenance and Reliability'
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  rows.append({'width':width,'theme':theme,'validation':'PASS','mock_failure_preserved':'PASS','mock_success_reset':'PASS','payload_area':'PASS','direct_mailto':'PASS','real_mail_sent':False});c.close();print(width,theme,'PASS (transport intercepted)',flush=True)
 b.close()
(ROOT/'docs/transformation-20261231/production-contact-ui-r7.json').write_text(json.dumps(rows,indent=2)+'\n')
