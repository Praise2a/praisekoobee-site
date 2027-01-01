"""Real Reliability Engineering and Monte Carlo guest data/result exports, immutable R6 snapshot."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,functools,http.server,threading,json,subprocess,csv,math
root=Path(__file__).resolve().parents[2];a=argparse.ArgumentParser();a.add_argument('--site',type=Path,required=True);a.add_argument('--out',type=Path,required=True);a.add_argument('--ref',default='b8490657298b0174f9fd9cfd6817f9141a334520');args=a.parse_args();site=args.site.resolve()
for lab in ('reliability-lab','monte-carlo-lab'):
 for f in ('index.html','engine.js','lab.js'):
  filename='praisekoobee-github-pages/lean-games/'+lab+'/'+f
  assert (site/'lean-games'/lab/f).read_bytes()==subprocess.check_output(['git','show',args.ref+':'+filename],cwd=root)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)));threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}'
records=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(root.parent/'browser-bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 for theme,width in [('dark',390),('light',1440)]:
  for lab in ('reliability-lab','monte-carlo-lab'):
   ctx=b.new_context(viewport={'width':width,'height':900},accept_downloads=True,reduced_motion='reduce');ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
   p=ctx.new_page();p.set_default_timeout(20000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   p.goto(base+'/lean-games/'+lab+'/?theme='+theme)
   if lab=='reliability-lab':
    p.select_option('#relMenu','1-3');p.locator('#data').wait_for(state='attached')
    p.locator('details').filter(has=p.locator('#data')).locator('summary').click()
    p.locator('#data').fill('1,1,2\n1,*,1\n2,2,1\n3,*,1');p.click('#analyze')
    assert 'Kaplan–Meier' in p.locator('#output').inner_text()
    with p.expect_download() as dl:p.click('#export')
    rows=list(csv.reader(Path(dl.value.path()).open(encoding='utf-8-sig')))
    # Risk set and survival probabilities independently checked in the actual exported table.
    h=next(i for i,r in enumerate(rows) if r[:3]==['Hours','At risk','Failed'])
    assert [r[:5] for r in rows[h+1:h+4]]==[['1','5','2','1','60.0%'],['2','2','1','0','30.0%'],['3','1','0','1','30.0%']],rows[h+1:h+4]
    detail={'native_estimator':'Kaplan–Meier','survival_percent':[60,30,30],'actual_export_rows':len(rows)}
   else:
    p.select_option('#n','1000');p.click('#run');p.locator('#results').wait_for(state='visible',timeout=40000)
    with p.expect_download() as dl:p.click('#csv')
    rows=list(csv.reader(Path(dl.value.path()).open(encoding='utf-8-sig')))
    assert len(rows)==1001 and all(len(r)==9 for r in rows[1:]),rows[0]
    vals=[[float(x) for x in r] for r in rows[1:]]
    assert all(all(math.isfinite(x) for x in r) and math.isclose(r[-1],r[-3]-r[-2],rel_tol=1e-12,abs_tol=1e-8) for r in vals)
    assert [r[0] for r in vals]==list(range(1,1001))
    detail={'native_paired_trials':len(vals),'mean_difference':sum(r[-1] for r in vals)/1000,'all_differences_reconcile':True}
   assert not errors,errors
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   records.append({'app':lab,'theme':theme,'width':width,**detail,'status':'PASS'});print(records[-1],flush=True);ctx.close()
 b.close()
args.out.write_text(json.dumps({'ref':args.ref,'cases':records},indent=2))
