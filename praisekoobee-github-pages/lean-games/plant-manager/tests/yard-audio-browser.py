"""Verify actual Web Audio graph output, decoded voices, scene sound scope and mute."""
import os,json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1100,'height':850});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.getenv('SIMULATOR_URL','http://127.0.0.1:8778/lean-games/plant-manager/')+'?view=legacy')
 page.select_option('#camera','outside');page.locator('#world canvas').wait_for(timeout=30000);page.locator('#world').scroll_into_view_if_needed()
 page.locator('.mill-sound').first.click();page.wait_for_function("document.querySelector('#world').dataset.audioState==='playing' && Number(document.querySelector('#world').dataset.audioLevel)>0.001",timeout=30000)
 src=json.loads(page.locator('#world').get_attribute('data-audio-sources'));assert src['truck']>0 and src['forklift']>0 and src['mill']>0,src
 page.wait_for_function("document.querySelector('#world').dataset.audioVoice==='speaking'",timeout=30000)
 print('Legacy yard: audible diesel, forklift, machinery and decoded positional worker speech',flush=True)
 assert int(page.locator('#world').get_attribute('data-parked-cars'))>=8
 prev=page.locator('#world').get_attribute('data-traffic');page.wait_for_function("(old)=>document.querySelector('#world').dataset.traffic!==old",arg=prev)
 page.select_option('#angle',label='Campus orbit (360°)');page.wait_for_timeout(400)
 if os.getenv('YARD_PARKING_SCREENSHOT'):page.locator('#world').screenshot(path=os.environ['YARD_PARKING_SCREENSHOT'])
 page.select_option('#angle',label='Employee parking');page.wait_for_timeout(300)
 if os.getenv('YARD_PARKING_CLOSEUP'):page.locator('#world').screenshot(path=os.environ['YARD_PARKING_CLOSEUP'])
 page.select_option('#angle',label='Truck loading');page.wait_for_function("Number(document.querySelector('#world').dataset.audioLevel)>0.001")
 page.select_option('#camera','site');page.wait_for_function("document.querySelector('#world').dataset.audioState==='muted'")
 page.select_option('#camera','outside');page.locator('.mill-sound').first.click();page.wait_for_function("document.querySelector('#world').dataset.audioState==='muted'")
 page.click('#unified');page.locator('#source').wait_for();page.select_option('#source','fresh');page.fill('#startMonth','2028-02');page.click('#begin');page.locator('#fyVisual summary').click();page.locator('.fyYardCanvas canvas').wait_for(timeout=30000);page.locator('.fyYardCanvas').scroll_into_view_if_needed()
 page.locator('.fyYardCanvas .yardSoundButton').click();page.wait_for_function("document.querySelector('.fyYardCanvas').dataset.audioState==='playing' && Number(document.querySelector('.fyYardCanvas').dataset.audioLevel)>0.001",timeout=30000)
 page.wait_for_function("document.querySelector('.fyYardCanvas').dataset.audioVoice==='speaking'",timeout=30000);assert page.locator('.fyYardCanvas').get_attribute('data-parked-cars')
 page.select_option('#fyYardView','overview');page.wait_for_function("document.querySelector('.fyYardCanvas').dataset.audioState==='muted'")
 page.select_option('#fyYardView','3d');page.locator('.fyYardCanvas').scroll_into_view_if_needed();page.wait_for_function("document.querySelector('.fyYardCanvas').dataset.audioState==='playing'")
 page.locator('#fyVisual summary').click();page.wait_for_function("document.querySelector('.fyYardCanvas').dataset.audioState==='muted'")
 page.locator('#fyLine summary').click();page.locator('#fyLineHost canvas').wait_for(timeout=30000);assert page.locator('dialog .mill-sound').count()==1;page.locator('dialog .mill-sound').click();assert page.locator('dialog .mill-sound').get_attribute('aria-pressed')=='true'
 assert not errors,errors
 print('PASS: actual Web Audio output, worker voice decode, camera changes, legacy/3D/map switching, unified sound control and scoped indoor audio',flush=True);b.close()
