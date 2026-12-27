"""Verify daylight and night appearance in the live shared-clock views."""
import os,io
from pathlib import Path
from PIL import Image, ImageStat
from playwright.sync_api import sync_playwright
base=os.getenv('SIMULATOR_URL','http://127.0.0.1:8778/lean-games/plant-manager/')
prefix=os.getenv('LIGHT_SCREENSHOT_PREFIX')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1000,'height':720},device_scale_factor=1)
 page.add_init_script('Math.random=()=>.99')
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(base+'?view=campaign&flat=1');print('initial page loaded',flush=True)
 page.locator('#source').wait_for(timeout=45000);page.select_option('#source','fresh');page.fill('#startMonth','2028-04');page.click('#begin')
 page.locator('#fyClock').wait_for()
 assert '07:00' in page.locator('#fyClock').inner_text()
 print('campaign initialized',flush=True)
 def open_panel(id):
  panel=page.locator('#'+id)
  if panel.get_attribute('open') is None:panel.locator('summary').click()
 def close_panel(id):
  panel=page.locator('#'+id)
  if panel.get_attribute('open') is not None:panel.locator('summary').click()
 def capture(sel,phase,name):
  print('capturing',name,flush=True);loc=page.locator(sel);loc.wait_for(timeout=45000)
  page.wait_for_function("([sel,phase])=>document.querySelector(sel)?.dataset.lighting?.startsWith(phase)",arg=[sel,phase],timeout=45000)
  loc.evaluate('(e)=>e.scrollIntoView({block:"center"})')
  page.wait_for_timeout(400)
  rect=loc.bounding_box();vp=page.viewport_size
  x=max(0,rect['x']);y=max(0,rect['y']);w=min(rect['x']+rect['width'],vp['width'])-x;h=min(rect['y']+rect['height'],vp['height'])-y
  image=page.screenshot(clip={'x':x,'y':y,'width':w,'height':h},timeout=60000)
  if prefix:Path(prefix+'-'+name+'.png').write_bytes(image)
  im=Image.open(io.BytesIO(image)).convert('L');return ImageStat.Stat(im).mean[0]
 def sample(phase,key):
  open_panel('fyVisual');page.select_option('#fyYardView','3d');page.select_option('#fyCamera',label='Campus orbit (360°)')
  yard=capture('.fyYardCanvas',phase,key+'-yard')
  page.select_option('#fyYardView','overview')
  overview=capture('.fyOverviewCanvas canvas',phase,key+'-overview')
  close_panel('fyVisual')
  open_panel('fyLine');page.locator('#fyLineHost canvas').wait_for(timeout=45000);page.select_option('#fyLineCamera','plant')
  indoor=capture('.fyLineCanvas',phase,key+'-interior-flat')
  # Verify another close-up uses the same clock without changing it.
  at=page.locator('#fyClock').inner_text()
  page.select_option('#fyLineCamera','welder');page.wait_for_timeout(350)
  assert page.locator('.fyLineCanvas').get_attribute('data-lighting').startswith(phase)
  assert page.locator('#fyClock').inner_text()==at
  close_panel('fyLine')
  return yard,overview,indoor
 day=sample('Daylight','day');print('day views captured',day,flush=True)
 for i in range(35):
  if page.locator('#go').count():break
  if page.locator('.fiscal button[data-response="0"]').count():page.locator('.fiscal button[data-response="0"]').first.click()
  elif page.locator('#fyAck').count():page.click('#fyAck')
  elif page.locator('#reviewHandover').count():page.click('#reviewHandover')
  elif page.locator('#normal').count():page.click('#normal')
  else:
   active=int(page.locator('.fyPortfolio button[aria-pressed="true"]').get_attribute('data-mill'));page.locator(f'.fyPortfolio button[data-mill="{1-active}"]').click()
 assert page.locator('#go').count()
 page.select_option('#fyspeed','432000');page.click('#go')
 page.wait_for_function("JSON.parse(localStorage.getItem('erw.campaign.v1')).index===1",timeout=45000)
 assert '19:00' in page.locator('#fyClock').inner_text()
 night=sample('Night','night')
 print('Luminance, day:',day,'night:',night,flush=True)
 assert day[0]>night[0]*1.45, (day,night)
 assert day[1]>night[1]*1.2, (day,night)
 assert day[2]>night[2]*1.12 and night[2]>day[2]*.25, (day,night)
 page.locator('.fyPortfolio button[data-mill="1"]').click()
 open_panel('fyVisual');page.select_option('#fyYardView','3d');page.wait_for_function("document.querySelector('.fyYardCanvas')?.dataset.lighting==='Night · 19:00'",timeout=30000)
 assert not errors,errors
 print('PASS: real day/night renders darker exterior and overview, safely lit interior, shared shift clock and mill switching',flush=True)
 b.close()
