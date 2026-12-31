#!/usr/bin/env python3
"""Verify additive Release 13 changes against the production Release 4 baseline."""
import csv,re,subprocess,functools,http.server,threading,urllib.request
from pathlib import Path
from urllib.parse import urlsplit,unquote
from lxml import html
root=Path(__file__).resolve().parents[2];site=root/'praisekoobee-github-pages'
base='720820b'
paths=[Path('frameworks/index.html'),*sorted(Path('frameworks')/x/'index.html' for x in ['g-framework','dift-index','profit','post-at-lab','petrol','higher-sid','4d-approach','scale']),Path('advisory/index.html'),Path('leadership-case-studies/index.html'),*sorted(Path('leadership-case-studies')/x/'index.html' for x in ['strategy-deployment','portfolio-management','team-development'])]
new_classes=['method-action-panel','method-overview-links','method-advisory-evidence','method-advisory-actions','method-engagement','method-case-summary','method-case-index']
def content(d):return d.xpath('//main')[0]
def txt(x):return ' '.join(x.text_content().split())
def anchors(d):return [a.get('href') for a in d.xpath('//main//a[@href]')]
rows=[]; verified_paths=set()
for rel in paths:
 oldbytes=subprocess.check_output(['git','show',f'{base}:praisekoobee-github-pages/{rel}'],cwd=root)
 old=html.fromstring(oldbytes);new=html.fromstring((site/rel).read_bytes())
 # Check fully preserved text (including formulas/illustrative cautions) and all
 # original link destinations after only dropping this release's additive nodes.
 oldtxt=txt(content(old));oldlinks=anchors(old)
 added=[];copy=html.fromstring((site/rel).read_bytes())
 for cl in new_classes:
  for node in copy.xpath('//*[contains(concat(" ",normalize-space(@class)," ")," '+cl+' ")]'):
   added.extend(node.xpath('.//a[@href]'));node.drop_tree()
 assert txt(content(copy))==oldtxt, f'method/case text changed: {rel}'
 assert anchors(copy)==oldlinks,f'original resource links changed: {rel}'
 assert old.xpath('string(//title)')==new.xpath('string(//title)'),rel
 assert [txt(x) for x in old.xpath('//main//h1')]==[txt(x) for x in new.xpath('//main//h1')],rel
 oldids=set(old.xpath('//@id'));newids=new.xpath('//@id')
 assert oldids.issubset(newids),rel
 assert len(newids)==len(set(newids)),('duplicate ID',rel,[i for i in set(newids) if newids.count(i)>1])
 # Original diagram canvas markup and scripts remain unchanged.
 assert [html.tostring(x) for x in old.xpath('//main//canvas')]==[html.tostring(x) for x in new.xpath('//main//canvas')],rel
 assert old.xpath('//script/@src')==new.xpath('//script/@src'),rel
 # Validate every newly introduced local action, including the original course
 # hash route where a free embedded simulator is explicitly launched.
 checked=0
 for cl in new_classes:
  for a in new.xpath('//*[contains(concat(" ",normalize-space(@class)," ")," '+cl+' ")]//a[@href]'):
   u=urlsplit(a.get('href'));assert not u.netloc and not u.scheme,(rel,u)
   target=site/u.path.lstrip('/') if u.path else site/rel
   if target.is_dir():target=target/'index.html'
   assert target.exists(),(rel,a.get('href'))
   verified_paths.add(u.path or '/'+str(rel).removesuffix('index.html'))
   if u.fragment:
    if u.fragment.startswith('/'):
     assert u.fragment=='/sim' and '/lean-sensei/' in a.get('href'),(rel,u.fragment)
     assert ('"sim"' in target.read_text() or "'sim'" in target.read_text() or any("'sim'" in x.read_text(errors='ignore') for x in target.parent.glob('*/*-ui.js'))),(rel,u.fragment)
    else:
     assert unquote(u.fragment) in html.fromstring(target.read_bytes()).xpath('//@id'),(rel,a.get('href'))
   checked+=1
 rows.append((str(rel),len(oldlinks),checked,'pass','pass','pass','pass'))
 print(rel,'original text/links/title/IDs/diagram/scripts preserved; new links',checked)
with (root/'docs/platform-audit/release13-preservation.csv').open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['route','original_links','new_links_checked','original_text','original_identity','original_diagrams_scripts','local_action_targets']);w.writerows(rows)

class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)))
threading.Thread(target=server.serve_forever,daemon=True).start();origin='http://127.0.0.1:'+str(server.server_port)
with (root/'docs/platform-audit/release13-destinations.csv').open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['local_destination','status'])
 for path in sorted(verified_paths):
  with urllib.request.urlopen(origin+path,timeout=15) as res:
   assert res.status==200 and res.read(),(path,res.status);w.writerow([path,res.status])
server.shutdown();server.server_close()
print('New unique local destination HTTP 200:',len(verified_paths))
