"""Actual campaign: role gate, funding quotes, postings, repayment and statements."""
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
  assert page.locator('#go').count();page.select_option('#fyspeed','432000');page.click('#go');page.wait_for_function("(n)=>JSON.parse(localStorage.getItem('erw.campaign.v1')).index===n",arg=n,timeout=30000);mill(0);jump('fyTreasury')
 jump('fyTreasury');page.click('#fyEnableTreasury');assert 'FINANCING ACTIVE' in page.locator('#fyTreasury').inner_text();jump('fyCareer');page.click('#fyEnableCareer');jump('fyTreasury');assert page.locator('#fyQueueFunding').is_disabled();jump('fyCareer');page.click('#fyPauseCareer');jump('fyTreasury')
 def fund(type,amount,product=1):
  page.select_option('#fyFundingType',type);page.fill('#fyFundingAmount',str(amount));page.select_option('#fyLoanProduct',str(product));page.click('#fyFundingQuote');assert 'Within delegated authority' in page.locator('#fyFundingQuoteResult').inner_text();page.click('#fyQueueFunding')
 fund('Loan',100000);fund('Equity',50000);s=state();assert len(s['mills'][0]['treasury']['pending'])==2;assert s['mills'][0]['treasury']['cash']==0;assert not s['mills'][0]['treasury']['loans'];assert '$150,000.00' in page.locator('#fyTreasury').inner_text()
 if os.getenv('TREASURY_PLAN_SCREENSHOT'):page.locator('#fyTreasury .fyEnterpriseBlock').nth(2).screenshot(path=os.environ['TREASURY_PLAN_SCREENSHOT'])
 close(1);s=state();r=s['mills'][0]['history'][0];assert r['financing']['draw']==100000 and r['financing']['equity']==50000 and r['financing']['interestExpense']==11.64;assert s['mills'][0]['treasury']['loans'][0]['balance']==100000;assert 'treasury' not in s['mills'][1]
 if os.getenv('TREASURY_LOAN_SCREENSHOT'):page.locator('#fyTreasury .fyEnterpriseBlock').nth(3).screenshot(path=os.environ['TREASURY_LOAN_SCREENSHOT'])
 fund('Equity',250000);page.select_option('#fyRepayLoan',s['mills'][0]['treasury']['loans'][0]['id']);page.fill('#fyRepayAmount','25000');page.click('#fyQueueRepayment');close(2);s=state();r=s['mills'][0]['history'][1];assert r['financing']['principalPaid']==25000;assert s['mills'][0]['treasury']['loans'][0]['balance']==75000;assert s['mills'][0]['treasury']['equity']==300000
 with page.expect_download() as dl:page.click('#fyTreasuryCSV')
 csv=dl.value.path().read_text();assert 'Voluntary principal repayment' in csv and 'Interest accrued' in csv and 'Equity contribution' in csv
 jump('fyFinance');assert 'Loan principal outstanding' in page.locator('#fyFinance').inner_text();assert 'Profit before tax' in page.locator('#fyFinance').inner_text();assert 'Interest payable' in page.locator('#fyFinance').inner_text();assert '$75,000' in page.locator('#fyFinance').inner_text();assert '$300,000' in page.locator('#fyFinance').inner_text()
 if os.getenv('TREASURY_STATEMENT_SCREENSHOT'):page.locator('#fyFinance .fyStatements').screenshot(path=os.environ['TREASURY_STATEMENT_SCREENSHOT'])
 with page.expect_download() as dl:page.click('#fyFinanceExport')
 csv=dl.value.path().read_text();assert 'Loan proceeds' in csv and 'Principal repayment' in csv and 'interestPayable' in csv
 mill(1);jump('fyTreasury');assert 'Enable modeled treasury' in page.locator('#fyTreasury').inner_text();mill(0);page.reload();page.locator('#fyClock').wait_for();jump('fyTreasury');assert '$75,000.00' in page.locator('#fyTreasury').inner_text();page.set_viewport_size({'width':390,'height':844});assert page.locator('#fyTreasury').evaluate('(e)=>e.getBoundingClientRect().right<=window.innerWidth+1');assert page.locator('#fyTreasury .treasuryScroll').first.evaluate('(e)=>e.scrollWidth>e.clientWidth')
 assert not errors,errors;print('PASS: treasury role gate, actual loan/equity, accrued interest, funded repayment, statements and CSV, plant isolation, mobile reload',flush=True);b.close()
