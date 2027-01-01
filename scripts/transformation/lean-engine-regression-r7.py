"""R7 repeated exact-ref pure native Lean game engine suites."""
from pathlib import Path
import argparse,concurrent.futures,subprocess,csv,json,time
root=Path(__file__).resolve().parents[2];a=argparse.ArgumentParser();a.add_argument('--site',type=Path,default=root/'praisekoobee-github-pages');args=a.parse_args();site=args.site
E=[x for x in json.loads((site/'simulators/catalog.json').read_text())['entries'] if x['type']=='Lean Game']
jobs=[]
for e in E:
 d=site/e['url'].strip('/');jobs.extend(sorted((d/'tests').glob('*.test.*')))
jobs.append(site/'lean-games/lean-factory-floor/tests/engine.cjs')
assert len(jobs)==12,len(jobs)
def check(p):
 t=time.monotonic();r=subprocess.run(['node',str(p)],cwd=p.parent.parent,capture_output=True,text=True,timeout=240)
 return [str(p.relative_to(site)),r.returncode,round(time.monotonic()-t,2),(r.stdout+r.stderr)[-1500:]]
with concurrent.futures.ThreadPoolExecutor(3) as ex:rows=list(ex.map(check,jobs))
with (root/'docs/transformation-20261231/lean-engine-regression-r7.csv').open('w') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['test','exit','elapsed seconds','evidence']);w.writerows(rows)
print('R7 exact native Lean game engine tests:',[(r[0],r[1]) for r in rows]);assert all(r[1]==0 for r in rows)
