"""Test actual CMMS, managed spare stores, procurement and persisted costs."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--disable-gpu'])
 page=b.new_page(viewport={'width':1440,'height':980},accept_downloads=True);page.add_init_script('Math.random=()=>.99');errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.getenv('SIMULATOR_URL','http://127.0.0.1:8778/lean-games/plant-manager/')+'?view=campaign&flat=1');page.locator('#source').wait_for();page.select_option('#source','fresh');page.fill('#startMonth','2028-04');page.click('#begin');page.click('#fyWorkspaceToggle')
 def jump(id):page.locator('button[data-jump="'+id+'"]').first.click()
 def state():return page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))")
 def close(n):
  for _ in range(35):
   if page.locator('#go').count():break
   if page.locator('.fiscal button[data-response="0"]').count():page.locator('.fiscal button[data-response="0"]').first.click()
   elif page.locator('#fyAck').count():page.click('#fyAck')
   elif page.locator('#reviewHandover').count():page.click('#reviewHandover')
   elif page.locator('#normal').count():page.click('#normal')
   else:
    active=int(page.locator('.fyPortfolio button[aria-pressed="true"]').get_attribute('data-mill'));page.locator(f'.fyPortfolio button[data-mill="{1-active}"]').click()
  assert page.locator('#go').count();page.select_option('#fyspeed','432000');page.click('#go');page.wait_for_function("(n)=>JSON.parse(localStorage.getItem('erw.campaign.v1')).index===n",arg=n,timeout=30000);page.locator('.fyPortfolio button[data-mill="0"]').click();jump('fySpares')
 def plan():
  jump('fyEnterprise');page.select_option('#fyWOAsset','component:saw-blade');page.click('#fyCreateWO');jump('fySpares')
 jump('fySpares');page.click('#fyEnableSpares');assert 'MANAGED' in page.locator('#fySpares .spareHero').inner_text();assert len(state()['mills'][0]['parts']['lots'])==9
 plan();assert 'N-OPEN-SP-CS-02' in page.locator('#fySpares').inner_text();close(1);assert state()['mills'][0]['history'][0]['parts']['issues'][0]['part']=='saw-blade';assert state()['mills'][0]['history'][0]['maintenance']==2140
 plan();assert 'PM deferred; wear not reset' in page.locator('#fySpares').inner_text();assert 'Stockout' in page.locator('#fySpares').inner_text()
 if os.getenv('SPARES_HOLD_SCREENSHOT'):page.locator('#fySpares').evaluate('(e)=>e.scrollIntoView({block:"start"})');page.screenshot(path=os.environ['SPARES_HOLD_SCREENSHOT'])
 # Verify delegated restrictions through the actual quote screen.
 jump('fyCareer');page.click('#fyEnableCareer');jump('fySpares')
 def quote():page.select_option('#fySparePart','saw-blade');page.select_option('#fySpareSupplier','1');page.select_option('#fySpareQty','2');page.click('#fySpareQuote')
 quote();assert 'Exceeds delegated authority' in page.locator('#fySpareQuoteResult').inner_text();page.click('#fySparePO');assert not state()['mills'][0]['parts']['orders']
 jump('fyCareer');page.click('#fyPauseCareer');jump('fySpares');quote();assert '1 shift lead' in page.locator('#fySpareQuoteResult').inner_text();assert '$1,360' in page.locator('#fySpareQuoteResult').inner_text();page.click('#fySparePO');order=state()['mills'][0]['parts']['orders'][0];assert order['due']==2;assert page.locator('#fyDisableSpares').is_disabled()
 if os.getenv('SPARES_PO_SCREENSHOT'):page.locator('#fySpares .fyEnterpriseBlock').nth(2).screenshot(path=os.environ['SPARES_PO_SCREENSHOT'])
 close(2);assert state()['mills'][0]['cmms']['orders'][1]['status']=='Waiting for parts';assert state()['mills'][0]['history'][1]['parts']['deferred'][0]['missing']==['saw-blade'];assert order['id'] in page.locator('#fySpares').inner_text()
 close(3);g=state()['mills'][0];assert g['parts']['orders'][0]['status']=='Received';assert g['cmms']['orders'][1]['status']=='Complete';assert g['history'][2]['parts']['issues'][0]['lot']==order['id'];assert g['history'][2]['maintenance']==2520;assert g['history'][2]['parts']['closing']['saw-blade']==1
 if os.getenv('SPARES_RECEIPT_SCREENSHOT'):page.locator('#fySpares .fyEnterpriseBlock').last.screenshot(path=os.environ['SPARES_RECEIPT_SCREENSHOT'])
 with page.expect_download() as dl:page.click('#fySpareCSV')
 csv=dl.value.path().read_text();assert order['id'] in csv and 'Deferred PM' in csv and 'Receipt' in csv
 page.locator('.fyPortfolio button[data-mill="1"]').click();assert 'Enable managed spare parts' in page.locator('#fySpares').inner_text();page.locator('.fyPortfolio button[data-mill="0"]').click()
 page.reload();page.locator('#fyClock').wait_for();jump('fySpares');assert order['id'] in page.locator('#fySpares').inner_text();page.set_viewport_size({'width':390,'height':844});assert page.locator('#fySpares').evaluate('(e)=>e.getBoundingClientRect().right<=window.innerWidth+1');assert page.locator('#fySpares .spareScroll').first.evaluate('(e)=>e.scrollWidth>e.clientWidth')
 assert not errors,errors;print('PASS: component PM, actual stockout, role quote authority, priority PO, delayed PM and receipt, cost, CSV, plant isolation, responsive layout and reload',flush=True);b.close()
