#!/usr/bin/env python3
"""Portfolio isolated browser tests; synthetic evidence only."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,functools,http.server,threading,csv,json,tempfile
from PIL import Image

ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages';AUDIT=ROOT/'docs/platform-audit';SHOTS=AUDIT/'screenshots';SHOTS.mkdir(exist_ok=True)
KEY='pk.learningPortfolio.v1'; WIDTHS=[320,375,390,430,768,1024,1366,1440,1920];AT='2026-12-31T12:00:00.000Z';BROWSER=os.environ['BROWSER']
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(SITE)));threading.Thread(target=server.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(server.server_port)
pageurl=base+'/portfolio/'
results=[];functionals=[];errors=[]

def record(id,title,**extra):
 row=dict(id=id,title=title,category='lean',context='simulated',date='2026-12-31',sourceApp='',
  status='draft',problem='',objective='',methodology='',source='',results='',recommendations='',financial='',feedback='',references=[],createdAt=AT,updatedAt=AT)
 row.update(extra);return row

def backup(records):
 return json.dumps(dict(format='pk.learningPortfolio.backup',version=1,exportedAt=AT,entries=records))
def set_file(p,raw):
 p.locator('#pf-file').set_input_files({'name':'portfolio-test.json','mimeType':'application/json','buffer':raw.encode()})
 p.wait_for_timeout(100)
def rows(p):
 raw=p.evaluate('(key)=>localStorage.getItem(key)',KEY)
 return json.loads(raw)['entries'] if raw else []
def ready(p,theme='dark'):
 r=p.goto(pageurl+'?theme='+theme,wait_until='domcontentloaded');assert r.ok
 p.wait_for_selector('#pf-app',state='visible')
def bind(p,context):
 p.on('pageerror',lambda e:errors.append((context,str(e))))
def form(p,title='Sample simulated project',context='simulated',category='plant',status='reviewed',sourceApp='oee-lab',full=True):
 p.locator('#pf-new').click();p.locator('#pf-title-input').fill(title);p.locator('#pf-category').select_option(category)
 p.locator('#pf-context').select_option(context);p.locator('#pf-date').fill('2026-12-31');p.locator('#pf-status').select_option(status)
 if sourceApp:
  p.wait_for_function("(id)=>Array.from(document.querySelector('#pf-source-app').options).some(o=>o.value===id)",arg=sourceApp,timeout=10000)
  p.locator('#pf-source-app').select_option(sourceApp)
 if full:
  values={'problem':'Test case: equipment time loss.','objective':'Improve simulated availability by 5 percentage points.',
    'methodology':'Review the baseline and compare a controlled scenario.','source':'Training app export dated 2026-12-31; synthetic inputs.',
    'results':'Before 70%; after 75%. Illustrative modeled output only.','recommendations':'Repeat runs and compare uncertainty.',
    'financial':'Not assessed. Report assumptions before monetizing.','feedback-note':'Self-reviewed; not an accredited assessment.'}
  for key,value in values.items():p.locator('#pf-'+key).fill(value)
  p.locator('#pf-add-reference').click();p.locator('#pf-ref-0-title').fill('Run report');p.locator('#pf-ref-0-locator').fill('OEE-example-report.pdf');p.locator('#pf-ref-0-notes').fill('Illustrative evidence filename only.')
def save(p):
 p.locator('#pf-save').click();p.wait_for_selector('#pf-detail',state='visible');assert p.locator('#pf-editor').is_hidden()
def shot(p,path):
 p.screenshot(path=str(path.with_suffix('.png')));im=Image.open(path.with_suffix('.png')).convert('RGB');im.thumbnail((1100,900));im.save(path,quality=80,method=6);path.with_suffix('.png').unlink()

with sync_playwright() as w:
 b=w.chromium.launch(executable_path=BROWSER,args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 # 18 dark/light viewports: actual complete form, current project cards and
 # detail. Fresh isolated storage per theme.
 for theme in ['dark','light']:
  c=b.new_context(viewport={'width':1440,'height':900});p=c.new_page();bind(p,'responsive-'+theme);ready(p,theme)
  p.wait_for_function("document.querySelector('#pf-source-app').options.length>=35")
  form(p)
  # Every method offers actual catalog or existing course recommendations.
  current=p.locator('#pf-category').input_value()
  for category in p.locator('#pf-category option').evaluate_all('(xs)=>xs.map(x=>x.value)'):
   p.locator('#pf-category').select_option(category)
   assert p.locator('#pf-source-app optgroup[label="Recommended for selected method"] option').count()>0,category
  p.locator('#pf-category').select_option(current)
  for width in WIDTHS:
   p.set_viewport_size({'width':width,'height':844 if width<821 else 900})
   # actual editor is open and long fields populated
   p.locator('#pf-editor-title').scroll_into_view_if_needed()
   editor=p.evaluate("""()=>({page:document.documentElement.scrollWidth-innerWidth,editor:document.querySelector('#pf-editor').scrollWidth-document.querySelector('#pf-editor').clientWidth,usable:[...document.querySelectorAll('.pf-main button,.pf-main input,.pf-main select')].filter(e=>e.getClientRects().length&&!e.hidden).every(e=>e.getBoundingClientRect().height>=44)})""")
   assert editor['page']<=1 and editor['editor']<=1 and editor['usable'],(theme,width,editor)
   if width in (390,1440):
    p.locator('#pf-editor-title').evaluate("(e)=>{e.scrollIntoView({block:'start',behavior:'instant'});window.scrollBy({top:-95,behavior:'instant'})}")
    shot(p,SHOTS/f'portfolio-editor-{theme}-{width}.webp')
   results.append([theme,width,'editor','pass',editor['page'],editor['editor']])
  save(p)
  for width in WIDTHS:
   p.set_viewport_size({'width':width,'height':844 if width<821 else 900})
   p.locator('#pf-list').scroll_into_view_if_needed()
   result=p.evaluate("""()=>({page:document.documentElement.scrollWidth-innerWidth,detail:document.querySelector('#pf-detail').scrollWidth-document.querySelector('#pf-detail').clientWidth,usable:[...document.querySelectorAll('.pf-main button,.pf-main input,.pf-main select')].filter(e=>e.getClientRects().length&&!e.hidden).every(e=>e.getBoundingClientRect().height>=44)})""")
   assert result['page']<=1 and result['detail']<=1 and result['usable'],(theme,width,result)
   if width in (390,1440):
    p.evaluate("window.scrollTo({top:0,behavior:'instant'})");shot(p,SHOTS/f'portfolio-home-{theme}-{width}.webp')
    p.locator('#pf-detail-title').evaluate("(e)=>{e.scrollIntoView({block:'start',behavior:'instant'});window.scrollBy({top:-95,behavior:'instant'})}")
    shot(p,SHOTS/f'portfolio-detail-{theme}-{width}.webp')
   results.append([theme,width,'saved/detail','pass',result['page'],result['detail']])
  assert not errors,errors;c.close();print('THEME',theme,'18 viewport+view-state checks PASS',flush=True)

 # Full normal CRUD, true keyboard popup, local storage, filters, print, backup,
 # merge safety, delete confirmation, malicious HTML payload literal display.
 c=b.new_context(viewport={'width':1440,'height':900},accept_downloads=True);p=c.new_page();bind(p,'functional');ready(p)
 p.evaluate("localStorage.setItem('rw.campaign.1','synthetic-unrelated');localStorage.setItem('fs.progress.v1','synthetic-progress');localStorage.setItem('pk-ssz-v1','synthetic-course')")
 sentinel={'rw.campaign.1':'synthetic-unrelated','fs.progress.v1':'synthetic-progress','pk-ssz-v1':'synthetic-course'}
 p.locator('#pf-new').click();p.locator('#pf-save').click();assert p.locator('#pf-form-error').is_visible();assert not rows(p)
 p.locator('#pf-cancel').click()
 form(p)
 # Actual clicked application and guide hrefs from canonical existing catalog.
 assert p.locator('#pf-source-actions a').count()==2
 guide=p.locator('#pf-source-actions a').nth(1);assert guide.get_attribute('href')=='/lean-games/oee-lab/help.html'
 guide.focus();assert guide.evaluate('(e)=>e===document.activeElement')
 with p.expect_popup() as info:guide.press('Enter')
 popup=info.value;popup.wait_for_load_state('domcontentloaded');assert popup.url==base+'/lean-games/oee-lab/help.html';assert popup.evaluate('window.opener===null');popup.close()
 save(p);first=rows(p)[0];assert first['sourceApp']=='oee-lab' and first['references'][0]['locator']=='OEE-example-report.pdf'
 assert p.locator('#pf-detail').inner_text().find('not observed commercial-plant performance')>=0
 form(p,title='Real-world observation (synthetic test)',context='real',category='rca',sourceApp='rca-lab',status='feedbackRecorded')
 save(p);original_ids={r['id'] for r in rows(p)};assert len(original_ids)==2
 assert 'not independently verified' in p.locator('#pf-detail').inner_text()
 p.reload(wait_until='domcontentloaded');p.wait_for_selector('#pf-app',state='visible');assert len(rows(p))==2
 p.locator('#pf-context-filter').select_option('simulated');assert p.locator('#pf-list .pf-card').count()==1
 p.locator('#pf-search').fill('not existing query');assert p.locator('#pf-empty').is_visible()
 p.locator('#pf-clear').click();assert p.locator('#pf-list .pf-card').count()==2
 p.locator('#pf-category-filter').select_option('plant');assert p.locator('#pf-list .pf-card').count()==1
 p.locator('#pf-status-filter').select_option('reviewed');assert p.locator('#pf-list .pf-card').count()==1
 p.locator('#pf-list .pf-card').get_by_role('button',name='Edit').click();assert p.locator('#pf-title-input').input_value()==first['title']
 p.locator('#pf-title-input').fill('Edited simulated project');p.locator('#pf-results').fill('Edited result, documented')
 save(p);edited=next(x for x in rows(p) if x['id']==first['id']);assert edited['createdAt']==first['createdAt'] and edited['title']=='Edited simulated project'
 # Print selected evidence uses actual current record and explicit provenance.
 p.evaluate("window.print=()=>{window.__printCalled=true}")
 p.locator('#pf-detail').get_by_role('button',name='Print this project').click();assert p.evaluate('window.__printCalled===true')
 p.emulate_media(media='print');assert p.locator('#pf-print-area').is_visible();assert 'Edited result' in p.locator('#pf-print-area').inner_text();assert p.locator('#pf-app').is_hidden();p.emulate_media(media='screen')
 p.locator('#pf-clear').click()
 with p.expect_download() as down:p.locator('#pf-export').click()
 file=down.value.path();parsed=json.loads(Path(file).read_text());assert parsed['format']=='pk.learningPortfolio.backup' and len(parsed['entries'])==2
 # Restore exact backup: no changes and no merge possible.
 before=p.evaluate('(k)=>localStorage.getItem(k)',KEY);set_file(p,json.dumps(parsed));assert '2 identical' in p.locator('#pf-import-summary').inner_text();assert p.locator('#pf-merge').is_disabled();p.locator('#pf-import-cancel').click()
 assert p.evaluate('(k)=>localStorage.getItem(k)',KEY)==before
 # Malformed/unknown/corrupt input changes nothing, including prototype pollution.
 for invalid in ['{',backup([record('__proto__','evil')]),json.dumps({'format':'pk.learningPortfolio.backup','version':1,'exportedAt':AT,'entries':[],'__proto__':{'polluted':True}})]:
  set_file(p,invalid);assert 'Import rejected' in p.locator('#pf-feedback').inner_text();assert p.evaluate('(k)=>localStorage.getItem(k)',KEY)==before
 assert p.evaluate('({}).polluted===undefined')
 # Conflict skip, new entry literal unsafe text, valid source locator rendered as text.
 conflict={**edited,'title':'Overwrite attempted'}
 malicious=record('test-import-0003','<img src=x onerror="alert(99)">',source='User reference only',references=[{'kind':'report','title':'<script>bad</script>','locator':'javascript:alert(2)','notes':'Literal text'}])
 set_file(p,backup([conflict,malicious]));assert '1 new' in p.locator('#pf-import-summary').inner_text() and '1 conflicting' in p.locator('#pf-import-summary').inner_text()
 p.locator('#pf-merge').click();assert len(rows(p))==3 and next(x for x in rows(p) if x['id']==edited['id'])['title']==edited['title']
 card=p.locator('[data-project-id="test-import-0003"]');assert '<img' in card.inner_text() and card.locator('img').count()==0
 card.get_by_role('button',name='View project').click();assert 'javascript:alert(2)' in p.locator('#pf-detail').inner_text();assert p.locator('#pf-detail a[href^="javascript:"]').count()==0
 # Deletion cancellation and explicit confirmation.
 p.once('dialog',lambda d:d.dismiss());p.locator('#pf-detail').get_by_role('button',name='Delete project').click();assert len(rows(p))==3
 p.once('dialog',lambda d:d.accept());p.locator('#pf-detail').get_by_role('button',name='Delete project').click();assert len(rows(p))==2 and {x['id'] for x in rows(p)}==original_ids
 assert p.evaluate('(keys)=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)]))',list(sentinel))==sentinel
 functionals.append(['CRUD, filters, keyboard popup, local progress, print, JSON export/import conflict, malicious payload, confirmation, other keys unchanged','pass'])
 print('CRUD/SECURITY PASS',flush=True);c.close()

 # Storage unavailable: manual local memory only, backup still works, no stored writes.
 c=b.new_context(accept_downloads=True);c.add_init_script(f"""(() => {{const get=Storage.prototype.getItem,set=Storage.prototype.setItem;Storage.prototype.getItem=function(k){{if(k==={json.dumps(KEY)})throw new DOMException('Blocked','SecurityError');return get.call(this,k)}};Storage.prototype.setItem=function(k,v){{if(k==={json.dumps(KEY)})throw new DOMException('Blocked','SecurityError');return set.call(this,k,v)}};}})();""")
 p=c.new_page();bind(p,'blocked');ready(p);assert 'memory' in p.locator('#pf-storage-warning').inner_text().lower()
 form(p,title='Temporary project',sourceApp='',full=False);save(p);assert p.locator('#pf-count').inner_text()=='1';assert 'Session only' in p.locator('#pf-feedback').inner_text()
 with p.expect_download() as down:p.locator('#pf-export').click()
 assert len(json.loads(Path(down.value.path()).read_text())['entries'])==1
 functionals.append(['Storage blocked: explicit memory mode and downloadable backup','pass']);c.close()

 # Corrupt existing key is never overwritten.
 c=b.new_context();p=c.new_page();bind(p,'corrupt');ready(p);p.evaluate('(k)=>localStorage.setItem(k,"broken-json")',KEY);p.reload(wait_until='domcontentloaded');p.wait_for_selector('#pf-app')
 assert 'damaged portfolio' in p.locator('#pf-storage-warning').inner_text()
 form(p,title='Recovery draft',sourceApp='',full=False);save(p);assert p.evaluate('(k)=>localStorage.getItem(k)',KEY)=='broken-json'
 functionals.append(['Corrupt local portfolio preserved; recovery session temporary','pass']);c.close()

 # Quota failure after a previously persisted project leaves old bytes intact.
 c=b.new_context(accept_downloads=True);p=c.new_page();bind(p,'quota');ready(p)
 form(p,title='Originally persisted',sourceApp='',full=False);save(p)
 saved_raw=p.evaluate('(k)=>localStorage.getItem(k)',KEY)
 p.evaluate('(key)=>{const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===key)throw new DOMException("Quota","QuotaExceededError");return set.call(this,k,v)}}',KEY)
 form(p,title='Temporary quota recovery',sourceApp='',full=False);save(p)
 assert p.locator('#pf-count').inner_text()=='2' and 'Session only' in p.locator('#pf-feedback').inner_text()
 assert p.evaluate('(k)=>localStorage.getItem(k)',KEY)==saved_raw
 with p.expect_download() as down:p.locator('#pf-export').click()
 assert len(json.loads(Path(down.value.path()).read_text())['entries'])==2
 functionals.append(['Quota/write failure: previous persisted copy unchanged; both session entries export','pass']);c.close()

 # Another tab changed a portfolio: no lost update.
 c=b.new_context();p=c.new_page();q=c.new_page();bind(p,'concurrent-a');bind(q,'concurrent-b');ready(p);ready(q)
 form(p,title='Saved in first tab',sourceApp='',full=False);save(p)
 q.wait_for_function("document.querySelector('#pf-storage-warning').textContent.includes('Another tab')")
 form(q,title='Stale second tab',sourceApp='',full=False);q.locator('#pf-save').click();assert q.locator('#pf-form-error').is_visible();assert rows(p)[0]['title']=='Saved in first tab' and len(rows(p))==1
 q.once('dialog',lambda d:d.accept());q.locator('#pf-cancel').click();functionals.append(['Concurrent-tab stale save blocked; newer project preserved','pass']);c.close()
 # App catalog unavailable: no forced external account or fabricated app results.
 c=b.new_context();p=c.new_page();p.route('**/simulators/catalog.json',lambda route:route.abort());bind(p,'no-catalog');ready(p)
 form(p,title='Manual evidence reference',sourceApp='',full=False);p.wait_for_function("document.querySelector('#pf-app-hint').textContent.includes('unavailable')")
 save(p);assert len(rows(p))==1
 functionals.append(['Catalog unavailable: manual portfolio remains usable','pass']);c.close()
 assert not errors,errors
 b.close()

def write(name,header,values):
 with (AUDIT/name).open('w',newline='') as f:
  x=csv.writer(f,lineterminator='\n');x.writerow(header);x.writerows(values)
write('portfolio-viewports.csv',['theme','width','view_state','result','page_overflow_px','panel_overflow_px'],results)
write('portfolio-functional-tests.csv',['check','result'],functionals)
write('portfolio-browser-errors.csv',['context','page_error'],errors)
print('PASS',len(results),'viewport/view-state checks,',len(functionals),'functional suites,',len(errors),'page errors.',flush=True)
