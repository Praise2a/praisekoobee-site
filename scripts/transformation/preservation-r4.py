"""Verify Release 4 is additive to the verified Release 3 site."""
from pathlib import Path
from lxml import html
import subprocess, json, gzip
ROOT=Path(__file__).resolve().parents[2]; PUBLIC=ROOT/'praisekoobee-github-pages'
BASE='84df7e9367ce279867fa22011f66d18aef310375'
def prior(path):
    return subprocess.check_output(['git','show',BASE+':praisekoobee-github-pages/'+path],cwd=ROOT)
paths=subprocess.check_output(['git','ls-tree','-r','--name-only',BASE,'praisekoobee-github-pages'],cwd=ROOT,text=True).splitlines()
assert all((ROOT/p).is_file() for p in paths)
allowed={'nav.js','hub-search.js','search/index.html','search/search-index.json','search/search-index.json.gz','learning-hub/index.html','learning-hub/pathways.css','learning-hub/pathways.js','lean-sensei/index.html','six-sigma-sensei/index.html'}
changed=subprocess.check_output(['git','diff','--name-only',BASE,'--','praisekoobee-github-pages'],cwd=ROOT,text=True).splitlines()
for p in changed:
    rel=p.removeprefix('praisekoobee-github-pages/')
    assert rel in allowed or rel.startswith('learning-hub/articles/'),rel
assert prior('simulators/catalog.json')==(PUBLIC/'simulators/catalog.json').read_bytes()
assert len(json.loads(prior('simulators/catalog.json'))['entries'])==35
old=html.fromstring(prior('learning-hub/index.html'));new=html.fromstring((PUBLIC/'learning-hub/index.html').read_bytes())
roles=old.xpath('//*[contains(concat(" ",normalize-space(@class)," ")," path-card ")]')
assert len(roles)==11 and len(old.xpath('//*[contains(concat(" ",normalize-space(@class)," ")," path-sequence ")]/li'))==57
for x in roles:
    y=new.get_element_by_id(x.get('id'))
    assert html.tostring(x,with_tail=False)==html.tostring(y,with_tail=False),x.get('id')
assert json.loads(old.get_element_by_id('hx-data').text)==json.loads(new.get_element_by_id('hx-data').text)
for p in ['learning-hub/index.html','learning-hub/articles/index.html','lean-sensei/index.html','six-sigma-sensei/index.html']:
    old=html.fromstring(prior(p));new=html.fromstring((PUBLIC/p).read_bytes())
    assert set(old.xpath('//*[@id]/@id'))<=set(new.xpath('//*[@id]/@id')),p
    assert set(old.xpath('//main//a/@href'))<=set(new.xpath('//main//a/@href')),p
a={x['u']:x for x in json.loads(prior('search/search-index.json'))['entries']}
b={x['u']:x for x in json.loads((PUBLIC/'search/search-index.json').read_bytes())['entries']}
assert len(a)==1945 and len(b)==1962 and set(a)<=set(b)
assert [k for k in a if a[k]!=b[k]]==['/learning-hub/articles/']
assert b['/learning-hub/articles/']['n']=='Insights & Knowledge Library'
assert b['/learning-hub/articles/']['t']==a['/learning-hub/articles/']['t']
assert gzip.decompress((PUBLIC/'search/search-index.json.gz').read_bytes())==(PUBLIC/'search/search-index.json').read_bytes()
print(f'PASS: {len(paths)} original public paths, {len(roles)} identical role-path cards and 57 steps, all 35 catalog entries, 1,944 exact search records, one refreshed directory record, 17 additions. All application, curriculum, assessment, certificate, simulator, storage and framework sources unchanged.')
