#!/usr/bin/env python3
"""Independent integrated verification of the two new native game entry points."""
from pathlib import Path
import csv,functools,http.server,json,os,threading
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2];site=root/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)))
threading.Thread(target=srv.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(srv.server_port)
ids=['kanban-supermarket','standardized-work-twi'];entries=json.loads((site/'simulators/catalog.json').read_text())['entries'];assert len(entries)==37
assert sum(e['type']=='Lean Game' for e in entries)==12
e={x['id']:x for x in entries};assert all(e[i]['guide']['kind']=='page' for i in ids)
rows=[];links=[]
with sync_playwright() as pw:
 for gpu in (False,True):
  opts=['--no-sandbox','--disable-dev-shm-usage']+(['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] if gpu else ['--disable-webgl'])
  b=pw.chromium.launch(executable_path=os.environ['BROWSER'],args=opts)
  for theme in ('light','dark'):
   for width in ((390,1440) if gpu else (320,390,768,983,1440,1920)):
    c=b.new_context(viewport={'width':width,'height':900},is_mobile=width<500,has_touch=width<500)
    c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
    p=c.new_page();errors=[];p.on('pageerror',lambda err:errors.append(str(err)))
    for id in ids:
     errors.clear()
     url=e[id]['url'];r=p.goto(base+url+'?theme='+theme,wait_until='domcontentloaded');assert r.ok
     p.wait_for_function("document.querySelector('h1') && document.body.innerText.length>300")
     p.wait_for_timeout(250)
     assert p.evaluate('document.documentElement.dataset.theme==="light"')==(theme=='light')
     assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+2'),(id,gpu,theme,width,p.evaluate('document.documentElement.scrollWidth'))
     a=p.locator('a[href="help.html"]').first
     assert a.is_visible() and a.get_attribute('target')=='_blank',(id,width)
     p.evaluate("localStorage.setItem('pk-qa-unrelated-game-record','preserved')")
     with p.expect_popup() as pop:a.click()
     g=pop.value;g.wait_for_load_state('domcontentloaded');assert g.url==base+e[id]['guide']['url']
     assert len(g.locator('body').inner_text())>2000 and g.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
     assert p.evaluate("localStorage.getItem('pk-qa-unrelated-game-record')")=='preserved' and p.url.startswith(base+url)
     g.close()
     if id=='kanban-supermarket':
      # A seeded actual played run, then compare opposite supply policy.
      p.locator('#recommended').click();p.locator('#step').click()
      assert p.locator('#mode').is_disabled()
      p.locator('#finish').click();p.locator('#compare').click()
      assert p.locator('#compare-output table').count()==1
      assert p.locator('#score').inner_text() not in ('','—')
      if gpu:
       assert p.locator('#scene canvas').count()==1 or p.locator('canvas').count()>=1
       if width==1440:
        p.locator('#fullscreen').click();p.keyboard.press('Escape')
      else:assert p.locator('#map').is_visible()
     else:
      p.locator('#run-baseline').click()
      p.locator('#next').click();assert p.locator('#record').is_visible()
      for _ in range(3):p.locator('#record').click()
      p.locator('#takt-answer').fill('40');p.locator('#check-takt').click();p.locator('#next').click()
      assert p.locator('#people').is_visible()
      if gpu:
       assert p.locator('#scene canvas').count()==1 or p.locator('canvas').count()>=1
       if width==1440:
        p.locator('#expand').click();p.keyboard.press('Escape')
      else:assert p.locator('#fallback').is_visible()
     assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+2'),(id,gpu,theme,width,'interaction overflow')
     assert not errors,(id,gpu,theme,width,errors)
     rows.append([id,theme,width,'software WebGL' if gpu else 'disabled-WebGL fallback','guide popup + gameplay','PASS'])
    c.close()
   print('Integrated game rendering',theme,'GPU' if gpu else 'fallback','PASS',flush=True)
  b.close()
 b=pw.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl'])
 for width in (390,1440):
  c=b.new_context(viewport={'width':width,'height':900});c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
  p=c.new_page();errors=[];p.on('pageerror',lambda err:errors.append(str(err)))
  for id in ids:
   game=e[id]['url'];guide=e[id]['guide']['url']
   p.goto(base+'/simulators/',wait_until='domcontentloaded');p.locator('#sim-discovery').wait_for()
   card=p.locator('[data-sim-id="'+id+'"]')
   assert card.locator('a.sim-help-guide').get_attribute('href')==guide
   assert card.locator('img').evaluate('(e)=>{e.loading="eager";return e.decode().then(()=>e.naturalWidth===840&&e.naturalHeight===525)}')
   card.locator('.sim-favorite').click()
   p.locator('#sim-view').select_option('favorites');assert card.is_visible()
   card.locator('.sim-launch').click();p.wait_for_url(base+game)
   links.append([id,width,'Simulation Center actual favorite and launch','PASS'])
   p.goto(base+'/lean-games/');assert p.locator('.lg-card').count()==12
   assert p.locator('a.lg-card[href="'+game+'"]').count()==1
   p.locator('a.lg-guide-card-link[href="'+guide+'"]').click();p.wait_for_url(base+guide)
   links.append([id,width,'Lean Games direct Helper Guide','PASS'])
   p.goto(base+'/simulators/guides/');assert p.locator('[data-guide-id]').count()==37
   p.locator('[data-guide-id="'+id+'"] a[href="'+guide+'"]').click();p.wait_for_url(base+guide)
   links.append([id,width,'Central Helper Guide library','PASS'])
   p.goto(base+'/search/?q='+id.replace('-','%20')+'&category=Help%20guides')
   # Exact title tokens from the guide metadata are more robust than a slug.
   p.locator('#hx-q').fill(e[id]['title']);p.wait_for_selector('#hx-list a[href="'+guide+'"]')
   links.append([id,width,'Unified search Help guides category','PASS'])
  assert not errors,errors;c.close()
 b.close()
out=root/'docs/platform-audit/new-lean-games';out.mkdir(exist_ok=True)
for name,header,items in [('integrated-gameplay.csv',['game','theme','viewport','graphics','action','result'],rows),('integrated-discovery.csv',['game','viewport','action','result'],links)]:
 with (out/name).open('w',newline='') as f:w=csv.writer(f,lineterminator='\n');w.writerow(header);w.writerows(items)
print('PASS',len(rows),'game/viewport/theme/renderer interactions and',len(links),'discovery clicks.')
