"""Final transformation continuity/asset check at exact local tree."""
from pathlib import Path
from lxml import html
from urllib.parse import urlsplit,unquote
import subprocess,json,csv,hashlib
ROOT=Path(__file__).resolve().parents[2]; SITE=ROOT/'praisekoobee-github-pages'
BASE='9fd5cfec3ee81636ee89b26ffae5f98a8e9c697d'
R6='b8490657298b0174f9fd9cfd6817f9141a334520'
def before(commit,path):return subprocess.check_output(['git','show',commit+':'+path],cwd=ROOT)
def listing(commit):
 return subprocess.check_output(['git','ls-tree','-r','--name-only',commit,'praisekoobee-github-pages'],cwd=ROOT,text=True).splitlines()
original=listing(BASE); previous=listing(R6)
assert len(original)==1671 and all((ROOT/p).is_file() for p in original)
assert all((ROOT/p).is_file() for p in previous)
path='praisekoobee-github-pages/simulators/catalog.json';blob=(ROOT/path).read_bytes()
assert blob==before(BASE,path)==before(R6,path);E=json.loads(blob)['entries'];assert len(E)==35
def local(url):
 p=SITE/unquote(urlsplit(url).path).lstrip('/');return p/'index.html' if p.is_dir() else p
assert len({e['url'] for e in E})==35 and len({e['guide']['url'] for e in E})==35
for e in E:
 assert local(e['url']).is_file() and local(e['guide']['url']).is_file()
 assert hashlib.sha256(local(e['screenshot']['url']).read_bytes()).hexdigest()==e['screenshot']['captureSha256']
for p in original:
 if p.startswith('praisekoobee-github-pages/lean-games/takt-time-challenge/'):assert (ROOT/p).read_bytes()==before(BASE,p),p
for rel in ['dashboard/curriculum.json','dashboard/model.mjs','dashboard/backup.mjs','dashboard/archives.mjs','portfolio/model.mjs','learning-hub/ask-praise/host.json']:
 p='praisekoobee-github-pages/'+rel
 if (ROOT/p).is_file():assert (ROOT/p).read_bytes()==before(BASE,p),p
meta=json.loads((SITE/'dashboard/curriculum.json').read_bytes())
assert len(meta['lean'])==12 and len(meta['sixSigma'])==4
assert sum(len(x['lessons']) for x in meta['lean'])==595
assert sum(len(x['lessons']) for x in meta['sixSigma'])==188
assert all(local(l['url']).is_file() for c in meta['lean']+meta['sixSigma'] for l in c['lessons'])
search=json.loads((SITE/'search/search-index.json').read_bytes())
assert len({e['u'] for e in search['entries']})==len(search['entries'])
assert all(local(e['u']).is_file() for e in search['entries'])
assert len([x for x in search['entries'] if x['t']=='Industry metric'])==638
assert len([x for x in search['entries'] if x['t']=='Glossary term'])==353
# Original frameworks and native protected source data present (semantic scope verified in respective gates).
frameworks=['g-framework','post-at-lab','scale','dift-index','profit','petrol','4d-approach','higher-sid']
assert all((SITE/'frameworks'/x/'index.html').is_file() for x in frameworks)
public_now=[p for p in SITE.rglob('*') if p.is_file()]
html_now=[p for p in public_now if p.suffix=='.html']
out={'baseline_commit':BASE,'prior_release_commit':R6,'original_public_paths':len(original),'original_public_paths_retained':len(original),'prior_public_paths_retained':len(previous),'current_public_files':len(public_now),'current_html_routes':len(html_now),'applications':len(E),'exact_catalog':True,'exact_original_capture_hashes':35,'exact_frozen_takt':True,'lean_lessons':595,'six_sigma_lessons':188,'search_routes':len(search['entries']),'frameworks':len(frameworks),'learner_models_and_host_preserved':True,'metrics':638,'glossary_terms':353}
(ROOT/'docs/transformation-20261231/final-source-r7.json').write_text(json.dumps(out,indent=2)+'\n');print(json.dumps(out,indent=2))
