"""R7 candidate accessibility-only activity log wrapper; isolated local guest contexts."""
import functools,http.server,threading,json,hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2];site=root/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)));threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}'
records=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(root.parent/'browser-bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 for theme in ['dark','light']:
  for width in [320,390,1440]:
   ctx=b.new_context(viewport={'width':width,'height':900},reduced_motion='reduce');ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
   p=ctx.new_page();p.set_default_timeout(20000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   p.goto(base+'/reliabilityworks/?theme='+theme);p.locator('#strip button').first.wait_for()
   region=p.locator('.scroll[aria-label="Scrollable activity log"]').first;region.wait_for()
   assert region.get_attribute('role')=='region' and region.get_attribute('tabindex')=='0'
   assert region.locator('thead th').all_inner_texts()==['Time','Activity']
   assert 'Morning handover' in region.inner_text()
   before=p.evaluate("localStorage.getItem('rw.campaign.1')")
   region.focus();assert region.evaluate('e=>document.activeElement===e')
   p.keyboard.press('ArrowRight')
   assert p.evaluate("localStorage.getItem('rw.campaign.1')")==before
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   assert not errors,errors
   records.append({'theme':theme,'width':width,'region_label':'Scrollable activity log','headers':['Time','Activity'],'guest_campaign_unchanged':True,'keyboard_focus':True,'status':'PASS'});print(records[-1],flush=True);ctx.close()
 b.close()
files={f:hashlib.sha256((site/'reliabilityworks'/f).read_bytes()).hexdigest() for f in ('app.mjs','index.html')}
(root/'docs/transformation-20261231/rw-activity-log-r7.json').write_text(json.dumps({'candidate_files':files,'cases':records},indent=2))
