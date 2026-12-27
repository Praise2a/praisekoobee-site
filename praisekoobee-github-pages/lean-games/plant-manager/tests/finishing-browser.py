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
  assert page.locator('#go').count();page.select_option('#fyspeed','432000');page.click('#go');page.wait_for_function("(n)=>JSON.parse(localStorage.getItem('erw.campaign.v1')).index===n",arg=n,timeout=30000);mill(0);jump('fyFinishing')

 jump('fyFinishing');page.click('#fyFinishToggle')
 assert state()['mills'][0]['finishing']['enabled']
 page.select_option('#fyFinishExtra','coated');page.click('#fyFinishBook')
 assert state()['mills'][0]['finishing']['extra']=='coated'
 page.click('#fyFinishCancel');assert state()['mills'][0]['finishing']['extra'] is None
 page.select_option('#fyFinishExtra','coated');page.click('#fyFinishBook')
 jump('fyWorkforce');page.click('#fyEnableWorkforce');page.select_option('#fyAbsenceEmployee','N-D-08');page.click('#fyRecordAbsence')
 jump('fyFinishing');assert 'Inspection equipment or qualified crew restriction' in page.locator('#fyFinishing').inner_text()
 close(1);r=state()['mills'][0]['history'][0];assert r['finishing']['extraCost']==750 and r['finishing']['stages'][1]['processed']==0 and r['shipped']==0
 assert r['finishingCost']==r['finishing']['cost']
 close(2);r=state()['mills'][0]['history'][1];assert r['finishing']['extraCost']==0
 assert r['trace']['status']=='Reconciled'
 if os.getenv('FINISHING_SCREENSHOT'):page.locator('#fyFinishing .fyEnterpriseBlock').nth(1).screenshot(path=os.environ['FINISHING_SCREENSHOT'])
 with page.expect_download() as dl:page.click('#fyFinishCSV')
 assert 'Actual operation t' in dl.value.path().read_text()
 page.reload();page.locator('#fyClock').wait_for();jump('fyFinishing');assert 'managed' in page.locator('#fyFinishing summary').inner_text()
 page.set_viewport_size({'width':390,'height':844});assert page.locator('#fyFinishing').evaluate('(e)=>e.getBoundingClientRect().right<=window.innerWidth+1')
 assert not errors,errors
 print('PASS: actual stage controls, additional capacity, staffing restriction, posted expense, export, reload and mobile',flush=True);b.close()
