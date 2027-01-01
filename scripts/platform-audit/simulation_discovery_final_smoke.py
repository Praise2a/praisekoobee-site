#!/usr/bin/env python3
"""Final responsive and denied clipboard smoke after control-contrast refinements."""
import csv,functools,http.server,os,threading
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
 def copyfile(self,source,out):
  try:super().copyfile(source,out)
  except (BrokenPipeError,ConnectionResetError):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root/'praisekoobee-github-pages')));threading.Thread(target=srv.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(srv.server_port)
rows=[]
def contrast(a,b):
 def lum(rgb):
  import re
  c=[int(x)/255 for x in re.findall(r'\d+',rgb)[:3]]
  return sum(w*(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4) for w,v in zip([.2126,.7152,.0722],c))
 x,y=sorted([lum(a),lum(b)]);return (y+.05)/(x+.05)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 for theme in ['dark','light']:
  for width in [320,375,390,430,768,1024,1366,1440,1920]:
   c=b.new_context(viewport={'width':width,'height':900 if width>820 else 844})
   p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   assert p.goto(base+'/simulators/?theme='+theme+'&q=OEE',wait_until='domcontentloaded').ok
   p.wait_for_selector('#sim-filter-form:not([inert])',state='visible')
   assert p.locator('#sim-results-grid .sim-card').first.get_attribute('id')=='oee-lab'
   fits=p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   assert fits,(theme,width)
   colors=p.locator('#sim-query').evaluate('(e)=>{const s=getComputedStyle(e);return [s.color,s.backgroundColor,s.borderTopColor]}')
   cr=contrast(colors[0],colors[1]);bc=contrast(colors[2],colors[1]);assert cr>=4.5 and bc>=3,(theme,width,cr,bc)
   assert p.locator('#oee-lab .sim-favorite').get_attribute('aria-label')=='Favorite Production Effectiveness Lab'
   assert not errors
   if width in [390,1440]:
    p.locator('#sim-discovery').evaluate('(e)=>window.scrollTo(0,e.getBoundingClientRect().top+scrollY-110)')
    p.screenshot(path=str(root/'docs/platform-audit/screenshots'/f'discovery-final-{theme}-{width}.png'))
   rows.append((theme,width,round(cr,2),round(bc,2),'pass','none'));c.close()
 c=b.new_context();p=c.new_page();p.add_init_script("Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(new Error('denied'))}})")
 assert p.goto(base+'/simulators/?q=DOE',wait_until='domcontentloaded').ok;p.wait_for_selector('#sim-filter-form:not([inert])',state='visible')
 p.locator('#sim-share').click();p.wait_for_selector('#sim-share-fallback',state='visible')
 assert 'q=DOE' in p.locator('#sim-share-url').input_value() and 'manually' in p.locator('#sim-share-status').inner_text()
 print('Manual clipboard fallback PASS')
 c.close();b.close()
with (root/'docs/platform-audit/simulation-discovery-final-smoke.csv').open('w',newline='') as f:
 wr=csv.writer(f,lineterminator='\n');wr.writerow(['theme','width','query_text_contrast','query_boundary_contrast','overflow','pageerrors']);wr.writerows(rows)
print('Final 18 theme/width combinations, text and input-boundary contrast, accessible favorite label PASS')
