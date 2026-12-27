"""Managed convoy appointments in the real shared-clock campaign."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--disable-gpu'])
 page=b.new_page(viewport={'width':1440,'height':980},accept_downloads=True)
 page.set_default_timeout(60000)
 page.add_init_script('Math.random=()=>.99')
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.environ['SIMULATOR_URL']+'?view=campaign&flat=1');page.locator('#source').wait_for();page.select_option('#source','fresh');page.fill('#startMonth','2028-04');page.click('#begin');page.click('#fyWorkspaceToggle')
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
  assert page.locator('#go').count();page.select_option('#fyspeed','432000');page.click('#go');page.wait_for_function("(n)=>JSON.parse(localStorage.getItem('erw.campaign.v1')).index===n",arg=n,timeout=60000);mill(0);jump('fyOutbound')
 jump('fyOutbound');page.click('#fyOutboundToggle')
 assert state()['mills'][0]['outbound']['enabled']
 page.select_option('#fyOutboundDock','1');page.click('#fyOutboundApply')
 assert state()['mills'][0]['outbound']['availableDocks']==1
 page.select_option('#fyOutboundOrder','101');page.select_option('#fyOutboundOffset','1');page.click('#fyOutboundBook')
 a=state()['mills'][0]['outbound']['appointments'][0];assert a['order']==101 and a['target']==1 and a['trailers']>1
 mill(1);jump('fyOutbound');assert 'outbound' not in state()['mills'][1]
 mill(0);jump('fyOutbound')
 close(1)
 r=state()['mills'][0]['history'][0];assert r['shipped']==0 and r['outbound']['fee']==0
 assert state()['mills'][0]['outbound']['appointments'][0]['status']=='Booked'
 page.reload();page.locator('#fyClock').wait_for();jump('fyOutbound');assert 'OUT-000001' in page.locator('#fyOutbound').inner_text()
 for n in range(2,8):
  close(n);a=state()['mills'][0]['outbound']['appointments'][0]
  if a['status']=='Dispatched':break
 assert a['status']=='Dispatched',a
 r=next(r for r in state()['mills'][0]['history'] if r['outbound']['fee']>0)
 assert r['outbound']['selected']==[101] and r['outbound']['fee']==a['fee'] and r['shipped']==a['qty']
 assert len([r for r in state()['mills'][0]['history'] if r['outbound']['fee']>0])==1
 assert all(d['used']<=d['hours']+.00001 for d in r['outbound']['capacity'])
 with page.expect_download() as dl:page.click('#fyOutboundCSV')
 csv=dl.value.path().read_text();assert 'OUT-000001' in csv and 'Dispatched' in csv
 page.set_viewport_size({'width':390,'height':844});assert page.locator('#fyOutbound').evaluate('(e)=>e.getBoundingClientRect().right<=window.innerWidth+1')
 if os.getenv('OUTBOUND_SCREENSHOT'):
  page.locator('#fyOutbound').screenshot(path=os.environ['OUTBOUND_SCREENSHOT'])
 assert not errors,errors
 print('PASS: dock control, future reservation, plant isolation, deferred and actual close, actual fee counted once, CSV, reload and responsive layout',flush=True)
 b.close()
