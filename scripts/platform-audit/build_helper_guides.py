#!/usr/bin/env python3
"""Generate the central directory and course handbooks from audited content.
Native course engines, application storage and historical guide routes are not rewritten.
"""
from pathlib import Path
from html import escape
import json
ROOT=Path(__file__).resolve().parents[2]
SITE=ROOT/'praisekoobee-github-pages'
HERE=Path(__file__).resolve().parent
BASE='/simulators/guides/'
HOST='https://praisekoobee.com'
ENTRIES=json.loads((SITE/'simulators/catalog.json').read_text())['entries']
HEADER=(ROOT/'nav-src/editorial-header.html').read_text()
GROUPS=[
 ('management-guides','Management simulators','Plan a shift, manage assets and make operational decisions.',['plant-manager','reliabilityworks']),
 ('engineering-guides','Engineering laboratories','Select a method, work with evidence and interpret engineering results.',[e['id'] for e in ENTRIES if e['type']=='Engineering Lab' and e['id'] not in ['plant-manager','reliabilityworks']]),
 ('game-guides','Lean Games','Learn practical Lean principles through real interactive challenges.',[e['id'] for e in ENTRIES if e['type']=='Lean Game']),
 ('course-guides','Lean Sensei course simulators','Open the standalone simulation guide alongside the native course studio.',[e['id'] for e in ENTRIES if e['type']=='Embedded simulator'])
]
BY={e['id']:e for e in ENTRIES}
def esc(x):return escape(str(x),quote=True)
def page(title,desc,url,main,breadcrumbs):
 title=esc(title);desc=esc(desc)
 schema={'@context':'https://schema.org','@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':i+1,'name':n,'item':HOST+p} for i,(n,p) in enumerate(breadcrumbs)]}
 return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} | Praise Koobee</title><meta name="description" content="{desc}"><meta name="robots" content="index, follow">
<link rel="canonical" href="{HOST}{url}"><link rel="icon" type="image/svg+xml" href="/favicon.svg">
<meta property="og:type" content="website"><meta property="og:site_name" content="Praise Koobee"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:url" content="{HOST}{url}"><meta property="og:image" content="{HOST}/img/og-share.png">
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#131110">
<script>(function(){{try{{var t=localStorage.getItem("pk-theme"),q=location.search.match(/[?&]theme=(light|dark)/);if(q){{t=q[1];localStorage.setItem("pk-theme",t)}}if(t==="light")document.documentElement.setAttribute("data-theme","light")}}catch(e){{}}}})()</script>
<link rel="stylesheet" href="/pk.css?v=hero1"><link rel="stylesheet" href="/theme.css"><link rel="stylesheet" href="/dark-shop.css"><link rel="stylesheet" href="/nav.css?v=unified1"><link rel="stylesheet" href="/simulators/guides/guide-library.css?v=1">
<script type="application/ld+json">{json.dumps(schema,ensure_ascii=False)}</script></head><body>
<a class="skip-link" href="#main">Skip to guide content</a>
<!-- pk-nav:start -->
{HEADER}<!-- pk-nav:end -->
{main}
<footer class="sg-footer"><div class="wrap"><p>Training and simulated practice · Praise Koobee</p><a href="{BASE}">All Simulator Help Guides</a> · <a href="/simulators/">Industrial Simulation Center</a></div></footer>
<script src="/nav.js?v=guides20261231"></script><script src="/theme.js"></script><script defer src="/simulators/guides/guide-library.js?v=1"></script>
</body></html>'''
def destination(url):return SITE/url.lstrip('/')/'index.html'
def write(url,body):
 f=destination(url);f.parent.mkdir(parents=True,exist_ok=True);f.write_text(body)
def cards(group):
 out=[]
 for id in group:
  e=BY[id];g=e['guide'];title=esc(e['title'])
  out.append(f'<article class="sg-card" data-guide-id="{esc(id)}"><h3>{title}</h3><p>{esc(e["description"])}</p><div class="sg-actions"><a class="sg-action primary" href="{esc(g["url"])}" aria-label="Help Guide: {title}">Helper Guide</a><a class="sg-action" href="{esc(e["url"])}" aria-label="Launch: {title}">Launch</a></div></article>')
 return ''.join(out)
def directory():
 n=len(ENTRIES)
 counts=''.join(f'<a href="#{id}"><strong>{len(items)}</strong><span>{esc(name)}</span></a>' for id,name,desc,items in GROUPS)
 sections=''.join(f'<section class="sg-group" id="{id}" aria-labelledby="{id}-title"><h2 id="{id}-title">{esc(name)} <span class="sg-count">{len(items)}</span></h2><p>{esc(desc)}</p><div class="sg-grid">{cards(items)}</div></section>' for id,name,desc,items in GROUPS)
 main=f'''<main id="main" class="sg-main"><header class="sg-hero"><div class="wrap"><p class="eyebrow"><a href="/learning-hub/">Learning Hub</a> / <a href="/simulators/">Industrial Simulation Center</a></p><h1>Simulator <em>Help Guides</em></h1><p class="sg-lede">Find the instructions for every named game, management simulator, engineering laboratory and Lean Sensei course simulator. Read a guide first, or keep it open beside the exercise.</p><div class="sg-counts" aria-label="Guide categories">{counts}</div><div class="sg-actions"><a class="sg-action" href="/simulators/">Explore all {n} simulations</a></div></div></header>
<div class="wrap sg-directory"><form id="sg-search" class="sg-filter" role="search" hidden><label for="sg-query">Find a Helper Guide</label><div><input id="sg-query" type="search" placeholder="Search by title or topic..." autocomplete="off"><button type="button" id="sg-clear" class="sg-action">Clear</button></div><p id="sg-status" role="status" aria-live="polite">{n} guides</p></form>{sections}<p class="sg-note">These guides are instructional resources; opening one does not earn course credit or change your saved campaign.</p></div></main>'''
 write(BASE,page('Simulator Help Guides',f'Complete player and engineering handbooks for all {len(ENTRIES)} industrial simulations, Lean Games, laboratories and course studios.',BASE,main,[('Home','/'),('Simulators','/simulators/'),('Simulator Help Guides',BASE)]))
def guide(item):
 slug=item['id'];e=BY['embedded-'+slug];url=BASE+slug+'/';sections=item['sections'];name=item['title']
 assert e['guide']['url']==url and len(sections)>=4
 toc=''.join(f'<li><a href="#guide-{i+1}">{i+1}. {esc(s["title"])}</a></li>' for i,s in enumerate(sections))
 chapters=''.join(f'<section class="sg-chapter" id="guide-{i+1}"><p class="eyebrow">CHAPTER {i+1:02d}</p><h2>{esc(s["title"])}</h2>{s["html"]}</section>' for i,s in enumerate(sections))
 action=f'<a class="sg-action primary" href="{esc(e["url"])}">Open simulator</a><a class="sg-action" href="/lean-sensei/{esc(slug)}/">Course overview</a><button class="sg-action" data-guide-print>Print guide</button>'
 main=f'''<main id="main" class="sg-main"><header class="sg-hero"><div class="wrap"><p class="eyebrow"><a href="{BASE}">Simulator Help Guides</a> / Lean Sensei</p><h1>{esc(name)}</h1><p class="sg-lede">{esc(item["subtitle"])}</p><div class="sg-actions">{action}</div><p class="sg-note">Helper Guide · simulated learning examples · open the native simulator in a separate tab to retain your current activity.</p></div></header>
<div class="wrap sg-guide-layout"><aside class="sg-toc" aria-label="Guide contents"><h2>In this guide</h2><ol>{toc}</ol><a class="sg-action" href="{BASE}#course-guides">All course simulator guides</a></aside><article class="sg-article">{chapters}<div class="sg-actions">{action}</div></article></div></main>'''
 write(url,page(name+' — Simulator Help Guide',item['subtitle'],url,main,[('Home','/'),('Simulators','/simulators/'),('Simulator Help Guides',BASE),(name,url)]))
if __name__=='__main__':
 assert len(ENTRIES)==len({e['id'] for e in ENTRIES}) and len(ENTRIES)>=35
 assert all(e.get('guide',{}).get('kind')=='page' and e['guide'].get('url') for e in ENTRIES)
 data=json.loads((HERE/'helper-guide-content.json').read_text())
 assert {i['id'] for i in data}=={e['id'].removeprefix('embedded-') for e in ENTRIES if e['type']=='Embedded simulator'}
 directory()
 for item in data:guide(item)
 print('Generated guide library and',len(data),'course simulator guides')
