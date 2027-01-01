"""Exact-ref active ten-year acceptance and dependent native IndexedDB restore.
The older 480s acceptance budget proved too short under parallel CPU load; no assertions changed."""
import argparse,subprocess,tempfile,threading,http.server,functools,sys,os
from pathlib import Path
root=Path(__file__).resolve().parents[2]
a=argparse.ArgumentParser();a.add_argument('--ref',default='b8490657298b0174f9fd9cfd6817f9141a334520');a.add_argument('--out',type=Path,required=True);args=a.parse_args();out=args.out.resolve();out.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
with tempfile.TemporaryDirectory(prefix='pk-r7-ten-year-retry-') as tmp:
 snap=Path(tmp)
 with subprocess.Popen(['git','archive',args.ref,'praisekoobee-github-pages'],cwd=root,stdout=subprocess.PIPE) as src:
  subprocess.run(['tar','-xf','-','-C',str(snap)],stdin=src.stdout,check=True);src.stdout.close();assert src.wait()==0
 rw=snap/'praisekoobee-github-pages/reliabilityworks'
 fixture=snap/'rw-ten-year-active.json'
 with (out/'rw-ten-year-retry.txt').open('wb') as log:
  p=subprocess.run(['node',str(rw/'tests/review-multiyear.mjs'),'10',str(fixture),'--active'],cwd=rw,stdout=log,stderr=subprocess.STDOUT,timeout=1000)
 assert p.returncode==0 and fixture.is_file(),(out/'rw-ten-year-retry.txt').read_text()
 print('Ten active management years PASS; starting original native IndexedDB restore',flush=True)
 s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(snap/'praisekoobee-github-pages')));threading.Thread(target=s.serve_forever,daemon=True).start()
 with (out/'rw-long-continuity-retry.txt').open('wb') as log:
  p=subprocess.run([sys.executable,str(rw/'tests/continuity_browser.py'),f'http://127.0.0.1:{s.server_port}/reliabilityworks/',str(root.parent/'browser-bin/chromium'),str(fixture)],cwd=rw,stdout=log,stderr=subprocess.STDOUT,timeout=360)
 assert p.returncode==0,(out/'rw-long-continuity-retry.txt').read_text()
 print('Original native 10-year IndexedDB restore PASS',flush=True)
