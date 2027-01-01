#!/usr/bin/env python3
"""Official Lighthouse 13.9.1, exact-reference local static artifact served with gzip.
No production model calls, no user progress. CLI must be installed separately."""
from pathlib import Path
import argparse,csv,functools,gzip,http.server,json,mimetypes,os,subprocess,threading,concurrent.futures
ROOT=Path(__file__).resolve().parents[2]
p=argparse.ArgumentParser();p.add_argument('--site',type=Path,required=True);p.add_argument('--stage',required=True);p.add_argument('--output',type=Path,required=True);p.add_argument('--jobs',type=int,default=2);p.add_argument('--pages',default='home,hub,catalog,search,stats,rw');p.add_argument('--devices',default='mobile,desktop')
args=p.parse_args();args.output.mkdir(parents=True,exist_ok=True)
PAGES={'home':'/','hub':'/learning-hub/','catalog':'/simulators/','search':'/search/?q=OEE','stats':'/lean-games/statistical-engineering-lab/','rw':'/reliabilityworks/','lean':'/lean-sensei/','six':'/six-sigma-sensei/','dift':'/frameworks/dift-index/','plant':'/lean-games/plant-manager/'}
LHC=os.environ.get('LIGHTHOUSE','/tmp/pk-lighthouse-tool/node_modules/.bin/lighthouse');CHROME=os.environ.get('BROWSER',str(ROOT.parent/'browser-bin/chromium'))
class Site(http.server.SimpleHTTPRequestHandler):
 cache={}
 def log_message(self,*x):pass
 def copyfile(self,source,out):
  try:super().copyfile(source,out)
  except (BrokenPipeError,ConnectionResetError):pass
 def send_head(self):
  path=Path(self.translate_path(self.path))
  if path.is_dir():
   if not self.path.split('?')[0].endswith('/'):return super().send_head()
   path=path/'index.html'
  if not path.is_file():return super().send_head()
  mime=self.guess_type(str(path));is_text=mime.startswith('text/') or mime in ('application/javascript','application/json','application/xml','application/manifest+json','image/svg+xml')
  body=path.read_bytes()
  if is_text and 'gzip' in self.headers.get('Accept-Encoding',''):
   stamp=(str(path),path.stat().st_mtime_ns)
   zipped=self.cache.get(stamp)
   if zipped is None:zipped=gzip.compress(body,compresslevel=6,mtime=0);self.cache[stamp]=zipped
   body=zipped;encoded=True
  else:encoded=False
  self.send_response(200);self.send_header('Content-Type',mime+('; charset=utf-8' if is_text else ''))
  self.send_header('Content-Length',str(len(body)));self.send_header('Cache-Control','max-age=600')
  if encoded:self.send_header('Content-Encoding','gzip');self.send_header('Vary','Accept-Encoding')
  self.end_headers()
  import io
  return io.BytesIO(body)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Site,directory=str(args.site.resolve())));threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_port}'
def audit(spec):
 name,device=spec;route=PAGES[name];dst=args.output/f'{args.stage}-{name}-{device}.json';log=dst.with_suffix('.log')
 cmd=[LHC,base+route,'--output=json','--output-path='+str(dst),'--only-categories=performance,accessibility,seo','--verbose','--max-wait-for-load=20000','--chrome-flags=--headless --no-sandbox --disable-dev-shm-usage --disable-webgl']
 if device=='desktop':cmd.append('--preset=desktop')
 # Lighthouse's mobile configuration uses simulated throttling; desktop preset uses desktop metrics.
 env=os.environ.copy();env['CHROME_PATH']=CHROME;env['XDG_CACHE_HOME']='/tmp/pk-lh-cache'
 with log.open('w') as f:
  r=subprocess.run(cmd,env=env,stdout=f,stderr=subprocess.STDOUT,timeout=180)
 if r.returncode or not dst.is_file():raise RuntimeError(f'{name} {device}: {log.read_text()[-1500:]}')
 d=json.loads(dst.read_text())
 if d.get('runtimeError'):raise RuntimeError(f'{name} {device}: {d["runtimeError"]}')
 a=d['audits'];cats=d['categories']
 def val(k):return a.get(k,{}).get('numericValue')
 row=[args.stage,name,device,route,d['lighthouseVersion'],round(cats['performance']['score']*100),round(cats['accessibility']['score']*100),round(cats['seo']['score']*100),val('largest-contentful-paint'),val('cumulative-layout-shift'),val('first-contentful-paint'),val('total-blocking-time'),val('speed-index'),val('total-byte-weight'),val('interactive')]
 print('PASS',row,flush=True)
 return row
with concurrent.futures.ThreadPoolExecutor(max_workers=args.jobs) as ex:
 rows=list(ex.map(audit,[(p,d) for p in args.pages.split(',') for d in args.devices.split(',')]))
with (args.output/f'{args.stage}-summary.csv').open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['stage','page','device','route','lighthouse_version','performance','accessibility','seo','LCP_ms','CLS','FCP_ms','TBT_ms','speed_index_ms','total_bytes','TTI_ms']);w.writerows(rows)
