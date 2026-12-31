#!/usr/bin/env python3
"""Navigate each generated glossary/KPI link to its actual matching article."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import csv,json,os,functools,http.server,threading

root=Path(__file__).resolve().parents[2]
site=root/'praisekoobee-github-pages'
data=json.loads((site/'lean-sensei/shared/practice-links-data.js').read_text().split('window.PKLeanPracticeData=',1)[1].rstrip().rstrip(';'))
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)))
threading.Thread(target=srv.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(srv.server_port)
results=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl'])
 p=b.new_page(viewport={'width':1366,'height':900}); errors=[]
 p.on('pageerror',lambda err:errors.append(str(err)))
 for prefix,selector in [('gl:', '.gl-term h1'),('metric:', '.km-kpi h1')]:
  for id,link in data['resources'].items():
   if not id.startswith(prefix):continue
   r=p.goto(base+link['url'],wait_until='domcontentloaded')
   p.wait_for_function('([s,t])=>document.querySelector(s)?.textContent.trim().startsWith(t)',arg=[selector,link['title']],timeout=10000)
   heading=p.locator(selector).inner_text()
   assert p.url==base+link['url'],(id,p.url)
   if prefix=='metric:':assert p.locator('.km-formula').first.inner_text().strip()
   results.append([id,link['url'],heading,'pass'])
 assert not errors,errors
 b.close()
with (root/'docs/platform-audit/lean-practice-reference-links.csv').open('w',newline='') as out:
 wr=csv.writer(out,lineterminator='\n');wr.writerow(['id','url','rendered_heading','result']);wr.writerows(results)
print(len(results),'exact glossary and metric hash routes rendered, headings matched; metrics formulas present.')
