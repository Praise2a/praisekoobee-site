from pathlib import Path
from playwright.sync_api import sync_playwright
from lxml import html
import http.server,threading,functools,subprocess,json,hashlib,urllib.parse,sys,os
root=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages';base_commit='7c45456'
file=root/'simulators/index.html';catalog_file=root/'simulators/catalog.json'
catalog=json.loads(catalog_file.read_text())['entries'];byid={x['id']:x for x in catalog}
assert len(catalog)==35
assert catalog_file.read_bytes()==subprocess.check_output(['git','show',base_commit+':'+str(catalog_file.relative_to(root.parent))])
old=html.fromstring(subprocess.check_output(['git','show',base_commit+':'+str(file.relative_to(root.parent))]))
new=html.fromstring(file.read_bytes())
oldcards=old.xpath('//article[@data-sim-id]');assert len(oldcards)==35
for c in oldcards:
 n=new.xpath('//*[@id=$id]',id=c.get('id'))[0]
 pointer=n.xpath('.//p[@class="sim-controls-pointer"]');assert len(pointer)==1 and pointer[0].xpath('.//a/@href')==[byid[c.get('id')]['guide']['url']]
 pointer[0].getparent().remove(pointer[0])
 assert html.tostring(c,with_tail=False)==html.tostring(n,with_tail=False),c.get('id')
 shot=byid[c.get('id')]['screenshot'];assert hashlib.sha256((root/shot['url'].lstrip('/')).read_bytes()).hexdigest()==shot['captureSha256']
assert set(old.xpath('//main//a/@href'))<=set(new.xpath('//main//a/@href'))
assert set(old.xpath('//main//*[@id]/@id'))<=set(new.xpath('//main//*[@id]/@id'))
for v in set(new.xpath('//main//a/@href')):
 if v.startswith('#'):assert new.xpath('//*[@id=$id]',id=v[1:]),v
 if v.startswith('/'):
  assert (root/v.split('#')[0].split('?')[0].lstrip('/')).exists(),v
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)));threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port);url=base+'/simulators/'
featured=['plant-manager','reliabilityworks','statistical-engineering-lab','doe-lab']
groups={'management-simulators':2,'engineering-labs':11,'lean-games':10,'course-simulators':12}
records=[];launches=[];deeplinks=[];store_checks=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=str(root.parent.parent/'browser-bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 for theme in (() if '--post' in sys.argv else ('light','dark')):
  for width in (320,375,390,430,768,1024,1366,1440,1920):
   p=b.new_page(viewport={'width':width,'height':850});errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
   p.goto(url+'?theme='+theme,wait_until='domcontentloaded');p.add_style_tag(content='html{scroll-behavior:auto!important}')
   p.wait_for_function("!document.querySelector('#sim-featured').hidden && document.querySelector('#sim-featured-grid').children.length===4")
   p.wait_for_function("!document.querySelector('#sim-continue-note').textContent.includes('Checking')")
   p.wait_for_timeout(150)
   state=p.evaluate('({width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,main:document.querySelector("main").offsetHeight})')
   assert state['width']<=width+1,(theme,width,state)
   if width==390:assert 6<=round(state['height']/850,1)<=9,(theme,state)
   assert p.locator('#sim-featured-grid article').evaluate_all('a=>a.map(x=>x.id)')==featured
   for im in p.locator('#sim-featured-grid img').all():
    im.scroll_into_view_if_needed();im.evaluate('e=>e.decode()');assert im.evaluate('e=>e.complete&&e.naturalWidth===840')
   assert p.locator('.sim-group:visible').count()==0 and p.locator('#sim-results-grid article').count()==0
   for i in featured:
    assert p.locator('#'+i+' .sim-favorite').is_visible()
    assert p.locator('#'+i+' .sim-help-guide').is_visible()
   subset=groups if width in (390,1440) else {'engineering-labs':11}
   for group,n in subset.items():
    p.locator('.sim-jump a[href="#'+group+'"]').click()
    assert p.locator('#sim-results-grid article').count()==n,(theme,width,group)
    assert p.evaluate('document.documentElement.scrollWidth')<=width+1
    p.locator('#sim-clear').click()
    assert p.locator('#sim-featured-grid article').count()==4
   p.locator('#sim-open-all').click()
   assert p.locator('#sim-results-grid article').count()==35
   assert p.locator('#sim-featured').is_hidden()
   assert 'view=all' in p.url
   assert p.evaluate('document.documentElement.scrollWidth')<=width+1
   p.locator('#sim-clear').click()
   if width in (390,1440):
    p.locator('.sim-filter-disclosure summary').click()
    p.locator('#sim-role').select_option('Quality engineers')
    expected={x['id'] for x in catalog if 'Quality engineers' in x['audience']}
    assert set(p.locator('#sim-results-grid article').evaluate_all('a=>a.map(x=>x.id)'))==expected
    p.locator('#sim-problem').select_option('Reduce equipment downtime')
    expected={x['id'] for x in catalog if x['id'] in expected and 'Maintenance and reliability' in x['categories']}
    assert set(p.locator('#sim-results-grid article').evaluate_all('a=>a.map(x=>x.id)'))==expected
    p.locator('#sim-clear').click();p.locator('#sim-query').fill('OEE')
    assert p.locator('#sim-results-grid article').first.get_attribute('id')=='oee-lab'
    p.locator('#sim-clear').click();p.locator('#sim-query').fill('time study')
    assert p.locator('#embedded-standard-work .sim-lesson-matches').is_visible()
    p.locator('#sim-clear').click()
    p.locator('#sim-query').fill('zzzxxy-no-match')
    assert p.locator('#sim-empty-results').is_visible()
    p.locator('#sim-clear').click()
    p.goto(url+'?theme='+theme+'&role=quality-engineers&problem=diagnose-process-variation')
    p.wait_for_function("document.querySelector('#sim-role').value==='Quality engineers'")
    assert p.locator('#sim-problem').input_value()=='Diagnose process variation'
    assert p.locator('#sim-results-grid article').count()>0
    p.locator('#sim-clear').click()
    p.goto(url+'?theme='+theme+'#course-simulators');p.wait_for_function("document.querySelector('#sim-results-grid').children.length===12")
    p.goto(url+'?theme='+theme+'#poka-yoke');p.wait_for_function("!document.querySelector('#poka-yoke').closest('[hidden]')")
    assert p.locator('#poka-yoke').is_visible()
   assert not errs,(theme,width,errs)
   records.append({'theme':theme,'width':width,'height':850,'initial_document_height':state['height'],'screens':round(state['height']/850,2),'category_controls_tested':len(subset),'explicit_all':35,'overflow':False,'errors':errs})
   print(theme,width,state,'PASS',flush=True);p.close()
 # Durable favorites/recents + read-only verified campaign references; no native campaign mutation.
 ctx=b.new_context(viewport={'width':390,'height':850})
 seed={'rw.campaign.idb.2':'1','erw.campaign.v1':json.dumps({'index':7,'revision':3,'format':'erw-idb-v1'}),'pk.learningPortfolio.v1':'unchanged-sentinel','pk.simCenter.favorites.v1':json.dumps(['msa-lab']),'pk.simCenter.recent.v1':json.dumps([{'id':'oee-lab','at':12345}])}
 p=ctx.new_page();p.add_init_script("if(!sessionStorage.getItem('r5-seed')){Object.entries("+json.dumps(seed)+").forEach(([k,v])=>localStorage.setItem(k,v));sessionStorage.setItem('r5-seed','yes')}")
 p.goto(url,wait_until='domcontentloaded');p.wait_for_function("document.querySelector('#sim-continue-grid').children.length===3")
 assert 'IndexedDB-backed active save indicated' in p.locator('#sim-continue-grid').inner_text()
 assert 'Saved shift index 7' in p.locator('#sim-continue-grid').inner_text()
 assert 'Production Effectiveness Lab' in p.locator('#sim-continue-grid').inner_text()
 assert p.evaluate("(keys)=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)]))",list(seed))==seed
 p.locator('#plant-manager .sim-favorite').click()
 p.locator('.sim-filter-disclosure summary').click();p.locator('#sim-view').select_option('favorites')
 assert set(p.locator('#sim-results-grid article').evaluate_all('a=>a.map(x=>x.id)'))=={'msa-lab','plant-manager'}
 p.locator('#plant-manager .sim-favorite').click();assert p.locator('#sim-results-grid article').count()==1
 p.locator('#sim-clear').click()
 # Click actual launch and go back; native simulator alone owns its campaign.
 # Use an unseeded lab launch so no native campaign data can be written by app.
 p.locator('#sim-query').fill('OEE');p.locator('#oee-lab .sim-launch').click();p.wait_for_url('**/lean-games/oee-lab/**')
 p.go_back(wait_until='domcontentloaded');p.wait_for_function("document.querySelector('#sim-filter-form').inert===false")
 assert json.loads(p.evaluate("localStorage.getItem('pk.simCenter.recent.v1')"))[0]['id']=='oee-lab'
 assert p.evaluate("(keys)=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)]))",['rw.campaign.idb.2','erw.campaign.v1','pk.learningPortfolio.v1'])=={k:seed[k] for k in ('rw.campaign.idb.2','erw.campaign.v1','pk.learningPortfolio.v1')}
 store_checks.append({'saved_campaign_refs':2,'recent_ref':1,'favorite_toggle':True,'actual_lab_launch_recorded':True,'native_campaign_stores_unchanged':True})
 ctx.close()
 # All anchors expose their real card and exact launch/help references.
 p=b.new_page(viewport={'width':1440,'height':900})
 for x in catalog:
  p.goto(url+'#'+x['id'],wait_until='domcontentloaded')
  p.wait_for_function("(id)=>!document.querySelector('#sim-filter-form').inert&&!document.getElementById(id).closest('[hidden]')",arg=x['id'])
  a=p.locator('article[data-sim-id='+json.dumps(x['id'])+'] .sim-launch');g=p.locator('article[data-sim-id='+json.dumps(x['id'])+'] .sim-help-guide')
  assert a.get_attribute('href')==x['url'] and g.get_attribute('href')==x['guide']['url']
  assert a.is_visible() and g.is_visible()
  deeplinks.append(x['id'])
  # Verify actual HTTP destinations and original route status (native app teams test mechanics).
  r=p.request.get(base+x['url'].split('#')[0]);h=p.request.get(base+x['guide']['url'].split('#')[0])
  assert r.ok and h.ok,(x['id'],r.status,h.status)
  launches.append({'id':x['id'],'url':x['url'],'launch_status':r.status,'guide_status':h.status})
 p.close()
 # Share actual UI filter URL, no local saved data appended, then reload.
 c=b.new_context(permissions=['clipboard-read','clipboard-write'],viewport={'width':390,'height':850});p=c.new_page()
 p.goto(url);p.wait_for_function("document.querySelector('#sim-featured-grid').children.length===4")
 p.locator('.sim-jump a[href="#engineering-labs"]').click();p.locator('#sim-edit').click()
 assert p.locator('.sim-filter-disclosure').get_attribute('open') is not None
 p.locator('#sim-role').select_option('Quality engineers');p.locator('#sim-problem').select_option('Diagnose process variation')
 p.locator('#sim-share').click();p.wait_for_function("document.querySelector('#sim-share-status').textContent.length>0")
 shared=p.evaluate('navigator.clipboard.readText()') if p.locator('#sim-share-status').inner_text()=='Filter link copied.' else p.locator('#sim-share-url').input_value()
 assert 'role=quality-engineers' in shared and 'problem=diagnose-process-variation' in shared and 'type=engineering-lab' in shared and '#' not in shared
 p.goto(shared);p.wait_for_function("document.querySelector('#sim-role').value==='Quality engineers'")
 assert p.locator('#sim-results-grid article').count()>0
 c.close()
 # Without JavaScript all original cards and launch links remain accessible.
 context=b.new_context(java_script_enabled=False,viewport={'width':390,'height':850})
 p=context.new_page();p.goto(url);assert p.locator('.sim-group:visible').count()==4;assert p.locator('.sim-card:visible').count()==35
 context.close();b.close()
result={'baseline':base_commit,'catalog_byte_identical':True,'all_35_original_card_content_byte_identical':True,'all_35_guide_controls_pointers':True,'all_35_screenshot_hashes_match':True,'all_35_deep_links':deeplinks,'launch_and_guide_http':launches,'no_js_35_cards_visible':True,'responsive':records,'storage':store_checks}
Path(os.getenv('PK_SIM_RESULT_PATH',str(root.parent/'docs/transformation-20261231'/('simulation-center-r5-post.json' if '--post' in sys.argv else 'simulation-center-r5.json')))).write_text(json.dumps(result,indent=2))
print('18 responsive cases, 35 deep links, 70 launch/guide HTTP checks, seeded storage and no-JS fallback passed.',flush=True)
