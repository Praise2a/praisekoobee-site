/* Training content part 1: Level 1 and Level 2. Content only: no logic. */
(function (g) {
  var JD = g.JD = g.JD || {}, B = JD.b, C = JD.content;
  var p = B.p, h = B.h, ul = B.ul, ol = B.ol, note = B.note, table = B.table, check = B.check, fig = B.fig, box = B.box, act = B.act, widget = B.widget, worked = B.worked;
  function formula(name, expr, vars, units) { return box(name, [`<strong>${expr}</strong>`].concat(vars).concat(units ? [`<em>Units:</em> ${units}`] : [])); }
  JD.formula = formula;
  JD.SRC = `Lists of wastes differ between books and companies. This chapter uses eight: overproduction, waiting, transportation, over-processing, inventory, motion, defects and unused talent. If your site uses seven, or a different name for one of them, keep the logic and change the label. The numbers in the examples are illustrative.`;

  C.levels[1] = {
    title: JD.cfg.levelTitles[1], color: '#D9A441',
    intro: `The three Ms, the eight wastes, why overproduction is the one to chase first, and how to tell waste from a problem of load or evenness.`,
    objectives: [`Tell muda, mura and muri apart and say how they feed each other.`, `Name the eight wastes with a sign you could see on a shop floor.`, `Explain why overproduction tends to create the other wastes.`, `Separate transportation from motion.`, `Use the river and rocks picture to decide how fast to lower WIP.`, `Plan a waste walk that records what you saw, not what you assumed.`],
    lessons: [
      { id: '1.1', title: 'The three Ms: muda, mura and muri', blocks: [
        p(`Most people learn the word muda and stop there. In practice the other two words matter more, because they explain why the waste is there in the first place.`),
        table([`Word`, `Plain meaning`, `What you see`], [[`Muda`, `Waste: activity that uses resources and adds nothing the customer would pay for`, `Waiting, rework, extra handling, piles of material`], [`Mura`, `Unevenness: the load swings between too much and too little`, `A flood of work on Tuesday and idle hands on Thursday`], [`Muri`, `Overburden: asking a person or machine for more than it can do without strain`, `Rushing, shortcuts, overtime, skipped checks, equipment run past its limits`]]),
        p(`The chain I find most useful on a gemba walk runs in one direction. <strong>Mura leads to muri, and muri leads to muda.</strong> A schedule that swings creates peaks. At the peak people are overburdened, so they rush and skip steps. Rushing makes defects, rework and breakdowns, which are muda. At the trough the same people wait, which is also muda. Cutting the waste without touching the unevenness behind it usually lets it grow back.`),
        check(`A line is idle on Thursday and overloaded on Tuesday although the weekly total is within capacity. This is mainly:`, `Mura, unevenness in the load, which will cause muri at the peak and muda at the trough.`, [`Muda only.`, `Muri only.`, `Not a problem, because the weekly total fits.`], `The average hides the swing. Peaks and troughs both cost money.`)
      ] },
      { id: '1.2', title: 'Overproduction: the waste that creates the others', blocks: [
        p(`Overproduction means making more than the next step needs, or making it before the next step needs it. It is often called the worst waste, and the reason is practical rather than a slogan. Once you make something early, you have to store it, move it, count it, protect it from damage, and sometimes fix it when the design changes. Most of the other wastes get started by that one decision.`),
        table([`What overproduction causes`, `Waste it becomes`], [[`Material piles up between steps`, `Inventory`], [`Someone has to move the pile`, `Transportation`], [`Operators search for, sort and restack the pile`, `Motion`], [`Defects stay hidden in the pile until the next step finds them`, `Defects and rework`], [`Downstream waits for the right item while the wrong one sits in stock`, `Waiting`]]),
        p(`The usual cause is not stupidity. It is a measure. A cutoff line paid on tonnage, a machine measured on utilization, or a changeover so long that nobody wants to do it twice. People respond reasonably to what they are measured on. Level 3 comes back to this.`),
        widget(`growth`),
        p(`The calculator above shows the arithmetic of a pile. A process that makes 60 an hour for a customer that takes 42 adds 18 an hour to the bay. Over a shift that is a pile of 144, and every item added makes the lead time for those behind it longer by one pull interval.`)
      ] },
      { id: '1.3', title: 'The eight wastes and what each looks like', blocks: [
        p(`The list below is the one used in this chapter. Some companies use seven and fold unused talent into the others. Do not argue about the number on the floor. Argue about what you can see.`),
        fig(`wastesMap`, `The eight wastes. Overproduction is marked because it tends to start the rest.`),
        table([`Waste`, `A sign you can see`, `A typical root cause`, `Where to look`, `A first countermeasure`], [
          [`Overproduction`, `Stock ahead of need; machines running while the next step is idle`, `Output measured per machine; long changeovers`, `Between the last step and the next`, `Release against a signal, not a forecast`],
          [`Waiting`, `People or machines idle while work waits elsewhere`, `Unbalanced steps; shared resources such as a crane; late material`, `At the constraint and in front of shared equipment`, `Level the load; give the constraint first call on shared resources`],
          [`Transportation`, `Material moved between buildings, bays or racks without being changed`, `Layout grown by addition; large transfer batches`, `Aisles, racks and buffer areas`, `Move the process, not the product; shorten the route`],
          [`Over-processing`, `A finish or tolerance nobody downstream uses`, `Unclear customer requirement; habit`, `Finishing and inspection steps`, `Write the requirement down and ask the user of the part`],
          [`Inventory`, `Material waiting between steps, aging and taking floor`, `Batching; release without a cap; fear of shortage`, `Between every pair of steps`, `Cap the WIP between steps and lower it in stages`],
          [`Motion`, `Walking, reaching, searching, bending`, `Tools and parts not at the point of use`, `At the workstation`, `Arrange by the order of work; 5S the workplace`],
          [`Defects`, `Rework, scrap, re-inspection`, `Process variation; late detection`, `Where the defect is found, then where it was made`, `Stop and fix at the source; shorten the gap to detection`],
          [`Unused talent`, `Operators who know the problem and were never asked`, `Decisions taken far from the work`, `Meetings where operators are not present`, `Ask the person doing the job, and act on the answer`]]),
        p(`Notice the column called root cause. Every row has one. A countermeasure that does not address it is a clean-up.`),
        act(1)
      ] },
      { id: '1.4', title: 'Transportation and motion are not the same thing', blocks: [
        p(`These two get mixed up constantly. The test is simple: <strong>who or what is moving?</strong>`),
        ul([`<strong>Transportation</strong> is the product moving: a crane lifting a bundle, a forklift taking a rack to the next bay.`, `<strong>Motion</strong> is the person moving: the operator walking to the crib, reaching across a bench, searching for a gauge.`]),
        p(`The distinction matters because the fixes are different. Transportation is cut by layout, route and batch size. Motion is cut by the arrangement of the workstation. If you call crane double handling a motion problem you will send the team to rearrange tools when the real fix is the yard layout.`),
        widget(`walk`),
        fig(`spaghetti`, `A finishing cell before and after a layout change (illustrative): 212 m down to 48 m per cycle. At 67 cycles a day over three shifts that removes about 11 km of walking a day.`, { before: 212, after: 48 }),
        note(`Measure the walk yourself, with a pencil and a wheel or a counted pace, standing at the station through a few cycles. A layout drawing gives you the distance someone designed. A spaghetti diagram gives you the distance they walk.`),
        check(`An operator walks 40 m per cycle to fetch a gauge from a cabinet. The waste is:`, `Motion, because the person is moving.`, [`Transportation, because the gauge moves.`, `Inventory.`, `Not a waste, since the gauge is needed.`], `The gauge is a tool, not the product. The operator is the one moving.`)
      ] },
      { id: '1.5', title: 'River and rocks: why you lower WIP in steps', blocks: [
        p(`Inventory hides problems. The common picture is a river with rocks under the surface. The water is WIP. The rocks are the problems that WIP covers: breakdowns, rework, late material, long changeovers, a bad layout, a method nobody wrote down. As the water drops, the rocks come out and the boat hits them.`),
        fig(`river`, `Lower the water and the rocks show. That is the point, and also the risk. Drawn here at 70% of today's WIP.`, { level: 70 }),
        p(`Two practical rules follow.`),
        ol([`<strong>Lower WIP in steps of ten to fifteen percent</strong>, not by decree. After each step, fix whatever shows. The simulator in Level 4 shows what happens when you cut too far.`, `<strong>Never cut the buffer in front of the constraint first.</strong> The constraint sets the output. If it runs out of work, the whole system loses output, and no queue elsewhere makes up for it.`]),
        p(`The ten to fifteen percent figure is a working rule, not a law. A stable stream with fast detection can go further per step; an unstable one needs smaller steps. Use your own data after each step.`),
        check(`You cut WIP by 60% in one go and output drops. The likeliest cause is:`, `The constraint was starved because the buffer fell below what the problems upstream need.`, [`Lower WIP always lowers output.`, `Inspection got faster.`, `Lead time rose.`], `Lowering WIP removes queue, not capacity, but only while the constraint never runs dry.`)
      ] },
      { id: '1.6', title: 'Seeing waste at the gemba', blocks: [
        p(`A waste walk is a way of seeing. It is not an audit and it is not a hunt for people to blame. Walk the flow of one product from the point of release to the point of shipment, and write down what you see, in the order you see it.`),
        ol([`<strong>Pick the product and the question.</strong> For example: why does a joint take about a day to get through finishing?`, `<strong>Walk against the flow</strong> starting from the customer end, so you see what the customer is waiting for.`, `<strong>Count, do not guess.</strong> Count the items in each queue and write the count. Estimates are for a briefing, not for the notebook.`, `<strong>Time one item through</strong> with a tag or a stopwatch, from entry to exit.`, `<strong>Ask the operator</strong> what stops the work, and write down the answer in their words.`, `<strong>Classify afterwards.</strong> Put the waste label on each observation back at the desk.`]),
        p(`Classifying afterwards matters. If you label on the floor you will start to look for labels and miss what is not on the list.`),
        widget(`va`),
        note(`A value-added ratio of a few percent is common in an unmanaged flow. That does not mean people are lazy. It means the item spends nearly all its life waiting. The cure is in the flow, not in working faster.`),
        act(3)
      ] }
    ]
  };

  C.levels[2] = {
    title: JD.cfg.levelTitles[2], color: '#5FB37C',
    intro: `The arithmetic behind flow: Little's Law, WIP caps, the cost of the WIP you carry, load against takt, batching, unevenness, and the crane as a shared resource.`,
    objectives: [`Use Little's Law correctly, including when it does not apply.`, `Compute the lead time effect of a WIP cap.`, `Work out the WIP that delivers a target lead time.`, `Convert removed WIP into capital, carrying cost and floor space, and say which of these is real money.`, `Calculate takt, load and overburden.`, `Size the delay from a transfer batch and the growth of an overproduced pile.`, `Read unevenness in a demand series and the load on a shared crane.`],
    lessons: [
      { id: '2.1', title: "Little's Law", blocks: [
        p(`In a stable flow, the average number of items in a section equals the rate at which they leave it times the average time each one spends there. That is Little's Law. Rearranged for the thing you usually want:`),
        formula(`Lead time from WIP`, `Lead time = WIP / throughput`, [`WIP: items between the entry and the exit of the section, on average.`, `Throughput: items leaving per hour (or per day) on average.`], `WIP in items, throughput in items per hour, lead time in hours`),
        worked(`Finishing bay`, [`WIP in the bay: 630 joints.`, `Throughput of the inspection stage: 42 joints an hour.`, `Lead time = 630 / 42 = 15.0 hours.`], `15.0 h through the bay`),
        widget(`little`),
        p(`Three conditions matter. The WIP and the throughput must be for the same section. They must be averages over the same period. And the flow must be roughly steady: if the bay is filling, the joints now entering will wait longer than the average, and if it is draining they will wait less. Little's Law says nothing about how the delay is spread; it just ties the three averages together.`),
        check(`The bay holds 480 joints and inspection passes 40 an hour. The lead time through the bay is about:`, `12 hours.`, [`19.2 hours.`, `0.083 hours.`, `480 hours.`], `480 / 40 = 12.0.`)
      ] },
      { id: '2.2', title: 'What a WIP cap does to lead time', blocks: [
        p(`Output of a section is set by its constraint. If the inspection stage can pass 42 joints an hour, a bay with 630 joints and a bay with 210 joints both deliver 42 an hour as long as inspection never waits. The only difference is how long each joint stays.`),
        worked(`Cap the bay at 210`, [`Before: 630 / 42 = 15.0 h.`, `After a cap of 210: 210 / 42 = 5.0 h.`, `Lead time falls by 10.0 h, a cut of two thirds, with no change in output.`], `15.0 h down to 5.0 h`),
        widget(`cap`),
        p(`That is the whole case for a WIP cap in one line: queue removed, capacity untouched. The condition is in the last sentence of the calculator note. If the bay becomes so small that the inspection stage runs out of work, output drops. Level 4 lets you find that point.`),
        check(`Throughput stays at 42 an hour and WIP is cut from 630 to 420. The lead time falls by:`, `5 hours (from 15 to 10).`, [`5 minutes.`, `1 hour.`, `It does not change.`], `210 fewer joints at 42 an hour is 5 hours less waiting for each joint.`)
      ] },
      { id: '2.3', title: 'WIP needed for a target lead time', blocks: [
        p(`You can run the same relation the other way. If the target is 6 hours and throughput is 42 an hour, the section can hold 6 x 42 = 252 joints.`),
        worked(`Target of six hours`, [`WIP allowed = 6.0 h x 42 joints/h = 252 joints.`, `WIP now is 630, so 630 - 252 = 378 joints have to go.`, `That is 60% of today's WIP.`], `Remove 378 joints (60%)`),
        widget(`target`),
        p(`The number tells you where you are heading. It does not tell you how quickly to go. Sixty percent in one move would be reckless in most plants. Use steps, as in lesson 1.5, and re-check the starvation figure of the constraint after each step.`)
      ] },
      { id: '2.4', title: 'Value-added ratio', blocks: [
        p(`The value-added ratio compares the time the item is actually being worked on in a way the customer would pay for with the total time it spends in the system.`),
        formula(`Value-added ratio`, `VA ratio = value-adding time / lead time x 100`, [`Value-adding time: only the work that changes the item the way the customer wants.`], `percent`),
        worked(`A joint through finishing`, [`Value-adding time: 38 minutes of actual cutting, threading and gauging.`, `Lead time: 900 minutes (15 hours).`, `Ratio = 38 / 900 = 4.2%.`], `4.2%. 862 minutes are not value-adding.`),
        p(`What counts as value-adding is a judgement. Inspection that finds defects is necessary under the current process but the customer does not pay for it. Be consistent in your own site and write down the rule.`)
      ] },
      { id: '2.5', title: 'What the removed WIP is worth', blocks: [
        p(`When the WIP falls, three things are released: the capital tied up in it, the cost of carrying that capital and its storage, and the floor it stood on. They are not the same kind of number, and mixing them is where credibility gets lost.`),
        worked(`Removing 420 joints`, [`Capital released: 420 x $680 = $285,600.`, `Carrying cost avoided at an assumed 22% a year: $285,600 x 0.22 = $62,832 a year.`, `Racks freed: 420 / 24 = 17.5 racks.`, `Floor released: 17.5 x 11.2 m² = 196 m².`], `$285,600 once; $62,832 a year; 196 m²`),
        widget(`money`),
        ul([`<strong>Capital released</strong> is cash that is no longer sitting in material. It is a one-time effect on the balance sheet. It is not a saving on the profit and loss statement.`, `<strong>Carrying cost</strong> depends on a rate. The 22% here is an assumption. Let finance set it, write down what it includes (interest, insurance, handling, shrink), and redo the sum in front of them.`, `<strong>Floor space</strong> is money only if something is waiting to use it or you can stop paying for it. Otherwise report it as space, not dollars.`]),
        act(8),
        check(`Which of these is a one-time effect and not an annual saving?`, `Capital released by lower WIP.`, [`Carrying cost avoided.`, `Insurance on the stock.`, `Rent on the freed floor.`], `Cash released once; the carrying cost recurs every year the WIP stays out.`)
      ] },
      { id: '2.6', title: 'Takt, load and overburden', blocks: [
        p(`Takt time is the pace the customer sets, and it is calculated from demand, not timed with a watch.`),
        formula(`Takt time`, `Takt = available time / demand in that time`, [`Available time: the minutes the step can work, after breaks and planned stops.`], `seconds per unit`),
        worked(`Takt and load`, [`Available time 460 min; demand 250 units; takt = 460 x 60 / 250 = 110.4 s.`, `Standard work content of the operation: 118 s.`, `Load = 118 / 110.4 = 106.9%.`], `The work does not fit in takt: overburden (muri)`),
        widget(`load`),
        p(`Over 100% means the operator cannot keep pace without overtime, shortcuts or help. A day average under 100% can still hide peaks above it, which is why the unevenness calculator is in lesson 2.8.`)
      ] },
      { id: '2.7', title: 'Batches and the growing pile', blocks: [
        p(`Two more calculations come up on almost every walk.`),
        h(`The delay of a transfer batch`),
        p(`If joints move in batches of k, the first one waits for the other k - 1 to be made. At a rate of r per hour the average wait while the batch forms is (k - 1) / (2r) hours, and the first joint waits (k - 1) / r.`),
        worked(`A batch of 24 at 42 an hour`, [`Average wait = (24 - 1) / (2 x 42) = 0.27 h, about 16 minutes.`, `The first joint in the batch waits 23 / 42 = 0.55 h, about 33 minutes.`], `About 16 minutes of average delay per batch`),
        widget(`batch`),
        h(`The pile from running faster than the pull`),
        p(`If upstream makes 60 an hour and the next step uses 42, the pile grows by 18 an hour. This is the overproduction calculator from lesson 1.2. A shift of 8 hours adds 144 joints, which at 24 per rack is 6 more racks.`),
        check(`Doubling the transfer batch from 12 to 24 at the same rate does what to the average wait while it forms?`, `It roughly doubles it (the formula grows with k - 1).`, [`Halves it.`, `Nothing.`, `Removes it.`], `(k - 1) / (2r): 11 against 23 is a little more than double.`)
      ] },
      { id: '2.8', title: 'Unevenness and the shared crane', blocks: [
        p(`Averages hide mura. A series of daily demands of 120, 80, 95, 210, 240, 60 and 130 averages about 134, well under a daily capacity of 160, and still puts 150% of capacity on the worst day.`),
        widget(`mura`),
        p(`The coefficient of variation (standard deviation over the mean) is one way to put a number on it. It says how wide the swings are relative to the average. There is no single threshold, but when the peak sits well above capacity, you are producing muri on the peak days and waiting on the low days.`),
        h(`A shared crane is a constraint in disguise`),
        p(`A crane that serves three bays is rarely counted as a machine, and it is rarely measured. Count the moves per shift and the minutes each one takes. When the utilisation climbs past about 85%, jobs start to queue for the crane because they arrive unevenly. That is a rule of thumb, not a standard; test it on your own crane with a count of moves and waiting times.`),
        widget(`crane`),
        act(2)
      ] }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
