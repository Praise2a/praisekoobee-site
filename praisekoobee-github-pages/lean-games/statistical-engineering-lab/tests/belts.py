from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(ignore_https_errors=True)
 p.on('pageerror',lambda e: print('ERR',str(e)[:160],flush=True))
 p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8079/')
 p.wait_for_selector('.tracks:not([inert]) ~ #analysisArea[aria-busy="false"]:not([inert]) #steps button:not([disabled])',timeout=8000)
 print(p.locator('#method option').count(),flush=True)
 p.locator('#assessments summary').click(timeout=3000)
 for i in range(4):
  p.fill('#learner','Test learner')
  p.select_option('#belt',str(i))
  p.click('#takeExam')
  print(i,p.inner_text('#examBody')[:115])
  data=p.evaluate("JSON.parse(localStorage.getItem('sel.assessments.v1')).active")
  assert len(data['questions'])==10
  for j,q in enumerate(data['questions']):
   if j<8:p.locator('[name=q'+str(j)+']').nth(q['options'].index(q['answer'])).check(timeout=2000)
   else:p.fill('[name=q'+str(j)+']',str(round(q['answer'],2)))
  if i==0:
   p.reload();p.wait_for_selector('#gradeExam')
  p.click('#gradeExam')
  assert '100% · Passed' in p.inner_text('#examBody')
  with p.expect_download(timeout=2000) as event:p.click('#certificate')
  print(event.value.suggested_filename)
  p.click('#backExam')
 p.click('#takeExam')
 p.evaluate("()=>{let d=JSON.parse(localStorage.getItem('sel.assessments.v1'));d.active.until=0;localStorage.setItem('sel.assessments.v1',JSON.stringify(d))}")
 p.reload();p.wait_for_selector('#backExam')
 assert '0% · Practice required' in p.inner_text('#examBody')
 print('expiry passed')
 p.click('#backExam')
 p.click('#takeExam')
 data=p.evaluate("JSON.parse(localStorage.getItem('sel.assessments.v1')).active")
 for j,q in enumerate(data['questions'][:8]):
  p.locator('[name=q'+str(j)+']').nth(q['options'].index(q['answer'])).check(timeout=2000)
 p.click('#gradeExam')
 assert '80% · Practice required' in p.inner_text('#examBody') and not p.locator('#certificate').count()
 print('practical gate passed')
