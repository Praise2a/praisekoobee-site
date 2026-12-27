"""Actual 3D production application, visitor walkway, department navigation and conference room."""
import os
from playwright.sync_api import sync_playwright
base=os.getenv('SIMULATOR_URL','http://127.0.0.1:8780/lean-games/plant-manager/')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1280,'height':900});page.set_default_timeout(60000);page.add_init_script('Math.random=()=>.99');errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(base+'?view=campaign&flat=0');page.locator('#source').wait_for();page.select_option('#source','fresh');page.fill('#startMonth','2028-04');page.click('#begin');page.click('#fyWorkspaceToggle')
 def jump(id):page.locator('button[data-jump="'+id+'"]').first.click()
 jump('fyMeeting');room=page.locator('#fyMeetingHost .fyMeetingCanvas');room.locator('canvas').wait_for(timeout=45000);page.wait_for_function("!!document.querySelector('.fyMeetingCanvas')?.dataset.meetingShift")
 if os.getenv('MEETING_ROOM_SCREENSHOT'):room.screenshot(path=os.environ['MEETING_ROOM_SCREENSHOT'])
 room.locator('button[data-meeting-view="board"]').click()
 if os.getenv('MEETING_BOARD_SCREENSHOT'):room.screenshot(path=os.environ['MEETING_BOARD_SCREENSHOT'])
 page.locator('#fyMeeting summary').click();jump('fyVisual');yard=page.locator('#fyYard .fyYardCanvas');yard.locator('.visitorWalkToggle').wait_for(timeout=45000);yard.locator('.visitorWalkToggle').click()
 assert yard.get_attribute('data-walk-mode')=='active';start=float(yard.get_attribute('data-walk-x'));yard.locator('button[data-walk="next"]').click();assert float(yard.get_attribute('data-walk-x'))>start
 yard.locator('button[data-walk="next"]').click();assert yard.get_attribute('data-walk-location')=='slitting'
 if os.getenv('YARD_WALK_SCREENSHOT'):yard.screenshot(path=os.environ['YARD_WALK_SCREENSHOT'])
 yard.locator('button[data-walk="visit"]').click();assert page.locator('#fyProductionFlow').evaluate('(e)=>e.open')
 jump('fyVisual');yard.locator('button[data-walk="exit"]').click();assert yard.get_attribute('data-walk-mode')=='inactive';page.locator('#fyVisual summary').click()
 jump('fyLine');mill=page.locator('#fyLineHost .fyLineCanvas');mill.locator('.visitorWalkToggle').wait_for(timeout=60000);mill.locator('.visitorWalkToggle').click(force=True);assert mill.get_attribute('data-walk-mode')=='active'
 mill.locator('button[data-walk="next"]').click(force=True);assert mill.get_attribute('data-walk-location')=='uncoiler'
 mill.locator('button[data-walk="next"]').click(force=True);assert mill.get_attribute('data-walk-location')=='forming'
 if os.getenv('MILL_WALK_SCREENSHOT'):page.screenshot(path=os.environ['MILL_WALK_SCREENSHOT'],timeout=60000)
 mill.locator('button[data-walk="visit"]').click(force=True);assert page.locator('#fyScada').evaluate('(e)=>e.open')
 assert not errors,errors
 print('PASS: rendered actual 3D meeting room, visitor yard and interior walking, department workflow navigation',flush=True);b.close()
