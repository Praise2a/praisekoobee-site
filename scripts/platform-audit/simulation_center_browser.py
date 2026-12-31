#!/usr/bin/env python3
"""Browser assertions for the static catalog (fresh local guest profiles)."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,functools,http.server,threading,csv,json
root=Path(__file__).resolve().parents[2]
site=root/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)))
threading.Thread(target=srv.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(srv.server_port)
entries=json.loads((site/'simulators/catalog.json').read_text())['entries']
screens=root/'docs/platform-audit/screenshots';screens.mkdir(exist_ok=True)
results=[]; launch=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 for theme in ['dark','light']:
  for width in [320,375,390,430,768,1024,1366,1440,1920]:
   c=b.new_context(viewport={'width':width,'height':900 if width>820 else 844});p=c.new_page(); errs=[]; p.on('pageerror',lambda e:errs.append(str(e)))
   response=p.goto(base+'/simulators/?theme='+theme,wait_until='domcontentloaded');assert response.ok
   assert p.locator('article.sim-card').count()==len(entries)
   assert p.locator('article[data-type="Engineering Lab"]').count()==sum(e['type']=='Engineering Lab' for e in entries)
   assert p.locator('article[data-type="Management simulator"]').count()==sum(e['type']=='Management simulator' for e in entries)
   assert p.locator('article[data-type="Lean Game"]').count()==sum(e['type']=='Lean Game' for e in entries)
   assert p.locator('article[data-type="Embedded simulator"]').count()==12
   assert p.locator('.sim-lessons li').count()==316
   assert p.locator('.sim-directory iframe,.sim-directory canvas,.sim-directory script').count()==0
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), (theme,width,'overview')
   # Decode every thumbnail with actual browser image loader, even offscreen lazy images.
   status=p.locator('article.sim-card img').evaluate_all('async imgs => { await Promise.all(imgs.map(i=>{i.loading="eager";return i.decode()}));return imgs.every(i=>i.naturalWidth===840 && i.naturalHeight===525) }')
   assert status
   # Open real course lesson details and check linked progression remains normal.
   p.locator('#embedded-standard-work .sim-lessons summary').click()
   assert p.locator('#embedded-standard-work .sim-lessons').get_attribute('open') is not None
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), (theme,width,'expanded')
   p.locator('#embedded-standard-work .sim-lessons summary').click()
   assert not errs,errs
   if width==390 or width==1440:
    p.evaluate("window.scrollTo({top:0,behavior:'instant'})")
    p.screenshot(path=str(screens/f'center-{theme}-{width}.png'))
    p.locator('#engineering-labs-heading').evaluate('(e)=>e.scrollIntoView({block:"start",behavior:"instant"})')
    p.screenshot(path=str(screens/f'center-cards-{theme}-{width}.png'))
   results.append([theme,width,len(entries),316,'pass','pass','pass'])
   print(theme,width,'PASS',flush=True);c.close()
 # Visit all 35 launch destinations as real browser pages. Preserve no guest saves.
 for x in entries:
  ctx=b.new_context(viewport={'width':1440,'height':900});p=ctx.new_page(); errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  res=p.goto(base+x['url'],wait_until='domcontentloaded',timeout=20000)
  assert res.status==200,(x['id'],res.status)
  p.wait_for_timeout(450)
  body=p.locator('body').inner_text();assert len(body)>40,(x['id'],body[:100])
  launch.append([x['id'],x['url'],res.status,'yes',str(errors) if errors else 'none'])
  print('launch',x['id'],'HTTP',res.status,'pageerrors',len(errors),flush=True);ctx.close()
 # All linked local destinations reachable (path-only HTTP; course hash routes were audited independently in Release 1).
 ctx=b.new_context();p=ctx.new_page();p.goto(base+'/simulators/')
 urls=p.locator('#sim-directory a[href]').evaluate_all('links=>[...new Set(links.map(a=>a.getAttribute("href")).filter(u=>u.startsWith("/")))]')
 for u in urls:
  assert p.request.get(base+u.split('#')[0]).ok,u
 print('Local links checked',len(urls))
 p.goto(base+'/');assert p.locator('a[href="/simulators/"]').count()>=4
 p.get_by_role('link',name='Launch a Simulator',exact=False).first.click();assert '/simulators/' in p.url
 p.goto(base+'/learning-hub/#simulations');p.locator('#simulations a[href="/simulators/"]').click();assert '/simulators/' in p.url
 ctx.close();b.close()
for name,head,rows in [('simulation-center-viewports.csv',['theme','width','cards','lesson-links','images','overflow','pageerrors'],results),('simulation-center-launch-tests.csv',['id','route','http','body-rendered','pageerrors'],launch)]:
 with (root/'docs/platform-audit'/name).open('w',newline='') as f:
  wr=csv.writer(f,lineterminator='\n');wr.writerow(head);wr.writerows(rows)
