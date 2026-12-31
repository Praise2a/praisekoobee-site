#!/usr/bin/env python3
"""Verify actual local HTTP responses and byte identity of static HTML routes.
Optional --live uses the canonical public host, read-only anonymous GETs.
"""
from pathlib import Path
import argparse,csv,concurrent.futures,functools,http.server,threading,urllib.request,hashlib
root=Path(__file__).resolve().parents[2];public=root/'praisekoobee-github-pages';out=root/'docs/platform-audit'
p=argparse.ArgumentParser();p.add_argument('--live',action='store_true');p.add_argument('--stage',default='current');a=p.parse_args()
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*x):pass
srv=None
if a.live:base='https://praisekoobee.com'
else:
 srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(public)));threading.Thread(target=srv.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{srv.server_port}'
def one(f):
 r='/'+f.relative_to(public).as_posix().removesuffix('index.html')
 try:
  with urllib.request.urlopen(urllib.request.Request(base+r,headers={'Cache-Control':'no-cache','User-Agent':'PraiseKoobee release verification'}),timeout=25) as response:
   data=response.read();status=response.status
  return [r,status,'exact' if data==f.read_bytes() else 'different',hashlib.sha256(data).hexdigest()]
 except Exception as e:return [r,'failed',str(e),'']
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:rows=list(pool.map(one,sorted(public.rglob('*.html'))))
with (out/f'seo-{a.stage}-http.csv').open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['route','http','source_body','sha256']);w.writerows(rows)
print(len(rows),'HTTP routes,',sum(r[1]==200 for r in rows),'HTTP 200,',sum(r[2]=='exact' for r in rows),'exact source')
if not a.live:assert all(r[1]==200 and r[2]=='exact' for r in rows)
if srv:srv.shutdown()
