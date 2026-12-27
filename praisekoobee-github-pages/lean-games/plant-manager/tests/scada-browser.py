"""Exercise the SCADA view and actual campaign controls with a separate browser profile."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--disable-gpu'])
 page=b.new_page(viewport={'width':1280,'height':930});page.add_init_script('let x=171; Math.random=()=>{x=x*16807%2147483647;return x/2147483647}')
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(os.getenv('SIMULATOR_URL','http://127.0.0.1:8775/lean-games/plant-manager/')+'?view=campaign&flat=1');page.locator('#source').wait_for(timeout=20000)
 page.select_option('#source','fresh');page.fill('#startMonth','2028-02');page.click('#begin');page.click('#fyWorkspaceToggle');assert page.locator('dialog.fiscal').evaluate('(el)=>el.clientWidth>=innerWidth-20');page.locator('.fyQuickNav button[data-jump="fyScada"]').click();page.locator('#scadaFlow button').first.wait_for(timeout=20000);assert page.locator('#scadaFlow button').count()==19
 page.locator('button[data-scada-asset="forming"]').click();assert 'Forming stands' in page.locator('#scadaAsset').inner_text()
 if page.locator('#scadaAlarms button[data-ackalarm]').count():page.locator('#scadaAlarms button[data-ackalarm]').first.click();assert 'Acknowledged' in page.locator('#scadaAlarms').inner_text()
 page.check('#fyLineHold');assert 'HOLD' in page.locator('#scadaAndon').inner_text();page.check('#fyDispatchHold');assert 'Dispatch held' in page.locator('#scadaAlarms').inner_text()
 state=page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))");assert state['mills'][0]['scadaHold'] and state['mills'][0]['manualQualityHold'] and not state['mills'][1].get('scadaHold')
 page.locator('#fyScada').evaluate('(el)=>el.scrollIntoView({block:"start"})');page.screenshot(path=os.getenv('SCADA_SCREENSHOT','/tmp/scada-preview.png'),timeout=30000)
 for i in range(35):
  if page.locator('#go').count(): break
  if page.locator('.fiscal button[data-response="0"]').count():page.locator('.fiscal button[data-response="0"]').first.click()
  elif page.locator('#fyAck').count():page.click('#fyAck')
  elif page.locator('#reviewHandover').count():page.click('#reviewHandover')
  elif page.locator('#normal').count():page.click('#normal')
  else:
   active=int(page.locator('.fyPortfolio button[aria-pressed="true"]').get_attribute('data-mill'));page.locator(f'.fyPortfolio button[data-mill="{1-active}"]').click()
 assert page.locator('#go').count()
 page.select_option('#fyspeed','432000');page.click('#go');page.wait_for_function("JSON.parse(localStorage.getItem('erw.campaign.v1')).index===1",timeout=20000)
 state=page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))");assert state['mills'][0]['rows'][0]['tons']==0 and state['mills'][1]['rows'][0]['tons']>0;assert all(m['index']==1 for m in state['mills']);assert state['mills'][0]['history'][0]['scada']['alarms'];assert not errors,errors
 print('PASS: 19 equipment tags, asset switching, active alarm acknowledgement, line/dispatch holds, linked shift throughput and history',flush=True);b.close()
