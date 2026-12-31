from pathlib import Path
from playwright.sync_api import sync_playwright
from lxml import html
import hashlib, json, subprocess, functools, threading, http.server, sys
root=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages'
slugs=['g-framework','post-at-lab']
baseline='c8d64fa'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)
records=[]
preserved={}
for slug in slugs:
 file=root/'frameworks'/slug/'index.html'
 old=subprocess.check_output(['git','show',baseline+':'+str(file.relative_to(root.parent))])
 new=file.read_bytes()
 a,b=html.fromstring(old),html.fromstring(new)
 for xpath in ['//div[@class="doc"]','//section[@id="practice-guide"]','//section[@id="questions"]']:
  assert html.tostring(a.xpath(xpath)[0],with_tail=False)==html.tostring(b.xpath(xpath)[0],with_tail=False),(slug,xpath)
 oldscripts=a.xpath('//script[not(@src)]/text()')
 newscripts=b.xpath('//script[not(@src)]/text()')
 assert oldscripts==newscripts,slug
 links=set(a.xpath('//main//a/@href'))
 assert links<=set(b.xpath('//main//a/@href'))
 assert set(a.xpath('//*[@id]/@id'))<=set(b.xpath('//*[@id]/@id'))
 all_links=set(b.xpath('//main//a/@href'))
 for v in all_links:
  if v.startswith('#'):
   assert b.xpath('//*[@id=$x]',x=v[1:]),(slug,v)
  if v.startswith('/'):
   u=v.split('#')[0].split('?')[0]; target=root/u.lstrip('/'); assert target.exists(),(slug,v)
   if '#' in v:
    target=target/'index.html' if target.is_dir() else target
    assert html.parse(str(target)).xpath('//*[@id=$id]',id=v.split('#',1)[1]),(slug,v)
 preserved[slug]={'source_article_and_practice_panel_and_FAQ_identical':True,'inline_scripts_identical':True,'old_main_links':len(links),'all_main_links':len(all_links),'local_path_and_same_page_fragment_targets':True}
 if slug=='post-at-lab':
  for leaf in ('review.js','review.css'):
   p=file.with_name(leaf);assert subprocess.check_output(['git','show',baseline+':'+str(p.relative_to(root.parent))])==p.read_bytes()
  f1=a.xpath('//figure[@class="kpi-demo"]')[0];f2=b.xpath('//figure[@class="kpi-demo"]')[0];f2.attrib.pop('id')
  assert html.tostring(f1)==html.tostring(f2)
 else:
  assert html.tostring(a.xpath('//figure[@class="af3d"]')[0])==html.tostring(b.xpath('//figure[@class="af3d"]')[0])
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=str(root.parent.parent/'browser-bin/chromium'),args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 for slug in ([sys.argv[1]] if len(sys.argv)>1 else slugs):
  for theme in ('light','dark'):
   for width in (320,375,390,430,768,1024,1366,1440,1920):
    p=browser.new_page(viewport={'width':width,'height':850});errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(base+'/frameworks/'+slug+'/?theme='+theme,wait_until='domcontentloaded')
    p.add_style_tag(content='html{scroll-behavior:auto!important}')
    p.wait_for_timeout(150)
    assert p.evaluate('document.documentElement.scrollWidth')<=width+1,(slug,theme,width,'base overflow')
    assert p.locator('#decision-guide .pk-fw-practice-panel').count()==12
    p.locator('a[href="#decision-guide"]').first.click()
    assert p.locator('#decision-guide').is_visible()
    summary=p.locator('#decision-guide details summary')
    summary.focus();summary.press('Enter')
    assert p.locator('#decision-guide details').get_attribute('open') is not None
    assert p.evaluate('document.documentElement.scrollWidth')<=width+1,(slug,theme,width,'open overflow')
    summary.press('Enter')
    assert p.locator('#decision-guide details').get_attribute('open') is None
    p.locator('#practice-guide details summary').first.click()
    assert p.locator('#practice-guide .method-guide-inner').is_visible()
    assert p.evaluate('document.documentElement.scrollWidth')<=width+1,(slug,theme,width,'legacy disclosure overflow')
    if slug=='g-framework':
     cv=p.locator('#af3d')
     cv.scroll_into_view_if_needed();cv.focus();cv.press('Home');p.wait_for_timeout(100)
     a=cv.evaluate('e=>e.toDataURL()'); assert len(a)>5000
     cv.press('ArrowLeft');p.wait_for_timeout(100)
     assert a!=cv.evaluate('e=>e.toDataURL()'),(slug,width,theme,'arrow')
     a=cv.evaluate('e=>e.toDataURL()')
     box=cv.bounding_box();p.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2);p.mouse.down();p.mouse.move(box['x']+box['width']/2+45,box['y']+box['height']/2);p.mouse.up();p.wait_for_timeout(120)
     assert a!=cv.evaluate('e=>e.toDataURL()'),(slug,width,theme,'drag')
     assert cv.evaluate('e=>!!e.getContext("2d")')
     interaction='perspective 3D rendered in existing Canvas2D; arrow, Home, pointer drag; all six original gates'
     if width in (320,1440):
      cv.press('Home');p.wait_for_timeout(100);cv.screenshot(path=f'/tmp/funnel-r3-{theme}-{width}.png')
    else:
     weeks=p.locator('.kd-weeks button');tabs=p.locator('.kd-tabs button')
     assert weeks.count()==8 and tabs.count()==3
     expected=[86.,87.,88.,87.5,89.,89.5,88.,88.6]
     for i,v in enumerate(expected):
      weeks.nth(i).click()
      assert p.locator('.kd-read strong').inner_text()==f'{v:.1f}%'
      assert p.locator('.kd-read b').text_content()==('Review due' if i else 'Monitor')
      assert weeks.nth(i).get_attribute('aria-pressed')=='true'
     weeks.nth(7).focus();weeks.nth(7).press('ArrowRight')
     assert p.locator('.kd-read span').inner_text()=='Week 1'
     tabs.first.focus();tabs.first.press('ArrowRight');assert tabs.nth(1).get_attribute('aria-pressed')=='true'
     tabs.nth(1).press('ArrowRight');assert tabs.nth(2).get_attribute('aria-pressed')=='true'
     assert 'Check next week' in p.locator('.kd-info>div').nth(2).inner_text()
     weeks.nth(1).click()
     assert 'Two consecutive weeks below 90%' in p.locator('.kd-info>div').nth(2).inner_text()
     interaction='eight native week selectors; three tabs; keyboard wrap; 2-week trigger'
    assert not errors,(slug,theme,width,errors)
    records.append(dict(slug=slug,theme=theme,width=width,panels=12,interaction=interaction,overflow=False,pageerrors=errors))
    print(slug,theme,width,'PASS',flush=True)
    p.close()
 browser.close()
dest=root.parent/'docs/transformation-20261231/framework-funnel-kpi-r3.json'
if len(sys.argv)>1: dest=dest.with_name('framework-'+sys.argv[1]+'-r3.json')
dest.write_text(json.dumps({'baseline':baseline,'source_preservation':preserved,'checks':records},indent=2))
print(f'{len(records)}/{len(records)} passed; evidence {dest}',flush=True)
