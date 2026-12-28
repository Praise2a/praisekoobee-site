import os
from playwright.sync_api import sync_playwright
url=os.getenv('LAB_URL','http://127.0.0.1:8893/lean-games/msa-lab/')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-gpu'])
 page=b.new_page(ignore_https_errors=True,viewport={'width':1440,'height':980},accept_downloads=True)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(url,wait_until='domcontentloaded')
 page.locator('nav[aria-label=Study] button').first.wait_for(timeout=60000)
 # all seven simulation modes, every study completion and correct confirmation
 corrections=['Standardize the measuring technique','Re-zero against the master','Calibrate across the full span','Stabilize gauge temperature','Retrain with boundary samples','Standardize the measuring technique','Align both fixtures']
 for i,decision in enumerate(corrections):
  page.locator('nav[aria-label=Study] button').nth(i).click()
  page.locator('#one').click();assert '1 /' in page.locator('#count').inner_text()
  page.locator('#auto').click()
  page.wait_for_function("document.querySelector('#count').textContent.includes('Complete')", timeout=25000)
  assert page.locator('#report .metrics').count()>0
  assert 'Results' in page.locator('#heading').inner_text()
  if i==0:
   with page.expect_download() as dl:page.locator('#csv').click()
   assert 'Reading' in dl.value.path().read_text()
  page.locator('#decision').get_by_role('button',name=decision,exact=True).click()
  page.locator('#auto').click()
  page.wait_for_function("document.querySelector('#count').textContent.includes('Complete')",timeout=25000)
  assert 'Confirmation' in page.locator('#heading').inner_text()
 # Worksheet generator, simulated run, all analysis tools defaults
 page.locator('nav[aria-label=Study] button').nth(7).click()
 page.locator('#go').click();assert page.locator('#entries').count()==1
 page.locator('#simulate').click();assert page.locator('#out .metrics').count()>0
 for i in range(1,13):
  page.locator('#tool').select_option(index=i);page.locator('#go').click()
  assert not page.locator('#err').inner_text(), (i,page.locator('#err').inner_text())
  assert page.locator('#out').inner_text().strip()
 page.set_viewport_size({'width':390,'height':844})
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
 # Help link, anchor, mobile fit; print action not triggered in test.
 page.locator('header a.help-link').click();assert page.locator('h1').inner_text()=='Measurement System Analysis Lab'
 assert page.locator('.chapter').count()==7
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
 halaman=page.locator('nav.sidebar a').last;halaman.click();assert page.evaluate("location.hash")== '#troubleshooting'
 page.locator('header a[href="index.html"]').click();page.locator('nav[aria-label=Study] button').first.wait_for();assert page.locator('nav[aria-label=Study] button').count()==8
 assert not errors, errors
 print('PASS MSA desktop analyses, seven initial/confirmation runs, worksheet, thirteen quality tools, CSV, mobile/help navigation',flush=True)
 b.close()
