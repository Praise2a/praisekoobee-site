"""Independent synthetic guest assessment/action test across all four native belts.
Reads question keys only to verify software grading; never uses learner data."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,os,http.server,threading,functools
root=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages'
site=Path(os.environ.get('R7_SITE',str(root)))
meta=json.loads((site/'dashboard/curriculum.json').read_text())
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)));threading.Thread(target=srv.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(srv.server_port)
results=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl'])
 for i,belt in enumerate(meta['sixSigma']):
  c=b.new_context(viewport={'width':390 if i%2==0 else 1440,'height':850});p=c.new_page();errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
  lesson=belt['lessons'][0];key='pk-ssp-v1:'+belt['id'];p.goto(base+lesson['url'],wait_until='domcontentloaded');p.wait_for_selector('[data-ssl-mark]')
  p.locator('#t-check').click()
  q=p.locator('#p-check fieldset[data-q]').first;correct=q.get_attribute('data-key')
  wrong=q.locator('input:not([value="'+correct+'"])').first
  wrong.check();assert q.locator('.ss-qfb').inner_text().startswith('Not quite.')
  q.locator('input[value="'+correct+'"]').check();assert q.locator('.ss-qfb').inner_text().startswith('Correct.')
  p.reload();p.locator('#t-check').click();assert q.locator('input[value="'+correct+'"]').is_checked();assert q.locator('.ss-qfb').inner_text().startswith('Correct.')
  assert p.locator('[data-ssl-mark]').first.get_attribute('aria-pressed')=='false'
  p.locator('[data-ssl-mark]').first.click();assert p.locator('[data-ssl-mark]').first.get_attribute('aria-pressed')=='true'
  native_mark=p.evaluate("localStorage.getItem('pk-ssl-v1')")
  native_review=p.evaluate("localStorage.getItem('pk-ssz-v1')")
  p.goto(base+belt['practice'],wait_until='domcontentloaded');p.wait_for_selector('#ssp-start')
  mode='exam' if i%2 else 'study';p.locator('input[name="mode"][value="'+mode+'"]').check()
  p.locator('#ssp-start').click();p.wait_for_selector('input[name=ans]')
  # Determine one independent expected score from the actual released bank,
  # then choose visible native answer controls; leave 9 unselected.
  st=p.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key);question_id=st['cur']['form']['items'][0]['item']
  answer=p.evaluate('([b,i])=>window.SSBANK[b].items.find(x=>x.id===i).correct',[belt['id'],question_id])
  p.locator('input[name=ans][value="'+answer+'"]').check()
  if mode=='study':assert p.locator('#ssp-fb').inner_text().startswith('Correct.')
  else:assert p.locator('#ssp-fb').inner_text()==''
  p.locator('#ssp-flag').check();p.get_by_role('button',name='Next',exact=True).click()
  p.reload();p.locator('#ssp-resume').click()
  assert 'Question 2 of 10' in p.get_by_role('heading',level=2).first.inner_text()
  p.get_by_role('button',name='Previous',exact=True).click();assert p.locator('input[name=ans][value="'+answer+'"]').is_checked() and p.locator('#ssp-flag').is_checked()
  p.get_by_role('button',name='Review all',exact=True).click();assert '1 of 10 answered' in p.locator('main').inner_text()
  p.locator('#ssp-submit').click()
  st=p.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key)
  assert st['cur']['submitted'] and st['cur']['result']['correct']==1 and st['cur']['result']['total']==10
  assert st['past'][-1]['correct']==1 and st['past'][-1]['total']==10
  p.reload();st2=p.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key);assert st2['past']==st['past']
  assert p.evaluate("localStorage.getItem('pk-ssl-v1')")==native_mark
  assert p.evaluate("localStorage.getItem('pk-ssz-v1')")==native_review
  p.goto(base+'/dashboard/#assessment-records',wait_until='domcontentloaded');p.wait_for_selector('#dash-content:not([hidden])')
  assert '10%' in p.locator('#scores').inner_text() and belt['title'] in p.locator('#scores').inner_text()
  assert p.evaluate("localStorage.getItem('pk-ssl-v1')")==native_mark
  assert not errs,(belt['id'],errs)
  results.append({'belt':belt['id'],'retrieval_wrong_correct_feedback_and_reload':True,'native_lesson_mark_separate':True,'practice_mode':mode,'resume_flag_answer_persisted':True,'submitted_expected_score':'1/10','dashboard_recorded_score':'10%','mark_review_records_preserved':True})
  print(belt['id'],'PASS native retrieval / mark / resumable 10-question drill / submitted score',flush=True);c.close()
 b.close()
out=Path(os.environ.get('R7_EVIDENCE',str(root.parent/'docs/transformation-20261231')));out.mkdir(parents=True,exist_ok=True);(out/'six-sigma-native-assessments-r7.json').write_text(json.dumps(results,indent=2))
