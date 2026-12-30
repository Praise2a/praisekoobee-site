from playwright.sync_api import sync_playwright
import sys,os
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('RW_BROWSER','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 p=b.new_page(viewport={'width':1440,'height':900});errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(sys.argv[1]+'?theme=dark',wait_until='domcontentloaded');p.wait_for_selector('#strip button')
 def nav(n):p.locator('nav button[data-v="'+n+'"]').click()
 def click(a):p.locator('[data-a="'+a+'"]').first.click()
 def safe():
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
 def charts(sel):
  assert p.locator(sel).count()
  assert p.locator(sel).evaluate_all("(svgs)=>svgs.every(el=>el.getBoundingClientRect().width>0&&!/NaN|Infinity/.test(el.outerHTML)&&getComputedStyle(el).backgroundColor==='rgb(255, 255, 255)')")
  safe()
 for theme in ['dark','light']:
  if theme=='light':p.locator('#rwThemeToggle').click()
  assert p.locator('html').get_attribute('data-rw-theme')==theme
  for width in [1440,390]:
   p.set_viewport_size({'width':width,'height':900})
   nav('Statistics')
   for i in range(11):
    p.select_option('#statMethod',str(i));click('statLoad');click('statRun')
    assert p.locator('#statReport table').count()
    if i!=9:charts('#statReport svg')
    if i==7:p.locator('#statReport svg').first.screenshot(path=f'/tmp/rw-next-spc-{theme}-{width}.png')
   nav('Lifetime data');click('lifeExample');charts('#lifeReport svg')
   p.locator('#lifeReport svg').last.screenshot(path=f'/tmp/rw-next-probability-{theme}-{width}.png')
   nav('Experiments')
   for i in (range(20) if theme=='dark' and width==1440 else [14]):
    p.select_option('#expProtocol',str(i));click('expLoad');p.fill('#expRuns','12');click('expRun');charts('#expReport svg');assert 'Experimental design and interpretation' in p.inner_text('#expReport')
    click('expConfirm');p.select_option('#expInterpretation','inconclusive');click('expScore');assert 'Correct recorded interpretation' in p.inner_text('#expReport') or 'Revisit the recorded intervals' in p.inner_text('#expReport')
   nav('Diagnostic lab')
   for i,loc in [(0,0),(2,2),(3,2),(4,2),(5,0),(7,3),(16,3)]:
    p.select_option('#instrumentPick',str(i));p.select_option('#instrumentLocation',str(loc));click('instrumentMeasure')
    assert 'Expanded uncertainty' in p.inner_text('#instrumentResult')
    assert 'Raw modeled quantity' in p.inner_text('#instrumentResult')
    if i==2:charts("#instrumentResult svg")
    assert 'Invalid measurement' not in p.inner_text('#instrumentResult')
    safe()
   click('thermalScan');charts('#therm svg')
   click('capture');charts('#signalPlots svg')
 assert not errors,errors
 print('PASS dark/light 1440/390: 44 statistical runs, lifetime graphs, all 20 experimental confirmation and scoring workflows, 28 instrument-specific measurement states, thermal scans and vibration charts.')
 b.close()
