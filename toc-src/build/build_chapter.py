"""Build one rebuilt chapter onto a copy of the LIVE page.
Usage: python3 build_chapter.py <live-page.html> <engine-dir> <chapter-src-dir> <out-dir> <slug> <route> <eyebrow> <h1-html> <lead> <chapter-js-prefix>
- The live page is the shell: head, menu, footer and its inline scripts are kept as they are.
- Only the article body is replaced. The original previous/up links are kept below the module.
- Scripts and css go to <out>/lean-sensei/<slug>/ls/
"""
import sys, os, re, shutil
LIVE, ENG, SRC, OUT, SLUG, ROUTE, EYEBROW, H1, LEAD, PFX = sys.argv[1:11]
SCRIPTS = open(os.path.join(SRC, 'scripts.txt')).read().split()
t = open(LIVE, encoding='utf-8').read()
head_end = t.index('</head>')
head = t[:head_end] + '<link rel="stylesheet" href="ls/ls.css">\n'
rest = t[head_end:]
a = rest.index('<article class="page" id="view-%s">' % ROUTE); b = rest.index('</article>', a) + len('</article>')
old = rest[a:b]
i = old.find('<div class="pager')
pager = ''
if i >= 0:
    j = old.index('</div>', i) + len('</div>')
    pager = old[i:j]
article = '''<article class="page" id="view-%s">
  <div class="wrap">
    <a class="back" href="/lean-sensei/">&larr; Lean Sensei</a>
    <div id="jd-root">
      <div id="jd-main" role="main" aria-label="%s training">
        <p class="eyebrow">%s</p>
        <h1 class="jd-h1">%s</h1>
        <p class="jd-lead">%s</p>
        <noscript><p class="jd-flash">This module is interactive and needs JavaScript.</p></noscript>
        <p class="jd-sub">Loading the training dashboard&hellip;</p>
      </div>
    </div>
    %s
  </div>
</article>''' % (ROUTE, PFX, EYEBROW, H1, LEAD, pager)
rest = rest[:a] + article + rest[b:]
tags = ''.join('<script src="ls/%s"></script>\n' % s for s in SCRIPTS) + '<script>JD.ui.start(document.getElementById("jd-main"));</script>\n'
rest = rest.replace('</body>', tags + '</body>', 1)
page = head + rest
d = os.path.join(OUT, 'lean-sensei', SLUG); os.makedirs(os.path.join(d, 'ls'), exist_ok=True)
open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page)
for s in SCRIPTS + ['ls.css']:
    p = os.path.join(SRC, 'src', s)
    if not os.path.exists(p): p = os.path.join(ENG, s)
    assert os.path.exists(p), s
    shutil.copy(p, os.path.join(d, 'ls', s))
print('built', d, len(SCRIPTS), 'scripts')
