#!/usr/bin/env python3
"""One-time migration (2026-12-27): articles, the Operational Readiness case study and the portfolio-management leadership case study
use the function-first names, with the old name in brackets at first mention. Facts, figures and mechanics are untouched.
Where the text says what Praise built or used at the time, the old name stays and the new one follows ("PROFIT framework, now called ...").
Run once from the repo root:  python3 -I nav-src/rename_articles.py praisekoobee-github-pages
Not touched: the SCALE paper sent to ASQ, any PROFIT manuscript, Engineering Lab.
"""
import os, re, sys
ROOT = sys.argv[1] if len(sys.argv) > 1 else 'praisekoobee-github-pages'
PAGES = ['learning-hub/articles/what-a-business-case-must-prove', 'learning-hub/articles/when-a-good-oee-hides-a-bad-week',
         'learning-hub/articles/front-end-loading-and-the-asymmetric-funnel', 'learning-hub/articles/why-improvements-slip-back',
         'learning-hub/articles/why-your-project-list-never-gets-shorter', 'learning-hub/articles/capex-gate-deliverables',
         'learning-hub/case-studies/operational-readiness', 'leadership-case-studies/portfolio-management']
OV = [  # literal overrides, run before the general rules
 ('read through the six PROFIT elements, plus', 'read through the six elements of the One-Page Gate Case (PROFIT), plus'),
 ('<p>The G-Framework puts the business case at the front of the funnel.', '<p>The Dual-Funnel Stage-Gate System (G-Framework) puts the business case at the front of the funnel.'),
 ('using the PROFIT structure the site already describes', 'using the structure of the One-Page Gate Case (PROFIT) that the site already describes'),
 ('<p>PROFIT has six elements, in this order:', '<p>The One-Page Gate Case has six elements, which spell PROFIT, in this order:'),
 ('where PETROL is run before', 'where the G2 Readiness Filter (formerly PETROL) is run before'),
 ('published PROFIT definition', 'published definition of the One-Page Gate Case'),
 ('in the PROFIT shape', 'in the shape of the One-Page Gate Case'),
 ('PROFIT is six questions to reason through, not a form.', 'The One-Page Gate Case is six questions to reason through, not a form.'),
 ('On evidence: PROFIT is used at gate', 'On evidence: the One-Page Gate Case is used at gate'),
 ('The PROFIT elements, the SCQDPCME', 'The elements of the One-Page Gate Case, the SCQDPCME'),
 ('<p>PROFIT and the G-Framework set out the six elements', '<p>The One-Page Gate Case and the Dual-Funnel Stage-Gate System set out the six elements'),
 ('how DIFT and the G-Framework take over at G0 to G2', 'how the DIFT Downtime Index and the Dual-Funnel Stage-Gate System take over at G0 to G2'),
 ('where DIFT and the G-Framework take over,', 'where the DIFT Downtime Index and the Dual-Funnel Stage-Gate System take over,'),
 ('The gate definitions, PROFIT, PETROL, DIFT and the', 'The gate definitions, the One-Page Gate Case, the G2 Readiness Filter, the DIFT Downtime Index and the'),
 ('<p>PROFIT and PETROL set out the business case and feasibility steps.', '<p>The One-Page Gate Case and the G2 Readiness Filter set out the business case and feasibility steps.'),
 ('The <a href="/frameworks/g-framework/">G-Framework</a> and <a href="/frameworks/petrol/">PETROL</a> pages set', 'The <a href="/frameworks/g-framework/">Dual-Funnel Stage-Gate System</a> and <a href="/frameworks/petrol/">G2 Readiness Filter</a> pages set'),
 ('The PETROL checklist is run before', 'The G2 Readiness Filter (formerly PETROL) is run before'),
 ('in the six PROFIT elements:', 'in the six elements of the One-Page Gate Case (PROFIT):'),
 ('<b>Scales down:</b> PROFIT on one page.', '<b>Scales down:</b> the One-Page Gate Case on one page.'),
 ('The PETROL feasibility study, scored', 'The G2 Readiness Filter (formerly PETROL) feasibility study, scored'),
 ('The G-Framework page and the PETROL page set out', 'The Dual-Funnel Stage-Gate System page and the G2 Readiness Filter page set out'),
 ('PROFIT, PETROL and the &plusmn;50%', 'The One-Page Gate Case, the G2 Readiness Filter and the &plusmn;50%'),
 ('PROFIT and PETROL are the two instruments at G1 and G2.', 'The One-Page Gate Case and the G2 Readiness Filter are the two instruments at G1 and G2.'),
 ('of the 4D Approach along the capital gates', 'of the 4D Capital Revalidation Protocol (4D Approach) along the capital gates'),
 ('<p class="ar-dek">The 4D Approach laid along', '<p class="ar-dek">The 4D Capital Revalidation Protocol (4D Approach) laid along'),
 ('<span>The 4D Approach</span>', '<span>4D Capital Revalidation Protocol</span>'),
 ('<h2>Where the 4D Approach fits</h2>', '<h2>Where the 4D Capital Revalidation Protocol fits</h2>'),
 ('<a href="/frameworks/profit/">PROFIT</a> is the framework for the case itself.', 'The <a href="/frameworks/profit/">One-Page Gate Case</a> (powered by PROFIT) is the framework for the case itself.'),
 ('I developed the <a href="/frameworks/profit/">PROFIT framework</a> to help teams', 'I developed the <a href="/frameworks/profit/">PROFIT framework</a>, now called the One-Page Gate Case, to help teams'),
 ('the six dimensions of the <a href="/frameworks/petrol/">PETROL feasibility checklist</a>.', 'the six dimensions of the <a href="/frameworks/petrol/">PETROL feasibility checklist</a>, now the G2 Readiness Filter.'),
]
RULES = [  # (pattern, new, bracket at first mention outside links)
 (r'(?:The |the )?G-Framework', 'Dual-Funnel Stage-Gate System', ' (G-Framework)'),
 (r'DIFT Index', 'DIFT Downtime Index', ' (formerly the DIFT Index)'),
 (r'PROFIT(?: framework)?', 'One-Page Gate Case', ' (powered by PROFIT)'),
 (r'PETROL', 'G2 Readiness Filter', ' (formerly PETROL)'),
 (r'(?:The |the )?4D Approach', '4D Capital Revalidation Protocol', ' (4D Approach)'),
]
G = r'(?<!formerly )(?<!powered by )(?<!\()(?<!now called the )(?<!formerly the )(?<!spell )(?<!now the )'
SKIP = re.compile(r'(<head>.*?</head>|<!-- pk-nav:start -->.*?<!-- pk-nav:end -->|<!-- pk-footer:start -->.*?<!-- pk-footer:end -->|<(?:script|style)\b.*?</(?:script|style)>|<[^>]+>)', re.S)
def general(s):
    parts = SKIP.split(s); seen = set(); in_a = False
    for i, part in enumerate(parts):
        if i % 2:
            if part.startswith('<a ') or part == '<a>': in_a = True
            elif part == '</a>': in_a = False
            continue
        for n, (pat, new, br) in enumerate(RULES):
            def rep(m, n=n, new=new, br=br):
                g = m.group(0); art = g[:4] if g.startswith(('The ', 'the ')) else ''
                first = n not in seen
                if not in_a: seen.add(n)
                return art + new + (br if first and not in_a else '')
            part = re.sub(G + pat, rep, part)
        parts[i] = part
    return ''.join(parts)
for rel in PAGES:
    p = os.path.join(ROOT, rel, 'index.html'); s = open(p, encoding='utf-8').read(); o = s
    for a, b in OV: s = s.replace(a, b)
    s = general(s)
    # meta description and social tags (attributes the text pass skips)
    s = re.sub(r'(<meta[^>]+content=")([^"]*)(")', lambda m: m.group(1) + m.group(2).replace('the 4D Approach', 'the 4D Capital Revalidation Protocol') + m.group(3), s)
    if s != o: open(p, 'w', encoding='utf-8').write(s); print('rewrote', rel)
