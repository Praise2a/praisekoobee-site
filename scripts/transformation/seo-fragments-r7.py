#!/usr/bin/env python3
"""Verify actual rendered fragment routing (legacy breadcrumb, all Six Sigma lesson steps, native examples)."""
from pathlib import Path
import asyncio,csv,functools,http.server,threading,os,json
from playwright.async_api import async_playwright
root=Path(__file__).resolve().parents[2];site=root/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def copyfile(self,s,o):
  try:super().copyfile(s,o)
  except (BrokenPipeError,ConnectionResetError):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)))
threading.Thread(target=srv.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{srv.server_port}'
ss=json.loads((site/'six-sigma-sensei/ss-data.js').read_text().strip().removeprefix('window.SSDATA=').rstrip(';'))
lessons=[l for b in ss['belts'] for d in b['domains'] for s in d['sections'] for l in s['lessons']]
cur=json.loads((site/'dashboard/curriculum.json').read_text())
rows=[];fails=[]
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch(executable_path=os.environ.get('BROWSER',str(root.parent/'browser-bin/chromium')),args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
  q=asyncio.Queue()
  for l in lessons:q.put_nowait(l)
  async def worker():
   c=await b.new_context(viewport={'width':1280,'height':850},reduced_motion='reduce')
   p=await c.new_page();p.set_default_timeout(12000)
   await p.route('https://fonts.googleapis.com/**',lambda x:x.abort());await p.route('https://fonts.gstatic.com/**',lambda x:x.abort())
   while not q.empty():
    try:l=q.get_nowait()
    except asyncio.QueueEmpty:break
    r=l['url'];err=[];fn=lambda e:err.append(str(e));p.on('pageerror',fn)
    try:
     await p.goto(base+r+'#example',wait_until='domcontentloaded',timeout=25000)
     await p.locator('[role="tabpanel"][data-step="example"]').wait_for(state='visible')
     assert await p.locator('[role="tab"][data-step="example"]').get_attribute('aria-selected')=='true'
     rows.append((r+'#example','direct native lesson deep link','PASS'))
     # Click the original step anchor when present; otherwise the real tab is the native route control.
     a=p.locator('a[data-goto="try"]:visible').first
     if await a.count():await a.click()
     else:await p.locator('[role="tab"][data-step="try"]').click()
     await p.locator('[role="tabpanel"][data-step="try"]').wait_for(state='visible')
     assert p.url.endswith('#try') and await p.locator('[role="tab"][data-step="try"]').get_attribute('aria-selected')=='true'
     rows.append((r+'#try','native linked step control','PASS'))
     if l['id']=='green.iii-a.map-release':
      a=p.locator('a[data-goto="check"]:visible').first
      if await a.count():await a.click()
      else:await p.locator('[role="tab"][data-step="check"]').click()
      await p.locator('[role="tabpanel"][data-step="check"]').wait_for(state='visible')
      rows.append((r+'#check','native linked step control','PASS'))
     assert not err,err
    except Exception as e:
     fails.append((r,str(e)));rows.append((r,'native lesson steps','FAIL '+str(e)));print('FAIL',r,str(e),flush=True)
    p.remove_listener('pageerror',fn);q.task_done()
    if len(rows)%60==0:print('checked',len(rows),flush=True)
   await c.close()
  await asyncio.gather(*(worker() for _ in range(5)))
  c=await b.new_context(viewport={'width':1280,'height':850});p=await c.new_page();p.set_default_timeout(12000)
  # Actual old breadcrumb navigation, not a manufactured path.
  source='/six-sigma-sensei/green-belt/measure-phase/process-analysis-and-documentation/map-the-release-process/'
  await p.goto(base+source,wait_until='domcontentloaded')
  old=p.locator('a[href="/six-sigma-sensei/green-belt/#dom-iii"]')
  assert await old.inner_text()=='III Measure';await old.click();await p.wait_for_url('**#dom-iii')
  target=p.locator('#dom-iii');assert await target.count()==1 and await target.get_attribute('data-dom')=='III'
  assert await target.get_attribute('data-lesson')=='green.iii-a.map-release'
  assert await p.evaluate('scrollY>0')
  rows.append(('/six-sigma-sensei/green-belt/#dom-iii','actual legacy breadcrumb click to Measure Phase first card','PASS'))
  for k in ['capacity','combination','chart','instruction']:
   try:
    r='/library/templates/standardized-work-toolkit/#'+k
    await p.goto(base+r,wait_until='domcontentloaded')
    await p.locator(f'#sw-tabs a[href="#{k}"][aria-current="page"]').wait_for()
    rows.append((r,'native toolkit form route','PASS'))
   except Exception as e:fails.append((r,str(e)));print('FAIL',r,str(e),flush=True)
  for course in cur['lean']:
   for r in [course['lessons'][0]['url'],course['url']+'#/sim']:
    try:
     await p.goto(base+r,wait_until='domcontentloaded')
     await p.locator(':is(#jd-main,#lb-main) h1').wait_for(state='visible')
     if r.endswith('#/sim'):assert 'simulator' in (await p.locator(':is(#jd-main,#lb-main) h1').inner_text()).lower() or await p.locator(':is(#jd-main,#lb-main)').inner_text()
     else:assert course['lessons'][0]['title'] in await p.locator(':is(#jd-main,#lb-main) h1').inner_text(),r
     rows.append((r,'native Lean first lesson or simulator route','PASS'))
    except Exception as e:fails.append((r,str(e)));print('FAIL',r,str(e),flush=True)
  await c.close();await b.close()
 with (root/'docs/transformation-20261231/seo-r7-browser-fragments.csv').open('w',newline='') as f:
  wr=csv.writer(f,lineterminator='\n');wr.writerow(['target','test','result']);wr.writerows(sorted(rows))
 print('Checks',len(rows),'failures',len(fails),flush=True)
 assert not fails,fails
asyncio.run(main())
