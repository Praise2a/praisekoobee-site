from playwright.sync_api import sync_playwright
import os,sys
browser=os.environ.get('BROWSER','/usr/bin/chromium')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=browser,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
 errors=[]
 for width,height in [(1440,900),(390,844)]:
  page=b.new_page(viewport={'width':width,'height':height}); page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(sys.argv[1],wait_until='domcontentloaded');page.wait_for_selector('nav button')
  def go(tab):
   page.locator(f'nav button[data-v="{tab}"]').click(timeout=5000)
   page.wait_for_function("document.querySelector('#title').textContent==="+repr(tab))
  def click(action):page.locator(f'[data-a="{action}"]').first.click(timeout=5000)
  go('Production')
  assert page.get_by_text('Production orders and finished inventory').is_visible()
  page.locator('#entOpHours').fill('16');page.locator('#entPlanHours').fill('8');click('entCalendar')
  page.locator('#entCustomer').fill('Test order');page.locator('#entTonnes').fill('10');click('entCreateOrder');assert page.get_by_text('Test order',exact=False).count()
  page.uncheck('#interrupt');page.select_option('#span','24');page.click('#advance')
  page.wait_for_function("document.querySelector('#clock').textContent.endsWith('H24')",timeout=30000)
  assert '240' in page.locator('#page').inner_text()
  page.locator('#entAutoDispatch').check();click('entAutoDispatch')
  go('Finance')
  page.locator('#entExpense').fill('120');click('entExpense');assert '$120' in page.locator('#page').inner_text()
  click('entInvestment');assert 'Equivalent annual cost' in page.locator('#page').inner_text()
  go('Stores')
  page.locator('#entScan').fill('RW-002');click('entScanSKU')
  page.locator('#entBin').fill('WH-B02');click('entRelocate');assert 'WH-B02' in page.locator('#page').inner_text()
  go('Purchasing');click('entRFQ');assert 'RFQ 1' in page.locator('#page').inner_text();click('entAward');assert 'Awarded' in page.locator('#page').inner_text()
  go('Workforce');click('entSupportHire');assert 'Planner 5' in page.locator('#page').inner_text()
  page.locator('#entDevelopment').fill('Improve inspection planning');click('entDevelopment');assert page.get_by_text('Improve inspection planning',exact=True).count()
  go('Shift meeting');assert 'Procurement' in page.locator('#page').inner_text()
  page.locator('#entAction').fill('Review open orders');click('entMeetingAction');assert page.get_by_text('Review open orders',exact=True).count()
  page.reload(wait_until='domcontentloaded');page.wait_for_selector('nav button');go('Shift meeting');assert page.get_by_text('Review open orders',exact=True).count()
  # Scroll containers contain wide tables; only app layout should remain viewport-sized.
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+3'),width
  print(f'{width}x{height}: production calendar, order, dispatch, finance, stores, RFQ, workforce, meetings and saved state passed')
  page.close()
 assert not errors,errors
 b.close()
