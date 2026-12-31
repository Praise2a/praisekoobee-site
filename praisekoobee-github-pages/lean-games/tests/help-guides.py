"""Exercise the actual player handbooks and their entry points on desktop and phone.
Start an HTTP server at the website root. CHROMIUM_EXECUTABLE is optional.
"""
import os
import sys
from urllib.parse import urljoin, urlparse
from playwright.sync_api import sync_playwright

base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8079/lean-games/'
if not base.endswith('/'):base+='/'
games=['5s-workplace','one-piece-flow','lean-factory-floor','smed-changeover','jidoka-andon','value-stream-map','heijunka-production-leveling','poka-yoke','run-the-funnel']
with sync_playwright() as pw:
    opts={'args':['--no-sandbox','--disable-webgl']}
    if os.environ.get('CHROMIUM_EXECUTABLE'):opts['executable_path']=os.environ['CHROMIUM_EXECUTABLE']
    b=pw.chromium.launch(**opts)
    for width,height in [(1440,900),(390,844)]:
        ctx=b.new_context(viewport={'width':width,'height':height},is_mobile=width<500,has_touch=width<500)
        p=ctx.new_page()
        p.goto(base,wait_until='domcontentloaded')
        p.locator('.lg-guide-hub a').click()
        assert p.url==base+'help.html',p.url
        assert p.locator('.guide-card').count()==12
        assert p.locator('.guide-card a[href="/simulators/guides/takt-time-challenge/"]').count()==1
        for slug in ('kanban-supermarket','standardized-work-twi'):
            assert p.locator('.guide-card a[href="/lean-games/'+slug+'/help.html"]').count()==1
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        hrefs=p.locator('.guide-links a').evaluate_all('(els)=>els.map(x=>x.getAttribute("href"))')
        for game in games:
            assert game+'/help.html' in hrefs and game+'/' in hrefs,game
        for game in games:
            errors=[]
            listener=lambda err:errors.append(str(err))
            p.on('pageerror',listener)
            response=p.goto(base+game+'/',wait_until='domcontentloaded')
            assert response.status==200,game
            link=p.locator('.lg-guidebar a')
            assert link.is_visible() and link.get_attribute('target')=='_blank',game
            assert link.evaluate("(e)=>e.getBoundingClientRect().right<=innerWidth+1"),game
            with p.expect_popup() as popup:link.click()
            g=popup.value;g.wait_for_selector('.chapter');g.bring_to_front()
            g.on('pageerror',lambda err:errors.append(str(err)))
            assert urlparse(g.url).path.endswith('/'+game+'/help.html'),g.url
            assert g.locator('.chapter').count()>=6,game
            assert g.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),game
            anchors=g.locator('a[href^="#"]').evaluate_all('(els)=>els.map(x=>x.getAttribute("href")).filter(x=>x.length>1)')
            assert anchors and all(g.locator('[id='+repr(a[1:])+']').count()==1 for a in anchors),game
            assert any(urljoin(g.url,href)==base+'help.html' for href in g.locator('a[href]').evaluate_all('(a)=>a.map(x=>x.getAttribute("href"))')),game
            assert any(urljoin(g.url,href) in [base+game+'/',base+game+'/index.html'] for href in g.locator('a[href]').evaluate_all('(a)=>a.map(x=>x.getAttribute("href"))')),game
            g.evaluate("window.__printed=0;window.print=()=>window.__printed++")
            btn=g.locator('button').filter(has_text='Print').first
            assert btn.is_visible(),game
            btn.click()
            assert g.evaluate('window.__printed')>=1,game
            g.emulate_media(media='print')
            assert not g.locator('.sidebar').is_visible() and g.locator('.chapter').first.is_visible(),game
            if width==1440:
                pdf=g.pdf(prefer_css_page_size=True)
                assert pdf.startswith(b'%PDF') and len(pdf)>10000,game
            assert p.url==base+game+'/',game
            assert not errors,(game,errors)
            print(width,game,g.locator('.chapter').count(),'chapters OK',flush=True)
            g.close()
            p.remove_listener('pageerror',listener)
        ctx.close()
    b.close()
