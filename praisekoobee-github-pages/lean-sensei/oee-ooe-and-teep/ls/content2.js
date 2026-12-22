/* Training content part 2: Level 3 and Level 4. Content only: no logic. */
(function (g) {
  var JD = g.JD = g.JD || {}, B = JD.b, C = JD.content, formula = JD.formula;
  var p = B.p, h = B.h, ul = B.ul, ol = B.ol, note = B.note, table = B.table, check = B.check, fig = B.fig, box = B.box, act = B.act, widget = B.widget, worked = B.worked, sim = B.sim;

  C.levels[3] = {
    title: JD.cfg.levelTitles[3], color: '#5FB37C',
    intro: `How to capture loss data, rank it by hours, spot gaming, choose the right metric for the right audience and avoid measuring the wrong asset.`,
    objectives: [`Design a loss-reason capture that places each hour once.`, `Find and size minor stops and speed loss.`, `Rank losses by hours rather than by count or by cost guesses.`, `Recognise reclassification and use the three-metric gap to expose it.`, `Match a metric to its audience and decision.`, `Decide where OEE matters most in a flow.`],
    lessons: [
      { id: '3.1', title: 'Capturing loss data so every hour lands once', blocks: [
        p(`A loss tree that is arguable will be argued. Before you collect anything, agree three things in writing: the clock levels, the loss reasons under each, and who may change a reason code afterwards.`),
        ul([`<strong>One level per code.</strong> Every reason code is attached to exactly one level of the waterfall. A code that can sit at two levels will drift to the more flattering one.`, `<strong>Start and end times, not durations.</strong> A stop recorded as a duration cannot be checked against the clock. Start and end can be summed and compared with the shift.`, `<strong>Reconcile every shift.</strong> The levels must add up to the calendar hours of the shift. If they do not, the missing time is the first loss to chase.`, `<strong>Reason codes in the operator's words.</strong> A code list written by the maintenance office is rarely used the same way twice.`, `<strong>Audit changes.</strong> Who reclassified a stop and why, with a date.`]),
        note(`The discipline of placing every lost hour at exactly one level is most of the work of a credible measurement system, and most plants fail it before they have calculated anything.`),
        check(`Why record start and end times instead of only a duration?`, `Because they can be reconciled against the clock and summed without overlap.`, [`Because durations are always wrong.`, `Because OEE needs timestamps by definition.`, `Because it is quicker to type.`], `Overlaps and gaps only show up when you can lay the stops against the shift.`)
      ] },
      { id: '3.2', title: 'Minor stops and speed loss', blocks: [
        p(`Minor stops are short interruptions, conventionally under five to ten minutes, that the operator clears without calling maintenance. Individually too small to log, together they are often the largest hidden loss. Speed loss is the same kind of problem: nobody writes down that the asset ran at 93 percent of design all week.`),
        h(`Finding them`),
        ul([`Stand at the asset with a watch for an hour and count. The first time, the number is usually a surprise.`, `Compare actual output against ideal output for each hour. A flat shortfall is speed loss. Spikes are stops.`, `Ask the operators what they do every shift that never goes in a log.`, `Use the controller's cycle data if it exists, but check its definition of a stop.`]),
        h(`Sizing them`),
        p(`The simulator in Level 4 uses a minor stop rate per running hour. Two stops an hour at an average of two and a half minutes remove about eight percent of running time, which is eight points of performance. That is more than most plants find in the breakdown log.`),
        fig(`pareto`, `Hours lost to the six big losses in the Example 1 week, ranked. The split of the 12.0 h performance loss into speed and minor stops is assumed for teaching. Planned time is not on this chart because it is not one of the six losses.`, { items: [['Breakdowns', 12.0], ['Reduced speed', 8.9], ['Minor stops', 3.1], ['Reduced yield', 2.2], ['Process defects', 2.1], ['Setup and adjustment', 2.0]], title: 'Six big losses, hours (illustrative split)', caption: 'Hours lost, Example 1 week' }),
        widget(`loss`),
        check(`Minor stops of 90 seconds, forty times a shift, are recorded nowhere. Which factor loses?`, `Performance, because the asset is counted as running.`, [`Availability.`, `Quality.`, `None.`], `They sit inside operating time, so they depress performance.`)
      ] },
      { id: '3.3', title: 'The ideal rate and what happens when it is wrong', blocks: [
        p(`Performance and fully productive time both depend on the ideal rate. Three choices are common, and they give three different OEEs for the same week.`),
        table([`Ideal rate`, `Effect`, `Risk`], [[`Nameplate or design rate`, `Lowest OEE, largest improvement headroom.`, `May be unattainable for the current product or equipment age.`], [`Demonstrated best rate`, `Moderate OEE. Based on what the asset has done.`, `Rewards a lucky week. Needs a rule for when it is reset.`], [`Last period's average`, `Highest OEE and always close to 100% on performance.`, `Hides all chronic loss. The metric cannot find improvement.`]]),
        p(`Pick one, write it down, and change it only with a documented reason. If the ideal rate changes, restate the history. Otherwise a rise in OEE may only be a lower bar.`),
        check(`Using last period's average rate as the ideal rate makes OEE:`, `Look better and hide chronic losses.`, [`More accurate.`, `Lower.`, `Independent of speed.`], `Performance becomes close to 100% by construction, so speed loss is never seen.`)
      ] },
      { id: '3.4', title: 'Quality loss and the first-pass rule at work', blocks: [
        p(`Quality loss in the OEE sense includes anything that needed another operation: scrap, rework, downgrade and also yield loss at startup and at ends of a run.`),
        worked(`Counting the week's quality loss`, [`Tonnes cast 18,870.`, `Head and tail crop 410 t.`, `Scarfed or downgraded 395 t. All of it was sold afterwards.`, `Quality loss = 805 t = 805 / 185 = 4.35 h of ideal output.`, `Quality = (18,870 - 805) / 18,870 = 95.7%.`], `Quality loss is 4.4 h, even though every tonne of the 395 t was sold`),
        p(`Two things to keep apart. The metric counts what the asset did first pass. The P&L counts what the product sold for. The salvage margin belongs in the second, not the first.`),
        check(`The melt shop manager says the 395 t was sold, so it should count as good. The right reply is:`, `The asset spent hours making product that needed another operation; the sale belongs in the P&L, not in the asset's OEE.`, [`He is right and it should be good.`, `Count half of it.`, `Ignore the downgrade.`], `Crediting salvage hides the largest improvement opportunity from the metric.`)
      ] },
      { id: '3.5', title: 'Ranking losses by hours', blocks: [
        p(`Rank by hours of ideal production lost, not by how often something happens and not by a guessed cost. Hours convert any loss into the same unit and tie straight back to the waterfall.`),
        worked(`Ranking the caster week`, [`Availability loss in Example 1 is 14.0 h: ladle crane delays 7.5 h and breakout and equipment failure 4.5 h make 12.0 h of breakdowns, and unplanned setup adjustment is 2.0 h.`, `Performance loss is 114.0 - 102.0 = 12.0 h. Suppose a watch study at the asset splits it into 8.9 h of reduced speed and 3.1 h of minor stops. The split is assumed here for teaching.`, `Quality loss is 805 t / 185 t/h = 4.4 h: process defects (scarfed and downgraded) 395 t = 2.1 h, and reduced yield (crop) 410 t = 2.2 h.`, `Total of the six losses = 14.0 + 12.0 + 4.4 = 30.4 h.`, `Ranked: breakdowns 12.0 h, reduced speed 8.9 h, minor stops 3.1 h, reduced yield 2.2 h, process defects 2.1 h, setup 2.0 h.`], `Breakdowns lead, but reduced speed and minor stops together (12.0 h) are as large, and nobody was logging them`),
        note(`The two largest blocks of time on a typical caster week are scheduling decisions, not operating failures. They sit outside the six losses. Rank them separately and take them to the people who own them.`),
        act(4),
        check(`Which loss should you attack first?`, `The largest in hours that someone on the team can influence.`, [`The most frequent.`, `The one the loudest person raises.`, `The newest.`], `Hours is the common currency. Influence decides whether you can act.`)
      ] },
      { id: '3.6', title: 'Gaming and the three-metric gap', blocks: [
        p(`OEE can be inflated by moving unplanned downtime into planned downtime. A breakdown reclassified as planned maintenance leaves the OEE denominator entirely and the number rises. It does not touch OOE and it does not touch TEEP, because the hour is still inside both of those denominators.`),
        worked(`The gaming test on the caster week`, [`Fully productive time stays at 97.6 h.`, `Move 6 h of unplanned downtime into planned time. Planned production time falls from 128.0 h to 122.0 h.`, `OEE before = 97.6 / 128.0 = 76.3%. OEE after = 97.6 / 122.0 = 80.0%.`, `OOE = 97.6 / 144.0 = 67.8% in both cases. TEEP = 97.6 / 168.0 = 58.1% in both cases.`], `OEE rises 3.7 points; OOE and TEEP do not move`),
        p(`A plant whose OEE climbs four points while OOE and TEEP stay flat has not improved. It has reclassified. The gap between the metrics is a diagnostic, and watching the gap is more informative than watching any one of the numbers.`),
        widget(`gaming`),
        check(`OEE rises 4 points; OOE and TEEP are flat. Most likely:`, `Time was reclassified out of the OEE denominator.`, [`Quality improved.`, `Everything improved.`, `OEE is unreliable by nature.`], `If fully productive time did not change, the hours did not become productive.`),
        act(5)
      ] },
      { id: '3.7', title: 'Which metric for whom', blocks: [
        table([`Metric`, `Best audience`, `What it holds them to`, `What it hides`], [[`OEE`, `Maintenance and shop-floor execution`, `Only the time they were given.`, `Planned time and scheduling.`], [`OOE`, `Operations and shift scheduling`, `How planned activity consumes shift capacity. Makes sequence length and changeover duration visible as capacity decisions.`, `Unscheduled closure.`], [`TEEP`, `Capital planning, sales and executives`, `The whole clock. The number to put in front of anyone proposing capital for capacity.`, `Nothing about who can act on it.`]]),
        p(`Report all three. The gap between OEE and TEEP tells you how much of the asset's life is consumed by schedule and demand decisions, which no operating improvement will touch.`),
        act(6),
        check(`Who should receive TEEP before a capital request is approved?`, `The people deciding the capital.`, [`Only the operators.`, `Only maintenance.`, `Nobody, since OEE is enough.`], `TEEP frequently shows the plant already owns the capacity being asked for.`)
      ] },
      { id: '3.8', title: 'Where OEE matters most in a flow', blocks: [
        p(`An hour lost at the constraint is lost for the whole system. An hour lost at a machine with spare capacity is not. Measure OEE everywhere, but spend improvement effort where an hour of fully productive time changes system output.`),
        ul([`<strong>At the constraint:</strong> every point of OEE is a point of system output.`, `<strong>Upstream of the constraint:</strong> protect the constraint from starvation, but do not chase high OEE for its own sake.`, `<strong>Downstream:</strong> stability matters more than speed. A downstream machine that cannot keep up with the constraint becomes the new constraint.`, `<strong>Combined:</strong> aggregate with time weights, and also show the constraint's OEE on its own.`]),
        widget(`aggregate`, { rows: `78:120, 64:120, 90:120` }),
        check(`A non-bottleneck machine improves from 60% to 80% OEE. System output:`, `Does not change unless that machine was starving or blocking the constraint.`, [`Rises by a third.`, `Rises by 20 points.`, `Falls.`], `System output is set by the constraint.`)
      ] }
    ]
  };

  C.levels[4] = {
    title: JD.cfg.levelTitles[4], color: '#A58BD6',
    intro: `Run a simulated week, read it, change the losses and the schedule, and see which metrics respond. This level is practice, not theory.`,
    objectives: [`Run the simulator to the end and read the waterfall.`, `Check that A x P x Q equals the time form on a simulated week.`, `Apply levers and compare run A with run B on the same seed.`, `Reproduce the gaming effect with the reclassification control.`, `Say what the simulator cannot show.`],
    lessons: [
      { id: '4.1', title: 'Using the week simulator', blocks: [
        p(`The simulator runs one week minute by minute. Every minute belongs to exactly one bucket: unscheduled closure, planned stop, breakdown, unplanned adjustment, running with minor stops, or running at speed. Output comes from the running minutes. Quality loss comes from startup scrap after restarts and a steady defect rate.`),
        ul([`Pick a scenario: slab caster, packaging line, stamping press or machining cell. Each starts with its own illustrative numbers.`, `Change any input. Blank or impossible values give a message instead of a result.`, `Start runs the week. Run to end gives the result at once. Reset clears it.`, `Save this run keeps a result so you can compare it with later runs.`, `Compare runs A and B with the levers you tick. Both use the same seed, so the random events line up.`]),
        sim({ id: 'main' }),
        check(`Why does the simulator use a seed?`, `So the same settings give the same random events and you can compare runs fairly.`, [`To make results look random.`, `To speed up the run.`, `To hide the assumptions.`], `A fixed seed isolates the effect of the change you made.`)
      ] },
      { id: '4.2', title: 'Reading the waterfall and the check line', blocks: [
        p(`After a run you see one bar for the week, three brackets for OEE, OOE and TEEP, a table of hours by bucket and a check line. The check line shows A x P x Q beside fully productive time over planned production time. They should always agree. If you ever see a difference in the simulator, report it as a fault; it is an identity.`),
        ul([`Read the bar from the right: closure, planned stops, availability loss, performance loss, quality loss, fully productive time.`, `The ranking table lists every bucket with its six-loss number or says it is not a Nakajima loss. Planned stops and closure are not losses in that classification, even though they are the largest hours.`, `Look at the gap between OEE and TEEP before you look at either number.`]),
        act(7),
        check(`In the ranking table, planned stops are labelled "not a Nakajima loss" because:`, `They sit outside the six-loss classification, which covers only losses inside planned time.`, [`They do not use any hours.`, `They are always small.`, `They are quality losses.`], `Planned stops and closure are scheduling, not operating losses.`)
      ] },
      { id: '4.3', title: 'Experiments with levers', blocks: [
        p(`Tick levers for run B and press Compare. Try each one alone first. The pattern to look for is how much of each gain shows up in OEE and how much in OOE and TEEP.`),
        table([`Lever`, `What it does`, `Where the gain appears`], [[`Halve scheduled changeover`, `Releases planned hours`, `OOE and TEEP gain most; OEE barely moves`], [`Cut scheduled maintenance by a third`, `Releases planned hours`, `Same pattern`], [`Remove 70% of minor stops`, `Raises performance`, `All three rise together`], [`Cut repair time 40%`, `Raises availability`, `All three rise together`], [`Raise speed to 0.95`, `Raises performance`, `All three`], [`Halve steady defects`, `Raises quality`, `All three`], [`Reclassify unplanned as planned`, `Moves hours between buckets`, `OEE rises, OOE and TEEP do not`]]),
        act(8),
        act(9),
        check(`Which lever lifts OEE without lifting fully productive time?`, `Reclassifying unplanned stops as planned.`, [`Halving changeovers.`, `Removing minor stops.`, `Cutting repair time.`], `Only the reclassification moves hours between buckets without making any more product.`)
      ] },
      { id: '4.4', title: 'Randomness and what the simulator cannot show', blocks: [
        p(`One week of random breakdowns is one sample. Change the seed and the week changes. Run the study below to see how much a single week can vary, and why you should be careful drawing conclusions from one week of real data too.`),
        act(11),
        h(`What the model leaves out`),
        ul([`Product mix and different ideal rates for different products.`, `Upstream starving and downstream blocking.`, `Operator response times and shift patterns.`, `Real failure distributions. The model uses a simple random pattern and a repair time around a stated average.`, `Anything about money. A released hour is capacity, not a saving.`]),
        note(`The simulator is a teaching model with stated assumptions. It is not engineering validation, and it does not predict any real asset.`),
        check(`Run A and B differ by 1.2 points of OEE on one seed. The sound conclusion is:`, `Try more seeds before concluding anything.`, [`B is better.`, `A is better.`, `The lever has no effect.`], `A small difference on one seed may be random variation.`)
      ] }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
