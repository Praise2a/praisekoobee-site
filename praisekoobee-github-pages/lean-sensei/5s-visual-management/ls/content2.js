/* Training content part 2: Levels 3 and 4. Content only. */
(function (g) {
  var JD = g.JD = g.JD || {}, B = JD.b, C = JD.content, F = JD.fs, D = JD.fsData;
  var p = B.p, h = B.h, ul = B.ul, ol = B.ol, note = B.note, table = B.table, check = B.check, fig = B.fig, box = B.box, act = B.act, widget = B.widget, worked = B.worked, sim = B.sim, src = B.src;
  function formula(name, expr, vars, units) { return box(name, ['<strong>' + expr + '</strong>'].concat(vars).concat(units ? ['<em>Units:</em> ' + units] : [])); }
  var SRC = src([['Galsworth, G. D. (1997). Visual Systems: Harnessing the Power of the Visual Workplace. AMACOM.', ''], ['Hirano, H. (1995). 5 Pillars of the Visual Workplace: The Sourcebook for 5S Implementation. Productivity Press.', ''], ['Ohno, T. (1988). Toyota Production System: Beyond Large-Scale Production. Productivity Press.', ''], ['Liker, J. K. (2004). The Toyota Way. McGraw-Hill.', '']]);
  C.levels = C.levels || {};
  C.levels[3] = {
    title: JD.cfg.levelTitles[3], color: '#5FB37C',
    intro: 'How a workplace tells people what is normal and what is not, what kinds of visual control exist, how to design one that works, and how visual management supports daily management.',
    objectives: ['Define visual management and separate it from visual control.', 'Name the common types of visual control and what each is for.', 'Design a visual control that is simple, visible, standard, accessible, quick to read, owned and actionable.', 'Use visual controls to show normal and abnormal conditions.', 'Use SQCDME and tier meetings as a daily management routine.'],
    lessons: [
      { id: '3.1', title: 'What is visual management?', blocks: [
        p('Visual management is managing the workplace by making its status visible: what the standard is, whether the work is meeting it, and what to do when it is not. The point is speed. A person walking into the area, with no training and no instructions, should be able to tell within moments whether things are normal.'),
        ul(['Visual communication: information put where it is needed, in a form that is read at a glance.', 'Normal against abnormal: every visual shows a standard and makes a departure obvious.', 'Immediate recognition: no one has to ask, search or open a file.', 'Transparency: the same picture is available to operators, supervisors and managers.']),
        p('Ohno wrote that problems should be made visible so that they can be seen and dealt with at the place they occur. Visual management is how that is done on the floor, with boards, signs, markings and lights instead of reports.'),
        check('What is the key test of a good visual management display?', 'A person can tell at a glance whether the condition is normal and what to do if it is not.', ['It looks attractive.', 'It contains as many measures as possible.', 'It was made by a professional printer.'], 'A visual is useful when it supports a quick judgement and an action.'),
        SRC
      ] },
      { id: '3.2', title: 'Visual management versus visual control', blocks: [
        p('The two terms are used loosely. In this course they are separated by what they do.'),
        table(['Term', 'What it does', 'Example'], [['Visual indicator or display', 'Shows information or status', 'A board showing today\'s output against plan'], ['Escalation signal', 'Calls attention and asks for a response', 'An andon light that is switched on when a line stops'], ['Visual control', 'Guides or limits behaviour in the workplace', 'A marked staging square that holds only one pallet'], ['Error prevention', 'Makes the wrong action hard or impossible', 'A fixture that only accepts the part the right way up'], ['Behavioural guidance', 'Shows the right way to do something', 'A photograph at the station showing the correct position']]),
        p('Visual management is the overall practice of using such devices to run the area. Visual control is one type of device inside it. Galsworth describes a progression from devices that inform and signal to ones that control or guarantee, and the stronger the device, the less it depends on someone remembering.'),
        note('A display that is only looked at and never acted on is information, not control. A good question to ask of any display is: what does a person do differently because of it?'),
        check('A staging square marked on the floor that holds only one pallet is best described as:', 'A visual control, because it limits how much can be staged.', ['A KPI board.', 'An andon signal.', 'A work instruction.'], 'The marking limits behaviour. It is not showing a measure or calling for help.')
      ] },
      { id: '3.3', title: 'Types of visual management', blocks: [
        table(['Type', 'What it is for', 'Design notes'], [['Shadow boards', 'Show where each tool lives and what is missing', 'Outline per tool, label with a code, keep the board near the point of use'], ['Floor markings', 'Walkways, staging, storage, hazards', 'Colours and signs follow the site standard and its safety rules'], ['Colour coding', 'Tell like items apart', 'Use a few colours and a key; never rely on colour alone for safety information'], ['Production boards', 'Plan against actual by hour or shift', 'Update on time, show the gap and the reason'], ['Andon systems', 'Call for help when something is wrong', 'A clear signal and a defined response and who responds'], ['Status indicators', 'Show if equipment is running, stopped or abnormal', 'One word per state, one response per state'], ['Kanban boards', 'Show what to make, move or buy', 'Limits and signals that are respected'], ['Safety signs', 'Hazards, required equipment, exits', 'Use the site\'s approved signs and the relevant standards'], ['Standard work displays', 'Show the sequence and the time', 'At the station, in the form the operator uses'], ['KPI dashboards', 'Show performance against target', 'Few measures, owners and actions beside them'], ['Material identification', 'Say what and how much, where', 'Same code on the item and the place'], ['Equipment status boards', 'Show condition and next maintenance', 'Current, owned, easy to read']]),
        p('Safety-critical markings and signs follow the site\'s own requirements, which are normally based on national or international rules. This course shows examples to learn from; it does not replace your site\'s standard.'),
        fig('shadow', 'Shadow board with one tool missing. The gap is the signal.'),
        check('Which visual management type calls for help when something is wrong?', 'An andon system.', ['A shadow board.', 'A floor marking.', 'A KPI dashboard.'], 'An andon is a signal for escalation with a defined response. The others show a condition or a measure.')
      ] },
      { id: '3.4', title: 'Designing effective visual controls', blocks: [
        p('A good visual control passes seven tests. Try each one against a display you know.'),
        table(['Test', 'Question', 'A failing example'], [['Simple', 'Can you see the message without explanation?', 'A board with 30 measures'], ['Visible', 'Can it be seen from where the person stands?', 'A label hidden behind the machine'], ['Standard', 'Is the same thing shown the same way everywhere on site?', 'Red meaning stop in one area and good in another'], ['Accessible', 'Can everybody use it, including colour-blind staff and people with limited reading?', 'Status shown by colour only'], ['Immediately interpretable', 'Is it obvious what normal looks like?', 'A gauge with no marked normal range'], ['Owned', 'Is there a named person who keeps it current?', 'A board last updated two weeks ago'], ['Actionable', 'Does it say what to do next?', 'A red box with no reaction plan']]),
        h('Worked example: marking a gauge'),
        p('A pressure gauge on a hydraulic unit has a needle on a scale from 0 to 250 bar. Operators check it every shift. The normal range is 150 to 180 bar. Mark the dial with a green band from 150 to 180, and a red band above and below. Then add a note: if the needle is in the red, call maintenance. The operator no longer has to remember the numbers. A simple, visible, standard, interpretable and actionable control.'),
        h('Practise'),
        p('Use the design studio to build a shadow board and a status display. The studio has checks that flag a status shown by colour alone and a design with no label.'),
        sim({ tool: 'studio', tpl: 'status' }),
        act(5),
        check('A status board uses only green, amber and red lights with no words. What is the main problem?', 'It relies on colour alone, so it is not accessible to everyone and the meaning is not stated.', ['It is too colourful.', 'It has too few lights.', 'It is too large.'], 'Colour should never be the only carrier of a status. Add words or symbols.')
      ] },
      { id: '3.5', title: 'Normal versus abnormal', blocks: [
        p('Visual controls matter most when something is wrong. Each of the following abnormal conditions can be made obvious by design.'),
        table(['Abnormal condition', 'Control that shows it', 'How it shows'], [['Missing tool', 'Shadow board', 'An empty outline'], ['Excess inventory', 'Marked staging with a maximum', 'Stock outside the lines'], ['Wrong material placement', 'Labelled location and colour code', 'A mismatch between code on item and place'], ['Equipment abnormality', 'Cleaned equipment with normal-range marks', 'A needle outside the band, a drip, a missing bolt'], ['Production deviation', 'Hour-by-hour board', 'A gap between planned and actual'], ['Quality problem', 'Defect board with a reaction plan', 'A count above the limit'], ['Safety concern', 'Clear walkways, marked hazards, signage', 'Anything in the walkway']]),
        p('The aim is that a problem cannot hide. If a control never shows anything abnormal, either the area is perfect or the control is not working. Test it by removing a tool or adding an item and see whether anyone notices.'),
        h('Practise'),
        p('Activity 6 shows a workplace with some visual controls missing. Choose which are missing and where they would go.'),
        act(6),
        check('A line has a lot of visual controls and yet problems are found late. What is a likely cause?', 'The controls do not define normal clearly enough, or nobody responds to what they show.', ['Too few people on the line.', 'The wrong paint.', 'Too much cleaning.'], 'A control without a defined normal and a defined response only decorates.')
      ] },
      { id: '3.6', title: 'Visual performance management', blocks: [
        p('A performance board shows how an area is doing against its targets. SQCDME is a common frame: Safety, Quality, Cost, Delivery, Morale and Environment. Some sites use a shorter version; the order and letters are a convention, so use your site\'s.'),
        fig('sqcdme', 'An SQCDME board with illustrative figures. The status is also written in words.'),
        table(['Measure group', 'Examples', 'Note'], [['Safety', 'Incidents, near misses, days since last injury', 'Show first. Always show near misses reported'], ['Quality', 'First-pass yield, defects, customer returns', 'Show the defect and the reaction'], ['Cost', 'Scrap, rework, overtime, use of material', 'Choose measures the team can influence'], ['Delivery', 'Output against plan, on-time shipments', 'Hour-by-hour at the line, daily at the area'], ['Morale', 'Attendance, ideas raised, huddles held', 'Do not turn morale into a score to be policed'], ['Environment', 'Waste, spills, energy use', 'Use what the site already measures']]),
        note('Every number on a board should have a definition and an owner. If nobody can say how a number is calculated, remove it.'),
        check('A board shows five green circles and nothing else. What is missing?', 'Definitions, actual values, targets, and what to do when a circle is not green.', ['More colours.', 'A larger font.', 'A bigger board.'], 'Without the measure and the response, a colour is an opinion.')
      ] },
      { id: '3.7', title: 'Visual management and daily management', blocks: [
        p('Daily management links the boards in each area to a routine of short meetings, usually in tiers. The area team meets at the start of the shift at the board. A supervisor-level meeting takes the issues the team cannot solve. A manager-level meeting takes what the supervisor cannot. Each level has a fixed time, a short list of measures and a standard way to raise an issue.'),
        table(['Element', 'What it does'], [['Tier meetings', 'Short, standing, at the board, same time every day'], ['Performance boards', 'Show the measures and the gaps'], ['Escalation', 'A rule for what goes up, to whom and by when'], ['Action tracking', 'Owner, date, status for each gap'], ['Accountability', 'Actions are reviewed in the next meeting'], ['Standardised response', 'The same reaction to the same signal']]),
        h('Practise'),
        p('Activity 11 asks you to design a daily management board. Use the studio and then check the board against the rules above.'),
        sim({ tool: 'studio', tpl: 'daily' }),
        act(11),
        check('A gap against target is shown on the board and the meeting moves on. What is missing?', 'An action with an owner and a date, tracked to closure.', ['A larger board.', 'A new KPI.', 'A different colour.'], 'A board that only displays gaps is a report. A board that tracks actions is a management tool.')
      ] }
    ]
  };
  /* ---------- Level 4: the simulator ---------- */
  C.levels[4] = {
    title: JD.cfg.levelTitles[4], color: '#E5604D',
    intro: 'Run a workplace through the five steps yourself. Sort, set in order, shine, standardise and sustain a simulated workstation, audit it with a 25-question tool, design visual controls in a studio and calculate the time involved.',
    objectives: ['Inspect a disorganised workplace and list what is wrong.', 'Sort items with red tags and approved dispositions.', 'Set items in order by use, ergonomics and safety.', 'Find abnormalities while cleaning.', 'Write cleaning and visual standards and design an audit routine.', 'Compare before and after, knowing the figures are estimates.'],
    lessons: [
      { id: '4.1', title: 'A tour of the simulator', blocks: [
        p('The simulator holds six workplaces: a steel forming-mill station, a maintenance workshop bench, a tool storage area, a packaging workstation, a warehouse pick station and a production control area. Each has 14 items, a machine with inspection points, and a set of storage places.'),
        p('Seven modes follow the order of the work. A shows the starting condition. B to F are the five steps. G compares before and after. Everything is illustrative: the times, distances and scores come from assumptions you can read under the simulator.'),
        sim({ tool: 'sim', mode: 'A', env: 'steel', floor3d: true }),
        h('Reading the numbers'),
        ul(['Time getting tools: the sum, over the tools the work needs, of uses per shift times retrieval time, for one operator position.', 'Search time: from the assumptions list, depends on whether the item is in a place, labelled and marked, and on how much clutter is around.', 'Walking distance: round trips from the working position to where each item is stored.', 'Organisation score and 5S audit score: weighted measures of how many items were handled correctly. They are teaching scores, not a standard audit.']),
        note('These are estimates for training. A change in the simulator is not a measured saving. In real life you measure the baseline, make the change and measure again.'),
        check('A simulator run shows the time getting tools falling from 34 to 12 minutes a shift. How should that figure be reported?', 'As an illustrative estimate from stated assumptions, not as a saving.', ['As a measured result.', 'As a guaranteed saving of 22 minutes a shift.', 'As a financial saving.'], 'It is a model output. Real results need real before and after measurements.')
      ] },
      { id: '4.2', title: 'Sort and set in order in the simulator', blocks: [
        p('Start with mode B. For each item decide: keep, relocate, red tag and hold, repair, or dispose through the approved procedure. Disposal needs the owner\'s approval recorded before the simulator accepts it. Then use mode C to give every needed item a place, a label and a marked location.'),
        sim({ tool: 'sim', mode: 'B', env: 'steel', floor3d: true }),
        p('Unsafe arrangements are rejected: flammables must be in the cabinet, heavy items stay low, and nothing may sit in the walkway or the hot-work corner.'),
        h('Practise'),
        p('Activity 9 gives you a layout to improve. Rearrange the workplace to cut the time getting tools without breaking a safety rule.'),
        act(9),
        check('The simulator refuses to put a can of solvent on the bench. Why?', 'Flammable items must be stored in the flammables cabinet.', ['The bench is too small.', 'The simulator is broken.', 'Solvent is not a tool.'], 'The rule is a safety rule and a good workplace follows it even if it is slower.')
      ] },
      { id: '4.3', title: 'Shine, standardize and sustain in the simulator', blocks: [
        p('Mode D shows the machine with inspection points. Mark what is abnormal: a leak, a missing guard bolt, a crack, contamination, a damaged cable. Some points are normal and marking them is a false alarm. Mode E sets cleaning standards by area, with an owner, a frequency and inspection points. Mode F sets the audit routine: how often, who audits, how findings are escalated and followed up.'),
        sim({ tool: 'sim', mode: 'D', env: 'maint' }),
        table(['Choice', 'Stronger', 'Weaker'], [['Cleaning owner', 'The operator of the area', 'An outside contractor who does not know the equipment'], ['Frequency', 'Each shift for equipment', 'Once a month'], ['Inspection points', 'Leaks, fasteners, cables, contamination', 'Colour of the floor or paint'], ['Audit', 'Weekly, supervisor plus a peer from another area', 'Once a year before a visit'], ['Escalation', 'On the board with owner and date, reviewed at the tier meeting', 'No defined route']]),
        check('A team marks every point on the machine as abnormal. What is wrong with that?', 'It includes normal conditions, which are false alarms and waste the maintenance team\'s time.', ['Nothing, more is better.', 'It is faster.', 'It is required.'], 'Cleaning as inspection depends on knowing what normal looks like.')
      ] },
      { id: '4.4', title: 'The 5S audit tool', blocks: [
        p('The audit tool has 25 questions, five for each pillar, each scored 0 to 4. Zero means no evidence of implementation and four means fully implemented and sustained. The overall score is points earned divided by the maximum for the questions that apply, times 100.'),
        formula('Overall 5S score', 'Score = points earned / maximum applicable points x 100', ['Each applicable question has a maximum of 4 points.', 'A question may be marked not applicable only with a written justification.', 'A question marked not applicable is left out of both the points and the maximum.'], 'Percent.'),
        worked('A partial audit', ['The area has 25 questions and two are approved as not applicable. Maximum = 23 x 4 = 92.', 'Points earned across the 23 questions = 61.', 'Score = 61 / 92 x 100 = 66.3%.'], '66.3%'),
        sim({ tool: 'audit' }),
        widget('auditscore'),
        h('Practise'),
        p('Activity 7 gives you a described workplace to audit. Score it with evidence, and check your answers against the reasons given.'),
        act(7),
        note('An audit scores evidence. A low score tells you where to look, not why. The findings list turns a low score into an action with an owner and a date.'),
        check('Two of 25 questions are not applicable and have justifications. The score is based on:', 'Points earned divided by 4 times 23, because the two questions are left out of the maximum.', ['Points earned divided by 100.', 'Points earned divided by 4 times 25.', 'Points earned divided by 4 times 2.'], 'Approved not-applicable questions leave both sides of the fraction.')
      ] },
      { id: '4.5', title: 'The visual management design studio', blocks: [
        p('The studio builds eight kinds of design: shadow boards, tool labels, storage layouts, floor marking plans, performance boards, equipment status displays, daily management boards and 5S audit boards. Each has editable rows, colours and layout controls, a live preview, design checks, save and load, and export as SVG, PNG, JSON or CSV.'),
        sim({ tool: 'studio', tpl: 'shadow' }),
        ul(['The checks flag a missing label, a status given by colour alone, a duplicate location code, a zone outside the plan and a board with a gap and no action.', 'You must confirm the real markings and signs will follow your site\'s requirements before you can export.', 'Everything is editable in the form, so there is no need to drag.']),
        check('The studio will not export a performance board. The check list says a row relies on colour alone. What should you do?', 'Add the status text to that row.', ['Change the colour.', 'Delete the row.', 'Ignore it.'], 'Status words make the board readable for everybody and unambiguous.')
      ] },
      { id: '4.6', title: 'Workplace efficiency calculators', blocks: [
        p('Time lost searching looks small and adds up. The calculators below turn a measured loss into minutes per shift, hours per year, a capacity opportunity and a cost equivalent. They also keep four things apart that are often mixed up.'),
        table(['Term', 'Meaning', 'When it is real'], [['Time released', 'Minutes no longer spent searching', 'When the new search time is measured'], ['Capacity opportunity', 'Released time that can be used for other needed work', 'When the work exists and is planned'], ['Avoided cost', 'A cost you will not have to pay, such as overtime', 'When the overtime or hours really do not happen'], ['Realised financial savings', 'Money actually saved in the books', 'After it appears in the accounts']]),
        worked('A search-time example', ['Search time before 5S: 4 minutes. After: 1 minute. Searches per shift: 15.', 'Time released per shift = (4 - 1) x 15 = 45 minutes.', 'The 45 minutes is time released. Whether it becomes capacity, avoided cost or savings depends on what happens to those minutes.'], '45 minutes per shift'),
        widget('search'), widget('lostshift'), widget('laborhours'),
        h('Practise'),
        p('Activity 8 asks you to work out the search losses for a workstation, the yearly figure and an honest statement of what it means.'),
        act(8),
        check('A calculator shows 45 minutes of time released a shift. A manager says that is 45 minutes of cost saved. What is the correct reply?', 'It is time released. It becomes a saving only if hours, overtime or headcount actually change.', ['Agree.', 'It is double that.', 'It is not a number.'], 'Time released, capacity opportunity, avoided cost and realised savings are four different things.')
      ] }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
