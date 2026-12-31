#!/usr/bin/env python3
"""Release 17 reproducible acceptance orchestrator.

Source files are taken from git archive of exact committed ref, not a mutable
working tree. Existing app tests run only on that disposable local snapshot.
No production mutation, user browser profile, actual learner or credentials.
"""
from __future__ import annotations
import argparse,csv,hashlib,importlib.util,io,json,os,shutil,signal,subprocess,sys,tarfile,tempfile,threading,time,http.server,functools,concurrent.futures
from dataclasses import dataclass,field
from pathlib import Path
from datetime import datetime,timezone
from acceptance_source import BASELINE,source_audit,live_check,rows_to
PYTHON=sys.executable
RW='praisekoobee-github-pages/reliabilityworks'
LG='praisekoobee-github-pages/lean-games'
AUD='scripts/platform-audit/'
@dataclass
class Job:
 id:str
 release:int
 title:str
 script:str
 args:list=field(default_factory=list)
 cwd:str='.'
 group:str='browser'
 timeout:int=240
 optional:bool=False  # optional historical/extended test, never silently counted as a pass
 deps:tuple=()
 prior:str=''
 verify:str=''
 def command(self,snapshot):
  if self.script.endswith('.py'):program=[PYTHON]
  elif self.script.endswith(('.mjs','.cjs','.js')):program=['node']
  else:raise ValueError(self.script)
  if self.id=='glossary-unit':program+=['--require',str(snapshot/AUD/'playwright-preload.cjs')]
  return program+[str(snapshot/self.script)]+self.args
def make_jobs(snapshot,base,browser,through,profile):
 a=lambda name:AUD+name
 jobs=[]
 def add(i,r,title,path,args=(),cwd='.',group='browser',timeout=240,optional=False,deps=(),prior='',verify=''):
  jobs.append(Job(i,r,title,path,list(args),cwd,group,timeout,optional,deps,prior,verify))
 add('R1-preservation',1,'Existing lesson save, all 13 lab initials, ReliabilityWorks campaign/guide continuity',a('preservation_browser.py'),timeout=240)
 add('R2-homepage',2,'Homepage brand, evidence, mobile primary actions, original contact target',a('homepage_browser.py'))
 add('R3-showcase',3,'Homepage showcased simulations and valid routes',a('showcase_browser.py'))
 add('R4-center',4,'Catalog thumbnails, 35 launches, guides, application links',a('simulation_center_browser.py'),timeout=300)
 if (snapshot/a('helper-guides-acceptance.py')).is_file():add('R4-all-helper-guides',4,'All simulation guide renders and native discovery links',a('helper-guides-acceptance.py'),timeout=900)
 if (snapshot/a('guide-directory-redesign-acceptance.py')).is_file():add('R4-guide-directory-contrast',4,'Guide directory readability and new game visibility',a('guide-directory-redesign-acceptance.py'),timeout=300)
 if (snapshot/a('new-lean-games-acceptance.py')).is_file():add('R4-two-lean-games-integrated',4,'Two new Lean Games: actual entry, guide, theme, rendering and play',a('new-lean-games-acceptance.py'),timeout=600)
 for slug in ('kanban-supermarket','standardized-work-twi'):
  path=LG+'/'+slug+'/tests/browser.py'
  if (snapshot/path).is_file():add('R4-'+slug+'-native',4,'Complete native mission and guide browser acceptance: '+slug,path,timeout=420)
 add('R5-discovery-model',5,'Simulation Center filters, preferences, history model',a('simulation_discovery_model_test.mjs'),group='unit')
 add('R5-discovery-browser',5,'Search/filter/favorites/recents/share round-trip',a('simulation_discovery_browser.py'),timeout=300)
 add('R5-discovery-final',5,'Theme-width contrast, accessible favorites, clipboard fallback',a('simulation_discovery_final_smoke.py'))
 add('R5-site-search-unit',5,'Source counts, OEE, acronym, partial and category search',a('search-test.cjs'),group='unit')
 add('R5-site-search-browser',5,'Search UI, keyboard, navigation',a('search-browser.py'))
 # R6 historical test asserts dashboard absent before R11. Integrated final
 # browser test independently traverses Simulators, Search, dashboard links.
 if through<11:add('R6-navigation',6,'Existing desktop/mobile navigation and no-JS fallback',a('shared_navigation_browser.py'),timeout=300)
 if through>=11 and (snapshot/a('navigation-fit-regression.py')).is_file():add('R6-navigation-fit',6,'Actual header-control intersections, text scaling and compact navigation',a('navigation-fit-regression.py'),timeout=300)
 add('R7-pathways',7,'Role pathways, read-only learning evidence and links',a('pathways_browser.py'),timeout=300)
 add('R8-lean-links',8,'All contextual practice reference source links',a('lean_practice_reference_links.py'),group='unit')
 add('R8-lean-all-lessons',8,'Native course locks, actual marks, 595 lesson routes and contextual practice render',a('lean_practice_browser.py'),timeout=600)
 add('R9-six-sigma-all-lessons',9,'All 188 released lessons, links, downloads, responsive belt cases',a('six-sigma-integration-browser.py'),timeout=600)
 add('R9-six-sigma-certificates',9,'Native marks, legacy migration, explicit unmarks and four certificate flows',a('six-sigma-certificate-browser.py'),timeout=240)
 add('R9-six-sigma-datasets',9,'Lesson-specific dataset import/workspaces',a('six-sigma-datasets-browser.py'),timeout=240)
 add('R9-six-sigma-downloads',9,'Actual workbooks, PDFs, manual links',a('six-sigma-downloads-browser.py'),timeout=240)
 add('R9-six-sigma-numerical',9,'Source-derived numerical comparisons',a('six-sigma-numerical-audit.py'),group='unit',deps=('numpy','scipy'))
 add('R9-instructional-register',9,'Per-lesson source review, retrieval/download/contextual evidence and independently checked subsets',a('six-sigma-instructional-review.py'),prior='R9-six-sigma-numerical')
 add('R10-engineering-directory',10,'Engineering Lab filters, 13 applications and help links',a('engineering_directory_browser.py'),timeout=300)
 add('R11-dashboard-unit',11,'Read-only local adapters, strict backup import, exact raw restore rollback',a('dashboard-unit.mjs'),group='unit')
 add('R11-dashboard-browser',11,'Dashboard 18 layouts, native mark/launch continuity, IDB count, backup/restore',a('dashboard-browser.py'),timeout=300)
 if (snapshot/a('dashboard-compact-actions.py')).is_file():add('R11-dashboard-compact-actions',11,'Compact next-lesson links with full titles and exact native destinations',a('dashboard-compact-actions.py'),timeout=180)
 add('R11-certificate-parity',11,'Four belts × four scenarios, dashboard and actual native eligibility match',a('dashboard-certificate-parity.py'),timeout=240)
 add('R12-metrics-audit',12,'638 metric inventory and independently calculable example subset',a('audit_resource_metrics.py'),group='unit')
 add('R12-downloads-audit',12,'Resource downloads and linked templates',a('audit_resource_downloads.py'),group='unit')
 add('R12-library-browser',12,'Resource discovery, examples, related resources',a('resource_library_browser.py'),timeout=300)
 add('R13-framework-preservation',13,'Existing eight frameworks, professional achievements and advisory source preserved',a('release13_preservation.py'),group='unit')
 add('R13-framework-browser',13,'Framework mapping, advisory and real contact target',a('release13_browser.py'),timeout=300)
 add('R14-classroom-service',14,'Synthetic auth, invitation, roles, assignments, sync, submit, reports, durable DB','reliabilityworks-server/test.mjs',group='unit')
 add('R14-classroom-hardening',14,'Secure path/data, headers and role hardening','reliabilityworks-server/hardening_test.mjs',group='unit')
 add('R14-classroom-local-tls',14,'Two isolated guest contexts over loopback trusted TLS, process restart, durability','reliabilityworks-server/classroom_acceptance.py',timeout=260)
 add('R15-portfolio-model',15,'Portfolio schema validation, local records/backup and no false competency claims',a('portfolio-model.test.mjs'),group='unit')
 add('R15-portfolio-browser',15,'Portfolio form, records, exports, restore, local data protections',a('portfolio-browser.py'),timeout=360)
 add('R16-seo-audit',16,'Read-only SEO/metadata/sitemap findings inventory',a('seo_quality.py'),['--stage','final-acceptance'],group='unit')
 # R16 accessibility suite is separately gated when available under final name.
 # Accept naming aliases only if a concrete committed test file is present.
 names=['accessibility_performance_browser.py','quality_browser.py','accessibility_browser.py','seo_quality_browser.py','release16_browser.py','performance_accessibility_browser.py']
 p=next((a(n) for n in names if (snapshot/a(n)).exists()),None)
 if p:add('R16-quality-browser',16,'Entry page contrast, keyboard, viewports, performance',p,['--stage','final-acceptance'] if p.endswith('accessibility_performance_browser.py') else [],timeout=600)
 else:add('R16-quality-browser',16,'Entry page contrast, keyboard, viewports, performance',a('quality_browser.py'),timeout=600)
 # All deterministic ReliabilityWorks executable module tests (actual PM and
 # annual period reconciliation are specifically protected in their own script).
 for p in sorted((snapshot/RW/'tests').glob('*.mjs')):
  id='rw-'+p.stem
  if p.stem=='review-reconciliation':title='Protected reconciliation: PM 50%, planned 80%, emergency 20%, $900k/$1M, $100k over, 11.11% across scorecard, appraisal and reports'
  elif p.stem=='shift-meeting-dialogue':title='52-turn shift meeting and 11 recorded voices'
  else:title='ReliabilityWorks native test: '+p.stem
  add(id,1,title,p.relative_to(snapshot).as_posix(),cwd=RW,group='unit',timeout=200)
 # Existing Lean and Plant Manager deterministic engine tests. Takt source
 # remains frozen; run read-only numerical test, no guide or game-file edits.
 for p in sorted((snapshot/LG).glob('*/tests/*.test.*')):
  if p.suffix not in ('.mjs','.cjs','.js'):continue
  app=p.parent.parent.name;add('game-'+app+'-'+p.name,1,'Existing engine regression: '+app+' / '+p.name,p.relative_to(snapshot).as_posix(),cwd=p.parent.parent.relative_to(snapshot).as_posix(),group='unit',timeout=220)
 for rel in ['doe-lab/tests/mill.mjs','doe-lab/tests/builder.mjs','inference-lab/tests/verify.cjs','lean-factory-floor/tests/engine.cjs','msa-lab/tests/qa.mjs','msa-lab/tests/nelson.mjs','precision-launch/tests/model.mjs','spc-lab/tests/studio.mjs','statistical-engineering-lab/tests/bank56.cjs']:
  add('app-'+rel.replace('/tests/','-').replace('.','-'),1,'Existing targeted engine regression: '+rel,LG+'/'+rel,cwd=LG+'/'+rel.split('/')[0],group='unit')
 for name in ['tpm-src','toc-src','sim3d-src','reliability-src']:
  for p in sorted((snapshot/name/'tests').glob('*.test.*')):
   if p.suffix not in ('.js','.mjs','.cjs'):continue
   add('src-'+name+'-'+p.stem,1,'Existing source numerical/content test: '+name+' / '+p.name,p.relative_to(snapshot).as_posix(),[str(snapshot/PREFIX())] if name=='sim3d-src' else [],cwd=name,group='unit')
 add('glossary-unit',1,'Existing glossary catalog, concepts and interactive reference','glossary-src/tests/glossary.test.js',[base],cwd='glossary-src',timeout=200)
 add('rw-server-existing',1,'Existing local classroom durable SQLite test','reliabilityworks-server/test.mjs',group='unit')
 add('lean-guides',1,'Lean Game guide directory; native legacy guide links and frozen Takt external guide',LG+'/tests/help-guides.py',[base+'/lean-games/'],timeout=300)
 add('lean-hub',1,'Existing Lean game hub routes, launch cards and panel behavior',LG+'/tests/hub-qa.py',timeout=200)
 for name in ['review-analytics.py','calibration-reference.py','review-protocols.py','advanced-analytics.py']:
  add('rw-ref-'+name.removesuffix('.py'),1,'Local independent SciPy/reference calculations (not external software certification): '+name,RW+'/tests/'+name,cwd=RW,group='unit',deps=('numpy','scipy'),timeout=240)
 stat=LG+'/statistical-engineering-lab'
 add('statistics-numeric',1,'Existing Applied Statistics independent numerical checks',stat+'/tests/numeric_audit.py',cwd=stat,group='unit',deps=('numpy','scipy'))
 add('statistics-workflow',1,'Existing statistical lab worksheet workflow and mobile',stat+'/tests/workflow_audit.py',[base+'/lean-games/statistical-engineering-lab/'],timeout=240)
 for name in ['allReports.py','edge56.py']:
  add('statistics-'+name.removesuffix('.py'),1,'Existing statistical lab reports/edge validation '+name,stat+'/tests/'+name,[base+'/lean-games/statistical-engineering-lab/'],timeout=240)
 add('rw-core-browser',1,'Native equipment, maintenance planning and permit UI',RW+'/tests/core-acceptance-browser.py',[base+'/reliabilityworks/',browser],timeout=240)
 add('rw-finance-browser',1,'Native financial investment/approval UI and responsive widths',RW+'/tests/finance_acceptance_browser.py',[base+'/reliabilityworks/'],timeout=240)
 add('rw-reconciliation-browser',1,'Native dashboard/review period fixture, exact corrected KPI values',RW+'/tests/review-browser.py',[base+'/reliabilityworks/',browser],timeout=240)
 add('rw-guide-browser',1,'Actual Help Guide and every simulator navigation link, desktop/mobile',RW+'/tests/help-guide-browser.py',timeout=300)
 add('rw-meeting-audio-browser',1,'Programmed 52-turn playback and non-zero decoded audio signal, synthetic browser only',RW+'/tests/shift-meeting-audio-browser.py',[base+'/reliabilityworks/'],timeout=300)
 add('rw-reference-browser',1,'Native calibration/reference UI and explicit evidence boundary',RW+'/tests/reference_browser.py',[base+'/reliabilityworks/'],timeout=240)
 # Longer existing acceptance gates, not skipped in full profile. Results
 # distinguish actual executed tests from prior release evidence.
 fixture=snapshot/'acceptance-tmp'/'rw-ten-years.json'
 add('rw-ten-year-fixture',1,'10-year active campaign, exact yearly finance and save, generated synthetic archive',RW+'/tests/review-multiyear.mjs',['10',str(fixture),'--active'],cwd=RW,group='long',timeout=480,optional=True)
 add('rw-long-continuity-browser',1,'Native 10-year IndexedDB restoration and history CSV',RW+'/tests/continuity_browser.py',[base+'/reliabilityworks/',browser,str(fixture)],timeout=300,optional=True,prior='rw-ten-year-fixture')
 add('rw-all-report-exports',1,'Actual 24 report templates × 6 export formats',RW+'/tests/report-acceptance.py',[base+'/reliabilityworks/'],timeout=480,optional=True,deps=('docx','pptx','openpyxl','pypdf','PIL'))
 return jobs
def PREFIX():return 'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
def stamp():return datetime.now(timezone.utc).isoformat()
def resolve_commit(source,ref):return subprocess.check_output(['git','-C',str(source),'rev-parse',ref+'^{commit}'],text=True).strip()
def archive(source,ref,snapshot):
 tar=snapshot/'source.tar.gz'
 with tar.open('wb') as out:subprocess.run(['git','-C',str(source),'archive','--format=tar.gz',ref],stdout=out,check=True)
 with tarfile.open(tar,'r:gz') as f:f.extractall(snapshot,filter='data')
 tar.unlink()
 # Provide local read-only access to historical Git blobs for original
 # preservation tests (e.g. Release 13's git show 720820b). The snapshot
 # gets its own local .git directory; alternates point at the known source
 # objects but no branch or index in the source checkout is touched.
 common=subprocess.check_output(['git','-C',str(source),'rev-parse','--path-format=absolute','--git-common-dir'],text=True).strip()
 subprocess.run(['git','init','-q',str(snapshot)],check=True)
 alt=snapshot/'.git'/'objects'/'info'/'alternates'
 alt.write_text(str(Path(common)/'objects')+'\n')
 subprocess.run(['git','-C',str(snapshot),'update-ref','refs/heads/acceptance',ref],check=True)
 subprocess.run(['git','-C',str(snapshot),'symbolic-ref','HEAD','refs/heads/acceptance'],check=True)
def public_outputs(snapshot):
 d=snapshot/'docs/platform-audit';result={}
 if d.exists():
  for p in d.rglob('*'):
   if p.is_file() and p.stat().st_size<=8_000_000:result[p.relative_to(d).as_posix()]=hashlib.sha256(p.read_bytes()).hexdigest()
 return result
def copy_outputs(snapshot,initial,out):
 d=snapshot/'docs/platform-audit';dest=out/'generated-evidence'
 for name,h in public_outputs(snapshot).items():
  if initial.get(name)!=h:
   target=dest/name;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(d/name,target)
 if (snapshot/'acceptance-tmp').exists():
  for p in (snapshot/'acceptance-tmp').iterdir():
   if p.is_file() and p.suffix.lower() in ('.pdf','.png','.webp','.csv','.txt') and p.stat().st_size<8_000_000:
    dest.mkdir(parents=True,exist_ok=True);shutil.copy2(p,dest/p.name)
def isolated_runtime_rewrites(snapshot,browser):
 # Deliberate runner-only runtime path substitutions in disposable copy. Do
 # not change assertions. Known use of fixed earlier scratch PDF path is
 # redirected to acceptance evidence, never overwrite the previously delivered PDF.
 rew=[]
 for p in sorted([*(snapshot/RW/'tests').glob('*.py'),*(snapshot/LG/'statistical-engineering-lab/tests').glob('*.py'),*(snapshot/AUD).glob('*.py')]):
  if p.name in ('run-final-acceptance.py','final_browser_acceptance.py','acceptance_source.py'):continue
  before=p.read_text(errors='strict');s=before
  # Generic portable executable path; where an env/argv path is already used
  # this changes only its fallback. It cannot access host Chromium profiles.
  s=s.replace("'/usr/bin/chromium'",repr(browser)).replace('"/usr/bin/chromium"',json.dumps(browser))
  if p.name=='help-guide-browser.py':s=s.replace('/workspace/scratch/db3d9b0a5ede/ReliabilityWorks_Helper_and_Navigation_Guide.pdf',str(snapshot/'acceptance-tmp'/'ReliabilityWorks_Helper_Guide.pdf'))
  # Test-only tmp artifacts: keep absolute /tmp output paths within snapshot.
  s=re.sub(r'(["\x27])/tmp/([^"\x27\n]+)',lambda m:m.group(1)+str(snapshot/'acceptance-tmp')+'/'+m.group(2),s)
  if s!=before:p.write_text(s);rew.append(p.relative_to(snapshot).as_posix())
 return rew
# re imported lazily so archive helpers can be used without invoking runner.
import re
def run_proc(cmd,cwd,env,timeout,log):
 start=time.monotonic()
 with log.open('wb') as o:
  try:
   p=subprocess.Popen(cmd,cwd=cwd,env=env,stdout=o,stderr=subprocess.STDOUT,start_new_session=True)
   try:code=p.wait(timeout=timeout);status='PASS' if code==0 else 'FAIL'
   except subprocess.TimeoutExpired:
    os.killpg(p.pid,signal.SIGTERM)
    try:p.wait(timeout=5)
    except subprocess.TimeoutExpired:os.killpg(p.pid,signal.SIGKILL);p.wait()
    code=124;status='BLOCKED_TIMEOUT'
  except FileNotFoundError as exc:o.write(str(exc).encode());code=127;status='BLOCKED_DEPENDENCY'
 return status,code,round(time.monotonic()-start,2)
def main():
 p=argparse.ArgumentParser(description='Reproduce Release 17 acceptance in isolated local snapshot.')
 p.add_argument('--source',type=Path,default=Path(__file__).resolve().parents[2]);p.add_argument('--ref',default='HEAD')
 p.add_argument('--output',type=Path,required=True,help='Fresh evidence directory. Reuse same directory for live phase after source deployment.')
 p.add_argument('--browser',default=os.environ.get('BROWSER','/usr/bin/chromium'))
 p.add_argument('--through-release',type=int,choices=range(4,17),default=16)
 p.add_argument('--profile',choices=('full','gate','smoke'),default='full')
 p.add_argument('--phase',choices=('local','live','all'),default='local')
 p.add_argument('--jobs',type=int,default=4);p.add_argument('--only',nargs='+',help='Diagnostic subset; deliberately cannot pass full gate')
 a=p.parse_args();source=a.source.resolve();out=a.output.resolve();out.mkdir(parents=True,exist_ok=True)
 ref=resolve_commit(source,a.ref);meta=dict(ref=ref,baseline=BASELINE,started=stamp(),profile=a.profile,through_release=a.through_release,phase=a.phase,subset=a.only)
 print('Acceptance snapshot',ref,'phase',a.phase,'profile',a.profile,flush=True)
 if a.phase!='live' and (out/'local-summary.json').exists():
  previous=json.loads((out/'local-summary.json').read_text())
  if previous.get('ref')!=ref:raise SystemExit('Use a fresh output directory for a different audited commit.')
 (out/'acceptance-run.json').write_text(json.dumps(meta,indent=2)+'\n')
 with tempfile.TemporaryDirectory(prefix='pk-r17-acceptance-') as tmp:
  snapshot=Path(tmp);archive(source,ref,snapshot);(snapshot/'acceptance-tmp').mkdir()
  logs=out/'logs';logs.mkdir(exist_ok=True)
  if a.phase in ('local','all'):
   summaries=[]
   def row(id,release,title,status,code,seconds,detail,log=''):
    r=dict(id=id,release=release,title=title,result=status,exit=code,seconds=seconds,detail=detail,log=log);summaries.append(r);print(id,status,detail,flush=True);return r
   try:
    t=time.monotonic();s,bad=source_audit(source,snapshot,ref,out)
    row('source-continuity',1,'Every original HTML route, static href/src/import links, sitemap and Takt freeze','PASS' if not bad else 'FAIL',0 if not bad else 1,round(time.monotonic()-t,2),json.dumps(s),'final-source-findings.csv')
   except Exception as e:row('source-continuity',1,'Source preservation','FAIL',1,0,str(e))
   initial=public_outputs(snapshot)
   browser=str(Path(a.browser).resolve());rewrites=isolated_runtime_rewrites(snapshot,browser)
   (out/'runtime-path-adjustments.json').write_text(json.dumps({'description':'Disposable test copy only; executable/output paths, no assertions altered','scripts':rewrites},indent=2)+'\n')
   class Server(http.server.ThreadingHTTPServer):daemon_threads=True
   srv=Server(('127.0.0.1',0),functools.partial(Quiet,directory=str(snapshot/PREFIX())))
   threading.Thread(target=srv.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(srv.server_port)
   env={k:v for k,v in os.environ.items() if not k.startswith('RW_') and k not in ('R9_SITE','PORT','PW_PRELOAD','SITE_BASE','LEAN_GAMES_URL','CHROMIUM_EXECUTABLE')}
   env.update(BROWSER=browser,CHROMIUM_EXECUTABLE=browser,RW_BROWSER=browser,LEAN_GAMES_URL=base+'/lean-games/',SITE_BASE=base,TMPDIR=str(snapshot/'acceptance-tmp'),PW_PRELOAD=str(snapshot/AUD/'playwright-preload.cjs'))
   jobs=make_jobs(snapshot,base,browser,a.through_release,a.profile)
   # Include source-independent route matrix runner in same isolated server.
   browser_script=Path(__file__).resolve().with_name('final_browser_acceptance.py')
   browser_ok=Path(browser).is_file() and os.access(browser,os.X_OK) and importlib.util.find_spec('playwright') is not None
   selected=lambda id:not a.only or id in a.only
   if not selected('integrated-browser'):row('integrated-browser',17,'Final integrated route and viewport matrix','NOT_RUN_FILTER',None,0,'Diagnostic subset')
   elif not browser_ok:row('integrated-browser',17,'Final integrated route and viewport matrix','BLOCKED_DEPENDENCY',None,0,'Chromium executable or Python Playwright unavailable')
   else:
    cmd=[PYTHON,str(browser_script),'--site',str(snapshot/PREFIX()),'--base',base,'--out',str(out),'--browser',browser,'--through',str(a.through_release),'--workers',str(max(1,min(a.jobs,5)))]
    if a.profile=='smoke':cmd+=['--smoke']
    log=logs/'integrated-browser.txt';status,code,sec=run_proc(cmd,snapshot,env,900,log)
    row('integrated-browser',17,'All committed HTML routes, 9 widths × two themes on key pages, 35 launches, real nav' if a.profile!='smoke' else 'Reduced route/viewport smoke',status,code,sec,'See route and viewport evidence',str(log.relative_to(out)))
   statuses={}
   def job_result(j):
    if j.release>a.through_release:return ('NOT_APPLICABLE_RELEASE',None,0,'Later release excluded by requested preflight','')
    if not selected(j.id):return ('NOT_RUN_FILTER',None,0,'Diagnostic subset','')
    if a.profile=='smoke' and j.id not in ('R5-discovery-model','R5-site-search-unit','rw-review-reconciliation','R1-preservation','R14-classroom-service'):return ('NOT_RUN_SMOKE',None,0,'Smoke profile, not full acceptance','')
    if j.optional and a.profile!='full':return ('NOT_RUN_EXTENDED',None,0,'Prior release coverage only; rerun full profile for complete acceptance','')
    if not (snapshot/j.script).is_file():return ('BLOCKED_MISSING_TEST',None,0,'Expected committed test missing: '+j.script,'')
    if j.group=='browser' and not browser_ok:return ('BLOCKED_DEPENDENCY',None,0,'Chromium executable or Python Playwright unavailable','')
    missing=[d for d in j.deps if importlib.util.find_spec(d) is None]
    if missing:return ('BLOCKED_DEPENDENCY',None,0,'Missing Python modules: '+', '.join(missing),'')
    if j.prior and statuses.get(j.prior)!='PASS':return ('BLOCKED_PREREQUISITE',None,0,'Required fixture not generated by '+j.prior,'')
    # The native Lean hub test appends /lean-games/ itself; give it the site root.
    job_env={**env,'LEAN_GAMES_URL':base} if j.id=='lean-hub' else env
    log=logs/(j.id+'.txt');status,code,sec=run_proc(j.command(snapshot),snapshot/j.cwd,job_env,j.timeout,log)
    # A script may emit failed assertions then exit 0; native tests generally
    # raise/exit nonzero. Explicit final source/browser matrices additionally
    # enforce rows. Never infer complete from script presence.
    detail=j.script
    if j.id=='R16-seo-audit' and status=='PASS':
     try:
      results=json.loads((snapshot/'docs/platform-audit/seo-final-acceptance-summary.json').read_text())
      critical=['public_missing_description','public_missing_canonical','public_missing_og_title','public_missing_sitemap','broken_schema_links','invalid_jsonld','missing_image_alt','missing_local_link_asset','sitemap_duplicates','sitemap_missing_file']
      faults={k:results.get(k) for k in critical if results.get(k,0)}
      if faults:status='FAIL';code=1;detail='SEO structural findings: '+json.dumps(faults)
     except Exception as e:status='FAIL';code=1;detail='SEO summary absent or unreadable: '+str(e)
    return status,code,sec,detail,str(log.relative_to(out))
   # Deterministic unit tests are bounded parallel; browsers run in sequence
   # to avoid several processes sharing excessive memory. Long fixture before
   # the dependent native browser restore test.
   units=[j for j in jobs if j.group=='unit']
   others=[j for j in jobs if j.group=='long']+[j for j in jobs if j.group not in ('unit','long')]
   with concurrent.futures.ThreadPoolExecutor(max_workers=max(1,min(a.jobs,6))) as pool:
    futures={pool.submit(job_result,j):j for j in units}
    for f in concurrent.futures.as_completed(futures):
     j=futures[f]
     try:res=f.result()
     except Exception as e:res=('FAIL',1,0,str(e),'')
     statuses[j.id]=res[0];row(j.id,j.release,j.title,*res)
   for j in others:
    try:res=job_result(j)
    except Exception as e:res=('FAIL',1,0,str(e),'')
    statuses[j.id]=res[0];row(j.id,j.release,j.title,*res)
   srv.shutdown()
   copy_outputs(snapshot,initial,out)
   summaries.sort(key=lambda r:(r['release'],r['id']))
   rows_to(out,'local-gates.csv',summaries,['id','release','title','result','exit','seconds','detail','log'])
   failures=[x for x in summaries if x['result'].startswith(('FAIL','BLOCKED'))]
   missing=[x for x in summaries if x['result'].startswith('NOT_RUN')]
   success=not failures and not missing and a.through_release==16 and not a.only and a.profile=='full'
   summary=dict(ref=ref,complete_gate=success,profile=a.profile,through_release=a.through_release,finished=stamp(),tests=len(summaries),pass_count=sum(r['result']=='PASS' for r in summaries),fail_or_blocked=len(failures),not_run=len(missing),by_release={str(n):{state:sum(r['result']==state and r['release']==n for r in summaries) for state in sorted({r['result'] for r in summaries if r['release']==n})} for n in range(1,18)},disclaimer='Local synthetic browser and numerical checks only; no real WebGL hardware, external Minitab/OEM/standards validation, real student identity or professional accreditation verified.')
   (out/'local-summary.json').write_text(json.dumps(summary,indent=2)+'\n')
   print('Local tests:',summary,flush=True)
  if a.phase in ('live','all'):
   live=live_check(snapshot,source,ref,out)
   local=json.loads((out/'local-summary.json').read_text()) if (out/'local-summary.json').exists() else None
   matched=bool(local and local.get('ref')==ref and local.get('complete_gate') and not live['failed'])
   live['combined_verified']=matched
   live['ref']=ref
   (out/'live-summary.json').write_text(json.dumps(live,indent=2)+'\n')
   print('Live',live,flush=True)
 # Human-readable release register produced even for partial/failure.
 local=json.loads((out/'local-summary.json').read_text()) if (out/'local-summary.json').exists() else {}
 live=json.loads((out/'live-summary.json').read_text()) if (out/'live-summary.json').exists() else {}
 lines=['# Release 17 acceptance run','',f'Commit: {ref}',f'Profile: {a.profile}; through Release {a.through_release}.','',f'Local full gate: {"PASS" if local.get("complete_gate") else "NOT FULLY VERIFIED"}',f'Live byte match: {live.get("passed","not run")} / {live.get("files","not run")}',f'Combined local + live acceptance: {"PASS" if live.get("combined_verified") else "NOT FULLY VERIFIED"}','']
 if local:
  lines+=['## Release coverage','', '| Release | Passing tests | Fail/blocked | Not run/out of scope |','|---|---:|---:|---:|']
  for n,states in local.get('by_release',{}).items():
   lines.append('| '+n+' | '+str(states.get('PASS',0))+' | '+str(sum(v for k,v in states.items() if k.startswith(('FAIL','BLOCKED'))))+' | '+str(sum(v for k,v in states.items() if k.startswith('NOT_')))+' |')
 lines+=['','## Evidence boundary','- Local tests operate on committed source snapshot and synthetic guest profiles. No real user storage, data uploads or contact submissions.','- Public verification compares the exact audited commit bytes; an HTTP 200 alone is not a pass.','- Classroom health is separately recorded; compatible health does not prove a fully authorized production classroom. A host, HTTPS, persistent storage, credentials and real two-user acceptance remain separate requirements.','- Browser tests disable WebGL and verify application logic/fallbacks; do not imply physical-GPU or audible-device verification. Numerical tests do not establish Minitab/OEM/standards equivalence or independent accreditation.','- Future competitions/campus (Release 18) are intentionally outside this final R1–16 implementation gate.','- See local-gates.csv, source-summary.json, integrated browser/nav matrices, generated-evidence and logs, and live-byte-verification.csv when live phase runs.']
 (out/'acceptance-report.md').write_text('\n'.join(lines)+'\n')
 # Diagnostic preflights exit nonzero if actual failures, but no full success.
 if a.phase in ('local','all') and local.get('fail_or_blocked',0):return 1
 if a.phase in ('live','all') and live.get('failed',0):return 1
 if a.through_release==16 and a.profile=='full' and not a.only:
  if a.phase=='local' and not local.get('complete_gate'):return 1
  if a.phase in ('live','all') and not live.get('combined_verified'):return 1
 return 0
if __name__=='__main__':raise SystemExit(main())
