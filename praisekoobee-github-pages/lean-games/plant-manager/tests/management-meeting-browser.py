"""Actual management meeting and weather UI with recorded shift results."""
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
  assert page.locator('#go').count();page.select_option('#fyspeed','432000');page.click('#go');page.wait_for_function("(n)=>JSON.parse(localStorage.getItem('erw.campaign.v1')).index===n",arg=n,timeout=30000);mill(0);jump('fyMeeting')


 jump('fyMeeting');assert 'shift briefing' in page.locator('#fyMeeting').inner_text();page.click('#fyRecordMeeting');assert state()['mills'][0]['meetings'][0]['index']==0;assert page.locator('#fyRecordMeeting').is_disabled()
 page.check('#fyWeatherOps');assert state()['mills'][0]['weatherOps']['enabled'];assert state()['mills'][1].get('weatherOps') is None
 page.locator('#fyMeeting .meetingReviewCards button[data-jump="fyProductionFlow"]').click();assert page.locator('#fyProductionFlow').evaluate('(e)=>e.open')
 jump('fyMeeting');close(1);s=state();assert s['mills'][0]['meetings'][0]['actual'];assert s['mills'][0]['history'][0]['meeting']['actual']['good']==s['mills'][0]['history'][0]['good'];assert s['mills'][0]['history'][0]['weatherOps']['version']==1
 with page.expect_download() as dl:page.click('#fyMeetingCSV')
 csv=dl.value.path().read_text();assert 'Weather operation' in csv and 'Meeting' in csv
 page.reload();page.locator('#fyClock').wait_for();jump('fyMeeting');assert 'Posted' in page.locator('#fyMeeting').inner_text()
 page.set_viewport_size({'width':390,'height':844});assert page.locator('#fyMeeting').evaluate('(e)=>e.getBoundingClientRect().right<=window.innerWidth+1')
 assert not errors,errors;print('PASS: actual meeting record, role navigation, modeled weather option, posted actual result, export and mobile/save',flush=True);b.close()
