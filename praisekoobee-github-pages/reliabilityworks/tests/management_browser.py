import sys,os,json,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
url=sys.argv[1];browser=sys.argv[2] if len(sys.argv)>2 else os.getenv('BROWSER','/usr/bin/chromium')
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=browser,args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
 p=b.new_page(viewport={'width':1440,'height':900},accept_downloads=True);errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(url,wait_until='domcontentloaded');p.wait_for_selector('#strip button')
 nav=lambda name:p.locator('nav button[data-v="'+name+'"]').click()
 def click(a,v=None):
  loc=p.locator('[data-a="'+a+'"]'+('[data-v="'+str(v)+'"]' if v is not None else ''))
  loc.first.click()
 def state():return p.evaluate("JSON.parse(localStorage.getItem('rw.campaign.1'))")
 nav('Home');assert p.locator('[data-a="mgNewMode"]').count()==6
 p.screenshot(path='/workspace/scratch/db3d9b0a5ede/rw-home-preview.png')
 nav('Scorecard');assert p.locator('.mg-score-row').count()==8
 p.fill('#mgBaseline','12000');click('mgBaseline')
 assert state()['management']['baseline']['breakdownHours']==12000
 p.screenshot(path='/workspace/scratch/db3d9b0a5ede/rw-scorecard-preview.png')
 nav('Career');click('mgInterview',1);assert state()['management']['interviews'][-1]['passed']
 click('mgMode','career');nav('Finance');click('upgrade');assert p.locator('#title').inner_text()=='Career'
 assert state()['management']['approvals'][-1]['status']=='Pending'
 click('mgApprove',1);assert state()['management']['approvals'][-1]['status']=='Approved'
 nav('Finance');click('upgrade');assert state()['assets'][3]['upgraded']
 nav('Campaigns');p.fill('#mgArchiveName','Test archive');click('mgArchive');p.wait_for_selector('[data-a="mgResume"]')
 nav('Challenges');assert p.locator('#mgChallengeId option').count()==15
 p.select_option('#mgChallengeId','breakdown');p.select_option('#mgDifficulty','1');click('mgChallenge')
 p.wait_for_function("JSON.parse(localStorage.getItem('rw.campaign.1')).management.challenge?.id==='breakdown'")
 assert sum(a['stop'] for a in state()['assets'])==len(state()['management']['challenge']['affected'])
 p.screenshot(path='/workspace/scratch/db3d9b0a5ede/rw-challenge-preview.png')
 nav('Campaigns');p.wait_for_selector('[data-a="mgResume"]');click('mgDuplicate')
 p.wait_for_function("document.querySelectorAll('[data-a=mgResume]').length>=3")
 nav('Home');click('mgMode','open')
 nav('Corporate portfolio');click('mgPlant');assert len(state()['management']['portfolio'])==1
 p.select_option('#span','1');p.click('#advance');p.wait_for_function("JSON.parse(localStorage.getItem('rw.campaign.1')).h===1")
 assert state()['management']['portfolio'][0]['campaign']['h']==1
 nav('Corporate portfolio');p.select_option('#mgFrom','0');p.select_option('#mgTo','1');click('mgCapital');assert state()['management']['decisionLog'][-1]['type']=='Capital transfer'
 nav('Reports');p.select_option('#mgReportKind','23');click('mgReport');assert 'Final management presentation' in p.locator('.mg-report').inner_text()
 for typ in ['PDF','DOCX','XLSX','PPTX','CSV','PNG']:
  with p.expect_download(timeout=20000) as item:click('mgReportExport',typ)
  file=Path(item.value.path());assert file.stat().st_size>80
  if typ in ['DOCX','XLSX','PPTX']:assert file.read_bytes()[:2]==b'PK'
  if typ=='PDF':assert file.read_bytes()[:4]==b'%PDF'
 nav('Instructor');p.fill('#mgClassName','Maintenance class');click('mgClassCreate');p.wait_for_selector('#mgStudent')
 p.fill('#mgStudent','Learner A');click('mgStudent');p.wait_for_function("document.querySelector('#msg').textContent.includes('Learner registered locally')");p.fill('#mgAssignment','Reliability baseline');click('mgAssignment')
 p.wait_for_selector('[data-a="mgAssignExport"]')
 with p.expect_download() as item:click('mgAssignExport')
 payload=json.loads(Path(item.value.path()).read_text());assert payload['format']=='rw.assignment.1'
 with tempfile.NamedTemporaryFile(suffix='.json',delete=False,mode='w') as f:json.dump(state(),f);fn=f.name
 p.set_input_files('#mgSubmissionFile',fn);p.wait_for_function("document.querySelector('#msg').textContent.includes('Submission assessed')")
 for name in ['Home','Scorecard','Career','Challenges','Reports','Campaigns','Instructor','Corporate portfolio','Help Guide']:
  p.set_viewport_size({'width':320,'height':700});nav(name);p.wait_for_timeout(50)
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),name
 assert not errors,errors
 print('Management browser: six modes, 15 challenges, approvals, portfolio, class, archive, exports and 320px passed')
 b.close()
