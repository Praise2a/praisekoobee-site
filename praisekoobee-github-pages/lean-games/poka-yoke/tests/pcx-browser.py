"""Browser regression for existing Poka-Yoke game, no-WebGL and optional WebGL.
Run from poka-yoke with a local HTTP server serving the site root."""
import os
from playwright.sync_api import sync_playwright
URL=os.environ.get('POKA_URL','http://127.0.0.1:8768/lean-games/poka-yoke/')
CHROME=os.environ.get('CHROMIUM','/tmp/chromium')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=CHROME,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
 errs=[]
 def openpage(w,h):
  pg=b.new_page(viewport={'width':w,'height':h},reduced_motion='reduce');pg.route('https://**',lambda r:r.abort());pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.goto(URL,wait_until='domcontentloaded');pg.wait_for_function('document.documentElement.dataset.pcx==="ready"')
  assert pg.locator('#pcx-nogl').is_visible()
  assert pg.evaluate('document.documentElement.scrollWidth-innerWidth')<=1
  return pg
 def click(pg,act,arg=None):
  sel='[data-act="'+act+'"]'+('[data-arg="'+arg+'"]' if arg is not None else '')
  loc=pg.locator('#pcx-panel '+sel)
  assert loc.count()==1,sel
  loc.click(timeout=10000)
 def run(pg,act,arg=None):
  click(pg,act,arg);pg.locator('#pcx-skip').wait_for(state='visible',timeout=10000);pg.locator('#pcx-skip').click();pg.wait_for_function('!PCXGame.state().running',timeout=30000)
 def stage(pg,s):pg.locator('.pcx-dots button[data-st="'+s+'"]').click()
 def outcome(pg,sub):assert sub in pg.locator('#pcx-out').inner_text(),pg.locator('#pcx-out').inner_text()
 for w,h in [(1440,1000),(390,844)]:
  pg=openpage(w,h)
  stage(pg,'c1');click(pg,'rot');pg.wait_for_timeout(100);click(pg,'ins');pg.wait_for_function('PCXGame.state().c.c1.sawError && !PCXGame.state().running',timeout=15000);click(pg,'tosel')
  click(pg,'pick','keyed');click(pg,'inst');click(pg,'rot');pg.wait_for_timeout(100);click(pg,'ins');pg.wait_for_function('PCXGame.state().c.c1.manualBlocked && !PCXGame.state().running',timeout=15000)
  run(pg,'test');assert pg.evaluate('PCXGame.state().pts.c1')==20
  stage(pg,'c2');run(pg,'watch');click(pg,'pick','rack');click(pg,'inst');run(pg,'test');assert pg.evaluate('PCXGame.state().c.c2.wrong')==1
  click(pg,'back');click(pg,'pick','counter');click(pg,'inst');click(pg,'manual','bad');outcome(pg,'3 / 4 completed');click(pg,'manual','good');outcome(pg,'4 / 4 completed');run(pg,'test');assert pg.evaluate('PCXGame.state().pts.c2')==13
  stage(pg,'c3');run(pg,'watch');click(pg,'pick','seq');click(pg,'inst');click(pg,'manual','good');outcome(pg,'Wrong sequence configuration');click(pg,'test');pg.wait_for_function('PCXGame.state().c.c3.phase==="select"');click(pg,'pick','seq')
  for i,v in enumerate(['position','secure','verify']):pg.locator(f'select[data-cfg="{i}"]').select_option(v)
  click(pg,'inst');click(pg,'manual','bad');outcome(pg,'verification is missing');click(pg,'manual','good');outcome(pg,'all three signals');run(pg,'test');assert pg.evaluate('PCXGame.state().pts.c3')==13
  stage(pg,'c4');run(pg,'watch');run(pg,'t4','label_light');click(pg,'manual','bad');outcome(pg,'no stop gate');run(pg,'t4','label_gate');click(pg,'manual','bad');outcome(pg,'gate stays lowered');click(pg,'manual','good');outcome(pg,'gate opens');click(pg,'ch4','label_gate');assert pg.evaluate('PCXGame.state().pts.c4')==20
  stage(pg,'final')
  for e in ['orient','fasten','label']:click(pg,'insp',e)
  for d in ['keyed','counter','label_gate']:click(pg,'pickf',d)
  run(pg,'runf');assert pg.evaluate('PCXGame.state().f.after.escapedUnits')==0
  pg.locator('#pcx-next').click();assert pg.evaluate('PCXGame.state().stage')=='done'
  run(pg,'replay','s');assert pg.evaluate('PCXGame.state().stage')=='done'
  assert pg.evaluate('document.documentElement.scrollWidth-innerWidth')<=1
  assert pg.evaluate('JSON.parse(localStorage.getItem("pcx-progress-v1")).best')==86
  print(f'PASS {w}px: all challenges, wrong device/configuration, six new sample tests, final, fallback comparison, saved score',flush=True)
  pg.close()
 assert not errs,errs
 b.close()
