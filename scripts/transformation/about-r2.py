from pathlib import Path
from playwright.sync_api import sync_playwright
from lxml import html
import http.server,threading,functools,subprocess,json,re,hashlib,os
from urllib.request import urlopen
from urllib.parse import urlsplit
root=Path(__file__).resolve().parents[2]
site=root/'praisekoobee-github-pages'
baseline=subprocess.check_output(['git','show','80bb5111fe5559818a9c3a10d858a32355f32a3c:praisekoobee-github-pages/about/index.html'],cwd=root)
before=html.fromstring(baseline); after=html.fromstring((site/'about/index.html').read_bytes())
norm=lambda x:' '.join(x.split())
old_main,new_main=before.xpath('//main')[0],after.xpath('//main')[0]
new_text=norm(new_main.text_content())
for x in old_main.xpath('.//p|.//li'):
 assert norm(x.text_content()) in new_text,norm(x.text_content())
for row in old_main.xpath('.//table//tr'):
 assert norm(row.text_content()) in new_text,norm(row.text_content())
for tag,attr in [('a','href'),('img','src')]:
 assert set(old_main.xpath(f'.//{tag}/@{attr}'))<=set(new_main.xpath(f'.//{tag}/@{attr}'))
assert set(old_main.xpath('.//*[@id]/@id'))<=set(new_main.xpath('.//*[@id]/@id'))
assert len(new_main.xpath('.//*[@id]/@id'))==len(set(new_main.xpath('.//*[@id]/@id')))
assert new_main.xpath('.//a[@download]/@href')==old_main.xpath('.//a[@download]/@href')
pdf=site/'praise-koobee-executive-profile.pdf'
assert pdf.read_bytes()==subprocess.check_output(['git','show','80bb5111fe5559818a9c3a10d858a32355f32a3c:praisekoobee-github-pages/praise-koobee-executive-profile.pdf'],cwd=root)
portrait=site/'img/praise-koobee-portrait-3.jpg'
assert portrait.read_bytes()==subprocess.check_output(['git','show','80bb5111fe5559818a9c3a10d858a32355f32a3c:praisekoobee-github-pages/img/praise-koobee-portrait-3.jpg'],cwd=root)
for href in set(new_main.xpath('.//a/@href')):
 if href.startswith('/'):
  f=site/href.split('#')[0].lstrip('/')
  assert f.exists(),href
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path.startswith('/__baseline'):
   self.send_response(200);self.send_header('Content-Type','text/html');self.end_headers();self.wfile.write(baseline);return
  try:return super().do_GET()
  except (BrokenPipeError,ConnectionResetError):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)));threading.Thread(target=s.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(s.server_port)
local_verified=[]
for href in sorted(set(new_main.xpath('.//a/@href'))):
 if not href.startswith('/'): continue
 with urlopen(base+href,timeout=10) as response:
  assert response.status==200,href
  raw=response.read()
  frag=urlsplit(href).fragment
  if frag:
   assert html.fromstring(raw).xpath('//*[@id=$id]',id=frag),href
 local_verified.append(href)
contrast_js=r'''() => {
 const rgba=v=>{let a=v.match(/[\d.]+/g)?.map(Number)||[0,0,0,0];return [...a.slice(0,3),a.length>3?a[3]:1]};
 const lum=a=>a.slice(0,3).map(t=>{let s=t/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
 const over=(a,b)=>a.slice(0,3).map((v,i)=>v*a[3]+b[i]*(1-a[3])).concat(1);
 const bg=e=>{let chain=[];while(e){chain.unshift(rgba(getComputedStyle(e).backgroundColor));e=e.parentElement}return chain.reduce((b,a)=>over(a,b),[255,255,255,1])}
 let issues=[],minimum=Infinity,n=0;
 for(let e of document.querySelectorAll('main *')){
  if(!e.getClientRects().length || !e.textContent.trim() || !Array.from(e.childNodes).some(n=>n.nodeType===3&&n.textContent.trim())) continue;
  if(!e.checkVisibility())continue;
  let st=getComputedStyle(e),background=bg(e),fg=over(rgba(st.color),background),l1=lum(fg),l2=lum(background),r=(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05),large=parseFloat(st.fontSize)>=24||parseFloat(st.fontSize)>=18.66&&parseFloat(st.fontWeight)>=700;
  minimum=Math.min(minimum,r);n++;if(r<(large?3:4.5)-.005)issues.push({text:e.textContent.trim().slice(0,60),ratio:r,fg:st.color,bg:background,tag:e.tagName});
 }
 return {minimum,n,issues}
}'''
records=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH',str(root.parent/'browser-bin/chromium')),args=['--no-sandbox','--disable-webgl'])
 for theme in ['dark','light']:
  for width in [320,375,390,430,768,1024,1366,1440,1920]:
   h=850 if width<1024 else 900
   c=b.new_context(viewport={'width':width,'height':h},accept_downloads=True)
   c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
   p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   baseline_h=None
   if width==390:
    p.goto(base+'/__baseline?theme='+theme);p.wait_for_timeout(150);baseline_h=p.evaluate('document.documentElement.scrollHeight')
   p.goto(base+'/about/?theme='+theme);p.wait_for_timeout(180)
   assert p.locator('h1').count()==1
   assert p.evaluate("document.documentElement.getAttribute('data-theme')") in (('light',) if theme=='light' else (None,'dark'))
   height=p.evaluate('document.documentElement.scrollHeight')
   assert p.evaluate('document.documentElement.scrollWidth')<=width+1,(width,theme,'initial overflow')
   img=p.locator('main img');assert img.evaluate('e=>e.complete&&e.naturalWidth>0')
   bb=img.bounding_box();assert abs(bb['height']/bb['width']-901/720)<.02,bb
   assert p.locator('main .about-photo').evaluate('e=>parseFloat(getComputedStyle(e).borderRadius)<=10')
   ct=p.evaluate(contrast_js);assert not ct['issues'],(theme,width,ct)
   assert p.locator('main details[open]').count()==0
   assert p.locator('main .pk-design-button').first.bounding_box()['y']<h
   if width in [390,1440]:
    p.screenshot(path=f'/tmp/about-r2-{theme}-{width}.png',full_page=True)
   for summary in p.locator('main details>summary').all():
    summary.focus();p.keyboard.press('Enter');assert summary.evaluate('e=>e.parentElement.open')
   assert p.locator('main .pg-creds li').count()==8
   assert p.evaluate('document.documentElement.scrollWidth')<=width+1,(width,theme,'expanded overflow')
   expanded=p.evaluate(contrast_js);assert not expanded['issues'],(theme,width,expanded)
   assert p.locator('main .pg-creds').is_visible()
   for summary in p.locator('main details>summary').all():
    summary.focus();p.keyboard.press('Space');assert not summary.evaluate('e=>e.parentElement.open')
   if width==390:
    for id in old_main.xpath('.//*[@id]/@id'):
     p.goto(base+'/about/?theme='+theme+'&anchor='+id+'#'+id)
     p.wait_for_timeout(700)
     assert p.locator('#'+id).is_visible()
     bound=p.locator('#'+id).bounding_box()
     assert 0<=bound['y']<h,(id,bound)
    p.goto(base+'/about/?theme='+theme)
    with p.expect_download() as dl: p.locator('main a[download]').click()
    assert dl.value.suggested_filename==pdf.name
    assert Path(dl.value.path()).read_bytes()==pdf.read_bytes()
   assert not errors,(theme,width,errors)
   records.append({'width':width,'theme':theme,'height':h,'document_height':height,'screens':round(height/h,2),'baseline_height':baseline_h,'initial_contrast_checks':ct['n'],'expanded_contrast_checks':expanded['n'],'minimum_contrast':round(min(ct['minimum'],expanded['minimum']),2),'status':'PASS'})
   print(records[-1],flush=True);c.close()
 b.close()
out={'production_baseline_sha256':hashlib.sha256(baseline).hexdigest(),'portrait_sha256':hashlib.sha256(portrait.read_bytes()).hexdigest(),'executive_profile_sha256':hashlib.sha256(pdf.read_bytes()).hexdigest(),'records':records,'original_main_links_retained':len(set(old_main.xpath('.//a/@href'))),'original_anchor_ids':old_main.xpath('.//*[@id]/@id'),'held_credentials':8,'local_links_verified':local_verified,'external_link_preservation':'Exact original LinkedIn URL retained; external account availability not tested'}
(root/'docs/transformation-20261231/about-r2.json').write_text(json.dumps(out,indent=2))
