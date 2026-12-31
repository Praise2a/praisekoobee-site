from pathlib import Path
from urllib.parse import urlsplit
import functools, http.server, threading, os, json
from playwright.sync_api import sync_playwright
site=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)))
threading.Thread(target=srv.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{srv.server_port}'
entries=json.loads((site/'simulators/catalog.json').read_text())['entries']
slugs=['kanban-supermarket','standardized-work-twi']
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl'])
 count=0
 for theme in ['light','dark']:
  for w in [390,1440]:
   p=b.new_page(viewport={'width':w,'height':900})
   p.add_init_script("localStorage.setItem('pk-unrelated-progress','keep')")
   errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   for url,selector,n in [('/lean-games/','.lg-card',10),('/lean-games/help.html','.guide-card',10),('/simulators/','[data-sim-id]',35),('/simulators/guides/','[data-guide-id]',35),('/learning-hub/engineering-lab/help.html','.guide-card',13)]:
    p.goto(base+url+'?theme='+theme,wait_until='domcontentloaded')
    if url=='/simulators/':p.locator('#sim-discovery').wait_for(state='visible')
    assert p.locator(selector).count()==n,(url,n,p.locator(selector).count())
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(url,w)
    for slug in slugs:assert p.locator('a[href*="'+slug+'"]').count()==0
    count+=1
   for url in ['/','/learning-hub/','/dashboard/','/search/']:
    p.goto(base+url+'?theme='+theme,wait_until='domcontentloaded')
    for slug in slugs:assert p.locator('a[href*="'+slug+'"]').count()==0
    count+=1
   assert p.evaluate("localStorage.getItem('pk-unrelated-progress')")=='keep'
   assert not errors,errors
   p.close()
 p=b.new_page()
 for x in entries:
  for u in [x['url'],x['guide']['url']]:assert p.request.get(base+urlsplit(u).path).ok,u
 for slug in slugs:
  for suffix in ['','help.html','index.html','engine.mjs']:
   assert p.request.get(base+'/lean-games/'+slug+'/'+suffix).status==404
 print('PASS',count,'desktop/mobile/theme navigation cases, 70 remaining game/lab/course launch and guide links, eight deleted routes 404, unrelated progress preserved.')
 b.close()
