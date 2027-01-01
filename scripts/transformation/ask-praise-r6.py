#!/usr/bin/env python3
"""Ask Praise integration acceptance; all chat calls mocked; never consumes production quota."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import csv,functools,http.server,json,os,re,threading,subprocess,concurrent.futures
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages'
WIDGET=SITE/'learning-hub/ask-praise/widget.js'
allow=json.loads(re.search(r'resourceTitles=Object.freeze\((\{.*?\})\);',WIDGET.read_text())[1])
INDEX={e['u'] for e in json.loads((SITE/'search/search-index.json').read_text())['entries']}
CAT={e['url'] for e in json.loads((SITE/'simulators/catalog.json').read_text())['entries']}
for url in allow:
 f=SITE/url.split('#')[0].lstrip('/');f=f/'index.html' if f.is_dir() else f
 assert f.is_file(),url
 if '#/sim' in url:assert url in CAT
 if '#technical-workbench' in url:assert 'id="technical-workbench"' in f.read_text()
 if '#pathways' in url:assert 'id="pathways"' in f.read_text()
 for path in ('/lean-games/spc-lab/','/lean-games/msa-lab/','/lean-games/reliability-lab/','/frameworks/dift-index/','/learning-hub/articles/why-strategy-execution-fails/','/six-sigma-sensei/yellow-belt/'):
  assert path in INDEX
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*x):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(SITE)));threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}'
URL='/learning-hub/ask-praise/'
QUERIES=[
 ('Which simulator should I use to understand process variation?','/lean-games/spc-lab/'),
 ('Where should I start learning Six Sigma?','/six-sigma-sensei/'),
 ('Which framework helps prioritize equipment downtime?','/frameworks/dift-index/'),
 ('How do I conduct a measurement system analysis?','/lean-games/msa-lab/'),
 ('What is the difference between strategy planning and deployment?','/learning-hub/articles/why-strategy-execution-fails/'),
 ('Which application teaches preventive maintenance?','/lean-sensei/total-productive-maintenance/#/sim')]
WIDTHS=[int(x) for x in os.getenv('PK_ASK_WIDTHS','320,375,390,430,768,1024,1366,1440,1920').split(',')]
ROWS=[]
HEAD={'Access-Control-Allow-Origin':'*'}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('BROWSER',str(ROOT.parent/'browser-bin/chromium')),args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 for theme in ('light','dark'):
  for width in WIDTHS:
   c=b.new_context(viewport={'width':width,'height':900},reduced_motion='reduce')
   c.add_init_script(f"localStorage.setItem('pk-theme','{theme}');localStorage.setItem('pk-unchanged-probe','keep')")
   c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
   c.route('**/learning-hub/ask-praise/host.json*',lambda r:r.fulfill(json={'status':'active','url':'https://coach.example.workers.dev'}))
   asks=[]
   def chat(r):
    q=r.request.post_data_json
    asks.append(q)
    assert set(q)=={'messages'}
    assert all(set(m)=={'role','content'} for m in q['messages'])
    if q['messages'][-1]['content']=='quota-test':r.fulfill(status=429,json={'error':'rate_limit'},headers=HEAD)
    elif q['messages'][-1]['content']=='unavailable-test':r.fulfill(status=502,json={'error':'model_unavailable'},headers=HEAD)
    else:r.fulfill(json={'answer':'Mocked general AI answer.\n\n<img src=x onerror=alert(1)>','resources':[{'title':'Untrusted title','url':'/lean-sensei/oee-ooe-and-teep/'},{'title':'bad','url':'//evil.test'},{'title':'bad','url':'/not-on-site/'},{'title':'bad','url':'/lean-games/../../../admin'},{'title':'bad','url':'/lean-games/spc-lab/?bad=1'}]},headers=HEAD)
   c.route('https://coach.example.workers.dev/chat',chat)
   p=c.new_page();dialogs=[];errs=[];p.on('dialog',lambda d:(dialogs.append(d.message),d.dismiss()));p.on('pageerror',lambda e:errs.append(str(e)))
   p.goto(base+URL+'?theme='+theme,wait_until='domcontentloaded')
   input=p.locator('#pk-coach-input');input.wait_for()
   def submit(q):
    n=p.locator('.pk-coach-assistant').count()
    input.fill(q);p.locator('.pk-coach-send').click()
    p.wait_for_function('n=>document.querySelectorAll(".pk-coach-assistant").length===n && document.querySelector(".pk-coach-panel").getAttribute("aria-busy")==="false"',arg=min(n+1,6))
    last=p.locator('.pk-coach-assistant').last
    assert last.locator('img').count()==0
    return last
   for i,(q,expected) in enumerate(QUERIES):
    msg=submit(q);links=msg.locator('.pk-coach-links a')
    assert links.first.get_attribute('href')==expected,(q,links.all_text_contents())
    assert 2<=links.count()<=4
    assert msg.locator('.pk-coach-link-note').inner_text().startswith('Optional learning links')
    for a in links.all():
     href=a.get_attribute('href');assert href in allow and a.inner_text()==allow[href]
     assert a.get_attribute('target')=='_blank' and 'noopener' in a.get_attribute('rel')
     assert a.bounding_box()['height']>=44
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    ROWS.append([theme,width,q,expected,links.count(),'PASS'])
   # General question after six learning turns must not inherit unrelated links.
   msg=submit('Why is the sky blue?');assert msg.locator('.pk-coach-links').count()==0
   assert asks[-1]['messages'][-1]=={'role':'user','content':'Why is the sky blue?'}
   assert len(asks[-1]['messages'])<=11
   # Explicit website discovery keeps only exact allowlisted old Worker URLs.
   msg=submit('What resources on this website explain OEE?')
   assert msg.locator('.pk-coach-links a').count()==1,(msg.inner_text(),asks[-1])
   assert msg.locator('.pk-coach-links a').inner_text()==allow['/lean-sensei/oee-ooe-and-teep/']
   p.reload(wait_until='domcontentloaded');p.locator('.pk-coach-assistant').last.wait_for()
   assert p.locator('.pk-coach-assistant').count()==6
   for word,warning in [('quota-test','usage limit'),('unavailable-test','could not complete')]:
    input.fill(word);p.locator('.pk-coach-send').click();p.locator('.pk-coach-status',has_text=warning).wait_for()
    assert input.input_value()==word and p.locator('.pk-coach-assistant').count()==6
   p.locator('.pk-coach-quiet').click();p.locator('.pk-coach-intro').wait_for()
   assert p.evaluate("sessionStorage.getItem('pk.leanCoach.session.v1')")=='[]' and not dialogs
   assert p.evaluate("localStorage.getItem('pk-unchanged-probe')")=='keep'
   msg=submit('Help me write a professional email');assert msg.locator('.pk-coach-links').count()==0
   assert asks[-1]['messages']==[{'role':'user','content':'Help me write a professional email'}]
   assert len(asks)==11,('unexpected API requests',len(asks))
   # Test current theme palette without hardcoded simulator or body palette.
   palette=p.locator('.pk-coach-panel').evaluate("e=>[getComputedStyle(e).backgroundColor,getComputedStyle(e).color]")
   assert palette==(['rgb(255, 252, 247)','rgb(41, 36, 31)'] if theme=='light' else ['rgb(30, 28, 25)','rgb(236, 227, 218)']),palette
   assert not errs,errs
   print('PASS',theme,width,flush=True);c.close()
 # Verify inactive host, floating launcher, nav collision and simulator exclusions.
 c=b.new_context(viewport={'width':390,'height':900})
 c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
 c.route('**/learning-hub/ask-praise/host.json*',lambda r:r.fulfill(json={'status':'unconfigured','url':None}))
 p=c.new_page();p.goto(base+URL);p.locator('.pk-coach-notice').wait_for();assert p.locator('#pk-coach-input').is_disabled()
 c.route('**/learning-hub/ask-praise/host.json*',lambda r:r.fulfill(json={'status':'active','url':'https://coach.example.workers.dev'}))
 p.goto(base+'/learning-hub/');p.locator('.pk-coach-launch').wait_for();p.locator('.pk-coach-launch').click();assert p.locator('.pk-coach-panel').is_visible()
 p.keyboard.press('Escape');assert p.locator('.pk-coach-panel').is_hidden()
 p.locator('#navtoggle').click();assert p.locator('.pk-coach-launch').is_hidden()
 p.locator('#navtoggle').click();assert p.locator('.pk-coach-launch').is_visible()
 for url in ('/lean-games/plant-manager/','/lean-games/spc-lab/','/lean-games/poka-yoke/','/reliabilityworks/','/lean-sensei/standard-work/#/sim'):
  p.goto(base+url,wait_until='domcontentloaded');p.wait_for_timeout(500)
  if p.locator('script[data-pk-coach-loader]').count():p.locator('[data-lean-coach-root]').wait_for(state='attached')
  assert p.locator('.pk-coach-launch').is_hidden(),url
 p.goto(base+'/lean-games/takt-time-challenge/',wait_until='domcontentloaded');assert p.locator('script[data-pk-coach-loader]').count()==0
 p.goto(base+'/');p.locator('.pk-coach-launch').wait_for()
 p.evaluate("()=>{let e=document.createElement('dialog');document.body.append(e);e.showModal()}")
 assert p.locator('.pk-coach-launch').is_hidden()
 p.evaluate("document.querySelector('dialog').close()")
 p.locator('.pk-coach-launch').click()
 p.evaluate("()=>{const b=document.createElement('button');b.id='test-fs';b.textContent='Test fullscreen';b.style='position:fixed;top:120px;left:15px;z-index:999999';b.onclick=()=>document.documentElement.requestFullscreen();document.body.appendChild(b)}")
 p.locator('#test-fs').click();p.wait_for_function('!!document.fullscreenElement')
 assert p.locator('.pk-coach-panel').is_hidden() and p.locator('.pk-coach-launch').is_hidden()
 p.evaluate('document.exitFullscreen()');p.wait_for_function('!document.fullscreenElement')
 p.locator('.pk-coach-launch').wait_for();assert p.locator('.pk-coach-panel').is_hidden()
 c.close();b.close()
out=Path(os.getenv('PK_ASK_REPORT',str(ROOT/'docs/transformation-20261231/ask-praise-r6.csv')))
with out.open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['theme','width','question','verified first link','link count','result']);w.writerows(ROWS)
assert len(ROWS)==len(WIDTHS)*2*len(QUERIES)
print(f'PASS {len(ROWS)} roadmap intent checks; {len(WIDTHS)*2} theme/viewport matrices; chat state/new chat/error and general-topic tests; floating/expanded/menu/Takt exclusions.')
