"""Green Belt deep lessons, batch G3 (Analyze): multi-vari (IV.A), correlation and regression (IV.A), hypothesis testing basics (IV.B), tests for means, variances and proportions (IV.B), gap analysis and root cause (IV.C).
Original wording, invented Prairie Works data. Every number in the text is computed here."""
import numpy as np
from scipy import stats as ss
import green_course as G
from yc_base import *
import figs
from ydeep5 import PRAC, guided, indep
from ydeep7 import bars_svg
from ygd1 import up, DIFT, PROFIT, GFW, OEE
LINK = '/six-sigma-sensei/green-belt/downloads/analyze/green-analyze-workbook.xlsx'
def DL(what): return '<div class="ss-callout"><h3>Download for this lesson</h3><p><a href="%s" download>Excel workbook</a>: %s</p></div>' % (LINK, what)

# ============ IV.A multi-vari: coating thickness, 3 shifts x 4 coils x 3 positions across the width
rng = np.random.default_rng(201)
SH, CO, PO = 3, 4, 3
sh_eff = [0.0, 0.4, -0.2]; MV = np.zeros((SH, CO, PO))
for s_ in range(SH):
    for c_ in range(CO):
        ce = rng.normal(0, 0.55)
        for p_ in range(PO): MV[s_, c_, p_] = round(float(25.0 + sh_eff[s_] + ce + [-1.1, 0.0, 1.1][p_] * 1.0 + rng.normal(0, 0.25)), 2)
GM_ = MV.mean(); pos_m = MV.mean(axis=(0, 1)); sh_m = MV.mean(axis=(1, 2)); coil_m = MV.mean(axis=2)
pos_rng = float(pos_m.max() - pos_m.min()); sh_rng = float(sh_m.max() - sh_m.min()); coil_rng = float((coil_m - coil_m.mean(axis=1, keepdims=True)).std(ddof=1))
ss_pos = SH * CO * ((pos_m - GM_) ** 2).sum(); ss_sh = CO * PO * ((sh_m - GM_) ** 2).sum()
ss_coil = PO * ((coil_m - sh_m[:, None]) ** 2).sum(); ss_tot = ((MV - GM_) ** 2).sum(); ss_res = ss_tot - ss_pos - ss_sh - ss_coil
SHARE = [100 * x / ss_tot for x in (ss_pos, ss_coil, ss_sh, ss_res)]
assert SHARE[0] > SHARE[1] > SHARE[2]
F_MV = bars_svg('Where the variation sits, share of total sum of squares', ['Across the width', 'Coil to coil', 'Shift to shift', 'Left over'], [round(x, 1) for x in SHARE], 'Share of total variation in 36 coating thickness readings: across the width %.1f percent, coil to coil %.1f percent, shift to shift %.1f percent, everything else %.1f percent. The largest piece is the position across the strip, so a shift-to-shift fix would miss most of the problem.' % tuple(SHARE), 'Percent')
L4A = (h('A case from the coating line: find the family of variation first') + p('Coating thickness is read at three positions across the strip (left, centre, right) on four coils per shift, three shifts: 36 readings. A <b>multi-vari study</b> sorts variation into families without any experiment: <b>positional</b> (within a piece), <b>cyclical</b> (piece to piece) and <b>temporal</b> (shift to shift or day to day).')
    + tbl('Averages by family (%s)' % SIM, ['Family', 'Averages', 'Range of averages'], [('Across the width (left, centre, right)', ', '.join('%.2f' % v for v in pos_m), '%.2f' % pos_rng), ('Shift (1, 2, 3)', ', '.join('%.2f' % v for v in sh_m), '%.2f' % sh_rng), ('Coil to coil inside a shift', 'standard deviation of coil averages within shifts', '%.2f' % coil_rng)])
    + F_MV
    + p('Share of the total sum of squares: <b>%.0f percent</b> across the width, <b>%.0f percent</b> coil to coil, <b>%.0f percent</b> shift to shift and %.0f percent left over. The edge-to-edge profile is the biggest piece. That points at the coater: roll crown, slot gap or air knife, not the operators or the shift.' % tuple(SHARE))
    + p('Multi-vari charts show the same thing as a picture: each coil is a vertical bar from its lowest to highest reading with the average marked, laid out in time order. A family whose bars are long holds the variation. The method narrows a hundred possible causes to a handful before you spend a dollar on an experiment. It tells you where; it does not prove why.')
    + PRAC('Sorting variation into families is the analysis step of the ' + PROFIT + ' case: it stops a project spending its first month on retraining when the cause is hardware.'))
GUIDED_A = guided(('Step 1. List the families you can sample.|', ['Within a piece, piece to piece, time to time, and by machine or supplier if you have several.']), ('Step 2. Sample so every family shows up.|', ['Three positions on four coils on three shifts gives all three families in 36 readings.']), ('Step 3. Average by family and compare ranges.|', ['Positions, shifts, coils.']), ('Step 4. Pick the family with the biggest share.|', ['Work on that one first; leave the others.']))
INDEP_A = indep('A hospital pharmacy measures fill volume of IV bags on 3 pumps, 5 bags each, 3 times a day. Averages by pump: 100.2, 100.3, 100.1 mL. Averages by time of day: 99.4, 100.2, 101.0. Bag to bag within a pump and time: about 0.1 mL. Where is the variation and what would you check?', '<p>The pump averages differ by 0.2 mL and the time-of-day averages by 1.6 mL, so the variation is <b>temporal</b>, not by pump. Check what changes through the day: ambient temperature, fluid temperature, a start-of-shift calibration drift or a refill pattern. Pump replacement would not help.</p>')
LESSON_A = up('where-does-the-variation-come-from', L4A, guided=GUIDED_A, independent=INDEP_A, downloads=DL('the 36 readings, family averages and the sum-of-squares split.'))

# ============ IV.A correlation and regression: line speed vs reject rate over 20 runs
rng = np.random.default_rng(203)
SPD = np.round(rng.uniform(60, 110, 20), 0); REJ = np.round(1.0 + 0.045 * (SPD - 60) + rng.normal(0, 0.55, 20), 2)
RR, RP = ss.pearsonr(SPD, REJ); LR = ss.linregress(SPD, REJ); R2 = LR.rvalue ** 2
N_ = len(SPD); SE_B = LR.stderr; TCRIT = ss.t.ppf(0.975, N_ - 2); CI_LO, CI_HI = LR.slope - TCRIT * SE_B, LR.slope + TCRIT * SE_B
PRED = LR.intercept + LR.slope * 90; RES = REJ - (LR.intercept + LR.slope * SPD); SE_RES = float(np.sqrt((RES ** 2).sum() / (N_ - 2)))
assert RP < 0.001
F_SC = figs.scatter('Reject rate against line speed, 20 runs', [float(x) for x in SPD], [float(x) for x in REJ], 'Twenty production runs. Each dot is one run: line speed in metres per minute on the horizontal axis, reject rate in percent on the vertical. The dots rise from lower left to upper right and the fitted line has a slope of %.3f percentage points per metre per minute.' % LR.slope, 'Speed (m/min)', 'Reject %', fit=(float(LR.intercept), float(LR.slope)))
L4B = (h('A case from the slitter: does running faster cost quality?') + p('Twenty runs, each with its average speed and its reject rate (%s). Plot first.' % SIM) + F_SC
    + tbl('Regression results', ['Quantity', 'Value', 'Meaning'], [('Correlation r', '%.2f' % RR, 'Strength and direction of a straight-line relation, from -1 to +1'), ('R-squared', '%.0f%%' % (100 * R2), 'Share of the run-to-run variation in rejects that speed explains'), ('Slope', '%.3f' % LR.slope, 'Reject rate rises this many points for each extra metre per minute'), ('95%% interval for slope', '%.3f to %.3f' % (CI_LO, CI_HI), 'The data are consistent with a slope anywhere in this range'), ('Intercept', '%.2f' % LR.intercept, 'Predicted reject rate at zero speed: outside the data, so not meaningful by itself'), ('P-value for the slope', '< 0.001', 'A slope this large is very unlikely by chance if there were no relation')])
    + p('Prediction at 90 m/min: %.2f + %.3f &times; 90 = <b>%.2f percent</b>. The residual standard deviation is %.2f points, so an individual run at that speed could easily land a point either side.' % (LR.intercept, LR.slope, PRED, SE_RES))
    + p('<b>Cautions.</b> Predict only inside the range of the data (60 to 110 here). Check the residuals for curvature and for growing spread. Correlation is not cause: faster runs may also be the ones on thin gauge, and thin gauge may be the real driver. A confirmed cause comes from an experiment or a controlled comparison, not from a scatter plot.')
    + PRAC('A line-speed equation is the evidence behind a speed-loss decision in the ' + OEE + ': slowing down to cut rejects is only worth it if the gain in good tonnes beats the loss in rate.'))
GUIDED_B = guided(('Step 1. Plot y against x.|', ['Look for straight, curved, clustered or outlying points before computing anything.']), ('Step 2. Fit the line and read r, R-squared and the slope.|', ['Excel: LINEST, SLOPE, INTERCEPT, RSQ.']), ('Step 3. Put an interval on the slope.|', ['Slope plus or minus t times its standard error.']), ('Step 4. Check residuals and the range.|', ['Plot residuals against speed and against time.']))
INDEP_B = indep('A bakery records oven temperature (x, in degrees C) and loaf height (y, in cm) for 12 batches and gets r = 0.30 and a p-value of 0.34. Can it say temperature does not affect height?', '<p>No. With 12 points a correlation of 0.30 is well within chance, so the study has little power to detect a modest effect. It has not shown there is no effect. It also looks only at straight-line relations, and the temperature range may have been narrow. Collect more batches over a wider range.</p>')
LESSON_B = up('correlation-and-regression', L4B, guided=GUIDED_B, independent=INDEP_B, downloads=DL('the 20 runs with SLOPE, INTERCEPT, RSQ, CORREL and the interval.'))

# ============ IV.B hypothesis testing basics, errors and power
SD_ = 2.0; DELTA = 1.0
def power_two(n, d=DELTA, sd=SD_, alpha=0.05):
    df = 2 * n - 2; nc = d / (sd * np.sqrt(2.0 / n)); tc = ss.t.ppf(1 - alpha / 2, df)
    return float(1 - ss.nct.cdf(tc, df, nc) + ss.nct.cdf(-tc, df, nc))
NS = [5, 10, 20, 30, 40, 64]; PW_ = [power_two(n) for n in NS]
N80 = next(n for n in range(2, 200) if power_two(n) >= 0.80)
assert 60 <= N80 <= 70
F_PW = bars_svg('Power to detect a 1.0 minute shift, by sample size per group', [str(n) for n in NS], [round(100 * x) for x in PW_], 'Power, in percent, of a two-sample t-test at the 5 percent level to catch a true difference of 1.0 minute when the standard deviation is 2.0 minutes. Power is %.0f percent at 10 per group and %.0f percent at 64 per group.' % (100 * PW_[1], 100 * PW_[-1]), 'Power %')
L4C = (h('A case from the maintenance shop: two kinds of wrong answer') + p('A crew tries a new bearing-change method. The claim to test: the new method shortens the average change time. The <b>null hypothesis</b> says nothing changed; the <b>alternative</b> says it did. A test either rejects the null or fails to reject it. It never proves the null.')
    + tbl('The four outcomes', ['', 'Truth: no real change', 'Truth: real change'], [('Test says change', 'Type I error (false alarm), chance = alpha, usually 5%', 'Correct: this is the power, 1 minus beta'), ('Test says no change', 'Correct', 'Type II error (a miss), chance = beta')])
    + p('<b>Alpha</b> is the false-alarm rate you accept (5 percent is a habit, not a law). <b>Beta</b> is the chance of missing a real change, and <b>power</b> is 1 minus beta. Power depends on four things: the size of the difference that matters (here 1.0 minute), the spread (standard deviation 2.0 minutes), alpha, and the sample size.')
    + tbl('Power by sample size (%s)' % SIM, ['Per group', 'Power'], [(n, '%.0f%%' % (100 * w)) for n, w in zip(NS, PW_)]) + F_PW
    + p('With 10 jobs per method the test catches a one-minute improvement only <b>%.0f percent</b> of the time. To reach 80 percent power you need about <b>%d jobs per group</b>. A study that fails to find a difference with 10 per group says almost nothing.' % (100 * PW_[1], N80))
    + p('<b>Practical versus statistical significance.</b> With enough data a trivial 0.05-minute change becomes significant. Decide in advance the smallest difference worth acting on, then size the study to detect it. The p-value is the chance of data this extreme if the null is true; it is not the chance the null is true.')
    + PRAC('Power is how a ' + GFW + ' reviewer should challenge an "it made no difference" claim: ask what difference the study could have detected.'))
GUIDED_C = guided(('Step 1. State the null and the alternative in plain words.|', ['"The new method has the same mean time" against "different" or "shorter".']), ('Step 2. Set alpha and the difference that matters.|', ['Decide with the process owner, before looking at data.']), ('Step 3. Find the sample size for 80 percent power.|', ['Excel has no direct power function; use the workbook table or a calculator.']), ('Step 4. After the test, report the interval, not only the p-value.|', ['An interval shows what sizes of effect remain plausible.']))
INDEP_C = indep('A school tests a new reading programme on 15 pupils per group and finds no significant difference. The principal concludes the programme does not work. Respond.', '<p>With 15 per group the study may only detect large effects. Ask what the power was for the smallest difference that would matter, and report the interval for the difference. If the interval runs from a loss to a worthwhile gain, the study is inconclusive, not negative. Plan a larger trial.</p>')
LESSON_C = up('hypothesis-testing-basics', L4C, guided=GUIDED_C, independent=INDEP_C, downloads=DL('a power table for two-sample tests across sample sizes and differences.'))

# ============ IV.B tests for means, variances, proportions
rng = np.random.default_rng(207)
OLD = np.round(rng.normal(52, 8.0, 18), 1); NEW = np.round(rng.normal(43, 4.5, 16), 1)
TT = ss.ttest_ind(OLD, NEW, equal_var=False); D_ = float(OLD.mean() - NEW.mean())
se = float(np.sqrt(OLD.var(ddof=1) / len(OLD) + NEW.var(ddof=1) / len(NEW)))
dfw = se ** 4 / ((OLD.var(ddof=1) / len(OLD)) ** 2 / (len(OLD) - 1) + (NEW.var(ddof=1) / len(NEW)) ** 2 / (len(NEW) - 1)); TC = ss.t.ppf(0.975, dfw)
CI_D = (D_ - TC * se, D_ + TC * se)
FV = float(OLD.var(ddof=1) / NEW.var(ddof=1)); FP = 2 * min(ss.f.sf(FV, len(OLD) - 1, len(NEW) - 1), ss.f.cdf(FV, len(OLD) - 1, len(NEW) - 1))
X1, N1, X2, N2 = 40, 400, 18, 380
P1, P2 = X1 / N1, X2 / N2; PP = (X1 + X2) / (N1 + N2); ZP = (P1 - P2) / np.sqrt(PP * (1 - PP) * (1 / N1 + 1 / N2)); PVP = 2 * ss.norm.sf(abs(ZP))
PRE = np.round(rng.normal(30, 5, 12), 1); POST = np.round(PRE - rng.normal(2.0, 2.2, 12), 1); PT = ss.ttest_rel(PRE, POST)
assert TT.pvalue < 0.05 and PVP < 0.05
E_ = [28 + 4 * i for i in range(9)]
F_BX = figs.histogram('Old method change times, minutes', E_, [int(sum(1 for x in OLD if E_[i] <= x < E_[i] + 4)) for i in range(8)], 'Eighteen bearing-change times with the old method, spread from the low thirties to the high sixties minutes. Mean %.1f, standard deviation %.1f.' % (OLD.mean(), OLD.std(ddof=1)), xlabel='Minutes')
L4D = (h('A case from the maintenance shop: pick the test that matches the question') + tbl('Which test for which question', ['Question', 'Test', 'Needs'], [('Is the mean different between two methods?', 'Two-sample t (Welch, no equal-variance assumption)', 'Roughly bell-shaped data, independent groups'), ('Did the same units change before and after?', 'Paired t', 'Pairs; analyse the differences'), ('Is the spread different?', 'F test (or Levene, which is sturdier)', 'Normal data for F'), ('Are two rates different?', 'Two-proportion z (or chi-square)', 'Enough events in each cell, about 5 or more'), ('Do several groups differ?', 'One-way ANOVA', 'Similar spreads, independent groups')])
    + p('<b>Means.</b> Old method: %d jobs, mean %.1f minutes, sd %.1f. New method: %d jobs, mean %.1f, sd %.1f. Welch t-test: difference <b>%.1f minutes</b>, t = %.2f, p = %.4f; 95 percent interval for the difference %.1f to %.1f minutes. The new method is faster, and the interval says by how much.' % (len(OLD), OLD.mean(), OLD.std(ddof=1), len(NEW), NEW.mean(), NEW.std(ddof=1), D_, TT.statistic, TT.pvalue, CI_D[0], CI_D[1]))
    + F_BX
    + p('<b>Variances.</b> The ratio of variances is %.1f (F test p = %.3f). The new method is also steadier, which matters for scheduling, not only for the average.' % (FV, FP))
    + p('<b>Proportions.</b> Bearings re-fitted within a week: %d of %d with the old method (%.1f%%) and %d of %d with the new (%.1f%%). Two-proportion z = %.2f, p = %.3f. The faster method does not cost reliability; it seems to improve it.' % (X1, N1, 100 * P1, X2, N2, 100 * P2, ZP, PVP))
    + p('<b>Paired.</b> Twelve crews timed before and after training: mean fall %.1f minutes, paired t = %.2f, p = %.3f. Pairing removes crew-to-crew differences from the noise.' % (float((PRE - POST).mean()), PT.statistic, PT.pvalue))
    + PRAC('Always report the interval for the difference with the p-value. A ' + PROFIT + ' case needs the size of the saving, not only the word "significant".'))
GUIDED_D = guided(('Step 1. Say what type of data and how many groups.|', ['Continuous or counts? Two groups or more? Same units twice?']), ('Step 2. Check the assumptions.|', ['Histogram for shape, similar spreads, independence.']), ('Step 3. Run the test and read the interval.|', ['Excel: T.TEST, F.TEST, or the Data Analysis tool; the workbook has the formulas.']), ('Step 4. Say what it means in business units.|', ['Minutes saved per change times changes per year times cost per minute.']))
INDEP_D = indep('A bakery compares loaf weights from two ovens: oven A mean 502 g (sd 6, n 20), oven B mean 497 g (sd 5, n 20). Is the difference real?', '<p>Difference 5 g. Standard error = square root of (36/20 + 25/20) = %.2f. t = 5 / %.2f = %.2f, with about 38 degrees of freedom: p = %.4f. Yes, the difference is real; the 95%% interval is about 5 &plusmn; %.1f g. Whether 5 g matters depends on the labelled weight and the cost of giveaway.</p>' % (np.sqrt(36 / 20 + 25 / 20), np.sqrt(36 / 20 + 25 / 20), 5 / np.sqrt(36 / 20 + 25 / 20), 2 * ss.t.sf(5 / np.sqrt(36 / 20 + 25 / 20), 38), ss.t.ppf(0.975, 38) * np.sqrt(36 / 20 + 25 / 20)))
LESSON_D = up('tests-for-means-variances-and-proportions', L4D, guided=GUIDED_D, independent=INDEP_D, downloads=DL('Welch t, F, two-proportion and paired tests with the data and formulas.'))

# ============ IV.C gap analysis and root cause: yield gap, pareto of causes, chi-square on cause by shift
LINES = [('Line 1', 91.2), ('Line 2', 88.6), ('Line 3', 93.4), ('Line 4', 86.9)]; TARGET = 92.0; OUTPUT = {'Line 1': 4200, 'Line 2': 3800, 'Line 3': 4600, 'Line 4': 3100}
GAPT = sum((TARGET - y) / 100 * OUTPUT[n] for n, y in LINES if y < TARGET)
CAUSES = [('Edge trim over spec', 118), ('Splice scrap', 64), ('Start-up scrap', 41), ('Coating defects', 27), ('Other', 14)]; CT = sum(v for _, v in CAUSES)
CUM = np.cumsum([v for _, v in CAUSES]) / CT * 100
TAB = np.array([[44, 36, 38], [31, 17, 16]])  # rows: edge trim over spec vs other causes across shifts? (cause counts by shift)
CHI = ss.chi2_contingency(np.array([[58, 30, 30], [60, 70, 52]]), correction=False)
assert CHI[1] < 0.05
F_PA = figs.pareto('Scrap tonnes by cause, last quarter', [c for c, _ in CAUSES], [v for _, v in CAUSES], 'Five causes of coil scrap by tonnes. Edge trim over specification is the largest at %d of %d tonnes, %.0f percent; the first two causes together account for %.0f percent.' % (CAUSES[0][1], CT, 100 * CAUSES[0][1] / CT, CUM[1]), 'Tonnes')
L4E = (h('A case from the slitting department: size the gap, then find the cause') + p('Target yield is %.1f percent. Lines 1, 2 and 4 are below it.' % TARGET)
    + tbl('Yield gap by line (%s)' % SIM, ['Line', 'Yield %', 'Gap to target, points', 'Monthly output, tonnes', 'Tonnes lost against target'], [(n, '%.1f' % y, '%.1f' % (TARGET - y) if y < TARGET else 'at target', OUTPUT[n], '%.0f' % ((TARGET - y) / 100 * OUTPUT[n]) if y < TARGET else '0') for n, y in LINES])
    + p('Closing the gap on the three lines is worth about <b>%.0f tonnes a month</b> of extra saleable product. Multiply by the margin per tonne to set a ceiling for what a project may spend. Line 3 beats target, which is useful: what does Line 3 do differently?' % GAPT)
    + F_PA
    + p('The first two causes explain %.0f percent of scrap. Take the top cause and ask <b>why</b> until you reach something you can change.' % CUM[1])
    + tbl('Five whys on edge trim', ['Why', 'Answer', 'Evidence needed'], [('Why was the trim over spec?', 'Operators trim wide to be safe', 'Observe two shifts'), ('Why trim wide?', 'Edge cracks appear unpredictably', 'Defect log by shift'), ('Why unpredictable?', 'Coil width varies from the supplier', 'Measure incoming width on 30 coils'), ('Why does width vary?', 'Slit width drifts during the upstream run', 'Ask the supplier for their SPC chart'), ('Why no feedback?', 'Incoming width is not checked at receiving', 'Check the receiving procedure')])
    + p('A story is not a cause until data supports it. Test whether the shifts differ in how often the scrap is edge trim. Of 118 edge-trim scrap events, 58 were on days, 30 on afternoons and 30 on nights; the other 182 events split 60, 70 and 52. Chi-square on the 2 &times; 3 table gives chi-square = %.1f with 2 degrees of freedom, p = %.4f. Day shift has an unusually high share of trim scrap (49 percent of its events against 30 and 37 percent). That is a lead (day shift trims wider, or receives different coils), to be confirmed by observation, not a verdict.' % (CHI[0], CHI[1]))
    + PRAC('A yield gap in tonnes and dollars is the entry ticket for the ' + DIFT + ': it turns "we have a scrap problem" into a number that ranks against other projects.'))
GUIDED_E = guided(('Step 1. Define the gap in the units the business uses.|', ['Tonnes and dollars, not "a few points".']), ('Step 2. Break it down by line, product, shift and cause.|', ['A Pareto chart on the cause.']), ('Step 3. Ask why on the top cause until you can act.|', ['Stop when the answer is a thing you control.']), ('Step 4. Verify with data before you fix.|', ['Compare groups, or test the suspect directly.']))
INDEP_E = indep('A call centre has a target of 80 percent of calls answered in 20 seconds. Teams A, B, C reach 72, 79 and 85 percent on 6,000, 4,500 and 5,000 calls a month. Size the gap in calls and say what to examine.', '<p>Team A: 8 points on 6,000 = 480 calls. Team B: 1 point on 4,500 = 45 calls. Team C is over target. Total gap about 525 calls a month, nine tenths of it in Team A. Examine what team C does and what team A lacks: staffing at peaks, call types, tools. Do not average the three teams: the average (about 78 percent) hides where the gap sits.</p>')
LESSON_E = up('gap-analysis-and-root-cause', L4E, guided=GUIDED_E, independent=INDEP_E, downloads=DL('the gap table, Pareto data and the chi-square calculation.'))

LESSONS = [LESSON_A, LESSON_B, LESSON_C, LESSON_D, LESSON_E]
