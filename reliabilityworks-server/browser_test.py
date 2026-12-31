import sys,datetime,json,os,time
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
url,browser,key=sys.argv[1:4]
parsed=urlparse(url);assert parsed.hostname in ('127.0.0.1','localhost'),'Synthetic classroom browser acceptance is loopback only.'
local_tls=os.environ.get('RW_TEST_LOCAL_HTTPS')=='1'
if local_tls:assert parsed.scheme=='https'
restart_marker=os.environ.get('RW_TEST_RESTART_MARKER')
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=browser,args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
 teacher=b.new_context(viewport={'width':1440,'height':900},accept_downloads=True,ignore_https_errors=local_tls)
 student=b.new_context(viewport={'width':390,'height':844},accept_downloads=True,ignore_https_errors=local_tls)
 errors=[]
 def open_page(c):
  p=c.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.on('dialog',lambda d:d.accept())
  p.goto(url,wait_until='domcontentloaded');p.wait_for_selector('#strip button');p.locator('nav button[data-v="Instructor"]').click();p.wait_for_selector('#rwOnlineUser');return p
 def hit(p,a,v=None):
  p.locator('[data-a="mgOnline'+a+'"]'+('[data-v="'+str(v)+'"]' if v is not None else '')).first.click()
 t=open_page(teacher)
 for id,value in [('User','browser_teacher'),('Name','Instructor Example'),('Password','Test only password 1234'),('Setup',key)]: t.fill('#rwOnline'+id,value)
 hit(t,'Setup');t.wait_for_selector('#rwOnlineClassName')
 if local_tls:
  session=[c for c in teacher.cookies() if c['name']=='rw_session'];assert len(session)==1 and session[0]['secure'] and session[0]['httpOnly'] and session[0]['sameSite']=='Strict'
 t.fill('#rwOnlinePersonalName','Private plan');hit(t,'SavePersonal');t.wait_for_selector('[data-a="mgOnlineOpenPersonal"]')
 hit(t,'SyncPersonal');t.wait_for_function("JSON.parse(localStorage.getItem('rw.campaign.1')).cloudPersonal?.revision>=2")
 hit(t,'DisconnectPersonal');t.wait_for_function("!JSON.parse(localStorage.getItem('rw.campaign.1')).cloudPersonal")
 hit(t,'OpenPersonal',1);t.wait_for_function("JSON.parse(localStorage.getItem('rw.campaign.1')).cloudPersonal?.revision>=2")
 hit(t,'DisconnectPersonal');t.wait_for_function("!JSON.parse(localStorage.getItem('rw.campaign.1')).cloudPersonal")
 t.fill('#rwOnlineClassName','Pipe mill training');hit(t,'Create');t.wait_for_selector('#rwOnlineTitle')
 invite=t.locator('#rwOnlineContent code').inner_text()
 s=open_page(student)
 for id,value in [('User','browser_student'),('Name','Student Example'),('Password','Test only password 1234'),('Invite',invite)]:s.fill('#rwOnline'+id,value)
 hit(s,'Register');s.wait_for_selector('#rwOnlineClass')
 t.fill('#rwOnlineTitle','Maintenance simulation');t.fill('#rwOnlineDeadline',(datetime.datetime.now()+datetime.timedelta(days=1)).strftime('%Y-%m-%dT%H:%M'));t.select_option('#rwOnlineMode','open');t.check('#rwOnlineExam');hit(t,'Publish');t.wait_for_selector('[data-a="mgOnlineInject"]')
 hit(s,'Refresh');s.wait_for_selector('[data-a="mgOnlineOpen"]');hit(s,'Open');s.wait_for_function("document.querySelector('#rwOnlineStatus').textContent.includes('Central campaign saved')")
 assert s.evaluate("JSON.parse(localStorage.getItem('rw.campaign.1')).classroomOnline.assignment") == 1
 t.select_option('#rwOnlineAsset1','3');hit(t,'Inject',1);t.wait_for_function("document.querySelector('#rwOnlineStatus').textContent.includes('queued')")
 hit(s,'Events');s.wait_for_function("JSON.parse(localStorage.getItem('rw.campaign.1')).assets[3].stop")
 hit(s,'Sync');s.wait_for_function("JSON.parse(localStorage.getItem('rw.campaign.1')).classroomOnline.revision===2")
 hit(t,'Refresh');t.wait_for_function("document.querySelector('#rwOnlineContent').textContent.includes('Working')")
 s.locator('nav button[data-v="Plant overview"]').click();s.select_option('#span','1');s.click('#advance');s.wait_for_function("JSON.parse(localStorage.getItem('rw.campaign.1')).h===1")
 s.locator('nav button[data-v="Instructor"]').click();hit(s,'Submit');s.wait_for_function("document.querySelector('#rwOnlineStatus').textContent.includes('Submitted final assessment')")
 hit(t,'Refresh');t.wait_for_selector('#rwOnlineReviewStudent1 option',state='attached')
 t.fill('#rwOnlineReview1','Training progress reviewed');hit(t,'Review',1);t.wait_for_function("document.querySelector('#rwOnlineStatus').textContent.includes('Review recorded')")
 hit(s,'Refresh');s.wait_for_function("document.querySelector('#rwOnlineContent').textContent.includes('Training progress reviewed')")
 with t.expect_download() as dl:hit(t,'Report','1:2')
 report=json.loads(open(dl.value.path()).read());assert report['snapshot']['h']==1
 assert report['snapshot']['assets'][3]['stop'];assert report['review']=='Training progress reviewed'
 # Separate authorized instructor context must not inspect this class's
 # reports, nor may the student enter a different class or access instructor endpoints.
 outsider=b.new_context(viewport={'width':1440,'height':900},ignore_https_errors=local_tls)
 api=url.rstrip('/')+'/api/'
 inv=teacher.request.post(api+'invite-instructor',data={});assert inv.ok
 other=outsider.request.post(api+'register-instructor',data={'invite':inv.json()['invite'],'username':'browser_other_instructor','name':'Synthetic unrelated instructor','password':'Test only password 1234'})
 assert other.ok
 assert outsider.request.get(api+'assignments?class=1').status==403
 assert outsider.request.get(api+'student-report?assignment=1&student=2').status==403
 assert student.request.get(api+'student-report?assignment=1&student=2').status==403
 other_class=outsider.request.post(api+'class',data={'name':'Synthetic separate class'});assert other_class.ok
 assert student.request.get(api+'assignments?class='+str(other_class.json()['id'])).status==403
 outsider.close()
 if restart_marker:
  marker=Path(restart_marker);marker.write_text('ready')
  restored=marker.with_suffix('.done');deadline=time.monotonic()+30
  while not restored.exists() and time.monotonic()<deadline:time.sleep(.1)
  assert restored.exists(),'Local service restart did not complete.'
  # Reload the same synthetic contexts: both durable sessions and central state
  # must be recovered, not merely a cached UI from the previous process.
  t.reload(wait_until='domcontentloaded');t.wait_for_selector('#strip button')
  t.locator('nav button[data-v="Instructor"]').click();t.wait_for_selector('#rwOnlineClassName')
  hit(t,'Refresh');t.wait_for_selector('[data-a="mgOnlineReport"][data-v="1:2"]')
  s.reload(wait_until='domcontentloaded');s.wait_for_selector('#strip button')
  s.locator('nav button[data-v="Instructor"]').click();s.wait_for_selector('#rwOnlineClass')
  hit(s,'Refresh');s.wait_for_function("document.querySelector('#rwOnlineContent').textContent.includes('Training progress reviewed')")
  with t.expect_download() as dl:hit(t,'Report','1:2')
  restored_report=json.loads(open(dl.value.path()).read())
  assert restored_report['snapshot']['h']==1 and restored_report['snapshot']['assets'][3]['stop']
  assert restored_report['review']=='Training progress reviewed'
 assert s.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
 assert not errors,errors
 print('PASS: real two-context instructor/student login, publication, assignment, event, sync, monitoring, central submission, review, report download and cross-class isolation on desktop/mobile.'+(' HTTPS secure cookie verified.' if local_tls else '')+(' Service restart restored sessions, assignment review and report.' if restart_marker else ''))
 if os.environ.get('RW_TEST_SCREENSHOT'):t.screenshot(path=os.environ['RW_TEST_SCREENSHOT'],full_page=True)
 b.close()
