#!/usr/bin/env python3
"""Register two tested new games; preserve existing routes and all source engines.
Run from integrated repository with a JSON array of audited catalog entries.
"""
from pathlib import Path
import json,re,html,hashlib,sys,shutil
ROOT=Path.cwd();S=ROOT/'praisekoobee-github-pages';AUD=ROOT/'scripts/platform-audit'
NEW=json.loads(Path(sys.argv[1]).read_text())
assert {x['id'] for x in NEW}=={'kanban-supermarket','standardized-work-twi'}
P=S/'simulators/catalog.json';cat=json.loads(P.read_text());old=cat['entries']
assert len(old)==35 and not any(e['id'] in {n['id'] for n in NEW} for e in old)
def esc(x):return html.escape(str(x),quote=True)
def change(path,fn):
 p=S/path;s=p.read_text();n=fn(s)
 if s!=n:p.write_text(n)
def once(s,needle,replace):
 assert s.count(needle)==1,needle[:100]
 return s.replace(needle,replace,1)
entries=[]
for e in NEW:
 i=e['id'];root=S/'lean-games'/i
 assert (root/'index.html').is_file() and (root/'help.html').is_file() and (root/'thumb.jpg').is_file()
 # Actual rendered app screenshot, resized by root for catalog dimensions.
 asset=S/'img/simulators'/f'{i}.webp';assert asset.is_file()
 e['url']=f'/lean-games/{i}/';e['canonicalUrl']='https://praisekoobee.com'+e['url'];e['type']='Lean Game'
 e['guide']={'kind':'page','url':e['url']+'help.html'}
 e['difficulty']=None;e['difficultySource']='Suggested level only; no formal admission restriction verified'
 e['audienceSource']='Suggested from actual training tasks; no admission requirement'
 e['prerequisiteSource']='Recommended background only; no formal prerequisite verified'
 e['estimatedDuration']=None;e['durationSource']='No verified learner seat time'
 e['availability']='available';e['lastMeaningfulUpdate']='2026-12-31'
 e['lastMeaningfulUpdateSource']='New verified playable Lean Game released December 31, 2026'
 e['screenshot']={'url':f'/img/simulators/{i}.webp','filename':f'{i}.webp','alt':e.pop('screenshotAlt'),'captureSha256':hashlib.sha256(asset.read_bytes()).hexdigest()}
 for x in ['title','description','categories','learningObjectives','tags','difficultyRecommended','audience','prerequisites','relatedCourses','relatedTemplates','relatedArticles','relatedSimulations']:assert x in e,(i,x)
 entries.append(e)
first=next(j for j,e in enumerate(old) if e['type']=='Embedded simulator')
cat['entries']=old[:first]+entries+old[first:]
P.write_text(json.dumps(cat,ensure_ascii=False,separators=(',',':'))+'\n')
(AUD/'catalog-additions.json').write_text(json.dumps(entries,ensure_ascii=False,indent=2)+'\n')
route_file=AUD/'helper-guide-routes.json';routes=json.loads(route_file.read_text());routes.update({e['id']:e['guide'] for e in entries});route_file.write_text(json.dumps(routes,ensure_ascii=False,indent=2)+'\n')
def simple_list(values):return '<ul>'+''.join('<li>'+esc(x)+'</li>' for x in values)+'</ul>'
def hrefs(values):return '<ul>'+''.join(f'<li><a href="{esc(u)}">{esc(u.split("/")[2].replace("-"," ").title() if "/lean-sensei/" in u else u.rstrip("/").split("/")[-1].replace("-"," ").title())}</a></li>' for u in values)+'</ul>'
def simcard(e):
 i,t,u=map(esc,[e['id'],e['title'],e['url']]);guid=esc(e['guide']['url']);thumb=esc(e['screenshot']['url']);alt=esc(e['screenshot']['alt'])
 cats=''.join(f'<li>{esc(c)}</li>' for c in e['categories'])
 rel=''.join(f'<li><a href="#{esc(x)}">{esc(next((v["title"] for v in cat["entries"] if v["id"]==x),x))}</a></li>' for x in e['relatedSimulations'])
 refs=''.join(f'<h4>{label}</h4>{hrefs(e[key])}' for label,key in [('Courses','relatedCourses'),('Templates','relatedTemplates'),('Articles','relatedArticles')] if e[key])
 return f'''<article class="sim-card" id="{i}" data-sim-id="{i}" data-type="Lean Game">
  <img class="sim-shot" src="{thumb}" width="840" height="525" alt="{alt}" loading="lazy" decoding="async">
  <div class="sim-card-body"><div class="sim-label">Suggested · {esc(e['difficultyRecommended'])}</div><h3>{t}</h3><p class="sim-description">{esc(e['description'])}</p>
  <div class="sim-actions"><a href="{u}" class="btn btn-solid sim-launch" aria-label="Launch {t}">Launch</a><a class="sim-help-guide" href="{guid}" title="Helper Guide" aria-label="Helper Guide for {t}">Guide</a></div>
  <details class="sim-details"><summary>Objectives &amp; resources</summary><div class="sim-detail-content"><h4>Practice objectives</h4>{simple_list(e['learningObjectives'])}<ul class="sim-category" aria-label="Topics">{cats}</ul><p><strong>Audience:</strong> {esc(', '.join(e['audience']))}</p><p><strong>Recommended background:</strong> {esc(', '.join(e['prerequisites']))}</p>{refs}<h4>Related simulations</h4><ul>{rel}</ul></div></details></div></article>'''
def center(s):
 anchor='</div></section><section class="sim-group" id="course-simulators"'
 s=once(s,anchor,''.join(simcard(e) for e in entries)+anchor)
 s=s.replace('search all 35 simulations','search all 37 simulations').replace('35 launch destinations','37 launch destinations').replace('All 35 Simulator Help Guides','All 37 Simulator Help Guides')
 s=s.replace('<strong>10</strong><span>Lean Games</span>','<strong>12</strong><span>Lean Games</span>').replace('<strong>10</strong><span>Lean games</span>','<strong>12</strong><span>Lean games</span>')
 s=s.replace('<p class="eyebrow">10 launch destinations</p><h2 id="lean-games-heading">','<p class="eyebrow">12 launch destinations</p><h2 id="lean-games-heading">')
 return s
change('simulators/index.html',center)
def gamecard(e):
 i,t,u=map(esc,[e['id'],e['title'],e['url']]);chips=''.join(f'<span class="lg-chip">{esc(x)}</span>' for x in e['tags'][:4])
 return f'''<div class="lg-card-wrap"><a class="lg-card" href="{u}"><img class="lg-thumb" src="{u}thumb.jpg" alt="{esc(e['screenshot']['alt'])}" loading="lazy" decoding="async"><div class="lg-body"><div class="lg-chips">{chips}</div><h3>{t}</h3><p>{esc(e['description'])}</p><span class="lg-go">Play the challenge &rarr;</span></div></a><a class="lg-guide-card-link" href="{u}help.html" aria-label="Helper Guide for {t}">Helper Guide &rarr;</a></div>'''
def gameindex(s):
 anchor='</div>\n      <h2 class="lf-h2">Simulators inside Lean Sensei</h2>'
 s=once(s,anchor,''.join(gamecard(e) for e in entries)+anchor)
 s=s.replace('Ten practical, printable Helper Guides','Twelve practical, printable Helper Guides')
 s=s.replace('ten interactive','twelve interactive').replace('Ten interactive','Twelve interactive')
 return s
change('lean-games/index.html',gameindex)
def guidecard(e,n):
 return f'<article class="guide-card"><p class="card-label">{n} · Lean practice</p><h2>{esc(e["title"])}</h2><p>{esc(e["description"])}</p><div class="guide-links"><a class="button primary" href="{esc(e["guide"]["url"])}">Help Guide</a><a class="button" href="{esc(e["url"])}">Launch</a></div></article>'
def gameguides(s):
 anchor='</div>\n<div class="note"><strong>How to use a guide</strong>'
 return once(s,anchor,''.join(guidecard(e,11+j) for j,e in enumerate(entries))+anchor).replace('Ten practical, printable','Twelve practical, printable').replace('for ten Lean Games','for twelve Lean Games')
change('lean-games/help.html',gameguides)
def home(s):
 # Add two actual routes to the existing expandable list, retain all old list rows.
 m=re.search(r'<section class="pk-games lean-picker"[^>]*>.*?</section>',s,re.S);assert m
 piece=m.group();last=piece.rfind('</ol>');assert last>=0
 add=''.join(f'<li><a href="{esc(e["url"])}"><i aria-hidden="true">{11+j:02d}</i>{esc(e["title"])}</a></li>' for j,e in enumerate(entries))
 piece=piece[:last]+add+piece[last:];piece=piece.replace('Show 7 more games','Show 9 more games').replace('all 10 games','all 12 games').replace('All 10 Lean Games','All 12 Lean Games')
 return s[:m.start()]+piece+s[m.end():]
change('index.html',home)
def hub(s):
 # Add native link to static game directory and source search metadata.
 m=re.search(r'<h2 style="margin-top:10px">Lean Games</h2>.*?</div>\s*<p style="margin-top:20px">',s,re.S);assert m
 chunk=m.group();idx=chunk.rfind('</div>')
 add=''.join(f'<a href="{esc(e["url"])}"><b>{11+j:02d} {esc(e["title"])}</b><small>{esc(e["description"])}</small></a>' for j,e in enumerate(entries))
 chunk=chunk[:idx]+add+chunk[idx:];chunk=chunk.replace('Ten interactive Lean games','Twelve interactive Lean games')
 s=s[:m.start()]+chunk+s[m.end():]
 m=re.search(r'(<script type="application/json" id="hx-data">)(.*?)(</script>)',s,re.S);assert m
 payload=json.loads(m.group(2))
 for e in entries:payload.append({'t':'Game','n':e['title'],'d':e['description'],'u':e['url']})
 s=s[:m.start(2)]+json.dumps(payload,ensure_ascii=False,separators=(',',':'))+s[m.end(2):]
 return s
change('learning-hub/index.html',hub)
# Scope editorial menu wording updates to the guide counts. Old protected native
# applications are left unchanged, including the explicit Takt freeze.
def counts(s):
 return s.replace('35 guides, controls and worked examples','37 guides, controls and worked examples').replace('35 launch destinations across laboratories, games and courses','37 launch destinations across laboratories, games and courses')
for p in S.rglob('*.html'):
 rel=p.relative_to(S).as_posix()
 if rel.startswith('lean-games/takt-time-challenge/'):continue
 t=p.read_text()
 if '35 guides, controls and worked examples' in t or '35 launch destinations across laboratories, games and courses' in t:
  p.write_text(counts(t))
for p in [ROOT/'nav-src/editorial-header.html',S/'nav.js']:
 p.write_text(counts(p.read_text()))
# Add game routes to sitemap; guide pages and static search are regenerated after.
p=S/'sitemap.xml';s=p.read_text();rows=[]
for e in entries:
 for u in [e['url'],e['guide']['url']]:
  loc='https://praisekoobee.com'+u
  if '<loc>'+loc+'</loc>' not in s:rows.append(f'  <url><loc>{loc}</loc><lastmod>2026-12-31</lastmod><priority>0.8</priority></url>')
s=s.replace('</urlset>','\n'.join(rows)+'\n</urlset>');p.write_text(s)
print('Registered both games in the 37-simulation catalog, 12-game directory, all menus and sitemap.')
