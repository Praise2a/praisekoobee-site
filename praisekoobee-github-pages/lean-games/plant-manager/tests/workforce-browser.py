"""Verify roster, actual shift plans, saved attendance and role limits in the real UI."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--disable-gpu'])
 page=b.new_page(viewport={'width':1440,'height':980});page.add_init_script('Math.random=()=>.99')
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.getenv('SIMULATOR_URL','http://127.0.0.1:8778/lean-games/plant-manager/')+'?view=campaign&flat=1')
 page.locator('#source').wait_for();page.select_option('#source','fresh');page.fill('#startMonth','2028-04');page.click('#begin')
 page.click('#fyWorkspaceToggle');page.locator('button[data-jump="fyWorkforce"]').first.click()
 page.click('#fyEnableWorkforce');assert '13/13 posts covered' in page.locator('#fyWorkforce summary').inner_text()
 assert page.locator('#fyWorkforce .workforceBlock table').first.locator('tbody tr').count()==15
 def absence(id,count=1):
  page.select_option('#fyAbsenceEmployee',id);page.select_option('#fyAbsenceCount',str(count));page.click('#fyRecordAbsence')
 absence('N-D-01',2);absence('N-D-02')
 assert '11/13 posts covered' in page.locator('#fyWorkforce summary').inner_text()
 assert 'Simulated rolling hold' in page.locator('#fyWorkforce').inner_text()
 assert '0.0 prime t' in page.locator('#fyWorkforce').inner_text()
 page.locator('.fyQuickNav button[data-jump="fyScada"]').click();assert 'Workforce coverage hold' in page.locator('#scadaAlarms').inner_text()
 page.locator('button[data-jump="fyWorkforce"]').first.click()
 if os.getenv('WORKFORCE_GAP_SCREENSHOT'):
  page.locator('#fyWorkforce').evaluate('(e)=>e.scrollIntoView({block:"start"})');page.screenshot(path=os.environ['WORKFORCE_GAP_SCREENSHOT'])
 page.select_option('#fyReliefAssignment','N-D-14|production');page.click('#fyAssignRelief');assert '12/13 posts covered' in page.locator('#fyWorkforce summary').inner_text()
 # In graded entry-level career mode, the discretionary paid relief action is not available.
 page.locator('.fyQuickNav button[data-jump="fyCareer"]').click();page.click('#fyEnableCareer')
 page.locator('button[data-jump="fyWorkforce"]').first.click();assert page.locator('#fyBookRelief').is_disabled()
 page.locator('.fyQuickNav button[data-jump="fyCareer"]').click();page.click('#fyPauseCareer')
 page.locator('button[data-jump="fyWorkforce"]').first.click();page.select_option('#fyPaidRelief','production');page.click('#fyBookRelief')
 assert '13/13 posts covered' in page.locator('#fyWorkforce summary').inner_text()
 assert '$1,250' in page.locator('#fyWorkforce .workforceKPIs').inner_text()
 assert '$10,250 labor' in page.locator('#fyWorkforce').inner_text()
 assert 'Amara T. · Production' in page.locator('.fyBrief').inner_text()
 if os.getenv('WORKFORCE_SCREENSHOT'):
  page.locator('#fyWorkforce').evaluate('(e)=>e.scrollIntoView({block:"start"})');page.screenshot(path=os.environ['WORKFORCE_SCREENSHOT'])
 if os.getenv('WORKFORCE_ROSTER_SCREENSHOT'):
  page.locator('#fyWorkforce .workforceBlock').nth(1).screenshot(path=os.environ['WORKFORCE_ROSTER_SCREENSHOT'])
 state=page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))")
 assert state['mills'][0]['workforce']['external'][0]['role']=='production'
 assert 'workforce' not in state['mills'][1]
 page.locator('.fyPortfolio button[data-mill="1"]').click();assert 'Enable managed workforce' in page.locator('#fyWorkforce').inner_text()
 page.locator('.fyPortfolio button[data-mill="0"]').click();assert '13/13 posts covered' in page.locator('#fyWorkforce summary').inner_text()
 for target in [1,2]:
  for _ in range(35):
   if page.locator('#go').count():break
   if page.locator('.fiscal button[data-response="0"]').count():page.locator('.fiscal button[data-response="0"]').first.click()
   elif page.locator('#fyAck').count():page.click('#fyAck')
   elif page.locator('#reviewHandover').count():page.click('#reviewHandover')
   elif page.locator('#normal').count():page.click('#normal')
   else:
    active=int(page.locator('.fyPortfolio button[aria-pressed="true"]').get_attribute('data-mill'));page.locator(f'.fyPortfolio button[data-mill="{1-active}"]').click()
  assert page.locator('#go').count()
  page.select_option('#fyspeed','432000');page.click('#go')
  page.wait_for_function("(n)=>JSON.parse(localStorage.getItem('erw.campaign.v1')).index===n",arg=target,timeout=30000)
  page.locator('.fyPortfolio button[data-mill="0"]').click();page.locator('button[data-jump="fyWorkforce"]').first.click()
  if target==1:
   assert 'NIGHT' in page.locator('#fyWorkforce .workforceHero').inner_text()
   assert 'N-N-01' in page.locator('#fyWorkforce').inner_text()
   state=page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))")
   assert state['mills'][0]['history'][0]['workforce']['premium']==1250
   assert state['mills'][0]['rows'][0]['labor']==10250
   assert state['mills'][0]['history'][0]['trace']['status']=='Reconciled'
   assert state['mills'][0]['workforce']['external']==[]
 assert '12/13 posts covered' in page.locator('#fyWorkforce summary').inner_text()
 assert 'N-D-01' in page.locator('#fyWorkforce').inner_text()
 with page.expect_download() as dl:page.click('#fyWorkforceCSV')
 csv=dl.value.path().read_text();assert 'N-D-01' in csv and 'Sick leave' in csv and '1250' in csv
 page.reload();page.locator('#fyClock').wait_for();page.locator('button[data-jump="fyWorkforce"]').first.click()
 assert '12/13 posts covered' in page.locator('#fyWorkforce summary').inner_text()
 page.set_viewport_size({'width':390,'height':840});assert page.locator('#fyWorkforce').evaluate("(e)=>e.getBoundingClientRect().right<=window.innerWidth+1")
 assert not errors,errors
 print('PASS: named day/night crews, internal relief, role spending limits, real shift labor, covered/uncovered operations, CSV, reload and mobile layout',flush=True)
 b.close()
