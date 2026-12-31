#!/usr/bin/env python3
"""Verify actual existing and new lesson downloads without engaging exams."""
import json,csv,os,http.server,threading,functools,io
from pathlib import Path
from playwright.sync_api import sync_playwright
from openpyxl import load_workbook
R=Path(__file__).resolve().parents[2];P=R/'praisekoobee-github-pages';SS=P/'six-sigma-sensei';OUT=R/'docs/platform-audit'
a={r['lesson_id']:r for r in csv.DictReader((OUT/'six-sigma-lesson-audit.csv').open())};d=json.loads((SS/'ss-lesson-practice.json').read_text())['lessons']
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(P)));threading.Thread(target=s.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(s.server_port)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl']);p=b.new_page(accept_downloads=True);p.set_default_timeout(20000)
 results=[]
 for id,it in d.items():
  if not it.get('datasets') and not it.get('worksheets'):continue
  p.goto(base+a[id]['route']);card=p.locator('[data-ss-practical-links]');card.wait_for()
  for f in it.get('datasets',[])+it.get('worksheets',[]):
   link=card.locator('a[href="/six-sigma-sensei/'+f['file']+'"]')
   with p.expect_download() as dl:link.click()
   downloaded=Path(dl.value.path());assert downloaded.read_bytes()==(SS/f['file']).read_bytes()
   if f['file'].endswith('.xlsx'):
    wb=load_workbook(io.BytesIO(downloaded.read_bytes()),read_only=True);assert 'Source and instructions' in wb.sheetnames and len(wb.sheetnames)>=2
   results.append([id,f['file'],'PASS','Actual downloaded bytes equal source'])
 id='green.iii-a.map-release';p.goto(base+a[id]['route']);p.locator('#t-try').click()
 with p.expect_download() as dl:p.locator('#ss-log-csv').click()
 path=Path(dl.value.path());text=path.read_text();assert 'PW-1052' in text and '14:00' in text
 results.append([id,'Existing observation log CSV','PASS','Original button downloads published observation rows'])
 with (OUT/'six-sigma-download-browser.csv').open('w',newline='') as f:
  wr=csv.writer(f,lineterminator='\n');wr.writerow(['lesson','resource','result','evidence']);wr.writerows(results)
 print('PASS',len(results),'actual download actions (new and existing)',flush=True)
 b.close()
