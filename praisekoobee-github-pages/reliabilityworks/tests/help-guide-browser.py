import os,sys,functools,http.server,threading
from pathlib import Path
from playwright.sync_api import sync_playwright
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(Path(__file__).resolve().parents[2])))
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)+'/reliabilityworks/'
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl'])
 errors=[]
 for width,height,theme in [(1440,900,'light'),(390,844,'dark')]:
  p=b.new_page(viewport={'width':width,'height':height});p.set_default_timeout(20000)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(base);p.wait_for_selector('nav button');p.wait_for_timeout(500)
  if p.locator('html').get_attribute('data-rw-theme')!=theme:p.click('#rwThemeToggle')
  def guide():p.locator('nav button[data-v="Help Guide"]').click();p.wait_for_selector('#rwGuide')
  guide();assert p.locator('[data-guide-card]').count()==38
  if width<=850:assert p.locator('nav button').evaluate_all('(buttons)=>buttons.every(b=>b.clientWidth>=b.scrollWidth-1)')
  assert p.locator('[data-guide-group]').count()==6
  assert p.locator('.rw-guide-workflow').count()==5
  assert p.locator('#rwGuideReferences tbody tr').count()==215
  before=p.locator('#clock').inner_text()
  navs=p.locator('nav button').evaluate_all('(x)=>x.map(b=>b.dataset.v)')
  cards=p.locator('[data-guide-card]').evaluate_all('(x)=>x.map(b=>b.dataset.screen)')
  assert navs==cards
  p.locator('#rwGuideSearch').fill('vibration')
  assert p.locator('[data-guide-card]:visible').count()>0
  assert p.locator('[data-guide-card][data-screen="Diagnostic lab"]').is_visible()
  p.locator('#rwGuideFilter').select_option('reliability')
  assert not p.locator('[data-guide-card][data-screen="Shift meeting"]').is_visible()
  assert p.locator('[data-guide-card][data-screen="Condition monitoring"]').is_visible()
  p.locator('#rwGuideSearch').fill('zzzzzzzzzz')
  assert p.locator('#rwGuideEmpty').is_visible()
  p.locator('[data-guide-reset]').click()
  assert p.locator('[data-guide-card]:visible').count()==38
  p.locator('[data-guide-expand]').click()
  assert p.locator('[data-guide-card] details[open]').count()==38
  p.locator('[data-guide-collapse]').click()
  assert p.locator('[data-guide-card] details[open]').count()==0
  if theme=='light':
   p.evaluate('window.scrollTo(0,0)');p.screenshot(path='/tmp/rw-help-guide-light.png')
   p.locator('[data-guide-jump="rwGuideDirectory"]').first.click()
   p.locator('[data-guide-card][data-screen="Plant overview"] summary').click()
   p.screenshot(path='/tmp/rw-help-guide-directory.png')
   p.locator('#rwGuideFilter').select_option('learning')
   p.pdf(path='/workspace/scratch/db3d9b0a5ede/ReliabilityWorks_Helper_and_Navigation_Guide.pdf',prefer_css_page_size=True,print_background=True,display_header_footer=True,header_template='<span></span>',footer_template='<div style="font-family:Arial;font-size:8px;color:#777;width:100%;text-align:center">ReliabilityWorks Helper Guide · <span class="pageNumber"></span> / <span class="totalPages"></span></div>')
   p.locator('[data-guide-reset]').click()
  else:
   p.evaluate('window.scrollTo(0,0)');p.screenshot(path='/tmp/rw-help-guide-dark-mobile.png')
  for name in navs:
   if name=='Help Guide':continue
   p.locator('[data-guide-card]').filter(has=p.get_by_role('heading',name=name,exact=True)).get_by_role('button',name='Open screen',exact=False).click()
   assert p.locator('#title').inner_text()==name,name
   assert p.locator('#page').inner_text().strip(),name
   guide()
  assert p.locator('#clock').inner_text()==before
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+3')
  assert p.locator('#rwGuide').is_visible()
  print(theme,width,'38-screen directory, all 37 external navigation routes, search, filter, expand/collapse, reference tables, no elapsed time mutation and no horizontal overflow passed',flush=True)
  p.close()
 assert not errors,errors
 b.close()
