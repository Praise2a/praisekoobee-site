"""Green Belt course, batch 3: Domain IV (Analyze). Original wording, invented data (fictional manufacturer Prairie Works)."""
import math, statistics as st
import numpy as np
from scipy import stats
from yc_base import *

LESSONS = []
def add(**k): LESSONS.append(k)

# ================================================================ IV.A multi-vari
SH = {'A': [[10.02, 10.03, 10.05], [10.01, 10.04, 10.05], [10.02, 10.03, 10.06]],
      'B': [[10.03, 10.04, 10.06], [10.04, 10.05, 10.07], [10.03, 10.05, 10.07]],
      'C': [[10.07, 10.08, 10.10], [10.06, 10.09, 10.10], [10.07, 10.08, 10.11]]}
_within = st.mean(max(p) - min(p) for s in SH.values() for p in s)
_pm = {k: [st.mean(p) for p in v] for k, v in SH.items()}
_part = st.mean(max(v) - min(v) for v in _pm.values())
_sm = {k: st.mean(x for p in v for x in p) for k, v in SH.items()}
_shift = max(_sm.values()) - min(_sm.values())
_big = max(('within-part', _within), ('part-to-part', _part), ('shift-to-shift', _shift), key=lambda t: t[1])[0]
assert _big == 'shift-to-shift'
_c_mean = _sm['C']
add(key=('IV', 'A'), slug='where-does-the-variation-come-from', title='Where does the variation come from? Multi-vari studies', level='Analyze', minutes=40,
    summary='Split variation into within-part, part-to-part and shift-to-shift, and decide where to look next.',
    hook='Same part, same shift, three readings, and they still differ',
    scenario='A bore diameter has a spec of 10.00 to 10.12 mm. Three shifts each made three parts, and each part was measured at three positions. The team wants to know where to look: the machine, the setup, or the shift.',
    objective='Plan a multi-vari study, calculate within-part, part-to-part and shift-to-shift variation from a table, and say which family of causes to investigate first. Level: Analyze.',
    learn=h('Why the tool matters, and when it fails') + p('A multi-vari study narrows a large list of possible causes to one family before you spend effort on tests. It fails when the sample is too small to show each family, when the study is run over a short period that hides time effects, or when the factor that matters was not measured at all.')
        + tbl('Three families of variation', ['Family', 'Also called', 'Compare'], [('Positional', 'Within-part', 'Readings at different places on the same part'), ('Cyclical', 'Part-to-part, lot-to-lot', 'Parts made one after another under the same conditions'), ('Temporal', 'Shift-to-shift, over time', 'Groups made at different times')])
        + h('How to run one') + ul('Choose the characteristic and the families to compare.', 'Take small samples (three to five) at planned times, and measure each part at defined positions.', 'Record everything, then plot the range of each sample on a time axis (a multi-vari chart).', 'Compare the size of the ranges between the families. The family with the largest spread is where to look first.', 'After the fix, repeat the study to confirm it worked.')
        + p('The multi-vari chart is a way of seeing, not a test. It shows where the spread is, not why it is there. Follow it with root cause work and, if needed, a designed experiment.'),
    example_title='A second setting: invoice approval time',
    example=p('A finance team times invoice approvals for three clerks, over four weeks, five invoices each week. Spread within a clerk-week is 1 day, spread between weeks for one clerk is 1.5 days, but the spread between clerks is 6 days. The largest family is between clerks, so the team looks at how clerks work, not at weekly volume.')
        + h('The realistic mistake') + p('The team adds approvers because \u201cthe month-end rush\u201d seems the cause.')
        + h('The correction') + p('The study shows the spread comes from differences between people, not time. Standardize the method first.'),
    data=tbl('Bore diameter, mm: three parts per shift, three positions per part (%s)' % SIM, ['Shift', 'Part', 'Top', 'Middle', 'Bottom'], [(s, i + 1, *p) for s, v in SH.items() for i, p in enumerate(v)]),
    nums_intro='<p>Average the ranges. Use three decimals.</p>',
    nums=[num('n_w', 'Average within-part range, mm', round(_within, 3), 0.0006, 'For each of the nine parts take the largest minus the smallest reading, then average the nine ranges.'), num('n_p', 'Average part-to-part range of part means within a shift, mm', round(_part, 3), 0.0006, 'Within each shift take the range of the three part means, then average over three shifts.'), num('n_s', 'Shift-to-shift range of the three shift means, mm', round(_shift, 3), 0.0006, 'Mean of all nine readings in each shift, then largest minus smallest.'), num('n_c', 'Mean diameter of shift C, mm', round(_c_mean, 3), 0.0006, 'Average of the nine readings for shift C.')],
    checked='within-part %.3f; part-to-part %.3f; shift-to-shift %.3f. Largest: %s. Shift C mean %.3f.' % (_within, _part, _shift, _big, _c_mean),
    decide=('dd', 'Where should the team look first?', [('a', 'A. Inside the part: the fixture or the gauge position.'), ('b', 'B. Between parts made in a row.'), ('c', 'C. Between shifts: what differs in setup, material or method at shift C.')], 'c',
            {'a': 'Within-part spread is the smallest family here.', 'b': 'Part-to-part spread is small.', 'c': 'Right: the shift means differ by far more than anything inside a shift.'}),
    write=('Three or four sentences. Tell the production manager what the study shows and what you will do next.',
           p('\u201cMost of the variation is between shifts. Shift C runs about 0.05 mm larger than shift A, while the spread inside a part is about 0.03 mm and between parts under 0.01 mm. I will compare the setup sheet, material lot and tool offset at the start of shift C against the others, and repeat the study after any change.\u201d'),
           rub3(('r1', 'Names the largest family with numbers', ('Not named', 'Named', 'Named with numbers')), ('r2', 'Next step fits the finding', ('Unrelated', 'General', 'Specific')), ('r3', 'Plain language', ('Jargon', 'Mixed', 'Plain')))),
    form=dict(kind='table', caption='Multi-vari summary.', cols=['Family', 'Spread (units)', 'Rank'], rows=3, req=3),
    check=[('Positional variation is also called:', [('a', 'Within-part'), ('b', 'Shift-to-shift'), ('c', 'Lot-to-lot')], 'a', {'a': 'Right.', 'b': 'That is temporal.', 'c': 'That is cyclical.'}),
           ('A multi-vari chart is mainly used to:', [('a', 'See which family of variation is largest.'), ('b', 'Prove a cause.'), ('c', 'Set control limits.')], 'a', {'a': 'Right.', 'b': 'It guides the search; it does not prove a cause.', 'c': 'No.'}),
           ('A typical sample for each time point is:', [('a', 'Three to five parts.'), ('b', 'One part.'), ('c', 'A thousand parts.')], 'a', {'a': 'Right.', 'b': 'One part cannot show spread.', 'c': 'Too much for a first look.'}),
           ('After making a change you should:', [('a', 'Repeat the study to confirm.'), ('b', 'Assume it worked.'), ('c', 'Stop measuring.')], 'a', {'a': 'Right.', 'b': 'Check it.', 'c': 'No.'}),
           ('If every family shows a similar spread, the study suggests:', [('a', 'The cause is spread across the process or in a factor not measured.'), ('b', 'The gauge is perfect.'), ('c', 'The process is capable.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'Not necessarily.'})],
    assign='Plan a multi-vari study for one characteristic in your area. List the three families you would compare and the sample you would take.',
    review='Which family did you expect to be largest, and would you have looked there before the study?',
    terms=[('Multi-vari study', 'A planned comparison of variation within parts, between parts and over time.'), ('Positional variation', 'Differences at places on one part.'), ('Cyclical variation', 'Differences between consecutive parts.'), ('Temporal variation', 'Differences over time or between shifts.')])

# ================================================================ IV.A correlation and regression
X = [1, 2, 3, 4, 5, 6, 7, 8]; Y = [4, 6, 7, 9, 10, 13, 13, 16]
_r = np.corrcoef(X, Y)[0, 1]; _lr = stats.linregress(X, Y)
_pred = _lr.intercept + _lr.slope * 10
_tstat = _r * math.sqrt(len(X) - 2) / math.sqrt(1 - _r ** 2); _pv = 2 * (1 - stats.t.cdf(abs(_tstat), len(X) - 2))
assert abs(_tstat - _lr.slope / _lr.stderr) < 1e-6
add(key=('IV', 'A'), slug='correlation-and-regression', title='Correlation and simple regression', level='Analyze', minutes=45,
    summary='Calculate a correlation coefficient, fit a straight line, and say what the line can and cannot tell you.',
    hook='Does more of x really mean more of y?',
    scenario='Prairie Works recorded oven set-point deviation (degrees above standard) and the number of rejected parts that shift, for eight shifts. The planner wants to know if the two move together and what to expect at ten degrees.',
    objective='Calculate and interpret r and r squared, fit a least-squares line, test whether the slope is zero, and avoid claiming cause from correlation or predicting outside the data. Level: Analyze.',
    learn=h('Why the tool matters, and when it fails') + p('A scatter diagram plus a line turns a vague suspicion into a size and a direction. It fails when the relationship is not straight, when one odd point drives the line, when a third factor moves both, and when someone predicts far outside the range of the data.')
        + ul('<b>Correlation coefficient r:</b> between \u22121 and +1. Its sign gives direction, its size gives strength of a straight-line relationship. r near 0 says there is no straight-line relationship, not that there is no relationship.', '<b>r squared:</b> the share of the variation in y accounted for by the straight line.', '<b>Least squares line:</b> y = a + bx, where b = [n\u03a3xy \u2212 \u03a3x\u03a3y] / [n\u03a3x\u00b2 \u2212 (\u03a3x)\u00b2] and a = mean y \u2212 b \u00d7 mean x.', '<b>Test of the slope:</b> H0: slope = 0. t = b / standard error of b, with n \u2212 2 degrees of freedom. For simple regression this is the same test as testing r.')
        + p('<b>Correlation is not causation.</b> Two variables can move together because one causes the other, because a third one drives both, or by chance. A designed experiment is what separates them. Always plot first. Four data sets with identical r can look completely different.'),
    example_title='A second setting: a call centre',
    example=p('Call volume and average wait time across 20 days show r = 0.82. The line says each extra 100 calls adds about 40 seconds of wait. The data covers 300 to 900 calls a day, so the line says nothing about a 2,000-call day.')
        + h('The realistic mistake') + p('The team forecasts wait time for a promotion day with five times the usual volume.')
        + h('The correction') + p('Predict only inside the range of the data, or collect new data at that level.'),
    data=tbl('Oven set-point deviation and rejects, eight shifts (%s)' % SIM, ['Shift', 'Deviation, degrees (x)', 'Rejects (y)'], [(a, a, b) for a, b in zip(X, Y)]),
    nums_intro='<p>Use two decimals except the p-value, which needs four.</p>',
    nums=[num('n_r', 'Correlation coefficient r', round(_r, 2), 0.011, 'Use a spreadsheet CORREL function.'), num('n_r2', 'r squared', round(_r ** 2, 2), 0.011, 'Square r.'), num('n_b', 'Slope b, rejects per degree', round(_lr.slope, 2), 0.011, 'The least squares formula, or SLOPE().'), num('n_a', 'Intercept a', round(_lr.intercept, 2), 0.011, 'Mean of y minus b times mean of x.'), num('n_pred', 'Predicted rejects at 10 degrees', round(_pred, 1), 0.06, 'a + b \u00d7 10. This is slightly outside the data (1 to 8): note that.'), num('n_t', 'Test statistic t for the slope', round(_tstat, 1), 0.2, 'b divided by its standard error, 6 degrees of freedom.')],
    checked='r %.2f; r\u00b2 %.2f; slope %.2f; intercept %.2f; prediction at 10 = %.1f (extrapolation); t = %.1f, p < 0.0001 (%.6f).' % (_r, _r ** 2, _lr.slope, _lr.intercept, _pred, _tstat, _pv),
    decide=('dd', 'The line predicts 18.8 rejects at ten degrees, but you only have data from 1 to 8. What do you do?', [('a', 'A. Report 18.8 as fact.'), ('b', 'B. Report it as a rough estimate outside the data, and collect data nearer 10 if it matters.'), ('c', 'C. Discard the line.')], 'b',
            {'a': 'Outside the range the straight line may not hold.', 'b': 'Right.', 'c': 'The line is useful inside the data.'}),
    write=('Three or four sentences. A manager says: \u201cThe correlation is 0.99, so the oven drift causes the rejects.\u201d What do you say?',
           p('\u201cThe two move together very closely, and the slope is real, about 1.6 rejects per degree. That fits the oven being a cause, but correlation alone does not prove it, because something else could be moving with the oven, such as the material batch. A short trial where we hold the oven at standard for two shifts would tell us.\u201d'),
           rub3(('r1', 'Separates correlation from cause', ('No', 'Mentions', 'Explains with a possible third factor')), ('r2', 'Uses numbers', ('None', 'Some', 'Slope and r given')), ('r3', 'Suggests a way to check', ('None', 'Vague', 'Specific trial')))),
    form=dict(kind='rows', caption='Your regression summary.', rows=[('plot', 'What the scatter diagram shows', 'Straight, curved, outliers.'), ('r', 'r and r squared', ''), ('line', 'The line and what the slope means', 'Units per unit.'), ('range', 'The range of the data, and a prediction inside it', ''), ('cause', 'What this does not show', 'Cause, other factors, range.')]),
    check=[('r = \u22120.9 means:', [('a', 'A strong negative straight-line relationship.'), ('b', 'A weak relationship.'), ('c', 'No relationship.')], 'a', {'a': 'Right.', 'b': 'Close to \u22121 is strong.', 'c': 'That would be near 0.'}),
           ('If r = 0.8 then r squared is:', [('a', '0.64'), ('b', '0.80'), ('c', '0.89')], 'a', {'a': 'Right.', 'b': 'That is r.', 'c': 'That is the square root.'}),
           ('Which is the null hypothesis for the slope?', [('a', 'The slope is zero.'), ('b', 'The slope is one.'), ('c', 'r is one.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Predicting far outside the data range is:', [('a', 'Risky: the line may not hold there.'), ('b', 'Always accurate.'), ('c', 'Required.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Two variables are correlated. What is the safest statement?', [('a', 'They move together; cause needs more evidence.'), ('b', 'One causes the other.'), ('c', 'They are identical.')], 'a', {'a': 'Right.', 'b': 'Not shown by correlation.', 'c': 'No.'})],
    assign='Plot two measures from your work against each other. Describe what you see before calculating anything, then calculate r.',
    review='Did the picture or the number change what you believed?',
    terms=[('Correlation coefficient', 'r, from \u22121 to +1.'), ('Least squares', 'The line that minimizes the sum of squared vertical gaps.'), ('Extrapolation', 'Predicting outside the range of the data.'), ('Coefficient of determination', 'r squared, the share of variation explained by the line.')])

# ================================================================ IV.B hypothesis basics
_sig, _del = 4.0, 2.0
_za, _zb = stats.norm.ppf(0.975), stats.norm.ppf(0.80)
_n = math.ceil(((_za + _zb) * _sig / _del) ** 2)
_se32 = _sig / math.sqrt(_n); _crit = 1.96 * _se32
_power = 1 - stats.norm.cdf(1.96 - _del / _se32) + stats.norm.cdf(-1.96 - _del / _se32)
_n10 = math.ceil(((_za + _zb) * _sig / 1.0) ** 2)
assert (_n, _n10) == (32, 126) and 0.80 < _power < 0.82, (_n, _n10, _power)
add(key=('IV', 'B'), slug='hypothesis-testing-basics', title='Hypothesis testing basics: errors, power and sample size', level='Evaluate', minutes=45,
    summary='State hypotheses, explain the two errors, size a sample, and separate statistical from practical significance.',
    hook='Is the change real, or just this sample?',
    scenario='A fixture change is meant to cut average cycle time by 2 minutes. Cycle time varies with a standard deviation of 4 minutes. How many orders must the team time before and after to have a fair chance of seeing it, and what does a result mean?',
    objective='Write null and alternative hypotheses, explain type I error, type II error, power and p-value, calculate a sample size, and distinguish statistical from practical significance. Level: Evaluate.',
    learn=h('Why the tool matters, and when it fails') + p('Hypothesis tests stop a team from reacting to noise and from missing a real gain. They fail when the sample is too small to see the gain, when the question is not defined before the data arrives, and when a tiny difference is celebrated because it is statistically significant.')
        + ul('<b>Null hypothesis H0:</b> the status quo, no difference or no effect. It can be rejected or not rejected, never proved.', '<b>Alternative H1:</b> what you will conclude if the data contradict H0. Two-sided (not equal) or one-sided (greater, or less).', '<b>Significance level \u03b1:</b> the chance of rejecting a true H0 (type I error, the false alarm). Usually 0.05.', '<b>\u03b2:</b> the chance of failing to reject a false H0 (type II error, a missed effect). <b>Power</b> = 1 \u2212 \u03b2.', '<b>p-value:</b> the chance of data at least this extreme if H0 is true. Reject H0 when p is below \u03b1.')
        + tbl('The error table', ['', 'H0 true', 'H0 false'], [('Reject H0', 'Type I error (\u03b1)', 'Correct (power, 1 \u2212 \u03b2)'), ('Do not reject H0', 'Correct (1 \u2212 \u03b1)', 'Type II error (\u03b2)')])
        + h('Sample size') + p('For comparing a mean with a target using a known standard deviation, n = [(z for \u03b1/2 + z for \u03b2) \u00d7 \u03c3 / \u03b4]\u00b2, where \u03b4 is the smallest difference worth detecting. For \u03b1 = 0.05 two-sided and power 0.80 the z values are 1.96 and 0.84. Halving \u03b4 quadruples n.')
        + p('<b>Statistical versus practical significance.</b> With enough data, any difference becomes statistically significant. Always ask whether the difference is large enough to matter in money, time or risk. The reverse also holds: a practically important difference can fail to be significant if the sample is small.'),
    example_title='A second setting: a pharmacy',
    example=p('A pharmacy wants to know if a new label cuts dispensing errors from 2.0% to 1.5%. The sample needed to see that small a change is in the thousands. With 200 prescriptions the test has almost no power.')
        + h('The realistic mistake') + p('After 200 prescriptions the result is \u201cnot significant\u201d, and the team concludes the label does not work.')
        + h('The correction') + p('\u201cNot significant\u201d from a tiny sample means \u201cnot enough data\u201d. Calculate the sample you need first.'),
    data=p('Standard deviation of cycle time \u03c3 = %.1f minutes (assumed known from past data). Smallest difference worth detecting \u03b4 = %.1f minutes. \u03b1 = 0.05 two-sided. Target power 0.80.' % (_sig, _del)),
    nums_intro='<p>Round the sample size up to a whole number. Other values to two decimals.</p>',
    nums=[num('n_n', 'Sample size n for \u03b4 = 2 minutes', _n, 0, 'Use z = 1.96 and 0.84: ((1.96 + 0.84) \u00d7 4 / 2)\u00b2.'), num('n_n1', 'Sample size n if \u03b4 were 1 minute', _n10, 0, 'Halving \u03b4 multiplies n by four, then round up.'), num('n_se', 'Standard error with the first sample size, minutes', round(_se32, 2), 0.011, '\u03c3 / \u221an.'), num('n_pow', 'Power at that sample size when the true shift is 2 minutes', round(_power, 2), 0.02, 'Normal approximation: close to the 0.80 target, slightly above because n was rounded up.')],
    checked='n = %d for \u03b4 = 2 (%d for \u03b4 = 1); SE %.2f; power %.2f.' % (_n, _n10, _se32, _power),
    decide=('dd', 'A trial of 12 orders shows no significant improvement (p = 0.30). What is the right conclusion?', [('a', 'A. The fixture does not work.'), ('b', 'B. We have not shown it works. 12 orders gives low power; time more orders before deciding.'), ('c', 'C. The null hypothesis is proved true.')], 'b',
            {'a': 'A small sample cannot show the fixture does not work.', 'b': 'Right.', 'c': 'A test cannot prove the null.'}),
    write=('Three or four sentences. Explain to a manager why you want 32 timed orders on each side before deciding about the fixture.',
           p('\u201cCycle time varies by about 4 minutes from order to order, so a handful of orders can look better or worse by chance. To be 80% likely to see a 2-minute gain if it is real, while keeping the false-alarm risk at 5%, we need about 32 orders before and 32 after. A smaller trial could easily miss a real gain.\u201d'),
           rub3(('r1', 'Gives the reason in plain words', ('Jargon', 'Partly', 'Plain')), ('r2', 'Links sample size to variation and gain', ('Missing', 'One of them', 'Both')), ('r3', 'Mentions both risks', ('None', 'One', 'Both')))),
    form=dict(kind='rows', caption='Your test plan.', rows=[('h0', 'Null hypothesis', ''), ('h1', 'Alternative hypothesis', 'One-sided or two-sided, and why.'), ('alpha', '\u03b1 and the cost of a false alarm', ''), ('delta', 'Smallest difference worth detecting', 'In units and why it matters.'), ('n', 'Sample size and how you got it', '')]),
    check=[('A type I error is:', [('a', 'Rejecting a true null hypothesis.'), ('b', 'Failing to reject a false null.'), ('c', 'Using a small sample.')], 'a', {'a': 'Right.', 'b': 'That is type II.', 'c': 'No.'}),
           ('Power is:', [('a', 'The chance of detecting a real effect: 1 \u2212 \u03b2.'), ('b', 'The significance level.'), ('c', 'The p-value.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Halving the difference you want to detect makes the required sample:', [('a', 'About four times larger.'), ('b', 'Half.'), ('c', 'The same.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('A p-value of 0.03 at \u03b1 = 0.05 means:', [('a', 'Reject the null hypothesis.'), ('b', 'Fail to reject.'), ('c', 'The effect is large.')], 'a', {'a': 'Right.', 'b': 'The p-value is below alpha.', 'c': 'It says nothing about size.'}),
           ('A very large sample finds a 0.01-minute gain significant. The right question is:', [('a', 'Is a 0.01-minute gain worth anything?'), ('b', 'Can we run more?'), ('c', 'Is p small?')], 'a', {'a': 'Right: practical significance.', 'b': 'No.', 'c': 'It already is.'})],
    assign='Pick a change you want to test. Write H0 and H1, \u03b1, the smallest gain worth detecting and the sample you would need.',
    review='What gain did you decide was worth detecting, and who agreed with that number?',
    terms=[('Null hypothesis', 'The status quo, no effect.'), ('Type I error', 'False alarm, probability \u03b1.'), ('Type II error', 'Missed effect, probability \u03b2.'), ('Power', 'Probability of detecting a real effect.'), ('p-value', 'Chance of data this extreme if the null is true.')])

# ================================================================ IV.B tests for means, variances, proportions
A = [41, 44, 39, 46, 43, 45, 42, 40, 44, 43]; B = [38, 41, 37, 40, 39, 42, 38, 36, 40, 39]
_t = stats.ttest_ind(A, B, equal_var=False)
_tp = stats.ttest_rel([41, 44, 39, 46, 43, 45, 42, 40], [38, 42, 38, 42, 41, 43, 40, 39])
G1 = [12.1, 11.8, 12.4, 12.0]; G2 = [12.9, 13.2, 12.8, 13.1]; G3 = [12.2, 12.5, 12.3, 12.6]
_f = stats.f_oneway(G1, G2, G3)
_ft = np.var(A, ddof=1) / np.var(B, ddof=1); _fp = 2 * min(stats.f.cdf(_ft, 9, 9), 1 - stats.f.cdf(_ft, 9, 9))
_chi = stats.chi2_contingency([[18, 82], [8, 92]], correction=False)
_pa, _pb = 18 / 100, 8 / 100
_pp = (18 + 8) / 200; _zp = (_pa - _pb) / math.sqrt(_pp * (1 - _pp) * (2 / 100))
assert abs(_zp ** 2 - _chi[0]) < 1e-6
add(key=('IV', 'B'), slug='tests-for-means-variances-and-proportions', title='Tests for means, variances and proportions', level='Analyze', minutes=60,
    summary='Pick the right test for the question, run it, and say what it shows in plain words.',
    hook='Which test, and what does it say?',
    scenario='Prairie Works compares two packing methods, three suppliers\u2019 coating thickness and two inspection scripts. Each question needs a different test, and each answer needs to be reported plainly.',
    objective='Choose between a two-sample t test, a paired t test, an F test, one-way ANOVA and a chi-square or two-proportion test; run it; and report the result with its limits. Level: Analyze.',
    learn=h('Why the tool matters, and when it fails') + p('The right test depends on the data and the question. A wrong choice gives a p-value that looks precise and means nothing. Tests fail when the observations are not independent, when the data is very skewed with a small sample, and when many tests are run and only the significant one is reported.')
        + tbl('Choosing a test', ['Question', 'Data', 'Test'], [('Is the mean different from a target?', 'One sample, continuous', 'One-sample t'), ('Do two groups have different means?', 'Two independent samples, continuous', 'Two-sample t (Welch if variances differ)'), ('Did the same items change?', 'Before and after on the same items', 'Paired t (test the differences)'), ('Do two groups have different variances?', 'Two samples, continuous', 'F test (needs near-normal data)'), ('Do three or more means differ?', 'Several groups, continuous', 'One-way ANOVA, then compare pairs if it is significant'), ('Do two proportions differ?', 'Counts of defective out of total', 'Two-proportion z, or chi-square on a 2 \u00d7 2 table (same answer)'), ('Does a count pattern fit an expected one?', 'Categories, counts', 'Chi-square goodness of fit')])
        + p('<b>Pairing</b> removes variation between items, so a paired design can find a small change that an independent design would miss. <b>ANOVA</b> compares variation between groups with variation within groups: F = mean square between / mean square within. A significant F says at least one mean differs, not which. A <b>chi-square</b> test of a table compares observed counts with the counts expected if the groups were the same.')
        + p('The conditions matter. One-way ANOVA needs normally distributed populations, independent samples and similar variances in every group. The F test for two variances and the chi-square test for a single variance also assume normality and are sensitive when the data is not normal. Check the assumptions with a plot before the test: roughly symmetric, no extreme outliers, independent observations. Report the difference with its size and a confidence interval, not only the p-value.'),
    example_title='A second setting: three delivery routes',
    example=p('Delivery times for three routes (n = 10 each) give F = 9.4 with p = 0.0008. At least one route differs. A follow-up pairwise comparison shows route 3 is slower than routes 1 and 2, which do not differ from each other.')
        + h('The realistic mistake') + p('The team runs three separate two-sample tests, and one is \u201csignificant\u201d at p = 0.04.')
        + h('The correction') + p('Running several tests inflates the chance of a false alarm. Start with ANOVA, then compare pairs with an adjustment.'),
    data=tbl('Pack time, seconds, 10 packs per method (%s)' % SIM, ['Pack', 'Method A', 'Method B'], [(i + 1, a, b) for i, (a, b) in enumerate(zip(A, B))])
        + tbl('Coating thickness, \u00b5m, four samples per supplier (%s)' % SIM, ['Sample', 'Supplier 1', 'Supplier 2', 'Supplier 3'], [(i + 1, a, b, c) for i, (a, b, c) in enumerate(zip(G1, G2, G3))])
        + tbl('Label inspection: mislabelled out of 100 (%s)' % SIM, ['Script', 'Mislabelled', 'Correct'], [('Old script', 18, 82), ('New script', 8, 92)]),
    nums_intro='<p>Two decimals for statistics, four for p-values. Use a spreadsheet or statistics tool.</p>',
    nums=[num('n_dm', 'Difference in mean pack time, A minus B, seconds', round(np.mean(A) - np.mean(B), 2), 0.011, 'Mean of A minus mean of B.'), num('n_tt', 'Two-sample t statistic (unequal variances)', round(abs(_t.statistic), 2), 0.06, 'Welch t, absolute value.'), num('n_tp', 'p-value of that test', round(_t.pvalue, 4), 0.0006, 'Two-sided.'), num('n_ft', 'ANOVA F statistic for the three suppliers', round(_f.statistic, 1), 0.2, 'One-way, three groups of four.'), num('n_fp', 'ANOVA p-value', round(_f.pvalue, 4), 0.0006, ''), num('n_ch', 'Chi-square statistic for the inspection scripts (no continuity correction)', round(_chi[0], 2), 0.02, 'Expected mislabelled count under no difference is 13 in each row.'), num('n_chp', 'Its p-value', round(_chi[1], 3), 0.0006, 'One degree of freedom.')],
    checked='Welch t = %.2f, p = %.4f; ANOVA F = %.1f, p = %.4f; chi-square %.2f, p = %.3f (equal to z\u00b2 = %.2f from the two-proportion test).' % (abs(_t.statistic), _t.pvalue, _f.statistic, _f.pvalue, _chi[0], _chi[1], _zp ** 2),
    decide=('dd', 'The ANOVA is significant. What can you say?', [('a', 'A. All three suppliers differ from each other.'), ('b', 'B. At least one supplier differs; a pairwise comparison shows which.'), ('c', 'C. Supplier 3 is best.')], 'b',
            {'a': 'ANOVA does not say that.', 'b': 'Right.', 'c': 'It does not rank.'}),
    write=('Three or four sentences for the packing supervisor. What do the pack-time data show, and how sure are you?',
           p('\u201cMethod B is faster by about 3.7 seconds per pack on average (A 42.7 s, B 39.0 s). With 10 packs per method, the difference is very unlikely to be chance (p about 0.0007). Whether 3.7 seconds matters depends on volume: at 5,000 packs a day it is about five hours of labour. I would confirm on a full shift.\u201d'),
           rub3(('r1', 'States the difference with units', ('No', 'Partly', 'Yes')), ('r2', 'Explains the evidence in plain words', ('Jargon', 'Mixed', 'Plain')), ('r3', 'Connects to practical value', ('No', 'Vague', 'Quantified')))),
    form=dict(kind='table', caption='Test choice table.', cols=['Question', 'Data', 'Test chosen', 'Assumption to check'], rows=4, req=4),
    check=[('The same eight operators are timed before and after training. The right test is:', [('a', 'Paired t.'), ('b', 'Two-sample t.'), ('c', 'Chi-square.')], 'a', {'a': 'Right: the same items measured twice.', 'b': 'The observations are linked.', 'c': 'The data is continuous.'}),
           ('Three supplier means are compared. Use:', [('a', 'One-way ANOVA.'), ('b', 'Three separate t tests.'), ('c', 'One t test.')], 'a', {'a': 'Right.', 'b': 'Inflates the false-alarm rate.', 'c': 'Compares only two.'}),
           ('A significant ANOVA tells you:', [('a', 'At least one mean differs.'), ('b', 'Which mean differs.'), ('c', 'All means differ.')], 'a', {'a': 'Right.', 'b': 'Not which.', 'c': 'Not all.'}),
           ('The chi-square test of a 2 \u00d7 2 table of defective counts is equivalent to:', [('a', 'A two-proportion z test.'), ('b', 'A paired t.'), ('c', 'A correlation.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('An F test compares:', [('a', 'Two variances.'), ('b', 'Two proportions.'), ('c', 'Two medians.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Pick a comparison you could make in your area. Say which test fits, what you would check first, and what difference would matter.',
    review='Would you have chosen the same test before this lesson?',
    terms=[('Paired t test', 'Tests the average of before-and-after differences on the same items.'), ('ANOVA', 'Compares variation between groups with variation within groups.'), ('Chi-square test', 'Compares observed counts with expected counts.'), ('F statistic', 'A ratio of two variances.')])

# ================================================================ IV.C gap analysis and root cause
CUR = {'Lead time, days': (21, 7), 'Wait time, minutes': (3000, 500), 'Rolled throughput yield, %': (90, 95), 'Cost of poor quality, % of expenses': (25, 10)}
CAUSES = [('Missing label data', 41), ('Wrong carrier code', 23), ('Late pick', 14), ('Damaged carton', 9), ('Address error', 7), ('Other', 6)]
_tot = sum(c for _, c in CAUSES); _cum2 = 100 * (CAUSES[0][1] + CAUSES[1][1]) / _tot
_gap = {k: abs(v[0] - v[1]) for k, v in CUR.items()}
_red = 100 * (21 - 7) / 21
assert _tot == 100 and _cum2 == 64.0 and round(_red, 1) == 66.7
add(key=('IV', 'C'), slug='gap-analysis-and-root-cause', title='Gap analysis and root cause analysis', level='Analyze', minutes=45,
    summary='Size the gap between where you are and where you need to be, and trace the biggest contributor to a root cause with evidence.',
    hook='A long list of causes and one short week',
    scenario='Shipments leave late. The team has a current state (lead time 21 days), a target (7 days) and 100 recorded late-shipment causes. They need a gap table, a Pareto chart and a root cause they can defend.',
    objective='Build a gap table from current and target values, rank causes with a Pareto analysis, and carry the top cause through a why-chain, a cause-and-effect diagram and a test of the cause. Level: Analyze.',
    learn=h('Why the tool matters, and when it fails') + p('Gap analysis says how far you are from the target, and root cause work says why. Both fail when the target is a guess, when the cause list is opinions, and when the \u201croot cause\u201d is really another symptom or a person to blame.')
        + ul('<b>Gap analysis:</b> compare the current and target state on defined measures: gap = target \u2212 current, and the percent of the current value it represents.', '<b>Pareto analysis:</b> count causes, sort largest to smallest and add the cumulative percent. A few causes usually produce most of the effect.', '<b>5 Whys:</b> ask why of each answer until you reach a cause you can act on, and check each step with evidence.', '<b>Cause-and-effect diagram:</b> group possible causes by category (method, machine, material, measurement, people, environment) to make sure none is skipped.', '<b>Test the cause:</b> change it and see the effect move, or compare cases with and without it.')
        + p('A root cause is one that, if removed, prevents the problem from coming back, and for which you have data. If you cannot think of a way to confirm it, it is still a hypothesis.'),
    example_title='A second setting: patient wait',
    example=p('Average wait is 62 minutes against a target of 30: gap 32 minutes, or 52% of the current value. A Pareto of reasons for delay shows 55% are \u201cwaiting for a free room\u201d. The why-chain reaches \u201cdischarged patients remain in rooms until paperwork is done\u201d, which the team confirms by timing 20 discharges.')
        + h('The realistic mistake') + p('The team hires another receptionist because \u201cregistration is slow\u201d.')
        + h('The correction') + p('The Pareto shows registration is 8% of delay. Work on room turnover.'),
    data=tbl('Gap table: current and target (%s)' % SIM, ['Measure', 'Current', 'Target'], [(k, v[0], v[1]) for k, v in CUR.items()])
        + tbl('Causes of 100 late shipments (%s)' % SIM, ['Cause', 'Count'], CAUSES),
    nums_intro='<p>One decimal for percentages.</p>',
    nums=[num('n_g1', 'Lead-time gap, days', _gap['Lead time, days'], 0, 'Current minus target.'), num('n_g2', 'Lead-time gap as % of the current value', round(_red, 1), 0.06, 'The gap divided by 21, times 100.', '%'), num('n_g3', 'Wait-time gap, minutes', _gap['Wait time, minutes'], 0, ''), num('n_c1', 'Share of late shipments from the top cause, %', 41.0, 0.06, 'Count divided by 100.', '%'), num('n_c2', 'Cumulative % for the top two causes', _cum2, 0.06, '41 + 23.', '%')],
    checked='lead-time gap %d days (%.1f%% of current); wait gap %d; top cause 41%%; top two 64%%.' % (_gap['Lead time, days'], _red, _gap['Wait time, minutes']),
    decide=('dd', 'The top cause is \u201cmissing label data\u201d. The team asks why five times and arrives at \u201cthe operator forgot\u201d. What is wrong?', [('a', 'A. Nothing: it is the root cause.'), ('b', 'B. A person forgetting is a symptom. Ask why the process lets an unlabelled order reach packing.'), ('c', 'C. Five whys is too few.')], 'b',
            {'a': 'Blaming a person stops the analysis too early.', 'b': 'Right: fix the process that allows the error.', 'c': 'The count is not the issue.'}),
    write=('Three or four sentences. Which cause will you work on first, and what evidence would show you have the root cause and not a symptom?',
           p('\u201cMissing label data is 41% of late shipments, so I start there. I would trace ten recent cases back to see where the data was lost, then change the step that allows it, for example making the label field required before release. The root cause is confirmed if that cause drops sharply in the next 50 shipments.\u201d'),
           rub3(('r1', 'Uses the Pareto to choose', ('No', 'Partly', 'Yes with numbers')), ('r2', 'Looks for the process cause, not a person', ('Blames a person', 'Mixed', 'Process')), ('r3', 'Names a way to confirm', ('None', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Five whys with evidence.', cols=['Why?', 'Answer', 'Evidence'], rows=5, req=3, rowlabel='Why'),
    check=[('A gap analysis compares:', [('a', 'Current state with target state.'), ('b', 'Two suppliers.'), ('c', 'Two time periods only.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('In a Pareto chart the line shows:', [('a', 'The cumulative percent.'), ('b', 'The average.'), ('c', 'The target.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('A good root cause is one that:', [('a', 'If removed, prevents the problem, and has supporting data.'), ('b', 'Names the person involved.'), ('c', 'Is quickest to fix.')], 'a', {'a': 'Right.', 'b': 'Blame is not a cause.', 'c': 'Speed is not the test.'}),
           ('The six categories of a cause-and-effect diagram usually include:', [('a', 'Method, machine, material, measurement, people, environment.'), ('b', 'Top, middle, bottom.'), ('c', 'Plan, do, check.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Why test a suspected cause?', [('a', 'Without a test it is only a hypothesis.'), ('b', 'To delay the project.'), ('c', 'To please the sponsor.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Take one problem you own. Write the current state, the target and the gap. Then rank the known causes and test the largest.',
    review='Was your first guess at the root cause the top bar of the Pareto?',
    terms=[('Gap analysis', 'Comparison of current and target state.'), ('Pareto analysis', 'Ranking causes by size with a cumulative line.'), ('5 Whys', 'Repeated why questions toward an actionable cause.'), ('Root cause', 'A cause which, removed, prevents recurrence.')])
