#!/usr/bin/env python3
"""R6 editorial critical routes: all nine widths, both themes, browser interactions."""
import asyncio,csv,functools,http.server,threading,os,subprocess,re,json
from pathlib import Path
from playwright.async_api import async_playwright
root=Path(__file__).resolve().parents[2];site=root/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def copyfile(self,s,o):
  try:super().copyfile(s,o)
  except (BrokenPipeError,ConnectionResetError):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)))
threading.Thread(target=srv.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{srv.server_port}'
routes=['/','/advisory/','/about/','/frameworks/','/leadership-case-studies/','/learning-hub/','/learning-hub/articles/','/learning-hub/case-studies/operational-readiness/']
for group in ('frameworks','leadership-case-studies','learning-hub/articles'):
 routes.extend('/'+group+'/'+p.parent.name+'/' for p in sorted((site/group).glob('*/index.html')))
widths=[320,375,390,430,768,1024,1366,1440,1920]
rows=[];fail=[]
async def toggle(p,sel):
 s=p.locator(sel).first;await s.wait_for(state='visible')
 # Focus and keyboard action for a real native disclosure.
 await s.scroll_into_view_if_needed();await s.focus()
 assert await s.evaluate('(e)=>document.activeElement===e')
 before=await s.evaluate('(e)=>e.parentElement.open')
 await s.press('Enter')
 await p.wait_for_function('(x)=>document.querySelector(x[0]).parentElement.open!==x[1]',arg=[sel,before])
 assert await p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
 await s.press('Enter')
async def check_route(p,r,w):
 if r=='/':
  await toggle(p,'details#learning-hub>summary')
  await toggle(p,'details#home-credentials>summary')
  assert await p.locator('#method .pk-fw').count()==8
  await p.locator('#method .pk-fw').nth(7).focus();assert 'SCALE' in await p.locator('.pk-detail h3').inner_text()
  if w<=430:
   ct=await p.locator('.pk-hero .cta .btn-solid').bounding_box();assert ct['y']+ct['height']<850
  return 'homepage disclosures, method focus, primary action'
 if r=='/advisory/':
  await toggle(p,'.adv-route summary');await toggle(p,'#services details summary')
  if w in [390,1440]:
   for q in await p.locator('.adv-route summary').all():
    await q.focus();await q.press('Enter')
    assert await p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    await q.press('Enter')
   # pre-selection only, no form submission.
   d=p.locator('.adv-route').first;await d.locator('summary').click()
   area=await d.locator('.adv-route__action').get_attribute('data-inquiry-area')
   await d.locator('.adv-route__action').click();assert await p.locator('#eq-area').input_value()==area
  return 'challenge/service disclosures; inquiry category'
 if r=='/about/':
  for i in range(await p.locator('main details>summary').count()):
   q=p.locator('main details>summary').nth(i);await q.focus();await q.press('Enter')
   assert await q.evaluate('(e)=>e.parentElement.open')
   assert await p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   await q.press('Enter')
  return 'credential and professional evidence disclosures'
 if r=='/frameworks/':
  assert await p.locator('.pk-fw-directory-card').count()==8
  if not await p.locator('.pk-fw-support-details').evaluate('(e)=>e.open'):
   await p.locator('.pk-fw-support-details>summary').focus();await p.keyboard.press('Enter')
  for i in [0,7]:
   q=p.locator('.pk-fw-directory-card summary').nth(i);await q.focus();await q.press('Enter')
   assert await q.evaluate('(e)=>e.parentElement.open')
   assert await p.locator('.pk-fw-directory-card').nth(i).locator('details a[href$="#decision-guide"]').is_visible()
   assert await p.evaluate('document.documentElement.scrollWidth<=innerWidth+1');await q.press('Enter')
  return 'support group and core/supporting framework decision disclosure'
 if r.startswith('/frameworks/') and r!='/frameworks/':
  assert await p.locator('#decision-guide').is_visible()
  await toggle(p,'#practice-guide details summary')
  slug=r.split('/')[2]
  if w in [390,1440]:
   if slug=='g-framework':
    cv=p.locator('#af3d');await cv.scroll_into_view_if_needed();await cv.focus();await cv.press('Home');await p.wait_for_timeout(80)
    a=await cv.evaluate('e=>e.toDataURL()');await cv.press('ArrowLeft');await p.wait_for_timeout(80)
    assert a!=await cv.evaluate('e=>e.toDataURL()')
   elif slug=='post-at-lab':
    q=p.locator('.kd-weeks button').nth(1);await q.focus();await q.press('Enter');assert await p.locator('.kd-read strong').inner_text()=='87.0%'
   elif slug=='dift-index':
    await p.locator('input[name=h0]').fill('10');await p.locator('#dift-form button[type=submit]').click()
    assert await p.locator('[data-reason="Reason A"]').get_attribute('data-index')=='3.7';await p.locator('#dift-form button[type=reset]').click()
   elif slug=='scale':
    await p.locator('[data-day="2"]').click();assert abs(float(await p.locator('#scale-results').get_attribute('data-target'))-91.95)<1e-8
   elif slug=='profit':
    await p.locator('#fg-discount').fill('0');assert await p.locator('#fg-a-npv').inner_text()!='—';await p.locator('#fg-reset').click()
   elif slug=='petrol':
    await p.locator('#fg-preset').click();assert '4 of 6' in await p.locator('#fg-count').inner_text();await p.locator('#fg-reset').click()
   elif slug=='4d-approach':
    await p.locator('[data-stage="1"]').click();assert await p.locator('#capital-evidence input[type=checkbox]').count()==4
   elif slug=='higher-sid':
    q=p.locator('[data-element="1"]');await q.focus();await q.press('Enter');assert await q.get_attribute('aria-pressed')=='true'
  return 'technical guide; original framework disclosure and reference control at 390/1440'
 if r=='/leadership-case-studies/':
  assert await p.locator('.case-directory a').count()==3
  return 'three case cards'
 if r.startswith('/leadership-case-studies/'):
  a=p.locator('.case-jump a').last;dest=await a.get_attribute('href');await a.focus();await a.press('Enter');await p.wait_for_url('**'+dest)
  assert await p.locator(dest).count()==1
  return 'case keyboard contents anchor'
 if r=='/learning-hub/':
  await toggle(p,'#objective-1 summary');await toggle(p,'#role-pathways>summary')
  assert await p.locator('.hub-objective').count()==9
  return 'objective and legacy pathway disclosures'
 if r=='/learning-hub/articles/':
  await p.locator('[data-filter="quality-engineering"]').focus();await p.keyboard.press('Enter')
  assert await p.locator('.pk-insight-card:visible').count()==4
  await p.locator('#insight-search').fill('SPC');assert await p.locator('.pk-insight-card:visible').count()==1
  await p.locator('#insight-clear').click();assert await p.locator('.pk-insight-card:visible').count()==27
  return 'category, search, clear'
 if r.startswith('/learning-hub/articles/'):
  a=p.locator('.pk-insight-toc a').last;dest=await a.get_attribute('href');await a.focus();await a.press('Enter');await p.wait_for_url('**'+dest)
  assert await p.locator(dest).count()==1
  return 'article contents anchor'
 return 'original illustrative case render'
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch(executable_path=os.environ.get('BROWSER',str(root.parent/'browser-bin/chromium')),args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
  q=asyncio.Queue()
  for r in routes:
   for t in ['dark','light']:
    for w in widths:q.put_nowait((r,t,w,'portrait'))
   # Landscape on all editorial routes, not simply wide portrait.
   for t in ['dark','light']:q.put_nowait((r,t,844,'landscape'))
  async def worker():
   ctx=await b.new_context(reduced_motion='reduce',has_touch=True)
   p=await ctx.new_page();p.set_default_timeout(7000)
   await p.route('https://fonts.googleapis.com/**',lambda x:x.abort());await p.route('https://fonts.gstatic.com/**',lambda x:x.abort())
   while not q.empty():
    try:r,t,w,orientation=q.get_nowait()
    except asyncio.QueueEmpty:break
    h=390 if orientation=='landscape' else (850 if w<1024 else 900)
    err=[];fn=lambda e:err.append(str(e));p.on('pageerror',fn)
    result='pass';detail='';height='';mh='';overflow=''
    try:
     await p.set_viewport_size({'width':w,'height':h})
     assert (await p.goto(base+r+'?theme='+t,wait_until='domcontentloaded',timeout=25000)).ok
     await p.evaluate('document.fonts.ready')
     assert await p.evaluate("document.documentElement.dataset.theme==='light'")== (t=='light')
     assert await p.locator('main h1').count()==1
     height=await p.evaluate('document.documentElement.scrollHeight')
     mh=await p.locator('main').evaluate('(e)=>Math.round(e.getBoundingClientRect().height)')
     overflow=await p.evaluate('document.documentElement.scrollWidth-innerWidth')
     assert overflow<=1,('initial overflow',overflow)
     detail=await check_route(p,r,w)
     assert await p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'interaction overflow'
     assert not err,err
    except Exception as e:
     result='fail';detail=str(e);fail.append((r,t,w,orientation,detail));print('FAIL',r,t,w,orientation,detail,flush=True)
    rows.append((r,t,w,h,orientation,result,height,mh,round(height/h,2) if height else '',overflow,' | '.join(err),detail))
    p.remove_listener('pageerror',fn);q.task_done()
    if len(rows)%60==0:print('progress',len(rows),flush=True)
   await ctx.close()
  await asyncio.gather(*(worker() for _ in range(6)))
  await b.close()
 out=root/'docs/transformation-20261231/editorial-r6.csv'
 with out.open('w',newline='') as f:
  wr=csv.writer(f,lineterminator='\n');wr.writerow(['route','theme','width','height','orientation','result','document_height','main_height','screens','overflow','pageerrors','detail']);wr.writerows(sorted(rows))
 print('Completed',len(rows),'failures',len(fail),'routes',len(routes),flush=True)
 assert len(rows)==len(routes)*20 and not fail,fail
asyncio.run(main())
