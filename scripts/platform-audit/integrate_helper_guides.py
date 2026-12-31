#!/usr/bin/env python3
"""Narrow, repeatable guide discovery improvements; no native engine or storage edits."""
from pathlib import Path
import json,re,html
from collections import Counter
ROOT=Path(__file__).resolve().parents[2];S=ROOT/'praisekoobee-github-pages'
A=ROOT/'scripts/platform-audit';BASE='/simulators/guides/'
P=S/'simulators/catalog.json';cat=json.loads(P.read_text());entries=cat['entries'];E={e['id']:e for e in entries}
def esc(s):return html.escape(str(s),quote=True)
def edit(path,fn):
 p=S/path;old=p.read_text();new=fn(old)
 if new!=old:p.write_text(new)
def insert_once(s,anchor,html):
 if html in s:return s
 assert s.count(anchor)==1,anchor
 return s.replace(anchor,anchor+html,1)
def guideurl(i):return E[i]['guide']['url']
def mode(e):
 return e['guide'].get('native')
special={'precision-launch':'/lean-games/precision-launch/help.html','reliabilityworks':'/reliabilityworks/help.html','takt-time-challenge':BASE+'takt-time-challenge/'}
for e in entries:
 i=e['id'];old=e.get('guide')
 if i.startswith('embedded-'):url=BASE+i.removeprefix('embedded-')+'/'
 elif i in special:url=special[i]
 else:continue
 if old and old.get('kind')=='page' and old.get('url')==url:continue
 g={'kind':'page','url':url}
 if old:g['native']=old
 e['guide']=g
assert len(entries)==35 and all(e['guide']['kind']=='page' for e in entries)
P.write_text(json.dumps(cat,ensure_ascii=False,separators=(',',':'))+'\n')
# Keep historical catalog-audit immutable; the generation pipeline overlays the
# verified guide routes in this new manifest.
(A/'helper-guide-routes.json').write_text(json.dumps({e['id']:e['guide'] for e in entries},ensure_ascii=False,indent=2)+'\n')

def center(s):
 def card(m):
  text=m.group(0);i=re.search(r'data-sim-id="([^"]+)"',text).group(1);e=E[i];g=e['guide'];title=esc(e['title'])
  def action(am):
   a=am.group(0);launch=re.search(r'<a [^>]*class="btn btn-solid sim-launch"[^>]*>Launch</a>',a)
   assert launch,(i,a)
   links=launch.group()+f'<a class="sim-help-guide" href="{esc(g["url"])}" title="Helper Guide" aria-label="Helper Guide for {title}">Guide</a>'
   if e['type']=='Embedded simulator':
    course=e['url'].split('#')[0]
    links+=f'<a href="{esc(course)}" aria-label="Course dashboard and training for {title}">Course</a>'
   return '<div class="sim-actions">'+links+'</div>'
  return re.sub(r'<div class="sim-actions">.*?</div>',action,text,count=1,flags=re.S)
 s,n=re.subn(r'<article class="sim-card"[^>]*data-sim-id="[^"]+"[^>]*>.*?</article>',card,s,flags=re.S)
 assert n==35,n
 s=insert_once(s,'<p class="sim-note">Each simulation opens independently. Start at any level.</p>',f'<div class="sim-guide-entry"><a class="btn btn-ghost" href="{BASE}">All 35 Simulator Help Guides</a><span>Read the controls and worked examples before launching.</span></div>')
 return s
edit('simulators/index.html',center)
def gameindex(s):
 s=s.replace('Nine practical, printable Helper Guides','Ten practical, printable Helper Guides')
 if 'class="lg-card-wrap"' not in s:
  def wrap(m):
   raw=m.group(0);url=re.search(r'href="([^"]+)"',raw).group(1);e=next(e for e in entries if e['type']=='Lean Game' and e['url']==url)
   return f'<div class="lg-card-wrap">{raw}<a class="lg-guide-card-link" href="{guideurl(e["id"])}" aria-label="Helper Guide for {esc(e["title"])}">Helper Guide &rarr;</a></div>'
  s,n=re.subn(r'<a class="lg-card" href="/lean-games/[^"]+/">.*?</a>',wrap,s,flags=re.S)
  assert n==10,n
 s=s.replace('game-guide-links.css?v=guide3','game-guide-links.css?v=guide4')
 s=insert_once(s,'<h2 class="lf-h2">Simulators inside Lean Sensei</h2>',f'<p class="lf-p"><a href="{BASE}#course-guides">Open all 12 course simulator guides &rarr;</a></p>')
 return s
edit('lean-games/index.html',gameindex)
def guidecard(i,n,label):
 e=E[i];return f'<article class="guide-card"><p class="card-label">{n} · {esc(label)}</p><h2>{esc(e["title"])}</h2><p>{esc(e["description"])}</p><div class="guide-links"><a class="button primary" href="{esc(guideurl(i))}">Help Guide</a><a class="button" href="{esc(e["url"])}">Launch</a></div></article>'
def gameguides(s):
 s=s.replace('for nine Lean Games','for ten Lean Games').replace('Nine practical, printable Helper Guides','Ten practical, printable Helper Guides')
 if guideurl('takt-time-challenge') not in s:
  s=s.replace('</div>\n<div class="note"><strong>How to use a guide</strong>',guidecard('takt-time-challenge','10','Takt and line balancing')+'</div>\n<div class="note"><strong>How to use a guide</strong>',1)
 s=s.replace('<a href="/learning-hub/engineering-lab/help.html">Engineering Lab Help Guides</a></footer>','<a href="/learning-hub/engineering-lab/help.html">Engineering Lab Help Guides</a> · <a href="'+BASE+'">All Simulator Help Guides</a></footer>')
 return s
edit('lean-games/help.html',gameguides)
def engdir(s):
 # The current editorial directory has 11 engineering labs; the two management
 # simulators are linked separately without introducing duplicate catalog cards.
 s=s.replace('<a class="eng-guide" href="/lean-games/precision-launch/">Open Field Guide in application</a>',f'<a class="eng-guide" href="{guideurl("precision-launch")}">Open Help Guide</a>')
 anchor='<p class="lf-p" style="margin-top:28px"><a href="/lean-games/">Explore Lean Games &rarr;</a></p>'
 add=f'<p class="lf-p"><a href="{BASE}#management-guides">Management simulator guides: Plant Manager and ReliabilityWorks &rarr;</a></p>'
 return insert_once(s,anchor,add)
edit('learning-hub/engineering-lab/index.html',engdir)
def labguides(s):
 # Preserve the original 10 detailed directory cards; add missing direct page
 # links and the native management guide outside the lab collection.
 pos=s.find('</div>\n<div class="note"><strong>Applied Statistics')
 if pos<0:pos=s.find('</div>\n<div class="note"><strong>Applied Statistics')
 # Use the actual last guide-card close before the note, independent of spacing.
 if guideurl('precision-launch') not in s or guideurl('statistical-engineering-lab') not in s:
  a=s.find('<div class="note"><strong>Applied Statistics')
  assert a>=0
  end=s.rfind('</div>',0,a);assert end>=0
  additions=''
  if not re.search(r'<article class="guide-card">(?:(?!</article>).)*href="'+re.escape(guideurl('statistical-engineering-lab'))+'"',s,re.S):
   additions+=guidecard('statistical-engineering-lab','11','Applied statistics')
  if guideurl('precision-launch') not in s:additions+=guidecard('precision-launch','12','Advanced design of experiments')
  s=s[:end]+additions+s[end:]
 s=s.replace('<a href="./">All laboratories</a> </footer>',f'<a href="./">All laboratories</a> · <a href="{BASE}#management-guides">Management simulator guides</a> · <a href="{BASE}">All Simulator Help Guides</a></footer>')
 return s
edit('learning-hub/engineering-lab/help.html',labguides)
for e in entries:
 if e['type']!='Embedded simulator':continue
 slug=e['id'].removeprefix('embedded-');url=guideurl(e['id'])
 def course(s):
  anchor=re.search(r'<a class="back" href="/lean-sensei/">.*?</a>',s,re.S)
  assert anchor,slug
  add=f'<aside class="pk-course-guide" aria-label="Simulator instructions"><a class="pk-course-guide-link" href="{url}" target="_blank" rel="noopener">Simulator Helper Guide ↗</a><span>Controls, worked examples and interpreting results.</span></aside>'
  if add not in s:s=s[:anchor.end()]+add+s[anchor.end():]
  css='<link rel="stylesheet" href="/simulators/guides/course-guide-link.css?v=1">'
  if css not in s:s=s.replace('</head>',css+'</head>',1)
  return s
 edit('lean-sensei/'+slug+'/index.html',course)
def leanindex(s):
 def card(m):
  raw=m.group(0);u=re.search(r'<a class="lsx-go" href="/lean-sensei/([^/]+)/">',raw)
  if not u:return raw
  i='embedded-'+u.group(1)
  if i not in E:return raw
  href=guideurl(i)
  if href in raw:return raw
  return raw.replace('</article>',f'<a class="pk-course-guide-link" href="{href}" aria-label="Helper Guide for {esc(E[i]["title"])}">Simulator Helper Guide &rarr;</a></article>')
 s=re.sub(r'<article class="lsx-card"[^>]*>.*?</article>',card,s,flags=re.S)
 css='<link rel="stylesheet" href="/simulators/guides/course-guide-link.css?v=1">'
 if css not in s:s=s.replace('</head>',css+'</head>',1)
 return s
edit('lean-sensei/index.html',leanindex)
def hub(s):
 s=insert_once(s,'<a class="btn btn-solid" href="/lean-games/">Play the Lean Games</a>', ' <a class="btn btn-ghost" href="/lean-games/help.html">Lean Games Help Guides</a>')
 s=insert_once(s,'<a class="btn btn-solid" href="/simulators/">Explore All Industrial Simulations</a>', f' <a class="btn btn-ghost" href="{BASE}">Simulator Help Guides</a>')
 return s
edit('learning-hub/index.html',hub)
def home(s):
 # Keep the current showcase and expandable game selection; only add links.
 for i in ['plant-manager','reliabilityworks','statistical-engineering-lab']:
  raw=re.search(r'<article class="pk-sim-card">(?:(?!</article>).)*?<h4>'+re.escape(esc(E[i]['title']))+r'</h4>.*?</article>',s,re.S)
  if raw and guideurl(i) not in raw.group():
   piece=raw.group();piece=piece.replace('</article>',f'<div class="pk-sim-guide"><a href="{guideurl(i)}">Helper Guide &rarr;</a></div></article>')
   s=s[:raw.start()]+piece+s[raw.end():]
 if 'class="pk-sim-guide-all"' not in s:
  s=s.replace('<p class="pk-sim-note">Screenshots show the actual applications.',f'<p class="pk-sim-guide-all"><a class="btn btn-ghost" href="{BASE}">All Simulator Help Guides</a></p><p class="pk-sim-note">Screenshots show the actual applications.',1)
 return s
edit('index.html',home)
print('Integrated 35 guide links and directories. Application and storage code unchanged.')
