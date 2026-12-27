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
  assert page.locator('#go').count();page.select_option('#fyspeed','432000');page.click('#go');page.wait_for_function("(n)=>JSON.parse(localStorage.getItem('erw.campaign.v1')).index===n",arg=n,timeout=30000);mill(0);jump('fyStudies')

 jump('fyQuality');page.click('#fyEnableQuality')
 close(1)
 g=state()['mills'][0]
 sku=next(x['sku'] for x in g['history'][0]['qaInspection']['samples'] if x.get('values'))
 page.select_option('#fyMSAProduct',str(sku));page.select_option('#fyMSAMetric','wall');page.click('#fyScheduleMSA')
 assert state()['mills'][0]['studies']['msa']['status']=='Scheduled'
 close(2)
 g=state()['mills'][0];r=g['studies']['msa']['result']
 assert len(r['rows'])==r['parts']*4 and g['history'][-1]['studies']['fee']==250
 with page.expect_download() as dl:page.click('#fyMSAWorksheet')
 assert 'Reference' in dl.value.path().read_text()
 if os.getenv('MSA_SCREENSHOT'):page.locator('#fyStudies .fyEnterpriseBlock').nth(1).screenshot(path=os.environ['MSA_SCREENSHOT'])
 page.click('#fyGaugeCalibrate')
 assert state()['mills'][0]['studies']['calibrate']
 options=page.locator('#fyDOEProduct option').all()
 value=next((x.get_attribute('value') for x in options if x.get_attribute('value')!=''),None)
 assert value is not None
 page.select_option('#fyDOEProduct',value);page.click('#fyStartDOE')
 assert state()['mills'][0]['studies']['doe']['status']=='Running'
 close(3)
 with page.expect_download() as dl:page.click('#fyStudiesCSV')
 assert 'Repeated gauge' in dl.value.path().read_text()
 page.reload();page.locator('#fyClock').wait_for();jump('fyStudies')
 assert state()['mills'][0]['studies']['msa']['result']['parts']==r['parts']
 page.set_viewport_size({'width':390,'height':844})
 assert page.locator('#fyStudies').evaluate('(e)=>e.getBoundingClientRect().right<=window.innerWidth+1')
 assert not errors,errors
 print('PASS: actual QA gauge study, repeated measurements, calibration, DOE, CSV, reload and mobile',flush=True);b.close()
