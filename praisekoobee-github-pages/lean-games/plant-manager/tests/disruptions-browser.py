"""Real campaign UI: safety KPI classification, posted exposure, corporate comparison, targets and CSV."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--disable-gpu']);page=b.new_page(viewport={'width':1440,'height':980},accept_downloads=True);page.add_init_script('Math.random=()=>.99');errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.getenv('SIMULATOR_URL','http://127.0.0.1:8778/lean-games/plant-manager/')+'?view=campaign&flat=1');page.locator('#source').wait_for();page.select_option('#source','fresh');page.fill('#startMonth','2028-04');page.click('#begin');page.click('#fyWorkspaceToggle')
 def jump(id):page.locator('button[data-jump="'+id+'"]').first.click()
 def mill(i):page.locator(f'.fyPortfolio button[data-mill="{i}"]').click()
 def state():return page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))")
 def close(n):
  for _ in range(35):
   if page.locator('#go').count():break
   if page.locator('.fiscal button[data-response="0"]').count():page.locator('.fiscal button[data-response="0"]').first.click()
   elif page.locator('#fyAck').count():page.click('#fyAck')
   elif page.locator('#reviewHandover').count():page.click('#reviewHandover')
   elif page.locator('#normal').count():page.click('#normal')
   else:
    active=int(page.locator('.fyPortfolio button[aria-pressed="true"]').get_attribute('data-mill'));mill(1-active)
  assert page.locator('#go').count();page.select_option('#fyspeed','432000');page.click('#go');page.wait_for_function("(n)=>JSON.parse(localStorage.getItem('erw.campaign.v1')).index===n",arg=n,timeout=30000);mill(0);jump('fyDisruptions')

 jump('fyDisruptions');page.click('#fyToggleDisruptions')
 s=state()['mills'][0];assert s['disruptions']['enabled'] and s['disruptions']['orders'][0]['qty']==84
 assert s['mill']['orders'][-1]['id']==s['disruptions']['orders'][0]['id']
 assert 'Regional supplier interruption' in page.locator('#fyDisruptions').inner_text()
 assert page.locator('#fyToggleDisruptions').is_disabled()
 page.locator('button[data-disruption-mitigate]').first.click()
 assert state()['mills'][0]['disruptions']['pending']
 page.locator('button[data-disruption-cancel]').first.click()
 assert not state()['mills'][0]['disruptions']['pending']
 page.locator('button[data-disruption-mitigate]').first.click()
 close(1);r=state()['mills'][0]['history'][0];assert r['disruption']['fee']==2400 and r['trace']['status']=='Reconciled'
 close(2);assert state()['mills'][0]['history'][1]['disruption']['fee']==0
 close(3);close(4);close(5)
 assert len(state()['mills'][0]['history'][3]['disruption']['entries'])>=2
 if os.getenv('DISRUPTIONS_SCREENSHOT'):page.locator('#fyDisruptions .fyEnterpriseBlock').nth(1).screenshot(path=os.environ['DISRUPTIONS_SCREENSHOT'])
 with page.expect_download() as dl:page.click('#fyDisruptionsCSV')
 csv=dl.value.path().read_text();assert 'Seasonal order' in csv and 'Episode' in csv
 page.reload();page.locator('#fyClock').wait_for();jump('fyDisruptions');assert 'Corporate resilience' in page.locator('#fyDisruptions').inner_text()
 page.set_viewport_size({'width':390,'height':844});assert page.locator('#fyDisruptions').evaluate('(e)=>e.getBoundingClientRect().right<=window.innerWidth+1')
 assert not errors,errors
 print('PASS: scenario activation, real order, mitigation and cancellation, actual expense, overlapping episodes, export and mobile',flush=True);b.close()
