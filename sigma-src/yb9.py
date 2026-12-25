"""Black Belt course, batch 9: Part VIII (Control), the full set of control charts. Original wording, invented Prairie Works data; every number comes from code.
The data match the example rows in the control chart template (downloads/control-chart-template)."""
import math
import numpy as np
from scipy import stats as S
from yc_base import *
import cclib as C
from ygcc import cc_svg
def ccx(xl): return lambda *a, **k: cc_svg(*a, xlabel=xl, **k)
import figs

LESSONS = []
def add(**k): LESSONS.append(k)
def Q(q, opts, key, fb): return (q, opts, key, fb)
TPL = '<div class="ss-callout"><h3>Template for your own data</h3><p><a href="/six-sigma-sensei/downloads/control-chart-template/control-chart-template.xlsx?v=20261225-2" download>Control chart template (Excel)</a>: ten tabs, one for each chart in this part. Type over the yellow cells and the limits, signals and chart update. The example rows are the data in this lesson.</p></div>'
def guided(*items):
    out = '<ol class="ss-guided">'
    for t, hints in items: out += '<li><b>%s</b>%s</li>' % (t, ''.join('<details><summary>Hint%s</summary><p>%s</p></details>' % ((' %d' % (i + 1)) if len(hints) > 1 else '', x) for i, x in enumerate(hints)))
    return out + '</ol>'
def indep(problem, solution): return p(problem) + '<details><summary>Show a full solution</summary>' + solution + '</details>'
def beyond(v, u, l): return [i for i in range(len(v)) if (u[i] is not None and v[i] > u[i]) or (l[i] is not None and v[i] < l[i])]

# ============================================================ 1. X-bar and S, individuals and moving range
r2 = np.random.default_rng(31); SZ = [10] * 25
SG = [[round(float(v), 2) for v in r2.normal(100.0 + (0.0 if k < 19 else 1.2), 1.0, SZ[k])] for k in range(25)]
DX = C.xbar_s(SG); K10 = C.consts(10)
FX = beyond(DX['x'], DX['ux'], DX['lx']); FXU = [i for i in FX if DX['x'][i] > DX['ux'][i]]; FXL = [i for i in FX if DX['x'][i] < DX['lx'][i]]; FS = beyond(DX['s'], DX['us'], DX['ls'])
assert FXU and FXU[0] == 19 and not FXL and not FS and abs(DX['sig'] - 0.930) < 0.001
r3 = np.random.default_rng(32); XS = [round(float(v), 1) for v in np.r_[r3.normal(180.0, 1.5, 22), r3.normal(184.0, 1.5, 8)]]
DI = C.imr(XS); FI = beyond(XS, [DI['ui']] * 30, [DI['li']] * 30); assert FI == [27]
F1X = ccx('Subgroup')('X-bar chart: 25 subgroups of ten', DX['x'], DX['cl'], DX['ux'][0], DX['lx'][0], 'The mean of each subgroup of ten readings. Every subgroup has the same size, so the limits are straight lines. The mean has moved up from about subgroup 20.', 'Mean', flags=FX)
F1S = ccx('Subgroup')('S chart: subgroup standard deviations', DX['s'], DX['cs'][0], DX['us'][0], DX['ls'][0], 'Standard deviation of each subgroup against straight limits (same subgroup size). The spread did not change.', 'Standard deviation', flags=FS)
F1I = ccx('Day')('Individuals chart: 30 daily furnace temperatures', XS, DI['cl'], DI['ui'], DI['li'], 'One reading a day. The last eight days run about two degrees higher; the first point beyond a limit is day %d.' % (FI[0] + 1), 'Temperature (C)', flags=FI)
F1M = ccx('Day')('Moving range chart', DI['mr'], DI['mrb'], DI['umr'], 0.0, 'Absolute change from one day to the next. The moving range is stable, so sigma can be trusted.', 'Moving range', flags=beyond(DI['mr'], [DI['umr']] * 29, [0.0] * 29))
CONS = tbl('Constants for a subgroup of ten (from the Constants tab of the template)', ['Constant', 'Value', 'Used for'], [('c4', '%.4f' % K10['c4'], 'sigma = s-bar / c4'), ('A3', '%.4f' % K10['A3'], 'X-bar limits = grand mean &plusmn; A3 &times; s-bar'), ('B3', '%.4f' % K10['B3'], 'S chart lower limit = B3 &times; s-bar'), ('B4', '%.4f' % K10['B4'], 'S chart upper limit = B4 &times; s-bar')])
def lim_n(n):
    c = C.consts(n); sg = DX['sig']; return (DX['cl'] + 3 * sg / math.sqrt(n), DX['cl'] - 3 * sg / math.sqrt(n), sg * (c['c4'] + 3 * c['c5']), max(0.0, sg * (c['c4'] - 3 * c['c5'])))
LN = {n: lim_n(n) for n in (8, 10, 12)}
SUBTAB = tbl('The same process, three subgroup sizes (%s)' % SIM, ['Readings in the subgroup (n)', 'UCL (mean)', 'LCL (mean)', 'UCL (s)', 'LCL (s)'], [(n, '%.3f' % LN[n][0], '%.3f' % LN[n][1], '%.3f' % LN[n][2], '%.3f' % LN[n][3]) for n in (8, 10, 12)])
assert LN[8][0] > LN[10][0] > LN[12][0]
L1 = (h('When the subgroup is large, or there is no subgroup') + p('With subgroups of ten or more, the range uses only the largest and smallest readings and throws away information; the standard deviation uses all of them. That is the reason for the <b>X-bar and S chart</b>. When there is only one reading per sample (one batch, one day, one coil), there is nothing to take a mean or a range of, so the <b>individuals and moving range chart (I-MR)</b> is used.')
    + h('X-bar and S: the working') + p('Estimate the process sigma as the average subgroup standard deviation divided by c4, which corrects for the fact that s underestimates sigma in small subgroups. For our 25 subgroups of about ten, s-bar divided by c4 gives sigma = %.3f.' % DX['sig'])
    + p('The limits for the mean are the grand mean plus or minus three sigma divided by the square root of n, which is the grand mean plus or minus A3 times s-bar. With every subgroup the same size the limits are straight lines, as in the charts below. The grand mean is %.3f.' % DX['cl'])
    + CONS + F1X + F1S
    + p('The S chart has centre line s-bar, upper limit B4 &times; s-bar and lower limit B3 &times; s-bar; at n = 10 these are %.3f, %.3f and %.3f. Read the S chart first, as you read the R chart first, because the X-bar limits are only as good as the spread estimate. Here the S chart is stable, so the spread has not changed. The X-bar chart goes beyond its upper limit at subgroup %d and stays there: the mean has moved up.' % (DX['cs'][0], DX['us'][0], DX['ls'][0], FXU[0] + 1))
    + h('When the subgroups are not all the same size') + p('Sometimes a subgroup is short of readings (a gauge was down, a sample was spoiled). The limits then depend on that subgroup\'s own n: fewer readings mean a larger standard error and wider limits, more readings mean narrower ones. The template works every row from its own n, so the limit lines step wherever the size changes. With the same sigma and grand mean as above:') + SUBTAB
    + h('Individuals and moving range') + p('For one reading per sample, the moving range is the absolute difference between each reading and the one before it. Sigma is estimated from the average moving range: sigma = MR-bar / 1.128, where 1.128 is d2 for pairs. The limits for the individuals chart are the mean plus or minus three sigma, which is the mean plus or minus 2.66 &times; MR-bar. The moving range chart has centre line MR-bar and upper limit 3.267 &times; MR-bar; its lower limit is zero.')
    + p('For 30 furnace temperatures, the mean is %.2f, MR-bar is %.3f and sigma is %.3f. The individuals limits are %.2f and %.2f, and the moving range limit is %.3f.' % (DI['cl'], DI['mrb'], DI['sig'], DI['li'], DI['ui'], DI['umr'])) + F1I + F1M
    + p('Two cautions. Adjacent moving ranges share a reading, so they are not independent and a long run of small moving ranges is expected; do not read patterns into the moving range chart. And the individuals chart inherits the shape of the data: if the readings are strongly skewed, a point beyond three-sigma is more likely than the textbook 0.27 percent. Check the histogram before trusting a lone signal.') + TPL)
EX1 = (p('A pharmacy compounding room weighs the filled volume of one bag from each batch. There is one reading per batch, so the chart is I-MR. A batch sits above the upper limit on the same day a new pump tubing set was fitted. The Black Belt checks the moving range first (stable), records the tubing change in the log, and does not delete the point until the cause is confirmed.'))
add(key=('VIII', 'A'), slug='xbar-s-and-individuals-charts', title='X-bar and S, individuals and moving range charts', level='Apply', minutes=60,
    summary='Choose and build X-bar and S charts for large or unequal subgroups, and individuals and moving range charts for single readings.',
    hook='Subgroups of ten, a batch a day, and limits that move',
    scenario='A heat-treat furnace is logged by 25 subgroups of ten readings and, separately, by one temperature a day. The Black Belt needs charts that use all the readings and that handle subgroups of different sizes.',
    objective='Build X-bar and S charts with unequal subgroup sizes using c4, A3, B3 and B4; build I-MR charts using 1.128 and 3.267; and read each against the right limits. Level: Apply.',
    learn=L1, example_title='A second setting: a pharmacy', example=EX1,
    data=tbl('Daily furnace temperature, individuals chart (%s)' % SIM, ['Day', 'Temperature (C)', 'Moving range'], [(i + 1, '%.1f' % XS[i], '' if i == 0 else '%.1f' % DI['mr'][i - 1]) for i in range(30)]),
    nums_intro='<p>Use the numbers in the lesson: n = 10, c4 = 0.9727, d2 for pairs = 1.128. Answers to two or three decimals.</p>',
    nums=[num('n_sig', 'Process sigma from the 25 subgroups (s-bar / c4, averaged)', round(DX['sig'], 3), 0.003, 'Each subgroup s divided by its c4, then averaged.'),
          num('n_ux', 'Upper limit of the X-bar chart for a subgroup of 10', round(DX['ux'][0], 2), 0.02, 'Grand mean + 3 sigma / sqrt(10).'),
          num('n_ux8', 'Upper limit of the X-bar chart if one subgroup had only 8 readings (same sigma and mean)', round(LN[8][0], 2), 0.02, 'Same formula with n = 8: wider.'),
          num('n_us', 'Upper limit of the S chart for a subgroup of 10', round(DX['us'][0], 2), 0.01, 'B4 x s-bar, or s-bar + 3 sigma c5.'),
          num('n_mrb', 'Average moving range of the 30 temperatures', round(DI['mrb'], 3), 0.003, 'Mean of the 29 absolute differences.'),
          num('n_ui', 'Upper limit of the individuals chart', round(DI['ui'], 2), 0.03, 'Mean + 3 x MR-bar / 1.128.')],
    checked='sig %.4f cl %.4f ux10 %.4f ux8 %.4f us10 %.4f ls10 %.4f flagsX %s flagsS %s; I-MR mrb %.4f sig %.4f ui %.4f li %.4f umr %.4f flagI %s.' % (DX['sig'], DX['cl'], DX['ux'][0], LN[8][0], DX['us'][0], DX['ls'][0], [i + 1 for i in FX], [i + 1 for i in FS], DI['mrb'], DI['sig'], DI['ui'], DI['li'], DI['umr'], [i + 1 for i in FI]),
    decide=('dd', 'A plant records one assay result per batch, about one batch a day. A colleague proposes an X-bar and R chart with "subgroups" made of five consecutive days. What is the better chart?', [('a', 'A. X-bar and R with five-day subgroups, because it has more points.'), ('b', 'B. An individuals and moving range chart, because each batch is a separate event and a five-day subgroup would hide a one-day shift.'), ('c', 'C. A p chart.')], 'b',
            {'a': 'A subgroup of five days mixes conditions that may differ from day to day, which is the opposite of rational subgrouping.', 'b': 'Right. One reading per sample means I-MR.', 'c': 'The data are measurements, not counts of defectives.'}),
    write=('Four or five sentences. Explain to the furnace supervisor why the chart changed from X-bar and R to X-bar and S.',
           p('"We now log ten readings per subgroup. A range uses only the highest and lowest reading, so with ten readings it wastes most of the information; the standard deviation uses all of them. If a subgroup is ever short of readings, its limits are worked from its own size and come out a little wider. The S chart is stable, so the process spread has not changed. The mean has moved up from about subgroup 20, and from subgroup %d the means are above the upper limit."' % (FXU[0] + 1)),
           rub3(('r1', 'Reasons from information used', ('No', 'Mentioned', 'Explained')), ('r2', 'Handles unequal subgroup size', ('No', 'Partly', 'Yes')), ('r3', 'Reads spread before mean', ('No', 'Mentioned', 'Explained')))),
    form=dict(kind='table', caption='Limits for the two chart types.', cols=['Chart', 'Centre line', 'Lower limit', 'Upper limit', 'Signals'], rows=3, req=3),
    check=[Q('Sigma for an X-bar and S chart is estimated as:', [('a', 'The average s divided by c4.'), ('b', 'The average range divided by d2.'), ('c', 'The overall standard deviation of all readings.')], 'a', {'a': 'Right.', 'b': 'That is the X-bar and R estimate.', 'c': 'That includes the shift between subgroups.'}),
           Q('When subgroup sizes differ, the X-bar limits:', [('a', 'Are worked from each subgroup\'s own n and so step.'), ('b', 'Stay the same.'), ('c', 'Are replaced by specification limits.')], 'a', {'a': 'Right.', 'b': 'The standard error depends on n.', 'c': 'Control limits are not specification limits.'}),
           Q('For an I-MR chart, sigma is estimated as:', [('a', 'MR-bar divided by 1.128.'), ('b', 'The range of the readings.'), ('c', 'MR-bar times 3.267.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'That is the moving range upper limit.'}),
           Q('The lower control limit of the moving range chart is:', [('a', 'Zero.'), ('b', 'MR-bar minus three sigma.'), ('c', '1.128 times MR-bar.')], 'a', {'a': 'Right: D3 is zero for pairs.', 'b': 'That would be negative.', 'c': 'No.'}),
           Q('Large subgroups (10 or more) usually call for:', [('a', 'X-bar and S.'), ('b', 'A p chart.'), ('c', 'An I-MR chart.')], 'a', {'a': 'Right.', 'b': 'Not for measurement data.', 'c': 'Only for one reading per sample.'})],
    assign='Take 25 subgroups of ten readings from your own process. Compute limits by hand for one subgroup, then check the rest in the template.', review='What would you do if the S chart were out of control?',
    terms=[('c4', 'The factor that corrects the bias of the sample standard deviation: sigma = s / c4.'), ('Moving range', 'The absolute difference between two consecutive readings.'), ('1.128', 'd2 for subgroups of two: sigma = average moving range / 1.128.'), ('S chart', 'A chart of subgroup standard deviations.')],
    guided=guided(('Step 1. Estimate sigma.', ['Divide each s by its c4, then average; or divide s-bar by c4 when n is constant.']), ('Step 2. Work the limits.', ['With equal subgroups one set of limits serves all; with unequal ones use each subgroup\'s own n in the standard error and in c4 and c5.']), ('Step 3. Read the S chart, then the X-bar chart.', ['An unstable spread invalidates the mean limits.'])),
    independent=indep('A line takes one pressure reading per shift. The average moving range is 0.84 bar. Find the individuals limits for a mean of 12.0 bar.', '<p>Sigma = 0.84 / 1.128 = <b>%.3f</b>. Limits = 12.0 &plusmn; 3 &times; %.3f = <b>%.2f</b> and <b>%.2f</b>.</p>' % (0.84 / 1.128, 0.84 / 1.128, 12.0 - 3 * 0.84 / 1.128, 12.0 + 3 * 0.84 / 1.128)),
    downloads=TPL)

# ============================================================ 2. attribute charts, stepped limits, c versus u
r4 = np.random.default_rng(33); NS_ = [int(v) for v in r4.integers(80, 221, 25)]; DS_ = [int(r4.binomial(n, 0.05 + (0.04 if k in (10, 20) else 0.0))) for k, n in enumerate(NS_)]
DP = C.p_chart(NS_, DS_); FP = beyond(DP['p'], DP['ucl'], DP['lcl']); assert round(DP['pbar'], 4) == 0.0514
r5 = np.random.default_rng(34); DS5 = [int(r5.binomial(150, 0.06 + (0.05 if k >= 20 else 0.0))) for k in range(25)]; DN = C.np_chart([150] * 25, DS5); FN = beyond(DS5, DN['ucl'], DN['lcl'])
AR = [8, 20, 12, 18, 9, 16, 10, 20, 14, 8, 19, 12]; CT = [2, 5, 3, 5, 2, 4, 3, 12, 4, 8, 5, 3]
DU = C.u_chart(CT, AR); DC = C.c_chart(CT); FU = beyond(DU['u'], DU['ucl'], DU['lcl']); FC = [i for i, v in enumerate(CT) if v > DC['ucl']]
assert FU == [9] and FC == [7]
F2P = ccx('Day')('p chart: stepped limits, sample size 80 to 220', DP['p'], DP['pbar'], DP['ucl'][-1], DP['lcl'][-1], 'Proportion of cartons with a defect. The limits step with each sample: a day of 80 cartons has wide limits, a day of 220 narrow ones. The red point is beyond its own limit.' if FP else 'Proportion defective. The limits step with each sample size: small samples get wide limits and large samples narrow ones. No point is beyond its own limit.', 'Proportion defective', flags=FP, ucls=DP['ucl'], lcls=DP['lcl'])
F2N = ccx('Sample')('np chart: 25 samples of 150', [float(v) for v in DS5], DN['cl'][0], DN['ucl'][0], DN['lcl'][0], 'Number defective in each sample of 150. With a constant sample size the limits are straight.', 'Number defective', flags=FN)
F2C = ccx('Panel')('c chart: counts alone, areas ignored (wrong)', [float(v) for v in CT], DC['cbar'], DC['ucl'], 0.0, 'Defects on 12 panels of different areas, charted as plain counts. Panel 8 is flagged because it is large, not because it is bad.', 'Defects', flags=FC)
F2U = ccx('Panel')('u chart: defects per square metre, stepped limits', DU['u'], DU['ubar'], DU['ucl'][-1], DU['lcl'][-1], 'The same panels as defects per square metre. Panel 10 (8 square metres, 8 defects) is the real signal; panel 8 is ordinary.', 'Defects per m2', flags=FU, ucls=DU['ucl'], lcls=DU['lcl'])
PS = tbl('Same defect rate, different limits (%s)' % SIM, ['Day', 'Cartons (n)', 'Defective', 'p', 'UCL', 'LCL'], [(k + 1, NS_[k], DS_[k], '%.4f' % DP['p'][k], '%.4f' % DP['ucl'][k], '%.4f' % DP['lcl'][k]) for k in (0, 1, 2, 3)])
CU = tbl('Panels, counts and areas (%s)' % SIM, ['Panel', 'Area (m2)', 'Defects', 'Defects per m2', 'u chart UCL'], [(k + 1, AR[k], CT[k], '%.3f' % DU['u'][k], '%.3f' % DU['ucl'][k]) for k in range(12)])
L2 = (h('The question each chart answers') + tbl('Four attribute charts', ['Chart', 'Counts', 'Sample or area', 'Limits'], [('p', 'Defective units out of those inspected', 'May vary', 'Step with n'), ('np', 'Number of defective units', 'Must be constant', 'Straight'), ('c', 'Defects (several per unit possible)', 'Constant area of opportunity', 'Straight'), ('u', 'Defects per unit of area or time', 'May vary', 'Step with the area')])
    + h('p chart with a changing sample size') + p('p-bar is the total number of defectives divided by the total inspected, not the average of the daily proportions. Here p-bar = %.4f. The limits for each day are p-bar &plusmn; 3 &times; sqrt(p-bar (1 &minus; p-bar) / n), worked from that day\'s own n. A lower limit that comes out negative is set to zero.' % DP['pbar']) + PS + F2P
    + p('If you draw one pair of straight limits using the average n, a small sample can be flagged for noise that its wide limits would have forgiven, and a large sample can hide a real shift. In Excel, never copy the limit cells down from row one; the template works every row from its own n.')
    + h('np chart') + p('When every sample has the same size, plotting the count itself is simpler: the centre line is n &times; p-bar, the limits n &times; p-bar &plusmn; 3 &times; sqrt(n p-bar (1 &minus; p-bar)). For 25 samples of 150 the centre line is %.2f and the upper limit %.2f, and %s. If the sample size ever changes, switch to the p chart.' % (DN['cl'][0], DN['ucl'][0], ('samples %s are beyond it' % ', '.join(str(i + 1) for i in FN)) if FN else 'no sample is beyond it') + F2N)
    + h('c and u: the same data, two different answers') + p('A c chart counts defects when every sample covers the same area of opportunity, so its limits are straight: c-bar &plusmn; 3 &times; sqrt(c-bar). When the area changes, a bigger panel simply has more room for defects, and the count alone is misleading. The u chart divides by the area first, and its limits step: u-bar &plusmn; 3 &times; sqrt(u-bar / area).')
    + CU + p('Treated as counts, the c chart has centre line %.2f and upper limit %.2f. It flags panel 8, which is the biggest (20 m2) and has 12 defects. It misses panel 10, which has only 8 defects but on 8 m2. Per square metre, panel 8 is %.2f, well inside its limit of %.2f, while panel 10 is %.2f against a limit of %.2f.' % (DC['cbar'], DC['ucl'], DU['u'][7], DU['ucl'][7], DU['u'][9], DU['ucl'][9]) + F2C + F2U)
    + p('So the rule is plain: if the area (or the hours, or the number of forms) is always the same, use c; if it changes, use u. A c chart on varying areas gives false alarms on large samples and misses on small ones.') + TPL)
EX2 = p('A call centre counts missed follow-ups per shift. Some shifts have 40 callers, some 120. The count of missed follow-ups cannot be compared across shifts, so the centre reports missed follow-ups per 100 calls on a u chart with limits that step with the number of calls.')
add(key=('VIII', 'A'), slug='p-np-c-and-u-charts-with-changing-sample-size', title='p, np, c and u charts, and limits that step', level='Apply', minutes=60,
    summary='Build all four attribute charts, work limits point by point when the sample size or area changes, and tell c from u.',
    hook='A bigger panel is not a worse panel',
    scenario='A packing line inspects 80 to 220 cartons a day, and a coating line counts blemishes on panels of different sizes. Both need charts whose limits fit each sample.',
    objective='Choose between p, np, c and u charts, work stepped limits for each sample, and explain why a c chart on varying areas gives false signals. Level: Apply.',
    learn=L2, example_title='A second setting: a call centre', example=EX2,
    data=tbl('Cartons inspected and defective (%s)' % SIM, ['Day', 'Cartons', 'Defective', 'p'], [(k + 1, NS_[k], DS_[k], '%.4f' % DP['p'][k]) for k in range(25)]),
    nums_intro='<p>Use the data in the lesson. Four decimals for proportions.</p>',
    nums=[num('n_pbar', 'p-bar for the 25 days (total defective / total inspected)', round(DP['pbar'], 4), 0.0002, 'Add all defectives, add all cartons, divide.'),
          num('n_ucl80', 'Upper limit for day 1 (use day 1\'s own number of cartons)', round(DP['ucl'][0], 4), 0.0004, 'p-bar + 3 sqrt(p-bar (1 - p-bar) / n).'),
          num('n_cbar', 'c-bar for the 12 panels (average defects, ignoring area)', round(DC['cbar'], 2), 0.02, 'Mean of the 12 counts.'),
          num('n_ubar', 'u-bar (total defects / total area)', round(DU['ubar'], 3), 0.002, 'Sum of defects over sum of the areas.'),
          num('n_u10', 'Defects per m2 for panel 10 (8 defects, 8 m2)', round(DU['u'][9], 2), 0.01, 'Divide by the area.'),
          num('n_ucl10', 'Upper limit for panel 10 on the u chart', round(DU['ucl'][9], 2), 0.01, 'u-bar + 3 sqrt(u-bar / area).')],
    checked='pbar %.5f ucl1 %.5f flagsP %s; np cl %.3f ucl %.3f flagsN %s; c cbar %.3f ucl %.3f flagsC %s; u ubar %.4f u10 %.3f ucl10 %.3f flagsU %s.' % (DP['pbar'], DP['ucl'][0], [i + 1 for i in FP], DN['cl'][0], DN['ucl'][0], [i + 1 for i in FN], DC['cbar'], DC['ucl'], [i + 1 for i in FC], DU['ubar'], DU['u'][9], DU['ucl'][9], [i + 1 for i in FU]),
    decide=('dd', 'A coating line inspects panels from 5 to 25 m2 and counts blemishes. A supervisor wants a c chart "because it is simpler". What is the right reply?', [('a', 'A. Agree: counts are counts.'), ('b', 'B. Use a u chart: the area changes, so charting counts alone flags large panels and hides small ones.'), ('c', 'C. Use an np chart.')], 'b',
            {'a': 'The area of opportunity differs, so counts are not comparable.', 'b': 'Right.', 'c': 'np is for the number of defective units in samples of constant size.'}),
    write=('Four or five sentences. Explain to the line supervisor why the chart limits are not straight.',
           p('"Each day we inspect a different number of cartons. A day with 80 cartons gives a less certain proportion than a day with 220, so its limits have to be wider. We work the limits for each day from that day\'s own count, which is why the limit lines move in steps. If we used one straight limit, small days would raise false alarms and large days would hide a real shift."'),
           rub3(('r1', 'Links limit width to sample size', ('No', 'Mentioned', 'Explained')), ('r2', 'Says what goes wrong with straight limits', ('No', 'Partly', 'Yes')), ('r3', 'Plain language', ('No', 'Mostly', 'Yes')))),
    form=dict(kind='table', caption='Attribute charts for three cases.', cols=['Case', 'Chart', 'Centre line', 'Limits straight or stepped'], rows=3, req=3),
    check=[Q('p-bar for samples of different sizes is:', [('a', 'Total defectives divided by total inspected.'), ('b', 'The simple average of the daily proportions.'), ('c', 'The median proportion.')], 'a', {'a': 'Right.', 'b': 'That gives small samples too much weight.', 'c': 'No.'}),
           Q('Limits on a p chart step because:', [('a', 'The standard error depends on each sample size.'), ('b', 'The process changes each day.'), ('c', 'Excel redraws them.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('A c chart is correct when:', [('a', 'Every sample covers the same area of opportunity.'), ('b', 'The sample size changes daily.'), ('c', 'The data are measurements.')], 'a', {'a': 'Right.', 'b': 'Then use u.', 'c': 'No.'}),
           Q('np chart limits are straight because:', [('a', 'The sample size is constant.'), ('b', 'The process is stable.'), ('c', 'They are specification limits.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('The u chart plots:', [('a', 'Defects divided by the area or number of units inspected.'), ('b', 'The count of defective units.'), ('c', 'The average range.')], 'a', {'a': 'Right.', 'b': 'That is np.', 'c': 'No.'})],
    assign='Take 20 days of inspection data from your own process where the sample size varies. Build the p chart in the template and describe each signal.', review='What does a lower limit of zero tell you about the sample size?',
    terms=[('p-bar', 'Total defective units divided by total units inspected.'), ('Area of opportunity', 'The amount of product, time or paper in which a defect could occur.'), ('Stepped limits', 'Limits worked sample by sample, so they change when n or the area changes.'), ('u chart', 'A chart of defects per unit of area.')],
    guided=guided(('Step 1. Total the counts and the sample sizes.', ['p-bar = total defectives / total inspected.']), ('Step 2. Work the limits for each sample.', ['Use each sample\'s own n or area.']), ('Step 3. Compare each point with its own limits.', ['Do not compare it with a neighbour\'s limits.'])),
    independent=indep('Eight shifts inspect 50, 100, 100, 200, 50, 100, 200 and 100 invoices and find 3, 7, 4, 12, 4, 6, 9 and 5 with errors. Find p-bar and the upper limit for the 50-invoice shifts.', '<p>Total errors = 50; total invoices = 900; p-bar = <b>%.4f</b>. For n = 50, UCL = %.4f + 3 &times; sqrt(%.4f &times; %.4f / 50) = <b>%.4f</b>.</p>' % (50 / 900, 50 / 900, 50 / 900, 1 - 50 / 900, 50 / 900 + 3 * math.sqrt(50 / 900 * (1 - 50 / 900) / 50))),
    downloads=TPL)

# ============================================================ 3. EWMA, CUSUM, short-run
r8 = np.random.default_rng(37); EX = [round(float(v), 2) for v in np.r_[r8.normal(50.0, 1.0, 15), r8.normal(51.0, 1.0, 20)]]
TGT, SGM = 50.0, 1.0; DE = C.ewma(EX, TGT, SGM, 0.2, 3.0); DCU = C.cusum(EX, TGT, SGM, 0.5, 5.0)
FE = beyond(DE['z'], DE['ucl'], DE['lcl']); FCU = [i for i in range(35) if DCU['cp'][i] > 5 or DCU['cm'][i] > 5]; FI3 = beyond(EX, [53.0] * 35, [47.0] * 35)
assert FE and FE[0] == 29 and FCU and FCU[0] == 24 and not FI3
r9 = np.random.default_rng(38); PR = ['A', 'B', 'C']; TT = {'A': (50.0, 0.6), 'B': (80.0, 0.9), 'C': (120.0, 1.4)}
SEQ = [PR[(k // 3) % 3] for k in range(30)]; SX = [round(float(TT[q][0] + r9.normal(0, TT[q][1]) + (3.6 * TT[q][1] if k == 21 else 0)), 2) for k, q in enumerate(SEQ)]
ZS = C.z_short(SX, [TT[q][0] for q in SEQ], [TT[q][1] for q in SEQ]); FZ = beyond(ZS, [3.0] * 30, [-3.0] * 30); assert FZ == [21]
F3I = ccx('Reading')('Individuals chart on the same 35 readings', EX, TGT, 53.0, 47.0, 'Target 50, sigma 1, limits 47 to 53. The one-sigma shift from reading 16 never crosses a limit.', 'Reading')
F3E = ccx('Reading')('EWMA chart (lambda 0.2, L = 3)', DE['z'], TGT, DE['ucl'][-1], DE['lcl'][-1], 'The weighted average drifts up and crosses its limit at reading %d. The limits start narrow and widen over the first points.' % (FE[0] + 1), 'EWMA', flags=FE, ucls=DE['ucl'], lcls=DE['lcl'])
F3C = ccx('Reading')('CUSUM chart: upper sum C+ against h = 5', DCU['cp'], 0.0, 5.0, 0.0, 'The upward sum stays near zero while the process is on target, then climbs; it crosses h = 5 at reading %d.' % (FCU[0] + 1), 'C+ (sigma units)', flags=FCU)
F3Z = ccx('Reading')('Short-run chart: three products on one z chart', ZS, 0.0, 3.0, -3.0, 'Each reading is standardized against its own product target and sigma, so one chart serves all three. Reading 22 is %.1f sigma above its target.' % ZS[21], 'z', flags=FZ)
ARLT = lambda: None
SRT = tbl('Targets and sigmas used for the z chart (%s)' % SIM, ['Product', 'Target', 'Sigma'], [(q, '%.1f' % TT[q][0], '%.1f' % TT[q][1]) for q in PR])
L3 = (h('Charts for small shifts') + p('A Shewhart chart (X-bar, individuals and the rest) reacts to the latest point. A sustained shift of one sigma moves each reading only a little, and an individuals chart with three-sigma limits will usually not flag it for a long time. In our 35 readings, the mean moves up by one sigma at reading 16 and the individuals chart never goes beyond 47 or 53.') + F3I
    + h('EWMA: the exponentially weighted moving average') + p('Each plotted point blends the new reading with the running value: z(t) = lambda &times; x(t) + (1 &minus; lambda) &times; z(t&minus;1), starting from the target. Lambda between 0.1 and 0.3 is common; a small lambda remembers more history and finds smaller shifts more slowly. The limits are the target plus or minus L &times; sigma &times; sqrt(lambda / (2 &minus; lambda) &times; (1 &minus; (1 &minus; lambda)^(2t))). They are narrow at the start and widen to a steady value. With lambda = %.1f and L = 3 the steady limits are %.3f to %.3f.' % (0.2, DE['lcl'][-1], DE['ucl'][-1]) + F3E)
    + p('The EWMA goes beyond its upper limit at reading %d, fourteen readings after the shift began at reading 16.' % (FE[0] + 1))
    + h('CUSUM: the cumulative sum') + p('The CUSUM adds up how far each reading is from the target, in sigma units, less an allowance k. The upper sum is C+(t) = max(0, C+(t&minus;1) + (x &minus; target)/sigma &minus; k) and the lower sum is the mirror image. A signal is a sum above the decision interval h. With k = 0.5 (half the shift to detect) and h = 5, the sums detect a one-sigma shift well. On the same data C+ crosses h at reading %d, five readings sooner than the EWMA.' % (FCU[0] + 1) + F3C)
    + p('EWMA and CUSUM trade speed on small shifts for slower response to large ones. Many plants run an individuals or X-bar chart alongside, which still catches the big jumps the same day.')
    + h('Short-run charts') + p('When a line makes many products in short runs, there are too few points per product to set limits for each. A short-run chart standardizes each reading against its own product target and sigma, z = (x &minus; target) / sigma, and plots z for every product on one chart with limits at plus and minus three.') + SRT + F3Z
    + p('The price is that the targets and sigmas must be known and stable. Set them from earlier runs of each product, record where they came from, and revisit them when the process changes.') + TPL)
EX3 = p('A labelling line changes over every few hours between three bottle sizes. Each size has its own target fill weight and sigma. A short-run z chart shows all three sizes on one picture, and the shift supervisor can read it without knowing which size is running.')
add(key=('VIII', 'A'), slug='ewma-cusum-and-short-run-charts', title='EWMA, CUSUM and short-run charts', level='Apply', minutes=60,
    summary='Detect small sustained shifts with EWMA and CUSUM, and chart several products on one short-run chart.',
    hook='A one-sigma shift that three-sigma limits will not see',
    scenario='A mixing line drifts up by one sigma. The individuals chart stays inside its limits. The Black Belt needs a chart that finds the shift, and a way to chart three products that run for only a few hours at a time.',
    objective='Compute and read an EWMA chart with widening limits, a tabular CUSUM with k and h, and a standardized short-run chart, and say when each is appropriate. Level: Apply.',
    learn=L3, example_title='A second setting: a labelling line', example=EX3,
    data=tbl('35 readings of fill weight, target 50, sigma 1 (%s)' % SIM, ['Reading', 'Value', 'EWMA', 'C+'], [(i + 1, '%.2f' % EX[i], '%.3f' % DE['z'][i], '%.2f' % DCU['cp'][i]) for i in range(35)]),
    nums_intro='<p>Target 50, sigma 1, lambda 0.2, L = 3, k = 0.5, h = 5. Answers to two or three decimals.</p>',
    nums=[num('n_z1', 'EWMA at reading 1', round(DE['z'][0], 3), 0.003, 'z = 0.2 x reading + 0.8 x 50.'),
          num('n_w1', 'Half-width of the EWMA limit at reading 1', round(DE['width'][0], 3), 0.003, 'L sigma sqrt(lambda / (2 - lambda) x (1 - 0.8^2)).'),
          num('n_wsteady', 'Steady half-width of the EWMA limits', round(3 * math.sqrt(0.2 / 1.8), 3), 0.003, 'L sigma sqrt(lambda / (2 - lambda)).'),
          num('n_c1', 'C+ at reading 1', round(DCU['cp'][0], 2), 0.01, 'max(0, (x - 50)/1 - 0.5).'),
          num('n_zr', 'z for a product B reading of 81.8 (target 80, sigma 0.9)', 2.0, 0.01, '(81.8 - 80) / 0.9.'),
          num('n_sigcusum', 'Reading at which C+ first exceeds h = 5', FCU[0] + 1, 0.4, 'Read it from the table.')],
    checked='ewma first %d cusum first %d I none; steady half-width %.4f; z22 %.3f; z1 %.4f w1 %.4f c1 %.3f.' % (FE[0] + 1, FCU[0] + 1, 3 * math.sqrt(0.2 / 1.8), ZS[21], DE['z'][0], DE['width'][0], DCU['cp'][0]),
    decide=('dd', 'A reactor temperature has been creeping up by about half a degree a week, well inside the individuals chart limits. Which chart should the engineer add?', [('a', 'A. A wider individuals chart.'), ('b', 'B. A CUSUM or EWMA chart, which accumulates small deviations and signals the drift early.'), ('c', 'C. A c chart.')], 'b',
            {'a': 'Wider limits would hide it further.', 'b': 'Right.', 'c': 'This is measurement data.'}),
    write=('Four or five sentences. Explain to a plant manager why the individuals chart missed the shift and what the EWMA adds.',
           p('"A one-sigma shift moves each reading only a little, and the individuals chart waits for a single reading beyond three sigma, which rarely happens. The EWMA blends each new reading with the running value, so a sustained shift pulls it steadily upward until it crosses its limit. The EWMA flagged the shift at reading %d. It is slower to react to a large sudden jump, so we keep the individuals chart too."' % (FE[0] + 1)),
           rub3(('r1', 'Explains why the Shewhart chart is slow', ('No', 'Mentioned', 'Explained')), ('r2', 'Explains how EWMA accumulates', ('No', 'Partly', 'Yes')), ('r3', 'Keeps both charts', ('No', 'Mentioned', 'Explained')))),
    form=dict(kind='table', caption='Which chart detects which shift.', cols=['Chart', 'Good at', 'Slower at', 'Parameters'], rows=3, req=3),
    check=[Q('The EWMA limits are narrow at first because:', [('a', 'The weighted average has little variance until it has absorbed more readings.'), ('b', 'The process is better at the start.'), ('c', 'The target is unknown.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('In a CUSUM, k is usually set to:', [('a', 'Half the shift to be detected, in sigma units.'), ('b', 'Three.'), ('c', 'Zero.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('A signal on the upper CUSUM happens when:', [('a', 'C+ exceeds h.'), ('b', 'A reading exceeds 3 sigma.'), ('c', 'C+ returns to zero.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('A short-run chart plots:', [('a', 'z = (reading - product target) / product sigma.'), ('b', 'The raw readings of all products.'), ('c', 'The moving range.')], 'a', {'a': 'Right.', 'b': 'Different targets would make that meaningless.', 'c': 'No.'}),
           Q('Compared with a Shewhart chart, EWMA and CUSUM are:', [('a', 'Faster for small shifts and slower for large ones.'), ('b', 'Faster for every shift.'), ('c', 'Used only for attribute data.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Take 30 readings from a process you suspect is drifting. Put them in the EWMA and CUSUM tabs and say which signalled first.', review='What would a larger lambda do to the EWMA?',
    terms=[('EWMA', 'A running average that weights recent readings more heavily.'), ('CUSUM', 'A chart of the running sum of deviations from the target.'), ('Decision interval h', 'The CUSUM value that counts as a signal.'), ('Short-run chart', 'A chart of standardized readings that lets several products share one chart.')],
    guided=guided(('Step 1. Set the target and the sigma.', ['Use a stable earlier period.']), ('Step 2. Compute the running statistic.', ['EWMA starts from the target; CUSUM starts from zero.']), ('Step 3. Compare with the limit.', ['EWMA against its widening limits; CUSUM against h.'])),
    independent=indep('A process has target 20 and sigma 0.5. The first reading is 21. Find the EWMA (lambda 0.2) and the upper CUSUM (k = 0.5).', '<p>EWMA = 0.2 &times; 21 + 0.8 &times; 20 = <b>20.2</b>. C+ = max(0, (21 &minus; 20)/0.5 &minus; 0.5) = <b>1.5</b>.</p>'),
    downloads=TPL)

# ============================================================ 4. choosing the chart, rules, subgrouping, variables, documentation
NEL = C.nelson(XS, DI['cl'], DI['sig'])
def arl_shew(shift, n=1): return 1 / (S.norm.sf(3 - shift * math.sqrt(n)) + S.norm.cdf(-3 - shift * math.sqrt(n)))
def arl_sim(kind, shift, runs=2000, seed=5, cap=4000):
    g = np.random.default_rng(seed); tot = 0
    for _ in range(runs):
        z = 0.0; cp = cm = 0.0; t = 0
        while t < cap:
            t += 1; x = g.normal(shift, 1.0)
            if kind == 'e':
                z = 0.2 * x + 0.8 * z; w = 3 * math.sqrt(0.2 / 1.8 * (1 - 0.8 ** (2 * t)))
                if abs(z) > w: break
            else:
                cp = max(0.0, cp + x - 0.5); cm = max(0.0, cm - x - 0.5)
                if cp > 5 or cm > 5: break
        tot += t
    return tot / runs
SH = (0.5, 1.0, 2.0)
ARLR = [(s, '%.0f' % arl_shew(s), '%.0f' % arl_shew(s, 4), '%.1f' % arl_sim('e', s), '%.1f' % arl_sim('c', s)) for s in SH]
assert float(ARLR[1][3]) < float(ARLR[1][1]) and float(ARLR[1][4]) < float(ARLR[1][1])
RAT = np.random.default_rng(6); SHM = (100.0, 100.8, 99.2)
RATIONAL = [[round(float(RAT.normal(SHM[k // 6 % 3], 0.5)), 2) for _ in range(4)] for k in range(18)]   # subgroups inside one shift (rational)
MIXED = [[round(float(RAT.normal(SHM[j], 0.5)), 2) for j in (0, 1, 2, 0)] for _ in range(18)]               # one reading from each shift in every subgroup
def width(g):
    d = C.xbar_r(g); return d['ux'][0] - d['lx'][0], len(beyond(d['x'], d['ux'], d['lx']))
WR, NR = width(RATIONAL); WM, NM = width(MIXED)
assert NR > NM
RULES = [(1, 'One point beyond three sigma', 'A large or sudden change'), (2, 'Nine in a row on one side of the centre line', 'A shift in the mean'), (3, 'Six in a row steadily rising or falling', 'A trend, such as tool wear'), (4, 'Fourteen in a row alternating up and down', 'Two alternating sources, such as two machines or an over-adjusting operator'), (5, 'Two of three beyond two sigma on the same side', 'An early warning of a shift'), (6, 'Four of five beyond one sigma on the same side', 'A smaller shift'), (7, 'Fifteen in a row within one sigma', 'Limits too wide, mixed streams or recorded data that have been smoothed'), (8, 'Eight in a row beyond one sigma on both sides', 'Mixed streams: points avoid the middle')]
RUL = tbl('The eight tests for special causes (Nelson)', ['Rule', 'Pattern', 'Usually means'], RULES)
HITS = tbl('Rules met by the 30 furnace temperatures (%s)' % SIM, ['Rule', 'First sample that meets it'], [(k, ('sample %d' % (v + 1)) if v is not None else 'not met') for k, v in sorted(NEL.items())])
CHOOSE = tbl('Choosing the chart', ['Data', 'Subgroup', 'Chart'], [('Measurements', 'One reading per sample', 'Individuals and moving range'), ('Measurements', '2 to 9 readings', 'X-bar and R'), ('Measurements', '10 or more readings', 'X-bar and S'), ('Measurements', 'Small shifts matter', 'EWMA or CUSUM'), ('Measurements', 'Many products, short runs', 'Short-run z chart'), ('Defective units', 'Constant n', 'np (or p)'), ('Defective units', 'n varies', 'p'), ('Defects', 'Constant area', 'c'), ('Defects', 'Area varies', 'u')])
ARLTAB = tbl('Average run length after a shift (readings until the first signal)', ['Shift (sigma)', 'Individuals', 'X-bar, n = 4', 'EWMA (simulated)', 'CUSUM (simulated)'], ARLR)
SUBT = tbl('Subgroups chosen two ways (%s)' % SIM, ['Design', 'Width of X-bar limits', 'Subgroups beyond a limit'], [('Four consecutive parts from one shift (rational)', '%.2f' % WR, NR), ('One part from each of three shifts in every subgroup', '%.2f' % WM, NM)])
VARS = tbl('Which characteristic to chart', ['Question', 'Why it matters'], [('Is it a critical-to-quality characteristic or a high-priority failure mode in the FMEA?', 'The chart should watch what the customer notices or what hurts most.'), ('Can it be measured quickly and without destroying the part?', 'A chart no one can feed on time will be abandoned.'), ('Is the measurement system good enough?', 'A gage that is noisier than the process buries signals; check the gage R&amp;R first.'), ('Can the operator act on a signal?', 'A signal that no one can respond to is only a record.'), ('Does an upstream characteristic cause it?', 'Chart the input you can control, not only the output you cannot.')])
DOC = tbl('What the control plan and SOP must record for each chart', ['Item', 'Example'], [('Characteristic and where measured', 'Fill weight at the filler outlet'), ('Measurement method and gage', 'Checkweigher 3, calibrated weekly'), ('Chart type and subgroup', 'X-bar and R, four consecutive bottles every 30 minutes'), ('Limits and when to recompute', 'From the first 25 stable subgroups; recompute after a confirmed change'), ('Rules in force', 'Beyond a limit, nine in a row'), ('Reaction plan', 'Stop, check the gage, check the last change, record the cause'), ('Owner', 'Line leader; reviewed by the process owner monthly')])
L4 = (h('Objectives of statistical process control') + ul('<b>Detect</b> a change while it is small enough to find its cause.', '<b>Separate</b> routine variation from special causes so that people do not adjust a stable process.', '<b>Predict</b>: a process in control is predictable, which is what planning and capability studies need.', '<b>Improve</b>: each cause found and removed narrows the limits.')
    + h('Choosing the chart') + CHOOSE + p('Start with the data type. For measurements, the subgroup size decides between I-MR, X-bar and R, and X-bar and S; for counts, the question is whether you are counting defective units or defects, and whether the sample size or area is constant.')
    + h('Selection of variables to chart') + VARS
    + h('Rational subgrouping') + p('A rational subgroup is chosen so that the variation inside the subgroup is only routine variation, and any difference between subgroups shows up as a signal. Mix shifts, machines or suppliers inside a subgroup and the within-subgroup range grows to include the very differences you are trying to see.') + SUBT
    + p('In this simulated example, subgroups drawn from one shift give X-bar limits only %.2f wide and show %d subgroups beyond the limits (the shifts differ). Subgroups made of one part from each of three shifts have limits %.2f wide, because the range now contains the shift differences, and show %d. The mixed design looks calm and tells you nothing.' % (WR, NR, WM, NM))
    + h('Run rules') + p('A point beyond a limit is the original rule. The other seven add power by looking for patterns that independent random points rarely make. Each extra rule also raises the false alarm rate, so use the ones that match the failures you worry about. The next lesson draws each rule, gives the usual cause and counts the false alarms. Western Electric\'s older rule 4 used a run of eight; Nelson\'s rule 2 uses nine.') + RUL + HITS
    + h('How fast does each chart detect a shift?') + p('The average run length (ARL) is the average number of readings before the first signal. For three-sigma limits on a stable normal process, a false alarm comes about once in 370 readings. After a shift, the Shewhart charts are slow for small shifts; EWMA and CUSUM are much faster. Averages of 2,000 simulated runs are shown for the last two columns.') + ARLTAB
    + h('Documentation: control plan, SOP and reaction plan') + p('A chart that is not written into the control plan stops being used when the Black Belt moves on. Record what is charted, how, who reads it and what happens on a signal.') + DOC + TPL)
EX4 = p('A hospital laboratory charts turnaround time per sample on an individuals chart and the proportion of repeat tests on a p chart. Each has a reaction plan, so a signal at 3 a.m. has a known first step: check the instrument log before calling the supervisor.')
add(key=('VIII', 'A'), slug='choose-the-chart-select-variables-and-read-rules', title='Choosing the chart, rational subgrouping and run rules', level='Apply', minutes=60,
    summary='Choose the chart, the subgroup and the variable; apply the run rules; know how fast each chart reacts; and write the reaction plan.',
    hook='The chart is only as useful as the subgroup, the rules and the reaction plan',
    scenario='A new line will have eight control charts. The Black Belt must decide what to chart, how to subgroup, which rules to switch on, and what each operator does when a chart signals.',
    objective='Select the chart from the data type, choose rational subgroups, apply the eight run rules, compare chart sensitivity by average run length, and document a control plan with a reaction plan. Level: Apply.',
    learn=L4, example_title='A second setting: a hospital laboratory', example=EX4,
    data=tbl('Daily furnace temperatures with moving ranges (%s)' % SIM, ['Day', 'Temperature (C)'], [(i + 1, '%.1f' % XS[i]) for i in range(30)]),
    nums_intro='<p>Use the numbers in the lesson. Average run length for a three-sigma individuals chart; whole numbers where asked.</p>',
    nums=[num('n_arl0', 'Average run length of a stable 3-sigma chart (false alarm once in ...)', round(arl_shew(0.0)), 3, 'One divided by 0.0027.'),
          num('n_arl1', 'Average run length of an individuals chart after a 1-sigma shift', round(arl_shew(1.0)), 3, 'One divided by the probability of a point beyond the limit.'),
          num('n_arl4', 'Average run length of an X-bar chart with n = 4 after a 1-sigma shift', round(arl_shew(1.0, 4), 1), 0.2, 'The shift is 2 standard errors, so the chance per subgroup is higher.'),
          num('n_rule6', 'First sample that meets rule 6 (four of five beyond one sigma on the same side)', NEL[6] + 1, 0.4, 'Use the table of rules met.'),
          num('n_w', 'Width of the X-bar limits for the rational subgroups', round(WR, 2), 0.02, 'UCL minus LCL from the table.'),
          num('n_w2', 'Width of the X-bar limits for the mixed subgroups', round(WM, 2), 0.02, 'The range includes the shift differences.')],
    checked='arl0 %.1f arl1 %.2f arl4 %.2f nelson %s widths %.3f %.3f beyond %d %d; sims %s.' % (arl_shew(0.0), arl_shew(1.0), arl_shew(1.0, 4), {k: (None if v is None else v + 1) for k, v in NEL.items()}, WR, WM, NR, NM, ARLR),
    decide=('dd', 'A line takes one part from each of three machines every hour and charts the mean and range. The chart is always calm, yet customers report machine-to-machine differences. What is the likely problem?', [('a', 'A. The limits are too wide because the subgroups mix machines; chart each machine separately or subgroup within a machine.'), ('b', 'B. The charts are too sensitive.'), ('c', 'C. The measurement unit is wrong.')], 'a',
            {'a': 'Right: the machine-to-machine difference sits inside the subgroup range.', 'b': 'A calm chart is not too sensitive.', 'c': 'No.'}),
    write=('Four or five sentences. Write the reaction plan for a signal on the fill-weight chart, for the line leader.',
           p('"When the chart shows a point beyond a limit or nine in a row on one side, stop adding product to the filler and check the checkweigher against the reference weight. If the gage is correct, check what changed in the last hour: product, bottles, tooling and operator. Record the cause on the log and restart only when the next four subgroups are inside the limits. Call the process engineer if the cause is not found within thirty minutes."'),
           rub3(('r1', 'Says what to check first', ('No', 'Mentioned', 'Explained')), ('r2', 'Records the cause', ('No', 'Mentioned', 'Yes')), ('r3', 'Has an escalation', ('No', 'Mentioned', 'Yes')))),
    form=dict(kind='table', caption='Control plan for three characteristics.', cols=['Characteristic', 'Chart', 'Subgroup', 'Rules', 'Reaction'], rows=3, req=3),
    check=[Q('A rational subgroup is chosen so that:', [('a', 'Variation inside it is routine and differences between subgroups show as signals.'), ('b', 'It contains as many different machines as possible.'), ('c', 'It always has five readings.')], 'a', {'a': 'Right.', 'b': 'That hides the differences.', 'c': 'The size is secondary.'}),
           Q('Rule 7 (fifteen in a row within one sigma) often points to:', [('a', 'Limits that are too wide, or mixed streams.'), ('b', 'A large shift.'), ('c', 'A tool breaking.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('The average run length of an in-control 3-sigma chart is about:', [('a', '370 readings.'), ('b', '20 readings.'), ('c', '10,000 readings.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('Before charting a variable, check:', [('a', 'That the measurement system is good enough.'), ('b', 'That it is cheap to print.'), ('c', 'That it has a round number as a target.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('A control plan should record:', [('a', 'The reaction plan for a signal.'), ('b', 'Only the limits.'), ('c', 'Only the chart type.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Write a one-page control plan for one characteristic on your own process, including the subgroup, the rules and the reaction plan.', review='Which run rules would you switch on for your process, and why those?',
    terms=[('Rational subgroup', 'A subgroup in which only routine variation acts.'), ('Average run length', 'The expected number of readings before a signal.'), ('Reaction plan', 'The written steps an operator takes when a chart signals.'), ('Control plan', 'The document recording what is charted and how it is controlled.')],
    guided=guided(('Step 1. Choose the characteristic.', ['Start from the FMEA and the CTQs.']), ('Step 2. Choose the chart and subgroup.', ['Use the table: data type, subgroup size, constant or changing n or area.']), ('Step 3. Choose the rules and write the reaction plan.', ['Match the rules to the failures you fear.'])),
    independent=indep('When the mean of an individuals chart has moved 2 sigma, the chance that a reading is beyond the nearer limit is 0.1587 (the far limit adds only about 0.00003). What is the average run length?', '<p>Per-reading probability = %.4f, so ARL = 1 / %.4f = <b>%.1f</b> readings.</p>' % (1 / arl_shew(2.0), 1 / arl_shew(2.0), arl_shew(2.0))),
    downloads=TPL)
