"""Check actual shared-shift finance statements and plant-scoped budgets."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--disable-gpu'])
 page=b.new_page(viewport={'width':1380,'height':980});page.add_init_script('let x=171; Math.random=()=>{x=x*16807%2147483647;return x/2147483647}')
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(os.getenv('SIMULATOR_URL','http://127.0.0.1:8778/lean-games/plant-manager/')+'?view=campaign&flat=1');page.locator('#source').wait_for();page.select_option('#source','fresh');page.fill('#startMonth','2028-02');page.click('#begin')
 page.locator('.fyQuickNav button[data-jump="fyFinance"]').click();page.select_option('#fyFinancePeriod','2028-02');page.select_option('#fyFinanceScope','0')
 page.locator('[data-finbudget="maintenance"]').fill('25000');page.locator('[data-finbudget="operations"]').fill('250000');page.click('#fySaveBudget');assert 'Monthly departmental budget saved.' in page.locator('#fyFinance').inner_text()
 state=page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))");assert state['mills'][0]['financeBudgets']['2028-02']['maintenance']==25000;assert not state['mills'][1].get('financeBudgets')
 page.select_option('#fyFinanceScope','1');page.locator('[data-finbudget="maintenance"]').fill('35000');page.click('#fySaveBudget');page.select_option('#fyFinanceScope','corporate');assert '$60,000' in page.locator('#fyFinance').inner_text()
 for target in [1,2]:
  for i in range(35):
   if page.locator('#go').count():break
   if page.locator('.fiscal button[data-response="0"]').count():page.locator('.fiscal button[data-response="0"]').first.click()
   elif page.locator('#fyAck').count():page.click('#fyAck')
   elif page.locator('#reviewHandover').count():page.click('#reviewHandover')
   elif page.locator('#normal').count():page.click('#normal')
   else:
    active=int(page.locator('.fyPortfolio button[aria-pressed="true"]').get_attribute('data-mill'));page.locator(f'.fyPortfolio button[data-mill="{1-active}"]').click()
  assert page.locator('#go').count()
  page.select_option('#fyspeed','432000');page.click('#go');page.wait_for_function("(target)=>JSON.parse(localStorage.getItem('erw.campaign.v1')).index===target",arg=target,timeout=20000)
 page.locator('.fyQuickNav button[data-jump="fyFinance"]').click();fin=page.locator('#fyFinance');assert '4 closed plant-shifts' in fin.inner_text();assert 'Balance sheet' in fin.inner_text();assert 'Profit-to-cash reconciliation' in fin.inner_text()
 assert '$0' in fin.locator('.fyStatementRow').filter(has_text='Cash reconciliation difference').inner_text()
 with page.expect_download() as dl: page.click('#fyFinanceExport')
 assert dl.value.suggested_filename=='ERW-corporate-2028-02-statements.csv'
 if os.getenv('FINANCE_SCREENSHOT'):page.click('#fyWorkspaceToggle');page.locator('#fyFinance').evaluate('(e)=>e.scrollIntoView({block:"start"})');page.screenshot(path=os.environ['FINANCE_SCREENSHOT'])
 assert not errors,errors;print('PASS: corporate and plant statements, shared closed shifts, plant budget scope, consolidated budget and reconciled cash',flush=True);b.close()
