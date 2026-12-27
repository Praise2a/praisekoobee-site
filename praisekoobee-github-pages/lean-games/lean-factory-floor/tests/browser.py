"""Serve the site root on port 8911; run with CHROMIUM_BIN and Playwright installed."""
import os
from playwright.sync_api import sync_playwright

URL = os.getenv("LF_TEST_URL", "http://127.0.0.1:8911/lean-games/lean-factory-floor/")
BIN = os.getenv("CHROMIUM_BIN", "/tmp/chromium")
with sync_playwright() as p:
    errors = []
    b = p.chromium.launch(executable_path=BIN, headless=True, args=[
        "--no-sandbox", "--enable-unsafe-swiftshader", "--use-gl=angle", "--use-angle=swiftshader"])
    pg = b.new_page(viewport={"width":1000,"height":740}, reduced_motion="reduce")
    pg.on("pageerror", lambda e: errors.append(str(e)))
    # Software rendering is slower than physical GPUs. Draw real frames, but
    # throttle the test browser's requestAnimationFrame to leave time for input.
    pg.add_init_script("""const raf=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=cb=>setTimeout(()=>raf(cb),500);""")
    pg.goto(URL, wait_until="domcontentloaded", timeout=120000)
    pg.wait_for_selector("#lf-sw-balance", timeout=120000)
    assert pg.locator("#lf-nogl").is_hidden()
    pg.wait_for_function("LF.info && LF.info.calls > 0", timeout=120000)
    assert pg.locator("#lf-motion").inner_text()=="Vehicles: off"
    assert pg.locator("#lf-run").inner_text()=="Run"
    assert pg.locator("[data-cam=plant]").get_attribute("aria-pressed")=="true"
    pg.locator("[data-view-action=in]").click()
    pg.locator("[data-view-action=left]").click()
    pg.locator("#lf-flow-3").click()
    assert "Fit pump" in pg.locator("#lf-flow-3").get_attribute("aria-label")
    pg.locator("#lf-motion").click()
    assert pg.locator("#lf-motion").get_attribute("aria-pressed")=="true"
    pg.locator("[data-cam=yard]").click()
    pg.locator("#lf-canvas").focus()
    pg.keyboard.press("ArrowLeft")
    pg.keyboard.press("h")
    assert pg.locator("#lf-left").is_hidden()
    pg.locator("#lf-hide").click()
    pg.locator("#lf-run").click()
    pg.evaluate("window.scrollTo(0, document.body.scrollHeight)")
    pg.wait_for_timeout(1500)
    frame=pg.evaluate("LF.renderFrames")
    pg.wait_for_timeout(1500)
    assert pg.evaluate("LF.renderFrames")==frame
    pg.evaluate("window.scrollTo(0, 0)")
    pg.wait_for_function("(f)=>LF.renderFrames>f",arg=frame,timeout=60000)
    assert not errors,errors
    print("PASS actual WebGL render, camera, vehicle and keyboard controls")
    b.close()

    b=p.chromium.launch(executable_path=BIN, headless=True, args=["--disable-webgl","--no-sandbox"])
    pg=b.new_page(viewport={"width":1440,"height":900}, reduced_motion="reduce")
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.goto(URL, wait_until="domcontentloaded")
    pg.wait_for_selector("#lf-nogl",state="visible")
    assert pg.locator("#lf-canvas").is_hidden()
    assert pg.locator("#lf-motion").is_hidden()
    assert pg.locator("#lf-motion-note").is_visible()
    pg.locator("#lf-skip").click()
    pg.wait_for_selector("#lf-done",state="visible")
    assert pg.locator("#lf-t-shipped").inner_text()=="340"
    pg.locator("#lf-tab-n").focus()
    pg.keyboard.press("ArrowRight")
    assert pg.locator("#lf-pt").is_visible()
    pg.keyboard.press("ArrowLeft")
    assert pg.locator("#lf-pn").is_visible()
    for key in ["balance","pull","pou","jidoka"]:
        pg.locator("#lf-sw-"+key).click()
    pg.locator("#lf-skip").click()
    pg.wait_for_selector("#lf-done",state="visible")
    assert pg.locator("#lf-t-shipped").inner_text()=="450"
    pg.locator("#lf-reset").click()
    assert pg.locator("#lf-clock").inner_text().startswith("0:00")
    pg.locator("#lf-combo-btn").click()
    assert pg.locator("#lf-combos tbody tr").count()==16
    assert not errors,errors
    print("PASS desktop no-WebGL numeric workflow, replay, switches, tabs, table and fallback")
    m=b.new_page(viewport={"width":390,"height":844},is_mobile=True,has_touch=True,reduced_motion="reduce")
    m.on("pageerror", lambda e: errors.append(str(e)))
    m.goto(URL,wait_until="domcontentloaded")
    assert m.locator("#lf-mobile-run").is_visible()
    m.locator("#lf-mobile-finish").tap()
    m.locator("#lf-open-left").tap()
    m.wait_for_selector("#lf-done",state="visible")
    m.locator("#lf-open-right").tap()
    assert m.locator("#lf-left").is_hidden() and m.locator("#lf-right").is_visible()
    assert m.locator("#lf-t-shipped").inner_text()=="340"
    assert m.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert not errors,errors
    print("PASS mobile numeric workflow, touch and no overflow")
    b.close()
