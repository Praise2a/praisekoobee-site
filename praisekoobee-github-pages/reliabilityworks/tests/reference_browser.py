from playwright.sync_api import sync_playwright
import os,sys
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('RW_BROWSER','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 p=b.new_page(viewport={'width':1440,'height':900});errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(sys.argv[1]);p.wait_for_selector('nav button')
 def nav(x):p.locator('nav button[data-v="'+x+'"]').click(timeout=15000)
 def click(x):p.locator('[data-a="'+x+'"]').first.click(timeout=15000)
 nav('Statistics')
 p.fill('#statData','1\n2\n3\n4\n5');p.fill('#rwRefUnit','mm/s');click('rwRefPrepare')
 assert 'comparable local metrics' in p.inner_text('#rwRefPrepared')
 settings=p.locator('#rwRefPrepared p').last.inner_text().split('Expected settings: ',1)[-1]
 p.fill('#rwRefSettings',settings);p.fill('#rwRefVersion','Hand calculation fixture (not Minitab)');p.fill('#rwRefSource','Independent teaching fixture');p.fill('#rwRefWorksheet','1\n2\n3\n4\n5')
 p.fill('#rwRefValues','Metric,Unit,Value,Displayed decimals\nN,count,5,0\nmean,mm/s,3,3\nsd,mm/s,1.581,3\nse,mm/s,0.707,3\nmin,mm/s,1,3\nq1,mm/s,2,3\nmedian,mm/s,3,3\nq3,mm/s,4,3\nmax,mm/s,5,3')
 p.check('#rwRefConfirm');click('rwRefCompare');assert '9 within tolerance' in p.inner_text('#rwRefResult')
 with p.expect_download() as d:click('rwRefExport')
 assert 'Hand calculation fixture' in d.value.path().read_text()
 nav('Diagnostic lab')
 p.select_option('#rwCalKind','1');click('rwCalExample');p.check('#rwCalConfirm');click('rwCalFit');assert 'Calibration #1' in p.inner_text('#rwCalResult')
 click('rwCalCorrect');assert 'Estimated corrected' in p.inner_text('#rwCalCorrected')
 nav('P–F study');p.select_option('#rwCalKind','2');click('rwCalExample');p.check('#rwCalConfirm');click('rwCalFit')
 nav('Diagnostic lab');nav('P–F study');p.select_option('#pfCalProfile','2');click('pfUseCalibration');click('pfRun');assert 'Evidence-linked profile #2' in p.inner_text('#pfResults')
 nav('Lifetime data');p.select_option('#rwCalKind','0');click('rwCalExample');p.check('#rwCalConfirm');click('rwCalFit');assert 'Calibration #3' in p.inner_text('#rwCalResult')
 nav('Experiments');p.select_option('#expCalibration','3');click('expRun');assert 'Lifetime calibration #3' in p.inner_text('#expReport')
 for width in [390,320]:
  p.set_viewport_size({'width':width,'height':844})
  for page in ('Statistics','Diagnostic lab','Lifetime data','P–F study','Experiments'):
   nav(page);assert not p.evaluate('document.documentElement.scrollWidth>innerWidth+1'),(width,page)
 assert not errors,errors
 print('PASS: imported independent numeric reference workflow, CSV, sensor correction, calibrated P-F, lifetime calibration, calibrated experiment, 320/390px mobile.')
 b.close()
