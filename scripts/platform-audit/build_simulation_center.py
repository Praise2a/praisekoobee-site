#!/usr/bin/env python3
"""Render static Simulation Center and reusable catalog from audited metadata.

Images are separately maintained in img/simulators. This build will never run or
modify any simulation engine, or assume unknown formal difficulty or duration.
Run from any directory, using Python 3's standard library.
"""
from pathlib import Path
from collections import Counter
from urllib.parse import urlparse
import hashlib, html, json, re
ROOT = Path(__file__).resolve().parents[2]
SITE = ROOT / "praisekoobee-github-pages"
SOURCE = ROOT / "docs/platform-audit/catalog-audit.json"
DIR = SITE / "simulators"
DIR.mkdir(parents=True, exist_ok=True)
source = json.loads(SOURCE.read_text())
entries = source["entries"]
additions = Path(__file__).resolve().parent / "catalog-additions.json"
if additions.is_file():
    extra = json.loads(additions.read_text())
    first = next(i for i, e in enumerate(entries) if e["type"] == "Embedded simulator")
    entries[first:first] = extra
for entry in entries:
    if entry["id"] in ("plant-manager","reliabilityworks"): entry["type"]="Management simulator"
release_dates = ROOT / "docs/platform-audit/catalog-release-dates.json"
if release_dates.exists():
    dates = json.loads(release_dates.read_text())
    for entry in entries:
        if entry["id"] in dates: entry.update(dates[entry["id"]])
guide_routes = Path(__file__).resolve().parent / "helper-guide-routes.json"
if guide_routes.exists():
    guide_map = json.loads(guide_routes.read_text())
    for entry in entries:
        if entry["id"] in guide_map: entry["guide"] = guide_map[entry["id"]]
e = lambda v: html.escape(str(v), quote=True)
lookup = {x["id"]: x for x in entries}
assert len(lookup) == len(entries) and len(entries)>=35
groups = [("Management simulator","management-simulators","Management simulators","Manage production and staffing in Plant Manager or plan maintenance and weigh downtime costs in ReliabilityWorks.",None,None), ("Engineering Lab", "engineering-labs", "Engineering laboratories", "Run experiments and analyse simulated industrial data.", "/learning-hub/engineering-lab/", "Engineering Lab overview"), ("Lean Game", "lean-games", "Lean manufacturing games", "Practise practical Lean concepts through interactive manufacturing challenges.", "/lean-games/", "Lean Games overview"), ("Embedded simulator", "course-simulators", "Simulators inside Lean Sensei", "Launch each course simulator directly, or find individual activities and calculators within its lessons.", "/lean-sensei/", "Lean Sensei courses")]
def valid(url):
    p = urlparse(url)
    assert not p.scheme and not p.netloc and p.path.startswith("/"), url
    path = SITE / p.path.lstrip("/")
    return (path / "index.html" if path.is_dir() else path).is_file()
def label(url):
    p = SITE / urlparse(url).path.lstrip("/")
    p = p / "index.html" if p.is_dir() else p
    if p.suffix == ".html" and p.exists():
        match = re.search(r"<title[^>]*>(.*?)</title>",p.read_text(errors="ignore"),re.I|re.S)
        if match:
            text = html.unescape(" ".join(match.group(1).split()))
            text = re.sub(r"\s*\|\s*Praise Koobee(?:.*)?$", "", text, flags=re.I)
            return text
    return urlparse(url).path.rstrip("/").split("/")[-1].replace("-"," ").capitalize()
def link(url, text, **attrs):
    assert valid(url), url
    extra = "".join(f' {k}="{e(v)}"' for k,v in attrs.items())
    return f'<a href="{e(url)}"{extra}>{e(text)}</a>'
def list_html(values):
    return "<ul>"+"".join(f"<li>{e(v)}</li>" for v in values)+"</ul>"
def refs(values):
    return "<ul>"+"".join(f"<li>{link(url,label(url))}</li>" for url in values if valid(url))+"</ul>"
def guide_html(x):
    g=x.get("guide")
    if not g:
        return ""
    kind=g.get("kind")
    title={"page":"Help guide","dialog":"Field guide in app","in-app":"Help guide in app (START → Help Guide)","course":"Course dashboard and training"}[kind]
    control=g.get("control")
    return link(g["url"],"Course" if kind=="course" else "Guide",title=control or title,**{"aria-label":title+" for "+x["title"]})
def lesson_html(x):
    lessons=x.get("lessonTools",[])
    if not lessons:return ""
    content=[]
    for tool in lessons:
        names=list(dict.fromkeys(t.get("widgetTitle") or t.get("title") or {"act":"Practical activity","sim":"Simulation","widget":"Interactive calculator","line3d":"3D line simulation","vsm3d":"3D value stream","tool":"Interactive tool"}.get(t.get("type"),"Interactive learning tool") for t in tool["interactive"]))
        content.append(f'<li>{link(tool["url"],tool["lessonTitle"])} <span class="sim-lesson-level">Level {e(tool["level"])}</span><span class="sim-lesson-tools">{e(" · ".join(names))}</span></li>')
    return f'<details class="sim-lessons"><summary>Explore {len(lessons)} individual lesson activities</summary><p>These links open the original course lesson and preserve its normal progression. Level 1 is open; later levels may require course progress.</p><ul>{"".join(content)}</ul></details>'
briefs={
    "statistical-engineering-lab": "Analyse mill data or bring your own worksheet.",
    "msa-lab": "Can you trust the readings?",
    "spc-lab": "Should you stop the line?",
    "inference-lab": "Did the new setup improve yield?",
    "doe-lab": "Which settings will cut weld defects?",
    "precision-launch": "Can you hit a target seven metres away?",
    "reliabilityworks": "Plan repairs and manage costs across 100 assets.",
    "reliability-lab": "When should you replace a bearing?",
    "supply-chain-lab": "Keep orders on time without overstocking.",
    "monte-carlo-lab": "Is a spare drive worth the investment?",
    "plant-manager": "Lead a pipe mill for 30 days.",
    "oee-lab": "Can OEE rise without increasing output?",
    "rca-lab": "Why did a weld defect reach the customer?",
    "lean-factory-floor": "Run a 3D pump plant from welding to dispatch.",
    "one-piece-flow": "Compare two ways to deliver the same 24 units.",
    "smed-changeover": "Shorten a 119-minute die change.",
    "jidoka-andon": "Test when to stop a juice line for defects.",
    "value-stream-map": "Map a chair plant and test a faster process.",
    "5s-workplace": "Organize a maintenance bay and measure time saved.",
    "run-the-funnel": "Decide which improvement projects to fund.",
    "heijunka-production-leveling": "Level a mixed production schedule across a week.",
    "poka-yoke": "Design a process that catches mistakes.",
    "takt-time-challenge": "Match the pace of an overhead line to demand.",
    "embedded-eight-wastes-and-flow": "Spot waste as material moves through a bay.",
    "embedded-value-stream-mapping": "Draw a value stream and check your calculations.",
    "embedded-5s-visual-management": "Sort a workplace and make standards visible.",
    "embedded-standard-work": "Build a work sequence from time observations.",
    "embedded-pull-kanban-and-heijunka": "Size a kanban loop and compare push with pull.",
    "embedded-kaizen-and-sustainment": "Improve a changeover and test what lasts.",
    "embedded-oee-ooe-and-teep": "Track equipment losses over one week.",
    "embedded-line-balancing": "Balance work across stations to meet demand.",
    "embedded-jidoka": "Decide when a process should stop itself.",
    "embedded-jishuken": "Practise improvement on the shop floor.",
    "embedded-theory-of-constraints": "Find the constraint limiting factory output.",
    "embedded-total-productive-maintenance": "Explore how equipment care affects reliability."
}
def card(x):
    i=x["id"];guide=guide_html(x)
    public=x.get("difficulty"); suggest=x.get("difficultyRecommended")
    level = f"Level: {public}" if public else f"Suggested · {suggest}" if suggest else "Level varies by exercise"
    modes=x.get("trainingModes"); mode=f'<p class="sim-modes"><strong>Training options:</strong> {e(modes)}</p>' if modes else ""
    details=f'<p><strong>Audience:</strong> {e(", ".join(x["audience"]))}</p><p><strong>Recommended background:</strong> {e("; ".join(x["prerequisites"]) or "Varies by exercise")}</p>'
    for key,title in (("relatedCourses","Courses"),("relatedTemplates","Templates"),("relatedArticles","Articles")):
        if x.get(key):details+=f'<h4>{title}</h4>'+refs(x[key])
    if x.get("relatedSimulations"):
        details+="<h4>Related simulations</h4><ul>"+"".join(f'<li><a href="#{e(j)}">{e(lookup[j]["title"])}</a></li>' for j in x["relatedSimulations"] if j in lookup)+"</ul>"
    brief=briefs[i]
    img=x["screenshot"]
    date=x.get("lastMeaningfulUpdate")
    update=f'<p class="sim-verified-update">Verified feature release: <time datetime="{e(date)}">{e(date)}</time></p>' if date else ""
    return f'''
<article class="sim-card" id="{e(i)}" data-sim-id="{e(i)}" data-type="{e(x["type"])}">
  <img class="sim-shot" src="{e(img["url"])}" width="840" height="525" alt="{e(img["alt"])}" loading="lazy" decoding="async">
  <div class="sim-card-body">
    <div class="sim-label">{e(level.replace(" to ", "–"))}</div>
    <h3>{e(x["title"])}</h3>
    <p class="sim-description">{e(brief)}</p>
    <div class="sim-actions">{link(x["url"],"Launch",**{"class":"btn btn-solid sim-launch","aria-label":"Launch "+x["title"]})}{guide}</div>
    <details class="sim-details"><summary>Objectives &amp; resources</summary><div class="sim-detail-content">
    {f'<p>{e(x["description"])}</p>' if brief!=x["description"] else ''}
    <h4>Practice objectives</h4>
    {list_html(x["learningObjectives"])}
    {mode}
    <ul class="sim-category" aria-label="Topics">{"".join(f"<li>{e(t)}</li>" for t in x["categories"])}</ul>
    {update}
    {details}</div></details>
    {lesson_html(x)}
  </div>
</article>'''
# Derive compact public catalog, retaining nullable evidence rather than guesses.
fields=("id","title","url","canonicalUrl","description","type","categories","tags","learningObjectives","difficulty","difficultySource","difficultyRecommended","trainingModes","audience","audienceSource","prerequisites","prerequisiteSource","estimatedDuration","durationSource","availability","lastMeaningfulUpdate","lastMeaningfulUpdateSource","relatedCourses","relatedTemplates","relatedArticles","relatedSimulations","guide","lessonTools","widgetDefinitions","courseTitle")
pub=[]
for x in entries:
    assert valid(x["url"]), x["url"]
    if x.get("guide"):assert valid(x["guide"]["url"])
    for k in ("relatedCourses","relatedTemplates","relatedArticles"):
        for u in x.get(k,[]):assert valid(u),u
    for t in x.get("lessonTools",[]):assert valid(t["url"])
    img=x["screenshot"]
    asset = SITE / "img/simulators" / img["filename"]
    assert asset.is_file(), asset
    img["url"]="/img/simulators/"+img["filename"]
    img["captureSha256"]=hashlib.sha256(asset.read_bytes()).hexdigest()
    item={k:x[k] for k in fields if k in x}
    item["screenshot"]={"url":img["url"],"alt":img["alt"],"captureSha256":img["captureSha256"]}
    pub.append(item)
(DIR/"catalog.json").write_text(json.dumps({"schemaVersion":1,"baselineCommit":source["baselineCommit"],"entries":pub},ensure_ascii=False,separators=(",",":"))+"\n")
hub=(SITE/"learning-hub/index.html").read_text()
nav=re.search(r"<!-- pk-nav:start -->.*?<!-- pk-nav:end -->",hub,re.S).group()
foot=re.search(r"<!-- pk-footer:start -->.*?<!-- pk-footer:end -->",hub,re.S).group()
head=hub.split("</head>")[0].replace('<link rel="stylesheet" href="/search/search.css?v=1">', "")
head=head.replace("Learning Hub | Courses, Games, Templates and Articles","Industrial Simulation Center | Praise Koobee").replace("Lean courses, 3D games, simulations, templates, a glossary and articles for people who run or improve complex operations.","Launch 35 industrial simulators, laboratories and Lean games. Explore authentic manufacturing environments, engineering experiments and interactive course activities.").replace("https://praisekoobee.com/learning-hub/","https://praisekoobee.com/simulators/").replace("Find it, learn it, practise it.","Industrial Simulation Center")
head+='\n<link rel="stylesheet" href="/simulators/center.css?v=3">\n<link rel="stylesheet" href="/simulators/discovery.css?v=3">\n</head>'
rows=[]
for typ,slug,title,desc,route,overview in groups:
    cards=[x for x in entries if x["type"]==typ]
    rows.append(f'<section class="sim-group" id="{slug}" aria-labelledby="{slug}-heading"><div class="sim-group-heading"><div><p class="eyebrow">{len(cards)} launch destinations</p><h2 id="{slug}-heading">{title}</h2><p>{desc}</p></div>{link(route,overview,**{"class":"sim-overview"}) if route else ""}</div><div class="sim-grid">{"".join(card(x) for x in cards)}</div></section>')
# Optional learning sequences from the existing published simulations. Each
# sequence is suggested editorial guidance rather than an enrollment constraint.
pathways=[
    ("Lean fundamentals", "Learn how a flow system behaves; practise workplace organization, takt and production flow.",
      ["embedded-eight-wastes-and-flow","5s-workplace","takt-time-challenge","one-piece-flow","lean-factory-floor","value-stream-map"]),
    ("Quality & statistical engineering", "Establish trustworthy measurements, monitor stability, analyze effects and confirm an improvement.",
      ["msa-lab","spc-lab","statistical-engineering-lab","inference-lab","doe-lab","precision-launch"]),
    ("Maintenance & reliability", "Understand equipment losses, investigate failure data, then manage a simulated maintenance program.",
      ["embedded-total-productive-maintenance","reliability-lab","monte-carlo-lab","reliabilityworks"]),
    ("Flow & supply chain", "Map a value stream, control releases, reduce changeovers and compare replenishment decisions.",
      ["embedded-value-stream-mapping","embedded-pull-kanban-and-heijunka","smed-changeover","heijunka-production-leveling","supply-chain-lab"]),
    ("Operations leadership", "Measure plant performance, manage operational tradeoffs, then prioritize improvement portfolios.",
      ["embedded-oee-ooe-and-teep","oee-lab","lean-factory-floor","plant-manager","run-the-funnel"])
]
pathways_html='<section class="sim-sequences" aria-labelledby="sim-path-heading"><p class="eyebrow">Recommended learning sequences</p><h2 id="sim-path-heading">Choose a path through the simulations</h2><p>These are optional practice sequences, not course prerequisites. Select any application at any time.</p><div class="sim-sequence-grid">'
for title,desc,items in pathways:
    assert all(i in lookup for i in items)
    pathways_html+=f'<details class="sim-sequence"><summary>{e(title)} <span>{len(items)} steps</span></summary><p>{e(desc)}</p><ol>'+''.join(f'<li><a href="#{e(i)}">{e(lookup[i]["title"])}</a></li>' for i in items)+'</ol></details>'
pathways_html+='</div></section>'
controls_html='''<section class="sim-discovery" id="sim-discovery" aria-labelledby="sim-find-heading" hidden>
  <h2 id="sim-find-heading">Find a simulation</h2>
  <p class="sim-discovery-intro">Search by name, acronym or a problem you want to solve.</p>
  <form id="sim-filter-form" role="search" aria-label="Search industrial simulations">
    <div class="sim-filter-query"><label for="sim-query">Search simulations</label><input type="search" id="sim-query" name="q" maxlength="160" enterkeyhint="search" placeholder="OEE, gage R&amp;R, downtime" autocomplete="off" aria-controls="sim-filter-results"><button type="submit" class="sim-tool-button sim-submit">Search</button></div>
    <div class="sim-filter-selects">
      <div><label for="sim-category">Engineering topic</label><select id="sim-category" name="category"><option value="">All topics</option></select></div>
      <div><label for="sim-level">Suggested level</label><select id="sim-level" name="difficulty"><option value="">All levels</option></select></div>
      <div><label for="sim-type">Application type</label><select id="sim-type" name="type"><option value="">All types</option></select></div>
      <div><label for="sim-view">Show</label><select id="sim-view" name="view"><option value="all">All applications</option><option value="favorites">My favorites</option><option value="recent">Recently launched</option><option value="updated">Verified recent updates</option></select></div>
    </div>
    <div class="sim-filter-actions"><button type="button" id="sim-clear" class="sim-tool-button">Clear filters</button><button type="button" id="sim-share" class="sim-tool-button">Copy filter link</button><span id="sim-share-status" role="status"></span></div>
    <div class="sim-share-fallback" id="sim-share-fallback" hidden><label for="sim-share-url">Copy this link manually</label><input id="sim-share-url" type="url" readonly></div>
  </form>
  <p class="sim-storage-note" id="sim-storage-note">Favorites and recently launched items are saved only in this browser. A copied filter link never includes your personal saved items or course progress.</p>
  <p class="sim-results-status" id="sim-results-status" role="status" aria-live="polite" aria-atomic="true">{len(entries)} launch destinations</p>
</section>'''
controls_html=controls_html.replace("{len(entries)}",str(len(entries)))
results_html='''<section class="sim-filter-results" id="sim-filter-results" aria-labelledby="sim-results-heading" hidden>
  <h2 id="sim-results-heading" tabindex="-1">Filtered simulations</h2>
  <p id="sim-empty-results" hidden></p>
  <button type="button" id="sim-edit" class="sim-tool-button">Edit search and filters</button>
  <div class="sim-grid" id="sim-results-grid"></div>
</section>'''
page=f'''{head}
<body data-route="simulators">
{nav}
<main id="main">
<header class="pk-page pk-dark-hero sim-hero"><div class="wrap">
  <p class="eyebrow">Learning Hub / Industrial Simulation Center</p>
  <h1>Industrial <em>Simulation Center</em></h1>
  <p class="lede">Run a production line, investigate a defect or plan a repair. Choose a collection or search all {len(entries)} simulations.</p>
  <nav aria-label="Simulation collections" class="sim-jump"><a href="#management-simulators"><strong>2</strong><span>Management simulators</span></a><a href="#engineering-labs"><strong>11</strong><span>Engineering labs</span></a><a href="#lean-games"><strong>10</strong><span>Lean games</span></a><a href="#course-simulators"><strong>12</strong><span>Course simulators</span></a></nav>
  <p class="sim-note">Each simulation opens independently. Start at any level.</p>
</div></header>
<div class="wrap sim-directory" id="sim-directory">
{controls_html}
{results_html}
{pathways_html}
{"".join(rows)}
<p class="sim-return"><a href="/learning-hub/">← Back to Learning Hub</a></p>
</div>
</main>
{foot}
<script src="/nav.js"></script>
<script src="/theme.js"></script>
<script type="module" src="/simulators/discovery.mjs?v=3"></script>
</body>
</html>'''
(DIR/"index.html").write_text("\n".join(line.rstrip() for line in page.splitlines())+"\n")
print("Built",len(entries),"destinations;",sum(len(x.get("lessonTools",[])) for x in entries),"lesson links")
