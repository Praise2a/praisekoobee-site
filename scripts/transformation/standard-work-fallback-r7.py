"""R7 approved precise Camera hide selector regression: actual WebGL2 and
disabled-WebGL fallback, native simulation metrics, guide and lesson gate."""
from pathlib import Path
from playwright.async_api import async_playwright
import json,os,http.server,threading,functools,asyncio
root=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages';site=Path(os.environ.get('R7_SITE',str(root)))
meta=json.loads((site/'dashboard/curriculum.json').read_text());course=next(x for x in meta['lean'] if x['id']=='standard-work')
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)));threading.Thread(target=srv.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(srv.server_port)
path=course['url'];key=course['key']
async def main():
 async with async_playwright() as w:
  rows=[];sems={'fallback':asyncio.Semaphore(3),'webgl':asyncio.Semaphore(1)}
  browsers={}
  for mode in ('webgl','fallback'):
   args=['--no-sandbox','--disable-dev-shm-usage']+(['--use-angle=swiftshader','--enable-unsafe-swiftshader'] if mode=='webgl' else ['--disable-webgl'])
   browsers[mode]=await w.chromium.launch(executable_path=os.environ['BROWSER'],args=args)
  async def run(mode,theme,width):
   async with sems[mode]:
    c=await browsers[mode].new_context(viewport={'width':width,'height':850 if width<1000 else 900});p=await c.new_page();err=[];p.on('pageerror',lambda e:err.append(str(e)))
    await p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
    r=await p.goto(base+path+'?theme='+theme+'#/sim',wait_until='domcontentloaded');assert r.ok
    tab=p.get_by_role('tab',name='3D cell')
    if await tab.count():await tab.click()
    chart=p.locator('.sw-f3-chart');await chart.wait_for()
    cam=p.locator('.sw-f3 [role=group][aria-label=Camera]')
    if mode=='webgl':
     can=p.locator('.sw-f3-view canvas').first;await can.wait_for(timeout=20000)
     assert await can.evaluate('e=>!!e.getContext("webgl2")')
     assert await cam.is_visible()
    else:
     await p.wait_for_function("document.querySelector('.sw-f3-fb')?.textContent.includes('3D is not available')")
     assert await cam.is_hidden() and await p.locator('.sw-f3-view').is_hidden()
    assert await chart.is_visible() and await chart.get_attribute('role')=='group'
    assert await chart.locator('.sw-ch-row').count()>0
    guide=p.locator('a[href="/simulators/guides/standard-work/"]').first;assert await guide.count() and await guide.is_visible()
    res=await p.request.get(base+'/simulators/guides/standard-work/');assert res.ok
    before=await p.evaluate('(k)=>localStorage.getItem(k)',key)
    await p.locator('select[data-s="speed"]').select_option('6')
    await p.locator('button[data-a="runA"]').click()
    await p.locator('.sw-f3-res table').wait_for(timeout=60000)
    table=await p.locator('.sw-f3-res table').inner_text()
    assert 'Cell cycle' in table and 'Meets takt' in table
    assert await p.evaluate('(k)=>localStorage.getItem(k)',key)==before
    assert await p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(mode,theme,width,await p.evaluate('document.documentElement.scrollWidth'))
    table_region=p.locator('.sw-f3-res .jd-tablewrap');assert await table_region.get_attribute('role')=='region' and await table_region.get_attribute('tabindex')=='0'
    overflow=await table_region.evaluate('e=>e.scrollWidth>e.clientWidth+1')
    if overflow:
     await table_region.focus();assert await table_region.evaluate('e=>e===document.activeElement')
     await table_region.press('ArrowRight')
     await p.wait_for_function('e=>e.scrollLeft>0',arg=await table_region.element_handle(),timeout=5000)
    # No simulated cycle can bypass the original native lesson gate.
    locked=next(x['id'] for x in course['lessons'] if x['id'].startswith('2.'))
    await p.evaluate('(id)=>location.hash="#/lesson/"+id',locked)
    await p.wait_for_timeout(180)
    assert not await p.locator('#mk').count()
    assert await p.evaluate('(k)=>localStorage.getItem(k)',key)==before
    assert not err,(mode,theme,width,err)
    rows.append({'mode':mode,'theme':theme,'width':width,'actual_chart_visible':True,'camera_visibility':'visible' if mode=='webgl' else 'hidden','native_run_completed':True,'result_table':table,'keyboard_scroll_region':True,'internally_scrollable_table':overflow,'guide_status':res.status,'native_lesson_key_unchanged':True,'native_lesson_gate_preserved':True,'no_page_errors':True})
    print(mode,theme,width,'PASS',flush=True)
    out=Path(os.environ.get('R7_EVIDENCE',str(root.parent/'docs/transformation-20261231')));(out/'standard-work-fallback-r7-partial.json').write_text(json.dumps(rows,indent=2))
    await c.close()
  await asyncio.gather(*(run(mode,theme,width) for mode in ('fallback','webgl') for theme in ('light','dark') for width in (320,390,1440)))
  for b in browsers.values():await b.close()
 assert len(rows)==12
 # Compare actual native calculated output across all viewport/theme/render modes.
 assert len({x['result_table'] for x in rows})==1,rows
 out=Path(os.environ.get('R7_EVIDENCE',str(root.parent/'docs/transformation-20261231')));(out/'standard-work-fallback-r7.json').write_text(json.dumps(rows,indent=2))
 (out/'standard-work-fallback-r7-partial.json').unlink(missing_ok=True)
 print('12/12 actual native runs, identical metrics, guide, storage and gate parity.')
asyncio.run(main())
