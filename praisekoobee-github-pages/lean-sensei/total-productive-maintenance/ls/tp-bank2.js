/* Assessment bank, part 2: Levels 6 to 10, 20 questions each. Data in questions are illustrative. */
(function (g) {
  var JD = g.JD, A = JD.assess, T = JD.tpm, S = JD.SIMREF;
  var mc = A.mc, sc = A.sc, num = A.num;

  /* ---------------- Level 6 ---------------- */
  num(6, '6.1', 'Planned production time 21,600 min; OEE 68%. How many minutes are lost?', 'min', 6912, function () { return 21600 * (1 - 0.68); }, '21,600 \u00d7 0.32 = 6,912', 0.5);
  mc(6, '6.1', 'Why record losses in time rather than counts alone?', 'Many short stops can cost more time than one long breakdown', ['Counts are illegal', 'Time is easier to guess', 'It makes OEE higher'], 'Time puts all losses on one scale.');
  num(6, '6.2', 'Causes total 6,910 min; the top three are 1,960, 1,530 and 1,180. Their share?', '%', 67.58, function () { return (1960 + 1530 + 1180) / 6910 * 100; }, '4,670 / 6,910 = 67.58%', 0.05);
  sc(6, '6.2', 'A Pareto shows one large "mechanical" bar. What next?', 'Stratify by asset and failure mode', ['Fix everything mechanical', 'Ignore it', 'Replace the line'], 'A broad category hides causes.');
  sc(6, '6.3', 'A 5 whys ends with "the technician forgot." What should the team do?', 'Ask why the system allowed it: training, procedure, design or time pressure', ['Discipline and close', 'Stop there', 'Add a second technician'], 'People errors are symptoms.');
  mc(6, '6.3', 'What must each answer in a 5 whys rest on?', 'Evidence', ['Opinion', 'Seniority', 'The first idea'], 'Answers need evidence.');
  mc(6, '6.4', 'What does a fishbone diagram produce?', 'Possible causes to test against evidence', ['A proven root cause', 'A schedule', 'A cost estimate'], 'It generates hypotheses.');
  mc(6, '6.5', 'What is the first step of a root cause failure analysis?', 'Preserve the evidence', ['Order a new part', 'Write the report', 'Assign blame'], 'Evidence is lost quickly.');
  sc(6, '6.5', 'A pump failed after 14 months; oil is far above its cleanliness target and the breather is open. Which conclusion is supported?', 'Abrasive wear from contamination', ['A manufacturing defect, with no teardown evidence', 'Operator sabotage', 'Bad luck'], 'Only supported conclusions count.');
  mc(6, '6.5', 'Which countermeasure is never acceptable?', 'Raising a relief valve setting to hide falling pump pressure', ['Kidney-loop filtration', 'A sealed breather', 'A cleanliness target'], 'Never defeat protective devices.');
  mc(6, '6.6', 'How is FMEA used in focused improvement?', 'To check that a countermeasure does not create new failure modes', ['To replace data collection', 'To set prices', 'To schedule shifts'], 'Anticipate side effects.');
  mc(6, '6.7', 'What characterizes a chronic loss?', 'A steady, frequent loss often accepted as normal, with several causes', ['A sudden large failure', 'A planned stop', 'A loss that occurs once'], 'Chronic losses need deep analysis.');
  sc(6, '6.7', 'A gearbox seizes once after an oil pump failed. What kind of loss and response?', 'Sporadic: restore quickly, then RCFA to prevent recurrence', ['Chronic: start a two-year project', 'Ignore it', 'Accept it as normal'], 'Sporadic losses have one clear cause.');
  mc(6, '6.8', 'What is a bad actor?', 'An asset causing a disproportionate share of downtime or cost', ['An operator who breaks rules', 'A new asset', 'An asset with no history'], 'Rank by downtime and cost.');
  num(6, '6.9', '22 failures in six months; 9 were the same mode on the same asset within 60 days. Repeat failure rate?', '%', 40.91, function () { return T.repeatRate(9, 22); }, '9 / 22 = 40.91%', 0.05);
  num(6, '6.10', 'Six seizures in 26 weeks before a change. How many were expected in the next 13 weeks at the old rate?', 'seizures', 3, function () { return 13 * 6 / 26; }, '13 \u00d7 6/26 = 3', 0.01);
  num(6, '6.10', 'Following on, if 3 were expected and none occurred, what is the Poisson probability of zero by chance?', '%', 4.98, function () { return Math.exp(-3) * 100; }, 'e^(\u22123) = 4.98%', 0.05);
  mc(6, '6.11', 'What is yokoten?', 'Spreading a proven countermeasure to all similar equipment and sites', ['A Japanese cleaning method', 'A type of audit', 'A failure mode'], 'Horizontal deployment.');
  mc(6, '6.12', 'What best sustains improvements?', 'Routine reviews, audits and leaders asking about the standard', ['A launch event', 'A one-time training', 'A bigger budget'], 'Routines sustain.');
  sc(6, '6.13', 'The studio withholds credit for a cause. Why?', 'The evidence does not support it, so countermeasures based on it would not work', ['The answer was too short', 'It was not the first option', 'Spelling'], 'Unsupported conclusions are not rewarded.');

  /* ---------------- Level 7 ---------------- */
  mc(7, '7.1', 'In the simulator, what does the 3D view show?', 'The state reported by the separate simulation engine', ['Pre-recorded animation', 'Random effects', 'Real plant data'], 'The engine and rendering are separate.');
  mc(7, '7.1', 'Why do comparisons run on the same seeds?', 'So differences come from decisions, not luck', ['To make runs faster', 'Because seeds are required by law', 'To hide variation'], 'Common random numbers.');
  mc(7, '7.1', 'Whose data does the Tube Mill 2 model use?', 'Illustrative data invented for teaching', ['A named steel company', 'A government survey', 'The equipment maker'], 'All data are illustrative.');
  sc(7, '7.2', 'In the baseline, MTTR is about 12 h though repairs take 2 to 4 h of work. Why?', 'Some breakdowns wait for parts that are not in stock', ['Technicians are slow', 'It includes the Saturday window', 'Minor stops are counted'], 'Time to restore includes waiting.');
  num(7, '7.2', 'Baseline OEE is ' + S.reactive.OEE + '% and TPM integrated reaches ' + S.tpm.OEE + '%. Difference in percentage points?', 'points', T.r(S.tpm.OEE - S.reactive.OEE, 1), function () { return S.tpm.OEE - S.reactive.OEE; }, S.tpm.OEE + ' \u2212 ' + S.reactive.OEE, 0.05);
  sc(7, '7.3', 'In inspection mode you choose to reach past a guard to feel a bearing. What happens?', 'The action is refused as unsafe and the inspection fails', ['It is allowed if quick', 'You get extra credit', 'Nothing'], 'Unsafe actions are refused.');
  mc(7, '7.3', 'What is the cost of tagging a normal part in inspection mode?', 'An unnecessary maintenance visit', ['Nothing', 'A breakdown', 'A safety incident'], 'False alarms cost time.');
  sc(7, '7.4', 'In mode C you choose operators to grease the motor bearings. What happens?', 'The task is refused: it is not an authorized operator task on this line', ['It is accepted', 'It improves the motor', 'It is required'], 'Authorization is checked.');
  mc(7, '7.4', 'Why do clear criteria (gauge bands, match marks) improve AM in the model?', 'They raise the chance an inspection finds a developing defect', ['They lower operator time', 'They remove failures directly', 'They have no effect'], 'Visual standards improve detection.');
  mc(7, '7.5', 'What happens in mode D when the Saturday window is full?', 'Work is deferred (lower PM compliance) or done in a planned stop, as you choose', ['It is done for free', 'It disappears', 'The crew grows'], 'Capacity limits apply.');
  sc(7, '7.5', 'You set a replacement interval longer than the part\u2019s typical life. What will the model show?', 'Little benefit: most parts fail before the task is due', ['Large benefit', 'Higher quality', 'Fewer inspections'], 'Interval must be shorter than life.');
  mc(7, '7.6', 'In mode E, why are some countermeasures marked Not permitted?', 'They defeat a protective function, such as raising a thermal trip', ['They cost too much', 'They are too slow', 'They need software'], 'Protective devices stay intact.');
  num(7, '7.7', 'Reactive gives ' + S.reactive.failures + ' breakdowns and TPM ' + S.tpm.failures + ' in 13 weeks. Percentage reduction?', '%', T.r((1 - S.tpm.failures / S.reactive.failures) * 100, 1), function () { return (1 - S.tpm.failures / S.reactive.failures) * 100; }, '(1 \u2212 ' + S.tpm.failures + '/' + S.reactive.failures + ') \u00d7 100', 0.2);
  sc(7, '7.7', 'Predictive gives about as many breakdowns as reactive but much less breakdown time. Why?', 'It finds many defects early enough to plan the repair, but does not stop defects starting', ['It causes failures', 'It is modelled wrongly', 'It replaces parts too early'], 'Detection shortens repairs; prevention lowers counts.');
  mc(7, '7.7', 'Why might TPM\u2019s advantage be smaller on another line?', 'The model assumes forced deterioration drives many failures; that may not hold elsewhere', ['It never is', 'TPM always triples OEE', 'Simulations are always exact'], 'Results depend on assumptions.');
  num(7, '7.7', 'Maintenance cost: reactive ' + S.reactive.cost + ', condition-based ' + S.condition.cost + '. Saving in dollars?', '$', S.reactive.cost - S.condition.cost, function () { return S.reactive.cost - S.condition.cost; }, S.reactive.cost + ' \u2212 ' + S.condition.cost, 1);
  mc(7, '7.8', 'In mode G, what does the after view use?', 'Your saved plan, or the TPM strategy if none is saved', ['A fixed perfect line', 'Random choices', 'Real plant data'], 'Results depend on your decisions.');
  sc(7, '7.8', 'Your plan barely changes the after view. What does that mean?', 'Your decisions did little; the simulator does not guarantee improvement', ['The view is broken', 'TPM failed', 'You must reload'], 'Weak plans give weak results.');
  mc(7, '7.9', 'What can you do if WebGL is not available?', 'Use the schematic view, which runs the same engine', ['Nothing', 'Install a plugin', 'Use a phone only'], 'Graceful fallback.');
  mc(7, '7.9', 'What does Advanced difficulty change?', 'Six-day production, a smaller crew and longer waits for parts', ['Nothing', 'More colours', 'Fewer failures'], 'Resource constraints.');

  /* ---------------- Level 8 ---------------- */
  var cs = {}; JD.TPMCASES.forEach(function (c) { cs[c.key] = c; });
  var P1 = cs.pipe.result.b;
  num(8, '8.1', 'Pipe mill: planned 1,500 h; breakdowns ' + T.r(P1.bdH, 1) + ' h; setup 96 h. Availability?', '%', T.r(P1.A, 2), function () { return cs.pipe.result.b.A; }, '(1,500 \u2212 ' + T.r(P1.bdH, 1) + ' \u2212 96) / 1,500', 0.1);
  num(8, '8.1', 'Pipe mill: ' + T.r(P1.nF, 1) + ' failures in ' + T.r(P1.op, 1) + ' operating hours. MTBF?', 'h', T.r(P1.mtbf, 2), function () { return cs.pipe.result.b.mtbf; }, T.r(P1.op, 1) + ' / ' + P1.nF, 0.1);
  sc(8, '8.1', 'Stand bearings show dry raceways. Which countermeasure attacks the cause?', 'A lube standard with daily checks and a distributor alarm', ['More spare bearings', 'Monthly replacement', 'A vibration route only'], 'Starvation is the cause.');
  mc(8, '8.2', 'Roll changes are the largest loss at the rolling mill. Which method fits?', 'SMED in a focused improvement project', ['Autonomous maintenance step 1', 'Office TPM', 'Run to failure'], 'Setup loss.');
  sc(8, '8.2', 'Stand spindles fail from misalignment after repairs. What prevents it?', 'Precision alignment as a hold point in every spindle job plan', ['Stronger spindles', 'More spares', 'Faster repairs'], 'Repair quality.');
  mc(8, '8.3', 'Gearbox teardowns show water in the oil. First countermeasure?', 'Stop water ingress: desiccant breathers, seal guards and leak checks', ['Monthly oil changes', 'Bigger gearboxes', 'Run to failure'], 'Remove the source.');
  sc(8, '8.3', 'Should the second spare gearbox be bought at once?', 'Only if failures continue after the contamination countermeasures, given its capital cost', ['Yes, always', 'Never', 'Buy three'], 'Spend capital after cheaper fixes are proven.');
  mc(8, '8.4', 'Hydraulic oil is ISO 22/20/17 against a target of 17/15/12. What does this explain?', 'Both pump wear and valve sticking', ['Only hose bursts', 'Only overheating', 'Nothing'], 'Contamination damages pumps and valves.');
  sc(8, '8.4', 'Who replaces hydraulic hoses on the press?', 'Qualified technicians with stored energy (accumulators) isolated', ['Operators while running', 'Anyone nearby', 'The supplier only'], 'Specialist work under isolation.');
  sc(8, '8.5', 'Operators bypass a failing clamp sensor to keep the line running. Right response?', 'Stop the practice, restore the sensor, fit shields and check it daily; bypasses need formal authorization', ['Keep it while output is needed', 'Remove the sensors', 'Ignore it'], 'Never bypass protective devices informally.');
  mc(8, '8.5', 'On the assembly line, which loss is largest?', 'Minor stops', ['Breakdowns', 'Setup', 'Start-up'], 'Minor stops exceed breakdowns there.');
  sc(8, '8.6', 'The packaging line becomes faster than the mill feeding it. How should its benefit be counted?', 'Count cost and quality savings; extra packaging capacity adds no output', ['Full output value', 'Double output value', 'Nothing at all'], 'Benefits are real only at the constraint.');
  mc(8, '8.6', 'Strapping heads jam from debris and are cleaned only when they fail. Which pillar leads?', 'Autonomous maintenance (cleaning each shift)', ['Office TPM', 'Early equipment management', 'Safety'], 'A cleanliness-driven chronic loss.');
  num(8, '8.7', 'Conveyor: 9 of 22 failures were the same belt mistracking. Repeat rate?', '%', 40.91, function () { return T.repeatRate(9, 22); }, '9 / 22', 0.05);
  mc(8, '8.7', 'What warned of roller seizure weeks ahead?', 'Ultrasound', ['Thermography of switchgear', 'Oil analysis', 'Visual paint checks'], 'Ultrasound hears early bearing damage.');
  sc(8, '8.8', 'Motor bearings fail soon after greasing. Most likely cause?', 'Over-greasing', ['Too little grease', 'Low voltage', 'Wrong motor size'], 'Quantity matters.');
  mc(8, '8.8', 'Why test MV motor insulation before buying a spare?', 'Testing shows the risk; capital is committed only if the risk justifies it', ['Tests are free', 'Spares are never needed', 'It is a legal requirement everywhere'], 'Evidence before capital.');
  mc(8, '8.1', 'In the case financial estimates, which figure is the conservative case?', 'The cost saving alone', ['The output value if sold', 'The sum of both', 'Revenue'], 'Output value depends on selling it.');
  mc(8, '8.2', 'What do the case datasets represent?', 'Illustrative data invented for teaching', ['Real company results', 'Industry averages', 'Government statistics'], 'Labelled as illustrative.');
  num(8, '8.4', 'A countermeasure costs $20,000 once and saves $110,840 a year in maintenance. Payback in months?', 'months', 2.17, function () { return T.payback(20000, 110840) * 12; }, '20,000 / 110,840 \u00d7 12 = 2.17', 0.02);

  /* ---------------- Level 9 ---------------- */
  mc(9, '9.1', 'Which outcome does RCM allow for an evident, low-consequence failure with no effective task?', 'No scheduled maintenance', ['Daily inspection anyway', 'Mandatory redesign', 'Failure-finding'], 'Run to failure is a legitimate outcome.');
  mc(9, '9.1', 'Risk in risk-based maintenance combines which two things?', 'Likelihood and consequence', ['Cost and age', 'Speed and quality', 'Hours and people'], 'Risk = likelihood \u00d7 consequence.');
  mc(9, '9.1', 'Which technique usually detects rolling bearing damage earliest?', 'Vibration analysis', ['Thermography', 'Visual inspection', 'Motor current'], 'Vibration shows defect frequencies early.');
  mc(9, '9.1', 'Why is electrical thermography done under load?', 'Faults only heat up when current flows', ['It is safer', 'Cameras need light', 'Load cools equipment'], 'No current, no heat.');
  mc(9, '9.1', 'Which oil analysis result most directly shows contamination?', 'Rising particle count', ['Stable viscosity', 'Low wear metals', 'Clear colour'], 'Cleanliness code.');
  mc(9, '9.1', 'What does a Weibull shape parameter above 1 indicate?', 'Wear-out: failure rate rising with age', ['Early-life failures', 'Random failures', 'No failures'], '\u03b2 > 1 is wear-out.');
  mc(9, '9.1', 'Which is an established TPM practice rather than a complementary method?', 'Operators keeping basic conditions through autonomous maintenance', ['Digital twins', 'Predictive analytics', 'Asset performance management software'], 'Distinguish TPM from complementary methods.');
  num(9, '9.2', 'Backlog 640 h; crew hours available 160 a week. Backlog in weeks?', 'weeks', 4, function () { return T.backlogWeeks(640, 160); }, '640 / 160 = 4', 0.01);
  num(9, '9.2', 'Wrench time rises from 35% to 50% in a crew of 12. Extra technicians\u2019 worth of hands-on work?', 'technicians', 1.8, function () { return 12 * (0.5 - 0.35); }, '12 \u00d7 0.15 = 1.8', 0.01);
  num(9, '9.2', 'One gearbox failure every 2 years (0.5 a year); lead time 120 days; one spare. Stockout risk per lead time?', '%', 1.21, function () { return T.stockoutRisk(0.5, 120, 1) * 100; }, '\u03bc = 0.5 \u00d7 120 / 365 = 0.164; 1 \u2212 e^(\u2212\u03bc)(1 + \u03bc) = 1.21%', 0.05);
  num(9, '9.2', 'Capital recovery factor at 8% over 10 years?', 'factor', 0.149, function () { return T.crf(8, 10); }, '0.08 \u00d7 1.08^10 / (1.08^10 \u2212 1) = 0.149', 0.001);
  sc(9, '9.2', 'An asset cost $500,000 ten years ago. How does that affect repair-or-replace?', 'It does not: it is a sunk cost', ['Repair because it was expensive', 'Replace because it is old', 'Add it to repair cost'], 'Only future costs matter.');
  mc(9, '9.2', 'What is the most common cause of shutdown overruns?', 'Late scope additions without contingency', ['Too much planning', 'Short shutdowns', 'Fixed-price contracts'], 'Scope control.');
  mc(9, '9.3', 'What makes CMMS history useful for analysis?', 'Consistent failure codes and accurate times', ['Long free text', 'Cost only', 'Bulk closure'], 'Coded data can be counted.');
  mc(9, '9.3', 'Which is a leading indicator of reliability?', 'PM compliance', ['Last month\u2019s breakdowns', 'Last quarter\u2019s cost', 'Last week\u2019s downtime'], 'Leading indicators measure prevention.');
  mc(9, '9.3', 'What distinguishes a digital twin from a simulation?', 'It is kept in step with the real asset by live data', ['3D graphics', 'Higher accuracy', 'Artificial intelligence'], 'The live link.');
  sc(9, '9.3', 'A model raises 50 alerts a month; 2 are real. Main risk?', 'Alert fatigue: real alerts get missed', ['Too few alerts', 'Perfect prevention', 'None'], 'Precision matters.');
  sc(9, '9.3', 'A plant buys predictive analytics but has no lubrication standard. Likely result?', 'Alerts about failures caused by poor basic conditions, without removing the causes', ['Immediate fewer failures', 'TPM unnecessary', 'Lower cost at once'], 'Technology detects; basic conditions prevent.');
  mc(9, '9.3', 'Cumulative failures plotted against time get flatter. What does that show?', 'Reliability growth: failures coming less often', ['Falling reliability', 'Missing data only', 'Nothing'], 'Duane or Crow-AMSAA style reading.');
  mc(9, '9.3', 'Is the Tube Mill 2 simulator a digital twin?', 'No: it is a training model not connected to real equipment', ['Yes', 'Only in advanced mode', 'Only on desktop'], 'No live link.');

  /* ---------------- Level 10 ---------------- */
  mc(10, '10.1', 'What should a TPM strategy start from?', 'The plant\u2019s own losses and business goals', ['Eight pillars at once', 'A software purchase', 'A cleaning day'], 'Purpose first.');
  mc(10, '10.1', 'What limits plant-wide rollout speed most?', 'Trained facilitators and leaders\u2019 time', ['Cleaning supplies', 'Software licences', 'Weather'], 'Coaching capacity.');
  sc(10, '10.1', 'Which pilot area is best?', 'An important line with visible losses and a willing team', ['The newest, best machine', 'The whole plant', 'A line closing next year'], 'Visible, important results.');
  sc(10, '10.1', 'Which act shows real sponsorship?', 'Protecting AM time in the production plan under output pressure', ['A launch speech', 'Posters', 'Delegating and stepping back'], 'Commitment shows in what is protected.');
  sc(10, '10.1', 'Operators are asked to do AM on their breaks. Likely result?', 'AM is skipped or done badly and resentment builds', ['More engagement', 'Faster rollout', 'Lower cost with no downside'], 'AM needs scheduled time.');
  mc(10, '10.2', 'Who usually owns the AM pillar?', 'Production, with maintenance support', ['Purchasing', 'Finance', 'The supplier'], 'Operators do AM.');
  mc(10, '10.2', 'What is a steering committee for?', 'Setting priorities, approving resources and removing obstacles', ['Watching slides', 'Auditing individuals', 'Replacing line management'], 'It decides.');
  mc(10, '10.2', 'Why might technicians resist TPM?', 'Fear of losing work or jobs', ['They dislike clean equipment', 'TPM bans overtime', 'They cannot join'], 'Address role concerns.');
  mc(10, '10.3', 'Why fix definitions before the baseline?', 'So later changes reflect real change, not a new way of counting', ['To make the baseline look worse', 'Software needs it', 'No reason'], 'Consistency.');
  mc(10, '10.3', 'Which target is best?', 'Breakdowns on the pilot line halved within 12 months, by the agreed definition', ['Zero breakdowns next month', 'Be world class', 'OEE 100%'], 'Specific and dated.');
  sc(10, '10.3', 'Operators tag abnormalities but maintenance closes few. What happens?', 'Operators stop tagging because nothing happens', ['Tagging rises', 'Equipment improves anyway', 'Nothing'], 'Response keeps AM alive.');
  sc(10, '10.3', 'A team wants to skip AM step 2 to meet a deadline. Risk?', 'Contamination sources remain and the standard will not be kept', ['None', 'Faster success', 'Lower cost'], 'Step 2 makes standards sustainable.');
  mc(10, '10.3', 'When should an operator be authorized for a new AM task?', 'After training and a practical assessment, as the site procedure requires', ['After reading the manual', 'After watching once', 'When technicians are short'], 'Competence first.');
  sc(10, '10.4', 'Extra capacity was created but demand has not grown. How should benefits be reported?', 'As capacity for future demand; count only real cost reductions now', ['As full sales value', 'As zero forever', 'As headcount savings'], 'Do not overstate.');
  num(10, '10.4', 'The simulator shows TPM making ' + S.tpm.good + ' good tubes against ' + S.reactive.good + ' for reactive in 13 weeks. Extra tubes?', 'tubes', S.tpm.good - S.reactive.good, function () { return S.tpm.good - S.reactive.good; }, S.tpm.good + ' \u2212 ' + S.reactive.good, 1);
  mc(10, '10.4', 'What should come out of an equipment performance review?', 'Actions with owners and dates', ['A chart', 'A slide deck', 'Nothing'], 'Reviews decide actions.');
  mc(10, '10.4', 'Breakdowns have fallen sharply. What next?', 'Refresh the loss analysis and attack the new largest loss', ['Stop TPM', 'Cut maintenance staff at once', 'Repeat the same project'], 'Follow the loss.');
  mc(10, '10.5', 'What should be shared between sites?', 'The method, standards and lessons learned, adapted locally', ['Identical checklists', 'Nothing', 'Only results'], 'Adapt checklists.');
  mc(10, '10.5', 'Best evidence a lesson has been learned?', 'The same failure does not recur anywhere', ['A report was written', 'A meeting was held', 'A poster was made'], 'Learning shows in outcomes.');
  sc(10, '10.6', 'A deployment plan has no audit schedule. What is the risk?', 'Standards drift unnoticed and gains fade', ['None', 'Faster rollout', 'Lower cost'], 'Audits sustain.');
})(typeof window !== 'undefined' ? window : globalThis);
