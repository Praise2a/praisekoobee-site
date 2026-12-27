"""Exercise actual component cards, maintenance decisions and both mills' saved history."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--disable-gpu'])
 page=b.new_page(viewport={'width':1440,'height':980})
 page.add_init_script('Math.random=()=>.99')
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.getenv('SIMULATOR_URL','http://127.0.0.1:8778/lean-games/plant-manager/')+'?view=campaign&flat=1')
 page.locator('#source').wait_for();page.select_option('#source','fresh');page.fill('#startMonth','2028-02');page.click('#begin')
 page.click('#fyWorkspaceToggle');page.locator('.fyQuickNav button[data-jump="fyScada"]').click()
 page.locator('button[data-scada-asset="welder"]').click()
 assert page.locator('.scadaComponent').count()==3
 page.locator('button[data-scada-asset="squeeze"]').click()
 assert page.locator('.scadaComponent').count()==1 and page.locator('[data-component="weld-squeeze"]').count()==1
 page.locator('button[data-scada-asset="finpass"]').click()
 assert page.locator('[data-component="form-finish"]').count()==1
 page.locator('button[data-scada-asset="welder"]').click()
 part=page.locator('[data-component="weld-inductor"]')
 assert 'Induction power module' in part.inner_text()
 assert '75.0%' in part.inner_text()
 if os.getenv('COMPONENT_SCREENSHOT'):
  page.locator('#scadaAsset').screenshot(path=os.environ['COMPONENT_SCREENSHOT'])
 part.locator('button[data-component-wo]').click()
 assert 'WO-00001' in part.inner_text()
 assert 'Targeted component service scheduled' in page.locator('#fyEnterprise').inner_text()
 state=page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))")
 assert state['mills'][0]['cmms']['orders'][0]['component']=='weld-inductor'
 assert 'cmms' not in state['mills'][1]
 page.locator('.fyQuickNav button[data-jump="fyEnterprise"]').click()
 assert 'Induction power module' in page.locator('#fyEnterprise').inner_text()
 for i in range(35):
  if page.locator('#go').count(): break
  if page.locator('.fiscal button[data-response="0"]').count():page.locator('.fiscal button[data-response="0"]').first.click()
  elif page.locator('#fyAck').count():page.click('#fyAck')
  elif page.locator('#reviewHandover').count():page.click('#reviewHandover')
  elif page.locator('#normal').count():page.click('#normal')
  else:
   active=int(page.locator('.fyPortfolio button[aria-pressed="true"]').get_attribute('data-mill'));page.locator(f'.fyPortfolio button[data-mill="{1-active}"]').click()
 assert page.locator('#go').count()
 page.select_option('#fyspeed','432000');page.click('#go')
 page.wait_for_function("JSON.parse(localStorage.getItem('erw.campaign.v1')).index===1",timeout=20000)
 state=page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))")
 north=state['mills'][0];south=state['mills'][1]
 assert north['cmms']['orders'][0]['status']=='Complete'
 assert north['history'][0]['workOrders'][0]['component']=='weld-inductor'
 assert north['history'][0]['workOrders'][0]['plannedId']=='WO-00001'
 assert north['history'][0]['componentCondition']['runStart']['weld-inductor']==5
 assert north['history'][0]['componentCondition']['runStart']['weld-cool']==75
 assert len(south['mill']['components'])==9
 page.reload();page.locator('#fyClock').wait_for();page.locator('.fyPortfolio button[data-mill="0"]').click()
 page.locator('.fyQuickNav button[data-jump="fyScada"]').click();page.locator('button[data-scada-asset="welder"]').click()
 assert 'Last:' in page.locator('[data-component="weld-inductor"]').inner_text()
 assert page.locator('.scadaComponent svg').count()==3
 if os.getenv('COMPONENT_HISTORY_SCREENSHOT'):
  page.locator('#scadaAsset').screenshot(path=os.environ['COMPONENT_HISTORY_SCREENSHOT'])
 page.set_viewport_size({'width':390,'height':850})
 assert page.locator('#scadaAsset').evaluate("(e)=>e.getBoundingClientRect().right<=window.innerWidth+1")
 assert not errors,errors
 print('PASS: actual component cards and targeted maintenance, CMMS completion, one-child reset, independent mills, saved component history, responsive SCADA',flush=True);b.close()
