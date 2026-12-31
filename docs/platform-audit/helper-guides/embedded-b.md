# Six embedded Lean Sensei Simulator Guide Evidence

Reviewed current checkout commit fd75eb6f28b5fab26954a206bf9bdd7564bbfb6f, without editing its tracked files. All content authored from existing controls and teaching model, not an independent industrial standard.

Each guide's native launch target is /lean-sensei/<slug>/#/sim and the source route renders the free simulator.

| Course slug | Source paths under praisekoobee-github-pages/lean-sensei/<slug>/ | Verified native interaction (isolated browser, disabled WebGL, no page errors) | Independent engine result |
|---|---|---|---|
| oee-ooe-and-teep | ls/oee-simui.js, ls/oee-sim.js, ls/oee-3dui.js, ls/oee-calc.js, ls/ls-ui.js | Run to end, Compare Run A/B with reclassification | Caster seed 2026 OEE 70.602%, FPT 90.371 h; reclass 50% OEE 73.428%, same FPT; SMED lever OEE 70.303%, FPT 91.393 h |
| line-balancing | lb/lb-sim.js, lb/lb-engine.js, lb/lb-methods.js, lb/lb-data.js, lb/lb-flow.js, lb/lb-3dui.js, lb/lb-ui.js | gap9 select, RPW Balance, exact Balance | RPW loads [9,9,10,6,5], efficiency 78%; exact [10,10,9,10], efficiency 97.5%; both output ceiling 40 |
| jidoka | jd/jd-simui.js, jd/jd-sim.js, jd/jd-calc.js, jd/jd-3dui.js, jd/jd-ui.js | Compare results (without vs with) | Default seed 12345 mode A escapes 150 good 281, mode B escapes 0 good 380 and 93min downtime; defect counts reconcile |
| jishuken | ls/jk-studio.js, ls/jk-sim.js, ls/jk-envs.js, ls/jk-calc.js, ls/jk-3dui.js, ls/ls-ui.js | Hydrostatic observe, B Understand, one-shift time study, C Investigate | pipe cycle1 baseline th=1297.6744, target1379.53; f-p-search th=1358.084 gap73.80%, constraint moves to Forming; 6.03 measured s/unit |
| theory-of-constraints | ls/tc-simui.js, ls/tc-core.js, ls/tc-sim.js, ls/ls-ui.js | Run to end default baseline; Mode B check control | default seed11 baseline throughput79.05, WIP122.3494, lead1.42885 days; exploit93.4; DBR-on same exploit91.55 & WIP23.263; third weld elevation100.15 and Forming constraint |
| total-productive-maintenance | ls/tp-simui.js, ls/tp-sim.js, ls/tp-core.js, ls/tp-fa.js, ls/tp-tools.js, ls/ls-ui.js | Mode A Run to end OEE62.5%; Mode F Compare Strategies OEE84.3% TPM | seed11 baseline 62.508% OEE, 25 breakdowns, good585075.12; 3-seed mean OEE reactive61.464, preventive66.292, predictive69.438, condition73.208, TPM84.307 |

Browser test and logs accompany the guide JSON. Browser engine fixture tests read source directly in isolated Node process. Lookups and examples were performed on the local current checkout; native 3D camera controls are source-reviewed only, not live WebGL/hardware verified. No course/evidence storage changed outside isolated browser contexts; no engine code, shared scripts or course files edited.
