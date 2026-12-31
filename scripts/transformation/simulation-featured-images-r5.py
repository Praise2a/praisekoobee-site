from pathlib import Path
from playwright.sync_api import sync_playwright
import http.server,threading,functools,json
root=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)));threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(server.server_port)+'/simulators/'
records=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=str(root.parent.parent/'browser-bin/chromium'),args=['--no-sandbox'])
 for theme in ('light','dark'):
  for width in (320,375,390,430,768,1024,1366,1440,1920):
   p=b.new_page(viewport={'width':width,'height':850});p.goto(url+'?theme='+theme,wait_until='domcontentloaded')
   p.wait_for_function("document.querySelector('#sim-featured-grid').children.length===4")
   imgs=p.locator('#sim-featured-grid img');assert imgs.count()==4
   vals=[]
   for im in imgs.all():
    im.evaluate('e=>e.decode()')
    d=im.evaluate('e=>({src:e.getAttribute("src"),width:e.naturalWidth,height:e.naturalHeight,loading:e.loading,fit:getComputedStyle(e).objectFit})')
    assert d['width']==840 and d['height']==525 and d['loading']=='eager' and d['fit']=='contain',d
    vals.append(d)
   if width in (390,1440):
    p.locator('#sim-featured').screenshot(path=f'/tmp/simulation-featured-r5-{theme}-{width}.png')
   records.append({'theme':theme,'width':width,'images':vals});print(theme,width,'4/4 decoded images',flush=True);p.close()
 b.close()
(root.parent/'docs/transformation-20261231/simulation-featured-images-r5.json').write_text(json.dumps(records,indent=2))
