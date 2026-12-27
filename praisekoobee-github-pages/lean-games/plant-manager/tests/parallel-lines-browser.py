"""Actual shared-campaign line commissioning, independent settings, reporting, reload/mobile."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE'),headless=True,args=['--no-sandbox','--disable-gpu'])
 page=b.new_page(viewport={'width':1360,'height':960},accept_downloads=True);page.add_init_script('Math.random=()=>0.49');page.set_default_timeout(60000)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.environ['SIMULATOR_URL']+'?view=campaign&flat=1');page.locator('#source').wait_for();page.select_option('#source','fresh');page.fill('#startMonth','2028-01');page.click('#begin')
 def jump():page.locator('.fyQuickNav [data-jump="fyParallel"]').click()
 def state():return page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))")
 def shift(index):
  for i in range(35):
   if page.locator('dialog.unifiedCampaign #go').count():break
   if page.locator('dialog.unifiedCampaign button[data-response="0"]').count():page.locator('dialog.unifiedCampaign button[data-response="0"]').first.click()
   elif page.locator('dialog.unifiedCampaign #fyAck').count():page.locator('dialog.unifiedCampaign #fyAck').click()
   elif page.locator('dialog.unifiedCampaign #reviewHandover').count():page.locator('dialog.unifiedCampaign #reviewHandover').click()
   elif page.locator('dialog.unifiedCampaign #normal').count():page.locator('dialog.unifiedCampaign #normal').click()
   else:
    active=int(page.locator('.fyPortfolio button[aria-pressed="true"]').get_attribute('data-mill'));page.locator(f'.fyPortfolio button[data-mill="{1-active}"]').click()
  page.select_option('#fyspeed','432000');page.locator('dialog.unifiedCampaign #go').click()
  page.wait_for_function("(i)=>JSON.parse(localStorage.getItem('erw.campaign.v1')).index===i",arg=index)
 jump();page.locator('[data-line-request="B"]').click();assert state()['mills'][0]['mill']['parallel']['lines'][0]['pending']
 shift(1);page.locator('.fyPortfolio button[data-mill="0"]').click();jump();assert state()['mills'][0]['mill']['parallel']['lines'][0]['installed']
 page.check('#parallelActiveB');page.select_option('#parallelPaceB','1');page.fill('#parallelAllocationB','120');page.locator('[data-line-save="B"]').click()
 assert state()['mills'][0]['mill']['parallel']['lines'][0]['active']
 page.locator('[data-line-request="C"]').click()
 page.locator('.fyQuickNav [data-jump="fyOperations"]').click();page.check('#fySecond')
 shift(2);page.locator('.fyPortfolio button[data-mill="0"]').click();jump();s=state();r=s['mills'][0]['history'][-1]
 assert r['parallel']['lines'][0]['gross']>0 and r['parallel']['primary']['gross']>0 and r['parallel']['combined']['hours']==24
 assert s['mills'][0]['rows'][-1]['staffedHours']==24
 assert s['mills'][1]['mill'].get('parallel') is None
 page.check('#parallelActiveC');page.fill('#parallelAllocationC','70');page.locator('[data-line-save="C"]').click()
 assert state()['mills'][0]['mill']['parallel']['lines'][1]['active']
 if os.getenv('PARALLEL_SCREENSHOT'):
  page.locator('#fyParallel').scroll_into_view_if_needed();page.screenshot(path=os.environ['PARALLEL_SCREENSHOT'])
 with page.expect_download() as d:page.click('#parallelCSV')
 assert d.value.suggested_filename.endswith('manufacturing-lines.csv')
 page.reload();page.locator('#fyClock').wait_for();page.locator('.fyPortfolio button[data-mill="0"]').click();jump();assert state()['mills'][0]['mill']['parallel']['lines'][1]['active']
 page.set_viewport_size({'width':390,'height':844});assert page.locator('#fyParallel').evaluate('(e)=>e.scrollWidth<=e.clientWidth+2')
 assert not errors,errors
 print('PASS: commissioning, actual simultaneous rolling, independent plans, unique plant records, export, reload and mobile',flush=True)
 b.close()
