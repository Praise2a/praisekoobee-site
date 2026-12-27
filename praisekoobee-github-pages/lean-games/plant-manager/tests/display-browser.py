"""Browser sizing regression: fractional device pixel ratio and full-screen controls."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':842,'height':526},device_scale_factor=.67);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.getenv('SIMULATOR_URL','http://127.0.0.1:8774/lean-games/plant-manager/')+'?flat=1');page.locator('#camera').wait_for();page.select_option('#camera','outside');page.locator('#world canvas').wait_for(timeout=20000)
 def fits(sel):return page.eval_on_selector(sel,"el=>{const c=el.querySelector('canvas');return Math.abs(c.getBoundingClientRect().width-el.clientWidth)<2 && Math.abs(c.getBoundingClientRect().height-el.clientHeight)<2}")
 assert fits('#world'),page.locator('#world').evaluate('(e)=>[e.clientWidth,e.clientHeight,e.querySelector("canvas").width,e.querySelector("canvas").clientWidth]')
 print('Legacy yard CSS canvas fills the panel at fractional DPR',flush=True)
 page.locator('#world .sceneFullscreenButton').click();page.wait_for_function("document.fullscreenElement?.id==='world'||document.querySelector('#world').classList.contains('sceneExpanded')");page.wait_for_function("Math.abs(document.querySelector('#world').getBoundingClientRect().width-innerWidth)<3");assert fits('#world');page.locator('#world .sceneFullscreenButton').click();page.wait_for_function("!document.fullscreenElement&&!document.querySelector('#world').classList.contains('sceneExpanded')")
 print('Full screen and exit work without cropping',flush=True)
 page.click('#unified');page.locator('#source').wait_for();page.select_option('#source','fresh');page.fill('#startMonth','2028-02');page.click('#begin');page.locator('#fyVisual summary').click();page.locator('#fyYard canvas').wait_for(timeout=20000);assert fits('.fyYardCanvas');page.locator('.fyYardCanvas .sceneFullscreenButton').click();page.wait_for_function("document.fullscreenElement?.classList.contains('fyYardCanvas')||document.querySelector('.fyYardCanvas').classList.contains('sceneExpanded')");assert fits('.fyYardCanvas');page.locator('.fyYardCanvas .sceneFullscreenButton').click();assert not errors,errors
 print('Unified scene also fills its panel and expands',flush=True);b.close()
