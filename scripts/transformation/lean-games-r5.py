"""All ten existing applications: responsive guide/launch/brief regression."""
from pathlib import Path
from lxml import html
from playwright.sync_api import sync_playwright
import os,subprocess,http.server,threading,functools,json,hashlib
root=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages'
names=['lean-factory-floor','one-piece-flow','smed-changeover','jidoka-andon','value-stream-map','5s-workplace','run-the-funnel','heijunka-production-leveling','poka-yoke','takt-time-challenge']
base_commit='7c45456'
# R5 begins after verified R4. Compare changed app entry with R4; all runtime
# modules, guide pages and frozen Takt tree must match.
for n in names:
 rel=f'praisekoobee-github-pages/lean-games/{n}'
 changed=subprocess.check_output(['git','diff','--name-only',base_commit,'--',rel]).decode().splitlines()
 assert changed==([] if n=='takt-time-challenge' else [rel+'/index.html']),(n,changed)
 old=html.fromstring(subprocess.check_output(['git','show',base_commit+':'+rel+'/index.html']))
 new=html.parse(str(root/'lean-games'/n/'index.html'))
 assert old.xpath('//script/@src')==new.xpath('//script/@src')
 assert old.xpath('//script/text()')==new.xpath('//script/text()')
 assert set(old.xpath('//*[@id]/@id'))<=set(new.xpath('//*[@id]/@id'))
 assert old.xpath('//a/@href')==new.xpath('//a/@href')
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_address[1])
results=[]; widths=[320,375,390,430,768,1024,1366,1440,1920]
chrome=os.environ.get('CHROMIUM',str(root.parents[1]/'browser-bin/chromium'))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=chrome,args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
 for theme in ['light','dark']:
  for w in widths:
   ctx=b.new_context(viewport={'width':w,'height':850},reduced_motion='reduce')
   ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
   p=ctx.new_page();p.set_default_timeout(30000)
   errors=[];p.on('pageerror',lambda x:errors.append(str(x)))
   def no_overflow():
    return p.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
   for n in names:
    url=base+'/lean-games/'+n+'/'
    guide=base+('/simulators/guides/takt-time-challenge/' if n=='takt-time-challenge' else '/lean-games/'+n+'/help.html')
    errors.clear()
    if w in (390,1440):
     p.goto(base+'/lean-games/?theme='+theme,wait_until='domcontentloaded')
     p.locator(f'.lg-card[href="/lean-games/{n}/"]').click()
     assert p.url==url
     p.wait_for_load_state("domcontentloaded")
    else:assert p.goto(url+'?theme='+theme,wait_until='domcontentloaded').ok
    assert p.title() and (p.locator('h1').first.count()==1 or n=='takt-time-challenge'),(n,theme,w,p.url)
    assert no_overflow(),(n,theme,w,'launch',p.evaluate('document.documentElement.scrollWidth'))
    if n!='takt-time-challenge':
     brief=p.locator('.lg-study-brief');assert brief.count()==1
     brief.locator('summary').click();assert brief.locator('dl').is_visible()
     assert brief.locator('dt').count()==7
     assert no_overflow(),(n,theme,w,'brief open',p.evaluate('document.documentElement.scrollWidth'))
     brief.locator('summary').click();assert not brief.locator('dl').is_visible()
     assert p.locator('.lg-guidebar a').is_visible()
     if w in (390,1440):
      with p.expect_popup() as popup:p.locator('.lg-guidebar a').click()
      g=popup.value;g.wait_for_load_state('domcontentloaded');assert g.url==guide;g.close()
    else:assert p.locator('.lg-study-brief').count()==0
    assert not errors,(n,theme,w,errors)
    assert p.goto(guide+'?theme='+theme,wait_until='domcontentloaded').ok
    assert no_overflow(),(n,theme,w,'guide')
    assert p.locator('h1').count()==1
    assert p.locator('.chapter').count()>=6 or p.locator('section').count()>=6
    if w in (390,1440):
     # Actual guide return link exists, checked on each width/theme without resetting game state.
     anchors=p.locator('a[href]').evaluate_all('els=>els.map(a=>a.href)')
     assert any(a.rstrip('/')==url.rstrip('/') or a==url+'index.html' for a in anchors),n
    assert not errors,(n,theme,w,errors)
    results.append({'game':n,'theme':theme,'width':w,'launch':True,'entry_brief':n!='takt-time-challenge','guide':True,'overflow':False,'js_errors':0})
   print(theme,w,'10 games + guides, open/close briefs PASS',flush=True)
   ctx.close()
 b.close()
server.shutdown()
Path('/tmp/lean-games-r5.json').write_text(json.dumps(results,indent=2))
print('PASS',len(results),'launch/guide responsive cases; 9 opt-in brief open/closed, frozen Takt runtime unchanged')
