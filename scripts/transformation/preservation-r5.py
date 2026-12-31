"""Phase 8/9 source preservation checks (verified Release 4 snapshot)."""
from pathlib import Path
from lxml import html
import subprocess,json,hashlib
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages';BASE='7c454560e8e90b01aae1e754f8ae29036c6ce229'
def prior(p):
 return subprocess.check_output(['git','show',BASE+':praisekoobee-github-pages/'+p],cwd=ROOT)
paths=subprocess.check_output(['git','ls-tree','-r','--name-only',BASE,'praisekoobee-github-pages'],cwd=ROOT,text=True).splitlines()
assert all((ROOT/p).is_file() for p in paths)
E=json.loads(prior('simulators/catalog.json'))['entries'];assert len(E)==35
assert prior('simulators/catalog.json')==(SITE/'simulators/catalog.json').read_bytes()
responsive_css={
 'lean-sensei/line-balancing/lb/lb.css',
 'lean-sensei/oee-ooe-and-teep/ls/ls.css',
}
responsive_html={
 'lean-sensei/line-balancing/index.html':b'lb/lb.css',
 'lean-sensei/oee-ooe-and-teep/index.html':b'ls/ls.css',
}
def preserved(rel):
 old=prior(rel);current=(SITE/rel).read_bytes()
 if rel in responsive_css:return current.startswith(old) and b'@media (max-width:640px)' in current[len(old):]
 if rel in responsive_html:
  path=responsive_html[rel];return current==old.replace(b'href="'+path+b'"',b'href="'+path+b'?v=r5-responsive"',1)
 return current==old
for e in E:
 s=e['screenshot'];p=SITE/s['url'].lstrip('/');assert hashlib.sha256(p.read_bytes()).hexdigest()==s['captureSha256']
 for u in [e['url'].split('#')[0],e['guide']['url']]:
  p=SITE/u.lstrip('/');p=p/'index.html' if p.is_dir() else p;assert p.is_file(),u
 # Embedded course engine and course entry files cannot be changed in R5
 if e['type']=='Embedded simulator':
  rel=e['url'].split('#')[0].lstrip('/')+'index.html';assert preserved(rel),rel
for path in paths:
 rel=path.removeprefix('praisekoobee-github-pages/')
 if rel.startswith('lean-games/takt-time-challenge/') or rel.startswith(('dashboard/','portfolio/','six-sigma-sensei/','lean-sensei/','frameworks/')):
  assert preserved(rel),rel
# Every original catalog card remains in static markup, with the exact launch/guide routes
d=html.fromstring((SITE/'simulators/index.html').read_bytes())
for e in E:
 cards=d.xpath('//*[@data-sim-id=$id]',id=e['id']);assert len(cards)==1,(e['id'],len(cards))
 assert e['url'] in cards[0].xpath('.//a/@href'),e['id']
 assert e['guide']['url'] in cards[0].xpath('.//a/@href'),e['id']
print('PASS',len(paths),'existing public paths, exact original 35-entry catalog, 35 screenshots, 70 app/guide routes; all protected Takt, course, dashboard, portfolio and framework sources unchanged except two verified scoped CSS fixes plus exact cache-reference substitutions. All 35 static center launch and help links preserved.')
