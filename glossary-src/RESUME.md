# Glossary build: resume notes (2026-12-23 07:50 UTC)
Branch claude/project-thread-96p0l6. NOT merged to main. Praise said publish when finished and tested (no review needed first).

Build: `python3 -I glossary-src/build.py praisekoobee-github-pages` (needs lean-sensei/index.html as shell). Check: `python3 -I glossary-src/validate.py` (copy of working dir in /mnt/project-files/glossary/ is the live copy).
Done: Library menu on all pages (patch_menu.py, library-nav.js), app (app/ld.js, ld.css), content files 01-10 (categories 1-10, 179 concepts, 200 of 348 catalog numbers mapped).
To write: content 11-kaizen, 12-leadership, 13-metrics, 14-supply-chain, 15-advanced (cat 14 must include milk-runs for nums 62,215); remaining catalog numbers listed by validate.py.
Then: fix ERR items from validate.py (unknown rel ids), lengthen thin entries (validate warns), mark entries still thin as brief:true in build and show a note, verify lex: slugs return 200, write Playwright tests (search, A-Z, categories, links, mobile, keyboard), add sitemap entry, merge to main, check live pages, report unverified items (kanji, refs, definitions vs LEI).
