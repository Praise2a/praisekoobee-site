"""Run original Plant Manager guide assertions with updated nonfunctional locator specificity.
Scope the originally intended Help link and chapter-only nav rather than new global navigation.
"""
from pathlib import Path
import argparse,subprocess,sys,threading,http.server,functools,tempfile,os
root=Path(__file__).resolve().parents[2]
a=argparse.ArgumentParser();a.add_argument('--site',type=Path,required=True);a.add_argument('--out',type=Path,required=True);a.add_argument('--ref',default='b8490657298b0174f9fd9cfd6817f9141a334520');args=a.parse_args();site=args.site.resolve();args.out.mkdir(parents=True,exist_ok=True)
orig=subprocess.check_output(['git','show',args.ref+':praisekoobee-github-pages/lean-games/plant-manager/tests/help-guide-browser.py'],cwd=root,text=True)
script=orig.replace("header .guideLink","header .guideLink[href=\"help.html\"]").replace("nav a","nav.sidebar a")
assert orig!=script
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)));threading.Thread(target=s.serve_forever,daemon=True).start()
with tempfile.TemporaryDirectory(prefix='pm-guide-retest-') as tmp:
 path=Path(tmp)/'help-guide-browser.py';path.write_text(script)
 env={**os.environ,'SIMULATOR_URL':f'http://127.0.0.1:{s.server_port}/lean-games/plant-manager/','CHROMIUM_EXECUTABLE':str(root.parent/'browser-bin/chromium'),'GUIDE_PDF':str(Path(tmp)/'guide.pdf')}
 with (args.out/'pm-guide-retry.txt').open('wb') as f:
  result=subprocess.run([sys.executable,str(path)],cwd=site,env=env,stdout=f,stderr=subprocess.STDOUT,timeout=180)
 assert result.returncode==0,(args.out/'pm-guide-retry.txt').read_text()
print('PASS all original substantive guide assertions; locator specificity only',flush=True)
