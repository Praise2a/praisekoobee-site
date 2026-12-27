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
  assert page.locator('#go').count();page.select_option('#fyspeed','432000');page.click('#go');page.wait_for_function("(n)=>JSON.parse(localStorage.getItem('erw.campaign.v1')).index===n",arg=n,timeout=30000);mill(0);jump('fyInterlocks')

 jump('fyInterlocks');page.click('#fyInterlockToggle')
 page.evaluate('Math.random=()=>.78');close(1)
 assert state()['mills'][0]['mill']['event']==7
 page.evaluate('Math.random=()=>.99');close(2)
 s=state()['mills'][0];assert s['interlocks']['trips'][0]['type']=='power'
 assert 'HELD' in page.locator('#fyInterlocks .studyCards').inner_text()
 jump('fyScada');assert 'Latched simulated rolling interlock' in page.locator('#scadaAlarms').inner_text()
 jump('fyInterlocks');page.locator('button[data-trip-ack]').first.click()
 assert 'HELD' in page.locator('#fyInterlocks .studyCards').inner_text()
 page.locator('button[data-trip-verify]').first.click()
 assert 'Verified release' in page.locator('#fyInterlocks').inner_text()
 if os.getenv('INTERLOCK_SCREENSHOT'):page.locator('#fyInterlocks .fyEnterpriseBlock').nth(2).screenshot(path=os.environ['INTERLOCK_SCREENSHOT'])
 close(3);s=state()['mills'][0];assert s['history'][-1]['interlocks']['fee']==150 and s['interlocks']['trips'][0]['status']=='Verified release'
 with page.expect_download() as dl:page.click('#fyInterlockCSV')
 assert 'Recorded utility interruption' in dl.value.path().read_text()
 page.reload();page.locator('#fyClock').wait_for();jump('fyInterlocks');assert 'Verified release' in page.locator('#fyInterlocks').inner_text()
 page.set_viewport_size({'width':390,'height':844});assert page.locator('#fyInterlocks').evaluate('(e)=>e.getBoundingClientRect().right<=window.innerWidth+1')
 assert not errors,errors
 print('PASS: actual power interruption, SCADA latched alarm, acknowledgement, scheduled recovery fee, export, reload and mobile',flush=True);b.close()
