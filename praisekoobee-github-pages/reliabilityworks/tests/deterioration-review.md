# ReliabilityWorks — acceptance checklist §7
**Evidence:** `node tests/deterioration-review.mjs` (seed 247, matched initial plant and RNG draws; defect reproduction seed 1972), plus `tests/deterioration-review-browser.py` against the actual simulator entry. The table below records the synthetic model acceptance checks, not field-calibrated predictions or formal reliability validation.

## Model and acceptance register

| Requested factor | Actual checked consequence (matched synthetic case) | Status |
|---|---|---|
| Operating hours | Bearing increment 0.03863 after 1 operating hour; 0.33907 after 10. Virtual component age and cycles increase only when running. | Engine regression |
| Equipment age | One-year installation age gives 0.03648 wear points/h; 20 years gives 0.04672. Calendar age is independent of the PM meter; capped age factor and component virtual ages influence wear/hazard. | Engine regression |
| Mechanical loading | At equal speed, 70% vs 130% mechanical stress gives 0.02263 vs 0.05726 points/h; identical cycles. | Engine + asset editor |
| Production speed | 60% vs 100% speed gives 0.02093 vs 0.03863 points/h and 36 vs 60 cycles/h. Product-specific rates modify running speed separately. | Engine regression |
| Lubrication | Bearing at 95% vs 35% lubrication: 0.03863 → 0.06645 points/h. Lubrication intervention improves the recorded factor. | Engine regression |
| Contamination | Dust 1 vs 3: 0.03863 → 0.05718 bearing points/h; oil-particle proxy rises. | Engine regression |
| Temperature | Ambient 22 vs 60°C: 0.03863 → 0.05071 bearing points/h; temperature proxy rises. Low-temperature penalty is also modeled below 0°C. | Engine regression |
| Moisture | 40% vs 95%: 0.03551 → 0.04261 seal points/h. Sensor/seal sensitivity larger than other groups. | Engine regression |
| Misalignment | 95% vs 35% alignment: 0.02101 → 0.03362 coupling points/h; alignment and vibration proxies react. | Engine regression |
| Maintenance workmanship | 95% vs 30% maintenance practices: 0.03863 → 0.04868 bearing points/h; poor workmanship also reduces actual restoration and increases modeled induced-defect risk. Minor repair max remaining wear 55.6117 vs 57.1274 under 95% vs 20% workmanship. | Engine regression |
| Technician competency | Skill 3 vs 1 minor repair max remaining wear 55.6117 vs 56.2334; low skill takes longer, has lower restoration and greater induced-defect risk. Crew score uses lead and actual crew levels. | Actual WO execution |
| Replacement component quality | Actual supplier-lot installation sets quality factors 1.08 vs 0.81; matched bearing wear 0.03249 vs 0.04332 points/h. | Actual WO and lot trace |
| Maintenance-induced failures | Seed 1972 produces a quality warning attached to the completed work order. An unresolved latent defect causes an explicit breakdown after 12 operating hours; failed component and source WO recorded. No constant failure guarantee is asserted outside this teaching mechanism. | Actual WO, clock and event record |
| Minor repairs | Maximum wear 70.0015 → 55.6117; targeted virtual age partially reduced, other ages retained. PM meter restarts without treating all components as new. | Actual WO execution |
| Major overhauls | Max wear 70.0029 → 18.5179; all virtual ages partially reduced. Installed calendar age is retained. | Actual WO execution |
| Complete equipment replacement | Remaining wear and all virtual ages reset to zero, installation history retained; capital booked at execution. Calendar age resets. Separate total operating counters and history preserved. | Actual WO execution |
| Equipment redundancy | Matched failed pump: without standby, first-hour lost line-hours 1; standby 0, failed pump itself accrues zero operating hours. Coverage expires at 24 simulated hours. | Engine breakdown/clock |
| Environmental conditions | Idle seal aging in ordinary vs hot/moist/dusty environment 0.000806 → 0.001790 points/calendar hour while running hours and cycles remain zero. Installation/operator practices also affect operating wear (0.03863 → 0.06181 points/h in paired example). | Engine regression |

## Corrected defects
- The installation date now affects physical calendar aging and default hazard; single service age no longer represents the virtual age of every component. Legacy records initialize virtual ages conservatively from their existing service-age meter.
- Speed and mechanical stress are independent. Workmanship, installed-quality, environment and component sensitivity are explicit modeled multipliers.
- All idle paths apply the same slow aging rule, without changing running hours/cycles.
- Partial component replacement, minor repair and overhaul no longer renew the entire machine; complete replacement retains the historical record. Inspection-only work does not restore wear or conceal unresolved condition alerts, and cannot return a failed machine to service.
- Maintenance quality warnings now have a traceable, clock-driven latent-failure path. Correcting the affected component removes the latent defect. The artificial countdown is a deterministic teaching device, not a prediction of field time to failure.
- Asset register exposes five component virtual ages, installed quality factors, modeled instantaneous operating/idle wear rates and bearing multiplier breakdown. The table uses the selected speed setting rather than claiming future rates under changing product mix.
- Legacy work orders now check wages against budget before issuing stock; legacy purchases check funds too. Asset-level downtime exposure uses the selected nominal rate and is explicitly non-additive across assets sharing a line.
- Opening overdue PM obligations (e.g. due hour −48) are assessed at campaign hour zero, once, and stay with that period even if later closed.

## Strategy and condition checks
The regression independently checks all sixteen policy trigger/route states; a usage-based policy progresses actual meters, raises the selected scope on the same campaign, and condition inspection reads actual asset state. Calendar, condition, repeat-failure, predictive threshold, failure-only, opportunity and risk-based trigger heuristics remain educational simplified policies, not field-validated RCM/PdM recommendations.

## Explicit limits
No owner-authorized empirical wear/failure dataset, duty cycle validation, OEM machine stress model, measured workmanship distribution, measured redundancy reliability model or independently certified technical reviewer was provided. The 0–100 wear index, 5 component groups, multiplicative coefficients, virtual-age restoration, latent-defect countdown and fixed standby duration are bounded synthetic approximations. Results establish direction, repeatable numerical consequences and execution linkage **within this simulator** only. They do not establish a universal equipment degradation rate, real remaining useful life, or actual maintenance/industrial safety performance. Never apply the training parameters to physical machinery.
