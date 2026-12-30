"""Both site modes, all simulator screens, preference sync, 3D and expanded view."""
import json,sys,os
from pathlib import Path
from playwright.sync_api import sync_playwright
url,chrome=sys.argv[1:3]
out=Path(os.environ.get('RW_THEME_PREVIEWS','/tmp/rw-theme-preview'));out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=chrome,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 c=b.new_context(viewport={'width':1440,'height':960});p=c.new_page()
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(url+'?theme=light');p.wait_for_selector('nav button');p.evaluate('document.fonts.ready')
 p.wait_for_timeout(600)
 assert p.evaluate("localStorage.getItem('pk-theme')==='light' && document.documentElement.dataset.rwTheme==='light'")
 assert p.evaluate("document.fonts.check('16px PK Inter')")
 assert p.evaluate("getComputedStyle(document.body).backgroundColor")== 'rgb(245, 248, 250)'
 def nav(s):p.locator('nav button[data-v="'+s+'"]').click()
 entries=p.locator('nav button').evaluate_all('(els)=>els.map(e=>e.dataset.v)')
 print('Screens',len(entries),flush=True)
 results=[]
 for mode in ['light','dark']:
  if mode=='dark':
   p.locator('#rwThemeToggle').click();assert p.evaluate("localStorage.getItem('pk-theme')==='dark' && document.documentElement.dataset.rwTheme==='dark'")
   assert p.evaluate("getComputedStyle(document.body).backgroundColor")== 'rgb(22, 21, 19)'
  for width in [1440,390,320]:
   p.set_viewport_size({'width':width,'height':950 if width>1000 else 844})
   for tab in entries:
    nav(tab)
    if tab=='FMEA & RCM':
     assert p.evaluate("Array.from(document.querySelectorAll('.rxmatrix small')).every(x=>getComputedStyle(x).color===getComputedStyle(x.closest('.rxmatrix')).color)")
    if tab=='Planner':
     assert p.evaluate("!document.querySelector('.axis')||getComputedStyle(document.querySelector('.axis')).color===getComputedStyle(document.querySelector('#page p')||document.body).color||getComputedStyle(document.querySelector('.axis')).color!== 'rgb(56, 80, 99)'")
    width_actual=p.evaluate('document.documentElement.scrollWidth')
    if width_actual>width+1:
     off=p.evaluate("Array.from(document.querySelectorAll('#page *')).filter(e=>e.getBoundingClientRect().right>innerWidth+1&&!e.closest('.scroll,.analytical-chart,.academy-table')).map(e=>({tag:e.tagName,id:e.id,c:e.className?.baseVal||e.className,right:Math.round(e.getBoundingClientRect().right)})).slice(0,8)")
     results.append((mode,width,tab,width_actual,off))
    if width==1440 and tab in ['Plant overview','Home','Statistics','Academy','Work orders','Scorecard']:
     p.screenshot(path=str(out/(mode+'-'+tab.replace(' ','-')+'.png')))
   # expanded stage return, no active control covered
   nav('Plant overview')
   p.locator('#plant button',has_text='Expand view').click();p.wait_for_selector('#plant.facility-expanded')
   p.keyboard.press('Escape');assert not p.locator('#plant.facility-expanded').count()
   if width==390:p.screenshot(path=str(out/(mode+'-mobile.png')))
  print(mode,'navigation tested',len(entries)*3,'states',flush=True)
 # persisted site key and cross-tab storage sync
 p.set_viewport_size({'width':1440,'height':900});p.reload();p.wait_for_selector('nav button')
 assert p.evaluate("document.documentElement.dataset.rwTheme==='dark'")
 q=c.new_page();q.goto(url+'?theme=light')
 p.wait_for_function("document.documentElement.dataset.rwTheme==='light'")
 assert not errors,errors
 assert not results,results
 print('PASS: all',len(entries)*6,'light/dark responsive screen states and expanded return; Inter loaded; preference persisted and cross-tab synchronized.')
 b.close()
