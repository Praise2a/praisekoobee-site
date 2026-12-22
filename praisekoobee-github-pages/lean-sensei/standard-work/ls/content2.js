/* Training content part 2: Levels 3 and 4. Content only. All example data are fictional. */
(function (g) {
  var JD = g.JD = g.JD || {}, B = JD.b, C = JD.content, S = JD.sw, D = JD.swData, K = JD.calc;
  var p = B.p, h = B.h, ul = B.ul, ol = B.ol, note = B.note, table = B.table, check = B.check, fig = B.fig, box = B.box, act = B.act, widget = B.widget, worked = B.worked, sim = B.sim;
  function formula(name, expr, vars, units) { return box(name, ['<strong>' + expr + '</strong>'].concat(vars).concat(units ? ['<em>Units:</em> ' + units] : [])); }
  function src(a) { return B.src(a.map(function (x) { return Array.isArray(x) ? x[0] : x; })); }
  var SRC = src([['Ohno, T. (1988). Toyota Production System: Beyond Large-Scale Production. Productivity Press.', ''], ['Monden, Y. (2012). Toyota Production System: An Integrated Approach to Just-In-Time (4th ed.). CRC Press.', ''], ['Dinero, D. A. (2005). Training Within Industry: The Foundation of Lean. Productivity Press.', ''], ['Graupp, P., & Wrona, R. J. (2006). The TWI Workbook: Essential Skills for Supervisors. Productivity Press.', ''], ['Lean Enterprise Institute. Lean Lexicon (entry: standardized work). lean.org', '']]);
  var f = function (x, d) { return String(K.round(x, d == null ? 2 : d)); };
  var cap = [{ step: 'Forming and welding', manual: 0.85, auto: 1.60, changeover: 40, pieces: 400, uptime: 92 }, { step: 'Sizing', manual: 0.35, auto: 0.80, changeover: 15, pieces: 200, uptime: 95 }, { step: 'Cut-off saw', manual: 0.90, auto: 0, changeover: 10, pieces: 200, uptime: 97 }, { step: 'Inspection', manual: 1.30, auto: 0, changeover: 0, pieces: 1, uptime: 98 }];
  var cs = S.capacitySheet(cap, 450, 150);
  C.levels[3] = {
    title: JD.cfg.levelTitles[3], color: '#5FB37C',
    intro: 'The standardized work documents: what each one answers, how to build it from data, and how it connects to the others. The production capacity sheet, the combination table and the work chart, then job instruction and the supporting documents.',
    objectives: ['Build a production capacity sheet and find the constraint.', 'Construct a standardized work combination table without double counting overlapping time.', 'Construct a standardized work chart with layout, route, standard WIP and checkpoints.', 'Explain the purpose of job instruction breakdown sheets, visual work instructions, SOPs, checklists and audit forms.'],
    lessons: [
      { id: '3.1', title: 'The production capacity sheet', blocks: [
        p('The production capacity sheet shows, for each machine or step, how long a piece takes and how many it can make in the available time. Its job is to show where capacity limits the process before the operators\' work is laid out.'),
        formula('Process time per piece', 'Process time = manual time + machine automatic time + changeover time / pieces between changeovers', ['<em>Manual time:</em> operator time at the step for one piece.', '<em>Machine time:</em> automatic run for one piece.', '<em>Changeover:</em> minutes per changeover, spread over the pieces made between changeovers.'], 'minutes per piece'),
        formula('Capacity', 'Capacity per period = net available time x uptime / process time', ['<em>Uptime:</em> the share of the available time the step can actually run.'], 'pieces per period'),
        p('The process is limited by the step with the lowest capacity. If that capacity is below demand, no arrangement of operators will fix it; the step itself has to change.'),
        h('A worked example (illustrative data)'),
        p('A pipe cell with 450 minutes of net time and a demand of 150 pipes:'),
        table(['Step', 'Manual', 'Machine', 'Changeover (min / pieces)', 'Uptime', 'Process time', 'Capacity'], cs.rows.map(function (r, i) { return [r.step, f(cap[i].manual), f(cap[i].auto), cap[i].changeover ? cap[i].changeover + ' / ' + cap[i].pieces : '-', cap[i].uptime + '%', f(r.ptime, 3), f(r.cap, 1)]; })),
        worked('Forming and welding, step by step', ['Process time = 0.85 + 1.60 + 40 / 400 = 0.85 + 1.60 + 0.10 = 2.55 min.', 'Capacity = 450 x 0.92 / 2.55 = 414 / 2.55 = ' + f(cs.rows[0].cap, 1) + ' pieces.', 'The lowest capacity belongs to forming and welding, so it is the constraint at about ' + f(cs.capacity, 1) + ' against a demand of 150.'], 'The cell can meet demand by about ' + f(cs.gap, 1) + ' pieces with no allowance for stops beyond the uptime stated. That is not much margin.'),
        sim({ tool: 'studio', tab: 'capacity', key: 'A' }),
        note('This is the idea of a production capacity sheet. Forms differ between companies, and real sheets often include tool change intervals, quality checks and shared equipment. Check what your organisation\'s form includes, and state your assumptions.'),
        check('A step has manual 0.40, machine 1.60, changeover 30 min every 300 pieces and uptime 90%. In 450 minutes, what is its capacity (nearest piece)?', '193', ['225', '281', '203'], 'Process time = 0.40 + 1.60 + 30 / 300 = 2.10 min. Capacity = 450 x 0.90 / 2.10 = 192.9, so 193 pieces.'),
        SRC
      ] },
      { id: '3.2', title: 'The standardized work combination table', blocks: [
        p('The combination table shows how one operator\'s manual work, the machines\' automatic work and the walking combine in time against the takt. It is the document that shows whether one operator can do the sequence within takt, and where the waiting is.'),
        h('How to build it'),
        ol(['Write down the elements in the order the operator does them, with the operator, the type and the time.', 'Draw each manual, handling, inspection and walking element one after another on the operator\'s timeline.', 'Draw each machine automatic element starting at the moment the operator loads the machine. It runs on its own and does not move the operator\'s clock.', 'If the operator needs a machine\'s result and has arrived early, draw waiting until it finishes.', 'Mark the takt time. The operator\'s timeline should end before the takt line.', 'The cycle ends when the operator has finished and every machine the operator started has finished.']),
        sim({ tool: 'studio', tab: 'table', key: 'A', state: 'current' }),
        worked('Reading the table for the pipe cell', ['Forming operator timeline: load 0.45, forming starts (runs to 2.05), check 0.40, gauge 0.50, walk 0.20, load sizing 0.35, sizing starts (runs 0.80), walk back 0.20, record 0.30, cut 0.90.', 'Operator timeline ends at 3.30 min. Both machines finished before 3.30.', 'Takt is 3.00 min. The operator is 0.30 min over.'], 'The cell makes 450 / 3.30 = 136 pipes, against 150 needed. The table shows exactly where to look: 0.90 min of hand cutting at the end.'),
        note('Overlapping activities are modelled without double counting. The elapsed cycle comes from the timeline. The sum of all elements is shown separately so you can see the overlap that was not added twice.'),
        check('A combination table shows the operator\'s timeline ending at 2.6 min and a machine run ending at 2.9 min. Takt is 3.0 min. What is the cycle time?', '2.9 min: the operator cannot repeat the loop until the machine has finished.', ['2.6 min.', '3.0 min.', '5.5 min.'], 'The cycle ends when the later of the two is done.'),
        act(6),
        SRC
      ] },
      { id: '3.3', title: 'The standardized work chart', blocks: [
        p('The standardized work chart shows the operator\'s route on the layout of the work place. It puts the sequence, the equipment and the material locations into one picture that is posted at the job.'),
        table(['Show', 'Why'], [['Layout of machines and benches, to scale', 'So the route and the walking distance are real'], ['Material locations', 'So the operator knows where to take from and put to'], ['Numbered operator route', 'The sequence as a path'], ['Standard WIP', 'Where the pieces in process are, and how many'], ['Safety checkpoints', 'Where the operator must check or protect themselves'], ['Quality checkpoints', 'Where the operator checks the product'], ['Takt time and cycle time', 'So it is clear what the standard has to achieve']]),
        sim({ tool: 'studio', tab: 'chart', key: 'A' }),
        p('The chart and the combination table describe the same job from two sides. If one changes the other must too. A shorter route in the chart should show up as less walking in the table.'),
        note('Safety signs, floor markings and guards must follow your site\'s own requirements. The charts here are training drawings.'),
        check('Which item on a chart supports quality at the source?', 'A quality checkpoint where the operator checks the product in the sequence.', ['The takt time.', 'The material location.', 'The name of the supervisor.'], 'A check built into the sequence is done every cycle.'),
        act(7),
        SRC
      ] },
      { id: '3.4', title: 'Job instruction and supporting documents', blocks: [
        p('The three documents above are for the operator, the team leader and the engineer who improve the job. Other documents teach the job and prove it is done to requirements.'),
        table(['Document', 'Purpose'], [['Job instruction breakdown sheet', 'Teaches a job: important steps, key points and the reasons for the key points'], ['Visual work instruction', 'Photos or drawings at the job showing how and what good looks like'], ['Standard operating procedure', 'Approved, controlled procedure for compliance, safety or audit'], ['Process checklist', 'A list to confirm each required check was done'], ['Standard work audit form', 'Checks whether the standard is followed and still right']]),
        h('The breakdown sheet'),
        p('Training Within Industry\'s Job Instruction method breaks a job into important steps. A step is important if it advances the work. A key point is anything in a step that makes or breaks the job, injures the worker, or makes the job easier to do. Each key point has a reason, so the learner understands rather than memorises.'),
        table(['Important step', 'Key point', 'Reason'], [['Lift the coil strip onto the accumulator with the lifting beam', 'Keep hands clear of the strip edge and use the beam handle', 'Edges are sharp and the strip can spring back'], ['Align the strip with the guide mark', 'Check the mark before releasing the beam', 'A strip off the mark makes an out-of-round pipe'], ['Start the run', 'Check the guard is closed and the area is clear', 'The machine starts without warning']]),
        sim({ tool: 'studio', tab: 'docs', key: 'A' }),
        check('What is a key point in job instruction?', 'Anything in a step that makes or breaks the job, injures the worker or makes the job easier.', ['Any step that takes long.', 'The name of the operator.', 'The time for the step.'], 'Key points carry the safety, quality and ease of the job, and each has a reason.'),
        act(11),
        SRC
      ] }
    ]
  };
  C.levels[4] = {
    title: JD.cfg.levelTitles[4], color: '#E5604D',
    intro: 'The design studio is where the method is practised. Build a process, record a time study, lay the work on a combination table and a work chart, balance the operators, build the capacity sheet and the job instruction sheet, compare two methods and export the documents.',
    objectives: ['Build a work process from elements with types, operators and dependencies.', 'Record a time study and move its result into the process.', 'Read a combination table and an operator balance chart and decide what to change.', 'Create a work chart, a capacity sheet, a standard WIP count and a job instruction sheet.', 'Compare two work methods, save scenarios and export the documents.'],
    lessons: [
      { id: '4.1', title: 'Studio tour and rules', blocks: [
        p('The studio keeps one process in memory and shows it on eight tabs. Change the process, and the other tabs change with it. Everything is form-based: there is nothing you can only do by dragging.'),
        table(['Tab', 'What it does'], [['Process', 'Operators, elements, types, times, order, dependencies. Load an illustrative dataset or start blank'], ['Time study', 'Record observations, see average, median, range, variation and flagged values; compare two methods'], ['Combination table', 'The timeline with takt, machine and manual time, and implied waiting'], ['Work chart', 'Layout, route, standard WIP, checkpoints. Pointer drag or arrow buttons'], ['Operator balance', 'Workload against takt, constraint, spare time and an idea to test'], ['Capacity sheet', 'Process time and capacity for each step'], ['Documents and export', 'Standard WIP, job instruction sheet, CSV, SVG, PNG, printable page, JSON'], ['Scenarios', 'Save, load and compare']]),
        h('The rules the studio uses'),
        ul(['Takt time = net available time / demand.', 'Manual, handling, inspection, walking and waiting elements add to the operator\'s clock.', 'A machine automatic element starts when the operator reaches it and runs in parallel.', 'An element can wait for an earlier one. If the operator arrives early the difference is shown as implied waiting.', 'Cycle = the later of the operator\'s clock and the last machine end. It is the time the loop can repeat.', 'Capacity = net available time / the longest operator cycle, with no stops and a steady supply: an estimate, not output.']),
        note('Invalid input is rejected with a message: a missing name, a negative time, an operator that does not exist, an element that waits for one later in the sequence, or a demand of zero. Exports are blocked until the process has no errors.'),
        sim({ tool: 'studio', tab: 'process', key: 'B' }),
        check('Why does the studio block export while the process has errors?', 'A document made from an invalid process would show numbers that cannot be right.', ['To save memory.', 'Exports are not useful.', 'It is a bug.'], 'Fix the process, then export.'),
        SRC
      ] },
      { id: '4.2', title: 'Build a process and record a time study', blocks: [
        p('Start with the maintenance job-preparation dataset (case B) or build your own. The aim of this lesson is to move from observed times to a process you can trust.'),
        ol(['Open the Process tab. Load an illustrative dataset or press New blank process.', 'Add the operators, then add elements in the order they are done. Give each a type and a station.', 'Press "Waits for" on an element that cannot start until an earlier one has finished.', 'Open the Time study tab. Pick an element, enter several observed times, and read the average, median, range, variation and any flagged observation.', 'Set the rating and allowance if you are using classical standard time. Use "Use the average" or "Use the standard time" to move the number into the process.', 'Look at the summary line: takt, cell cycle, constraint and capacity.']),
        sim({ tool: 'studio', tab: 'study', key: 'B' }),
        worked('One element, step by step', ['Observed (min): 0.88, 0.95, 0.91, 0.97, 0.92, 0.94.', 'Average = 5.57 / 6 = 0.928. Median = 0.93. Range = 0.97 - 0.88 = 0.09.', 'No observation is more than 25% from the median.', 'At a rating of 100 and no allowance, the element time is 0.93 min (rounded).'], 'Use 0.93 min in the process. If you used a rating or an allowance, record them.'),
        check('You enter observations and one is flagged. What should you do before using the average?', 'Find out what happened in that cycle, then decide whether it belongs.', ['Remove it automatically.', 'Average it in and ignore the flag.', 'Ignore the study.'], 'The studio flags; you decide, with a note.'),
        SRC
      ] },
      { id: '4.3', title: 'Combination table and operator balance in the studio', blocks: [
        p('With a process built, the Combination table and Operator balance tabs show whether it can meet takt. Load the capstone dataset (K) and work through it:'),
        ol(['Open the Combination table. Find the operator with the longest cycle and compare it with the takt line.', 'Look for dashed waiting bars. They show where the operator arrived before a machine or an earlier element finished.', 'Open Operator balance. Read the constraint, the spread and the waiting across all operators.', 'Pick one change: reassign one element, reorder the sequence, or shorten an element you can justify.', 'Return to the table and check that the change moved the cycle without making another operator worse.']),
        sim({ tool: 'studio', tab: 'balance', key: 'K' }),
        p('Change one thing at a time. If you change three, you cannot tell which helped. The studio shows results immediately, and the Scenarios tab keeps each version so you can compare them.'),
        check('After moving an element from operator 1 to operator 3, operator 1 is within takt but operator 3 is now over. What does this tell you?', 'The move overloaded the receiving operator. Try a smaller element or a different operator.', ['The move worked.', 'The takt is wrong.', 'The data is wrong.'], 'A change is good only if the whole cell improves.'),
        act(10),
        SRC
      ] },
      { id: '4.4', title: 'Work chart and capacity sheet in the studio', blocks: [
        p('The Work chart tab starts from a generated layout: one place per station, material in and out, safety and quality checkpoints and standard WIP markers. Move the places by dragging them, or with the arrow buttons, and define the operator route as a list of place numbers.'),
        ul(['Add machine, bench, material, standard WIP, safety and quality places.', 'The route length is measured on the drawing at the stated scale. A shorter route should match less walking in the table.', 'The chart checks that it has a machine, a material location, a route of at least two points, a safety checkpoint, a quality checkpoint and the number of WIP markers that the standard WIP calls for.']),
        sim({ tool: 'studio', tab: 'chart', key: 'C' }),
        p('The Capacity sheet tab builds a row for each station from the process, and you edit the changeover, pieces and uptime. The step with the lowest capacity is the constraint of the process.'),
        sim({ tool: 'studio', tab: 'capacity', key: 'C' }),
        check('The chart shows 2 standard WIP markers but the Documents tab calculates 4. What do you do?', 'Find which is right, and make the chart and the standard agree.', ['Ignore it.', 'Delete the markers.', 'Change the takt.'], 'The documents describe one job and must agree.'),
        SRC
      ] },
      { id: '4.5', title: 'Standard WIP, job instruction and documents', blocks: [
        p('The Documents tab holds the standard WIP calculation and the job instruction breakdown sheet, and it exports the documents.'),
        ul(['Standard WIP: machines in the sequence, hold time, extra pieces and a reason for any extra.', 'Job instruction: start from the manual elements, then add a key point and a reason to each step. The sheet warns about steps with no key point, or a key point with no reason.', 'Export: combination table (CSV, SVG, PNG), capacity sheet (CSV), time study sheet (CSV), job instruction sheet (CSV), work chart (SVG), a printable page and the whole process (JSON).']),
        note('There is no direct PDF button. Download the printable page, open it in the browser and use Print, Save as PDF. CSV files open in spreadsheet programs.'),
        sim({ tool: 'studio', tab: 'docs', key: 'D' }),
        check('Which export would you use to look at the numbers in a spreadsheet?', 'The CSV files.', ['The PNG image.', 'The SVG.', 'The printable page.'], 'CSV is a plain table that spreadsheets open.'),
        SRC
      ] },
      { id: '4.6', title: 'Compare methods, scenarios and improve a standard', blocks: [
        p('Improvement is a comparison: before and after, measured the same way. In the studio you can compare two methods on the Time study tab and compare saved scenarios on the Scenarios tab.'),
        ol(['Load a current method and save it as "Current".', 'Make one change. Save it as "Change 1".', 'On the Scenarios tab, read the cell cycle, capacity and waiting for each.', 'If the improvement is real, update the standard and the documents. If the data are too variable to tell, time more cycles.']),
        sim({ tool: 'studio', tab: 'scen', key: 'E' }),
        table(['Question', 'Where to look'], [['Did the cycle time change?', 'Scenarios: cell cycle'], ['Did the waiting fall?', 'Scenarios: waiting; combination table'], ['Is the change bigger than normal variation?', 'Time study: range and variation'], ['Do the documents still agree?', 'Documents tab and Work chart checks']]),
        note('Capacity and cycle figures are estimates from the stated rules. A change is proved by timing the real job again, not by the studio.'),
        check('A change cuts the estimated cycle by 0.05 min, but the element\'s observations range over 0.20 min. What is the sensible conclusion?', 'The change is within normal variation. Time more cycles before deciding.', ['It worked.', 'It failed.', 'Update the standard anyway.'], 'You cannot see a difference smaller than the spread of the data.'),
        act(12),
        SRC
      ] }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
