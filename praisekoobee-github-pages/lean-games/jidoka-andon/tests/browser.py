from playwright.sync_api import sync_playwright
import os
# Start an HTTP server at the site root. Disable WebGL to test the documented non-3D fallback.
base = os.environ.get('QA_BASE_URL', 'http://127.0.0.1:8915')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-webgl'])
 page=b.new_page(viewport={'width':1440,'height':900})
 errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
 page.set_viewport_size({'width':1440,'height':900});page.goto(base + '/lean-games/jidoka-andon/',wait_until='domcontentloaded');page.wait_for_function('window.JGSIMAPI')
 page.get_by_role('button',name='Pause',exact=True).click()
 page.get_by_role('button',name='Next event',exact=True).click()
 assert page.locator('.jg-clock').is_visible()
 page.get_by_role('button',name='Focus action',exact=True).click()
 assert page.locator('[data-cam][aria-pressed=true]').count()==1
 page.get_by_role('button',name='Without Jidoka',exact=True).click()
 page.locator('input[aria-label="Plant time"]').fill('480')
 assert 'Final:' in page.locator('.jg-read').inner_text()
 page.get_by_role('button',name='Restart',exact=True).click()
 page.locator('#jg-tab-ch').click()
 page.locator('#jg-card input[type=checkbox]').check()
 page.get_by_role('button',name='Start the shift',exact=True).click()
 for i in range(3):
  page.get_by_role('button',name='Confirm:',exact=False).click(timeout=20000)
  page.locator('#jg-card .jg-next').click()
  page.locator('#jg-card .jg-opt').nth(1).click()
  page.locator('#jg-card .jg-next').click()
  page.locator('#jg-card .jg-opt').nth(0).click()
  page.locator('#jg-card .jg-next').click()
  page.locator('#jg-card .jg-opt').nth(1).click()
  page.locator('#jg-card .jg-next').click()
  for j in range(3):
   page.locator('#jg-card .jg-opt').nth(0).click()
   page.locator('#jg-card .jg-next').click()
 assert 'Your shift against' in page.locator('#jg-card').inner_text()
 page.get_by_role('button',name='Play again, same setting',exact=True).click()
 assert page.get_by_role('button',name='Start the shift',exact=True).is_visible()
 page.set_viewport_size({'width':390,'height':844});page.reload(wait_until='domcontentloaded');page.wait_for_function('window.JGSIMAPI')
 assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2')
 assert page.locator('#jg-left').is_visible();page.locator('#jg-open-left').click();assert not page.locator('#jg-left').is_visible();page.locator('#jg-open-left').click();assert page.locator('#jg-left').is_visible()
 assert not errs,errs
 print('PASS Jidoka simulation, three challenges, replay/mobile')
 b.close()
