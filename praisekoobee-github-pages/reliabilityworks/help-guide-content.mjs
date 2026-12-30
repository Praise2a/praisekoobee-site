// ReliabilityWorks navigation and operating handbook. Screen names are
// deliberately identical to the simulator navigation; see coverage test.
const item=(screen,goal,steps,read,next,keywords='')=>({screen,goal,steps,read,next,keywords})
export const sections=[
 {id:'start',title:'Start',summary:'Choose a learning path, manage the clock and get help.',items:[
  item('Home','Choose your learning or management objective and open the right working area.',[
   'Review the current campaign and its measured progress. Open Resume to return to the active mode.',
   'Choose Academy, Equipment Laboratory, Maintenance Planner, Open Simulator, Challenge Mode or Career Mode.',
   'Use current campaign changes the mode without starting over. New campaign archives the current campaign and starts a separate scenario. Back up important progress first.',
   'Open Guided 24-checkpoint day for a structured first experience, or Review annual score for a management overview.'
  ],'Mode progress measures different outcomes: lessons, verified jobs, annual hours, challenge objectives or career rank. It is not a universal completion score.',['Guided day','Campaigns','Scorecard'],'dashboard start launch modes'),
  item('Guided day','Experience a supervised industrial maintenance day with 24 evidence-based checkpoints from 06:45 to 19:00.',[
   'Select Start guided day (archive current campaign). Read the current checkpoint, then select Open followed by its screen name.',
   'Perform the indicated simulated task, then return to Guided day via the Start navigation group.',
   'Select Record review and advance when the required evidence is recorded. If the job cannot be completed safely or in time, select Escalate exception and advance.',
   'Review the training timeline, verified evidence count, carried-forward exceptions and final scorecard.'
  ],'Clock labels are educational checkpoint times; the production engine accounts for actual elapsed hours. Advancing is not evidence that a repair was finished.',['Shift meeting','Planner','Work orders','Scorecard'],'guided shift tutorial workflow'),
  item('Clock & calendar','Configure timing, automatic interruptions and training events.',[
   'Use the top Run, Advance and Pause controls to manage the shared campaign clock. Select duration before Advance; speed applies to running playback.',
   'Choose which conditions interrupt the clock, set minimum spacing and save interruption settings. Keep safety pauses enabled.',
   'Use the minute-level operations schedule to set a future condition reading, simulated failure, spare shortage, changed load or review checkpoint.',
   'Check the recorded last pause reason before resuming. Find operating days, planned hours, holidays and shutdown windows under Production.'
  ],'Calendar hour H0 is the opening of the campaign; H24 is one full simulated day. Production, wear and stochastic failures are integrated at hourly boundaries; minute events do not invent partial-hour production.',['Production','Reports','Shift meeting'],'time calendar run pause advance real time'),
  item('Help Guide','Find a task, understand the next step and move directly to the correct screen.',[
   'Use the quick-start and workflow chapters above the screen directory.',
   'Select a group or search by screen, activity or term such as vibration, PM, permit, spare or report.',
   'Expand any screen entry for operating steps and interpretation. Open screen buttons take you directly to that screen.',
   'Select Print / save PDF for a reference copy. Return to Help Guide from the Start group whenever needed.'
  ],'The guide is instructional. Reading or printing it does not change any maintenance decision, budget or campaign record.',['Home','Campaigns'],'navigation search print user manual')
 ]},
 {id:'operations',title:'Operations',summary:'Understand the plant, coordinate the shift and protect safe production.',items:[
  item('Plant overview','See the facility, production lines, equipment condition and current shift priorities.',[
   'Review the header: plant name, clock, availability, OEE, prime output, failures, open orders and funds left.',
   'Use Facility area and Production line to explore the yard, process lines, stores and supporting areas. Select a tagged machine in the scene or the line strip.',
   'Change view, use camera reset and Expand view for closer inspection. Click Return to lab or press Escape to leave expanded view. Toggle Sound on/off for synthetic industrial effects.',
   'Use Inspect asset, Request work, or Review briefing to continue from the selected condition. See the activity log for recent events.'
  ],'Low health, high vibration or a failed machine indicates a need for evidence and prioritization; realistic animation is illustrative. The 3D scene is a training model, not an OEM digital twin.',['Equipment lab','Shift meeting','Production','Work orders'],'facility 3d sound warehouse yard overhead camera'),
  item('Asset register','Find, register and manage serialized equipment records and life-cycle evidence.',[
   'Filter the asset hierarchy by search, line, department or status; select the required equipment tag.',
   'Review master data, criticality, installation details, supplier references, service history and component bill of materials.',
   'For a simulated new asset or master-data revision, complete the required fields and save. Retiring or disposing preserves the historical record but changes availability.',
   'Inspect the training manual and conceptual drawing, attach relevant evidence, or use the OEM and instrument reference area before updating maintenance decisions.'
  ],'Asset and component identity connect work orders, readings, stock usage, costs and history. Imported reference records must be reviewed; a teaching document is not a certified OEM instruction.',['Equipment lab','PM plans','Stores','Finance'],'asset hierarchy master bom lifecycle oem drawing'),
  item('Equipment lab','Inspect specific equipment, explore a virtual assembly and prepare maintenance work.',[
   'Select the equipment from the list or from Plant overview, then review its condition, component wear, maintenance history and present work state.',
   'Use the facility model and component selection to inspect the assembly. Choose a linked practice or demonstration; follow the displayed instructional steps.',
   'Record a finding, visit Diagnostic instruments or Inspect and compare against the modeled limits.',
   'If appropriate, create or send a detailed CMMS draft and review it in Work orders. A virtual exercise does not authorize an actual job or close it automatically.'
  ],'The equipment record changes with simulated operating time, load, condition and service. A model demonstration is not proof that a simulated repair or verification took place.',['Condition monitoring','Diagnostic lab','Work orders','Inspections'],'equipment 3d assembly training practice component'),
  item('Shift meeting','Lead and record the shift handover for all ten departments.',[
   'Review the named shift chair and the recorded handover hour. Select Listen to meeting to hear the full 52-turn chair-led discussion; each representative introduces their function.',
   'Follow the captions and highlighted department; Pause voices, Next speaker, Stop voices and Voice volume control playback. Use Listen to discussion to hear only one department.',
   'For the actual review, enter relevant chair-response evidence; select Reviewed, or select an escalation owner and future due hour and Escalate with action.',
   'Review the meeting action register and carry over outstanding work. Record the chair summary and Close reviewed meeting only after all ten departmental decisions are recorded; export minutes if needed.'
  ],'The spoken meeting uses recorded campaign figures and proposed follow-up; listening pauses the clock but does not record a review or approve work. Production, Mechanical, Electrical, Reliability, Maintenance planning, Warehouse, Safety, Finance, Human resources and Procurement all report.',['Planner','Production','Safety','Reports'],'voice audio sound speaker chair handover minutes'),
  item('Production','Manage operating calendars, orders, finite scheduling, utilities and delivery.',[
   'Review the production coordination and effectiveness dashboard; check constrained or down production lines.',
   'Create customer production orders with product, tonnes, due hour, sales price and late penalty. Enable finite scheduling if you want unbooked lines to idle; reserve stock, book slots or generate finite bookings.',
   'Review setup time, nominal capacity, scheduled maintenance/exclusions, utilities, actual good output and finished inventory. Dispatch available stock manually or enable automatic dispatch according to the case.',
   'Use Operating calendar and Shutdown and changeover windows to manage planned time; inspect Utilities control room, standby power, service kits and recovery workflows. Address open industrial events and monitor shipping history.'
  ],'OEE is measured against planned production, OOE against operations and TEEP against calendar time. A forecast is not a guarantee. Check actual shipped tonnes, due dates, line losses and inventory before committing a new order.',['Planner','Shutdown','Finance','Scorecard'],'oee ooe teep capacity utilities schedule customer shipping dispatch'),
  item('Safety','Review fictional permits, incident records, stop-work and verified handback.',[
   'Select the affected work order and declare the hazards shown by the task. Check required permit classes and missing conditions; use only the simulator controls.',
   'Complete the appropriate simulated permit checks, qualified resource verification and approval before the order can start. If an authorization is missing, leave the work on hold.',
   'Use simulated emergency stop-work and recovery for an unresolved hazard. Record near misses, incidents or audit findings and assign corrective actions.',
   'After work, verify the modeled acceptance and handback. Close the work order only if the recorded requirements are met; leave unresolved findings open.'
  ],'Safety is a hard constraint, not a cost trade-off. A serious simulated violation can cap a management score. The simulator cannot authorize real permits, isolation, repairs or return to service.',['Work orders','Shutdown','Failure analysis','Scorecard'],'permit hazard safety near miss incident handback stop work')
 ]},
 {id:'maintenance',title:'Maintenance',summary:'Plan, schedule, resource, execute and verify maintenance work.',items:[
  item('Work orders','Turn condition or reliability findings into tracked maintenance requests and verified jobs.',[
   'Request work from an asset or prepare the detailed request with scope, priority, due date and estimated resources. Detailed requests must be reviewed and approved before planning.',
   'Check parts and reserve materials, choose a qualified technician and proposed hour, then Plan. Use Planner for dependencies, tools, helpers and capacity.',
   'When resources, schedule and simulated permits are ready, Authorize, then Start. Advance the clock until work is complete.',
   'Review findings, required handback and acceptance-test evidence; then Verify and close. Check estimated versus actual cost and repeat/reopened work in history.'
  ],'Requested → approved/planned → authorized → started → awaiting verification → closed. A job does not earn completion simply because it is scheduled or work has begun.',['Planner','Stores','Safety','PM review'],'cmms work order request approval plan start verify close'),
  item('PM plans','Choose and revise preventive, predictive or corrective maintenance policies.',[
   'Select the asset and review its purpose, wear, risk, service history and current policy.',
   'Set a suitable strategy and trigger using Maintenance strategy decision: calendar or running hours, cycles, production, condition or supported combined triggers as applicable.',
   'Save the approved revision and review Due now. Request appropriate service work, or use routine automation only where the simulator allows noncritical approved PM.',
   'Use Inspection schedule and Program review to compare compliance, detections, cost and timing; revise with measured evidence.'
  ],'Preventive work that is too frequent can cost more and introduce defects; too infrequent can miss deterioration. Critical checks require review, not automatic shortcuts.',['Inspections','PM review','Experiments','FMEA & RCM'],'pm preventive predictive trigger service interval automation'),
  item('Inspections','Build recurring condition rounds and record actual checklist results.',[
   'Select the equipment and choose checks, responsible inspector, trigger basis, interval, grace period and supplier checklist where appropriate.',
   'Save inspection schedule. When due, open the checklist and review raw and applied measurements with the displayed limits.',
   'Choose Pass or Fail for each reading using the stated direction (equality passes); document findings and Submit inspection. A failed check can create a linked work request.',
   'Review pending, overdue, timely, assessed and missed checks, task effectiveness and completed observations. Export inspection CSV for evidence.'
  ],'Inspection compliance = timely checklists divided by assessed obligations; it differs from service PM compliance. Interpret an undefined metric as insufficient observation rather than zero performance.',['Condition monitoring','Work orders','PM review'],'inspection checklist round compliance supplier frequency'),
  item('PM review','Evaluate whether the maintenance program is effective and economical.',[
   'Review Program review by asset: check visits, findings, late rounds, costs and repeat repairs.',
   'Use replacement interval experiment; enter justified lifetime shape/scale, horizon, trials, preventive/failure costs and downtime loss.',
   'Compare intervals, uncertainty and risk. Review early high-health replacements and missed detections rather than choosing the lowest cost blindly.',
   'If supported, adopt a test interval through the explicit control; review plan revisions and service evidence.'
  ],'The interval experiment is a synthetic paired study, not an exact prediction of the live plant. Time, risk, evidence and maintenance-induced failure assumptions all matter.',['PM plans','Experiments','Lifetime data','FMEA & RCM'],'weibull recurring pm interval cost compliance review'),
  item('Planner','Build a realistic, resource-levelled maintenance schedule and control backlog.',[
   'Select the period and pending work order. Set start hour, technician, assistants, shared tools and predecessors; check job duration and due date.',
   'Review forecast capacity, material reservation, labor eligibility, work windows and conflicts. Book only feasible work.',
   'Level or optimize the schedule using the provided controls; review emergency replanning and the frozen weekly plan before making changes.',
   'Track overdue work, compliance, actual starts and finishes. Use the work order or risk desk for permit, clearance and physical-work simulation.'
  ],'A Gantt bar is a booking, not a completed job. Compare demand and available person-hours; overlapping jobs on one line do not independently double-count the same lost capacity.',['Work orders','Workforce','Stores','Shutdown'],'gantt schedule capacity backlog resource conflicts'),
  item('Workforce','Manage shifts, qualifications, capacity, support roles, contractors and development.',[
   'Select a member and review skill, trade, availability and recent work. Assign shifts, record absence or authorize overtime with modeled restrictions.',
   'Train or cross-train employees, recruit or contract when capacity is insufficient, and review succession coverage.',
   'Review planners, reliability engineers and supervisors in the support organization. Assign measurable specialist tasks and verify their evidence after time has elapsed.',
   'Assess job performance, repeat repairs, contractor service and individual development/appraisals using recorded evidence.'
  ],'A headcount alone does not mean a qualified crew is available. Fatigue limits, skill, coverage, shift eligibility and job overlap determine readiness. Repeat repairs do not establish individual fault.',['Planner','Safety','Career','Scorecard'],'staff personnel crew shifts fatigue succession'),
  item('Stores','Manage spare stock, serialized units, reservations and repairable materials.',[
   'Select a part or SKU and review on-hand, reserved, available, min/max, criticality and bin location.',
   'Use inventory policy and replenishment calculations; post physical count or reconcile discrepancies; review ABC/XYZ and movement history.',
   'Locate or scan serialized units, reserve compatible stock for work, move units between bins, or review repairable cores, rebuilds and insurance-spare alternatives.',
   'If stock is insufficient, open Purchasing, obtain approved material and verify receipts before assuming it is available.'
  ],'On-hand is not always unreserved available. Quarantined, reserved or incompatible units cannot be treated as usable. Stockout exposure is an upper-bound estimate, not additive actual production loss.',['Purchasing','Work orders','Planner','Finance'],'inventory warehouse serialized sku abc xyz min max spare stock'),
  item('Purchasing','Obtain approved parts and services, manage receiving, suppliers and warranty.',[
   'Select item and quantity; Compare quotes or issue formal RFQ and review price, lead time, quality and vendor qualification.',
   'Award or request the requisition, then approve within authority. Review contracted SLA and supplier performance, purchase status and arrival date.',
   'When material arrives, Inspect and release accepted units. Quarantined or rejected units are not available until the appropriate receipt/claim process completes.',
   'Review installed-part warranty notices, supplier corrective actions, contractor disposition and on-time/quality performance. Record or export decisions where available.'
  ],'Order placement is not stock receipt. Lead time, acceptance and part life affect actual simulated outcomes; qualification can block future awards.',['Stores','Work orders','Finance','Production'],'rfq purchase supplier warranty receipts vendor contract'),
  item('Shutdown','Plan and execute an industrial turnaround under resource, safety, time and budget constraints.',[
   'Open the annual shutdown challenge/turnaround command center; review its 85-activity WBS and the 72-hour target, internal crews, contractors, cranes and budget.',
   'Review dependencies and CPM/PERT estimates, level resources and test the standalone baseline. A feasible plan is an estimate, not actual completion.',
   'Where you execute the live linked shutdown, bind activities to CMMS jobs, mobilize resources, approve requests, reserve material, plan, verify readiness and authorize simulated permits before starting.',
   'Monitor actual booked/start/verified finish and constraints; revise disruptions, record exceptions or extend the window when justified. Verify every handback and report actual overrun rather than calling it a pass.'
  ],'The 72-hour goal is a challenge constraint, not a guarantee. Distinguish standalone WBS baseline calculations from live CMMS execution and actual verified milestones.',['Planner','Work orders','Safety','Reports'],'turnaround wbs cpm pert 85 72-hour shutdown')
 ]},
 {id:'reliability',title:'Reliability',summary:'Analyze condition, failure mechanisms, strategies and measured improvements.',items:[
  item('Condition monitoring','Monitor trends and identify abnormal deterioration by asset.',[
   'Select the equipment in Plant overview or Equipment lab, then open Condition monitoring.',
   'Review temperature, vibration, oil contamination and health charts and sensor history; compare readings over the same operating context.',
   'Open Equipment lab or Diagnostic lab to validate the indication using an appropriate simulated instrument.',
   'Export full condition history when you need evidence for a P–F study, RCA or maintenance strategy decision.'
  ],'A trend or threshold crossing is a warning, not proof of a specific cause. Compare raw/applied measurements, time trend, operating changes and calibration.',['Diagnostic lab','P–F study','Failure analysis'],'condition trend sensor vibration oil temperature health'),
  item('Diagnostic lab','Practice instrument selection, vibration diagnosis and condition-survey evidence.',[
   'Select the asset and survey point. Review the available measurements and record a condition survey using the appropriate simulated instrument.',
   'Use Thermal camera, oil sample and interpretation, ultrasound/electrical/alignment/pressure/flow measurements as available. Review assumed calibration and uncertainty.',
   'In Vibration analyzer, choose speed, channel and fault signal, Capture, compare time waveform and spectrum/envelope, then use Blind test and Check diagnosis.',
   'Export evidence and request a work order or investigate alternatives. Record condition changes and verify the result after the intervention.'
  ],'FFT peaks, rotating frequency, sidebands, thermograms and oil results are synthetic teaching observations; they do not certify a physical fault. Calibration assumptions and uncertainty may change interpretation.',['Equipment lab','Condition monitoring','Failure analysis','Experiments'],'fft spectrum thermography oil ultrasound motor current alignment'),
  item('P–F study','Compare detection methods and intervals from potential to functional failure.',[
   'Choose the asset and teaching case or load a reviewed lifetime/condition calibration where supported.',
   'Set the monitoring interval, expected warning window and detection assumptions, then Run 500 scenarios to compare timely, late and missed detections.',
   'Compare combined detection technologies and review cost, false alarms and lead time. Use Trend estimate on consistent live observations for an exploratory remaining-useful-life estimate.',
   'Record study assumptions and export results; compare against risk and the actual PM/inspection plan before adopting a change.'
  ],'P = detectable deterioration; F = functional failure. Shorter intervals can improve detection but add cost or alarms. RUL is an uncertain extrapolation, especially across repairs or operating changes.',['Condition monitoring','Diagnostic lab','PM plans','Experiments'],'pf potential failure warning window rul predictive detection'),
  item('Failure analysis','Investigate evidence and define corrective actions that prevent recurrence.',[
   'Select the asset; start New investigation using live history or a teaching case. Define the problem, event date, effects and containment.',
   'Gather work-order, condition and failure history; use Pareto, five whys, fishbone, change/barrier evidence or fault tree as appropriate; attach supporting local evidence.',
   'Separate physical, human and organizational hypotheses. Confirm the cause with evidence rather than assumption. Record the corrective action, owner, deadline and estimated resource.',
   'Validate the result and prevent recurrence before closing the investigation; use work orders, FMEA or PM plans for changes to actual simulated strategy.'
  ],'Correlation, repeated symptoms or a completed fishbone do not establish root cause. Closure requires documented evidence and verification; a modelled fault tree is simplified.',['Condition monitoring','FMEA & RCM','Work orders','Reports'],'rca root cause pareto fishbone 5 why fault tree 8d'),
  item('FMEA & RCM','Prioritize failure risk and select an appropriate maintenance strategy.',[
   'Open Criticality & risk, select the asset and assess likelihood and consequences. Record any mandatory safety override and verified residual mitigation.',
   'Open FMEA worksheet; document function, functional failure, mode, effect, cause, prevention and detection controls. Assess severity, occurrence and detection, then assign actions.',
   'Open RCM decisions; answer the seven function, failure, effect, consequence, task and default questions. Assess feasibility, detectability, age-related mechanism and costs.',
   'Review the recommended strategy and implement only through the explicit approved application. Verify residual risk and document the linked maintenance plan.'
  ],'RPN = severity × occurrence × detection; high-severity effects remain important even with a low RPN. Protective, safety and environmental risks cannot be accepted on economics alone.',['PM plans','Failure analysis','Safety','Experiments'],'criticality risk matrix failure mode effects rcm rpn'),
  item('TPM','Involve operators and support teams in structured equipment improvement.',[
   'Select the asset and review its present condition. Choose an appropriate TPM pillar or autonomous maintenance activity.',
   'Record the operator observation, improvement action, owner, due hour and budget where applicable.',
   'Use the TPM action board, equipment readings and linked work requests to track progress. Operator observations do not substitute for qualified maintenance or permits.',
   'Verify evidence and close the action; share learning during the shift meeting and review effect on reliability and output.'
  ],'TPM is a systematic shared improvement approach. Completed activities do not automatically establish equipment restoration or sustainable OEE improvement.',['Equipment lab','Shift meeting','PM plans','Scorecard'],'tpm total productive maintenance autonomous operators'),
  item('Lifetime data','Measure reliability from failures and surviving exposure.',[
   'Choose the asset, Load selected machine, Load same equipment across lines or Load teaching data.',
   'Review or replace the worksheet: hours and event indicator (1 = failure, 0 = right-censored/surviving). Enter mission hours.',
   'Select Analyze reliability; inspect Kaplan–Meier survival, confidence limits, failure/censor counts and fitted Weibull, exponential, lognormal or normal results where estimable.',
   'Compare AIC, B10, mission reliability and graphical diagnostics; export inputs, fitted report CSV or survival graph.'
  ],'A surviving observation is not a failure. Sparse or identical failures can make estimates unavailable. Mission time beyond follow-up is extrapolation; lowest AIC alone is not proof of fit.',['Statistics','Experiments','PM review','P–F study'],'weibull kaplan meier censored b10 survival mttf'),
  item('Statistics','Use the statistical workbench for engineering and reliability decisions.',[
   'Choose a Study, Load teaching worksheet or provide compatible observations in the specified format.',
   'Complete relevant mission, observation, temperature, cost or fleet parameters; select Analyze study.',
   'Check model assumptions, numerical results, plots and uncertainty before interpreting the engineering consequence. Use the reference panel for calibration/equivalence evidence.',
   'Export data CSV, first graph PNG or print the report. Use relevant results to formulate a hypothesis or matched trial rather than bypassing an approval.'
  ],'Statistics workbench offers modeled methods with stated assumptions, not a guarantee of identical output to every version or option in Minitab Desktop. Not measured does not mean zero.',['Lifetime data','Experiments','Baseline comparison','Reports'],'statistics distributions confidence interval minitab uncertainty model'),
  item('Experiments','Compare maintenance options in controlled, paired simulation experiments.',[
   'Select one of the 20 protocols and Load experiment design; Link current campaign data or use the teaching lifetime assumptions.',
   'Set baseline, alternatives A/B, horizon, replications and seed inside the modeled bounds; Run matched trials.',
   'Review mean cost, paired differences and confidence limits, failures, downtime, output, availability and stockouts. Run confirmation seed without changing the design.',
   'Choose and score the conclusion; save/export the experiment record. Apply approved setting only when eligibility is shown and you accept the exact setting.'
  ],'An independent matched trial does not mutate the live plant. Elapsed campaign changes are descriptive, not causal proof. A confidence interval crossing zero does not establish a clear improvement.',['Baseline comparison','PM plans','Statistics','Reports'],'doe experiments matched replications confidence confirmation seed'),
  item('Baseline comparison','Compare the changed live campaign against an independent replay of the same starting state.',[
   'Capture the baseline before changing strategy; record exact starting state and random seed.',
   'Return to the working screens, implement the permitted improvement and advance the live campaign for a defined interval.',
   'Replay the captured original state for the same elapsed hours with its original settings; review original versus actual result.',
   'Compare output, cost, availability, risk and evidence. Use controlled experiments to estimate sampling uncertainty and replicate results before claiming causation.'
  ],'A matched single-case replay is useful but is not a randomized multi-replication experiment. Do not compare periods of unequal duration or confuse a training benchmark with measured history.',['Experiments','Scorecard','Reports'],'baseline before after replay compare seed')
 ]},
 {id:'management',title:'Management',summary:'Review financial consequences, performance, roles and enterprise decisions.',items:[
  item('Finance','Manage maintenance funds, annual/monthly budgets and capital and life-cycle economics.',[
   'Review annual appropriation, current-year actuals, month/category plans and cumulative maintenance funds. Compare dates and categories before approving spending.',
   'Evaluate investment and Keep versus Replace alternatives using common horizons, discounting, actual/estimated costs and realistic savings.',
   'Review modeled consolidated financial statements, cost history, ledger reconciliation and invoices. Distinguish funding transfers, inventory, expenses and capital projects.',
   'Record approvals within authority, review outputs after the simulated intervention and export ledger, statements or investment evidence.'
  ],'Budget variance is budget minus actual; negative means overspend. Modeled accounting statements are illustrative, not audited IFRS/GAAP statements or actual cash accounts. A proposed investment is not an executed replacement.',['Scorecard','Reports','Corporate portfolio','Asset register'],'budget finance costs capex npv eac accounting ledger roi'),
  item('Scorecard','Review twelve annual management objectives, evidence coverage and balanced performance.',[
   'Open the current management-year scorecard and note the period and weighted evidence coverage. Review actuals versus targets across safety, production, reliability, maintenance, people and finance.',
   'Check the calculation reconciliation: PM actual numerator and denominator, planned/emergency labor, budget and actual costs.',
   'Review objective performance and unresolved risks. Record appraisal evidence where appropriate; adjust target controls only according to the learning scenario.',
   'At milestones or the year boundary, review annual history and compare successive periods using their own measurements.'
  ],'The score can be provisional when evidence is incomplete; an undefined calculation is not a pass. Serious simulated safety violations cap the score. Annual cost is distinct from cumulative cost.',['Finance','Career','Reports','Baseline comparison'],'kpi performance annual targets grade appraisal score evidence'),
  item('Reports','Generate professional dated reports and export recorded evidence.',[
   'Choose a report type from the 24 report templates, enter from/to elapsed campaign hours and select equipment where applicable.',
   'Select Generate report and inspect dates, totals, tables, graphs and any data limitations. Use the automatic report register for saved daily and paused-period snapshots.',
   'Choose the applicable native export format: Word, Excel, PDF, CSV, PowerPoint or PNG where offered. Open the downloaded file to verify the correct period and report.',
   'Archive the campaign or retain the report as learning or management evidence. Use appropriate reports for handover, maintenance, failure, finance, shutdown, training or final presentation.'
  ],'A current summary is not a substitute for a correctly dated period report. Report values describe the simulation; missing observations and historical coverage limitations must remain visible.',['Scorecard','Finance','Campaigns','Academy'],'report export pdf word excel pptx csv png report dates'),
  item('Career','Develop verified competence and progress from trainee to corporate maintenance director.',[
   'Enable Career mode. Review your current rank, responsibility and simulated spending limit per decision.',
   'Check promotion requirements, including completed training, actual verified work, development objectives, score and other evidence where shown.',
   'Respond to promotion interviews and record appraisal/development evidence. Request review or approvals for decisions beyond the role limit rather than trying to bypass them.',
   'Promote when the modeled requirements are satisfied; review rank history, appraisal records and development objectives through successive years.'
  ],'Fifteen career ranks have increasing duties and authority. A title, interview answer or high score alone does not replace recorded practical evidence or formal real-world qualifications.',['Academy','Scorecard','Work orders','Corporate portfolio'],'career rank promotion interview appraisal spending authority'),
  item('Challenges','Practice targeted industrial scenarios using objectives, resources, budget and a deadline.',[
   'Choose one of 15 challenges and Guided, Professional or Expert difficulty; set the seed. Starting a challenge archives the current campaign and creates a specified practice case.',
   'Review the exact target, remaining time, resources, budget and coaching. Open related working screens to carry out the required real simulated actions.',
   'Monitor progress against each objective. Keep safety and work authorization constraints in place, and record any unmet requirement.',
   'Review the final result and challenge history. Repeat in a separate archived campaign to compare a different strategy rather than changing the target.'
  ],'Meeting one KPI is not necessarily passing the challenge. Targets must be achieved within the specified time and with qualifying evidence; missed deadlines or unsafe work remain failures.',['Home','Work orders','Scorecard','Reports'],'challenge scenario time limit difficulty guided professional expert'),
  item('Corporate portfolio','Manage multiple plants with one clock and separate operational/financial records.',[
   'Review primary Northline Steel and any commissioned regional site. Commission an additional simulated plant only when appropriate for the campaign.',
   'Use Manage site/Manage primary plant to switch the working plant; verify the plant name in the header before taking action.',
   'Compare site metrics and consolidated modeled statements. Review capital investment competition using expected value, NPV and consequences; approve within authority.',
   'Transfer approved capital, unreserved stock or finished products between sites as needed; review the corporate decision register and export site records.'
  ],'All plants advance with the shared simulation clock, but operations, assets, budgets and stock remain site-specific. Interplant transfers are not external sales revenue.',['Production','Finance','Career','Campaigns'],'multi plant regional corporate investment transfer consolidation')
 ]},
 {id:'learning',title:'Learning',summary:'Study the academy, administer training and preserve campaigns.',items:[
  item('Academy','Work through 70 maintenance and reliability modules over seven stages.',[
   'Choose the module and stage. Read objectives, terms, theory, worked example, equipment/context and simulated method.',
   'Open the linked lab or simulator screen; capture the required asset, seed, hour, readings and applied evidence. Complete the experiment/practice before interpreting the results.',
   'Check the numerical answer and concept decision. Complete live practicum, exam, portfolio and standards-review checkpoints where applicable; review recorded feedback and instructor evidence.',
   'Track original practice passes, full module evidence, live practicum and instructor recommendation separately. Export or print module reports and save campaign progress.'
  ],'The 22 checkpoints per module distinguish study, practice and evidence-based assessment. Passing a numerical exercise is not the same as full competency or external professional accreditation.',['Equipment lab','Experiments','Statistics','Instructor'],'academy curriculum modules courses assessment exam practicum'),
  item('Instructor','Prepare simulated training cases and assess learners.',[
   'Use scenario controls to select the asset and inject a training failure or spare shortage. Archive or back up a campaign before making a controlled case.',
   'In Local classroom, create a class, open it, and register learners. Create an assignment from the current scenario with a title, mode and deadline.',
   'Export the assignment file for distribution; import submitted campaign JSON for assessment and compare recorded score, grade and evidence coverage.',
   'Export classroom records. The online classroom requires a separately configured and authenticated host; use local/portable files until connected hosting is actually available.'
  ],'Local classroom records are browser-local and not tamper-proof or centrally authenticated. Do not enter real sensitive learner information in this training model unnecessarily.',['Academy','Campaigns','Challenges','Reports'],'instructor classroom learner assignment training local online'),
  item('Campaigns','Preserve, resume, duplicate, export or restore an independent simulator campaign.',[
   'Select Save named archive and choose an informative name including case or seed; active campaign autosaves separately.',
   'Review saved archives, Resume or Duplicate a selected record. Export a JSON backup to move a campaign or retain an offline copy.',
   'Restore only a valid ReliabilityWorks campaign JSON that you trust; a restore replaces the active campaign. Export/archive the current campaign first.',
   'Enter start date, seed and budget for a new campaign only when intended. Use Delete only on the specific archive you no longer need.'
  ],'Browser storage is local to the same browser/profile and origin. Refreshing normally preserves progress, but clearing site data, changing browser/device or starting a new campaign may not. Back up before changes.',['Home','Instructor','Corporate portfolio','Reports'],'save backup restore JSON archive reset campaign seed')
 ]}
]
export const workflows=[
 {title:'01 · Start your first shift',text:'A guided route for new learners or supervisors.',steps:[
  ['Home','Choose Open Simulator for free exploration, or Guided day for a structured walkthrough. Save a named archive before starting a new mode.'],
  ['Plant overview','Read the selected asset, warnings, current shift time and production header; inspect a machine or open the briefing.'],
  ['Shift meeting','Listen to the chair-led discussion and record actual departmental decisions, owners and due hours.'],
  ['Planner','Review due work, qualified crew, materials and the production window. Schedule only feasible jobs.'],
  ['Scorecard','At the end of the shift, compare measured results; open Reports to retain evidence.']
 ]},
 {title:'02 · Follow a maintenance request through closure',text:'Do not jump directly from a warning to a finished job.',steps:[
  ['Equipment lab','Select the correct asset, inspect its history and record the symptom. Confirm with a Diagnostic lab or condition survey if necessary.'],
  ['Work orders','Create the request with scope, priority and due date. Review and approve the detailed request if required.'],
  ['Stores','Check compatible available materials and reserve stock; if missing, request and inspect incoming supplies in Purchasing.'],
  ['Planner','Allocate qualified crew, helpers, tools, start hour and dependencies. Review conflict and capacity warnings, then book.'],
  ['Safety','Complete simulated hazard/permit and authorization requirements. Return to Work orders; authorize and start only when ready.'],
  ['Work orders','Advance the clock to completion, verify acceptance/handback, document findings and close. Review actual cost and history; never claim completion with an open exception.']
 ]},
 {title:'03 · Build and validate a reliability improvement',text:'Separate a symptom, a failure mechanism and evidence of improvement.',steps:[
  ['Baseline comparison','Capture a baseline before altering policy.'],
  ['Condition monitoring','Review time-series readings; capture a Diagnostic lab survey.'],
  ['Failure analysis','Identify and test a potential cause using actual data; assign a corrective action.'],
  ['FMEA & RCM','Assess consequence and feasible task; compare risk and policy.'],
  ['Experiments','Run matched replications and an unchanged confirmation seed; review cost, downtime, risk and uncertainty.'],
  ['PM plans','Apply only a supported, approved policy revision. Measure outcomes and use Baseline comparison on equivalent elapsed time.']
 ]},
 {title:'04 · Manage production, budgets and longer campaigns',text:'For an operations leader, reliability manager or director.',steps:[
  ['Production','Confirm calendars, line capacity, orders, dispatch and utility dependencies. Identify actual constraints.'],
  ['Finance','Allocate budget and compare expenditure, capital and replacement economics. Check approvals.'],
  ['Scorecard','Review actual versus target and evidence coverage; reconcile annual measures within the correct period.'],
  ['Career','Review responsibility, spending authority, promotion requirements and development objectives.'],
  ['Corporate portfolio','Commission/select a regional plant if part of the case; use shared-clock site comparison and approved transfers.'],
  ['Reports','Generate dated reports and keep a named campaign archive.']
 ]},
 {title:'05 · Learn, teach and assess',text:'Use training evidence rather than treating reading as completion.',steps:[
  ['Academy','Select a stage/module; learn concepts, complete worked examples, gather recorded evidence and perform assessment.'],
  ['Challenges','Select a scenario/difficulty and monitor every qualifying objective until a recorded pass or fail; archive before replacing an active case.'],
  ['Instructor','Prepare a controlled scenario, create a local classroom assignment and export portable files. Import submitted campaign backups and verify learner evidence.'],
  ['Campaigns','Keep distinct named archives, JSON backups and report files for each learner or experiment.']
 ]}
]
export const terms=[
 ['H / elapsed campaign hour','H0 is opening; H24 is a full calendar day. Work booking and due hours use elapsed simulated time.'],
 ['Availability','Operating line-hours ÷ planned production line-hours; inspect the report’s exact denominator.'],
 ['OEE / OOE / TEEP','Overall equipment effectiveness (planned time), operations effectiveness and total effective equipment performance (calendar time). Review availability, performance and quality separately.'],
 ['MTBF / MTTR','Mean time between recorded failures / mean time to repair or downtime. No observed failure can mean the measure is unavailable.'],
 ['PM compliance','Timely qualifying preventive service obligations ÷ assessed obligations. Inspection checklist compliance uses its own denominator.'],
 ['Backlog and wrench time','Required pending labor hours and their estimated coverage; wrench time is an estimate from work-order and paid capacity.'],
 ['CMMS / WO','Computerized maintenance management system / work order. Request, plan, authorize, start, verify and close.'],
 ['Criticality / FMEA / RCM','Prioritize consequences and likelihood; Failure Mode and Effects Analysis; Reliability-Centered Maintenance strategy selection.'],
 ['TPM / RCA','Total Productive Maintenance / Root Cause Analysis. Structured improvement, evidence and verification.'],
 ['P–F / RUL','Potentially detectable deterioration to functional failure / remaining useful life estimate.'],
 ['B10 / censoring','B10 is estimated tenth percentile lifetime; right-censored units are surviving at observation end.'],
 ['NPV / EAC','Net present value / equivalent annual cost. Compare alternatives on consistent time, risk and cash-flow assumptions.'],
 ['Budget variance','Approved budget minus actual expenditure; negative indicates overspend.'],
 ['Evidence coverage','Measured fraction of relevant scorecard or training criteria; missing information is not necessarily zero or a pass.'],
 ['Seed / baseline','Seed controls reproducible simulated random events; baseline preserves a starting state for a matched comparison.']
]
export const remedies=[
 ['No sound during the shift meeting','Open the updated ReliabilityWorks page, refresh (Ctrl+F5 in Windows), then select Shift meeting → Listen to meeting. Wait while voice recordings load; check that the voice-volume slider, browser tab and operating-system volume are not muted. Captions show each active speaker. Use Stop voices then Listen to discussion for one department if needed. If the button is missing, remains loading, captions move silently or sound stops, note the specific symptom and browser.'],
 ['Cannot return from an expanded 3D view','Select Return to lab or press Escape. Use the sidebar to navigate to another screen. If rendering is unavailable, the browser may fall back to a simpler facility view; the underlying simulator and records remain accessible.'],
 ['The clock is not advancing','Check the current pause reason, emergency/safety state and unresolved review. Audio and screen actions can temporarily pause the clock. Review the reason before choosing Run or Advance again; do not disable safety controls to force progress.'],
 ['Work order will not start or close','Review actual pending approval, eligible crew, reserved material, schedule, required hazard declarations, permits, dates and acceptance evidence. Read the status message. Incomplete records are intentional blockers in training.'],
 ['Part is shown in stock but cannot be used','Check SKU compatibility, reserved stock, individual unit status and quarantine/receiving; verify accepted material and a valid reservation before starting work.'],
 ['A KPI or fit shows a dash, not measured or no observed failure','Collect enough relevant exposure/observations. Review the denominator, time window, censored records and model assumptions; do not enter fabricated observations to force a result.'],
 ['A challenge target is not met','Read each objective, actual period and deadline; check evidence quality, safety and qualifying workflow. Use coaching and archived scenarios to practice again. A missed target is a valid learning outcome.'],
 ['Progress appears missing','Check the same browser and site address, correct regional plant and active campaign. Look in Campaigns for named archives; restore your trusted backup only after backing up the current case. Do not clear site data or delete archives to troubleshoot.'],
 ['Online classroom is unavailable','The online service requires a separately configured host and authentication. Use the Local classroom, exported assignments and campaign JSON submissions while the online endpoint is not configured.'],
 ['Report has different totals than the scorecard','Check plant, from/to elapsed hours, annual versus cumulative funding, denominator and report type. Automatic snapshots and dated reports cover recorded intervals, not imagined missing history.']
]
