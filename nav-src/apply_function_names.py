#!/usr/bin/env python3
"""One-time migration (2026-12-27 trial): function-first names on the framework pages and the /frameworks/ overview.
Run once from the repo root:  python3 -I nav-src/apply_function_names.py praisekoobee-github-pages
Names, sub-labels and one-liners come from nav-src/fw_names.py. Page addresses do not change.
The home page is written by build_pages.py; menus by build_nav.py; titles and descriptions by build_seo.py.
"""
import os, re, sys, html
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fw_names as FN
ROOT = sys.argv[1] if len(sys.argv) > 1 else 'praisekoobee-github-pages'
esc = lambda x: html.escape(x, quote=True)

# 1. each framework page: h1, kicker with the legacy label, breadcrumb data
for slug, n in FN.NAMES.items():
    if slug == 'scale':
        continue
    p = os.path.join(ROOT, 'frameworks', slug, 'index.html')
    s = open(p, encoding='utf-8').read()
    s = re.sub(r'<h1>[^<]*</h1>', lambda m: '<h1>%s</h1>' % esc(n['name']), s, count=1)
    s = re.sub(r'(<p class="eyebrow">)([^<]*?)(?: &middot; [^<]*)?(</p>\s*<h1>)',
               lambda m: m.group(1) + m.group(2) + (' &middot; ' + esc(n['sub']) if n['sub'] else '') + m.group(3), s, count=1)
    s = re.sub(r'("position":2,"name":)"[^"]*"', lambda m: m.group(1) + '"%s"' % n['name'], s, 1)
    open(p, 'w', encoding='utf-8').write(s)

# 2. /frameworks/ overview (hand-edited page): swap the map for the tiered map from the home page, and tier the list
home = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
mp = home[home.index('<div class="pk-map'):home.index('\n    <a class="btn btn-ghost pk-more" href="/frameworks/">')]
# on /frameworks/ the cards only locate each framework; the full description is in the list below, so it appears once
mp = mp.replace('<div class="pk-map ">', '<div class="pk-map pk-compact">', 1)
for k in FN.CORE_ORDER:
    mp = mp.replace('<span>%s</span>' % esc(FN.NAMES[k]['line']), '<span>%s</span>' % esc(FN.NAMES[k]['tag']), 1)
p = os.path.join(ROOT, 'frameworks', 'index.html')
s = open(p, encoding='utf-8').read()
a = s.index('<div class="pk-map'); b = s.index('</div></section>', a)
s = s[:a] + mp.replace('<div class="pk-map ">', '<div class="pk-map ">', 1) + '\n' + s[b:]

PROB = {  # the problem each one was built for, as already published
 'g-framework': 'Too many initiatives started and too few finished.',
 'dift-index': 'The loudest breakdown beating the most expensive one.',
 'profit': 'A business case that makes the decision maker hunt for the answer.',
 'post-at-lab': 'A scorecard nobody trusts.',
 'petrol': 'An initiative that is technically sound and operationally impossible.',
 'higher-sid': 'Departments defending their own numbers instead of the plant as a system.',
 '4d-approach': 'Requirements that were fixed years before the doors open.',
 'scale': 'One yield target for many products, so the hard ones look like failures and the easy ones like wins.',
}
def row(k):
    n = FN.NAMES[k]
    sub = '<span class="k" style="display:block;margin-top:6px">%s</span>' % esc(n['sub']) if n['sub'] else ''
    return ('<li><div><span class="k">%s</span><h3><a href="%s">%s</a></h3>%s</div><div><p>%s</p><span class="pr">The problem: %s</span></div><a class="pk-link" href="%s">Open &rarr;</a></li>\n'
            % (esc(n['tag']), FN.url(k), esc(n['name']), sub, esc(n['line']), esc(PROB[k]), FN.url(k)))
a = s.index('<section class="pk-sec pk-block" id="frameworks">'); b = s.index('</section>', a) + len('</section>')
earlier = ('G-Framework (now the Dual-Funnel Stage-Gate System), DIFT Index (now the DIFT Downtime Index), PROFIT (the One-Page Gate Case), POST AT LAB (the Actionable KPI Architecture), '
           'PETROL (the G2 Readiness Filter), H.I.G.H.E.R. S.I.D. (the Connected-Plant Maturity Model) and the 4D Approach (the 4D Capital Revalidation Protocol)')
sec = '''<section class="pk-sec pk-block" id="frameworks"><div class="wrap">
  <div class="pk-head"><h2>The original frameworks</h2>
  <p class="lede">Four core operating systems and four supporting frameworks. Start with the problem you recognize.</p></div>
  <p class="pk-note">Earlier names, in case you meet them in older material: %s.</p>
  <h3 class="pk-tierh" id="core">%s</h3>
  <ul class="pk-rows">
%s  </ul>
  <h3 class="pk-tierh" id="supporting">%s</h3>
  <ul class="pk-rows">
%s  </ul>
</div></section>''' % (earlier, FN.CORE_TITLE, ''.join(row(k) for k in FN.CORE_ORDER), FN.SUPPORT_TITLE, ''.join(row(k) for k in FN.SUPPORT_ORDER))
s = s[:a] + sec + s[b:]
HOW = ('The Dual-Funnel Stage-Gate System, also called the G-Framework, is the centre. It applies the Asymmetric Funnel: a selection funnel that narrows from G0 to G2 into a WIP limit at G3, '
       'then a longer deployment funnel through G4 and G5. The other frameworks plug into the work around it, with planning before the gate, deployment through the rollout and execution behind the neck. '
       'Choose a framework to see where it acts on the funnel.')
s = re.sub(r'(<section class="pk-sec first pk-block" id="how-they-fit">.*?<p class="lede">).*?(</p>)', lambda m: m.group(1) + HOW + m.group(2), s, count=1, flags=re.S)
s = re.sub(r'(<span class="k">In production</span><h3>)[^<]*', r'\1Dual-Funnel Stage-Gate System (G-Framework)', s, count=1)
s = re.sub(r'(<span class="k">Worked example</span><h3>)[^<]*', r'\1DIFT Downtime Index', s, count=1)
s = re.sub(r'(<span class="k">In progress</span><h3>)[^<]*', r'\1One-Page Gate Case (PROFIT)', s, count=1)
s = s.replace('An article on PROFIT is in progress for ASQ&rsquo;s', 'An article on PROFIT, the method behind the One-Page Gate Case, is in progress for ASQ&rsquo;s', 1)
open(p, 'w', encoding='utf-8').write(s)
print('done')
