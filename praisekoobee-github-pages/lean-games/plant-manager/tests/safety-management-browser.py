"""Real campaign UI: a reported observation, response, corrective spend, training and verified release."""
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
  assert page.locator('#go').count();page.select_option('#fyspeed','432000');page.click('#go');page.wait_for_function("(n)=>JSON.parse(localStorage.getItem('erw.campaign.v1')).index===n",arg=n,timeout=30000);mill(0);jump('fyHSE')
 jump('fyHSE');page.click('#fyEnableHSE');page.select_option('#fyHSEType','guard');page.click('#fyReportHSE');s=state();id=s['mills'][0]['hse']['cases'][0]['id'];assert s['mills'][0]['hse']['cases'][0]['status']=='Reported';assert 'Rolling hold' in page.locator('#fyHSE').inner_text();jump('fyScada');assert 'Managed safety restriction' in page.locator('#scadaAlarms').inner_text();jump('fyHSE')
 if os.getenv('HSE_HOLD_SCREENSHOT'):page.locator('#fyHSE').evaluate('(e)=>e.scrollIntoView({block:"start"})');page.screenshot(path=os.environ['HSE_HOLD_SCREENSHOT'])
 page.locator('button[data-hseanswer="'+id+'|0"]').click();assert 'not accepted' in page.locator('#fyHSE').inner_text();page.locator('button[data-hseanswer="'+id+'|1"]').click();page.locator('button[data-hseassign="'+id+'"]').click();assert state()['mills'][0]['hse']['cases'][0]['status']=='Action scheduled';assert '$800' in page.locator('#fyHSE .fyTraceKpis').inner_text();close(1);s=state();assert s['mills'][0]['hse']['cases'][0]['status']=='Awaiting verification';assert s['mills'][0]['history'][0]['good']==0;assert s['mills'][0]['history'][0]['hse']['actionSpend']==800;assert s['mills'][0]['history'][0]['safetyManagementHours']>0;assert 'hse' not in s['mills'][1]
 assert page.locator('button[data-hseverify="'+id+'|1"]').is_disabled();page.locator('button[data-hsetrain="equipment|1"]').click();assert not page.locator('button[data-hseverify="'+id+'|1"]').is_disabled()
 if os.getenv('HSE_VERIFY_SCREENSHOT'):page.locator('#fyHSE .fyEnterpriseBlock').nth(2).screenshot(path=os.environ['HSE_VERIFY_SCREENSHOT'])
 page.locator('button[data-hseverify="'+id+'|1"]').click();assert state()['mills'][0]['hse']['cases'][0]['status']=='Monitoring';assert 'No managed hold' in page.locator('#fyHSE .fyTraceKpis').inner_text();assert page.locator('button[data-hsereview="'+id+'"]').is_disabled();close(2);assert state()['mills'][0]['history'][1]['good']>0;close(3);page.locator('button[data-hsereview="'+id+'"]').click();assert state()['mills'][0]['hse']['cases'][0]['status']=='Closed';assert 'No repeat recorded' in page.locator('#fyHSE').inner_text()
 if os.getenv('HSE_CLOSED_SCREENSHOT'):page.locator('#fyHSE .fyEnterpriseBlock').last.screenshot(path=os.environ['HSE_CLOSED_SCREENSHOT'])
 with page.expect_download() as dl:page.click('#fyHSECSV')
 csv=dl.value.path().read_text();assert 'Corrective action completed' in csv and 'Training exercise passed' in csv and id in csv
 mill(1);jump('fyHSE');assert 'Enable managed safety' in page.locator('#fyHSE').inner_text();mill(0);page.reload();page.locator('#fyClock').wait_for();jump('fyHSE');assert 'No repeat recorded' in page.locator('#fyHSE').inner_text();page.set_viewport_size({'width':390,'height':844});assert page.locator('#fyHSE').evaluate('(e)=>e.getBoundingClientRect().right<=window.innerWidth+1');assert page.locator('#fyHSE .hseScroll').first.evaluate('(e)=>e.scrollWidth>e.clientWidth')
 assert not errors,errors;print('PASS: actual safety observation, investigation, cost and line restriction, named crew training, independent simulated verification, effectiveness and CSV, reload/mobile',flush=True);b.close()
