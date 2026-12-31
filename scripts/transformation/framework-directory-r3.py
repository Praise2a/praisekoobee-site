"""Framework directory decision cards: preservation, keyboard and responsive routes."""
from pathlib import Path
from lxml import html
import subprocess,threading,csv,re
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
ROOT=Path(__file__).resolve().parents[2]; P=ROOT/'praisekoobee-github-pages'
bsource=subprocess.check_output(['git','show','c8d64fa524bdf4ec5ff9e2b19c6054da97587aba:praisekoobee-github-pages/frameworks/index.html'],cwd=ROOT)
before=html.fromstring(bsource);after=html.fromstring((P/'frameworks/index.html').read_bytes())
def text(x): return ' '.join(x.text_content().split())
source_links=set(before.xpath('//main//a/@href')); after_links=set(after.xpath('//main//a/@href'));assert source_links<=after_links
source_ids=set(before.xpath('//main//*[@id]/@id'));assert source_ids<=set(after.xpath('//main//*[@id]/@id'))
for x in before.xpath('//*[@id="frameworks"]//li/div/p|//*[@id="frameworks"]//span[@class="pr"]'):
 assert text(x) in text(after.get_element_by_id('frameworks')),text(x)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(P)));threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)
rows=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=str(ROOT.parent/'browser-bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
 for theme in ('dark','light'):
  for width in (320,375,390,430,768,1024,1366,1440,1920):
   ctx=browser.new_context(viewport={'width':width,'height':850});ctx.add_init_script(f"localStorage.setItem('pk-theme','{theme}')")
   page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(base+'/frameworks/',wait_until='domcontentloaded');page.evaluate('document.fonts.ready')
   cards=page.locator('.pk-fw-directory-card');assert cards.count()==8
   height=page.evaluate('document.documentElement.scrollHeight')
   if width<=700:
    assert page.locator('.pk-fw-support-details').get_attribute('open') is None
    page.locator('.pk-fw-support-details > summary').focus();page.keyboard.press('Enter')
    assert page.locator('.pk-fw-support-details').get_attribute('open') is not None
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(theme,width)
   detail=cards.locator('summary')
   for i in range(8):
    c=cards.nth(i);assert c.locator('dt').all_text_contents()==['When to use','Decision','Output']
    assert c.locator('.pk-fw-directory-problem').is_visible()
    c.locator('summary').focus();page.keyboard.press('Enter');assert c.locator('details').get_attribute('open') is not None
    assert c.locator('details p').first.is_visible()
    guide=c.locator('details a[href$="#decision-guide"]');assert guide.is_visible();target=guide.get_attribute('href');assert page.request.get(base+target.split('#')[0]).ok
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    page.keyboard.press('Enter');assert c.locator('details').get_attribute('open') is None
    path=c.locator('a.pk-link').get_attribute('href');assert page.request.get(base+path).ok,path
   if width in (390,1440): page.locator('#frameworks').scroll_into_view_if_needed();page.screenshot(path=f'/tmp/framework-r3-{theme}-{width}.png')
   assert not errors,errors
   rows.append([theme,width,height,round(height/850,2),8,8,0,'PASS'])
   print(theme,width,height,'PASS',flush=True);ctx.close()
 browser.close()
with (ROOT/'docs/transformation-20261231/framework-directory-r3.csv').open('w',newline='') as f:
 wr=csv.writer(f,lineterminator='\n');wr.writerow(['theme','width','initial-document-height','screens','decision-cards','keyboard-disclosures','page-errors','result']);wr.writerows(rows)
print('Preserved',len(source_links),'original main hrefs,',len(source_ids),'main ids. 18 browser cases passed.')
