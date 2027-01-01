"""Verify the owner's four pictured UI surfaces, other editorial controls and contrast."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
import threading,json,os
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages'
class Q(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Q,directory=str(SITE)));threading.Thread(target=srv.serve_forever,daemon=True).start()
base=os.environ.get('PK_TEST_BASE',f'http://127.0.0.1:{srv.server_port}')
meta=json.loads((SITE/'dashboard/curriculum.json').read_text());c=meta['lean'][0];l=c['lessons'][0];sl=meta['sixSigma'][0]['lessons'][0];t=1775005200000
fixture={c['key']:json.dumps({'v':1,'lessons':{l['id']:t},'levels':{},'mastery':{},'activities':{},'practice':{},'capstone':None,'scenarios':[]}), 'pk-ssl-v1':json.dumps({'v':1,'lessons':{sl['id']:t+1000},'migrated':True}), 'pk.simCenter.recent.v1':json.dumps([{'id':'statistical-engineering-lab','at':t}]),'pk.simCenter.favorites.v1':json.dumps(['msa-lab']),'rw.campaign.1':json.dumps({'v':1,'h':5,'done':[0,1]}),'sel.progress':'[0,1,2]'}
def colors(p,selector,role='gold'):
 e=p.locator(selector).first;e.wait_for(state='visible',timeout=30000)
 d=e.evaluate(r"""(e,role)=>{let s=getComputedStyle(e),root=getComputedStyle(document.documentElement),hex=x=>x.toLowerCase().replace('#',''),rgb=x=>{let y=x.match(/[\d.]+/g);return y?y.map(Number):[]};let color=(v)=>{let c=document.createElement('span');c.style.color=v;document.body.append(c);let a=getComputedStyle(c).color;c.remove();return a};let gold=color(root.getPropertyValue('--pk-editorial-gold').trim()),ink=color(root.getPropertyValue('--pk-editorial-action-ink').trim()),fill=color(root.getPropertyValue('--pk-editorial-action').trim());let bg=e;while(bg&&rgb(getComputedStyle(bg).backgroundColor)[3]===0)bg=bg.parentElement;let b=bg?getComputedStyle(bg).backgroundColor:'rgb(255,255,255)';let L=a=>rgb(a).slice(0,3).map(c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4}).reduce((v,c,i)=>v+c*[.2126,.7152,.0722][i],0);let ratio=(Math.max(L(s.color),L(b))+.05)/(Math.min(L(s.color),L(b))+.05);return {color:s.color,bg:s.backgroundColor,expected:role==='gold'?gold:ink,expectedFill:fill,ratio,link:e.getAttribute('href')}}""",role)
 assert d['color']==d['expected'],(selector,d)
 if role=='action' and p.evaluate("document.documentElement.dataset.theme==='light'"):assert d['bg']==d['expectedFill'],(selector,d)
 assert d['ratio']>=4.5,(selector,d)
 return d
rows=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=str(ROOT.parent/'browser-bin/chromium'),args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'],proxy={'server':os.environ['HTTPS_PROXY']} if base.startswith('https') and os.environ.get('HTTPS_PROXY') else None)
 for theme in ['light','dark']:
  for width in [320,390,1440]:
   ctx=b.new_context(viewport={'width':width,'height':900},ignore_https_errors=True)
   ctx.add_init_script(f"localStorage.setItem('pk-theme','{theme}');for(const [k,v] of Object.entries({json.dumps(fixture)}))localStorage.setItem(k,v)")
   p=ctx.new_page();errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
   for path,selectors,ready in [
    ('/learning-hub/',[('.hub-resume-card a','gold'),('a.hub-textlink[href="/dashboard/"]','gold')],'.hub-resume-card a'),
    ('/dashboard/',[('.dash-quick-links a','gold')],'#dash-content:not([hidden])'),
    ('/learning-hub/articles/',[('.pk-insight-categories a:not([aria-current="true"])','gold'),('.pk-insight-searchline button','action')],'.pk-insight-controls'),
    ('/lean-sensei/',[('.pk-training-level','gold'),('.pk-training-card .lsx-go','action')],'.pk-training-card'),
    ('/learning-hub/engineering-lab/',[('.eng-quick-categories button:not([aria-pressed="true"])','gold')],'.eng-quick-categories'),
    ('/simulators/',[('.sim-textlink','gold')],'.sim-textlink'),
    ('/frameworks/g-framework/',[('.pk-fw-practice a','gold')],'.pk-fw-practice'),
    ('/frameworks/dift-index/',[('.pk-dp button[type="reset"]','gold')],'.pk-dp'),
    ('/frameworks/4d-approach/',[('.pk-osdg-label','gold')],'.pk-osdg'),
    ('/leadership-case-studies/',[('.case-link','gold')],'.case-link'),
    ('/lean-games/spc-lab/help.html',[('.pk-lab-study-brief a','gold')],'.pk-lab-study-brief'),
    ('/',[('.pk-sim-level','gold')],'.pk-sim-level')
   ]:
    p.goto(base+path+'?theme='+theme,wait_until='domcontentloaded',timeout=60000)
    p.wait_for_selector(ready,timeout=30000);p.evaluate('document.fonts.ready')
    for sel,role in selectors:
     d=colors(p,sel,role);rows.append([theme,width,path,sel,d,'PASS'])
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(path,width)
    if path=='/learning-hub/':
     assert p.evaluate("(ks)=>ks.every(([k,v])=>localStorage.getItem(k)===v)",list(fixture.items()))
     if theme=='light' and width==1440:p.locator('#continue-learning').screenshot(path='/tmp/palette-hub.png')
    if path=='/dashboard/' and theme=='light' and width==1440:p.locator('.dash-quick-links').first.screenshot(path='/tmp/palette-dashboard.png')
    if path=='/learning-hub/articles/':
     p.locator('.pk-insight-categories a:not([aria-current="true"])').first.click()
     p.wait_for_function("document.querySelector('.pk-insight-categories a[aria-current=true]').textContent.trim()!=='All topics'")
     assert p.locator('#insight-status').inner_text()
     if theme=='light' and width==1440:p.locator('.pk-insight-controls').screenshot(path='/tmp/palette-insights.png')
   # Floating widget: verify UI without using a real model request.
   p.goto(base+'/?theme='+theme,wait_until='domcontentloaded',timeout=60000)
   p.locator('.pk-coach-launch').wait_for(timeout=30000)
   p.locator('.pk-coach-launch').click();p.locator('.pk-coach-panel').wait_for()
   for sel,role in [('.pk-coach-eyebrow','gold'),('.pk-coach-disclaimer a','gold')]:
    d=colors(p,sel,role);rows.append([theme,width,'/ (Ask Praise)',sel,d,'PASS'])
   if theme=='light':
    for sel in ['.pk-coach-mark','.pk-coach-send']:
     d=colors(p,sel,'action');rows.append([theme,width,'/ (Ask Praise)',sel,d,'PASS'])
   if theme=='light' and width==390:p.locator('.pk-coach-panel').screenshot(path='/tmp/palette-coach.png')
   p.get_by_role('button',name='Close chat').click();assert p.locator('.pk-coach-panel').is_hidden()
   assert not errs,errs
   ctx.close()
 b.close()
print(json.dumps(rows,indent=2));print(len(rows),'palette checks passed')
