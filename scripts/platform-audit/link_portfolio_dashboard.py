#!/usr/bin/env python3
"""Add the Release 15 portfolio link only after a verified dashboard exists.

This is intentionally not executed in the isolated Release 5-based candidate.
Run from the integrated Release 15 checkout after Release 11 has landed.
"""
from pathlib import Path
root=Path(__file__).resolve().parents[2]
site=root/'praisekoobee-github-pages'
dashboard=site/'dashboard/index.html'
portfolio=site/'portfolio/index.html'
if not dashboard.exists() or not portfolio.exists():
    raise SystemExit('Both dashboard and portfolio routes must exist before linking.')
text=dashboard.read_text()
exists='id="professional-portfolio-link"' in text
marker='<div id="project-open"></div>'
if not exists and text.count(marker)!=1:
    raise SystemExit('Dashboard project anchor changed; inspect current layout before linking.')
block='''<section id="professional-portfolio-link" class="dash-panel" aria-labelledby="professional-portfolio-title"><h4 id="professional-portfolio-title">Professional learning portfolio</h4><p class="dash-caption">Document your own simulated learning or self-reported project evidence. This is separate from native course and lab assessment records.</p><a class="btn btn-ghost" href="/portfolio/">Open your learning portfolio →</a></section>'''
pt=portfolio.read_text()
p_exists='id="pf-dashboard-link"' in pt
pm='<a class="pf-btn pf-btn-outline" href="/learning-hub/">Learning Hub ↗</a>'
if not p_exists and pt.count(pm)!=1:
    raise SystemExit('Portfolio heading changed; inspect current layout before linking.')
if not exists: dashboard.write_text(text.replace(marker,marker+block,1))
if not p_exists: portfolio.write_text(pt.replace(pm,pm+'<a class="pf-btn pf-btn-outline" id="pf-dashboard-link" href="/dashboard/">My Learning Dashboard ↗</a>',1))
print('Both portfolio/dashboard routes linked, existing assessment and progress views preserved.')
