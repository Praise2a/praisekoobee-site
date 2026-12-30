# ReliabilityWorks analytical acceptance extension

Reproducible acceptance evidence for the latest 20 experiments, 20 statistical items and 14 instrument categories. This establishes the behavior of the simulated training software only, not physical metrology certification or numerical/graphical Minitab Desktop equivalence.

## Twenty experiment protocols
Run from this directory:
- `python tests/review-protocols.py`: independent Python scalar event model; all 20 protocols, 2 seeds × 2 horizons × 3 arms × 12 replications, 28,800 individual raw metric comparisons at relative tolerance 2e-10 / absolute 1e-8; financial components, paired CI, selection and output/availability balance.
- `node tests/next-protocol-acceptance.mjs`: prints a separate acceptance result for every protocol (20/20). Seeded randomized order of arm execution, matched episode stream per replication, exact reproducibility, changed one factor / at least 15 fixed controls, 16 matched replications per setting, duplicate-level identity, trial direct cost + opportunity loss reconciliation, valid paired 95% intervals, independent confirmation seed and exact unchanged design, non-overwritable confirmation. Scoring validates actual evidence/conclusion, not whether a model investment yields a saving; inconclusive trials can earn full points.
- `node tests/experiment-records.mjs`: saved reports, evidence links, confirmation and restricted adoption safeguards; only supported live controls may be adopted.
- The randomized execution order is an auditable simulation implementation, not random allocation in a physical plant trial. Binary levels intentionally allow duplicate alternatives. Synthetic monetary assumptions are not an actual budget forecast.

## Statistical / mathematical checklist
Independent reference fixture `python tests/review-analytics.py` verifies the following separately, supplemented by `python tests/advanced-analytics.py`, `python tests/life.py`, `python tests/calibration-reference.py`, `python tests/next-instruments.py` and `node tests/review-boundaries.mjs`.

| Item | Reference coverage |
|---|---|
| Weibull analysis | Censored MLE, mean, quantiles, B10, observed SE against SciPy |
| Distribution identification | Normal/lognormal/exponential/Weibull maximized log likelihood, AIC ordering, B10 and quantiles |
| Censored lifetime analysis | Complete, tied and right-censored duration fixtures; no-event guards |
| Kaplan–Meier estimation | SciPy CensoredData ECDF and independent Greenwood log-log pointwise CI |
| Reliability growth | NHPP power-law shape and current intensity formula; numerical-range guard |
| Accelerated life testing | SciPy OLS inverse-temperature Arrhenius regression, activation energy and geometric use-life |
| Failure probability | Independent fitted distribution survival complement, warranty claims |
| Hazard functions | Independently calculated PDF/SF at 6 times; finite far-tail normal hazard |
| Remaining useful life | Separate local health-regression slope, crossing age and approximate delta-method mean-crossing CI; no prediction where slope not credible |
| Reliability block diagrams | Independent series/active parallel product formulas |
| Fault tree analysis | Dual OR/AND complements of independent success probabilities; common cause not represented in this model |
| Monte Carlo simulation | 2,000 actual inverse-CDF triangular samples and empirical summary checked against SciPy |
| Regression analysis | SciPy coefficient, t test, R² and slope CI |
| Hypothesis testing | Welch unequal-variance t statistic/p/CI; undefined zero-variance guard |
| Analysis of variance | SciPy one-way F/p; valid equal means, zero-error guard |
| Design of experiments | Independent design-matrix OLS 2² effects, SE and p with replicated cells |
| Statistical process control | Independent I-MR constants, limits and beyond-limit signals |
| Maintenance interval optimization | SciPy quadrature across four shapes, independent scalar minimization |
| Confidence intervals | Greenwood, OLS/Welch, observed-information SE/CI, paired experiments, Wilson calibration and RUL mean-crossing |
| Probability plots | Rendered Q–Q and transformed probability plot fitted lines, interior KM event probabilities, desktop/mobile dark/light |

Tolerance details in ANALYTICS-REVIEW.md. `next-instruments.py` adds RUL reference at rtol 1e-9, atol 1e-10 (with separately numeric displacement atol 2e-8). The RUL confidence interval is for the fitted mean threshold-crossing estimate; it is not a physical failure-time prediction interval. Repaired or changed operating conditions invalidate linear extrapolation.

## Instrument checklist
Run `python tests/next-instruments.py` and `node tests/protocols.mjs`, which compare independent NumPy/SciPy or hand-derived calculations (rtol 1e-9/atol 1e-10 unless specified).
| Category | Acceptance |
|---|---|
| Vibration analyzer accuracy | Seven synthetic fault waveforms, RMS/peak/kurtosis; numerical acceleration derivative and centered integration of displacement |
| FFT frequency | NumPy real FFT bin and single-sided peak amplitude normalization, matching every bin |
| Bearing defect frequencies | BPFO, BPFI, BSF, FTF formula with nonzero contact angle; above Nyquist rejected |
| Envelope analysis | Independent SciPy Hilbert analytic envelope after matched FFT passband |
| Thermography | 8 thermal geometries, apparent temperature from independent fourth-power radiance equation; reject nonphysical inferred temperature |
| Oil analysis | Independent viscosity/moisture/wear/ingress flags on teaching fixture |
| Cleanliness | ISO 4406-style band 19/17/14 for 3300/1000/100 counts/mL, cumulative count validation |
| Ultrasonic inspection | Airborne acoustic RMS pressure-to-dB and pulse-echo steel coupon acoustic velocity × round-trip time / 2. Not actual NDT assessment. |
| Motor current | Phase RMS unbalance from three phase currents and synthetic 60 Hz induction-motor sidebands with Hann-corrected FFT. Not a diagnosis of real rotor condition or electrical safety assessment. |
| Laser alignment | Coupling-plane offset & angular mismatch from two plane readings, known separation |
| Pressure and flow | Independent relative loss from baseline and current raw readings |
| P–F interval | Four intervals, exact 500 seeded episodes, timeliness, alarms, inspection/repair/breakdown cost; independent perfect-detection boundary |
| Equipment-specific alarms | Asset-type fictional threshold profiles; invalid probe location suppresses actionable alarm, uncertainty overlap prompts confirmation |
| Measurement uncertainty | RSS of two explicitly entered standard relative terms and rectangular instrument resolution, expanded uncertainty k=2; comparison against threshold using full range |

Equipment thresholds are fictional teaching profiles. The instrument bench exposes raw readings, calculations, setup validity and uncertainty; actual manufacturer tolerances, calibration traceability, ISO editions, physical equipment and external Minitab results remain unverified.

## UI verification
`tests/next-analytics-browser.py` exercises statistical charts, lifetime graphs, all 20 confirmation and scoring workflows and the detailed instrument readings in both site themes, desktop and mobile. Use `RW_BROWSER=/path/to/chromium python tests/next-analytics-browser.py http://127.0.0.1:PORT/reliabilityworks/` with a local HTTP server rooted at `praisekoobee-github-pages`.
