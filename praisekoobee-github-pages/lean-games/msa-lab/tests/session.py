"""Render every simulation and worksheet report, test the standalone exports and stale output clearing."""
import os,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu'])
 p=b.new_page(ignore_https_errors=True,viewport={'width':1250,'height':930})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(sys.argv[1],wait_until='domcontentloaded')
 p.wait_for_selector('nav[aria-label=Study] button')
 p.set_default_timeout(15000)
 def check(root):
  q=p.locator(root)
  assert q.locator('table').count() or q.locator('svg').count(),q.inner_text()[:140]
  assert all(z not in q.inner_text() for z in ['NaN','Infinity','[object Object]'])
  with p.expect_download() as dl:q.get_by_text('Download full report',exact=False).first.click()
  raw=dl.value.path().read_text()
  if os.getenv('REPORT_DIR'):
   dl.value.save_as(os.path.join(os.environ['REPORT_DIR'],dl.value.suggested_filename))
  assert '<script' not in raw and '<button' not in raw
  assert 'How to conduct the experiment and collect data' in raw and 'Problem to solve' in raw
  assert p.locator('#case li').count()>=3
  if q.locator('.spc').count():
   assert 'Test Results for Special Causes' in raw and 'Monitoring shifts' in raw
   assert q.locator('.spc rect[fill="#cf202b"]').count()==15
  assert raw.count('<svg')==q.locator('svg').count()
  assert raw.count('<table')>=q.locator('table').count()
  assert '<title>' in raw
  with p.expect_download() as dl:q.get_by_text('Results CSV',exact=False).first.click()
  assert dl.value.path().stat().st_size>50
 def nav(i):p.locator('nav[aria-label=Study] button').nth(i).click()
 for i in range(7):
  nav(i)
  p.evaluate("""()=>{let b=document.getElementById('one');for(let i=0;i<500&&!document.getElementById('count').textContent.includes('Complete');i++)b.click()}""")
  check('#report')
  if i in (0,5,6):
   assert 'ANOVA' in p.inner_text('#report') or 'Analysis of Variance' in p.inner_text('#report')
   assert 'Variance Components' in p.inner_text('#report') and 'Gage Evaluation' in p.inner_text('#report')
  if i==0:assert 'EMP Classification' in p.inner_text('#report')
  if i==4:
   p.locator('#report .agreement-panels').screenshot(path='/tmp/msa57-plot.png')
   p.locator('#report .session').first.screenshot(path='/tmp/msa57-table.png')
  p.set_viewport_size({'width':390,'height':844})
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),i
  p.set_viewport_size({'width':1250,'height':930})
  print('Study',i+1,flush=True)
 nav(7)
 for i in range(13):
  p.select_option('#tool',index=i)
  p.click('#go')
  assert not p.inner_text('#err'),(i,p.inner_text('#err'))
  check('#out')
  print('Tool',i+1,flush=True)
 p.fill('#input','invalid')
 p.wait_for_function("document.getElementById('err').textContent.length>0")
 assert not p.locator('#out .sessionActions').count()
 assert not errors,errors
