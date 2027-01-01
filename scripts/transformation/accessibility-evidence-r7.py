"""Collect raw axe output, compact machine-readable run summary and latest evidence."""
from pathlib import Path
import gzip,json,csv,collections
src=Path('/tmp')
out=Path(__file__).resolve().parents[2]/'docs/transformation-20261231'
groups=['editorial','apps','guides','fixes1','recheck','course-recheck','final-targets','rw-final']
data={g:json.loads((src/f'axe-r7-{g}.json').read_text()) for g in groups}
# Initial/correction order: last relevant specimen supersedes earlier one.
latest={}
for g in groups:
 for x in data[g]:
  if x.get('status')==200:latest[x['path'],x['theme'],x['width']]=(g,x)
raw=json.dumps(data,separators=(',',':'),ensure_ascii=False).encode()
(Path('/tmp')/'pk-accessibility-r7-axe-raw.json.gz').write_bytes(gzip.compress(raw,mtime=0))
with (out/'accessibility-r7-axe-summary.csv').open('w',newline='') as f:
 w=csv.writer(f);w.writerow(['run','path','theme','width','status','passed_rules','violation_instances','violation_rules','incomplete_instances','incomplete_rules','audit_error','js_errors'])
 for g,rows in data.items():
  for x in rows:
   v=x.get('violations',[]);i=x.get('incomplete',[])
   w.writerow([g,x['path'],x['theme'],x['width'],x.get('status'),x.get('passes'),sum(len(q['nodes']) for q in v),';'.join(q['id']+':'+str(len(q['nodes'])) for q in v),sum(len(q['nodes']) for q in i),';'.join(q['id']+':'+str(len(q['nodes'])) for q in i),x.get('audit_error',''),len(x.get('errors',[]))])
counts={g:{'snapshots':len(rows),'http_200':sum(x.get('status')==200 for x in rows),'violations':sum(len(v['nodes']) for x in rows for v in x.get('violations',[])),'incomplete':sum(len(v['nodes']) for x in rows for v in x.get('incomplete',[]))} for g,rows in data.items()}
left=[dict(path=x['path'],theme=x['theme'],width=x['width'],run=g,violations=x.get('violations',[])) for g,x in latest.values() if x.get('violations')]
summary={'groups':counts,'latest_unique_valid_snapshots':len(latest),'latest_violation_instances':sum(len(v['nodes']) for g,x in latest.values() for v in x.get('violations',[])),'latest_incomplete_node_instances':sum(len(v['nodes']) for g,x in latest.values() for v in x.get('incomplete',[])),'latest_incomplete_rule_counts':dict(collections.Counter(v['id'] for g,x in latest.values() for v in x.get('incomplete',[]) for n in v['nodes'])),'remaining_confirmed_violations':left,'latest_js_errors':sum(len(x.get('errors',[])) for g,x in latest.values())}
(out/'accessibility-r7-axe-final.json').write_text(json.dumps(summary,indent=2))
print(json.dumps(summary,indent=2))
