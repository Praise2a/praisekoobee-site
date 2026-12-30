import sys,datetime,json
from playwright.sync_api import sync_playwright
url,browser,key=sys.argv[1:4]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=browser,args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
 teacher=b.new_context(viewport={'width':1440,'height':900},accept_downloads=True)
 student=b.new_context(viewport={'width':390,'height':844},accept_downloads=True)
 errors=[]
 def open_page(c):
  p=c.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.on('dialog',lambda d:d.accept())
  p.goto(url,wait_until='domcontentloaded');p.wait_for_selector('#strip button');p.locator('nav button[data-v="Instructor"]').click();p.wait_for_selector('#rwOnlineUser');return p
 def hit(p,a,v=None):
  p.locator('[data-a="mgOnline'+a+'"]'+('[data-v="'+str(v)+'"]' if v is not None else '')).first.click()
 t=open_page(teacher)
 for id,value in [('User','browser_teacher'),('Name','Instructor Example'),('Password','Test only password 1234'),('Setup',key)]: t.fill('#rwOnline'+id,value)
 hit(t,'Setup');t.wait_for_selector('#rwOnlineClassName')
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
 s.locator('nav button[data-v="Plant overview"]').click();s.select_option('#span','1');s.click('#advance');s.wait_for_function("JSON.parse(localStorage.getItem('rw.campaign.1')).h===1")
 s.locator('nav button[data-v="Instructor"]').click();hit(s,'Submit');s.wait_for_function("document.querySelector('#rwOnlineStatus').textContent.includes('Submitted final assessment')")
 hit(t,'Refresh');t.wait_for_selector('#rwOnlineReviewStudent1 option',state='attached')
 t.fill('#rwOnlineReview1','Training progress reviewed');hit(t,'Review',1);t.wait_for_function("document.querySelector('#rwOnlineStatus').textContent.includes('Review recorded')")
 hit(s,'Refresh');s.wait_for_function("document.querySelector('#rwOnlineContent').textContent.includes('Training progress reviewed')")
 with t.expect_download() as dl:hit(t,'Report','1:2')
 report=json.loads(open(dl.value.path()).read());assert report['snapshot']['h']==1
 assert report['snapshot']['assets'][3]['stop'];assert report['review']=='Training progress reviewed'
 assert s.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
 assert not errors,errors
 print('PASS: real two-context instructor/student login, publication, assignment, event, sync, central submission, review and report download on desktop/mobile.')
 t.screenshot(path='/workspace/scratch/db3d9b0a5ede/RW-Central-Classroom.png',full_page=True)
 b.close()
