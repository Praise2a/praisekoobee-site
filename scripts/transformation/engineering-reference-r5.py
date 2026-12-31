#!/usr/bin/env python3
"""Unmodified native numerical regression suites, kept separate from presentation QA."""
import subprocess,csv,concurrent.futures
from pathlib import Path
root=Path(__file__).resolve().parents[2];site=root/'praisekoobee-github-pages/lean-games'
tests=[('statistical-engineering-lab','tests/numeric_audit.py'),('msa-lab','tests/qa.mjs'),('spc-lab','tests/studio.mjs'),('inference-lab','tests/verify.cjs'),('doe-lab','tests/builder.mjs'),('supply-chain-lab','quality.test.mjs'),('oee-lab','quality.test.mjs')]
def run(x):
 a,b=x;p=site/a/b;cmd=['python' if p.suffix=='.py' else 'node',str(p)]
 try:
  r=subprocess.run(cmd,cwd=p.parent,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,timeout=180)
  return a,b,r.returncode,r.stdout[-1000:].strip()
 except subprocess.TimeoutExpired:return a,b,124,'Timeout'
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool: rows=list(pool.map(run,tests))
with (root/'docs/transformation-20261231/engineering-reference-r5.csv').open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['lab','suite','exit','evidence']);w.writerows(rows)
for r in rows:print(r[0],r[2],r[-1][-200:],flush=True)
assert all(r[2]==0 for r in rows)
