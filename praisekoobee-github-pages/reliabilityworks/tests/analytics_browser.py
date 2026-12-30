from playwright.sync_api import sync_playwright
import sys,os
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('RW_BROWSER','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 p=b.new_page(viewport={'width':1440,'height':900});errs=[];p.on('pageerror',lambda e:errs.append(str(e)));p.set_default_timeout(15000)
 p.goto(sys.argv[1],wait_until='domcontentloaded');p.wait_for_selector('#strip button')
 def nav(name):p.locator('nav button[data-v="'+name+'"]').click()
 def click(a):p.locator('[data-a="'+a+'"]').first.click()
 nav('Statistics')
 for i in range(11):
  p.select_option('#statMethod',str(i));click('statLoad');click('statRun')
  assert p.locator('#statReport table').count()>0,(i,p.inner_text('#statReport'))
  assert 'NaN' not in p.inner_text('#statReport'),i
 click('calc');assert 'Calendar-rate renewal economics' in p.inner_text('#results')
 nav('Experiments')
 for i in range(20):
  p.select_option('#expProtocol',str(i));click('expLoad');click('expRun')
  p.wait_for_selector('#expReport table');assert 'Lowest modeled cost' in p.inner_text('#expReport'),i
 click('expConfirm');assert 'confirmation' in p.inner_text('#expReport')
 # Reopen a same-design matched record and explicitly adopt an independently confirmed interval.
 p.select_option('#expProtocol','2');click('expLoad')
 for k,v in [('expBase','5000'),('expA','1200'),('expB','800'),('expRuns','150'),('expSeed','88')]: p.fill('#'+k,v)
 click('expRun');click('expConfirm');p.check('#expApproval');click('expAdopt')
 assert 'Approved change' in p.inner_text('#expReport')
 st=p.evaluate("JSON.parse(localStorage.getItem('rw.campaign.1'))")
 assert st['assets'][3]['interval']==1200
 assert st['experimentRecords'] and st['academyRuns'][-1]['kind']=='experiment'
 with p.expect_download() as report:click('expRecordCSV')
 assert 'Confirmation' in report.value.path().read_text()

 nav('Lifetime data');click('lifeExample');assert 'Model diagnostics and uncertainty' in p.inner_text('#lifeReport');assert 'Hazard' in p.inner_text('#lifeReport');assert p.locator('#lifeReport svg').count()>=4
 nav('Diagnostic lab');click('oilSample');click('oilInterpret');assert 'cleanliness' in p.inner_text('#oilResults')
 click('instrumentMeasure');assert 'Observed with error' in p.inner_text('#instrumentResult')
 p.select_option('#thermalType','2');click('thermalScan');assert p.locator('#therm rect').count()==648
 p.locator('details').filter(has_text='Analyzer configuration').locator('summary').click();p.select_option('#sampleRate','3');p.select_option('#sampleCount','3');p.select_option('#channel','3');click('capture');assert 'Resolution' in p.inner_text('#signalPlots')
 for width in [390,320]:
  p.set_viewport_size({'width':width,'height':844})
  for name in ['Statistics','Experiments','Diagnostic lab','Lifetime data']:
   nav(name);assert not p.evaluate('document.documentElement.scrollWidth>innerWidth+1'),(width,name,p.evaluate('document.documentElement.scrollWidth'))
   if name=='Statistics':click('statRun');assert p.locator('#statReport table').count()
   if name=='Experiments':click('expRun');assert p.locator('#expReport table').count()
   if name=='Lifetime data':click('lifeExample')
   assert not p.evaluate('document.documentElement.scrollWidth>innerWidth+1'),(width,name,'after render')
 assert not errs,errs
 print('PASS: 11 statistical studies, 20 experimental protocols, confirmation run, continuous optimization, lifetime charts, diagnostic tools and 320/390px mobile layouts.')
 b.close()
