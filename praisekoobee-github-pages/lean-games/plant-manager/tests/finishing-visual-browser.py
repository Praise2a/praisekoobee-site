"""Real 3D mill shows the same finishing forecast, with direct workflow link."""
import os
from playwright.sync_api import sync_playwright
url=os.getenv('SIMULATOR_URL','http://127.0.0.1:8798/lean-games/plant-manager/')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE'),headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1280,'height':900});page.set_default_timeout(60000);page.add_init_script('Math.random=()=>.99');errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(url+'?view=campaign&flat=0');page.locator('#source').wait_for();page.select_option('#source','fresh');page.fill('#startMonth','2028-04');page.click('#begin');page.click('#fyWorkspaceToggle')
 page.locator('button[data-jump="fyFinishing"]').first.click();page.click('#fyFinishToggle')
 page.locator('button[data-jump="fyLine"]').first.click();page.locator('#fyLineHost canvas').wait_for(timeout=60000)
 page.wait_for_function("document.querySelector('#fyFinishHUD').textContent.includes('Planned finishing')")
 assert 'packed' in page.locator('#fyFinishHUD').inner_text()
 page.select_option('#fyLineCamera','bundler')
 page.locator('#fyLine button[data-jump="fyFinishing"]').click(force=True)
 assert page.locator('#fyFinishing').evaluate('(e)=>e.open')
 assert not errors,errors
 print('PASS: real WebGL interior, finishing forecast HUD, bundler camera and workflow link',flush=True);b.close()
