/* Training content part 1: Level 1 and Level 2. Content only: no logic. */
(function (g) {
  var JD = g.JD = g.JD || {}, B = JD.b, C = JD.content;
  var p = B.p, h = B.h, ul = B.ul, ol = B.ol, note = B.note, table = B.table, check = B.check, fig = B.fig, box = B.box, act = B.act, widget = B.widget, worked = B.worked;
  function formula(name, expr, vars, units) { return box(name, [`<strong>${expr}</strong>`].concat(vars.map(function (v) { return v; })).concat(units ? [`<em>Units:</em> ${units}`] : [])); }
  JD.formula = formula;
  JD.SRC = `This chapter defines its terms in the way set out in the original page and in the lessons themselves. Other plants and software packages define loss categories, the ideal rate and planned time differently, so agree your own definitions in writing before you compare numbers.`;

  C.levels[1] = {
    title: JD.cfg.levelTitles[1], color: '#D9A441',
    intro: `What OEE, OOE and TEEP measure, how the clock is cut into nested levels, which losses sit where, and what counts as a good unit.`,
    objectives: [`Explain why OEE, OOE and TEEP share one numerator and differ only in the denominator.`, `Place any lost hour at exactly one level of the time waterfall.`, `Name the three factors and the six big losses and say which factor each loss belongs to.`, `State what first-pass good means, and why salvaged product is still a quality loss.`, `Say which question each metric answers and who should own it.`, `Read a stated OEE figure with the right amount of suspicion.`],
    lessons: [
      { id: '1.1', title: 'What the three metrics are for', blocks: [
        p(`Almost every argument about OEE in a plant is really an argument about the denominator, held by people who have not noticed that is what they are arguing about. The three metrics in this chapter, OEE, OOE and TEEP, use the same numerator and three different denominators. Each answers a different question for a different person.`),
        p(`The numerator is <strong>fully productive time</strong>: the hours in which the asset made first-pass good product at its design rate. Put another way, it is the good output divided by the ideal rate. Everything else in this chapter is about cutting the clock into levels, deciding which hours belong where, and being honest about what counts as good.`),
        h(`Three questions, three metrics`),
        table([`Metric`, `Question it answers`, `Denominator`, `Natural owner`], [[`OEE`, `When we told this asset to run, how effectively did operators and maintenance run it?`, `Planned production time`, `Shop floor and maintenance`], [`OOE`, `How much of the shift capacity we staffed and paid for was consumed by planned activity?`, `Operations time`, `Operations and shift scheduling`], [`TEEP`, `Of the whole clock we own this asset for, how much produced saleable first-pass product?`, `Total calendar time`, `Capital planning, sales and executives`]]),
        fig(`nest`, `The nested time levels. The three brackets on the left of the original diagram correspond to the three denominators. Everything else is identical between the metrics.`),
        note(`All three metrics have the same numerator. Arguing about OEE is almost always arguing about what belongs in the denominator.`),
        check(`Which statement is true of OEE, OOE and TEEP?`, `They share one numerator, fully productive time, and differ in the denominator.`, [`They use three different numerators and one shared denominator.`, `They measure three unrelated things.`, `OEE is the only one that uses good output.`], `Fully productive time is the numerator of all three. Only the denominator changes.`)
      ] },
      { id: '1.2', title: 'The time waterfall and the three denominators', blocks: [
        p(`Cut the clock into six nested levels. Each level is a subset of the one above it, and nothing may appear at two levels. Placing every lost hour at exactly one level is most of the work in building a credible measurement system, and it is where most plants go wrong before they have calculated anything.`),
        table([`Level`, `Name`, `What it is`], [[`1`, `Total calendar time`, `168 hours a week, 8,760 a year. The whole clock. Denominator for TEEP.`], [`2`, `Operations time`, `Calendar time less only unscheduled plant closures: weekends not worked, holidays, periods with no orders. Planned maintenance, breaks and handoffs stay inside. Denominator for OOE.`], [`3`, `Planned production time`, `Operations time less planned shutdowns, scheduled PMs, scheduled changeovers and breaks. The time you told the asset to run. Denominator for OEE, also called loading time.`], [`4`, `Operating time`, `Planned production time less availability losses: unplanned breakdowns, breakouts, crane delays, and setup or changeover time that was not scheduled.`], [`5`, `Net operating time`, `Operating time less minor stops, idling, and the gap between actual and design speed.`], [`6`, `Fully productive time`, `Net operating time less quality losses: startup and transition scrap, head and tail crop, process defects, and anything downgraded or sent for salvage. The numerator for all three.`]]),
        fig(`waterfall`, `Where 168 calendar hours go in a typical week from the simulator. The bar is the same for every metric; only the bracket you divide by changes.`, { calendarH: 168, closureH: 24, plannedStopsH: 16, availLossH: 14, perfLossH: 12, qualityLossH: 4.4, fptH: 97.6, OEE: 76.3, OOE: 67.8, TEEP: 58.1 }),
        h(`The placement rule`),
        ul([`<strong>An unplanned breakdown</strong> is an availability loss. It is inside planned production time. It is never moved to planned time.`, `<strong>A scheduled tundish change or changeover</strong> is planned time. It is outside the OEE denominator but inside OOE and TEEP.`, `<strong>A weekend with no orders</strong> is an unscheduled closure. It is outside OEE and OOE but inside TEEP.`, `<strong>A scheduled changeover that overruns</strong>: the scheduled part is planned time, the overrun is an availability loss. Split it. Do not put the whole event in either.`]),
        check(`A scheduled changeover is planned for 60 minutes and takes 85. Where does the extra 25 minutes belong?`, `Availability loss, inside planned production time.`, [`Planned time, since the changeover was scheduled.`, `Unscheduled closure.`, `Performance loss.`], `The scheduled 60 minutes is planned time. The overrun was not scheduled, so it is an unplanned stop inside the time the asset was told to run.`)
      ] },
      { id: '1.3', title: 'Availability, performance and quality', blocks: [
        p(`Inside planned production time, three factors describe what happened. Each is a ratio, and each applies to what the factor before it left.`),
        table([`Factor`, `In words`, `Formula`], [[`Availability`, `The share of planned time the asset was actually running.`, `Operating time / planned production time`], [`Performance`, `The share of the running time spent producing at design rate.`, `(ideal cycle time x total units) / operating time, or actual run rate / ideal design rate`], [`Quality`, `The share of what was made that was first-pass good.`, `Good units / total units started`]]),
        p(`The two forms of performance are the same statement. Ideal cycle time is the reciprocal of the ideal design rate, so multiplying units by ideal cycle time converts output into the hours the asset should have needed. Dividing by the hours it actually ran gives the ratio directly. Use the cycle-time form when you have unit counts and the rate form when you have tonnes per hour. They cannot disagree, and if yours do, one of your two inputs is wrong.`),
        note(`OEE is the product of the three factors. Because each factor applies to what the previous one left, the three losses do not add up. A plant at 90 percent on all three is at 72.9 percent OEE, not 70 percent.`),
        widget(`oee`, { a: 90, p: 90, q: 90 }),
        check(`Availability 90%, performance 90%, quality 90%. What is OEE?`, `72.9%`, [`90%`, `70%`, `81%`], `0.9 x 0.9 x 0.9 = 0.729.`)
      ] },
      { id: '1.4', title: 'The six big losses', blocks: [
        p(`The six big losses are the classic way to sort what is going wrong. They map onto the three factors.`),
        fig(`sixLosses`, `The six big losses and the factor each one belongs to. Scheduling and planned time are not on the list.`),
        ul([`<strong>Availability.</strong> (1) Equipment failures and unplanned breakdowns, such as breakouts, hydraulic failures and crane faults. (2) Setup and changeover adjustment: the unscheduled portion, plus the adjustment tail after a scheduled change that overruns.`, `<strong>Performance.</strong> (3) Idling and minor stops, conventionally under five to ten minutes and individually too small to log. (4) Reduced speed: running below design speed, from causes such as nozzle clogging, process deviations or cooling constraints.`, `<strong>Quality.</strong> (5) Process defects in steady state, such as surface cracks, inclusions or defects found at inspection. (6) Reduced yield: startup and transition scrap, head and tail crop, and grade-change transition material.`]),
        p(`Loss three is the one that costs you most credibility if you get it wrong. Minor stops are rarely in the downtime system because each is below the logging threshold. They therefore appear nowhere in availability and instead depress performance. A plant with high availability and poor performance usually has a minor-stop problem it cannot see, and the only way to find it is to stand at the asset with a watch.`),
        check(`High availability and low performance most often points to:`, `Minor stops and reduced speed that nobody logs.`, [`Too many breakdowns.`, `A quality problem.`, `Too much planned maintenance.`], `Breakdowns would lower availability. Stops below the logging threshold land in performance.`)
      ] },
      { id: '1.5', title: 'Defect-free means first pass', blocks: [
        p(`This is the definition plants argue about, so it needs to be stated plainly. For OEE, OOE and TEEP, good units are <strong>first-pass</strong> only: product that met specification the first time through the asset, with no rework, no re-grinding, no scarfing, no conditioning, and no downgrade to a secondary grade.`),
        ul([`A slab that is scarfed to remove surface cracks and then shipped is a quality loss in the caster's OEE, even though it was sold and the customer was satisfied.`, `A slab downgraded from a premium grade to a commercial grade and sold at a lower price is also a quality loss.`, `Any slab that needed a downstream operation that would not have existed had the asset made it correctly is a quality loss.`]),
        h(`Two objections that come up every time`),
        p(`<strong>"But we sold it, so it was not a loss."</strong> The revenue question and the asset-effectiveness question are different questions. The asset consumed hours producing something that needed another operation, so those hours were not fully productive, whatever happened to the product afterwards. If you credit salvaged product as good, your OEE will never move when you fix the defect, because it was never counted as a loss. You will have built a metric that cannot see your largest improvement opportunity.`),
        p(`<strong>"The downstream line has capacity, so it costs nothing."</strong> It costs the downstream hours, the handling, the delay and the margin on the downgrade. More importantly it costs the signal. A plant that routes defects to salvage as normal practice stops treating them as defects.`),
        note(`Count it as a quality loss in the asset's numbers, and account for its eventual sale separately in the P&L where that belongs.`),
        check(`A batch is reworked and then passes final inspection and ships. For OEE quality it counts as:`, `A quality loss, because it was not first-pass good.`, [`Good, since it shipped.`, `Half good.`, `An availability loss.`], `First-pass good excludes anything reworked, reconditioned or downgraded.`)
      ] },
      { id: '1.6', title: 'Reading a quoted OEE figure', blocks: [
        p(`A stated OEE number tells you very little until you know the denominator, the ideal rate, the loss definitions and the quality rule behind it. The original page of this chapter gives rough reference points: world class is roughly 85 percent for discrete manufacturing and 90 percent or better for continuous process. A caster at 76 percent has real work to do. A caster at 94 percent probably has a measurement problem. Treat such figures as a prompt to ask questions, not as a target to copy.`),
        h(`Questions to ask of any OEE number`),
        ol([`Which denominator: planned production time, operations time or calendar time?`, `How was the ideal rate set? Is it the design rate, a demonstrated best, or last year's average?`, `Where are minor stops recorded, and below what length are they ignored?`, `Does good mean first pass, or shipped?`, `Were any unplanned stops reclassified as planned maintenance?`, `What period and what products does it cover?`]),
        note(`A very high OEE is more often a definition problem than an achievement. Ask how the ideal rate and the planned-time rules were set before you celebrate it.`),
        widget(`equiv`),
        p(`<strong>Level 1 practice.</strong> The activity below asks you to place eight events from a week at the right level of the waterfall.`),
        act(1)
      ] }
    ]
  };

  /* ================= LEVEL 2 ================= */
  C.levels[2] = {
    title: JD.cfg.levelTitles[2], color: '#6BA7D6',
    intro: `Every formula with its variables and units, a worked example, what the result means, the mistakes that catch people, and a calculator you can change.`,
    objectives: [`Calculate availability, performance and quality from raw data in two forms where two exist.`, `Calculate OEE, OOE, utilization and TEEP and prove the factor form equals the time form.`, `Build the full waterfall from a log.`, `Estimate availability from MTBF and MTTR and say how it differs from OEE availability.`, `Find the OEE needed to meet a demand.`, `Aggregate OEE across machines correctly.`],
    lessons: [
      { id: '2.1', title: 'Availability', blocks: [
        p(`<strong>Definition.</strong> The share of planned production time during which the asset was running.`),
        formula(`Availability`, `A = Operating time / Planned production time`, [`Operating time: planned production time less unplanned stops (hours)`, `Planned production time: the time you told the asset to run (hours)`], `a ratio, shown as a percentage`),
        worked(`Weekly caster availability`, [`Planned production time is 128.0 h.`, `Unplanned loss: ladle crane delays 7.5 h, breakout and equipment failure 4.5 h, unplanned setup adjustment 2.0 h. Total 14.0 h.`, `Operating time = 128.0 - 14.0 = 114.0 h.`, `Availability = 114.0 / 128.0 = 0.8906.`], `Availability = 89.1%`),
        p(`<strong>Interpretation.</strong> Over a tenth of the time the asset was told to run, it was not running. Whether that is acceptable depends on the asset, but notice that it says nothing about how fast the asset ran in the other 114 hours.`),
        h(`Common mistakes`),
        ul([`Putting scheduled maintenance in the loss. It is already out of planned production time.`, `Leaving out the overrun of a scheduled changeover.`, `Counting a minor stop as downtime in one place and as a performance loss in another.`]),
        widget(`avail`),
        check(`Planned production time 100 h, unplanned stops 12 h. Availability is:`, `88%`, [`12%`, `112%`, `83%`], `(100 - 12) / 100 = 0.88.`)
      ] },
      { id: '2.2', title: 'Performance', blocks: [
        p(`<strong>Definition.</strong> How close to the ideal rate the asset ran while it was running. It collects reduced speed, idling and minor stops.`),
        formula(`Performance, cycle-time form`, `P = (Ideal cycle time x Total units) / Operating time`, [`Ideal cycle time: time per unit at design rate (same time unit as operating time)`, `Total units: everything made in operating time, good and bad`], `a ratio`),
        formula(`Performance, rate form`, `P = Actual run rate / Ideal design rate`, [`Actual run rate: output / operating time`, `Ideal design rate: the rate the asset was designed or demonstrated to run`], `a ratio`),
        worked(`Weekly caster performance`, [`Tonnes cast in operating time: 18,870 t over 114.0 h.`, `Actual run rate = 18,870 / 114.0 = 165.5 t/h.`, `Ideal design rate = 185 t/h.`, `Performance = 165.5 / 185.0 = 0.8947.`], `Performance = 89.5%`),
        widget(`perfrate`), widget(`perfct`),
        h(`Common mistakes`),
        ul([`Using good units instead of total units. Quality is taken off after performance.`, `An ideal rate that is too slow. Performance above 100% is always an input error.`, `Mixing hours and minutes between the cycle time and the operating time.`]),
        check(`An ideal cycle time of 0.4 min, 1,500 units and 12 operating hours give performance of:`, `83.3%`, [`50%`, `120%`, `62.5%`], `0.4 x 1,500 = 600 min = 10 h. 10 / 12 = 0.833.`)
      ] },
      { id: '2.3', title: 'Quality', blocks: [
        p(`<strong>Definition.</strong> First-pass good units as a share of all units started.`),
        formula(`Quality`, `Q = Good units / Total units started`, [`Good units: first-pass only; no rework, scarf, recondition or downgrade`, `Total units started: everything made in operating time`], `a ratio`),
        worked(`Weekly caster quality`, [`Total tonnes cast: 18,870 t.`, `Head and tail crop: 410 t. Surface-crack scarfing and downgrade: 395 t.`, `Good tonnes, first pass = 18,870 - 410 - 395 = 18,065 t.`, `Quality = 18,065 / 18,870 = 0.9573.`], `Quality = 95.7%`),
        p(`<strong>Interpretation.</strong> Over four percent of the output was lost to crop, transition and defects. In this definition all of it counts, including the 395 t that was sold after scarfing or downgrade.`),
        widget(`quality`),
        h(`Common mistakes`),
        ul([`Counting reworked product as good.`, `Dividing by good plus bad instead of units started, when yield loss at startup is not in the bad count.`, `Using a shipping count for good units and a production count for total.`]),
        check(`A line makes 5,000 units. 300 are scrapped and 200 are reworked and then pass. First-pass quality is:`, `90%`, [`94%`, `96%`, `95%`], `Good first pass = 5,000 - 300 - 200 = 4,500. 4,500 / 5,000 = 0.90.`)
      ] },
      { id: '2.4', title: 'OEE, two ways, and the proof they agree', blocks: [
        formula(`OEE, factor form`, `OEE = A x P x Q`, [`A, P and Q as ratios`], `a ratio, shown as a percentage`),
        formula(`OEE, time form`, `OEE = Fully productive time / Planned production time`, [`Fully productive time = good units / ideal rate`], `a ratio`),
        h(`Why the two forms are the same number`),
        ol([`Operating time = A x planned production time, by definition of A.`, `Net operating time = P x operating time, because P is the share of running hours that produced at design rate.`, `Fully productive time = Q x net operating time, because Q is the share of that output that was first-pass good.`, `Substituting upward: fully productive time = Q x P x A x planned production time.`, `Divide both sides by planned production time and you have A x P x Q = fully productive time / planned production time.`]),
        p(`The two methods are not two approaches. They are the same equation written from different ends. A disagreement between them is always an input error and never a methodological one.`),
        worked(`Weekly caster, both ways`, [`Factor form: 0.891 x 0.895 x 0.957 = 0.763.`, `Net operating time = 114.0 x 0.895 = 102.0 h.`, `Fully productive time = 102.0 x 0.957 = 97.6 h.`, `Time form: 97.6 / 128.0 = 0.763.`], `OEE = 76.3% either way`),
        widget(`equiv`),
        p(`If your two answers differ, check first that the ideal rate used for performance is the same one used to turn good output into fully productive time, and that total units and good units come from the same counter.`),
        check(`What should you check first if A x P x Q does not equal fully productive time over planned production time?`, `That the inputs are consistent: same ideal rate, same counts.`, [`Which of the two methods is correct.`, `Whether OEE can differ by method.`, `Whether TEEP was used.`], `The forms are algebraically equal, so a difference means inconsistent inputs.`)
      ] },
      { id: '2.5', title: 'OOE, utilization and TEEP', blocks: [
        formula(`OOE`, `OOE = Fully productive time / Operations time = OEE x (Planned production time / Operations time)`, [`Operations time: calendar time less unscheduled closure`], `a ratio`),
        formula(`Utilization`, `Utilization = Planned production time / Total calendar time`, [`How much of the clock you chose to schedule the asset to run`], `a ratio`),
        formula(`TEEP`, `TEEP = Fully productive time / Total calendar time = OEE x Utilization`, [`Total calendar time: 168 h a week`], `a ratio`),
        worked(`Weekly caster, all three`, [`Fully productive time = 97.6 h. Planned production time = 128.0 h. Operations time = 144.0 h. Calendar time = 168.0 h.`, `OEE = 97.6 / 128.0 = 76.3%.`, `OOE = 97.6 / 144.0 = 67.8%. Check: 0.763 x (128 / 144) = 0.678.`, `Utilization = 128.0 / 168.0 = 76.2%.`, `TEEP = 97.6 / 168.0 = 58.1%. Check: 0.763 x 0.762 = 0.581.`], `OEE 76.3%, OOE 67.8%, TEEP 58.1%`),
        p(`<strong>Interpretation.</strong> The crew ran the asset at 76.3 percent of the time they were given, which is an ordinary improvement agenda. The plant converted 58.1 percent of the clock into saleable first-pass product. The 18 point gap between OEE and TEEP is not an operating failure. It is a scheduling and planned-time decision, and it belongs to different people.`),
        widget(`ooe`),
        check(`OEE 80% and utilization 70%. TEEP is:`, `56%`, [`75%`, `150%`, `10%`], `0.80 x 0.70 = 0.56.`)
      ] },
      { id: '2.6', title: 'The full waterfall from a log', blocks: [
        p(`Build the whole thing from the log in one pass. This is the calculation you will do most often on the shop floor, so do it in the same order every time: clock, then time levels, then the three factors, then the three metrics.`),
        worked(`Example 1, weekly baseline`, [`Calendar time 168.0 h. Less unscheduled closure (weekend, no orders) 24.0 h = operations time 144.0 h.`, `Less scheduled tundish change PM 6.0 h, scheduled mould-width changes 4.0 h, scheduled breaks and handoffs 6.0 h = planned production time 128.0 h.`, `Less ladle crane delays 7.5 h, breakout and equipment failure 4.5 h, unplanned setup adjustment 2.0 h = operating time 114.0 h.`, `Availability = 114.0 / 128.0 = 89.1%.`, `Tonnes cast 18,870 t, actual rate 165.5 t/h, ideal 185 t/h. Performance 89.5%.`, `Crop 410 t, scarfed or downgraded 395 t. Good 18,065 t. Quality 95.7%.`, `Fully productive time = 18,065 / 185 = 97.6 h.`, `OEE 76.3%, OOE 67.8%, utilization 76.2%, TEEP 58.1%.`], `The 18 point gap from OEE to TEEP is scheduling, not operating`),
        p(`The calculator below is set to this example. Change any hour and watch the gap move. Try moving an hour from unplanned downtime into planned time and see which metrics respond.`),
        widget(`bridge`),
        check(`In the waterfall, the largest block of time outside the OEE denominator is:`, `Unscheduled closure plus planned maintenance, changeovers and breaks.`, [`Availability loss.`, `Quality loss.`, `Performance loss.`], `Forty hours of the 168 never enter the OEE calculation. A plant measuring only OEE improves the smaller half of its problem.`)
      ] },
      { id: '2.7', title: 'Availability from MTBF and MTTR, and OEE needed for demand', blocks: [
        p(`Two more calculations come up constantly.`),
        formula(`Reliability availability`, `Availability = MTBF / (MTBF + MTTR)`, [`MTBF: mean running time between failures (hours)`, `MTTR: mean time to restore running after a failure (hours)`], `a ratio`),
        p(`This is a steady-state reliability figure. It ignores planned stops, minor stops and slow restarts, so it is not the OEE availability. Use it to compare maintenance options, not to report OEE.`),
        widget(`mtbf`),
        formula(`OEE needed`, `OEE needed = Required good output / (Ideal rate x Planned production time)`, [`Required good output in the same unit as the ideal rate`], `a ratio`),
        worked(`Can the caster make 17,000 t in the planned time?`, [`Ideal rate 185 t/h, planned production time 128 h. Best possible output = 185 x 128 = 23,680 t.`, `OEE needed = 17,000 / 23,680 = 0.718.`, `Baseline OEE is 76.3%, so the demand fits with a small margin.`], `71.8% needed against 76.3% achieved`),
        widget(`needed`),
        check(`OEE needed comes out at 104%. This means:`, `The demand cannot be met in this planned time at this ideal rate.`, [`The asset must run faster than the ideal rate and so it can.`, `OEE has been measured wrongly.`, `Quality is perfect.`], `Above 100% is impossible by definition. Add planned time or reduce demand.`)
      ] },
      { id: '2.8', title: 'Averaging across machines, and the mistakes that catch people', blocks: [
        p(`<strong>Aggregating.</strong> When several machines report OEE, a plain average is wrong whenever their planned times differ. Weight by planned production time, or sum fully productive time and divide by the sum of planned production time.`),
        worked(`Three machines`, [`Machine 1: 82% OEE, 120 h planned. FPT = 98.4 h.`, `Machine 2: 70%, 100 h. FPT = 70.0 h.`, `Machine 3: 55%, 60 h. FPT = 33.0 h.`, `Total FPT = 201.4 h over 280 h planned = 0.719.`, `Plain average of the three OEEs = 69.0%.`], `Time-weighted OEE = 71.9%, not 69.0%`),
        widget(`aggregate`),
        h(`The mistakes that catch people`),
        ul([`<strong>Above 100%.</strong> Always an input error: ideal rate too slow, or counts from different sources.`, `<strong>Hours counted twice.</strong> One lost hour placed at two levels.`, `<strong>Different ideal rates for different periods</strong> without saying so.`, `<strong>Mixing periods.</strong> OEE for an hour, a shift and a month are different statistics.`, `<strong>Quoting OEE for a bottleneck and for a non-bottleneck as though they mattered equally.</strong> A lost hour at the constraint is lost for the whole system.`, `<strong>Treating OEE improvement as saved money.</strong> It is released capacity until someone sells or uses it.`]),
        p(`<strong>Level 2 practice.</strong> The activity below gives you a week of log data and asks you to calculate each factor and the three metrics.`),
        act(2),
        check(`A plain average of machine OEEs is misleading when:`, `Planned production times differ between machines.`, [`The machines are all identical.`, `OEE is above 80%.`, `Quality is above 99%.`], `A short-running machine gets the same weight as a long-running one in a plain average.`)
      ] }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
