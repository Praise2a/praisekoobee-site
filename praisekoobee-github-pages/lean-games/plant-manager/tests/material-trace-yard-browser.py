"""Verify linked trace IDs are rendered in the actual shared-shift 3D yard."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1440,'height':990});page.add_init_script('let x=171; Math.random=()=>{x=x*16807%2147483647;return x/2147483647}')
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.getenv('SIMULATOR_URL','http://127.0.0.1:8778/lean-games/plant-manager/')+'?view=campaign&flat=1')
 page.locator('#source').wait_for();page.select_option('#source','fresh');page.fill('#startMonth','2028-02');page.click('#begin')
 # Resolve both plants' first-shift safety decisions before testing a receiving shipment.
 for i in range(35):
  if page.locator('#go').count():break
  if page.locator('.fiscal button[data-response="0"]').count():page.locator('.fiscal button[data-response="0"]').first.click()
  elif page.locator('#fyAck').count():page.click('#fyAck')
  elif page.locator('#reviewHandover').count():page.click('#reviewHandover')
  elif page.locator('#normal').count():page.click('#normal')
  else:
   active=int(page.locator('.fyPortfolio button[aria-pressed="true"]').get_attribute('data-mill'));page.locator(f'.fyPortfolio button[data-mill="{1-active}"]').click()
 assert page.locator('#go').count()
 page.locator('.fyPortfolio button[data-mill="1"]').click()
 page.locator('.fyQuickNav button[data-jump="fyVisual"]').click();page.locator('.fyYardCanvas canvas').wait_for(timeout=30000)
 page.wait_for_function("document.querySelector('#fyYardTrace').textContent.includes('S-C')",timeout=30000)
 page.select_option('#fyCamera',label='Aerial');page.select_option('#fyspeed','3600');page.click('#go')
 tag=page.locator('.materialTraceTag[data-material-kind="receiving"]:not([hidden])')
 tag.wait_for(state='visible',timeout=30000)
 assert 'S-C' in tag.inner_text()
 page.evaluate("document.querySelector('#pause')?.click()");assert 'S-C' in page.locator('#fyYardTrace').inner_text()
 if os.getenv('TRACE_YARD_SCREENSHOT'):page.locator('#fyVisual').evaluate('(e)=>e.scrollIntoView({block:"start"})');page.screenshot(path=os.environ['TRACE_YARD_SCREENSHOT'])
 assert not errors,errors
 print('PASS: receiving ID comes from selected mill forecast, actual 3D truck/crane label, pause-linked trace status',flush=True);b.close()
