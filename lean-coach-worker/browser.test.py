"""Test actual site entry points with mocked HTTP transport, never imply real model verified."""
from playwright.sync_api import sync_playwright
import json, pathlib, threading, http.server, functools
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory='praisekoobee-github-pages'))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
path='/learning-hub/ask-praise/'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=str(pathlib.Path('../browser-bin/chromium').resolve()),args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in (320,390,768,1440):
  for theme in ('light','dark'):
   ctx=browser.new_context(viewport={'width':width,'height':800})
   ctx.add_init_script(f"localStorage.setItem('pk-theme','{theme}');localStorage.setItem('pk-unchanged-probe','keep')")
   ctx.route('**/host.json*',lambda r:r.fulfill(json={'status':'unconfigured','url':None}))
   page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(base+path);page.locator('.pk-coach-notice').wait_for()
   assert page.locator('#pk-coach-input').is_disabled()
   assert page.locator('.pk-coach-panel').is_visible()
   assert page.locator('h1').inner_text()=='Ask Praise'
   assert page.locator('.pk-coach-title').inner_text()=='Ask Praise'
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(width,theme,'inactive overflow')
   ctx.route('**/host.json*',lambda r:r.fulfill(json={'status':'active','url':'https://coach.example.workers.dev'}))
   asks=[]
   def chat(r):
    asks.append(r.request.post_data_json)
    if 'limit' in asks[-1]['messages'][-1]['content']:r.fulfill(status=429,json={'error':'rate_limit'},headers={'Access-Control-Allow-Origin':'*'})
    else:r.fulfill(json={'answer':'Worked answer.\n\n<img src=x onerror=alert(1)>','resources':[{'title':'OEE','url':'/lean-sensei/oee-ooe-and-teep/'},{'title':'bad','url':'//evil.test'}]},headers={'Access-Control-Allow-Origin':'*'})
   ctx.route('https://coach.example.workers.dev/chat',chat)
   page.reload();page.locator('#pk-coach-input').wait_for()
   page.locator('#pk-coach-input').fill('Why is the sky blue?');page.locator('#pk-coach-input').press('Enter')
   page.locator('.pk-coach-assistant').wait_for();assert asks[-1]['messages']==[{'role':'user','content':'Why is the sky blue?'}]
   assert page.locator('.pk-coach-assistant img').count()==0 and page.locator('.pk-coach-links a').count()==0
   page.locator('#pk-coach-input').fill('Why red at sunset?');page.locator('.pk-coach-send').click()
   page.wait_for_function("document.querySelectorAll('.pk-coach-assistant').length===2")
   assert len(asks[-1]['messages'])==3
   page.reload();page.wait_for_function("document.querySelectorAll('.pk-coach-assistant').length===2")
   page.locator('#pk-coach-input').fill('limit');page.locator('.pk-coach-send').click();page.locator('.pk-coach-status',has_text='usage limit').wait_for()
   assert page.locator('#pk-coach-input').input_value()=='limit';assert page.locator('.pk-coach-assistant').count()==2
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(width,theme,'active overflow')
   # Confirm actual computed theme colors, including the title/control area.
   colors=page.evaluate("""() => Object.fromEntries(['.pk-coach-panel','.pk-coach-top','.pk-coach-input','.pk-coach-send','.pk-coach-state','.pk-coach-title','.pk-coach-body p'].map(s=>{const c=getComputedStyle(document.querySelector(s));return [s,[c.backgroundColor,c.color,c.backgroundImage]]}))""")
   expected_bg='rgb(255, 252, 247)' if theme=='light' else 'rgb(30, 28, 25)'
   expected_top='rgb(245, 241, 234)' if theme=='light' else 'rgb(22, 21, 19)'
   expected_text='rgb(41, 36, 31)' if theme=='light' else 'rgb(236, 227, 218)'
   assert colors['.pk-coach-panel'][:2]==[expected_bg,expected_text],colors
   assert colors['.pk-coach-top'][:2]==[expected_top,expected_text],colors
   assert colors['.pk-coach-body p'][1]==expected_text,colors
   assert colors['.pk-coach-send'][0] in ('rgb(9, 109, 100)','rgb(7, 87, 79)') if theme=='light' else ('linear-gradient' in colors['.pk-coach-send'][2] or colors['.pk-coach-send'][0]=='rgb(224, 199, 134)'),colors
   # Reuse the same open chat, with the actual theme toggle.
   page.evaluate("(theme)=>{if(theme==='light')document.documentElement.removeAttribute('data-theme');else document.documentElement.setAttribute('data-theme','light')}",theme)
   other_bg='rgb(30, 28, 25)' if theme=='light' else 'rgb(255, 252, 247)'
   assert page.locator('.pk-coach-panel').evaluate("(e)=>getComputedStyle(e).backgroundColor")==other_bg
   page.evaluate("(theme)=>{if(theme==='light')document.documentElement.setAttribute('data-theme','light');else document.documentElement.removeAttribute('data-theme')}",theme)
   assert page.evaluate("localStorage.getItem('pk-unchanged-probe')")=='keep'
   dialogs=[];page.on('dialog',lambda d:(dialogs.append(d.message),d.dismiss()))
   page.locator('.pk-coach-quiet').click();page.locator('.pk-coach-intro').wait_for();assert page.locator('.pk-coach-assistant').count()==0
   assert not dialogs,dialogs
   assert page.locator('#pk-coach-input').input_value()==''
   assert page.evaluate("sessionStorage.getItem('pk.leanCoach.session.v1')")== '[]'
   assert page.locator('.pk-coach-status').inner_text()=='New chat started.'
   assert page.locator('#pk-coach-input').evaluate('(e)=>document.activeElement===e')
   page.reload();page.locator('.pk-coach-intro').wait_for();assert page.locator('.pk-coach-assistant').count()==0
   page.locator('#pk-coach-input').fill('A fresh conversation');page.locator('.pk-coach-send').click();page.locator('.pk-coach-assistant').wait_for()
   assert asks[-1]['messages']==[{'role':'user','content':'A fresh conversation'}];assert not dialogs
   page.locator('.pk-coach-quiet').click();page.locator('.pk-coach-intro').wait_for()
   if width==1440 and theme=='light':page.screenshot(path='/tmp/lean-coach-preview.png',full_page=True)
   assert not errors,errors
   ctx.close()
 # Real site pages and exclusions.
 ctx=browser.new_context(viewport={'width':1365,'height':850});ctx.route('**/host.json*',lambda r:r.fulfill(json={'status':'unconfigured','url':None}));page=ctx.new_page()
 page.goto(base+'/learning-hub/ask-lean-sensei/?v=legacy#help');page.wait_for_url('**/learning-hub/ask-praise/?v=legacy#help');assert page.locator('h1').inner_text()=='Ask Praise'
 page.goto(base+'/learning-hub/');page.wait_for_timeout(500);assert page.locator('.pk-coach-launch').count()==0
 ctx.route('**/host.json*',lambda r:r.fulfill(json={'status':'active','url':'https://coach.example.workers.dev'}))
 for url in ('/','/learning-hub/','/lean-sensei/standard-work/','/library/templates/standardized-work-toolkit/'):
  page.goto(base+url);page.locator('.pk-coach-launch').wait_for();assert 'Ask Praise' in page.locator('.pk-coach-launch').inner_text();page.locator('.pk-coach-launch').click();assert page.locator('.pk-coach-panel').is_visible()
  page.locator('.pk-coach-close').click();assert page.locator('.pk-coach-panel').is_hidden()
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),url
  page.locator('.pk-coach-launch').click()
  assert page.locator('.pk-coach-panel').evaluate("(e)=>getComputedStyle(e).backgroundColor")=='rgb(30, 28, 25)'
  page.locator('.pk-coach-close').click()
  if url=='/learning-hub/':assert page.locator('[data-lean-coach-feature]').is_visible();assert page.locator('#dd-hub a[href="/learning-hub/ask-praise/"]').count()==1
 page.goto(base+'/lean-games/plant-manager/');page.locator('[data-lean-coach-root]').wait_for(state='attached');assert page.locator('.pk-coach-launch').is_hidden()
 page.goto(base+'/lean-games/takt-time-challenge/');page.wait_for_timeout(500);assert page.locator('script[data-pk-coach-loader]').count()==0;assert page.locator('.pk-coach-launch').count()==0
 page.goto(base+'/lean-sensei/standard-work/#/sim');page.locator('[data-lean-coach-root]').wait_for(state='attached');assert page.locator('.pk-coach-launch').is_hidden()
 browser.close()
 print('PASS 8 theme/viewport chat states; multi-turn, retry, privacy, resource/XSS validation, new chat; 4 entry pages, inactive gate, Takt and simulator exclusion')
