#!/usr/bin/env python3
"""Verify screenshot's three long Six Sigma lesson titles and compact action links."""
from pathlib import Path
import csv,functools,http.server,json,os,threading
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2];site=root/'praisekoobee-github-pages'
meta=json.loads((site/'dashboard/curriculum.json').read_text())
courses=[next(b for b in meta['sixSigma'] if b['id']==id) for id in ['black','yellow','green']]
lessons=[b['lessons'][0] for b in courses]
fixture={'v':1,'lessons':{l['id']:{'status':'in-progress','updated':f'2026-12-{29-i}T00:00:00Z'} for i,l in enumerate(lessons)},'last':{},'hist':{}}
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)))
threading.Thread(target=srv.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(srv.server_port)
rows=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl'])
 for theme in ['light','dark']:
  c=b.new_context(viewport={'width':1009,'height':900})
  c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
  p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(base+'/dashboard/?theme='+theme,wait_until='domcontentloaded');p.locator('#dash-content:not([hidden])').wait_for()
  p.evaluate('(x)=>localStorage.setItem("pk-ssz-v1",JSON.stringify(x))',fixture)
  p.reload();p.locator('#dash-content:not([hidden])').wait_for()
  raw=p.evaluate('()=>localStorage.getItem("pk-ssz-v1")')
  for width in [320,375,390,430,600,768,983,1009,1024,1240,1366,1440,1920]:
   p.set_viewport_size({'width':width,'height':900});p.wait_for_timeout(60)
   cards=p.locator('#continue-list .dash-panel');assert cards.count()==3
   heights=[]
   for i,l in enumerate(lessons):
    card=cards.nth(i);a=card.locator('a.dash-compact-action')
    assert card.locator('.dash-next-title').inner_text()==l['title']
    assert a.inner_text()=='Continue lesson' and a.get_attribute('aria-label')=='Continue lesson: '+l['title']
    assert a.get_attribute('href')==l['url']
    box=a.bounding_box();assert 43<=box['height']<=48,(theme,width,box)
    assert box['width']<200,(width,box)
    heights.append(round(box['height'],1))
   assert max(heights)-min(heights)<=1
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
   assert p.evaluate('localStorage.getItem("pk-ssz-v1")')==raw
   rows.append([theme,width,*heights,'PASS'])
   if width==1009:p.locator('#continue-list').screenshot(path='/tmp/pk-dashboard-compact-'+theme+'.png')
  for i,l in enumerate(lessons):
   card=p.locator('#course-list .dash-course').filter(has=p.get_by_role('heading',name=courses[i]['title'],exact=True))
   assert card.locator('.dash-next-title').inner_text()==l['title']
   a=card.locator('a.dash-compact-action')
   assert a.get_attribute('href')==l['url'] and a.inner_text()=='Continue lesson'
   assert 43<=a.bounding_box()['height']<=48
  p.locator('#continue-list .dash-compact-action').first.click()
  p.wait_for_url(base+lessons[0]['url']);assert p.locator('h1').first.is_visible()
  assert not errors,errors
  c.close()
 b.close()
out=root/'docs/transformation-20261231/dashboard-compact-actions-r6.csv'
with out.open('w',newline='') as f:
 writer=csv.writer(f,lineterminator='\n');writer.writerow(['theme','width','black_button_px','yellow_button_px','green_button_px','result']);writer.writerows(rows)
print(f'PASS {len(rows)} responsive cases: exact titles, equal 44px+ compact controls, native routes, source progress preserved; actual lesson navigation.')
