from pathlib import Path
from playwright.sync_api import sync_playwright
import os,http.server,threading,functools
root=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)));threading.Thread(target=server.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(server.server_port)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl'])
 for theme in ['dark','light']:
  for width in [390,1440]:
   p=b.new_page(viewport={'width':width,'height':844 if width==390 else 900});errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   p.goto(base+'/dashboard/?theme='+theme+'#projects');p.locator('#professional-portfolio-link a').click();p.wait_for_url('**/portfolio/')
   assert p.get_by_role('heading',level=1).count()==1 and p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   p.locator('.pf-hero-links a[href="/dashboard/"]').click();p.wait_for_url('**/dashboard/')
   assert p.locator('#professional-portfolio-link').is_visible() and not errors,errors
   print(theme,width,'Dashboard → Portfolio → Dashboard PASS');p.close()
 b.close()
