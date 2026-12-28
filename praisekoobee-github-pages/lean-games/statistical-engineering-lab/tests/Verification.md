# Release 56 verification

Run from the lab directory. Set URL to the served lab with its trailing slash. Use a fresh browser context and the included synthetic data. The scripts use Python, SciPy, NumPy, Playwright, Chromium, Node and the existing suite dependencies.

    python tests/capture56.py "$URL" /tmp/models.json
    python tests/bench56.py /tmp/models.json /tmp/results.csv
    python tests/coverage56.py "$URL" /tmp/coverage.csv
    python tests/reference56.py "$URL"
    python tests/edge56.py "$URL"
    node tests/bank56.cjs
    python tests/course56.py "$URL"

The capture script appends a read-only accessor to the browser module in the test context. The benchmarks independently recalculate selected statistics, check transformations or verify internal identities. Inputs may include a fitted parameter or prediction when the target is a derived quantity. They do not independently refit every model. The cause-and-effect exercise has a mapping check only. Default numerical tolerances are 1e−6 absolute plus 1e−6 relative with rounding allowances for displayed results. Benchmark identifiers start at zero.

The topic matrix measures structural coverage. It checks worksheet roles and sampling guidance, lesson and exercise content, feedback controls, output elements and report availability. Guided tasks use prompts and worked examples. Their mathematics may be a data reconciliation check. Presence alone cannot validate instructional accuracy or a learner’s independent reasoning. Separate report and course tests check actual downloads and saved progress.

The support comparison downloads eight control chart worksheets and AutomotiveBolt.MWX from Minitab Support. The chart reference numbers were read at the precision of the published figures. For the gage, the example shows bias 0.0097955 and adjusted repeatability 0.0458060. The documented multiplier 31.3 gives T ≈ 6.69346. Even allowing ±0.00000005 for rounding of both values cannot reach the published 6.70123. The reason for that difference is unresolved. Both reject zero bias at 5%. The test explicitly tracks this exception. Desktop execution is outside these browser tests.
