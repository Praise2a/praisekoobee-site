#!/usr/bin/env python3
"""Exercise one representative native export for each export-capable embedded simulator."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import functools,http.server,threading,json,os,re,csv
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*x):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(SITE)));threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}'
cases=[
 ('value-stream-mapping',None,None,'#st2xj','.json'),
 ('5s-visual-management','Design studio',None,'#ds3xj','.json'),
 ('standard-work','Documents and export',None,'Combination table (CSV)','.csv'),
 ('pull-kanban-and-heijunka','Scenarios and export',None,'Loop sizing table (CSV)','.csv'),
 ('kaizen-and-sustainment','Scenarios and export',None,'Changeover elements and result (CSV)','.csv'),
 ('jishuken',None,'Observe: Hydrostatic test','Export results','.md'),
 ('theory-of-constraints',None,'#tc-end','#tc-csv','.csv'),
 ('total-productive-maintenance',None,'#tp-end','#tp-exp','.json')]
rows=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('BROWSER',str(ROOT.parent/'browser-bin/chromium')),args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage']);ctx=b.new_context(viewport={'width':1440,'height':900},accept_downloads=True)
 ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort());p=ctx.new_page()
 def button(x):return p.locator(x) if x.startswith('#') else p.locator('button').filter(has_text=re.compile('^'+re.escape(x)+'$')).first
 for slug,tab,setup,control,ext in cases:
  p.goto(base+'/lean-sensei/'+slug+'/#/sim',wait_until='domcontentloaded');p.locator('.pk-course-guide-link').first.wait_for()
  if tab:button(tab).click()
  if setup:button(setup).click()
  if slug=='5s-visual-management':p.locator('#ds3cf').check()
  with p.expect_download(timeout=15000) as d:button(control).click()
  download=d.value;assert download.failure() is None
  file=download.path();content=file.read_bytes();name=download.suggested_filename
  assert name.lower().endswith(ext), (slug,name,ext)
  assert len(content)>50,(slug,len(content))
  if ext=='.json':assert json.loads(content)
  if ext=='.csv':assert len(content.decode('utf-8-sig').splitlines())>1 and ',' in content.decode('utf-8-sig').splitlines()[0]
  if ext=='.md':assert content.decode().strip()
  rows.append([slug,control,name,len(content),'PASS']);print('PASS',slug,name,len(content),flush=True)
 ctx.close();b.close()
out=ROOT/'docs/transformation-20261231/embedded-course-exports-r5.csv'
with out.open('w',newline='') as f:
 writer=csv.writer(f,lineterminator='\n');writer.writerow(['course','control','native filename','bytes','result']);writer.writerows(rows)
