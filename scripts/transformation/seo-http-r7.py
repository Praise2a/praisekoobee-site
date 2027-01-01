#!/usr/bin/env python3
"""Verify every published HTML route against exact R6 baseline or current candidate."""
from pathlib import Path
import argparse,csv,concurrent.futures,functools,http.server,threading,urllib.request,hashlib,subprocess
root=Path(__file__).resolve().parents[2];public=root/'praisekoobee-github-pages';out=root/'docs/transformation-20261231'
p=argparse.ArgumentParser();p.add_argument('--live',action='store_true');a=p.parse_args()
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*x):pass
srv=None
if a.live:base='https://praisekoobee.com'
else:
 srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(public)));threading.Thread(target=srv.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{srv.server_port}'
def one(f):
 r='/'+f.relative_to(public).as_posix().removesuffix('index.html')
 expected=subprocess.check_output(['git','show','b849065:'+str(f.relative_to(root))],cwd=root) if a.live else f.read_bytes()
 err=''
 for i in range(2):
  try:
   req=urllib.request.Request(base+r+('?r7-seo-baseline=1' if a.live else ''),headers={'Cache-Control':'no-cache','User-Agent':'PraiseKoobee release verification'})
   with urllib.request.urlopen(req,timeout=25) as response:
    data=response.read();status=response.status
   return [r,status,'exact' if data==expected else 'different',hashlib.sha256(data).hexdigest(),hashlib.sha256(expected).hexdigest()]
  except Exception as e:err=str(e)
 return [r,'failed',err,'',hashlib.sha256(expected).hexdigest()]
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:rows=list(pool.map(one,sorted(public.rglob('*.html'))))
with (out/f'seo-r7-{"live-baseline" if a.live else "local"}-http.csv').open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['route','http','source_body','response_sha256','expected_sha256']);w.writerows(rows)
print(len(rows),'HTTP routes,',sum(r[1]==200 for r in rows),'HTTP 200,',sum(r[2]=='exact' for r in rows),'exact source',flush=True)
if srv:srv.shutdown()
if not a.live:assert all(r[1]==200 and r[2]=='exact' for r in rows)
