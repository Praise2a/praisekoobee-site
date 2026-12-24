"""Black Belt course, batch 7: Part VIII (Control). Original wording, invented data (Prairie Works). Every number comes from code."""
import math
import numpy as np
from scipy import stats as S
from yc_base import *

LESSONS = []
def add(**k): LESSONS.append(k)
def Q(q, opts, key, fb): return (q, opts, key, fb)

# ============================================================ VIII.A-1 variables charts
rng = np.random.default_rng(11)
SUB = [[round(float(v), 1) for v in rng.normal(50.0, 1.2, 4)] for _ in range(12)]
SUB[8] = [round(v + 3.4, 1) for v in SUB[8]]
n = 4; A2, D3, D4, d2 = 0.729, 0.0, 2.282, 2.059
xb = [float(np.mean(s)) for s in SUB]; rg = [max(s) - min(s) for s in SUB]
xbb = float(np.mean(xb)); rb = float(np.mean(rg))
uclx, lclx = xbb + A2 * rb, xbb - A2 * rb; uclr, lclr = D4 * rb, D3 * rb
sig = rb / d2
flag = [i + 1 for i, v in enumerate(xb) if v > uclx or v < lclx]; flagR = [i + 1 for i, v in enumerate(rg) if v > uclr]
assert flag == [9] and flagR == []
keep = [i for i in range(12) if i != 8]
xbb2 = float(np.mean([xb[i] for i in keep])); rb2 = float(np.mean([rg[i] for i in keep]))
uclx2, lclx2 = xbb2 + A2 * rb2, xbb2 - A2 * rb2
arl = 1 / (2 * S.norm.sf(3)); arl_shift = 1 / (S.norm.sf(3 - 1.5 * math.sqrt(n)) + S.norm.cdf(-3 - 1.5 * math.sqrt(n)))
add(key=('VIII', 'A'), slug='xbar-r-chart-and-signals', title='X-bar and R charts, signals and average run length', level='Apply', minutes=60,
    summary='Build an X-bar and R chart from subgroup data, read the signal, and recompute limits properly.',
    hook='One point above the line, and a decision that depends on why',
    scenario='A filling line is sampled four containers every half hour. After twelve subgroups the Black Belt must set limits, decide whether the process is in control, and explain what the chart can and cannot say.',
    objective='Construct X-bar and R charts with the standard constants, identify special-cause signals, recompute limits after removing an assignable cause, and state average run length. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('A control chart separates routine variation from signals that something changed. It fails when subgroups mix different conditions, when limits are replaced by specification limits, and when a point is deleted without finding its cause.')
        + ul('<b>Rational subgrouping:</b> take subgroups so that variation within a subgroup is routine and any special cause shows up between subgroups.', '<b>X-bar chart limits:</b> grand mean \u00b1 A2 \u00d7 mean range. <b>R chart limits:</b> D3 \u00d7 mean range and D4 \u00d7 mean range. For subgroups of 4: A2 = 0.729, D3 = 0, D4 = 2.282, d2 = 2.059.', '<b>Process sigma estimate</b> = mean range / d2. This is within-subgroup variation, not the overall standard deviation.', '<b>Check the R chart first.</b> If spread is unstable the X-bar limits are not meaningful.', '<b>Signals:</b> a point beyond 3 sigma, and run rules such as eight in a row on one side of the centre line, six rising or falling, two of three beyond 2 sigma on one side, four of five beyond 1 sigma, fifteen in a row inside 1 sigma, fourteen alternating, and eight in a row outside 1 sigma. Use them as early warnings and tune which are active.', '<b>Average run length (ARL):</b> with 3-sigma limits and a stable normal process, a false alarm comes about once every 370 points. A real shift is detected faster the larger the subgroup and the shift.', '<b>After an assignable cause is found and removed,</b> recompute limits from the remaining subgroups. Never delete a point only because it is inconvenient.', '<b>Individuals and moving-range charts</b> are used when only one measurement is available per period. EWMA and CUSUM charts detect small sustained shifts that Shewhart charts miss.')
        + p('Control limits tell you what the process is doing. Specification limits tell you what the customer wants. They are different numbers.'),
    example_title='A second setting: a clinic',
    example=p('A clinic charts the mean wait of four patients every hour. A point above the limit coincides with a locum doctor covering for two hours. The cause is found, so the clinic recomputes limits without that hour and adds locum days to the handover checklist.')
        + h('The realistic mistake') + p('The clinic widens the limits so the point is inside.')
        + h('The correction') + p('Limits come from the data when the process is stable, not from the wish to be in control.'),
    data=tbl('Fill weight, four containers per subgroup (%s)' % SIM, ['Subgroup', 'x1', 'x2', 'x3', 'x4', 'Mean', 'Range'], [(i + 1, *SUB[i], round(xb[i], 2), round(rg[i], 1)) for i in range(12)]),
    nums_intro='<p>Two or three decimals as shown. Use A2 = 0.729, D4 = 2.282, d2 = 2.059.</p>',
    nums=[num('n_xbb', 'Grand mean', round(xbb, 2), 0.006, ''), num('n_rb', 'Mean range', round(rb, 3), 0.0006, ''), num('n_ux', 'Upper control limit, X-bar chart', round(uclx, 2), 0.006, 'Grand mean + A2 \u00d7 mean range.'), num('n_lx', 'Lower control limit, X-bar chart', round(lclx, 2), 0.006, ''), num('n_ur', 'Upper control limit, R chart', round(uclr, 2), 0.006, 'D4 \u00d7 mean range.'), num('n_sig', 'Process sigma estimate (mean range / d2)', round(sig, 3), 0.0006, ''), num('n_flag', 'Subgroup number outside the X-bar limits', 9, 0, ''), num('n_ux2', 'Revised UCL for X-bar after removing that subgroup', round(uclx2, 2), 0.006, 'Recompute grand mean and mean range from the other eleven subgroups.')],
    checked='means %s ranges %s; xbb %.4f rbar %.4f UCLx %.3f LCLx %.3f UCLr %.3f sigma %.4f flag %s; revised xbb %.4f rbar %.4f UCLx %.3f LCLx %.3f; ARL 3-sigma %.1f; ARL for a 1.5-sigma shift with n=4 %.2f.' % ([round(v, 2) for v in xb], [round(v, 1) for v in rg], xbb, rb, uclx, lclx, uclr, sig, flag, xbb2, rb2, uclx2, lclx2, arl, arl_shift),
    decide=('dd', 'Subgroup 9 is above the upper limit. The operator says the supplier changed lids that hour. What is the right next step?', [('a', 'A. Delete the point and carry on.'), ('b', 'B. Confirm the cause (the lid change), record it, recompute limits from the other subgroups, and put the lid change on the change log.'), ('c', 'C. Widen the limits to include it.')], 'b',
            {'a': 'Deleting without confirming the cause hides information.', 'b': 'Right.', 'c': 'That defeats the chart.'}),
    write=('Four or five sentences. Report the chart to the line supervisor.',
           p('\u201cThe range chart is stable, so spread is steady at a sigma of about %.2f. The X-bar chart shows one signal, subgroup 9 at %.1f, above the upper limit of %.1f, and it coincides with the supplier lid change. Once that cause is confirmed I recompute the limits from the other eleven subgroups (upper %.1f, lower %.1f). The chart shows that the process is stable apart from that hour; it does not say the product meets specification, which I check against specification limits with a capability study. A false alarm happens about once in %.0f points with these limits.\u201d' % (sig, xb[8], uclx, uclx2, lclx2, arl)),
           rub3(('r1', 'Reads the R chart first', ('No', 'Mentioned', 'Yes')), ('r2', 'Treats the signal correctly', ('No', 'Partly', 'Yes')), ('r3', 'Separates control from capability', ('No', 'Mentioned', 'Explained')))),
    form=dict(kind='table', caption='Control chart limits.', cols=['Chart', 'Centre line', 'Lower limit', 'Upper limit', 'Signals'], rows=3, req=3),
    check=[Q('Check which chart first?', [('a', 'The R chart.'), ('b', 'The X-bar chart.'), ('c', 'Neither.')], 'a', {'a': 'Right: unstable spread invalidates the X-bar limits.', 'b': 'No.', 'c': 'No.'}),
           Q('With 3-sigma limits on a stable normal process, a false alarm occurs about once per:', [('a', '370 points'), ('b', '20 points'), ('c', '10,000 points')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('Process sigma estimated from the range is:', [('a', 'Mean range divided by d2.'), ('b', 'The range of all data.'), ('c', 'A2 times the mean.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('Control limits are based on:', [('a', 'The process data.'), ('b', 'The specification.'), ('c', 'The customer.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('Small sustained shifts are best caught by:', [('a', 'EWMA or CUSUM charts.'), ('b', 'Wider limits.'), ('c', 'Fewer samples.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Take twelve subgroups from your own process. Compute limits and note any signal with its cause.',
    review='What does your subgroup size give you, and what does it cost?',
    terms=[('Rational subgroup', 'A subgroup chosen so only routine variation sits inside it.'), ('Special cause', 'A source of variation that is not part of the routine process.'), ('Average run length', 'The expected number of points before a signal.'), ('Control limits', 'Limits computed from the process data.')])

# ============================================================ VIII.A-2 attribute charts, selection
P = [14, 11, 16, 9, 13, 12, 15, 10, 12, 14, 13, 11, 29, 12, 10, 15, 13, 11, 12, 14]; nn = 200
pbar = sum(P) / (len(P) * nn); sp = math.sqrt(pbar * (1 - pbar) / nn); ucl_p, lcl_p = pbar + 3 * sp, max(0, pbar - 3 * sp)
flag_p = [i + 1 for i, v in enumerate(P) if v / nn > ucl_p or v / nn < lcl_p]
Cc = [6, 4, 7, 5, 3, 8, 5, 6, 4, 7, 5, 9, 6, 2, 5, 7]; cbar = sum(Cc) / len(Cc); ucl_c = cbar + 3 * math.sqrt(cbar); lcl_c = max(0, cbar - 3 * math.sqrt(cbar))
flag_c = [i + 1 for i, v in enumerate(Cc) if v > ucl_c or v < lcl_c]
U = [(12, 40), (9, 35), (15, 52), (7, 30)]; ubar = sum(a for a, _ in U) / sum(b for _, b in U)
ucl_u_30 = ubar + 3 * math.sqrt(ubar / 30)
add(key=('VIII', 'A'), slug='attribute-charts-and-chart-choice', title='Choosing and building p, c and u charts', level='Apply', minutes=55,
    summary='Pick the right chart for the data, compute p and c limits, and handle varying sample sizes.',
    hook='Counts need their own charts',
    scenario='Prairie Works counts defective cartons per day and blemishes per panel. The Black Belt must choose the correct chart for each, set limits, and read the signals.',
    objective='Select a control chart from the data type and sampling scheme, compute p, c and u chart limits, and interpret attribute chart signals. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('A wrong chart gives wrong limits. Attribute charts fail when the area of opportunity is not constant and nobody noticed, and when the limits go below zero and are quietly left that way.')
        + tbl('Choosing the chart', ['Data', 'Question', 'Chart'], [('Measurement, subgroups of 2 to 10', 'Mean and spread over time', 'X-bar and R'), ('Measurement, larger subgroups', 'Mean and spread over time', 'X-bar and s'), ('One measurement per period', 'Individual values', 'Individuals and moving range'), ('Fraction of units defective', 'Share defective', 'p (n varies) or np (n constant)'), ('Count of defects, constant area', 'Defects per unit', 'c'), ('Count of defects, varying area', 'Defects per unit area', 'u')])
        + ul('<b>p chart:</b> centre line p-bar; limits p-bar \u00b1 3\u221a(p-bar(1 \u2212 p-bar)/n). If the lower limit is negative, use zero.', '<b>c chart:</b> centre line c-bar; limits c-bar \u00b1 3\u221ac-bar, for a constant area of opportunity.', '<b>u chart:</b> u-bar = total defects / total units, with limits u-bar \u00b1 3\u221a(u-bar/n) that change with the number of units in each sample.', '<b>Assumptions:</b> p charts assume a binomial pattern; c and u charts assume a Poisson pattern. If counts are overdispersed, limits are too tight and false alarms rise.', '<b>Defect or defective?</b> A defective unit has one or more defects; a unit can have several defects. Use the chart that matches what is counted.', '<b>Pre-control and short-run charts</b> exist for tight tolerances and small batches, but they have limits of their own and need a stable process.')
        + p('Whichever chart is used, a signal is a prompt to look for a cause, not a verdict.'),
    example_title='A second setting: a hospital',
    example=p('A ward charts pressure injuries per 1,000 patient-days. The patient-days change each month, so a u chart is correct and its limits move with the exposure. A c chart would have flagged the busy months for the wrong reason.')
        + h('The realistic mistake') + p('The ward uses a c chart on a count whose exposure changes.')
        + h('The correction') + p('Use a u chart, which divides by the area of opportunity.'),
    data=tbl('Defective cartons in samples of %d per day (%s)' % (nn, SIM), ['Day'] + list(range(1, 21)), [('Defective', *P)]) + tbl('Blemishes per panel, 16 panels (%s)' % SIM, ['Panel'] + list(range(1, 17)), [('Count', *Cc)]) + tbl('Defects and units inspected in four batches (%s)' % SIM, ['Batch', 'Defects', 'Units'], [(i + 1, a, b) for i, (a, b) in enumerate(U)]),
    nums_intro='<p>Four decimals for proportions and limits, two for counts.</p>',
    nums=[num('n_pbar', 'Average proportion defective, p-bar', round(pbar, 4), 0.00006, ''), num('n_ucl', 'UCL for the p chart', round(ucl_p, 4), 0.00006, 'p-bar + 3\u221a(p-bar(1 \u2212 p-bar)/200).'), num('n_flag', 'Day outside the p chart limits', flag_p[0], 0, ''), num('n_cbar', 'Average blemishes per panel, c-bar', round(cbar, 2), 0.006, ''), num('n_uclc', 'UCL for the c chart', round(ucl_c, 2), 0.006, ''), num('n_lclc', 'LCL for the c chart', round(lcl_c, 2), 0.006, 'If negative, use 0.'), num('n_ubar', 'u-bar (defects per unit, all four batches)', round(ubar, 4), 0.00006, 'Total defects / total units.'), num('n_uu', 'UCL of the u chart for a batch of 30 units', round(ucl_u_30, 3), 0.0006, 'u-bar + 3\u221a(u-bar/30).')],
    checked='pbar %.5f sp %.5f UCLp %.5f LCLp %.5f flag %s; cbar %.4f UCLc %.3f LCLc %.3f flag %s; ubar %.5f UCLu(n=30) %.4f.' % (pbar, sp, ucl_p, lcl_p, flag_p, cbar, ucl_c, lcl_c, flag_c, ubar, ucl_u_30),
    decide=('dd', 'The count of defects per batch is recorded, but batch sizes range from 30 to 52 units. Which chart is right?', [('a', 'A. A c chart, because it is a count.'), ('b', 'B. A u chart, because the area of opportunity varies.'), ('c', 'C. An X-bar chart.')], 'b',
            {'a': 'A c chart needs a constant area of opportunity.', 'b': 'Right.', 'c': 'This is count data, not a measurement.'}),
    write=('Four or five sentences. Report the attribute charts to the quality manager.',
           p('\u201cThe carton defect rate averages %.1f percent. Day %d, at %.1f percent, is above the upper limit of %.1f percent and needs a cause, which I will look for in that day\u2019s shift and material records. The blemish count averages %.1f per panel and stays below its upper limit of %.1f, so no signal. Batch sizes vary, so defects per unit goes on a u chart with limits that move with the number of units. I would also check whether the counts spread more than a Poisson pattern would allow, because that would make these limits too tight.\u201d' % (100 * pbar, flag_p[0], 100 * P[flag_p[0] - 1] / nn, 100 * ucl_p, cbar, ucl_c)),
           rub3(('r1', 'Chooses and computes charts correctly', ('No', 'Partly', 'Yes')), ('r2', 'Treats the signal as a prompt', ('No', 'Partly', 'Yes')), ('r3', 'Notes the assumptions', ('No', 'Mentioned', 'Explained')))),
    form=dict(kind='table', caption='Chart choice.', cols=['Data I have', 'Defect or defective?', 'Constant area?', 'Chart', 'Limits'], rows=4, req=3),
    check=[Q('A p chart is for:', [('a', 'The fraction of units defective.'), ('b', 'Measurements.'), ('c', 'Defects per unit area.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'That is u.'}),
           Q('A u chart differs from a c chart because:', [('a', 'Its limits change with the number of units.'), ('b', 'It is for measurements.'), ('c', 'It has no limits.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('If a computed lower limit is negative:', [('a', 'Use zero.'), ('b', 'Use \u22121.'), ('c', 'Discard the chart.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('A defective unit is:', [('a', 'A unit with one or more defects.'), ('b', 'A single defect.'), ('c', 'A good unit.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('c and u charts assume the counts follow:', [('a', 'A Poisson pattern.'), ('b', 'A normal pattern.'), ('c', 'A uniform pattern.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='List three things your process counts. For each, decide defect or defective, and pick the chart.',
    review='Which of your counts has a varying area of opportunity?',
    terms=[('p chart', 'A chart of the fraction defective.'), ('c chart', 'A chart of defects per constant area.'), ('u chart', 'A chart of defects per unit with varying area.'), ('Area of opportunity', 'The amount of product in which defects can occur.')])

# ============================================================ VIII.B TPM and visual controls
MB = 180.0; MR = 4.0
avail = MB / (MB + MR)
MB2, MR2 = 260.0, 3.0; avail2 = MB2 / (MB2 + MR2)
hrs_year = 6000; fail_before = hrs_year / MB; fail_after = hrs_year / MB2
dt_before = fail_before * MR; dt_after = fail_after * MR2
saved = dt_before - dt_after; value = saved * 1800
cost_pm = 22000; payback_pm = cost_pm / value * 12
add(key=('VIII', 'B'), slug='tpm-and-visual-controls', title='Total productive maintenance and visual controls', level='Apply', minutes=50,
    summary='Compute availability from MTBF and MTTR, size the value of better maintenance, and design visual controls.',
    hook='A machine that runs 97 percent of the time can still cost a shift a week',
    scenario='A critical press stops often for short fixes. The Black Belt will use MTBF and MTTR to show what autonomous maintenance and planned maintenance are worth, and design visual controls so the gain does not slip.',
    objective='Describe the elements of TPM, compute availability from MTBF and MTTR, estimate the value of a maintenance improvement, and specify visual controls and standard work that hold the gain. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('TPM puts equipment care in the hands of the people who run it, alongside planned maintenance. It fails when operators are asked to do more without training and time, and when the gain is claimed from a single month.')
        + ul('<b>MTBF</b> (mean time between failures) = operating time / number of failures. <b>MTTR</b> (mean time to repair) = repair time / number of repairs.', '<b>Inherent availability</b> = MTBF / (MTBF + MTTR). It excludes planned stops.', '<b>Elements of TPM:</b> autonomous maintenance by operators, planned maintenance, focused improvement, early equipment management, training, quality maintenance, and safety. The pillars are used to attack the six big losses.', '<b>Autonomous maintenance steps:</b> clean and inspect, fix sources of contamination, set cleaning and lubrication standards, general inspection, and standardize.', '<b>OEE</b> reports the combined effect of availability, performance and quality losses.', '<b>Visual controls</b> make normal and abnormal conditions obvious without asking: floor markings, shadow boards, andon lights, colour-coded limits on gauges, and labelled flow direction.', '<b>Standard operating sheets</b> (work instructions) state steps, time, quality checks and safety, and are revised when the process improves.')
        + p('A visual control only works if somebody acts when it shows abnormal. Decide who, and how fast.'),
    example_title='A second setting: a hospital sterilizing unit',
    example=p('An autoclave fails about once a month and each repair takes three hours. Moving filter changes to the operators\u2019 daily checklist, with a colour-coded gauge range, cuts failures to once every two months. Availability rises and no extra spare is needed.')
        + h('The realistic mistake') + p('The unit adds a spare autoclave and leaves the cause alone.')
        + h('The correction') + p('The cause was a task nobody owned.'),
    data=tbl('Press data (%s)' % SIM, ['Item', 'Before', 'After the TPM programme'], [('MTBF, hours', MB, MB2), ('MTTR, hours', MR, MR2), ('Operating hours per year', hrs_year, hrs_year), ('Value of an hour of press time', '$1,800', '$1,800'), ('One-time programme cost', '', '$22,000')]),
    nums_intro='<p>One or two decimals as shown.</p>',
    nums=[num('n_a1', 'Inherent availability before, %', round(100 * avail, 2), 0.006, 'MTBF / (MTBF + MTTR).', '%'), num('n_a2', 'Inherent availability after, %', round(100 * avail2, 2), 0.006, '', '%'), num('n_f1', 'Failures per year before', round(fail_before, 1), 0.06, 'Hours / MTBF.'), num('n_f2', 'Failures per year after', round(fail_after, 1), 0.06, ''), num('n_d1', 'Repair hours per year before', round(dt_before, 1), 0.06, 'Failures \u00d7 MTTR.'), num('n_d2', 'Repair hours per year after', round(dt_after, 1), 0.06, ''), num('n_val', 'Annual value of the saved hours, $', round(value), 1, ''), num('n_pb', 'Payback, months', round(payback_pm, 1), 0.06, 'Cost / annual value \u00d7 12.')],
    checked='availability %.5f -> %.5f; failures %.2f -> %.2f; repair hours %.2f -> %.2f; saved %.2f h; value $%.0f; payback %.2f months.' % (avail, avail2, fail_before, fail_after, dt_before, dt_after, saved, value, payback_pm),
    decide=('dd', 'The availability gain is real, but the failures after the programme are estimated from three months of data. What do you tell the sponsor?', [('a', 'A. The saving is proven.'), ('b', 'B. The result is promising, stated with its interval or range, and I will track MTBF on a chart for another quarter before booking the savings.'), ('c', 'C. Ignore the data.')], 'b',
            {'a': 'Three months of failures is a small sample for an event that happens every few months.', 'b': 'Right.', 'c': 'No.'}),
    write=('Four or five sentences. Report the maintenance results and the controls that hold them.',
           p('\u201cMTBF rose from %.0f to %.0f hours and MTTR fell from %.0f to %.0f, so inherent availability rose from %.1f to %.1f percent and expected repair hours fell from %.0f to %.0f per year, worth about $%s at $1,800 an hour. The programme paid back in about %.0f months on those figures. I would book it only after another quarter of MTBF data, because failures are rare and three months is a short window. The gain is held by operator checklists with colour-coded gauge ranges, an andon light when the filter pressure leaves the green band, and a revised standard operating sheet for filter changes.\u201d' % (MB, MB2, MR, MR2, 100 * avail, 100 * avail2, dt_before, dt_after, format(round(value), ','), payback_pm)),
           rub3(('r1', 'Computes and interprets availability', ('No', 'Partly', 'Yes')), ('r2', 'Treats the evidence honestly', ('No', 'Mentioned', 'Acted on')), ('r3', 'Specifies controls that hold the gain', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Visual control plan.', cols=['What is controlled', 'Normal looks like', 'Abnormal looks like', 'Who acts', 'Within how long'], rows=4, req=3),
    check=[Q('MTBF is:', [('a', 'Operating time divided by the number of failures.'), ('b', 'Repair time divided by repairs.'), ('c', 'Planned time.')], 'a', {'a': 'Right.', 'b': 'That is MTTR.', 'c': 'No.'}),
           Q('Inherent availability is:', [('a', 'MTBF / (MTBF + MTTR).'), ('b', 'MTTR / MTBF.'), ('c', 'MTBF \u00d7 MTTR.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('Autonomous maintenance is done by:', [('a', 'The operators of the equipment.'), ('b', 'The supplier only.'), ('c', 'Nobody.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('A visual control must have:', [('a', 'A defined response when it shows abnormal.'), ('b', 'A colour only.'), ('c', 'A price tag.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('TPM aims to reduce:', [('a', 'The six big losses.'), ('b', 'The number of operators.'), ('c', 'The customer base.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Pick one machine. Collect two months of failure and repair times and compute MTBF, MTTR and availability.',
    review='Which task on that machine has no clear owner today?',
    terms=[('MTBF', 'Mean time between failures.'), ('MTTR', 'Mean time to repair.'), ('Autonomous maintenance', 'Routine care done by operators.'), ('Andon', 'A visual or audible signal of an abnormal condition.')])

# ============================================================ VIII.C maintain controls
sp0, sp1, sm = 2.0, 1.0, 0.4
pv0 = 100 * sm / math.sqrt(sp0 ** 2 + sm ** 2); pv1 = 100 * sm / math.sqrt(sp1 ** 2 + sm ** 2)
tol = 12.0; ptol0 = 100 * 6 * sm / tol
add(key=('VIII', 'C'), slug='measurement-reanalysis-and-control-plan', title='Re-analysing the measurement system and writing the control plan', level='Apply', minutes=55,
    summary='See why a better process can make the gauge look worse, and put monitoring, diagnosis and reaction in one plan.',
    hook='We cut the variation in half, and the gauge got worse',
    scenario='After an improvement project the process spread has halved, but the gauge study now reads poorly. The Black Belt must explain it and write a control plan that keeps the gain.',
    objective='Re-evaluate a measurement system after process improvement, compute percent study variation and percent of tolerance, and write a control plan with monitoring, detection and diagnosis, and reaction. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('An improved process has less variation, but the gauge has not changed, so its share of what you see grows. A control plan fails when nobody owns the reaction and when the sampling plan was never tested.')
        + ul('<b>% study variation</b> = 100 \u00d7 \u03c3(measurement) / \u03c3(total observed), with \u03c3(total) = \u221a(\u03c3\u00b2(process) + \u03c3\u00b2(measurement)).', '<b>Guidelines:</b> under 10 percent is usually acceptable, 10 to 30 percent is a judgement that depends on the application, cost and risk, and over 30 percent needs improvement.', '<b>% of tolerance</b> (precision-to-tolerance) = 100 \u00d7 6\u03c3(measurement) / tolerance.', '<b>Ten-to-one rule:</b> the gauge discrimination should be no more than one-tenth of the smaller of the process spread and the tolerance.', '<b>Control plan:</b> monitoring (what is measured, how often, with which gauge and sampling plan), detection and diagnosis (how failures are recognized and traced), and reaction (what happens for each type of failure, and who does it).', '<b>Other items:</b> training for the people who will follow it, a review date, the document control owner, and links to the FMEA.', '<b>Keep the plan alive:</b> update it when the process, the product or the gauge changes.')
        + p('A control plan should fit on one page that an operator can actually follow.'),
    example_title='A second setting: a laboratory',
    example=p('A lab reduced assay variation from 3.0 to 1.5 units. Its measurement error stayed at 0.5. Study variation rose from 16.4 to 31.6 percent, which looks like a failure of the gauge and is really a success of the process.')
        + h('The realistic mistake') + p('The lab buys a new instrument.')
        + h('The correction') + p('Check whether the gauge is still adequate for the new, tighter process before buying.'),
    data=tbl('Measurement study (%s)' % SIM, ['Item', 'Value'], [('Process sigma before improvement', sp0), ('Process sigma after improvement', sp1), ('Measurement sigma (unchanged)', sm), ('Tolerance width', tol)]),
    nums_intro='<p>One decimal unless shown.</p>',
    nums=[num('n_tot0', 'Total observed sigma before', round(math.sqrt(sp0 ** 2 + sm ** 2), 3), 0.0006, ''), num('n_pv0', '% study variation before', round(pv0, 1), 0.06, '', '%'), num('n_tot1', 'Total observed sigma after', round(math.sqrt(sp1 ** 2 + sm ** 2), 3), 0.0006, ''), num('n_pv1', '% study variation after', round(pv1, 1), 0.06, '', '%'), num('n_ptol', '% of tolerance (6\u03c3 measurement / tolerance)', round(ptol0, 1), 0.06, '', '%'), num('n_ratio', 'Ratio of process sigma to measurement sigma after', round(sp1 / sm, 1), 0.06, ''), num('n_vs', 'Share of observed variance that is measurement variance after, %', round(100 * sm ** 2 / (sp1 ** 2 + sm ** 2), 1), 0.06, '', '%'), num('n_cpl', 'Required checks per week at 2 per shift, 3 shifts, 5 days', 30, 0, '')],
    checked='before: total %.4f %%SV %.2f; after: total %.4f %%SV %.2f; %%tolerance %.2f; variance share %.2f%%.' % (math.sqrt(sp0 ** 2 + sm ** 2), pv0, math.sqrt(sp1 ** 2 + sm ** 2), pv1, ptol0, 100 * sm ** 2 / (sp1 ** 2 + sm ** 2)),
    decide=('dd', '% study variation went from 19.6 to 37.1 after the improvement. What do you conclude?', [('a', 'A. The gauge has deteriorated and must be replaced.'), ('b', 'B. The process has improved while the gauge has not, so check whether the gauge is still adequate for the tighter process, and consider improving it or measuring against tolerance.'), ('c', 'C. The improvement did not work.')], 'b',
            {'a': 'The gauge did not change.', 'b': 'Right.', 'c': 'The process sigma fell.'}),
    write=('Four or five sentences. Explain the gauge result and summarize the control plan.',
           p('\u201cProcess sigma fell from %.1f to %.1f while measurement sigma stayed at %.1f, so percent study variation rose from %.0f to %.0f. That is the process getting better, not the gauge getting worse, but %.0f percent is now beyond what I would accept for process control, so I will improve the gauge or add replicate readings. Against the tolerance the gauge uses %.0f percent, which is in the grey zone and acceptable for acceptance checks only if the risk is low. The control plan sets two measurements per shift on the chart, names the gauge and its monthly check, and states the reaction for each signal: contain, call the process owner, and record the cause. It is reviewed every quarter and whenever the process or the gauge changes.\u201d' % (sp0, sp1, sm, pv0, pv1, pv1, ptol0)),
           rub3(('r1', 'Explains the gauge result', ('No', 'Partly', 'Yes')), ('r2', 'Uses both measures', ('No', 'One', 'Both')), ('r3', 'Control plan has reaction and owner', ('No', 'Partly', 'Yes')))),
    form=dict(kind='table', caption='Control plan.', cols=['Process step', 'Characteristic', 'Specification', 'Gauge', 'Sample and frequency', 'Method', 'Reaction plan', 'Owner'], rows=5, req=4),
    check=[Q('Why can % study variation rise after improvement?', [('a', 'Process variation fell while measurement variation stayed the same.'), ('b', 'The gauge wore out.'), ('c', 'Operators changed.')], 'a', {'a': 'Right.', 'b': 'Not necessarily.', 'c': 'No.'}),
           Q('A control plan includes:', [('a', 'Monitoring, detection and diagnosis, and reaction.'), ('b', 'Only the sampling plan.'), ('c', 'Only a signature.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('Under 10 percent study variation is usually:', [('a', 'Acceptable.'), ('b', 'Unacceptable.'), ('c', 'Impossible.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('% of tolerance compares:', [('a', 'Measurement spread with the tolerance width.'), ('b', 'Two gauges.'), ('c', 'Two operators.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('A control plan should be reviewed when:', [('a', 'The process, product or gauge changes.'), ('b', 'Never.'), ('c', 'Only at audits.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Write a one-page control plan for a step you improved. Name the reaction for each failure and who does it.',
    review='Which reaction in your plan has no named owner?',
    terms=[('% study variation', 'Measurement sigma over total observed sigma.'), ('Precision-to-tolerance', 'Six measurement sigmas over the tolerance.'), ('Control plan', 'A document of monitoring and reaction.'), ('Reaction plan', 'Steps for each type of failure.')])

# ============================================================ VIII.D sustain improvements
PROJ = 120000; REAL = [9500, 10200, 9800, 10400, 8900, 10100]       # realised monthly savings, first six months
real_ytd = sum(REAL); proj_ytd = PROJ / 2; pct = 100 * real_ytd / proj_ytd
KPI = [3.1, 3.0, 2.8, 2.9, 3.6, 3.9]; base = 4.2; target = 3.0
SITES = [('Site B', 80000, 0.6), ('Site C', 55000, 0.5), ('Site D', 30000, 0.7)]
repl = sum(v * f for _, v, f in SITES)
add(key=('VIII', 'D'), slug='sustaining-the-gain', title='Lessons learned, documentation, training and replication', level='Evaluate', minutes=50,
    summary='Check whether the savings are real, whether the KPI is drifting, and what replication across sites is worth.',
    hook='Month six looks different from month two',
    scenario='A project projected $120,000 a year in savings. Six months in, the Black Belt must report realised benefits, notice a KPI drifting the wrong way, and size replication at other sites.',
    objective='Document lessons learned and realised benefits, track a KPI against its target to detect drift, plan handoff training, and estimate replication value with a discount for fit. Level: Evaluate.',
    learn=h('Why the tool matters, and when it fails') + p('Most improvements decay when the project team leaves. Sustainment work fails when the benefit is claimed on day one and never rechecked, and when procedures and training are written after the fact.')
        + ul('<b>Lessons learned:</b> capture what worked, what did not, and the realised benefit against the projection, in a place others will find.', '<b>Documentation:</b> new or revised standard operating procedures, work instructions, control plans and training materials, updated under the organization\u2019s document control.', '<b>Training for process owners:</b> a handoff plan with named owners, content, practice with the new method, and a check that people can do it.', '<b>Ongoing evaluation:</b> track KPIs, repeat the measurement-system check, audit adherence, and review completed projects periodically.', '<b>Realised versus projected benefit:</b> report the savings actually seen, with the method used to count them, and say what share of the projection is booked.', '<b>Replication:</b> rolling the solution out to similar processes. Estimate its value with a fit factor, because not every site gets the full benefit.', '<b>Drift:</b> a KPI moving back toward the baseline after the project closes is a sign that the control plan is not working.')
        + p('Sustaining is a task with owners and dates, not a hope.'),
    example_title='A second setting: a hospital',
    example=p('A hospital cut handover errors from 4.2 to 2.8 per 1,000 patient-days. Eight months later the rate is 3.5. The audit shows that new nurses were trained on the old form. The fix is in onboarding, not in a new project.')
        + h('The realistic mistake') + p('The hospital declares success at month three.')
        + h('The correction') + p('Track the KPI after closure and tie training to the document control process.'),
    data=tbl('Monthly savings in dollars and KPI (rework hours per 1,000 units) (%s)' % SIM, ['Month', 'Realised saving', 'KPI'], [(i + 1, REAL[i], KPI[i]) for i in range(6)]) + p('Projected annual saving: $%s. Baseline KPI %.1f; target %.1f or lower.' % (format(PROJ, ','), base, target)) + tbl('Replication candidates', ['Site', 'Estimated annual benefit if identical', 'Fit factor'], [(a, b, c) for a, b, c in SITES]),
    nums_intro='<p>One decimal unless shown.</p>',
    nums=[num('n_real', 'Realised savings, first six months, $', real_ytd, 0, ''), num('n_proj', 'Projected savings for six months, $', proj_ytd, 0, ''), num('n_pct', 'Realised as a percentage of projected', round(pct, 1), 0.06, '', '%'), num('n_ann', 'Annualised realised rate, $', real_ytd * 2, 0, ''), num('n_drift', 'KPI rise from the best month to month 6', round(KPI[5] - min(KPI), 1), 0.06, ''), num('n_gap', 'Month 6 KPI above target', round(KPI[5] - target, 1), 0.06, ''), num('n_repl', 'Expected annual replication value, $', round(repl), 0, 'Sum of benefit \u00d7 fit.'), num('n_share', 'Replication value as a share of the original projection, %', round(100 * repl / PROJ, 1), 0.06, '', '%')],
    checked='real %d proj %d pct %.3f annualised %d; KPI %s drift %.1f gap %.1f; replication %.0f (%.1f%% of projection).' % (real_ytd, proj_ytd, pct, real_ytd * 2, KPI, KPI[5] - min(KPI), KPI[5] - target, repl, 100 * repl / PROJ),
    decide=('dd', 'Savings are on track but the KPI has drifted from 2.8 to 3.9 over three months. What do you do?', [('a', 'A. Report the project as successful and move on.'), ('b', 'B. Treat the drift as a signal: audit adherence and training, find the cause, update the control plan, and report the drift honestly alongside the savings.'), ('c', 'C. Replace the KPI.')], 'b',
            {'a': 'The savings will follow the KPI down.', 'b': 'Right.', 'c': 'That hides the problem.'}),
    write=('Four or five sentences. Report sustainment to the steering group.',
           p('\u201cRealised savings are $%s over six months, %.0f percent of the $%s projected for the period, so the annual rate is on track at $%s. The rework KPI is not holding, though: it fell to %.1f in month 3 and has risen to %.1f, %.1f above target. I will audit adherence and check whether new starters were trained on the old method, then update the control plan and the standard operating procedure. Replication to three other sites is worth about $%s a year after allowing for fit, but I would not commit it until this site holds its KPI for two consecutive quarters.\u201d' % (format(real_ytd, ','), pct, format(int(proj_ytd), ','), format(real_ytd * 2, ','), min(KPI), KPI[5], KPI[5] - target, format(round(repl), ','))),
           rub3(('r1', 'Reports benefit against projection', ('No', 'Partly', 'Yes')), ('r2', 'Notices and acts on drift', ('No', 'Mentioned', 'Acted on')), ('r3', 'Discounts replication with a fit', ('No', 'Mentioned', 'Explained')))),
    form=dict(kind='table', caption='Sustainment checklist.', cols=['Item', 'Owner', 'Due', 'Evidence', 'Status'], rows=6, req=4),
    check=[Q('Realised benefit should be reported:', [('a', 'Against the projection, with the counting method.'), ('b', 'Without a method.'), ('c', 'Only at project start.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('A KPI drifting back toward baseline suggests:', [('a', 'The control plan is not working.'), ('b', 'The project is complete.'), ('c', 'Nothing.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('A fit factor in replication reflects:', [('a', 'How much of the benefit another site is expected to get.'), ('b', 'Equipment colour.'), ('c', 'The sponsor.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('Process-owner training should include:', [('a', 'Practice with the new method and a check of competence.'), ('b', 'A slide only.'), ('c', 'An email only.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('Lessons learned are valuable because:', [('a', 'Other teams can reuse what worked and avoid what did not.'), ('b', 'They fill a template.'), ('c', 'They end the project.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Choose a project closed more than six months ago. Compare its KPI now with the closing value.',
    review='What was the first sign that the gain was slipping?',
    terms=[('Lessons learned', 'A record of what worked and what did not.'), ('Realised benefit', 'The savings actually seen and counted.'), ('Replication', 'Rolling a solution out to similar processes.'), ('Drift', 'A KPI moving back toward its baseline.')])
