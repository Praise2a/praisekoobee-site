from playwright.sync_api import sync_playwright
import os,sys
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('BROWSER','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 for width,height in [(1440,900),(390,844)]:
  p=b.new_page(viewport={'width':width,'height':height});errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(sys.argv[1]);p.wait_for_selector('nav button')
  p.locator('nav button[data-v="Finance"]').click()
  assert p.get_by_text('Production and quality loss bridge',exact=True).count()
  p.locator('[data-a="entInvestment"]').click()
  assert p.get_by_text('NPV',exact=True).count()
  p.locator('#entRepCapital').fill('1000');p.locator('#entRepInstall').fill('100')
  p.locator('#entTradeIn').fill('200');p.locator('#entKeepAnnual').fill('500')
  p.locator('#entReplaceAnnual').fill('200');p.locator('#entReplaceResidual').fill('100')
  p.locator('#entRepYears').fill('5');p.locator('#entRepRate').fill('10')
  p.locator('[data-a="entReplacement"]').click()
  assert p.get_by_text('Incremental NPV of replacing',exact=True).count()
  assert p.get_by_text('Replace',exact=True).count()
  p.locator('[data-a="entCapital"][data-v="2"]').click()
  assert p.get_by_text('Replacement proposal approved, no expenditure booked or funds reserved.',exact=False).count()
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+3')
  assert not errors,errors
  print(width,height,'actual Finance page, investment and replacement decision, zero-charge capital proposal, responsive width PASS')
  p.close()
 b.close()
