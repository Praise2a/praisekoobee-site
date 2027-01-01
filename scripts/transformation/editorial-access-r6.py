#!/usr/bin/env python3
"""Editorial 200% root text reflow and genuine touch/keyboard target tests."""
import asyncio,csv,functools,http.server,threading,os
from pathlib import Path
from playwright.async_api import async_playwright
root=Path(__file__).resolve().parents[2];site=root/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)))
threading.Thread(target=srv.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{srv.server_port}'
routes=['/','/advisory/','/about/','/frameworks/','/leadership-case-studies/','/learning-hub/','/learning-hub/articles/','/learning-hub/case-studies/operational-readiness/']
for group in ('frameworks','leadership-case-studies','learning-hub/articles'):
 routes.extend('/'+group+'/'+p.parent.name+'/' for p in sorted((site/group).glob('*/index.html')))
rows=[];fails=[]
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch(executable_path=os.environ.get('BROWSER',str(root.parent/'browser-bin/chromium')),args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
  async def test_theme(t):
   ctx=await b.new_context(viewport={'width':390,'height':850},has_touch=True,reduced_motion='reduce')
   p=await ctx.new_page();p.set_default_timeout(7000)
   await p.route('https://fonts.googleapis.com/**',lambda x:x.abort());await p.route('https://fonts.gstatic.com/**',lambda x:x.abort())
   for r in routes:
    try:
     await p.goto(base+r+'?theme='+t,wait_until='domcontentloaded');await p.evaluate('document.fonts.ready')
     # Isolate text zoom from page-width zoom, preserving all original content.
     await p.evaluate("document.documentElement.style.fontSize='200%'")
     overflow=await p.evaluate('document.documentElement.scrollWidth-innerWidth')
     assert overflow<=1,('text reflow overflow',overflow)
     rows.append((r,t,'200% root text size',overflow,'PASS',''))
    except Exception as e:
     rows.append((r,t,'200% root text size','','FAIL',str(e)));fails.append((r,t,str(e)));print('FAIL',r,t,str(e),flush=True)
   # Finger taps on real touch-capable browser context, plus a hit-test and focus.
   for r,sel in [('/','details#learning-hub>summary'),('/advisory/','.adv-route summary'),('/about/','main details>summary'),('/frameworks/','.pk-fw-support-details>summary'),('/learning-hub/','#objective-1 summary')]:
    try:
     await p.goto(base+r+'?theme='+t,wait_until='domcontentloaded')
     q=p.locator(sel).first;await q.scroll_into_view_if_needed()
     await q.evaluate('(e)=>e.scrollIntoView({block:"center"})')
     assert await q.evaluate('(e)=>{const b=e.getBoundingClientRect();const h=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return e.contains(h)||e===h}')
     await q.focus();assert await q.evaluate('(e)=>document.activeElement===e')
     f=await q.evaluate('(e)=>{const s=getComputedStyle(e);return [s.outlineStyle,s.outlineWidth,s.boxShadow]}')
     before=await q.evaluate('(e)=>e.parentElement.open');await q.tap();assert await q.evaluate('(e)=>e.parentElement.open')!=before
     assert await p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
     rows.append((r,t,'touch tap / keyboard focus / unobscured target',0,'PASS',str(f)))
    except Exception as e:
     rows.append((r,t,'touch tap / keyboard focus','','FAIL',str(e)));fails.append((r,t,str(e)));print('FAIL touch',r,t,str(e),flush=True)
   try:
    r='/frameworks/g-framework/'
    await p.goto(base+r+'?theme='+t,wait_until='domcontentloaded')
    cv=p.locator('#af3d');await cv.evaluate('(e)=>e.scrollIntoView({block:"center"})');await cv.focus();await cv.press('Home')
    await p.wait_for_timeout(100);a=await cv.evaluate('e=>e.toDataURL()');box=await cv.bounding_box();x=box['x']+box['width']/2;y=box['y']+box['height']/2
    assert 0<x<390 and 0<y<850
    cd=await ctx.new_cdp_session(p)
    await cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
    await cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+34,'y':y}]})
    await cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    await p.wait_for_timeout(150);assert a!=await cv.evaluate('e=>e.toDataURL()'),'touch drag no change'
    rows.append((r,t,'canvas touch drag',0,'PASS','Canvas2D chart visual changed'))
   except Exception as e:
    rows.append((r,t,'canvas touch drag','','FAIL',str(e)));fails.append((r,t,str(e)));print('FAIL chart touch',r,t,str(e),flush=True)
   try:
    r='/frameworks/post-at-lab/'
    await p.goto(base+r+'?theme='+t,wait_until='domcontentloaded')
    q=p.locator('.kd-weeks button').nth(1);await q.tap();assert await p.locator('.kd-read strong').inner_text()=='87.0%'
    rows.append((r,t,'chart selector touch tap',0,'PASS','Week 2 actual published example'))
   except Exception as e:
    rows.append((r,t,'chart selector touch tap','','FAIL',str(e)));fails.append((r,t,str(e)));print('FAIL chart tap',r,t,str(e),flush=True)
   await ctx.close()
  await asyncio.gather(*(test_theme(t) for t in ['dark','light']))
  await b.close()
 with (root/'docs/transformation-20261231/editorial-access-r6.csv').open('w',newline='') as f:
  wr=csv.writer(f,lineterminator='\n');wr.writerow(['route','theme','case','overflow','result','detail']);wr.writerows(sorted(rows))
 print('Checks',len(rows),'failures',len(fails),flush=True)
 assert not fails,fails
asyncio.run(main())
