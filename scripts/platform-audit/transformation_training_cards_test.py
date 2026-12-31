#!/usr/bin/env python3
"""Phase 7.4 directory acceptance: local static server, disposable browser profiles."""
import csv, functools, http.server, threading, os, json
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[2]
PUBLIC=ROOT/'praisekoobee-github-pages'
META=json.loads((PUBLIC/'dashboard/curriculum.json').read_text())
WIDTHS=[320,375,390,430,768,1024,1366,1440,1920]
ROWS=[]
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(PUBLIC)))
threading.Thread(target=srv.serve_forever,daemon=True).start()
BASE=f'http://127.0.0.1:{srv.server_port}'
lean=META['lean'];sig=META['sixSigma']
ts=1735000000000
seed={c['key']:json.dumps(dict(v=1,lessons={c['lessons'][0]['id']:ts},levels={},mastery={},activities={},practice={},capstone=None,scenarios=[]),separators=(',',':')) for c in lean}
seed['pk-ssl-v1']=json.dumps(dict(v=1,migrated=True,lessons={c['lessons'][0]['id']:ts for c in sig}),separators=(',',':'))
seed['pk-ssz-v1']=json.dumps(dict(v=1,lessons={},last={},hist={}),separators=(',',':'))
seed['protected-evidence']='retain-this'
def lum(rgb):
 r=[int(x) for x in rgb[4:-1].split(',')]
 return sum(w*(x/255/12.92 if x/255<=.04045 else ((x/255+.055)/1.055)**2.4) for x,w in zip(r,[.2126,.7152,.0722]))
def ratio(a,b):
 x,y=sorted((lum(a),lum(b)),reverse=True);return (x+.05)/(y+.05)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('BROWSER',str(ROOT.parent/'browser-bin/chromium')),args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 ctx=browser.new_context(reduced_motion='reduce')
 page=ctx.new_page();page.goto(BASE+'/')
 page.evaluate('s=>{for(const [k,v] of Object.entries(s))localStorage.setItem(k,v)}',seed)
 for route,courses,isLean in [('/lean-sensei/',lean,True),('/six-sigma-sensei/',sig,False)]:
  for theme in ['dark','light']:
   for width in WIDTHS:
    page.set_viewport_size({'width':width,'height':850})
    response=page.goto(BASE+route+'?theme='+theme,wait_until='domcontentloaded',timeout=40000)
    assert response.status==200
    cards=page.locator('.pk-training-card')
    page.wait_for_function("n=>document.querySelectorAll('.pk-training-card').length===n",arg=len(courses))
    assert cards.count()==len(courses),(route,theme,width,cards.count(),page.url,page.title())
    if isLean: page.locator('[data-lean-progress]').first.wait_for();page.wait_for_function("document.querySelector('[data-lean-progress]').textContent.includes('lessons completed')")
    else:page.wait_for_function("document.querySelector('[data-progress]').textContent.includes('completed')")
    for c in courses:
     card=page.locator(f'[data-course-id="{c["id"]}"]' if isLean else f'[data-belt-row="{c["id"]}"]')
     assert str(len(c['lessons']))+' lessons' in card.inner_text() if isLean else str(len(c['lessons']))+' released lessons' in card.inner_text()
     assert '1 of '+str(len(c['lessons'])) in card.inner_text(), (route,c['id'],card.inner_text())
     assert card.locator('.lsx-go').get_attribute('href')==c['url']
     assert 'Resume' in card.locator('.lsx-go').inner_text()
     if not isLean: assert 'Listed lesson time estimate: '+{'yellow':'21h 20m','green':'23h 50m','black':'66h 25m','master':'56h 15m'}[c['id']] in card.inner_text()
    vals=page.evaluate('''()=>{const rows=[];for(const card of document.querySelectorAll('.pk-training-card')){const bg=getComputedStyle(card).backgroundColor;for(const e of card.querySelectorAll('h3,.lsx-hook,.pk-training-level,.pk-training-prereq,.pk-training-progress-label,[data-lean-progress],[data-progress],.lsx-go,.lsx-more summary,.pk-course-guide-link')){let s=getComputedStyle(e);rows.push([e.className||e.tagName,s.color,s.backgroundColor==='rgba(0, 0, 0, 0)'?bg:s.backgroundColor,e.getBoundingClientRect().height])}}return {rows,overflow:document.documentElement.scrollWidth-innerWidth}}''')
    worst=min((ratio(f,b),name) for name,f,b,h in vals['rows'])
    assert worst[0]>=4.5,(route,theme,width,worst)
    assert vals['overflow']<=1,(route,theme,width,vals['overflow'])
    assert min(row[3] for row in vals['rows'] if row[0] in ('lsx-go','SUMMARY','pk-course-guide-link'))>=44
    first=cards.first;first.locator('summary').click();assert first.locator('details').get_attribute('open') is not None
    assert page.evaluate('document.documentElement.scrollWidth-innerWidth')<=1
    first.locator('summary').click()
    if isLean:
     page.locator('#lsx-q').fill('jishuken');assert cards.filter(visible=True).count()==1
     page.locator('#lsx-q').fill('');assert cards.filter(visible=True).count()==12
     page.locator('#lsx-tabs').get_by_role('button',name='Standards',exact=True).click();assert cards.filter(visible=True).count()==2
     page.locator('#lsx-tabs').get_by_role('button',name='All',exact=True).click();assert cards.filter(visible=True).count()==12
    else:
     page.locator('#ss-compare-toggle').click();assert page.locator('#ss-compare').is_visible();page.locator('#ss-compare-toggle').click()
    after=page.evaluate('s=>Object.fromEntries(Object.keys(s).map(k=>[k,localStorage.getItem(k)]))',seed)
    assert after==seed,(route,theme,width,{k:v for k,v in after.items() if v!=seed[k]})
    ROWS.append([route,theme,width,len(courses),round(worst[0],2),vals['overflow'],'PASS'])
 # Start state + corrupt record (the new directory never interprets malformed progress as completion).
 page.evaluate('()=>{for(let k of Object.keys(localStorage))if(k.endsWith(".progress.v1"))localStorage.removeItem(k);localStorage.setItem("wf.progress.v1","invalid")}')
 page.goto(BASE+'/lean-sensei/')
 page.wait_for_function("document.querySelector('[data-course-id=eight-wastes-and-flow] [data-lean-progress]').textContent.includes('unavailable')")
 assert 'Start course' in page.locator('[data-course-id=value-stream-mapping] .lsx-go').inner_text()
 assert page.evaluate('localStorage.getItem("wf.progress.v1")')=='invalid'
 # Use real local routes for all 16 launches. Course title link and primary action both retain original entry.
 for c in lean+sig:
  r=page.goto(BASE+c['url'],wait_until='domcontentloaded');assert r.status==200
  assert page.locator('h1').count()>=1 or page.locator('main').count()>=1
 ctx.close();browser.close()
out=ROOT/'docs/platform-audit/transformation/training-card-verification.csv'
out.parent.mkdir(parents=True,exist_ok=True)
with out.open('w',newline='') as f:
 w=csv.writer(f,lineterminator="\n");w.writerow(['route','theme','width','cards','minimum contrast','overflow px','result']);w.writerows(ROWS)
print(f'PASS {len(ROWS)} directory matrices, 16 original course launch routes, malformed/empty save states and sample storage invariance.')
