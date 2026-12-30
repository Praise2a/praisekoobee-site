from playwright.sync_api import sync_playwright
import sys,os
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('BROWSER','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 errors=[]
 for width,height in [(1440,900),(390,844)]:
  p=b.new_page(viewport={'width':width,'height':height});p.set_default_timeout(12000)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(sys.argv[1]);p.wait_for_selector('nav button')
  p.locator('nav button[data-v="Production"]').click()
  assert p.get_by_text('Utilities control room · nine independent systems',exact=True).count()
  assert p.get_by_text('Fire protection',exact=True).count()
  p.once('dialog',lambda d:d.accept())
  p.select_option('#entUtilityScenario','0');p.locator('[data-a="entUtilityInject"]').click()
  assert p.get_by_text('Functional failure',exact=True).count()
  def click(a):p.locator('[data-a="'+a+'"]').first.click()
  click('entUtilityAuthorize')
  assert 'Confirm all simulated authorization gates' in p.locator('#msg').inner_text()
  for label in ['Permit','Qualified','Site']:p.check('#entUtility1'+label)
  click('entUtilityAuthorize');click('entUtilityStart')
  p.uncheck('#interrupt');p.select_option('#span','8');p.click('#advance')
  p.wait_for_function("document.querySelector('#clock').textContent.endsWith('H8')")
  assert p.get_by_text('Awaiting verification',exact=False).count()
  for label in ['Maintenance','Operation','Safety']:p.check('#entUtility1'+label)
  click('entUtilityVerify')
  assert p.get_by_text('Functional failure',exact=True).count()==0
  p.reload();p.wait_for_selector('nav button');p.locator('nav button[data-v="Production"]').click()
  assert p.get_by_text('Electrical distribution returned to simulated service',exact=True).count()
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+3')
  print(width,height,'Utility controls, simulated authorization, recovery and save passed')
  p.close()
 assert not errors,errors
 b.close()
