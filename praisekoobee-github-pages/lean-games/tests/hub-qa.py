"""Browser regression for Lean Games hub and shared panel toggle.
Serve praisekoobee-github-pages (e.g. python -m http.server 8910) first.
Set CHROMIUM_EXECUTABLE if using a custom Chromium build.
"""
import os
from playwright.sync_api import sync_playwright

base = os.environ.get('LEAN_GAMES_URL', 'http://127.0.0.1:8910').rstrip('/')
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE') or None,
                                args=['--no-sandbox', '--disable-dev-shm-usage'])
    page = browser.new_page(viewport={'width': 1440, 'height': 960})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(base + '/lean-games/', wait_until='domcontentloaded')
    assert page.locator('.lg-card').count() == 10
    assert page.locator('.lg-quickpaths a').count() == 3
    urls = []
    for card in page.locator('.lg-card').all():
        card.scroll_into_view_if_needed()
        card.locator('img').evaluate('(img)=>img.decode()')
        assert card.locator('img').evaluate('(img)=>img.naturalWidth>0 && img.alt.length>5')
        href = card.get_attribute('href')
        assert href and page.request.get(base + href).ok, href
        urls.append(href)
        assert card.locator('h3').count() == 1
    assert len(set(urls)) == 10
    page.set_viewport_size({'width': 390, 'height': 844})
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    print('PASS: 10 game cards, valid game routes, thumbnails and mobile layout')

    page.set_content('''<style>.nopanels .lf-panel{display:none}</style>
        <div id="app"><div class="lf-panel"><button id="panel-focus">Panel control</button></div>
        <div contenteditable id="edit">text</div></div>''')
    page.add_script_tag(url=base + '/lean-games/lg-panels.js')
    page.evaluate('LGPanels.init("app",{key:true})')
    assert not page.locator('.lg-hidebtn').count()
    page.evaluate('''document.querySelector("#app").insertAdjacentHTML("afterbegin",
        '<div class="lf-topbar"></div>');LGPanels.init("app",{key:true})''')
    hide = page.locator('.lg-hidebtn')
    show = page.locator('.lg-showpanels')
    assert hide.count() == 1 and hide.get_attribute('aria-expanded') == 'true'
    page.locator('#edit').focus()
    page.keyboard.press('h')
    assert not page.locator('#app').evaluate("(el)=>el.classList.contains('nopanels')")
    page.locator('#panel-focus').focus()
    page.keyboard.press('h')
    assert hide.get_attribute('aria-expanded') == 'false'
    assert page.evaluate('document.activeElement.classList.contains("lg-hidebtn")')
    page.evaluate('document.dispatchEvent(new KeyboardEvent("keydown",{key:"h",repeat:true,bubbles:true}))')
    assert show.is_visible()
    show.click()
    assert hide.get_attribute('aria-expanded') == 'true'
    assert page.evaluate('document.activeElement.classList.contains("lg-hidebtn")')
    assert not errors, errors
    print('PASS: shared keyboard toggle, focus restoration, ARIA state, retry and editable-input handling')
    browser.close()

# The shared virtual-camera framing code is called every rendered Takt frame.
# Verify that repeating it does not repeatedly read DOM geometry and that
# a panel resize/hide restores or recomputes the actual camera view offset.
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE') or None,
                              args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1440,'height':960})
    page.goto(base+'/lean-games/',wait_until='domcontentloaded')
    page.set_content('''<style>#stage{position:relative;width:1100px;height:600px}
        .lf-panel{position:absolute;left:0;top:0;width:230px;height:300px}</style>
        <div id="stage"><div class="lf-panel" id="side"></div></div>''')
    result=page.evaluate('''async ({base})=>{
        const {freeFrame,watchPanels}=await import(base+'/lean-games/lg-free.js');
        const stage=document.querySelector('#stage'),side=document.querySelector('#side');
        let reads=0,updates=0,callbacks=0;
        const measure=stage.getBoundingClientRect.bind(stage);
        stage.getBoundingClientRect=()=>{reads++;return measure()};
        const cam={fov:36,zoom:1,aspect:1100/600,near:.1,far:1000,view:null,
          setViewOffset(fullWidth,fullHeight,offsetX,offsetY,width,height){
            this.view={enabled:true,fullWidth,fullHeight,offsetX,offsetY,width,height};
            this.aspect=fullWidth/fullHeight;
          },clearViewOffset(){if(this.view)this.view.enabled=false},updateProjectionMatrix(){updates++}};
        for(let i=0;i<120;i++)freeFrame(cam,stage,1100,600);
        const repeated={reads,updates,enabled:cam.view.enabled};
        const obs=watchPanels(stage,()=>{callbacks++;freeFrame(cam,stage,1100,600)});
        side.hidden=true;
        await new Promise(r=>setTimeout(r,100));
        const hidden={enabled:cam.view.enabled,callbacks};
        side.hidden=false; side.style.width='280px';
        await new Promise(r=>setTimeout(r,100));
        const resized={enabled:cam.view.enabled,callbacks,offset:cam.view.offsetX};
        freeFrame(cam,stage,390,844);
        const narrow=!cam.view.enabled;
        obs.disconnect();
        return {repeated,hidden,resized,narrow};
    }''',{'base':base})
    assert result['repeated']['reads']==1 and result['repeated']['updates']==1 and result['repeated']['enabled'],result
    assert not result['hidden']['enabled'] and result['hidden']['callbacks']>=1,result
    assert result['resized']['enabled'] and result['resized']['callbacks']>=2 and result['narrow'],result
    browser.close()
    print('PASS: 120 consecutive framing calls use one DOM geometry read and projection update; hide, resize and narrow view reframe')
