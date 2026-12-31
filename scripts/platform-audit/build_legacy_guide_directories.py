#!/usr/bin/env python3
"""Render the two historic guide directories in the shared accessible site theme.
Retain original handbook links, game launches and route identities.
"""
from pathlib import Path
from lxml import html
import json,runpy,sys,re
from html import escape
ROOT=Path.cwd();SITE=ROOT/'praisekoobee-github-pages'
script=runpy.run_path(str(ROOT/'scripts/platform-audit/build_helper_guides.py'))
page=script['page'];BASE='/simulators/guides/'
E=json.loads((SITE/'simulators/catalog.json').read_text())['entries'];by={e['id']:e for e in E}
assert len(E)>=35
out=Path(sys.argv[1]) if len(sys.argv)>1 else SITE;out.mkdir(parents=True,exist_ok=True)
def esc(t):return escape(str(t),quote=True)
def card(e,previous,group):
 i=e['id'];new=i in ('kanban-supermarket','standardized-work-twi')
 old=previous.get(i,{})
 title=old.get('title',e['title'])
 label=('NEW · Interactive 3D game' if new else old.get('label',group))
 desc=old.get('desc',e['description'])
 guide=old.get('guide',e['guide']['url']);launch=old.get('launch',e['url'])
 img=e['screenshot']['url'];alt=e['screenshot']['alt']
 labelcls=' sg-new-label' if new else ''
 return f'''<article class="sg-card guide-card sg-directory-card{' sg-new-card' if new else ''}" data-guide-id="{esc(i)}"><img class="sg-directory-shot" width="840" height="525" src="{esc(img)}" alt="{esc(alt)}" loading="lazy" decoding="async"><div class="sg-card-info"><p class="sg-card-label{labelcls}">{esc(label)}</p><h3>{esc(title)}</h3><p class="sg-card-description">{esc(desc)}</p><div class="sg-actions guide-links"><a class="sg-action primary" href="{esc(guide)}" aria-label="Helper Guide: {esc(title)}">Helper Guide</a><a class="sg-action" href="{esc(launch)}" aria-label="Launch: {esc(title)}">{'Play game' if e['type']=='Lean Game' else 'Launch simulator'} &rarr;</a></div></div></article>'''
def get_existing(path):
 # Preserve old descriptive editorial text and relative links exactly, where
 # present; root catalogs supply any missing case.
 d=html.fromstring((SITE/path).read_bytes());from urllib.parse import urljoin,urlsplit
 old={}
 for c in d.xpath('//article[contains(concat(" ",normalize-space(@class)," ")," guide-card ")]'):
  links=c.xpath('.//div[contains(@class,"guide-links")]//a/@href')
  if len(links)!=2:continue
  def absurl(v):return urlsplit(urljoin('https://praisekoobee.com/'+path,v)).path
  route=absurl(links[1]);match=next((e for e in E if urlsplit(e['url']).path==route),None)
  if not match:continue
  label=' '.join(c.xpath('string(.//*[contains(@class,"card-label")])').split())
  title=' '.join(c.xpath('string(.//h2|.//h3)').split()) or match['title']
  paragraphs=[x.text_content().strip() for x in c.xpath('.//p') if 'card-label' not in (x.get('class') or '')]
  desc=paragraphs[0] if paragraphs else match['description']
  old[match['id']]={'title':title,'label':label,'desc':desc,'guide':links[0],'launch':links[1]}
 return old
def render(kind,path,title,sub,groups,overview,overview_text):
 old=get_existing(path);n=sum(len(x[2]) for x in groups);grouplinks=''.join(f'<a href="#{gid}"><strong>{len(items)}</strong><span>{esc(gtitle)}</span></a>' for gid,gtitle,items in groups)
 # Show each new game first in the landing guide cards for immediate discovery.
 sections=''.join(f'<section class="sg-group" id="{gid}" aria-labelledby="{gid}-title"><div class="sg-section-head"><h2 id="{gid}-title">{esc(gtitle)} <span class="sg-count">{len(items)}</span></h2><a href="{overview}">{esc(overview_text)} &rarr;</a></div><div class="sg-grid sg-directory-grid">{"".join(card(x,old,gtitle) for x in items)}</div></section>' for gid,gtitle,items in groups)
 prefix='Lean Games / Player handbooks' if kind=='games' else 'Engineering Lab / Technical handbooks'
 cross_url='/learning-hub/engineering-lab/help.html' if kind=='games' else '/lean-games/help.html'
 cross_label='Engineering Lab Help Guides' if kind=='games' else 'Lean Games Helper Guides'
 main=f'''<main id="main" class="sg-main sg-subdirectory"><header class="sg-hero sg-subhero"><div class="wrap"><p class="eyebrow"><a href="{BASE}">All Simulator Help Guides</a> / {esc(prefix)}</p><h1>{title}</h1><p class="sg-lede">{esc(sub)}</p><div class="sg-submeta"><span><strong>{n}</strong> printable Helper Guides</span><span>Worked examples</span><span>Desktop and mobile</span></div><div class="sg-actions"><a class="sg-action primary" href="#guides">Choose a guide</a><button class="sg-action" data-guide-print>Print directory</button><a class="sg-action" href="{overview}">{esc(overview_text)}</a></div></div></header><div class="wrap sg-directory" id="guides"><form id="sg-search" class="sg-filter" role="search" hidden><label for="sg-query">Find a Helper Guide</label><div><input id="sg-query" type="search" placeholder="Search by game, method or topic…" autocomplete="off"><button type="button" id="sg-clear" class="sg-action">Clear</button></div><p id="sg-status" role="status" aria-live="polite">{n} guides</p></form>{sections}<aside class="sg-dir-note"><h2>How to use the guides</h2><p>Read the objective and controls, play the baseline, change one decision at a time, and interpret the results. Keep the handbook open beside the simulator if you need the steps. All scenarios are instructional; confirm any real workplace action with site-specific evidence, risk assessment and qualified personnel.</p><a class="sg-action" href="{BASE}">All Simulator Help Guides &rarr;</a> <a class="sg-action" href="{cross_url}">{cross_label}</a> <a class="sg-action" href="/learning-hub/">Learning Hub</a></aside></div></main>'''
 u='/'+path
 label='Lean Games Helper Guides' if kind=='games' else 'Engineering Lab Help Guides'
 crumbs=[('Home','/'),('Simulators','/simulators/'),('Simulator Help Guides',BASE),(label,u)]
 result=page(label,sub,u,main,crumbs).replace('guide-library.css?v=1','guide-library.css?v=directory2')
 p=out/path;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(result)
games=[e for e in E if e['type']=='Lean Game'];games=sorted(games,key=lambda e:0 if e['id'] in ['kanban-supermarket','standardized-work-twi'] else 1)
labs=[e for e in E if e['type']=='Engineering Lab'];manage=[e for e in E if e['type']=='Management simulator']
render('games','lean-games/help.html','Lean Games <em>Helper Guides</em>',f'Learn, play, reflect. Explore all {len(games)} player handbooks with practical controls, worked examples, scoring and real-world Lean applications.',[('game-guides','Choose your learning challenge',games)],'/lean-games/','Open Lean Games')
render('labs','learning-hub/engineering-lab/help.html','Engineering Lab <em>Help Guides</em>','Choose the appropriate industrial study, collect evidence, interpret the engineering results and develop a defensible recommendation. Management simulator handbooks are included below.',[('laboratories','Engineering laboratory handbooks',labs),('management-handbooks','Management simulator handbooks',manage)],'/learning-hub/engineering-lab/','Explore Engineering Lab')
