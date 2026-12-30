// Instructor review supplements. Each row supplies the exact research question, measurement/output
// and appropriate analysis. The data fields are the evidence requested, not invented live sensors.
export const studyBriefs=`Can loss of scheduled time be recovered without compromising quality or safe operation?|Scheduled, operating and unavailable line-hours; stop reason; good tonnes; intervention ID.|Reconcile time balance; compare availability in percentage points across equal planned exposures.
Does a running pump still meet its actual duty?|Required and measured synthetic flow; pressure requirement; recorded health, temperature and fault state.|Compare signed shortfall; classify functional loss only against stated specifications; no live flow inference.
Which part of elapsed outage is actual restoration versus queue delay?|WO ID, request, active start/end, closure, known waiting categories.|Partition intervals and compare repair fraction; closure lag is not total repair duration.
Which maintenance policy provides feasible lifecycle value for a low-consequence function?|Policy, consequence category, event count, service cost, matched horizon and seed.|Contrast annual expected cost and matched experiment distribution; reject options with unacceptable safety consequences.
Is each maintained component traceable to a unique equipment identifier?|Line ID, machine ID, component ID, parent and active/retired status.|Reconcile hierarchical totals with unique entries; inspect duplicates and unassigned records.
Is degradation accelerating under the same operating duty?|Operating-hour timestamps, wear or condition index, load and maintenance event.|Compare normalized slopes, not absolute raw readings; separate intervention and duty changes.
Which work remains blocked pending authorization or verified handback?|Permit/WO ID, required checks, missing approvals, status and handback.|Tabulate approved versus blocked jobs; any missing critical control overrides numerical improvement.
Does a measured anomaly warrant follow-up inspection?|Asset tag, inspection task, observed reading, units, alert and source, repeat reading.|Compute signed margin and defect fraction; repeat at equal duty and account for calibration.
Are maintenance records current, approved and complete?|Required file list, revision, owning asset, approval, archived status.|Reconcile unique required records; report coverage and residual gaps by criticality.
Can management identify the main source of lost availability during a shift?|Scheduled and run hours, downtime categories, gross/good tonnes, work verification.|Compute availability for each window; separately calculate performance and quality when data exist.
Which PM interval and task set can be delivered with available crafts and stock?|Asset population, task frequency, labor per occurrence, parts, observed failures.|Annualize workload and direct cost; compare exposure-matched service outcomes.
Which service obligations are approaching their operating-hour trigger?|Service interval, age since service, due basis, task and authorization status.|Subtract age from interval only on compatible meter basis; keep negative overdue values.
How does changing utilization move a meter-based due date?|Meter threshold, current age, daily exposure, work schedule and due time.|Compute days remaining using nonzero daily utilization; compare scenario sensitivities.
Are completed inspections detecting rather than hiding defects?|Inspection ID, eligible/checklist items, defects, WO link and recheck result.|Use checked items as denominator; compare pass rate with closure separately.
Is the lubricant indicator drifting from its reference under compatible sampling?|Oil proxy readings, reference, timestamp, load, servicing and sample limitations.|Compute absolute/relative deviation and slope; do not infer lab-grade contamination classification.
Can planned mechanical jobs fit resources and tool occupancy?|Job ID, crew roles, duration, individual effort, tool and part availability.|Calculate person-hours by role and compare schedule occupancy and constrained resources.
Does electrical work demand exceed qualified available hours?|Trade and skill coverage, productive hours, scheduled load and permit evidence.|Compare required vs qualified net capacity; eligibility is a separate hard constraint.
Is simulated pressure/leakage loss consistent with a deteriorating function?|Synthetic reference pressure, observed pressure; model leakage and component health.|Compute percentage pressure loss only from supplied example; model proxy cannot establish actual pressure.
Does PM improve reliability rather than merely increase completion?|Assessed PM obligations, timely service, operating exposure, failures and cost.|Compare compliance using complete cohort and exposure-adjusted failure rate using matched runs.
Can a PM program be piloted with credible workload and evidence?|Task scopes, triggers, crew, duration, inspections, verified closures and matched experiment.|Calculate workload difference and costs; compare equal-exposure failures and document capacity constraints.
Can maintenance history be joined reliably to each registered asset?|Required/registered IDs, duplicates, work request/closure IDs and status.|Calculate coverage with defined required population; unmatched records prevent full traceability.
Can duplicate requests be linked without deleting unique failure evidence?|Request IDs, symptoms, timestamps, review status and active link.|Count unique issues, preserve all source requests and distinct abnormality descriptions.
Does a reported work closure include traceable acceptance evidence?|WO status, completion and verified timestamps, authorization, excluded cancellations.|Divide verified closed by defined eligible cohort; separate pending verification.
Which equal-scope job plan uses less labor and total economic cost?|Craft hours, crew, approved rate assumptions, materials, outage and WO ID.|Compute labor estimate, then add separately documented incremental costs; compare scope.
Does the team meet the original frozen weekly schedule commitment?|Frozen week, baseline WO IDs, actual start/close dates, break-ins and cancellations.|Calculate completed-within-window fraction against original denominator; declare incomplete weeks.
What productive staffing capacity is actually available after commitments?|Shift length, productive allowance, trade, absences, assigned load.|Calculate net person-hours per craft and per week, compare demand separately.
How large is backlog in weeks at the actual available capacity?|Open estimated hours, unresolved scope, productive weekly capacity by trade.|Divide outstanding hours by nonzero capacity; document estimate uncertainty.
What stock trigger covers expected replenishment lead time plus safety units?|Demand per day/year, lead days, safety stock, inventory and reservations.|Calculate deterministic policy ROP; separate stochastic service-level sizing.
When is paying expedited freight economically justified?|Order ID, quantity, standard and expedited quoted cost, receipt date and downtime exposure.|Calculate incremental landed cost; compare avoided expected loss including risk.
What weekly work can be deferred without breaching critical obligations?|Work scope, duration, skills, capacity, booked load and critical deadlines.|Compare capacity margins by trade; record deferred tasks and break-in rationale.
What share of inspected equipment exhibits a persistent condition anomaly?|Survey tags, coverage, fixed threshold, flag, comparable load and time.|Calculate alert prevalence; repeat comparable sample and confirm false positives.
Is detection early enough to arrange safe intervention before functional failure?|Synthetic detection and failure hours or saved P–F study parameters, missed and timely episodes.|Calculate P–F window from observable times; compare simulated detection success by replication.
Is vibration evidence elevated relative to comparable operation?|Waveform/speed/sampling settings, RMS or model vibration units and asset record.|For pure sinusoids derive RMS from peak; compare repeated measurements, not generic acceptance thresholds.
Can spectral frequency be connected to known shaft speed and harmonics?|Saved RPM, sample rate/count, FFT bin centers and observed peaks.|Compute shaft/harmonic frequency and bin separation; peaks form hypotheses, not proof of cause.
Does the thermal anomaly persist under equivalent load and ambient conditions?|Survey peak, reference temperature, time, duty and measurement assumptions.|Compare absolute temperature difference; do not calculate percentage Celsius differences.
Is wear-debris concentration increasing enough to merit action?|Survey iron/oil proxy concentration and units, sampling times, work events.|Estimate trend per unit time from compatible measurements; repeat sample before causal attribution.
How many observed leak/ultrasound findings remain unresolved?|Finding ID, simulated inspection result, linked repair and verification.|Reconcile unique findings versus verified resolutions; no calibrated ultrasound level claim.
Does the drive-related indicator deviate at equal load?|Synthetic current baseline/observed amps; live drive proxy, load and time.|Calculate synthetic relative change; live proxy differences are not actual amperage.
How sensitive is estimated remaining life to the observed degradation slope?|Time-stamped health, threshold, exposure, interventions and projected decline.|Solve linear crossing time, compare alternate slope; no finite estimate with nonpositive decline.
Do recorded alarms identify true faults without overlooking missed failures?|Survey flags, confirmed faults, false positives/negatives, linked WO and confirmation window.|Calculate precision and sensitivity only when denominators exist; otherwise report unresolved evidence.
What is survival probability over a clearly defined mission?|Mission duration, events/censors, model and parameter estimate.|Compare complementary failure/survival probabilities; use observed censoring and uncertainty.
Are outages reduced through failure frequency, repair duration or both?|Operating exposure, failure counts, repair start/end, open/censored work.|Compute MTBF and active MTTR for consistent populations; leave zero-failure estimate undefined.
Which distribution assumptions describe observed lifetime behavior?|Completed and censored service lifetimes, model fit, hazard and mission time.|Compare exponential prediction and empirical KM; assess fit and constant-hazard assumption.
What Weibull shape, scale and quantile describe simulated service lifetimes?|Observed/censored life intervals, fitted shape/scale, fit diagnostics and mission duration.|Compute CDF/survival and B10; reject degenerate observations rather than forcing a fit.
How do right-censored intervals affect estimated survival?|Individual lifetime, event flag, entry time and ties.|Tabulate risk sets, events and censors; multiply conditional Kaplan–Meier factors.
Does series or redundant architecture better protect required function?|Component reliabilities at same mission, topology, dependencies, backup capability.|Compute independent series/parallel model; state independence and common cause limitations.
Which failure mode remains high priority after proposed controls?|FMEA mode, effect, S/O/D definitions, ratings, owner and residual rating.|Recalculate RPN and compare before/after; treat severity separately and never imply probability.
How do gate structures and assumptions change top-event probability?|Saved independent probabilities, gate type, investigation evidence and dependencies.|Compute AND/OR probabilities and compare common-cause sensitivity qualitatively.
Does confirmed evidence support a dominant cause and effective corrective action?|Failure IDs, chronology, classified causes, evidence links, intervention and verified follow-up.|Compute classified event frequency/Pareto; separate event counts from downtime/cost ranking.
Is a reliability improvement repeatable under matched baseline conditions?|Baseline/alternative exposures, failures, costs, seed and confirmatory seed.|Compute rate or MTBF change for equal scope; assess variability, cost and mitigations.
Which RCM task is justified by the specified function and consequence?|Required function, failure mode, hidden/visible consequence, task, economics and rationale.|Classify decisions by consequence, test economic assumptions only where risk allows.
Can autonomous/maintenance actions lift OEE while preserving quality?|Planned and run hours, benchmark rate, gross/good tonnes, verified TPM action.|Compute A×P×Q; check against good output divided by planned-time capacity.
What preventive replacement interval minimizes expected feasible economic loss?|Interval candidates, Weibull/observed life model, preventive/failure costs, horizon, trials.|Compare renewal economics or matched simulated costs per exposure; assess uncertainty.
Is the incremental strategic maintenance program worthwhile?|Program cost, avoided loss, baseline, alternatives, same horizon, seed and safety.|Compare net benefit and variability across matched replications; risk veto remains.
What is the probability of exceeding budget under uncertain scenarios?|Individual replicated costs or saved arm outputs, event definition, n, model and seed.|Count threshold exceedances; calculate Bernoulli proportion and standard error if independent.
Which maintenance-factor levels and interactions affect the response?|Factor names/levels, response, randomized run order, replications and saved worksheet.|Enumerate combinations, compute contrasts and assess residuals/interactions.
Is failure intensity improving over elapsed operating exposure?|Dated recurrent events, exposure windows, interventions, model outputs and diagnostics.|Compare exposure-normalized rates before selecting a time-varying intensity model.
Does an overhaul deliver lower cost per incremental useful hour?|Incremental cost, expected extra hours, production behavior and failure consequence.|Normalize by useful incremental hours; compare lifecycle value and uncertainty.
Can shutdown tasks fit within precedence, resources and permit constraints?|Task network, durations, predecessors, crews, approvals, resource conflicts and acceptance.|Identify critical path and compare forecast vs window; precedence minimum may be infeasible.
Which intervention can recover project schedule and limit overrun exposure?|Baseline/actual forecast, critical path, approved scope, resources, direct cost and contribution.|Compute excess hours and variance; distinguish forecast exposure from posted cost.
Can the department deliver the workload with current skills and coverage?|Staff groups, asset criticality, workload, skills matrix, risk and shift coverage.|Calculate population per team and productive capacity by trade; compare critical gaps.
How much routine annual funding remains after appropriate reserve?|Approved year budget, reserve, monthly allocations and commitments.|Calculate equal allocation as reference, reconcile reserve and monthly authorization.
Is unfavorable variance explained by work volume, price or timing?|Current-year budget/actual, category totals, commitments, exposure and repair outcomes.|Calculate signed variance and relative variance on identical basis; investigate drivers.
Which option minimizes discounted lifecycle cost for equivalent service?|Acquisition, installation, operation, maintenance, downtime, salvage and timing.|Discount cost/inflows consistently; compare same life and service assumptions.
Does shortest payback also deliver highest long-term economic value?|Incremental project cost, annual net cash flow, life, discount rate and safety/risk.|Compute simple payback then compare NPV with same horizon and scenario range.
Which training gaps affect qualified work coverage?|Staff skill/qualification, role, course completion, demonstration and staffing requirements.|Count gaps by role; distinguish simulated skill level from verified qualification.
What spending and renewal decisions protect fleet lifecycle value?|Replacement asset valuation, maintenance expense, criticality, age and risk.|Compare spend/RAV ratio only on equal valuation and period; investigate candidate groups.
Is work-order evidence compliance improving under consistent audit criteria?|Sample definition, order IDs, eligible evidence fields, exceptions and repeat audit.|Divide compliant by audited eligible count, report sampling limits and missing records.
Which improvement can be transferred across sites without overstating benefit?|Plant baselines, cost, benefits, rollout investment, residual risk and local constraints.|Sum comparable incremental benefits, deduct shared rollout once and assess local sensitivity.
Can the annual maintenance plan safely recover performance against target?|Year-to-date good output, remaining periods, target, OEE, safety, labor and finance.|Compute required rate and forecast gap; reject infeasible unsafe production recovery.`.split('\n').map((line,i)=>{const [question,fields,analysis]=line.split('|');if(!analysis)throw Error('Incomplete module '+(i+1));return {question,fields,analysis}})
if(studyBriefs.length!==70)throw Error('Expected 70 unique study briefs')
// Direct route to the evidence-producing screen rather than just the legacy intro practice area.
export const appliedRoutes=`
Production|Reports
Diagnostic lab|Equipment lab
Work orders|Planner
Experiments|PM plans
Asset register|Equipment lab
Condition monitoring|Equipment lab
Safety|Work orders
Inspections|Equipment lab
Asset register|Equipment lab
Reports|Production
PM plans|Planner
PM plans|Equipment lab
PM plans|Production
Inspections|Work orders
Diagnostic lab|Condition monitoring
Planner|Work orders
Workforce|Planner
Diagnostic lab|Equipment lab
PM review|Experiments
PM plans|Inspections|Work orders
Work orders|Asset register
Work orders|Planner
Work orders|Safety
Planner|Work orders
Planner|Work orders
Workforce|Planner
Planner|Work orders
Stores|Purchasing
Purchasing|Stores
Planner|Workforce
Diagnostic lab|Condition monitoring
P–F study|Experiments
Diagnostic lab|Condition monitoring
Diagnostic lab|Condition monitoring
Diagnostic lab|Equipment lab
Diagnostic lab|Condition monitoring
Inspections|Work orders
Diagnostic lab|Condition monitoring
Condition monitoring|Equipment lab
Diagnostic lab|Work orders
Lifetime data|Statistics
Reports|Lifetime data
Lifetime data|Statistics
Lifetime data|Statistics
Lifetime data|Statistics
Statistics|Experiments
FMEA & RCM|Equipment lab
Failure analysis|Statistics
Failure analysis|Work orders
Baseline comparison|Experiments
FMEA & RCM|Equipment lab
TPM|Production
Experiments|PM review
Experiments|PM plans
Experiments|Statistics
Statistics|Experiments
Statistics|Lifetime data
Experiments|Finance
Shutdown|Planner
Shutdown|Planner
Workforce|Planner
Finance|Reports
Finance|Reports
Asset register|Finance
Finance|Reports
Workforce|Planner
Asset register|Finance
Safety|Reports|Work orders
Corporate portfolio|Career
Reports|Scorecard|Career
`.trim().split('\n').map(x=>x.split('|'))
if(appliedRoutes.length!==70)throw Error('Expected 70 evidence routes')
