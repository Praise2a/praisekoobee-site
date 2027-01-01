"""Production byte comparison: all published HTML, all changed public files,
original catalog/capture assets and downloadable resource template files."""
from pathlib import Path
from urllib.parse import quote
import argparse,csv,hashlib,json,subprocess,concurrent.futures
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages'
a=argparse.ArgumentParser();a.add_argument('--base-ref',default='b8490657298b0174f9fd9cfd6817f9141a334520');a.add_argument('--tag',default='release7-verified');a.add_argument('--workers',type=int,default=8);args=a.parse_args()
changed={p.removeprefix('praisekoobee-github-pages/') for p in subprocess.check_output(['git','diff','--name-only',args.base_ref,'HEAD','--','praisekoobee-github-pages'],cwd=ROOT,text=True).splitlines()}
html={p.relative_to(SITE).as_posix() for p in SITE.rglob('*.html')}
E=json.loads((SITE/'simulators/catalog.json').read_text())['entries']
captures={e['screenshot']['url'].lstrip('/') for e in E}
keyassets={'simulators/catalog.json','search/search-index.json','search/search-index.json.gz','sitemap.xml','robots.txt','dashboard/curriculum.json','learning-hub/ask-praise/host.json'}
downloads={p.relative_to(SITE).as_posix() for p in (SITE/'library/templates').rglob('*') if p.is_file() and p.suffix.lower() in {'.pdf','.xlsx','.xls','.docx','.pptx','.csv','.zip'}}
paths=sorted(changed|html|captures|keyassets|downloads)
def check(p):
 f=SITE/p
 route=p[:-10] if p.endswith('index.html') else p
 url='https://praisekoobee.com/'+quote(route,safe='/')+'?v='+args.tag
 r=subprocess.run(['curl','-fsSL','--retry','1','--retry-delay','1','--max-time','45',url],capture_output=True)
 h=hashlib.sha256(f.read_bytes()).hexdigest();remote=hashlib.sha256(r.stdout).hexdigest() if r.returncode==0 else ''
 return [p,url,p in changed,p in html,p in captures,p in downloads,h,remote,r.returncode,'PASS' if h==remote else 'FAIL']
rows=[]
with concurrent.futures.ThreadPoolExecutor(args.workers) as ex:
 fut={ex.submit(check,p):p for p in paths}
 for future in concurrent.futures.as_completed(fut):
  row=future.result();rows.append(row)
  if len(rows)%50==0:print(f'Production checked {len(rows)}/{len(paths)}',flush=True)
  if row[-1]=='FAIL':print('Mismatch or fetch error:',row[0],row[-2],flush=True)
out=ROOT/'docs/transformation-20261231/final-production-bytes-r7.csv'
with out.open('w') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['public_path','url','changed','html','capture','download','repo_sha256','production_sha256','curl_exit','result']);w.writerows(sorted(rows))
result={'checked':len(rows),'passed':sum(x[-1]=='PASS' for x in rows),'failed':[x[0] for x in rows if x[-1]!='PASS'],'changed_public':len(changed),'html':len(html),'capture':len(captures),'download':len(downloads),'key_assets':len(keyassets)}
(ROOT/'docs/transformation-20261231/final-production-summary-r7.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result),flush=True)
raise SystemExit(bool(result['failed']))
