"""Actual fullscreen and camera control of the existing TOC/TPM 3D simulators."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import csv,functools,http.server,threading,os
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages'
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def copyfile(self,source,outputfile):
  try:super().copyfile(source,outputfile)
  except (BrokenPipeError,ConnectionResetError):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(SITE)))
threading.Thread(target=s.serve_forever,daemon=True).start();BASE=f'http://127.0.0.1:{s.server_port}'
rows=[];issues=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('BROWSER',str(ROOT.parent/'browser-bin/chromium')),args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 for slug in ('theory-of-constraints','total-productive-maintenance'):
  for theme in ('dark','light'):
   for width,height in ((390,850),(844,390),(1440,900)):
    c=b.new_context(viewport={'width':width,'height':height},reduced_motion='reduce')
    c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(BASE) else r.abort())
    p=c.new_page();errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
    try:
     assert p.goto(BASE+f'/lean-sensei/{slug}/?theme={theme}#/sim',wait_until='domcontentloaded').ok
     p.locator('.tc-stage canvas').first.wait_for(timeout=30000);p.wait_for_timeout(500)
     full=p.locator('.tc-cam button[data-n="f"]').first;full.scroll_into_view_if_needed()
     p.locator('.tc-cam button[data-n="l"]').first.click()
     p.locator('.tc-cam button[data-n="i"]').first.click()
     p.locator('.tc-cam button[data-c="overview"]').first.click()
     full.click();p.wait_for_function('!!document.fullscreenElement',timeout=15000)
     assert full.is_visible(); full.click();p.wait_for_function('!document.fullscreenElement',timeout=15000)
     assert p.locator('.tc-stage canvas').first.is_visible()
     assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
     assert not errs,(slug,theme,width,errs)
     rows.append([slug,theme,width,height,'actual WebGL canvas, camera left/zoom/overview, fullscreen enter & return','PASS']);print(slug,theme,width,height,'PASS',flush=True)
    except Exception as exc:
     issues.append([slug,theme,width,height,str(exc)])
     print('FAIL',slug,theme,width,height,str(exc)[:300],flush=True)
    finally: c.close()

 b.close()
with (ROOT/'docs/transformation-20261231/embedded-fullscreen-r6.csv').open('w') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['course','theme','width','height','controls','result']);w.writerows(rows)
if issues:
 import json
 (ROOT/'docs/transformation-20261231/embedded-fullscreen-r6.errors.json').write_text(json.dumps(issues,indent=2))
else: (ROOT/'docs/transformation-20261231/embedded-fullscreen-r6.errors.json').unlink(missing_ok=True)
assert len(rows)==12 and not issues
