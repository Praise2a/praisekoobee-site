"""Exercise real simulated fault → service → verification; sound and lighting.
The injected failure is through the ordinary instructor UI; no real equipment.
"""
import os,sys
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
from io import BytesIO
url=sys.argv[1];chrome=os.environ.get('CHROMIUM','/usr/bin/chromium')
with sync_playwright() as w:
 for webgl in (True,False):
  args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'] if webgl else ['--no-sandbox','--disable-webgl']
  b=w.chromium.launch(executable_path=chrome,args=args);p=b.new_page(viewport={'width':1280,'height':850});errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.set_default_timeout(18000)
  # Capture native AudioContext channel calls without replacing the audio graph.
  p.add_init_script("""(()=>{window.audioTargets=[];const f=AudioParam.prototype.setTargetAtTime;AudioParam.prototype.setTargetAtTime=function(v,t,c){window.audioTargets.push(v);return f.call(this,v,t,c)}})()""")
  p.goto(url+'?theme=dark',wait_until='domcontentloaded');p.wait_for_selector('#facilityExpand')
  def nav(name):p.locator('nav button[data-v="'+name+'"]').click()
  def s():return p.evaluate("JSON.parse(localStorage.getItem('rw.campaign.1'))")
  def canvasimg():return Image.open(BytesIO(p.locator('#mill').screenshot())).convert('RGB')
  def status():return p.locator('.facility-condition').get_attribute('data-status')
  assert p.locator('.facility-fallback').is_visible()!=webgl
  assert 'DEGRADED'==status(),status()
  if webgl:
   assert int(p.get_attribute('#mill','data-deteriorated-assets'))>=1
   assert int(p.get_attribute('#mill','data-vibration-cues'))>=1
   initial=canvasimg()
  p.click('#facilitySound');p.wait_for_function("document.querySelector('#facilityAudioState').textContent.includes('Sound on')")
  # Fault via instructor, same selected asset as default (forming stand).
  nav('Instructor');p.select_option('#equipment','3');p.locator('[data-a="fault"]').click()
  assert s()['assets'][3]['stop'] and status()=='FAILED'
  assert 'Breakdown / maintenance hold' in p.locator('#facilityLineState').inner_text()
  p.wait_for_function("document.querySelector('.facility-condition').dataset.audio.includes('alarm')")
  p.wait_for_function('window.audioTargets.some(x=>x>0)')
  if webgl:
   assert p.get_attribute('#mill','data-failure-signs')=='1';assert p.get_attribute('#mill','data-production-moving')=='false'
   assert ImageChops.difference(initial,canvasimg()).getbbox() is not None
  p.click('#facilitySound');assert p.locator('#facilityAudioState').inner_text()=='Sound off'
  # Theme switch preserves scene and plant record; inspect both themes at mobile.
  p.click('#rwThemeToggle');assert p.locator('html').get_attribute('data-rw-theme')=='light'
  p.select_option('#facilityArea','11')
  assert 'Warehouse' in p.locator('#facilityInventory').inner_text()
  assert float(p.locator('.facility-condition').get_attribute('data-finished'))==sum(s()['enterprise']['finished'])
  p.set_viewport_size({'width':390,'height':830});p.click('#facilityExpand');p.keyboard.press('Escape')
  assert p.locator('#plant').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  p.set_viewport_size({'width':1280,'height':850})
  p.select_option('#facilityArea','-2')
  assert 'Day shift' in p.locator('#facilityShift').inner_text()
  if webgl:day=canvasimg()
  p.uncheck('#interrupt');p.select_option('#span','8');p.click('#advance')
  p.wait_for_function("JSON.parse(localStorage.getItem('rw.campaign.1')).h>=8");p.click('#advance');p.wait_for_function("JSON.parse(localStorage.getItem('rw.campaign.1')).h>=16")
  assert 'Night shift' in p.locator('#facilityShift').inner_text()
  if webgl:
   assert p.get_attribute('#mill','data-night-lights')=='true'
   assert ImageChops.difference(day,canvasimg()).getbbox() is not None
  # Fourth calendar day is deterministic light rain in the training weather cycle.
  p.select_option('#span','8');p.click('#advance');p.wait_for_function("JSON.parse(localStorage.getItem('rw.campaign.1')).h>=24")
  for hour in (48,72):
   p.select_option('#span','24');p.click('#advance');p.wait_for_function("(h)=>JSON.parse(localStorage.getItem('rw.campaign.1')).h>=h",arg=hour,timeout=30000)
  assert 'Light rain' in p.locator('#facilityWeather').inner_text()
  if webgl:assert p.get_attribute('#mill','data-weather-particles')=='true'
  p.click('#facilitySound');p.click('#play');p.wait_for_function("document.querySelector('.facility-condition').dataset.audio.includes('weather')")
  p.click('#pause');p.click('#facilitySound')
  nav('Equipment lab');p.select_option('#facilityModel','8')
  if webgl:
   p.click('#facilityMotion');p.wait_for_timeout(200);motion=canvasimg();p.wait_for_timeout(250);assert ImageChops.difference(motion,canvasimg()).getbbox() is not None;p.click('#facilityMotion')
  p.click('#facilityAssemble');assert p.locator('#facilityMotion').is_disabled();p.click('#facilityAssemble')
  assert not errors,errors
  print('PASS native sound channel calls, real fault, warehousing, theme + mobile, day/night and motion', 'WebGL2' if webgl else 'fallback',flush=True);b.close()
