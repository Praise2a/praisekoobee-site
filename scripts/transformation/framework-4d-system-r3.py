from pathlib import Path
from playwright.sync_api import sync_playwright
from lxml import html
import http.server, threading, functools, subprocess, json, hashlib, os
from urllib.request import urlopen
from urllib.parse import urlsplit
root=Path(__file__).resolve().parents[2]
site=root/'praisekoobee-github-pages'
ref='c8d64fa524bdf4ec5ff9e2b19c6054da97587aba'
names=['4d-approach','higher-sid']
headings=['Overview','Business problem','When to use it','Interactive visualization','Inputs','Methodology','Mathematical foundation','Worked example','Decision criteria','Limitations','Related resources','Advisory application']
preservation={}
for name in names:
 path='praisekoobee-github-pages/frameworks/'+name+'/index.html'
 raw=subprocess.check_output(['git','show',ref+':'+path],cwd=root)
 old=html.fromstring(raw)
 new=html.fromstring((root/path).read_bytes())
 a=old.xpath('//main')[0];b=new.xpath('//main')[0]
 guide=b.xpath('.//*[@id="decision-guide"]')[0]
 assert [' '.join(x.text_content().strip().split())[3:] for x in guide.xpath('.//section/h3')]==headings
 # Verify original main exact markup (including whitespace, text, inline SVG/canvas and visual attributes) survives unchanged.
 old_mark=html.tostring(a,encoding='unicode').strip()
 guide.drop_tree()
 new_mark=html.tostring(b,encoding='unicode').strip()
 # Only the additive surrounding newlines are ignored.
 norm=lambda v:' '.join(v.split())
 assert norm(old_mark)==norm(new_mark),name
 assert not (set(old.xpath('//*[@id]/@id'))-set(new.xpath('//*[@id]/@id'))),name
 new=html.fromstring((root/path).read_bytes())
 links=sorted(set(new.xpath('//main//*[@id="decision-guide"]//a/@href')))
 preservation[name]={'baseline_sha256':hashlib.sha256(raw).hexdigest(),'original_main_exact_normalized_markup':True,'original_ids':len(set(a.xpath('.//*[@id]/@id'))),'original_links':len(set(a.xpath('.//a/@href'))),'original_visuals':len(a.xpath('.//svg|.//canvas|.//img')),'added_guide_links':links}

class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  try:return super().do_GET()
  except (BrokenPipeError,ConnectionResetError):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)));threading.Thread(target=s.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(s.server_port)
for name,data in preservation.items():
 for href in data['added_guide_links']:
  if href.startswith('#'):
   assert html.parse(str(site/'frameworks'/name/'index.html')).xpath('//*[@id=$id]',id=href[1:]),href
  elif href.startswith('/'):
   with urlopen(base+href,timeout=10) as response:
    assert response.status==200,href
    raw=response.read()
    frag=urlsplit(href).fragment
    if frag and not frag.startswith('/'):
     assert html.fromstring(raw).xpath('//*[@id=$id]',id=frag),href
contrast_js=r'''() => {
 const rgba=v=>{let a=v.match(/[\d.]+/g)?.map(Number)||[0,0,0,0];return [...a.slice(0,3),a.length>3?a[3]:1]};
 const lum=a=>a.slice(0,3).map(t=>{let s=t/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
 const over=(a,b)=>a.slice(0,3).map((v,i)=>v*a[3]+b[i]*(1-a[3])).concat(1);
 const bg=e=>{let chain=[];while(e){chain.unshift(rgba(getComputedStyle(e).backgroundColor));e=e.parentElement}return chain.reduce((b,a)=>over(a,b),[255,255,255,1])};
 let issues=[],minimum=Infinity,n=0;
 for(let e of document.querySelectorAll('#decision-guide *')){
  if(!e.getClientRects().length || !e.textContent.trim() || !Array.from(e.childNodes).some(n=>n.nodeType===3&&n.textContent.trim()))continue;
  if(!e.checkVisibility())continue;
  let st=getComputedStyle(e),background=bg(e),fg=over(rgba(st.color),background),l1=lum(fg),l2=lum(background),r=(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05),large=parseFloat(st.fontSize)>=24||parseFloat(st.fontSize)>=18.66&&parseFloat(st.fontWeight)>=700;
  minimum=Math.min(minimum,r);n++;if(r<(large?3:4.5)-.005)issues.push({text:e.textContent.trim().slice(0,60),ratio:r,fg:st.color,bg:background,tag:e.tagName});
 }
 return {minimum,n,issues}
}'''
records=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH',str(root.parent/'browser-bin/chromium')),args=['--no-sandbox','--disable-webgl'])
 for name in names:
  for theme in ['dark','light']:
   for width in [320,375,390,430,768,1024,1366,1440,1920]:
    h=850 if width<1024 else 900
    c=b.new_context(viewport={'width':width,'height':h},reduced_motion='reduce')
    c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
    p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(base+'/frameworks/'+name+'/?theme='+theme,wait_until='domcontentloaded');p.wait_for_timeout(100)
    guide=p.locator('#decision-guide');assert guide.is_visible()
    assert p.evaluate("document.documentElement.getAttribute('data-theme')") in (('light',) if theme=='light' else (None,'dark'))
    assert guide.locator('.pk-osdg-part').count()==12
    overflow=p.evaluate('document.documentElement.scrollWidth')-width
    inner=guide.evaluate('e=>e.scrollWidth-e.clientWidth')
    assert overflow<=1 and inner<=1,(name,width,theme,overflow,inner)
    ct=p.evaluate(contrast_js);assert not ct['issues'],(name,width,theme,ct['issues'])
    if name=='4d-approach':
     for i,title in enumerate(['Discover','Design','Decide','Deliver']):
      button=p.locator(f'[data-stage="{i}"]')
      button.focus();p.keyboard.press('Enter');assert button.get_attribute('aria-pressed')=='true'
      assert p.locator('#capital-phase-title').inner_text()==title
      checkboxes=p.locator('#capital-evidence [type=checkbox]')
      assert checkboxes.count()==4 and p.locator('#capital-gaps li').count()==4
      for ch in checkboxes.all():
       ch.focus();p.keyboard.press('Space');assert ch.is_checked()
      assert p.locator('#capital-gaps li').count()==0
      assert 'not approval' in p.locator('#capital-status').inner_text()
     p.locator('[data-stage="0"]').click();assert p.locator('#capital-evidence input:checked').count()==4
     p.locator('#capital-reset').click();assert p.locator('#capital-evidence input:checked').count()==0 and p.locator('#capital-gaps li').count()==4
     p.locator('[data-stage="1"]').click();assert p.locator('#capital-evidence input:checked').count()==0
     controls=4*5+4
    else:
     original=['Holism','Interdependence','Goal seeking','Hierarchy','Entropy','Regulation','Specialization','Input, transformation, output','Differentiation']
     assert p.locator('[data-element]').count()==9
     for i,title in enumerate(original):
      btn=p.locator(f'[data-element="{i}"]');btn.focus();p.keyboard.press('Enter');assert btn.get_attribute('aria-pressed')=='true'
      assert p.locator('#system-element').inner_text()==title
      question=p.locator('#system-question').inner_text()
      assert question.endswith('?') and 'Review required:' in p.locator('#system-conclusion').inner_text()
      p.locator('[name="decision-approach"][value="system"]').check()
      assert 'Whole-plant review proposed:' in p.locator('#system-conclusion').inner_text()
      assert p.locator('#system-question').inner_text()==question
      p.locator('[name="decision-approach"][value="local"]').check()
     p.locator('#system-reset').click();assert p.locator('#system-element').inner_text()=='Holism'
     assert p.locator('[name="decision-approach"][value="local"]').is_checked()
     controls=9*3+1
    if width in [390,1440]:
     p.locator('#decision-part-4').scroll_into_view_if_needed()
     p.screenshot(path=f'/tmp/decision-guide-{name}-{theme}-{width}.png')
    ct2=p.evaluate(contrast_js);assert not ct2['issues'],ct2['issues']
    assert not errors,(name,width,theme,errors)
    records.append({'page':name,'width':width,'theme':theme,'overflow':overflow,'guide_overflow':inner,'controls_exercised':controls,'contrast_checks':ct['n']+ct2['n'],'minimum_contrast':round(min(ct['minimum'],ct2['minimum']),2),'status':'PASS'})
    print(records[-1],flush=True)
    c.close()
 b.close()
(root/'docs/transformation-20261231/framework-4d-system-r3.json').write_text(json.dumps({'preservation':preservation,'records':records},indent=2))
