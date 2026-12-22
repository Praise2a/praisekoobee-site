/* Training content part 2: Levels 3 and 4. Content only. Example data are fictional. */
(function (g) {
  var JD = g.JD = g.JD || {}, B = JD.b, C = JD.content = JD.content || {}, K = JD.calc, M = JD.kz;
  var p = B.p, ul = B.ul, ol = B.ol, note = B.note, table = B.table, check = B.check, fig = B.fig, box = B.box, act = B.act, widget = B.widget, worked = B.worked, sim = B.sim;
  function formula(name, expr, vars, units) { return box(name, ['<strong>' + expr + '</strong>'].concat(vars).concat(units ? ['<em>Units:</em> ' + units] : [])); }
  function src(a) { return B.src(a.map(function (x) { return Array.isArray(x) ? x[0] : x; })); }
  var f = function (x, d) { return String(K.round(x, d == null ? 2 : d)); };
  var cA = M.CASES.A, aA = M.analyze(cA.els, cA.plan, true), eA = M.economics({ before: aA.before, after: aA.after, perWeek: cA.perWeek, weeks: cA.weeks, rate: cA.rate, run: cA.run, cost: cA.cost, contrib: cA.contrib, varcost: cA.varcost, soldOut: true });
  C.levels[3] = {
    title: JD.cfg.levelTitles[3], color: '#E5604D',
    intro: 'A changeover reduction is easy to count and easy to overstate. This level does the arithmetic on the stand 4 case, step by step, and then separates time released from capacity, avoided cost and money actually saved. All figures are illustrative.',
    objectives: ['Calculate the reduction in changeover time and the capacity hours released.', 'Convert hours into output available and into availability.', 'Work out payback for a sold-out line and for a line below demand.', 'Say which of four kinds of benefit a number is.', 'State the assumptions and the rounding behind a figure.'],
    lessons: [
      { id: '3.1', title: 'Changeover reduction', blocks: [
        formula('Reduction', 'Reduction % = (before - after) / before x 100', ['before: mean changeover before the event, minutes.', 'after: mean changeover after, from several runs, minutes.'], '%'),
        worked('Stand 4 roll change (illustrative)', ['Before = 186 min, after = 64 min.', 'Saved = 186 - 64 = 122 min.', 'Reduction = 122 / 186 x 100 = ' + f(eA.pct, 1) + '%.'], f(eA.pct, 1) + '% less machine-stopped time per changeover.'),
        widget('reduction'),
        p('Use the mean of at least five changeovers on each side. The best changeover on the day of the report-out is not the result. The result is what a normal shift does in week eight.'),
        check('A team reports its fastest trial, 58 minutes, as the new changeover. What is wrong?', 'It is one run, not the mean of several normal runs.', ['Nothing.', 'The trial was too slow.', 'It should be rounded to 60.'], 'Quote the mean over several runs on all shifts.'),
        act(5)
      ] },
      { id: '3.2', title: 'Capacity gained per year', blocks: [
        formula('Hours released', 'Hours = minutes saved x changeovers per week x weeks / 60', ['Changeovers per week: the number the line does, not the plan.', 'Weeks: operating weeks in the year.'], 'hours per year'),
        worked('Stand 4 (illustrative)', ['Changeovers a year = 4 x 50 = 200.', 'Hours = 122 x 200 / 60 = ' + f(eA.hours, 1) + ' h.', 'Output available = ' + f(eA.hours, 1) + ' x 18.5 = ' + f(eA.tonnes, 0) + ' t.'], f(eA.hours, 1) + ' hours and about ' + f(eA.tonnes, 0) + ' tonnes of capacity a year, if it can be sold.'),
        widget('capacity'),
        note('The earlier version of this chapter rounded the hours first (406.7) and quoted 7,524 t. Carrying the exact value gives ' + f(eA.tonnes, 0) + ' t. The difference is rounding, and the point stands.')
      ] },
      { id: '3.3', title: 'Availability lift', blocks: [
        p('Changeover downtime is part of the availability loss in OEE. Cutting it lifts availability by an amount you can calculate, if you count only changeover downtime and hold the rest constant.'),
        worked('Stand 4 (illustrative)', ['Planned run time = 6,000 h a year, 200 changeovers.', 'Downtime before = 186 x 200 / 60 = ' + f(eA.downBefore, 0) + ' h; after = 64 x 200 / 60 = ' + f(eA.downAfter, 1) + ' h.', 'Availability before = (6,000 - ' + f(eA.downBefore, 0) + ') / 6,000 = ' + f(eA.availBefore, 1) + '%.', 'After = (6,000 - ' + f(eA.downAfter, 1) + ') / 6,000 = ' + f(eA.availAfter, 1) + '%.'], 'A lift of ' + f(eA.lift, 1) + ' points from changeovers alone.'),
        widget('availability'),
        note('A real availability figure counts every stop, not only changeovers. This one isolates the effect of the event.')
      ] },
      { id: '3.4', title: 'Payback: constrained and unconstrained', blocks: [
        p('The event cost $48,000 in team time, hardware and trial material (illustrative). The hours released are worth very different amounts depending on whether the line is sold out.'),
        worked('Line sold out (illustrative)', ['Contribution per hour of line time = $1,450.', 'Annual value = ' + f(eA.hours, 1) + ' x 1,450 = $' + f(eA.valueConstrained, 0) + '.', 'Payback = 48,000 / ' + f(eA.valueConstrained, 0) + ' x 12 = ' + f(eA.paybackConstrained, 1) + ' months.'], 'About one month, if every released hour is sold.'),
        worked('Line at 78% of demand (illustrative)', ['No extra hour can be sold: saleable hours = 0.', 'What the hours are worth is the variable conversion cost avoided, $310 an hour.', 'Annual value = ' + f(eA.hours, 1) + ' x 310 = $' + f(eA.valueUnconstrained, 0) + '.', 'Payback = 48,000 / ' + f(eA.valueUnconstrained, 0) + ' x 12 = ' + f(eA.paybackUnconstrained, 1) + ' months.'], 'About ' + f(eA.paybackUnconstrained, 1) + ' months: still an excellent project, and an honest one.'),
        widget('payback'),
        p('Run both and present both. A one-month payback is the kind of number that gets a whole Lean programme disbelieved, and it is only real if the 406 hours are actually sold. State the condition yourself, before finance does. You will be believed the next time, which is worth more than the first number.'),
        act(6)
      ] },
      { id: '3.5', title: 'Four kinds of benefit', blocks: [
        table(['Kind', 'What it is', 'Example here'], [['Time released', 'Minutes or hours the line is no longer stopped', f(eA.hours, 1) + ' h a year'], ['Capacity opportunity', 'Output you could make in that time', f(eA.tonnes, 0) + ' t a year, if there is a buyer'], ['Avoided cost', 'Cost you no longer incur', '$' + f(eA.valueUnconstrained, 0) + ' a year of conversion cost on a line below demand'], ['Realised financial saving', 'Money that has actually left the cost base or arrived as margin', 'Only when it appears in the accounts']]),
        p('Most reports confuse the first with the last. The first is a measurement. The last is a decision by people who sell the product and manage the budget. Say which one a number is.'),
        check('A report says "the event saves $589,000 a year". What is the first question?', 'Is the line sold out, so the released hours are actually sold?', ['What colour was the cart?', 'How many people attended?', 'Is the video good?'], 'The value depends on whether the hours can be sold.')
      ] },
      { id: '3.6', title: 'What the numbers leave out', blocks: [
        ul(['One changeover rate per week is an average. Real weeks vary.', 'The effect on the rest of the line: a faster changeover can move the bottleneck.', 'The external work added: somebody still does the 80 minutes of staging, and it may need a person on the run.', 'Quality at restart: a faster changeover that leaves more scrap at the first piece is not a gain.', 'Sustainment: the result at week eight, not day five (Level 4 and Level 6).']),
        widget('adherence'),
        p('Adherence to the new standard tells you whether the number you reported on day five is the number the line will do. Look at it by shift.'),
        check('Which is the better headline?', 'Mean changeover over the last ten runs, all shifts, with how many ran to the standard.', ['The best run this month.', 'The target.', 'The run on the day of the report-out.'], 'It says what a normal shift actually does.'),
        src(['Hopp, W. J., & Spearman, M. L. (2008). Factory Physics (3rd ed.). Waveland Press.', 'Nakajima, S. (1988). Introduction to TPM: Total Productive Maintenance. Productivity Press.'])
      ] }
    ]
  };
  C.levels[4] = {
    title: JD.cfg.levelTitles[4], color: '#5FB37C',
    intro: 'The studio is where the method becomes something you do. Work through a changeover, check the economics both ways, test an event week against the 85% rule, and watch what the sustainment controls do over 26 weeks. Everything on screen is an estimate from stated rules.',
    objectives: ['Classify, convert, streamline and share the elements of a changeover without breaking the safety rules.', 'See the payback for a sold-out line and a line below demand side by side.', 'Check an event against the 85% installation standard.', 'Compare sustainment controls in a model and say what each one does.', 'Save and export a scenario, and say what the model leaves out.'],
    lessons: [
      { id: '4.1', title: 'Tour and rules of the studio', blocks: [
        p('The studio has five tabs: SMED conversion, Economics, Event week, Sustainment and Scenarios. Five cases are loaded: a rolling mill roll change, a slitting line arbor change, a press die change, a packaging format change and a pipe mill size change. All data are invented.'),
        ul(['Convert only what can be done with the machine running.', 'Streamlined times cannot fall below 40% of the original.', 'A second person helps only with written standard work, at 80% efficiency.', 'Safety and verification steps are fixed.', 'Everything is an estimate and every export says so.']),
        sim({ tool: 'studio', tab: 'smed' })
      ] },
      { id: '4.2', title: 'SMED conversion in the studio', blocks: [
        p('Case A has the moves already filled in. Change one move at a time and read the result. Then open case B, the slitting line, and plan the conversion yourself.'),
        sim({ tool: 'studio', tab: 'smed', key: 'B' }),
        act(9)
      ] },
      { id: '4.3', title: 'Economics, both ways', blocks: [
        p('Open the Economics tab. The same event is shown for a sold-out line and for a line below demand. Use the button to bring in the result of the SMED tab, then change the cost or the number of changeovers per week.'),
        sim({ tool: 'studio', tab: 'eco' }),
        act(10)
      ] },
      { id: '4.4', title: 'Event week and the 85% rule', blocks: [
        p('The Event week tab lists the changes the stand 4 team agreed. Tick the ones that are installed and used in a real changeover. Watch the verdict change at 85%.'),
        sim({ tool: 'studio', tab: 'plan' }),
        check('Seven of eight changes are installed and the eighth is the night-shift training, worth no minutes. Does the event meet the standard?', 'Yes: 7 of 8 is 87.5%, though the open item still needs an owner and a date.', ['No.', 'Only if the training is done.', 'It depends on the sponsor.'], '7/8 = 87.5%, above 85%. The standard counts changes; the open one goes on the newspaper.')
      ] },
      { id: '4.5', title: 'Sustainment over 26 weeks', blocks: [
        p('Open the Sustainment tab. The model starts with every control on. Turn them off one at a time and read the week-26 mean and the share of the gain that is kept.'),
        sim({ tool: 'studio', tab: 'sust' }),
        p('The model is deliberately simple. It shows that no single control carries the result, and that training other shifts and auditing the night shift matter more than they look in a plan.'),
        act(11)
      ] },
      { id: '4.6', title: 'Scenarios, export and what the model leaves out', blocks: [
        p('The Scenarios tab saves the whole studio in this browser, loads it again and exports tables as CSV and charts as SVG. Use the browser print to make a PDF.'),
        sim({ tool: 'studio', tab: 'scen' }),
        ul(['It does not know about breakdowns, material shortages, quality at restart or people being off sick.', 'The sustainment rates are assumptions for teaching. Your own plant will have its own.', 'Conversion adds external work that someone must do; the model flags it but does not schedule it.', 'None of the figures is a saving.'])
      ] }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
