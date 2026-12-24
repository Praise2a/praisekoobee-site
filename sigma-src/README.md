# Six Sigma Sensei: maintenance notes
- Curriculum: `sigma-src/courses.py` is the single tree. Pages, progress counts and allocations all come from it. Add a lesson to `LESSONS`, then rebuild.
- Rebuild: `python3 -I sigma-src/build_six_sigma.py praisekoobee-github-pages`
- Questions: `sigma-src/bank_<belt>.py`. One `Q(...)` is one family: one decision in one scenario. Rewording, renaming or reshuffling is NOT a new family. Never reuse or change a family id once released; to change an item, add `v2` with the same family and keep progress intact. Keep sample and lesson questions out of the scored bank. Status `machine-checked` means the arithmetic was recomputed in the file's `checks()`. Do not mark `editorially-reviewed` or `expert-approved` without a real reviewer. `draft` is never served.
- Engine rules and tests: `ss-engine.js`, `node sigma-src/tests/test_engine.js` (100 successive full draws on a synthetic 750-family bank, quotas, no overlap with the previous two forms, scoring after shuffle, shortage handling, quota arithmetic).
- Saved state: lessons `pk-ssz-v1`; practice `pk-ssp-v1:<belt>` (history, current attempt, past scores). Keep keys stable.
- The answer key ships in the browser file. That is acceptable for a study tool and must never be described as a secure exam.
