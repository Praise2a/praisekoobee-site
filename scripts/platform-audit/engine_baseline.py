#!/usr/bin/env python3
import csv,subprocess,time,concurrent.futures
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]; OUT=ROOT/'docs/platform-audit'
paths=sorted((ROOT/'praisekoobee-github-pages/reliabilityworks/tests').glob('*.mjs'))+sorted(ROOT.glob('*-src/tests/*.test.js'))+sorted(ROOT.glob('*-src/tests/*.test.cjs'))+[ROOT/'reliabilityworks-server/test.mjs']
def run(p):
 st=time.monotonic()
 try:
  cmd=['node',str(p)];
  if 'sim3d-src' in str(p):cmd.append(str(ROOT/'praisekoobee-github-pages'))
  if 'glossary-src' in str(p):
   import os
   cmd=['node','--require',os.environ['PW_PRELOAD'],str(p),os.environ['SITE_BASE']]
  a=subprocess.run(cmd,cwd=p.parent.parent,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,timeout=200)
  return [str(p.relative_to(ROOT)),a.returncode,round(time.monotonic()-st,2),a.stdout[-1400:]]
 except subprocess.TimeoutExpired:return [str(p.relative_to(ROOT)),124,round(time.monotonic()-st,2),'Timed out']
with (OUT/'engine-tests.csv').open('w',newline='',encoding='utf-8') as f:
 w=csv.writer(f,lineterminator="\n");w.writerow(['test','exit','seconds','evidence'])
 with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
  for row in pool.map(run,paths):w.writerow(row);f.flush();print(row[0],row[1],flush=True)
