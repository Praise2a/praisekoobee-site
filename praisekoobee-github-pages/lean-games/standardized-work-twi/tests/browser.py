"""Native UI/browser acceptance. In staging supply --site existing website root."""
import argparse,functools,http.server,threading,os
from pathlib import Path
from urllib.parse import urlsplit,unquote
from playwright.sync_api import sync_playwright
here=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser()
parser.add_argument('--site',type=Path,default=here.parents[1])
parser.add_argument('--browser',default=os.environ.get('BROWSER','chromium'))
parser.add_argument('--thumb',action='store_true')
args=parser.parse_args()
prefix='/lean-games/standardized-work-twi/'
class Server(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def translate_path(self,path):
  u=unquote(urlsplit(path).path)
  if u.startswith(prefix):return str(here/u.removeprefix(prefix))
  return super().translate_path(path)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Server,directory=args.site))
threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_port}';url=base+prefix
with sync_playwright() as pw:
 # Accessible fallback, both themes, and all three genuine mission runs.
 b=pw.chromium.launch(executable_path=args.browser,args=['--no-sandbox','--disable-webgl'])
 for width,theme,mission in [(1440,'dark',0),(390,'light',1),(320,'dark',2)]:
  p=b.new_page(viewport={'width':width,'height':900});errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
  res=p.goto(url+'?theme='+theme);assert res.ok
  p.locator('#fallback').wait_for(state='visible')
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),p.evaluate('document.documentElement.scrollWidth')
  if mission:p.locator('#mission').select_option(str(mission))
  p.locator('#run-baseline').click();assert 'good units' in p.locator('#metrics').inner_text().lower()
  p.locator('#next').click()
  for _ in range(3):p.locator('#record').click()
  p.locator('#takt-answer').fill('1');p.locator('#check-takt').click();assert p.locator('#next').is_disabled()
  p.locator('#takt-answer').fill(['40','42.86','44'][mission]);p.locator('#check-takt').click();assert p.locator('#next').is_enabled()
  p.locator('#next').click();p.locator('#people').select_option('3')
  p.locator('[data-option="pointUse"]').check();p.locator('[data-option="visual"]').check()
  if mission:p.locator('[data-option="fixture"]').check()
  # Demonstrate the guarded test station constraint.
  p.locator('[data-assign="6"]').select_option('3');assert p.locator('#next').is_disabled()
  p.locator('[data-assign="6"]').select_option('2');assert p.locator('#next').is_enabled()
  p.locator('[data-sheet="chart"]').click();assert 'Maximum standard WIP' in p.locator('#workbook').inner_text()
  p.locator('[data-sheet="ji"]').click();assert 'Important step' in p.locator('#workbook').inner_text()
  p.locator('#next').click();p.locator('[data-answer="2"]').click();assert p.locator('.sw-error').count()==1
  for i in [0,1,2,0]:p.locator(f'[data-answer="{i}"]').click()
  p.locator('#next').click();p.locator('#run-validate').click();assert 'Customer demand met' in p.locator('#stage').inner_text()
  p.locator('#next').click();p.locator('#run-surge').click();p.locator('[data-sustain="0"]').click();assert 'Unsafe' in p.locator('.sw-error').inner_text()
  p.locator('[data-sustain="1"]').click();assert 'Mission completed' in p.locator('#stage').inner_text()
  best=p.evaluate('JSON.parse(localStorage.getItem("pk-standardized-work-twi-best-v1"))')
  assert best[str(mission)] in [95,96],best
  p.locator('#expand').click();assert p.locator('.sw-scene.expanded').count()==1;p.keyboard.press('Escape');assert not p.locator('.sw-scene.expanded').count()
  p.locator('#theme-btn').click();assert p.evaluate("document.documentElement.dataset.theme||'dark'")!=theme
  with p.expect_popup() as pop:p.locator('.sw-guide').click()
  guide=pop.value;guide.wait_for_load_state('domcontentloaded');assert guide.locator('#examples').is_visible()
  assert guide.locator('a[href="/simulators/guides/"]').count()>=2
  assert guide.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  guide.evaluate('()=>{window.testPrint=0;window.print=()=>window.testPrint++}');guide.locator('[data-print]').first.click();assert guide.evaluate('window.testPrint')==1
  guide.emulate_media(media='print');assert guide.locator('.hg-toc').is_hidden();assert guide.pdf(prefer_css_page_size=True).startswith(b'%PDF')
  guide.close();assert p.locator('#stage').inner_text().find('Mission completed')>=0
  assert not errors,errors
  print('PASS fallback',width,theme,'mission',mission+1,'score',best[str(mission)],flush=True);p.close()
 b.close()
 # Actual WebGL, with SwiftShader available in the attached test Chromium.
 b=pw.chromium.launch(executable_path=args.browser,args=['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 for width in [1440,390]:
  p=b.new_page(viewport={'width':width,'height':900});errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
  assert p.goto(url+'?theme=dark').ok;p.wait_for_timeout(1400)
  assert p.locator('#scene').is_visible() and p.locator('#fallback').is_hidden(),(width,'WebGL fallback')
  # Ensure a real canvas frame was drawn.
  p.locator('#pause').click();p.wait_for_timeout(200)
  image=p.locator('#viewport').screenshot(type='jpeg',quality=92)
  assert len(image)>20000,len(image)
  if args.thumb and width==1440:
   (here/'thumb.jpg').write_bytes(image)
   p.screenshot(path=str(here.parent/'desktop-preview.png'))
  if args.thumb and width==390:p.screenshot(path=str(here.parent/'mobile-preview.png'))
  p.locator('[data-camera="test"]').click();p.wait_for_timeout(400)
  p.locator('[data-camera="overview"]').click();p.wait_for_timeout(200)
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  assert not errors,errors
  print('PASS WebGL scene',width,'actual screenshot',len(image),'bytes',flush=True);p.close()
 b.close()
