/* Training content, Levels 3 and 4. */
(function (g) {
  var LB = g.LB = g.LB || {};
  var E = LB.engine, M = LB.methods, D = LB.data, C = LB.content, p = C.p, h = C.h, ul = C.ul, ol = C.ol;
  var r = function (x, d) { return E.round(x, d == null ? 2 : d); };
  var tot10 = 40;

  function method(o) { return { t: 'method', o: o }; }
  function run(m, ds, cap) { return { t: 'run', m: m, ds: ds, caption: cap }; }

  C.levels[3] = {
    n: 3, title: 'Line Balancing Methods and Algorithms', color: '#8A9AA0',
    intro: 'Seven ways to build an assignment of tasks to stations, what each one guarantees, and where each one fails. Every result on these pages is computed live by the same code the simulator uses.',
    objectives: ['Separate established assembly-line balancing procedures from borrowed scheduling rules.', 'Explain the difference between a heuristic, a feasible and an optimal solution.', 'Carry out the Largest Candidate Rule, Ranked Positional Weight and Kilbridge and Wester procedures by hand.', 'Describe what trial and error and mathematical optimisation add and what they cost.', 'Explain why Nmin does not tell you that Nmin stations is achievable.'],
    lessons: [
      { id: '3.1', title: 'Heuristic, feasible and optimal', blocks: [
        h('The balancing problem'),
        p('Given a set of tasks with times, a precedence relation and a cycle time, assign each task to exactly one station so that (a) no station exceeds the cycle time, (b) no task is placed in a station earlier than any of its predecessors, and (c) the number of stations is as small as possible. This is the standard single-model, straight-line problem. When the course says "balance the line" without qualification, this is the problem it means.'),
        h('The ten-task example used throughout this level'),
        p('Ten tasks, A to J, fictional times in minutes. Total work content is ' + tot10 + ' minutes. Target cycle time is 10 minutes, so Nmin = ' + E.nMin(40, 10) + '.'),
        { t: 'fig', kind: 'prec', ds: 'ex10', caption: 'Precedence diagram for the ten-task example. Each box shows task and time. An arrow means "must be done before".' },
        h('Three words that are not interchangeable'),
        { t: 'table', head: ['Term', 'Meaning', 'What it does not mean'], rows: [['Feasible', 'Obeys every constraint: precedence, cycle time, equipment.', 'Good, efficient or minimal.'], ['Heuristic', 'Produced by a rule of thumb. Fast. Always checked for feasibility; no promise about quality.', 'Optimal. Agreement of several heuristics is not a proof either.'], ['Optimal', 'Feasible and no feasible solution beats it on the stated objective (fewest stations at this cycle).', 'Unique. Many assignments can be optimal.']] },
        p('Optimality is only ever proved by an exact method, or by a lower bound that a solution reaches. Nmin is such a bound: if a heuristic uses exactly Nmin stations, it is optimal. If it uses more, you do not know whether a better one exists. Lesson 3.7 shows a nine-task problem where Nmin = 4, three heuristics use 5, and an exact search finds 4.'),
        h('How the station-oriented procedures work'),
        ol(['Open station 1 with the full cycle time available.', 'List the <em>eligible</em> tasks: not yet assigned, with every predecessor already assigned.', 'Remove those that do not fit in the time left in the current station, and those that break an equipment or zoning rule.', 'If any remain, pick one by the method\'s priority rule, assign it, subtract its time, and go back to step 2.', 'If none remain, close the station and open the next one.', 'Stop when all tasks are assigned. Check the result against all constraints.']),
        p('Methods differ in step 4 only. This is why the same machinery in the simulator can run all of them, and why a method\'s trace can say exactly why each task was chosen.')
      ] },
      { id: '3.2', title: 'Method 1: Largest Candidate Rule', blocks: [
        method({ name: 'Largest Candidate Rule (LCR)', kind: 'Established assembly-line balancing procedure', def: 'A station-oriented procedure that always assigns the largest eligible task that still fits in the time remaining at the station.', objective: 'Minimise the number of stations at a given cycle time. The rule tries to fill each station quickly with big tasks.', assume: ['Single model, straight line, one operator per station.', 'Task times are deterministic and known.', 'Every task is shorter than the cycle time.'], inputs: ['Task list with times', 'Precedence relation', 'Target cycle time'], steps: ['Open a station.', 'List tasks whose predecessors are all assigned.', 'Keep those whose time is at most the remaining time.', 'Assign the one with the largest time. Ties: earlier identifier.', 'Repeat; when nothing fits, close the station.'], adv: ['Simple enough to do by hand.', 'Tends to fill stations well.'], lim: ['Ignores how many tasks follow a task, so it can place a small but critical task late.', 'No guarantee of optimality.'], apps: ['Quick first estimate.', 'A baseline against which to judge other methods.'] }),
        run('lcr', 'ex10', 'Largest Candidate Rule on the ten-task example at a 10 minute cycle.')
      ] },
      { id: '3.3', title: 'Method 2: Ranked Positional Weight', blocks: [
        method({ name: 'Ranked Positional Weight (RPW)', kind: 'Established assembly-line balancing procedure', def: 'Each task gets a positional weight: its own time plus the times of all tasks that follow it, directly or indirectly. Tasks are ranked by weight, and the highest-weighted eligible task that fits is assigned next.', objective: 'Minimise the number of stations, by giving priority to tasks that release the most downstream work.', assume: ['Same as the Largest Candidate Rule.', 'The precedence diagram is acyclic.'], inputs: ['Task times', 'Precedence relation', 'Cycle time'], steps: ['Identify every task and its time.', 'Write the precedence relation. Find all successors of each task (direct and indirect).', 'Positional weight = own time + times of all successors.', 'Rank tasks from highest weight to lowest. Ties: longer task, then earlier identifier.', 'Open a station. Assign the highest-ranked eligible task that fits. Repeat.', 'When nothing fits, close the station and open the next.', 'Check cycle-time compliance of every station.', 'Calculate efficiency = TWC / (stations x cycle time).'], adv: ['Accounts for how much work depends on a task.', 'Often gives better results than LCR.'], lim: ['Not guaranteed optimal.', 'Weights depend on the whole diagram, so any change in precedence changes the ranking.'], apps: ['Single-model assembly lines with clear precedence.', 'Starting point for a manual study.'] }),
        h('Complete worked example'),
        p('Step 1 and 2: tasks, times and precedence are in the diagram above. Step 3: positional weights.'),
        { t: 'rpwtable', ds: 'ex10' },
        p('Step 4: rank from largest to smallest weight. B and C tie at 26; C is longer (4 min against 3 min), so C is ranked above B. Ranking: A, C, B, D, E, F, G, H, I, J.'),
        p('Steps 5 to 7: assign by rank. The trace shows which tasks were eligible at each step and why one was chosen.'),
        run('rpw', 'ex10', 'RPW result at 10 minutes: five stations.'),
        p('Step 8: efficiency = 40 / (5 x 10) x 100 = 80%. Balance delay is 20%, and 10 of the 50 station-minutes are idle. Nmin is 4, but five stations is also what the exact solver finds for this dataset (lesson 3.7), so this particular result is the minimum, and the 20% loss cannot be reduced at a 10 minute cycle with this precedence.'),
        { t: 'rpwtool' }
      ] },
      { id: '3.4', title: 'Method 3: Kilbridge and Wester', blocks: [
        method({ name: 'Kilbridge and Wester (column method)', kind: 'Established assembly-line balancing procedure', def: 'Tasks are grouped into columns of the precedence diagram: column 1 holds tasks with no predecessors, column 2 holds tasks whose predecessors are all in column 1, and so on. Stations are filled from the earliest column first.', objective: 'Minimise the number of stations while respecting precedence, using the structure of the diagram to guide the order.', assume: ['Same as RPW.', 'Convention used in this course: within the same column, take the longer task first; then the earlier identifier. Published descriptions differ in details of how tasks are moved between columns, so treat this as one defined convention.'], inputs: ['Task times', 'Precedence relation', 'Cycle time'], steps: ['Compute the earliest column of every task.', 'Open a station.', 'Among eligible tasks that fit, take the one in the earliest column.', 'Break ties with the longest time.', 'Repeat; close the station when nothing fits.'], adv: ['Easy to read from the diagram.', 'Keeps tasks in a natural flow order.'], lim: ['Ignores how long the successor chain is, which RPW uses.', 'Not guaranteed optimal.'], apps: ['Lines with a clear left-to-right flow where the order of work should be preserved.'] }),
        { t: 'fig', kind: 'colstable', ds: 'ex10' },
        run('kw', 'ex10', 'Kilbridge and Wester, ten-task example at 10 minutes.')
      ] },
      { id: '3.5', title: 'Methods 4 and 5: Shortest and Longest Processing Time', blocks: [
        { t: 'note', x: '<strong>These two are scheduling rules, not assembly-line balancing methods.</strong> Shortest Processing Time (SPT) comes from single-machine scheduling, where it minimises average flow time. Longest Processing Time (LPT) is used in scheduling jobs on parallel machines to even out machine loads. Neither was designed for a precedence-constrained assembly line with a fixed cycle time. They are included so you can see what happens when a rule from another field is applied here. Do not present SPT as a universally valid way to balance a line.' },
        method({ name: 'Shortest Processing Time rule (SPT)', kind: 'Scheduling rule applied to line balancing', def: 'Among eligible tasks that fit, assign the shortest first.', objective: 'None specific to line balancing. In scheduling it minimises mean flow time on one machine.', assume: ['Same as the Largest Candidate Rule.'], inputs: ['Task times', 'Precedence', 'Cycle time'], steps: ['As the station-oriented procedure, with priority = smallest task time.'], adv: ['Trivial to apply.'], lim: ['Fills each station with small tasks first, which leaves awkward gaps and often more stations.', 'Not an established balancing procedure.', 'No guarantee of optimality.'], apps: ['Teaching contrast. Rarely a good choice for balancing.'] }),
        run('spt', 'ex10', 'SPT on the ten-task example: five stations, but note the loads and the smoothness index.'),
        method({ name: 'Longest Processing Time rule (LPT)', kind: 'Scheduling rule applied to line balancing', def: 'Among eligible tasks that fit, assign the longest first. In this station-oriented setting it makes the same choices as the Largest Candidate Rule.', objective: 'None specific to line balancing. In scheduling, LPT evens out loads across parallel machines.', assume: ['Same as the Largest Candidate Rule.'], inputs: ['Task times', 'Precedence', 'Cycle time'], steps: ['As LCR.'], adv: ['Same as LCR.'], lim: ['Same as LCR. The name differs because of the field it comes from.'], apps: ['Where a scheduling background uses this name for the same selection.'] }),
        run('lpt', 'ex10', 'LPT result is identical to LCR here.')
      ] },
      { id: '3.6', title: 'Method 6: Trial and error', blocks: [
        method({ name: 'Trial-and-error balancing', kind: 'Search', def: 'Try many feasible assignments and keep the best. By hand this is the planner moving tasks on a board. In the simulator it is repeated random priorities with a fixed seed so the result can be reproduced.', objective: 'Find a good feasible assignment by sampling.', assume: ['A feasibility check on each trial.', 'A stated measure of "best": here, fewest stations, then smallest smoothness index.'], inputs: ['Same as other methods', 'Number of trials', 'Random seed'], steps: ['Draw a random priority order.', 'Build an assignment with the station-oriented procedure.', 'Score it.', 'Keep it if it is better than the best so far.', 'Repeat.'], adv: ['Works on any constraint set that you can test.', 'Needs no theory.'], lim: ['No proof of optimality, however many trials.', 'Quality depends on the number of trials.', 'Hard to explain why a layout was chosen.'], apps: ['Complex or messy constraints.', 'Finding alternatives for comparison.', 'Experienced planners moving tasks on a board are doing this, with judgement as the search guide.'] }),
        { t: 'widget', id: 'simopt' }
      ] },
      { id: '3.7', title: 'Method 7: Mathematical optimisation', blocks: [
        method({ name: 'Exact optimisation', kind: 'Exact method', def: 'A method that searches the whole space of feasible assignments, in a way that is guaranteed to find the minimum number of stations if one exists. Common formulations are integer programming and dynamic programming over subsets of tasks. This course uses the second.', objective: 'Prove the minimum number of stations at a given cycle time.', assume: ['Precedence and cycle time only. Equipment and zoning restrictions are outside the solver used here, and it will say so.', 'Up to 22 tasks in this browser.'], inputs: ['Same as other methods'], steps: ['List every subset of tasks that could be finished first (closed under predecessors).', 'For each subset keep the best state: fewest stations, then the smallest load in the open station.', 'Extend by one eligible task: add to the open station if it fits, otherwise open a new one.', 'The state for the full set gives the minimum number of stations. Trace back for the layout.'], adv: ['Proves optimality. A smaller result cannot exist.', 'Shows how far a heuristic is from the minimum.'], lim: ['Computation grows quickly with the number of tasks. Larger problems need integer programming software or better algorithms.', 'Needs the problem written as a precise model; restrictions that were not modelled are not respected.'], apps: ['Checking heuristic results.', 'Small and medium problems where one station is worth a lot of money.'] }),
        h('Where heuristics and exact methods differ'),
        p('Nine fictional tasks, total 39 minutes, 10 minute cycle. Nmin = ' + E.nMin(39, 10) + '.'),
        { t: 'fig', kind: 'prec', ds: 'gap9', caption: 'Nine-task dataset.' },
        { t: 'compare', ds: 'gap9' },
        p('Largest Candidate Rule, RPW and Kilbridge and Wester all use 5 stations. The exact search finds 4. Four stations at 10 minutes hold 40 minutes of capacity for 39 minutes of work, so this solution has only one minute of slack: it is an unusual and hard-to-find arrangement. The lesson: three heuristics agreeing does not prove the answer. Compare the layouts below.'),
        run('optimal', 'gap9', 'Exact solver, nine tasks: 4 stations (proven minimum for this precedence and cycle).'),
        { t: 'check', q: 'A heuristic gives 5 stations and Nmin is 4. What do you know?', opts: ['Only that 4 may or may not be achievable. An exact method decides it.', 'That 5 is optimal.', 'That the heuristic is wrong.', 'That 4 is impossible.'], ans: 0, exp: 'A heuristic gives a feasible upper bound. Nmin gives a lower bound. The true optimum is in between until an exact method closes the gap.' }
      ] }
    ]
  };

  /* ===================== LEVEL 4 ===================== */
  C.levels[4] = {
    n: 4, title: 'Interactive Line Balancing Simulation', color: '#C2563F',
    intro: 'A working simulator and twelve activities. Build a line, move tasks between stations, see the loads, efficiency, idle time and bottleneck change, and let the computer apply a method and explain each step.',
    objectives: ['Define tasks, times and precedence and see them as a diagram.', 'Assign and move tasks, with or without drag and drop.', 'Read the workload bars, the status icons and the feasibility messages.', 'Run an implemented method and read its trace.', 'Compare alternatives side by side and know which results are heuristic and which are proven.'],
    lessons: [
      { id: '4.1', title: 'The line balancing simulator', blocks: [
        p('The simulator below is the same engine the lessons use. It starts with a dataset you can load, edit and save. All calculations happen in your browser and nothing is sent anywhere. Scenarios are saved in this browser only.'),
        ul(['<strong>Tasks and times.</strong> Add, remove and edit tasks in the table. Task time must be above zero.', '<strong>Precedence.</strong> Enter the identifiers of predecessors, separated by commas. The simulator flags unknown identifiers and circular dependencies.', '<strong>Stations.</strong> Add or remove stations. A station that still holds tasks cannot be removed; move the tasks first.', '<strong>Assignment.</strong> Drag a task chip to a station, or select a task and use the "Move to" control. The second route works with a keyboard and on touch screens.', '<strong>Status.</strong> Green (✓) is below 90% of the target, yellow (!) is 90% to 100%, red (✕) is over. Each bar also carries a text label.', '<strong>Automatic balancing.</strong> Pick a method and press Balance. The trace explains each choice. Results are marked heuristic unless they come from the exact solver.', '<strong>Compare.</strong> Save a scenario, change the line and compare the metrics side by side.']),
        p('Two rules matter. A precedence link inside one station is allowed, because the predecessor simply happens first. A link that points backward across stations is a violation.'),
        { t: 'sim', ds: 'ex10', id: 'main', line3d: true }
      ] },
      { id: '4.2', title: 'Twelve activities', blocks: [
        p('Work through these in order or jump to any. Each gives feedback as soon as you check an answer. Where a result is computed, the same engine produced the answer key.'),
        { t: 'act', n: 1 }, { t: 'act', n: 2 }, { t: 'act', n: 3 }, { t: 'act', n: 4 }, { t: 'act', n: 5 }, { t: 'act', n: 6 }, { t: 'act', n: 7 }, { t: 'act', n: 8 }, { t: 'act', n: 9 }, { t: 'act', n: 10 }, { t: 'act', n: 11 }, { t: 'act', n: 12 }
      ] }
    ]
  };
  C.activities = {
    1: { title: 'Identify the bottleneck', body: 'Station workloads (minutes): 3.2, 4.1, 3.8, 4.6, 3.9, 3.0. Which station is the bottleneck?' },
    2: { title: 'Calculate takt time', body: 'Available production time is 7.5 hours less 30 minutes of breaks. Demand is 180 units. Enter the takt time in minutes per unit.' },
    3: { title: 'Calculate line efficiency', body: 'Tasks with assignments are below: S1 = {4, 3}, S2 = {5, 2, 2}, S3 = {6, 3}, S4 = {4, 4, 1}. The line runs at the largest station load. Enter the line efficiency (%).' },
    4: { title: 'Balance the line', body: 'Load the control panel dataset (eleven tasks, takt 8 minutes). Move tasks until no station is over target and six stations are used.', ds: 'caseE', goal: { stations: 6 } },
    5: { title: 'Apply Ranked Positional Weight', body: 'Calculate the positional weights for the ten-task example, then assign the tasks. See lesson 3.3.' },
    6: { title: 'Compare balancing methods', body: 'Run all methods on the nine-task example and read the table. Which results are proven optimal, and which are heuristic?', ds: 'gap9' },
    7: { title: 'Improve workstation utilization', body: 'The control panel line starts in an uneven layout. Improve the smoothness index and efficiency without breaking precedence.', ds: 'caseE', start: true, goal: { effGain: true } },
    8: { title: 'Production demand change', body: 'Change demand and see takt, the stations required and the output the current layout can make.' },
    9: { title: 'Operator allocation', body: 'Allocate eight operators across the six steel-processing stages. Find the highest output you can.' },
    10: { title: 'Bottleneck migration', body: 'Improve one station and see which one takes over.' },
    11: { title: 'Precedence constraint challenge', body: 'Balance the nine-task dataset. Heuristics need 5 stations. Can you do it in 4, without breaking precedence?', ds: 'gap9', goal: { stations: 4 } },
    12: { title: 'Real-world manufacturing challenge', body: 'Balance the welded frame line with equipment and zoning restrictions at a 5.0 minute takt, then write a short justification. This is a lighter version of the capstone.', ds: 'capstone', goal: { stations: 9 } }
  };
})(typeof window !== 'undefined' ? window : globalThis);
