"""Exercise real WebGL rendering, camera movement and crate inspection."""
import os
from playwright.sync_api import sync_playwright
url=os.getenv('FUNNEL_URL','http://127.0.0.1:8920/lean-games/run-the-funnel/')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE','/tmp/chromium'),headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1440,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(url+'?still=1',wait_until='domcontentloaded')
 page.wait_for_function('window.RFUI && window.RFV && RFV.ready',timeout=90000)
 assert not page.locator('#rf-nogl').is_visible()
 page.evaluate('RFV.frame(1)')
 assert page.evaluate('document.querySelector("#rf-canvas").width>0')
 page.get_by_role('button',name='Start the year',exact=True).click()
 page.evaluate('RFV.frame(1)')
 assert page.evaluate('RFV.crates.c1.vis && RFV.crates.i1.vis')
 page.get_by_role('button',name='G3 neck',exact=True).click()
 page.evaluate('RFV.frame(1.2)')
 assert page.locator('[data-cam=neck]').get_attribute('aria-pressed')=='true'
 assert page.locator('.rf-lbl-active').count()==1
 assert page.evaluate('rfCanvas=document.querySelector("#rf-canvas"), rfCanvas.width*rfCanvas.height<2205000')
 page.get_by_role('button',name='Hide panels',exact=True).click()
 # Click the projected crate centre using real camera geometry.
 page.locator('#rf-stage').scroll_into_view_if_needed()
 page.evaluate('RFV.frame(.25)')
 xy=page.evaluate("""async()=>{const T=await import('three'),v=new T.Vector3();RFV.crates.c1.shell.getWorldPosition(v);v.project(RFV.cam);const c=document.querySelector('#rf-canvas').getBoundingClientRect();return [c.left+(v.x+1)*c.width/2,c.top+(1-v.y)*c.height/2]}""")
 page.mouse.click(*xy)
 # The projected centre can intersect a nearer crate; the chosen ID must
 # still be valid and the text inspector must agree with it.
 picked=page.evaluate('RFUI.S.sel')
 assert picked and picked in page.evaluate('Object.keys(RFV.crates)'),picked
 page.get_by_role('button',name='Show panels',exact=True).click()
 assert page.locator('#rf-inspect-pick').input_value()==picked
 assert not errors,errors
 print('PASS actual WebGL render, crate selection and camera preset',flush=True)
 b.close()
