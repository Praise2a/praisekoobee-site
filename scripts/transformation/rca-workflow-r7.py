"""Native RCA guest workflow, exact source snapshot; no simulated approval or false sign-off."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,functools,http.server,threading,json,subprocess
root=Path(__file__).resolve().parents[2]
a=argparse.ArgumentParser();a.add_argument('--site',type=Path,required=True);a.add_argument('--out',type=Path,required=True);a.add_argument('--ref',default='b8490657298b0174f9fd9cfd6817f9141a334520');args=a.parse_args()
site=args.site.resolve()
for f in ['index.html','engine.js','lab.js']:
 p='praisekoobee-github-pages/lean-games/rca-lab/'+f
 assert (site/'lean-games/rca-lab'/f).read_bytes()==subprocess.check_output(['git','show',args.ref+':'+p],cwd=root)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)));threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}/lean-games/rca-lab/'
records=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(root.parent/'browser-bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 for theme,width in [('dark',390),('light',1440)]:
  ctx=b.new_context(viewport={'width':width,'height':900},accept_downloads=True,reduced_motion='reduce');ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base.split('/lean-games/')[0]) else r.abort())
  p=ctx.new_page();p.set_default_timeout(10000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(base+'?theme='+theme);p.locator('#statement').wait_for()
  state=lambda:p.evaluate("JSON.parse(localStorage.getItem('northline-rca-v1'))['NL-101']")
  p.select_option('#statement','0');p.get_by_role('button',name='Confirm problem').click()
  p.select_option('#hold','0');p.get_by_role('button',name='Evaluate containment').click()
  for i in range(4):p.locator('button[onclick="inspectRecord('+str(i)+')"]').click()
  assert state()['seen']==[0,1,2,3] and state()['hold']
  p.get_by_role('button',name='Test a hypothesis →').click()
  p.select_option('#cause','0');p.locator('button[onclick="testCause()"]').click()
  p.wait_for_function("JSON.parse(localStorage.getItem('northline-rca-v1'))['NL-101'].proven")
  tr=state()['attempts'][0];assert tr['pass'] and tr['y']/tr['x']<=.3 and tr['z']/tr['x']>=.8
  p.get_by_role('button',name='Choose permanent actions').click()
  p.select_option('#fix','0');p.select_option('#guard','0');p.locator('button[onclick="pilot()"]').click()
  p.wait_for_function("JSON.parse(localStorage.getItem('northline-rca-v1'))['NL-101'].fixed")
  assert state()['runs'][0]['count']==5 and state()['runs'][0]['missed']==0
  p.get_by_role('button',name='Verify on new data').click();p.get_by_role('button',name='Run three verification windows · $900').click()
  p.wait_for_function("JSON.parse(localStorage.getItem('northline-rca-v1'))['NL-101'].verified")
  d=state();assert d['windows']==[8,12,7] and sum(d['windows'])==27 and not d['closed']
  assert '0.9%' in p.locator('#work').inner_text()
  with p.expect_download() as dl:p.click('#save')
  content=json.loads(Path(dl.value.path()).read_text());assert content
  p.reload();p.locator('#work').wait_for();assert state()['verified'] and state()['hold'] and not state()['closed']
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  assert not errors,errors
  records.append({'width':width,'theme':theme,'baseline':86,'pilot_count_500':5,'misses_20':0,'verification_windows':[8,12,7],'combined_rate_percent':.9,'containment_still_on_hold':True,'unapproved_closure':False,'json_export_bytes':len(json.dumps(content)),'status':'PASS'})
  print(records[-1],flush=True);ctx.close()
 b.close()
args.out.write_text(json.dumps({'ref':args.ref,'cases':records},indent=2))
