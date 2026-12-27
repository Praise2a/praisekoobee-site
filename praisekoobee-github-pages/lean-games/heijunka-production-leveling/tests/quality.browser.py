# Start a local HTTP server from the site root and run with GAME_URL and CHROMIUM_EXECUTABLE if needed.
# WebGL deliberately disabled to verify the fallback and controls.
import os
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,args=['--no-sandbox','--disable-gpu','--disable-webgl'])
 for w,h in [(1366,900),(390,844)]:
  pg=b.new_page(viewport={'width':w,'height':h},reduced_motion='reduce'); pg.set_default_timeout(60000); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('https://**',lambda r:r.abort());pg.goto(os.getenv('GAME_URL','http://127.0.0.1:8913/lean-games/heijunka-production-leveling/'),wait_until='domcontentloaded')
  pg.wait_for_function('!!window.HJ_TEST');print('HJ init',flush=True)
  if w<500:pg.locator('#hj-open-left').click()
  for i in range(20):
   run=pg.locator('#hj-left [data-act=run]')
   if run.is_visible():run.click();break
   nxt=pg.locator('#hj-left [data-act=next]')
   if nxt.is_visible():nxt.click()
   else:raise Exception('No next/run')
  pg.wait_for_function('!!HJ_TEST.S.res')
  if w<500:pg.locator('#hj-open-right').click()
  pg.locator('#hj-rst').click(); pg.wait_for_function('HJ_TEST.S.t===0')
  pg.locator('#hj-step').click(); pg.wait_for_function('HJ_TEST.S.t>0')
  pg.locator('#hj-stepb').click(); pg.wait_for_function('HJ_TEST.S.t===0')
  expect(pg.locator('#hj-view2d')).to_be_disabled(); expect(pg.locator('#hj-2d')).to_be_visible()
  pg.locator('#hj-help').click(); expect(pg.locator('#hj-helpd')).to_be_visible(); pg.keyboard.press('Escape')
  assert not errs,errs;print('Heijunka browser',w,'passed',flush=True);pg.close()
 b.close()
