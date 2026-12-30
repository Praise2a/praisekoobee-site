"""Independent acceptance traversal: all 33 departmental scenes, all 14 models,
all 70 selection locations, operation/cutaway states, resize and keyboard fallback.
Visual contact sheets are optional and reviewed separately from these assertions.
"""
import os,sys,time
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
url=sys.argv[1];chrome=os.environ.get('CHROMIUM','/usr/bin/chromium')
preview=os.getenv('FACILITY_REVIEW_PREVIEW')
def sheet(shots,columns,name):
 if not preview or not shots:return
 w,h=320,215;out=Image.new('RGB',(columns*w,((len(shots)+columns-1)//columns)*h),'#112d42');draw=ImageDraw.Draw(out)
 for i,(title,im) in enumerate(shots):
  x=(i%columns)*w;y=(i//columns)*h;im.thumbnail((w-8,h-26));out.paste(im,(x+(w-im.width)//2,y+4));draw.text((x+8,y+h-18),title,fill='white')
 out.save(Path(preview)/name)
with sync_playwright() as w:
 for webgl in (True,False):
  args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'] if webgl else ['--no-sandbox','--disable-webgl']
  b=w.chromium.launch(executable_path=chrome,args=args);p=b.new_page(viewport={'width':1280,'height':800});errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.set_default_timeout(20000)
  p.goto(url,wait_until='domcontentloaded');p.wait_for_selector('#facilityExpand')
  assert p.locator('.facility-fallback').is_visible()!=webgl
  areas=p.locator('#facilityArea option').all_text_contents()[3:];assert len(areas)==33
  pictures=[]
  from io import BytesIO
  for i,name in enumerate(areas):
   p.select_option('#facilityArea',str(i));assert name in p.locator('#facilityHeading').inner_text(),name
   if webgl:
    assert p.get_attribute('#mill','data-scene')=='department' and p.get_attribute('#mill','data-selected-area')==str(i)
    p.click('#facilityLeft');p.click('#facilityReset')
    if preview:pictures.append((name,Image.open(BytesIO(p.locator('#mill').screenshot())).copy()))
   else:assert name in p.locator('.facility-fallback').inner_text()
   print('AREA',i,name,flush=True)
  sheet(pictures,5,'department-review.png')
  p.select_option('#facilityArea','-2')
  assert '33 departments' in p.locator('#facilityText').inner_text()
  if webgl:
   assert p.get_attribute('#mill','data-yard-gate')=='closed'
  else:assert p.locator('.facility-fallback [data-area]').count()==33
  p.locator('nav button[data-v="Equipment lab"]').click()
  modelnames=p.locator('#facilityModel option').all_text_contents()[1:];assert len(modelnames)==14
  pictures=[]
  for i,name in enumerate(modelnames):
   p.select_option('#facilityModel',str(i));assert name in p.locator('#facilityHeading').inner_text()
   assert p.locator('#facilityRead').is_disabled()
   for j in range(5):
    p.locator('#facilityPartButtons button').nth(j).click()
    assert p.locator('#facilityPartButtons button').nth(j).get_attribute('aria-pressed')=='true'
    assert 'Suggested instrument:' in p.locator('#facilityPartDetail').inner_text()
    if webgl:assert p.get_attribute('#mill','data-selected-part')==str(j)
   if webgl and i!=9:
    p.click('#facilityMotion');assert p.get_attribute('#mill','data-operation-motion')=='true'
    p.wait_for_timeout(130);p.click('#facilityMotion')
   p.click('#facilityAssemble');assert p.locator('#facilityMotion').is_disabled()
   if webgl:
    assert p.get_attribute('#mill','data-exploded')=='true'
    if preview:pictures.append((name,Image.open(BytesIO(p.locator('#mill').screenshot())).copy()))
   p.click('#facilityAssemble')
   print('MODEL',i,name,flush=True)
  sheet(pictures,4,'equipment-review.png')
  for width in (1024,390,320):
   p.set_viewport_size({'width':width,'height':760});p.click('#facilityExpand')
   assert p.locator('#facilityExpand').is_visible()
   p.keyboard.press('Escape');assert p.get_attribute('#facilityExpand','aria-expanded')=='false'
   # check only viewer scope (unrelated app-wide tables may have horizontal scroll)
   assert p.locator('#plant').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  assert not errors,errors
  print('PASS', 'WebGL2' if webgl else 'fallback','33 areas, 14 models, 70 part selections, cutaway and responsive',flush=True);b.close()
