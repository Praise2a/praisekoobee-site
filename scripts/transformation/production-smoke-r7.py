"""Live anonymous browser smoke on exact public R7 HTML, no AI calls or user data."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json,time
ROOT=Path(__file__).resolve().parents[2];BASE='https://praisekoobee.com';rows=[]
with sync_playwright() as w:
 args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl']
 opts={'executable_path':str(ROOT.parent/'browser-bin/chromium'),'args':args}
 if os.environ.get('HTTPS_PROXY'):opts['proxy']={'server':os.environ['HTTPS_PROXY']}
 b=w.chromium.launch(**opts)
 for theme,width in [('light',390),('dark',1440)]:
  c=b.new_context(viewport={'width':width,'height':850},ignore_https_errors=True,reduced_motion='reduce')
  p=c.new_page();p.set_default_timeout(25000)
  for route in ['/','/learning-hub/','/simulators/','/dashboard/','/learning-hub/ask-praise/']:
   errors=[];handler=lambda e:errors.append(str(e));p.on('pageerror',handler)
   start=time.monotonic();assert p.goto(BASE+route+'?theme='+theme+'&v=release7-verified',wait_until='domcontentloaded',timeout=45000).ok
   if route=='/simulators/':
    p.locator('#sim-filter-form:not([inert])').wait_for();assert p.locator('[data-sim-id]:visible').count()==4
    p.locator('#sim-browse-all').click();assert p.locator('[data-sim-id]:visible').count()==35
   elif route=='/learning-hub/':
    p.locator('#hx-q:enabled').wait_for();p.locator('#hx-q').fill('OEE');p.locator('#hx-list a[href="/lean-games/oee-lab/"]').wait_for();assert p.locator('#hx-list a').count()>=1
   elif route=='/dashboard/':p.locator('#dash-content:not([hidden])').wait_for()
   elif route=='/learning-hub/ask-praise/':p.locator('#pk-coach-input:enabled').wait_for();assert p.locator('.pk-coach-assistant').count()==0
   else:assert p.locator('h1').is_visible()
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),route
   assert not errors,(route,errors)
   rows.append({'route':route,'width':width,'theme':theme,'elapsed_seconds':round(time.monotonic()-start,2),'result':'PASS'});p.remove_listener('pageerror',handler);print(route,theme,'PASS',flush=True)
  c.close()
 b.close()
(ROOT/'docs/transformation-20261231/production-smoke-r7.json').write_text(json.dumps(rows,indent=2)+'\n')
print('10/10 actual production browser states passed; no real AI calls or private learner data.',flush=True)
