/* Training content part 2: Levels 3 and 4. */
(function (g) {
  var JD = g.JD = g.JD || {}, B = JD.b, C = JD.content, M = JD.vm, D = JD.vmData;
  var p = B.p, h = B.h, ul = B.ul, ol = B.ol, note = B.note, table = B.table, check = B.check, fig = B.fig, box = B.box, act = B.act, widget = B.widget, worked = B.worked, sim = B.sim;
  function ex(key) { return { t: 'mapexercise', key: key }; }
  var r1 = function (x) { return M.rnd(x, 1); }, r2 = function (x) { return M.rnd(x, 2); };
  var AD = M.analyze(D.get('D', 'current')), AB = M.analyze(D.get('B', 'current'));
  C.levels[3] = {
    title: JD.cfg.levelTitles[3], color: '#E3B341',
    intro: 'How to build a current-state map from the floor: choose the stream, walk it, capture customer and supplier information, draw material and information flow, fill the data boxes, build the timeline and read the problems out of it.',
    objectives: ['Select a stream, set its boundary and plan data collection.', 'Observe at the gemba and validate assumptions with the people who run the stream.', 'Record customer and supplier information that sets the stream\'s pace.', 'Draw material flow and information flow separately and correctly.', 'Fill a data box from observations.', 'Build the timeline and the totals from it.', 'Read ten kinds of problem off a finished map.'],
    lessons: [
      { id: '3.1', title: 'Selecting the value stream', blocks: [
        p('Choosing the stream is half of the work. A good choice has a named customer, a family from the product-process matrix, a start and an end, and a team that includes someone who runs each step.'),
        table(['Decision', 'Ask', 'Write it down'], [['Product family', 'Which products share most of their steps, and is the volume worth the effort?', 'The family name and the matrix'], ['Customer requirements', 'What does the customer take, how often, in what pack and with what quality?', 'Demand per day, delivery pattern, pack size'], ['Boundary', 'Where does the map start and end?', 'Door to door, or a stated narrower scope'], ['Scope of processes', 'Which areas are inside?', 'A list; areas outside the map are named'], ['Mapping team', 'Who knows each step and the scheduling?', 'An operator or leader from each area, a planner, a quality person, one owner of the map'], ['Data collection plan', 'What must be collected, by whom, when?', 'A checklist from Lesson 2.2 with names and dates']]),
        p('Walk the plan past the area leaders before you begin. A map drawn by one person in an office is usually wrong in the places that matter.'),
        check('The map\'s start and end are not written down. The most likely result is:', 'Two people draw different maps of the same stream and argue about the numbers.', ['The map is simpler.', 'The timeline is shorter.', 'The family is larger.'], 'A boundary is a decision, and a decision that is not written down is made again by each person.')
      ] },
      { id: '3.2', title: 'Gemba observation', blocks: [
        p('Gemba is the place where the work happens. Walk the stream from the customer end back to the supplier, at the pace of the work, with a pencil and a watch.'),
        ul(['<b>Follow the material.</b> Start at shipping and go upstream, so that the process nearest the customer sets the questions you ask.', '<b>Record what you see and time what you can.</b> Cycle times from several cycles. Changeovers from stop to first good part.', '<b>Count stock yourself.</b> At each pile, on the day, with the date on the sheet.', '<b>Look for the actual operating condition.</b> The way the process runs on a normal shift, with its normal interruptions, not the way it runs for a visitor.', '<b>Validate assumptions.</b> Every figure from a report or a conversation gets one check against the floor.', '<b>Engage the process owners.</b> They know what is typical, what is rare and why. Ask them to correct the draft.']),
        h('Walking backwards'),
        p('Starting at the customer is a habit worth keeping. The first question at shipping is how many were taken and when; the next is where they came from; and so on. You pass each queue in the order the customer would feel it.'),
        check('A process operator tells you the cycle time is 90 seconds. The best next step is:', 'Time several cycles yourself and record both figures.', ['Use 90 seconds, since they know best.', 'Use the planned time from the routing.', 'Average the two.'], 'The operator is a source. The observation is the evidence. Record both and understand any difference.')
      ] },
      { id: '3.3', title: 'Customer and supplier information', blocks: [
        p('The map begins with the customer box and the supplier box. Their data set the pace and the risk of the whole stream.'),
        table(['Item', 'Customer end', 'Supplier end'], [['Quantity', 'Demand per day for the family, with the period it covers', 'Lot size delivered'], ['Frequency', 'Delivery pattern: daily truck, twice a week', 'Delivery frequency: three trucks a week'], ['Availability', 'Finished goods held or made to order', 'Material availability and reliability'], ['Orders', 'How orders arrive: electronic, phone, standing order', 'How the plant orders: forecast, kanban, call-off'], ['Scheduling information', 'Whether the customer gives a forecast and how firm', 'Lead time and whether it can be shortened']]),
        p('Use orders, not forecast, to find demand. If the customer changes its mind often, record the range, not just the average: a stream designed to the average fails in the peak week.'),
        check('The customer\'s demand per day is not known. You should:', 'Collect orders or shipments over a representative period and show the range.', ['Use the production plan.', 'Use last month\'s output.', 'Use the plant\'s capacity.'], 'What was made is not what was taken. Capacity is not demand.')
      ] },
      { id: '3.4', title: 'Mapping material flow', blocks: [
        p('Draw the processes left to right in the order the unit passes through them, with a box for each area of continuous flow. A new box starts where flow stops: at a queue, a change of batch or a change of control.'),
        table(['Item', 'How to draw it'], [['Production process', 'A box, with the data box under it'], ['Material movement', 'An arrow: striped for push, plain for flow, a circle arrow for withdrawal from a supermarket'], ['Inventory', 'A triangle with the counted quantity and days of supply beneath'], ['Transportation', 'A truck on the arrow, with frequency and time'], ['Work in process', 'Triangles between processes'], ['Finished goods', 'A triangle before shipping']]),
        fig('map', 'Material flow of the steel processing stream (illustrative). The triangles and push arrows are the material layer; the timeline is added last.', { key: 'D' }),
        p('Steel processing, case D, has a push arrow into every triangle. Stock builds in front of every process because each is fed on its own schedule.'),
        check('Material moves from cutting to processing in a lot of 15 pieces on a lift truck when the cutting run ends. The arrow is:', 'A push movement.', ['Continuous flow.', 'A withdrawal.', 'An information flow.'], 'Material moved at the end of a run, on the sender\'s schedule, is pushed.'),
        act(8)
      ] },
      { id: '3.5', title: 'Mapping information flow', blocks: [
        p('Information flow runs across the top of the map. It shows how the customer\'s demand reaches production, how production control turns it into schedules, and how each process learns what to make.'),
        table(['Item', 'What to record', 'Symbol'], [['Customer orders', 'How often, how, in what horizon', 'Manual or electronic arrow into production control'], ['Production schedules', 'To which processes, how often', 'One arrow per process scheduled'], ['Production control', 'The function that sets the schedules', 'A box at the top'], ['Supplier communication', 'Orders and forecasts to suppliers', 'Arrow from control to supplier'], ['Shop-floor instructions', 'Daily lists, visual boards, verbal', 'Manual arrow from supervisor to process'], ['Manual information flow', 'Paper, verbal, a board', 'Plain thin arrow'], ['Electronic information flow', 'ERP, EDI, email', 'Lightning-bolt or zigzag arrow']]),
        p('Count the schedule arrows into processes. One arrow means there is one point of scheduling; several mean each process is scheduled independently, and the stock between them is the cost of the mismatch.'),
        fig('map', 'Information flow of the packaging stream, case C (illustrative): five separate schedule arrows from production planning.', { key: 'C' }),
        check('A map has one schedule arrow into the last process and none into the others, with material flowing back by signals. This indicates:', 'A pull stream with the schedule at a single point.', ['A push stream.', 'No production control.', 'A map error.'], 'A single point of scheduling is the sign of a pacemaker. The rest of the stream is controlled by signals.'),
        act(9)
      ] },
      { id: '3.6', title: 'Process data boxes', blocks: [
        p('A data box under each process carries the numbers needed to calculate capacity. Fill every field or write that it is missing.'),
        table(['Field', 'Meaning', 'How to get it', 'Used in'], [['Cycle time (C/T)', 'Time one station takes per unit', 'Time several cycles', 'Processing time, capacity'], ['Changeover (C/O)', 'Time to change product', 'Time from last good part to first good part', 'Effective time per unit, capacity'], ['Uptime', 'Share of available time the process can run', 'Stop records for several weeks', 'Capacity'], ['Operators', 'Parallel stations in normal running', 'Count them', 'Output interval'], ['Batch size', 'Units between changeovers or moved together', 'Observe actual runs', 'Changeover per unit'], ['Scrap', 'Share not leaving as good product', 'Quality records for the family', 'Good output'], ['Available production time', 'Minutes per day', 'Shift pattern less breaks and planned stops', 'Takt and capacity']]),
        widget('capacity', { dem: 300 }),
        check('A process shows 90% uptime in the maintenance report, but its operators say the real stop time is higher. Which figure goes in the box?', 'The one you can substantiate from your own record of stops, marked observed or estimated.', ['The maintenance report.', 'The operators\' opinion.', 'An average of both.'], 'Use what you can show, and write down the discrepancy so that it can be settled.')
      ] },
      { id: '3.7', title: 'Constructing the timeline', blocks: [
        p('The timeline lets you add up where the time goes. It runs along the bottom: a high step for each stock with its waiting time and a low step for each process with its processing time.'),
        worked('Timeline for the steel processing stream (case D, illustrative)', ['Waiting: ' + D.get('D', 'current').nodes.filter(function (n) { return n.type === 'inventory'; }).map(function (n) { return r2(n.props.qty / 120); }).join(' + ') + ' = ' + r2(AD.waitDays) + ' days at demand 120 a day.', 'Processing: ' + r1(AD.processing) + ' min, of which value-added ' + r1(AD.va) + ' min.', 'Lead time = ' + r2(AD.waitDays) + ' + ' + r1(AD.processing) + ' / 840 = ' + r2(AD.leadDays) + ' days.', 'PCE = ' + r1(AD.va) + ' / ' + Math.round(AD.leadMin) + ' = ' + M.rnd(AD.pce, 3) + '%.'], r2(AD.leadDays) + ' days lead time, PCE ' + M.rnd(AD.pce, 2) + '%'),
        widget('leadtime', { qtys: '360, 300, 280, 150, 120', dem: 120, proc: 32, avail: 840 }),
        p('Round the totals to two decimal places only at the end. Print the unit on every total. If you added transport time, say so. Where the timeline will be used for a decision, time a few marked units to check it.'),
        check('Waiting in the timeline is 10 days and processing is 32 minutes of 840. The largest improvement opportunity is in:', 'The stock: waiting is almost all of the lead time.', ['The processing time.', 'The takt time.', 'The number of operators.'], 'Processing is under 0.4% of a day in this example.')
      ] },
      { id: '3.8', title: 'Identifying problems', blocks: [
        p('A finished map points to problems. Read it for these ten.'),
        table(['Problem', 'Sign on the map', 'Typical cause'], [['Excess inventory', 'Triangles with more than a day or two of supply', 'Overproduction, batch size, an unreliable process'], ['Overproduction', 'Push arrows into stock; stock in front of a fast process', 'Schedules that ignore the next process'], ['Bottlenecks', 'Lowest effective capacity; stock queued in front', 'Changeovers, uptime, scrap, the cycle time'], ['Long changeovers', 'Large C/O in a data box, with big batches', 'Setup practice, no standard'], ['Uneven production', 'Stock rises and falls; a process alternates idle and rush', 'Batching, mix and volume swings'], ['Waiting', 'High steps on the timeline', 'Stock, holds, batching'], ['Poor information flow', 'Many schedule arrows; manual weekly signals', 'No single point of scheduling'], ['Excessive transportation', 'Many truck arrows or long moves', 'Layout'], ['Quality losses', 'Scrap and rework in data boxes, inspection steps', 'Process capability'], ['Scheduling instability', 'Frequent changes in the schedule, expedites', 'Late information, no levelling']]),
        p('In the steel processing stream, cutting is the constraint (' + Math.round(AD.bottleneck.cap) + ' a day against 120), the largest stock is the ' + AD.inv.slice().sort(function (a, b) { return b.days - a.days; })[0].qty + ' bundles of material in front of cutting, and every arrow is a push. The pattern is common: a constraint at the front of the route with stock in front of it and push everywhere else.'),
        check('A process with the lowest effective capacity also has the largest stock in front of it. This suggests:', 'It is the constraint, and stock is queuing in front of it.', ['It is the pacemaker.', 'It is overstaffed.', 'Stock is irrelevant.'], 'A process that cannot keep up lets stock collect before it.'),
        h('Exercise: build the current-state map'),
        p('Below is the complete data for the steel processing stream. Build the map in the studio, answer the two questions, and check it. The check covers the sequence, the material flow, the information flow, the data, the stock placement and the timeline numbers.'),
        ex('D')
      ] }
    ]
  };
  C.levels[4] = {
    title: JD.cfg.levelTitles[4], color: '#6FCF97',
    intro: 'The studio: how it works, how to build a map in it, what its checks mean, how to make and compare a future state, and how the simulation is built and what it cannot tell you.',
    objectives: ['Add, move, connect and delete symbols with the mouse or the keyboard.', 'Edit process data and read what the studio calculates from it.', 'Read the map checks and fix each kind of problem.', 'Create a future-state version and compare it with the current state.', 'Export a map in a form that keeps labels and data.', 'Run the simulation, change inputs and say how each output change follows from them.', 'Say why the future-state numbers are targets.'],
    lessons: [
      { id: '4.1', title: 'A tour of the studio', blocks: [
        p('The studio below holds a working map. Everything here works: add symbols from the palette or by dragging, move them with the mouse or arrow keys, connect them, edit their data, and watch the analysis change.'),
        ul(['<b>Scenario and Create map.</b> Load one of the case maps, or start blank.', '<b>Palette.</b> Press a symbol, or drag it onto the map. The Pacemaker flag goes on the selected process.', '<b>Connections.</b> Pick the connection type, then press Connect by clicking and click the start and end symbols. The Connections list underneath does the same without a mouse.', '<b>Properties.</b> Select a symbol to edit its data. Numbers are validated and the analysis updates.', '<b>Map checks.</b> The list of errors and warnings. Press one to select the symbol.', '<b>Save, load, duplicate.</b> Maps are stored in this browser only.', '<b>Future-state version, compare, export.</b> The next lessons.']),
        sim({ scenario: 'A', state: 'current' }),
        p('Moving a symbol with the keyboard: Tab to a symbol on the map, press an arrow key to move it 10 units (hold Shift for 40), Enter to select it, Delete to remove it.'),
        check('You want to connect two symbols without using the mouse. You should:', 'Use the Connections list: choose from, to and type, then press Add connection.', ['It cannot be done.', 'Edit the file.', 'Delete both and add them again.'], 'The list is the keyboard and screen-reader route to the same result as drawing.')
      ] },
      { id: '4.2', title: 'Building a current-state map in the studio', blocks: [
        p('Build the current state from data, in the order a walk produces it: supplier, processes with their data, stock between them, customer, then production control and the information arrows.'),
        ol(['Press Create map, then rename the map and set the available production time.', 'Edit the supplier and customer. Enter the demand on the customer.', 'Add each process and fill its data. Add a stock symbol between each pair and enter the count.', 'Connect them left to right. Use the push movement for material moved on a schedule.', 'Add production control and connect customer to control, control to supplier, and control to each process it schedules.', 'Open the map checks and fix every error.', 'Read the analysis and compare it with your own hand calculation.']),
        p('This exercise has a dataset for an automotive seat assembly plant. Build it, then check it.'),
        ex('B'),
        act(6),
        check('The studio reports that a process is not connected to the route. The usual cause is:', 'A missing material connection between it and its neighbour.', ['A wrong cycle time.', 'No customer.', 'An unlinked kanban.'], 'Material connections define the route. A process off the route is excluded from the lead time and capacity.')
      ] },
      { id: '4.3', title: 'Checks, measured values and calculated estimates', blocks: [
        p('The studio never shows a calculated number as if it had been measured. The values you type in are inputs, and everything the studio derives from them is a calculated estimate.'),
        table(['Check', 'Meaning', 'Fix'], [['Missing process data', 'A cycle time, uptime, operators or batch size is blank or not positive', 'Enter it, or mark it as an assumption in your notes'], ['Disconnected route', 'A process is off the material route', 'Connect it'], ['Invalid flow connection', 'For example material flowing into a supplier or out of a customer', 'Delete or redraw it'], ['Duplicate identifier or name', 'Two processes share a name', 'Rename'], ['Invalid numerical input', 'Uptime above 100, scrap at 100 or more, negative times', 'Correct'], ['Missing customer demand', 'No customer or demand is not positive', 'Enter it'], ['Inconsistent units', 'Processes use different time units', 'Check the conversion, or use one unit'], ['Ambiguous inventory', 'A stock is not clearly between a supplier and a user', 'Place it between two steps'], ['Missing timeline information', 'A stock quantity is missing', 'Count it']]),
        p('The analysis tables show effective time per unit, capacity and load for each process, and days of supply for each stock. The slowest effective capacity is flagged. For a future-state map the table is labelled as a target. Reading the label before the number is the point.'),
        sim({ scenario: 'B', state: 'current' }),
        check('A map shows no errors and a very short lead time. Which statement is correct?', 'The checks say the map is complete, not that it is true: the data must still be observed.', ['No errors mean the data are accurate.', 'The lead time must be correct.', 'The map can be implemented.'], 'Checks catch structural and numerical faults. They cannot see data you invented.')
      ] },
      { id: '4.4', title: 'Future-state versions and comparison', blocks: [
        p('Press Create future-state version on any map. The studio copies the map, marks it as a future state, and labels its numbers as targets. Change the data to describe the design: add supermarkets and FIFO lanes, place the pacemaker, reduce changeovers, add kaizen bursts where the change needs work.'),
        p('Use the Compare maps tab to set any two maps side by side. The comparison covers lead time, processing time, value-added time, waiting, inventory, process cycle efficiency, estimated capacity and the number of steps. Where the second map is a future state, its numbers carry the label target.'),
        sim({ scenario: 'C', state: 'future', tab: 'cmp' }),
        p('A future-state map is not a result. The differences it shows are the difference between two sets of numbers you entered. They become results only after the changes are made and the measurements are taken.'),
        check('The comparison shows lead time falling from 5.8 to 1.7 days. This is:', 'A target based on the design values, to be confirmed by simulation and then by real measurement.', ['A saving realised.', 'A forecast from the plant\'s history.', 'Proof the future state works.'], 'Nothing has been built. The figure is arithmetic on proposed inputs.'),
        act(11)
      ] },
      { id: '4.5', title: 'Simulation: what it does and what it cannot tell you', blocks: [
        p('The simulation tab runs a discrete-event model of the map. Units are released or started and move through the processes. Each process has parallel stations, random variation in cycle time, breakdowns from its uptime and changeovers from its batch size. Queues form between processes and are limited by supermarkets and FIFO lanes in a pull stream. The clock jumps from event to event, so timing and queues are modelled explicitly.'),
        table(['Item', 'Deterministic calculation', 'Simulation'], [['Basis', 'Formulas on entered data', 'Randomly varying events, one seeded run'], ['Output', 'One number for each measure', 'Averages over a run, with variation'], ['Strength', 'Transparent and quick', 'Shows coupling, queues and the effect of limits'], ['Weakness', 'Treats processes as independent', 'One run is one sample; assumptions matter']]),
        sim({ scenario: 'A', state: 'current', tab: 'sim' }),
        h('Four modes'),
        ul(['<b>A Current state</b> runs the baseline.', '<b>B Future state</b> runs the proposed map.', '<b>C What-if</b> runs the working map as it is and again with your changes.', '<b>D Compare scenarios</b> runs any two maps with the same settings and seed.']),
        h('What it cannot tell you'),
        ul(['It is a model with the stated assumptions. Scheduling rules, labour absence, supplier failures and rework loops are not in it.', 'A single seeded run is not a forecast. Change the seed and look at the range.', 'It does not turn time into money. No cost or financial benefit is calculated.', 'If a scenario is infeasible, for example demand above a process capacity, it says so before running.']),
        p('Reproducibility: the same map, settings and seed give the same output. The results panel prints a scenario record you can save.'),
        check('You run a scenario and change the seed. Throughput shifts by 2%. This shows:', 'Normal variation between runs, so one run should not be quoted as a forecast.', ['The model is broken.', 'Throughput is random in reality.', 'The seed is the demand.'], 'Use several seeds before claiming a result.')
      ] }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
