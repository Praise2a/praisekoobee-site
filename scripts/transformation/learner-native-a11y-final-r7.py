"""Targeted post-freeze checks of late accessibility-only native controls."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,os,http.server,threading,functools
root=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages';site=Path(os.environ.get('R7_SITE',str(root)))
meta=json.loads((site/'dashboard/curriculum.json').read_text())
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)));threading.Thread(target=srv.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(srv.server_port)
rows=[];dashboard=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl'])
 for i,c in enumerate(meta['lean']):
  if i<int(os.environ.get('R7_START','0')):continue
  cases=[('light',390),('dark',1440)] if c['id'] in ('line-balancing','standard-work','total-productive-maintenance','value-stream-mapping') else [('light',390) if i%2==0 else ('dark',1440)]
  for theme,width in cases:
   p=b.new_page(viewport={'width':width,'height':850});p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort());err=[];p.on('pageerror',lambda e:err.append(str(e)))
   l=c['lessons'][0];path,_,frag=l['url'].partition('#')
   p.goto(base+path+'?theme='+theme+'#'+frag,wait_until='domcontentloaded')
   p.wait_for_selector('#pk-lean-practice');assert p.locator('#mk').is_visible()
   assert p.locator('.jd-svg[aria-labelledby="t"]').count()==0
   lesson_named=p.locator('.jd-svg[role="img"][aria-label]').count()
   path,_,frag=c['practice'].partition('#')
   p.goto(base+path+'?theme='+theme+'#'+frag,wait_until='domcontentloaded')
   p.wait_for_selector('#jd-main, #lb-main')
   assert p.url.endswith('#'+frag)
   p.wait_for_timeout(200)
   assert p.locator('.jd-svg[aria-labelledby="t"]').count()==0
   named=p.locator('.jd-svg[role="img"][aria-label]').count()
   native='original simulator launch'
   if c['id']=='line-balancing':
    x=p.locator('ul.lb-checks').first;x.wait_for()
    assert x.get_attribute('role') is None and x.get_attribute('aria-live') in ('assertive','polite')
    assert x.locator('li').count()>0;native='validation list remains real list with live feedback'
   elif c['id']=='standard-work':
    tab=p.get_by_role('tab',name='3D cell')
    if tab.count():tab.click()
    x=p.locator('.sw-f3-chart');x.wait_for()
    assert x.get_attribute('role')=='group' and x.get_attribute('aria-label')
    assert p.locator('.sw-f3 [role=group][aria-label=Camera]').is_hidden()
    assert x.locator('.sw-ch-row').count()>0
    native='named visible standard-work chart group; unavailable-WebGL Camera controls hidden, chart intact'
   elif c['id']=='total-productive-maintenance':
    x=p.locator('.tc-flat').first;x.wait_for(timeout=12000)
    assert x.get_attribute('tabindex')=='0' and x.get_attribute('role')=='img'
    x.focus();assert x.evaluate('e=>e===document.activeElement')
    native='fallback schematic keyboard focus'
   elif c['id']=='value-stream-mapping':
    x=p.locator('.vm-canvas svg.vm-map').first;x.wait_for()
    assert x.get_attribute('role')=='group';native='interactive SVG named group'
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(c['id'],theme,width)
   assert not err,(c['id'],err)
   rows.append({'course':c['id'],'theme':theme,'width':width,'lesson_named_svg':lesson_named,'simulator_named_svg':named,'invalid_generic_svg_reference_absent':True,'native':native,'page_errors':err})
   print(c['id'],theme,width,'PASS',flush=True);p.close()
 # Verify the late dashboard button contrast correction on actual bound native
 # controls and assert refresh remains read-only.
 for theme in ('light','dark'):
  for width in (390,1440):
   p=b.new_page(viewport={'width':width,'height':850});err=[];p.on('pageerror',lambda e:err.append(str(e)))
   p.goto(base+'/dashboard/?theme='+theme,wait_until='domcontentloaded');p.wait_for_selector('#dash-content:not([hidden])')
   p.evaluate("localStorage.setItem('pk.learningPortfolio.v1','synthetic-byte-preservation')")
   before=p.evaluate("localStorage.getItem('pk.learningPortfolio.v1')")
   btn=p.locator('#refresh');btn.click();p.wait_for_selector('#dash-content:not([hidden])')
   contrast=btn.evaluate('''e=>{const s=getComputedStyle(e);const rgb=x=>x.match(/\\d+(?:\\.\\d+)?/g).slice(0,3).map(Number);const L=x=>x.map(v=>v/255).map(v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);const a=L(rgb(s.color)),b=L(rgb(s.backgroundColor));return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)}''')
   assert contrast>=4.5,(theme,contrast)
   assert before==p.evaluate("localStorage.getItem('pk.learningPortfolio.v1')")
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1') and not err
   dashboard.append({'theme':theme,'width':width,'actual_refresh_button_contrast':round(contrast,2),'read_only':True})
   p.close()
 b.close()
out=Path(os.environ.get('R7_EVIDENCE',str(root.parent/'docs/transformation-20261231')));(out/'learner-native-a11y-final-r7.json').write_text(json.dumps({'native_courses':rows,'dashboard':dashboard},indent=2))
print(len(rows),'native learner states and',len(dashboard),'dashboard button states passed.')
