#!/usr/bin/env python3
"""Source-only review flags, not automatic semantic rewrites of course content."""
from pathlib import Path
from collections import defaultdict
from urllib.parse import urlparse
from lxml import html
import argparse,csv,xml.etree.ElementTree as ET
root=Path(__file__).resolve().parents[2];site=root/'praisekoobee-github-pages';out=root/'docs/platform-audit';arg=argparse.ArgumentParser();arg.add_argument('--stage',default='current');stage=arg.parse_args().stage
titles=defaultdict(list);rows=[];flags=[]
def simple(x):return ' '.join(x.split())
for p in sorted(site.rglob('*.html')):
 d=html.fromstring(p.read_bytes());r='/'+p.relative_to(site).as_posix().removesuffix('index.html');title=simple(d.xpath('string(//title)'));titles[title].append(r)
 robots=d.xpath('string(//meta[@name="robots"]/@content)');main=d.xpath('//main|//*[@role="main"]');jump=0
 if main:
  previous=None
  for h in main[0].xpath('.//h1|.//h2|.//h3|.//h4|.//h5|.//h6'):
   level=int(h.tag[1]);label=simple(h.text_content())[:120]
   if previous is not None and level>previous+1:
    jump+=1;flags.append([r,'heading-level jump (review context)',f'H{previous} to H{level}',label])
   previous=level
 og=d.xpath('string(//meta[@property="og:image"]/@content)');og_missing=False
 if og:
  u=urlparse(og)
  if not u.netloc or u.netloc=='praisekoobee.com':
   f=site/u.path.lstrip('/');og_missing=not f.is_file()
   if og_missing:flags.append([r,'missing OG image file','',og])
 rows.append([r,d.get('lang') or '',title,'noindex' in robots,len(d.xpath('//h1')),jump,len(d.xpath('//img')),len(d.xpath('//img[not(@alt)]')),og_missing])
for t,rr in titles.items():
 if len(rr)>1:
  for r in rr:flags.append([r,'duplicate page title (review policy)','',t])
for name,head,data in [(f'heading-{stage}-inventory.csv',['route','html_lang','title','noindex','h1_count','main_heading_jump_review_count','image_count','image_missing_alt','missing_og_image'],rows),(f'heading-{stage}-review.csv',['route','finding','heading_transition','evidence'],flags)]:
 with (out/name).open('w',newline='') as f:
  w=csv.writer(f,lineterminator='\n');w.writerow(head);w.writerows(data)
print('All pages',len(rows),'no language',sum(not r[1] for r in rows),'heading jump review cues',sum(r[5] for r in rows),'missing OG image file',sum(r[8] for r in rows),'duplicate-title pages',sum(len(rr) for rr in titles.values() if len(rr)>1))
