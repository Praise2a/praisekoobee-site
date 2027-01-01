#!/usr/bin/env python3
"""One native-link launch per intent and explicit-site fallback/negative cases, mocked AI."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import functools,http.server,threading,os,csv
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages'
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(SITE)));threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}'
tasks=[('Which simulator should I use to understand process variation?','/lean-games/spc-lab/'),('Where should I start learning Six Sigma?','/six-sigma-sensei/'),('Which framework helps prioritize equipment downtime?','/frameworks/dift-index/'),('How do I conduct a measurement system analysis?','/lean-games/msa-lab/'),('What is the difference between strategy planning and deployment?','/learning-hub/articles/why-strategy-execution-fails/'),('Which application teaches preventive maintenance?','/lean-sensei/total-productive-maintenance/#/sim'),('Find resources on this website about an unfamiliar topic','/search/'),('Help me design the website for my business',None),('Explain process variation in simple terms',None)]
rows=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('BROWSER',str(ROOT.parent/'browser-bin/chromium')),args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 c=b.new_context(viewport={'width':1440,'height':900});c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
 c.route('**/learning-hub/ask-praise/host.json*',lambda r:r.fulfill(json={'status':'active','url':'https://coach.example.workers.dev'}))
 c.route('https://coach.example.workers.dev/chat',lambda r:r.fulfill(json={'answer':'Mock response','resources':[]},headers={'Access-Control-Allow-Origin':'*'}))
 p=c.new_page();p.goto(base+'/learning-hub/ask-praise/');p.locator('#pk-coach-input').wait_for()
 for query,dest in tasks:
  p.locator('.pk-coach-quiet').click()
  p.locator('#pk-coach-input').fill(query);p.locator('.pk-coach-send').click();msg=p.locator('.pk-coach-assistant').last;msg.wait_for()
  if dest:
   a=msg.locator('.pk-coach-links a').first;assert a.get_attribute('href')==dest
   with p.expect_popup() as info:a.click()
   g=info.value;g.wait_for_load_state('domcontentloaded');assert g.url==base+dest,(query,g.url,dest)
   assert g.evaluate('window.opener===null')
   assert g.locator('main').count() or g.locator('h1').count()
   g.close()
  else:assert msg.locator('.pk-coach-links').count()==0
  rows.append([query,dest or 'None (general question)','PASS'])
  print('PASS',query,flush=True)
 c.close();b.close()
with (ROOT/'docs/transformation-20261231/ask-praise-routing-r6.csv').open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['query','native popup destination','result']);w.writerows(rows)
