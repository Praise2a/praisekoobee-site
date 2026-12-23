"""Build the Theory of Constraints academy page from the live Jishuken page (the shell: head, menu, footer and inline scripts).
Usage: python3 toc-src/build/build_toc.py            (run from the repository root)
- Only the article body, the page title and meta tags, and the script list are replaced. The menu is whatever the live shell has,
  so a menu change made elsewhere (for example the glossary) is picked up by rebuilding after pulling main.
- Scripts are listed in toc-src/scripts.txt. Engine files come from toc-src/engine, chapter files from toc-src/src.
- ls.css = engine ls.css + src/jk.css + src/tc.css.
- three.js is loaded with an import map from /lean-games/vendor/three/ (not copied)."""
import os, re, shutil, sys, json
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = os.path.join(R, 'praisekoobee-github-pages'); SRC = os.path.join(R, 'toc-src')
SLUG = 'theory-of-constraints'; URL = 'https://praisekoobee.com/lean-sensei/%s/' % SLUG
TITLE = 'Theory of Constraints, managing the system by its constraint. | Praise Koobee'
DESC = ('Theory of Constraints training in ten levels: constraints and systems thinking, the Five Focusing Steps, Drum-Buffer-Rope, '
        'throughput accounting, the Thinking Processes, a real-time 3D factory simulator, eight manufacturing cases, Critical Chain and leadership. '
        'All example data is illustrative.')
shell = open(os.path.join(SITE, 'lean-sensei', 'jishuken', 'index.html'), encoding='utf-8').read()
t = shell
def sub1(pat, rep, s, flags=0):
    n = re.subn(pat, rep, s, count=1, flags=flags)
    assert n[1] == 1, 'pattern not found: ' + pat
    return n[0]
t = sub1(r'<title>.*?</title>', '<title>%s</title>' % TITLE, t, re.S)
t = sub1(r'<meta name="description" content="[^"]*">', '<meta name="description" content="%s">' % DESC, t)
t = sub1(r'<link rel="canonical" href="[^"]*">', '<link rel="canonical" href="%s">' % URL, t)
t = sub1(r'<meta property="og:url" content="[^"]*">', '<meta property="og:url" content="%s">' % URL, t)
t = sub1(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="%s">' % TITLE, t)
t = sub1(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="%s">' % DESC, t)
t = sub1(r'<meta name="twitter:title" content="[^"]*">', '<meta name="twitter:title" content="%s">' % TITLE, t)
t = sub1(r'<meta name="twitter:description" content="[^"]*">', '<meta name="twitter:description" content="%s">' % DESC, t)
t = sub1(r'("position":3,"name":")[^"]*(")', r'\g<1>Theory of Constraints, managing the system by its constraint.\g<2>', t)
# styles and scripts of the shell chapter out, ours in
t = re.sub(r'<link rel="stylesheet" href="ls/ls\.css">', '', t)
t = re.sub(r'<script src="ls/[^"]*"></script>\n?', '', t)
t = re.sub(r'<script>JD\.ui\.start\([^<]*</script>\n?', '', t)
imap = '<script type="importmap">{"imports":{"three":"/lean-games/vendor/three/three.module.min.js","three/addons/":"/lean-games/vendor/three/addons/"}}</script>'
t = t.replace('</head>', '<link rel="stylesheet" href="ls/ls.css">' + imap + '\n</head>', 1)
a = t.index('<article class="page" id="view-'); b = t.index('</article>', a) + len('</article>')
route = re.search(r'<article class="page" id="view-([^"]+)"', t).group(1)
article = '''<article class="page" id="view-%s">
  <div class="wrap">
    <a class="back" href="/lean-sensei/">&larr; Lean Sensei</a>
    <div id="jd-root">
      <div id="jd-main" role="main" aria-label="Theory of Constraints training">
        <p class="eyebrow">Lean Sensei &middot; Interactive training module</p>
        <h1 class="jd-h1">Theory of Constraints, <em>managing the system by its constraint.</em></h1>
        <p class="jd-lead">Ten levels from what a constraint is to running a plant by it: systems thinking, the Five Focusing Steps, Drum-Buffer-Rope, throughput accounting, the Thinking Processes, a real-time 3D factory simulator, eight manufacturing cases, supply chain, Critical Chain and leadership. Progress is stored in this browser only. All example data is illustrative.</p>
        <noscript><p class="jd-flash">This module is interactive and needs JavaScript.</p></noscript>
        <p class="jd-sub">Loading the training dashboard&hellip;</p>
      </div>
    </div>
    <div class="pager wrap" style="padding-left:0;padding-right:0;max-width:none">
      <a href="/lean-sensei/jishuken/"><span class="lbl">Previous</span>Jishuken</a>
    </div>
  </div>
</article>''' % route
t = t[:a] + article + t[b:]
scripts = open(os.path.join(SRC, 'scripts.txt')).read().split()
tags = ''
for s in scripts:
    tags += ('<script type="module" src="ls/%s"></script>\n' % s) if s == 'tc-3d.js' else ('<script src="ls/%s"></script>\n' % s)
tags += '<script>JD.ui.start(document.getElementById("jd-main"));</script>\n'
t = t.replace('</body>', tags + '</body>', 1)
out = os.path.join(SITE, 'lean-sensei', SLUG); ls = os.path.join(out, 'ls')
if os.path.isdir(ls): shutil.rmtree(ls)
os.makedirs(ls)
open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(t)
for s in scripts:
    p = os.path.join(SRC, 'src', s)
    if not os.path.exists(p): p = os.path.join(SRC, 'engine', s)
    assert os.path.exists(p), s
    shutil.copy(p, os.path.join(ls, s))
css = ''.join(open(os.path.join(SRC, x), encoding='utf-8').read() + '\n' for x in ['engine/ls.css', 'src/jk.css', 'src/tc.css'])
open(os.path.join(ls, 'ls.css'), 'w', encoding='utf-8').write(css)
print('built', out, len(scripts), 'scripts, route', route)
