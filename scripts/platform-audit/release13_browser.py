#!/usr/bin/env python3
"""Release 13 scoped browser audit of 14 original routes, all required viewports and themes."""
import csv,functools,http.server,os,threading,asyncio
from pathlib import Path
from playwright.async_api import async_playwright
root=Path(__file__).resolve().parents[2];site=root/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def copyfile(self,source,out):
  try:super().copyfile(source,out)
  except (BrokenPipeError,ConnectionResetError):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)));threading.Thread(target=srv.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(srv.server_port)
routes=['/frameworks/']+['/frameworks/'+s+'/' for s in ['g-framework','dift-index','profit','post-at-lab','petrol','higher-sid','4d-approach','scale']]+['/advisory/','/leadership-case-studies/']+['/leadership-case-studies/'+s+'/' for s in ['strategy-deployment','portfolio-management','team-development']]
jobs=[(t,w,r) for t in ['dark','light'] for w in [320,375,390,430,768,1024,1366,1440,1920] for r in routes]
rows=[];failed=[];screens=root/'docs/platform-audit/screenshots';screens.mkdir(exist_ok=True)
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
  queue=asyncio.Queue()
  for j in jobs:queue.put_nowait(j)
  async def worker():
   c=await b.new_context(viewport={'width':1440,'height':900},reduced_motion='reduce')
   p=await c.new_page()
   while not queue.empty():
    try:theme,width,route=queue.get_nowait()
    except asyncio.QueueEmpty:break
    errs=[];f=lambda e:errs.append(str(e))
    p.on('pageerror',f);out='pass';anchor='not-applicable';guide='not-applicable';contact='not-applicable'
    try:
     await p.set_viewport_size({'width':width,'height':900 if width>820 else 844})
     res=await p.goto(base+route+'?theme='+theme,wait_until='domcontentloaded',timeout=25000);assert res.ok
     assert await p.evaluate("document.documentElement.dataset.theme==='light'")== (theme=='light')
     assert await p.locator('main h1').count()==1
     assert await p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),('overflow initial',await p.evaluate('document.documentElement.scrollWidth-innerWidth'))
     if route.startswith('/frameworks/') and route!='/frameworks/':
      assert await p.locator('.method-element-map a').count()>=2,route
      link=p.locator('.method-element-map a').first
      target=await link.get_attribute('href')
      await link.focus();await p.keyboard.press('Enter');await p.wait_for_url('**'+target,timeout=5000)
      assert p.url.endswith(target),(route,target,p.url)
      assert await p.locator(target).count()==1;anchor='pass'
      detail=p.locator('.method-guide-details summary');await detail.focus();await p.keyboard.press('Enter')
      assert await p.locator('.method-guide-details').get_attribute('open') is not None;guide='pass'
      assert await p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),('overflow expanded',await p.evaluate('document.documentElement.scrollWidth-innerWidth'))
      assert await p.locator('.method-action-panel a:visible').evaluate_all('(a)=>a.every(x=>x.getBoundingClientRect().height>=43||x.closest(".method-article-nav"))')
      if width in [390,1440] and route in ['/frameworks/g-framework/','/frameworks/profit/']:
       await p.locator('.method-action-panel').evaluate('(e)=>window.scrollTo(0,e.getBoundingClientRect().top+scrollY-110)')
       name=route.strip('/').replace('/','-')
       await p.screenshot(path=str(screens/f'r13-{name}-{theme}-{width}.png'),timeout=15000)
     elif route=='/advisory/':
      assert await p.locator('.method-advisory-actions').count()==3
      for d in await p.locator('.adv-col details summary').all():
       await d.focus();await p.keyboard.press('Enter')
      assert await p.locator('.adv-col details[open]').count()==3;guide='pass'
      assert await p.locator('.method-engagement-grid li').count()==4
      assert await p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),('overflow advisory expanded',await p.evaluate('document.documentElement.scrollWidth-innerWidth'))
      await p.locator('.method-advisory-actions a[href="#enquire"]').first.focus();await p.keyboard.press('Enter');await p.wait_for_url('**#enquire',timeout=5000)
      assert p.url.endswith('#enquire') and await p.locator('#enquire form').count()==1;contact='pass'
      if width in [390,1440]:
       await p.locator('.method-engagement').evaluate('(e)=>window.scrollTo(0,e.getBoundingClientRect().top+scrollY-110)')
       await p.screenshot(path=str(screens/f'r13-advisory-{theme}-{width}.png'),timeout=15000)
     elif route.startswith('/leadership-case-studies/') and route!='/leadership-case-studies/':
      assert await p.locator('.method-case-facts div').count()==(10 if await p.locator('.case-main').count() else 5)
      if route.endswith('portfolio-management/') and width in [390,1440]:
       await p.locator('.method-case-summary').evaluate('(e)=>window.scrollTo(0,e.getBoundingClientRect().top+scrollY-110)')
       await p.screenshot(path=str(screens/f'r13-case-{theme}-{width}.png'),timeout=15000)
     elif route=='/frameworks/':
      assert await p.locator('.method-context-grid article').count()==3
      assert await p.locator('main a[href="/simulators/"]').count()>=1
     assert not errs,errs
    except Exception as ex:
     out='fail';failed.append((route,theme,width,str(ex)));print('FAIL',route,theme,width,str(ex),flush=True)
    rows.append((route,theme,width,out,anchor,guide,contact,' | '.join(errs) or 'none'))
    p.remove_listener('pageerror',f);queue.task_done()
   await c.close()
  await asyncio.gather(*(worker() for _ in range(3)))
  # Existing interactive diagrams and original HIGHER-SID deep-link control.
  c=await b.new_context(viewport={'width':1440,'height':900},reduced_motion='reduce');p=await c.new_page()
  for route,sel in [('/frameworks/g-framework/','#af3d'),('/frameworks/post-at-lab/','#pal3d')]:
   assert (await p.goto(base+route,wait_until='domcontentloaded')).ok
   canvas=p.locator(sel);await canvas.wait_for(state='visible')
   await canvas.focus();await canvas.evaluate('(e)=>e.scrollIntoView()')
   await p.wait_for_timeout(150)
   before=await canvas.evaluate('(e)=>e.toDataURL()')
   await p.keyboard.press('ArrowRight')
   await p.wait_for_function('(v)=>document.querySelector(v[0]).toDataURL()!==v[1]',arg=[sel,before],timeout=5000)
   print('Original diagram keyboard rotation',route,'PASS',flush=True)
  assert (await p.goto(base+'/frameworks/higher-sid/',wait_until='domcontentloaded')).ok
  await p.locator('a[href="#el-holism"]').first.focus();await p.keyboard.press('Enter');await p.wait_for_url('**#el-holism')
  assert await p.locator('#el-holism').count()==1
  print('Original HIGHER-SID element link PASS',flush=True)
  # Exercise one actual newly linked embedded resource using its original free hash.
  assert (await p.goto(base+'/frameworks/higher-sid/',wait_until='domcontentloaded')).ok
  await p.locator('.method-guide-details summary').click()
  await p.locator('.method-action-panel a[href="/lean-sensei/theory-of-constraints/#/sim"]').click()
  await p.wait_for_url('**/lean-sensei/theory-of-constraints/#/sim')
  await p.locator('#jd-main h1').wait_for(state='visible')
  assert 'simulator' in (await p.locator('#jd-main h1').inner_text()).lower()
  print('Actual linked Lean Sensei free simulator route PASS',flush=True)
  await c.close()
  await b.close()
 with (root/'docs/platform-audit/release13-viewports.csv').open('w',newline='') as f:
  wr=csv.writer(f,lineterminator='\n');wr.writerow(['route','theme','width','result','method_anchor','open_details_keyboard','contact_link','pageerrors']);wr.writerows(sorted(rows))
 print('Completed',len(rows),'render/interaction checks; failures',len(failed),flush=True)
 assert len(rows)==252 and not failed,failed
asyncio.run(main())
