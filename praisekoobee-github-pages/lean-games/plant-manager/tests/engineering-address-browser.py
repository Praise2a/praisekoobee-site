"""Prove the new public entry point preserves links, assets and same-origin saves."""
import os
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

base=os.getenv('SITE_URL','http://127.0.0.1:8778').rstrip('/')
canonical='/learning-hub/engineering-lab/plant-manager/'
old='/lean-games/plant-manager/'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--disable-gpu'])
 ctx=browser.new_context(viewport={'width':1440,'height':900});page=ctx.new_page()
 failures=[]
 page.on('pageerror',lambda e:failures.append(str(e)))
 page.goto(base+'/learning-hub/engineering-lab/')
 link=page.locator('a.lg-card').filter(has_text='Plant Manager Simulator')
 assert link.get_attribute('href')==canonical
 link.click();page.locator('#unified').wait_for()
 assert urlsplit(page.url).path==canonical
 assert page.evaluate('document.baseURI').endswith(old)
 assert page.locator('link[rel="canonical"]').get_attribute('href').endswith(canonical)
 page.goto(base+old+'?view=campaign&flat=1#resume');page.locator('#source').wait_for()
 where=urlsplit(page.url);assert where.path==canonical and where.query=='view=campaign&flat=1' and where.fragment=='resume'
 page.select_option('#source','fresh');page.fill('#startMonth','2028-02');page.click('#begin');page.locator('#fyClock').wait_for()
 campaign=page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))")
 assert campaign['uid']
 page.goto(base+old+'?view=campaign&flat=1');page.locator('#fyClock').wait_for()
 resumed=page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))")
 assert resumed['uid']==campaign['uid'] and resumed['index']==campaign['index']
 page.locator('button[data-jump="fyTraceability"]').click()
 assert 'Coil store' in page.locator('#fyTraceability').inner_text()
 page.locator('button[data-jump="fyLabs"]').click()
 with ctx.expect_page() as opened:
  page.locator('.fyLabGrid section').nth(6).get_by_role('link',name='Open lab').click()
 lab=opened.value
 lab.get_by_text('Send recommendation to mill',exact=True).wait_for()
 assert urlsplit(lab.url).path.startswith('/lean-games/')
 assert not failures,failures
 print('PASS: Engineering Lab card and canonical URL, old bookmark preserves query and hash, same-origin campaign save, traceability and linked lab')
 browser.close()
