"""Exercise managed purchasing and maintenance in the unified campaign."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--disable-gpu'])
 page=b.new_page(viewport={'width':1280,'height':960});page.add_init_script('let x=171; Math.random=()=>{x=x*16807%2147483647;return x/2147483647}')
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.getenv('SIMULATOR_URL','http://127.0.0.1:8778/lean-games/plant-manager/')+'?view=campaign&flat=1');page.locator('#source').wait_for();page.select_option('#source','fresh');page.fill('#startMonth','2028-02');page.click('#begin')
 page.locator('.fyQuickNav button[data-jump="fyEnterprise"]').click();page.check('#fyManagedSupply');page.select_option('#fyPOSupplier','0');page.select_option('#fyPOQty','240');page.click('#fyCreatePO');assert 'PO-00001' in page.locator('#fyEnterprise').inner_text()
 page.select_option('#fyWOAsset','1');page.select_option('#fyWODue','0');page.select_option('#fyWOTech','1');page.click('#fyCreateWO');assert 'WO-00001' in page.locator('#fyEnterprise').inner_text()
 state=page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))");assert state['mills'][0]['erp']['orders'][0]['due']==1;assert state['mills'][0]['cmms']['orders'][0]['asset']==1;assert not state['mills'][1].get('erp')
 if os.getenv('ENTERPRISE_SCREENSHOT'):page.locator('#fyEnterprise').evaluate('(e)=>e.scrollIntoView({block:"start"})');page.screenshot(path=os.environ['ENTERPRISE_SCREENSHOT'])
 for target in [1,2]:
  for i in range(35):
   if page.locator('#go').count(): break
   if page.locator('.fiscal button[data-response="0"]').count():page.locator('.fiscal button[data-response="0"]').first.click()
   elif page.locator('#fyAck').count():page.click('#fyAck')
   elif page.locator('#reviewHandover').count():page.click('#reviewHandover')
   elif page.locator('#normal').count():page.click('#normal')
   else:
    active=int(page.locator('.fyPortfolio button[aria-pressed="true"]').get_attribute('data-mill'));page.locator(f'.fyPortfolio button[data-mill="{1-active}"]').click()
  assert page.locator('#go').count()
  page.select_option('#fyspeed','432000');page.click('#go');page.wait_for_function("(target)=>JSON.parse(localStorage.getItem('erw.campaign.v1')).index===target",arg=target,timeout=20000)
 state=page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))");g=state['mills'][0];assert g['cmms']['orders'][0]['status']=='Complete';assert g['history'][0]['received']==0;assert g['erp']['orders'][0]['status'] in ['Received','Delayed'];assert all(m['index']==2 for m in state['mills']);assert not errors,errors
 print('PASS: purchase controls, lead-time dates, isolated maintenance schedule, model receipts and work order history, synchronized shifts',flush=True);b.close()
