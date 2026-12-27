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
  assert page.locator('#go').count();page.select_option('#fyspeed','432000');page.click('#go');page.wait_for_function("(n)=>JSON.parse(localStorage.getItem('erw.campaign.v1')).index===n",arg=n,timeout=30000);mill(0);jump('fyProcurement')

 jump('fyEnterprise');page.check('#fyManagedSupply')
 jump('fyProcurement');page.click('#fyProcurementToggle')
 page.select_option('#fyContractSupplier','2');page.select_option('#fyContractVolume','2400');page.select_option('#fyContractDuration','120');assert '$636/t' in page.locator('#fyContractQuote').inner_text();page.click('#fyContractApprove')
 s=state()['mills'][0];c=s['procurement']['contracts'][0];assert c['supplier']==2 and c['volume']==2400 and c['duration']==120 and c['unitPrice']==636
 jump('fyEnterprise');page.select_option('#fyPOSupplier','2');page.select_option('#fyPOQty','360')
 assert '$636/t' in page.locator('#fyPOCommercial').inner_text()
 page.click('#fyCreatePO');po=state()['mills'][0]['erp']['orders'][0]
 assert po['commercial']['unitPrice']==636 and po['commercial']['days']==45 and po['qty']==360
 jump('fyCredit');page.select_option('#fyCreditCustomer','15');page.select_option('#fyCreditSupplier','30');page.select_option('#fyCreditTax','25');page.click('#fyCreditPolicy')
 for n in range(1,8):close(n)
 s=state()['mills'][0];assert any(x['procurement']['consumption'] and any(y['contract']==c['id'] for y in x['procurement']['consumption']) for x in s['history'])
 assert any(v['account']=='Integrated steel producer' and v['due']-v['issued']==90 for v in s['credit']['invoices'])
 assert s['erp']['orders'][0]['status']=='Received'
 if os.getenv('PROCUREMENT_SCREENSHOT'):page.locator('#fyProcurement .fyEnterpriseBlock').nth(2).screenshot(path=os.environ['PROCUREMENT_SCREENSHOT'])
 with page.expect_download() as dl:page.click('#fyProcurementCSV')
 assert 'Integrated steel producer' in dl.value.path().read_text()
 page.reload();page.locator('#fyClock').wait_for();jump('fyProcurement');assert c['id'] in page.locator('#fyProcurement').inner_text()
 page.set_viewport_size({'width':390,'height':844});assert page.locator('#fyProcurement').evaluate('(e)=>e.getBoundingClientRect().right<=window.innerWidth+1')
 assert not errors,errors
 print('PASS: actual supplier selection, terms, volume, quoted PO, priced consumption, AP invoice, export, reload and mobile',flush=True);b.close()
