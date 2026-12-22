/* Training content part 1: Levels 1 and 2. Content only. All example data are fictional. */
(function (g) {
  var JD = g.JD = g.JD || {}, B = JD.b, C = JD.content, S = JD.sw, D = JD.swData, K = JD.calc;
  var p = B.p, h = B.h, ul = B.ul, ol = B.ol, note = B.note, table = B.table, check = B.check, fig = B.fig, box = B.box, act = B.act, widget = B.widget, worked = B.worked, sim = B.sim;
  function formula(name, expr, vars, units) { return box(name, ['<strong>' + expr + '</strong>'].concat(vars).concat(units ? ['<em>Units:</em> ' + units] : [])); }
  function src(a) { return B.src(a.map(function (x) { return Array.isArray(x) ? x[0] : x; })); }
  var SRC = src([['Ohno, T. (1988). Toyota Production System: Beyond Large-Scale Production. Productivity Press.', ''], ['Monden, Y. (2012). Toyota Production System: An Integrated Approach to Just-In-Time (4th ed.). CRC Press.', ''], ['Liker, J. K. (2004). The Toyota Way. McGraw-Hill.', ''], ['Dinero, D. A. (2005). Training Within Industry: The Foundation of Lean. Productivity Press.', ''], ['Graupp, P., & Wrona, R. J. (2006). The TWI Workbook: Essential Skills for Supervisors. Productivity Press.', ''], ['Lean Enterprise Institute. Lean Lexicon (entry: standardized work). lean.org', '']]);
  C.levels = C.levels || {};
  C.levels[1] = {
    title: JD.cfg.levelTitles[1], color: '#D9A441',
    intro: 'What standardized work is and is not, where it comes from, what its three elements are and why it is the baseline for improvement. No stopwatch yet: this level is about the idea and the vocabulary, with scenarios to test your reading of a real workplace.',
    objectives: ['Define standardized work and explain its purpose in the Toyota Production System.', 'Distinguish standardized work from SOPs, work instructions, job instructions, process specifications and quality standards.', 'Name the three elements: takt time, work sequence and standard work-in-process.', 'Explain how a standard becomes the baseline for kaizen, and why a standard nobody follows is worse than none.'],
    lessons: [
      { id: '1.1', title: 'What is standardized work?', blocks: [
        p('Standardized work is the best currently known way of doing a job, written down so that everyone who does the job does it the same way, in the same sequence, at the pace the customer needs. It describes how the work is done by the people who do it, on the real equipment, with the real variation of the real day.'),
        p('That last point is what separates it from a document written in an office. A standard worked out at a desk describes how the job should go. A standardized work set describes how the job can go, because the operator and the supervisor tested it, timed it and agreed it. When the operator finds a better way, the standard changes.'),
        h('Where it sits in the Toyota Production System'),
        p('Taiichi Ohno described standardized work as the base on which improvement is built (Toyota Production System, 1988): without a standard, a change cannot be told from normal variation. Yasuhiro Monden\'s account of the system lists it with just-in-time and jidoka as something the whole system depends on. In practice it supports four things:'),
        ul(['Process stability: the same method, every cycle, on every shift.', 'Repeatability: quality and safety do not depend on who is on the job.', 'Waste visibility: when the sequence is fixed, waiting, walking and rework stand out.', 'Improvement: the standard is the baseline that each kaizen is measured against.']),
        fig('threeElements', 'The three elements. A standard states all three: the pace, the sequence and the stock the sequence needs.'),
        note('This course uses "standardized work" for the Toyota-style method of documenting and improving the work of an operator or team. Classical work measurement, which also produces time standards, is covered in Level 2 and kept separate on purpose.'),
        check('Which statement best describes standardized work?', 'The best currently known method, agreed by the people who do the work and updated when a better way is found.', ['A fixed procedure written by engineers that must never change.', 'A time target set by management for each operator.', 'A training manual for new starters.'], 'It is a baseline for improvement. A standard that cannot change stops being useful, and one that nobody agreed to is not followed.'),
        SRC
      ] },
      { id: '1.2', title: 'Standardized work versus standard work', blocks: [
        p('You will meet both terms. In Toyota-derived writing, "standardized work" usually means the specific method described in this course: takt time, work sequence and standard work-in-process, documented on a few charts. "Standard work" is often used loosely for any agreed method, and in many plants the two words are used interchangeably. The Lean Lexicon uses "standardized work".'),
        p('Terminology varies by organisation, by translation and by industry. Do not argue about the word. Ask what the document contains, who wrote it, how it is used on the floor and how it changes.'),
        table(['If someone says', 'Ask'], [['"We have standard work"', 'Does it state takt time, sequence and standard WIP? Is it posted at the job? When was it last changed?'], ['"The standard is in the SOP"', 'Is the SOP the same as the way the work is actually done today?'], ['"Standard time"', 'Is this a classical work measurement figure (with rating and allowances) or a cycle time from the combination table?']]),
        check('A plant manager says "we already have standard work". What is the most useful next question?', 'What does it contain, and does the operator at the job follow it today?', ['How much did it cost?', 'Which consultant wrote it?', 'Who signed it?'], 'The name is not the point. The content and the use on the floor are.'),
        SRC
      ] },
      { id: '1.3', title: 'Standardized work, SOPs and the rest', blocks: [
        p('Several documents describe how work is done. They answer different questions and are used by different people. Mixing them up is a common reason a plant has plenty of paper and no standard at the job.'),
        table(['Document', 'What it is for', 'Typical reader', 'Changes'], [
          ['Standardized work (this course)', 'The sequence, pace and stock for one operator or cell, in a form the operator uses and improves', 'Operator, team leader, engineer', 'Often, through kaizen'],
          ['Standard operating procedure (SOP)', 'The approved procedure for a task or area, often needed for compliance, safety or audit', 'Operator, auditor, regulator', 'Through controlled revision'],
          ['Work instruction', 'Detailed steps for a specific task, sometimes with photos', 'Operator, trainee', 'When the method changes'],
          ['Job instruction (TWI Job Instruction)', 'A way to train someone to do a job: important steps, key points and reasons', 'Trainer, supervisor', 'When the job changes'],
          ['Process specification', 'The technical requirements of the process: temperatures, pressures, tolerances', 'Process engineer', 'Through engineering change'],
          ['Quality standard', 'What an acceptable product looks like and how it is measured', 'Quality, inspector, operator', 'Through customer or specification change']]),
        p('Training Within Industry was a United States government service started in 1940 to train supervisors in war production. Its Job Instruction programme is still used to teach a job in a structured way: break the job into important steps, find the key points and give the reasons. Toyota and many other companies adopted it, and it is covered in Level 3 because it feeds the standardized work documents.'),
        check('An SOP says "adjust the pressure as needed". Operators set it differently on each shift. What is missing?', 'A standardized, specified method for setting and checking the pressure.', ['A thicker binder.', 'Another approval signature.', 'A bigger font.'], '"As needed" leaves the method to the individual. Standardized work and the process specification should state the setting, how it is checked and who may change it.'),
        SRC
      ] },
      { id: '1.4', title: 'The three elements of standardized work', blocks: [
        p('Standardized work is built from three elements, and the elements affect each other.'),
        ol(['Takt time: the pace at which the customer needs the product, from demand and available time.', 'Work sequence: the order in which one operator does the work, including loading, machine starts, inspection and walking.', 'Standard work-in-process (standard WIP): the minimum number of pieces in the process that the sequence needs in order to run without stopping.']),
        p('Some Toyota-derived books name the first element cycle time. In them it means the pace set by demand, which today is called takt time. This course uses takt time for that pace and cycle time for the time one operator takes to do the sequence. Keeping those two apart is the single most useful habit in this subject.'),
        h('How they interact'),
        ul(['If demand rises, takt falls. The sequence that fitted the old takt may now be too long for one operator.', 'If the sequence changes (for example a machine is loaded earlier), the walking changes and so may the cycle time.', 'If the sequence needs a part to cool or cure before the next step, the standard WIP has to cover it. Standard WIP is not always zero.']),
        worked('Reading the three elements from a job', ['A cell must make 150 pipes in a 450 minute net shift.', 'Takt = 450 / 150 = 3.00 minutes per pipe.', 'The operator\'s sequence takes 3.30 minutes: load, start the machine, check, walk, load the next machine, cut, record.', 'The sequence needs one piece in the forming mill and one at sizing, so standard WIP is 2 pieces.'], 'Cycle time (3.30) is longer than takt (3.00): this sequence cannot meet demand as it stands.'),
        check('Which element is set by the customer, not by the operator?', 'Takt time.', ['Work sequence.', 'Standard work-in-process.', 'Cycle time.'], 'Takt comes from demand and available time. The sequence and the WIP are decisions about how to meet it.'),
        SRC
      ] },
      { id: '1.5', title: 'Why standardized work matters', blocks: [
        p('The benefits below are possible. None is automatic. A standard that is written and then ignored adds paper, not stability. Each benefit depends on the standard being right, being taught, being followed and being checked.'),
        table(['Benefit', 'How it comes about', 'What has to be true'], [['Process stability', 'Same method each cycle reduces the variation caused by method', 'The method is followed, and the equipment is reliable enough to follow it'], ['Quality consistency', 'Key points and checks are done every time', 'The standard names the checks and the operator has time to do them'], ['Training effectiveness', 'A new operator learns one defined method', 'Job instruction is used and the standard is current'], ['Waste visibility', 'A fixed sequence shows waiting, walking and rework', 'The standard is timed on the real job, not guessed'], ['Workload balance', 'Operator loads can be compared with takt', 'The data is real and the balance is checked after each change'], ['Abnormality detection', 'Departures from the standard are noticed', 'Someone looks, and a departure triggers a response'], ['Continuous improvement', 'Each change is tested against the baseline', 'Changes go through the standard, not around it']]),
        p('There are also costs. Writing and timing a standard takes the time of a person who understands the job. Poorly handled, it feels like surveillance. Operators who are not involved will follow it only while someone is watching.'),
        check('A plant writes standardized work for every job in a month, using office time estimates, and posts it. What is the most likely result?', 'Posted standards that differ from the real work, which operators ignore.', ['Immediate stability.', 'Better quality on all jobs.', 'Faster training.'], 'A standard has to describe the real job and be agreed by the people who do it.'),
        SRC
      ] },
      { id: '1.6', title: 'Standardized work and kaizen', blocks: [
        p('A standard is not the end of improvement. It is the starting line. Without one, a change cannot be told from normal variation. With one, you can ask a clear question: did the new method do better than the old one, measured the same way?'),
        fig('kaizenLoop', 'The cycle: standardize, observe, identify waste, improve, verify, update the standard.'),
        ol(['Standardize: write down and use the current best method.', 'Observe: watch the job, take times and note what actually happens.', 'Identify waste: waiting, walking, rework, searching, over-processing.', 'Improve: test one change at a time with the people who do the work.', 'Verify: measure the same things again. Did cycle time, quality or safety change?', 'Update the standard: if it is better, make it the new standard and teach it.']),
        p('Two failure modes appear again and again. The first is a standard that is never changed after it is written, so it goes stale and is followed less each month. The second is improvement that bypasses the standard: people change the method on their shift and nobody updates the paper. Both leave you without a baseline.'),
        h('Scenarios: what is missing?'),
        check('Scenario 1. A welder uses a different sequence on each shift and nobody has written one down. What is the first step?', 'Observe and agree the best current sequence, then write it as the standard.', ['Time each shift and publish the slowest.', 'Introduce a bonus for speed.', 'Wait for new equipment.'], 'Without a standard there is no baseline to improve from.'),
        check('Scenario 2. A new method saves 12 seconds a cycle, but the posted standard still shows the old one. What is wrong?', 'The standard was not updated, so the next operator will use the old way.', ['Nothing, the time is saved.', 'The operator should be disciplined.', 'The new method should be forgotten.'], 'Verify, then update the standard and teach it.'),
        check('Scenario 3. A standard allows exactly the takt time for the operator, with no margin. What is the risk?', 'Any normal variation puts the operator over takt.', ['None.', 'The takt will increase.', 'The operator will be faster.'], 'Balance to less than takt, to leave room for variation.'),
        check('Scenario 4. Quality checks are in the SOP but not in the operator\'s sequence. What does this suggest?', 'The checks will be skipped under pressure, because the sequence has no time or place for them.', ['The checks are optional.', 'The SOP is wrong.', 'Quality will be fine.'], 'Quality and safety checks belong in the work sequence, with time for them.'),
        SRC
      ] }
    ]
  };
  /* ---------- Level 2 ---------- */
  C.levels[2] = {
    title: JD.cfg.levelTitles[2], color: '#6BA7D6',
    intro: 'The measurement behind standardized work: work elements, takt time, cycle time, time study methods and analysis, the difference between standard time and Toyota-style standardized work, operator work content, machine and manual time, workload balance and standard WIP. Every calculation is shown step by step, with calculators you can change.',
    objectives: ['Break a job into work elements and classify them.', 'Calculate takt time and distinguish it from cycle time.', 'Plan and analyse a time study, including variation and outliers.', 'Calculate normal time and standard time and state the conventions used.', 'Calculate operator work content and workload without counting machine time twice.', 'Compare workloads with takt and determine standard work-in-process.'],
    lessons: [
      { id: '2.1', title: 'Work elements', blocks: [
        p('A work element is the smallest piece of work that is timed and described on its own. Breaking a job into elements is the first step in any measurement, and it decides how useful the rest is: too coarse and you cannot see the waste, too fine and you cannot time it.'),
        table(['Type', 'What it is', 'Example'], [['Manual work', 'Hands-on work by the operator', 'Load a coil strip, set a clamp'], ['Machine automatic', 'The machine runs without the operator', 'Forming and welding run, parts washer cycle'], ['Walking', 'Moving between places', 'Walk to the sizing stand'], ['Waiting', 'Idle time with nothing to do', 'Wait for the machine to finish'], ['Inspection', 'Checking product or process', 'Gauge outside diameter'], ['Material handling', 'Moving, loading or positioning material', 'Move tube to inspection']]),
        p('Elements can be repetitive (done every cycle) or non-repetitive (done every tenth cycle, such as changing a roll of film). Time non-repetitive elements separately and add their share per piece. A good element has a clear start and end point that an observer can see, such as "tube touches the stop" or "door closes".'),
        h('Rules of thumb'),
        ul(['Separate manual work from machine automatic time. They run at the same time and are treated differently.', 'Separate walking from work, so layout changes show up.', 'Name an element with a verb and an object: "Load strip into accumulator", not "Loading".', 'Time non-repetitive elements across enough cycles to see how often they occur.']),
        check('Which of these is a machine automatic element?', 'The parts washer cleaning cycle while the operator does something else.', ['Picking tools from the store.', 'Walking to the spares store.', 'Reading the work order.'], 'It runs without the operator, and can overlap with their work.'),
        act(1),
        SRC
      ] },
      { id: '2.2', title: 'Takt time', blocks: [
        formula('Takt time', 'Takt time = net available production time / customer demand', ['<em>Net available time:</em> the time the process can actually run in the period, after breaks, planned stops and meetings.', '<em>Customer demand:</em> the number of units needed in the same period.'], 'minutes per unit'),
        p('Takt is a pace. It says how often a unit has to be completed, on average, so that the customer is supplied. It is calculated, not timed. It does not say how long any operation takes, and it does not say how fast any machine runs.'),
        worked('Takt time for a forming cell', ['Shift length 480 min. Breaks 30 min. Team meeting 10 min. Planned maintenance 20 min. Net available time = 480 - 30 - 10 - 20 = 420 min.', 'Demand 280 pipes in the shift.', 'Takt = 420 / 280 = 1.50 minutes per pipe, or 90 seconds.'], 'Complete one pipe every 1.5 minutes on average.'),
        widget('takt'),
        h('Demand and variability'),
        ul(['Use a stable figure for demand. If orders vary a lot, takt over a week or a month is steadier than by day.', 'If demand changes seasonally, you may need several standards for different takt times, or a way to add and remove operators.', 'Do not deduct unplanned stops from available time. They are losses to be removed, not time you can plan on losing.', 'Match units: if demand is in bundles of 10, takt is per bundle.']),
        check('A line has a net available time of 450 minutes and demand of 225 units. What is the takt time?', '2.00 minutes per unit.', ['0.50 minutes per unit.', '1.00 minute per unit.', '225 minutes per unit.'], '450 / 225 = 2.00.'),
        act(2),
        SRC
      ] },
      { id: '2.3', title: 'Cycle time', blocks: [
        p('Cycle time is how long something takes. Several kinds are in use, and the word is often used without saying which. Be specific.'),
        table(['Term', 'Meaning'], [['Operator cycle time', 'The time for one operator to complete one loop of the work sequence, including walking and any waiting'], ['Machine cycle time', 'The time for the machine to complete one automatic cycle, with the operator not needed'], ['Process cycle time', 'The time for the process as a whole to produce one unit, set by its longest operator or machine cycle'], ['Observed cycle time', 'What the stopwatch recorded on one occasion'], ['Standard cycle time', 'The agreed figure for the standard, from several observations']]),
        p('Takt is what the customer needs. Cycle time is what the work takes. The cell meets demand when the longest cycle time is no longer than takt:'),
        formula('Meeting demand', 'Longest operator cycle time <= takt time', ['If cycle time is longer, the cell makes less than demand.', 'If it is much shorter, the operator has time that is not used for work, which may show as waiting.'], 'minutes'),
        widget('cvt'),
        check('An operator\'s cycle time is 3.30 min and takt is 3.00 min. What happens over a 450 minute shift?', 'The cell makes about 136 units against 150 needed.', ['It makes 150.', 'It makes 165.', 'It makes 450.'], '450 / 3.30 = 136.4. The shortfall is about 14 units.'),
        SRC
      ] },
      { id: '2.4', title: 'Time study methods', blocks: [
        p('A time study records how long the elements of a job take, by observation. Done well, it gives numbers you can trust and a picture of the job as it is. Done badly, it gives a precise number for the wrong thing.'),
        table(['Method', 'How it works', 'Use'], [['Direct observation', 'You watch and record what happens, with or without a clock', 'First look, find the elements'], ['Stopwatch (continuous)', 'The watch runs; you read it at the end of each element', 'Short elements, easier to record accurately'], ['Stopwatch (snapback)', 'You reset to zero at the end of each element and read the time', 'Longer elements, an element time at once'], ['Elemental timing', 'Each element timed separately over many cycles', 'Building a standard from elements'], ['Repeated observations', 'Many cycles on different occasions', 'Seeing variation']]),
        h('Practice'),
        ul(['Tell the operator what you are doing and why. Observation is not a secret.', 'Time on more than one cycle, more than one operator and more than one shift, because that is where variation lives.', 'Record what happened: a delay, a missing part, a tool change. Do not record only the number.', 'Record abnormal observations. Do not delete them silently. Find out what happened.', 'Use a data sheet with the element, the operator, the date and the time. The studio\'s time study tab records the same fields.']),
        sim({ tool: 'studio', tab: 'study', key: 'A' }),
        act(3),
        check('A timed cycle is twice as long as the others because the operator went to find a missing part. What do you do?', 'Record it as abnormal with the reason, and keep it out of the average for the normal method only after checking.', ['Delete it without a note.', 'Include it and say nothing.', 'Stop the study.'], 'The abnormal cycle is information about the process, not just noise.'),
        SRC
      ] },
      { id: '2.5', title: 'Time study analysis', blocks: [
        p('Once you have observations of an element, look at them before averaging. The average hides the spread.'),
        table(['Measure', 'What it tells you'], [['Average (mean)', 'The central value, pulled by outliers'], ['Median', 'The middle value, less affected by outliers'], ['Range', 'Highest minus lowest, a quick sense of spread'], ['Standard deviation', 'A typical distance from the average'], ['Coefficient of variation (CV)', 'Standard deviation as a share of the average, so you can compare elements']]),
        worked('Reading six observations', ['Observed times (min): 0.42, 0.45, 0.43, 0.47, 0.44, 0.71.', 'Sum = 2.92, average = 0.487. Median = 0.445. Range = 0.71 - 0.42 = 0.29.', 'The 0.71 is more than 25% from the median (0.445), so it is flagged under this course\'s rule.', 'Without it: average of five = 0.442.'], 'One observation changed the average by about 10%. Find out what happened before deciding what to do with it.'),
        widget('observed'),
        note('The outlier rule here is a teaching rule: with eight or more observations, outside 1.5 times the interquartile range; with fewer, more than 25% from the median. Flagged values are checked, not removed automatically. Other rules exist.'),
        h('Sample size'),
        p('How many observations are enough depends on how variable the element is and how precise you need to be. A simple planning estimate takes a pilot sample and calculates n = (1.96 s / (r x mean))^2 for a precision r (for example 5%). Treat it as an estimate. It assumes independent cycles and a representative pilot.'),
        widget('samplesize'),
        h('Measurement uncertainty'),
        ul(['The stopwatch is more accurate than the observer: reaction time on short elements can be larger than the difference you are looking for.', 'Timing one operator on one shift gives a precise answer about a narrow situation.', 'If a method change saves less than the spread in your data, you cannot tell it from noise. Time more cycles.']),
        act(4),
        check('Observations of an element are 0.50, 0.52, 0.49, 0.51, 0.50 and 0.88. Which statement is best?', 'The 0.88 needs checking. The median is a steadier central value.', ['The average is the only number needed.', 'The 0.88 must be deleted.', 'The study is finished.'], 'Check the cause of the unusual value before using it or removing it.'),
        SRC
      ] },
      { id: '2.6', title: 'Standard time', blocks: [
        p('Classical work measurement (work study) turns an observed time into a standard time, used for planning, costing and incentive schemes. It adds two steps: a performance rating and allowances. The International Labour Office\'s Introduction to Work Study and Freivalds\' edition of Niebel\'s Methods, Standards, and Work Design set out the method.'),
        formula('Normal time', 'Normal time = observed time x performance rating / 100', ['<em>Rating:</em> a judgement of the observed pace against a defined normal pace of 100. A rating of 110 means 10% faster than normal.'], 'minutes'),
        formula('Standard time', 'Standard time = normal time x (1 + allowance / 100)', ['<em>Allowance:</em> time added for personal needs, fatigue and unavoidable delay, as a percentage of NORMAL time (the convention used in this course).'], 'minutes'),
        note('Allowance conventions differ. Some texts express the allowance as a percentage of the shift and compute standard time as normal / (1 - allowance). With a 12% allowance the two methods give different answers. Choose one, write it on the sheet and use it everywhere. This course adds the allowance to normal time.'),
        worked('Standard time for one element', ['Average observed time 0.45 min, rating 110.', 'Normal time = 0.45 x 110 / 100 = 0.495 min.', 'Allowance 12% of normal time: standard time = 0.495 x 1.12 = 0.554 min.', 'If the 12% were a share of the shift: 0.495 / 0.88 = 0.5625 min.'], 'The two conventions differ by about 0.008 min per piece. Over 400 pieces a shift that is more than three minutes.'),
        widget('normal'),
        widget('standard'),
        h('Standard time and Toyota-style standardized work'),
        table(['', 'Classical standard time', 'Standardized work'], [['Purpose', 'Planning, costing, incentives', 'Baseline for improvement and training'], ['Who sets it', 'Work study specialist', 'Operator, team leader and engineer together'], ['Pace', 'Rated to a normal pace', 'The best repeatable pace, observed'], ['Allowances', 'Added by formula', 'Handled by balancing below takt'], ['Change', 'Re-study when the method changes', 'Changes through kaizen']]),
        p('They answer different questions. A plant can use both, as long as people know which number they are looking at and nobody calls one by the other\'s name.'),
        check('With observed time 0.40 min, rating 120 and allowance 10% of normal time, what is the standard time?', '0.528 min.', ['0.480 min.', '0.440 min.', '0.600 min.'], 'Normal = 0.40 x 1.20 = 0.48. Standard = 0.48 x 1.10 = 0.528.'),
        SRC
      ] },
      { id: '2.7', title: 'Operator work content', blocks: [
        p('Work content is the work the operator actually does. It is the sum of the relevant manual elements, and it is not the sum of everything on the timeline.'),
        formula('Total manual work content', 'Work content = sum of manual, handling and inspection elements', ['Walking is reported separately and added to give the operator\'s workload.', 'Machine automatic time is not part of the operator\'s work content: the operator is doing something else, or waiting, while it runs.'], 'minutes'),
        widget('workcontent'),
        worked('Work content of a forming operator', ['Manual: load strip 0.45, check seam 0.40, record 0.30, cut 0.90 = 2.05.', 'Handling: move tube 0.35. Inspection: gauge diameter 0.50.', 'Work content = 2.05 + 0.35 + 0.50 = 2.90 min.', 'Walking = 0.20 + 0.20 = 0.40 min. Workload = 3.30 min. Machine automatic time (1.60 + 0.80) overlaps and is not added.'], 'Adding everything would give 3.30 + 2.40 = 5.70 min and double count the overlap.'),
        check('Why is machine automatic time not added to the operator\'s work content?', 'It runs in parallel with other work, so adding it would count the same minutes twice.', ['It is too small to matter.', 'It is paid for separately.', 'It is not measured.'], 'The operator can load the machine and then do other work while it runs.'),
        SRC
      ] },
      { id: '2.8', title: 'Machine and manual time', blocks: [
        p('Where machines run automatically, the operator\'s work and the machine\'s run overlap. The combination table shows this: each element is a bar on a time axis, and a machine automatic bar starts when the operator loads the machine and runs while the operator does other things.'),
        ul(['Manual processing: the operator is working at the machine all the time (a manual weld, hand cutting).', 'Automatic machine time: the machine runs by itself after it is loaded.', 'Walking and waiting: the operator moves or has nothing to do.', 'Concurrent activities: the operator works while a machine runs.', 'Operator-machine interaction: the operator must be present at the start or end, or for a check.']),
        sim({ tool: 'studio', tab: 'table', key: 'A' }),
        p('Read the picture in four steps: find the longest operator timeline, look for waiting bars (implied waiting is shown dashed), check that machine bars start when the operator loads them, and compare the end of the cycle with the takt line.'),
        worked('The cycle is the timeline, not the sum', ['Operator loads a machine at 0.45 min. The machine runs 1.60 min and finishes at 2.05.', 'The operator checks a seam (0.40), gauges a diameter (0.50), walks (0.20), loads sizing (0.35), starts a second machine (0.80 run), walks back (0.20), records (0.30) and cuts (0.90).', 'Operator timeline ends at 3.30 min. Both machines have finished before then.'], 'Cycle time is 3.30 min. The sum of all elements including both machine runs is 5.70 min: that is not the cycle time.'),
        act(5),
        check('A machine starts at 1.0 min and runs for 2.0 min. The operator finishes other work at 2.5 min and needs the machine\'s output next. How long does the operator wait?', '0.5 min (the machine finishes at 3.0).', ['0 min.', '2.0 min.', '2.5 min.'], 'The machine ends at 1.0 + 2.0 = 3.0. The operator arrives at 2.5 and waits 0.5.'),
        SRC
      ] },
      { id: '2.9', title: 'Workload balancing', blocks: [
        p('Once work content, walking and waiting are known for each operator, compare them with takt. The operator balance chart makes the comparison obvious: one stacked bar per operator, a takt line across.'),
        sim({ tool: 'studio', tab: 'balance', key: 'K' }),
        ul(['Uneven workloads: one operator over takt, another waiting. The cell\'s output is set by the longest.', 'Bottleneck: the operator with the longest cycle limits the cell.', 'Redistribution: move an element to an operator with room, if the sequence and the layout allow it.', 'Staffing: sometimes the answer is more or fewer operators; do the balance first, then decide.', 'Constraints: skills, safety, equipment access and quality checks limit what can move.']),
        widget('workload'),
        widget('utilization'),
        note('Do not balance to 100% of takt. A cycle that fills the takt exactly leaves no room for variation, and one slow element then reduces output.'),
        check('Operator A has a cycle of 3.3 min and operator B has 2.45 min. Takt is 3.0 min. What should be considered first?', 'Move work from A to B if the sequence and layout allow, so that both are within takt with room to spare.', ['Add a third operator immediately.', 'Ask A to work faster.', 'Raise the takt time.'], 'Balance first; then decide on staffing. Takt comes from demand.'),
        act(9),
        SRC
      ] },
      { id: '2.10', title: 'Standard work-in-process', blocks: [
        p('Standard WIP is the smallest amount of work-in-process the sequence needs to run without stopping and to be repeated the same way every cycle. It is a design number, not an inventory target, and it is not always zero.'),
        formula('Standard WIP (the convention used in this course)', 'Standard WIP = pieces in the machines + pieces to cover a hold + justified extra pieces', ['<em>Pieces in the machines:</em> one piece being worked on at each machine in the sequence.', '<em>Hold:</em> pieces needed to cover a wait that cannot be shortened, such as cooling or curing: round up (hold time / takt).', '<em>Extra pieces:</em> pieces the sequence needs for another reason, each with a stated reason.'], 'pieces'),
        worked('A four-machine sequence with a cooling hold', ['Four machines in the sequence: 4 pieces.', 'A 5 minute cooling hold at takt 2.0 min: round up (5 / 2) = 3 pieces.', 'One extra piece because the operator\'s route runs against the flow at one point: 1 piece (reason written on the standard).'], 'Standard WIP = 4 + 3 + 1 = 8 pieces.'),
        widget('swip'),
        note('Standard WIP is counted in different ways in different texts and for different layouts. State the convention you use, and the reason for every piece above the number of machines.'),
        ul(['Process continuity: the sequence can start the next loop without waiting for a piece.', 'Machine cycle requirements: a machine that runs 2.0 min needs a piece when the operator comes back.', 'Work sequence constraints: if the operator moves against the flow, extra pieces may be needed.']),
        check('Which statement about standard WIP is correct?', 'It is the minimum the sequence needs and is not always zero.', ['It is always zero in Lean.', 'It is the largest buffer allowed.', 'It is set by finance.'], 'Zero would mean no piece waiting at any machine, which a sequence with a hold or a loop cannot meet.'),
        act(8),
        SRC
      ] }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
