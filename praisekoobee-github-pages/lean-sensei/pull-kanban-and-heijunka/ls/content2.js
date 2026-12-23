/* Training content part 2: Levels 3 and 4. Content only. Example data are fictional. */
(function (g) {
  var JD = g.JD = g.JD || {}, B = JD.b, C = JD.content, K = JD.calc, P = JD.pk;
  var p = B.p, h = B.h, ul = B.ul, ol = B.ol, note = B.note, table = B.table, check = B.check, fig = B.fig, box = B.box, act = B.act, widget = B.widget, worked = B.worked, sim = B.sim;
  function formula(name, expr, vars, units) { return box(name, ['<strong>' + expr + '</strong>'].concat(vars).concat(units ? ['<em>Units:</em> ' + units] : [])); }
  function src(a) { return B.src(a.map(function (x) { return Array.isArray(x) ? x[0] : x; })); }
  var SRC = src(['Ohno, T. (1988). Toyota Production System: Beyond Large-Scale Production. Productivity Press.', 'Monden, Y. (2012). Toyota Production System: An Integrated Approach to Just-In-Time (4th ed.). CRC Press.', 'Smalley, A. (2004). Creating Level Pull. Lean Enterprise Institute.', 'Shingo, S. (1985). A Revolution in Manufacturing: The SMED System. Productivity Press.', 'Hopp, W. J., & Spearman, M. L. (2008). Factory Physics (3rd ed.). Waveland Press.']);
  var f = function (x, d) { return String(K.round(x, d == null ? 2 : d)); };
  var b0 = K.kanban(480, 0.5, 0.2, 24), bL = K.kanban(480, 0.25, 0.2, 24), bC = K.kanban(480, 0.5, 0.2, 12), bX = K.kanban(480, 0.5, 0.2, 40);
  C.levels[3] = {
    title: JD.cfg.levelTitles[3], color: '#5FB37C',
    intro: 'The arithmetic behind a loop and a levelled line: the sizing formula and what moves it, signal and two-bin sizing, the heijunka pitch, how a levelled sequence multiplies changeovers, and the numbers that decide whether levelling is possible at all.',
    objectives: ['Size a kanban loop with K = D x L x (1 + alpha) / C and round correctly.', 'Predict what a change in lead time or container size does to cards and stock.', 'Size a signal kanban and a two-bin system.', 'Calculate a pitch and read a heijunka box.', 'Check whether a levelled sequence fits the changeover time available.'],
    lessons: [
      { id: '3.1', title: 'The sizing formula, derived', blocks: [
        p('The loop must cover the quantity consumed during replenishment, plus a margin for variability, expressed in containers.'),
        ol(['Demand during the lead time is D x L.', 'Add a safety factor alpha as a proportion: D x L x (1 + alpha).', 'Divide by the container quantity C to convert units into cards.', 'Round up, always, because a fraction of a card does not exist and rounding down starves the loop.']),
        formula('Number of cards', 'K = [D x L x (1 + alpha)] / C', ['<em>D:</em> demand per period.', '<em>L:</em> replenishment lead time in the same period.', '<em>alpha:</em> safety factor as a proportion.', '<em>C:</em> units in a container.'], 'Cards.'),
        h('Base case: a coupling supermarket feeding the threading line (illustrative)'),
        table(['Quantity', 'Value'], [['D, daily demand', '480 units'], ['L, replenishment lead time', '0.5 day'], ['alpha, safety factor', '0.20'], ['C, container quantity', '24 units'], ['Units in the loop', f(b0.units, 0)], ['K, cards', String(b0.cards)]]),
        worked('The base case, step by step', ['Units to cover = 480 x 0.5 x 1.2 = ' + f(b0.units, 0) + '.', 'K = ' + f(b0.units, 0) + ' / 24 = ' + f(b0.exact, 2) + ', which is a whole number: ' + b0.cards + ' cards.', 'Maximum WIP held = ' + b0.cards + ' x 24 = ' + f(b0.maxWip, 0) + ' units, which is ' + f(b0.days, 2) + ' days of demand.'], 'A loop of ' + b0.cards + ' cards of 24 units.'),
        widget('kanban'),
        note('The safety factor is a judgement. It is not derived from the formula. Test it against the actual variation in demand and lead time, in the simulator in Level 4 or on the floor.'),
        check('D = 300 per day, L = 1 day, alpha = 0.25, C = 50. How many cards?', '8 cards.', ['7.5 cards.', '6 cards.', '9 cards.'], '300 x 1 x 1.25 = 375; 375 / 50 = 7.5, rounded up to 8.'),
        check('Why round the number of cards up?', 'A fraction of a card does not exist and rounding down starves the loop.', ['Because it looks tidy.', 'To add a second safety factor.', 'Because the formula says so.'], 'Rounding down means the loop cannot cover the demand during replenishment.'),
        SRC,
        act(5)
      ] },
      { id: '3.2', title: 'What moves the loop: lead time, container size and the rounding trap', blocks: [
        p('Three changes to the base case show what the formula does and does not reward. Demand has not changed in any of them.'),
        table(['Change', 'Cards', 'Maximum WIP', 'Against base'], [['Base case', String(b0.cards), f(b0.maxWip, 0), '-'], ['Halve the lead time (SMED), L = 0.25 day', String(bL.cards), f(bL.maxWip, 0), f(K.pctImprove(b0.maxWip, bL.maxWip) * -1, 0) + '%'], ['Halve the container, C = 12', String(bC.cards), f(bC.maxWip, 0), '0%'], ['Larger container, C = 40', bX.cards + ' (from ' + f(bX.exact, 1) + ')', f(bX.maxWip, 0), '+' + f((bX.maxWip - b0.maxWip) / b0.maxWip * 100, 1) + '%']]),
        worked('Halving the lead time', ['K = 480 x 0.25 x 1.2 / 24 = ' + f(bL.units, 0) + ' / 24 = ' + bL.cards + ' cards.', 'Maximum WIP = ' + bL.cards + ' x 24 = ' + f(bL.maxWip, 0) + ' units, half the base case.'], 'The stock halves. Demand did not change and nothing was negotiated with the customer.'),
        worked('Halving the container', ['K = 480 x 0.5 x 1.2 / 12 = ' + f(bC.units, 0) + ' / 12 = ' + bC.cards + ' cards.', 'Maximum WIP = ' + bC.cards + ' x 12 = ' + f(bC.maxWip, 0) + ' units.'], 'The card count doubles and the stock is unchanged, but the loop now responds in half-size steps.'),
        worked('The trap: a larger container', ['K = 480 x 0.5 x 1.2 / 40 = ' + f(bX.units, 0) + ' / 40 = ' + f(bX.exact, 1) + ', rounded up to ' + bX.cards + ' cards.', 'Maximum WIP = ' + bX.cards + ' x 40 = ' + f(bX.maxWip, 0) + ' units, against ' + f(b0.maxWip, 0) + ' in the base case.'], 'Fewer cards and more stock. The "fewer crane trips" proposal needs the arithmetic run before it is agreed.'),
        widget('sizechange'),
        sim({ tool: 'studio', tab: 'sizer' }),
        check('Lead time is halved and nothing else changes. What happens to the stock in the loop?', 'It halves.', ['It doubles.', 'It does not change.', 'It falls by a quarter.'], 'Stock in the loop is proportional to the lead time.'),
        check('Container size goes from 24 to 40 units with demand and lead time unchanged. What is the stock held?', 'More: 8 cards of 40 = 320 against 288.', ['Less, because there are fewer cards.', 'The same.', 'It cannot be calculated.'], 'Rounding up 7.2 to 8 cards adds stock.'),
        SRC,
        act(6)
      ] },
      { id: '3.3', title: 'Signal kanban and two-bin sizing', blocks: [
        p('A signal kanban has two numbers. The reorder point is where the triangle sits. The batch is what the producer makes when the triangle arrives. They are set by different things.'),
        formula('Signal kanban', 'Reorder point = D x L x (1 + alpha)', ['<em>L:</em> the lead time from the triangle reaching the producer to a finished batch being available.', 'The batch size is set separately, by the changeover and the cost of running a batch.'], 'Units.'),
        worked('A slitting line (illustrative)', ['D = 480 units a day. L = 2 days to a finished batch. alpha = 0.20. Batch = 1,200 units.', 'Reorder point = 480 x 2 x 1.2 = 1,152 units.', 'Peak stock = 1,152 + 1,200 = 2,352 units, just after a batch arrives.'], 'The triangle goes in at 1,152 units, and a batch of 1,200 is authorised when the stack reaches it.'),
        widget('signal'),
        p('For two-bin systems each bin has to cover consumption while the other is replenished:'),
        formula('Two-bin', 'Bin = D x L x (1 + alpha), rounded up', ['<em>L:</em> the time for an empty bin to return full.'], 'Pieces.'),
        worked('Fasteners at a threading cell', ['D = 120 pieces a day. L = 2 days. alpha = 0.25.', 'Bin = 120 x 2 x 1.25 = 300 pieces.', 'Total held = 2 x 300 = 600 pieces.'], 'Two bins of 300.'),
        widget('twobin'),
        p('Now see the signals work. Pick the triangle or the two-bin, run it as designed, then break its rule and compare. The same tab shows five other signals.'),
        sim({ tool: 'studio', tab: 'signals' }),
        check('A signal kanban has D = 200 per day, L = 3 days, alpha = 0.2. Where does the triangle go?', '720 units.', ['600 units.', '200 units.', '1,200 units.'], '200 x 3 x 1.2 = 720.'),
        SRC
      ] },
      { id: '3.4', title: 'Pitch and the heijunka box', blocks: [
        p('Pitch is takt multiplied by the pack-out quantity: the interval at which one pack-out has to be completed.'),
        formula('Pitch', 'Pitch = takt time x pack-out quantity', ['<em>Takt:</em> net available time / demand.', '<em>Pack-out quantity:</em> the units in the standard container leaving the process.'], 'Minutes.'),
        worked('A threading line (illustrative)', ['Takt = 2.0 min. Pack-out quantity = 24 units.', 'Pitch = 2.0 x 24 = 48 min.', 'Pitches in a 430 min shift = 430 / 48 = 9.0.'], 'One card in the box for each 48 minutes.'),
        widget('pitch'),
        p('The pitch is the real gift of the heijunka box. It turns a shift-length feedback loop into a 48-minute one. A line that finds out at handover that it is behind has lost the shift. A line that finds out at the second pitch has six hours to recover.'),
        fig('sequence', 'The box is a physical schedule. A slot still full at the next pitch means the line is behind, visible to everyone without a report.', { names: ['A', 'B', 'C'], qty: [4, 2, 1], pitch: 48, start: 360 }),
        note('The box only works if someone checks it at every pitch and acts on a late slot. A box nobody looks at is a poster.'),
        check('Takt is 1.5 min and the pack-out is 20 units. What is the pitch?', '30 minutes.', ['1.5 minutes.', '20 minutes.', '13.3 minutes.'], '1.5 x 20 = 30.'),
        SRC,
        act(7)
      ] },
      { id: '3.5', title: 'Levelled sequences and why SMED comes first', blocks: [
        p('Levelling volume means producing roughly the same quantity every interval instead of chasing the order book. It is the easier half.'),
        p('Levelling mix means distributing the variants evenly within the interval. A line running A A A A B B C has batched the mix. Run as A B A C A B A, it has levelled it. The second produces a nearly flat demand signal upstream; the first produces a lumpy one.'),
        p('Mixed-model sequencing multiplies changeovers. That is not a side effect, it is the mechanism.'),
        table(['Sequence', 'Order', 'Changeovers'], [['Batched', 'A A A A B B C', String(K.changeovers(['A', 'A', 'A', 'A', 'B', 'B', 'C']))], ['Levelled', 'A B A C A B A', String(K.changeovers(['A', 'B', 'A', 'C', 'A', 'B', 'A']))]]),
        worked('The arithmetic of 430 available minutes (illustrative)', ['Levelled sequence: 6 changeovers. At 95 min each: 6 x 95 = 570 min, against 430 available. It does not fit, whatever else is true.', 'Cut the changeover to 12 min: 6 x 12 = 72 min, leaving 430 - 72 = 358 min for production.'], 'Now levelling is possible. The dependency is strict: reduce setup time, or do not level the mix.'),
        widget('cobudget'),
        sim({ tool: 'studio', tab: 'heijunka' }),
        note('Most plants that say they run heijunka are levelling volume only, and have not noticed the difference.'),
        check('A line has 430 available minutes. A levelled sequence needs 6 changeovers of 95 minutes. What is the position?', 'It cannot be run: 570 minutes of changeover is more than the time available.', ['It fits with 40 minutes spare.', 'It fits if everyone works faster.', 'It cannot be known.'], '6 x 95 = 570 > 430.'),
        check('The changeover is cut to 12 minutes. How much time do 6 changeovers take?', '72 minutes.', ['95 minutes.', '570 minutes.', '12 minutes.'], '6 x 12 = 72.'),
        SRC,
        act(8)
      ] },
      { id: '3.6', title: 'EPEI, FIFO lanes and days of cover', blocks: [
        p('Every part every interval (EPEI) is the shortest interval in which every part can be run once, given the changeover time and the share of the day you are willing to spend on changeovers.'),
        formula('EPEI', 'EPEI = parts x changeover time / (available time per day x changeover share)', ['<em>Changeover share:</em> the fraction of the day available for changeovers.'], 'Days.'),
        worked('Six parts (illustrative)', ['6 parts, 60 min changeover, 430 min a day, 20% of the day for changeovers.', 'EPEI = 6 x 60 / (430 x 0.20) = 360 / 86 = 4.19 days.'], 'Every part runs about every four days. A shorter interval needs shorter changeovers or fewer parts on the process.'),
        widget('epei'),
        p('A FIFO lane is sized to the time you want it to be able to feed the downstream if the upstream stops, not to the demand alone:'),
        widget('fifo'),
        p('Days of cover turns a stock into time, which is easier to compare with a lead time or an EPEI:'),
        widget('cover'),
        check('EPEI is 4 days and the supermarket cover for a part is 2 days. What happens?', 'The part will run out before it is made again.', ['Nothing.', 'Stock builds up.', 'The part is made twice.'], 'Cover has to be at least the EPEI plus the run time.'),
        SRC
      ] }
    ]
  };
  C.levels[4] = {
    title: JD.cfg.levelTitles[4], color: '#E5604D',
    intro: 'The simulator is where the arithmetic is tested. Size a loop, run the same variable demand through push and pull, take cards out one at a time, build a levelled sequence, and check whether it fits the changeovers. All results are illustrative.',
    objectives: ['Size a loop and test it against variable demand.', 'Compare push and pull on the same demand.', 'Remove cards one at a time and read the result.', 'Build a levelled sequence and check it against a changeover budget.', 'Save scenarios and export the results, and say what the model leaves out.'],
    lessons: [
      { id: '4.1', title: 'Tour and rules of the simulator', blocks: [
        p('The simulator keeps one set of numbers for the loop, one for the simulation and one for the heijunka plan, and shows them on five tabs. Everything is form-based. Change a number and the results change.'),
        table(['Tab', 'What it does'], [['Loop sizer', 'K = D x L x (1 + alpha) / C with three sensitivities'], ['Push against pull', 'The same variable demand through a push system and a kanban loop'], ['Tighten the loop', 'Pull loop run with one fewer card each time'], ['Heijunka and changeovers', 'Levelled sequence, box, and whether it fits the changeover time'], ['Scenarios and export', 'Save, load and download']]),
        h('The rules the simulator uses'),
        ul(['Demand is the average multiplied by 1 plus or minus the variability, from a fixed seeded series. Push and pull get the same series.', 'Push releases a fixed quantity every period whatever the stock.', 'A card is in use while its container is full in stock, being made or in transit. A container is started only when a card is free.', 'No breakdowns, quality losses or transport delays.']),
        note('Invalid inputs are rejected with a message. A figure on screen is an estimate, not a measurement of any plant.'),
        sim({ tool: 'studio', tab: 'pushpull' }),
        check('Why do push and pull get the same demand series?', 'So the only difference between them is the way production is triggered.', ['To save time.', 'Because demand does not vary.', 'It is a random choice.'], 'A fair comparison needs the same conditions.'),
        SRC
      ] },
      { id: '4.2', title: 'Size a loop and test it', blocks: [
        p('Start with the sizing formula and then test the card count against the variation you expect. The formula gives the average; the simulation shows what happens in a bad run of periods.'),
        ol(['On Loop sizer, enter the demand, lead time, safety factor and container quantity. Note the cards.', 'On Push against pull, press the button that sets the cards from the sizing rule, then change the variability.', 'Read the fill rate and the number of periods with a shortage.', 'Change the safety factor and size the loop again. How much more stock buys how much more fill rate?']),
        sim({ tool: 'studio', tab: 'sizer' }),
        worked('One run (illustrative)', ['D = 24 per period, L = 4 periods, C = 12, variability 40%, safety factor 20%.', 'K = 24 x 4 x 1.2 / 12 = 9.6, rounded up to 10 cards.', 'The run at 40% variability fills about 97% of demand with an average loop of about 103 units, against several hundred in the push system.'], 'A 20% safety factor does not cover a 40% swing in every period. The shortage periods are what the factor leaves uncovered.'),
        check('The simulated fill rate is 97% with 10 cards. What would you try to improve it?', 'Cut the lead time or the variation first, and add a card only if those are not possible.', ['Add many more cards.', 'Remove cards.', 'Switch to push.'], 'More cards cover the problem; a shorter lead time removes it.'),
        SRC
      ] },
      { id: '4.3', title: 'Push against pull', blocks: [
        p('Same demand, same customer, same variability. The only difference is whether the upstream needs a card. Watch the two stocks separate.'),
        ol(['Open Push against pull with the default numbers.', 'Raise the push release rate above 100%. Watch the push stock.', 'Set the release rate to 100%. Does the push stock stay steady?', 'Reduce the cards in the pull loop and watch the fill rate.']),
        sim({ tool: 'studio', tab: 'pushpull' }),
        p('Read the results together, because together they are the lesson. Inventory in a pull loop is driven by lead time and container size, not by demand. Demand sets the rate; those two set the stock.'),
        note('Push does well when the release rate is matched to demand and demand is steady. The model shows what happens when it is not. It does not show that pull is always better.'),
        act(9),
        check('Push is released at 125% of average demand. What happens to the stock?', 'It keeps rising, because more is made than the customer takes.', ['It stays level.', 'It falls.', 'It depends on the cards.'], 'There is nothing on the floor to stop it.'),
        SRC
      ] },
      { id: '4.4', title: 'Tighten the loop', blocks: [
        p('Rule six in the simulator. The tab runs the pull loop with one fewer card each time and shows the fill rate and the average stock.'),
        ol(['Start from the sized number of cards.', 'Look for the first card count at which the fill rate falls below 97%.', 'Change the demand variability or the lead time and see how that point moves.', 'Ask what would have to be true for the loop to run with fewer cards.']),
        sim({ tool: 'studio', tab: 'tighten' }),
        worked('Reading the table (illustrative)', ['10 cards: fill 97.3%. 9 cards: 94.9%. 8 cards: 88.7%.', 'The loop has no slack below 10 cards, with these numbers.', 'A shorter lead time would move that point down.'], 'The point where the fill rate falls is the next thing to fix, not a number to defend.'),
        act(10),
        check('The fill rate falls sharply as soon as one card is removed. What does that tell you?', 'The loop has no slack, and the cause (lead time, variation, a changeover) is the next thing to work on.', ['The card count is right.', 'Pull does not work.', 'Add several cards.'], 'The shortage points at the problem.'),
        SRC
      ] },
      { id: '4.5', title: 'Heijunka and the changeover budget', blocks: [
        p('Enter the products and the number of pitches each needs in the day. The tab builds the levelled sequence, draws the box and checks whether the changeovers fit.'),
        ol(['Open Heijunka and changeovers with the defaults: three products, 4, 2 and 1 pitches, a 95 minute changeover.', 'Read the budget. Does the levelled sequence fit in 430 minutes?', 'Reduce the changeover time until it does. What is the longest changeover that fits?', 'Compare the batched sequence. When does batching win?']),
        sim({ tool: 'studio', tab: 'heijunka' }),
        worked('The default numbers', ['Pitch = 1 x 24 = 24 min, 7 pitches, 168 min of production.', 'Levelled A B A C A B A: 6 changeovers. At 95 min that is 570 min. 570 + 168 = 738 min against 430. It does not fit.', 'Longest changeover that fits = (430 - 168) / 6 = 43.7 min.'], 'The changeover has to fall below about 44 minutes before this plan can run.'),
        note('The sequence rule is one reasonable choice. Other levelled sequences exist, and a real sequence also depends on setup families and the order that suits the changeovers.'),
        act(11),
        check('Why can the batched sequence fit where the levelled one does not?', 'It has fewer changeovers.', ['It has more products.', 'It is faster.', 'It is always better.'], 'Batching is cheap in changeovers and expensive in stock and lumpiness.'),
        SRC
      ] },
      { id: '4.6', title: 'Scenarios, export and what the model leaves out', blocks: [
        p('Save the numbers as a scenario to come back to them or compare them, and download the tables.'),
        ul(['Scenarios are kept in this browser only. Clearing the site data removes them.', 'CSV files open in spreadsheet programs. SVG files hold the charts. For a paper copy use the browser\'s Print and Save as PDF.']),
        sim({ tool: 'studio', tab: 'scen' }),
        h('What the simulator leaves out'),
        ul(['Breakdowns, quality losses and rework.', 'Transport and queueing between the supermarket and the process.', 'Demand patterns other than a random swing around a steady average.', 'Different products with different lead times in the same loop.', 'People: the discipline to follow the rules is not in the model.']),
        note('The stock figures are not savings. Stock falls only turn into money when the stock is not replaced, the space is used or the cost goes away.'),
        check('What can the simulator tell you about a real plant?', 'How the method behaves under stated assumptions. Real figures need real data.', ['The exact stock you will hold.', 'The money you will save.', 'Nothing.'], 'It is a way to test thinking, not a forecast.'),
        SRC
      ] }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
