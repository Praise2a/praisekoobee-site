"""Black Belt course, batch 4: Part V (Measure). Original wording, invented data (Prairie Works)."""
import math, statistics as st
from scipy import stats as S
from yc_base import *

LESSONS = []
def add(**k): LESSONS.append(k)
def Q(q, opts, key, fb): return (q, opts, key, fb)

# ================================================================ V.A process characteristics
MIN_AVAIL, DEMAND = 450, 90
_takt = MIN_AVAIL / DEMAND
STEPS = [('Cut', 3.0, 4.0, 0.96), ('Weld', 4.5, 5.0, 0.92), ('Grind', 2.0, 2.5, 0.97), ('Inspect and pack', 1.5, 2.0, 0.90)]   # touch, cycle, first-pass yield
_rty = math.prod(s[3] for s in STEPS); _touch = sum(s[1] for s in STEPS)
WIP, THR = 42, 6.0    # units, units per hour
_lead = WIP / THR; _lead_min = _lead * 60; _pce = 100 * _touch / _lead_min
_start = 100 / _rty; _hid = _start - 100
_bott = max(STEPS, key=lambda s: s[2])
assert round(_takt, 1) == 5.0 and _bott[0] == 'Weld' and round(_rty, 4) == 0.771 and round(_lead, 1) == 7.0, (_rty, _lead)
add(key=('V', 'A'), slug='process-flow-and-yield', title='Process flow metrics, rolled throughput yield and the hidden factory', level='Apply', minutes=55,
    summary='Compute takt, lead time, process cycle efficiency and rolled yield, and size the hidden factory.',
    hook='Every step passes 90 percent. How many units come out?',
    scenario='A Prairie Works line has four steps. Each looks acceptable alone, but the line starts far more units than it ships.',
    objective='Use WIP, work in queue, touch time, cycle time, takt time and throughput to find a constraint, apply Little\u2019s law, compute rolled throughput yield, and size the hidden factory. Level: Analyze.',
    learn=h('Why the tool matters, and when it fails') + p('Flow metrics show where time and material wait. They fail when only the last step\u2019s yield is reported, when touch time is mistaken for lead time, and when rework is counted as normal.')
        + tbl('Flow metrics', ['Metric', 'Meaning', 'How to use it'], [('WIP', 'All units in the process but not finished', 'More WIP means longer lead time'), ('Work in queue', 'The part of WIP waiting for a step', 'Count by step to find the constraint'), ('Touch time', 'Time a unit is actually worked on', 'Usually the value-added part'), ('Cycle time', 'Time between successive units leaving a step', 'The slowest step sets the pace'), ('Takt time', 'Available time divided by customer demand', 'Compare each cycle time with takt'), ('Throughput', 'Units completed per unit time', 'Needed for Little\u2019s law'), ('Lead time', 'Time from entering to leaving', 'WIP divided by throughput')])
        + ul('<b>Little\u2019s law:</b> average WIP = throughput \u00d7 lead time, for a stable process.', '<b>Process cycle efficiency:</b> touch time divided by lead time. Values below 10 percent are common before improvement.', '<b>First-pass yield (FPY):</b> units passing a step without rework or scrap, divided by units entering it.', '<b>Rolled throughput yield (RTY):</b> the product of the FPYs of every step. It is the chance a unit goes through with no rework.', '<b>Hidden factory:</b> the capacity spent on rework, re-inspection, expediting and scrap that no report calls a defect.')
        + p('A step whose cycle time exceeds takt cannot meet demand. Fix the constraint, then re-check, because the constraint moves.'),
    example_title='A second setting: a billing team',
    example=p('A billing team passes four checks with first-pass yields of 95, 90, 98 and 92 percent. RTY is about 77 percent, so 23 invoices in every 100 are touched twice or more even though no check looks bad.')
        + h('The realistic mistake') + p('The manager reports the 92 percent of the last check as the team\u2019s quality.')
        + h('The correction') + p('Report RTY, because that is what the customer\u2019s order experienced.'),
    data=tbl('Steps (%s)' % SIM, ['Step', 'Touch time, min', 'Cycle time, min', 'First-pass yield'], STEPS) + p('Available time per shift %d minutes; customer demand %d units a shift; WIP on the line %d units; throughput %.1f units an hour.' % (MIN_AVAIL, DEMAND, WIP, THR)),
    nums_intro='<p>Minutes to one decimal; yield as a decimal to four places; percentages to one decimal.</p>',
    nums=[num('n_tk', 'Takt time, min per unit', round(_takt, 1), 0.06, 'Available time / demand.'), num('n_rty', 'Rolled throughput yield', round(_rty, 4), 0.00006, 'Product of the four FPYs.'), num('n_l', 'Lead time by Little\u2019s law, hours', round(_lead, 1), 0.06, 'WIP / throughput.'), num('n_t', 'Total touch time, min', _touch, 0, ''), num('n_p', 'Process cycle efficiency, %', round(_pce, 1), 0.06, 'Touch time / lead time.', '%'), num('n_s', 'Units to start to ship 100 good with no rework', round(_start, 1), 0.06, '100 / RTY.'), num('n_h', 'Units of hidden factory per 100 shipped', round(_hid, 1), 0.06, '')],
    checked='takt %.1f; bottleneck %s (cycle %.1f > takt); RTY %.4f; lead %.1f h; touch %.1f; PCE %.1f%%; start %.1f; hidden %.1f.' % (_takt, _bott[0], _bott[2], _rty, _lead, _touch, _pce, _start, _hid),
    decide=('dd', 'Weld has a cycle time of 5.0 minutes, equal to takt, and the lowest FPY after Inspect. Where does the next improvement effort go?', [('a', 'A. The step with the most WIP in the queue ahead of it, which is the constraint, then its yield.'), ('b', 'B. Cut, because it is first.'), ('c', 'C. Add inspectors.')], 'a',
            {'a': 'Right: find the constraint and fix its flow and yield first.', 'b': 'Order does not decide priority.', 'c': 'Inspection adds a hidden step, not value.'}),
    write=('Four or five sentences. Report the line\u2019s true performance to the plant manager.',
           p('\u201cThe line meets takt only at the weld step, which has no spare capacity. The rolled throughput yield is 77 percent, so the line starts about 130 units to ship 100 and spends the difference on rework and re-inspection. Lead time is seven hours against 11 minutes of touch time, a process cycle efficiency of about 2.6 percent. I recommend working on weld flow and weld yield first, and reporting RTY weekly alongside the final inspection rate.\u201d'),
           rub3(('r1', 'Uses RTY, not final yield', ('No', 'Mentioned', 'Quantified')), ('r2', 'Identifies the constraint', ('No', 'Named', 'With the takt comparison')), ('r3', 'Specific recommendation', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Flow record by step.', cols=['Step', 'Touch time', 'Cycle time', 'Queue ahead (units)', 'FPY', 'Cycle \u2265 takt?'], rows=5, req=4),
    check=[Q('Little\u2019s law relates:', [('a', 'WIP, throughput and lead time.'), ('b', 'Cost, volume and price.'), ('c', 'Takt and demand only.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('RTY is:', [('a', 'The product of first-pass yields.'), ('b', 'The final inspection yield.'), ('c', 'The average of the yields.')], 'a', {'a': 'Right.', 'b': 'That ignores rework upstream.', 'c': 'An average overstates it.'}),
           Q('A step with cycle time above takt:', [('a', 'Cannot meet demand.'), ('b', 'Is fine.'), ('c', 'Has no queue.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('The hidden factory is:', [('a', 'Capacity spent on rework and expediting.'), ('b', 'A second plant.'), ('c', 'Idle machines.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('Process cycle efficiency is:', [('a', 'Touch time divided by lead time.'), ('b', 'Takt divided by cycle.'), ('c', 'Throughput divided by WIP.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'That is the reciprocal of lead time.'})],
    assign='Count WIP by step in your own process for one day. Find the queue that is longest.',
    review='Did the longest queue sit where you expected?',
    terms=[('WIP', 'Units in the process but not finished.'), ('Takt time', 'Available time divided by demand.'), ('RTY', 'The product of first-pass yields.'), ('Hidden factory', 'Capacity spent on rework and re-inspection.')])

# ================================================================ V.B data collection
_zs, _sig, _E = 1.96, 4.2, 1.0
_n1 = math.ceil((_zs * _sig / _E) ** 2)
_p0, _E2 = 0.10, 0.04
_n2 = math.ceil(_zs ** 2 * _p0 * (1 - _p0) / _E2 ** 2)
STR = [('Day shift', 3200), ('Evening shift', 2000), ('Night shift', 800)]
_tot = sum(n for _, n in STR); _alloc = [round(_n2 * n / _tot) for _, n in STR]
SC = [('Part number', 'Nominal'), ('Customer rating 1 to 5', 'Ordinal'), ('Temperature in degrees C', 'Interval'), ('Mass in grams', 'Ratio'), ('Pass / fail', 'Nominal'), ('Defects per unit', 'Ratio')]
assert _n1 == 68 and _n2 == 217 and _alloc == [116, 72, 29], (_n1, _n2, _alloc)
add(key=('V', 'B'), slug='data-collection-and-sampling', title='Data types, measurement scales, sampling and sample size', level='Apply', minutes=50,
    summary='Pick the data type and scale, choose a sampling method, and size a sample for a mean or a proportion.',
    hook='How many do we need to check?',
    scenario='The team needs to estimate a mean cycle time and the share of defective units. The data collection plan must say what to measure, how, and how many.',
    objective='Classify data and scales, choose a sampling plan, size samples for a mean and for a proportion, and write a data collection plan. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('Data collection plans decide what the analysis can say. They fail when the measure is vague, when the sample is whatever was handy, and when nobody agreed on the operational definition of a defect.')
        + tbl('Scales', ['Scale', 'What it allows', 'Example'], [('Nominal', 'Names only', 'Part number'), ('Ordinal', 'Order, not distance', 'Rating 1 to 5'), ('Interval', 'Order and equal distance, no true zero', 'Temperature in degrees C'), ('Ratio', 'Order, distance and a true zero', 'Mass, time, count')])
        + ul('<b>Continuous (variable) data</b> can take any value in a range. <b>Discrete data</b> is counted or classified: attribute (pass/fail), count and ordinal.', '<b>Sampling:</b> random (each unit equally likely), systematic (every k-th), stratified (a sample from each group in proportion), cluster (sample whole groups). Use stratified when groups differ.', '<b>Sample size for a mean:</b> n = (z\u00d7\u03c3 / E)\u00b2, with \u03c3 an estimate from history and E the margin of error. Round up.', '<b>Sample size for a proportion:</b> n = z\u00b2 p (1 \u2212 p) / E\u00b2. With no estimate of p, use 0.5, which gives the largest n.', '<b>Data collection plan:</b> what, operational definition, source, who collects, how, when, how many, and how it will be checked.')
        + p('A larger sample reduces random error. It does not fix bias, so the sample method matters more than the size.'),
    example_title='A second setting: a clinic',
    example=p('A clinic wants the share of patients waiting over 20 minutes, to within 5 points at 95 percent confidence, with a guess of 30 percent. n = 1.96\u00b2 \u00d7 0.3 \u00d7 0.7 / 0.05\u00b2 = 322.7, so 323 patients, drawn across all days and times.')
        + h('The realistic mistake') + p('The clinic samples only Monday mornings.')
        + h('The correction') + p('Stratify by day and time period so the sample represents the week.'),
    data=p('Cycle time: historical standard deviation %.1f minutes, margin of error \u00b1%.1f minutes, 95 percent confidence (z = %.2f). Proportion defective: prior estimate %.2f, margin of error \u00b1%.2f. Units made: ' % (_sig, _E, _zs, _p0, _E2) + ', '.join('%s %s' % (a, format(b, ',')) for a, b in STR) + ' (%s).' % SIM),
    nums_intro='<p>Sample sizes are rounded up to whole units.</p>',
    nums=[num('n_a', 'Sample size to estimate the mean cycle time', _n1, 0, '(z\u03c3/E)\u00b2, rounded up.'), num('n_b', 'Sample size to estimate the proportion defective', _n2, 0, 'z\u00b2p(1\u2212p)/E\u00b2, rounded up.'), num('n_c', 'Stratified allocation, day shift', _alloc[0], 0, 'Share of units \u00d7 total, rounded.'), num('n_d', 'Stratified allocation, evening shift', _alloc[1], 0, ''), num('n_e', 'Stratified allocation, night shift', _alloc[2], 0, '')],
    checked='n (mean) %d; n (proportion) %d; allocation %s for total %d (rounding gives %d).' % (_n1, _n2, _alloc, _n2, sum(_alloc)),
    decide=('dd', 'Which is the right scale for a customer rating of 1 to 5?', [('a', 'A. Ordinal: the order is real, but the gaps may not be equal.'), ('b', 'B. Ratio.'), ('c', 'C. Nominal.')], 'a',
            {'a': 'Right.', 'b': 'There is no true zero and no equal gaps.', 'c': 'It has an order.'}),
    write=('Four or five sentences. Describe the sampling plan for the defect proportion and one way it could go wrong.',
           p('\u201cI will inspect 217 units drawn across the three shifts in proportion to volume: 116 days, 72 evenings and 29 nights, chosen at random times within each shift. The estimate holds only if the inspectors judge defects by the same definition, so I will write an operational definition with photos and check two inspectors on the first 20 units. If the night shift has a different defect pattern, 29 units will give a wide interval for that shift alone, and I will say so.\u201d'),
           rub3(('r1', 'Sample size correct', ('No', 'Close', 'Exact')), ('r2', 'Sampling method fits the groups', ('No', 'Mentioned', 'Explained')), ('r3', 'Names a risk', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Data collection plan.', cols=['Measure', 'Operational definition', 'Type and scale', 'Source and who', 'Sample size and method', 'When'], rows=4, req=3),
    check=[Q('A temperature in degrees Celsius is on which scale?', [('a', 'Interval'), ('b', 'Ratio'), ('c', 'Nominal')], 'a', {'a': 'Right: zero is arbitrary.', 'b': 'Kelvin would be ratio.', 'c': 'No.'}),
           Q('With no estimate of p, a conservative sample size uses p of:', [('a', '0.5'), ('b', '0.1'), ('c', '1.0')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('Stratified sampling is best when:', [('a', 'Groups differ from each other.'), ('b', 'All units are the same.'), ('c', 'Speed matters only.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('A larger sample reduces:', [('a', 'Random error, not bias.'), ('b', 'Bias.'), ('c', 'Both.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('An operational definition says:', [('a', 'Exactly how a characteristic is judged or measured.'), ('b', 'Who is to blame.'), ('c', 'The target.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Write an operational definition for one defect in your area. Test it with two people.',
    review='Did the two people agree?',
    terms=[('Operational definition', 'How a characteristic is judged or measured.'), ('Stratified sampling', 'Sampling from each group in proportion.'), ('Ordinal scale', 'Order without equal gaps.'), ('Margin of error', 'Half the width of an interval.')])

# ================================================================ V.C measurement systems
sig_e, sig_o, sig_p, TOL = 0.020, 0.015, 0.090, 0.60
_grr = math.sqrt(sig_e ** 2 + sig_o ** 2); _tv = math.sqrt(_grr ** 2 + sig_p ** 2)
_pgrr = 100 * _grr / _tv; _pt = 100 * 6 * _grr / TOL; _ndc = math.floor(1.41 * sig_p / _grr)
REF = [2, 4, 6, 8, 10]; BIAS = [0.05, 0.02, -0.01, -0.04, -0.08]
_sl, _ic = [float(x) for x in __import__('numpy').polyfit(REF, BIAS, 1)]
_avgb = st.mean(BIAS)
K = [[42, 6], [10, 42]]; _n = 100; _po = (K[0][0] + K[1][1]) / _n
_pe = ((K[0][0] + K[0][1]) * (K[0][0] + K[1][0]) + (K[1][0] + K[1][1]) * (K[0][1] + K[1][1])) / _n ** 2
_kap = (_po - _pe) / (1 - _pe)
assert round(_pgrr, 1) == 26.8 and round(_pt, 1) == 25.0 and _ndc == 5 and round(_kap, 3) == 0.681 and round(_sl, 3) == -0.016, (_pgrr, _pt, _ndc, _kap, _sl)
add(key=('V', 'C'), slug='measurement-system-analysis', title='Measurement system analysis: gauge R&R, bias, linearity and attribute agreement', level='Evaluate', minutes=60,
    summary='Judge a gauge from variance components, check bias and linearity, and compute kappa for attribute agreement.',
    hook='Is the gauge the problem?',
    scenario='A Prairie Works gauge is used to accept parts, and the process looks worse than it should. Before changing the process, the Black Belt must find out whether the measurement system is fit for the job.',
    objective='Compute %GRR, precision-to-tolerance and distinct categories, estimate bias and linearity, and evaluate attribute agreement with kappa. Level: Evaluate.',
    learn=h('Why the tool matters, and when it fails') + p('Every number in the analysis passes through the measurement system. If it is poor, the process looks worse, capable processes look incapable and real improvement is hidden. An MSA study fails when the sample parts do not cover the range, when operators know they are being tested, and when the study is run once and never repeated.')
        + ul('<b>Accuracy:</b> closeness to the true value, with bias (systematic difference) and linearity (bias changing across the range).', '<b>Precision:</b> repeatability (same operator, same part, same gauge) and reproducibility (different operators). Together they give gauge R&R.', '<b>Stability:</b> the system gives the same results over time.', '<b>%GRR</b> = 100 \u00d7 \u03c3(R&R) / \u03c3(total). Below 10 percent is generally acceptable, 10 to 30 percent may be acceptable depending on the use and cost, above 30 percent is not.', '<b>Precision-to-tolerance (P/T)</b> = 6\u03c3(R&R) / tolerance. Use it when judging parts against a specification. The same 10 and 30 percent guidelines are commonly applied.', '<b>Distinct categories:</b> ndc = 1.41 \u00d7 \u03c3(part) / \u03c3(R&R), rounded down. Five or more is the usual minimum.', '<b>Attribute agreement:</b> compare appraisers with each other and with a standard. Kappa corrects the agreement for what chance would produce: \u03ba = (p\u2092 \u2212 p\u2091) / (1 \u2212 p\u2091). Above about 0.75 is usually considered good, and below 0.4 poor.')
        + p('Judge the system against the use. A system that cannot tell good from bad parts near the specification limit fails even if %GRR looks acceptable.'),
    example_title='A second setting: a lab',
    example=p('A lab test has %GRR of 8 percent but a bias of +0.4 units at the high end of the range. The test repeats well and reads systematically high at high values, so results near the upper limit are misclassified. The fix is calibration across the range, not more repeats.')
        + h('The realistic mistake') + p('The lab reports the low %GRR and signs off.')
        + h('The correction') + p('Repeatability and bias are different problems.'),
    data=p('Variance components from a crossed study (%s): repeatability \u03c3 = %.3f, reproducibility \u03c3 = %.3f, part-to-part \u03c3 = %.3f. Tolerance = %.2f.' % (SIM, sig_e, sig_o, sig_p, TOL))
        + tbl('Linearity study: bias at five reference values', ['Reference', 'Average bias'], list(zip(REF, BIAS)))
        + tbl('Attribute agreement, appraiser against a second appraiser, 100 parts', ['', 'B: good', 'B: bad'], [('A: good', 42, 6), ('A: bad', 10, 42)]),
    nums_intro='<p>Percentages to one decimal; the slope to three decimals; kappa to three decimals.</p>',
    nums=[num('n_g', 'Gauge R&R standard deviation', round(_grr, 3), 0.0006, '\u221a(repeatability\u00b2 + reproducibility\u00b2).'), num('n_p', '%GRR (of total variation)', round(_pgrr, 1), 0.06, '', '%'), num('n_pt', 'Precision-to-tolerance, %', round(_pt, 1), 0.06, '6\u03c3(R&R) / tolerance.', '%'), num('n_nd', 'Number of distinct categories', _ndc, 0, '1.41 \u00d7 \u03c3part / \u03c3R&R, rounded down.'), num('n_sl', 'Linearity slope (bias per unit of reference)', round(_sl, 3), 0.0006, 'Least-squares line through the five points.'), num('n_po', 'Observed agreement p\u2092', _po, 0, ''), num('n_pe', 'Chance agreement p\u2091', round(_pe, 4), 0.00006, ''), num('n_k', 'Kappa', round(_kap, 3), 0.0006, '')],
    checked='\u03c3 R&R %.4f; total %.4f; %%GRR %.1f; P/T %.1f; ndc %d; slope %.4f; average bias %.3f; po %.2f pe %.4f kappa %.3f.' % (_grr, _tv, _pgrr, _pt, _ndc, _sl, _avgb, _po, _pe, _kap),
    decide=('dd', '%GRR is 26.8 percent, P/T is 25 percent and ndc is 5. What is a sensible conclusion?', [('a', 'A. Acceptable without conditions.'), ('b', 'B. Marginal: it may be usable if the cost of a better gauge is high and the risk is low, but it should be improved before using it to make close capability or acceptance decisions.'), ('c', 'C. Reject and buy a new gauge today.')], 'b',
            {'a': 'It is in the middle band, not below 10 percent.', 'b': 'Right.', 'c': 'The middle band calls for judgement about cost and risk.'}),
    write=('Four or five sentences. Report the study to the quality manager and say what to do next.',
           p('\u201cThe gauge R&R is 26.8 percent of total variation and 25 percent of the tolerance, and it can distinguish five categories. That is marginal. Bias changes from +0.05 at the low end to \u22120.08 at the high end, a slope of \u22120.016 per unit, so the gauge reads differently across the range. I recommend calibrating across the range first, then repeating the study. Until then, parts within 0.1 of a limit should be re-measured before a decision. The inspectors\u2019 agreement is a kappa of 0.68, acceptable but short of 0.75, so I would add a boundary sample set for training.\u201d'),
           rub3(('r1', 'Interprets %GRR, P/T and ndc together', ('One', 'Two', 'All three')), ('r2', 'Notes bias or linearity', ('No', 'Mentioned', 'Quantified')), ('r3', 'Specific next step', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='MSA summary.', cols=['Measure', 'Result', 'Guideline', 'Acceptable?', 'Action'], rows=5, req=4),
    check=[Q('Reproducibility is variation between:', [('a', 'Operators.'), ('b', 'Repeated readings by one operator.'), ('c', 'Parts.')], 'a', {'a': 'Right.', 'b': 'That is repeatability.', 'c': 'That is part-to-part variation.'}),
           Q('Linearity describes:', [('a', 'Bias that changes across the range.'), ('b', 'Variation over time.'), ('c', 'Agreement between appraisers.')], 'a', {'a': 'Right.', 'b': 'That is stability.', 'c': 'No.'}),
           Q('Kappa corrects agreement for:', [('a', 'Chance.'), ('b', 'Bias.'), ('c', 'Cost.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('The number of distinct categories should be at least:', [('a', '5'), ('b', '2'), ('c', '1')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('P/T compares gauge variation to:', [('a', 'The tolerance.'), ('b', 'The mean.'), ('c', 'Process variation only.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'That is %GRR.'})],
    assign='Run a small repeatability check on one gauge in your area. Report the range of repeated readings on one part.',
    review='Was the result what the operators expected?',
    terms=[('Gauge R&R', 'Repeatability and reproducibility combined.'), ('Bias', 'A systematic difference from the true value.'), ('Kappa', 'Agreement corrected for chance.'), ('Linearity', 'How bias changes across the range.')])

# ================================================================ V.D basic statistics
X = [41.2, 43.5, 39.8, 44.1, 42.7, 40.9, 45.3, 41.8, 43.0, 42.2, 44.6, 40.3]
_m, _sd, _med = st.mean(X), st.stdev(X), st.median(X); _se = _sd / math.sqrt(len(X))
_t = S.t.ppf(0.975, len(X) - 1); _lo, _hi = _m - _t * _se, _m + _t * _se
SIG, NN = 4.2, 36
_se2 = SIG / math.sqrt(NN); _pz = 1 - S.norm.cdf((44.0 - 42.0) / _se2)
_q = sorted(X); import numpy as _np
_q1, _q3 = _np.percentile(X, [25, 75])
assert round(_m, 2) == 42.45 and round(_sd, 3) > 0, (_m, _sd)
add(key=('V', 'D'), slug='basic-statistics', title='Basic statistics: summaries, the central limit theorem and valid conclusions', level='Apply', minutes=55,
    summary='Summarize a sample, build a confidence interval, use the central limit theorem, and separate enumerative from analytic studies.',
    hook='Twelve numbers, and a decision',
    scenario='A Black Belt has twelve cycle time readings and must say what the process average is, with a statement of how sure they are.',
    objective='Compute and interpret descriptive statistics, build a t-based confidence interval, apply the central limit theorem to the sampling distribution of a mean, and distinguish enumerative from analytic studies. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('Statistics turns a small amount of data into a defensible statement about a process. It fails when the sample is not representative, when the process was not stable while the data was taken, and when the result is reported without a statement of its uncertainty.')
        + ul('<b>Population and sample:</b> parameters (\u03bc, \u03c3) describe a population; statistics (x\u0305, s) describe a sample.', '<b>Centre and spread:</b> mean, median, mode; range, variance, standard deviation, interquartile range. Use the median and IQR when data is skewed or has outliers.', '<b>Standard error of the mean:</b> s / \u221an. It shrinks with the square root of the sample size, so four times the data halves it.', '<b>Central limit theorem:</b> the sampling distribution of the mean approaches normal as n grows, whatever the shape of the population, with mean \u03bc and standard deviation \u03c3/\u221an.', '<b>Confidence interval for a mean (\u03c3 unknown):</b> x\u0305 \u00b1 t \u00d7 s/\u221an, with n \u2212 1 degrees of freedom. The 95 percent describes the method: about 95 percent of such intervals contain the true mean.', '<b>Graphs:</b> histogram for shape, box plot for spread and outliers, run chart for time order, scatter plot for pairs. Look before computing.', '<b>Enumerative vs analytic:</b> an enumerative study describes a fixed population. An analytic study predicts a process over time, so it depends on the process being stable. Most improvement work is analytic.')
        + p('Check normality only where the method needs it. For means with a reasonable n the CLT often carries the load; for individual values and capability it does not.'),
    example_title='A second setting: a hospital lab',
    example=p('A lab takes 12 turnaround times, mean 42.5 minutes and standard deviation 1.9. The standard error is 0.55, and the 95 percent interval is about 41.2 to 43.7. The lab says the average is between 41 and 44 minutes, not that every sample will be 42.5.')
        + h('The realistic mistake') + p('The lab reports the mean alone.')
        + h('The correction') + p('A mean without an interval hides how much to trust it.'),
    data=p('Twelve cycle times in minutes (%s): ' % SIM + ', '.join(str(x) for x in X) + '. Separately: individual cycle times have \u03c3 = %.1f minutes and a long-run mean of 42.0; samples of %d are taken.' % (SIG, NN)),
    nums_intro='<p>Two decimals.</p>',
    nums=[num('n_m', 'Sample mean', round(_m, 2), 0.006, ''), num('n_md', 'Median', round(_med, 2), 0.006, ''), num('n_s', 'Sample standard deviation', round(_sd, 2), 0.006, 'n \u2212 1 in the denominator.'), num('n_se', 'Standard error of the mean', round(_se, 2), 0.006, ''), num('n_lo', 'Lower 95% confidence limit', round(_lo, 2), 0.006, 't = %.3f with 11 degrees of freedom.' % _t), num('n_hi', 'Upper 95% confidence limit', round(_hi, 2), 0.006, ''), num('n_s2', 'Standard error of a mean of 36 (\u03c3 = 4.2)', round(_se2, 2), 0.006, ''), num('n_pz', 'Probability a mean of 36 exceeds 44.0, if the true mean is 42.0', round(_pz, 3), 0.0006, 'Use the sampling distribution.')],
    checked='mean %.3f median %.2f sd %.3f se %.3f t %.3f CI (%.2f, %.2f); IQR %.2f to %.2f; se36 %.2f; P(mean>44) %.4f.' % (_m, _med, _sd, _se, _t, _lo, _hi, _q1, _q3, _se2, _pz),
    decide=('dd', 'The 95 percent interval is 41.4 to 43.6. What does it mean?', [('a', 'A. 95 percent of individual cycle times fall inside it.'), ('b', 'B. The method used gives an interval that contains the true mean about 95 percent of the time; this one is our best estimate of where it lies.'), ('c', 'C. There is a 95 percent chance the next reading lies inside it.')], 'b',
            {'a': 'That would be a prediction interval or tolerance interval, which is much wider.', 'b': 'Right.', 'c': 'It describes the mean, not the next reading.'}),
    write=('Four or five sentences. Report the cycle time to the plant manager and say what it does not tell them.',
           p('\u201cFrom twelve readings the average cycle time is 42.5 minutes, and the 95 percent interval for the true average is about 41.4 to 43.6. Individual units vary far more than that: they run from about 40 to 45 minutes. The estimate assumes the process was stable during the readings, which a run chart supports but twelve points cannot prove. I would take another set next week before changing the standard.\u201d'),
           rub3(('r1', 'Interval, not just a mean', ('No', 'Mentioned', 'Correct')), ('r2', 'Distinguishes mean from individuals', ('No', 'Hinted', 'Clear')), ('r3', 'States an assumption', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Summary statistics.', cols=['Statistic', 'Value', 'What it tells us', 'Limit of what it tells us'], rows=6, req=4),
    check=[Q('The standard error of the mean:', [('a', 'Shrinks with the square root of n.'), ('b', 'Does not depend on n.'), ('c', 'Equals the standard deviation.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('The central limit theorem says the sampling distribution of the mean:', [('a', 'Approaches normal as n grows.'), ('b', 'Is always the population shape.'), ('c', 'Has the same spread as individuals.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('An analytic study:', [('a', 'Predicts a process over time.'), ('b', 'Counts a fixed lot.'), ('c', 'Needs no stability.')], 'a', {'a': 'Right.', 'b': 'That is enumerative.', 'c': 'It depends on stability.'}),
           Q('For skewed data, a better centre is the:', [('a', 'Median.'), ('b', 'Range.'), ('c', 'Mode of one point.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('A t interval is used when:', [('a', '\u03c3 is unknown and estimated from the sample.'), ('b', '\u03c3 is known.'), ('c', 'The sample is large only.')], 'a', {'a': 'Right.', 'b': 'Then use z.', 'c': 'No.'})],
    assign='Take 12 readings from your own process. Report the mean with its interval.',
    review='What did the interval tell you that the mean alone did not?',
    terms=[('Standard error', 'The standard deviation of a sample mean.'), ('Confidence interval', 'A range from a method that contains the true value a stated share of the time.'), ('Central limit theorem', 'Sample means approach a normal distribution.'), ('Analytic study', 'A study to predict process behaviour over time.')])

# ================================================================ V.E probability
p_def, p_hit, p_fa = 0.03, 0.90, 0.05
_pf = p_hit * p_def + p_fa * (1 - p_def); _ppv = p_hit * p_def / _pf
_b0 = S.binom.pmf(0, 20, 0.03); _b2 = 1 - S.binom.cdf(1, 20, 0.03)
LAM = 2.5; _p1 = S.poisson.cdf(1, LAM); _p5 = 1 - S.poisson.cdf(4, LAM)
MU, SD, LIM = 50.0, 2.0, 53.5; _pn = 1 - S.norm.cdf((LIM - MU) / SD); _z = (LIM - MU) / SD
assert round(_ppv, 4) == 0.3576 and round(_b0, 4) == 0.5438, (_ppv, _b0)
add(key=('V', 'E'), slug='probability-and-distributions', title='Probability: conditional probability, binomial, Poisson and normal', level='Apply', minutes=55,
    summary='Use Bayes\u2019 rule on an inspection result, and pick and compute the right distribution.',
    hook='The inspection says defective. How likely is it?',
    scenario='An automated inspection flags units. Only three percent are truly defective, and the test is not perfect. The Black Belt must say what a flag means, and how many defects to expect in a sample.',
    objective='Apply addition, multiplication and conditional probability, use Bayes\u2019 rule, and compute binomial, Poisson and normal probabilities. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('Probability is the language of sampling, risk and capability. It fails when a distribution is chosen by habit, when rare events are judged by intuition, and when a test result is read without the base rate.')
        + ul('<b>Addition rule:</b> P(A or B) = P(A) + P(B) \u2212 P(A and B). When A and B cannot both happen (mutually exclusive), the last term is zero and the probabilities simply add.', '<b>Multiplication rule and joint occurrence:</b> P(A and B) = P(A) \u00d7 P(B|A). For independent events P(B|A) = P(B), so P(A and B) = P(A) \u00d7 P(B).', '<b>Complementary probability:</b> P(not A) = 1 \u2212 P(A). It is the quickest route to "at least one": P(at least one defective in 20) = 1 \u2212 (1 \u2212 p)<sup>20</sup> = 1 \u2212 0.97<sup>20</sup> = %.3f, and the multiplication rule is what raises 0.97 to the 20th power.' % (1 - 0.97 ** 20), '<b>Conditional probability:</b> P(A|B) = P(A and B) / P(B).', '<b>Bayes\u2019 rule:</b> P(defective | flagged) = P(flagged | defective) P(defective) / P(flagged), where P(flagged) adds both ways a unit can be flagged.', '<b>Binomial:</b> n independent trials, each with probability p of success. P(x) = C(n, x) p\u02e3 (1 \u2212 p)\u207f\u207b\u02e3. Use for counts of defective units in a sample.', '<b>Poisson:</b> events in a fixed interval at a constant average rate \u03bb. P(x) = e\u207b\u03bb \u03bb\u02e3 / x!. Use for defects per unit or arrivals per hour.', '<b>Normal:</b> continuous, symmetric, with z = (x \u2212 \u03bc)/\u03c3. About 68, 95 and 99.7 percent lie within 1, 2 and 3 \u03c3.', '<b>Others the Black Belt should recognize:</b> hypergeometric (sampling without replacement from a small lot), exponential (time between events), lognormal and Weibull (skewed, life data), and t, chi-square and F (sampling distributions).')
        + h('The rules on the inspection data') + p('Each rule answers a different question about the same inspection (3% defective, 90% of defective units flagged, 5% of good units flagged).')
        + tbl('Probability rules applied to the inspection (%s)' % SIM, ['Question', 'Rule', 'Calculation', 'Answer'],
              [('A unit is defective and flagged', 'Multiplication: P(A) \u00d7 P(B|A)', '0.03 \u00d7 0.90', '%.4f' % (p_def * p_hit)), ('A unit is defective or flagged (or both)', 'Addition, with the overlap taken off', '0.03 + %.4f \u2212 %.4f' % (_pf, p_def * p_hit), '%.4f' % (p_def + _pf - p_def * p_hit)),
               ('A unit is not flagged', 'Complement: 1 \u2212 P(A)', '1 \u2212 %.4f' % _pf, '%.4f' % (1 - _pf)), ('Two units picked independently are both defective', 'Joint occurrence, independent events', '0.03 \u00d7 0.03', '%.4f' % (p_def ** 2)),
               ('A defective unit is flagged by two independent checks', 'Joint occurrence, independent events', '0.90 \u00d7 0.90', '%.2f' % (p_hit ** 2)), ('At least one defective unit in a sample of 20', 'Complement of "none"', '1 \u2212 0.97<sup>20</sup>', '%.4f' % (1 - 0.97 ** 20))])
        + p('Two things to notice. First, the addition rule needs the overlap taken off unless the events are mutually exclusive; adding 0.03 and %.4f without subtracting %.4f would count the flagged defective units twice. Second, the multiplication rule for independent events is only valid when the events really are independent: two checks by the same gage on the same unit are not, because a unit that fools it once is likely to fool it again.' % (_pf, p_def * p_hit))
        + p('Check the conditions before using a model: independence for the binomial, a constant rate for the Poisson, and a roughly symmetric shape for the normal.'),
    example_title='A second setting: a pharmacy',
    example=p('A screening test is 95 percent sensitive with a 4 percent false-positive rate, and the condition affects 1 percent of customers. Of 1,000 customers, 9.5 true cases and 39.6 false alarms are flagged, so only about 19 percent of flags are true cases.')
        + h('The realistic mistake') + p('The pharmacy tells every flagged customer they probably have the condition.')
        + h('The correction') + p('A low base rate makes most flags false, even for a good test.'),
    data=p('Inspection (%s): 3%% of units are defective; the inspection flags 90%% of defective units and wrongly flags 5%% of good units. A sample of 20 units is drawn from a process with p = 0.03. Defects arrive at an average of %.1f per shift. A dimension is normal with mean %.1f and standard deviation %.1f, with an upper limit of %.1f.' % (SIM, LAM, MU, SD, LIM)),
    nums_intro='<p>Probabilities to four places unless shown.</p>',
    nums=[num('n_f', 'P(flagged)', round(_pf, 4), 0.00006, 'Add both ways to be flagged.'), num('n_b', 'P(defective | flagged)', round(_ppv, 4), 0.00006, 'Bayes\u2019 rule.'), num('n_b0', 'Binomial: P(no defective units in 20)', round(_b0, 4), 0.00006, ''), num('n_b2', 'Binomial: P(2 or more defective in 20)', round(_b2, 4), 0.00006, ''), num('n_p1', 'Poisson: P(1 or fewer defects in a shift)', round(_p1, 4), 0.00006, ''), num('n_p5', 'Poisson: P(5 or more defects in a shift)', round(_p5, 4), 0.00006, ''), num('n_z', 'z for the upper limit', round(_z, 2), 0.006, ''), num('n_pn', 'P(dimension exceeds the upper limit)', round(_pn, 4), 0.00006, '')],
    checked='P(flag) %.4f; PPV %.4f; binom P0 %.4f P(>=2) %.4f; Poisson P(<=1) %.4f P(>=5) %.4f; z %.2f; P(exceed) %.4f.' % (_pf, _ppv, _b0, _b2, _p1, _p5, _z, _pn),
    decide=('dd', 'The probability that a flagged unit is truly defective is about 36 percent. What should the team do with flagged units?', [('a', 'A. Scrap all flagged units.'), ('b', 'B. Re-test or inspect them by a second method before scrapping, since most flags are false alarms.'), ('c', 'C. Ignore the flags.')], 'b',
            {'a': 'Most flagged units are good.', 'b': 'Right: a low base rate makes a single flag weak evidence.', 'c': 'The flags still raise the odds from 3 percent to 36 percent.'}),
    write=('Four or five sentences. Explain to an operator why a flag does not mean a unit is bad, without using formulas.',
           p('\u201cOnly three units in a hundred are really bad. The check catches nine in ten of those, but it also flags five in a hundred of the good ones, and there are many more good ones. So of every ten flags, about six are false alarms and four are real. A flag tells us to look again, not to scrap. A second check on flagged units will catch most of the false alarms before they cost us good parts.\u201d'),
           rub3(('r1', 'Explains the base rate', ('No', 'Hinted', 'Clear')), ('r2', 'Uses plain language', ('No', 'Partly', 'Yes')), ('r3', 'Gives an action', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Distribution choice.', cols=['Situation', 'Distribution', 'Parameters', 'Condition to check', 'Probability asked'], rows=4, req=3),
    check=[Q('The binomial applies to:', [('a', 'A count of defective units in n independent trials.'), ('b', 'Defects per unit with no upper limit.'), ('c', 'Time between failures.')], 'a', {'a': 'Right.', 'b': 'That is Poisson.', 'c': 'That is exponential.'}),
           Q('P(A and B) for independent events is:', [('a', 'P(A) \u00d7 P(B).'), ('b', 'P(A) + P(B).'), ('c', 'P(A) \u2212 P(B).')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('A low base rate makes a positive result:', [('a', 'Less likely to be true.'), ('b', 'More likely to be true.'), ('c', 'Irrelevant.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('The Poisson distribution models:', [('a', 'Events in a fixed interval at a constant rate.'), ('b', 'Only continuous data.'), ('c', 'Sample means.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('About what share of a normal distribution lies within 2\u03c3?', [('a', '95 percent'), ('b', '68 percent'), ('c', '99.7 percent')], 'a', {'a': 'Right.', 'b': 'That is 1\u03c3.', 'c': 'That is 3\u03c3.'})],
    assign='Find the base rate for one test or check in your area. Work out the share of flags that are false.',
    review='Were you surprised by the share of false flags?',
    terms=[('Bayes\u2019 rule', 'Updating a probability with new evidence.'), ('Binomial distribution', 'Counts in n independent trials.'), ('Poisson distribution', 'Events at a constant rate in an interval.'), ('z score', 'Distance from the mean in standard deviations.')])

# ================================================================ V.F process capability
USL, LSL, TGT = 12.0, 4.0, 8.0
MEAN, SW, SL = 9.0, 0.60, 0.80    # short-term and long-term sigma
_cp = (USL - LSL) / (6 * SW); _cpk = min((USL - MEAN), (MEAN - LSL)) / (3 * SW)
_pp = (USL - LSL) / (6 * SL); _ppk = min((USL - MEAN), (MEAN - LSL)) / (3 * SL)
_cpm = (USL - LSL) / (6 * math.sqrt(SL ** 2 + (MEAN - TGT) ** 2))
_zl = (USL - MEAN) / SL; _ppm = 1e6 * (1 - S.norm.cdf(_zl)) + 1e6 * S.norm.cdf((LSL - MEAN) / SL)
P0, P50, P99 = 5.1, 8.2, 11.9; _cnp = min((USL - P50) / (P99 - P50), (P50 - LSL) / (P50 - P0))
_att_d, _att_o, _att_n = 18, 5, 2500; _dpmo = 1e6 * _att_d / (_att_o * _att_n)
assert (round(_cp, 2), round(_cpk, 2), round(_pp, 2), round(_ppk, 2), round(_cpm, 2), round(_ppm), round(_cnp, 2), round(_dpmo)) == (2.22, 1.67, 1.67, 1.25, 1.04, 88, 1.03, 1440), (_cp, _cpk, _pp, _ppk, _cpm, _ppm, _cnp, _dpmo)
add(key=('V', 'F'), slug='process-capability-and-performance', title='Process capability: Cp, Cpk, Pp, Ppk, Cpm, non-normal and attribute data', level='Evaluate', minutes=60,
    summary='Compute and compare capability and performance indices, adjust for non-normal data, and convert attribute data to DPMO.',
    hook='Capable on paper, late in practice',
    scenario='A process meets its capability target on a short-term study, but the customer complains of defects. The Black Belt must separate short-term capability from long-term performance and from targeting.',
    objective='Compute Cp, Cpk, Pp, Ppk and Cpm, estimate parts per million out of specification, use a percentile method for non-normal data, and convert defect counts to DPMO. Level: Evaluate.',
    learn=h('Why the tool matters, and when it fails') + p('Capability indices compare the voice of the process to the voice of the customer. They fail when the process is not stable, when data is not normal and the formula assumes it is, when the measurement system is poor, and when one number is quoted without saying which \u03c3 or what sample it came from.')
        + tbl('The indices', ['Index', 'Formula', 'Reads as'], [('Cp', '(USL \u2212 LSL) / 6\u03c3 (short-term)', 'Potential: spread against the tolerance, ignoring centring'), ('Cpk', 'min(USL \u2212 \u03bc, \u03bc \u2212 LSL) / 3\u03c3 (short-term)', 'Actual short-term capability, including centring'), ('Pp, Ppk', 'The same with the overall (long-term) \u03c3', 'Performance over a longer period, including shifts and drifts'), ('Cpm', '(USL \u2212 LSL) / 6\u221a(\u03c3\u00b2 + (\u03bc \u2212 T)\u00b2)', 'Penalizes distance from the target T, not only the limits')])
        + ul('<b>Short-term vs long-term:</b> short-term \u03c3 comes from within-subgroup variation, long-term \u03c3 from all the data. If Ppk is much lower than Cpk, the process is drifting between subgroups.', '<b>PPM:</b> with a normal model, find the tail areas beyond each limit with z = (limit \u2212 \u03bc)/\u03c3 and add them.', '<b>Non-normal data:</b> transform the data, fit the right distribution (Weibull, lognormal), or use a percentile method: Cnpk = min[(USL \u2212 median)/(P99.865 \u2212 median), (median \u2212 LSL)/(median \u2212 P0.135)].', '<b>Attribute data:</b> DPMO = 1,000,000 \u00d7 defects / (units \u00d7 opportunities). A sigma level can be looked up from DPMO, and the conventional 1.5 sigma shift is a convention, not a law.', '<b>Conditions:</b> the process is in statistical control, the data is a rational sample, and the measurement system is adequate.')
        + p('Report which index, which \u03c3, the sample size, and the date. A single Cpk without these is unusable.'),
    example_title='A second setting: a bakery',
    example=p('Loaf weight has limits of 480 to 520 g with a mean of 500 and \u03c3 of 5. Cp = Cpk = 1.33. Long-term \u03c3 including oven changeovers is 8, so Pp = Ppk = 0.83 and about 1.2 percent of loaves are out of specification, though the daily study looked capable.')
        + h('The realistic mistake') + p('The bakery quotes Cpk of 1.33 to the customer.')
        + h('The correction') + p('The customer lives with the long-term spread.'),
    data=p('A characteristic (%s): LSL %.1f, USL %.1f, target %.1f. Process mean %.1f. Short-term \u03c3 = %.2f; long-term \u03c3 = %.2f. Non-normal sample percentiles: P0.135 = %.1f, median = %.1f, P99.865 = %.1f. Attribute study: %d defects found in %s units with %d opportunities each.' % (SIM, LSL, USL, TGT, MEAN, SW, SL, P0, P50, P99, _att_d, format(_att_n, ','), _att_o)),
    nums_intro='<p>Indices to two decimals; PPM to the nearest whole part; DPMO to the nearest whole.</p>',
    nums=[num('n_cp', 'Cp (short-term)', round(_cp, 2), 0.006, ''), num('n_cpk', 'Cpk (short-term)', round(_cpk, 2), 0.006, ''), num('n_pp', 'Pp (long-term)', round(_pp, 2), 0.006, ''), num('n_ppk', 'Ppk (long-term)', round(_ppk, 2), 0.006, ''), num('n_cpm', 'Cpm (long-term \u03c3, target 8)', round(_cpm, 2), 0.006, ''), num('n_ppm', 'Expected PPM out of specification (long-term, normal)', round(_ppm), 1.5, 'Add both tails.'), num('n_cnp', 'Percentile-method Cnpk', round(_cnp, 2), 0.006, ''), num('n_dp', 'DPMO from the attribute study', round(_dpmo), 0.6, '')],
    checked='Cp %.3f Cpk %.3f Pp %.3f Ppk %.3f Cpm %.3f; PPM %.0f; Cnpk %.3f; DPMO %.1f.' % (_cp, _cpk, _pp, _ppk, _cpm, _ppm, _cnp, _dpmo),
    decide=('dd', 'Cp is 2.22 but Cpk is 1.67 (short-term), and the mean is 9 against a target of 8. What is the first fix?', [('a', 'A. Reduce the spread with a new machine.'), ('b', 'B. Re-centre the process toward the target, which costs far less and raises Cpk toward Cp.'), ('c', 'C. Widen the specification.')], 'b',
            {'a': 'The spread is already tight: Cp is well above Cpk.', 'b': 'Right: the gap between Cp and Cpk is the centring loss.', 'c': 'The customer sets the specification.'}),
    write=('Four or five sentences. Report the capability to the customer honestly.',
           p('\u201cThe process potential is Cp 2.22 on the short-term spread, but because it runs one unit above the target the short-term Cpk is 1.67. Over a longer period, including shifts, performance is Pp 1.67 and Ppk 1.25, about 88 parts per million out of specification, and Cpm of 1.04 shows the cost of the off-target mean. The first action is to re-centre. I will repeat the study after the change with at least 25 subgroups and report both short-term and long-term indices.\u201d'),
           rub3(('r1', 'Separates short- and long-term', ('No', 'Mentioned', 'Quantified')), ('r2', 'Identifies centring', ('No', 'Hinted', 'Quantified')), ('r3', 'Next action and re-check', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Capability report.', cols=['Index', 'Value', '\u03c3 used and sample', 'Meaning', 'Action'], rows=5, req=4),
    check=[Q('Cp differs from Cpk because Cpk:', [('a', 'Includes centring.'), ('b', 'Uses a different tolerance.'), ('c', 'Ignores spread.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('Pp uses:', [('a', 'The overall (long-term) \u03c3.'), ('b', 'Only within-subgroup \u03c3.'), ('c', 'The range.')], 'a', {'a': 'Right.', 'b': 'That is Cp.', 'c': 'No.'}),
           Q('Cpm is lower when:', [('a', 'The mean is far from the target.'), ('b', 'The sample is bigger.'), ('c', 'The tolerance widens.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('DPMO is based on:', [('a', 'Defects, units and opportunities.'), ('b', 'Defective units only.'), ('c', 'The mean.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('Capability studies need the process to be:', [('a', 'In statistical control.'), ('b', 'New.'), ('c', 'Normal at all times.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Compute Cp, Cpk, Pp and Ppk for one characteristic. Report the gap between Cpk and Ppk.',
    review='Was the process stable enough for the indices to mean something?',
    terms=[('Cpk', 'Short-term capability including centring.'), ('Ppk', 'Long-term performance including centring.'), ('Cpm', 'A capability index that penalizes distance from target.'), ('DPMO', 'Defects per million opportunities.')])
