from pathlib import Path
from playwright.sync_api import sync_playwright
from lxml import html
import http.server,threading,functools,subprocess,json
root=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages'
files=['model.mjs','backup.mjs','archives.mjs','curriculum.json'];baseline='d5da4f8'
for f in files:
 p=root/'dashboard'/f
 assert p.read_bytes()==subprocess.check_output(['git','show',baseline+':'+str(p.relative_to(root.parent))]),f
old=html.fromstring(subprocess.check_output(['git','show',baseline+':praisekoobee-github-pages/dashboard/index.html']))
new=html.fromstring((root/'dashboard/index.html').read_bytes())
assert set(old.xpath('//main//*[@id]/@id'))<=set(new.xpath('//main//*[@id]/@id'))
assert set(old.xpath('//main//a/@href'))<=set(new.xpath('//main//a/@href'))
for link in set(new.xpath('//main//a/@href')):
 if link.startswith('#'):assert new.xpath('//*[@id=$id]',id=link[1:])
 elif link.startswith('/'):assert (root/link.split('#')[0].split('?')[0].lstrip('/')).exists(),link
meta=json.loads((root/'dashboard/curriculum.json').read_text());now=1775005200000;c=meta['lean'][0];l=c['lessons'][0];belt=meta['sixSigma'][0];sl=belt['lessons'][0]
def j(x):return json.dumps(x,separators=(',',':'))
fixture={
 c['key']:j({'v':1,'lessons':{l['id']:now},'levels':{},'mastery':{l['id']:{'best':.85,'last':.75}},'activities':{'1':True},'practice':{},'capstone':None,'scenarios':[]}),
 'pk-ssl-v1':j({'v':1,'lessons':{sl['id']:now+1000},'migrated':True}),
 'pk-ssz-v1':j({'v':1,'lessons':{},'last':{},'hist':{}}),
 'pk-ssp-v1:yellow':j({'v':1,'hist':{'forms':[],'seq':1,'lastSeen':{}},'cur':None,'past':[{'at':'2026-04-01T09:00:00Z','label':'Practice','mode':'timed','correct':8,'total':10,'byDomain':{},'full':False}]}),
 'sel.progress':j([0,1,2]),'sel.assessments.v1':j({'history':[{'level':0,'name':'PRIVATE-LAB-FIXTURE','date':'2026-04-01T09:00:00Z','results':[],'score':80,'pass':True}]}),
 'pk.simCenter.favorites.v1':j(['msa-lab']),'pk.simCenter.recent.v1':j([{'id':'statistical-engineering-lab','at':now}]),
 'rw.campaign.1':j({'v':1,'h':5,'done':[0,1],'academy':{'0':{'conceptPassed':True,'evidence':{'notes':'synthetic','competency':{'passed':True}}}}}),
 'erw.campaign.v1':j({'format':'erw-idb-v1','index':4,'revision':5,'archiveKey':'fictional'}),
 'pk-ssz-cert-name':'PRIVATE-CERT-FIXTURE','pk.learningPortfolio.v1':'unrelated-exact-sentinel'}
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)));threading.Thread(target=s.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(s.server_port);url=base+'/dashboard/'
def ready(p):p.wait_for_selector('#dash-content:not([hidden])',timeout=20000)
def snap(p,keys):return p.evaluate('(ks)=>Object.fromEntries(ks.map(k=>[k,localStorage.getItem(k)]))',list(keys))
def dims(p):return p.evaluate('({width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight})')
def contrast(p):
 return p.evaluate('''()=>{
  const sels=['.dash h1','.dash .lede','.dash-tag','.dash-tile .dash-label','.dash-tile strong','.dash-tile p','.dash-read-note','.dash-quick h3','.dash-quick .dash-label','.dash-quick-links a','.dash-fold > summary','.dash-fold > summary span','.dash-heading .dash-caption','#professional-portfolio-title','.dash-control','#restore-file','#continue-list .dash-compact-action'];
  const rgb=v=>{const a=v.match(/(?<=\\()[^)]*/)?.[0].replace(/\\//g,' ').split(/[ ,]+/).map(Number);return a&&a.length>=3?[a[0],a[1],a[2],a.length>3?a[3]:1]:null};
  const lum=a=>a.slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
  return sels.map(sel=>{const e=document.querySelector(sel);if(!e)return {sel,missing:true};
    const cs=getComputedStyle(e),fg=rgb(cs.color);
    let bg=null,gradient=false;for(let x=e;x;x=x.parentElement){const c=getComputedStyle(x);if(c.backgroundImage!=='none'){gradient=true;break}const a=rgb(c.backgroundColor);if(a&&a[3]>.95){bg=a;break}}
    if(!fg||!bg||gradient)return {sel,skip:gradient?'gradient':'unresolved',fg,bg};
    const ratio=(Math.max(lum(fg),lum(bg))+.05)/(Math.min(lum(fg),lum(bg))+.05);
    const large=parseFloat(cs.fontSize)>=24||(parseFloat(cs.fontSize)>=18.66&&parseInt(cs.fontWeight)>=700);
    return {sel,ratio:Math.round(ratio*100)/100,min:large?3:4.5,fg,bg};
  });
 }''')
records=[];contrasts=[];malformed=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=str(root.parent.parent/'browser-bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 for theme in ('light','dark'):
  for width in (320,375,390,430,768,1024,1366,1440,1920):
   p=b.new_page(viewport={'width':width,'height':850});errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
   p.goto(url+'?theme='+theme,wait_until='domcontentloaded');ready(p)
   empty=dims(p);assert empty['width']<=width+1
   assert '0 / 783' in p.locator('#summary').inner_text()
   assert p.locator('#course-list .dash-course').count()==16
   assert p.locator('#dash-quick-list .dash-panel').count()==1
   assert 'Suggested practical activity' in p.locator('#dash-quick-list').text_content()
   assert p.locator('details.dash-fold[open]').count()==(0 if width<=600 else 9)
   assert p.locator('#professional-portfolio-link').is_visible()
   p.evaluate('(o)=>Object.entries(o).forEach(([k,v])=>localStorage.setItem(k,v))',fixture);p.reload();ready(p)
   p.add_style_tag(content='html{scroll-behavior:auto!important}')
   seeded=dims(p);assert seeded['width']<=width+1
   assert '2 / 783' in p.locator('#summary').inner_text()
   assert p.locator('#continue-list .dash-panel').count()==2
   q=p.locator('#dash-quick-list')
   assert q.locator('.dash-panel').count()==3
   assert 'Saved campaign reference' in q.text_content() and 'Recently launched' in q.text_content() and 'Favorite simulator' in q.text_content()
   assert q.locator('a[href="/reliabilityworks/"]').count()==1 and q.locator('a[href="/lean-games/statistical-engineering-lab/"]').count()==1 and q.locator('a[href="/lean-games/msa-lab/"]').count()==1
   assert 'PRIVATE' not in p.locator('#dash-content').inner_text()
   assert snap(p,fixture)==fixture
   # Native disclosure keyboard and responsive open content; preserve 16 original course cards.
   if width<=600:
    fold=p.locator('[data-fold="courses"]');fold.locator('summary').focus();fold.locator('summary').press('Enter')
    assert fold.get_attribute('open') is not None and p.locator('#coursefilter').is_visible()
    p.locator('#coursefilter').select_option('started');assert p.locator('#course-list .dash-course').count()==2
    p.locator('#coursefilter').select_option('all');assert p.locator('#course-list .dash-course').count()==16
    assert dims(p)['width']<=width+1
    fold.locator('summary').press('Enter');assert fold.get_attribute('open') is None
   if width in (390,1440):
    # Deep links and native records after unfolding.
    p.locator('.dash-jumps a[href="#certificates"]').click();assert p.locator('[data-fold="certificates"]').get_attribute('open') is not None
    assert '1 / 26' in p.locator('#certificate-list').inner_text()
    p.locator('.dash-jumps a[href="#practice"]').click();assert p.locator('[data-fold="practice"]').get_attribute('open') is not None
    assert 'Measurement System Analysis' in p.locator('#favorites').inner_text()
    p.locator('.dash-jumps a[href="#campaigns"]').click();assert 'revision 5' in p.locator('#campaign-list').inner_text()
    p.locator('.dash-jumps a[href="#assessment-records"]').click();assert '80%' in p.locator('#scores').inner_text()
    assert dims(p)['width']<=width+1
    vals=contrast(p);contrasts.append({'theme':theme,'width':width,'samples':vals})
    low=[v for v in vals if 'ratio' in v and v['ratio']+.01<v['min']]
    assert not low,(theme,width,low)
    if width==390:
     p.goto(url+'?theme='+theme+'#lessons');ready(p);assert p.locator('[data-fold="lessons"]').get_attribute('open') is not None
     assert p.locator('#lesson-query').is_visible()
   assert snap(p,fixture)==fixture
   assert not errs,(theme,width,errs)
   records.append({'theme':theme,'width':width,'empty_height':empty['height'],'seeded_height':seeded['height'],'initial_folded':9 if width<=600 else 0,'empty_and_seeded_no_overflow':True,'source_storage_unchanged':True})
   print(theme,width,empty,seeded,'PASS',flush=True);p.close()
 # Fresh malformed state, cross-tab storage refresh, source bytes untouched.
 for theme in ('light','dark'):
  cxt=b.new_context(viewport={'width':390,'height':850});p=cxt.new_page();errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
  p.goto(url+'?theme='+theme);ready(p)
  bad={c['key']:'{malformed','pk-ssl-v1':'not-json','pk.learningPortfolio.v1':'preserve'}
  p.evaluate('(o)=>Object.entries(o).forEach(([k,v])=>localStorage.setItem(k,v))',bad);p.reload();ready(p)
  assert 'Partial' in p.locator('#summary').inner_text()
  assert 'Some course records could not be read' in p.locator('#dash-read-note').inner_text()
  assert snap(p,bad)==bad
  tab=cxt.new_page();tab.goto(base+'/favicon.svg')
  tab.evaluate("localStorage.setItem('pk.simCenter.favorites.v1',JSON.stringify(['msa-lab']))")
  p.wait_for_function("document.querySelector('#dash-quick-list').textContent.includes('Favorite simulator')")
  assert snap(p,bad)==bad and not errs,errs
  malformed.append({'theme':theme,'malformed_records_unchanged':True,'cross_tab_refresh':True,'no_page_errors':True});cxt.close()
 b.close()
(root.parent/'docs/transformation-20261231/dashboard-phase12-r6.json').write_text(json.dumps({'baseline':baseline,'model_backup_archives_curriculum_exact':True,'old_main_ids_links_retained':True,'responsive':records,'contrast':contrasts,'malformed_and_cross_tab':malformed},indent=2))
print('18 fresh empty + 18 seeded responsive cases, keyboard disclosure/deep link, contrast, malformed and cross-tab passed.',flush=True)
