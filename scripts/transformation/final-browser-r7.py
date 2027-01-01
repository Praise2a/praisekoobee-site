"""Integrated local browser smoke, route continuity and responsive entry points.
Run against a committed snapshot via run-final-acceptance.py. Guest profiles only.
"""
import argparse,asyncio,csv,json,os,time,urllib.parse,sys
from pathlib import Path
from playwright.async_api import async_playwright
WIDTHS=(320,375,390,430,768,1024,1366,1440,1920)
KEY_PAGES=['/','/about/','/advisory/','/frameworks/','/contact/','/learning-hub/','/lean-sensei/','/six-sigma-sensei/','/consulting/','/learning-hub/engineering-lab/','/lean-games/','/simulators/','/search/','/dashboard/','/portfolio/','/learning-hub/ask-praise/','/simulators/guides/','/library/','/library/templates/','/library/glossary/','/library/industry-metrics/','/library/qa/','/assessment/','/learning-hub/articles/','/leadership-case-studies/','/reliabilityworks/']
def route(p,site):
 s=p.relative_to(site).as_posix();return '/'+(s[:-10] if s.endswith('index.html') else s)
def write(out,name,rows,fields):
 with (out/name).open('w',newline='',encoding='utf-8') as f:
  w=csv.DictWriter(f,fieldnames=fields,lineterminator='\n');w.writeheader();w.writerows(rows)
async def run(site,base,out,browser_path,through,smoke,workers):
 pages=sorted(route(p,site) for p in site.rglob('*.html'))
 catalog=json.loads((site/'simulators/catalog.json').read_text())['entries'] if (site/'simulators/catalog.json').exists() else []
 labs=[e['url'] for e in catalog if e.get('type') in ('Engineering Lab','Management simulator')]
 keys=[x for x in dict.fromkeys(KEY_PAGES+labs) if x in pages]
 assert len(labs)==13 and len(catalog)>=35,(len(labs),len(catalog))
 if through>=11:assert '/dashboard/' in keys
 if through>=15:assert '/portfolio/' in keys
 # Full mode renders every HTML page plus each key page at 9 widths × themes.
 jobs=[(p,1440,'dark','all-static') for p in (pages if not smoke else keys)]
 jobs += [(p,w,t,'key-width-theme') for p in keys for w in (WIDTHS if not smoke else (390,1440)) for t in ('dark','light')]
 jobs += [(e['url'],1440,'dark','launch:'+e['id']) for e in catalog]
 rows=[];q=asyncio.Queue()
 for job in jobs:q.put_nowait(job)
 async with async_playwright() as pw:
  b=await pw.chromium.launch(executable_path=browser_path,args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
  async def worker():
   # Each worker has a synthetic guest context; fresh contexts for specific
   # course/persistence tests are provided by the dedicated release scripts.
   c=await b.new_context(viewport={'width':1440,'height':900});await c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
   p=await c.new_page()
   while not q.empty():
    try:path,w,theme,kind=q.get_nowait()
    except asyncio.QueueEmpty:break
    errs=[];failed=[];st=time.monotonic();status=None;title='';chars=-1;overflow=-1;final_url='';rendered_theme='';error=''
    fn=lambda e:errs.append(str(e))
    resp=lambda r:failed.append(str(r.status)+' '+r.url.removeprefix(base)) if r.url.startswith(base+'/') and r.status>=400 and not r.url.startswith(base+'/reliabilityworks/api/health') else None
    p.on('pageerror',fn);p.on('response',resp)
    try:
     await p.set_viewport_size({'width':w,'height':900 if w>=1024 else 844})
     # Seed only the synthetic guest preference. Redirect-only pages may
     # discard the query; this avoids inheriting a previous test's theme.
     if p.url.startswith(base+'/'):
      try:await p.evaluate('t=>localStorage.setItem("pk-theme",t)',theme)
      except Exception:pass
     # Use URL parsing so theme query always precedes a course hash.
     u=urllib.parse.urlsplit(base+path);query=urllib.parse.parse_qsl(u.query,keep_blank_values=True);query=[(a,b) for a,b in query if a!='theme']+[('theme',theme)]
     url=urllib.parse.urlunsplit((u.scheme,u.netloc,u.path,urllib.parse.urlencode(query),u.fragment))
     r=await p.goto(url,wait_until='domcontentloaded',timeout=20000);status=r.status if r else 0
     # /library/ is an intentional immediate redirect. Let the actual
     # destination render and settle before measuring or reusing the page.
     if path=='/library/':
      await p.wait_for_url('**/library/glossary/**',timeout=15000)
      await p.wait_for_load_state('domcontentloaded',timeout=15000)
      await p.wait_for_function("document.body && document.body.innerText.length>40",timeout=15000)
      await p.wait_for_function("t=>(document.documentElement.getAttribute('data-theme')||'dark')===t",arg=theme,timeout=10000)
     # Allow existing client-side redirects (e.g. library landing) to settle.
     for attempt in range(3):
      try:
       await p.wait_for_timeout(85)
       a=await p.evaluate('''()=>({title:document.title,chars:document.body?.innerText?.length||0,overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),theme:document.documentElement.getAttribute("data-theme")||"dark"})''')
       title=a['title'];chars=a['chars'];overflow=a['overflow'];rendered_theme=a['theme'];break
      except Exception:
       if attempt==2:raise
     final_url=p.url.removeprefix(base)
     # Key-center setup waits for actual JS readiness (not mere HTTP).
     if path=='/dashboard/' and through>=11:await p.wait_for_selector('#dash-content:not([hidden])',timeout=9000)
     if path=='/simulators/' and through>=5:await p.wait_for_selector('#sim-discovery',timeout=9000)
     if path=='/reliabilityworks/':await p.wait_for_selector('nav button',timeout=9000)
     if path=='/search/' and through>=5:await p.wait_for_selector('main input',timeout=9000)
    except Exception as e:error=str(e)
    finally:
     p.remove_listener('pageerror',fn);p.remove_listener('response',resp)
    # A path can be a redirect. Existing independent games may intentionally
    # not implement full site light/dark color switching; record observed theme.
    theme_supported=kind=='key-width-theme' and (not path.startswith('/lean-games/') or path in ('/lean-games/','/reliabilityworks/'))
    # Independent laboratory shells may deliberately use their own visual
    # system. Theme requests still tested; record observed theme instead of
    # claiming those shell palettes were switched.
    theme_ok=not theme_supported or rendered_theme==theme
    ok=not error and status and 200<=status<400 and bool(title) and chars>40 and overflow<=3 and not errs and not failed and theme_ok
    rows.append(dict(route=path,width=w,requested_theme=theme,visible_theme=rendered_theme,site_theme_gate='PASS' if theme_supported and theme_ok else 'FAIL' if theme_supported else 'native shell or non-matrix',test=kind,http=status,title=title,body_text_chars=chars,overflow_px=overflow,final_url=final_url,page_errors=' | '.join(errs),failed_local_requests=' | '.join(failed),exception=error,elapsed_ms=round((time.monotonic()-st)*1000),result='PASS' if ok else 'FAIL'))
    q.task_done()
    if len(rows)%50==0:print(f"Rendered {len(rows)}/{len(jobs)} cases",flush=True)
   await c.close()
  await asyncio.gather(*(worker() for _ in range(workers)))
  navrows=[]
  # Actual link traversal on new shared navigation for desktop and phone.
  for w in (390,1440):
   for t in ('dark','light'):
    c=await b.new_context(viewport={'width':w,'height':900});await c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort());p=await c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
    note='';ok=False
    try:
     await p.goto(base+'/?theme='+t,wait_until='domcontentloaded')
     await p.wait_for_selector('.nav[data-pk-nav-enhanced]')
     if not await p.locator('#navtoggle').is_visible():
      hub=p.locator('.nav .caret[aria-controls="dd-hub"]');await hub.focus();await hub.press('ArrowDown')
      assert await hub.get_attribute('aria-expanded')=='true'
      await p.keyboard.press('Escape')
      assert await hub.get_attribute('aria-expanded')=='false'
      sim=p.locator('.nav a.link[href="/simulators/"]').first
     else:
      toggle=p.locator('#navtoggle');await toggle.click();assert await toggle.get_attribute('aria-expanded')=='true'
      sub=p.locator('#menu button[aria-controls="m-hub"]');await sub.click();assert await sub.get_attribute('aria-expanded')=='true'
      await p.keyboard.press('Escape');assert await toggle.get_attribute('aria-expanded')=='false'
      await toggle.click();sim=p.locator('#menu a.m[href="/simulators/"]').first
     await sim.click();await p.wait_for_url('**/simulators/')
     if not await p.locator('#navtoggle').is_visible():search=p.locator('.nav a[href="/search/"]:visible').first
     else:search=p.locator('.pk-search-shortcut').first
     await search.click();await p.wait_for_url('**/search/')
     if through>=11:
      # Visibility is checked by opening the appropriate real dropdown/menu.
      if not await p.locator('#navtoggle').is_visible():
       top=p.locator('.nav a[href="/dashboard/"]:visible')
       if not await top.count():await p.locator('.nav .caret[aria-controls="dd-hub"]').click()
       dash=p.locator('.nav a[href="/dashboard/"]:visible').first
      else:
       await p.locator('#navtoggle').click()
       if not await p.locator('#menu a[href="/dashboard/"]:visible').count():await p.locator('#menu button[aria-controls="m-hub"]').click()
       dash=p.locator('#menu a[href="/dashboard/"]:visible').first
      await dash.click();await p.wait_for_url('**/dashboard/');await p.wait_for_selector('#dash-content:not([hidden])')
     assert not errors,errors
     ok=True
    except Exception as e:note=str(e)
    navrows.append(dict(width=w,theme=t,result='PASS' if ok else 'FAIL',errors=' | '.join(errors),detail=note));await c.close()
  await b.close()
 fields=list(rows[0]);write(out,'integrated-browser-r7.csv',rows,fields)
 write(out,'integrated-navigation-r7.csv',navrows,list(navrows[0]))
 fails=[r for r in rows+navrows if r['result']!='PASS']
 print('Rendered',len(rows),'checks,',len(pages),'source HTML routes,',len(keys),'key pages,',len(catalog),'launches and',len(navrows),'actual navigation checks; failures',len(fails),flush=True)
 for r in fails[:40]:print('FAIL',r,flush=True)
 return 1 if fails else 0
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--site',required=True,type=Path);p.add_argument('--base',required=True);p.add_argument('--out',required=True,type=Path);p.add_argument('--browser',required=True);p.add_argument('--through',type=int,default=16);p.add_argument('--smoke',action='store_true');p.add_argument('--workers',type=int,default=4);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
 raise SystemExit(asyncio.run(run(a.site,a.base,a.out,a.browser,a.through,a.smoke,a.workers)))
