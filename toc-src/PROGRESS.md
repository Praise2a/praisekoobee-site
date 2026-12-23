# Theory of Constraints academy: build notes

Live page: https://praisekoobee.com/lean-sensei/theory-of-constraints/ (built output in praisekoobee-github-pages/lean-sensei/theory-of-constraints/).

## How it is built
- Engine: a copy of the Jishuken academy engine in `engine/` (ls-*.js). The TOC copy differs only in button labels (Title Case) and the Practice Exercise and Back to Dashboard links on lesson pages.
- Course files in `src/`: configuration (tc-cfg), calculations (tc-core), discrete-event model (tc-sim), 3D bay (tc-3d, three.js from /lean-games/vendor/three/), simulator screen (tc-simui), figures (tc-viz), widgets, templates, Thinking Processes studio (tc-tp), tools (tc-tools), lessons (tc-content1 to 5, tc-cases), activities (tc-acts), question banks (tc-bank1, tc-bank2) and capstone (tc-capstone). Load order is in `scripts.txt`.
- `python3 toc-src/build/build_toc.py` writes the page from the live Jishuken page's shell. `python3 toc-src/build/integrate.py` adds menu entry 11, the landing card and the sitemap entry (idempotent; skips library/glossary, whose build copies its menu from lean-sensei/index.html).

## Tests
- `node --test toc-src/tests/unit.test.js toc-src/tests/content.test.js` (30 tests: calculations, LP and ILP, CCPM, simulator conservation and behaviour, every simulation figure quoted in lessons, all 200 questions, grading and gates, capstone, case studies).
- `NODE_PATH=<tools>/node_modules node toc-src/tests/page.harness.js` (jsdom: 163 routes, buttons on heavy pages) and `acts.harness.js` (completes all 20 activities through the page, three assessments and the capstone at 100%, checks every lesson for missing pieces).
- `node toc-src/tests/tc3d.harness.mjs` (builds the 3D bay with a stub renderer and drives 400 frames from the model).

## Known limits
- No real browser in the build container; WebGL rendering is checked on the live page after publishing.
- Simulation figures in lessons are reference results for the default settings (three seeds, 22 days); content.test.js fails if the model changes and they no longer match.
- Thinking Process feedback checks structure and some reservations automatically; the rest are prompts for the learner.
