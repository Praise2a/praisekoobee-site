/* Training content part 1: Levels 1 and 2. Content only. Example data are fictional. */
(function (g) {
  var JD = g.JD = g.JD || {}, B = JD.b, C = JD.content = JD.content || {}, K = JD.calc, M = JD.kz;
  var p = B.p, ul = B.ul, ol = B.ol, note = B.note, table = B.table, check = B.check, fig = B.fig, box = B.box, act = B.act, widget = B.widget, worked = B.worked, sim = B.sim;
  function formula(name, expr, vars, units) { return box(name, ['<strong>' + expr + '</strong>'].concat(vars).concat(units ? ['<em>Units:</em> ' + units] : [])); }
  function src(a) { return B.src(a.map(function (x) { return Array.isArray(x) ? x[0] : x; })); }
  var t = function (n, title, concept, example, assume, limit, ex) { return B.topic({ n: n, title: title, concept: concept, example: example, assume: assume, limit: limit, ex: ex }); };
  var f = function (x, d) { return String(K.round(x, d == null ? 2 : d)); };
  var A1 = M.analyze(M.CASES.A.els, M.CASES.A.plan, true);
  C.levels = C.levels || {};
  C.levels[1] = {
    title: JD.cfg.levelTitles[1], color: '#D9A441',
    intro: 'An event is won or lost before anyone walks onto the floor and again six weeks after the report-out. This level covers what an event is, the charter, the baseline, the team, the pre-staged materials and the five days, so you can tell an event from a workshop.',
    objectives: ['Tell a kaizen event from a workshop, a project and continuous daily improvement.', 'Write a charter with a boundary, a number, a sponsor and an out-of-scope line.', 'Build a baseline from the system and read the spread, not only the average.', 'Pick a team that can see the process and pre-stage what the week needs.', 'Run the five days in order and apply the 85% installation standard.'],
    lessons: [
      { id: '1.1', title: 'What a kaizen event is and is not', blocks: [
        p('Kaizen means continuing improvement of a process by the people who work in it. A kaizen event is a short, focused burst of that: a cross-functional team, a defined process, four or five days, and a change physically installed before the team disperses.'),
        p('Three things get confused with it. A workshop produces a plan and a list of actions. A project is a longer piece of work with its own plan and budget. Kaikaku, a term used in Lean writing for radical change, replaces the process rather than improving it step by step. An event sits between daily improvement and a project: it is bigger than a suggestion and smaller than a capital job.'),
        table(['', 'Daily improvement', 'Kaizen event', 'Workshop', 'Project'], [['Length', 'Minutes to hours', '4 to 5 days', '1 to 3 days', 'Weeks to months'], ['Output', 'A small change made', 'Changes installed and used', 'A list of actions', 'A delivered system'], ['Who', 'The person doing the work', 'A team of 6 to 8 including operators', 'Whoever attends', 'A project team'], ['Test of success', 'It works on my job', 'Installed, used in a real run, 85% or more', 'The list exists', 'Scope, time and budget met']]),
        note('The 85% installation standard is a rule of practice used on this course, not a law. It is useful because it separates events from workshops by something you can count.'),
        check('A team spends five days producing a prioritised list of 30 actions and presents it in a meeting room. This is best described as:', 'A workshop.', ['A kaizen event.', 'Kaikaku.', 'Daily improvement.'], 'Nothing has been installed and used, so it is a workshop whatever it is called.'),
        act(2),
        src(['Imai, M. (1986). Kaizen: The Key to Japan\'s Competitive Success. Random House.', 'Liker, J. K. (2004). The Toyota Way. McGraw-Hill.'])
      ] },
      { id: '1.2', title: 'The charter', blocks: [
        p('An event that begins on Monday with a team working out what the problem is has already lost two of its five days. Nearly everything that decides the outcome happens before anyone walks onto the floor, and the charter is the first piece.'),
        box('A charter names five things', ['The process and its physical boundary.', 'A numeric target and how it is measured.', 'The sponsor.', 'The team.', 'What is explicitly out of scope.']),
        p('"Improve the roll change" is not a charter. "Reduce stand 4 roll change from 186 to under 90 minutes, measured last good piece to next good piece, without capital over $25,000" is. The measurement definition matters: a changeover that ends when the mill is "ready" and one that ends at the next good piece differ by an hour on some lines.'),
        p('The out-of-scope line matters more than people expect. Without it the team will find an adjacent problem on day two, follow it, and deliver nothing.'),
        check('Which charter line is most useful?', 'Reduce stand 4 roll change from 186 to under 90 minutes, last good piece to next good piece, no capital over $25,000.', ['Improve the roll change.', 'Make the roll change faster and better.', 'Reduce waste at the mill.'], 'It has a process, a number, a measurement and a limit.'),
        act(3),
        src(['Liker, J. K. (2004). The Toyota Way. McGraw-Hill.'])
      ] },
      { id: '1.3', title: 'The baseline from the system, and what an average hides', blocks: [
        p('Pull actual changeover durations from the system, not from memory and not from the standard. Take enough history that the distribution is visible. A mean of 186 minutes with a range of 140 to 260 is a different problem from a tight 186.'),
        p('Variation in changeover duration is usually where the easiest gains sit, because it means different crews are doing different things. You will not see it from an average.'),
        widget('variation'),
        worked('Reading a history of eight changeovers', ['Durations: 186, 140, 260, 175, 190, 150, 210, 168 minutes.', 'Mean = 1,479 / 8 = 184.9 min.', 'Range = 260 - 140 = 120 min.', 'The slowest is 1.86 times the fastest.'], 'The average of 185 hides a spread of 120 minutes. Ask what the 140 crew does that the 260 crew does not.'),
        note('Eight observations are a small sample. The spread tells you where to look; it does not tell you the true distribution.'),
        act(7),
        src(['Hopp, W. J., & Spearman, M. L. (2008). Factory Physics (3rd ed.). Waveland Press.'])
      ] },
      { id: '1.4', title: 'Video and the team', blocks: [
        p('Record the full changeover, last good piece to next good piece, with a visible clock. One camera on the machine, one following the crew. Record a real changeover, not a demonstration. The video lets eight people analyse an event that happened once, replay the forty seconds where two people waited on the same wrench, and time elements without standing there with a watch making everyone self-conscious.'),
        p('The team is six to eight people: operators from the process across shifts, maintenance, engineering, and one or two fresh eyes from a completely different area who will ask why. An area that has run a method for ten years has lost the ability to see it. The questions that unlock a changeover are almost always embarrassingly basic. Why is the tooling stored over there. Why does one person wait while the other does that. Why is the paperwork done with the machine stopped.'),
        note('Check the recording rules and consent for filming people at work before you record. Many plants have a policy on it.'),
        check('Why include one or two people from a different area?', 'They have not learned to overlook the process and ask the basic questions.', ['They are cheaper.', 'To satisfy a policy.', 'They know the machine best.'], 'Fresh eyes see what ten years of familiarity hides.')
      ] },
      { id: '1.5', title: 'Pre-staged materials and weeks minus three to minus one', blocks: [
        p('Carts, brackets, fasteners, hoses, shadow board stock, cardboard, foam, tape, a drill and a welder available. The week is not the time to raise a requisition. An event that stalls on Wednesday waiting for a part has turned implementation days into planning days.'),
        fig('roadmap', 'Figure 1. The five days, with installation starting on day three, and what happens in the weeks before and after.'),
        ul(['Week -3: charter agreed, sponsor named, team picked, baseline pulled from the system.', 'Week -2: video of a real changeover, materials ordered, safety and permit requirements checked with the site.', 'Week -1: materials on site, team briefed, the process owner told what will stop.']),
        p('If a change needs a part that was not ordered three weeks ago, it is not going in this week. The old rule of thumb is that its chance of ever happening halves each month it waits. Treat that as an argument starter, not a measured constant.'),
        widget('survival'),
        check('A change needs a bracket that will take three weeks to arrive. When should it have been ordered?', 'Before the event, as part of pre-staging.', ['On day three.', 'After the report-out.', 'It does not matter.'], 'Parts raised during the week come after the week.')
      ] },
      { id: '1.6', title: 'The five days', blocks: [
        p('Day 1: gemba baselining. The team watches the video together, then builds a time and motion baseline: every element, who does it, how long it takes, and whether the machine must be stopped for it. Then five whys on the largest elements. The output of day one is an element list, not a solution list.'),
        p('Days 2 and 3: SMED conversion, covered in Level 2. Trystorm throughout: build it in cardboard and foam, try it, change it, try again. A cart mocked up in cardboard on Tuesday tells you more than a week of discussion.'),
        p('Day 4: live installation. 85% or more of the change is physically installed before day five. Not planned, not scheduled, not raised as a ticket: installed and used in a real changeover.'),
        p('Day 5: gemba report-out. Fifteen minutes, at the workstation, led by the operators. Before and after is demonstrated physically, not described on slides. The sponsor attends, standing where the work happens. Operator-led is not a courtesy. It is evidence of transfer: if the operators cannot explain and demonstrate the new method to a plant manager, it has not transferred, and you find that out on day five instead of in week six.'),
        widget('eventshare'),
        fig('cycle', 'Figure 2. The improvement cycle the event is one turn of.'),
        act(8),
        src(['Shingo, S. (1985). A Revolution in Manufacturing: The SMED System. Productivity Press.', 'Mann, D. (2015). Creating a Lean Culture (3rd ed.). Productivity Press.'])
      ] }
    ]
  };
  C.levels[2] = {
    title: JD.cfg.levelTitles[2], color: '#6BA7D6',
    intro: 'SMED, single minute exchange of die, is a method for cutting the time a machine is stopped for a changeover. Its four moves are done in order, and the order is the method. This level teaches them on a rolling mill roll change, with the numbers, and with the safety rules that do not move.',
    objectives: ['Separate internal from external elements from a video.', 'Convert internal elements to external where they can be done while the machine runs.', 'Streamline what remains: clamps, standard heights, captive hardware.', 'Share work between two people only with written standard work.', 'Keep lockout, verification and guards exactly as the site requires.'],
    lessons: [
      { id: '2.1', title: 'Internal and external elements', blocks: [
        p('Internal elements need the machine stopped. External elements do not. The first job is to classify every element on the list, honestly. On a first pass it is normal to find a large share of the stopped time is work that never needed the machine stopped at all: fetching tooling, staging fasteners, preheating, completing paperwork.'),
        table(['Element (stand 4 roll change, illustrative)', 'Minutes', 'Needs the machine stopped?'], M.CASES.A.els.map(function (e) { return [e.name, f(e.t, 0), e.cls === 'ext' ? 'No (already external)' : (e.conv ? 'No, could be done running' : 'Yes')]; })),
        p('The video of the baseline showed the crew spending 41 minutes retrieving and staging tooling with the mill stopped, 18 minutes waiting for the crane, 12 on paperwork at the stand and 9 on cleaning and preheating the fit-up surfaces. That is 80 of 186 minutes that did not need the stop.'),
        widget('convertible'),
        act(1),
        src(['Shingo, S. (1985). A Revolution in Manufacturing: The SMED System. Productivity Press.'])
      ] },
      { id: '2.2', title: 'Building the element list and finding the big elements', blocks: [
        p('The element list comes from the video, not from a conversation. Each element has a name that says what the person does, a time, who does it, and whether the machine is stopped. Elements are short enough to time but not so short that the list has two hundred lines.'),
        p('Then look at the largest elements and ask why five times. Why does the crew fetch tooling after the stop? Because the tooling is in a crib across the bay. Why? Because nothing says where it should be. Why? Because the sequence is different on each shift. The cause usually sits upstream of the element.'),
        ul(['Name each element by the action: "remove old roll set", not "roll work".', 'Record the person: two people waiting on one wrench is a finding.', 'Mark waiting separately from working.', 'Keep the video timestamp so the team can replay it.']),
        check('The five whys on "wait for the crane" end at "the crane is booked by radio at the moment of need". What does that suggest?', 'Book a crane slot for the changeover in advance.', ['Buy a second crane.', 'Shout louder.', 'Remove the crane.'], 'The cause is the booking method.')
      ] },
      { id: '2.3', title: 'Convert internal to external', blocks: [
        p('This is where the largest single reduction usually comes from, and it needs no capital. Pre-stage the tooling on a cart. Preheat the die or chocks offline. Prepare the next set while the current one runs. Book the crane for a slot instead of calling for it. Do the paperwork in the pulpit while the mill runs.'),
        p('In the stand 4 case, a pre-staged roll cart with shadowed tooling is prepared during the preceding run; a booked crane slot replaces the radio call; paperwork moves to the pulpit; the fit-up surfaces are cleaned and preheated offline. The four elements are 41 + 18 + 12 + 9 = 80 minutes, and none of them has to stop the mill.'),
        note('Converting work does not make it disappear. Somebody has to do the staging while the mill runs, so the external work needs a person, a place and a time in the run. Check that the extra external time fits before you count the gain.'),
        sim({ tool: 'studio', tab: 'smed' }),
        check('An element needs the roll to be out of the stand. Can it be converted to external work?', 'No: it needs the machine stopped.', ['Yes, with a cart.', 'Yes, with a booked crane.', 'Only on night shift.'], 'Conversion applies only to elements that can be done while the machine runs.')
      ] },
      { id: '2.4', title: 'Streamline what remains internal', blocks: [
        p('What is left internal is the real work of the stop. Streamlining makes each element shorter by changing how it is done: clamps instead of bolts, quarter-turn fasteners, standardised heights so shimming is unnecessary, captive hardware so nothing is dropped or fetched.'),
        p('A common rule of thumb says each bolt removed saves roughly a minute and removes an opportunity for error. Treat that as a prompt to count your own bolts and time your own spanner, not as a figure to quote.'),
        table(['Element', 'Before (min)', 'After (min)', 'How'], [['Remove the old roll set', '38', '28', 'Quarter-turn fasteners on the drive side, fewer bolts on the operator side'], ['Fit the new roll set', '26', '18', 'Guides and standard heights'], ['Adjust and shim', '22', '9.2', 'Pre-set shims and standard stand heights make adjustment a check, not an iteration']]),
        note('In the studio a streamlined element cannot drop below 40% of its time without a physical change that has been described and tried. That limit is a teaching rule, so that nobody types a time they cannot justify.'),
        check('You propose cutting an element from 22 to 2 minutes. What is the right response?', 'Ask what physically changes and try it before counting it.', ['Accept it.', 'Round it to 10.', 'Delete the element.'], 'A number needs a method behind it.')
      ] },
      { id: '2.5', title: 'Parallelise with standard work', blocks: [
        p('Two people working opposite sides simultaneously, each with defined standard work, can take an element from one person\'s elapsed time toward half. Without the standard work they get in each other\'s way, which is worse than one person.'),
        p('In the stand 4 case the first trystorm attempt had both people reaching for the same side, which meant the standard work had to be written before anyone tried it again. In the studio, a second person helps only if the standard-work box is ticked, and works at 80% efficiency, so a 50/50 split gives 0.6 of the single-person time, not 0.5.'),
        worked('Two people on removing the roll set (illustrative)', ['Streamlined single-person time: 28 min.', 'Second person takes half: share = 0.5.', 'Elapsed time = 28 x (1 - 0.5 x 0.8) = 28 x 0.6 = 16.8 min.'], 'The element drops from 38 minutes to 16.8: 10 minutes from the new method and 11.2 from sharing.'),
        check('Why not assume two people halve the time?', 'Handoffs, space and waiting take some of the gain, so the model uses 80% efficiency.', ['Two people are slower.', 'It is a law.', 'Cost.'], 'Sharing never reaches the ideal.')
      ] },
      { id: '2.6', title: 'Trystorming, safety, and what the method does not touch', blocks: [
        p('Trystorming means building it in cardboard and foam, trying it in the real space, changing it and trying again. You will build the third version rather than the first.'),
        p('Safety is not an element to be converted, shortened or shared. Isolation, lockout and verification of zero energy, and the restoration of guards and verification at the end, are steps the site requires. A changeover method that shortens them is not a faster method, it is an unsafe one. Make the safety steps visible in the element list and mark them untouchable.'),
        ul(['Lockout, tagout and verification follow the site procedure and the applicable regulation (for example OSHA 29 CFR 1910.147 in the United States). Check what applies at your site.', 'Guards go back before the machine starts, and the restart is verified.', 'Anything a new method adds to the stop, such as a new lifting aid, gets its own risk assessment.']),
        act(4),
        src(['Occupational Safety and Health Administration. 29 CFR 1910.147, The control of hazardous energy (lockout/tagout).', 'Shingo, S. (1985). A Revolution in Manufacturing: The SMED System. Productivity Press.'])
      ] }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
