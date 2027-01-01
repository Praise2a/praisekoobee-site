#!/usr/bin/env python3
"""Add source-grounded missing social/breadcrumb metadata only; preserve frozen game."""
from pathlib import Path
import json,html as H,csv,re
from lxml import html
from PIL import Image
from urllib.parse import urlsplit,unquote
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages';DOMAIN='https://praisekoobee.com'
def route(p):return '/'+p.relative_to(SITE).as_posix().removesuffix('index.html')
def meta(d,key,kind='name'):return ' '.join(d.xpath(f'string(//meta[@{kind}="{key}"]/@content)').split())
headcrumb={
'/dashboard/':[('Home','/'),('Learning Hub','/learning-hub/'),('My Learning','/dashboard/')],
'/learning-hub/ask-praise/':[('Home','/'),('Learning Hub','/learning-hub/'),('Ask Praise','/learning-hub/ask-praise/')],
'/reliabilityworks/help.html':[('Home','/'),('Industrial Simulation Center','/simulators/'),('ReliabilityWorks','/reliabilityworks/'),('Helper and Navigation Guide','/reliabilityworks/help.html')],
'/lean-games/precision-launch/help.html':[('Home','/'),('Engineering Lab','/learning-hub/engineering-lab/'),('Precision Launch Lab','/lean-games/precision-launch/'),('Helper Guide','/lean-games/precision-launch/help.html')],
'/library/templates/standardized-work-toolkit/':[('Home','/'),('Templates and Tools','/library/templates/'),('Standardized Work Toolkit','/library/templates/standardized-work-toolkit/')],
'/library/templates/standardized-work-toolkit/help.html':[('Home','/'),('Templates and Tools','/library/templates/'),('Standardized Work Toolkit','/library/templates/standardized-work-toolkit/'),('Helper Guide','/library/templates/standardized-work-toolkit/help.html')],
'/simulators/guides/takt-time-challenge/':[('Home','/'),('Industrial Simulation Center','/simulators/'),('Simulator Help Guides','/simulators/guides/'),('Takt Time Challenge Helper Guide','/simulators/guides/takt-time-challenge/')]
}
catalog=json.loads((SITE/'simulators/catalog.json').read_text())['entries']
screen={e['screenshot']['url']:e['screenshot']['alt'] for e in catalog if e.get('screenshot')}
fallback='/img/og-share.png';screen[fallback]='Praise Koobee: operational excellence and strategy execution'
social={'/reliabilityworks/help.html':'/img/simulators/reliabilityworks.webp','/lean-games/precision-launch/help.html':'/img/simulators/precision-launch.webp','/learning-hub/ask-praise/':fallback}
rows=[]
for p in sorted(SITE.rglob('*.html')):
 r=route(p);d=html.fromstring(p.read_bytes())
 if r.startswith('/lean-games/takt-time-challenge/') or 'noindex' in meta(d,'robots').lower() or d.xpath('//meta[translate(@http-equiv,"ABCDEFGHIJKLMNOPQRSTUVWXYZ","abcdefghijklmnopqrstuvwxyz")="refresh"]'):continue
 title=' '.join(d.xpath('string(//title)').split());de=meta(d,'description')
 ogt=meta(d,'og:title','property') or title;ogd=meta(d,'og:description','property') or de
 ogimg=meta(d,'og:image','property') or DOMAIN+social.get(r,fallback)
 asset=unquote(urlsplit(ogimg).path)
 props={'og:type':'website','og:site_name':'Praise Koobee','og:url':DOMAIN+r,'og:title':ogt,'og:description':ogd,'og:image':ogimg}
 add=[]
 def put(k,v,kind):
  if not meta(d,k,kind):
   assert v,(r,k)
   add.append(f'<meta {kind}="{H.escape(k,quote=True)}" content="{H.escape(v,quote=True)}">')
   rows.append([r,k,v])
 for k,v in props.items():put(k,v,'property')
 if not meta(d,'og:image:width','property') or not meta(d,'og:image:height','property') or not meta(d,'og:image:alt','property'):
  assert asset in screen,(r,asset)
  sz=Image.open(SITE/asset.lstrip('/')).size
  for k,v in [('og:image:width',str(sz[0])),('og:image:height',str(sz[1])),('og:image:alt',screen[asset])]:put(k,v,'property')
 for k,v in [('twitter:card','summary_large_image'),('twitter:title',ogt),('twitter:description',ogd),('twitter:image',ogimg)]:put(k,v,'name')
 if r in headcrumb and not d.xpath('//script[@type="application/ld+json"]'):
  items=[]
  for i,(name,url) in enumerate(headcrumb[r],1):
   f=SITE/url.lstrip('/');f=f/'index.html' if url.endswith('/') else f;assert f.is_file(),url
   items.append({'@type':'ListItem','position':i,'name':name,'item':DOMAIN+url})
  j={'@context':'https://schema.org','@type':'BreadcrumbList','itemListElement':items}
  add.append('<script type="application/ld+json">'+json.dumps(j,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')+'</script>')
  rows.append([r,'BreadcrumbList',' → '.join(x[0] for x in headcrumb[r])])
 if add:
  s=p.read_text()
  m=re.search(r'</head\s*>',s,re.I);assert m,r
  p.write_text(s[:m.start()]+'\n<!-- R7 verified social and breadcrumb metadata -->\n'+'\n'.join(add)+'\n'+s[m.start():])
with (ROOT/'docs/transformation-20261231/seo-r7-changes.csv').open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['route','added_field','source_grounded_value']);w.writerows(rows)
print('metadata additions',len(rows),'routes',len(set(r[0] for r in rows)),flush=True)
