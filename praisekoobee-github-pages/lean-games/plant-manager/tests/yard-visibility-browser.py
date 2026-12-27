"""WebGL draw submissions stop offscreen; the yard resumes on return."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE'),headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1240,'height':900})
 page.add_init_script("""window.yardDraws=0;for(const C of [window.WebGLRenderingContext,window.WebGL2RenderingContext])if(C)for(const k of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){const f=C.prototype[k];if(typeof f==='function')C.prototype[k]=function(...a){if(this.canvas.closest('#fyYard'))window.yardDraws++;return f.apply(this,a)}}""")
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.environ['SIMULATOR_URL']+'?view=campaign&flat=1');page.locator('#source').wait_for(timeout=60000)
 page.select_option('#source','fresh');page.fill('#startMonth','2028-02');page.click('#begin')
 page.locator('.fyQuickNav [data-jump="fyVisual"]').click();page.locator('#fyYard canvas').wait_for(timeout=60000)
 page.locator('#fyYard').scroll_into_view_if_needed(timeout=60000)
 page.wait_for_function('yardDraws>0',timeout=60000)
 page.locator('dialog.unifiedCampaign').evaluate('(e)=>e.scrollTop=0')
 page.wait_for_function("""()=>document.querySelector('#fyYard').getBoundingClientRect().top>innerHeight""",timeout=60000)
 page.wait_for_timeout(500)
 # Force a plan-render update while the open yard is offscreen.
 before=page.evaluate('yardDraws');page.select_option('#fypace','2');page.wait_for_timeout(600)
 after=page.evaluate('yardDraws');assert after==before,(before,after)
 page.locator('#fyYard').scroll_into_view_if_needed(timeout=60000)
 page.wait_for_function('(n)=>yardDraws>n',arg=after,timeout=60000)
 assert not errors,errors
 print('PASS: '+str(before)+' draw submissions before scrolling, zero offscreen during plan change, resumed when visible',flush=True)
 b.close()
