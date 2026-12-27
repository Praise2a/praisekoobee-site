#!/usr/bin/env python3
"""One-time migration (2026-12-27): framework page text uses the function-first names, with the old name once near the top.
Where the letters are the method (DIFT, PROFIT, PETROL, POST AT LAB, H.I.G.H.E.R. S.I.D.) they stay, and the text says so.
SCALE is edited in nav-src/build_scale.py, which builds that page. Run once from the repo root:  python3 -I nav-src/rewrite_framework_pages.py praisekoobee-github-pages
Every replacement must match exactly once, so a second run stops with an error instead of doing damage.
"""
import os, re, sys
ROOT = sys.argv[1] if len(sys.argv) > 1 else 'praisekoobee-github-pages'
SLUG_NEW = {  # link text used in Related and Previous/Next lists
    'g-framework': 'Dual-Funnel Stage-Gate System', 'dift-index': 'DIFT Downtime Index', 'profit': 'One-Page Gate Case',
    'post-at-lab': 'Actionable KPI Architecture', 'petrol': 'G2 Readiness Filter', 'higher-sid': 'Connected-Plant Maturity Model',
    '4d-approach': '4D Capital Revalidation Protocol', 'scale': 'SCALE'}
OLD_LABEL = {'g-framework': ('The G-Framework', 'G-Framework'), 'dift-index': ('DIFT Index',), 'profit': ('PROFIT',), 'post-at-lab': ('POST AT LAB',),
             'petrol': ('PETROL',), 'higher-sid': ('H.I.G.H.E.R. S.I.D.',), '4d-approach': ('The 4D Approach', '4D Approach')}
EDITS = {
 'g-framework': [
  ('aria-label="Three-dimensional view of the G-Framework asymmetric funnel.', 'aria-label="Three-dimensional view of the Dual-Funnel Stage-Gate System, which applies the Asymmetric Funnel.'),
  ('<p>The G-Framework draws the system as it behaves.', '<p>The Dual-Funnel Stage-Gate System, also called the G-Framework, applies the Asymmetric Funnel. It draws the system as it behaves.'),
  ('<a href="/frameworks/petrol/">PETROL</a> (our six-dimension feasibility checklist) is the instrument run here.', 'The <a href="/frameworks/petrol/">G2 Readiness Filter</a> (formerly PETROL, our six-dimension feasibility checklist) is the instrument run here.'),
  ('why <a href="/frameworks/petrol/">PETROL</a> runs as a required instrument', 'why the <a href="/frameworks/petrol/">G2 Readiness Filter</a> runs as a required instrument')],
 'profit': [
  ('<p>PROFIT is a methodology, not a form. The six elements are a required sequence of reasoning.', '<p>The One-Page Gate Case is powered by PROFIT, a methodology rather than a form. The six elements that spell PROFIT are a required sequence of reasoning.'),
  ('<p>In the <a href="/frameworks/g-framework/">G-Framework</a> the case is the entry requirement.', '<p>In the <a href="/frameworks/g-framework/">Dual-Funnel Stage-Gate System</a> the case is the entry requirement.')],
 'petrol': [
  ('G2 is the planned gate in the <a href="/frameworks/g-framework/">G-Framework</a>,', 'G2 is the planned gate in the <a href="/frameworks/g-framework/">Dual-Funnel Stage-Gate System</a>,'),
  ('PETROL is how that feasibility study gets built.</p>', 'The G2 Readiness Filter is how that feasibility study gets built. Its six dimensions spell PETROL, its former name: Process, Economic, Technical, Risk, Operational and Lifecycle.</p>'),
  ('PETROL builds on that case. It does not start from a blank page.', 'The filter builds on that case. It does not start from a blank page.'),
  ('The value of PETROL is not in filling out six headings.', 'The value of the filter is not in filling out six headings.')],
 'higher-sid': [
  ('<p>H.I.G.H.E.R. S.I.D. is a systems thinking framework built to give', '<p>The Connected-Plant Maturity Model is a systems thinking framework built to give'),
  ('<p>H.I.G.H.E.R. names six properties every system has.', '<p>The letters of H.I.G.H.E.R. S.I.D. are the method itself. H.I.G.H.E.R. names six properties every system has.')],
 'post-at-lab': [
  ('as three rising steps.', 'as three rising steps.'),
  ('Three-dimensional view of POST AT LAB as', 'Three-dimensional view of the Actionable KPI Architecture (POST AT LAB) as'),
  ('<p>POST AT LAB is a test every KPI has to pass before it earns a place on a scorecard. The nine letters are nine checks,', '<p>The Actionable KPI Architecture is a test every KPI has to pass before it earns a place on a scorecard. Its nine letters, POST AT LAB, are nine checks,'),
  ('annotating a scorecard with POST AT LAB.', 'annotating a scorecard with the Actionable KPI Architecture.')],
 '4d-approach': [],
 'dift-index': [
  ('</b> DIFT has been validated on three weld lines.', '</b> The DIFT Downtime Index has been validated on three weld lines.'),
  ('<p>DIFT brings those dimensions into the discussion', '<p>The DIFT Downtime Index brings those dimensions into the discussion'),
  ('<p>DIFT sits at the front end of the improvement process.', '<p>The DIFT Downtime Index sits at the front end of the improvement process.'),
  ('DIFT does none of those things.', 'The index does none of those things.'),
  ('The synthetic case shows DIFT can produce a ranking', 'The synthetic case shows the index can produce a ranking'),
  ('It does not prove DIFT predicts future losses', 'It does not prove the index predicts future losses')],
}
for slug, edits in EDITS.items():
    p = os.path.join(ROOT, 'frameworks', slug, 'index.html')
    s = open(p, encoding='utf-8').read()
    for a, b in edits:
        if a == b: continue
        assert s.count(a) == 1, (slug, a, s.count(a))
        s = s.replace(a, b)
    # Related and Previous/Next link text inside the article
    i = s.index('<article'); j = s.index('</article>')
    art = s[i:j]
    def fix(m):
        slug2 = m.group(1); txt = m.group(3); g2 = m.group(2) or ''
        for k, labels in OLD_LABEL.items():
            if k == slug2 and txt in labels: return m.group(0).replace('>' + g2 + txt + '<', '>' + g2 + SLUG_NEW[k] + '<')
        return m.group(0)
    art = re.sub(r'<a href="/frameworks/([a-z0-9-]+)/"[^>]*>(<span class="lbl">[^<]*</span>)?([^<]+)</a>', fix, art)
    s = s[:i] + art + s[j:]
    open(p, 'w', encoding='utf-8').write(s)
print('framework pages rewritten')
