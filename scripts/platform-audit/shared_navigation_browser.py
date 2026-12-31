#!/usr/bin/env python3
"""Release 6 real-navigation regression matrix in isolated local Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import functools,http.server,threading,csv,os,subprocess,re
root=Path(__file__).resolve().parents[2];site=root/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)))
threading.Thread(target=srv.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(srv.server_port)
results=[];routes=[];screens=root/'docs/platform-audit/screenshots';screens.mkdir(exist_ok=True)
WIDTHS=[320,375,390,430,768,1024,1366,1440,1920,1240]
PRIMARY=['/','/learning-hub/','/simulators/','/search/','/dashboard/']
DYNAMIC=['/about/','/lean-sensei/standard-work/','/six-sigma-sensei/green-belt/','/learning-hub/articles/when-a-good-oee-hides-a-bad-week/']
PROTECTED=['/lean-games/takt-time-challenge/','/lean-games/plant-manager/','/lean-games/statistical-engineering-lab/','/reliabilityworks/']
def go(p,path,theme):
 res=p.goto(base+path+('?theme='+theme if '?' not in path else '&theme='+theme),wait_until='domcontentloaded',timeout=20000);assert res.status==200
def nav_ready(p):
 p.locator('.nav[data-pk-nav-enhanced]').wait_for()
 p.locator('.nav .themetoggle').wait_for()
 assert p.locator('.nav .wrap > ul > li > a.link[href="/simulators/"]').count()==1
 assert p.locator('.nav .wrap > ul > li > a.link[href="/search/"]').count()==1
 assert p.locator('#menu a.m[href="/simulators/"]').count()==1
 assert p.locator('#menu a.m[href="/search/"]').count()==1
 assert p.locator('#dd-hub a[href="/learning-hub/#simulations"]').count()==1
 assert p.locator('#dd-hub a[href="/simulators/"]').count()==1
 assert p.locator('#m-hub a[href="/simulators/"]').count()==1
 assert p.locator('.nav .wrap > ul > li > a.link[href="/dashboard/"]').count()==1
 assert p.locator('#menu a.m[href="/dashboard/"]').count()==1
def bounds(p,width):
 return p.locator('.nav .wrap').evaluate('''(wrap) => {const children=[...wrap.querySelectorAll(':scope > a,:scope > button,:scope > ul > li')].filter(x=>getComputedStyle(x).display!=="none"&&x.getBoundingClientRect().width>0).map(x=>{const r=x.getBoundingClientRect();return {name:x.className||x.tagName,left:r.left,right:r.right,top:r.top,bottom:r.bottom}}).sort((a,b)=>a.left-b.left);return {children,valid:children.every((x,i)=>x.left>=-1&&x.right<=innerWidth+1&&(!i||x.left>=children[i-1].right-2)),width:innerWidth}}''')
def check_dropdown(p,width):
 desktop=not p.locator('#navtoggle').is_visible()
 if desktop:
  t=p.locator('.nav .caret[aria-controls="dd-hub"]');t.focus();t.press('ArrowDown')
  assert t.get_attribute('aria-expanded')=='true'
  assert p.locator('#dd-hub a').first.evaluate('(a)=>a===document.activeElement')
  p.keyboard.press('ArrowDown')
  assert p.locator('#dd-hub a').nth(1).evaluate('(a)=>a===document.activeElement')
  # Every previous destination and added destination remains selectable.
  assert p.locator('#dd-hub a[href="/simulators/"]').is_visible()
  assert p.locator('#dd-hub a[href="/learning-hub/#simulations"]').is_visible()
  box=p.locator('#dd-hub').bounding_box();assert box['x']>=-1 and box['x']+box['width']<=width+1,(width,box)
  p.keyboard.press('Escape');assert t.get_attribute('aria-expanded')=='false' and t.evaluate('(a)=>a===document.activeElement')
 else:
  t=p.locator('#navtoggle');assert t.is_visible()
  t.click();assert t.get_attribute('aria-expanded')=='true'
  assert p.locator('#menu a.m[href="/simulators/"]').is_visible()
  assert p.locator('#menu a.m[href="/search/"]').is_visible()
  assert p.locator('#menu a.m[href="/dashboard/"]').is_visible()
  sub=p.locator('#menu button[aria-controls="m-hub"]');sub.click();assert sub.get_attribute('aria-expanded')=='true'
  assert p.locator('#m-hub a[href="/simulators/"]').is_visible()
  assert p.locator('#m-hub a[href="/learning-hub/#simulations"]').is_visible()
  p.keyboard.press('Escape');assert t.get_attribute('aria-expanded')=='false' and t.evaluate('(a)=>a===document.activeElement')
  assert p.locator('.pk-search-shortcut').is_visible()
  assert p.locator('.pk-search-shortcut').get_attribute('aria-label')=='Search the website'
def actual_clicks(p,width,theme):
 go(p,'/',theme);nav_ready(p)
 if not p.locator('#navtoggle').is_visible():
  p.locator('.nav .wrap > ul > li > a[href="/simulators/"]').click()
 else:
  p.locator('#navtoggle').click();p.locator('#menu a.m[href="/simulators/"]').click()
 p.wait_for_url('**/simulators/');nav_ready(p)
 assert p.locator('.nav .wrap > ul > li > a[href="/simulators/"]').get_attribute('aria-current')=='page'
 assert p.locator('#menu a.m[href="/simulators/"]').get_attribute('aria-current')=='page'
 if not p.locator('#navtoggle').is_visible():p.locator('.nav .wrap > ul > li > a[href="/search/"]').click()
 else:p.locator('.pk-search-shortcut').click()
 p.wait_for_url('**/search/');nav_ready(p)
 assert p.locator('.nav .wrap > ul > li > a[href="/search/"]').get_attribute('aria-current')=='page'
 assert p.locator('#menu a.m[href="/search/"]').get_attribute('aria-current')=='page'
 assert 'Search' in p.title() or p.locator('h1').count()
 if not p.locator('#navtoggle').is_visible():p.locator('.nav .wrap > ul > li > a[href="/dashboard/"]').click()
 else:p.locator('#navtoggle').click();p.locator('#menu a.m[href="/dashboard/"]').click()
 p.wait_for_url('**/dashboard/');nav_ready(p)
 assert p.locator('.nav .wrap > ul > li > a[href="/dashboard/"]').get_attribute('aria-current')=='page'
 assert p.locator('#menu a.m[href="/dashboard/"]').get_attribute('aria-current')=='page'
 assert 'My learning dashboard' in p.locator('h1').inner_text()
 assert 'No account' in p.locator('.dash-local').inner_text()
 p.locator('.dash-crumb a[href="/learning-hub/"]').click()
 p.wait_for_url('**/learning-hub/');nav_ready(p)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 for theme in ['dark','light']:
  for width in WIDTHS:
   c=b.new_context(viewport={'width':width,'height':900 if width>=1240 else 844});p=c.new_page();errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
   for path in PRIMARY:
    go(p,path,theme);nav_ready(p);box=bounds(p,width);assert box['valid'], (theme,width,path,box)
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(theme,width,path,'page overflow')
    if path=='/' and width in (390,1440):
     p.screenshot(path=str(screens/f'nav11-hero-{theme}-{width}.png'))
    if path=='/':
     check_dropdown(p,width)
     if width in (390,1440):
      if not p.locator('#navtoggle').is_visible():p.locator('.nav .caret[aria-controls="dd-hub"]').click()
      else:
       p.locator('#navtoggle').click()
       sub=p.locator('#menu button[aria-controls="m-hub"]')
       if sub.get_attribute('aria-expanded')=='true':sub.click()
      p.wait_for_timeout(100)
      p.screenshot(path=str(screens/f'nav11-open-{theme}-{width}.png'))
      p.keyboard.press('Escape')
   actual_clicks(p,width,theme)
   assert not errs,errs
   results.append([theme,width,len(PRIMARY),'pass','pass','pass','pass'])
   print('matrix',theme,width,'PASS',flush=True);c.close()
 # Existing generated pages use the idempotent dynamic enhancement without rewrites.
 for path in DYNAMIC:
  for width in (390,1440):
   c=b.new_context(viewport={'width':width,'height':900});p=c.new_page();errs=[];p.on('pageerror',lambda e:errs.append(str(e)));go(p,path,'light');nav_ready(p)
   assert bounds(p,width)['valid'],path
   check_dropdown(p,width)
   routes.append([path,width,'enhanced',len(errs),'PASS']);assert not errs,errs
   print('dynamic',path,width,'PASS',flush=True);c.close()
 # Frozen and independent application shells: new links, attributes and CSS do not apply.
 for path in PROTECTED:
  for width in (390,1440):
   c=b.new_context(viewport={'width':width,'height':900});p=c.new_page();errs=[];p.on('pageerror',lambda e:errs.append(str(e)));go(p,path,'light');p.wait_for_timeout(300)
   assert p.locator('.nav[data-pk-nav-enhanced],#menu[data-pk-nav-enhanced],.pk-search-shortcut').count()==0,path
   routes.append([path,width,'protected',len(errs),'PASS']);assert not errs,errs
   print('protected',path,width,'PASS',flush=True);c.close()
 # No-JavaScript fallback: key entry pages retain direct functional navigation.
 for path in PRIMARY:
  ctx=b.new_context(java_script_enabled=False,viewport={'width':390,'height':844});p=ctx.new_page();go(p,path,'dark')
  assert p.locator('.pk-nav-fallback a[href="/simulators/"]').is_visible()
  assert p.locator('.pk-nav-fallback a[href="/search/"]').is_visible()
  assert p.locator('.pk-nav-fallback a[href="/dashboard/"]').is_visible()
  p.locator('.pk-nav-fallback a[href="/dashboard/"]').click();assert '/dashboard/' in p.url
  p.locator('.pk-nav-fallback a[href="/simulators/"]').click();assert '/simulators/' in p.url
  routes.append([path,390,'no-JS fallback',0,'PASS']);ctx.close()
 # All original dropdown paths remain reachable; exercise method and insights
 # keyboard/touch open and close in addition to the Hub matrix.
 ctx=b.new_context(viewport={'width':1440,'height':900});p=ctx.new_page();go(p,'/','dark')
 for k in ('method','insights'):
  t=p.locator('.nav .caret[aria-controls="dd-'+k+'"]');t.focus();t.press('ArrowDown')
  assert t.get_attribute('aria-expanded')=='true'
  assert p.locator('#dd-'+k+' a').first.evaluate('(a)=>a===document.activeElement')
  p.keyboard.press('Escape');assert t.get_attribute('aria-expanded')=='false'
 links=p.locator('.nav a[href],#menu a[href]').evaluate_all('(aa)=>[...new Set(aa.map(a=>a.getAttribute("href")).filter(h=>h.startsWith("/")))]')
 for h in links:
  assert p.request.get(base+h.split('#',1)[0]).ok,h
 print('All desktop/mobile nav destinations HTTP 200:',len(links),flush=True)
 p.set_viewport_size({'width':390,'height':844});p.locator('#navtoggle').click()
 for k in ('method','insights'):
  t=p.locator('#menu .msubt[aria-controls="m-'+k+'"]');t.click()
  assert t.get_attribute('aria-expanded')=='true'
  assert p.locator('#m-'+k+' a').first.is_visible()
  t.click();assert t.get_attribute('aria-expanded')=='false'
 p.keyboard.press('Escape');ctx.close()
 # Menu must not remain body-locked on expanded desktop resize.
 ctx=b.new_context(viewport={'width':390,'height':844});p=ctx.new_page();go(p,'/','dark');p.locator('#navtoggle').click()
 p.set_viewport_size({'width':1440,'height':900});p.wait_for_timeout(100)
 assert p.locator('#menu').get_attribute('hidden') is not None
 assert not p.locator('body').evaluate("(e)=>e.classList.contains('locked')")
 ctx.close();b.close()
for name,header,rs in [('shared-navigation-r11-matrix.csv',['theme','width','pages','bounds','dropdown-keyboard','real-clicks','errors'],results),('shared-navigation-r11-routes.csv',['route','width','mode','uncaught-errors','status'],routes)]:
 with (root/'docs/platform-audit'/name).open('w',newline='') as f:
  wr=csv.writer(f,lineterminator='\n');wr.writerow(header);wr.writerows(rs)
