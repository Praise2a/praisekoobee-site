#!/usr/bin/env python3
"""Builds /learning-hub/articles/ (index) and each article page, plus /article.css.
Run:  python3 -I article-src/build_articles.py praisekoobee-github-pages [--publish]
then: python3 -I nav-src/build_nav.py praisekoobee-github-pages   (adds nav and footer)
Without --publish, pages carry noindex and the DRAFT banner, and the gap boxes show.
With --publish, the build stops if any GAP box is left, and removes the banner and noindex.
Add an article: append to ARTICLES (slug, title, dek, topic, date, minutes, body_html, refs_html).
"""
import os, re, sys, importlib.util

ROOT = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else 'praisekoobee-github-pages'
SITE = 'https://praisekoobee.com'
HERE = os.path.dirname(os.path.abspath(__file__))

spec = importlib.util.spec_from_file_location('slip', os.path.join(HERE, 'article_slip_back.py'))
slip = importlib.util.module_from_spec(spec); spec.loader.exec_module(slip)
spec2 = importlib.util.spec_from_file_location('plist', os.path.join(HERE, 'article_project_list.py'))
plist = importlib.util.module_from_spec(spec2); spec2.loader.exec_module(plist)
spec3 = importlib.util.spec_from_file_location('bcase', os.path.join(HERE, 'article_business_case.py'))
bcase = importlib.util.module_from_spec(spec3); spec3.loader.exec_module(bcase)
spec4 = importlib.util.spec_from_file_location('oeew', os.path.join(HERE, 'article_oee_week.py'))
oeew = importlib.util.module_from_spec(spec4); spec4.loader.exec_module(oeew)
spec5 = importlib.util.spec_from_file_location('fel', os.path.join(HERE, 'article_fel.py'))
fel = importlib.util.module_from_spec(spec5); spec5.loader.exec_module(fel)
spec6 = importlib.util.spec_from_file_location('capex', os.path.join(HERE, 'article_capex_deliverables.py'))
capex = importlib.util.module_from_spec(spec6); spec6.loader.exec_module(capex)
ARTICLES = [slip.ARTICLE, plist.ARTICLE, bcase.ARTICLE, oeew.ARTICLE, fel.ARTICLE, capex.ARTICLE]
ARTICLES[:0] = __import__("runpy").run_path(os.path.join(HERE, "executive.py"))["ESSAYS"]
# An article with draft=True is built as a noindex draft with a banner, and is left out of the index and sitemap.
# Remove draft (or set False) to publish it.

HEAD = '''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%(title)s | Praise Koobee</title>
<meta name="description" content="%(desc)s">
<meta name="author" content="Praise Koobee">
<meta name="robots" content="%(robots)s">
<meta name="theme-color" content="#131110">
<link rel="canonical" href="%(site)s%(path)s">
<meta property="og:url" content="%(site)s%(path)s">
<meta property="og:site_name" content="Praise Koobee">
<meta property="og:type" content="%(ogtype)s">
<meta property="og:title" content="%(title)s | Praise Koobee">
<meta property="og:description" content="%(desc)s">
<meta property="og:locale" content="en_CA">
<meta name="twitter:card" content="summary">
<link rel="icon" href="data:image/svg+xml,%%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%%3E%%3Crect width='64' height='64' fill='%%23131110'/%%3E%%3Crect x='5' y='5' width='54' height='54' fill='none' stroke='%%23C9A961' stroke-width='2'/%%3E%%3Ctext x='32' y='44' font-family='Georgia,Times,serif' font-size='30' letter-spacing='1' fill='%%23C9A961' text-anchor='middle'%%3EPK%%3C/text%%3E%%3C/svg%%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<script>(function(){try{var t=localStorage.getItem("pk-theme"),q=location.search.match(/[?&]theme=(light|dark)/);if(q){t=q[1];localStorage.setItem("pk-theme",t)}if(t==="light")document.documentElement.setAttribute("data-theme","light")}catch(e){}})()</script>
<link rel="stylesheet" href="/pk.css">
<link rel="stylesheet" href="/article.css">
<link rel="stylesheet" href="/theme.css">
%(extra)s</head>
<body data-route="learning-hub">
<nav class="nav"></nav>
%(body)s
<footer></footer>
<script src="/nav.js"></script>
<script src="/pk.js"></script>
<script src="/theme.js"></script>
</body>
</html>
'''

CSS = r'''/* Article pages under /learning-hub/articles/. Uses the site variables, so the light look comes from theme.css. */
.ar-head{padding:64px 0 8px}
.ar-col{max-width:720px;margin:0 auto;padding:0 24px}
.ar-crumb{font-size:.72rem;letter-spacing:.16em;text-transform:uppercase;color:var(--t4)}
.ar-crumb a{text-decoration:none;color:var(--t3)}
.ar-crumb a:hover{color:var(--accent)}
.ar-head h1{margin-top:18px;font-size:clamp(2.3rem,5vw,3.6rem);max-width:20ch}
.ar-dek{margin-top:22px;font-family:var(--display);font-size:clamp(1.3rem,2.2vw,1.65rem);line-height:1.38;color:var(--t2);font-weight:300}
.ar-meta{display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:26px;padding:14px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line);font-size:.8rem;color:var(--t4);letter-spacing:.04em}
.ar-meta b{color:var(--paper);font-weight:500}
.ar-draft{margin:26px 0 0;padding:14px 18px;border:1px dashed var(--accent);color:var(--t2);font-size:.9rem;background:var(--panel)}
.ar-draft b{color:var(--accent);letter-spacing:.14em;text-transform:uppercase;font-size:.7rem;margin-right:8px}
.ar-body{padding:30px 24px 70px;font-size:1.06rem;line-height:1.75}
.ar-body h2{font-size:clamp(1.7rem,3vw,2.2rem);margin:58px 0 16px;line-height:1.15}
.ar-body p{margin:0 0 1.15em;color:var(--t1)}
.ar-body a{color:var(--accent);text-underline-offset:3px}
.ar-body ol,.ar-body ul{padding-left:1.25em;margin:0 0 1.2em;color:var(--t1)}
.ar-body li{margin:0 0 .6em;padding-left:.2em}
.ar-body li::marker{color:var(--accent)}
.ar-pull{margin:36px 0;padding:6px 0 6px 24px;border-left:2px solid var(--accent);font-family:var(--display);font-size:clamp(1.6rem,3vw,2.15rem);line-height:1.22;font-weight:300;color:var(--paper)}
.ar-keys{list-style:none;padding:0!important;margin:26px 0 30px!important;border-top:1px solid var(--line)}
.ar-keys li{display:grid;grid-template-columns:132px 1fr;gap:18px;padding:16px 0!important;margin:0!important;border-bottom:1px solid var(--line)}
.ar-keys b{font-family:var(--display);font-size:1.35rem;font-weight:500;color:var(--accent);line-height:1.2}
.ar-keys span{color:var(--t1)}
@media (max-width:560px){.ar-keys li{grid-template-columns:1fr;gap:4px}}
.ar-gap{margin:28px 0;padding:18px 22px;background:var(--panel);border:1px dashed var(--accent);font-size:.95rem;color:var(--t2)}
.ar-gap .tag{display:block;font-size:.68rem;letter-spacing:.2em;text-transform:uppercase;color:var(--accent);font-weight:600;margin-bottom:8px}
.ar-gap p{margin:0 0 .6em;color:var(--t2)}
.ar-gap p:last-child{margin-bottom:0}
.ar-two{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:16px 0}.ar-two>div{background:var(--panel);padding:14px 18px;border-left:2px solid var(--steel)}.ar-two h4{font-family:'IBM Plex Sans',sans-serif;font-size:.68rem;letter-spacing:.16em;text-transform:uppercase;color:var(--t4);font-weight:600;margin:0 0 10px}.ar-two ul{margin:0;padding-left:1.1em;font-size:.93rem;color:var(--t2)}.ar-two li{margin:0 0 .5em}.ar-dec{margin:6px 0 14px;color:var(--t2)}.ar-dec b,.ar-sub{color:var(--accent)}.ar-sub{font-size:.68rem;letter-spacing:.16em;text-transform:uppercase;font-weight:600;margin:18px 0 6px}.ar-note{font-size:.93rem;color:var(--t3);margin:10px 0 0}@media(max-width:720px){.ar-two{grid-template-columns:1fr}}
.ar-tbl{overflow-x:auto;margin:26px 0}.ar-tbl table{border-collapse:collapse;width:100%;min-width:620px;font-size:.92rem}.ar-tbl th,.ar-tbl td{border-bottom:1px solid var(--line);padding:10px 12px;text-align:left;vertical-align:top;color:var(--t2)}.ar-tbl th{font-size:.68rem;letter-spacing:.16em;text-transform:uppercase;color:var(--t4);font-weight:600}
.ar-ill{margin:28px 0;padding:18px 22px;background:var(--panel);border-left:2px solid var(--steel);font-size:.97rem}
.ar-ill .tag{display:block;font-size:.68rem;letter-spacing:.2em;text-transform:uppercase;color:var(--t4);font-weight:600;margin-bottom:8px}
.ar-ill p{margin:0 0 .6em;color:var(--t2)}
.ar-ill p:last-child{margin:0}
.ar-refs{margin-top:50px;padding-top:26px;border-top:1px solid var(--line);font-size:.9rem;color:var(--t3)}
.ar-refs h2{font-family:var(--body);font-size:.7rem!important;letter-spacing:.2em;text-transform:uppercase;color:var(--t4);margin:0 0 14px!important;font-weight:600}
.ar-refs ol{padding-left:1.3em}
.ar-refs li{margin-bottom:.7em}
.ar-next{margin-top:44px;padding:24px 26px;background:var(--panel);border:1px solid var(--line);border-left:2px solid var(--accent)}
.ar-next h3{font-size:1.5rem;margin-bottom:8px}
.ar-next p{font-size:.95rem;color:var(--t3);margin:0 0 14px}
.ar-next .links{display:flex;gap:10px 22px;flex-wrap:wrap}
.ar-next a{color:var(--accent);font-size:.7rem;letter-spacing:.16em;text-transform:uppercase;text-decoration:none;font-weight:500}
.ar-next a:hover{text-decoration:underline}
/* index */
.ar-list{list-style:none;margin:30px 0 0;padding:0;border-top:1px solid var(--line)}
.ar-list li{border-bottom:1px solid var(--line)}
.ar-list a{display:grid;grid-template-columns:150px 1fr auto;gap:8px 28px;padding:26px 0;text-decoration:none;align-items:start}
.ar-list .k{font-size:.7rem;letter-spacing:.18em;text-transform:uppercase;color:var(--accent);font-weight:500;padding-top:6px}
.ar-list h3{font-size:1.7rem;line-height:1.15}
.ar-list p{margin-top:8px;color:var(--t3);font-size:.97rem;max-width:62ch}
.ar-list .m{font-size:.78rem;color:var(--t4);padding-top:8px;white-space:nowrap}
.ar-list a:hover h3,.ar-list a:focus-visible h3{color:var(--accent)}
@media (max-width:760px){.ar-list a{grid-template-columns:1fr}.ar-list .m{padding-top:0}}
:root[data-theme="light"] .ar-body a,:root[data-theme="light"] .ar-crumb a:hover,:root[data-theme="light"] .ar-next a{color:var(--atext,#74551F)}
:root[data-theme="light"] .ar-keys b,:root[data-theme="light"] .ar-gap .tag,:root[data-theme="light"] .ar-draft b,:root[data-theme="light"] .ar-list .k{color:var(--atext,#74551F)}
:root[data-theme="light"] .ar-gap,:root[data-theme="light"] .ar-draft{border-color:var(--atext,#74551F)}
:root[data-theme="light"] .ar-list a:hover h3{color:var(--atext,#74551F)}
@media print{nav,footer,.ar-next,.ar-draft{display:none!important}}
'''


def fmt_date(d):
    import datetime
    return datetime.date.fromisoformat(d).strftime('%B %-d, %Y')


def article_page(a):
    gaps = a['body'].count('class="ar-gap"')
    PUBLISH = not a.get('draft')
    if PUBLISH and gaps:
        sys.exit('Refusing to publish: %d GAP box(es) left in %s' % (gaps, a['slug']))
    draft = '' if PUBLISH else ('<p class="ar-draft"><b>Draft for review</b>Not published. This page is hidden from search engines until it is published.</p>')
    body = f'''<main id="main">
<header class="ar-head"><div class="ar-col">
  <p class="ar-crumb"><a href="/learning-hub/">Learning Hub</a> &nbsp;/&nbsp; <a href="/learning-hub/articles/">Articles</a></p>
  <h1>{a['title']}</h1>
  <p class="ar-dek">{a['dek']}</p>
  <div class="ar-meta"><span><b>Praise Koobee</b></span><span>{a['topic']}</span><span>{fmt_date(a['date'])}</span><span>{a['minutes']} min read</span></div>
  {draft}
</div></header>
<article class="ar-col ar-body">
{a['body']}
<section class="ar-refs" aria-labelledby="refs"><h2 id="refs">Sources</h2>
{a['refs']}
</section>
<aside class="ar-next"><h3>Related on this site</h3>
<p>{a['next_text']}</p>
<div class="links">{a['next_links']}</div></aside>
</article>
</main>'''
    ld = '' if not PUBLISH else '<script type="application/ld+json">{"@context":"https://schema.org","@type":"Article","headline":%s,"author":{"@type":"Person","name":"Praise Koobee"},"datePublished":"%s","mainEntityOfPage":"%s%s"}</script>\n' % (
        __import__('json').dumps(re.sub('<[^>]+>', '', a['title'])), a['date'], SITE, a['path'])
    return HEAD % dict(title=re.sub('<[^>]+>', '', a['title']), desc=a['desc'], robots='index, follow, max-snippet:-1, max-image-preview:large' if PUBLISH else 'noindex, nofollow',
                       site=SITE, path=a['path'], ogtype='article', extra=ld, body=body)


def index_page():
    rows = ''
    for a in [x for x in ARTICLES if not x.get('draft')]:
        rows += ('<li><a href="%s"><span class="k">%s</span><div><h3>%s</h3><p>%s</p></div><span class="m">%s &middot; %d min</span></a></li>\n'
                 % (a['path'], a['topic'], a['title'], a['dek'], fmt_date(a['date']), a['minutes']))
    body = f'''<main id="main">
<header class="pk-page"><div class="wrap">
  <p class="eyebrow">Learning Hub</p>
  <h1>Articles</h1>
  <p class="lede">Longer writing on strategy deployment and operational excellence. Each piece says what it rests on, where it breaks, and what is still unmeasured. For shorter notes, subscribe to <a href="/learning-hub/#brief" style="color:var(--accent)">The Operating Brief</a>.</p>
</div></header>
<section class="pk-sec first"><div class="wrap">
<ul class="ar-list">
{rows}</ul>
</div></section>
</main>'''
    return HEAD % dict(title='Articles', desc='Longer writing on strategy deployment, sustainment and operational excellence.',
                       robots='index, follow', site=SITE, path='/learning-hub/articles/', ogtype='website', extra='', body=body)


def write(p, s):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8').write(s)


write(os.path.join(ROOT, 'article.css'), CSS)
write(os.path.join(ROOT, 'learning-hub', 'articles', 'index.html'), index_page())
for a in ARTICLES:
    write(os.path.join(ROOT, a['path'].strip('/'), 'index.html'), article_page(a))
print('articles written')
