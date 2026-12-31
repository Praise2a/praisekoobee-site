#!/usr/bin/env python3
"""Release 16 repeatable static audit and narrowly scoped metadata repair.

Audit any merged site; --fix changes only metadata and sitemap, never route,
educational body, simulator calculation, or progress. Noindex/redirect pages
and the frozen Takt Time Challenge stay untouched.
"""
from pathlib import Path
from collections import Counter
import argparse,csv,html as H,json,re,urllib.parse,xml.etree.ElementTree as ET
from lxml import html
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages';DOMAIN='https://praisekoobee.com'
OUT=ROOT/'docs/platform-audit';FROZEN='/lean-games/takt-time-challenge/'
GUIDES={
'/lean-games/supply-chain-lab/help.html':'Helper guide for the Supply Chain & Inventory Optimization Lab: manage demand, material receipts, mill capacity, service and inventory costs.',
'/lean-games/spc-lab/help.html':'Helper guide for the SPC & Process Capability Lab: practice time-ordered charts, capability, inspection and coach-guided interventions.',
'/lean-games/smed-changeover/help.html':'Learn the SMED Changeover simulation: compare internal and external setup tasks, reduce die-change time and preserve protective steps.',
'/lean-games/reliability-lab/help.html':'Helper guide for the Reliability Engineering Lab: fit lifetime data, compare maintenance policies, reliability tests, warranty and FMEA risk.',
'/lean-games/poka-yoke/help.html':'Helper guide for Poka-Yoke: distinguish prevention and detection, mistake-proofing methods, warnings and controls in the manufacturing exercise.',
'/lean-games/one-piece-flow/help.html':'Compare batch and one-piece flow in the simulator: interpret shared-clock results, lead time, work in process, changeovers and quality.',
'/lean-games/oee-lab/help.html':'Helper guide for the Production Effectiveness Lab: inspect modeled stations, replay production and evaluate OEE, OOE, TEEP and losses.',
'/lean-games/msa-lab/help.html':'Helper guide for the Measurement System Analysis Lab: evaluate simulated gauge results, appraiser variation and suitability for decisions.',
'/lean-games/monte-carlo-lab/help.html':'Helper guide for the Monte Carlo Simulation & Risk Lab: select industrial cases, distributions, dependence, limits and mitigation alternatives.',
'/lean-games/jidoka-andon/help.html':'Learn Jidoka at the Andon through the modeled juice line: recognize abnormal conditions, communicate them and define a response.',
'/lean-games/heijunka-production-leveling/help.html':'Helper guide for the Heijunka challenge: level product mix and quantity over a simulated week, comparing inventory, setups and equipment load.'
}
def route(p):return '/'+p.relative_to(SITE).as_posix().removesuffix('index.html')
def clean(s):return ' '.join(s.split())
def token(s):return H.escape(s,quote=True)
def doc(p):return html.fromstring(p.read_bytes())
def m(d,key,kind='name'):return clean(d.xpath(f'string(//meta[@{kind}="{key}"]/@content)'))
def canonical(d):return clean(d.xpath('string(//link[@rel="canonical"]/@href)'))
def redirected(d):return bool(d.xpath('//meta[translate(@http-equiv,"ABCDEFGHIJKLMNOPQRSTUVWXYZ","abcdefghijklmnopqrstuvwxyz")="refresh"]'))
def local(u,base='/'):
 try:v=urllib.parse.urlsplit(urllib.parse.urljoin(DOMAIN+base,u))
 except ValueError:return None
 if v.scheme not in ('http','https') or v.netloc!='praisekoobee.com':return None
 p=SITE/urllib.parse.unquote(v.path).lstrip('/')
 if p.is_dir():p=p/'index.html'
 if not p.resolve().is_relative_to(SITE.resolve()):return None
 return p
def local_exists(u,base='/'):
 p=local(u,base);return p is None or p.is_file()
def schema_scripts(d):
 for s in d.xpath('//script[@type="application/ld+json"]'):
  try:yield json.loads(s.text or '')
  except (json.JSONDecodeError,TypeError):yield None
def bad_crumbs(d,r):
 bad=[]
 for j in schema_scripts(d):
  if isinstance(j,dict) and j.get('@type')=='BreadcrumbList':
   for item in j.get('itemListElement',[]):
    url=item.get('item')
    if isinstance(url,dict):url=url.get('@id')
    if isinstance(url,str) and not local_exists(url,r):bad.append(url)
 return bad
def list_sitemap():
 xml=ET.parse(SITE/'sitemap.xml');return [x.text for x in xml.findall('{*}url/{*}loc')]
def catalog():
 p=SITE/'simulators/catalog.json'
 source=json.loads(p.read_text())['entries'] if p.is_file() else []
 return {x['url']:x for x in source if '#' not in x['url']}
def audit(stage):
 files=sorted(SITE.rglob('*.html'));sitemap=list_sitemap();rows=[];links=[];summary=Counter()
 for p in files:
  r=route(p);d=doc(p);red=redirected(d);noindex='noindex' in m(d,'robots').lower();frozen=r.startswith(FROZEN)
  status='redirect (noindex)' if red else 'intentional noindex' if noindex else 'frozen' if frozen else 'indexable'
  title=clean(d.xpath('string(//title)'));desc=m(d,'description');canon=canonical(d);h1=d.xpath('//h1')
  schemas=list(schema_scripts(d));bad=bad_crumbs(d,r);alt=d.xpath('//img[not(@alt)]');empty_alt=d.xpath('//img[@alt=""]')
  bad_urls=[]
  for u in set(d.xpath('//a[@href]/@href | //img[@src]/@src | //script[@src]/@src | //link[@href and (@rel="stylesheet" or @rel="icon")]/@href | //iframe[@src]/@src')):
   if u.startswith(('#','mailto:','tel:','javascript:','data:')):continue
   if not local_exists(u,r):bad_urls.append(u);links.append([r,'missing local link or asset',u])
  for url in bad:links.append([r,'broken structured breadcrumb',url])
  count=Counter({'pages':1,'redirects':int(red),'noindex':int(noindex),'frozen':int(frozen),'images':len(d.xpath('//img')),'missing_image_alt':len(alt),'empty_alt':len(empty_alt),'missing_title':int(not title),'missing_description_all':int(not desc),'missing_canonical_all':int(not canon),'missing_og_title_all':int(not m(d,'og:title','property')),'missing_h1_all':int(not h1),'multiple_h1':int(len(h1)>1),'broken_schema_links':len(bad),'pages_broken_schema':int(bool(bad)),'invalid_jsonld':sum(j is None for j in schemas),'missing_local_link_asset':len(bad_urls)})
  if not (red or noindex):
   count.update({'indexable':1,'public_missing_description':int(not desc),'public_missing_canonical':int(not canon),'public_missing_og_title':int(not m(d,'og:title','property')),'public_missing_sitemap':int(DOMAIN+r not in sitemap),'public_missing_h1':int(not h1)})
  summary.update(count)
  types=';'.join(str(j.get('@type','@graph')) if isinstance(j,dict) else 'invalid' if j is None else 'array' for j in schemas)
  rows.append([r,status,title,len(desc),canon,len(h1),len(alt),len(empty_alt),m(d,'og:title','property'),m(d,'og:image','property'),types,len(bad),len(bad_urls),DOMAIN+r in sitemap])
 summary['sitemap_urls']=len(sitemap);summary['sitemap_duplicates']=len(sitemap)-len(set(sitemap));summary['sitemap_missing_file']=sum(not local_exists(x) for x in sitemap)
 summary['robots_sitemap_declared']=int('Sitemap: '+DOMAIN+'/sitemap.xml' in (SITE/'robots.txt').read_text())
 OUT.mkdir(parents=True,exist_ok=True)
 for name,headers,data in ((f'seo-{stage}-inventory.csv',['route','policy','title','description_chars','canonical','static_h1','missing_alt','empty_alt','og_title','og_image','structured_types','broken_breadcrumbs','missing_local_links','sitemap'],rows),(f'seo-{stage}-findings.csv',['route','finding','target'],links)):
  with (OUT/name).open('w',newline='') as f:
   wr=csv.writer(f,lineterminator='\n');wr.writerow(headers);wr.writerows(data)
 (OUT/f'seo-{stage}-summary.json').write_text(json.dumps(dict(summary),indent=2,sort_keys=True)+'\n')
 print(stage,json.dumps(dict(summary),sort_keys=True))
 return summary
def truncate(value,maxchars=165):
 value=clean(value)
 if len(value)<=maxchars:return value
 shortened=value[:maxchars-1].rsplit(' ',1)[0].rstrip(';,.:')
 return shortened+'.'
def description(r,entry):
 if r in GUIDES:return GUIDES[r]
 if entry:return truncate(entry.get('description') or '')
 return ''
def add_meta(head,key,value,kind='name'):
 return head+f'\n<meta {kind}="{token(key)}" content="{token(value)}">'
def jsonld(j):
 return '\n<script type="application/ld+json" data-pk="seo-quality">'+json.dumps(j,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')+'</script>'
def crumbs_for(r,d):
 rows=[('Home','/')]
 if r.startswith('/lean-games/'):
  parent_route=r.removesuffix('help.html') if r.endswith('/help.html') else r
  e=catalog().get(parent_route,{})
  rows += [('Learning Hub','/learning-hub/'),('Engineering Lab','/learning-hub/engineering-lab/') if e.get('type')=='Engineering Lab' else ('Lean Games','/lean-games/')]
  if r.endswith('/help.html'):
   parent=r.removesuffix('help.html')
   e=catalog().get(parent)
   if e:rows.append((e['title'],parent))
 elif r.startswith('/learning-hub/'):
  rows += [('Learning Hub','/learning-hub/')]
  if r.endswith('engineering-lab/help.html'):rows.append(('Engineering Lab','/learning-hub/engineering-lab/'))
 elif r=='/reliabilityworks/':rows += [('Learning Hub','/learning-hub/'),('Engineering Lab','/learning-hub/engineering-lab/')]
 title=clean(d.xpath('string(//h1)')) or clean(d.xpath('string(//title)'))
 rows.append((title,r));unique=[]
 for name,path in rows:
  if path not in [x[1] for x in unique] and local_exists(path):unique.append((name,path))
 return {'@context':'https://schema.org','@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':i+1,'name':name,'item':DOMAIN+path} for i,(name,path) in enumerate(unique)]}
def fix():
 entries=catalog();guide_entries={x.get('guide',{}).get('url'):x for x in entries.values() if x.get('guide') and x['guide'].get('kind')=='page'}
 changed=[];totals=Counter()
 candidates=sorted(SITE.rglob('*.html'))
 for p in candidates:
  r=route(p);d=doc(p)
  if r.startswith(FROZEN) or redirected(d) or 'noindex' in m(d,'robots').lower():continue
  s=p.read_text();split=re.search(r'</head\s*>',s,re.I)
  # One legacy application omits optional HTML head/body end tags; its
  # existing nav marker is the verified boundary before visible markup.
  if not split:split=re.search(r'<!-- pk-nav:start -->',s)
  if not split:continue
  head=s[:split.start()];old=head;tail=s[split.start():]
  title=clean(d.xpath('string(//title)'));desc=m(d,'description');entry=entries.get(r)
  # Preserve all existing titles and descriptions. Missing descriptions come
  # only from a verified source-grounded catalog or reviewed guide map.
  if not desc:
   desc=description(r,entry)
   if desc:head=add_meta(head,'description',desc);totals['description_added']+=1
  if not canonical(d):head+='\n<link rel="canonical" href="'+token(DOMAIN+r)+'">';totals['canonical_added']+=1
  if not m(d,'robots'):head=add_meta(head,'robots','index, follow')
  img=(entry or guide_entries.get(r) or {}).get('screenshot') or {}
  img_url=img.get('url') or '/img/og-share.png'
  img_alt=img.get('alt') or 'Praise Koobee: operational excellence and strategy execution'
  dimensions=('840','525') if img.get('url') else ('1200','630')
  if not local_exists(img_url):img_url='/img/og-share.png';img_alt='Praise Koobee: operational excellence and strategy execution';dimensions=('1200','630')
  og_title=m(d,'og:title','property')
  if not og_title and title:totals['og_title_added']+=1
  for key,value in [('og:type','website'),('og:site_name','Praise Koobee'),('og:url',DOMAIN+r),('og:title',title),('og:description',desc),('og:image',DOMAIN+img_url),('og:image:width',dimensions[0]),('og:image:height',dimensions[1]),('og:image:alt',img_alt)]:
   # Avoid adding inconsistent dimensions to an existing image whose bounds
   # were not verified as the chosen asset.
   if key.startswith('og:image:') and m(d,'og:image','property') and m(d,'og:image','property')!=DOMAIN+img_url:continue
   if value and not m(d,key,'property'):head=add_meta(head,key,value,'property')
  for key,value in [('twitter:card','summary_large_image'),('twitter:title',title),('twitter:description',desc),('twitter:image',DOMAIN+img_url)]:
   if value and not m(d,key):head=add_meta(head,key,value)
  # Existing generated breadcrumb paths to intermediate directories lacking
  # index.html fail HTTP. Remove only those nonexistent items, renumber.
  def repair(match):
   raw=match.group(2)
   try:j=json.loads(raw)
   except ValueError:return match.group()
   if not isinstance(j,dict) or j.get('@type')!='BreadcrumbList':return match.group()
   items=j.get('itemListElement',[]);kept=[]
   for item in items:
    u=item.get('item');u=u.get('@id') if isinstance(u,dict) else u
    if isinstance(u,str) and not local_exists(u,r):totals['bad_breadcrumb_removed']+=1;continue
    kept.append(item)
   if len(kept)==len(items):return match.group()
   for i,item in enumerate(kept,1):item['position']=i
   j['itemListElement']=kept
   multiline='\n' in raw.strip()
   leading=raw[:len(raw)-len(raw.lstrip())];trailing=raw[len(raw.rstrip()):]
   serialized=json.dumps(j,ensure_ascii=False,indent=1) if multiline else json.dumps(j,ensure_ascii=False,separators=(',',':'))
   return match.group(1)+leading+serialized.replace('</','<\\/')+trailing+match.group(3)
  head=re.sub(r'(<script\b[^>]*type=["\']application/ld\+json["\'][^>]*>)(.*?)(</script\s*>)',repair,head,flags=re.S|re.I)
  schemas=[j for j in schema_scripts(d) if isinstance(j,dict)]
  types={str(j.get('@type')) for j in schemas}
  is_simulator=bool(entry and entry.get('type') in ('Engineering Lab','Lean Game'))
  if (is_simulator or r.endswith('help.html')) and 'BreadcrumbList' not in types:
   head+=jsonld(crumbs_for(r,d));totals['breadcrumb_added']+=1
  if is_simulator and 'LearningResource' not in types and 'SoftwareApplication' not in types:
   head+=jsonld({'@context':'https://schema.org','@type':'LearningResource','name':entry['title'],'description':desc or truncate(entry['description']),'url':DOMAIN+r,'learningResourceType':'Interactive simulation','educationalUse':'Practice','inLanguage':'en-CA','isAccessibleForFree':True})
   totals['learning_resource_added']+=1
  # Actual four released Six Sigma belt landing pages, no invented credential.
  if re.fullmatch(r'/six-sigma-sensei/(yellow|green|black|master-black)-belt/',r) and 'Course' not in types:
   head+=jsonld({'@context':'https://schema.org','@type':'Course','name':clean(d.xpath('string(//h1)')) or title,'description':desc,'url':DOMAIN+r,'provider':{'@type':'Person','name':'Praise Koobee','url':DOMAIN+'/about/'},'inLanguage':'en-CA','isAccessibleForFree':True})
   totals['course_added']+=1
  if head!=old:
   p.write_text(head+tail);changed.append(r)
 # Preserve existing lastmod values and append only verified missing indexable
 # publications. No invented last-modified date; no redirects/private pages.
 sitemap_path=SITE/'sitemap.xml';sitemap=sitemap_path.read_text();listed=set(list_sitemap());new=[]
 for p in candidates:
  r=route(p);d=doc(p)
  if r.startswith(FROZEN) or redirected(d) or 'noindex' in m(d,'robots').lower() or DOMAIN+r in listed:continue
  new.append(f'  <url><loc>{token(DOMAIN+r)}</loc><priority>0.7</priority></url>')
 if new:sitemap_path.write_text(sitemap.replace('</urlset>','\n'.join(new)+'\n</urlset>',1))
 totals['sitemap_added']=len(new);totals['metadata_pages_changed']=len(changed)
 print('fix',json.dumps(dict(totals),sort_keys=True))
 (OUT/'seo-fix-log.json').write_text(json.dumps({'counts':dict(totals),'metadata_routes':changed},indent=2)+'\n')
def main():
 p=argparse.ArgumentParser();p.add_argument('--stage',default='current');p.add_argument('--fix',action='store_true');a=p.parse_args()
 if a.fix:fix()
 audit(a.stage)
if __name__=='__main__':main()
