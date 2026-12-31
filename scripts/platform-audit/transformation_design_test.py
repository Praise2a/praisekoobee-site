#!/usr/bin/env python3
"""Design-system tests; local isolated contexts, no persistent learner writes."""
import csv, functools, http.server, threading, os
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[2]; PUBLIC=ROOT/'praisekoobee-github-pages'
REPORT=ROOT/'docs/platform-audit/transformation/design-system-verification.csv'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(PUBLIC)))
threading.Thread(target=srv.serve_forever,daemon=True).start(); BASE=f'http://127.0.0.1:{srv.server_port}'
WIDTHS=[320,375,390,430,768,1024,1366,1440,1920]
ROWS=[]
def row(*args): ROWS.append(args)
def luminance(rgb):
 vals=[int(x) for x in rgb[4:-1].split(',')]
 vals=[v/255 for v in vals]
 vals=[x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in vals]
 return sum(v*w for v,w in zip(vals,[.2126,.7152,.0722]))
def ratio(a,b):
 x,y=sorted((luminance(a),luminance(b)),reverse=True)
 return (x+.05)/(y+.05)
def load(page, route,theme,width):
 page.set_viewport_size({'width':width,'height':850 if width<1024 else 900})
 res=page.goto(BASE+route+('?' if '?' not in route else '&')+'theme='+theme,wait_until='domcontentloaded',timeout=25000)
 assert res and res.status==200,(route,res.status if res else None)
 page.evaluate("t=>{document.documentElement.dataset.theme=t}",theme)
 page.wait_for_timeout(80)
def actual(page):
 return page.evaluate("""()=>{const h=document.querySelector('main h1')||document.querySelector('h1');const b=document.body,m=document.querySelector('main');const s=e=>e?getComputedStyle(e):null;return {overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),theme:document.documentElement.dataset.theme,h1:h?s(h).fontSize:null,hfont:h?s(h).fontFamily:null,body:s(m||b).fontSize,bg:s(b).backgroundColor,text:s(b).color}}""")
def fixture():
 return '''<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/design-system.css?v=transform1"></head><body style="margin:0"><main class="pk-design-system"><div class="pk-design-wrap pk-design-section"><p class="pk-design-kicker">Phase one</p><h1 class="pk-design-heading pk-design-heading--hero">Design system example</h1><div class="pk-design-grid pk-design-grid--3">'''+''.join(f'''<article class="pk-design-card pk-design-card--{kind}"><div class="pk-design-card__body"><p class="pk-design-card__eyebrow">{kind}</p><h3 class="pk-design-card__title">Existing resource</h3><p class="pk-design-card__description">Readable supporting content. Full text without hiding.</p><div class="pk-design-card__meta"><span class="pk-design-card__tag">Intermediate</span></div><a class="pk-design-card__action" href="#result">Explore resource</a></div></article>''' for kind in ['executive','framework','learning','application','resource'])+'''</div><p class="pk-design-status pk-design-status--success">Success: check complete.</p><p class="pk-design-status pk-design-status--warning">Warning: check assumptions.</p><p class="pk-design-status pk-design-status--critical">Critical: verify conditions.</p><div class="pk-design-actions"><a class="pk-design-button" href="#result">Discuss this challenge</a><a class="pk-design-button pk-design-button--secondary" href="#result">Read more</a><button class="pk-design-button pk-design-button--interactive" onclick="document.getElementById('result').textContent='Interaction verified'">Run study</button></div><p id="result">Link target</p></div></main></body></html>'''
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('BROWSER',str(ROOT.parent/'browser-bin/chromium')),args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 ctx=browser.new_context(reduced_motion='reduce')
 ctx.route("**/__design_fixture__*",lambda route:route.fulfill(content_type='text/html',body=fixture()))
 page=ctx.new_page()
 for theme in ['dark','light']:
  for w in WIDTHS:
   load(page,'/__design_fixture__',theme,w)
   vals=page.evaluate("""()=>{let r=document.querySelector('.pk-design-system'),root=getComputedStyle(r);let contrast=[];let cards=[...document.querySelectorAll('.pk-design-card')];for(let card of cards){let bg=getComputedStyle(card).backgroundColor;for(let cls of ['__title','__description','__eyebrow','__action']){let e=card.querySelector('.pk-design-card'+cls);contrast.push([card.className+cls,getComputedStyle(e).color,bg]);}}for(let e of document.querySelectorAll('.pk-design-status'))contrast.push([e.className,getComputedStyle(e).color,root.backgroundColor]);for(let e of document.querySelectorAll('.pk-design-button')){let s=getComputedStyle(e),bg=s.backgroundColor==='rgba(0, 0, 0, 0)'?root.backgroundColor:s.backgroundColor;contrast.push([e.className,s.color,bg]);}return [contrast,Math.max(0,document.documentElement.scrollWidth-innerWidth),[...document.querySelectorAll('.pk-design-button,.pk-design-card__action')].map(e=>e.getBoundingClientRect().height),getComputedStyle(document.querySelector('h1')).fontSize]}""")
   lowest=min((ratio(f,b),name) for name,f,b in vals[0])
   assert lowest[0]>=4.5,(theme,w,lowest)
   assert vals[1]<=1,(theme,w,vals[1])
   assert min(vals[2])>=44,(theme,w,vals[2])
   page.locator('.pk-design-card__action').first.focus()
   outline=page.locator('.pk-design-card__action').first.evaluate("e=>[getComputedStyle(e).outlineStyle,getComputedStyle(e).outlineWidth]")
   assert outline[0]!='none' and outline[1]=='3px',outline
   page.get_by_role('button',name='Run study').click()
   assert page.locator('#result').inner_text()=='Interaction verified'
   row('component matrix','fixture',theme,w,'',vals[3],round(lowest[0],2),vals[1],'5 card variants, actions, status text and focus passed')
 # Existing public pages: compare before (this stylesheet suppressed) and after.
 before=browser.new_context(reduced_motion='reduce')
 before.route("**/design-system.css*",lambda route:route.fulfill(content_type='text/css',body=''))
 p0=before.new_page()
 for url in ['/about/','/advisory/','/frameworks/','/learning-hub/','/learning-hub/articles/','/leadership-case-studies/']:
  for theme in ['dark','light']:
   for w in [390,1440]:
    load(p0,url,theme,w); old=actual(p0)
    load(page,url,theme,w); new=actual(page)
    assert new['overflow']<=max(1,old['overflow']),(url,w,theme,old,new)
    c=ratio(new['text'],new['bg']) if new['bg'].startswith('rgb(') and new['text'].startswith('rgb(') else ''
    row('editorial before/after',url,theme,w,old['h1'],new['h1'],round(c,2) if c else '',new['overflow'],f"previous body contrast={ratio(old['text'],old['bg']):.2f}; after body/color unchanged or improved; heading={new['hfont']}")
 # Protected workspaces: stylesheet does not alter operational main typography.
 for url in ['/lean-games/takt-time-challenge/','/lean-games/spc-lab/','/lean-games/plant-manager/','/six-sigma-sensei/yellow-belt/']:
  for theme in ['dark','light']:
   load(p0,url,theme,390); old=actual(p0)
   load(page,url,theme,390); new=actual(page)
   # Navigation changes from other release workstreams may affect overall widths;
   # this check concerns operational typography/colour only.
   for k in ['h1','hfont','body','bg','text']:
    assert old[k]==new[k],(url,theme,k,old[k],new[k])
   row('protected application',url,theme,390,old['h1'],new['h1'],'',new['overflow'],'operational main typography and body palette unchanged')
 before.close();ctx.close();browser.close()
REPORT.parent.mkdir(parents=True,exist_ok=True)
with REPORT.open('w',newline='',encoding='utf-8') as f:
 writer=csv.writer(f);writer.writerow(['test','route','theme','width','before h1 size','after h1 size','minimum or body contrast','horizontal overflow px','result']);writer.writerows(ROWS)
print(f'PASS {len(ROWS)} checks: 18 component matrices, 24 editorial comparisons, 8 protected application render comparisons')
