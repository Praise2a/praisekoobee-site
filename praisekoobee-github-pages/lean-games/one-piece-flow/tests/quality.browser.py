# Start a local HTTP server from the site root and run with GAME_URL and CHROMIUM_EXECUTABLE if needed.
# WebGL deliberately disabled to verify the fallback and controls.
import os
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,args=['--no-sandbox','--disable-gpu','--disable-webgl'])
 for w,h in [(1366,900),(390,844)]:
  pg=b.new_page(viewport={'width':w,'height':h},reduced_motion='reduce'); pg.set_default_timeout(45000)
  errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('https://**',lambda r:r.abort());pg.goto(os.getenv('GAME_URL','http://127.0.0.1:8913/lean-games/one-piece-flow/'),wait_until='domcontentloaded')
  pg.wait_for_function('!!window.OFTEST');expect(pg.locator('#of-next')).to_be_visible() if w>500 else None;print('OF init',flush=True)
  if w<500: pg.locator('#of-open-left').click()
  pg.locator('#of-run').click(); expect(pg.locator('#of-predict')).to_be_visible(); pg.keyboard.press('Escape'); expect(pg.locator('#of-predict')).to_be_hidden()
  pg.locator('#of-run').click(); pg.locator('#of-nopredict').click(); pg.locator('#of-skip').click()
  expect(pg.locator('#of-done')).to_contain_text('4:46')
  pg.locator('#of-reset').click(); expect(pg.locator('#of-done')).to_be_hidden()
  pg.locator('#of-scen button').nth(2).click(); pg.locator('#of-skip').click(); expect(pg.locator('#of-done')).to_contain_text('90 s')
  if w<500: pg.locator('#of-open-right').click()
  pg.locator('#of-tab-n').focus(); pg.keyboard.press('ArrowRight'); expect(pg.locator('#of-tab-c')).to_have_attribute('aria-selected','true')
  assert not errs,errs; print('One-piece browser',w,'passed',flush=True); pg.close()
 b.close()
