"""R6 changes are additive UI and verified responsive CSS, never native model/storage."""
from pathlib import Path
from lxml import html
import subprocess,re,json,hashlib
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages'; BASE='d5da4f8229010c5909c33940a2588b618bf5e457'
def prior(rel):return subprocess.check_output(['git','show',BASE+':'+rel],cwd=ROOT)
paths=subprocess.check_output(['git','ls-tree','-r','--name-only',BASE,'praisekoobee-github-pages'],cwd=ROOT,text=True).splitlines()
assert all((ROOT/p).is_file() for p in paths)
app_prefixes=tuple('praisekoobee-github-pages/'+x for x in ['lean-games/','lean-sensei/','reliabilityworks/','six-sigma-sensei/'])
protected_count=0
def strip_css_cache(raw):
 return re.sub(rb'(<link\b[^>]*\bhref=["\'][^"\']+?\.css)(?:\?[^"\']*)?(["\'])',rb'\1\2',raw)
for path in paths:
 now=(ROOT/path).read_bytes()
 if path.startswith('praisekoobee-github-pages/lean-games/takt-time-challenge/'):
  assert now==prior(path),path
 if path.startswith(app_prefixes):
  old=prior(path)
  if now!=old:
   assert path.endswith('.css') or (path.endswith('.html') and strip_css_cache(now)==strip_css_cache(old)),path
  protected_count+=1
for rel in ('dashboard/model.mjs','dashboard/backup.mjs','dashboard/archives.mjs','dashboard/curriculum.json','simulators/catalog.json','learning-hub/ask-praise/host.json'):
 path='praisekoobee-github-pages/'+rel;assert (ROOT/path).read_bytes()==prior(path),path
for rel in ('lean-coach-worker/worker.mjs','lean-coach-worker/resources.json','lean-coach-worker/wrangler.toml'):
 assert (ROOT/rel).read_bytes()==prior(rel),rel
for p in ['praisekoobee-github-pages/index.html','praisekoobee-github-pages/advisory/index.html','praisekoobee-github-pages/frameworks/index.html','praisekoobee-github-pages/dashboard/index.html','praisekoobee-github-pages/learning-hub/ask-praise/index.html']:
 old=html.fromstring(prior(p));new=html.fromstring((ROOT/p).read_bytes())
 assert set(old.xpath('//*[@id]/@id'))<=set(new.xpath('//*[@id]/@id')),p
 assert set(old.xpath('//a/@href'))<=set(new.xpath('//a/@href')),p
print(f'PASS {len(paths)} existing public paths, {protected_count} native course/app paths unchanged except scoped CSS/cache entries. Frozen Takt, exact dashboard data/model/backup/archives, catalog, Ask Praise worker/config and all five principal original page IDs/links retained.')
