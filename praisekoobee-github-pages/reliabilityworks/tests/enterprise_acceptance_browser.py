from playwright.sync_api import sync_playwright
import sys,os
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('BROWSER','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 errors=[]
 for width,height in [(1440,900),(390,844)]:
  p=b.new_page(viewport={'width':width,'height':height});p.set_default_timeout(12000)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(sys.argv[1]);p.wait_for_selector('nav button')
  def go(tab):p.locator('nav button[data-v="'+tab+'"]').click()
  def click(action,n=0):p.locator('[data-a="'+action+'"]').nth(n).click()
  go('Production');assert p.get_by_text('Finite production control · line-by-line scheduling',exact=True).count()
  p.check('#entPlanEnabled');click('entAdvancedPlanRules')
  p.locator('#entSlotTarget').fill('5');click('entAdvancedBookSlot');assert 'Booked' in p.locator('#page').inner_text()
  p.uncheck('#interrupt');p.select_option('#span','8');p.click('#advance');p.wait_for_function("document.querySelector('#clock').textContent.includes('H8')")
  assert 'Fulfilled' in p.locator('#page').inner_text()
  go('Finance');assert p.get_by_text('Modeled consolidated financial statements · training only',exact=True).count()
  assert p.get_by_text('Trial balance difference',exact=True).count()
  p.locator('#entOperatingFunding').fill('100000');click('entAdvancedOperatingFunding')
  assert 'Player-authorized modeled working capital infusion' in p.locator('#page').inner_text()
  go('Shift meeting');assert p.get_by_text('Departmental conference · guided review',exact=True).count()
  p.locator('#entReviewNote0').fill('Review output exception');click('entAdvancedEscalateDept')
  for _ in range(9):click('entAdvancedReviewDept')
  p.locator('#entMeetingSummary').fill('All departments reviewed');click('entAdvancedCloseConference');assert 'Meeting closed' in p.locator('#page').inner_text()
  go('Purchasing');p.locator('#entSupplierDecision0').select_option('Suspend');p.locator('#entSupplierEvidence0').fill('Simulated delivery review');click('entAdvancedSupplierReview')
  assert 'Suspended' in p.locator('#page').inner_text()
  go('Production');click('entUtilityInspect');click('entUtilityKit')
  assert 'In transit' in p.locator('#page').inner_text()
  p.reload();p.wait_for_selector('nav button');go('Finance');assert 'Player-authorized modeled working capital infusion' in p.locator('#page').inner_text()
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+3')
  print(width,height,'finite scheduling, finance, meeting review, supplier review, utility materials and persistence passed')
  p.close()
 assert not errors,errors
 b.close()
