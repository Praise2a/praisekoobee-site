/* Training content, Levels 1 and 2. Numbers in worked examples are computed from the engine so text and calculators cannot disagree. */
(function (g) {
  var LB = g.LB = g.LB || {};
  var E = LB.engine, D = LB.data, C = LB.content = LB.content || { levels: {} };
  var r = function (x, d) { return E.round(x, d == null ? 2 : d); };
  function p(x) { return { t: 'p', x: x }; }
  function h(x) { return { t: 'h', x: x }; }
  function ul(items) { return { t: 'ul', items: items }; }
  function ol(items) { return { t: 'ol', items: items }; }
  C.p = p; C.h = h; C.ul = ul; C.ol = ol;

  /* ===================== LEVEL 1 ===================== */
  var L1t = D.level1.times;
  C.levels[1] = {
    n: 1, title: 'Fundamentals of Line Balancing', color: '#6FB58A',
    intro: 'What line balancing is, what kind of line it applies to, which times matter and why an uneven line loses output.',
    objectives: ['Explain what line balancing changes and what it does not change.', 'Tell a task-balancing problem from an equipment-capacity problem.', 'Define processing, task, cycle, takt, lead, throughput, changeover, waiting, idle, available and standard time without mixing them up.', 'List the constraints that limit how a line can be arranged.', 'Spot overloaded and underloaded stations and explain what imbalance does to output and WIP.'],
    lessons: [
      { id: '1.1', title: 'Introduction to line balancing', blocks: [
        h('What line balancing means'),
        p('A line is made of stations that each do part of the work on a product. Line balancing is the job of dividing the work into those parts so that every station has about the same amount to do inside the time the line allows. The work itself does not change. What changes is who does which part.'),
        p('The reason it matters is simple. On a paced line the slowest station sets the pace for every other station. Stations with less work finish early and wait. That waiting is paid for in labour, floor space and equipment, and it produces nothing.'),
        h('Why companies balance lines'),
        ul(['<strong>Meet takt.</strong> If the customer needs one unit every two minutes, no station can need more than two minutes.', '<strong>Use labour sensibly.</strong> Unused station time is a cost whether the people are idle or are given other work they should not need.', '<strong>Hold less inventory.</strong> An imbalanced line grows queues in front of its slowest station.', '<strong>Make the work predictable.</strong> Even loads are easier to write down as standard work and to train.']),
        h('Objectives'),
        p('A balancing study normally has one of two goals. For a <strong>fixed cycle time</strong> (it is set by takt) you look for the smallest number of stations. For a <strong>fixed number of stations</strong> you look for the smallest cycle time. Most of this course uses the first. A secondary aim is a smooth distribution of work, so the leftover idle time is spread out and not stacked on one station.'),
        h('Relationship to Lean, flow, productivity, capacity and waste'),
        ul(['<strong>Lean.</strong> Balancing supports level flow and takt-paced work. It is one tool, not the whole system. It does not tell you whether the work content itself contains waste.', '<strong>Flow.</strong> A balanced line lets units move one at a time without piling up. Imbalance is a common cause of queues.', '<strong>Productivity.</strong> Output per labour hour rises when idle station time falls, provided the same output is maintained.', '<strong>Capacity.</strong> Balancing can raise the output of a line if the bottleneck is overloaded relative to others. It cannot create capacity beyond the total work content divided by the number of stations.', '<strong>Waste.</strong> Waiting is one of the eight wastes. Imbalance is a structural cause of waiting. Reducing the work content is a different action: that removes waste in the task itself.']),
        { t: 'note', x: '<strong>Balancing work content versus changing physical capacity.</strong> Moving a task from a busy station to a quiet one changes nothing about the machines or the method. The total work is the same. Installing a faster press, shortening a weld or changing a fixture reduces the work content itself, or the time a machine needs. Both raise output when they act on the bottleneck. They are different kinds of change and they cost different amounts. Always ask which one the problem needs.' },
        { t: 'check', q: 'A plant moves a labelling task from the bottleneck station to a station with spare time. Which statement is correct?', opts: ['Total work content is unchanged; the loads are redistributed.', 'The physical capacity of the line has increased.', 'The takt time has been reduced.', 'The line is now faster because the label takes less time.'], ans: 0, exp: 'Only the distribution of work changed. Output rises only to the extent that the bottleneck was relieved and no new bottleneck takes over.' }
      ] },
      { id: '1.2', title: 'Understanding production lines', blocks: [
        h('Types of production systems'),
        { t: 'table', head: ['System', 'What it looks like', 'Line balancing applies?'], rows: [
          ['Sequential line', 'Product passes stations in a fixed order; each does part of the work.', 'Yes. This is the basic case.'],
          ['Assembly line (paced)', 'Units move at a set pace (conveyor, takt board, indexing). Tasks are mostly manual with some tooling.', 'Yes. Task balancing is the core technique.'],
          ['Continuous production', 'Material flows without discrete units (rolling, pipe forming, bulk process).', 'Not as task balancing. Equipment rate, line speed and buffers govern. Balance operators separately where manual work exists.'],
          ['Batch production', 'Lots move between work centres and wait.', 'Partly. Capacity and scheduling analysis usually matters more than balance.'],
          ['Mixed-model', 'Several models with different times share the line.', 'Yes, with weighted or per-model loads (Level 6).'],
          ['Manual workstations', 'Work depends on people; task times can be moved between stations.', 'Yes.'],
          ['Automated workstations', 'Work depends on machines with fixed times and fixed locations.', 'Only for the part you can move. Equipment rating sets the station time.'],
          ['Hybrid', 'Machines and people in the same line.', 'Yes, with equipment restrictions on which tasks can be moved.']
        ] },
        h('When task balancing fits and when it does not'),
        p('Traditional line balancing assumes you can break the work into small tasks, know their times, know which must come before which, and move tasks between stations. Where those assumptions hold, the method works well. Where a machine sets the time (a furnace, a mill, a hydrostatic tester), or where the flow is not in discrete units, you are looking at a capacity-analysis problem: rate of each stage, which one is lowest, how stoppages and buffers change the picture. Level 5 works through both: a pipe mill (equipment capacity) and a manual assembly line (task balancing).'),
        { t: 'check', q: 'Which situation is a poor fit for task-based line balancing?', opts: ['A forming and welding line whose output is set by a fixed line speed.', 'A 14-task paced instrument panel assembly.', 'A manual control panel build with 11 tasks.', 'A harness assembly line using a timed takt board.'], ans: 0, exp: 'Where equipment speed sets the rate, there are no discrete tasks to move. You balance capacity and buffers, not work elements.' }
      ] },
      { id: '1.3', title: 'Fundamental time concepts', blocks: [
        p('Most confusion in line balancing starts with words used loosely. These thirteen terms are used in this course in one way each.'),
        { t: 'table', head: ['Term', 'Meaning', 'Example'], rows: [
          ['Processing time', 'Time a unit is actually being worked on by a machine or person at a step.', 'A weld takes 42 seconds.'],
          ['Task time (element time)', 'Time for one work element, the smallest piece the line is divided into.', 'Fit the harness clip: 12 seconds.'],
          ['Station cycle time', 'Sum of the task times assigned to one station.', 'Station 3 holds tasks of 12, 20 and 18 s: 50 s.'],
          ['Line cycle time', 'The time between successive units leaving the line. On a paced line it is set by the slowest station or the chosen pace.', 'Slowest station is 55 s: line cycle time 55 s.'],
          ['Takt time', 'Net available time divided by customer demand. The pace the customer needs.', '450 min / 225 units = 2 min = 120 s.'],
          ['Lead time', 'Time from order to delivery, including all waiting.', 'Order on Monday, ship on Friday.'],
          ['Throughput time (flow time)', 'Time one unit spends in the system from start to finish.', '38 minutes from first station to last.'],
          ['Changeover time', 'From the last good unit of one product to the first good unit of the next.', '30 minutes to change a fixture and prove the first part.'],
          ['Waiting time', 'Time a unit sits idle between steps, in a queue or buffer.', 'Seven units wait at station 4.'],
          ['Idle time', 'Time a station or operator has nothing to do within the cycle.', 'Station 1 has 1.8 min of 9 min unused.'],
          ['Available production time', 'Time the line is scheduled to run, before breaks and stops are removed. Net available time removes planned stoppages.', '480 min shift, 440 min net.'],
          ['Standard time', 'An agreed time for a defined method at a defined pace, with any allowances written down.', 'Method sheet 14: 52 s including a stated allowance.']
        ] },
        { t: 'note', x: '<strong>Cycle time is not the same as processing time.</strong> A unit can be processed for 42 seconds at a station that is paced at 55 seconds. The 13-second gap is idle time. When people say "cycle time" in a plant they sometimes mean one, sometimes the other. State which one before using the number.' },
        { t: 'check', q: 'Customer demand is 180 units in a net 450 minutes. Which time is 2.5 minutes?', opts: ['Takt time', 'Throughput time', 'Lead time', 'Changeover time'], ans: 0, exp: '450 / 180 = 2.5 min per unit. Takt comes from demand and available time alone.' }
      ] },
      { id: '1.4', title: 'Production constraints', blocks: [
        p('A line is not free to place any task anywhere. The constraints below decide which arrangements are legal, and some of them can make the theoretical minimum number of stations unreachable.'),
        { t: 'table', head: ['Constraint', 'What it limits', 'Example'], rows: [
          ['Bottleneck', 'The resource with the lowest capacity sets the output of the whole line.', 'One hydrostatic tester at 65 pipes/h in a mill that forms 100.'],
          ['Task precedence', 'Which tasks must precede which.', 'Torque before the torque mark can be painted.'],
          ['Equipment restrictions', 'Tasks that can only be done where the equipment is.', 'Welding only in the weld booth.'],
          ['Labour constraints', 'Headcount available and who can be moved.', 'Nine operators for a line that wants ten stations.'],
          ['Operator skills', 'Certification or training needed for a task.', 'Only certified welders weld.'],
          ['Material availability', 'Parts must be at the station when needed.', 'Kit arrives at station 1 only.'],
          ['Workstation space', 'Physical room for fixtures, bins and people.', 'A large fixture fits at one station only.'],
          ['Safety restrictions', 'Tasks that cannot share a space or an operator.', 'Grinding dust and paint masking cannot share a station.'],
          ['Quality requirements', 'Inspection or hold points tied to a location or order.', 'Torque check must follow torque, and be done before cover-on.'],
          ['Variability', 'Task times and arrivals vary; averages hide overload.', 'A station loaded to 100% of average overruns half the time.']
        ] },
        p('In the capstone and in Case E you will see how these restrictions raise the number of stations above Nmin. The precedence constraint is the one that appears in every problem, so it is built into every calculation in this course.')
      ] },
      { id: '1.5', title: 'Understanding workload imbalance', blocks: [
        p('The figure below shows five stations of one line (fictional data). Station times are 2.0, 3.5, 2.5, 4.5 and 3.0 minutes. The dashed line is the pace of the slowest station.'),
        { t: 'fig', kind: 'bars', loads: L1t, labels: D.level1.names, cycle: 4.5, caption: 'Hatched areas are idle time at each station when the line runs at 4.5 minutes per unit. The Wire station is the bottleneck.' },
        h('What imbalance does'),
        ul(['<strong>Uneven loads.</strong> Wire has 4.5 minutes of work, Prep has 2.0.', '<strong>Overload and underload.</strong> Against a 4.0 minute target, Wire is over and Prep is well under.', '<strong>Excess idle time.</strong> Total idle per unit at a 4.5 min cycle is ' + r(5 * 4.5 - E.totalWork(L1t)) + ' min of ' + r(5 * 4.5) + ' paid.', '<strong>Work-in-process.</strong> If upstream stations run faster than 4.5 minutes per unit and nothing stops them, units queue in front of Wire.', '<strong>Reduced throughput.</strong> Output is limited to ' + r(60 / 4.5) + ' units per hour in theory, however fast the other stations are.']),
        { t: 'fig', kind: 'bars', loads: [2.0, 3.5, 2.5, 4.5, 3.0], labels: D.level1.names, cycle: 3.5, caption: 'Same line with a 3.5 minute target (a customer needing more). Wire is now over target, and four of five stations are within or near it.' },
        p('Now see it run. The control panel line below starts with an unbalanced layout. Press Run and watch where parts wait and which operators stand idle, then move tasks until the waiting goes away.'),
        { t: 'sim', ds: 'caseE', start: true, id: 'imb', line3d: true },
        { t: 'practice', id: 'level1' }
      ] }
    ]
  };

  /* ===================== LEVEL 2 ===================== */
  /* template for the nine-part math lesson */
  function math(id, title, o) {
    var b = [];
    b.push(h('Definition')); b.push(p(o.def));
    b.push(h('Formula')); b.push({ t: 'formula', name: o.fname || title, expr: o.expr, vars: o.vars, units: o.units });
    b.push(h('Worked example')); b.push({ t: 'worked', title: o.exTitle, steps: o.steps, result: o.result });
    b.push(h('Interpretation')); b.push(p(o.interp));
    b.push(h('Assumptions and limits')); b.push(ul(o.assume));
    b.push(h('Common mistakes')); b.push({ t: 'mistakes', items: o.mistakes });
    b.push(h('Calculator')); b.push({ t: 'widget', id: o.widget });
    if (o.extra) o.extra.forEach(function (x) { b.push(x); });
    if (o.check) b.push({ t: 'check', q: o.check[0], opts: o.check[1], ans: 0, exp: o.check[2] });
    return { id: id, title: title, blocks: b };
  }
  var t6 = [9, 8, 7, 9, 6, 7], tw6 = E.totalWork(t6);
  C.levels[2] = {
    n: 2, title: 'Line Balancing Mathematics and Performance Metrics', color: '#C9A961',
    intro: 'Twelve calculations, each with a definition, formula, worked example, common mistakes and a calculator that recalculates as you type.',
    objectives: ['Calculate takt time, work content, Nmin, efficiency, balance delay and idle time.', 'State what each formula assumes and where it stops being valid.', 'Separate line balance efficiency from OEE, utilization and labour productivity.', 'Tell theoretical capacity from actual output.', 'Use the smoothness index with its convention and limits stated.'],
    lessons: [
      math('2.1', 'Takt time', { def: 'Takt time is the pace at which the customer needs units, taken from net available production time and demand. It is set from outside the line.', expr: 'Takt time = Net available production time / Customer demand', vars: [['Net available production time', 'Scheduled time less breaks, meetings and planned stoppages', 'min'], ['Customer demand', 'Units required in that time', 'units']], units: 'minutes per unit (convert to seconds by multiplying by 60)',
        exTitle: 'Takt time for a 420-minute shift', steps: ['Net available time = 420 min', 'Customer demand = 210 units', 'Takt = 420 / 210 = ' + r(E.takt(420, 210)) + ' min/unit'], result: 'Takt time = 2.0 minutes per unit (120 seconds).',
        interp: 'Operationally, one unit has to leave the line every two minutes. A station with more than two minutes of work cannot keep this pace by itself. A line that can only run every 2.4 minutes will be 0.4 minutes short on every unit, which over 210 units is 84 minutes of missing output time: about 35 units short.', assume: ['Demand is steady across the period.', 'The line runs only when it is scheduled to run.', 'All units count as demand, so rework and scrap must be planned for separately.'],
        mistakes: ['Using the full 480 minutes and ignoring breaks and meetings. Takt is then too long.', 'Mixing units: minutes of time with seconds in the cycle.', 'Using forecast demand without noting that it will change.', 'Treating takt as a measured speed. It is a target set by the customer.'], widget: 'takt', check: ['Net time 440 min, demand 220 units. Takt?', ['2.0 min', '1.5 min', '2.2 min', '0.5 min'], '440 / 220 = 2.0.'] }),
      math('2.2', 'Total work content', { def: 'Total work content is the sum of the processing times of every task needed to make one unit, as they are assigned to stations.', expr: 'Total work content (TWC) = sum of task times', vars: [['Task time t_i', 'Time of one work element', 'min or s']], units: 'same unit as the task times',
        exTitle: 'Six work elements', steps: ['Tasks: 1.2, 0.8, 2.5, 1.5, 3.0, 0.9 min', 'TWC = 1.2 + 0.8 + 2.5 + 1.5 + 3.0 + 0.9 = ' + r(E.totalWork([1.2, 0.8, 2.5, 1.5, 3.0, 0.9]))], result: 'Total work content = 9.9 minutes per unit.',
        interp: 'This is the amount of work one unit needs, irrespective of how it is divided. It is the numerator in efficiency. Cutting it (kaizen) and moving it (balancing) are different actions.', assume: ['Task times are standard times for a defined method.', 'All tasks are done on every unit. Optional tasks need a weighted treatment.'], mistakes: ['Including walking or waiting that is not part of the method.', 'Adding times from different methods or different observation conditions.', 'Forgetting a task because it is done off-line.'], widget: 'work' }),
      math('2.3', 'Theoretical minimum number of workstations', { def: 'The smallest number of stations that could carry the total work within the target cycle time, ignoring precedence and all other constraints.', fname: 'Nmin', expr: 'Nmin = ceiling( Total work content / Target cycle time )', vars: [['Total work content', 'Sum of task times', 'min'], ['Target cycle time', 'Usually takt time, or less', 'min']], units: 'whole stations',
        exTitle: 'Nmin for 46 minutes of work at a 10 minute cycle', steps: ['46 / 10 = ' + r(4.6), 'Ceiling of 4.6 = ' + E.nMin(46, 10)], result: 'Nmin = 5 stations.',
        interp: 'You must round up, because 4.6 stations cannot be built, and four stations would hold only 40 minutes of the 46. Nmin is a lower bound: no feasible line can use fewer stations at that cycle time. Precedence can make the true minimum larger. Equipment restrictions can push it higher again. Level 3 shows a nine-task dataset where Nmin is 4 and the heuristics need 5. In the capstone, Nmin is 8 and the restrictions force 9.', assume: ['Work can be divided into any combination of tasks. Precedence is not considered.', 'No task is longer than the cycle time.'], mistakes: ['Rounding down or to the nearest.', 'Using the average of station times instead of the total.', 'Treating Nmin as a promise rather than a bound.', 'Floating-point error: 40 / 10 should be 4, not 5. The calculators here guard against it.'], widget: 'nmin', check: ['TWC 38 min, cycle 10 min. Nmin?', ['4', '3', '3.8', '5'], '38 / 10 = 3.8, rounded up to 4.'] }),
      math('2.4', 'Line efficiency', { def: 'The share of the paid station time that is used for work, for a single-model line with a fixed cycle time.', fname: 'Line efficiency (balance efficiency)', expr: 'Line efficiency = TWC / ( N x Line cycle time ) x 100', vars: [['TWC', 'Total work content', 'min'], ['N', 'Number of stations', 'stations'], ['Line cycle time', 'The pace of the line. In this course: the largest station load, unless a different pace is stated.', 'min']], units: 'percent',
        exTitle: 'Six stations, 9 minute pace, 46 minutes of work', steps: ['N x cycle = 6 x 9 = 54 min of station time', 'Efficiency = 46 / 54 x 100 = ' + r(E.efficiency(46, 6, 9)) + '%'], result: 'Line efficiency = 85.19%.',
        interp: 'About 15% of the paid station time is unused. If the line were rebalanced to a 8 minute pace with the same 6 stations, efficiency would rise, provided the tasks fit. Efficiency here is a measure of balance only.', assume: ['Single model. Mixed models need weighted or per-model loads.', 'One operator per station and the same cycle for every station.', 'The line runs at the stated pace, with no stoppages.'],
        mistakes: ['Calling this OEE. OEE measures availability, speed and quality of equipment. A perfectly balanced line can have poor OEE, and the reverse.', 'Using the target cycle time when the real pace is the slowest station. The two give different numbers; state which one you used.', 'Comparing efficiency of lines with different cycle definitions.', 'Treating 100% as the goal when variability needs slack.'], widget: 'eff',
        extra: [{ t: 'note', x: '<strong>Which cycle time?</strong> Efficiency measured against the slowest station (used here) shows how well the work is spread. Efficiency measured against the target cycle shows how well the line uses the time the customer allows. The simulator shows both. When the slowest station is below the target, the two differ.' }], check: ['TWC 40, 5 stations, cycle 10. Efficiency?', ['80%', '125%', '50%', '20%'], '40 / (5 x 10) = 0.80.'] }),
      math('2.5', 'Balance delay', { def: 'The share of paid station time that is lost to imbalance.', fname: 'Balance delay (balance loss)', expr: 'Balance delay = 100% - Line efficiency', vars: [['Line efficiency', 'As defined in 2.4', '%']], units: 'percent',
        exTitle: 'Balance delay for the six-station line', steps: ['Efficiency = ' + r(E.efficiency(46, 6, 9)) + '%', 'Balance delay = 100 - ' + r(E.efficiency(46, 6, 9)) + ' = ' + r(E.balanceDelay(E.efficiency(46, 6, 9))) + '%'], result: 'Balance delay = 14.81%.',
        interp: 'Out of every 100 minutes of station time, about 15 are unused. The identity holds because both numbers use the same capacity: stations x line cycle time.', assume: ['Both numbers use the same line cycle time.', 'It is the complement of line efficiency as defined here. If efficiency is defined another way, the identity changes.'], mistakes: ['Mixing the efficiency measured at the target cycle with a delay measured at the real pace.', 'Reading balance delay as a labour cost without considering what else the operator could do.'], widget: 'eff' }),
      math('2.6', 'Workstation idle time', { def: 'The part of the cycle in which a station has no work assigned.', fname: 'Station idle time', expr: 'Idle time of station k = Line cycle time - Work content assigned to station k', vars: [['Line cycle time', 'Pace of the line', 'min'], ['Assigned work content', 'Sum of task times at the station', 'min']], units: 'minutes per cycle',
        exTitle: 'A station with 7.2 minutes on a 9.0 minute line', steps: ['Idle = 9.0 - 7.2 = ' + r(E.stationIdle(9, 7.2))], result: 'Idle time = 1.8 minutes per cycle (20% of the cycle).',
        interp: 'A negative result means overload: the station needs more time than the line gives it. The line either slows down or the station is helped. Idle time is only recoverable if the operator can be given useful, safe work.', assume: ['Fixed-cycle line.', 'The operator cannot be used elsewhere during the idle time.'], mistakes: ['Reading idle time as a performance problem for the operator. On a paced line it is a result of the way work is divided.', 'Ignoring negative values.'], widget: 'idle' }),
      math('2.7', 'Total line idle time', { def: 'The sum of idle time across all stations.', expr: 'Total idle time = ( N x Line cycle time ) - TWC', vars: [['N', 'Number of stations', ''], ['Line cycle time', 'Pace of the line', 'min'], ['TWC', 'Total work content', 'min']], units: 'minutes per unit',
        exTitle: 'Six stations at 9 minutes with 46 minutes of work', steps: ['6 x 9 = 54', '54 - 46 = ' + E.totalIdle(6, 9, 46)], result: 'Total idle = 8 minutes per unit.',
        interp: 'It equals the sum of station idle times and is the same loss expressed in minutes. Over 210 units that is 1,680 station-minutes in the period (28 station-hours) that bought no product. Whether that is money recovered depends on what you do with it.', assume: ['Same as 2.4.'], mistakes: ['Counting recoverable idle as a saving before anyone has been reassigned.'], widget: 'totalidle' }),
      math('2.8', 'Workstation utilization', { def: 'The share of available time a station is busy.', expr: 'Utilization = Busy time / Available time x 100', vars: [['Busy time', 'Time spent on productive work in the period', 'min'], ['Available time', 'The length of the period measured', 'min']], units: 'percent',
        exTitle: 'A station observed for one shift', steps: ['Busy = 372 min, available = 420 min', 'Utilization = 372 / 420 x 100 = ' + r(E.utilization(372, 420)) + '%'], result: 'Observed utilization = 88.57%.',
        interp: 'Observed utilization depends on the measurement period and on what counts as busy. Theoretical loading (station work / cycle time) is a design number. A station can be loaded to 100% on paper and be observed at 85% because it is waiting for parts or blocked. State which one you are quoting.', assume: ['The period is long enough to be representative.', 'Busy time is defined the same way at every station.'], mistakes: ['Comparing a one-hour sample with a shift.', 'Treating 100% utilization as the target. It leaves no room for variation.', 'Calling loading "utilization".'], widget: 'util' }),
      math('2.9', 'Throughput', { def: 'Throughput is the rate at which good units leave the line. It is set by the bottleneck, by time lost to stops, and by what is scrapped or reworked.', fname: 'Theoretical and effective throughput', expr: 'Theoretical output = Operating time / Bottleneck station time    Effective = Theoretical x Availability x Performance x Quality', vars: [['Bottleneck station time', 'Largest station time (divide by copies if stations are parallel)', 'min'], ['Operating time', 'Planned running time', 'min'], ['Availability, Performance, Quality', 'Fractions from your own measurement', '']], units: 'units',
        exTitle: 'A bottleneck of 4 minutes', steps: ['Theoretical = 450 / 4 = ' + r(E.theoreticalOutput(450, 0.25), 1) + ' units', 'Effective = ' + r(112.5, 1) + ' x 0.90 x 0.95 x 0.99 = ' + r(E.effectiveCapacity(112.5, [0.9, 0.95, 0.99]))], result: 'About 95.2 units effective against 112.5 theoretical.',
        interp: 'Do not assume actual output equals the theoretical bottleneck rate. Downtime, scrap, rework, starvation and blocking each take part of it. The effective figure still ignores starvation and blocking between stations, which a simulation (Level 6) can estimate.', assume: ['The bottleneck is known and constant.', 'The three factors are measured over the same period.'], mistakes: ['Quoting the theoretical rate as a forecast.', 'Forgetting to divide by the number of parallel copies.', 'Applying quality loss before the bottleneck when scrap leaves upstream of it.'], widget: 'throughput' }),
      math('2.10', 'Smoothness index', { def: 'A measure of how far station loads are from the heaviest station. Smaller is smoother.', fname: 'Smoothness index (SI)', expr: 'SI = square root of the sum over stations of ( Max load - Load_i )^2', vars: [['Max load', 'The largest station load', 'min'], ['Load_i', 'Load of station i', 'min']], units: 'same unit as the loads (minutes here)',
        exTitle: 'Loads 9, 8, 7, 9, 6, 7', steps: ['Max = 9', 'Gaps: 0, 1, 2, 0, 3, 2', 'Squares: 0, 1, 4, 0, 9, 4 = 18', 'SI = square root of 18 = ' + r(E.smoothness(t6), 3)], result: 'SI = 4.243 minutes.',
        interp: 'Zero means every station carries the maximum load. The index is in minutes, grows with the number of stations and depends on the unit you choose. Use it to compare alternative assignments of the same tasks to the same number of stations, not to compare different lines. It does not replace line efficiency.', assume: ['Convention used in this course: gaps are measured from the maximum load. Some texts measure from the cycle time; state which you use.', 'Loads are in the same unit.'], mistakes: ['Comparing the index across lines of different size or time unit.', 'Using it alone to rank solutions with different station counts.'], widget: 'smooth' }),
      { id: '2.11', title: 'Balance loss', blocks: [
        h('Definition'), p('Balance loss is the unused station capacity that arises because stations do not carry equal work. It is the same quantity as total idle time (2.7) and balance delay (2.5), in three forms: minutes per unit, percent of capacity, and money if you attach a cost.'),
        h('Where it comes from'), p('Take the ten-task example from Level 3 with 5 stations at a 10 minute pace. Loads are 9, 9, 10, 10 and 2. Total work is 40 of 50 station-minutes available. The loss of 10 minutes is mostly one station: the last one carries only 2 minutes. Two other stations lose a minute each.'),
        { t: 'fig', kind: 'bars', loads: [9, 9, 10, 10, 2], cycle: 10, caption: 'Loss is the hatched area. Most of it sits at station 5.' },
        h('What you can do about it'), ul(['Move work toward the lightly loaded station, if precedence allows.', 'Remove the station entirely if its work can be absorbed upstream. Here, 2 minutes would need to fit into 1+1 spare minutes: it cannot, without reducing some task time. This is why the true minimum for this problem is 5 stations.', 'Give the last station other useful work, which is a capacity decision, not a balancing result.']),
        { t: 'widget', id: 'totalidle' }
      ] },
      { id: '2.12', title: 'Production capacity', blocks: [
        h('Four capacity ideas'),
        { t: 'table', head: ['Term', 'Meaning', 'Example (bottleneck 4 min, 450 min)'], rows: [['Theoretical capacity', 'Operating time / bottleneck time', '112.5 units'], ['Effective capacity', 'Theoretical after availability, performance and quality losses', '95.2 units'], ['Actual output', 'What was really produced and shipped', 'A number you measure; typically lower than effective'], ['Demand', 'What the customer needs in the same period', '100 units']] },
        h('Capacity constraints'), p('Capacity is limited by the slowest resource, whether it is a station, a machine, a person with a needed skill or a fixture. Balancing can bring the line closer to its theoretical capacity. It cannot raise capacity above total work divided by the number of stations.'),
        h('Demand versus capacity'), p('Takt time expresses demand as a pace. If the bottleneck time is longer than takt, the line is short of capacity: the ratio of the two tells you by how much. In the example, takt is 4.5 minutes for 100 units in 450 minutes, and the bottleneck is 4 minutes. Theoretical capacity is enough, but effective capacity at 95.2 units is not. The shortfall of 4.8 units comes from losses, not from balance.'),
        { t: 'widget', id: 'capacity' }, { t: 'widget', id: 'demandchange' }, { t: 'widget', id: 'littles' },
        { t: 'check', q: 'Demand rises 25% while the layout stays the same. What happens to the output the line can make?', opts: ['Nothing automatically. The line still makes what its bottleneck allows.', 'It rises 25%.', 'It rises 12.5%.', 'It falls 25%.'], ans: 0, exp: 'Demand sets the target. The bottleneck sets the output. Closing the gap needs capacity, a rebalance or both.' }
      ] }
    ]
  };
  /* Level 1 practice and Level 2 practice exercises are rendered by the UI from these definitions */
  C.practice = {
    level1: { title: 'Practice: five stations', names: D.level1.names, times: D.level1.times, target: 4.0,
      qs: [{ k: 'bn', label: '1. Which station is the bottleneck?', type: 'pick', ans: 'Wire', exp: 'Wire has the largest time (4.5 min) and sets the pace.' },
        { k: 'under', label: '2. Which stations are the most underutilized against the 4.5 minute pace? (select all that apply)', type: 'multi', ans: ['Prep', 'Fasten'], exp: 'Prep (2.0) and Fasten (2.5) have the most idle time: 2.5 and 2.0 minutes. Test (3.0) has 1.5 and Fit (3.5) has 1.0.' },
        { k: 'conseq', label: '3. What is the production consequence if the stations before Wire run at their own speed?', type: 'choice', opts: ['Work-in-process builds in front of Wire and output is limited to about 13.3 units per hour.', 'Output rises to 20 units per hour.', 'Test becomes the bottleneck.', 'Nothing, because Wire can be sped up by the other stations.'], ans: 0, exp: 'The slowest station limits the line. Everything upstream runs ahead and queues; Test is intermittently starved.' },
        { k: 'fix', label: '4. Which is the most effective first move?', type: 'choice', opts: ['Move part of the Wire work to Prep or Fasten if the method allows it, then check the new bottleneck.', 'Speed up Prep by 20%.', 'Add a second Prep station.', 'Add buffer after Test.'], ans: 0, exp: 'Only changes at or around the bottleneck raise output. After moving work, Fit (3.5) becomes the next limit.' }] }
  };
})(typeof window !== 'undefined' ? window : globalThis);
