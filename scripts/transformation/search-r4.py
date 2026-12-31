"""Guest-only local browser regression. Does not read/write any real campaign."""
from pathlib import Path
import os,json,http.server,threading,functools,csv
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT=Path(__file__).resolve().parents[2]; SITE=ROOT/'praisekoobee-github-pages'; OUT=ROOT/'docs/transformation-20261231'
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(SITE)));threading.Thread(target=s.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(s.server_port)
WIDTHS=[320,375,390,430,768,1024,1366,1440,1920]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl'])
 rows=[]
 for theme in ('light','dark'):
  for width in WIDTHS:
   p=b.new_page(viewport={'width':width,'height':900});p.set_default_timeout(15000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   p.add_init_script("""for (const [k,v] of Object.entries({'pk-ssl-v1':'{"v":1,"lessons":{"test":123}}','sw.progress.v1':'{"v":1,"lessons":{"1.1":123}}','rw.campaign.1':'{"test":"fixture"}'})) if (!localStorage.getItem(k)) localStorage.setItem(k,v);""")
   res=p.goto(base+'/search/?theme='+theme+'&q=OEE');assert res.ok
   p.wait_for_selector('#hx-list li a')
   assert p.locator('#hx-q').input_value()=='OEE'
   assert p.locator('#hx-list li').count()==24
   result=p.locator('#hx-list a').evaluate_all('(els)=>els.map(a=>a.getAttribute("href"))')
   for route in ('/library/glossary/#/term/oee','/library/industry-metrics/#/kpi/oee','/lean-games/oee-lab/','/lean-games/plant-manager/','/learning-hub/articles/when-a-good-oee-hides-a-bad-week/','/library/templates/a3-problem-solving-report/'):assert route in result,(theme,width,route)
   assert p.locator('#hx-list').inner_text().find('OEE = Availability x Performance x Quality')>=0
   assert p.locator('#hx-list mark').count()>0
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(theme,width,p.evaluate('document.documentElement.scrollWidth'))
   # All controls are reachable by keyboard; clear retains focus.
   p.locator('#hx-q').focus();p.keyboard.press('ArrowDown')
   assert p.evaluate("document.activeElement.matches('#hx-list a')")
   p.keyboard.press('ArrowUp');assert p.locator('#hx-q').evaluate('(x)=>document.activeElement===x')
   p.get_by_role('button',name='Templates',exact=True).click();p.wait_for_function("location.search.includes('category=Templates')")
   assert p.locator('#hx-list a').count()>0
   assert all('Template' in t for t in p.locator('#hx-list .hx-t').all_text_contents())
   p.locator('#hx-q').fill('zzzznoresult');p.wait_for_function("document.getElementById('hx-count').textContent.includes('No matching resources')")
   assert p.locator('#hx-list').is_hidden()
   p.get_by_role('button',name='Clear filters').click();assert p.locator('#hx-q').input_value()==''
   assert p.locator('#hx-list').is_hidden()
   p.locator('#hx-q').fill('MSA');p.wait_for_function("Array.from(document.querySelectorAll('#hx-list a')).some(x=>x.getAttribute('href')==='/lean-games/msa-lab/')")
   assert 'q=MSA' in p.url
   p.reload();p.wait_for_selector('#hx-list a');assert p.locator('#hx-q').input_value()=='MSA'
   # Seeded guest records remain byte-identical.
   assert p.evaluate("localStorage.getItem('pk-ssl-v1')")=='{"v":1,"lessons":{"test":123}}'
   assert p.evaluate("localStorage.getItem('sw.progress.v1')")=='{"v":1,"lessons":{"1.1":123}}'
   assert p.evaluate("localStorage.getItem('rw.campaign.1')")=='{"test":"fixture"}'
   if (theme,width) in [('dark',1440),('light',390)]:
    p.locator('#hx-q').fill('OEE');p.wait_for_function("Array.from(document.querySelectorAll('#hx-list a')).some(x=>x.getAttribute('href')==='/lean-games/oee-lab/')")
    # No persistent duplicate screenshots; verify actual pagination.
    p.get_by_role('button',name='Show more results').click();assert p.locator('#hx-list a').count()==48
   assert not errors,errors
   rows.append((width,theme,'PASS',24,'OEE rank/acronym, formula, category, keyboard, clear, query URL, reload, storage, mobile/no overflow'))
   p.close()
 p=b.new_page(viewport={'width':390,'height':844});res=p.goto(base+'/learning-hub/#find');assert res.ok
 assert p.locator('#hx-list').is_hidden();assert p.locator('#hx-q').input_value()==''
 p.locator('#hx-q').fill('OEE');p.wait_for_selector('#hx-list a');assert p.locator('#hx-list a[href="/lean-games/oee-lab/"]').count()==1
 assert p.locator('#hx-list a[href="/learning-hub/articles/when-a-good-oee-hides-a-bad-week/"]').count()==1
 assert p.locator('#hx-list a[href="/library/templates/a3-problem-solving-report/"]').count()==1
 assert p.locator('#hx-list a[href="/library/industry-metrics/#/kpi/oee"]').count()==1
 p.get_by_role('button',name='Simulations',exact=True).click();assert p.locator('#hx-list a[href="/lean-games/plant-manager/"]').count()==1
 assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
 # Open every new search target through real result links and confirm filter/anchor state.
 entries=json.loads((SITE/'search/search-index.json').read_bytes())['entries']
 added=[x for x in entries if x['t'] in ('Learning pathway','Knowledge category')]
 assert len(added)==17
 for entry in added:
  group='Courses' if entry['t']=='Learning pathway' else 'Articles & case studies'
  from urllib.parse import urlencode,urlsplit
  q=entry['n'].split(' — ')[0]
  p.goto(base+'/search/?'+urlencode({'q':q,'category':group}),wait_until='domcontentloaded')
  link=p.locator('#hx-list a[href='+json.dumps(entry['u'])+']')
  link.wait_for(timeout=15000);link.click();p.wait_for_load_state('domcontentloaded')
  actual=urlsplit(p.url);target=urlsplit(entry['u']);assert (actual.path,actual.query,actual.fragment)==(target.path,target.query,target.fragment),(p.url,entry['u'])
  if target.fragment: assert p.locator('#'+target.fragment).is_visible(),entry['u']
  else: assert p.locator('.pk-insight-card:visible').count()>0,entry['u']
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),entry['u']
 print('17 new professional objective and knowledge category results opened successfully')
 print('PASS '+str(len(rows))+' width/theme cases plus Learning Hub integration')
 with (OUT/'search-r4.csv').open('w',newline='') as f:
  wr=csv.writer(f,lineterminator="\n");wr.writerow(['width','theme','status','page_size','evidence']);wr.writerows(rows);wr.writerow(['390','default','PASS',24,'Learning Hub shared index, initial blank, OEE formula/application/article/template, filters and preserved anchor'])
 b.close()
