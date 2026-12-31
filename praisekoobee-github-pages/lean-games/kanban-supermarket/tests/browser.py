"""Native game / guide test via a local isolated static server.
Set PK_SITE_ROOT when testing staged source; no user data or network needed."""
from pathlib import Path
import os, http.server, urllib.parse, threading
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
default=ROOT.parents[1]
SITE=Path(os.environ.get('PK_SITE_ROOT',str(default if (default/'lean-games/vendor/three').exists() else default/'rw-next-main/praisekoobee-github-pages')))
BROWSER=os.environ.get('BROWSER',str((ROOT.parents[1]/'browser-bin/chromium').resolve()))
class Handler(http.server.SimpleHTTPRequestHandler):
 def translate_path(self,p):
  u=urllib.parse.unquote(urllib.parse.urlparse(p).path)
  if u.startswith('/lean-games/kanban-supermarket/'):
   return str(ROOT/u.removeprefix('/lean-games/kanban-supermarket/'))
  return str(SITE/u.lstrip('/'))
 def log_message(self,*args):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_port}/lean-games/kanban-supermarket/'
cases=0
cfgs=[(6,[6,5],[4,3]),(6,[6,7],[5,9]),(8,[6,5],[7,3]),(10,[6,5],[7,7])]
def select(p,id,value):
 loc=p.locator('#'+id)
 if loc.evaluate('(e)=>e.tagName')=='SELECT':loc.select_option(str(value))
 else:loc.fill(str(value));loc.press('Tab')
def setup(p,c):
 cap,prod,wd=c
 select(p,'capacity',cap);select(p,'routeCapacity',4);select(p,'interval',2)
 for i,v in [('pa',prod[0]),('pb',prod[1]),('wa',wd[0]),('wb',wd[1])]:select(p,i,v)
def initial(p):
 p.wait_for_function("document.querySelector('#scene-status').textContent.includes('2D') || document.querySelector('#scene-status').textContent.includes('drag to orbit')",timeout=20000)
 p.wait_for_function("document.querySelectorAll('#missions button').length===4")
def assert_fit(p,w):
 # The page may vertically scroll; no horizontal uncontained content.
 sw=p.evaluate('document.documentElement.scrollWidth')
 assert sw<=w+1,(w,sw)
def no_errors(err):assert not err,err
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=BROWSER,args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 for theme in ['dark','light']:
  for width in [320,390,768,1009,1440]:
   c=b.new_context(viewport={'width':width,'height':900})
   errors=[];p=c.new_page();p.on('pageerror',lambda e:errors.append(str(e)))
   p.add_init_script("localStorage.setItem('pk-other-progress','preserve')")
   p.goto(base+'?theme='+theme+'&view=2d',wait_until='domcontentloaded');initial(p);assert_fit(p,width)
   assert p.locator('#map').is_visible() and p.locator('#scene').is_hidden()
   assert p.locator('[data-view="overview"]').is_disabled() and p.locator('#zoom-in').is_disabled() and p.locator('#zoom-out').is_disabled()
   assert p.evaluate("document.documentElement.dataset.theme||'dark'")==theme
   assert p.locator('#formula-rows').inner_text().find('Production 5')>=0
   setup(p,cfgs[0]);p.locator('#step').click()
   assert p.locator('#hour-text').inner_text()=='Hour 1 / 24' and p.locator('#capacity').is_disabled()
   p.locator('#finish').click();p.locator('#compare').click()
   assert 'Mission target achieved' in p.locator('#feedback').inner_text()
   assert p.locator('#lost').inner_text()=='2' and p.locator('#physical').inner_text()=='58' and p.locator('#cost').inner_text()=='$222'
   assert p.locator('.comparison tr').filter(has_text='Units served').inner_text().split()[-2:]==['296','290']
   assert p.locator('.comparison tr').filter(has_text='Customer demand').inner_text().split()[-2:]==['298','298']
   p.locator('details.audit summary').click();assert '60 initial + 138 made = 32 current + 166 served' in p.locator('#audit').inner_text()
   assert p.evaluate("localStorage.getItem('pk-other-progress')")=='preserve'
   assert p.evaluate("JSON.parse(localStorage.getItem('pk.kanbanSupermarket.v1')).steady.passed") is True
   assert_fit(p,width)
   with p.expect_popup() as popup:p.locator('a.guide').click()
   g=popup.value;g.wait_for_load_state('domcontentloaded')
   assert 'Helper Guide' in g.title() and g.locator('article section').count()==8
   assert_fit(g,width);g.evaluate("window.print=()=>{window.__printed=true}");g.locator('#print').click();assert g.evaluate('window.__printed===true');g.close()
   assert p.locator('#status-text').inner_text()=='Shift complete'
   if width==390 and theme=='light':p.screenshot(path='/tmp/kanban-mobile-fallback.png')
   no_errors(errors);c.close();cases+=1
 print('PASS 10 viewport/theme native game runs, guide opening, print and storage preservation')
 c=b.new_context(viewport={'width':1440,'height':1000});p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(base+'?view=2d');initial(p)
 for i,cfg in enumerate(cfgs):
  p.locator('#missions button').nth(i).click();setup(p,cfg);p.locator('#finish').click()
  assert 'Mission target achieved' in p.locator('#feedback').inner_text(),i
  p.locator('#compare').click();assert 'Alternative · push' in p.locator('#compare-output').inner_text()
  if i==0:assert 'Neither run used emergency actions' in p.locator('#compare-output').inner_text()
 p.locator('#missions button').first.click();p.locator('#extra').click();p.locator('#step').click();p.locator('#expedite').click();p.locator('#finish').click();p.locator('#compare').click()
 assert 'includes emergency actions' in p.locator('#compare-output').inner_text();assert 'Extra circuits 1/4' in p.locator('#intervention').inner_text()
 no_errors(errors);c.close();b.close();print('PASS all four achievable native missions and emergency comparator')
 # Actual software-rendered WebGL on desktop and phone; switch 2D and
 # expanded scene, execute a native step, verify no errors or overflow.
 b=pw.chromium.launch(executable_path=BROWSER,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
 for width,theme in [(390,'dark'),(768,'light'),(1009,'dark'),(1440,'light'),(1920,'dark')]:
  c=b.new_context(viewport={'width':width,'height':960})
  p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(base+'?theme='+theme);initial(p)
  assert '3D' in p.locator('#scene-status').inner_text(),p.locator('#scene-status').inner_text()
  assert p.locator('#scene').is_visible()
  p.locator('[data-view="dock"]').click();p.locator('[data-view="line"]').click()
  p.locator('[data-view="customer"]').click()
  assert p.locator('[data-view="customer"]').get_attribute('aria-pressed')=='true'
  p.locator('#zoom-in').click();p.locator('#zoom-out').click()
  p.locator('[data-view="super"]').click()
  p.locator('[data-view="overview"]').click()
  assert p.locator('[data-view="overview"]').get_attribute('aria-pressed')=='true'
  assert p.locator('#scene').evaluate('(e)=>e.width>0 && e.height>0')
  p.locator('#step').click()
  p.locator('#switch-map').click();assert p.locator('#map').is_visible();p.locator('#switch-map').click();assert p.locator('#scene').is_visible()
  p.locator('#fullscreen').click();p.wait_for_function("document.fullscreenElement || document.querySelector('#stage').classList.contains('expanded')")
  p.locator('#fullscreen').click();p.wait_for_function("!document.fullscreenElement && !document.querySelector('#stage').classList.contains('expanded')")
  assert_fit(p,width)
  if width==1440:
   # Capture real rendered scene with original 3D state and camera controls.
   p.once('dialog',lambda d:d.accept());p.locator('#reset').click()
  no_errors(errors);c.close()
 print('PASS five actual SwiftShader WebGL layouts, all camera presets, zoom, 2D toggle and expanded return')
 b.close()
