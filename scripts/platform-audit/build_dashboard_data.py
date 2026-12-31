"""Build compact read-only dashboard metadata from verified curriculum sources.
Does not open any learner storage. The catalog remains shared at /simulators/catalog.json.
"""
import csv,json,re,subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[2]
site=root/'praisekoobee-github-pages'; audit=root/'docs/platform-audit'
courses=list(csv.DictReader((audit/'lean-sensei-course-audit.csv').open()))
lessons=list(csv.DictReader((audit/'lean-sensei-curriculum.csv').open()))
lean=[]
for c in courses:
 if not c['progress_key']:continue # legacy redirects, not new courses
 ll=[dict(id=l['lesson_id'],title=l['title'],level=int(l['level']),url=l['route']) for l in lessons if l['course']==c['course']]
 routes=c['course_routes'].split('; ')
 sim=next((x for x in routes if x.endswith('#/sim')),None)
 assert len(ll)==int(c['lessons']) and len({x['id'] for x in ll})==len(ll)
 lean.append(dict(id=c['course'],title=c['title'].rstrip('.'),key=c['progress_key'],url=c['route'],levels=int(c['existing_levels']),lessons=ll,practice=sim,related=c['proposed_related_labs_games'].split('; ')))
# Use actual SSDATA metadata, not inferred route names.
data=(site/'six-sigma-sensei/ss-data.js').read_text()
ss=json.loads(data.strip().removeprefix('window.SSDATA=').removesuffix(';'))
audit_by_id={r['lesson_id']:r for r in csv.DictReader((audit/'six-sigma-lesson-audit.csv').open())}
belts=[]
for b in ss['belts']:
 ll=[dict(id=l['id'],title=l['name'] if 'name' in l else l['title'],url=l['url'],related=[x.strip() for x in audit_by_id.get(l['id'],{}).get('proposed_contextual_links','').split(';') if x.strip().startswith('/')]) for d in b['domains'] for s in d['sections'] for l in s['lessons']]
 assert len({x['id'] for x in ll})==len(ll)
 belts.append(dict(id=b['id'],title=b['name'],url=b['url'],practice=b['url']+'practice/',project=b['url']+'project/',lessons=ll))
# Derive supported methods directly from modules (not UI count or assumptions).
code="""import {lessons} from './lean-games/statistical-engineering-lab/methods.js'; import {modules} from './lean-games/statistical-engineering-lab/modules.js'; console.log(lessons.length+modules.length)"""
method_count=int(subprocess.check_output(['node','--input-type=module','-e',code],cwd=site,text=True))
cases=(site/'lean-games/rca-lab/engine.js').read_text().split('].map(',1)[0]
rca_count=len(re.findall(r"(?m)^\['[^']+',",cases))
assert rca_count>0
out=dict(schemaVersion=1,lean=lean,sixSigma=belts,statisticsMethodCount=method_count,rcaCaseIds=['NL-'+str(101+i) for i in range(rca_count)])
assert len(lean)==12 and sum(len(b['lessons']) for b in belts)==188
p=site/'dashboard/curriculum.json';p.write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n')
print(len(lean),'Lean courses,',sum(len(c['lessons']) for c in lean),'lessons,',len(belts),'Six Sigma belts,',sum(len(b['lessons']) for b in belts),'lessons,',method_count,'statistical methods,',rca_count,'RCA cases:',p.stat().st_size,'bytes')
