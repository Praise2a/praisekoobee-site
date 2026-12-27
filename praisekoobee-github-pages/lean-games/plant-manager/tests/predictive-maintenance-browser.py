"""Real campaign UI: condition policy, targeted parts-ready dispatch, actual PM and reliability records."""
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
  assert page.locator('#go').count();page.select_option('#fyspeed','432000');page.click('#go');page.wait_for_function("(n)=>JSON.parse(localStorage.getItem('erw.campaign.v1')).index===n",arg=n,timeout=30000);mill(0);jump('fyPredictive')


 jump('fySpares');page.click('#fyEnableSpares');jump('fyPredictive')
 assert 'MONITORING ONLY' in page.locator('#fyPredictive').inner_text()
 page.check('#fyPredictEnabled');page.select_option('#fyPredictThreshold','65');page.select_option('#fyPredictHorizon','2');page.click('#fySavePredictive')
 s=state();assert s['mills'][0]['predictive']['enabled'];assert not s['mills'][1].get('predictive');assert len(s['mills'][0]['cmms']['orders'])==3
 assert 'CONDITION POLICY ACTIVE' in page.locator('#fyPredictive').inner_text()
 assert 'Selected PM' in page.locator('#fyPredictive').inner_text()
 assert 'Qualified crew and required parts ready' in page.locator('#fyPredictive').inner_text()
 if os.getenv('PREDICT_BOARD_SCREENSHOT'):
  page.set_viewport_size({'width':1440,'height':1400});page.locator('#fyPredictive .fyEnterpriseBlock').nth(2).screenshot(path=os.environ['PREDICT_BOARD_SCREENSHOT']);page.set_viewport_size({'width':1440,'height':980})
 close(1)
 s=state();r=s['mills'][0]['history'][0];assert r['predictive']['selected'];assert r['predictive']['completed']==[r['predictive']['selected']];assert r['workOrders'][0]['plannedId']==r['predictive']['selected'];assert r['workOrders'][0]['component'];assert r['parts']['issues'][0]['part']==r['workOrders'][0]['component']
 assert s['mills'][0]['cmms']['orders'][0]['status']=='Complete'
 close(2);s=state();assert len(s['mills'][0]['history'])==2;assert s['mills'][0]['history'][1]['predictive']['completed'];assert 'due jobs on time' in page.locator('#fyPredictive .fyEnterpriseBlock').last.inner_text();assert s['mills'][0]['cmms']['orders'][0]['completed']==0
 assert 'Combined company' in page.locator('#fyPredictive .fyEnterpriseBlock').last.inner_text()
 if os.getenv('PREDICT_CONDITION_SCREENSHOT'):
  page.set_viewport_size({'width':1440,'height':1400});page.locator('#fyPredictive .fyEnterpriseBlock').nth(1).screenshot(path=os.environ['PREDICT_CONDITION_SCREENSHOT']);page.set_viewport_size({'width':1440,'height':980})
 if os.getenv('PREDICT_KPI_SCREENSHOT'):
  page.set_viewport_size({'width':1440,'height':1400});page.locator('#fyPredictive .fyEnterpriseBlock').last.screenshot(path=os.environ['PREDICT_KPI_SCREENSHOT']);page.set_viewport_size({'width':1440,'height':980})
 with page.expect_download() as dl:page.click('#fyConditionCSV')
 evidence=dl.value.path().read_text();assert 'weld-cool' in evidence and 'Work order' in evidence and 'Predictive condition monitor' in evidence
 with page.expect_download() as dl:page.click('#fyReliabilityCSV')
 csv=dl.value.path().read_text();assert 'Combined company' in csv and 'PM compliance %' in csv and 'Cash before financing' in csv
 page.reload();page.locator('#fyClock').wait_for();jump('fyPredictive');assert 'CONDITION POLICY ACTIVE' in page.locator('#fyPredictive').inner_text()
 page.set_viewport_size({'width':390,'height':844});assert page.locator('#fyPredictive').evaluate('(e)=>e.getBoundingClientRect().right<=window.innerWidth+1');assert page.locator('#fyPredictive .predictTable').first.evaluate('(e)=>e.scrollWidth>e.clientWidth')
 assert not errors,errors
 print('PASS: actual condition policy, queue and managed parts issue, two posted targeted PMs, reliability scorecard, CSV, mobile and reload',flush=True);b.close()
