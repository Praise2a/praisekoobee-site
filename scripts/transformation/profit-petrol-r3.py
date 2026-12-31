"""R3 PROFIT and PETROL learning exercise acceptance, independent calculations."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from lxml import html
import http.server,threading,functools,subprocess,os,json,re,math
root=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages'
names=['profit','petrol'];widths=[320,375,390,430,768,1024,1366,1440,1920]
for name in names:
 rel=f'praisekoobee-github-pages/frameworks/{name}/index.html'
 old=html.fromstring(subprocess.check_output(['git','show','c8d64fa:'+rel]))
 new=html.fromstring((root/'frameworks'/name/'index.html').read_bytes())
 assert set(old.xpath('//*[@id]/@id')).issubset(set(new.xpath('//*[@id]/@id')))
 assert set(old.xpath('//a/@href')).issubset(set(new.xpath('//a/@href')))
 olddoc=old.xpath('//div[@class="doc"]')[0];newdoc=new.xpath('//div[@class="doc"]')[0]
 assert html.tostring(olddoc)==html.tostring(newdoc),name
 assert len(new.xpath('//*[@id="decision-guide"]//section'))==12
 for link in new.xpath('//*[@id="decision-guide"]//a/@href'):
  if link.startswith('#'):assert new.xpath('//*[@id=$v]',v=link[1:]),link
  elif link.startswith('/'):
   route,*fragment=link.split('#');dest=root/route.lstrip('/');assert dest.exists(),link
   if fragment:assert html.parse(str(dest/'index.html' if dest.is_dir() else dest)).xpath('//*[@id=$v]',v=fragment[0]),link
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_address[1])
results=[]
def expected(capex,gross,opex,years,rate):
 # Closed form independent of JS year-by-year recurrence.
 net=gross-opex
 discount=years if rate==0 else (1-(1+rate)**(-years))/rate
 return net,net*discount-capex
def dollars(s):
 return float(re.sub(r'[^0-9.\-]','',s.replace('−','-')))
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM',str(root.parents[1]/'browser-bin/chromium')),args=['--no-sandbox','--disable-dev-shm-usage'])
 for name in names:
  for theme in ['light','dark']:
   for width in widths:
    ctx=browser.new_context(viewport={'width':width,'height':850},device_scale_factor=1,reduced_motion='reduce')
    page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
    page.goto(base+'/frameworks/'+name+'/?theme='+theme,wait_until='domcontentloaded')
    q=page.locator;page.wait_for_timeout(50)
    assert q('#decision-guide').count()==1
    assert q('#decision-guide .fg-part').count()==12
    assert q('h1').first.is_visible()
    def check():
     d=page.evaluate('()=>({w:document.documentElement.scrollWidth,visible:innerWidth})')
     assert d['w']<=width+1,(name,theme,width,d)
     # Independent overflow within exercise including inputs/results.
     d=page.evaluate('''()=>Array.from(document.querySelectorAll('#decision-guide *')).filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>innerWidth+1||r.left< -1)}).map(e=>[e.tagName,e.id,e.className]).slice(0,10)''')
     assert not d,(name,width,d)
    check()
    states=0
    if name=='profit':
     def verify(a=(80000,36000,6000),b=(120000,44000,4000),years=5,rate=.08):
      for c,v in [('a',a),('b',b)]:
       net,npv=expected(*v,years,rate)
       assert abs(dollars(q('#fg-'+c+'-net').inner_text())-net)<.01
       assert abs(dollars(q('#fg-'+c+'-npv').inner_text())-npv)<=.006
       pay=q('#fg-'+c+'-pay').inner_text()
       if net>0:assert pay.startswith(f'{v[0]/net:.2f} years'),pay
       else:assert 'Not reached' in pay
     verify();states+=1
     q('#fg-discount').fill('0');verify(rate=0);check();states+=1
     q('#fg-a-gross').fill('0');verify(a=(80000,0,6000),rate=0);assert q('#fg-a-bar').evaluate('e=>e.classList.contains("negative")');check();states+=1
     q('#fg-years').fill('');assert q('#fg-error').inner_text();assert q('#fg-a-npv').inner_text()=='—';check();states+=1
     q('#fg-reset').click();verify();assert q('#fg-error').inner_text()=='';states+=1
     q('#fg-a-cost').fill('999999999');verify(a=(999999999,36000,6000));check();states+=1
     q('#fg-reset').click();verify()
    else:
     assert '0 of 6' in q('#fg-count').inner_text()
     assert 'beyond' in q('#fg-range').inner_text()
     assert 'Replan' in q('#fg-decision').inner_text();states+=1
     q('#fg-preset').click();assert '4 of 6' in q('#fg-count').inner_text()
     assert 'unresolved constraint' in q('#fg-decision').inner_text();check();states+=1
     q('#fg-low').fill('36000');q('#fg-high').fill('44000')
     assert 'within' in q('#fg-range').inner_text();assert '−10.00% / +10.00%'==q('#fg-deviation').inner_text()
     assert '$36,000 – $44,000'==q('#fg-g2').inner_text();states+=1
     for i in range(6):q('#fg-state-'+str(i)).select_option('ready')
     assert '6 of 6' in q('#fg-count').inner_text();assert 'gate committee' in q('#fg-decision').inner_text();assert 'ready to discuss' in q('#fg-decision').inner_text();check();states+=1
     q('#fg-state-2').select_option('mitigated');assert 'mitigations' in q('#fg-decision').inner_text();states+=1
     q('#fg-low').fill('41000');assert 'positive central estimate' in q('#fg-error').inner_text();assert q('#fg-g2').inner_text()=='—';check();states+=1
     q('#fg-reset').click();assert '0 of 6' in q('#fg-count').inner_text();assert 'beyond' in q('#fg-range').inner_text()
     assert q('#fg-error').inner_text()=='';states+=1
    if width in (390,1440):
     q('#decision-guide').scroll_into_view_if_needed();page.screenshot(path=f'/tmp/{name}-r3-{theme}-{width}.png',full_page=False)
     q('#decision-guide .fg-map a').first.click();assert page.url.endswith('#method-element-1')
    assert not errors,(name,theme,width,errors)
    record={'framework':name,'theme':theme,'width':width,'interactive_states':states,'no_horizontal_overflow':True,'js_errors':0}
    results.append(record);print(record,flush=True);ctx.close()
 browser.close()
server.shutdown()
Path('/tmp/profit-petrol-r3.json').write_text(json.dumps(results,indent=2))
print('PASS 36 framework × width × theme runs. Both original article bodies unchanged; original anchor/link preservation and all new local guide destinations checked.')
