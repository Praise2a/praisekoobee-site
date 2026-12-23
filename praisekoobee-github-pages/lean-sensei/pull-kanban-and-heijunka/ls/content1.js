/* Training content part 1: Levels 1 and 2. Content only. Example data are fictional. */
(function (g) {
  var JD = g.JD = g.JD || {}, B = JD.b, C = JD.content = JD.content || {}, K = JD.calc;
  var p = B.p, h = B.h, ul = B.ul, ol = B.ol, note = B.note, table = B.table, check = B.check, fig = B.fig, box = B.box, act = B.act, widget = B.widget, worked = B.worked, sim = B.sim;
  function formula(name, expr, vars, units) { return box(name, ['<strong>' + expr + '</strong>'].concat(vars).concat(units ? ['<em>Units:</em> ' + units] : [])); }
  function src(a) { return B.src(a.map(function (x) { return Array.isArray(x) ? x[0] : x; })); }
  var SRC = src(['Ohno, T. (1988). Toyota Production System: Beyond Large-Scale Production. Productivity Press.', 'Monden, Y. (2012). Toyota Production System: An Integrated Approach to Just-In-Time (4th ed.). CRC Press.', 'Smalley, A. (2004). Creating Level Pull. Lean Enterprise Institute.', 'Rother, M., & Shook, J. (1999). Learning to See. Lean Enterprise Institute.', 'Shingo, S. (1985). A Revolution in Manufacturing: The SMED System. Productivity Press.', 'Lean Enterprise Institute. Lean Lexicon (entries: kanban, supermarket, heijunka, pitch, mizusumashi). lean.org']);
  C.levels = C.levels || {};
  C.levels[1] = {
    title: JD.cfg.levelTitles[1], color: '#D9A441',
    intro: 'What triggers production decides what a plant holds and how well it can see its own problems. This level separates push from pull in mechanical terms, shows where a supermarket and where a FIFO lane belong, and says plainly what pull cannot do. No card sizing yet: that is Level 3.',
    objectives: ['Explain push and pull by what triggers production, and why the difference sets how much stock a system holds.', 'Choose between a supermarket and a FIFO lane for a given pair of processes.', 'State where MRP still belongs when the floor is run by pull.', 'Use Little\'s law to connect WIP, lead time and throughput.', 'Read an idle machine in a pull system as information.'],
    lessons: [
      { id: '1.1', title: 'Push and pull by what triggers production', blocks: [
        p('The difference is not philosophical. It is a difference in what triggers production.'),
        p('In push, the trigger is a forecast. MRP explodes a demand plan against lead-time offsets and releases work orders to each process independently. Every process is told what to make and when, from what the system believes the downstream will need. The system works from a prediction, and a prediction is always slightly wrong, so the error builds up as stock at every interface.'),
        p('In pull, the trigger is consumption. Nothing is made until something is taken. The signal is a fact, not a forecast, and it starts where the material is actually used.'),
        fig('pushpull', 'Push is triggered by a forecast. Pull is triggered by use.'),
        p('The mechanical consequence matters. A push system\'s stock is set by forecast error and lead-time offsets, and neither is visible on the floor. A pull system\'s stock is set by the number of cards, which is a decision you make deliberately and can see. That visibility is the reason pull can be managed.'),
        table(['', 'Push', 'Pull'], [['Trigger', 'Forecast and schedule', 'Consumption'], ['What limits stock', 'Nothing on the floor; forecast error shows up as stock', 'The number of cards, a visible decision'], ['What happens when the downstream stops', 'The upstream keeps making', 'The upstream stops when the loop is full'], ['Where problems show', 'Hidden by stock', 'Shown as shortages or stops']]),
        p('Watch it happen. The plant below makes one part. Run it first as push, then as pull, and compare the stock on the floor, the customer line and the figures under the view.'),
        sim({ tool: 'studio', tab: 'plant' }),
        note('Pull is not "no planning". MRP stays the right tool for long-lead purchases, capacity planning and material commitment. What it should not do is schedule the floor at more than one point.'),
        check('What is the trigger in a pull system?', 'Consumption: something is taken from the loop.', ['A forecast of demand.', 'A work order from MRP.', 'A supervisor\'s instruction.'], 'The signal is a fact that originates where the material is used.'),
        SRC,
        act(1)
      ] },
      { id: '1.2', title: 'Supermarkets and FIFO lanes', blocks: [
        p('Both decouple two processes. They are not interchangeable, and choosing wrongly is a common and expensive error.'),
        p('A supermarket holds a defined quantity of every part number the downstream might pull, and the downstream chooses. Use it when the downstream\'s sequence is unpredictable, when there are many variants, or when the upstream changeover makes producing to order impossible. The cost is that you hold stock of every variant.'),
        p('A FIFO lane holds a sequence, not a selection. First in, first out, with a maximum. The downstream takes whatever is next; it cannot choose. Use it when the downstream consumes in the same sequence the upstream produces, and when you want the two processes coupled and not decoupled.'),
        table(['', 'Supermarket', 'FIFO lane'], [['Downstream', 'Chooses what to take', 'Takes the next one'], ['Best when', 'High variety, unpredictable sequence, long changeover upstream', 'Shared sequence, you want the two processes coupled'], ['Cost', 'Stock of every variant', 'Little, if the stopping rule holds'], ['Control', 'The number of cards per part', 'A maximum: when the lane is full, the upstream stops']]),
        p('The critical property of a FIFO lane is the stopping rule. It is also the first thing removed under schedule pressure, and then the lane is a queue and you are back in push with extra paint on the floor.'),
        check('A downstream process takes parts in the order they were made, with no choice. Which fits best?', 'A FIFO lane with a maximum and a stopping rule.', ['A supermarket with every part number.', 'A forecast-driven schedule.', 'No buffer at all.'], 'A shared sequence suits a FIFO lane.'),
        check('When the FIFO lane is full, the upstream process should:', 'Stop.', ['Keep making to keep the machine busy.', 'Hide the extra stock.', 'Speed up.'], 'The stopping rule is the control.'),
        SRC,
        act(2)
      ] },
      { id: '1.3', title: 'What pull does not do', blocks: [
        p('Pull makes a system easier to see and to control. It does not remove the causes of long lead times, long changeovers or unreliable machines. It makes them show up.'),
        ul(['Pull does not forecast. Something still has to set the level of the demand the cards are sized for.', 'Pull does not fix variability. It makes the effect of variability visible, as shortages or stops.', 'Pull is a poor fit for very low-volume, one-off items, where there is nothing to replenish. Make-to-order with a clear lead time is better.', 'Pull does not replace a plan for capacity. If the upstream process cannot keep up, a shortage is the result.']),
        h('Where MRP stays'),
        p('Long-lead procurement, capacity planning and material commitment still need a plan. In a plant run by pull, the plan sets the level and the cards run the day.'),
        check('Which job does MRP still do in a pull plant?', 'Long-lead purchasing and capacity planning.', ['Scheduling each machine every day.', 'Replacing the cards.', 'Nothing.'], 'It sets the level; the cards run the day.'),
        check('Pull will not by itself:', 'Shorten a long changeover.', ['Show shortages.', 'Cap the stock in a loop.', 'Make demand visible at the point of use.'], 'It shows the problem; someone has to fix it.'),
        SRC
      ] },
      { id: '1.4', title: 'WIP, lead time and throughput', blocks: [
        p('Little\'s law links three numbers for a system in steady state: the average work in process equals the average throughput multiplied by the average lead time.'),
        formula('Little\'s law', 'WIP = throughput x lead time', ['<em>WIP:</em> average units in the system.', '<em>Throughput:</em> average units leaving per unit of time.', '<em>Lead time:</em> average time a unit spends in the system.'], 'Consistent time units.'),
        worked('A coil line', ['Throughput 24 units per hour. Lead time through the line 4 hours.', 'WIP = 24 x 4 = 96 units.', 'If the lead time is halved at the same throughput, WIP = 24 x 2 = 48 units.'], 'Cutting lead time at the same throughput cuts WIP in proportion.'),
        p('This is why lead time and stock move together, and why a pull loop\'s stock follows the replenishment lead time and not the demand rate. Demand sets the rate; lead time and container size set the stock.'),
        note('Little\'s law holds on average, for a system in steady state. It says nothing about how the stock is spread over the system, and it does not tell you what to change.'),
        widget('cover'),
        check('Throughput is 30 units per hour and the average lead time is 3 hours. What is the average WIP?', '90 units.', ['10 units.', '33 units.', '900 units.'], 'WIP = 30 x 3 = 90.'),
        SRC,
      ] },
      { id: '1.5', title: 'Stock hides problems', blocks: [
        p('Stock between processes covers for the problems of the upstream process: a long changeover, a machine that stops, a quality defect that has to be sorted out. The more stock, the less those problems cost in the short run, and the less anyone has to deal with them.'),
        p('The usual picture is a river with rocks under the surface. Lower the water, and the rocks show. In a pull loop the water level is the number of cards. Remove a card and the next problem shows up: a changeover that was tolerable at twelve cards is not at ten.'),
        table(['What the stock hides', 'How it shows when the stock falls'], [['Long changeovers', 'Shortages after a long run of another part'], ['Unreliable machines', 'The downstream waits when the machine is down'], ['Quality defects', 'Defects reach the downstream before they are found'], ['Uneven demand', 'Shortages in the heavy periods']]),
        p('This is why lowering the stock is not an end in itself. The aim is to find and remove the problem the stock was covering. A plant that removes stock without removing the problem has only moved the risk to the customer.'),
        check('Why does reducing stock expose problems?', 'The stock was covering for them, so without it they have an effect on the downstream.', ['Stock causes problems.', 'Machines break more with less stock.', 'It does not.'], 'The river and rocks picture.'),
        check('A plant halves its stock and has a lot of shortages. What is the most useful reading?', 'The stock was covering problems that now need fixing.', ['The pull system has failed.', 'Add the stock back and stop.', 'Blame the operators.'], 'The shortage is information about the next problem.'),
        SRC
      ] },
      { id: '1.6', title: 'Reading an idle machine', blocks: [
        p('In a push plant an idle machine is a failure: the machine is not being used and the supervisor is measured on utilisation. In a pull system an idle machine can be information. It means the downstream does not need anything from it. That may mean there is more capacity at the station than needed, or that the constraint is somewhere else.'),
        p('The temptation is to make something anyway to keep the machine busy. That breaks the loop: the extra material has no card, so it is invisible to the system, and every calculation built on the card count is wrong.'),
        ul(['Give the operator something useful to do when the loop is quiet: maintenance, training, improvement work, cross-training.', 'Stop measuring that station on utilisation. The measure and the rule contradict each other, and the measure usually wins.', 'Ask what the idle time tells you about the system.']),
        note('This does not say idle time is good. It says the right response to idle time is a question, not a work order.'),
        check('A machine in a pull loop is idle because the loop is full. What does that tell you?', 'The downstream does not currently need more, so the machine should not make more.', ['The machine is broken.', 'The operator is slow.', 'The cards should be removed.'], 'Making more would add stock nobody asked for.'),
        check('Which measure works against a pull system?', 'Machine utilisation as the main target.', ['Days of cover.', 'On-time delivery.', 'Number of shortages.'], 'It rewards making without a card.'),
        SRC
      ] }
    ]
  };
  C.levels[2] = {
    title: JD.cfg.levelTitles[2], color: '#6BA7D6',
    intro: 'Kanban is a signal system with rules. This level covers the four ways to send the signal, why withdrawal and production cards are kept apart, the six rules and why they are conditions and not advice, and the discipline of taking cards out. Sizing is Level 3.',
    objectives: ['Name the four signal types and say when each applies.', 'Explain why withdrawal and production kanban are separate authorities.', 'State the six rules and what happens when each is broken.', 'Explain how removing a card shows the next problem.', 'Describe a water spider route as a standard.'],
    lessons: [
      { id: '2.1', title: 'Withdrawal and production kanban', blocks: [
        p('Two cards, two jobs. The withdrawal (or conveyance) kanban authorises movement only. It travels with the empty container to the supermarket and comes back with a full one. It never authorises anyone to make anything. The production kanban authorises making: it arrives at the producing process and says replace what was taken, this quantity, this part, now.'),
        fig('loops', 'Two loops, two authorities. Merging them is the most common way a pull system reverts to push without anyone deciding to.'),
        p('Plants routinely collapse the two cards into one to simplify. It destroys the ability to decouple movement from production. The milk run can then no longer run on a fixed interval, independent of the production schedule, and the water spider has quietly become a scheduler.'),
        table(['Card', 'Authorises', 'Travels with', 'Never'], [['Withdrawal', 'Moving a container', 'The empty container, then the full one', 'Making anything'], ['Production', 'Making a container', 'The process that makes it', 'Moving material to the user']]),
        check('A withdrawal kanban authorises:', 'Movement of a container only.', ['Making a container.', 'Buying material.', 'Overtime.'], 'It never authorises anyone to make anything.'),
        check('What is the effect of merging the two cards into one?', 'Movement and production are coupled, and the milk run cannot run on its own interval.', ['Nothing, it is simpler.', 'Fewer cards are needed.', 'Production is faster.'], 'Two authorities become one.'),
        SRC
      ] },
      { id: '2.2', title: 'Signal kanban', blocks: [
        p('A signal kanban is a triangular marker placed at a trigger point in a stack. It is used where the producing process has to run in batches because changeover is long: stamping, rolling and slitting are the classic cases. When consumption reaches the triangle, a batch is authorised.'),
        p('The triangle position is the reorder point and the batch size is a separate decision. That is why signal kanban is really a two-parameter system wearing one card.'),
        ul(['The reorder point covers consumption during the lead time to a finished batch, plus a margin.', 'The batch size is set by the changeover and the economics of running a batch.', 'A larger batch means more stock at the top of the stack; a shorter lead time means a lower triangle.']),
        widget('signal'),
        check('In a signal kanban system, the position of the triangle sets:', 'The reorder point: when a batch is authorised.', ['The batch size.', 'The price.', 'The lead time of the customer.'], 'Batch size is a separate decision.'),
        SRC
      ] },
      { id: '2.3', title: 'Two-bin and signals without cards', blocks: [
        p('The simplest and most robust signal is two containers. Consume from one. When it empties it goes for replenishment while you consume the second. No cards, no counting, no system transaction.'),
        p('For fasteners, consumables and low-value, high-use items, two-bin outperforms anything more sophisticated, and plants persistently over-engineer this.'),
        ul(['Each bin has to cover consumption while the other is being replenished, plus a margin.', 'Bins sit at the point of use, inside reach, and the water spider replenishes them on the interval.', 'There is no count. The empty bin is the signal.']),
        widget('twobin'),
        note('Two-bin needs the replenishment to be quicker than the second bin lasts. If replenishment is slow, the bins have to be larger, and at some size another signal is better.'),
        check('Why does two-bin work well for low-value, high-use items?', 'It needs no cards or counting: the empty bin is the signal.', ['It is the cheapest in stock.', 'It forecasts demand.', 'It needs a computer system.'], 'The simplest signal is often the best.'),
        SRC,
        act(3)
      ] },
      { id: '2.4', title: 'The six rules', blocks: [
        p('Six rules are usually attributed to Toyota\'s practice. They are not best-practice guidance. They are the conditions under which the system works.'),
        ol(['The downstream process withdraws only what the card permits, in the quantity stated.', 'The upstream process produces only what was withdrawn, in the sequence the cards arrived.', 'Nothing is produced or moved without a card.', 'A card is always attached to the physical material.', 'Defective material is never passed forward.', 'The number of cards is reduced over time, deliberately.']),
        p('Break rule three "just this once, to keep the machine busy" and the loop no longer reflects actual demand, so every downstream calculation based on it is wrong.'),
        table(['Rule broken', 'Effect'], [['Making without a card', 'Hidden stock; card count no longer describes the loop'], ['Taking more than the card allows', 'The loop empties unevenly; some parts run short'], ['Card not with the material', 'Material nobody can account for; cards lost'], ['Passing a defect on', 'The downstream finds it later and the loop stops'], ['Never reducing cards', 'The loop is an inventory policy, not an improvement tool']]),
        check('Which rule says "nothing is produced or moved without a card"?', 'The third rule.', ['The first rule.', 'The sixth rule.', 'None of them.'], 'It is the rule most often broken to keep a machine busy.'),
        check('Rule five says defective material is:', 'Never passed forward.', ['Passed forward and marked.', 'Passed forward if urgent.', 'Held in the loop.'], 'A defect passed forward stops the loop downstream.'),
        SRC,
        act(4)
      ] },
      { id: '2.5', title: 'Rule six: taking cards out', blocks: [
        p('Rule six is the one almost everyone forgets, and the one that makes kanban an improvement system and not only an inventory system. The card count is not set once and kept. You remove a card deliberately, the loop tightens, and something breaks: a changeover that was tolerable at twelve cards is intolerable at ten.'),
        p('That breakage is the point. It tells you which bottleneck to attack next.'),
        ol(['Pick a loop that has run steadily.', 'Agree in advance what a failure is: a shortage of more than a stated length, or a number of shortages in a period.', 'Remove one card and watch.', 'If a shortage appears, find the cause. Fix it, or put the card back and record why.', 'Repeat only when the cause is understood.']),
        p('First see it in the plant. Press Remove a card, let the loop run, and watch the customer line.'),
        sim({ tool: 'studio', tab: 'plant' }),
        sim({ tool: 'studio', tab: 'tighten' }),
        note('Removing cards is not a target. Never remove cards to reach a number. And never remove them from a loop that feeds the customer without an agreement about how a shortage will be handled.'),
        check('What does a shortage after removing a card tell you?', 'The next problem to attack, such as a changeover or an unreliable machine.', ['That pull does not work.', 'That the card should never have been removed.', 'Nothing.'], 'The tightened loop is showing what the stock was covering.'),
        check('A card count that has not changed in two years is best described as:', 'An inventory policy and not an improvement system.', ['Optimal.', 'A rule.', 'A standard.'], 'Rule six means the count is reviewed deliberately.'),
        SRC
      ] },
      { id: '2.6', title: 'The water spider and the milk run', blocks: [
        p('The mizusumashi (water spider) runs a fixed route at a fixed interval, usually the pitch. Not on call. Not when a rack looks low. Not when someone radios.'),
        p('The purpose is decoupling: the operators who add value never leave their cells. Every minute an operator spends fetching is a minute off the constraint, and the fetch is unplanned, so it also injects variability into a cycle that has just been standardised.'),
        p('The water spider needs standard work, as rigorous as any operator\'s: route sequence, stop points, what is dropped and collected at each, the time the route takes, and what to do when something is missing.'),
        widget('milkrun'),
        ul(['A route that cannot be completed in the interval is shortened or split. It is never made responsive.', 'The test of a real milk run: ask an operator what time the next delivery arrives. If the answer is to the minute, it is a milk run. If it is "when I call", it is a taxi.']),
        check('The water spider\'s route is running late every interval. What do you do?', 'Shorten the route or add a second one.', ['Make it respond to radio calls.', 'Drop the interval.', 'Stop the route.'], 'A responsive route is an expediter, and the loop sizes stop describing anything real.'),
        SRC
      ] }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
