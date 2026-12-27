"""Actual shared campaign: reserve coil/parts, delayed outbound, transit, receipt and provenance."""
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
  assert page.locator('#go').count();page.select_option('#fyspeed','432000');page.click('#go');page.wait_for_function("(n)=>JSON.parse(localStorage.getItem('erw.campaign.v1')).index===n",arg=n,timeout=30000);mill(0);jump('fyPhysical')
 for i in [0,1]:mill(i);jump('fySpares');page.click('#fyEnableSpares')
 mill(0);close(1);assert page.locator('#fyTransferCoil option').count()>0
 coil=page.locator('#fyTransferCoil option').first.get_attribute('value');part=page.locator('#fyTransferPart option').first.get_attribute('value');before=state()['mills'][0]['mill']['stock']
 jump('fyCareer');page.click('#fyEnableCareer');jump('fyPhysical');assert page.locator('#fyBookCoil').is_disabled();jump('fyCareer');page.click('#fyPauseCareer');jump('fyPhysical')
 page.select_option('#fyTransferCoil',coil);page.click('#fyBookCoil');page.select_option('#fyTransferPart',part);page.click('#fyBookParts');s=state();assert len(s['physical']['shipments'])==2;assert all(x['status']=='Booked' for x in s['physical']['shipments']);assert s['mills'][0]['mill']['stock']==before;assert page.locator('#fyTransferCoil option[value="'+coil+'"]').count()==0
 jump('fyTraceability');assert 'Reserved for transfer' in page.locator('#fyTraceability').inner_text();jump('fySpares');assert page.locator('#fyDisableSpares').is_disabled()
 jump('fyWorkforce');page.click('#fyEnableWorkforce');page.select_option('#fyAbsenceEmployee','N-N-13');page.click('#fyRecordAbsence');jump('fyPhysical');assert 'Deferred · Dispatch coverage unavailable' in page.locator('#fyPhysical').inner_text()
 if os.getenv('TRANSFER_BOOKED_SCREENSHOT'):page.locator('#fyPhysical').evaluate('(e)=>e.scrollIntoView({block:"start"})');page.screenshot(path=os.environ['TRANSFER_BOOKED_SCREENSHOT'])
 close(2);assert all(x['status']=='Booked' for x in state()['physical']['shipments']);close(3);s=state();assert all(x['status']=='In transit' for x in s['physical']['shipments']);assert s['mills'][0]['history'][2]['physical']['freight']==830;assert s['mills'][0]['history'][2]['trace']['transfersOut'][0]['coil']['id']==coil;assert 'In transit' in page.locator('#fyPhysical').inner_text()
 if os.getenv('TRANSFER_BOARD_SCREENSHOT'):page.locator('#fyPhysical .fyEnterpriseBlock').nth(2).screenshot(path=os.environ['TRANSFER_BOARD_SCREENSHOT'])
 mill(1);jump('fyWorkforce');page.click('#fyEnableWorkforce');page.select_option('#fyAbsenceEmployee','S-N-13');page.click('#fyRecordAbsence');jump('fyPhysical');assert 'Deferred · Receiving coverage unavailable' in page.locator('#fyPhysical').inner_text();close(4);assert all(x['status']=='In transit' for x in state()['physical']['shipments']);close(5);s=state();assert all(x['status']=='Received' for x in s['physical']['shipments']);r=s['mills'][1]['history'][4];assert r['trace']['transfersIn'][0]['coil']['id']==coil;assert r['parts']['transferIn'][0]['lot']==part;assert r['physical']['freight']==0
 if os.getenv('TRANSFER_RECEIVED_SCREENSHOT'):page.locator('#fyPhysical .fyEnterpriseBlock').last.screenshot(path=os.environ['TRANSFER_RECEIVED_SCREENSHOT'])
 with page.expect_download() as dl:page.click('#fyPhysicalCSV')
 csv=dl.value.path().read_text();assert coil in csv and part in csv and 'Received' in csv and 'Dispatch coverage unavailable' in csv
 mill(1);jump('fyTraceability');page.fill('#fyTraceSearch',coil);page.click('#fyTraceFind');assert 'Transfer receipt' in page.locator('#fyTraceability').inner_text()
 page.reload();page.locator('#fyClock').wait_for();jump('fyPhysical');assert 'Received' in page.locator('#fyPhysical').inner_text();page.set_viewport_size({'width':390,'height':844});assert page.locator('#fyPhysical').evaluate('(e)=>e.getBoundingClientRect().right<=window.innerWidth+1');assert page.locator('#fyPhysical .phyScroll').first.evaluate('(e)=>e.scrollWidth>e.clientWidth')
 assert not errors,errors;print('PASS: browser coil and spare booking, role gate, actual reservations, delayed dispatch, transit and delayed receipt, same IDs, CSV, reload, mobile',flush=True);b.close()
