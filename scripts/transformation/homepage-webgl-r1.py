from pathlib import Path
from playwright.sync_api import sync_playwright
import http.server,threading,functools
root=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)));threading.Thread(target=s.serve_forever,daemon=True).start();url='http://127.0.0.1:'+str(s.server_port)+'/'
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=str((root.parent.parent/'browser-bin/chromium').resolve()),args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 for width in (390,1440):
  p=b.new_page(viewport={'width':width,'height':850});errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.goto(url,wait_until='domcontentloaded');p.locator('#method').scroll_into_view_if_needed()
  p.wait_for_function("document.querySelector('.pk-map').classList.contains('has3d')",timeout=15000)
  p.locator('#method .pk-fwrap').scroll_into_view_if_needed();p.wait_for_timeout(300)
  canvas=p.locator('canvas.pk-f3d');assert canvas.is_visible()
  assert p.evaluate("document.querySelector('canvas.pk-f3d').getContext('webgl2')!==null")
  before=p.locator('.pk-where').inner_text();p.locator('#method .pk-fw').nth(4).focus();assert p.locator('.pk-map').get_attribute('data-focus')=='-0.33,-0.06';assert p.locator('.pk-where').inner_text()!=before
  canvas.focus();canvas.press('ArrowRight');p.wait_for_timeout(200)
  box=canvas.bounding_box();p.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2);p.mouse.down();p.mouse.move(box['x']+box['width']/2+20,box['y']+box['height']/2+10);p.mouse.up()
  p.wait_for_timeout(300);assert not errors,errors
  p.locator('.pk-fwrap').evaluate("e=>e.scrollIntoView({block:'center'})");p.wait_for_timeout(200)
  p.locator('.pk-fwrap').screenshot(path=f'/tmp/home-funnel-webgl-{width}.png')
  print(width,box,'actual WebGL2, focus, arrow and drag, no JS errors',flush=True)
  p.close()
 b.close()
