#!/usr/bin/env python3
"""Final targeted native Canvas2D, dynamic nav resize/fonts, and catalog loading fallback."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import functools,http.server,threading,os,csv
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages'
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(SITE)));threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}'
rows=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('BROWSER',str(ROOT.parent/'browser-bin/chromium')),args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 for theme in ('light','dark'):
  c=b.new_context(viewport={'width':390,'height':850})
  c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
  p=c.new_page();p.goto(base+'/frameworks/g-framework/?theme='+theme,wait_until='domcontentloaded')
  cv=p.locator('#af3d');cv.scroll_into_view_if_needed();cv.focus();cv.press('Home');p.wait_for_timeout(100)
  a=cv.evaluate('e=>e.toDataURL()');assert len(a)>5000
  cv.press('ArrowLeft');p.wait_for_timeout(100);assert a!=cv.evaluate('e=>e.toDataURL()')
  assert cv.evaluate('e=>!!e.getContext("2d")')
  rows.append([theme,'G-Framework Canvas2D','390','original 3D drawing + keyboard','PASS'])
  # Viewport crossing 1240 and font-ready/theme callbacks, without reload.
  p.goto(base+'/?theme='+theme,wait_until='domcontentloaded')
  p.wait_for_selector('#dd-method.pk-nav-grouped',state='attached')
  for width in (320,390,1239,1240,1366,1440,1920,390):
   p.set_viewport_size({'width':width,'height':850});p.wait_for_timeout(100)
   p.evaluate("document.fonts.ready")
   d=p.evaluate("""()=>{const n=document.querySelector('.nav'),w=n.querySelector('.wrap'),e=w.getBoundingClientRect(),s=getComputedStyle(w),l=e.left+parseFloat(s.paddingLeft),r=e.right-parseFloat(s.paddingRight);const rs=[...w.querySelectorAll(':scope>a,:scope>button,:scope>ul>li')].map(x=>x.getBoundingClientRect()).filter(x=>x.width&&x.height).sort((a,b)=>a.left-b.left);return {valid:rs.every((x,i)=>x.left>=l-2&&x.right<=r+2&&(!i||x.left>=rs[i-1].right-2)),compact:n.hasAttribute('data-pk-nav-compact')}}""")
   assert d['valid'],(theme,width,d)
   if width<1240:assert d['compact']
   rows.append([theme,'Dynamic navigation',width,'compact '+str(d['compact'])+', no overlap','PASS'])
  c.close()
 # Native catalog slow and failure: visible reserved search section, inert until ready.
 for mode in ['slow','failure','noscript']:
  c=b.new_context(viewport={'width':390,'height':850},java_script_enabled=mode!='noscript')
  c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
  if mode=='failure':c.route('**/simulators/catalog.json*',lambda r:r.abort())
  if mode=='slow':
   import time
   def slow(r):time.sleep(.8);r.continue_()
   c.route('**/simulators/catalog.json*',slow)
  p=c.new_page();p.goto(base+'/simulators/',wait_until='domcontentloaded')
  if mode=='slow':
   assert p.locator('#sim-discovery').is_visible()
   p.wait_for_selector('#sim-filter-form:not([inert])')
   featured=p.locator('#sim-featured-grid article img')
   assert featured.count()==4
   assert all(x.get_attribute('loading')=='lazy' for x in featured.all())
   for img in featured.all():img.scroll_into_view_if_needed();img.evaluate('e=>e.decode()')
   assert featured.evaluate_all('xs=>xs.every(x=>x.complete&&x.naturalWidth===840)')
   assert p.locator('#sim-query').is_enabled()
   label='search activated, 4 native lazy images decoded when visible'
  elif mode=='failure':
   p.wait_for_function("document.querySelector('#sim-results-status').textContent.includes('unavailable')")
   assert p.locator('#sim-filter-form').get_attribute('inert') is not None
   assert p.locator('.sim-group:visible').count()==4 and p.locator('.sim-launch:visible').count()==35
   label='explicit unavailable, inert controls, all 35 native launches'
  else:
   assert not p.locator('#sim-discovery').is_visible() and p.locator('.sim-launch:visible').count()==35
   label='no JS, all 35 native launches'
  rows.append(['default','catalog '+mode,390,label,'PASS']);c.close()
 b.close()
with (OUT:=ROOT/'docs/transformation-20261231/performance-extra-r7.csv').open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['theme','check','width','evidence','result']);w.writerows(rows)
print('PASS',len(rows),'Canvas2D, responsive nav and reserved catalog fallback checks.')
