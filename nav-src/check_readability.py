"""Readability regression for shared site themes.

Serve praisekoobee-github-pages with a local HTTP server, then run:
  PK_URL=http://127.0.0.1:8000 CHROMIUM_EXECUTABLE=/path/to/chromium \
    python nav-src/check_readability.py
The tests exercise actual UI states using a clean browser, not saved user data.
"""
import os
from playwright.sync_api import sync_playwright

BASE = os.getenv("PK_URL", "http://127.0.0.1:8000").rstrip("/")
COLOR_CHECK = r"""els=>els.filter(e=>e.getBoundingClientRect().width>0 &&
  e.getBoundingClientRect().height>0 && !e.closest('[hidden],:disabled')).map(e=>{
    const parse=s=>{const m=s.match(/^rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+))?\)$/);return m?[+m[1],+m[2],+m[3],m[4]===undefined?1:+m[4]]:null};
    const lum=c=>c.slice(0,3).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0);
    const blend=(a,b)=>[a[0]*a[3]+b[0]*(1-a[3]),a[1]*a[3]+b[1]*(1-a[3]),a[2]*a[3]+b[2]*(1-a[3]),1];
    const stack=[];for(let p=e;p;p=p.parentElement){const s=getComputedStyle(p);if(s.backgroundImage!=='none')return null;const c=parse(s.backgroundColor);if(c){stack.push(c);if(c[3]===1)break;}}
    let bg=[255,255,255,1];for(const c of stack.reverse())bg=blend(c,bg);
    const fg=parse(getComputedStyle(e).color);if(!fg)return null;
    const l1=lum(blend(fg,bg)),l2=lum(bg);return {text:e.textContent.trim().slice(0,90),ratio:(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05)};
 }).filter(Boolean)"""

def legible(page, selector):
    entries = page.locator(selector).evaluate_all(COLOR_CHECK)
    assert entries, f"No measured text for {selector}"
    assert all(x["ratio"] >= 4.5 for x in entries), entries

def no_overflow(page):
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2")

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM_EXECUTABLE") or None,
        headless=True, args=["--no-sandbox", "--disable-webgl"])
    for width in (1440, 390):
        page = browser.new_page(viewport={"width":width,"height":960 if width>1000 else 844},
            reduced_motion="reduce")
        page.route("https://**", lambda r: r.abort())
        def go(path):
            page.goto(BASE+path, wait_until="domcontentloaded")
            page.evaluate("document.fonts.ready")
        go("/lean-games/doe-lab/?mission=2B&flat=1")
        page.locator('[data-act=lesson]').click()
        assert "Start with half the combinations" in page.locator("#drawer").inner_text()
        legible(page,"#drawer h2,#drawer h3")
        page.locator("#drawer summary").click()
        legible(page,"#drawer h2,#drawer h3,#drawer summary")
        page.screenshot(path=f"/tmp/pk-doe-lesson-{width}.png")
        go("/lean-games/heijunka-production-leveling/")
        page.locator("#hj-help").click()
        legible(page,"#hj-helpd h2,#hj-helpd .lf-btn.pri")
        page.locator("#hj-helpd button").last.click()
        page.locator("#hj-cmpb").click()
        legible(page,"#hj-cmp h2,#hj-cmp label")
        go("/lean-games/smed-changeover/")
        page.locator("#sd-next1").click()
        legible(page,"#sd-app .sd-sname em")
        if width<900:
            fallback=page.locator("#sd-nogl").bounding_box()
            panel=page.locator("#sd-left").bounding_box()
            assert fallback and panel and fallback["y"]+fallback["height"]<=panel["y"]+2
        go("/lean-games/inference-lab/")
        page.locator("#analyze").hover()
        legible(page,"#analyze")
        go("/lean-games/reliability-lab/")
        page.get_by_role("button",name="Life data",exact=True).click()
        legible(page,"span:has-text('Kaplan–Meier')")
        for path in ("/assessment/","/consulting/growth/","/consulting/risk/"):
            go(path)
            page.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)")
            no_overflow(page)
        print(f"PASS {width}px: lesson, game comparison, sorting, analysis hover, chart legend, expanded mobile worksheets",flush=True)
        page.close()
    browser.close()
