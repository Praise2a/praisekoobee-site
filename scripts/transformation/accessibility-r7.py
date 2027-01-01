"""Real axe-core WCAG 2.2 AA tagged-rule audit; no formal certification.
Set AXE_JS to axe-core 4.10.3 axe.min.js from the official npm package.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,http.server,threading,functools,json,urllib.parse
root=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages'
axe=Path(os.environ.get('AXE_JS','/tmp/axe-r7/package/axe.min.js'))
assert axe.is_file(), 'Provide AXE_JS from axe-core npm release'
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
class S(http.server.ThreadingHTTPServer):
 def handle_error(self,*a):pass
s=S(('127.0.0.1',0),functools.partial(H,directory=str(root)));threading.Thread(target=s.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(s.server_address[1]);chrome=os.environ.get('CHROMIUM',str(root.parents[1]/'browser-bin/chromium'))
catalog=json.loads((root/'simulators/catalog.json').read_text())['entries']
editorial=['/','/about/','/advisory/','/frameworks/','/frameworks/profit/','/frameworks/petrol/','/frameworks/post-at-lab/','/frameworks/g-framework/','/frameworks/dift-index/','/frameworks/4d-approach/','/frameworks/higher-sid/','/frameworks/scale/','/leadership-case-studies/','/learning-hub/','/lean-games/','/learning-hub/engineering-lab/','/simulators/','/simulators/guides/','/search/','/dashboard/','/portfolio/','/learning-hub/ask-praise/']
# No direct external service calls; application fallback uses existing disabled-WebGL mode.
group=os.environ.get('AXE_GROUP','editorial')
if group=='editorial':
 cases=[(p,t,390) for p in editorial for t in ['light','dark']]+[(p,t,1440) for p in ['/', '/about/','/advisory/','/simulators/','/simulators/guides/','/learning-hub/'] for t in ['light','dark']]
elif group=='apps':
 cases=[(e['url'],t,1440) for e in catalog for t in ['light','dark']]
elif group=='guides':
 cases=[(e['guide']['url'],t,390) for e in catalog for t in ['light','dark']]
elif group=='recheck':
 cases=[]
 for file in os.environ.get('AXE_BASELINES','/tmp/axe-r7-editorial.json,/tmp/axe-r7-apps.json,/tmp/axe-r7-guides.json').split(','):
  for x in json.loads(Path(file).read_text()):
   if x.get('violations') or any(v['id']=='aria-prohibited-attr' for v in x.get('incomplete',[])) or x.get('status')==404:
    cases.append(('/learning-hub/ask-praise/' if x['path']=='/ask-praise/' else x['path'],x['theme'],x['width']))
 cases.extend([('/lean-games/spc-lab/',t,390) for t in ['light','dark']]);cases=list(dict.fromkeys(cases))
else:
 cases=[(p,t,w) for p in os.environ['AXE_PATHS'].split(',') for w in map(int,os.environ.get('AXE_WIDTHS','390,1440').split(',')) for t in ['light','dark']]
if os.environ.get('AXE_FILTER'):cases=[x for x in cases if os.environ['AXE_FILTER'] in x[0]]
output=Path(os.environ.get('AXE_OUT','/tmp/axe-r7-'+group+'.json'))
report=[]
tags=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=chrome,args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 for path,theme,w in cases:
  c=b.new_context(viewport={'width':w,'height':900 if w==1440 else 844},reduced_motion='reduce')
  c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
  p=c.new_page();err=[];p.on('pageerror',lambda e:err.append(str(e)))
  pp=urllib.parse.urlsplit(path);url=base+pp.path+'?theme='+theme+('&'+pp.query if pp.query else '')+('#'+pp.fragment if pp.fragment else '')
  try:
   res=p.goto(url,wait_until='domcontentloaded',timeout=90000)
   p.wait_for_timeout(150)
   p.add_script_tag(path=str(axe))
   ans=p.evaluate('''async tags=>{const r=await axe.run(document,{runOnly:{type:'tag',values:tags},resultTypes:['violations','incomplete','passes','inapplicable']});const node=n=>({target:n.target,html:n.html.slice(0,300),summary:n.failureSummary||'',data:n.any.concat(n.all,n.none).map(t=>t.data).filter(Boolean)});return {version:r.testEngine.version,passes:r.passes.length,inapplicable:r.inapplicable.length,violations:r.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,helpUrl:v.helpUrl,nodes:v.nodes.map(node)})),incomplete:r.incomplete.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(node)}))}}''',tags)
   report.append({'path':path,'theme':theme,'width':w,'status':res.status if res else 0,'errors':err,**ans})
   print('AXE',path,theme,w, 'V', [(v['id'],len(v['nodes'])) for v in ans['violations']], 'I',[(v['id'],len(v['nodes'])) for v in ans['incomplete']],flush=True)
  except Exception as ex:
   report.append({'path':path,'theme':theme,'width':w,'audit_error':str(ex),'errors':err});print('AUDIT ERROR',path,theme,w,str(ex)[:400],flush=True)
  finally:c.close();output.write_text(json.dumps(report,indent=2,default=str))
 b.close()
s.shutdown()
print('Axe snapshots',len(report),'group',group)
