"""Plant overview rendering, department navigation and unified-clock view."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1440,'height':960},device_scale_factor=1); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.getenv('SIMULATOR_URL','http://127.0.0.1:8777/lean-games/plant-manager/'),wait_until='domcontentloaded')
 page.wait_for_function("document.querySelector('#campus').width!==1920")
 def fits(sel):return page.eval_on_selector(sel,"el=>{const c=el.querySelector('canvas');return Math.abs(c.getBoundingClientRect().width-el.clientWidth)<2 && Math.abs(c.getBoundingClientRect().height-el.clientHeight)<2}")
 assert fits('#yard')
 def click_point(sel,x,y):
  r=page.locator(sel).bounding_box();scale=min(r['width']/1240,r['height']/620)
  page.locator(sel).click(position={'x':(r['width']-1240*scale)/2+x*scale,'y':(r['height']-620*scale)/2+y*scale})
 # Coil label (same projection as campus), then security and ERW building.
 click_point('#campus',423,77);assert page.locator('#area').evaluate('(e)=>e.selectedIndex')==0
 click_point('#campus',131,267);assert page.locator('#area').evaluate('(e)=>e.selectedIndex')==7
 if os.getenv('OVERVIEW_SCREENSHOT'):page.locator('#yard').screenshot(path=os.environ['OVERVIEW_SCREENSHOT'])
 page.locator('#yard .sceneFullscreenButton').click();page.wait_for_function("document.fullscreenElement?.id==='yard'||document.querySelector('#yard').classList.contains('sceneExpanded')");assert fits('#yard');page.locator('#yard .sceneFullscreenButton').click();page.wait_for_function("!document.fullscreenElement&&!document.querySelector('#yard').classList.contains('sceneExpanded')")
 click_point('#campus',542,211);assert page.locator('#camera').input_value()=='plant'
 page.select_option('#camera','site');page.locator('#campusOrbit').click();page.locator('#world .campusSpinButton').wait_for(timeout=30000)
 badge=page.locator('#world .campusOrbitBadge').first;badge.wait_for();before=badge.evaluate('(e)=>e.style.left')
 page.locator('#world .campusSpinButton').click();page.wait_for_function("(old)=>document.querySelector('#world .campusOrbitBadge').style.left!==old",arg=before);assert page.locator('#world .campusSpinButton').get_attribute('aria-pressed')=='true'
 page.locator('#world .campusSpinButton').click();assert page.locator('#world .campusSpinButton').get_attribute('aria-pressed')=='false'
 if os.getenv('ORBIT_SCREENSHOT'):page.locator('#world').screenshot(path=os.environ['ORBIT_SCREENSHOT'])
 page.select_option('#camera','site');page.set_viewport_size({'width':842,'height':526});page.wait_for_timeout(300);assert fits('#yard')
 page.click('#unified');page.locator('#source').wait_for();page.select_option('#source','fresh');page.fill('#startMonth','2028-02');page.click('#begin')
 page.locator('#fyVisual summary').click();page.select_option('#fyYardView','overview');page.locator('.fyOverviewCanvas canvas').wait_for(timeout=20000);assert fits('.fyOverviewCanvas')
 page.select_option('#fyCamera',label='Utilities');assert 'Utilities' in page.locator('#fyDept').inner_text()
 previous=page.locator('#fyClock').inner_text();page.locator('.fyOverviewCanvas .campusOrbitButton').click();page.locator('.fyYardCanvas .campusSpinButton').wait_for(timeout=30000);assert page.locator('#fyCamera').input_value()=='Campus orbit (360°)';page.select_option('#fyYardView','overview');assert fits('.fyOverviewCanvas');assert page.locator('#fyClock').inner_text()==previous
 assert not errors,errors
 print('Map fills viewport, clickable departments and mill navigation work, fullscreen works, unified view and 3D share clock without advancing it.',flush=True)
 b.close()
