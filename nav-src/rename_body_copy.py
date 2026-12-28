#!/usr/bin/env python3
"""Replaces legacy framework names in the visible text of selected pages with the function-first names (idempotent).
Run last, after build_all.sh and build_pages.py:  python3 -I nav-src/rename_body_copy.py praisekoobee-github-pages
Pages: home, About, Advisory, self-assessment, Q&A, Learning Hub index. Not touched: framework page bodies (mechanics keep their own vocabulary),
articles, case studies, Engineering Lab, games, courses. Menus, footer and framework cards come from fw_names.py.
The first mention on a page keeps the old name in brackets, so a reader can match old and new.
"""
import os, re, sys
ROOT = sys.argv[1] if len(sys.argv) > 1 else 'praisekoobee-github-pages'
PAGES = ['index.html', 'about/index.html', 'advisory/index.html', 'assessment/index.html', 'library/qa/index.html', 'learning-hub/index.html']
G = r'(?<!formerly )(?<!powered by )(?<!\()(?<!article on )'
RULES = [  # (pattern, new name, bracket added on first mention)
    (G + r'(?:The |the )?G-Framework', 'Dual-Funnel Stage-Gate System', ' (G-Framework)'),
    (G + r'DIFT Index', 'DIFT Downtime Index', ''),
    (G + r'PROFIT(?: framework)?', 'One-Page Gate Case', ' (powered by PROFIT)'),
    (G + r'PETROL(?: feasibility checklist)?', 'G2 Readiness Filter', ' (formerly PETROL)'),
    (G + r'H\.I\.G\.H\.E\.R\. S\.I\.D\.', 'Connected-Plant Maturity Model', ' (H.I.G.H.E.R. S.I.D.)'),
    (G + r'POST AT LAB', 'Actionable KPI Architecture', ' (POST AT LAB)'),
    (G + r'(?:The |the )?4D Approach', '4D Capital Revalidation Protocol', ' (4D Approach)'),
]
SKIP = re.compile(r'(<!-- pk-nav:start -->.*?<!-- pk-nav:end -->|<!-- pk-footer:start -->.*?<!-- pk-footer:end -->|<(?:button|a) class="pk-fw".*?</(?:button|a)>|<(?:script|style|title)\b.*?</(?:script|style|title)>|<[^>]+>)', re.S)

def convert(s):
    seen = set()
    parts = SKIP.split(s)
    for i in range(0, len(parts), 2):          # even parts are text
        t = parts[i]
        for n, (pat, new, br) in enumerate(RULES):
            def rep(m, n=n, new=new, br=br):
                g = m.group(0)
                art = g[:4] if g.startswith(('The ', 'the ')) else ''
                first = n not in seen
                seen.add(n)
                return art + new + (br if first else '')
            t = re.sub(pat, rep, t)
        parts[i] = t
    out = ''.join(parts)
    # grammar: article in the middle of a sentence, and links split the text, so work on the whole document
    out = re.sub(r'(?<=[a-z] )((?:<[^>]+>)*)The (Dual-Funnel)', r'\1the \2', out)
    out = re.sub(r'\b(and |why )((?:<[^>]+>)*)(One-Page Gate Case \(powered by PROFIT\)|G2 Readiness Filter runs)', r'\1the \2\3', out)
    return out

for rel in PAGES:
    p = os.path.join(ROOT, rel)
    s = open(p, encoding='utf-8').read()
    o = convert(s)
    if o != s:
        open(p, 'w', encoding='utf-8').write(o); print('renamed text in', rel)

# self-assessment script: link labels in its recommendation lists
JS = {"['DIFT Index'": "['DIFT Downtime Index'", "['PETROL'": "['G2 Readiness Filter (formerly PETROL)'", "['POST AT LAB'": "['Actionable KPI Architecture (POST AT LAB)'",
      "['PROFIT'": "['One-Page Gate Case (powered by PROFIT)'", "['The G-Framework (stage G5)'": "['Dual-Funnel Stage-Gate System (G-Framework, stage G5)'",
      "['The G-Framework'": "['Dual-Funnel Stage-Gate System (G-Framework)'"}
p = os.path.join(ROOT, 'assessment', 'assess.js')
s = open(p, encoding='utf-8').read(); o = s
for a, b in JS.items(): s = s.replace(a, b)
if s != o:
    open(p, 'w', encoding='utf-8').write(s); print('renamed labels in assessment/assess.js')
