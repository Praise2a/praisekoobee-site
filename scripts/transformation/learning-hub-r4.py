from pathlib import Path
from playwright.sync_api import sync_playwright
from lxml import html
import http.server, threading, functools, subprocess, json
root=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages'
file=root/'learning-hub/index.html'
baseline='84df7e9'
old=html.fromstring(subprocess.check_output(['git','show',baseline+':'+str(file.relative_to(root.parent))]))
new=html.fromstring(file.read_bytes())
oldids=set(old.xpath('//main//*[@id]/@id'));newids=set(new.xpath('//main//*[@id]/@id'));assert oldids<=newids,oldids-newids
oldlinks=set(old.xpath('//main//a/@href'));newlinks=set(new.xpath('//main//a/@href'));assert oldlinks<=newlinks,oldlinks-newlinks
roles=old.xpath('//article[contains(@class,"path-card")]');assert len(roles)==11
steps=0
for role in roles:
 other=new.xpath('//*[@id=$id]',id=role.get('id'))[0]
 assert html.tostring(role,with_tail=False)==html.tostring(other,with_tail=False),role.get('id')
 steps+=len(role.xpath('.//ol[contains(@class,"path-sequence")]/li'))
assert steps==57
assert old.xpath('//script[@id="hx-data"]/text()')==new.xpath('//script[@id="hx-data"]/text()')
for href in newlinks:
 if href.startswith('#'):assert new.xpath('//*[@id=$id]',id=href[1:]),href
 elif href.startswith('/'):
  t=root/href.split('#')[0].split('?')[0].lstrip('/');assert t.exists(),href
  frag=href.partition('#')[2]
  if frag and not frag.startswith('/'):
   t=t/'index.html' if t.is_dir() else t
   assert html.parse(str(t)).xpath('//*[@id=$id]',id=frag),href
assert all(new.xpath('//*[@id=$id]',id='objective-'+str(i)) for i in range(1,10))
meta=json.loads((root/'dashboard/curriculum.json').read_text())
assert sum(len(c['lessons']) for c in meta['lean'])==595 and sum(len(c['lessons']) for c in meta['sixSigma'])==188
for course in meta['lean']+meta['sixSigma']:
 a=new.xpath('//*[@data-hub-course=$id]',id=course['id'])[0]
 assert a.get('href')==course['url'] and str(len(course['lessons']))+' lessons' in a.text_content()
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)));threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)
url=base+'/learning-hub/'
records=[]; seeded=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=str(root.parent.parent/'browser-bin/chromium'),args=['--no-sandbox'])
 for theme in ('light','dark'):
  for width in (320,375,390,430,768,1024,1366,1440,1920):
   p=b.new_page(viewport={'width':width,'height':850});errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   p.goto(url+'?theme='+theme,wait_until='domcontentloaded')
   p.add_style_tag(content='html{scroll-behavior:auto!important}')
   p.wait_for_function("document.querySelector('#hub-resume-status').textContent.includes('No supported saved course activity yet')",timeout=10000)
   p.wait_for_function("!document.querySelector('#hx-bar').hidden",timeout=10000)
   assert p.locator('.hub-objective').count()==9 and p.locator('#role-pathways .path-card').count()==11
   assert p.locator('[data-hub-course]').count()==16
   initial=p.evaluate('({height:document.documentElement.scrollHeight,main:document.querySelector("main").offsetHeight,width:document.documentElement.scrollWidth})')
   assert initial['width']<=width+1,(theme,width,initial)
   if width==390:assert 7<=initial['height']/850<=9,(theme,initial)
   # all nine objectives open by keyboard on representative mobile + desktop; two at other widths.
   checks=range(1,10) if width in (390,1440) else (1,9)
   for i in checks:
    detail=p.locator(f'#objective-{i}');summary=detail.locator('summary');summary.focus();summary.press('Enter')
    assert detail.get_attribute('open') is not None and detail.locator('.hub-objective-body').is_visible()
    assert p.evaluate('document.documentElement.scrollWidth')<=width+1,(theme,width,i)
    summary.press('Enter');assert detail.get_attribute('open') is None
   # historical directory fully reveals 11 unchanged role cards, and deep anchors work.
   legacy=p.locator('#role-pathways');legacy.locator('summary').first.focus();legacy.locator('summary').first.press('Enter')
   assert legacy.get_attribute('open') is not None
   selected=legacy.locator('.path-card') if width in (390,1440) else legacy.locator('.path-card').nth(0)
   for card in selected.all():
    d=card.locator('.path-details');d.locator('summary').focus();d.locator('summary').press('Enter')
    assert d.get_attribute('open') is not None and d.locator('.path-exercise').is_visible()
    assert p.evaluate('document.documentElement.scrollWidth')<=width+1,(theme,width,card.get_attribute('id'))
    d.locator('summary').press('Enter')
   legacy.locator('summary').first.press('Enter')
   assert legacy.get_attribute('open') is None
   if width in (390,1440):
    p.goto(url+'?theme='+theme+'#path-quality');p.wait_for_function("document.querySelector('#role-pathways').open")
    assert p.locator('#path-quality').is_visible()
    p.goto(url+'?theme='+theme+'#objective-9');p.wait_for_function("document.querySelector('#objective-9').open")
    assert p.locator('#objective-9 .hub-objective-body').is_visible()
    p.goto(url+'?theme='+theme);p.wait_for_function("!document.querySelector('#hx-bar').hidden")
    p.locator('#hx-q').fill('OEE');p.wait_for_function("!document.querySelector('#hx-list').hidden && document.querySelector('#hx-list').children.length>0",timeout=15000)
    assert p.locator('#hx-list a').count()>0
    assert p.evaluate('document.documentElement.scrollWidth')<=width+1
    p.locator('#hx-clear').click();assert p.locator('#hx-q').input_value()==''
   assert not errors,(theme,width,errors)
   records.append({'theme':theme,'width':width,'height':850,'initial_document_height':initial['height'],'main_height':initial['main'],'screens':round(initial['height']/850,2),'objective_disclosures_tested':len(checks),'legacy_roles_tested':11 if width in (390,1440) else 1,'overflow':False,'js_errors':[]})
   print(theme,width,initial,'PASS',flush=True);p.close()
 # Seed native progress, explicit Six Sigma zero, valid history, malformed save, unrelated sentinel.
 now=1768000000000
 native={'v':1,'lessons':{'1.1':now,'1.2':now+10},'levels':{},'mastery':{},'activities':{},'practice':{},'capstone':None,'scenarios':[]}
 stores={'wf.progress.v1':json.dumps(native),'pk-ssl-v1':json.dumps({'v':1,'lessons':{'yellow.i-a.variation-customer':now+25,'yellow.i-b.waste-and-flow':0}}),'pk-ssz-v1':json.dumps({'v':1,'lessons':{'yellow.i-b.waste-and-flow':{'status':'complete','reviewedAt':'2026-01-01'}},'last':{},'hist':{}}),'fs.progress.v1':'{bad json','pk.learningPortfolio.v1':'preserve-exact-sentinel'}
 for theme in ('light','dark'):
  p=b.new_page(viewport={'width':390,'height':850})
  p.add_init_script("Object.entries("+json.dumps(stores)+").forEach(([k,v])=>localStorage.setItem(k,v))")
  p.goto(url+'?theme='+theme,wait_until='domcontentloaded')
  p.wait_for_function("document.querySelector('#hub-resume-status').textContent.includes('Recent supported')")
  cards=p.locator('#hub-resume .hub-resume-card')
  assert cards.count()==2
  assert '1 / 26 lessons recorded' in cards.nth(0).inner_text(),cards.nth(0).inner_text()
  assert '2 / 36 lessons recorded' in cards.nth(1).inner_text(),cards.nth(1).inner_text()
  assert cards.nth(0).locator('a').get_attribute('href')==meta['sixSigma'][0]['lessons'][1]['url']
  assert cards.nth(1).locator('a').get_attribute('href')=='/lean-sensei/eight-wastes-and-flow/#/lesson/1.3'
  assert p.evaluate("(keys)=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)]))",list(stores))==stores
  seeded.append({'theme':theme,'native_lean_records':2,'six_sigma_current_records':1,'explicit_zero_not_migrated':True,'resume_links':cards.locator('a').evaluate_all('els=>els.map(e=>e.getAttribute("href"))'),'all_seeded_stores_byte_identical':True})
  p.close()
 b.close()
dest=root.parent/'docs/transformation-20261231/learning-hub-r4.json';dest.write_text(json.dumps({'baseline':baseline,'old_main_links_retained':len(oldlinks),'old_main_ids_retained':len(oldids),'all_main_links':len(newlinks),'legacy_roles_byte_identical':11,'legacy_steps':steps,'lean_lessons':595,'six_sigma_lessons':188,'responsive':records,'seeded_progress':seeded},indent=2))
print('18 viewport and two seeded progress checks passed.',flush=True)
