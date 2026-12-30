"""Rendered chart checks across desktop and narrow mobile. Screenshots saved outside repo."""
from playwright.sync_api import sync_playwright
import sys,os
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('RW_BROWSER','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 p=b.new_page(viewport={'width':1440,'height':900});errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(sys.argv[1],wait_until='domcontentloaded');p.wait_for_selector('#strip button')
 def nav(name):p.locator('nav button[data-v="'+name+'"]').click()
 def click(name):p.locator('[data-a="'+name+'"]').first.click()
 def check(selector):
  nodes=p.locator(selector)
  assert nodes.count()>0
  for n in nodes.all():
   assert n.evaluate("(el)=>{const b=el.getBoundingClientRect();return b.width>0&&b.height>0&&!/NaN|Infinity/.test(el.outerHTML)}")
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
 out=os.environ.get('RW_CHART_OUTPUT','/tmp')
 for width in [1440,390,320]:
  p.set_viewport_size({'width':width,'height':900})
  nav('Statistics')
  for i in [0,1,2,3,4,5,6,7,8,10]:
   p.select_option('#statMethod',str(i));click('statLoad');click('statRun')
   check('#statReport svg')
   if width in (1440,390) and i in (4,7,10):
    p.locator('#statReport svg').first.screenshot(path=f'{out}/rw-chart-{i}-{width}.png')
   if i==7:
    assert p.locator('#statReport svg').count()==2
    assert 'Beyond limits' in p.locator('#statReport svg').first.text_content()
   if i==4:assert p.locator('#statReport svg polyline').count()>=1
  nav('Lifetime data');click('lifeExample');check('#lifeReport svg')
  assert p.locator('#lifeReport svg').count()>=4
  assert p.locator('#lifeReport svg').last.locator('polyline').count()>=1
  if width in (1440,390):p.locator('#lifeReport svg').last.screenshot(path=f'{out}/rw-probability-{width}.png')
  if width in (1440,390):p.locator('#lifeReport svg').nth(2).screenshot(path=f'{out}/rw-hazard-{width}.png')
  nav('Experiments');p.select_option('#expProtocol','14');click('expLoad');click('expRun');check('#expReport svg')
 assert not errors,errors
 print('PASS: 30 statistical rendered graph states, survival/hazard/probability diagnostics, experiment charts at 1440/390/320 px. Screenshot captures saved.')
 b.close()
