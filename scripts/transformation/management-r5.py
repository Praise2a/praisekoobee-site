from pathlib import Path
from playwright.sync_api import sync_playwright
from lxml import html
import http.server,threading,functools,subprocess,json,hashlib,os,csv
root=Path(__file__).resolve().parents[2];site=root/'praisekoobee-github-pages'
ref='7c454560e8e90b01aae1e754f8ae29036c6ce229'
fields=['Title','Business problem','Why study it','Learning objectives','Required background','Instructions','Data procedure','Interactive workspace','Results','Interpretation','Recommended action','Helper guide','Exports']
dirs=['lean-games/plant-manager','reliabilityworks']
preservation={}
for d in dirs:
 original=subprocess.check_output(['git','ls-tree','-r','--name-only',ref,'--','praisekoobee-github-pages/'+d],cwd=root).decode().splitlines()
 changed=[]
 for f in original:
  old=subprocess.check_output(['git','show',ref+':'+f],cwd=root)
  new=(root/f).read_bytes()
  if old!=new:changed.append(f.split('/')[-1])
 preservation[d]={'original_files':len(original),'changed_original_files':changed}
assert preservation[dirs[0]]['changed_original_files']==['help.html']
assert set(preservation[dirs[1]]['changed_original_files'])=={'help-guide.mjs','help.html','index.html','app.mjs','management-ui.mjs'}
for f,a,b in [('management-ui.mjs','./help-guide.mjs?v=1','./help-guide.mjs?v=transformation-r5'),('app.mjs','./management-ui.mjs?v=rw9-guide','./management-ui.mjs?v=transformation-r5'),('index.html','app.mjs?v=rw9-guide','app.mjs?v=transformation-r5')]:
 filename='praisekoobee-github-pages/reliabilityworks/'+f
 old=subprocess.check_output(['git','show',ref+':'+filename],cwd=root)
 assert old.replace(a.encode(),b.encode(),1)==(root/filename).read_bytes(),f
# Plant Manager original chapters exact normalized markup; existing 10 navigation hrefs and PDF controls preserved.
p='praisekoobee-github-pages/lean-games/plant-manager/help.html';old=html.fromstring(subprocess.check_output(['git','show',ref+':'+p],cwd=root));new=html.parse(str(root/p))
assert [html.tostring(x,encoding='unicode') for x in old.xpath('//main/section[@class="chapter"]')]==[html.tostring(x,encoding='unicode') for x in new.xpath('//main/section[@class="chapter"]')]
# RW new guide only adds a practice brief and its jump control; every prior guide renderer line remains exact after removing those.
p='praisekoobee-github-pages/reliabilityworks/help-guide.mjs'
old=subprocess.check_output(['git','show',ref+':'+p],cwd=root).decode()
new=(root/p).read_text();lines=new.splitlines(keepends=True)
clean=''.join(x for x in lines if 'id=\\"rwGuideBrief\\"' not in x).replace("+jump('rwGuideBrief','Practice brief')","")
assert clean==old
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  try:return super().do_GET()
  except (BrokenPipeError,ConnectionResetError):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)));threading.Thread(target=s.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(s.server_port)
contrast_js=r'''() => {
 const rgba=v=>{let a=v.match(/[\d.]+/g)?.map(Number)||[0,0,0,0];return [...a.slice(0,3),a.length>3?a[3]:1]};
 const lum=a=>a.slice(0,3).map(t=>{let s=t/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
 const over=(a,b)=>a.slice(0,3).map((v,i)=>v*a[3]+b[i]*(1-a[3])).concat(1);
 const bg=e=>{let chain=[];while(e){chain.unshift(rgba(getComputedStyle(e).backgroundColor));e=e.parentElement}return chain.reduce((b,a)=>over(a,b),[255,255,255,1])};
 let issues=[],minimum=Infinity,n=0;
 for(let e of document.querySelectorAll('main *')){
  if(!e.getClientRects().length || !e.textContent.trim() || !Array.from(e.childNodes).some(n=>n.nodeType===3&&n.textContent.trim()))continue;
  if(!e.checkVisibility())continue;
  let st=getComputedStyle(e),background=bg(e),fg=over(rgba(st.color),background),l1=lum(fg),l2=lum(background),r=(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05),large=parseFloat(st.fontSize)>=24||parseFloat(st.fontSize)>=18.66&&parseFloat(st.fontWeight)>=700;
  minimum=Math.min(minimum,r);n++;if(r<(large?3:4.5)-.005)issues.push({text:e.textContent.trim().slice(0,70),ratio:r,fg:st.color,bg:background,tag:e.tagName,cls:e.className});
 }
 return {minimum,n,issues}
}'''
records=[];native=[];mode=os.environ.get('MANAGEMENT_TEST_MODE','all')
browser=os.environ.get('CHROMIUM_PATH',str(root.parent/'browser-bin/chromium'))
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=browser,args=['--no-sandbox','--disable-webgl','--disable-gpu'])
 for d in (dirs if mode!='native' else []):
  for theme in ['dark','light']:
   for width in [320,375,390,430,768,1024,1366,1440,1920]:
    ctx=b.new_context(viewport={'width':width,'height':850},reduced_motion='reduce',accept_downloads=True);ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
    p=ctx.new_page();p.set_default_timeout(15000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(base+'/'+d+'/help.html?theme='+theme,wait_until='domcontentloaded')
    brief=p.locator('#learning-brief' if d==dirs[0] else '#rwGuideBrief');brief.wait_for()
    assert brief.locator('dt').all_inner_texts()==fields
    assert p.locator('html').get_attribute('data-rw-theme')==theme
    assert p.evaluate('document.documentElement.scrollWidth')<=width+1,(d,theme,width,p.evaluate('document.documentElement.scrollWidth'))
    if d==dirs[0]:
     assert p.locator('main .chapter').count()==10
     assert p.locator('.sidebar a').count()==10
    else:
     assert p.locator('[data-guide-card]').count()==38
     assert p.locator('.rw-guide-workflow').count()==5
     p.locator('#rwGuideSearch').fill('vibration')
     assert p.locator('[data-guide-card][data-screen="Diagnostic lab"]').is_visible()
     p.locator('[data-guide-reset]').click()
     assert p.locator('[data-guide-card]:visible').count()==38
     p.locator('[data-guide-expand]').click()
     assert p.locator('[data-guide-card] details[open]').count()==38
     assert p.evaluate('document.documentElement.scrollWidth')<=width+1
    ct=p.evaluate(contrast_js)
    assert not ct['issues'],(d,theme,width,ct['issues'][:12])
    # Preference and standalone guide must not create campaign data.
    assert p.evaluate("Object.keys(localStorage).filter(k=>k==='rw.campaign.1'||k==='erw.campaign.v1').length") ==0
    p.locator('#rwThemeToggle').click()
    assert p.locator('html').get_attribute('data-rw-theme')!=theme
    assert not errors,errors
    records.append({'app':d,'theme':theme,'width':width,'contrast_samples':ct['n'],'minimum_contrast':round(ct['minimum'],2),'status':'PASS'})
    print(records[-1],flush=True);ctx.close()
 # Native practice in isolated temporary browser contexts. No persistent user browser or server settings used.
 for theme,width in ([('light',1440),('dark',390)] if mode!='guide' else []):
  ctx=b.new_context(viewport={'width':width,'height':900},accept_downloads=True,reduced_motion='reduce')
  ctx.add_init_script("localStorage.setItem('pk-theme',"+json.dumps(theme)+")")
  ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
  p=ctx.new_page();p.set_default_timeout(20000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(base+'/'+dirs[0]+'/?view=campaign&flat=1');p.locator('#source').wait_for()
  with ctx.expect_page() as pop:p.locator('dialog.unifiedCampaign .guideLink').click()
  g=pop.value;g.locator('#learning-brief').wait_for();assert g.locator('html').get_attribute('data-rw-theme')==theme;g.close()
  p.select_option('#source','fresh');p.fill('#startMonth','2028-01');p.click('#begin');p.locator('#fyClock').wait_for()
  state=lambda:p.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))")
  initial=state();clock=p.locator('#fyClock').inner_text()
  with ctx.expect_page() as pop:p.locator('dialog.unifiedCampaign .fyQuickNav .guideLink').click()
  g=pop.value;g.locator('#learning-brief').wait_for();g.close()
  assert state()==initial and p.locator('#fyClock').inner_text()==clock
  def mill(i):p.locator(f'.fyPortfolio button[data-mill="{i}"]').click()
  jump=lambda v:p.locator(f'button[data-jump="{v}"]').first.click()
  jump('fyMeeting');p.click('#fyRecordMeeting')
  for _ in range(35):
   if p.locator('#go').count():break
   if p.locator('.fiscal button[data-response="0"]').count():p.locator('.fiscal button[data-response="0"]').first.click()
   elif p.locator('#fyAck').count():p.click('#fyAck')
   elif p.locator('#reviewHandover').count():p.click('#reviewHandover')
   elif p.locator('#normal').count():p.click('#normal')
   else:
    active=int(p.locator('.fyPortfolio button[aria-pressed="true"]').get_attribute('data-mill'));mill(1-active)
  assert p.locator('#go').count();p.select_option('#fyspeed','432000');p.click('#go')
  p.wait_for_function("JSON.parse(localStorage.getItem('erw.campaign.v1')).index===1",timeout=45000)
  after=state();assert all(len(m['rows'])==1 for m in after['mills'])
  mill(0);jump('fyMeeting')
  assert after['mills'][0]['meetings'][0]['actual']
  assert after['mills'][0]['history'][0]['meeting']['actual']['good']==after['mills'][0]['history'][0]['good']
  with p.expect_download() as dl:p.click('#fyMeetingCSV')
  content=list(csv.reader(Path(dl.value.path()).open()));assert content[0][0]=='Type' and content[1][0]=='Meeting' and float(content[1][4])==after['mills'][0]['meetings'][0]['actual']['good']
  assert p.evaluate('document.documentElement.scrollWidth')<=width+1
  assert not errors,errors
  native.append({'app':dirs[0],'theme_preference':theme,'width':width,'guide_preserves_clock_and_state':True,'both_mills_posted_shift':True,'native_export':'meeting CSV','status':'PASS'})
  print(native[-1],flush=True);ctx.close()
  ctx=b.new_context(viewport={'width':width,'height':900},accept_downloads=True,reduced_motion='reduce')
  ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
  p=ctx.new_page();p.set_default_timeout(25000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(base+'/reliabilityworks/?theme='+theme);p.wait_for_selector('#strip button')
  nav=lambda name:p.locator(f'nav button[data-v="{name}"]').click()
  state=lambda:p.evaluate("JSON.parse(localStorage.getItem('rw.campaign.1'))")
  nav('Help Guide');p.locator('#rwGuideBrief').wait_for()
  before=state();clock=p.locator('#clock').inner_text()
  assert p.locator('#rwGuideBrief dt').all_inner_texts()==fields
  assert p.locator('[data-guide-card]').count()==38 and p.locator('.rw-guide-workflow').count()==5
  p.locator('#rwGuideSearch').fill('vibration');assert p.locator('[data-guide-card][data-screen="Diagnostic lab"]').is_visible()
  p.locator('[data-guide-reset]').click();assert p.locator('[data-guide-card]:visible').count()==38
  p.locator('[data-guide-card][data-screen="Plant overview"] [data-a="go"]').first.click()
  assert p.locator('#title').inner_text()=='Plant overview'
  assert state()==before and p.locator('#clock').inner_text()==clock
  p.select_option('#span','1');p.click('#advance')
  p.wait_for_function("JSON.parse(localStorage.getItem('rw.campaign.1')).h===1")
  nav('Reports');p.select_option('#mgReportKind','0');p.locator('[data-a="mgReport"]').click();assert p.locator('.mg-report').is_visible()
  for typ in ['PDF','DOCX','XLSX','PPTX','CSV','PNG']:
   with p.expect_download(timeout=20000) as dl:p.locator('[data-a="mgReportExport"][data-v="'+typ+'"]').click()
   raw=Path(dl.value.path()).read_bytes();assert len(raw)>80
   if typ in ['DOCX','XLSX','PPTX']:assert raw[:2]==b'PK'
   elif typ=='PDF':assert raw[:4]==b'%PDF'
   elif typ=='PNG':assert raw[:8]==b'\x89PNG\r\n\x1a\n'
  assert p.evaluate('document.documentElement.scrollWidth')<=width+1
  assert not errors,errors
  native.append({'app':'reliabilityworks','theme':theme,'width':width,'guide_preserves_clock_and_state':True,'native_elapsed_hour':1,'native_formats':['PDF','DOCX','XLSX','PPTX','CSV','PNG'],'status':'PASS'})
  print(native[-1],flush=True);ctx.close()
 b.close()
Path(os.environ.get('MANAGEMENT_TEST_OUTPUT',str(root/'docs/transformation-20261231/management-r5.json'))).write_text(json.dumps({'preservation':preservation,'guide_cases':records,'native_cases':native},indent=2))
