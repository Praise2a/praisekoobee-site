"""Supply the original portable browser test's required synthetic campaign fixture."""
from pathlib import Path
import argparse,subprocess,sys,threading,http.server,functools,tempfile,os
root=Path(__file__).resolve().parents[2]
a=argparse.ArgumentParser();a.add_argument('--site',type=Path,required=True);a.add_argument('--out',type=Path,required=True);a.add_argument('--ref',default='b8490657298b0174f9fd9cfd6817f9141a334520');args=a.parse_args();site=args.site.resolve();args.out.mkdir(parents=True,exist_ok=True)
pm=site/'lean-games/plant-manager'
orig=subprocess.check_output(['git','show',args.ref+':praisekoobee-github-pages/lean-games/plant-manager/tests/portable-browser.py'],cwd=root,text=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)));threading.Thread(target=s.serve_forever,daemon=True).start()
with tempfile.TemporaryDirectory(prefix='pm-portable-retest-') as tmp:
 path=Path(tmp)/'portable-browser.py';path.write_text(orig)
 fixture=Path(tmp)/'synthetic-campaign.json'
 subprocess.run(['node',str(pm/'tests/archive-fixture.mjs'),str(fixture),'short'],cwd=pm,check=True)
 env={**os.environ,'SIMULATOR_URL':f'http://127.0.0.1:{s.server_port}/lean-games/plant-manager/','CHROMIUM_EXECUTABLE':str(root.parent/'browser-bin/chromium'),'PORTABLE_FIXTURE':str(fixture)}
 with (args.out/'pm-portable-retry.txt').open('wb') as f:
  result=subprocess.run([sys.executable,str(path)],cwd=site,env=env,stdout=f,stderr=subprocess.STDOUT,timeout=300)
 assert result.returncode==0,(args.out/'pm-portable-retry.txt').read_text()
print('PASS unchanged portable restore browser test with its required synthetic fixture',flush=True)
