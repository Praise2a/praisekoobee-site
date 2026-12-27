"""Actual trade finance UI: term selection, dispatch invoices, consignment payables and reconciled statements."""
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
  assert page.locator('#go').count();page.select_option('#fyspeed','432000');page.click('#go');page.wait_for_function("(n)=>JSON.parse(localStorage.getItem('erw.campaign.v1')).index===n",arg=n,timeout=30000);mill(0);jump('fyCredit')


 jump('fyCredit');assert 'STANDARD ACCOUNTING' in page.locator('#fyCredit').inner_text()
 page.select_option('#fyCreditCustomer','15');page.select_option('#fyCreditSupplier','30');page.select_option('#fyCreditTax','25');page.click('#fyCreditPolicy')
 s=state();assert s['mills'][0]['credit']['enabled'];assert s['mills'][0]['credit']['customerDays']==15;assert not s['mills'][1].get('credit')
 assert 'MANAGED CREDIT ACTIVE' in page.locator('#fyCredit').inner_text()
 for n in range(1,5):close(n)
 s=state();m=s['mills'][0];assert all(r['credit']['version']==1 for r in m['history']);assert any(r['credit']['arAccrued']>0 for r in m['history']);assert any(r['credit']['apAccrued']>0 for r in m['history'])
 assert sum(i['balance'] for i in m['credit']['invoices'] if i['type']=='AR')>0
 assert sum(i['balance'] for i in m['credit']['invoices'] if i['type']=='AP')>0
 assert all(i['due']-i['issued']==30 for i in m['credit']['invoices'] if i['type']=='AR')
 assert all(i['due']-i['issued']==60 for i in m['credit']['invoices'] if i['type']=='AP')
 assert all(r['credit']['apPaid']==0 and r['credit']['receipts']==0 for r in m['history'])
 if os.getenv('CREDIT_AGING_SCREENSHOT'):
  page.set_viewport_size({'width':1440,'height':1400})
  page.locator('#fyCredit .fyEnterpriseBlock').nth(0).screenshot(path=os.environ['CREDIT_AGING_SCREENSHOT'])
  page.locator('#fyCredit .fyEnterpriseBlock').nth(1).screenshot(path=os.environ['CREDIT_TABLE_SCREENSHOT'])
  page.locator('#fyCredit .fyEnterpriseBlock').nth(3).screenshot(path=os.environ['CREDIT_REGISTER_SCREENSHOT'])
  page.set_viewport_size({'width':1440,'height':980})
 with page.expect_download() as dl:page.click('#fyCreditCSV')
 csv=dl.value.path().read_text();assert 'Invoice issued' in csv and 'Dispatched order #' in csv and 'Steel consignment account' in csv
 jump('fyFinance');assert 'Trade accounts payable' in page.locator('#fyFinance').inner_text();assert 'Modeled income tax payable' in page.locator('#fyFinance').inner_text();assert 'Cost of poor quality' in page.locator('#fyFinance').inner_text();assert page.locator('#fyFinance .fyReconciliation').get_by_text('Cash reconciliation difference',exact=True).locator('..').inner_text().endswith('$0');assert page.locator('#fyFinance .fyReconciliation').get_by_text('Balance sheet difference',exact=True).locator('..').inner_text().endswith('$0')
 if os.getenv('CREDIT_FINANCE_SCREENSHOT'):
  page.set_viewport_size({'width':1440,'height':1400});page.locator('#fyFinance .fyStatements').screenshot(path=os.environ['CREDIT_FINANCE_SCREENSHOT']);page.set_viewport_size({'width':1440,'height':980})
 page.reload();page.locator('#fyClock').wait_for();jump('fyCredit');assert 'MANAGED CREDIT ACTIVE' in page.locator('#fyCredit').inner_text();assert state()['mills'][0]['credit']['customerDays']==15
 page.set_viewport_size({'width':390,'height':844});assert page.locator('#fyCredit').evaluate('(e)=>e.getBoundingClientRect().right<=window.innerWidth+1');assert page.locator('#fyCredit .creditTable').first.evaluate('(e)=>e.scrollWidth>e.clientWidth')
 assert not errors,errors
 print('PASS: actual UI terms, AR/AP invoices, aging, statements, zero reconciliations, CSV, reload and mobile',flush=True);b.close()
