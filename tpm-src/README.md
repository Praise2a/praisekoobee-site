# Total Productive Maintenance academy (Lean Sensei course 12)

Source for /lean-sensei/total-productive-maintenance/. The built page and its scripts live in praisekoobee-github-pages; this folder holds the sources, the build script and the tests.

- `engine/`: the shared course engine (router, assessments, capstone, progress storage), copied unchanged from the Theory of Constraints academy.
- `src/tp-core.js`: calculations (OEE, availability, MTBF, MTTR, failure rate, Weibull, availability types, maintenance indicators, criticality, RPN, spares, age replacement, lifecycle cost).
- `src/tp-sim.js`, `src/tp-fa.js`: the reliability model of Tube Mill 2 and the failure investigation cases. No DOM.
- `src/tp-3d.js`: the 3D view (module, uses /lean-sensei/shared/ls3d-kit.js and /lean-games/vendor/three/). It only draws what the model reports.
- `src/tp-simui.js`, `src/tp-tools.js`, `src/tp-widgets.js`, `src/tp-templates.js`: simulator modes A to G, studios, calculators and the 20 templates.
- `src/tp-content*.js`, `src/tp-cases.js`, `src/tp-acts.js`, `src/tp-bank*.js`, `src/tp-capstone.js`: lessons, case studies, activities, 200 questions and the capstone.

All example data is illustrative.

## Build

    python3 tpm-src/build/build_tpm.py     # from the repository root; uses the live Theory of Constraints page as the shell
    sh nav-src/build_all.sh                # menu, Learning Hub search, related links, SEO and sitemap

## Tests (from tpm-src)

    node tests/unit.test.js                # calculations, model, inspection and failure-analysis scoring, cases, templates
    node tests/content.test.js             # 200 questions, hand values, references, grading and gate, capstone
    NODE_PATH=<jsdom 24>/node_modules node tests/page.harness.js    # every route, every button on heavy pages
    NODE_PATH=<jsdom 24>/node_modules node tests/acts.harness.js    # all 20 activities, three assessments and the capstone through the page
    NODE_PATH=<jsdom 24>/node_modules node tests/sim.harness.js     # run, save, export, reset and compare in the simulator
    (link <jsdom 24>/node_modules as tpm-src/node_modules, then) node --import ./tests/register.mjs tests/tp3d.harness.mjs   # 3D scene on a stub renderer

The 3D harness has no GPU, so it checks the scene graph, picking and camera calls, not the picture.
