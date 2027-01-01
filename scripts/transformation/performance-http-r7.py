#!/usr/bin/env python3
"""Production HTTP document/resource timings only (no live chat requests)."""
from pathlib import Path
import csv,sys,subprocess,datetime,concurrent.futures
ROOT=Path(__file__).resolve().parents[2]
stage=sys.argv[1] if len(sys.argv)>1 else 'production-r6'
routes=['/','/learning-hub/','/simulators/','/search/?q=OEE','/lean-games/statistical-engineering-lab/','/reliabilityworks/','/nav.js','/search/search-index.json.gz','/img/praise-koobee-portrait-3.jpg']
def measure(case):
 path,rep=case
 r=subprocess.run(['curl','--compressed','-sS','-L','-o','/dev/null','--max-time','25','-w','%{http_code}\t%{http_version}\t%{size_download}\t%{time_starttransfer}\t%{time_total}\t%{content_type}','https://praisekoobee.com'+path],capture_output=True,text=True)
 fields=r.stdout.split('\t')
 if r.returncode or len(fields)!=6: return [stage,path,rep,datetime.datetime.now(datetime.timezone.utc).isoformat(),'error','','','','',r.stderr.strip()]
 return [stage,path,rep,datetime.datetime.now(datetime.timezone.utc).isoformat(),*fields]
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as ex:rows=list(ex.map(measure,[(p,i) for p in routes for i in range(1,4)]))
out=ROOT/'docs/transformation-20261231'/f'performance-http-{stage}.csv'
with out.open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['stage','path','sample','utc','http_status','http_version','download_bytes','TTFB_seconds','total_seconds','content_type']);w.writerows(rows)
assert all(r[4]=='200' for r in rows),rows
print('PASS',len(rows),'production HTTP GET timing samples')
