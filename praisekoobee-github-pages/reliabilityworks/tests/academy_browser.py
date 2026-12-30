from playwright.sync_api import sync_playwright
import sys,os
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
 p=b.new_page(viewport={'width':1440,'height':900})
 p.set_default_timeout(10000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(sys.argv[1])
 p.wait_for_selector('nav button')
 p.locator('nav button[data-v="Academy"]').click()
 assert p.locator('.academy-card').count()==22
 assert p.locator('.academy-ref').count()==18
 assert p.locator('#lesson option').count()==70
 p.fill('#Answer','14');p.locator('[data-a="answer"]').click()
 assert 'Correct' in p.inner_text('#msg')
 p.locator('input[name="academyKnowledge"][value="0"]').check()
 p.locator('[data-a="academyAssess"]').click()
 assert 'Correct' in p.inner_text('#academyConceptFeedback')
 p.fill('#academyEvidence','Compared baseline and trial condition; review downtime evidence.')
 p.locator('[data-a="academyCapture"]').click()
 assert 'Full module evidence: 0 / 70' in p.inner_text('.academy-header')
 assert 'Provisional practical assessment' in p.inner_text('.academy-captured')
 p.uncheck('#interrupt');p.select_option('#span','24');p.click('#advance')
 p.wait_for_function("document.querySelector('#clock').textContent.includes('H24')")
 p.locator('[data-a="academyCapture"]').click()
 assert 'Full module evidence: 1 / 70' in p.inner_text('.academy-header')
 assert 'Compared baseline' in p.inner_text('.academy-captured')
 p.locator('[data-academy-exam="open"][data-stage="0"]').click()
 p.locator('[data-academy-exam="submit"]').click()
 assert 'Complete each' in p.inner_text('#academyExamFeedback')
 answers=[14,26,3,10,500,4,0,1.7,84,75]
 for j,v in enumerate(answers):
  p.fill('#examNumeric'+str(j),str(v))
  p.locator('input[name="examDecision'+str(j)+'"][value="'+str((3-j%3)%3)+'"]').check()
 p.locator('[data-academy-exam="submit"]').click()
 assert 'Best 100%' in p.locator('.academy-exam-stage').first.inner_text()
 p.screenshot(path='/tmp/academy-desktop.png',full_page=False)
 # Iterate all real rendered modules; every section and graph should open, not only title.
 for i in range(70):
  p.select_option('#lesson',str(i))
  p.locator('[data-a="lesson"]').click()
  assert p.locator('.academy-card').count()==22,i
  assert p.locator('.academy-bar').count()==2,i
  assert not p.evaluate('document.documentElement.scrollWidth>innerWidth+1'),i
 assert 'Full-year maintenance manager simulation' in p.inner_text('.academy-header')
 p.reload();p.locator('nav button[data-v="Academy"]').click()
 assert 'Full module evidence: 1 / 70' in p.inner_text('.academy-header')
 assert 'Best 100%' in p.locator('.academy-exam-stage').first.inner_text()
 p.set_viewport_size({'width':320,'height':780})
 assert not p.evaluate('document.documentElement.scrollWidth>innerWidth+1')
 p.screenshot(path='/tmp/academy-mobile.png',full_page=False)
 p.emulate_media(media='print')
 p.pdf(path='/tmp/academy-print.pdf',format='Letter',print_background=True)
 assert not errors,errors
 print('PASS: actual Academy entry, all 70 modules, assessment and evidence persistence, 320 px mobile and printable PDF')
 b.close()
