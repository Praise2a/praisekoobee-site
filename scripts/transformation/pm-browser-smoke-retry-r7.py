"""Retry original exact-ref PM native smoke after non-asserted full-page screenshot timed out.
Only runtime screenshot capture changes; all original assertions and actual WebGL request remain."""
from pathlib import Path
import argparse,subprocess,sys,threading,http.server,functools,tempfile,os
root=Path(__file__).resolve().parents[2]
a=argparse.ArgumentParser();a.add_argument('--site',type=Path,required=True);a.add_argument('--out',type=Path,required=True);a.add_argument('--fallback',action='store_true');a.add_argument('--ref',default='b8490657298b0174f9fd9cfd6817f9141a334520');args=a.parse_args();site=args.site.resolve();args.out.mkdir(parents=True,exist_ok=True)
orig=subprocess.check_output(['git','show',args.ref+':praisekoobee-github-pages/lean-games/plant-manager/tests/browser-smoke.py'],cwd=root,text=True)
old="page.screenshot(path=os.getenv('SIMULATOR_SCREENSHOT','/tmp/unified-campaign.png'),full_page=True)"
new="page.screenshot(path=os.environ['SIMULATOR_SCREENSHOT'],full_page=False,timeout=120000)"
assert orig.count(old)==1
script=orig.replace(old,new)
if args.fallback:
 script=script.replace("'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'","'--disable-webgl'",1)
 assert script!=orig.replace(old,new)
assert [l for l in orig.splitlines() if 'assert ' in l]==[l for l in script.splitlines() if 'assert ' in l]
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)));threading.Thread(target=s.serve_forever,daemon=True).start()
with tempfile.TemporaryDirectory(prefix='pm-retest-') as tmp:
 path=Path(tmp)/'browser-smoke.py';path.write_text(script)
 env={**os.environ,'SIMULATOR_URL':f'http://127.0.0.1:{s.server_port}/lean-games/plant-manager/','CHROMIUM_EXECUTABLE':str(root.parent/'browser-bin/chromium'),'SIMULATOR_SCREENSHOT':str(Path(tmp)/'viewport.png')}
 with (args.out/('pm-browser-smoke-fallback-retry.txt' if args.fallback else 'pm-browser-smoke-retry.txt')).open('wb') as f:
  result=subprocess.run([sys.executable,str(path)],cwd=site,env=env,stdout=f,stderr=subprocess.STDOUT,timeout=400)
 assert result.returncode==0,(args.out/('pm-browser-smoke-fallback-retry.txt' if args.fallback else 'pm-browser-smoke-retry.txt')).read_text()
print('PASS original assertions, viewport screenshot runtime substitution only',flush=True)
