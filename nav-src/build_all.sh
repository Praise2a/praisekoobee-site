#!/bin/sh
# Rebuilds every generated part of the site in the right order. Run from the repo root.
set -e
R=praisekoobee-github-pages
python3 -I nav-src/build_new_pages.py $R
python3 -I kpi-src/build.py $R
python3 -I nav-src/build_scale.py $R
python3 -I nav-src/build_nav.py $R
python3 -I nav-src/build_hub_extras.py $R
python3 -I nav-src/build_method_extras.py $R
python3 -I nav-src/build_related.py $R
python3 -I nav-src/build_seo.py $R
# build_pages.py (home body only) is run separately, then restore frameworks/ and learning-hub/ index.html from git (see its header).
# then: python3 -I nav-src/rename_body_copy.py praisekoobee-github-pages (function-first names in home, About, Advisory, assessment, Q&A, Learning Hub copy)
python3 -I nav-src/apply_funnel_first_paint.py praisekoobee-github-pages   # after build_pages: funnel first paint on /frameworks/
