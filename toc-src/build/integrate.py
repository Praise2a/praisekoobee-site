"""Adds the Theory of Constraints course to the site: menu entry 11 under Lean Sensei (desktop and mobile) on every page that
already lists Jishuken, a card on the Lean Sensei landing page and an entry in sitemap.xml. Idempotent.
Glossary pages (library/glossary/) are left alone: the glossary build takes its menu from lean-sensei/index.html, so the entry
appears there at the next glossary build.
Run from the repository root, then rebuild the course with build_toc.py (its shell comes from the Jishuken page)."""
import glob, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = os.path.join(R, 'praisekoobee-github-pages')
URL = '/lean-sensei/theory-of-constraints/'
DESK_A = '<a class="ch" href="/lean-sensei/jishuken/"><b>10</b>Jishuken</a>'
DESK_B = DESK_A + '<a class="ch" href="' + URL + '"><b>11</b>Theory of Constraints</a>'
MOB_A = '<a href="/lean-sensei/jishuken/"><b>10</b>Jishuken</a>'
MOB_B = MOB_A + '<a href="' + URL + '"><b>11</b>Theory of Constraints</a>'
n = 0
for f in sorted(glob.glob(os.path.join(SITE, '**', 'index.html'), recursive=True)):
    rel = os.path.relpath(f, SITE).replace(os.sep, '/')
    if rel.startswith('library/') or rel.startswith('lean-sensei/theory-of-constraints/'):
        continue
    t = open(f, encoding='utf8').read()
    if URL in t and 'Theory of Constraints</a>' in t:
        continue
    if DESK_A not in t and MOB_A not in t:
        continue
    assert t.count(DESK_A) == 1 and t.count(MOB_A) == 1, rel
    t = t.replace(DESK_A, DESK_B).replace(MOB_A, MOB_B)
    open(f, 'w', encoding='utf8').write(t); n += 1
print('menus patched', n)

# landing page card, after topic 10
LP = os.path.join(SITE, 'lean-sensei', 'index.html'); t = open(LP, encoding='utf8').read()
CARD = '''
      <!-- topic 11 -->
      <article class="lsx-card" data-n="11" data-track="Flow" data-fmt="Interactive module" data-search="theory of constraints toc goldratt constraint bottleneck five focusing steps identify exploit subordinate elevate drum buffer rope dbr s-dbr buffer management penetration throughput accounting throughput per constraint minute product mix linear programming thinking processes current reality tree evaporating cloud future reality tree prerequisite tree transition tree critical chain ccpm factory simulator 3d steel cell constraint migration conwip kanban little's law kingman">
        <div class="lsx-top"><span class="lsx-num">11</span><span class="lsx-fmt">Interactive module</span></div>
        <p class="lsx-track">Flow</p>
        <h3><a href="/lean-sensei/theory-of-constraints/">Theory of Constraints</a></h3>
        <p class="lsx-hook">Find what limits the whole plant, get the most from it, make everything else follow it, and know when to spend money on it. With a 3D factory simulator.</p>
        <ul class="lsx-chips" aria-label="Key calculations"><li>Throughput per constraint minute</li><li>Buffer penetration</li><li>Payback on elevation</li></ul>
        <details class="lsx-more"><summary>What is inside</summary><div class="lsx-det"><div><h4>Concepts</h4><ul><li>Constraints, bottlenecks and capacity-constrained resources, and how to tell them apart from evidence</li><li>The Five Focusing Steps, Drum-Buffer-Rope, Simplified DBR and buffer management</li><li>Throughput accounting, product mix with more than one constraint, the Thinking Processes and Critical Chain</li></ul></div><div><h4>Practice</h4><ul><li>A discrete-event simulator of a six-stage steel cell in real-time 3D, with eight modes</li><li>Twenty activities, eight case studies, twenty templates and a Thinking Processes studio</li><li>Ten graded levels and a capstone</li></ul></div></div></details>
        <a class="lsx-go" href="/lean-sensei/theory-of-constraints/">Open the module <span aria-hidden="true">&rarr;</span></a>
      </article>'''
if 'data-n="11"' not in t:
    anchor = '<a class="lsx-go" href="/lean-sensei/jishuken/">Open the module <span aria-hidden="true">&rarr;</span></a>\n      </article>'
    assert t.count(anchor) == 1
    t = t.replace(anchor, anchor + CARD); open(LP, 'w', encoding='utf8').write(t); print('landing card added')

# sitemap
SM = os.path.join(SITE, 'sitemap.xml'); t = open(SM, encoding='utf8').read()
if 'theory-of-constraints' not in t:
    a = '    <loc>https://praisekoobee.com/lean-sensei/jishuken/</loc>\n    <lastmod>'
    i = t.index(a); j = t.index('</url>', i) + len('</url>')
    t = t[:j] + '\n  <url>\n    <loc>https://praisekoobee.com/lean-sensei/theory-of-constraints/</loc>\n    <lastmod>2026-12-23</lastmod>\n  </url>' + t[j:]
    open(SM, 'w', encoding='utf8').write(t); print('sitemap entry added')
