from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1390,'height':970},ignore_https_errors=True)
 p.set_default_timeout(12000)
 errs=[]
 p.on('pageerror',lambda e:errs.append(str(e)))
 p.on('console',lambda m:print(m.text[:100]) if m.type=='error' else None)
 p.goto(sys.argv[1])
 p.wait_for_selector('#strip button')
 p.wait_for_timeout(1300)
 def click(a):p.locator('[data-a="'+a+'"]').first.click()
 def page(name):p.locator('nav button[data-v="'+name+'"]').click()
 page('Inspections')
 p.fill('#Every','1');click('schedule')
 p.click('#advance')
 p.wait_for_selector('#memo')
 for j,n in enumerate([1,2,2,2]):p.select_option('#decision'+str(j),str(n))
 p.fill('#memo','Review high vibration > limit & check oil')
 click('submitCheck')
 assert 'Review high vibration > limit & check oil' in p.inner_text('#page')
 page('Campaigns')
 with p.expect_download() as download:click('backup')
 p.once('dialog',lambda d:d.accept())
 p.set_input_files('#restore',str(download.value.path()))
 p.wait_for_function("document.querySelector('#msg').textContent==='Campaign restored.'")
 p.reload();page('Work orders')
 assert 'Review high vibration > limit & check oil' in p.inner_text('#page')
 click('work');click('work')
 assert 'clearance' in p.inner_text('#msg')
 p.check('#ok1');click('work');click('work')
 p.uncheck('#interrupt');p.select_option('#span','8');p.click('#advance')
 p.wait_for_selector('#ok1');p.check('#ok1');click('work')
 assert 'Closed' in p.inner_text('#page')
 for name in p.locator('nav button').all_text_contents():
  page(name)
  assert p.inner_text('#page').strip(),name
  if name=='Academy':
   p.fill('#Answer','14');click('answer')
   assert 'Correct' in p.inner_text('#msg')
  if name=='PM review':
   click('runPM');assert 'Lowest mean cost' in p.inner_text('#trialResults')
   click('adopt');assert 'Plan updated' in p.inner_text('#msg')
  if name=="Workforce":
   p.fill("#ContractDays","7");click("hire")
   assert "Contractor 15" in p.inner_text("#page")
   click("crew")
  if name=='Stores':
   click('stockPolicy');click('countStock');assert 'Cycle count recorded' in p.inner_text('#msg')
  if name=='Purchasing':
   click('requisition');click('approve')
   assert 'Ordered' in p.inner_text('#page')
  if name=='Diagnostic lab':
   click('survey');click('blind');click('capture');click('diagnose')
   assert p.locator('#signalPlots svg').count()==3
  if name=='P–F study':
   click('pfRun');assert 'Lowest simulated cost' in p.inner_text('#pfResults')
  if name=='Lifetime data':
   click('lifeExample');assert 'Lognormal' in p.inner_text('#lifeReport')
   p.fill('#lifeData','12 0\n24 0');click('lifeCalc');assert 'No observed failure' in p.inner_text('#lifeReport')
  if name=='Statistics':click('calc');click('compare')
 p.reload();p.wait_for_selector('#strip button')
 page('Academy');assert '1 / 70' in p.inner_text('#page')
 p.set_viewport_size({'width':390,'height':830})
 for name in p.locator('nav button').all_text_contents():
  page(name)
  assert not p.evaluate('document.documentElement.scrollWidth>innerWidth+1'),name
 assert not errs,errs
 print('PASS')
