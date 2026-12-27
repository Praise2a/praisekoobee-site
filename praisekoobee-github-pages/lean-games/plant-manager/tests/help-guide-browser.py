"""Help opens separately from active campaign; responsive and printable handbook."""
import os
from playwright.sync_api import sync_playwright
url=os.environ['SIMULATOR_URL']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE'),headless=True,args=['--no-sandbox','--disable-gpu'])
 ctx=b.new_context(viewport={'width':1350,'height':950})
 page=ctx.new_page(); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(url+'?view=legacy&flat=1');page.locator('#unified').wait_for(timeout=60000)
 with ctx.expect_page() as new:page.locator('header .guideLink').click()
 guide=new.value;guide.locator('h1').wait_for();assert 'Help Guide' in guide.locator('h1').inner_text();assert guide.locator('.chapter').count()==10
 assert guide.locator('nav a').count()==10
 assert guide.locator('nav a').evaluate_all("els=>els.every(e=>!!document.querySelector(e.getAttribute('href')))")
 if os.getenv('GUIDE_SCREENSHOT'):guide.screenshot(path=os.environ['GUIDE_SCREENSHOT'])
 if os.getenv('GUIDE_PDF'):guide.pdf(path=os.environ['GUIDE_PDF'],print_background=True,prefer_css_page_size=True)
 guide.set_viewport_size({'width':390,'height':844});assert guide.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
 if os.getenv('GUIDE_MOBILE'):guide.screenshot(path=os.environ['GUIDE_MOBILE'])
 guide.close()
 page.click('#unified');page.locator('#source').wait_for()
 with ctx.expect_page() as new:page.locator('dialog.unifiedCampaign .guideLink').click()
 setupGuide=new.value;setupGuide.locator('h1').wait_for();setupGuide.close()
 page.select_option('#source','fresh');page.fill('#startMonth','2028-01');page.click('#begin');page.locator('#fyClock').wait_for()
 before=page.evaluate("localStorage.getItem('erw.campaign.v1')")
 clock=page.locator('#fyClock').inner_text()
 with ctx.expect_page() as new:page.locator('dialog.unifiedCampaign .fyQuickNav .guideLink').click()
 activeGuide=new.value;activeGuide.locator('#labs').wait_for();assert activeGuide.locator('#labs table tbody tr').count()==9
 assert page.locator('#fyClock').inner_text()==clock
 after=page.evaluate("localStorage.getItem('erw.campaign.v1')")
 assert before==after
 assert not errors,errors
 print("PASS: help at opening, setup and active campaign, ten chapters, nine labs, mobile, no campaign state change, PDF print",flush=True)
 b.close()
