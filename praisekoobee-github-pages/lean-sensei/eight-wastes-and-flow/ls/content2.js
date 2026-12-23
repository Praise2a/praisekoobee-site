/* Training content part 2: Level 3 and Level 4. Content only: no logic. */
(function (g) {
  var JD = g.JD = g.JD || {}, B = JD.b, C = JD.content, formula = JD.formula;
  var p = B.p, h = B.h, ul = B.ul, ol = B.ol, note = B.note, table = B.table, check = B.check, fig = B.fig, box = B.box, act = B.act, widget = B.widget, worked = B.worked, sim = B.sim;

  C.levels[3] = {
    title: JD.cfg.levelTitles[3], color: '#E3B341',
    intro: `How to find each waste with evidence, why the measure you choose creates waste, how to lower WIP safely, and what a waste walk cannot tell you.`,
    objectives: [`Pick a method that produces evidence for each of the eight wastes.`, `Show how a local measure creates overproduction or waiting.`, `Spot a misclassified waste and re-label it with a reason.`, `Plan a WIP reduction in steps with a stop rule.`, `State the limits of a waste walk.`, `Present the value of a WIP reduction without overclaiming.`, `Explain why you stabilize and simplify before you automate.`],
    lessons: [
      { id: '3.1', title: 'Finding each waste with evidence', blocks: [
        p(`A waste you cannot show with a count, a time or a distance will not survive the first meeting. For each of the eight, use a method that leaves a number.`),
        table([`Waste`, `Method that leaves evidence`, `What you record`], [[`Overproduction`, `Compare what was made with what the next step took, per shift`, `Units made, units taken, pile at start and end`], [`Waiting`, `Watch the constraint for an hour and log each time it stops`, `Minutes stopped, and what it was waiting for`], [`Transportation`, `Count moves per product and mark the route`, `Moves per joint, metres, who or what moved it`], [`Over-processing`, `Ask the next user what they do with the finish`, `The requirement in writing, and the step that exceeds it`], [`Inventory`, `Walk the flow and count every queue`, `Items in each queue, and total`], [`Motion`, `Spaghetti diagram of one operator over several cycles`, `Metres per cycle, trips per shift`], [`Defects`, `Tally sheet at the point of detection, with the point of origin`, `Count by type, where made, where found`], [`Unused talent`, `Ask three operators what slows them down and what they would change`, `Their words, and what became of each idea`]]),
        p(`Where a method needs a watch or a count, do it yourself first. You will find that your numbers differ from the ones reported, and the reason is usually the interesting part.`)
      ] },
      { id: '3.2', title: 'What you measure creates what you get', blocks: [
        p(`Most chronic overproduction has a measure behind it. Three that I see repeatedly:`),
        ul([`<strong>Tonnage or piece count bonus on one station.</strong> It rewards making as much as possible, whether or not the next step can use it. The cutoff line runs flat out and feeds a bay that cannot clear it.`, `<strong>Machine utilization.</strong> A machine that is waiting for work looks bad, so someone feeds it. The queue in front of it grows, and the line goes slower.`, `<strong>Local OEE on a non-constraint.</strong> It pushes speed and run length on a machine whose extra output will only sit in a queue.`]),
        widget(`growth`, { rel: 60, pull: 42, hrs: 8, per: 24 }),
        p(`The fix is rarely to take the measure away. It is to add the one that shows the cost: WIP between the two stations, or lead time through the section, next to the output figure. When both are on the board, the pile is visible and people can see why running harder does not help.`),
        check(`A cutoff line is paid a tonnage bonus. The bay behind it builds a pile every shift. The best first change is:`, `Show the pile and the lead time next to tonnage, and pay on what the next step can use.`, [`Remove the bonus overnight.`, `Add a second cutoff line.`, `Ask the bay to work faster.`], `Change what the number rewards and make the cost visible. Removing the bonus without a replacement will also be read badly.`)
      ] },
      { id: '3.3', title: 'Misclassified waste', blocks: [
        p(`Labels hide waste when they sound respectable. Three common cases:`),
        table([`What people call it`, `What it often is`, `How to tell`], [[`Safety stock`, `Inventory that covers an unfixed problem`, `Ask what it protects against, and whether that cause has a plan`], [`Quality finish`, `Over-processing if the user does not need it`, `Ask the user of the part; read the drawing`], [`Operator skill`, `Motion and searching if the method is not written down`, `Watch a new operator do the same task`], [`Buffer`, `Waiting stored in front of a step`, `Count it, and time how long items sit there`]]),
        p(`Re-labelling is not an argument that the item is wrong. Some stock should stay. The point is to ask what it is for, and to attach a number and an owner.`),
        act(4)
      ] },
      { id: '3.4', title: 'Lowering WIP in steps, with a stop rule', blocks: [
        p(`A plan for a WIP reduction has three parts: the step size, the stop rule, and the owner of what shows up.`),
        ol([`<strong>Step size.</strong> Ten to fifteen percent of the current cap is a reasonable start. For a bay at 630, that is 60 to 95 joints off the cap.`, `<strong>Stop rule.</strong> Decide before you start what makes you pause: the constraint is starved more than a stated share of the time, or output falls below an agreed figure for two shifts running.`, `<strong>Owner.</strong> Each rock that comes up gets a name and a date. Without it, the next step is just a bigger risk.`]),
        worked(`Three steps from 630`, [`Step 1: cap 630 to 540 (about 14%). Lead time 12.9 h at 42/h.`, `Step 2: cap 540 to 460 (about 15%). Lead time 11.0 h.`, `Step 3: cap 460 to 400 (about 13%). Lead time 9.5 h.`], `Lead time falls from 15.0 h to 9.5 h in three steps`),
        widget(`cap`, { tp: 42, wip: 630, cap: 400 }),
        p(`The numbers are arithmetic. What you learn at each step is what the arithmetic did not show: what stops the constraint. That is the point of going in steps.`),
        act(7)
      ] },
      { id: '3.5', title: 'What a waste walk cannot tell you', blocks: [
        p(`A waste walk is a good start and a poor finish. It cannot tell you:`),
        ul([`<strong>How often.</strong> You saw one shift. A breakdown that happens twice a month may not have shown up.`, `<strong>Why.</strong> You saw the queue. You did not see which upstream choice made it.`, `<strong>How much it costs.</strong> Counts become money only with a cost and a rate you can defend.`, `<strong>What would happen if you removed it.</strong> A queue may be hiding a problem, as in the river and rocks picture.`]),
        p(`Say so in the report. It costs nothing, and it keeps the walk from being used for something it cannot support.`)
      ] },
      { id: '3.6', title: 'Turning lead time into money without overclaiming', blocks: [
        p(`Carry three numbers separately: the cash released once, the annual carrying cost, and the floor. Then add the things you cannot yet count.`),
        widget(`money`, { removed: 420, cost: 680, rate: 22, per: 24, m2: 11.2 }),
        table([`Item`, `Number`, `How to present it`], [[`Capital released`, `$285,600`, `One time, balance sheet only`], [`Carrying cost`, `$62,832 a year at 22%`, `Annual, rate set by finance, show how it changes at 15% and 30%`], [`Floor`, `196 m²`, `Space, not dollars, until something uses it`], [`Lead time`, `15.0 h to 5.0 h`, `Faster delivery; money only if it changes a sale or a penalty`]]),
        note(`The rate is a choice, not a fact. At 15% the carrying cost is $42,840 and at 30% it is $85,680. If a decision flips between those, the decision does not rest on this number.`)
      ] },
      { id: '3.7', title: 'Stabilize, simplify, then automate', blocks: [
        p(`When a plant sees waste it often reaches for automation. The order that works is the other way round.`),
        ol([`<strong>Stabilize.</strong> Make the process do the same thing every time: breakdowns, rework and missing material under control.`, `<strong>Simplify.</strong> Remove steps and moves that should not be there. Write the method down.`, `<strong>Automate.</strong> Only now do you know what you are automating.`]),
        p(`A sensor on a process that depends on tribal knowledge captures the noise along with the signal. It also tends to automate the waste: a conveyor that moves product that should not be moved, a scanner that records a step that should not exist. If the method is not written down, automation will encode whichever version the programmer happened to see.`),
        check(`A plant wants to add automatic transfer between two bays. First it should:`, `Ask whether the move is needed, and what the product waits for at the other end.`, [`Buy the conveyor.`, `Add inspectors.`, `Raise the WIP cap.`], `Automating a move that should not exist locks the waste in.`)
      ] },
      { id: '3.8', title: 'Applications in heavy industry', blocks: [
        p(`The cases in Level 5 work five of these in full. Here is the short form of each, with the waste it shows.`),
        table([`Situation`, `Waste`, `The question to ask`], [[`A cutoff line paid on tonnage, feeding a bay that cannot clear it`, `Overproduction and inventory`, `What does the next step take per shift?`], [`A crane moves the same bundle twice because the yard is full`, `Transportation, and waiting for the crane`, `How many crane moves per joint, and per shift?`], [`A caster waits for ladles while sequence integrity is protected`, `Waiting, and a trade-off`, `What does a broken sequence cost compared with the wait?`], [`Sensor automation on a process held together by operator know-how`, `Unused talent`, `Who knows how it really runs, and was he or she asked?`], [`A weld finish polished beyond the specification`, `Over-processing`, `Who uses the finish, and what do they need?`]]),
        p(`Common to all five: the first action is a count, not a project.`),
        act(5), act(6)
      ] }
    ]
  };

  C.levels[4] = {
    title: JD.cfg.levelTitles[4], color: '#A58BD6',
    intro: `Run a simulated bay, read it, change the cap, the batch and the reliability, and see lead time, throughput and starvation respond. This level is practice.`,
    objectives: [`Run the simulator and read lead time, WIP and throughput.`, `Check Little's Law on a run and say why it is only roughly true.`, `Find where a WIP cap starts to cost output.`, `Compare run A with run B on the same seed.`, `Say what the simulator cannot show.`],
    lessons: [
      { id: '4.1', title: 'Using the flow simulator', blocks: [
        p(`The simulator runs one bay minute by minute. A release point puts joints into the bay. An inspection stage takes them in order and is the only constraint. Optionally a WIP cap holds the release when the bay is full, inspection time varies, the stage breaks down, and some joints fail and go back to the queue.`),
        ul([`Pick a starting point, or change any input. Blank or impossible values give a message instead of a result.`, `Start runs the bay. Run to end gives the result at once. Reset clears it.`, `Save this run keeps a result so you can compare it with later runs.`, `Compare runs A and B changes the levers you choose for B. Both use the same seed, so random events line up.`]),
        sim({ id: 'main' }),
        check(`Why does the simulator use a seed?`, `So the same settings give the same random events and you can compare runs fairly.`, [`To make results look random.`, `To speed up the run.`, `To hide the assumptions.`], `A fixed seed isolates the effect of the change you made.`)
      ] },
      { id: '4.2', title: 'Reading the result and the Little check', blocks: [
        p(`When a run ends you get average WIP, throughput, measured lead time and a check figure: average WIP divided by throughput. If the flow was steady, the check should be close to the measured lead time.`),
        ul([`<strong>Measured lead time</strong> is the average time joints spent in the bay, from entry to leaving inspection, counted after the warm-up.`, `<strong>The Little check</strong> uses the averages of WIP and output in the same window.`, `If the two figures differ by a lot, the bay was filling or draining during the window, or the window was too short. Both are real effects and the first one is common: a bay that starts at 630 and is capped at 210 is draining during the early hours.`]),
        sim({ id: 'tight', preset: 'tight', bay3d: false }),
        p(`Try this. Run the "cap of 210 already in place" start. The Little check and the measured lead time should be within a few percent. Then run the first start with a cap of 210 for run B. The measured lead time in run B will be longer than the check because the bay was draining from 630 for part of the window.`)
      ] },
      { id: '4.3', title: 'Finding where the cap starts to cost output', blocks: [
        p(`Set the cap lower and lower and watch the percentage of time inspection is starved. At first output does not change. Somewhere it starts to fall. That is the stop rule for a real reduction.`),
        table([`Cap`, `What you would expect`], [[`210`, `Output unchanged, lead time near 5 h at 42 an hour`], [`60`, `Output unchanged if variability is small; lead time about 1.4 h`], [`8`, `The constraint is starved after any slow joint or short stop, so output falls`]]),
        p(`The cap has to cover more than the queue. Joints released from the cutoff line take time to reach the bay (20 minutes by default here) and count against the cap while they travel, so at 42 an hour about 14 joints are always in transit. A cap below that starves inspection however smooth the process is. The point at which output falls depends on that transfer time, variability, breakdowns and rework. Use the compare button with a cap of 8 and the "unreliable inspection" start to see how much further out the cliff is when the process is rough.`),
        sim({ id: 'rough', preset: 'rough', bay3d: false }),
        act(9), act(10)
      ] },
      { id: '4.4', title: 'What the simulator cannot show', blocks: [
        p(`Be as clear about the limits as you are about the results.`),
        ul([`<strong>Only one constraint.</strong> Real flows move; the constraint can shift when you change the cap.`, `<strong>No product mix.</strong> All joints are the same.`, `<strong>Simple random variation.</strong> Real variation has patterns: shifts, tool wear, supplier lots.`, `<strong>Release is a rate.</strong> Real release has human decisions in it.`, `<strong>No money.</strong> Cost, shrink and storage are in the lessons, not in the model.`, `<strong>One seed is one run.</strong> Activity 11 shows how much one seed can mislead you.`]),
        p(`Treat the simulator as a way to ask better questions of your own bay, not as a prediction of it.`),
        act(11)
      ] }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
