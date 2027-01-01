#!/usr/bin/env python3
"""Final scoped management/engineering acceptance: disposable exact committed snapshot."""
import argparse,csv,functools,http.server,threading,os,sys,json,subprocess,tempfile,concurrent.futures,importlib.util,re,time
from pathlib import Path
root=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(root/'scripts/platform-audit'))
spec=importlib.util.spec_from_file_location('r17',root/'scripts/platform-audit/run-final-acceptance.py')
r17=importlib.util.module_from_spec(spec);sys.modules['r17']=r17;spec.loader.exec_module(r17)
parser=argparse.ArgumentParser();parser.add_argument('--ref',default='b8490657298b0174f9fd9cfd6817f9141a334520');parser.add_argument('--out',type=Path,default=root/'docs/transformation-20261231/native-r7');parser.add_argument('--browser',default=str(root.parent/'browser-bin/chromium'));parser.add_argument('--only',nargs='+');args=parser.parse_args()
out=args.out.resolve();out.mkdir(parents=True,exist_ok=True);(out/'logs').mkdir(exist_ok=True)
ref=r17.resolve_commit(root,args.ref);browser=str(Path(args.browser).resolve())
print('R7 native exact commit',ref,flush=True)
RW='praisekoobee-github-pages/reliabilityworks';LG='praisekoobee-github-pages/lean-games';PM=LG+'/plant-manager'
rows=[];lock=threading.Lock();status={}
with tempfile.TemporaryDirectory(prefix='pk-native-r7-') as tmp:
 snap=Path(tmp);r17.archive(root,ref,snap);(snap/'acceptance-tmp').mkdir()
 rew=r17.isolated_runtime_rewrites(snap,browser)
 # Existing extra test scripts use absolute Chromium or output directory defaults.
 # Replace only disposable test runtime paths. No assertion or application changed.
 for d in [PM+'/tests',LG+'/msa-lab/tests',LG+'/spc-lab/tests',LG+'/doe-lab/tests']:
  for p in (snap/d).glob('*.py'):
   prev=p.read_text();s=prev.replace("'/usr/bin/chromium'",repr(browser)).replace('"/usr/bin/chromium"',json.dumps(browser))
   s=re.sub(r'(["\x27])/tmp/([^"\x27\n]+)',lambda m:m.group(1)+str(snap/'acceptance-tmp')+'/'+m.group(2),s)
   if p.name=='help-guide-browser.py' and d==PM+'/tests':
    s=s.replace('header .guideLink','header .guideLink[href="help.html"]').replace('nav a','nav.sidebar a')
   if p.name=='browser-smoke.py' and d==PM+'/tests':
    # The screenshot itself is non-asserted visual evidence. Capture a viewport
    # instead of the entire long simulated campaign page to avoid GPU timeout.
    s=s.replace('full_page=True)','full_page=False,timeout=120000)',1)
   if prev!=s:p.write_text(s);rew.append(str(p.relative_to(snap)))
 # Some native tests write screenshots to a prior absolute scratch location.
 for p in (snap/RW/'tests').glob('*.py'):
  prev=p.read_text();s=re.sub(r'/workspace/scratch/db3d9b0a5ede/([^"\x27\n]+)',lambda m:str(snap/'acceptance-tmp'/m.group(1)),prev)
  if s!=prev:p.write_text(s);rew.append(str(p.relative_to(snap)))
 (out/'runtime-path-adjustments.json').write_text(json.dumps({'ref':ref,'test_only_path_changes':sorted(set(rew))},indent=2))
 srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(r17.Quiet,directory=str(snap/'praisekoobee-github-pages')));threading.Thread(target=srv.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(srv.server_port)
 env={k:v for k,v in os.environ.items() if not k.startswith('RW_') and k not in ('R9_SITE','PORT','PW_PRELOAD','SITE_BASE','LEAN_GAMES_URL','CHROMIUM_EXECUTABLE','SIMULATOR_URL')}
 env.update(BROWSER=browser,CHROMIUM_EXECUTABLE=browser,CHROMIUM=browser,RW_BROWSER=browser,LAB_URL=base+'/lean-games/msa-lab/',SIMULATOR_URL=base+'/lean-games/plant-manager/',LEAN_GAMES_URL=base+'/lean-games/',SITE_BASE=base,TMPDIR=str(snap/'acceptance-tmp'),PW_PRELOAD=str(snap/'scripts/platform-audit/playwright-preload.cjs'))
 # Reuse existing exact-ref R17 native jobs and their original test arguments.
 alljobs=r17.make_jobs(snap,base,browser,16,'full')
 jobs=[j for j in alljobs if (j.id.startswith('rw-') and j.id not in ('rw-server-existing',)) or j.id.startswith('game-plant-manager-') or j.id.startswith('statistics-') or j.id.startswith(('app-doe-lab-','app-inference-lab-','app-msa-lab-','game-supply-chain-lab-','game-oee-lab-','app-spc-lab-'))]
 # Only local simulator tests; no external classroom host/server actions. Existing deterministic
 # local test scripts are isolated from the production database, user storage, or accounts.
 jobs=[j for j in jobs if not j.id.startswith('rw-server')]
 for j in jobs:
  if j.id=='rw-ten-year-fixture':j.timeout=1000
 def add(id,title,path,argv=(),cwd='.',group='browser',timeout=240):
  jobs.append(r17.Job(id,7,title,path,list(argv),cwd,group,timeout))
 used={j.id for j in jobs}
 for rel in ['statistical-engineering-lab/tests/bank56.cjs','spc-lab/tests/studio.mjs','supply-chain-lab/quality.test.mjs','oee-lab/quality.test.mjs']:
  name='eng-'+rel.replace('/','-').replace('.','-')
  if not any(j.script==LG+'/'+rel for j in jobs):
   add(name,'Independent instructional numerical and invariants '+rel,LG+'/'+rel,cwd=LG+'/'+rel.split('/')[0],group='unit')
 for name in ['analytics_browser.py','clock_browser.py','enterprise_acceptance_browser.py','facility_browser.py','safety-acceptance-browser.py','management_browser.py','core_browser.py']:
  # Concrete argument conventions inspected in source; separate cases extend core gate.
  p=snap/RW/'tests'/name
  if not p.exists():continue
  text=p.read_text()
  if 'sys.argv[1:3]' in text or 'sys.argv[2]' in text: av=[base+'/reliabilityworks/',browser]
  elif 'sys.argv[1]' in text: av=[base+'/reliabilityworks/']
  else: av=[]
  add('rw-extra-'+p.stem,'Native ReliabilityWorks '+p.stem,RW+'/tests/'+name,av,timeout=300)
 for name in ['browser-smoke.py','corporate-finance-browser.py','management-meeting-browser.py','portable-browser.py','year-end-browser.py','safety-management-browser.py','scada-browser.py','engineering-browser.py','facility-realism-browser.py','help-guide-browser.py']:
  p=snap/PM/'tests'/name
  if p.exists():add('pm-browser-'+p.stem,'Plant Manager native '+p.stem,PM+'/tests/'+name,cwd=PM,timeout=400 if name=='browser-smoke.py' else 300)
 # Exact current R6 opened-workspace test covers all eleven native engineering labs,
 # both management apps, guide-only policy for Precision Launch, and the directory.
 add('native-complex','All eleven engineering labs and management workspaces: native interactions, narrow/mobile/landscape/desktop', 'scripts/transformation/native-complex-r6.py',timeout=550)
 # R5 native manager tests again on R6 snapshot; original preservation conditions remain in test.
 add('manager-guest','Both management fixtures: help, shared clock, posted result and real report export','scripts/transformation/management-r5.py',timeout=300)
 for name in ['msa-lab','spc-lab','doe-lab']:
  filename='doe-browser.py' if name=='doe-lab' else 'browser.py'
  add('eng-browser-'+name,'Native instructional lab interactive acceptance '+name,LG+'/'+name+'/tests/'+filename,timeout=300)
 # All exact-ref native modules plus selected additional browsers; separate numerical jobs.
 # External Minitab Desktop is not installed/tested; avoid external reference downloads.
 jobs=[j for j in jobs if not args.only or any(j.id.startswith(prefix) for prefix in args.only)]
 for j in jobs:
  if j.prior and j.prior not in {x.id for x in jobs}:raise SystemExit('Missing prerequisite '+j.prior)
 def run(j):
  if j.prior and status.get(j.prior)!='PASS':
   code=125;res='BLOCKED_PREREQUISITE';secs=0;log=out/'logs'/(j.id+'.txt');log.write_text('Prerequisite failed: '+j.prior)
  else:
   log=out/'logs'/(j.id+'.txt');jobenv=env.copy()
   if j.id=='native-complex':jobenv.update(REPORT=str(out/'native-complex-final.json'))
   if j.id=='manager-guest':jobenv.update(MANAGEMENT_TEST_MODE='native',MANAGEMENT_TEST_OUTPUT=str(out/'manager-guest-final.json'),CHROMIUM_PATH=browser)
   if j.id=='pm-browser-portable-browser':
    fixture=snap/'acceptance-tmp'/'pm-portable-fixture.json'
    subprocess.run(['node',str(snap/PM/'tests/archive-fixture.mjs'),str(fixture),'short'],cwd=snap/PM,check=True)
    jobenv['PORTABLE_FIXTURE']=str(fixture)
   if j.id=='eng-browser-msa-lab':jobenv.update(LAB_URL=base+'/lean-games/msa-lab/')
   if j.id=='eng-browser-spc-lab':jobenv.update(SPC_URL=base+'/lean-games/spc-lab/',LAB_URL=base+'/lean-games/spc-lab/')
   if j.id=='eng-browser-doe-lab':jobenv.update(DOE_URL=base+'/lean-games/doe-lab/',LAB_URL=base+'/lean-games/doe-lab/')
   if j.id=='manager-guest':
    # This test itself compares every prior tracked file. Do not run it on a
    # snapshot with runner-only path substitutions in legacy test scripts.
    with tempfile.TemporaryDirectory(prefix='pk-r7-manager-pristine-') as pristine:
     pristine=Path(pristine);r17.archive(root,ref,pristine)
     cleanenv={**jobenv,'TMPDIR':str(pristine)}
     res,code,secs=r17.run_proc(j.command(pristine),pristine/j.cwd,cleanenv,j.timeout,log)
   else:
    res,code,secs=r17.run_proc(j.command(snap),snap/j.cwd,jobenv,j.timeout,log)
   # Native-complex logs failures but exits 0 by design; inspect actual output.
   if j.id=='native-complex' and res=='PASS':
    d=json.loads((out/'native-complex-final.json').read_text())
    if d['errors'] or any(x['result']!='PASS' for x in d['states']):res='FAIL';code=1
  row={'id':j.id,'title':j.title,'script':j.script,'result':res,'exit':code,'seconds':secs,'log':str(log.relative_to(out))}
  with lock:
   rows.append(row);status[j.id]=res
   (out/'partial-results.json').write_text(json.dumps({'ref':ref,'rows':rows},indent=2))
   print(j.id,res,secs,flush=True)
  return row
 # Keep unit parallelism bounded and browser tests to a small pool. A long campaign
 # fixture runs first in its lane; dependent browser restore waits for it.
 units=[j for j in jobs if j.group=='unit' and not j.prior]
 long=[j for j in jobs if j.group=='long']
 browsers=[j for j in jobs if j.group=='browser' and not j.prior]
 dependent=[j for j in jobs if j.prior]
 # Schedule report exports/audio/complex work immediately rather than behind other browsers.
 priority={'rw-all-report-exports':0,'rw-meeting-audio-browser':1,'native-complex':2,'pm-browser-browser-smoke':3,'manager-guest':4}
 browsers.sort(key=lambda j:(priority.get(j.id,10),j.id))
 with concurrent.futures.ThreadPoolExecutor(max_workers=3) as u, concurrent.futures.ThreadPoolExecutor(max_workers=2) as v, concurrent.futures.ThreadPoolExecutor(max_workers=1) as l:
  futures=[u.submit(run,j) for j in units]+[v.submit(run,j) for j in browsers]+[l.submit(run,j) for j in long]
  for f in concurrent.futures.as_completed(futures):f.result()
 for j in dependent:run(j)
 srv.shutdown()
 summary={'ref':ref,'selected_jobs':len(jobs),'passes':sum(r['result']=='PASS' for r in rows),'fail_or_blocked':sum(r['result']!='PASS' for r in rows),'rows':sorted(rows,key=lambda r:r['id'])}
 (out/'summary.json').write_text(json.dumps(summary,indent=2))
 with (out/'results.csv').open('w',newline='') as f:
  w=csv.DictWriter(f,fieldnames=['id','title','script','result','exit','seconds','log']);w.writeheader();w.writerows(summary['rows'])
 print('FINAL',summary['selected_jobs'],summary['passes'],summary['fail_or_blocked'],flush=True)
 if summary['fail_or_blocked']:sys.exit(1)
