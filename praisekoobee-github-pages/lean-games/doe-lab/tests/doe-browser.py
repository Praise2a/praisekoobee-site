"""Browser QA of DOE entry point: self-test, custom worksheet, worked case, scored mission."""
import csv, io, json, os, re
from playwright.sync_api import sync_playwright
BASE=os.getenv('DOE_URL','http://127.0.0.1:8895/lean-games/doe-lab/')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--disable-gpu'])
 page=b.new_page(viewport={'width':1440,'height':980},accept_downloads=True)
 page.set_default_timeout(30000)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(BASE+'?mission=2A&flat=1&selftest=1')
 page.locator('#drawer[open]').wait_for()
 assert '31 / 31 passed' in page.locator('#drawer').inner_text().lower(),page.locator('#drawer').inner_text()
 assert not page.locator('#drawer').get_by_text('FAIL',exact=True).count()
 page.locator('#drawer [data-act="close"]').click()
 page.evaluate("history.replaceState(null,'',location.pathname+'?mission=2A&flat=1')")
 print('PASS: in-app 31-check verification bench',flush=True)
 page.locator('[data-act="createDesign"]').click()
 db=page.locator('dialog.db')
 db.locator('#db-type').select_option('regular')
 db.locator('#db-k').select_option('2')
 db.locator('#db-reps').select_option('2')
 db.locator('#db-random').uncheck()
 db.locator('#db-build').click()
 assert '8 planned runs' in db.locator('#db-size').inner_text()
 # Real run order, two replicates, known coefficients and residual variance.
 ys=[]
 for i,row in enumerate(db.locator('#db-sheet tbody tr').all()):
  cells=row.locator('td').all_text_contents()
  a,c=map(float,cells[5:7])
  ys.append(20+3*a-2*c+a*c+(-1 if i<4 else 1))
 db.locator('#db-model').select_option('pairs')
 db.locator('#db-y').fill('\n'.join(map(str,ys)))
 db.locator('#db-fit').click()
 text=db.locator('#db-analysis').inner_text()
 assert 'Error df 4' in text and 'Residual SS 8' in text,text
 rows=db.locator('#db-analysis table').filter(has=page.get_by_role('columnheader',name='Coefficient',exact=True)).locator('tbody tr').all()
 coeff={t[0]:float(t[1]) for t in [r.locator('td').all_text_contents() for r in rows[:4]]}
 assert coeff=={'Constant':20,'A':3,'B':-2,'A × B':1},coeff
 with page.expect_download() as event:db.locator('#db-export').click()
 data=list(csv.reader(io.StringIO(event.value.path().read_text(encoding='utf-8-sig'))))
 assert len(data)==9 and [float(r[-1]) for r in data[1:]]==ys,data
 print('PASS: custom two-factor full factorial, fitted coefficients 20/3/-2/1, df=4, SSE=8, exact CSV run order',flush=True)
 db.locator('#db-y').fill('\n'.join(str(v+(1 if i<4 else -1)) for i,v in enumerate(ys)));db.locator('#db-fit').click()
 assert 'No estimable residual variation' in db.locator('#db-analysis').inner_text()
 exact_table=db.locator('#db-analysis table').filter(has=page.get_by_role('columnheader',name='Coefficient',exact=True))
 assert all(t[2:] == ['—','—','—'] for t in [r.locator('td').all_text_contents() for r in exact_table.locator('tbody tr').all()]),exact_table.inner_text()
 print('PASS: exact fit withholds roundoff-only SE, t and p values',flush=True)
 db.locator('#db-y').fill('1, , 2')
 db.locator('#db-fit').click();assert 'missing entries' in db.locator('#db-analysis').inner_text()
 db.locator('#db-load').click();db.locator('#db-speed').select_option('0');db.locator('#db-run').click()
 db.locator('#db-report h3').first.wait_for()
 report=db.locator('#db-report').inner_text()
 assert 'Simulated results' in report and 'Estimate' in report and 'Analysis unavailable' not in report,report
 with page.expect_download() as dl:db.locator('#db-data').click()
 assert 'Mill-' in dl.value.suggested_filename
 db.locator('#db-close').click()
 print('PASS: missing-response refusal and worked mill case simulator/export',flush=True)
 # Advanced workspace actual standard design, run + optimize and confirm.
 page.locator('[data-act="advanced"]').click();adv=page.locator('dialog.ax[aria-label="Advanced statistical workspace"]')
 adv.locator('#ax-run').click();adv.locator('#ax-model').wait_for(timeout=60000)
 assert 'Interpret the model' in adv.locator('#ax-model').inner_text()
 adv.locator('#ax-best').click();assert 'Composite desirability' in adv.locator('#ax-choice').inner_text()
 adv.locator('#ax-repeat').click();adv.locator('#ax-history').get_by_text(re.compile('Confirmation',re.I)).first.wait_for(timeout=60000)
 adv.locator('#ax-close').click()
 print('PASS: Advanced DOE design, trial execution, model and 3 fresh confirmations',flush=True)
 action=lambda name:page.locator('#station [data-act="'+name+'"]')
 action('lesson').click();page.locator('#drawer [data-act="assisted"]').click()
 for i in range(5):page.locator('#station [data-key="c'+str(i)+'"]').check()
 action('pilot').click();page.locator('#drawer [data-act="close"]').last.click()
 action('rate:5').click();action('fast').click()
 # Auto-run stops on a scripted exception. Resolve and resume; handle whichever exception seed schedules.
 for attempt in range(3):
  page.wait_for_function("""()=>document.querySelector('#station [data-act="decide"]')||document.querySelector('#station [data-act="resolve"]')""",timeout=90000)
  if action('decide').count():break
  action('resolve').click();action('fast').click()
 assert action('decide').count()
 s=page.evaluate("JSON.parse(localStorage.getItem('doe1.2A'))")
 assert len(s['rows'])==len(s['plan'])==13,s
 page.locator('#station [data-key="residual"]').check()
 action('decide').click()
 for i in range(3):page.locator('#station [data-key="pick'+str(i)+'"]').check()
 action('suggest').click();action('lock').click();action('test').click()
 page.locator('#station [data-key="release"]').wait_for(timeout=30000)
 s=page.evaluate("JSON.parse(localStorage.getItem('doe1.2A'))")
 assert len(s['confirm'])==3
 # Choose hold conservatively; mission grades release logic from actual evidence.
 release=page.locator('#station [data-key="release"]')
 release.select_option('1');page.locator('#station [data-key="standard"]').check();page.locator('#station [data-key="control"]').check()
 action('finish').click();page.locator('#station [data-key="quiz"]').select_option('0');action('grade').click()
 assert '/ 100' in page.locator('#station').inner_text()
 s=page.evaluate("JSON.parse(localStorage.getItem('doe1.2A'))");assert s['graded'] and s['phase']==8 and s['used']==16,s
 with page.expect_download() as dl:page.locator('#foottools [data-act="csv"]').click()
 exported=list(csv.reader(io.StringIO(dl.value.path().read_text(encoding='utf-8-sig'))))
 assert len([r for r in exported if r[0]=='Accepted'])==13 and len([r for r in exported if r[0]=='Confirmation'])==3
 page.reload();assert '/ 100' in page.locator('#station').inner_text()
 print('PASS: scored 2A mission: 13 accepted + 3 independent confirmations, exception handling, score, CSV and saved reload',flush=True)
 page.set_viewport_size({'width':390,'height':844})
 assert page.locator('#main').evaluate('(e)=>e.getBoundingClientRect().right<=innerWidth+1')
 assert page.locator('a[href="help.html"]').is_visible()
 page.locator('a[href="help.html"]').click();page.wait_for_url('**/help.html')
 assert page.locator('h1').inner_text() and page.locator('.chapter').count()>=6
 assert page.locator('.shell').evaluate('(e)=>e.getBoundingClientRect().right<=innerWidth+1')
 assert not errors,errors
 print('PASS: mobile lab and help guide navigation, no JavaScript page errors',flush=True)
 b.close()
