import os
from playwright.sync_api import sync_playwright
url=os.getenv('LAB_URL','http://127.0.0.1:8894/lean-games/spc-lab/')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-gpu'])
 page=b.new_page(viewport={'width':1440,'height':980},accept_downloads=True)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(url,wait_until='domcontentloaded')
 page.locator('#step').wait_for(timeout=60000)
 page.select_option('#duration','30')
 # deterministic scenario with an assignable cause; act after S7.
 for j in range(10):page.locator('#step').click()
 page.locator('#hold').click();page.locator('#cause').select_option(index=1);page.locator('#diagnose').click()
 assert page.locator('#fix').is_enabled()
 page.locator('#fix').click()
 for j in range(20):page.locator('#step').click()
 assert '30 / 30' in page.locator('#count').inner_text()
 for i in range(7):
  page.locator('nav:not(.nav) button').nth(i).click();assert page.locator('#view').inner_text().strip()
 page.locator('nav:not(.nav) button').nth(1).click();assert 'Process Capability Report' in page.locator('#view').inner_text()
 with page.expect_download() as dl:page.locator('#csv').click()
 assert 'CUSUM+' in dl.value.path().read_text()
 # advanced Studio defaults, all chart families and all 28 chart types
 page.locator('#studioLaunch').click();d=page.locator('#spcStudio');d.wait_for()
 charts=[o.get_attribute('value') for o in d.locator('#qc-chart option').all()]
 assert len(charts)==28
 for key in charts:
  d.locator('#qc-chart').select_option(key);d.locator('#qc-demo').click()
  assert not d.locator('#qc-error').inner_text(),(key,d.locator('#qc-error').inner_text())
  assert d.locator('#qc-output').inner_text().strip()
 with page.expect_download() as dl:d.locator('#qc-save').click()
 assert 'Original data' in dl.value.path().read_text()
 d.locator('#qc-close').click()
 # Every live control chart / scenario can collect a complete run and render summaries.
 for sc in range(10):
  page.locator('#scenario').select_option(index=sc)
  page.locator('#plan').select_option(index=sc%3)
  page.evaluate("()=>{for(let i=0;i<30;i++)document.getElementById('step').click()}")
  assert '30 / 30' in page.locator('#count').inner_text()
 page.set_viewport_size({'width':390,'height':844})
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
 page.locator('header a.help-link').click();assert page.locator('.chapter').count()==7
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
 page.locator('nav.sidebar a').last.click();assert page.evaluate('location.hash')=='#troubleshooting'
 page.locator('header a[href="index.html"]').click();assert page.locator('#step').count()==1
 assert not errors,errors
 print('PASS SPC desktop/modes, 30-shift diagnosis + repair, all seven views and 28 chart studio types, CSV, mobile/help navigation',flush=True)
 b.close()
