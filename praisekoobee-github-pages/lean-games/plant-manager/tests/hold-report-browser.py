"""A multi-shift run interrupted by a required event retains report access."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE'),headless=True,args=['--no-sandbox','--disable-gpu'])
 page=b.new_page(viewport={'width':1280,'height':900})
 page.add_init_script('Math.random=()=>0.55')
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.environ['SIMULATOR_URL']+'?view=campaign&flat=1');page.locator('#source').wait_for(timeout=60000)
 page.select_option('#source','fresh');page.fill('#startMonth','2028-02');page.click('#begin')
 for i in range(35):
  if page.locator('#go').count():break
  if page.locator('.fiscal button[data-response="0"]').count():page.locator('.fiscal button[data-response="0"]').first.click()
  elif page.locator('#fyAck').count():page.click('#fyAck')
  elif page.locator('#reviewHandover').count():page.click('#reviewHandover')
  elif page.locator('#normal').count():page.click('#normal')
  else:
   active=int(page.locator('.fyPortfolio button[aria-pressed="true"]').get_attribute('data-mill'));page.locator(f'.fyPortfolio button[data-mill="{1-active}"]').click()
 assert page.locator('#go').count()
 page.select_option('#fyspan','week');page.select_option('#fyspeed','432000');page.click('#go')
 page.locator('#normal').wait_for(timeout=60000)
 assert page.locator('#fyClock').inner_text()=='2028-02-01 · 19:00'
 assert page.locator('dialog.unifiedCampaign #pause').count()==0
 page.locator('.fyQuickNav [data-jump="fyReview"]').click();assert page.locator('#fyReview').count()==1
 for scope in ['Selected date','Rolling week','Year to date','Fiscal quarter','Custom range','Month']:
  page.select_option('#lossScope',scope)
  assert page.locator('.fyPareto').count()==1
 page.select_option('#lossScope','Custom range');page.click('#applyDates')
 with page.expect_download() as dl:page.click('#downloadRange')
 assert dl.value.suggested_filename.endswith('.csv')
 assert not errors,errors
 print('PASS: required event pauses shared week at one closed shift; all six reporting scopes and custom CSV remain accessible',flush=True)
 b.close()
