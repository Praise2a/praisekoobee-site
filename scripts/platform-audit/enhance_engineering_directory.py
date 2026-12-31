"""Release 10: enrich the original Engineering Lab cards from the central catalog."""
from pathlib import Path
import re,json,html
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages'
p=SITE/'learning-hub/engineering-lab/index.html';s=p.read_text()
if 'data-eng-id=' in s: raise SystemExit("Engineering directory already enhanced; restore original source prior to regenerating.")
entries=[x for x in json.loads((SITE/'simulators/catalog.json').read_text())['entries'] if x['type']=='Engineering Lab'];assert len(entries)==13
byurl={e['url']:e for e in entries};byid={e['id']:e for e in entries}
def e(x):return html.escape(str(x))
def links(urls):
 return '<ul>'+''.join(f'<li><a href="{e(u)}">{e(label(u))}</a></li>' for u in urls)+'</ul>'
def label(u):
 t=SITE/u.split('#')[0].lstrip('/');t=t/'index.html' if t.is_dir() else t
 if t.suffix=='.html' and t.is_file():
  a=re.search(r'<title>(.*?)</title>',t.read_text(),re.S);return html.unescape(a.group(1)).split(' | Praise Koobee')[0] if a else u
 return u
# Leave original card markup and launch action intact; image replaced with the verified
# source screenshot, and separate details sibling avoids nested interactive links.
def card(m):
 old=m.group(0);x=byurl[m.group(1)];image=x['screenshot'];i=x['id']
 old=re.sub(r'<img\b[^>]*>',f'<img class="lg-thumb'+(' stat-cover' if i=='statistical-engineering-lab' else '')+f'" src="{e(image["url"])}" width="840" height="525" alt="{e(image["alt"])}" loading="lazy" decoding="async">',old,count=1)
 lev=x.get('difficulty') or x.get('difficultyRecommended') or 'Varies by exercise'
 details=f'<p><strong>Suggested level:</strong> {e(lev)}</p><p><strong>Recommended background:</strong> {e("; ".join(x["prerequisites"]) or "Varies by exercise")}</p><h4>Learning outcomes</h4><ul>'+''.join(f'<li>{e(z)}</li>' for z in x['learningObjectives'])+'</ul>'
 for k,t in [('relatedCourses','Related training'),('relatedTemplates','Related templates'),('relatedArticles','Related articles')]:
  if x.get(k):details+=f'<h4>{t}</h4>'+links(x[k])
 g=x.get('guide');guide=''
 if g:guide=f'<a class="eng-guide" href="{e(g["url"])}">{e({"page":"Open Help Guide","in-app":"Help Guide in application: START → Help Guide","dialog":"Open Field Guide in application"}.get(g["kind"],"Course guide"))}</a>'
 return f'<article class="eng-entry" data-eng-id="{e(i)}"><div class="eng-level">{e("Suggested level: "+lev)}</div>{old}<div class="eng-supplement">{guide}<details><summary>Learning outcomes and related resources</summary>{details}</details></div></article>'
pat=r'<a class="lg-card(?: stat-card)?" href="([^"]+)">.*?</a>'
s,num=re.subn(pat,card,s,flags=re.S);assert num==13,num
anchor='<div class="lg-grid">'
assert s.count(anchor)==1
sequences=[('Quality engineering',['msa-lab','spc-lab','inference-lab','doe-lab','precision-launch'],'Measure first; assess process stability and capability, then test hypotheses and regression, design experiments and confirm the gains. Return to SPC for continuing control.'),('Reliability engineering',['reliability-lab','monte-carlo-lab','reliabilityworks'],'Collect failure data and analyze distributions, compare maintenance policies and optimize them, then evaluate operational and financial outcomes.'),('Manufacturing operations',['oee-lab','supply-chain-lab','monte-carlo-lab','plant-manager'],'Work from Lean manufacturing fundamentals to production effectiveness, supply chain, risk and plant management.')]
seq=''
for name,ids,d in sequences:
 desc=e(d)
 if name=='Manufacturing operations': desc='Start with <a href="/lean-sensei/">Lean manufacturing fundamentals</a> and <a href="/lean-games/">Lean Games</a>, then measure production effectiveness, evaluate supply chain and risk, and manage the plant.'
 seq+=f'<details class="eng-seq"><summary>{e(name)}</summary><p>{desc}</p><ol>'+''.join(f'<li><a href="{e(byid[i]["url"])}">{e(byid[i]["title"])}</a></li>' for i in ids)+'</ol></details>'
controls=f'''<section class="eng-discover" aria-labelledby="eng-start"><p class="eyebrow">Recommended learning routes</p><h2 id="eng-start">Choose your engineering problem</h2><p>Open laboratories in any order, or follow a suggested sequence. These paths are not prerequisites.</p><div class="eng-sequences">{seq}</div><p><a href="/simulators/">Explore all Industrial Simulations →</a></p>
<div class="eng-tools" id="eng-tools" hidden><h3>Find a laboratory</h3><div class="eng-controls"><label>Technical category<select id="eng-category"><option value="">All categories</option></select></label><label>Suggested level<select id="eng-level"><option value="">All levels</option></select></label><label>Show<select id="eng-view"><option value="all">All labs</option><option value="recent">Recently opened</option></select></label><button type="button" id="eng-clear">Clear filters</button></div><p id="eng-count" role="status" aria-live="polite"></p><p id="eng-recent-note">Recent launches are recorded in this browser only. Original application saves remain independent.</p><div id="eng-resume" hidden><h3>Continue an existing study or campaign</h3><ul id="eng-resume-list"></ul></div></div></section>'''
s=s.replace(anchor,controls+'\n      '+anchor)
s=s.replace('</head>','<link rel="stylesheet" href="/learning-hub/engineering-lab/discovery.css?v=10">\n</head>')
s=s.replace('</body>','<script type="module" src="/learning-hub/engineering-lab/discovery.mjs?v=10"></script>\n</body>')
p.write_text(s)
