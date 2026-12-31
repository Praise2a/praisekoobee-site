#!/usr/bin/env python3
"""Native TOC/TPM completion behavior before and after guide enhancement."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import functools,http.server,threading,subprocess,os,json,csv
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*x):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(SITE)));threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}'
rows=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('BROWSER',str(ROOT.parent/'browser-bin/chromium')),args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 for slug,key,control in [('theory-of-constraints','toc.progress.v1','#tc-end'),('total-productive-maintenance','tpm.progress.v1','#tp-end')]:
  assert subprocess.run(['git','diff','--quiet','HEAD','--','praisekoobee-github-pages/lean-sensei/'+slug],cwd=ROOT).returncode==0
  path=SITE/'simulators/guides'/slug/'index.html';prior=subprocess.check_output(['git','show','HEAD:'+str(path.relative_to(ROOT))],cwd=ROOT)
  result={}
  for version in ['baseline','enhanced']:
   c=b.new_context(viewport={'width':1440,'height':900});c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
   if version=='baseline':c.route('**/simulators/guides/'+slug+'/',lambda r:r.fulfill(content_type='text/html',body=prior))
   p=c.new_page();p.goto(base+'/')
   seed=json.dumps(dict(v=1,lessons={'1.1':1735000000000},levels={},mastery={},activities={},practice={},capstone=None,scenarios=[]))
   p.evaluate('([k,v])=>localStorage.setItem(k,v)',[key,seed])
   p.goto(base+'/lean-sensei/'+slug+'/#/sim',wait_until='domcontentloaded')
   link=p.locator('a.pk-course-guide-link[href="/simulators/guides/'+slug+'/"]');link.wait_for()
   before=p.evaluate('(k)=>localStorage.getItem(k)',key)
   with p.expect_popup() as pop:link.click()
   g=pop.value;g.wait_for_load_state('domcontentloaded')
   assert g.locator('#guide-practice').count()==int(version=='enhanced')
   g.close();assert p.evaluate('(k)=>localStorage.getItem(k)',key)==before
   p.locator(control).click();p.wait_for_timeout(250)
   original=json.loads(before);after=json.loads(p.evaluate('(k)=>localStorage.getItem(k)',key))
   if slug=='theory-of-constraints':
    assert len(after['simRuns'])==len(original.get('simRuns',[]))+1
    summary=after.pop('simRuns')[-1];assert summary['t']>1735000000000;summary.pop('t')
    original.pop('simRuns',None)
   else:
    assert after['practice'].pop('simA') is True;original['practice'].pop('simA',None);summary={'practice.simA':True}
   assert original==after
   result[version]=summary;rows.append([slug,version,json.dumps(summary,sort_keys=True),'guide popup byte invariant','all other learner fields invariant','PASS'])
   c.close()
  assert result['baseline']==result['enhanced'],result
 b.close()
out=ROOT/'docs/transformation-20261231/embedded-native-save-r5.csv'
with out.open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['course','version','exact native delta (timestamp excluded)','guide open','other learner fields','result']);w.writerows(rows)
