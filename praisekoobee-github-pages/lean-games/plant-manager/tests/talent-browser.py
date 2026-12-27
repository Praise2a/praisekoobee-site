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
  assert page.locator('#go').count();page.select_option('#fyspeed','432000');page.click('#go');page.wait_for_function("(n)=>JSON.parse(localStorage.getItem('erw.campaign.v1')).index===n",arg=n,timeout=30000);mill(0);jump('fyTalent')

 jump('fyWorkforce');page.click('#fyEnableWorkforce');jump('fyTalent')
 page.select_option('#fyTalentEmployee','N-D-14');page.select_option('#fyTalentObjective','cross');page.click('#fyTalentSetObjective')
 page.select_option('#fyTalentCourse','N-D-14|quality');page.click('#fyTalentTrain')
 assert state()['mills'][0]['talent']['training'][0]['status']=='Scheduled'
 jump('fyWorkforce');assert 'Training with mentor' in page.locator('#fyWorkforce').inner_text()
 close(1);assert state()['mills'][0]['talent']['training'][0]['status']=='Complete'
 assert state()['mills'][0]['history'][0]['labor']==9650
 assert 'Achieved' in page.locator('#fyTalent').inner_text(),(state()['mills'][0]['talent'],page.locator('#fyTalent').inner_text())
 close(2)
 jump('fyWorkforce');page.select_option('#fyAbsenceEmployee','N-D-08');page.click('#fyRecordAbsence')
 page.select_option('#fyReliefAssignment','N-D-14|quality');page.click('#fyAssignRelief')
 assert '13/13 posts covered' in page.locator('#fyWorkforce summary').inner_text()
 jump('fyTalent');page.select_option('#fyTalentLeadEmployee','N-D-14');page.locator('button[data-talent-scenario="1"]').click()
 assert state()['mills'][0]['talent']['leadership'][0]['pass']
 if os.getenv('TALENT_SCREENSHOT'):page.locator('#fyTalent .fyEnterpriseBlock').nth(2).screenshot(path=os.environ['TALENT_SCREENSHOT'])
 with page.expect_download() as dl:page.click('#fyTalentCSV')
 assert 'Qualification' in dl.value.path().read_text()
 page.reload();page.locator('#fyClock').wait_for();jump('fyTalent');assert 'Achieved' in page.locator('#fyTalent').inner_text(),(state()['mills'][0]['talent'],page.locator('#fyTalent').inner_text())
 page.set_viewport_size({'width':390,'height':844});assert page.locator('#fyTalent').evaluate('(e)=>e.getBoundingClientRect().right<=window.innerWidth+1')
 assert not errors,errors
 print('PASS: training, actual labor and qualification, vacancy relief, leadership objective, export, reload and mobile',flush=True);b.close()
