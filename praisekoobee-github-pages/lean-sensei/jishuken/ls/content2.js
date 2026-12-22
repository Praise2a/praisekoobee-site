/* Training content, part 2: Levels 4 to 6. */
(function (g) {
  var JD = g.JD = g.JD || {}, B = JD.b, C = JD.content, K = JD.calc, SRC = JD.SRC;
  var p = B.p, ul = B.ul, ol = B.ol, note = B.note, table = B.table, check = B.check, fig = B.fig, box = B.box, act = B.act, widget = B.widget, worked = B.worked, tool = B.tool, lnk = B.lnk, sim = B.sim;
  function src(a) { return B.src(a); }

  /* ======================= LEVEL 4 ======================= */
  C.levels[4] = {
    title: JD.cfg.levelTitles[4], color: '#E3B341',
    intro: 'Scientific thinking here means a habit: state what you expect, test it, and compare. This level covers defining a problem as a gap, breaking it down, finding causes with evidence, running PDCA and A3, designing a test that can fail, evaluating countermeasures, and writing an honest reflection (Hansei).',
    objectives: ['State a problem as a gap with a size, a place and a time.', 'Break a problem down by stratifying data and reading a Pareto chart.', 'Use five whys and cause-and-effect diagrams with evidence for each link.', 'Write a hypothesis with a prediction and say what would show it is wrong.', 'Plan a test, run PDCA, and write an A3.', 'Compare countermeasures on cause linkage, effort, risk and effect.', 'Reflect honestly on results, including unexpected ones.'],
    lessons: [
      { id: '4.1', title: 'Understanding the problem', blocks: [
        p('A problem is a gap between what is and what should be. If you cannot say how big the gap is, where it is and since when, you have a complaint.'),
        box('Five parts of a usable problem statement', ['<b>Current condition</b>: what is happening now, in a number.', '<b>Desired condition</b>: what should be happening, and why.', '<b>Gap</b>: the difference.', '<b>Scope</b>: where and when. What is in and what is out.', '<b>Evidence</b>: where the numbers come from.']),
        table(['Weak', 'Better'], [['Scrap is too high.', 'Scrap at the forming mill was 3.6% of starts over the last 20 shifts, against a target of 1.5%.'], ['The line is slow.', 'The line made 1,298 pipes a day over 10 days against a demand of 1,400, a gap of 102 pipes (7.3%).'], ['The night shift makes more errors.', 'Label corrections at bundling averaged 3.1% of units on nights and 2.8% on days over 10 shifts each.']]),
        p('Note what the better statements leave out: a cause and a solution. Naming either at this point closes the investigation before it begins. Note also the third pair: the weak version blames a group, and the stronger one shows how small the difference is.'),
        widget('gap'),
        act(9),
        check('Which is a problem statement?', 'Throughput was 1,298 pipes/day over 10 days against a demand of 1,400.', ['We need a new hydrotest bench.', 'The night shift is not careful.', 'Stops are a big problem.'], 'It has a measure, a period and a standard to compare.'),
        src([SRC.shook, SRC.sobek])] },
      { id: '4.2', title: 'Problem breakdown', blocks: [
        p('A big problem is usually several smaller ones with different causes. Breaking it down, by stratification, shows which part to work on first.'),
        ul(['<b>Stratification</b>: split the data by something that might matter (shift, product, machine, supplier, time of day) and compare.', '<b>Pareto analysis</b>: rank the parts by size. Often a few account for most of the total, but not always.', '<b>Process segmentation</b>: break the process into stations and look at where the loss arises.', '<b>Time-based patterns</b>: by hour, by day of week, after changeover.', '<b>Product-based patterns</b>: by size, grade, customer.', '<b>Equipment-based patterns</b>: by machine, tool, fixture.']),
        worked('A Pareto of stops (illustrative)', ['Stops per day at a pipe line: weld tips 55 min, roll change 60, seal leaks 30, forklift wait 25, others 12. Total 182.', 'Ordered: roll change 60 (33.0%), weld tips 55 (30.2%, cumulative 63.2%), seal leaks 30 (16.5%, 79.7%), forklift 25 (13.7%, 93.4%), others 12.', 'The top three account for 79.7%.'], 'Work on the top three first, subject to which one blocks the constraint.'),
        widget('pareto'),
        p('Be careful. A Pareto by minutes can rank differently from a Pareto by count, and the biggest category may be the one you cannot change. Rank also by what you can learn.'),
        p('A common mistake is to stratify after you have a favourite cause, so as to prove it. Stratify before. Look at the picture first, then ask what it says.'),
        check('A Pareto by count says "label jams" is first. A Pareto by minutes says "reel changes" is first. What do you do?', 'Look at both; the minutes lost matter more for capacity.', ['Choose the one that is easier to fix.', 'Ignore the chart.', 'Pick the count chart.'], 'They answer different questions.'),
        src([SRC.shook])] },
      { id: '4.3', title: 'Root cause analysis', blocks: [
        p('The five whys is a way of asking why until you reach something you can act on. The number five is a rule of thumb. The point is that each answer must be checked with evidence before you ask the next question.'),
        worked('Five whys with evidence (illustrative)', ['Why were 55 minutes lost to weld box stops? The electrode tips were worn through during the run. <i>Seen: five worn tips on the floor, photos.</i>', 'Why were they worn through? They were changed on a fixed interval, and some ran past it. <i>Checked: change log shows intervals from 35 to 80 minutes.</i>', 'Why were they changed on a fixed interval? Nobody measures wear. <i>Checked: no gauge at the mill.</i>', 'Why is there no gauge? It was never specified. <i>Asked: no written standard.</i>'], 'Candidate cause: tip life depends on wear, not on the clock. A test: change by gauge on one shift.'),
        p('Two cautions. First, a chain of five answers each of which "sounds right" can lead nowhere, because you may have picked the wrong branch at step one. Second, causes are not always a chain; there may be several paths. A fishbone (cause-and-effect) diagram lists contributing causes by category (people, machines, materials, methods, measurement and environment). Use it to widen the search, then test the strongest.'),
        box('Checks on a cause', ['Can you see it, or show it in data?', 'Does it explain the pattern (when, where, how much)?', 'If you remove it, do you predict the problem goes away?', 'Is it a cause or a symptom of something upstream?']),
        p('<b>Correlation is not causation.</b> If scrap is higher on nights, that does not mean the night crew causes it. In the scientific thinking studio below there is a case where shift and supplier are mixed together; you should work it before moving on.'),
        act(13),
        check('You asked why five times and the fifth answer is "the operator was careless". What is the likely problem?', 'The chain stopped at a person; the system cause (design, standard, training) is not found.', ['The analysis is complete.', 'You should have asked six times.', 'The operator should be retrained.'], 'Stopping at a person is a sign the question was not pushed far enough into the system.'),
        src([SRC.ohno, SRC.shook])] },
      { id: '4.4', title: 'Scientific thinking', blocks: [
        p('The method is old and simple: observe, form a hypothesis, make a prediction, test, measure, and reflect. What makes it work in an operation is writing the prediction down before the test.'),
        table(['Step', 'In a plant'], [['Observation', 'The weld box stops about every 45 minutes.'], ['Hypothesis', 'If we change tips by wear gauge instead of by the clock, stops at the weld box will fall.'], ['Prediction', 'Stops fall from 55 to about 25 minutes a day.'], ['Experiment', 'Use the gauge on two shifts for five days; keep everything else the same.'], ['Measurement', 'Stop minutes at the weld box per shift, from the log.'], ['Reflection', 'Compare 25 with the result. Why did it differ?']]),
        p('A good hypothesis can be wrong. "Tip changes affect stops" cannot be wrong. "Gauge-based changes will cut weld box stops from 55 to about 25 minutes" can.'),
        p('Try the case below. It does not tell you what is true. You make the choices, and the studio shows the result of the test you chose.'),
        tool('thinking', 'A scrap problem with two things changing together. Work through the six steps.'),
        act(10),
        check('Which hypothesis is testable?', 'If we replace the seal on the test head every 400 cycles, stops there fall by at least half.', ['Seals matter.', 'The test bench is old.', 'Stops are caused by many things.'], 'It states a change, a measure and an amount.'),
        src([SRC.shook, SRC.rother])] },
      { id: '4.5', title: 'PDCA', blocks: [
        p('PDCA is plan, do, check, act. It is the simplest form of the scientific loop and it is one of the ideas used throughout TPS writing.'),
        fig('loop', 'PDCA as a loop. Each round ends with a new standard or a new question.', { items: ['Plan', 'Do', 'Check', 'Act'], title: 'PDCA' }),
        ul(['<b>Plan</b>: state the current condition, the target, the prediction and how you will check. Write the check before you start.', '<b>Do</b>: make the change on a small scale and record what happens.', '<b>Check</b>: compare result with prediction. Look at both the measure and any side effects.', '<b>Act</b>: standardise if it worked; adjust or abandon if it did not; and go round again.']),
        p('Most failures with PDCA happen at Check. People skip it or do it by feel. A written prediction makes it hard to skip.'),
        tool('hypothesis', 'The builder has a hypothesis sheet, an experiment form and a results log. Use them as a PDCA worksheet.'),
        check('What is most often skipped?', 'Check: comparing the result with the prediction.', ['Plan.', 'Do.', 'Act.'], 'Without a written prediction, there is nothing to check against.'),
        src([SRC.shook, SRC.liker])] },
      { id: '4.6', title: 'A3 problem-solving', blocks: [
        p('An A3 is a one-page report on a problem, so called after the paper size. It is a way of thinking as much as a document: it forces the author to tell the story in order and to show the evidence, and it gives a coach something to ask questions about. Sobek and Smalley (<i>Understanding A3 Thinking</i>) and Shook (<i>Managing to Learn</i>) describe its use at Toyota and elsewhere.'),
        table(['Box', 'What goes in it', 'Common fault'], [['1 Background', 'Why this matters to the business.', 'Too long.'], ['2 Current condition', 'Where we are, with data and a picture of the process.', 'Opinions in place of data.'], ['3 Problem and gap', 'The gap between current and wanted.', 'A solution in disguise.'], ['4 Target', 'A measurable target and date.', 'A target with no baseline.'], ['5 Analysis', 'Causes and the evidence for each.', 'Brainstorm list without evidence.'], ['6 Countermeasures', 'What will be done, by whom, by when, linked to causes.', 'Actions not linked to a cause.'], ['7 Implementation', 'Plan and what you will watch.', 'No check points.'], ['8 Results', 'Result against target.', 'Missing or only positive.'], ['9 Follow-up', 'Standardise, share and next study.', 'Missing.']]),
        p('Write in order. The left side of the sheet is understanding, the right side is action. Whoever coaches an A3 should ask questions, not rewrite it.'),
        tool('a3', 'Fill in the nine boxes. Quality checks tell you what is missing. Save and export when ready.'),
        act(14),
        check('What distinguishes a good A3 countermeasure box?', 'Each action is linked to a cause in the analysis box.', ['It has many actions.', 'It is in colour.', 'It is long.'], 'The link from cause to action is the logic of the A3.'),
        src([SRC.sobek, SRC.shook])] },
      { id: '4.7', title: 'Experiment design', blocks: [
        p('An experiment in a plant is a change made on purpose, with a prediction, to learn something. It is not a trial of a solution you have already decided on. A test that cannot fail is not an experiment.'),
        table(['Element', 'What to write'], [['Objective', 'What question this test answers.'], ['Variable', 'The one thing you will change. If you change two, you cannot say which did the work.'], ['Held constant', 'What you will not change.'], ['Measurement', 'What, how, how often, who.'], ['Risks', 'Safety, quality, customer. How each is controlled.'], ['Prediction', 'A number, written first.'], ['Stop conditions', 'What you will stop for.'], ['Result and learning', 'Filled in after.']]),
        worked('Is this a good design? (illustrative)', ['Test: "Move end plugs to a board at the test bench and improve the crane and re-label the area." Variable: three. Prediction: "Better".', 'Problems: three changes at once so no attribution; "better" is not a prediction; no measure.', 'Redesign: change one thing (the plug board), measure seconds per test cycle over 20 cycles before and after, predict a fall from 43 s to 38 s, stop if a plug is mis-picked.'], 'One variable, a number and a stop condition.'),
        act(11),
        check('Why change only one thing at a time?', 'So you can attribute the result to the change.', ['It is cheaper.', 'It is faster.', 'Toyota says so.'], 'Otherwise you cannot say which change did what.'),
        src([SRC.shook, SRC.rother])] },
      { id: '4.8', title: 'Countermeasure evaluation', blocks: [
        p('Before testing, compare candidate countermeasures on five questions. The matrix is a way of making the discussion explicit. It is not a formula that makes the decision.'),
        table(['Criterion', 'Question', 'Scale (1 to 5)'], [['Cause linkage', 'Does it act on a cause we have evidence for?', '5 = on a verified cause'], ['Expected effect', 'How much of the gap would it close, if it works?', '5 = most of it'], ['Feasibility', 'Can the team do it with its resources and time?', '5 = easily'], ['Risk', 'What could go wrong for safety, quality, the customer?', '5 = very low risk'], ['Effort', 'How much time and money?', '5 = very low effort']]),
        worked('Comparing two options (illustrative)', ['Option A: second ultrasonic review of rejects. Linkage 2, effect 2, feasibility 5, risk 4, effort 4. Total 17.', 'Option B: edge-guide gauge and written setting. Linkage 5, effect 4, feasibility 4, risk 4, effort 4. Total 21.', 'B scores higher mostly on linkage: A finds defects after they are made, B stops them being made.'], 'The score tells you what to test first. It does not tell you B will work.'),
        p('A countermeasure aimed at a symptom may reduce the visible problem and leave the cause alone. In the studio, those show up as smaller effects and sometimes with side effects.'),
        widget('pred'),
        act(12),
        check('Two options score the same total. How do you choose?', 'Prefer the one linked to a verified cause, and test the cheaper first.', ['Toss a coin.', 'Pick the most expensive.', 'Do both.'], 'Evidence of the cause matters most.'),
        src([SRC.shook])] },
      { id: '4.9', title: 'Hansei: honest reflection', blocks: [
        p('Hansei is a Japanese word for reflection, in the sense of looking honestly at what happened, including what you got wrong. It is used in TPS writing as part of the habit of learning from results. It is not self-criticism for its own sake. It is the step that turns a result into learning.'),
        box('Four questions that make it honest', ['What did I expect, in numbers?', 'What happened, in numbers?', 'What did I assume that turned out not to be true?', 'What will I do differently next time?']),
        p('Compare two entries after the same failed test.'),
        table(['Weak', 'Honest'], [['"The test did not work because the operators did not follow the plan."', '"I predicted a drop from 55 to 25 minutes. It fell to 48. I assumed the stops were mostly tip wear. The log shows that only 20 of the 55 minutes were tip changes; I did not break the stops down before choosing."']]),
        p('The honest entry names an assumption, uses numbers, and says what was missing. The weak one blames. People follow the leader on this: if the leader writes a weak entry, everyone will.'),
        tool('hansei', 'A journal with a column for what you got wrong. Make the first entry from one of the studio tests.'),
        act(17),
        check('A test misses its prediction. Which response is best?', 'Write what you assumed, what the data show, and what to test next.', ['Repeat the test with more care.', 'Blame the measurement.', 'Report only the shifts where it worked.'], 'The assumption is the learning.'),
        src([SRC.liker, SRC.rother])] }
    ] };

  /* ======================= LEVEL 5 ======================= */
  C.levels[5] = {
    title: JD.cfg.levelTitles[5], color: '#C98B5A',
    intro: 'Design a study before running it. Choose a theme worth learning from, define the baseline, set a target that stretches, form a team, write a charter, and plan the review and follow-up. The sequence in 5.8 is a teaching adaptation. The sources I read do not present a universal Toyota procedure.',
    objectives: ['Select a study theme using stated criteria.', 'Define the current condition with a baseline and standard.', 'Set a challenging target with a learning objective alongside it.', 'Form a team and write a charter.', 'Describe the roles of facilitator and participants.', 'Lay out an illustrative study sequence and say what it is not.', 'Plan follow-up and repeated study.'],
    lessons: [
      { id: '5.1', title: 'Selecting a study theme', blocks: [
        p('A theme is a real operational problem used as learning material. Four questions help: is it real, will we learn from it, does it matter to the business, and is the boundary clear?'),
        table(['Criterion', 'Question'], [['Real', 'Is it happening now, in a place the team can reach?'], ['Learning value', 'Will working on it teach something the learners do not yet know?'], ['Business relevance', 'Does it connect to safety, quality, cost, delivery or people?'], ['Boundary', 'Can you say where it starts and stops?'], ['Improvement potential', 'Is there plausibly a gap worth closing?']]),
        p('In a Yokoi-style approach the team chooses its own target. The leader challenges it. That has a consequence: the theme list comes from the people, not from a central staff group. Where a theme is imposed, say so, and expect less ownership.'),
        p('Avoid themes that are too big ("improve quality at the plant") or already solved ("install the planned machine"), or that are a political favour. A good theme is one a team of six can learn about in four to six weeks.'),
        act(7),
        check('Which is a good theme?', 'Reduce hydrostatic test cycle time at bay 2 from 43 to 38 seconds, to learn how waiting and search time arise.', ['Improve quality across the plant.', 'Install the new test bench.', 'Show that the night shift is slower.'], 'A real, bounded process with a measure and something to learn.'),
        src([SRC.yokoi, SRC.mark])] },
      { id: '5.2', title: 'Defining the current condition', blocks: [
        p('Before any hypothesis, write down where things stand: baseline performance, the standard conditions, what you have seen, the abnormalities and the constraints.'),
        ul(['<b>Baseline</b>: measured over a long enough period to include normal variation, with how many data points.', '<b>Standard</b>: the documented way and the expected time or output.', '<b>Observation</b>: what the team saw, tagged fact, inference or assumption.', '<b>Abnormalities</b>: deviations from standard and how often.', '<b>Constraints</b>: equipment limits, safety rules, resources, time.']),
        worked('A baseline (illustrative)', ['Output for 20 days: mean 1,298, minimum 1,121, maximum 1,386.', 'Demand: 1,400. Gap 102 per day (7.3%).', 'Spread: the best day exceeds the mean by 88 and the worst falls 177 short.'], 'A bad day is 177 units below the mean. The study should ask what is different on those days.'),
        widget('gap'),
        check('A baseline made from 3 days of data has a problem. What is it?', 'It may not include normal variation, so the gap is uncertain.', ['It is too precise.', 'It is too old.', 'It has no problem.'], 'Short data can mislead.'),
        src([SRC.shook])] },
      { id: '5.3', title: 'Establishing targets', blocks: [
        p('A target in a study has two sides: an operational target (what the process should do) and a learning objective (what the people should be able to do afterwards). Write both.'),
        table(['', 'Operational target', 'Learning objective'], [['Example', 'Cycle time at test bay 2 from 43 s to 38 s by 30 October.', 'Each team member can set up and run a time study and say whether a difference is real.'], ['Measured by', 'Time study, 20 cycles before and after.', 'Each person completes a study sheet unaided and explains it to a peer.'], ['Challenge', 'Needs a change in method, not just effort.', 'Needs the team to analyse, not receive, the data.']]),
        p('A challenging target is one the team does not yet know how to meet. If the answer is known, it is a task, not a study. If the target is out of reach, the team stops trying; Yokoi describes managers challenging team targets while the team chooses them.'),
        ul(['Check feasibility against the baseline: a 40% gain from one change on a stable line is unusual.', 'Make the measure unambiguous: what counts, over what period, who records it.', 'Write the learning objective as an action: "can do X", not "understand X".']),
        act(8),
        check('Which is the better learning objective?', 'Each participant can plan a five-day data collection and judge whether a difference is real.', ['Participants understand statistics.', 'Participants attend all sessions.', 'The team completes the project.'], 'It states an observable capability.'),
        src([SRC.yokoi, SRC.shook])] },
      { id: '5.4', title: 'Team formation', blocks: [
        p('A team is the people who will learn, plus those who help.'),
        table(['Role', 'Why', 'Watch for'], [['Participants (4 to 8)', 'They do the observation, analysis and testing.', 'Include operators of the process.'], ['Host organisation or process owner', 'Gives access and takes the result.', 'A supervisor who wants answers, not learning.'], ['Experienced coach', 'Asks questions and helps the team see.', 'A coach who tells.'], ['Cross-functional expertise', 'Maintenance, quality, engineering, supply chain.', 'Brought in when the evidence needs them.'], ['Leader or sponsor', 'Clears obstacles, challenges the target, attends reviews.', 'Appearing only at the end.']]),
        p('Yokoi says all departments in his plant took part and that managers took part, not only supervised. Marksberry and colleagues describe it as management development. If senior people do not learn, a study is only a project.'),
        check('Why include an operator of the process on the team?', 'They know the work and can say why things are done the way they are.', ['To save cost.', 'To balance gender.', 'To avoid conflict.'], 'Knowledge of the work is the key input.'),
        src([SRC.yokoi, SRC.mark])] },
      { id: '5.5', title: 'The study charter', blocks: [
        p('A charter is the one-page agreement about what the study is. It should include: theme, business context, learning objectives, current condition, target condition, participants and roles, boundaries, available resources, safety constraints and a review schedule.'),
        p('Write it before the study starts. If you are tempted to write it at the end, you did not decide.'),
        box('Charter quality checks the template uses', ['Theme is a sentence, not a title.', 'Learning objectives are written apart from the operational objective.', 'Current and target have numbers.', 'Boundaries say what is out of scope.', 'Safety constraints are stated.', 'At least two reviews are scheduled.']),
        tool('planner', 'The study planner covers the charter and the other plans. Start with the charter and watch the checks.'),
        check('Why does the charter include what is out of scope?', 'Without it the team follows adjacent problems and delivers nothing.', ['It is a legal requirement.', 'It reduces the number of pages.', 'It gives the sponsor a choice.'], 'A boundary protects the study.'),
        src([SRC.shook])] },
      { id: '5.6', title: 'Facilitator responsibilities', blocks: [
        p('A facilitator is not the expert. The job is to help the team see and think.'),
        ul(['<b>Coaching</b>: ask questions that move the team forward.', '<b>Observation</b>: watch how the team works as well as the process.', '<b>Questioning</b>: "What did you see? How do you know? What would change your mind?"', '<b>Challenging assumptions</b>: politely, with evidence.', '<b>Supporting experimentation</b>: help design tests that are safe and can fail.', '<b>Encouraging reflection</b>: protect time for it each day.']),
        p('Two traps. The first is the facilitator who knows the answer and steers. The second is the facilitator who is so hands-off the team flounders. The way between is questions and structure: a clear charter, a daily review, a rule that predictions are written first.'),
        act(16),
        check('A team is stuck after a failed test. What is the facilitator\'s best move?', 'Ask what they predicted, what happened, and what that suggests to try next.', ['Tell them what to do.', 'Wait until they ask.', 'Move to another topic.'], 'The failed test is the material.'),
        src([SRC.yokoi, SRC.rother])] },
      { id: '5.7', title: 'Participant responsibilities', blocks: [
        p('Participants own the study. That means they do the investigation, collect the data, analyse it, test, implement what works, reflect and present what they learned.'),
        ul(['<b>Independent investigation</b>: look before asking.', '<b>Data collection</b>: define what to measure, measure it, and note how.', '<b>Analysis</b>: separate fact from assumption.', '<b>Experimentation</b>: predict first.', '<b>Implementation</b>: change the standard, not just the practice.', '<b>Reflection</b>: write it.', '<b>Presentation</b>: show the evidence, including what did not work.']),
        p('Presenting is part of learning. A person who must explain a finding to others finds the gaps in their own reasoning.'),
        check('What should a participant present at the end?', 'Evidence, what was tested, what happened including misses, and what was learned.', ['Only the savings.', 'Only what went well.', 'A summary of the facilitator\'s advice.'], 'Misses are information.'),
        src([SRC.yokoi])] },
      { id: '5.8', title: 'Study execution: an illustrative sequence', blocks: [
        note('<b>This sequence is a teaching adaptation.</b> The sources I read do not describe a single universal Toyota procedure for Jishuken, and formats vary by organisation. This is one reasonable way to lay out a study so that the thinking is practised in order.'),
        fig('steps', 'Ten steps of an illustrative study.', { items: ['Theme', 'Observe', 'Current condition', 'Gaps', 'Causes', 'Hypotheses', 'Test', 'Evaluate', 'Reflect', 'Follow-up'], title: 'Ten steps' }),
        ol(['<b>Establish the study theme</b> and write the charter.', '<b>Observe the process</b> at the gemba, with a plan.', '<b>Understand the current condition</b> with data.', '<b>Identify gaps</b> against standard and target.', '<b>Analyse causes</b> with evidence.', '<b>Develop hypotheses</b> with predictions.', '<b>Test countermeasures</b> one at a time.', '<b>Evaluate results</b> against prediction and target.', '<b>Reflect on learning.</b>', '<b>Establish follow-up studies.</b>']),
        p('Do not run the steps as a straight line. Weak evidence at step 5 sends you back to step 3. Testing teaches you something about the baseline that sends you back to step 2.'),
        p('Compare with a five-day kaizen event, which often runs: day 1 train and observe, day 2 analyse, day 3 to 4 implement, day 5 report. The study sequence above is slower at the front and puts more weight on hypotheses and reflection.'),
        check('Why is this called an adaptation?', 'Because Jishuken formats vary and no single Toyota procedure is documented in the sources read.', ['Because it was invented recently.', 'Because it is untested.', 'Because it ignores TPS.'], 'Honest labelling is part of the method.'),
        src([SRC.lei, SRC.yokoi, SRC.mark])] },
      { id: '5.9', title: 'Follow-up and repeated study', blocks: [
        p('A result is not finished until it holds, and a study is not finished until the learning is used. Yokoi describes convening teams three times a year to reflect on progress. That cadence is his; plan one to suit your plant.'),
        ul(['<b>Follow-up observations</b>: go back at 30, 60 and 90 days and look at the standard in use, on all shifts.', '<b>Standardisation</b>: write what worked into the standard work and train people.', '<b>Additional experiments</b>: what the first study left open.', '<b>Reflection</b>: what the follow-up shows about the first conclusions.', '<b>Repeated learning cycles</b>: the next study starts from what the last one found.', '<b>Knowledge transfer</b>: share with other areas (yokoten, covered in Level 9).']),
        p('A study that ends with a prize and no follow-up date is a project with a ceremony.'),
        act(19),
        tool('planner', 'Add the follow-up plan to a study in the planner.'),
        check('Why are follow-up visits made on all shifts?', 'Drift often shows first on the shift that was not part of the study.', ['To check attendance.', 'To compare crews.', 'It is a rule.'], 'The shift that was not in the study may revert.'),
        src([SRC.yokoi])] }
    ] };

  /* ======================= LEVEL 6 ======================= */
  C.levels[6] = {
    title: JD.cfg.levelTitles[6], color: '#D9A441',
    intro: 'This is the centrepiece. The studio lets you run a self-directed study on eight illustrative processes, in seven modes: observe, understand, investigate, experiment, evaluate, reflect and repeat. It teaches you to look before you change, to cite evidence for each claim, and to learn from a result that surprised you. The model is a calculation, not a plant, and its assumptions are shown.',
    objectives: ['Observe a process and tag statements as fact, inference or assumption.', 'Collect data and tell the difference between a one-shift snapshot and a five-day sample.', 'Write hypotheses that cite evidence and make a prediction.', 'Test countermeasures one or two at a time and compare with the prediction.', 'Evaluate against baseline and target, separately from the learning score.', 'Reflect with numbers and start another cycle.'],
    lessons: [
      { id: '6.1', title: 'How the studio works', blocks: [
        p('The studio has eight environments: steel pipe manufacturing, steel processing, automotive assembly, packaging, a maintenance workshop, warehouse operations, production scheduling and quality inspection. Each is a small line of stations with a list of losses. All data are invented for teaching.'),
        p('Each cycle gives you 16 hours of study time. Observing a station costs half an hour. Collecting data costs 1 or 3 hours. An experiment costs 2 hours. You cannot do everything, so you have to choose what to look at.'),
        table(['Mode', 'What you do', 'What stops you skipping it'], [['A Observe', 'Visit stations, ask people, tag what you record.', 'Countermeasures for a station show only after you have studied it.'], ['B Understand', 'Review standards, collect data, flag abnormalities.', 'Hypotheses need data that points to the cause you name.'], ['C Investigate', 'State the problem as a gap and write hypotheses.', 'Each needs two pieces of evidence for its named cause before you can test it.'], ['D Experiment', 'Choose one or two countermeasures and predict the result.', 'The prediction is required before the run.'], ['E Evaluate', 'Compare baseline, target and result. See the learning score.', 'Keep or discard the last test before the next.'], ['F Reflect', 'Six questions in your own words.', 'You cannot start a new cycle without it.'], ['G Repeat', 'A new challenge appears on top of what you kept.', '']]),
        box('What the simulation assumes', ['It is a calculation, not a plant. The figures follow from the sizes of the losses.', 'Fixing a loss that sits at a non-constraint station often changes nothing in output.', 'If demand is the limit, extra capacity shows as spare capacity, not as more output.', 'Measurement noise is seeded, so the same choices give the same numbers.']),
        p('Open the studio below. Take the first environment through observe and understand before reading the next lesson.'),
        sim({ id: 'lesson' }),
        act(18),
        check('Why does the studio require two pieces of evidence pointing to the named cause before a test?', 'To make you gather evidence before acting on a belief.', ['To slow you down.', 'To reward guessing.', 'To limit the number of tests.'], 'Evidence before conclusions is the rule the studio enforces.'),
        src([SRC.shook])] },
      { id: '6.2', title: 'Observe and understand', blocks: [
        p('In the observe mode you walk the line and record what you can see. In the understand mode you collect data and compare with the standard. These two modes are worth more of your hours than the experiment mode, but people want to get to the experiments.'),
        ul(['<b>Visit every station once</b> before you draw any conclusion. A flow of five stations has several places for a loss to hide.', '<b>Tag each statement</b>. Remember "the operators say it is the supplier" is a statement about what someone believes.', '<b>Use the five-day sample</b> for the data that matters. A one-shift sample is noisy and the order of small items can flip.', '<b>Look at the constraint</b>. The station with the lowest effective capacity decides output.', '<b>Mark what you have not measured</b>. The gaps panel lists the kinds of data you have not collected yet.']),
        worked('Why a one-shift sample can mislead (illustrative)', ['True daily stop minutes: tip changes 55, seal leaks 30, forklift 25.', 'A one-shift sample can vary by around a third either way: say 41, 39, 20. Now seals look bigger than tips.', 'A five-day sample varies by around 7%: say 53, 31, 26. The order is right.'], 'The cost of the better data is two hours. The cost of the wrong priority is a week.'),
        check('When is a one-shift sample enough?', 'When you only need to know whether something exists, not its size or rank.', ['Always.', 'Never.', 'When you are in a hurry.'], 'Existence is cheap to check; ranking needs more.'),
        src([SRC.ohno])] },
      { id: '6.3', title: 'Investigate and experiment', blocks: [
        p('Write the problem as a gap. Then write hypotheses that cite evidence. The studio checks, using the loss each piece of evidence relates to, whether the evidence points where your hypothesis says. It does not tell you the cause. It only tells you whether what you cited is about what you named.'),
        ul(['<b>A hypothesis naming a symptom</b> (for instance the place where a defect is found) can pass the evidence check because the evidence is there. Test it and you will see a smaller effect, or a side effect.', '<b>A hypothesis naming a cause upstream</b> needs data that shows the link, such as scrap by cause.', '<b>A countermeasure that adds inspection</b> is not a cause fix. The studio shows it as a modest change with a time cost.', '<b>Decoys</b> such as larger buffers, an extra operator or running faster have effects, and effects that come with costs. Their effects are small or have side effects, as they often do in practice.']),
        p('Predict the share of the gap closed on your problem metric. The studio compares your prediction with the simulated result, and your learning score counts the prediction accuracy, and the number of changes.'),
        worked('An experiment record (illustrative)', ['Hypothesis H2: strip edge offset at the entry guide is causing weld rejects downstream, because the guide is set by feel (evidence: observed offsets, scrap by cause, seam rejects by lot).', 'Test: edge guide gauge and written setting. Prediction: 45% of the gap in throughput.', 'Result: 41% closed. Hypothesis supported, since the test result is within the range predicted.'], 'A match between prediction and result supports the hypothesis; it does not prove it.'),
        check('Your test closes 10% of the gap and you predicted 60%. What do you do?', 'Record it as not supported, look at what you assumed, and write a revised hypothesis.', ['Run it again.', 'Hide it.', 'Claim 60%.'], 'The studio counts revising after a miss in your learning score.'),
        src([SRC.shook, SRC.rother])] },
      { id: '6.4', title: 'Evaluate, reflect and repeat', blocks: [
        p('The evaluate table has three columns: baseline at the start of the cycle, target, and the result after what you kept. The target is set at 80% of the improvement the studio can compute if every root-cause countermeasure worked as stated. The studio shows the gap closed for each of ten measures.'),
        p('Two scores are shown apart on purpose. The operational result shows how far the process moved. The learning score shows the quality of the study: observation, evidence, hypothesis, experiment, reflection and revision. A team can hit a number by luck and learn nothing, or miss it and learn a lot.'),
        table(['Learning dimension', 'Weight', 'What counts'], [['Observation quality', '20', 'Stations visited, statements tagged correctly.'], ['Evidence', '20', 'Hypotheses backed by two or more items pointing to the named cause; use of five-day data.'], ['Hypothesis quality', '15', 'At least 8 words, cited evidence and a prediction.'], ['Experiment design', '20', 'Prediction before the run, one or two changes, accuracy.'], ['Reflection', '15', 'All six questions answered with enough detail, with numbers in two of them.'], ['Revising', '10', 'A revised hypothesis after a miss.']]),
        note('The learning score is a mechanical check on the form of your work: whether you did the steps and wrote enough. It does not judge whether your reasoning is right. Use the rubric in the template library with a coach for that.'),
        p('After you save a reflection, start cycle 2. A challenge arrives (demand rises or a new loss appears) on top of what you kept. This is where a standard is tested: did what you did last cycle hold up when conditions changed?'),
        act(18),
        check('Why show learning and operational scores separately?', 'A result can be luck and a miss can be a good study.', ['To make the scoring harder.', 'To reduce the number of columns.', 'To rank the learners.'], 'They measure different things.'),
        src([SRC.mark, SRC.yokoi])] }
    ] };
})(typeof window !== 'undefined' ? window : globalThis);
