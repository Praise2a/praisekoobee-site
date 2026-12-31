"""Compare read-only dashboard predictions with native R9 eligibility in guest profiles.
Optional R9_SITE points at the already-reviewed independent release checkout.
Only localhost synthetic records are created; source files stay unchanged.
"""
import json,threading,http.server,functools,os
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2];site=root/'praisekoobee-github-pages';native=Path(os.environ.get('R9_SITE',str(site)))
meta=json.loads((site/'dashboard/curriculum.json').read_text());belts=meta['sixSigma']
ids=[l['id'] for b in belts for l in b['lessons']]
T=1775005200000
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def translate_path(self,path):
  # Choose only the specific same-origin Six Sigma source subtree from independent R9 candidate.
  result=Path(super().translate_path(path))
  if urlsplit(path).path.startswith('/six-sigma-sensei/'):
   result=native/result.relative_to(site)
  return str(result)
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)));threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)
def j(x):return json.dumps(x,separators=(',',':'))
def state(current,legacy):
 return {'pk-ssl-v1':j({'v':1,'lessons':current,'migrated':True}),'pk-ssz-v1':j({'v':1,'lessons':legacy,'last':{},'hist':{}})}
legacy_all={id:{'status':'complete','reviewedAt':'2026-04-01T09:00:00Z'} for id in ids}
firsts={b['lessons'][0]['id']:0 for b in belts}
cases=[
 ('all explicit current marks',state({i:T for i in ids},{}),True),
 ('all legacy-only completed, migrated true but IDs absent',state({},legacy_all),True),
 ('explicit unmark overrides legacy',state(firsts,legacy_all),False),
 ('unknown-date sentinel 1 remains eligible',state({i:1 for i in ids},{}),True)
]
errors=[];checks=0
with sync_playwright() as w:
 browser=w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl'])
 for title,fixture,expected in cases:
  context=browser.new_context();p=context.new_page();p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(base+'/dashboard/');p.wait_for_selector('#dash-content:not([hidden])',timeout=20000)
  p.evaluate('x=>Object.entries(x).forEach(([k,v])=>localStorage.setItem(k,v))',fixture)
  p.reload();p.wait_for_selector('#dash-content:not([hidden])')
  states=p.locator('#certificate-list .status-pill').all_text_contents()
  assert len(states)==4,(title,states)
  assert all((x=='Eligible in native screen')==expected for x in states),(title,states)
  for key,raw in fixture.items():assert p.evaluate('k=>localStorage.getItem(k)',key)==raw,(title,key,'dashboard changed source')
  p.goto(base+'/six-sigma-sensei/');p.wait_for_selector('[data-cert="yellow"] .ssc-state',timeout=25000)
  native_states=p.locator('[data-cert] .ssc-state').all_text_contents()
  assert len(native_states)==4,(title,native_states)
  assert all((x.strip().lower()=='unlocked')==expected for x in native_states),(title,native_states)
  # Cross-check native per-lesson predicate, including explicit unmarks.
  d=p.evaluate('()=>window.SSDATA.belts.map(b=>b.domains.flatMap(d=>d.sections.flatMap(s=>s.lessons)).filter(l=>window.SSCore.isDone(l.id)).length)')
  assert d==[len(b['lessons'])-(not expected) for b in belts],(title,d)
  if title.startswith('unknown-date'):assert p.evaluate('ids=>ids.every(i=>window.SSCore.completedAt(i)===0)',ids)
  checks+=4;context.close();print('PASS',title,'× 4 belts',flush=True)
 assert not errors,errors
 browser.close()
print(checks,'native/dashboard eligibility checks passed; dashboard did not write any original key.',flush=True)
