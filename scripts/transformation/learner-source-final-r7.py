"""Compare frozen R7 learner content and native logic with exact R6 source.
Only explicitly enumerated accessibility/head metadata/cache changes are normalized."""
from pathlib import Path
from lxml import html
import json,hashlib,os
root=Path(__file__).resolve().parents[2]
a=Path(os.environ['R6_EXACT_SITE']);b=Path(os.environ.get('R7_SITE',str(root/'praisekoobee-github-pages')))
live=root/'praisekoobee-github-pages'
out={};hashes={}
old_svg='aria-labelledby="t"'
new_svg='aria-label="\' + esc(title + (desc && desc !== title ? \'. \' + desc : \'\')) + \'"'
orig_vsm='role="img" aria-label="\' + esc(m.name)'
new_vsm='role="\' + (o.interactive ? \'group\' : \'img\') + \'" aria-label="\' + esc(m.name)'
for scope in ('lean-sensei','six-sigma-sensei','library','portfolio','dashboard'):
 records=[];other=[];total=exact=0
 for f in sorted((a/scope).rglob('*')):
  if not f.is_file():continue
  rel=f.relative_to(a);g=b/rel;assert g.exists(),rel
  total+=1;hashes[str(rel)]=hashlib.sha256(g.read_bytes()).hexdigest();assert (live/rel).read_bytes()==g.read_bytes(),rel
  if f.read_bytes()==g.read_bytes():exact+=1;continue
  if f.suffix.lower() not in ('.html','.htm'):
   path=str(rel);old=f.read_text();new=g.read_text()
   if f.suffix=='.css' and new.startswith(old):
    assert 'R7:' in new[len(old):],path
    records.append({'file':path,'change':'appended scoped accessibility CSS','original_rules_exact':True})
   elif path.endswith(('/ls-viz.js','/jd-viz.js')):
    assert new==old.replace(old_svg,new_svg,1),path
    records.append({'file':path,'change':'existing SVG title/description exposed as accessible name only','original_logic_exact':True})
   elif path.endswith('value-stream-mapping/ls/vm-viz.js'):
    assert new==old.replace(orig_vsm,new_vsm,1),path
    records.append({'file':path,'change':'interactive SVG role only','original_logic_exact':True})
   elif path.endswith('line-balancing/lb/lb-sim.js'):
    assert new==old.replace("role: v.errors.length || v.warnings.length ? 'alert' : 'status'","'aria-live': v.errors.length || v.warnings.length ? 'assertive' : 'polite'",1),path
    records.append({'file':path,'change':'validation accessibility live announcement only','original_logic_exact':True})
   elif path.endswith('standard-work/ls/sw-3dui.js'):
    assert new==old.replace('<div class="sw-f3-chart" aria-label=','<div class="sw-f3-chart" role="group" aria-label=',1).replace("root.querySelector('[role=group]').hidden = true;",'root.querySelector(\'[role=group][aria-label="Camera"]\').hidden = true;',1).replace('<div class="jd-tablewrap"><table class="jd-table"><caption>Cell results','<div class="jd-tablewrap" role="region" tabindex="0" aria-label="Cell results table; scroll horizontally if needed"><table class="jd-table"><caption>Cell results',1),path
    records.append({'file':path,'change':'named chart group, precise Camera hide selector on WebGL fallback, and named keyboard-focusable result table scroll region','original_simulation_scoring_logic_exact':True})
   elif path.endswith('total-productive-maintenance/ls/tp-simui.js'):
    assert new==old.replace("class: 'tc-flat', role: 'img', 'aria-label'","class: 'tc-flat', role: 'img', tabindex: '0', 'aria-label'",1),path
    records.append({'file':path,'change':'schematic keyboard focus only','original_logic_exact':True})
   else:other.append(path)
   continue
  x=html.fromstring(f.read_bytes());y=html.fromstring(g.read_bytes());path=str(rel)
  if path=='six-sigma-sensei/green-belt/index.html':
   e=y.xpath('//*[@id="dom-iii"]')[0];assert e.get('data-lesson')=='green.iii-a.map-release';del e.attrib['id']
  if path=='portfolio/index.html':
   for sel in ('//*[@class="pf-stats"]','//*[@class="pf-toolbar"]','//*[@id="pf-list"]'):
    e=y.xpath(sel)[0];assert e.get('role')=='group';del e.attrib['role']
  known={'ls/ls-viz.js','jd/jd-viz.js','lb/lb-sim.js','ls/vm-viz.js','ls/sw-3dui.js','ls/tp-simui.js'}
  for e in y.xpath('//body//script[@src]'):
   src=e.get('src')
   if src.endswith('?v=accessibility-r7') and src.split('?')[0] in known:e.set('src',src.split('?')[0])
  same=html.tostring(x.xpath('//body')[0],with_tail=False)==html.tostring(y.xpath('//body')[0],with_tail=False)
  records.append({'file':path,'change':'head-only/font/metadata or approved ARIA/anchor/cache','body_exact_after_approved_normalization':same})
  if not same:other.append(path)
 out[scope]={'total':total,'byte_identical':exact,'changed':len(records),'unexpected':other,'records':records}
print({k:{x:v for x,v in y.items() if x!='records'} for k,y in out.items()})
assert all(not v['unexpected'] for v in out.values()),out
# Native linked dataset app and font assets also match tested candidate exactly.
for scope in ('fonts/editorial','fonts/editorial-fonts.css','fonts/editorial-fonts-certificate.css','lean-games/spc-lab','lean-games/statistical-engineering-lab','lean-games/inference-lab','lean-games/msa-lab'):
 p=b/scope
 for f in ([p] if p.is_file() else sorted(p.rglob('*'))):
  if not f.is_file():continue
  rel=f.relative_to(b);assert (live/rel).read_bytes()==f.read_bytes(),rel;hashes[str(rel)]=hashlib.sha256(f.read_bytes()).hexdigest()
d=root/'docs/transformation-20261231';(d/'learner-final-content-preservation-r7.json').write_text(json.dumps({'base':'b8490657298b0174f9fd9cfd6817f9141a334520','scopes':out},indent=2))
(d/'learner-final-file-hashes-r7.json').write_text(json.dumps(hashes,indent=2))
print(len(hashes),'exact frozen final file hashes recorded.')
