"""Black Belt course, batch 5: Part VI (Analyze). Original wording, invented data (Prairie Works). Every number comes from code."""
import math, statistics as st
import numpy as np
from scipy import stats as S
from yc_base import *

LESSONS = []
def add(**k): LESSONS.append(k)
def Q(q, opts, key, fb): return (q, opts, key, fb)

# ================================================================ VI.A relationships
X = [150, 155, 160, 165, 170, 175, 180, 185, 190, 195]           # oven temperature, degrees C
Y = [41.2, 39.8, 38.9, 37.1, 36.4, 34.8, 34.1, 31.9, 31.2, 29.7]  # cure time, minutes
n = len(X); mx, my = st.mean(X), st.mean(Y)
sxx = sum((x - mx) ** 2 for x in X); sxy = sum((x - mx) * (y - my) for x, y in zip(X, Y)); syy = sum((y - my) ** 2 for y in Y)
b1 = sxy / sxx; b0 = my - b1 * mx; r = sxy / math.sqrt(sxx * syy); r2 = r * r
sse = sum((y - (b0 + b1 * x)) ** 2 for x, y in zip(X, Y)); s = math.sqrt(sse / (n - 2)); seb1 = s / math.sqrt(sxx)
tb = b1 / seb1; pb = 2 * S.t.sf(abs(tb), n - 2); tcrit = S.t.ppf(0.975, n - 2)
x0 = 172; yh = b0 + b1 * x0
se_mean = s * math.sqrt(1 / n + (x0 - mx) ** 2 / sxx); se_pred = s * math.sqrt(1 + 1 / n + (x0 - mx) ** 2 / sxx)
ci = (yh - tcrit * se_mean, yh + tcrit * se_mean); pi = (yh - tcrit * se_pred, yh + tcrit * se_pred)
chk = np.polyfit(X, Y, 1); assert abs(chk[0] - b1) < 1e-9 and abs(chk[1] - b0) < 1e-9
lr = S.linregress(X, Y); assert abs(lr.rvalue - r) < 1e-9 and abs(lr.slope - b1) < 1e-9
add(key=('VI', 'A'), slug='relationships-between-variables', title='Correlation, regression, slope test and prediction intervals', level='Analyze', minutes=60,
    summary='Fit a line, test the slope, check residuals, and tell a confidence interval from a prediction interval.',
    hook='A tight line is not a licence to predict',
    scenario='Prairie Works cures a coating in an oven. Cure time seems to fall as oven temperature rises. The Black Belt must say how strong the relationship is, whether the slope is real, and what to promise for one new batch.',
    objective='Compute and interpret the correlation coefficient and coefficient of determination, fit and test a simple regression, check the model assumptions, and distinguish a confidence interval for a mean response from a prediction interval for one new value. Level: Analyze.',
    learn=h('Why the tool matters, and when it fails') + p('Regression turns a pattern into a number you can plan with. It fails when the line is extended beyond the data, when residuals show a curve or a fan that nobody looked at, when a handful of points drive the fit, and when correlation is read as cause.')
        + ul('<b>Correlation coefficient r:</b> strength and direction of the straight-line relationship, from \u22121 to +1. r\u00b2 is the share of the variation in y that the line accounts for.', '<b>Least squares:</b> b1 = Sxy / Sxx and b0 = mean(y) \u2212 b1 \u00d7 mean(x). The line minimizes the sum of squared vertical distances.', '<b>Test of the slope:</b> H0: \u03b21 = 0 against H1: \u03b21 \u2260 0, with t = b1 / SE(b1) on n \u2212 2 degrees of freedom. SE(b1) = s / \u221aSxx, where s = \u221a(SSE / (n \u2212 2)).', '<b>Assumptions:</b> the errors are independent, normal, with constant variance, and the relationship is linear. Check with a normal probability plot of the residuals, residuals against fitted values, and residuals in time order. Normality tests need at least eight points.', '<b>Confidence interval for the mean response</b> at x0 is narrower than the <b>prediction interval for one new value</b>, because the second adds the scatter of an individual observation: s\u221a(1 + 1/n + (x0 \u2212 mean)\u00b2/Sxx) against s\u221a(1/n + (x0 \u2212 mean)\u00b2/Sxx).', '<b>Multiple regression</b> uses several predictors. Watch for predictors that move together (collinearity), and prefer the simplest model that is adequate.')
        + p('Predictions are only safe inside the range of x that was observed. Outside it, the relationship is an assumption.'),
    example_title='A second setting: a call centre',
    example=p('Call length rises with the number of screens an agent must open: r = 0.82, slope 0.9 minutes per screen. The 95 percent interval for the mean call length at 6 screens is 6.0 to 6.8 minutes, but the interval for one new call is 3.1 to 9.7 minutes. Staffing should use the first, and a promise to one customer should use the second.')
        + h('The realistic mistake') + p('The centre quotes the narrow interval to a customer as the time \u201ctheir\u201d call will take.')
        + h('The correction') + p('The narrow interval is about the average. A single call has the spread of individual calls on top.'),
    data=tbl('Oven temperature and cure time, ten batches (%s)' % SIM, ['Batch', 'Temperature, \u00b0C', 'Cure time, min'], [(i + 1, x, y) for i, (x, y) in enumerate(zip(X, Y))]) + p('Question point: x\u2080 = %d \u00b0C. Use two-sided 95 percent intervals.' % x0),
    nums_intro='<p>Four decimals for r, three for the slope and intercept, two for the intervals.</p>',
    nums=[num('n_r', 'Correlation coefficient r', round(r, 4), 0.00006, 'Sxy / \u221a(Sxx \u00d7 Syy).'), num('n_r2', 'Coefficient of determination r\u00b2, %', round(100 * r2, 1), 0.06, '', '%'), num('n_b1', 'Slope b1, minutes per \u00b0C', round(b1, 3), 0.0006, 'Sxy / Sxx.'), num('n_b0', 'Intercept b0', round(b0, 2), 0.006, ''), num('n_t', 't statistic for the slope', round(tb, 2), 0.06, 'b1 / SE(b1), 8 degrees of freedom.'), num('n_yh', 'Predicted cure time at 172 \u00b0C', round(yh, 2), 0.006, ''), num('n_cl', 'Lower limit, 95% confidence interval for the mean at 172 \u00b0C', round(ci[0], 2), 0.012, ''), num('n_pl', 'Lower limit, 95% prediction interval for one batch at 172 \u00b0C', round(pi[0], 2), 0.012, '')],
    checked='r %.4f r2 %.4f b1 %.4f b0 %.3f s %.4f se(b1) %.4f t %.2f p %.2g; yhat(172) %.3f; CI (%.2f, %.2f); PI (%.2f, %.2f).' % (r, r2, b1, b0, s, seb1, tb, pb, yh, ci[0], ci[1], pi[0], pi[1]),
    decide=('dd', 'The sponsor asks you to promise customers a cure time at 172 \u00b0C. Which interval should the promise be based on?', [('a', 'A. The confidence interval for the mean, because it is narrower and sounds better.'), ('b', 'B. The prediction interval, because a customer receives one batch, not the average.'), ('c', 'C. The range of the ten observed times.')], 'b',
            {'a': 'It describes the average of many batches, not one.', 'b': 'Right.', 'c': 'The observed range ignores the fitted relationship and the uncertainty about it.'}),
    write=('Four or five sentences. Report the regression to the plant manager and say what it supports and what it does not.',
           p('\u201cCure time falls about %.2f minutes for every degree the oven runs hotter, with a correlation of %.2f; the line accounts for %.0f percent of the variation in cure time and the slope is clearly not zero (t = %.1f, p below 0.001). At 172 \u00b0C the average cure time is about %.1f minutes, between %.1f and %.1f, but any one batch could take from %.1f to %.1f. The data cover 150 to 195 \u00b0C only, so I would not extend the line, and I have only ten batches, so the residual checks are weak. This does not show that heat alone causes the shorter time; it was not a designed experiment.\u201d' % (abs(b1), abs(r), 100 * r2, abs(tb), yh, ci[0], ci[1], pi[0], pi[1])),
           rub3(('r1', 'Reports strength and slope with evidence', ('No', 'Partly', 'Yes')), ('r2', 'Uses the right interval for the use', ('No', 'Mentioned', 'Explained')), ('r3', 'States limits (range, causation, residuals)', ('None', 'One', 'Two or more')))),
    form=dict(kind='table', caption='Regression summary.', cols=['Quantity', 'Value', 'Meaning', 'Caution'], rows=6, req=4),
    check=[Q('r\u00b2 is the share of:', [('a', 'The variation in y accounted for by the line.'), ('b', 'The points on the line.'), ('c', 'The slope.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('The test of the slope uses how many degrees of freedom for n pairs?', [('a', 'n \u2212 2'), ('b', 'n \u2212 1'), ('c', 'n')], 'a', {'a': 'Right: two parameters are estimated.', 'b': 'That is for a single mean.', 'c': 'No.'}),
           Q('A prediction interval is wider than a confidence interval for the mean because it adds:', [('a', 'The scatter of an individual observation.'), ('b', 'A larger sample.'), ('c', 'A different slope.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('A curved pattern in the residual plot suggests:', [('a', 'The linear model is inadequate.'), ('b', 'The model is perfect.'), ('c', 'The sample is too large.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('Extrapolating beyond the observed x range is risky because:', [('a', 'The relationship may not continue.'), ('b', 'The slope changes sign.'), ('c', 'The data is lost.')], 'a', {'a': 'Right.', 'b': 'Not necessarily.', 'c': 'No.'})],
    assign='Fit a line to ten pairs from your own work. Plot the residuals and write one sentence on what they show.',
    review='Did the residual plot change your view of the line?',
    terms=[('Least squares', 'The line that minimizes squared vertical distances.'), ('Coefficient of determination', 'The share of variation in y accounted for by the line.'), ('Prediction interval', 'An interval for one new observation.'), ('Collinearity', 'Predictors that move together.')])

# ================================================================ VI.B-1 tests for means and proportions
A_ = [41.8, 43.1, 42.5, 44.0, 41.2, 43.6, 42.9, 44.4, 42.0, 43.3]   # old method, minutes
B_ = [39.9, 41.5, 40.2, 42.1, 40.8, 39.5, 41.9, 40.4, 41.1, 40.0]   # new method
ta = S.ttest_ind(A_, B_, equal_var=False); da = st.mean(A_) - st.mean(B_)
sea = math.sqrt(st.variance(A_) / 10 + st.variance(B_) / 10)
df_w = (st.variance(A_) / 10 + st.variance(B_) / 10) ** 2 / ((st.variance(A_) / 10) ** 2 / 9 + (st.variance(B_) / 10) ** 2 / 9)
ci_d = (da - S.t.ppf(0.975, df_w) * sea, da + S.t.ppf(0.975, df_w) * sea)
Fv = st.variance(A_) / st.variance(B_); pF = 2 * min(S.f.sf(Fv, 9, 9), S.f.cdf(Fv, 9, 9))
p1, n1, p2, n2 = 36 / 400, 400, 22 / 400, 400
ppool = (36 + 22) / 800; zp = (p1 - p2) / math.sqrt(ppool * (1 - ppool) * (1 / n1 + 1 / n2)); pp = 2 * S.norm.sf(abs(zp))
sd_est, delta = 1.1, 1.0
n_per = math.ceil(2 * ((S.norm.ppf(0.975) + S.norm.ppf(0.80)) * sd_est / delta) ** 2)
add(key=('VI', 'B'), slug='tests-for-means-and-proportions', title='Hypothesis tests for means, variances and proportions, with sample size and power', level='Analyze', minutes=65,
    summary='Run a two-sample t test, an F test and a two-proportion test, and size a study for a given power.',
    hook='Statistically significant, practically small, underpowered',
    scenario='A pilot compares an old and a new method on cycle time and on defect rate. The Black Belt must choose the tests, read them correctly, and say how many units a confirmation study needs.',
    objective='State hypotheses, choose and run tests for two means, two variances and two proportions, separate statistical from practical significance, and size a study for power. Level: Analyze.',
    learn=h('Why the tool matters, and when it fails') + p('A test answers one question: how surprising would these data be if nothing had changed? It fails when the question was chosen after looking at the data, when the sample was too small to see a real difference, and when a tiny difference is announced because the sample is huge.')
        + tbl('Choosing the test', ['Question', 'Test', 'Check first'], [('Two means, independent samples', 'Two-sample t (Welch if variances differ)', 'Roughly symmetric data, independence'), ('One mean against a standard', 'One-sample t', 'Data close to normal for small n'), ('Two variances', 'F test', 'Sensitive to non-normality'), ('Two proportions', 'Two-proportion z', 'Enough counts in each cell (about 10 or more)'), ('Paired before and after', 'Paired t on the differences', 'Pairs are genuinely linked')])
        + ul('<b>Six steps:</b> state H0 and H1, choose \u03b1, compute the statistic, find the critical value or p-value, decide, and state the practical conclusion.', '<b>Errors:</b> Type I (reject a true H0) has probability \u03b1; Type II (miss a real difference) has probability \u03b2; power = 1 \u2212 \u03b2.', '<b>Sample size per group</b> for two means: n = 2[(z\u03b1/2 + z\u03b2) \u03c3 / \u0394]\u00b2, with \u03c3 an estimate and \u0394 the smallest difference worth detecting. Round up.', '<b>Statistical versus practical significance:</b> report the size of the difference and its interval, and ask whether it matters to the customer or to the cost.', '<b>Interval estimates</b> carry more information than a p-value alone.')
        + p('Failing to reject H0 is not proof of no difference. It may only mean the study was too small.'),
    example_title='A second setting: a hospital ward',
    example=p('Two discharge methods give mean times of 5.4 and 5.1 hours across 3,000 patients each. The p-value is 0.001, but the difference of 0.3 hours may not matter to anyone. The interval for the difference (0.1 to 0.5 hours) lets the ward decide.')
        + h('The realistic mistake') + p('The ward rolls out the new method because p is small.')
        + h('The correction') + p('Decide on the size of the effect and its cost, not the p-value alone.'),
    data=tbl('Cycle times in minutes, ten batches per method (%s)' % SIM, ['Batch'] + list(range(1, 11)), [('Old method', *A_), ('New method', *B_)]) + p('Defects: the old method had 36 defective units in 400, the new method 22 in 400. Significance level 0.05.'),
    nums_intro='<p>Two decimals unless shown; p-values to three decimals.</p>',
    nums=[num('n_da', 'Difference in means, old \u2212 new, minutes', round(da, 2), 0.006, ''), num('n_se', 'Standard error of the difference (Welch)', round(sea, 3), 0.0006, '\u221a(s1\u00b2/n1 + s2\u00b2/n2).'), num('n_t', 'Welch t statistic', round(ta.statistic, 2), 0.06, ''), num('n_p', 'p-value for the means test', round(ta.pvalue, 4), 0.00006, 'Two-sided.'), num('n_F', 'F ratio (old variance / new variance)', round(Fv, 2), 0.006, ''), num('n_zp', 'Two-proportion z statistic', round(zp, 2), 0.06, 'Use the pooled proportion.'), num('n_pp', 'p-value for the proportions test', round(pp, 4), 0.00006, 'Two-sided.'), num('n_n', 'Units per group to detect a 1.0-minute difference with 80% power (\u03c3 = 1.1)', n_per, 0, 'Round up.')],
    checked='mean diff %.3f se %.4f t %.3f p %.5f df %.2f CI (%.2f, %.2f); F %.3f p %.3f; props %.3f vs %.3f pooled %.4f z %.3f p %.5f; n per group %d.' % (da, sea, ta.statistic, ta.pvalue, df_w, ci_d[0], ci_d[1], Fv, pF, p1, p2, ppool, zp, pp, n_per),
    decide=('dd', 'A study with 5 units per group finds no significant difference. What can you conclude?', [('a', 'A. The two methods are equal.'), ('b', 'B. Nothing firm: the study may have been too small to detect a real difference, so look at the interval and the power.'), ('c', 'C. The old method is better.')], 'b',
            {'a': 'Not rejecting H0 is not proof of equality.', 'b': 'Right.', 'c': 'No evidence supports that either.'}),
    write=('Four or five sentences. Report the two tests and a recommendation to the sponsor.',
           p('\u201cThe new method is faster by %.2f minutes on average (95 percent interval %.2f to %.2f; t = %.1f, p below 0.001), and the spreads are similar (F = %.2f, p = %.2f). Defective units fell from 9.0 to 5.5 percent (z = %.2f, p = %.3f), which is just short of significance at 5 percent and rests on only 58 defects in all, so it is suggestive and not settled. I recommend a confirmation run of about %d units per method before changing the standard, because the pilot was small and run by the team who designed the change.\u201d' % (da, ci_d[0], ci_d[1], ta.statistic, Fv, pF, zp, pp, n_per)),
           rub3(('r1', 'Reports effect size and interval', ('No', 'One', 'Both')), ('r2', 'Interprets both tests correctly', ('No', 'One', 'Both')), ('r3', 'Recommends with a sample-size reason', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Test record.', cols=['Question', 'H0 and H1', 'Test and \u03b1', 'Statistic and p', 'Decision', 'Practical meaning'], rows=4, req=3),
    check=[Q('Power is:', [('a', 'The probability of detecting a real difference.'), ('b', 'The probability of a Type I error.'), ('c', 'The p-value.')], 'a', {'a': 'Right.', 'b': 'That is \u03b1.', 'c': 'No.'}),
           Q('Failing to reject H0 means:', [('a', 'The data do not show a difference at this \u03b1.'), ('b', 'H0 is proven.'), ('c', 'H1 is false.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('The F test compares:', [('a', 'Two variances.'), ('b', 'Two means.'), ('c', 'Two proportions.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('Welch\u2019s t test is used when:', [('a', 'The two variances may differ.'), ('b', 'The samples are paired.'), ('c', 'There is one sample.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('A very large sample can make a trivial difference:', [('a', 'Statistically significant.'), ('b', 'Impossible to find.'), ('c', 'Practically important.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'Not necessarily.'})],
    assign='Take two sets of ten readings from your process. Run the test, report the interval, and say whether the difference matters.',
    review='Would your decision change if only the p-value were reported?',
    terms=[('p-value', 'The probability, if H0 were true, of a result at least this extreme.'), ('Power', 'The probability of detecting a real difference.'), ('Welch test', 'A t test for means that does not assume equal variances.'), ('Practical significance', 'Whether the size of the difference matters.')])

# ================================================================ VI.B-2 ANOVA and chi-square
G = {'Line 1': [12.1, 11.8, 12.4, 12.0, 11.9, 12.3], 'Line 2': [12.9, 13.2, 12.7, 13.0, 13.4, 12.8], 'Line 3': [12.0, 12.2, 11.7, 12.1, 12.4, 11.9]}
allv = [v for g in G.values() for v in g]; N = len(allv); k = len(G); gm = st.mean(allv)
ssb = sum(len(g) * (st.mean(g) - gm) ** 2 for g in G.values()); ssw = sum(sum((v - st.mean(g)) ** 2 for v in g) for g in G.values())
msb, msw = ssb / (k - 1), ssw / (N - k); Fa = msb / msw; pa = S.f.sf(Fa, k - 1, N - k)
chk = S.f_oneway(*G.values()); assert abs(chk.statistic - Fa) < 1e-9
CT = [[30, 70], [45, 55], [60, 40]]    # defect / ok by shift
chi2, pchi, dof, expc = S.chi2_contingency(CT, correction=False)
OBS = [18, 22, 31, 29]; EXP = [25, 25, 25, 25]; gof = sum((o - e) ** 2 / e for o, e in zip(OBS, EXP)); pgof = S.chi2.sf(gof, 3)
add(key=('VI', 'B'), slug='anova-and-chi-square', title='ANOVA and chi-square tests', level='Analyze', minutes=60,
    summary='Compare several means with one-way ANOVA, and test goodness of fit and association with chi-square.',
    hook='Three lines, one question: are they the same?',
    scenario='Three lines fill the same container, and defects seem to differ by shift. The Black Belt needs one test for three means, and one for a defect table.',
    objective='Run and interpret one-way ANOVA, a chi-square goodness-of-fit test and a chi-square test of association, and know their assumptions. Level: Analyze.',
    learn=h('Why the tool matters, and when it fails') + p('Running many t tests inflates the chance of a false alarm. ANOVA asks one question about all the means together. Chi-square asks whether counts match a pattern. They fail when the assumptions are ignored: equal variances and roughly normal residuals for ANOVA, and expected counts that are too small for chi-square.')
        + ul('<b>One-way ANOVA:</b> H0 is that all the means are equal. F = MSB / MSW, where MSB = SSB/(k \u2212 1) and MSW = SSW/(N \u2212 k). A large F means the differences between groups are large compared with the scatter within groups.', '<b>After a significant F</b> use a multiple-comparison method to see which means differ, rather than a string of t tests.', '<b>ANOVA assumptions:</b> independent observations, roughly normal residuals, and similar spread in each group. Check the residual plots.', '<b>Goodness of fit:</b> \u03c7\u00b2 = \u03a3(O \u2212 E)\u00b2/E with k \u2212 1 degrees of freedom when the expected counts are fully specified.', '<b>Test of association:</b> expected count = row total \u00d7 column total / grand total; degrees of freedom = (rows \u2212 1)(columns \u2212 1).', '<b>Rule of thumb:</b> expected counts of about 5 or more in each cell.')
        + p('A significant result says the pattern is unlikely under H0. It does not say which cells or groups are responsible, or why.'),
    example_title='A second setting: a school',
    example=p('Average test scores for four teaching methods differ (F = 4.1, p = 0.01). The school does not rank the methods from that. It runs pairwise comparisons with an adjustment and finds that only method D differs from the rest.')
        + h('The realistic mistake') + p('The school picks the highest mean and rolls it out.')
        + h('The correction') + p('A significant F says the means are not all equal, not which is best.'),
    data=tbl('Fill weight in grams, six containers per line (%s)' % SIM, ['Container'] + list(range(1, 7)), [(name, *v) for name, v in G.items()])
        + tbl('Defects by shift, 100 units each (%s)' % SIM, ['Shift', 'Defective', 'Good'], [('Day', 30, 70), ('Evening', 45, 55), ('Night', 60, 40)]) + p('Goodness of fit: observed counts of four defect types are %s; the plan assumed equal counts of 25.' % OBS),
    nums_intro='<p>Two decimals unless shown; p-values to four decimals.</p>',
    nums=[num('n_gm', 'Grand mean fill weight', round(gm, 3), 0.0006, ''), num('n_ssb', 'Sum of squares between lines (SSB)', round(ssb, 3), 0.0006, ''), num('n_ssw', 'Sum of squares within lines (SSW)', round(ssw, 3), 0.0006, ''), num('n_F', 'F statistic', round(Fa, 2), 0.06, 'MSB / MSW.'), num('n_pa', 'p-value of the ANOVA', round(pa, 5), 0.000006, ''), num('n_chi', 'Chi-square statistic for the shift table', round(chi2, 2), 0.06, ''), num('n_df', 'Degrees of freedom for the shift table', dof, 0, '(rows \u2212 1)(columns \u2212 1).'), num('n_gof', 'Goodness-of-fit chi-square (observed 18, 22, 31, 29)', round(gof, 2), 0.006, '')],
    checked='means %s grand %.4f SSB %.4f SSW %.4f MSB %.4f MSW %.4f F %.3f p %.6f; chi2 %.3f p %.5f df %d expected %s; GOF %.3f p %.4f.' % ([round(st.mean(g), 3) for g in G.values()], gm, ssb, ssw, msb, msw, Fa, pa, chi2, pchi, dof, [[round(v, 1) for v in rw] for rw in expc], gof, pgof),
    decide=('dd', 'The ANOVA is significant. What is the correct next step?', [('a', 'A. Declare the line with the highest mean the best.'), ('b', 'B. Use a multiple-comparison method to find which lines differ, and check the residuals first.'), ('c', 'C. Run an unadjusted t test on every pair and report any with p below 0.05.')], 'b',
            {'a': 'A significant F does not say which is best.', 'b': 'Right.', 'c': 'Unadjusted pairwise tests inflate false alarms.'}),
    write=('Four or five sentences. Report the three-line comparison and the shift table.',
           p('\u201cThe lines do not fill alike: Line 2 averages %.2f g against %.2f and %.2f, and the ANOVA is clearly significant (F = %.1f, p below 0.001). Next I will check the residuals and run an adjusted pairwise comparison to confirm that Line 2 is the one that differs. Defects depend on the shift (chi-square = %.1f on %d degrees of freedom, p = %.4f), rising from 30 percent on days to 60 percent on nights. That shows an association, not the reason; I will start by comparing night-shift settings and staffing.\u201d' % (st.mean(G['Line 2']), st.mean(G['Line 1']), st.mean(G['Line 3']), Fa, chi2, dof, pchi)),
           rub3(('r1', 'Reads ANOVA correctly', ('No', 'Partly', 'Yes')), ('r2', 'Reads chi-square correctly', ('No', 'Partly', 'Yes')), ('r3', 'Avoids claiming a cause', ('No', 'Hinted', 'Explicit')))),
    form=dict(kind='table', caption='ANOVA table.', cols=['Source', 'Sum of squares', 'Degrees of freedom', 'Mean square', 'F', 'p'], rows=3, req=3),
    check=[Q('The F in one-way ANOVA is:', [('a', 'MSB divided by MSW.'), ('b', 'SSB divided by SSW.'), ('c', 'The difference of two means.')], 'a', {'a': 'Right.', 'b': 'No: divide the mean squares.', 'c': 'No.'}),
           Q('Degrees of freedom for a 3 \u00d7 2 association table:', [('a', '2'), ('b', '6'), ('c', '3')], 'a', {'a': 'Right: (3 \u2212 1)(2 \u2212 1).', 'b': 'No.', 'c': 'No.'}),
           Q('Expected counts below about 5 in several cells suggest:', [('a', 'The chi-square approximation may be poor.'), ('b', 'The result is highly significant.'), ('c', 'The data are normal.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('Why not run many t tests instead of ANOVA?', [('a', 'The chance of a false alarm grows.'), ('b', 'T tests are illegal.'), ('c', 'They cannot compare means.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('A significant chi-square of association shows:', [('a', 'The variables are related in the data, not why.'), ('b', 'One causes the other.'), ('c', 'Nothing.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Build a two-way count table from your own defect data and compute the expected counts by hand.',
    review='Which cell contributed most to the chi-square?',
    terms=[('ANOVA', 'A test comparing several means with one analysis.'), ('Mean square', 'A sum of squares divided by its degrees of freedom.'), ('Chi-square test', 'A test comparing observed with expected counts.'), ('Expected count', 'The count expected if H0 were true.')])

# ================================================================ VI.C risk and FMEA
FM = [('Wrong label applied', 8, 3, 6), ('Seal leaks on cooling', 9, 2, 4), ('Operator skips torque step', 7, 5, 7), ('Supplier lot out of specification', 6, 4, 3)]
_rpn = [s * o * d for _, s, o, d in FM]
AFTER = {'Operator skips torque step': (7, 2, 3)}
_after = 7 * 2 * 3
RK = [('Supplier fails to deliver', 4, 5), ('Cyber attack halts the line', 2, 5), ('Forklift collision', 3, 4), ('Label printer breaks', 4, 2)]
add(key=('VI', 'C'), slug='risk-analysis-and-fmea', title='Risk analysis: risk matrix, DFMEA, PFMEA and action priority', level='Evaluate', minutes=55,
    summary='Rate risks on a matrix, compute and compare RPNs, and decide when high severity overrides a lower total.',
    hook='A lower number, a worse failure',
    scenario='Four failure modes are on the PFMEA for a packaging line, and four enterprise risks are on the register. The Black Belt must decide where to act first and what a reduced score really proves.',
    objective='Identify types of risk, rate risks on a matrix, build and read a DFMEA and PFMEA with RPNs, and use severity and action-priority logic where RPN alone misleads. Level: Evaluate.',
    learn=h('Why the tool matters, and when it fails') + p('Risk work is only useful if it changes what people do. It fails when the register is written once and filed, when scores are argued from habit, and when a low total hides a severe failure.')
        + ul('<b>Risk:</b> the effect of uncertainty on objectives. Types include enterprise, operational, supplier, security, product and cybersecurity risk.', '<b>Risk matrix:</b> likelihood against impact. A rating such as likelihood \u00d7 impact ranks risks, and each level of the matrix should trigger a defined response.', '<b>Responses:</b> avoid, reduce (mitigate), transfer (for example insurance or contract), or accept, with an owner and a date.', '<b>FMEA:</b> prevention-based. Types are system, design (DFMEA, about the design of a product), process (PFMEA, about how it is made), and service. It is a living document, owned and updated when the design or process changes.', '<b>RPN = severity \u00d7 occurrence \u00d7 detection,</b> each rated on a 1 to 10 scale. A high detection rating means the failure is hard to detect.', '<b>Limits of RPN:</b> different combinations give the same product, the scale is ordinal, and a severity of 9 or 10 deserves action whatever the RPN. An action-priority table, as in the AIAG & VDA handbook, ranks by severity first and then by occurrence and detection.', '<b>After actions:</b> rescore the failure mode with the new occurrence and detection, and confirm that the action was carried out.')
        + p('Rescoring is a claim, not a result. Check that the action exists and works before trusting the new number.'),
    example_title='A second setting: a hospital pharmacy',
    example=p('Wrong dose has severity 10, occurrence 2, detection 3 (RPN 60). A mislabeled bin has severity 4, occurrence 6, detection 4 (RPN 96). The pharmacy acts on the wrong-dose failure first because of its severity, though its RPN is lower.')
        + h('The realistic mistake') + p('The team fixes the highest RPN first and stops when the budget runs out.')
        + h('The correction') + p('Severity decides whether a failure can be tolerated at all.'),
    data=tbl('PFMEA for a packaging line (%s)' % SIM, ['Failure mode', 'Severity', 'Occurrence', 'Detection'], FM)
        + tbl('Enterprise risk register: likelihood and impact on a 1 to 5 scale (%s)' % SIM, ['Risk', 'Likelihood', 'Impact'], RK) + p('Action taken on \u201cOperator skips torque step\u201d: a fixture that blocks the next station until the torque is applied. The team rescores it as severity 7, occurrence 2, detection 3.'),
    nums_intro='<p>Whole numbers.</p>',
    nums=[num('n_a', 'RPN, Wrong label applied', _rpn[0], 0, ''), num('n_b', 'RPN, Seal leaks on cooling', _rpn[1], 0, ''), num('n_c', 'RPN, Operator skips torque step', _rpn[2], 0, ''), num('n_d', 'RPN, Supplier lot out of specification', _rpn[3], 0, ''), num('n_e', 'RPN of the torque failure after the fixture', _after, 0, ''), num('n_f', 'Risk score (likelihood \u00d7 impact), Supplier fails to deliver', 20, 0, ''), num('n_g', 'Risk score, Cyber attack halts the line', 10, 0, ''), num('n_h', 'Reduction in RPN for the torque failure', _rpn[2] - _after, 0, '')],
    checked='RPNs %s; after fixture %d (drop %d); risk scores %s.' % (_rpn, _after, _rpn[2] - _after, [l * i for _, l, i in RK]),
    decide=('dd', 'The seal failure has severity 9 and RPN 72; the torque skip has RPN 245. You can fund one action now. What do you do?', [('a', 'A. Fund the torque action only, because its RPN is higher.'), ('b', 'B. Fund the seal action as well, or first, because a severity of 9 may be unacceptable whatever the RPN, and say why.'), ('c', 'C. Fund neither until RPNs are recalculated.')], 'b',
            {'a': 'RPN alone ignores that severity is a different kind of number.', 'b': 'Right.', 'c': 'Waiting leaves both risks in place.'}),
    write=('Four or five sentences. Report the PFMEA results and the action decision to the sponsor.',
           p('\u201cThe torque step is the highest-risk failure mode (RPN %d), and the fixture should cut it to %d if it works as designed; I will confirm that with a trial before relying on the new score. The seal leak has a lower RPN of %d but a severity of 9, so I want a separate review of its causes even though it ranks second. On the enterprise register, supplier failure scores 20 and needs an owner and a response plan; the cyber risk scores only 10 because its likelihood is rated 2, which I would test with the security team before accepting it.\u201d' % (_rpn[2], _after, _rpn[1])),
           rub3(('r1', 'Uses RPN correctly', ('No', 'Partly', 'Yes')), ('r2', 'Treats severity separately', ('No', 'Mentioned', 'Acted on')), ('r3', 'Checks the new score is real', ('No', 'Mentioned', 'Planned')))),
    form=dict(kind='table', caption='FMEA worksheet.', cols=['Failure mode', 'Effect', 'Cause', 'S', 'O', 'D', 'RPN', 'Action and owner', 'New S, O, D, RPN'], rows=5, req=4),
    check=[Q('A DFMEA analyses:', [('a', 'The design of a product.'), ('b', 'How a process runs.'), ('c', 'A supplier\u2019s finances.')], 'a', {'a': 'Right.', 'b': 'That is a PFMEA.', 'c': 'No.'}),
           Q('RPN is:', [('a', 'Severity \u00d7 occurrence \u00d7 detection.'), ('b', 'Severity + occurrence + detection.'), ('c', 'The highest of the three.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('Why can RPN mislead?', [('a', 'Different combinations give the same product and severity is not just a multiplier.'), ('b', 'It is always too low.'), ('c', 'It uses money.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('Transferring a risk means:', [('a', 'Passing some of the consequence to another party, for example by insurance.'), ('b', 'Ignoring it.'), ('c', 'Removing the cause.')], 'a', {'a': 'Right.', 'b': 'That is acceptance.', 'c': 'That is avoidance or reduction.'}),
           Q('An FMEA should be:', [('a', 'A living document updated with changes.'), ('b', 'Finished once.'), ('c', 'Kept secret.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Take one failure mode from your area. Score it, write the action, and say how you would prove the new score.',
    review='Which of the three ratings did you find hardest to agree on?',
    terms=[('RPN', 'Risk priority number: severity \u00d7 occurrence \u00d7 detection.'), ('PFMEA', 'Failure mode and effects analysis of a process.'), ('Risk matrix', 'Likelihood against impact.'), ('Action priority', 'A ranking that puts severity first.')])

# ================================================================ VI.D gap, root cause and waste
GAP = [('On-time delivery, %', 91.0, 98.0), ('Order accuracy, %', 96.5, 99.0), ('Cycle time, days', 6.5, 4.0), ('Unit cost, $', 12.40, 11.20)]
CAU = [('Missing specification', 38), ('Late supplier data', 24), ('Rework approval queue', 17), ('Packaging error', 11), ('Carrier delay', 6), ('Other', 4)]
tot = sum(v for _, v in CAU); cum = []; c = 0
for _, v in CAU: c += v; cum.append(round(100 * c / tot, 1))
STEPS = [('Receive order', 3, 12), ('Check specification', 8, 35), ('Wait for approval', 0, 180), ('Cut and weld', 40, 55), ('Inspect', 6, 25), ('Pack and ship', 10, 22)]   # value-added minutes, elapsed minutes
va = sum(a for _, a, _ in STEPS); el = sum(b for _, _, b in STEPS)
add(key=('VI', 'D'), slug='gap-root-cause-and-waste', title='Gap analysis, root cause analysis and waste analysis', level='Analyze', minutes=55,
    summary='Size gaps against targets, rank causes with a Pareto, and measure value-added time to find the waste.',
    hook='We know the target. Where do we start?',
    scenario='Prairie Works has four performance gaps, a list of causes of late orders, and a six-step order process. The Black Belt must say which gap matters, which causes explain most of the problem, and how much of the elapsed time adds value.',
    objective='Quantify gaps between current and future states, rank causes with a Pareto analysis, and identify waste with value-added time and process cycle efficiency. Level: Analyze.',
    learn=h('Why the tool matters, and when it fails') + p('These three tools turn a vague complaint into a list of things to work on. They fail when the target is a wish, when causes are ranked by opinion, and when waste is measured as a share of labour instead of the customer\u2019s elapsed time.')
        + ul('<b>Gap analysis:</b> compare the current state with the desired state using the same metric. A gap may be absolute (target \u2212 current) or relative (gap / target). Targets can come from benchmarking, customers or strategy. Large gaps can cascade to subordinate units.', '<b>Root cause analysis</b> builds on the cause-and-effect, 5 whys and Pareto tools. A Pareto chart ranks causes by frequency or cost, with the cumulative percentage on a second axis.', '<b>Waste analysis:</b> the classic wastes are overproduction, inventory, defects, overprocessing, waiting, motion, transportation and underused people. Value-added time is time the customer would pay for.', '<b>Process cycle efficiency (PCE)</b> = value-added time / total elapsed time. Low values show where time hides in queues.', '<b>Why waste hides:</b> ask not only why it occurs but also how nobody knew, and what in the organization let it continue.')
        + p('Close the largest gaps that matter to the customer first, and confirm that each action changes the metric you chose.'),
    example_title='A second setting: a clinic',
    example=p('A clinic\u2019s visit takes 95 minutes elapsed, with 22 minutes of contact with a clinician. PCE is 23 percent. Most of the rest is waiting between rooms, so the first project is a scheduling change, not a faster consultation.')
        + h('The realistic mistake') + p('The clinic tries to speed up the consultations.')
        + h('The correction') + p('The consultation holds only a quarter of the time. The queues hold the rest.'),
    data=tbl('Performance gaps (%s)' % SIM, ['Metric', 'Current', 'Target'], GAP) + tbl('Causes of late orders, last quarter (%s)' % SIM, ['Cause', 'Count'], CAU)
        + tbl('Order process: value-added and elapsed minutes per step (%s)' % SIM, ['Step', 'Value-added min', 'Elapsed min'], STEPS),
    nums_intro='<p>One decimal unless shown.</p>',
    nums=[num('n_g1', 'On-time delivery gap, percentage points', 7.0, 0.06, 'Target \u2212 current.'), num('n_g2', 'Cycle time gap as a share of the current cycle time, %', round(100 * (6.5 - 4.0) / 6.5, 1), 0.06, '(current \u2212 target) / current.', '%'), num('n_g3', 'Annual saving if unit cost reaches target at 150,000 units, $', round((12.40 - 11.20) * 150000), 0, ''), num('n_tot', 'Total late orders', tot, 0, ''), num('n_c2', 'Cumulative share after the top two causes, %', cum[1], 0.06, '', '%'), num('n_c3', 'Number of causes needed to pass 80% cumulative', next(i + 1 for i, cc in enumerate(cum) if cc >= 80), 0, ''), num('n_va', 'Total value-added minutes', va, 0, ''), num('n_pce', 'Process cycle efficiency, %', round(100 * va / el, 1), 0.06, 'Value-added / elapsed.', '%')],
    checked='gaps: delivery 7.0 pts; cycle %.1f%%; saving $%d; Pareto total %d cumulative %s; value-added %d of %d minutes, PCE %.2f%%; approval wait is %.0f%% of elapsed time.' % (100 * 2.5 / 6.5, round(1.2 * 150000), tot, cum, va, el, 100 * va / el, 100 * 180 / el),
    decide=('dd', 'The Pareto shows two causes account for 62 percent of late orders, but the third is cheapest to fix. What is a sensible choice?', [('a', 'A. Fix the cheapest cause first because it is easiest.'), ('b', 'B. Start with the top two causes, which carry most of the effect, and pick up the cheap one as a quick win if it does not distract.'), ('c', 'C. Fix all causes at once.')], 'b',
            {'a': 'Ease alone ignores impact.', 'b': 'Right.', 'c': 'That spreads resources and hides what worked.'}),
    write=('Four or five sentences. State which gaps and causes you would take on first and what the waste analysis tells you.',
           p('\u201cOn-time delivery has the clearest customer effect, a 7-point gap, and cycle time is 38 percent above target. Missing specifications and late supplier data cause %.0f percent of late orders, so I would start there. Only %d of %d elapsed minutes add value, a process cycle efficiency of %.1f percent, and the 180-minute wait for approval is %.0f percent of the elapsed time. A project on the approval queue would do more for cycle time than speeding up cutting and welding. I would check each action by watching on-time delivery, not the activity.\u201d' % (cum[1], va, el, 100 * va / el, 100 * 180 / el)),
           rub3(('r1', 'Uses the gaps and Pareto correctly', ('No', 'Partly', 'Yes')), ('r2', 'Reads the waste analysis', ('No', 'Partly', 'Yes')), ('r3', 'Links action to a metric', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Gap analysis.', cols=['Metric', 'Current', 'Target', 'Absolute gap', 'Relative gap', 'Priority and action'], rows=5, req=4),
    check=[Q('A Pareto chart ranks causes by:', [('a', 'Frequency or cost, largest first.'), ('b', 'Alphabetical order.'), ('c', 'Date.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('Process cycle efficiency is:', [('a', 'Value-added time divided by total elapsed time.'), ('b', 'Takt time divided by cycle time.'), ('c', 'Labour hours divided by output.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('A gap analysis compares:', [('a', 'The current state with a desired state on the same metric.'), ('b', 'Two competitors only.'), ('c', 'Two time zones.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('Waiting for approval is usually:', [('a', 'Non-value-added time.'), ('b', 'Value-added time.'), ('c', 'Touch time.')], 'a', {'a': 'Right.', 'b': 'The customer does not pay for it.', 'c': 'No work is done on the product.'}),
           Q('Why can waste stay hidden?', [('a', 'It is built into routine and nobody measures elapsed time.'), ('b', 'It is always visible.'), ('c', 'It does not cost anything.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Time one real order from receipt to delivery and mark each step value-added or not. Compute the PCE.',
    review='Where did the largest wait sit?',
    terms=[('Gap analysis', 'Comparing a current state with a desired state.'), ('Pareto analysis', 'Ranking causes by frequency or cost.'), ('Process cycle efficiency', 'Value-added time divided by elapsed time.'), ('Non-value-added', 'Time or work the customer does not pay for.')])
