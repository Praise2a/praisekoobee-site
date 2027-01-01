"""Real browser first-paint parity and readiness, normal/failure and saved-progress cases."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import threading,json,os
ROOT=Path(__file__).resolve().parents[2]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT/'praisekoobee-github-pages')))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/lean-games/statistical-engineering-lab/'
rows=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(ROOT.parent/'browser-bin/chromium'),args=['--no-sandbox'])
 for theme in ['light','dark']:
  for width in [320,390,1440]:
   ctx=b.new_context(viewport={'width':width,'height':900});ctx.add_init_script(f"localStorage.setItem('pk-theme','{theme}');localStorage.setItem('sel.progress','[1,3]')")
   p=ctx.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   delayed=[]
   p.route('**/Pipe-Shifts.csv*',lambda r:delayed.append(r))
   p.goto(url,wait_until='domcontentloaded');p.wait_for_function("document.querySelector('#method').options.length===189")
   initial=p.locator('#brief').inner_text();assert 'Which shift needs a setup review?' in initial
   assert p.locator('#analysisArea').get_attribute('inert') is not None
   assert p.locator('#steps button').count()==10 and p.locator('#steps button:disabled').count()==10
   assert p.locator('#catalog').is_disabled()
   assert delayed
   delayed[0].continue_()
   p.wait_for_selector('.tracks:not([inert]) ~ #analysisArea[aria-busy="false"] #steps button:not([disabled])')
   assert p.locator('#brief').inner_text()==initial
   assert p.locator('#method option').count()==189 and p.locator('#steps button').count()==10
   assert p.locator('#sheet tbody tr').count()==15
   assert p.locator('#result').inner_text() and 'One-way ANOVA' in p.locator('#heading').inner_text()
   assert p.evaluate("localStorage.getItem('sel.progress')")=='[1,3]'
   assert p.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
   p.locator('#steps button').nth(2).click();assert 'Mathematical foundation' in p.locator('#brief').inner_text()
   assert not errors,errors
   rows.append([theme,width,'delayed data, exact brief, native analysis, progress','PASS']);ctx.close()
 # The native lab must still operate if the additional curriculum endpoint fails.
 for endpoint in ['**/Pipe-Shifts.csv*','**/topics.json']:
  ctx=b.new_context();p=ctx.new_page();p.route(endpoint,lambda r:r.fulfill(status=503,body='Unavailable'))
  p.goto(url,wait_until='domcontentloaded');p.wait_for_function("document.querySelector('#analysisArea').getAttribute('aria-busy')==='false' && document.querySelector('#msg').textContent.length>0")
  assert p.locator('.tracks').get_attribute('inert') is not None
  if 'topics' in endpoint:
   assert p.locator('#run').is_enabled();p.locator('#run').click();assert p.locator('#result').inner_text()
  else:
   assert p.locator('#run').is_disabled() and 'failed to load' in p.locator('#msg').inner_text()
  rows.append(['light',1280,endpoint,'PASS']);ctx.close()
 ctx=b.new_context(java_script_enabled=False);p=ctx.new_page();p.goto(url)
 assert p.locator('#brief').inner_text() and p.locator('noscript').inner_text()
 assert p.locator('#steps button:disabled').count()==10
 rows.append(['light',1280,'no JS study brief and guide','PASS']);ctx.close()
 b.close()
print(json.dumps(rows,indent=2));print(len(rows),'startup checks passed')
