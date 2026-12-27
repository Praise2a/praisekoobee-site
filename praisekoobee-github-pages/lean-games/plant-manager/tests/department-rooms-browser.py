"""Actual 3D workshop and QA lab, real records, visitor path and workflow links."""
import os
from playwright.sync_api import sync_playwright
url=os.getenv('SIMULATOR_URL','http://127.0.0.1:8801/lean-games/plant-manager/')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE'),headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1280,'height':900});page.set_default_timeout(60000);page.add_init_script('Math.random=()=>.99');errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(url+'?view=campaign&flat=0');page.locator('#source').wait_for();page.select_option('#source','fresh');page.fill('#startMonth','2028-04');page.click('#begin');page.click('#fyWorkspaceToggle')
 def jump(id):page.locator('button[data-jump="'+id+'"]').first.click()
 jump('fySpares');page.click('#fyEnableSpares')
 jump('fyDepartments');room=page.locator('.fyDepartmentScene');room.locator('canvas').wait_for(timeout=60000)
 assert room.get_attribute('data-department-kind')=='workshop'
 assert 'SP-' in page.locator('#fyDepartments .studyCards').inner_text()
 if os.getenv('WORKSHOP_SCREENSHOT'):room.screenshot(path=os.environ['WORKSHOP_SCREENSHOT'],timeout=60000)
 room.locator('.visitorWalkToggle').click(force=True);assert room.get_attribute('data-walk-mode')=='active'
 room.locator('button[data-walk="next"]').click(force=True);assert room.get_attribute('data-walk-location')=='bench'
 room.locator('button[data-walk="visit"]').click(force=True);assert page.locator('#fyEnterprise').evaluate('(e)=>e.open')
 jump('fyDepartments');page.click('#fyRoomQuality');room.locator('canvas').wait_for(timeout=60000);assert room.get_attribute('data-department-kind')=='quality'
 assert 'No retained measured subgroup' in page.locator('#fyDepartments .studyCards').inner_text()
 if os.getenv('QUALITY_ROOM_SCREENSHOT'):room.screenshot(path=os.environ['QUALITY_ROOM_SCREENSHOT'],timeout=60000)
 room.locator('.visitorWalkToggle').click(force=True);room.locator('button[data-walk="next"]').click(force=True);assert room.get_attribute('data-walk-location')=='test'
 room.locator('button[data-walk="visit"]').click(force=True);assert page.locator('#fyQuality').evaluate('(e)=>e.open')
 jump('fyDepartments');page.locator('.fyPortfolio button[data-mill="1"]').click();assert room.get_attribute('data-department-plant')=='South Mill'
 assert not errors,errors
 print('PASS: real WebGL workshop and quality lab, actual stores counts, visitor walking, workflow links and plant switch',flush=True);b.close()
