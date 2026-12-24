"""Yellow Belt course, part 2: Measure, Analyze, Improve and Control. Original wording, invented data."""
from yc_base import *
import statistics as st

LESSONS = []
def add(**k): LESSONS.append(k)

# ---------------------------------------------------------------- III.A Basic statistics
_ct = [12, 15, 11, 14, 15, 13, 40, 12, 15]
_mean = sum(_ct) / len(_ct); _med = st.median(_ct); _mode = st.mode(_ct); _rng = max(_ct) - min(_ct); _sd = st.stdev(_ct); _var = st.variance(_ct)
_mean2 = sum(x for x in _ct if x != 40) / 8; _med2 = st.median([x for x in _ct if x != 40])
add(key=('III', 'A'), slug='centre-and-spread', title='Centre and spread', level='Apply', minutes=40,
    summary='Calculate and interpret mean, median, mode, range, variance and standard deviation.',
    hook='What is a typical order?',
    scenario='Nine orders were released in the last hour, taking 12, 15, 11, 14, 15, 13, 40, 12 and 15 minutes. A manager asks for \u201cthe typical release time\u201d.',
    predict=('which single number best describes a typical order here?', [('a', 'The mean.'), ('b', 'The median.'), ('c', 'The range.')], 'Keep your answer. One slow order pulls the mean upward. You will see how far.'),
    objective='Calculate and interpret the mean, median and mode, and understand the range, variance and standard deviation. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('Two questions come before any improvement claim: where is the middle, and how much does it scatter? A number for each is the start of every analysis. These summaries fail when one unusual value drives them, when the data is a mix of two processes, or when the sample is too small to mean much.')
        + h('Centre') + ul('<b>Mean:</b> add all values and divide by how many. Uses every value, so a single extreme value pulls it.', '<b>Median:</b> the middle value when sorted (the average of the middle two if the count is even). Hardly moved by an extreme value.', '<b>Mode:</b> the value that occurs most often.')
        + h('Spread') + ul('<b>Range:</b> largest minus smallest. Simple, but uses only two values.', '<b>Variance (s\u00b2):</b> for a sample, add the squared distances from the mean and divide by n \u2212 1.', '<b>Standard deviation (s):</b> the square root of the variance. In the same units as the data. Roughly a typical distance from the mean.')
        + p('Dividing by n \u2212 1 instead of n for a sample is a correction because the mean was estimated from the same data. Software does it for you; you only need to know that a sample standard deviation divides by n \u2212 1.')
        + h('Choosing') + p('If the data is symmetric, the mean and median agree. If they differ a lot, the data is skewed or has an unusual value, and the median is a better guide to typical. Always look at a plot of the values before reporting a summary.'),
    example_title='A second setting: customer call times',
    example=p('Call times in minutes: 3, 4, 4, 5, 5, 5, 6, 30. The mean is %.2f, the median is 5 and the mode is 5. One 30-minute call lifts the mean by about 3 minutes.' % (sum([3, 4, 4, 5, 5, 5, 6, 30]) / 8))
        + h('The realistic mistake') + p('The report says \u201caverage call time is 7.75 minutes\u201d and a plan is made to staff for it. Most calls take five minutes.')
        + h('The correction') + p('Report the median and the range, and investigate the 30-minute call. It may be a different kind of call that needs a different process.'),
    data=tbl('Release time in minutes, nine orders (%s)' % SIM, ['Order', '1', '2', '3', '4', '5', '6', '7', '8', '9'], [('Minutes',) + tuple(_ct)]),
    nums_intro='<p>Round the mean to two decimals and the standard deviation to one decimal. Use the sample formula for the standard deviation.</p>',
    nums=[num('n_mean', 'Mean', round(_mean, 2), 0.011, 'Add all nine values and divide by 9.', 'min'), num('n_med', 'Median', _med, 0, 'Sort the nine values and take the fifth.', 'min'), num('n_mode', 'Mode', _mode, 0, 'Which value appears most often?', 'min'), num('n_rng', 'Range', _rng, 0, 'Largest minus smallest.', 'min'), num('n_sd', 'Sample standard deviation', round(_sd, 1), 0.06, 'Square root of the sum of squared distances from the mean, divided by 8.', 'min')],
    checked='mean %.2f; median %g; mode %g; range %g; sample SD %.1f (variance %.1f). Without the 40, mean %.2f and median %g.' % (_mean, _med, _mode, _rng, _sd, _var, _mean2, _med2),
    decide=('typ', 'Which statement best describes the typical release time?', [('a', 'A. 16.3 minutes, the mean, because it uses all the data.'), ('b', 'B. 14 minutes, the median, with the 40-minute order noted separately.'), ('c', 'C. 29 minutes, the range.')], 'b',
            {'a': 'The mean is pulled up by one value. Eight of nine orders were 15 minutes or less.', 'b': 'Right: the median describes the usual order, and the odd one is reported and investigated.', 'c': 'The range measures spread, not centre.'}),
    write=('Three or four sentences. The manager asks for the typical release time and how much it varies. What do you report, and what do you do about the 40-minute order?',
           p('\u201cThe typical order takes about 14 minutes (the median). Without the 40-minute order the mean is 13.4. Times range from 11 to 40 minutes, and apart from the one long order they stay within 11 to 15. I would find out what happened on the 40-minute order before deciding whether it is a one-off or a second kind of work.\u201d'),
           rub3(('r1', 'Right centre measure and why', ('Mean without comment', 'Median without reason', 'Median, with the reason (one extreme value)')), ('r2', 'Reports spread', ('No', 'Range only', 'Range and what it means')), ('r3', 'Deals with the odd value', ('Ignores or deletes it', 'Mentions it', 'Reports it and plans to investigate')))),
    check=[('Which measure is least affected by one extreme value?', [('a', 'Median.'), ('b', 'Mean.'), ('c', 'Range.')], 'a', {'a': 'Right.', 'b': 'The mean uses every value.', 'c': 'The range is set by the extremes.'}),
           ('Values: 2, 4, 6. What is the mean?', [('a', '4'), ('b', '6'), ('c', '12')], 'a', {'a': '12 / 3 = 4.', 'b': 'This is the largest value.', 'c': 'This is the total.'}),
           ('Values: 3, 1, 8, 5. What is the median?', [('a', '4'), ('b', '5'), ('c', '3')], 'a', {'a': 'Sorted: 1, 3, 5, 8. The middle two are 3 and 5, average 4.', 'b': 'Sort first.', 'c': 'Sort first and take the average of the middle two.'}),
           ('Standard deviation is:', [('a', 'A typical distance from the mean, in the same units as the data.'), ('b', 'The largest value.'), ('c', 'The most common value.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'This is the mode.'}),
           ('Range is:', [('a', 'Largest minus smallest.'), ('b', 'Mean minus median.'), ('c', 'The square of the spread.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'That is closer to variance.'})],
    assign='Take ten recent times for a task in your area. Work out the mean, median and range. Do they agree?',
    review='If the mean and median differ a lot, what is the data telling you?',
    terms=[('Mean', 'Sum of values divided by their count.'), ('Median', 'The middle value when sorted.'), ('Standard deviation', 'A typical distance from the mean, in the data\u2019s units.'), ('Range', 'Largest minus smallest.')])

# ---------------------------------------------------------------- III.B Data collection
add(key=('III', 'B'), slug='collecting-data-you-can-trust', title='Collecting data you can trust', level='Apply', minutes=40,
    summary='Write a data collection plan with an operational definition, and choose a technique.',
    hook='Late according to whom?',
    scenario='Two people are asked to count late orders for a week. One counts anything shipped after noon. The other counts anything not on the customer\u2019s dock by the promised date. Their totals differ by a factor of three.',
    predict=('what is the first thing to fix?', [('a', 'Ask them to count more carefully.'), ('b', 'Agree one definition of \u201clate\u201d that both can apply the same way.'), ('c', 'Average the two counts.')], 'Keep your answer. Most data problems begin with an unclear definition, long before any calculation.'),
    objective='Describe the elements of a data collection plan (operational definition, source, method, frequency), distinguish qualitative from quantitative data, and use surveys, interviews, check sheets and checklists. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('Everything later depends on the data. A plan decides what is collected, by whom, how and how often, so that two people collecting the same thing get the same answer. Plans fail when the definition is loose, when data is collected \u201cbecause it is easy\u201d, or when nobody checks that the plan is followed.')
        + h('The elements of a plan') + tbl('A data collection plan', ['Element', 'Question it answers', 'Example'], [('What to measure', 'Which characteristic?', 'Late orders'), ('Operational definition', 'Exactly what counts?', 'An order is late if the carrier\u2019s signed delivery time is after 17:00 on the promised date'), ('Data source', 'Where does it come from?', 'Carrier\u2019s delivery record'), ('Method', 'How will it be collected?', 'Check sheet filled in by the dispatch clerk'), ('Frequency and sample', 'How often, how many?', 'Every order, for 4 weeks'), ('Who and when it is reviewed', 'Who looks at it?', 'Project lead, weekly')])
        + h('Types of data') + p('<b>Quantitative</b> data is numbers: counts and measurements. <b>Qualitative</b> data is descriptions or categories: comments, reasons, types of defect. Qualitative data can be counted after it is categorised, as on a check sheet.')
        + h('Techniques') + ul('<b>Check sheet:</b> a tally form filled in as events happen. Cheap and quick.', '<b>Checklist:</b> a list of steps or items to confirm, used to make sure things are done.', '<b>Survey:</b> structured questions to many people. Good for opinion. Wording changes the answers.', '<b>Interview:</b> open conversation with a few people. Good for the reasons behind a result.'),
    example_title='A second setting: help desk tickets',
    example=p('A team wants to know why tickets are reopened. \u201cReopened\u201d means the user reports the same issue within seven days, as recorded in the ticket system. The clerk ticks a reason on a check sheet: unclear instructions, wrong fix, user error, other.')
        + h('The realistic mistake') + p('The team asks agents to \u201cnote why it was reopened\u201d in free text. Three weeks later there are 200 different phrases and no counts.')
        + h('The correction') + p('Pilot a short list of categories on a check sheet for a week, add \u201cother\u201d with a space to describe, and review the \u201cother\u201d entries to refine the list.'),
    data=tbl('Check sheet, 150 orders in four weeks, reasons for late orders (%s)' % SIM, ['Reason', 'Count'], [('Missing purchase order', 14), ('Credit hold', 9), ('Stock-out', 6), ('Carrier delay', 3)]),
    nums_intro='<p>Thirty-two of 150 orders were late. Round to one decimal.</p>',
    nums=[num('n_late', 'Share of orders late', round(100 * 32 / 150, 1), 0.06, 'Thirty-two divided by 150, times 100.', '%'), num('n_top', 'Share of late orders caused by the top reason', round(100 * 14 / 32, 1), 0.06, 'Fourteen divided by 32, times 100.', '%'), num('n_ct', 'Late orders with a recorded reason', 32, 0, 'Add the counts.')],
    checked='32/150 = %.1f%%; 14/32 = %.1f%%; reasons total 32.' % (100 * 32 / 150, 100 * 14 / 32),
    decide=('opdef', 'Which is the best operational definition of a late delivery?', [('a', 'A. A delivery that is not on time.'), ('b', 'B. A delivery whose carrier-recorded arrival time is after 17:00 on the promised date.'), ('c', 'C. A delivery the customer complains about.')], 'b',
            {'a': 'Two people will read \u201con time\u201d differently.', 'b': 'Right: anyone can apply it and get the same answer, from a named source.', 'c': 'Customers do not always complain, so late deliveries would be missed.'}),
    write=('Write a short data collection plan (what, definition, source, method, frequency, who) for one thing you want to measure in your own area. Four to six lines.',
           p('\u201cMeasure: invoices returned with errors. Definition: an invoice returned by the customer with a written query within 30 days of issue. Source: the accounts receivable query log. Method: the clerk ticks the reason on a check sheet when a query is logged. Frequency: every returned invoice for six weeks. Reviewed weekly by the team lead.\u201d'),
           rub3(('r1', 'Operational definition', ('Vague', 'Partial', 'Anyone could apply it the same way')), ('r2', 'Source and method named', ('No', 'One of them', 'Both')), ('r3', 'Frequency and owner', ('Neither', 'One', 'Both')))),
    check=[('An operational definition is:', [('a', 'A description precise enough for different people to get the same count.'), ('b', 'A slogan.'), ('c', 'The sponsor\u2019s opinion.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('\u201cReason for return\u201d recorded as a category is:', [('a', 'Qualitative data that can be counted.'), ('b', 'Not data.'), ('c', 'A measurement.')], 'a', {'a': 'Right.', 'b': 'It is data.', 'c': 'It is a category.'}),
           ('Which technique is best for learning the reasons behind a result?', [('a', 'Interviews.'), ('b', 'A histogram.'), ('c', 'A Gantt chart.')], 'a', {'a': 'Open conversation finds reasons.', 'b': 'Not a collection technique.', 'c': 'Not a collection technique.'}),
           ('Survey answers change with the wording of the question. What does that mean for a plan?', [('a', 'Test the wording before using it widely.'), ('b', 'Surveys are useless.'), ('c', 'Use longer surveys.')], 'a', {'a': 'Pilot it.', 'b': 'They are useful when designed well.', 'c': 'Length does not fix wording.'}),
           ('32 of 150 orders are late. What percentage?', [('a', '21.3%'), ('b', '32%'), ('c', '4.7%')], 'a', {'a': '32/150 = 0.2133.', 'b': 'Divide by 150.', 'c': 'This is 150/32.'})],
    assign='Pick something you count at work. Write down the exact rule you use. Ask a colleague how they would count the same thing.',
    review='Where did your two rules differ?',
    terms=[('Operational definition', 'A precise rule that makes counts repeatable.'), ('Check sheet', 'A tally form filled in as events occur.'), ('Qualitative data', 'Descriptions or categories.'), ('Quantitative data', 'Counts and measurements.')])

# ---------------------------------------------------------------- III.C MSA
_rd = [10.05, 10.07, 10.06, 10.04, 10.08, 10.06, 10.05, 10.07, 10.06, 10.06]
_bias = round(sum(_rd) / len(_rd) - 10.00, 3)
_pp, _gr = 3.1, 0.8
_tv = (_pp ** 2 + _gr ** 2) ** 0.5; _grr = 100 * _gr / _tv
add(key=('III', 'C'), slug='can-you-trust-the-gauge', title='Can you trust the gauge?', level='Understand', minutes=40,
    summary='Tell precision from accuracy, and read what a gauge R&R result says.',
    hook='Is the process varying, or is the gauge?',
    scenario='A new fixture seems to cut variation, but the measured lengths are almost as scattered as before. Someone says the gauge may be the problem.',
    predict=('how could a gauge add scatter to the data?', [('a', 'It cannot. Gauges are exact.'), ('b', 'Readings of the same part can differ from reading to reading and from operator to operator.'), ('c', 'Only old gauges do.')], 'Keep your answer. Every measurement is the part plus the measuring. Measurement system analysis separates the two.'),
    objective='Define precision, accuracy, bias, linearity and stability, and describe repeatability, reproducibility and the purpose of gauge R&R in the Measure phase. Level: Understand.',
    learn=h('Why the tool matters, and when it fails') + p('What you see in the data is the process variation plus the measurement variation. If the measuring is noisy, a real improvement can be invisible and a non-existent one can appear. A measurement system analysis (MSA) checks the measuring before you trust the numbers. It fails when it is done once on a new gauge and never repeated, or on parts that do not cover the real range.')
        + h('Terms') + ul('<b>Accuracy:</b> how close the average reading is to the true value.', '<b>Bias:</b> the difference between the average reading and the true (reference) value. A measure of accuracy.', '<b>Precision:</b> how close repeated readings are to one another.', '<b>Linearity:</b> whether bias stays the same across the range of the gauge.', '<b>Stability:</b> whether the gauge gives the same results over time.')
        + h('Gauge R&R') + ul('<b>Repeatability:</b> the variation when one operator measures the same part several times with the same gauge.', '<b>Reproducibility:</b> the variation between operators measuring the same parts.')
        + p('A gauge R&R study has several operators measure several parts more than once, in random order. It reports how much of the total variation comes from the measurement system. A commonly used guide: under about 10% is good, about 10% to 30% may be acceptable depending on the use and the cost, and above about 30% needs fixing before you rely on the data.'),
    example_title='A second setting: a scale at the dock',
    example=p('A scale reads a 50.0 kg reference weight ten times and gives 50.4, 50.5, 50.4, 50.5, 50.4, 50.5, 50.4, 50.5, 50.4, 50.5. The readings are tightly grouped (precise) but average 50.45 kg, so the bias is +0.45 kg (not accurate).')
        + h('The realistic mistake') + p('The team sees consistent readings and trusts the scale.')
        + h('The correction') + p('Precision and accuracy are separate. Calibrate against the reference to remove the bias, and check bias at several weights to see whether it changes across the range (linearity).'),
    data=tbl('One reference part of 10.00 mm measured ten times by one operator (%s)' % SIM, ['Reading', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], [('mm',) + tuple(_rd)]) + p('A gauge study of production parts found part-to-part variation (standard deviation) of %.1f mm and gauge R&R variation of %.1f mm.' % (_pp, _gr)),
    nums_intro='<p>Total variation combines the two sources as the square root of the sum of the squares.</p>',
    nums=[num('n_bias', 'Bias (average reading minus 10.00)', _bias, 0.0006, 'Average the ten readings, then subtract the reference.', 'mm'), num('n_rr', 'Range of the ten readings (largest minus smallest)', round(max(_rd) - min(_rd), 2), 0.006, 'Largest reading minus smallest reading.', 'mm'), num('n_grr', 'Gauge R&R as a percentage of total variation', round(_grr, 1), 0.06, 'Gauge R&R divided by the square root of (3.1 squared plus 0.8 squared), times 100.', '%')],
    checked='bias %.3f mm; range %.2f mm; total SD %.3f; gauge R&R %.1f%% of total.' % (_bias, max(_rd) - min(_rd), _tv, _grr),
    decide=('grr', 'Gauge R&R is about 25% of total variation. What is the best conclusion?', [('a', 'A. Good, use it freely.'), ('b', 'B. Marginal. Judge by the use and cost. Consider improving the gauge or method before relying on small differences.'), ('c', 'C. Unusable. Stop all measurement.')], 'b',
            {'a': 'This is above the usual 10% for good.', 'b': 'Right: it is in the middle band. It may be acceptable for coarse decisions and poor for detecting small changes.', 'c': 'It is below 30%, so not automatically unusable.'}),
    write=('Three or four sentences. Your team plans to show a 0.05 mm improvement. The gauge has a bias of 0.06 mm and a gauge R&R of 25% of total variation. What do you tell them?',
           p('\u201cA bias of 0.06 mm is bigger than the improvement we want to show, so the data could mislead us in either direction. Gauge R&R at 25% of total variation is marginal, so small differences will be noisy. Before the pilot I would calibrate to remove the bias and improve the method, for example by fixing how parts are placed, then repeat the study.\u201d'),
           rub3(('r1', 'Compares bias with the target change', ('No', 'Mentions bias', 'Shows bias is larger than the change')), ('r2', 'Interprets R&R', ('No', 'Quotes it', 'Says what 25% means for small changes')), ('r3', 'Proposes an action', ('None', 'Vague', 'Calibrate and repeat the study')))),
    check=[('Precision means:', [('a', 'Repeated readings are close to one another.'), ('b', 'The average equals the true value.'), ('c', 'The gauge is new.')], 'a', {'a': 'Right.', 'b': 'This is accuracy.', 'c': 'No.'}),
           ('Bias is:', [('a', 'Average reading minus the true value.'), ('b', 'The spread of readings.'), ('c', 'Operator skill.')], 'a', {'a': 'Right.', 'b': 'This is related to precision.', 'c': 'No.'}),
           ('Variation when different operators measure the same parts is:', [('a', 'Reproducibility.'), ('b', 'Repeatability.'), ('c', 'Linearity.')], 'a', {'a': 'Right.', 'b': 'Repeatability is one operator, one gauge.', 'c': 'Linearity is bias over the range.'}),
           ('Why do a gauge study before improving a process?', [('a', 'So you know the measuring is good enough to see a change.'), ('b', 'It is required by law.'), ('c', 'It makes the process faster.')], 'a', {'a': 'Right.', 'b': 'Not generally.', 'c': 'No.'}),
           ('Stability is about:', [('a', 'Whether the gauge gives the same result over time.'), ('b', 'The size of the parts.'), ('c', 'The cost of the gauge.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Choose one measurement you rely on. Measure the same item three times, on different days or by different people. Do you get the same value?',
    review='How big is the scatter in your repeat readings compared with the change you want to detect?',
    terms=[('Accuracy', 'Closeness of the average reading to the true value.'), ('Precision', 'Closeness of repeated readings to one another.'), ('Bias', 'Average reading minus the true value.'), ('Gauge R&R', 'A study of repeatability and reproducibility of a measurement system.')])

# ---------------------------------------------------------------- IV.A Process analysis tools
_fm = [('Wrong label applied', 7, 4, 3), ('Inspection record missing at release', 9, 5, 6), ('Carrier booked late', 5, 6, 2)]
_rpn = [s * o * d for _, s, o, d in _fm]
add(key=('IV', 'A'), slug='finding-waste-and-failure-risk', title='Finding waste and failure risk', level='Apply', minutes=40,
    summary='Use 5S and value analysis to find waste, and FMEA to rank what could go wrong.',
    hook='What could go wrong, and which matters first?',
    scenario='The team has a long list of things that sometimes go wrong in order release. There is time to tackle two. A teammate suggests starting with the one that happens most often.',
    predict=('is that the best rule?', [('a', 'Yes. Frequency is all that matters.'), ('b', 'No. Severity and how well you would detect it also matter.'), ('c', 'No. Start with the easiest.')], 'Keep your answer. FMEA scores three things, not one.'),
    objective='Explain how 5S and value analysis help find waste, and use failure mode and effects analysis (FMEA) to calculate and use a risk priority number. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('These tools help you decide where to look. They fail when the scores are guessed in a rush, when they are treated as exact, or when the high-severity items are dropped because the total looks small.')
        + h('5S') + p('A workplace organisation method: <b>sort</b> (remove what is not needed), <b>set in order</b> (a place for everything), <b>shine</b> (clean and inspect), <b>standardise</b> (make the rules visible), <b>sustain</b> (keep doing it). It exposes waste, such as searching for tools and mixed-up parts.')
        + h('Value analysis') + p('List each step and ask whether the customer would pay for it, and whether it is needed because of a rule, an old problem or habit. Steps that add no value for the customer and are not required are candidates for removal. Steps that are required but add no value (some inspections, some records) are candidates for shortening.')
        + h('FMEA') + p('For each way a step could fail (a failure mode), score three things from 1 to 10: <b>severity</b> (how bad the effect), <b>occurrence</b> (how often it happens) and <b>detection</b> (how likely you are to miss it before the customer is affected, where 10 means very hard to detect). The <b>risk priority number (RPN)</b> is severity \u00d7 occurrence \u00d7 detection. Rank by RPN, but look first at any item with very high severity, whatever its RPN. Scales differ between organisations. Agree the scale before scoring.'),
    example_title='A second setting: filling a forklift battery',
    example=p('Failure modes: acid spill (S 9, O 2, D 4 = 72), wrong charger set (S 6, O 3, D 5 = 90), battery left uncharged (S 4, O 7, D 2 = 56).')
        + h('The realistic mistake') + p('The team starts with the highest RPN, wrong charger setting, and leaves the acid spill for later because its RPN is lower.')
        + h('The correction') + p('A severity of 9 on a spill means a hazard to people. It is reviewed first even though the RPN is not the highest. RPN ranks the work; judgement about severity decides what cannot wait.'),
    data=tbl('FMEA for order release: severity (S), occurrence (O), detection (D), each from 1 to 10 (%s)' % SIM, ['Failure mode', 'S', 'O', 'D'], [(a, s, o, d) for a, s, o, d in _fm]),
    nums_intro='<p>RPN = S \u00d7 O \u00d7 D.</p>',
    nums=[num('n_r1', 'RPN: wrong label applied', _rpn[0], 0, 'Multiply the three scores.'), num('n_r2', 'RPN: inspection record missing at release', _rpn[1], 0, 'Multiply the three scores.'), num('n_r3', 'RPN: carrier booked late', _rpn[2], 0, 'Multiply the three scores.')],
    checked='RPNs %d, %d and %d.' % tuple(_rpn),
    decide=('fm', 'Which failure mode would you address first, and why?', [('a', 'A. Carrier booked late, because it is the most frequent.'), ('b', 'B. Missing inspection record: the highest RPN and a high severity.'), ('c', 'C. Wrong label: it is the easiest.')], 'b',
            {'a': 'It has the lowest RPN and a lower severity.', 'b': 'Right: it ranks highest and has a severity of 9.', 'c': 'Ease is not the criterion. Risk is.'}),
    write=('Pick a process you know. Name three failure modes, score S, O and D, calculate RPNs and say which you would act on first. Five or six lines.',
           p('\u201cBilling: (1) wrong customer on invoice S6 O3 D4 = 72. (2) tax code missing S8 O4 D7 = 224. (3) invoice sent late S3 O5 D2 = 30. I would act on the tax code first: it has the highest RPN, a high severity and poor detection, because no one checks the code before sending.\u201d'),
           rub3(('r1', 'Scores and RPNs correct', ('Errors', 'Mostly right', 'All correct')), ('r2', 'Ranks and justifies', ('No', 'Ranks only', 'Ranks and mentions severity or detection')), ('r3', 'Plausible failure modes', ('Generic', 'Plausible', 'Specific to a real step')))),
    check=[('RPN is calculated as:', [('a', 'Severity \u00d7 occurrence \u00d7 detection.'), ('b', 'Severity + occurrence + detection.'), ('c', 'Cost \u00d7 time.')], 'a', {'a': 'Right.', 'b': 'The scores multiply.', 'c': 'No.'}),
           ('In FMEA, a detection score of 10 means:', [('a', 'The failure is very hard to detect.'), ('b', 'The failure is easy to detect.'), ('c', 'The failure is unlikely.')], 'a', {'a': 'Right: higher is worse.', 'b': 'The opposite.', 'c': 'That is occurrence.'}),
           ('Which \u201cS\u201d in 5S means to remove what is not needed?', [('a', 'Sort.'), ('b', 'Shine.'), ('c', 'Sustain.')], 'a', {'a': 'Right.', 'b': 'Shine is cleaning and inspecting.', 'c': 'Sustain is keeping it up.'}),
           ('A failure mode with severity 10 and a low RPN should be:', [('a', 'Reviewed anyway.'), ('b', 'Ignored.'), ('c', 'Deleted.')], 'a', {'a': 'High severity deserves a look whatever the RPN.', 'b': 'Risky.', 'c': 'Never.'}),
           ('Value analysis asks:', [('a', 'Does the customer value this step, and is it needed?'), ('b', 'Who is to blame?'), ('c', 'How long is the meeting?')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='List five things that could go wrong in a process you know. Score them on severity, occurrence and detection and calculate the RPN.',
    review='Which item has high severity but a low RPN?',
    terms=[('5S', 'Sort, set in order, shine, standardise, sustain.'), ('FMEA', 'Failure mode and effects analysis: a ranking of what could fail.'), ('RPN', 'Risk priority number: severity \u00d7 occurrence \u00d7 detection.')])

# ---------------------------------------------------------------- IV.B Root cause analysis
_drive = [('Customer complaints', 4), ('Cost of rework', 3), ('Successful pilot', 3)]
_rest = [('Habit', 4), ('No time', 3), ('Cost of new fixture', 2)]
add(key=('IV', 'B'), slug='finding-the-root-cause', title='Finding the root cause', level='Understand', minutes=40,
    summary='Use 5 Whys, process mapping, 8D, force-field analysis and matrix charts to move from symptom to cause.',
    hook='Why did it happen? And why did that happen?',
    scenario='A shipment went out without its inspection record. The first answer is \u201cthe packer forgot\u201d. Retraining is proposed. Last year the same answer led to the same retraining.',
    predict=('will retraining prevent the next one?', [('a', 'Yes, forgetting is the cause.'), ('b', 'Probably not, because \u201cforgot\u201d is a symptom and the cause may be in the process.'), ('c', 'It depends on the packer.')], 'Keep your answer. A cause that blames a person usually stops the questioning too early.'),
    objective='Describe how the 5 Whys, process mapping, 8D, force-field analysis and matrix charts help find root causes. Level: Understand.',
    learn=h('Why the tool matters, and when it fails') + p('Fixing a symptom lets the problem return. A root cause is the cause that, if removed, stops the problem from recurring. The tools below help you keep asking until you get there. They fail when the answer is a person (\u201cforgot\u201d, \u201cnot careful\u201d), when opinion replaces evidence, or when a chain of whys has only one path and the problem has several causes.')
        + h('The tools') + ul('<b>5 Whys:</b> ask why of each answer until you reach something in the process you can change. Five is a guide, not a rule. Check each answer with evidence.', '<b>Process mapping:</b> draw what really happens and look for steps that are missing, doubled or unclear.', '<b>8D (eight disciplines):</b> a team problem-solving format: form a team, describe the problem, contain it, find root causes, choose and verify corrective actions, prevent recurrence, and recognise the team.', '<b>Force-field analysis:</b> list the forces driving a change and the forces restraining it, score them, and plan to strengthen the first or weaken the second. Weakening the restraining forces is often more effective.', '<b>Matrix chart:</b> compares possible causes with criteria, or causes with effects, to see which are linked most strongly.')
        + h('Is it a root cause?') + ul('Would the problem have been prevented if this had not happened?', 'Is there evidence, not just opinion?', 'Does it lie in the process or system, rather than in a person\u2019s attention?', 'Can you act on it?'),
    example_title='A second setting: a machine stops',
    example=p('Why did the machine stop? The fuse blew. Why? The motor overloaded. Why? The bearing was dry. Why? The pump was not delivering oil. Why? The pump shaft was worn because there is no strainer, and metal chips got in.')
        + h('The realistic mistake') + p('Stopping at \u201cthe fuse blew\u201d and replacing the fuse. The machine stops again next week.')
        + h('The correction') + p('Continue until you reach a cause that can be removed: fit a strainer and add it to the maintenance schedule. Confirm each step with evidence (the worn shaft, the chips).'),
    data=tbl('Force-field scores (1 to 5) for moving to a new release check (%s)' % SIM, ['Driving forces', 'Score', 'Restraining forces', 'Score'], [(_drive[i][0], _drive[i][1], _rest[i][0], _rest[i][1]) for i in range(3)], rowhead=False),
    nums_intro='<p>Total each side.</p>',
    nums=[num('n_dr', 'Total of the driving forces', sum(v for _, v in _drive), 0, 'Add the three driving scores.'), num('n_rs', 'Total of the restraining forces', sum(v for _, v in _rest), 0, 'Add the three restraining scores.')],
    checked='driving %d; restraining %d.' % (sum(v for _, v in _drive), sum(v for _, v in _rest)),
    decide=('why', 'The 5 Whys chain ends at \u201cthe operator did not follow the procedure\u201d. What is the best next step?', [('a', 'A. Accept it and retrain.'), ('b', 'B. Ask why the procedure was not followed: was it unclear, was the step impossible in the time given, or was a check missing?'), ('c', 'C. Discipline the operator.')], 'b',
            {'a': 'This repeats last year\u2019s answer.', 'b': 'Right: the next why points to something in the process or system you can change.', 'c': 'This closes the question without changing the system.'}),
    write=('Take a problem you know of. Write a chain of at least four whys, with the evidence you would want for each step, and end at a cause you could act on. Five to seven lines.',
           p('\u201cProblem: invoice sent with the wrong price. Why? The price in the system was old. Why? The price list was updated by email, not in the system (evidence: the price change email of 3 June). Why? The system update is a separate task assigned to no one. Why? The price change procedure has no step that names an owner for the system update. Action: add that step with a named owner and a check at month end.\u201d'),
           rub3(('r1', 'Chain of at least four whys', ('Fewer than three', 'Three', 'Four or more, each linked')), ('r2', 'Evidence named', ('None', 'For some', 'For each key step')), ('r3', 'Ends at a process cause', ('A person', 'Unclear', 'A cause in the process you can act on')))),
    check=[('A root cause is:', [('a', 'A cause that, if removed, prevents the problem from recurring.'), ('b', 'The first thing that went wrong.'), ('c', 'Whoever made the error.')], 'a', {'a': 'Right.', 'b': 'Not necessarily.', 'c': 'Blaming a person rarely finds the cause.'}),
           ('In force-field analysis, which side is often easier and more effective to act on?', [('a', 'Weakening the restraining forces.'), ('b', 'Only adding pressure.'), ('c', 'Neither.')], 'a', {'a': 'Pressure alone often raises resistance.', 'b': 'This can backfire.', 'c': 'One is usually workable.'}),
           ('The 8D method includes:', [('a', 'Containing the problem and verifying corrective action.'), ('b', 'Only blaming.'), ('c', 'Only reporting.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Why must each \u201cwhy\u201d be backed by evidence?', [('a', 'Otherwise the chain follows opinion, not fact.'), ('b', 'To make it longer.'), ('c', 'Because five is required.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'Five is a guide.'}),
           ('A process map can show a root cause by revealing:', [('a', 'A step that is missing or unclear.'), ('b', 'The weather.'), ('c', 'Who is lazy.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Choose a recurring problem. Write the chain of whys on one page and mark which links are evidence and which are opinion.',
    review='Which \u201cwhy\u201d in your chain would you check first?',
    terms=[('Root cause', 'The cause that, if removed, prevents recurrence.'), ('5 Whys', 'Repeatedly asking why to move from symptom to cause.'), ('8D', 'An eight-step team problem-solving format.'), ('Force-field analysis', 'Scoring driving and restraining forces for a change.')])

# ---------------------------------------------------------------- IV.C Corrective action
add(key=('IV', 'C'), slug='corrective-action', title='Corrective action', level='Apply', minutes=35,
    summary='Walk a problem through containment, cause, permanent action, verification and validation.',
    hook='We stopped the leak. Did we fix the pipe?',
    scenario='A batch of tubes was found with burrs after shipment. The quality lead sorted the stock and sent a replacement. Two weeks later another batch has burrs.',
    predict=('what was missing?', [('a', 'A permanent action aimed at the cause.'), ('b', 'A bigger sorting team.'), ('c', 'A new customer.')], 'Keep your answer. Sorting protects the customer. It does not remove the cause.'),
    objective='Explain and apply the corrective action process: identify, contain, find causes and propose permanent action, verify it is implemented, and confirm it works (validation). Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('Corrective action responds to a problem that has already happened, so that it does not happen again. It fails when only the interim step is taken, when the permanent action is never checked, or when nobody confirms the problem has gone away.')
        + h('The steps') + ol('<b>Identify the problem:</b> what, where, how many, with evidence.', '<b>Contain it (interim action):</b> protect the customer now: quarantine, sort, replace.', '<b>Find the causes and propose a permanent action:</b> remove the root cause or prevent its recurrence.', '<b>Verify the action was implemented:</b> was the change actually made, as planned?', '<b>Validate:</b> confirm it worked, with data over a long enough period.')
        + p('Verification and validation are different questions. Verification: \u201cdid we do what we said?\u201d Validation: \u201cdid it solve the problem?\u201d A change can be implemented perfectly and still not work.'),
    example_title='A second setting: label errors',
    example=p('A shipping label printed the wrong address on 24 of 800 parcels in a week (3.0%). Containment: manually check labels for a week. Cause: the address field was cut off when it exceeded 30 characters. Permanent action: extend the field to 50 characters. Verification: print a test with a 45-character address. Validation: four weeks later, 2 of 3,200 parcels (0.06%) with a wrong address.')
        + h('The realistic mistake') + p('The team stops after the manual checks. They add a person to the packing line, and the cost goes up.')
        + h('The correction') + p('The manual check is containment. Keep it until the permanent action is verified and validated, then stop it.'),
    data=tbl('Before and after the permanent action (%s)' % SIM, ['Period', 'Units', 'Defective'], [('Before (4 weeks)', 800, 48), ('After (4 weeks)', 800, 12)]),
    nums_intro='<p>Round to one decimal.</p>',
    nums=[num('n_b', 'Defective rate before', 6.0, 0.06, 'Forty-eight divided by 800, times 100.', '%'), num('n_a', 'Defective rate after', 1.5, 0.06, 'Twelve divided by 800, times 100.', '%'), num('n_red', 'Reduction as a share of the original rate', 75.0, 0.06, 'The drop divided by the rate before, times 100.', '%')],
    checked='6.0% before; 1.5% after; a 75.0% reduction.',
    decide=('ca', 'The fixture was changed as planned and checked. No burrs were found in the next batch. Is the corrective action complete?', [('a', 'A. Yes, the problem is solved.'), ('b', 'B. Not yet. Implementation is verified, but validation needs data over a longer period to show the burrs do not return.'), ('c', 'C. No, start again.')], 'b',
            {'a': 'One good batch could be luck.', 'b': 'Right: verify the change, then validate that it works over time.', 'c': 'The action may be fine. It needs confirming.'}),
    write=('Take a problem you know. Write the containment, the permanent action, how you would verify it and how you would validate it. Four to six lines.',
           p('\u201cProblem: invoices sent with the wrong tax code. Containment: a second person checks the code before sending, for four weeks. Permanent action: a drop-down list replaces free text for the tax code. Verification: test three invoices from each region on the new list. Validation: error rate over three months compared with the previous three.\u201d'),
           rub3(('r1', 'Containment is separate from the permanent action', ('Mixed up', 'Partly', 'Clearly separate')), ('r2', 'Verification stated', ('No', 'Vague', 'Specific check')), ('r3', 'Validation with data over time', ('No', 'Vague', 'A measure and period')))),
    check=[('Containment is:', [('a', 'An interim action to protect the customer.'), ('b', 'The permanent fix.'), ('c', 'The final report.')], 'a', {'a': 'Right.', 'b': 'It is temporary.', 'c': 'No.'}),
           ('Validation means:', [('a', 'Confirming the action solved the problem.'), ('b', 'Confirming the change was made.'), ('c', 'Writing the procedure.')], 'a', {'a': 'Right.', 'b': 'This is verification.', 'c': 'No.'}),
           ('Defects fall from 6.0% to 1.5%. The relative reduction is:', [('a', '75%'), ('b', '4.5%'), ('c', '25%')], 'a', {'a': '(6.0 \u2212 1.5) / 6.0 = 75%.', 'b': 'This is the drop in points.', 'c': 'This is the share that remains.'}),
           ('When can containment be stopped?', [('a', 'After the permanent action is verified and validated.'), ('b', 'Immediately.'), ('c', 'Never.')], 'a', {'a': 'Right.', 'b': 'Too early.', 'c': 'It costs money.'}),
           ('Corrective action is taken:', [('a', 'After a problem has occurred.'), ('b', 'Before any problem is possible.'), ('c', 'Only by auditors.')], 'a', {'a': 'Right.', 'b': 'That is preventive action.', 'c': 'No.'})],
    assign='Think of a recent problem in your area and what was done. Which of the five steps were done, and which were skipped?',
    review='Which step would have made the biggest difference?',
    terms=[('Containment', 'An interim action that protects the customer.'), ('Verification', 'Checking that the action was implemented as planned.'), ('Validation', 'Confirming that the action solved the problem.')])

# ---------------------------------------------------------------- IV.D Preventive action
_r0 = 9 * 5 * 6; _r1 = 9 * 2 * 3
add(key=('IV', 'D'), slug='preventive-action', title='Preventive action', level='Apply', minutes=30,
    summary='Prevent a problem before it happens, with error-proofing and a check that it worked.',
    hook='Why wait for the failure?',
    scenario='Order release has not shipped an incomplete order yet this quarter. The FMEA says it could. The question is whether to act before the first one.',
    predict=('what would you do?', [('a', 'Wait. There is no problem to fix.'), ('b', 'Make the failure hard or impossible, and confirm it works.'), ('c', 'Remind everyone to be careful.')], 'Keep your answer. Reminders rely on memory. Design does not.'),
    objective='Explain and apply preventive action: use process analysis to find potential failures, improve the process (including error-proofing and procedure changes) and verify effectiveness. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('Preventive action acts on a potential failure, before it occurs. It is cheaper than failure, but it is easy to put off, because there is nothing to see. It fails when the only action is a reminder or a poster, or when nobody checks it.')
        + h('The steps') + ol('Find potential failures with FMEA, process mapping, near-miss reports and audit findings.', 'Rank them (severity, occurrence, detection).', 'Improve the process so the failure cannot happen, or is caught before it matters.', 'Verify the improvement works, and measure again (a new RPN, a lower count of near misses).')
        + h('Ways to prevent') + ul('<b>Error-proofing (poka-yoke):</b> a design that prevents the mistake or makes it immediately obvious. Examples: a fixture that fits one way, a form that will not submit with a blank required field, a hold that blocks release until a record is marked complete.', '<b>Procedure change:</b> add or reorder a step, make a check part of the work, and update the work instruction and training.', '<b>Better detection:</b> catch the failure earlier, close to where it happens.')
        + p('Order of strength: remove the chance of error, make it hard, make it obvious, then detect it. Reminders and training alone are the weakest.'),
    example_title='A second setting: a forklift near-miss',
    example=p('Near-miss reports show forklifts and pedestrians meeting at a blind corner twice a month. No one has been hurt. Preventive action: a convex mirror and a painted walkway (detection), and later a stop line with a light (stronger). After three months, no near misses were reported.')
        + h('The realistic mistake') + p('A notice is posted: \u201cWatch for forklifts.\u201d Near misses continue.')
        + h('The correction') + p('Change the layout so that people and trucks do not meet in the blind spot, then track near misses to confirm.'),
    data=tbl('FMEA entry: inspection record missing at release (%s)' % SIM, ['', 'Severity', 'Occurrence', 'Detection', 'RPN'], [('Before', 9, 5, 6, _r0), ('After: release is blocked until the record is marked complete', 9, 2, 3, '?')]),
    nums_intro='<p>Work out the new RPN and how much risk fell.</p>',
    nums=[num('n_new', 'New RPN', _r1, 0, 'Multiply 9, 2 and 3.'), num('n_drop', 'Reduction in RPN as a share of the old RPN', round(100 * (_r0 - _r1) / _r0, 1), 0.06, 'Old minus new, divided by old, times 100.', '%')],
    checked='new RPN %d; reduction %.1f%%.' % (_r1, 100 * (_r0 - _r1) / _r0),
    decide=('prev', 'Which is the strongest preventive action for \u201cshipment released without its inspection record\u201d?', [('a', 'A. A reminder email to all packers.'), ('b', 'B. A release step that cannot be completed until the record is marked complete.'), ('c', 'C. A poster at the packing bench.')], 'b',
            {'a': 'Relies on memory and attention.', 'b': 'Right: the system will not let the shipment go without the record.', 'c': 'Relies on memory.'}),
    write=('Choose a possible failure from your own work. Describe the preventive action, rank its strength (remove, make hard, make obvious, detect, remind) and say how you would check it worked. Four or five lines.',
           p('\u201cPossible failure: the wrong gas cylinder connected to a furnace. Action: fit different connector sizes for each gas so the wrong one cannot be connected (remove the chance). Check: audit that the connectors are in place and that no adapters are used, and track near misses for six months.\u201d'),
           rub3(('r1', 'Action targets the failure itself', ('A reminder only', 'Partly', 'Removes or blocks the failure')), ('r2', 'Strength ranked correctly', ('No', 'Named', 'Named and justified')), ('r3', 'Check that it worked', ('None', 'Vague', 'A measure and a period')))),
    check=[('Preventive action is taken:', [('a', 'Before a failure occurs.'), ('b', 'After a failure.'), ('c', 'Only after an audit.')], 'a', {'a': 'Right.', 'b': 'That is corrective action.', 'c': 'No.'}),
           ('Which is poka-yoke?', [('a', 'A connector that only fits one way.'), ('b', 'A poster.'), ('c', 'A weekly meeting.')], 'a', {'a': 'Right.', 'b': 'A reminder.', 'c': 'Not error-proofing.'}),
           ('RPN goes from 270 to 54. The reduction is:', [('a', '80%'), ('b', '20%'), ('c', '216%')], 'a', {'a': '(270 \u2212 54) / 270 = 80%.', 'b': 'This is the share that remains.', 'c': 'Not possible.'}),
           ('Which is the strongest kind of preventive action?', [('a', 'Removing the chance of error.'), ('b', 'Reminding people.'), ('c', 'Training only.')], 'a', {'a': 'Right.', 'b': 'Weak.', 'c': 'Weak on its own.'}),
           ('How do you verify a preventive action worked?', [('a', 'Measure again: near misses, RPN, defect rate.'), ('b', 'Assume it did.'), ('c', 'Ask for opinions.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'Weak evidence.'})],
    assign='Walk through a process and find one step where a mistake is possible but has not happened. How could it be made impossible?',
    review='Which of your current controls depends on someone remembering?',
    terms=[('Preventive action', 'Action taken to stop a potential failure from occurring.'), ('Poka-yoke', 'Error-proofing by design.')])

# ---------------------------------------------------------------- IV.E Distributions and variation
_dly = [4, 5, 3, 6, 4, 5, 4, 3, 5, 4, 6, 5, 4, 3, 5, 4, 14, 5, 4, 3]
_dm = sum(_dly) / len(_dly); _ds = st.stdev(_dly); _ucl = _dm + 3 * _ds; _lcl = max(0, _dm - 3 * _ds); _out = sum(1 for x in _dly if x > _ucl or x < _lcl)
add(key=('IV', 'E'), slug='distributions-and-kinds-of-variation', title='Distributions and kinds of variation', level='Understand', minutes=40,
    summary='Recognise normal and binomial data, skew and two humps, and tell common cause from special cause variation.',
    hook='Is today\u2019s spike a signal or noise?',
    scenario='Late shipments run at three to six a day. On one day there were fourteen. The manager wants a root cause investigation. The team lead says days like that happen.',
    predict=('which is right?', [('a', 'Any value far from the average needs an investigation.'), ('b', 'It depends on whether the value is outside what the normal day-to-day scatter would produce.'), ('c', 'Never investigate a single day.')], 'Keep your answer. The lesson gives a rough rule for telling signal from noise.'),
    objective='Define and distinguish normal and binomial distributions and the effect of skew and bimodal shapes, and describe common cause and special cause variation. Level: Understand.',
    learn=h('Why the tool matters, and when it fails') + p('Data has a shape, and the shape affects what you can say. And all processes vary, but not all variation needs the same response. Mixing up the two kinds leads either to chasing noise or to ignoring signals.')
        + h('Distributions') + ul('<b>Normal:</b> a symmetric bell. Measurements such as length or time often look like this. About 68% of values fall within one standard deviation of the mean, 95% within two and 99.7% within three.', '<b>Binomial:</b> counts of \u201cyes or no\u201d outcomes in a fixed number of trials, such as the number of defective units in a sample of 50. The shape depends on the defect rate and the sample size.', '<b>Skewed:</b> a long tail on one side. Waiting times often are. The mean sits towards the tail, so use the median as well.', '<b>Bimodal:</b> two humps. Usually two different processes or conditions mixed together, such as two machines or two shifts. Separate them before analysing.')
        + h('Common cause and special cause') + ul('<b>Common cause variation:</b> the natural scatter built into the process. It is always there, it is predictable within limits, and reducing it means changing the system.', '<b>Special cause variation:</b> a change from outside the usual system, such as a broken tool or a new material batch. It shows up as a point or pattern outside the usual scatter. Find and remove the cause.')
        + p('A rough rule: a value more than three standard deviations from the mean is unlikely to be common cause. Control charts (covered later in this course) use this idea with better formulas.'),
    example_title='A second setting: an ATM that runs out of cash',
    example=p('A machine dispenses an average of 190 withdrawals a day, standard deviation 12. A day with 260 withdrawals is almost six standard deviations above average. A day with 205 is just over one, so it is ordinary. The 260 day was a payday plus a holiday, a special cause that was explained.')
        + h('The realistic mistake') + p('Treating every above-average day as a trend and changing the refill schedule each time.')
        + h('The correction') + p('Respond to ordinary days by changing the system, if at all, and respond to the special day by finding out what happened.'),
    data=tbl('Late shipments per day for 20 days (%s)' % SIM, ['Day'] + [str(i + 1) for i in range(20)], [('Late',) + tuple(_dly)]),
    nums_intro='<p>Use all 20 values. Round the mean to one decimal and the limit to one decimal. Rough upper limit = mean + 3 \u00d7 sample standard deviation.</p>',
    nums=[num('n_m', 'Mean', round(_dm, 1), 0.06, 'Add all 20 values and divide by 20.', 'per day'), num('n_u', 'Rough upper limit (mean + 3 SD)', round(_ucl, 1), 0.06, 'Calculate the sample standard deviation and take the mean plus three of them.', 'per day'), num('n_o', 'Days outside the limits', _out, 0, 'Count days above the upper limit (the lower limit is zero or below).')],
    checked='mean %.1f; sample SD %.2f; upper limit %.1f; days outside: %d.' % (_dm, _ds, _ucl, _out),
    decide=('cc', 'The 14-late-shipment day is above the rough upper limit. What is the best response?', [('a', 'A. Treat as normal scatter.'), ('b', 'B. Treat as a possible special cause and ask what was different that day.'), ('c', 'C. Redesign the whole process.')], 'b',
            {'a': 'It is beyond what the usual scatter would produce.', 'b': 'Right: look for a specific cause, such as a carrier failure or a system outage.', 'c': 'The other 19 days look ordinary. Do not redesign for one day.'}),
    write=('Three or four sentences. The manager asks whether to investigate the 14-late day, and whether the usual 3 to 6 is acceptable. How do you answer?',
           p('\u201cThe 14-day is well beyond the usual scatter (the rough limit is about %.1f), so I would look for a specific cause, such as a carrier failure that day. The 3 to 6 range is common cause variation. If it is not acceptable, reducing it means changing the process itself, not investigating individual days.\u201d' % _ucl),
           rub3(('r1', 'Separates the two kinds of variation', ('No', 'Mentions both', 'Applies each to the data')), ('r2', 'Uses the limit', ('No', 'Mentions', 'Quotes it')), ('r3', 'Different actions for each', ('No', 'Partly', 'Investigate the spike, change the system for the scatter')))),
    check=[('Common cause variation is:', [('a', 'The natural scatter of a stable process.'), ('b', 'A broken tool.'), ('c', 'A mistake by an operator.')], 'a', {'a': 'Right.', 'b': 'This is special cause.', 'c': 'Not necessarily.'}),
           ('Two humps in a histogram usually suggest:', [('a', 'Two processes or conditions mixed together.'), ('b', 'A perfect process.'), ('c', 'A bad gauge only.')], 'a', {'a': 'Separate them.', 'b': 'No.', 'c': 'Not necessarily.'}),
           ('Number of defective units in a sample of 50 follows approximately a:', [('a', 'Binomial distribution.'), ('b', 'Normal distribution of lengths.'), ('c', 'Bimodal distribution.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Roughly what share of normal data falls within two standard deviations of the mean?', [('a', 'About 95%'), ('b', 'About 50%'), ('c', 'About 68%')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'This is one standard deviation.'}),
           ('To reduce common cause variation you:', [('a', 'Change the system.'), ('b', 'Blame the operator.'), ('c', 'Wait.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Plot a month of daily counts from your area. Find the mean and mark mean \u00b1 3 SD. Is any point outside?',
    review='What did you find out about the points outside, or why was nothing outside?',
    terms=[('Common cause', 'Natural scatter in a stable process.'), ('Special cause', 'Variation from a specific, identifiable source.'), ('Bimodal', 'Having two humps.'), ('Binomial', 'The pattern of counts of yes/no outcomes in a fixed number of trials.')])

# ---------------------------------------------------------------- IV.F Correlation and regression
_x = [10, 12, 14, 16, 18, 20, 22, 24]; _y = [3, 4, 4, 6, 7, 7, 9, 10]
_mx = sum(_x) / 8; _my = sum(_y) / 8
_sxy = sum((a - _mx) * (b - _my) for a, b in zip(_x, _y)); _sxx = sum((a - _mx) ** 2 for a in _x); _syy = sum((b - _my) ** 2 for b in _y)
_r = _sxy / (_sxx * _syy) ** 0.5; _b1 = _sxy / _sxx; _b0 = _my - _b1 * _mx
add(key=('IV', 'F'), slug='correlation-and-regression', title='Correlation and regression', level='Understand', minutes=40,
    summary='Read a scatter diagram, a correlation coefficient and a fitted line, and say what they do not prove.',
    hook='Do scratches rise with line speed?',
    scenario='Operators say that scratches go up when the line runs faster. Management says it is the material. You have a few weeks of data on speed and scratches per 100 units.',
    predict=('if the data shows scratches rising with speed, does that prove speed causes them?', [('a', 'Yes.'), ('b', 'No. Something else may drive both, or the relationship may be chance.'), ('c', 'Yes, if the line is straight.')], 'Keep your answer. Correlation is evidence of a pattern. A cause needs more.'),
    objective='Describe how correlation shows a relationship between variables and how regression predicts an outcome, without claiming more than the data shows. Level: Understand.',
    learn=h('Why the tool matters, and when it fails') + p('Improvement often asks whether one thing moves with another. A scatter diagram shows it, correlation measures how strongly, and regression fits a line you can use for prediction. They fail when correlation is read as cause, when the line is used outside the range of the data, or when a few points drive the result.')
        + h('Terms') + ul('<b>Scatter diagram:</b> one measure on each axis, one dot per observation.', '<b>Correlation coefficient (r):</b> a number from \u22121 to +1. Close to +1: both rise together. Close to \u22121: one rises as the other falls. Near 0: no straight-line relationship. It does not say how steep the line is.', '<b>Regression line:</b> the straight line that best fits, written y = b0 + b1 \u00d7 x. b1 is the slope: the change in y for one unit of x. b0 is the intercept: the predicted y at x = 0, often outside the data.')
        + h('Cautions') + ul('<b>Correlation is not causation.</b> Ice cream sales and sunburn rise together because of sun, not because one causes the other.', '<b>Stay inside the data.</b> The line says nothing about speeds you never ran.', '<b>Look at the plot.</b> The same r can come from very different patterns, including a curve.', '<b>r squared</b> is the share of the variation in y that the line explains.'),
    example_title='A second setting: overtime and errors',
    example=p('Errors per week rise with overtime hours, r = 0.82. That means they move together. It does not show that overtime causes errors: both may rise in busy weeks, when new orders and unfamiliar products increase.')
        + h('The realistic mistake') + p('The plan is to cut overtime, and errors do not change, because the busy-week pressure stayed.')
        + h('The correction') + p('Use the correlation to prompt a question, then test it: compare errors in busy and quiet weeks at the same overtime, or trial an overtime cap in one area.'),
    data=tbl('Line speed (units per minute) and scratches per 100 units, eight runs (%s)' % SIM, ['Run', '1', '2', '3', '4', '5', '6', '7', '8'], [('Speed',) + tuple(_x), ('Scratches',) + tuple(_y)]),
    nums_intro='<p>Round r to two decimals, the slope to two decimals and the prediction to one decimal.</p>',
    nums=[num('n_r', 'Correlation coefficient r', round(_r, 2), 0.011, 'Use a calculator or spreadsheet function for correlation.'), num('n_b', 'Slope (extra scratches per 100 units for one more unit per minute)', round(_b1, 2), 0.011, 'Slope = sum of (x \u2212 mean x)(y \u2212 mean y) divided by the sum of (x \u2212 mean x) squared.'), num('n_p', 'Predicted scratches at a speed of 15', round(_b0 + _b1 * 15, 1), 0.11, 'Intercept plus slope times 15.')],
    checked='r = %.3f; slope %.3f; intercept %.3f; prediction at 15 = %.2f.' % (_r, _b1, _b0, _b0 + _b1 * 15),
    decide=('cor', 'r = 0.98 between speed and scratches over speeds of 10 to 24. A manager wants to run at 30 and predicts the scratches from the line. What is the best response?', [('a', 'A. Fine: the correlation is very strong.'), ('b', 'B. The data does not cover speed 30. Test at 30 on a small scale, or at least say the prediction is outside the data.'), ('c', 'C. Correlation is meaningless.')], 'b',
            {'a': 'A strong correlation inside the range does not extend outside it.', 'b': 'Right: extrapolation is a risk.', 'c': 'It is useful, within limits.'}),
    write=('Three or four sentences. What can you say, and what can you not say, about speed and scratches from this data?',
           p('\u201cScratches rise as speed rises: r is about %.2f, about %.2f more scratches per 100 units for each extra unit per minute, over speeds of 10 to 24. That does not prove speed causes them. Material or operator differences may have changed along with speed. I would run a short controlled trial at two speeds on the same material to check, and I would not predict beyond 24.\u201d' % (_r, _b1)),
           rub3(('r1', 'Describes the relationship with numbers', ('No', 'Direction only', 'r and slope')), ('r2', 'Does not claim cause', ('Claims cause', 'Hints', 'States that it is not proof, and why')), ('r3', 'Stays inside the data', ('No', 'Partly', 'Names the range and proposes a test')))),
    check=[('r = \u22120.9 means:', [('a', 'A strong tendency: as one rises the other falls.'), ('b', 'No relationship.'), ('c', 'A weak positive relationship.')], 'a', {'a': 'Right.', 'b': 'This would be about 0.', 'c': 'The sign is negative and the size is large.'}),
           ('Correlation shows that:', [('a', 'Two variables move together.'), ('b', 'One causes the other.'), ('c', 'The data is accurate.')], 'a', {'a': 'Right.', 'b': 'It does not show cause.', 'c': 'It does not check accuracy.'}),
           ('The slope of a regression line is:', [('a', 'The change in y for one unit of x.'), ('b', 'The average of y.'), ('c', 'The range of x.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Why be careful predicting outside the data range?', [('a', 'The relationship may change there.'), ('b', 'It is illegal.'), ('c', 'It is always wrong.')], 'a', {'a': 'You have no evidence about it.', 'b': 'No.', 'c': 'Not always, but unsupported.'}),
           ('r near 0 means:', [('a', 'No straight-line relationship.'), ('b', 'No relationship of any kind.'), ('c', 'A perfect fit.')], 'a', {'a': 'A curve could still exist.', 'b': 'A curved relationship can give r near 0.', 'c': 'No.'})],
    assign='Find two measures in your area that you think move together. Plot ten pairs. What does the picture show?',
    review='What else could explain the pattern?',
    terms=[('Correlation coefficient', 'A number from \u22121 to +1 measuring the strength of a straight-line relationship.'), ('Regression', 'Fitting a line to predict one measure from another.'), ('Scatter diagram', 'A plot of one measure against another.')])

# ---------------------------------------------------------------- IV.G Hypothesis testing
add(key=('IV', 'G'), slug='hypothesis-testing-words', title='The language of hypothesis testing', level='Understand', minutes=35,
    summary='Use the terms null and alternative, type I and II error, p-value and power correctly.',
    hook='Is the improvement real, or luck?',
    scenario='A new fixture is tried on 40 parts. Scrap falls from 8% to 5%. The sponsor asks: \u201cIs that real, or could it be chance?\u201d',
    predict=('what does a p-value of 0.03 tell you?', [('a', 'The probability that the new fixture works is 97%.'), ('b', 'If the fixture did nothing, a result at least this extreme would happen about 3% of the time.'), ('c', 'The fixture reduces scrap by 3%.')], 'Keep your answer. A p-value is a statement about the data under the assumption of no effect.'),
    objective='Define and distinguish the null and alternative hypotheses, type I and type II errors, p-value and power. Level: Understand.',
    learn=h('Why the tool matters, and when it fails') + p('Samples vary. Two samples from the same process will differ by chance. A test asks whether the difference you saw is bigger than chance would usually produce. It fails when it is run on poor data, when the wrong question is tested, when a small p-value is read as a big effect, or when many tests are run and only the \u201csignificant\u201d one is reported.')
        + h('The words') + ul('<b>Null hypothesis (H0):</b> nothing has changed, there is no difference. It is what you assume until the data argues against it.', '<b>Alternative hypothesis (H1):</b> there is a difference (or an improvement). It is what you hope to show.', '<b>Significance level (alpha):</b> the risk of a false alarm you are willing to accept, often 0.05.', '<b>p-value:</b> how likely a result at least this extreme is, if H0 were true. A small p-value is evidence against H0. It is not the probability that H0 is true.', '<b>Type I error:</b> concluding there is a difference when there is none (a false alarm). Its probability is alpha.', '<b>Type II error:</b> concluding there is no difference when there is one (a miss).', '<b>Power:</b> the probability of detecting a real difference of a given size. More data and larger differences give more power.')
        + h('Reading a result') + p('If p is below alpha, reject H0. If p is above alpha, you did not find enough evidence. That is not proof that nothing changed, because the sample may have been too small. Also ask whether the size of the change matters in practice. A tiny but \u201csignificant\u201d change may not be worth acting on.'),
    example_title='A second setting: an incoming inspection',
    example=p('A supplier says a new coating cut returns. Of 200 parts with the old coating, 14 failed. Of 200 with the new, 8 failed. A two-proportion test gives p of about 0.19.')
        + h('The realistic mistake') + p('The buyer says \u201cp is above 0.05, so the coating does nothing\u201d.')
        + h('The correction') + p('The honest statement: this sample is not enough to show a difference. A difference of 3% versus 7% could well be real (4% versus 7% here), and a larger sample would have more power to tell. Decide how big a change matters, then plan a sample large enough to detect it.'),
    data=tbl('Scrap results (%s)' % SIM, ['Fixture', 'Parts', 'Scrapped', 'Scrap rate'], [('Old', 40, 3, '8% (rounded)'), ('New', 40, 2, '5%')]),
    nums_intro='<p>Think about what alpha means over many tests.</p>',
    nums=[num('n_fp', 'Tests on changes that do nothing: how many false alarms do you expect in 200 such tests at alpha = 0.05?', 10, 0, 'Two hundred times 0.05.'), num('n_fp2', 'At alpha = 0.01?', 2, 0, 'Two hundred times 0.01.')],
    checked='200 \u00d7 0.05 = 10; 200 \u00d7 0.01 = 2.',
    decide=('p', 'A test gives p = 0.03 with alpha = 0.05. Which conclusion is right?', [('a', 'A. The data gives evidence against the null: it is unlikely to see this big a difference by chance alone.'), ('b', 'B. There is a 3% chance the new fixture does nothing.'), ('c', 'C. The new fixture is 97% effective.')], 'a',
            {'a': 'Right: reject the null at the 5% level.', 'b': 'The p-value is not the probability that the null is true.', 'c': 'This mixes up p-value and effectiveness.'}),
    write=('Three or four sentences. The sponsor asks whether the scrap improvement from 8% to 5% on 40 parts is real. What would you say?',
           p('\u201cForty parts is a very small sample: three scrapped against two is one part of difference, and that could easily be chance. I would not call it real yet. If a 3-point drop matters, we should decide how many parts we need to detect it with good power, and run that many. I would also check that the two groups used the same material.\u201d'),
           rub3(('r1', 'Recognises the small sample', ('No', 'Hints', 'Says so with the actual counts')), ('r2', 'Does not say proved or disproved', ('Claims either', 'Hedged', 'Careful about what the data supports')), ('r3', 'Next step', ('None', 'Vague', 'Plans a sample size or a check')))),
    check=[('A type I error is:', [('a', 'Concluding there is a difference when there is none.'), ('b', 'Missing a real difference.'), ('c', 'A calculation error.')], 'a', {'a': 'A false alarm.', 'b': 'This is type II.', 'c': 'No.'}),
           ('The null hypothesis usually says:', [('a', 'There is no difference or no effect.'), ('b', 'There is a big improvement.'), ('c', 'The sample is large.')], 'a', {'a': 'Right.', 'b': 'This is the alternative.', 'c': 'No.'}),
           ('A p-value of 0.40 means:', [('a', 'The data does not give enough evidence against the null.'), ('b', 'The null is proved.'), ('c', 'The sample was perfect.')], 'a', {'a': 'Right. It does not prove the null.', 'b': 'No.', 'c': 'No.'}),
           ('Power is:', [('a', 'The probability of detecting a real difference of a given size.'), ('b', 'The size of the machine.'), ('c', 'The p-value.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('What usually increases power?', [('a', 'A larger sample.'), ('b', 'A smaller sample.'), ('c', 'A different colour chart.')], 'a', {'a': 'More data detects smaller differences.', 'b': 'The opposite.', 'c': 'No.'})],
    assign='Think of a decision made on a small comparison. How many observations were there? Could chance explain it?',
    review='How big a difference would matter in practice?',
    terms=[('Null hypothesis', 'The assumption of no difference or effect.'), ('p-value', 'How likely a result at least this extreme is if the null were true.'), ('Type I error', 'A false alarm.'), ('Type II error', 'A miss.'), ('Power', 'The chance of detecting a real difference.')])

# ---------------------------------------------------------------- V.A Improvement techniques
_cost, _sav = 18000, 1500
add(key=('V', 'A'), slug='improvement-techniques', title='Improvement techniques', level='Understand', minutes=35,
    summary='Tell kaizen from a kaizen blitz, run a PDCA cycle, and test a proposal with a simple cost-benefit analysis.',
    hook='Small steps, a week of focus, or a business case?',
    scenario='The team has an idea that works in a pilot. Different people suggest a week-long event, a series of small trials, or a proposal to buy equipment. Which fits, and does it pay?',
    predict=('what should come before buying equipment?', [('a', 'A cost-benefit check.'), ('b', 'A press release.'), ('c', 'Nothing. It is obviously good.')], 'Keep your answer. Even good ideas need a simple payback check.'),
    objective='Define and distinguish kaizen and a kaizen blitz, describe the PDCA cycle, and explain how cost-benefit analysis is used in the Improve phase. Level: Understand.',
    learn=h('Why the tool matters, and when it fails') + p('Finding a good idea is half the work. The other half is trying it safely, learning, and showing it is worth the cost. These tools fail when an event ends with a list of actions nobody owns, when trials change many things at once, or when the benefit is a hope and not a number.')
        + h('Kaizen and the kaizen blitz') + ul('<b>Kaizen:</b> continuous, small, everyday improvement by the people doing the work.', '<b>Kaizen blitz (event):</b> a short, focused team effort, often three to five days, to improve one process. People are released from normal work, make changes during the event and report results. Follow-up is the weak point: assign owners and dates before people leave.')
        + h('PDCA (plan, do, check, act)') + ul('<b>Plan:</b> define the change, the measure and the prediction.', '<b>Do:</b> try it on a small scale.', '<b>Check:</b> compare the results with the prediction. What was learned?', '<b>Act:</b> adopt, adapt or drop it, and plan the next cycle.')
        + h('Cost-benefit analysis') + p('Compare what a change costs with what it returns. A simple version: <b>payback period</b> = cost divided by saving per period. A <b>benefit-cost ratio</b> = total benefit over a stated period divided by cost. Use hard savings (money that leaves the budget) separately from soft ones (time freed that is not turned into money). State the assumptions, and the period.'),
    example_title='A second setting: a new label printer',
    example=p('A label printer costs 6,000 and saves 400 a month in rework. Payback is 6,000 / 400 = 15 months. Over 24 months the benefit is 9,600, a benefit-cost ratio of 1.6.')
        + h('The realistic mistake') + p('The savings include 10 hours a month of time that will not be redeployed. It is a soft saving counted as cash.')
        + h('The correction') + p('Show hard and soft savings separately. If only the hard savings (rework materials) count, recompute the payback and decide on that.'),
    data=tbl('Proposal: a fixture and training (%s)' % SIM, ['Item', 'Value'], [('One-off cost', 18000), ('Saving per month (hard savings)', 1500)]),
    nums_intro='<p>Assume the saving continues for 36 months.</p>',
    nums=[num('n_pb', 'Payback period', _cost / _sav, 0.06, 'Cost divided by the monthly saving.', 'months'), num('n_tot', 'Total saving over 36 months', _sav * 36, 0, 'Monthly saving times 36.'), num('n_bcr', 'Benefit-cost ratio over 36 months', round(_sav * 36 / _cost, 1), 0.06, 'Total saving divided by cost.')],
    checked='payback %.1f months; 36-month saving %d; ratio %.1f.' % (_cost / _sav, _sav * 36, _sav * 36 / _cost),
    decide=('pdca', 'A pilot on one line shows a 40% reduction in rework. What is the best next step in PDCA terms?', [('a', 'A. Roll it out everywhere at once.'), ('b', 'B. Check the result against the prediction, and plan a second cycle on one more line, adapting what was learned.'), ('c', 'C. Stop. One pilot proves nothing.')], 'b',
            {'a': 'One pilot is thin evidence. A wider cycle gives more learning at low risk.', 'b': 'Right: check, learn, act, then repeat on a slightly larger scale.', 'c': 'A pilot is evidence, not proof. Keep testing.'}),
    write=('Take an improvement idea from your area. Say how you would run one PDCA cycle (plan, do, check, act) on a small scale, with a measure and a prediction. Five or six lines.',
           p('\u201cPlan: put the shipping documents in a clear pocket on each pallet, to cut missed paperwork from 6 per week to 2. Do: one dock, two weeks. Check: count missed paperwork per week and ask the drivers. Act: if it falls as predicted, extend to a second dock and adjust the pocket size if drivers report problems.\u201d'),
           rub3(('r1', 'Prediction and measure', ('None', 'One of them', 'Both')), ('r2', 'Small scale', ('Large', 'Unclear', 'A limited trial')), ('r3', 'Check and act steps', ('Missing', 'Partly', 'Both explicit')))),
    check=[('What does PDCA stand for?', [('a', 'Plan, do, check, act.'), ('b', 'Prepare, deliver, close, audit.'), ('c', 'Pay, document, control, approve.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('A kaizen blitz is:', [('a', 'A short, focused team event to improve one process.'), ('b', 'A permanent committee.'), ('c', 'A software package.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Cost 10,000, saving 500 a month. Payback?', [('a', '20 months'), ('b', '5 months'), ('c', '50 months')], 'a', {'a': '10,000 / 500 = 20.', 'b': 'Invert.', 'c': 'No.'}),
           ('What is the usual weak point of a kaizen event?', [('a', 'Following up on the actions.'), ('b', 'Having too much energy.'), ('c', 'Starting.')], 'a', {'a': 'Name owners and dates before it ends.', 'b': 'No.', 'c': 'No.'}),
           ('Why separate hard and soft savings?', [('a', 'Hard savings change the budget. Soft ones do not unless time is redeployed.'), ('b', 'They are the same.'), ('c', 'To make the report longer.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Take a small change you would like to make. Write it as a PDCA plan with a measure and a prediction.',
    review='What would make you drop the idea?',
    terms=[('Kaizen', 'Continuous small improvement by the people doing the work.'), ('PDCA', 'Plan, do, check, act.'), ('Payback period', 'Cost divided by saving per period.')])

# ---------------------------------------------------------------- V.B Control
_sg = [[10.1, 9.9, 10.0, 10.2, 9.8], [10.0, 10.1, 9.9, 10.1, 10.0], [9.9, 10.2, 10.0, 9.8, 10.1], [10.2, 10.0, 10.1, 9.9, 10.0], [10.0, 9.8, 10.1, 10.0, 9.9]]
_xb = [sum(s) / 5 for s in _sg]; _R = [max(s) - min(s) for s in _sg]
_gm = sum(_xb) / 5; _rb = sum(_R) / 5; _A2, _D4 = 0.577, 2.114
_ucl = _gm + _A2 * _rb; _lcl = _gm - _A2 * _rb; _ucr = _D4 * _rb
add(key=('V', 'B'), slug='keeping-the-gain', title='Keeping the gain', level='Understand', minutes=45,
    summary='Use a control plan, X-bar and R charts, document control and SOPs to hold an improvement.',
    hook='It worked in the pilot. Will it still work in six months?',
    scenario='The new release check cut errors by 70%. Six months from now the team will have moved on, two packers will have left and the check will have been quietly shortened. How do you make the gain last?',
    predict=('what keeps an improvement in place?', [('a', 'A manager\u2019s reminder.'), ('b', 'A documented method, monitoring with limits, and a named owner who responds to signals.'), ('c', 'Hope.')], 'Keep your answer. Without a plan, processes drift back. The tools below make the new way the standard way.'),
    objective='Describe the importance of a control plan, how X-bar and R charts monitor a process, why changes are documented and communicated, and the purpose of work instructions and SOPs. Level: Understand.',
    learn=h('Why the tool matters, and when it fails') + p('Most improvements fade. The controls that hold them are boring and necessary. They fail when they are written once and never used, when the limits are guesses, when nobody owns the response, or when a chart is drawn and not looked at.')
        + h('Control plan') + p('A short table: for each key characteristic, what is measured, how, how often, by whom, the limits, and what to do when it goes outside them (the reaction plan), and who owns it.')
        + h('X-bar and R charts') + p('Take small samples (subgroups) at regular intervals, for example five parts every hour. Plot each subgroup\u2019s mean on the X-bar chart (is the centre moving?) and each subgroup\u2019s range on the R chart (is the spread changing?). Limits: centre line = the grand mean of the subgroup means. Upper and lower control limits = grand mean \u00b1 A2 \u00d7 average range. For R chart, UCL = D4 \u00d7 average range. For subgroups of five, A2 = 0.577 and D4 = 2.114 (standard published constants). A point outside the limits, or a clear pattern, signals special cause variation. Control limits come from the process, not from the customer\u2019s specification.')
        + h('Document control and SOPs') + ul('<b>Document control:</b> one current version of each document, a record of who changed what and when, and old versions removed from use. Tell everyone affected.', '<b>Work instruction:</b> the detail of how to do one task.', '<b>Standard operating procedure (SOP):</b> the written steps for a whole activity, the same way each time. Write them with the people who do the work, and review them.'),
    example_title='A second setting: filling weights',
    example=p('Five bags are weighed each hour. Subgroup means 25.1, 25.0, 25.2, 24.9 and 25.0 kg, average range 0.3 kg. Grand mean 25.04; X-bar limits 25.04 \u00b1 0.577 \u00d7 0.3 = 24.87 to 25.21 kg. A mean of 25.3 would signal a special cause.')
        + h('The realistic mistake') + p('The team uses the customer\u2019s tolerance (24.5 to 25.5 kg) as chart limits and never sees a signal until bags are already out of tolerance.')
        + h('The correction') + p('Use control limits calculated from the process. They warn you when the process changes, long before it threatens the specification.'),
    data=tbl('Five subgroups of five measurements in mm (%s)' % SIM, ['Subgroup', 'Readings', 'Mean', 'Range'], [(i + 1, ', '.join('%.1f' % v for v in s), '%.2f' % m, '%.1f' % r) for i, (s, m, r) in enumerate(zip(_sg, _xb, _R))]),
    nums_intro='<p>Use A2 = 0.577 and D4 = 2.114 for subgroups of five.</p>',
    nums=[num('n_gm', 'Grand mean of the subgroup means', round(_gm, 3), 0.0006, 'Average the five means.', 'mm'), num('n_rb', 'Average range', round(_rb, 2), 0.006, 'Average the five ranges.', 'mm'), num('n_ucl', 'X-bar upper control limit', round(_ucl, 3), 0.0006, 'Grand mean plus A2 times the average range.', 'mm'), num('n_lcl', 'X-bar lower control limit', round(_lcl, 3), 0.0006, 'Grand mean minus A2 times the average range.', 'mm'), num('n_ucr', 'R chart upper control limit', round(_ucr, 3), 0.0006, 'D4 times the average range.', 'mm')],
    checked='grand mean %.3f; average range %.2f; X-bar limits %.3f to %.3f; R-chart UCL %.3f.' % (_gm, _rb, _lcl, _ucl, _ucr),
    decide=('cc', 'The next subgroup mean is 10.25 mm. What does the chart say?', [('a', 'A. Nothing. It is inside the customer\u2019s tolerance of \u00b10.5 mm.'), ('b', 'B. It is above the upper control limit. Treat it as a signal and follow the reaction plan.'), ('c', 'C. Update the limits to include it.')], 'b',
            {'a': 'Control limits and tolerances are different. The chart is warning of a change before the tolerance is threatened.', 'b': 'Right: look for what changed, and act per the reaction plan.', 'c': 'Limits are recalculated after a process change is confirmed, not to hide a signal.'}),
    write=('Write a four-line control plan for one improvement in your area: what is measured, how often, the limit and the reaction, and who owns it.',
           p('\u201cMeasure: percentage of shipments released with a verified inspection record. How: weekly audit of 30 shipments by the quality clerk. Limit: 100%; any miss triggers a review of that order\u2019s release the same day. Reaction: the shift supervisor reviews the case, the clerk records it, and the process owner reviews all misses monthly.\u201d'),
           rub3(('r1', 'Measure, method and frequency', ('Missing', 'Some', 'All three')), ('r2', 'Limit and reaction', ('Neither', 'One', 'Both')), ('r3', 'Named owner', ('No', 'A department', 'A role with the authority to act')))),
    check=[('A control chart point outside the limits suggests:', [('a', 'Possible special cause variation.'), ('b', 'A perfect process.'), ('c', 'A bad chart.')], 'a', {'a': 'Look for what changed.', 'b': 'No.', 'c': 'Not necessarily.'}),
           ('X-bar chart monitors:', [('a', 'The centre of the process.'), ('b', 'The spread.'), ('c', 'The cost.')], 'a', {'a': 'Right.', 'b': 'That is the R chart.', 'c': 'No.'}),
           ('Control limits are based on:', [('a', 'The process\u2019s own variation.'), ('b', 'The customer\u2019s tolerance.'), ('c', 'The manager\u2019s wish.')], 'a', {'a': 'Right.', 'b': 'No: that is the specification.', 'c': 'No.'}),
           ('Why control documents?', [('a', 'So everyone uses the current version, and changes are recorded.'), ('b', 'To create paperwork.'), ('c', 'To hide mistakes.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('What does a reaction plan say?', [('a', 'What to do and who acts when a measure goes outside its limit.'), ('b', 'Who to blame.'), ('c', 'The history of the project.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Pick an improvement made in your area in the past year. Is it still in place? What holds it, and what could undo it?',
    review='Who owns the reaction when the measure goes wrong?',
    terms=[('Control plan', 'A table of what is measured, how, limits, reaction and owner.'), ('X-bar chart', 'A chart of subgroup means over time.'), ('R chart', 'A chart of subgroup ranges over time.'), ('SOP', 'Standard operating procedure.')])
