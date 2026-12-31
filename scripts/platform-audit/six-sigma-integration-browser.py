#!/usr/bin/env python3
"""Local rendered verification of every released Six Sigma lesson, isolated guest state."""
from pathlib import Path
import os,json,csv,asyncio,http.server,threading,functools,re,unicodedata
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parents[2]; SITE=ROOT/'praisekoobee-github-pages'; SS=SITE/'six-sigma-sensei'; OUT=ROOT/'docs/platform-audit'
ss=json.loads((SS/'ss-data.js').read_text().strip().removeprefix('window.SSDATA=').rstrip(';'))
contexts=json.loads((SS/'ss-lesson-practice.json').read_text())['lessons']
lessons=[{**l,'belt':b['id']} for b in ss['belts'] for d in b['domains'] for s in d['sections'] for l in s['lessons']]
old={r['lesson_id']:r for r in csv.DictReader((OUT/'six-sigma-lesson-audit.csv').open())}
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def handle(self):
  try:super().handle()
  except (BrokenPipeError,ConnectionResetError):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(SITE)));threading.Thread(target=srv.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(srv.server_port)
WIDTHS=[320,375,390,430,768,1024,1366,1440,1920]
async def main():
 async with async_playwright() as w:
  browser=await w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
  async def inspect(page,l,width,theme):
   res=await page.goto(base+l['url']+('?theme='+theme if theme else ''),wait_until='domcontentloaded',timeout=20000)
   assert res and res.ok,l['url']; await page.wait_for_selector('.ss-main h1');await page.wait_for_function("window.SSCore && document.getElementById('p-check')")
   assert unicodedata.normalize('NFKC',await page.locator('.ss-main h1').inner_text())==unicodedata.normalize('NFKC',l['title']),(l['id'],await page.locator('.ss-main h1').inner_text())
   assert await page.locator('[data-ssl-mark]').count()>=1
   item=contexts.get(l['id'])
   card=page.locator('[data-ss-practical-links]')
   if item:
    await card.wait_for(timeout=10000);assert await card.get_attribute('data-ss-practical-links')==l['id']
    hrefs=await card.locator('a').evaluate_all('(a)=>a.map(x=>x.getAttribute("href"))')
    assert hrefs==[x['url'] for x in item.get('links',[])]+['/six-sigma-sensei/'+x['file'] for x in item.get('datasets',[])]+['/six-sigma-sensei/'+x['file'] for x in item.get('worksheets',[])],(l['id'],hrefs)
    assert await card.evaluate('(e)=>e.scrollWidth<=e.clientWidth+1'),(width,l['id'],'practice card overflow')
   else:assert await card.count()==0
   qcount=await page.locator('#p-check fieldset[data-q]').count()
   expected=int(old[l['id']]['assessment_evidence'].split()[0]);assert qcount==expected
   intro=await page.locator('#p-check > p').first.text_content()
   if 'retrieval copy says five' in old[l['id']]['gaps']:
    terms=['zero','one','two','three','four','five','six','seven','eight','nine','ten']
    assert intro.startswith(terms[qcount].capitalize()+' questions'),(l['id'],intro,qcount)
   return [l['id'],l['belt'],l['url'],width,theme or 'default',len(item.get('links',[])) if item else 0,len(item.get('datasets',[]))+len(item.get('worksheets',[])) if item else 0,qcount,'PASS']
  # Each worker has a distinct context; no real student data, no completion writes.
  sem=asyncio.Semaphore(5)
  async def job(l):
   async with sem:
    c=await browser.new_context(viewport={'width':1440,'height':900});p=await c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
    try:
     a=await inspect(p,l,1440,None)
     assert not errors,(l['id'],errors)
     return a
    finally:await c.close()
  allrows=await asyncio.gather(*(job(l) for l in lessons))
  # One topic per belt, including documented application controls and synthetic exercises.
  targets=[next(l for l in lessons if l['id']==id) for id in ['yellow.i-a.variation-customer','green.iv-a.correlation-and-regression','black.vii.interaction','master.vi-b.logistic-regression-binary-ordinal-and-nominal']]
  layoutrows=[]
  async def layout(l,width,theme):
   async with sem:
    c=await browser.new_context(viewport={'width':width,'height':900});p=await c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
    try:
     a=await inspect(p,l,width,theme)
     assert not errors,(l['id'],theme,width,errors)
     overflow=await p.evaluate('document.documentElement.scrollWidth-innerWidth')
     a+=[overflow]
     # The new aside must be accessible independent of the existing chart scroll regions.
     if l['belt']=='green' and width==390 and theme=='light' or l['belt']=='master' and width==1440 and theme=='dark':
      await p.locator('[data-ss-practical-links]').scroll_into_view_if_needed()
      await p.locator('[data-ss-practical-links]').screenshot(path=str(OUT/f'six-sigma-practice-{theme}-{width}.png'))
     return a
    finally:await c.close()
  layoutrows=await asyncio.gather(*(layout(l,x,theme) for l in targets for x in WIDTHS for theme in ('light','dark')))
  await browser.close()
 fields=['lesson_id','belt','route','width','theme','contextual_link_count','new_download_count','retrieval_question_count','result']
 for name,records,cols in [('six-sigma-all-lessons-browser.csv',allrows,fields),('six-sigma-responsive-browser.csv',layoutrows,fields+['document_overflow_px'])]:
  with (OUT/name).open('w',newline='') as f:
   wr=csv.writer(f,lineterminator='\n');wr.writerow(cols);wr.writerows(records)
 print('PASS',len(allrows),'released lesson renders and',len(layoutrows),'responsive belt/width/theme cases. Context links, download routes and retrieval counts verified. Existing document-overflow readings:',[(r[0],r[3],r[4],r[-1]) for r in layoutrows if r[-1]>3],flush=True)
asyncio.run(main())
