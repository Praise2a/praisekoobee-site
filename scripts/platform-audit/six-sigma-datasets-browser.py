#!/usr/bin/env python3
"""Import optional fictional worked-example extracts into existing laboratory tools."""
from pathlib import Path
import os,json,http.server,threading,functools,csv,re
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[2]; SITE=ROOT/'praisekoobee-github-pages'; SS=SITE/'six-sigma-sensei'; OUT=ROOT/'docs/platform-audit'
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(SITE)));threading.Thread(target=srv.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(srv.server_port)
manifest=json.loads((OUT/'six-sigma-practice-data-sources.json').read_text())
def csv_cn(p):return list(csv.reader(p.open()))
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl'])
 out=[]
 for d in manifest:
  p=b.new_page(viewport={'width':1440,'height':900});p.set_default_timeout(20000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  path=SS/d['file'];r=csv_cn(path);expected=r[1:] if d['hasHeader'] else r
  p.goto(base+d['lab'],wait_until='domcontentloaded')
  if d['lab'].endswith('inference-lab/'):
   p.locator('#configure summary').click();p.locator('#hasHead').check()
   p.locator('#upload').set_input_files(str(path));p.wait_for_function("document.getElementById('status').textContent.includes('File loaded')")
   p.locator('#question').select_option('factor' if d['columns']==3 else 'predict')
   p.locator('#method').select_option('twoWay' if d['columns']==3 else 'linear')
   p.locator('#analyze').click();p.wait_for_timeout(350)
   rows=[[x.strip() for x in line.split(',')] for line in p.locator('#data').input_value().splitlines()]
   assert [[float(x) for x in row] for row in rows]==[[float(x) for x in row] for row in expected]
   text=p.locator('#report').inner_text();assert ('ANOVA' if d['columns']==3 else 'Regression').lower() in text.lower(),text[:400]
   assert 'edited worksheet' in text.lower() and 'p-value' in text.lower(),text[:400]
   evidence=text[:250].replace('\n',' | ')
  elif d['lab'].endswith('statistical-engineering-lab/'):
   p.wait_for_selector('#method option',state='attached',timeout=30000)
   p.once('dialog',lambda dlg:dlg.accept())
   p.locator('#file').set_input_files(str(path));p.wait_for_function("(n)=>document.getElementById('filename').textContent.includes(n)",arg=path.name)
   # Select the existing descriptive-statistics method and first data column.
   opts=p.locator('#method option').evaluate_all('(o)=>o.map(x=>[x.value,x.textContent])')
   option=next(x[0] for x in opts if 'descriptive statistics' in x[1].lower())
   p.locator('#method').select_option(option)
   p.wait_for_timeout(250)
   cols=p.locator('#response option').all_text_contents();assert any(r[0][0] in c for c in cols),cols
   evidence='Worksheet '+path.name+' loaded; '+str(d['rows'])+' source rows; worksheet headers '+', '.join(r[0])
  elif d['lab'].endswith('spc-lab/'):
   p.locator('#studioLaunch').click();p.wait_for_selector('#spcStudio[open]')
   kind='XR' if d['columns']==5 else 'P'
   p.locator('#qc-chart').select_option(kind)
   p.locator('#qc-file').set_input_files(str(path));p.wait_for_function("(n)=>document.getElementById('qc-source').textContent===n",arg=path.name)
   if kind=='XR':
    p.locator('#qc-policy').select_option('freeze');p.locator('#qc-ends').fill('20');p.locator('#qc-mode').select_option('off')
   if not p.locator('#qc-rulebox').evaluate('(e)=>e.open'): p.locator('#qc-rulebox summary').click()
   p.locator('#qc-none').click();p.locator('#qc-on0').check();p.locator('#qc-run').click();p.wait_for_timeout(250)
   assert not p.locator('#qc-error').inner_text().strip(),p.locator('#qc-error').inner_text()
   vals=p.locator('#qc-data').input_value().strip().splitlines();assert len(vals)==len(expected)
   evidence=p.locator('#qc-output').inner_text()[:250].replace('\n',' | ');assert ('3 flagged chart points' if kind=='XR' else '1 flagged chart points') in evidence,evidence
  elif d['lab'].endswith('msa-lab/'):
   p.get_by_role('button',name='Quality tools',exact=False).first.click()
   p.locator('#tool').select_option(label='Analyze Gage R&R worksheet');p.locator('#sheetMethod').select_option(label='ANOVA · retain interaction');p.locator('#width').fill('4')
   textarea=p.locator('#controls textarea').first
   textarea.fill(path.read_text().strip())
   p.locator('#go').click();p.wait_for_timeout(300)
   assert not p.locator('#err').inner_text().strip(),p.locator('#err').inner_text()
   evidence='Crossed R&R worksheet analyzed: '+str(d['rows'])+' readings, 10 parts × 3 appraisers × 2 trials, 4 mm tolerance, retain interaction.'
  else:raise AssertionError(d['lab'])
  assert not errors,(d['file'],errors)
  out.append([d['lesson'],d['file'],d['lab'],d['rows'],'PASS',evidence]);p.close();print(out[-1],flush=True)
 b.close()
 with (OUT/'six-sigma-dataset-browser.csv').open('w',newline='') as f:
  wr=csv.writer(f,lineterminator='\n');wr.writerow(['lesson','file','lab','rows','result','evidence']);wr.writerows(out)
