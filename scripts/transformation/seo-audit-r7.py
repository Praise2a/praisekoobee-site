#!/usr/bin/env python3
"""Comprehensive R7 SEO and static/source-backed link inventory. Does not rewrite pages."""
from pathlib import Path
from collections import Counter,defaultdict
import csv,json,re,html as H,subprocess,hashlib,sys
from urllib.parse import urlsplit,urljoin,unquote
from xml.etree import ElementTree as ET
from lxml import html
from PIL import Image
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages';DOMAIN='https://praisekoobee.com';OUT=ROOT/'docs/transformation-20261231'
FROZEN='/lean-games/takt-time-challenge/'
def route(p):return '/'+p.relative_to(SITE).as_posix().removesuffix('index.html')
def clean(s):return ' '.join(s.split())
def meta(d,k,kind='name'):return clean(d.xpath(f'string(//meta[@{kind}="{k}"]/@content)'))
def readj(p):return json.loads((SITE/p).read_text())
def jsobj(p,prefix):return json.loads((SITE/p).read_text().strip().removeprefix(prefix).rstrip(';'))
pages={route(p):html.fromstring(p.read_bytes()) for p in sorted(SITE.rglob('*.html'))}
ids={r:set(d.xpath('//*[@id]/@id'))|set(d.xpath('//a[@name]/@name')) for r,d in pages.items()}
sitemap=[x.text for x in ET.parse(SITE/'sitemap.xml').findall('{*}url/{*}loc')]
sitemaps=set(sitemap)
summary=Counter();rows=[];headflags=[];dups=[];broken=[];titles=defaultdict(list);descs=defaultdict(list);pmeta={};imgmemo={};schema_types=Counter()
def status(d,r):
 if d.xpath('//meta[translate(@http-equiv,"ABCDEFGHIJKLMNOPQRSTUVWXYZ","abcdefghijklmnopqrstuvwxyz")="refresh"]'):return 'redirect'
 if 'noindex' in meta(d,'robots').lower():return 'noindex'
 return 'frozen-indexable' if r.startswith(FROZEN) else 'indexable'
def resolve(raw,r):
 try:u=urlsplit(urljoin(DOMAIN+r,raw))
 except ValueError:return None
 if u.scheme not in ('http','https') or u.netloc not in ('praisekoobee.com','www.praisekoobee.com'):return None
 p=SITE/unquote(u.path).lstrip('/')
 if p.is_dir():p=p/'index.html'
 if not p.resolve().is_relative_to(SITE.resolve()):return None
 return p,u
for r,d in pages.items():
 policy=status(d,r);idx=policy in ('frozen-indexable','indexable')
 summary['pages']+=1;summary[policy]+=1
 t=clean(d.xpath('string(//title)'));de=meta(d,'description');can=clean(d.xpath('string(//link[@rel="canonical"]/@href)'))
 h1=d.xpath('//h1');imgs=d.xpath('//img');missing_alt=sum(im.get('alt') is None for im in imgs);empty_alt=sum(not clean(im.get('alt','')) for im in imgs)
 scripts=d.xpath('//script[@type="application/ld+json"]');types=[];bad_schema=0;bad_crumb=0
 for script in scripts:
  try:j=json.loads(script.text or '')
  except (ValueError,TypeError):bad_schema+=1;continue
  if not isinstance(j,dict):continue
  typ=j.get('@type','@graph');types.append(str(typ));schema_types[str(typ)]+=1
  stack=[j]
  while stack:
   obj=stack.pop()
   if not isinstance(obj,dict):continue
   if obj.get('@type')=='BreadcrumbList':
    its=obj.get('itemListElement',[])
    if [x.get('position') for x in its]!=list(range(1,len(its)+1)):bad_crumb+=1
    for x in its:
     u=x.get('item');u=u.get('@id') if isinstance(u,dict) else u
     if isinstance(u,str):
      res=resolve(u,r)
      if res and not res[0].is_file():bad_crumb+=1;broken.append((r,'structured breadcrumb',u,'missing local path'))
   stack.extend(v for v in obj.values() if isinstance(v,dict));stack.extend(x for v in obj.values() if isinstance(v,list) for x in v if isinstance(x,dict))
 if idx:
  titles[t].append(r);descs[de].append(r)
  for k,val in [('title',t),('description',de),('canonical',can),('OG title',meta(d,'og:title','property')),('OG description',meta(d,'og:description','property')),('OG image',meta(d,'og:image','property')),('OG URL',meta(d,'og:url','property')),('OG type',meta(d,'og:type','property')),('Twitter card',meta(d,'twitter:card')),('Twitter title',meta(d,'twitter:title')),('Twitter description',meta(d,'twitter:description')),('Twitter image',meta(d,'twitter:image')),('structured data',scripts),('H1',h1)]:
   if not val:summary['indexable_missing_'+k]+=1
  if len(h1)!=1:summary['indexable_not_one_H1']+=1
  if can!=DOMAIN+r:summary['indexable_bad_canonical']+=1
  if meta(d,'og:url','property')!=DOMAIN+r:summary['indexable_bad_og_url']+=1
  if DOMAIN+r not in sitemaps:summary['indexable_missing_sitemap']+=1
  summary['public_images']+=len(imgs);summary['public_images_missing_alt']+=missing_alt;summary['public_images_empty_alt']+=empty_alt
  og=meta(d,'og:image','property');iw=meta(d,'og:image:width','property');ih=meta(d,'og:image:height','property')
  if og:
   res=resolve(og,r)
   if res:
    if res[0] not in imgmemo:
     try:imgmemo[res[0]]=Image.open(res[0]).size
     except:imgmemo[res[0]]=None
    sz=imgmemo[res[0]]
    if not sz:summary['indexable_bad_social_image']+=1
    elif (iw and ih) and (str(sz[0]),str(sz[1]))!=(iw,ih):summary['indexable_bad_social_dimensions']+=1
   else:summary['indexable_external_social_image']+=1
  for k in ['og:image:width','og:image:height','og:image:alt','og:site_name','og:locale']:
   if not meta(d,k,'property'):summary['indexable_missing_'+k]+=1
  # Sequence flags are contextual review, not automatically semantic defects.
  last=1
  for h in d.xpath('//main//*[self::h1 or self::h2 or self::h3 or self::h4 or self::h5 or self::h6]'):
   n=int(h.tag[1])
   if n>last+1:headflags.append((r,last,n,clean(h.text_content())))
   last=n
  for k,v in Counter(d.xpath('//*[@id]/@id')).items():
   if v>1:dups.append((r,k,v))
 summary['invalid_jsonld']+=bad_schema;summary['bad_breadcrumb_items']+=bad_crumb
 rows.append([r,policy,t,de,len(de),can,len(h1),len(imgs),missing_alt,empty_alt,meta(d,'og:title','property'),meta(d,'og:description','property'),meta(d,'og:image','property'),meta(d,'og:image:alt','property'),';'.join(types),bad_schema,bad_crumb,DOMAIN+r in sitemaps])
summary['duplicate_indexable_title_groups']=sum(len(v)>1 for v in titles.values())
summary['duplicate_indexable_description_groups']=sum(len(v)>1 for v in descs.values())
summary['sitemap_urls']=len(sitemap);summary['sitemap_duplicates']=len(sitemap)-len(sitemaps)
summary['sitemap_extra_unindexable_or_absent']=sum((u.removeprefix(DOMAIN) not in pages or status(pages[u.removeprefix(DOMAIN)],u.removeprefix(DOMAIN)) not in ('frozen-indexable','indexable')) for u in sitemaps)
summary['robots_sitemap_declared']=int('Sitemap: '+DOMAIN+'/sitemap.xml' in (SITE/'robots.txt').read_text())
summary['heading_sequence_review_flags']=len(headflags);summary['duplicate_id_groups']=len(dups)
summary['distinct_social_image_files']=len(imgmemo)
# Source-backed registered dynamic routes. Cross-check native Lean source and dashboard manifest.
cur=readj('dashboard/curriculum.json')
lean={c['url']:{str(l['id']) for l in c['lessons']} for c in cur['lean']}
if '--reuse-native-evidence' in sys.argv:
 native_source=json.loads((OUT/'seo-r7-native-lean-evidence.json').read_text())
 for path,digest in native_source['native_js_sha256'].items():
  assert hashlib.sha256((SITE/path).read_bytes()).hexdigest()==digest,path
else:
 native_source=json.loads(subprocess.check_output(['node',str(ROOT/'scripts/search-source-data.cjs'),str(SITE)],cwd=ROOT))

native_lean={'/lean-sensei/'+c['slug']+'/':{str(l['id']) for level in c['levels'] for l in level['lessons']} for c in native_source['courses']}
for c in cur['lean']:
 native=native_lean[c['url']]
 if native!=lean[c['url']]:broken.append((c['url'],'native curriculum mismatch',str(sorted(lean[c['url']]-native)),str(sorted(native-lean[c['url']]))))
cat=readj('simulators/catalog.json')['entries'];sims={urlsplit(e['url']).path for e in cat if e['url'].endswith('#/sim')}
km=jsobj('library/industry-metrics/km/km-data.js','window.KM=')
kpis={m['id'] for m in km['k']}
ld,_=json.JSONDecoder().raw_decode((SITE/'library/glossary/ld/ld-index.js').read_text().split('Object.assign(',1)[1])
terms={x['id'] for x in ld['c']}|set(ld['redir'])
ss=jsobj('six-sigma-sensei/ss-data.js','window.SSDATA=')
lessons={l['url']:l for b in ss['belts'] for d in b['domains'] for s in d['sections'] for l in s['lessons']}
summary['native_lean_lessons']=sum(len(v) for v in native_lean.values())
summary['native_six_sigma_lessons']=len(lessons);summary['native_kpi_ids']=len(kpis);summary['native_glossary_ids_and_aliases']=len(terms);summary['embedded_simulator_routes']=len(sims)
routes_seen=defaultdict(set);ext=set();counts=Counter();all_targets=set()
def check(origin,raw,kind,base=None):
 if not raw or raw.startswith(('mailto:','tel:','javascript:','data:','blob:')) or raw=='#':
  counts['intentional_non_http_or_empty']+=1;return
 res=resolve(raw,base or origin)
 if not res:
  ext.add(raw);counts['external_occurrences']+=1;return
 p,u=res
 counts['local_occurrences']+=1
 target=route(p) if p.suffix=='.html' else '/'+p.relative_to(SITE).as_posix()
 if u.fragment:target+='#'+unquote(u.fragment)
 all_targets.add(target)
 if not p.is_file():
  broken.append((origin,kind,raw,'missing local path'));counts['missing_local_path']+=1;return
 if not u.fragment or p.suffix!='.html':
  counts['valid_path']+=1;return
 t=route(p);f=unquote(u.fragment)
 if f in ids.get(t,set()):
  counts['static_fragment']+=1;return
 ok=False;why=''
 if t in lean and f.startswith('/lesson/'):
  k=f.split('/')[-1];ok=k in lean[t] and k in native_lean[t];why='Lean native content and curriculum'
 elif t in lean and (f=='/' or f in ('/capstone','/appendix') or re.fullmatch(r'/(?:level|assess)/[0-9]+',f)):
  levels={int(x['level']) for c in native_source['courses'] if '/lean-sensei/'+c['slug']+'/'==t for x in c['levels']};ok=(f=='/' or f in ('/capstone','/appendix') or int(f.split('/')[-1]) in levels);why='native Lean home/level/assessment route'
 elif t in sims and f=='/sim':
  ok=True;why='catalogued native simulator route'
 elif t=='/library/industry-metrics/' and f.startswith('/kpi/'):
  ok=f.split('/')[-1] in kpis;why='native metric index'
 elif t=='/library/industry-metrics/' and f.startswith('/connections/'):
  ok=f.split('/')[-1] in kpis;why='native KPI connection graph route'
 elif t=='/library/industry-metrics/' and f.startswith('/industry/'):
  ok=f.split('/')[-1] in {x[0] for x in km['ind']};why='native industry route'
 elif t=='/library/industry-metrics/' and f.startswith('/compare/'):
  ok=f.split('/')[-1] in {x['id'] for x in km['comps']};why='native comparison route'
 elif t=='/library/industry-metrics/' and f.startswith('/lib/'):
  parts=f.strip('/').split('/');libs={x[0]:x for x in km['libs']};lv=libs.get(parts[1])
  if lv:
   ok=len(parts)==2 or (len(parts)==3 and (parts[2] in {a[0] for a in lv[3]} or parts[2]=='scenarios' or (parts[1]=='cm' and parts[2]=='ocm'))) or (len(parts)==4 and parts[2]=='dash' and any(x['id']==parts[3] for x in km['dash']))
  why='native specialist library/dashboard route'
 elif t=='/library/industry-metrics/' and f in ('/','/steel','/compare','/connections','/az','/about'):
  ok=True;why='native metrics router root/view'
 elif t=='/library/glossary/' and f in ('/','/systems'):
  ok=True;why='native glossary list/systems route'
 elif t=='/library/glossary/' and f.startswith('/term/'):
  ok=f.split('/')[-1] in terms;why='native glossary index/alias'
 elif t=='/library/templates/standardized-work-toolkit/' and f in ('capacity','chart','combination','instruction'):
  ok=True;why='native toolkit route() and forms'
 elif t in lessons and f in ('learn','example','try','check'):
  ok=bool(pages[t].xpath(f'//*[@data-step="{f}"][@role="tabpanel"]'));why='Six Sigma native lesson panel route'
 if ok:
  counts['dynamic_fragment']+=1;routes_seen[(t+'#'+f,why)].add(origin)
 else:
  counts['unresolved_fragment']+=1;broken.append((origin,kind,raw,'unresolved fragment '+t+'#'+f))
# Every static link and media/SVG local href; srcset is parsed separately.
for r,d in pages.items():
 for v in d.xpath('//a[@href]/@href | //area[@href]/@href | //img[@src]/@src | //script[@src]/@src | //link[@href and (@rel="stylesheet" or @rel="icon" or @rel="preload" or @rel="apple-touch-icon")]/@href | //iframe[@src]/@src | //source[@src]/@src | //video[@src]/@src | //audio[@src]/@src | //video[@poster]/@poster'):
  check(r,v,'static HTML')
 for v in d.xpath('//*[@srcset]/@srcset'):
  for item in v.split(','):
   u=item.strip().split()[0] if item.strip() else ''
   if u and not u.startswith('data:'):check(r,u,'static srcset')
summary.update({'static_'+k:v for k,v in counts.items()})
counts.clear()
# Exact enumerated dynamic data, not guessed JS route templates or external API endpoints.
sources=['search/search-index.json','simulators/catalog.json','dashboard/curriculum.json','library/resource-links-data.json','six-sigma-sensei/ss-lesson-practice.json']
def walk(x):
 if isinstance(x,str) and (x.startswith('/') or x.startswith('https://praisekoobee.com/')):yield x
 elif isinstance(x,list):
  for v in x:yield from walk(v)
 elif isinstance(x,dict):
  for v in x.values():yield from walk(v)
for name in sources:
 data=readj(name)
 for raw in walk(data):check('/'+name,raw,'enumerated data')
 if name=='six-sigma-sensei/ss-lesson-practice.json':
  for l in data['lessons'].values():
   for obj in [*l.get('datasets',[]),*l.get('worksheets',[])]:
    check('/'+name,'/six-sigma-sensei/'+obj['file'],'practice download')
# Explicit source URL literals in shipped application JS/MJS (exclude test source).
known_roots={x.name for x in SITE.iterdir()}
literal=re.compile(r"(?P<q>['\"])(?P<u>/(?:[a-zA-Z0-9][a-zA-Z0-9_-]*/)+(?:[a-zA-Z0-9_.%/?#=&-]*))(?P=q)")
for file in SITE.rglob('*'):
 if not file.is_file() or file.suffix not in ('.js','.mjs') or 'tests' in file.parts or file.stat().st_size>20_000_000:continue
 for u in set(m['u'] for m in literal.finditer(file.read_text(errors='ignore'))):
  if urlsplit(u).path.lstrip('/').split('/')[0] in known_roots:
   check('/'+file.relative_to(SITE).as_posix(),u,'shipped JS explicit site path')
# Lean practice resource map: every resource URL and referenced lesson/resource relation resolves.
lp=json.loads((SITE/'lean-sensei/shared/practice-links-data.js').read_text().split('window.PKLeanPracticeData=',1)[1].strip().rstrip(';'))
for raw in walk(lp):check('/lean-sensei/shared/practice-links-data.js',raw,'Lean practice map')
for slug,c in lp['courses'].items():
 for lid,item in c['lessons'].items():
  if lid not in native_lean['/lean-sensei/'+slug+'/']:broken.append((slug,'Lean practice lesson',lid,'not in native lesson IDs'))
  for key in item.get('links',[]):
   if key not in lp['resources']:broken.append((slug,'Lean practice resource',key,'not in resource map'))
 for key in c.get('overview',[]):
  if key not in lp['resources']:broken.append((slug,'Lean overview resource',key,'not in resource map'))
# Every source lesson URL; catalog source and dashboard source independently checked above.
for l in lessons.values():check('/six-sigma-sensei/ss-data.js',l['url'],'native lesson source')
# All native resource routes are generated from IDs even if a specific resource is not statically linked.
for id in kpis:check('/library/industry-metrics/km/km-data.js','/library/industry-metrics/#/kpi/'+id,'native metric route')
for id in terms:check('/library/glossary/ld/ld-index.js','/library/glossary/#/term/'+id,'native glossary route')
# Enumerated generated router destinations, including metric views beyond exact linked IDs.
for id in kpis:check('/library/industry-metrics/km/km-data.js','/library/industry-metrics/#/connections/'+id,'native KPI connections')
for k in km['ind']:check('/library/industry-metrics/km/km-data.js','/library/industry-metrics/#/industry/'+k[0],'native industry route')
for k in km['comps']:check('/library/industry-metrics/km/km-data.js','/library/industry-metrics/#/compare/'+k['id'],'native comparison route')
for L in km['libs']:
 lib=L[0];check('/library/industry-metrics/km/km-data.js','/library/industry-metrics/#/lib/'+lib,'native specialist library')
 for area in L[3]:check('/library/industry-metrics/km/km-data.js','/library/industry-metrics/#/lib/'+lib+'/'+area[0],'native specialist area')
 for d in km['dash']:
  if any(x==lib or x.startswith(lib+'.') for x in d['lib']):check('/library/industry-metrics/km/km-data.js','/library/industry-metrics/#/lib/'+lib+'/dash/'+d['id'],'native specialist dashboard')
 if any(any(x==lib or x.startswith(lib+'.') for x in sc['lib']) for sc in km['scen']):check('/library/industry-metrics/km/km-data.js','/library/industry-metrics/#/lib/'+lib+'/scenarios','native specialist scenarios')
for f in ('/','/steel','/compare','/connections','/az','/about','/lib/cm/ocm'):check('/library/industry-metrics/km/km.js','/library/industry-metrics/#'+f,'native metrics view')
for f in ('/','/systems'):check('/library/glossary/ld/ld.js','/library/glossary/#'+f,'native glossary view')
for c in native_source['courses']:
 for level in c['levels']:
  for f in ('/level/','/assess/'):check('/lean-sensei/'+c['slug']+'/','/lean-sensei/'+c['slug']+'/#'+f+str(level['level']),'native learning route')
summary.update({'data_'+k:v for k,v in counts.items()})
summary['distinct_local_targets']=len(all_targets);summary['distinct_external_urls_not_fetched']=len(ext);summary['distinct_source_verified_dynamic_fragments']=len(routes_seen);summary['unresolved_issue_rows']=len(broken)
summary['schema_types']=dict(schema_types)
def write(name,head,data):
 with (OUT/name).open('w',newline='') as f:
  w=csv.writer(f,lineterminator='\n');w.writerow(head);w.writerows(data)
write('seo-r7-inventory.csv',['route','policy','title','description','description_chars','canonical','static_h1','images','missing_alt','empty_alt','og_title','og_desc','og_image','og_alt','structured_types','invalid_jsonld','bad_breadcrumb','in_sitemap'],rows)
write('seo-r7-links-issues.csv',['origin','kind','href','problem'],broken)
write('seo-r7-dynamic-fragments.csv',['target','verified_native_source','origin_count','example_origin'],[(t,why,len(o),sorted(o)[0]) for (t,why),o in sorted(routes_seen.items())])
write('seo-r7-heading-review.csv',['route','preceding_level','next_level','heading'],headflags)
write('seo-r7-duplicate-ids.csv',['route','id','occurrences'],dups)
write('seo-r7-external-unverified.csv',['external_url'],[(x,) for x in sorted(ext)])
(OUT/'seo-r7-summary.json').write_text(json.dumps(dict(summary),indent=2,sort_keys=True)+'\n')
print(json.dumps(dict(summary),sort_keys=True),flush=True)
if broken:print('Issues',broken[:30],flush=True)
