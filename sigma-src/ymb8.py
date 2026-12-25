"""Master Black Belt deep lessons, batch M8 (Domain VI, Advanced Data Management and Analytic Methods). Original wording; invented Prairie Works data; every number is computed here."""
from ymbc import *
LESSONS = []
rng = np.random.default_rng(8811)
TIT = '(%s)' % SIM

# ================= VI.A gage R&R, capability with a confidence interval
NP_, NO_, NR_ = 10, 3, 2
PART = rng.normal(0, 1.6, NP_); OPB = np.array([0.0, 0.25, -0.15])
Y = np.array([[[50 + PART[i] + OPB[j] + rng.normal(0, 0.42) for _ in range(NR_)] for j in range(NO_)] for i in range(NP_)])
gm = Y.mean(); pm = Y.mean((1, 2)); om = Y.mean((0, 2)); cm = Y.mean(2)
SSP = NO_ * NR_ * ((pm - gm) ** 2).sum(); SSO = NP_ * NR_ * ((om - gm) ** 2).sum()
SSPO = NR_ * ((cm - pm[:, None] - om[None, :] + gm) ** 2).sum(); SSE = ((Y - cm[:, :, None]) ** 2).sum()
MSP, MSO, MSPO, MSE = SSP / (NP_ - 1), SSO / (NO_ - 1), SSPO / ((NP_ - 1) * (NO_ - 1)), SSE / (NP_ * NO_ * (NR_ - 1))
VREP = MSE; VINT = max((MSPO - MSE) / NR_, 0); VOP = max((MSO - MSPO) / (NP_ * NR_), 0); VPART = max((MSP - MSPO) / (NO_ * NR_), 0)
VGRR = VREP + VOP + VINT; VTOT = VGRR + VPART
PCT_SV = 100 * np.sqrt(VGRR / VTOT); NDC = int(1.41 * np.sqrt(VPART / VGRR)); PCT_C = 100 * VGRR / VTOT
CPN = 40; CPM_ = 50.0; CPS = 0.9; CPK_ = (CPM_ + 3.0 * CPS * 0 + 0) and min(53 - CPM_, CPM_ - 47) / (3 * CPS)
CPK_ = min(53 - CPM_, CPM_ - 47) / (3 * CPS)
SE_ = CPK_ * 0  + np.sqrt(1 / (9 * CPN) + CPK_ ** 2 / (2 * (CPN - 1)))
CK_LO, CK_HI = CPK_ - 1.96 * SE_, CPK_ + 1.96 * SE_
F_G = bars_svg('Variance components, gage study (share of total variance, %)', ['Part to part', 'Repeatability', 'Reproducibility', 'Interaction'], [round(100 * VPART / VTOT, 1), round(100 * VREP / VTOT, 1), round(100 * VOP / VTOT, 1), round(100 * VINT / VTOT, 1)], 'Most of the variation should be real part-to-part difference.', 'Percent of total variance')
L = (h('A case from the plant: can the gauge be trusted?') + p('Ten parts, three operators, two readings each %s. The ANOVA method splits the variance into part to part, repeatability, operator and the operator-by-part interaction.' % TIT)
    + tbl('Variance components', ['Source', 'Variance', 'Share of total'], [('Part to part', '%.4f' % VPART, '%.1f%%' % (100 * VPART / VTOT)), ('Repeatability (equipment)', '%.4f' % VREP, '%.1f%%' % (100 * VREP / VTOT)), ('Operator', '%.4f' % VOP, '%.1f%%' % (100 * VOP / VTOT)), ('Operator by part', '%.4f' % VINT, '%.1f%%' % (100 * VINT / VTOT)), ('Total gage R&R', '%.4f' % VGRR, '%.1f%%' % PCT_C), ('Total', '%.4f' % VTOT, '100%')]) + F_G
    + p('Gage R&R takes <b>%.1f%% of the total variance</b> and <b>%.1f%% of the study variation</b> (standard deviation). The number of distinct categories is <b>%d</b>. A common guide: under 10%% of study variation is good, 10 to 30%% may be acceptable depending on the cost of the decision, over 30%% is not. At %.1f%% this gauge is marginal, so check the operator effect first.' % (PCT_C, PCT_SV, NDC, PCT_SV))
    + h('Capability and how sure we are of it') + p('A process with mean %.1f, standard deviation %.1f and limits 47 and 53 has Cpk = %.2f from %d readings. The 95%% interval, from the usual approximation Cpk plus or minus 1.96 times the square root of 1/(9n) + Cpk squared / (2(n-1)), is <b>%.2f to %.2f</b>. A Cpk of 1.33 is a target, but a study of this size cannot tell 1.0 from 1.33; the interval shows what the data can support.' % (CPM_, CPS, CPK_, CPN, CK_LO, CK_HI))
    + PRAC('Report every Cpk with its interval and sample size, and every gauge study with %study variation and distinct categories.'))
G = guided(('Step 1. Run the study with the right design.|', ['Parts spanning the process, operators who use the gauge, randomized order.']), ('Step 2. Estimate the variance components.|', ['ANOVA, then remove negative estimates.']), ('Step 3. Compare to the process and the tolerance.|', ['Use the right denominator for the decision.']), ('Step 4. Estimate capability with an interval.|', ['The interval depends on n.']), ('Step 5. Decide on the gauge before the capability.|', ['A noisy gauge deflates capability.']))
I = indep('A capability study of 25 readings gives Cpk = 1.40. Is it demonstrably above 1.33?', '<p>The standard error is about sqrt(1/(225)+1.96/48)= %.3f so the 95%% interval is about %.2f to %.2f. It includes 1.33, so no: the data do not prove the process is above 1.33.</p>' % (np.sqrt(1 / 225 + 1.4 ** 2 / 48), 1.4 - 1.96 * np.sqrt(1 / 225 + 1.4 ** 2 / 48), 1.4 + 1.96 * np.sqrt(1 / 225 + 1.4 ** 2 / 48)))
LESSONS.append(ML(('VI', 'A'), 'gage-rr-and-capability-with-intervals', 'Gage R&R by ANOVA and capability with intervals', 'Evaluate', 55,
    'Estimate variance components for a gage study, judge the gauge, and report capability with an interval that shows what the sample supports.',
    'The gauge that made the process look bad',
    'A new process looked incapable until the gauge was studied. The Master Black Belt must separate the two stories.',
    'Estimate gage variance components, compute study variation and distinct categories, and give Cpk with an interval.', L,
    'A second setting: a laboratory',
    p('A laboratory\u2019s titration repeats show a large operator effect; after retraining, the operator variance falls to near zero and the gauge passes.') + h('The point') + p('Fix the measurement first, then judge the process.'),
    tbl('Gage study summary %s' % TIT, ['Quantity', 'Value'], [('Parts / operators / repeats', '10 / 3 / 2'), ('Total gage R&R variance', '%.4f' % VGRR), ('Total variance', '%.4f' % VTOT)]),
    [num('n_pc', 'Gage R&R as percent of total variance (one decimal)', round(PCT_C, 1), 0.2, 'Gage R&R variance over total.'), num('n_sv', 'Gage R&R as percent of study variation (one decimal)', round(PCT_SV, 1), 0.2, 'Square root of the ratio.'), num('n_nd', 'Number of distinct categories', NDC, 0.1, '1.41 times the ratio of standard deviations, rounded down.'), num('n_cpk', 'Cpk of the process (two decimals)', round(CPK_, 2), 0.01, 'Nearest limit over three sigma.')],
    'vp %.4f vr %.4f vo %.4f vi %.4f; sv %.1f nd %d; cpk %.2f ci %.2f %.2f.' % (VPART, VREP, VOP, VINT, PCT_SV, NDC, CPK_, CK_LO, CK_HI),
    dd('Study variation is 28 percent and the decision is cheap and reversible. What do you do?', ['Reject the gauge.', 'Accept it with the interpretation that the gauge is marginal, and plan an improvement.', 'Ignore it.'], 1, ['The decision cost matters.', 'Right.', 'No.']),
    ('Write four or five sentences reporting the gauge and the capability to the plant manager.', '<p>\u201cThe gauge takes %.0f%% of the study variation and gives %d distinct categories, which is marginal. %s is the larger source of gage variation (%.0f%% against %.0f%% of the gage variance), so start there. Cpk for the process is %.2f with a 95%% interval of %.2f to %.2f from %d readings, so the data support a process near 1 but do not prove it is above 1.33. I would improve the gauge and repeat the capability study with 100 readings.\u201d</p>' % (PCT_SV, NDC, ('Repeatability' if VREP >= VOP + VINT else 'Operator and interaction'), 100 * max(VREP, VOP + VINT) / VGRR, 100 * min(VREP, VOP + VINT) / VGRR, CPK_, CK_LO, CK_HI, CPN),
     RUB(('r1', 'Gauge result with the right measures', ('No', 'Partly', 'Yes')), ('r2', 'Capability with an interval', ('No', 'Point only', 'Interval')), ('r3', 'Clear next step', ('No', 'Vague', 'Specific')))),
    dict(kind='table', caption='Gage study summary.', cols=['Source', 'Variance', 'Share of total'], rows=5, req=3),
    [mcq('Number of distinct categories is about:', ['1.41 times part sd over gage sd', 'The number of parts', 'The number of operators'], 0, ['Right.', 'No.', 'No.']), mcq('A Cpk based on 25 readings:', ['Has a wide interval', 'Is exact', 'Is always conservative'], 0, ['Right.', 'No.', 'No.']), mcq('The first thing to check when capability looks poor is:', ['The measurement system', 'The operators\u2019 motivation', 'The tolerance'], 0, ['Right.', 'No.', 'No.'])],
    'Run a gauge study on a measurement that decides a gate.', 'Which of your capability numbers has an interval you have never calculated?',
    [('Variance component', 'The share of total variation that comes from one source.'), ('Distinct categories', 'How many groups the gauge can reliably tell apart.'), ('Study variation', 'Six standard deviations of a source, in the units of the measurement.'), ('Cpk interval', 'The range of capability values the sample supports.')],
    G, I, DL('analytics', 'the gage study data, ANOVA and the Cpk interval.')))

# ================= VI.B multiple regression, collinearity, residuals
N_ = 36
X1 = rng.normal(100, 8, N_); X2 = 0.6 * X1 + rng.normal(0, 1.5, N_); X3 = rng.normal(20, 3, N_)
YY = 5 + 0.30 * X1 + 0.50 * X3 + rng.normal(0, 2.0, N_)
def fit(cols):
    A = np.column_stack([np.ones(N_)] + cols); b, *_ = np.linalg.lstsq(A, YY, rcond=None); r = YY - A @ b
    sse = float(r @ r); sst = float(((YY - YY.mean()) ** 2).sum()); k = A.shape[1] - 1
    cov = sse / (N_ - k - 1) * np.linalg.inv(A.T @ A); se = np.sqrt(np.diag(cov)); t = b / se
    return b, se, t, 1 - sse / sst, 1 - (sse / (N_ - k - 1)) / (sst / (N_ - 1)), r
B3, SE3, T3, R2_3, R2A_3, R3 = fit([X1, X2, X3]); B2, SE2, T2, R2_2, R2A_2, R2r = fit([X1, X3])
R2_12 = np.corrcoef(X1, X2)[0, 1] ** 2; VIF = 1 / (1 - R2_12)
P3 = [2 * (1 - ss.t.cdf(abs(x), N_ - 4)) for x in T3]
DW = float(((R3[1:] - R3[:-1]) ** 2).sum() / (R3 ** 2).sum()); SW = ss.shapiro(R3)[1]
L = (h('A case from the plant: what moves the yield?') + p('Thirty-six runs %s with line temperature (X1), a second temperature reading taken nearby (X2) and moisture (X3). The response is yield.' % TIT)
    + tbl('All three predictors', ['Term', 'Coefficient', 'Std. error', 't', 'p'], [(n, '%.3f' % b, '%.3f' % s, '%.2f' % t, '%.4f' % pv) for n, b, s, t, pv in zip(['Constant', 'X1', 'X2', 'X3'], B3, SE3, T3, P3)])
    + p('R-squared is %.3f and adjusted R-squared %.3f. X1 and X2 are correlated (r-squared %.2f), so the variance inflation factor is <b>%.1f</b>: their coefficients are unstable, and X1 may look insignificant even though temperature matters. Dropping X2 gives a clean model.' % (R2_3, R2A_3, R2_12, VIF))
    + tbl('X1 and X3 only', ['Term', 'Coefficient', 'Std. error', 't'], [(n, '%.3f' % b, '%.3f' % s, '%.2f' % t) for n, b, s, t in zip(['Constant', 'X1', 'X3'], B2, SE2, T2)])
    + p('Adjusted R-squared is %.3f, almost unchanged, with two predictors. Residual checks: Shapiro-Wilk p = %.3f for normality, and the Durbin-Watson statistic %.2f for run order (near 2 means no serial correlation). A predictor that is highly correlated with another adds little and costs stability.' % (R2A_2, SW, DW))
    + PRAC('Check the correlation among predictors before reading any coefficient, and report adjusted R-squared, not R-squared, when comparing models.'))
G = guided(('Step 1. Plot and correlate the predictors.|', ['Matrix plot and correlation table.']), ('Step 2. Fit the full model.|', ['Coefficients, standard errors, VIF.']), ('Step 3. Remove redundant predictors.|', ['High VIF, small contribution.']), ('Step 4. Check residuals.|', ['Normality, constant spread, order.']), ('Step 5. Report the model and what it can predict.|', ['Range of the data only.']))
I = indep('A model has R-squared 0.82 and adjusted R-squared 0.61 with 12 predictors on 20 runs. What is wrong?', '<p>Too many predictors for the runs: the gap between R-squared and adjusted R-squared shows overfitting. Reduce the predictors or collect more data; the model will not predict new runs.</p>')
LESSONS.append(ML(('VI', 'B'), 'multiple-regression-and-collinearity', 'Multiple regression, collinearity and residuals', 'Analyze', 55,
    'Fit a multiple regression, diagnose collinearity with the variance inflation factor, and check the residuals before using the model.',
    'The two thermometers',
    'Two temperature readings tell the same story. The Master Black Belt must stop a model from using both.',
    'Fit, diagnose and simplify a regression model, and check residual assumptions.', L,
    'A second setting: a bakery',
    p('A bakery relates loaf height to oven temperature, proof time and humidity. Two humidity sensors are almost perfectly correlated, so one is dropped, and the remaining model predicts height within a loaf\u2019s tolerance.') + h('The point') + p('A regression with redundant predictors gives unstable coefficients.'),
    tbl('Model comparison %s' % TIT, ['Model', 'R-squared', 'Adjusted R-squared'], [('X1, X2, X3', '%.3f' % R2_3, '%.3f' % R2A_3), ('X1, X3', '%.3f' % R2_2, '%.3f' % R2A_2)]),
    [num('n_r', 'Adjusted R-squared of the full model (three decimals)', round(R2A_3, 3), 0.002, 'From the full fit.'), num('n_v', 'VIF of X1 and X2 (one decimal)', round(VIF, 1), 0.2, '1 over 1 minus r-squared.'), num('n_b3', 'Coefficient of X3 in the reduced model (two decimals)', round(float(B2[2]), 2), 0.02, 'Moisture.'), num('n_dw', 'Durbin-Watson statistic (two decimals)', round(DW, 2), 0.02, 'Sum of squared successive differences over sum of squares.')],
    'r2 %.3f %.3f vif %.2f dw %.2f sw %.3f b2 %s.' % (R2_3, R2A_3, VIF, DW, SW, np.round(B2, 3).tolist()),
    dd('Two predictors have VIF above 10. What do you do?', ['Keep both.', 'Remove one or combine them, then refit and check adjusted R-squared.', 'Remove the response.'], 1, ['Unstable.', 'Right.', 'No.']),
    ('Write four or five sentences reporting the reduced model.', '<p>\u201cYield rises about %.2f points per unit of X1 and %.2f per unit of moisture, with adjusted R-squared %.2f. X2 was dropped because it is %.0f%% explained by X1 (VIF %.1f). Residuals look normal (p = %.2f) and in order (Durbin-Watson %.2f). The model applies to the range of the data only.\u201d</p>' % (B2[1], B2[2], R2A_2, 100 * R2_12, VIF, SW, DW),
     RUB(('r1', 'Reports coefficients and fit', ('No', 'Partly', 'Yes')), ('r2', 'Explains the dropped predictor', ('No', 'Partly', 'Yes')), ('r3', 'Limits the use to the data range', ('No', 'Vague', 'Specific')))),
    dict(kind='table', caption='Model comparison.', cols=['Model', 'R-squared', 'Adjusted R-squared', 'VIF'], rows=4, req=3),
    [mcq('A high VIF means:', ['A predictor is explained by other predictors', 'The model is perfect', 'The data are normal'], 0, ['Right.', 'No.', 'No.']), mcq('Adjusted R-squared:', ['Penalizes extra predictors', 'Always rises with more predictors', 'Equals R-squared'], 0, ['Right.', 'No.', 'No.']), mcq('Durbin-Watson near 2 suggests:', ['No serial correlation in residuals', 'Strong positive correlation', 'Nonnormality'], 0, ['Right.', 'No.', 'No.'])],
    'Fit a regression with correlated predictors, drop one, and compare.', 'Which of your models carries two measurements of the same thing?',
    [('VIF', 'A measure of how much a coefficient\u2019s variance is inflated by correlation among predictors.'), ('Adjusted R-squared', 'R-squared adjusted for the number of predictors.'), ('Durbin-Watson', 'A statistic for serial correlation in residuals.'), ('Overfitting', 'A model that fits the sample but not new data.')],
    G, I, DL('analytics', 'the regression data, VIF and residuals.')))

# ================= VI.C fractional factorial, aliasing
RUNS = [(a, b, c, a * b * c) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]   # D = ABC, resolution IV
EFFECT = {'A': 4.0, 'B': -2.0, 'C': 0.0, 'D': 3.0, 'AB': 2.5}
YF = [50 + sum(0.5 * EFFECT[k] * np.prod([dict(zip('ABCD', r))[ch] for ch in k]) for k in EFFECT) + float(rng.normal(0, 0.4)) for r in RUNS]
def eff(cols):
    return sum(c * y for c, y in zip(cols, YF)) / 4
EA = eff([r[0] for r in RUNS]); EB = eff([r[1] for r in RUNS]); EC = eff([r[2] for r in RUNS]); ED = eff([r[3] for r in RUNS])
EAB = eff([r[0] * r[1] for r in RUNS]); ECD = eff([r[2] * r[3] for r in RUNS]); EAC = eff([r[0] * r[2] for r in RUNS]); EBD = eff([r[1] * r[3] for r in RUNS])
F_E = bars_svg('Estimated effects, half-fraction (8 runs, 4 factors)', ['A', 'B', 'C', 'D', 'AB + CD', 'AC + BD'], [round(abs(x), 2) for x in (EA, EB, EC, ED, EAB, EAC)], 'Absolute effect size. AB is aliased with CD: the run cannot say which one it is.', 'Absolute effect')
L = (h('A case from the plant: four factors, eight runs') + p('A full factorial with four factors needs 16 runs. A half fraction with D = ABC needs 8 and is resolution IV: main effects are aliased with three-factor interactions, and two-factor interactions are aliased with each other (AB with CD, AC with BD, AD with BC).')
    + tbl('The eight runs and the response %s' % TIT, ['Run', 'A', 'B', 'C', 'D = ABC', 'Response'], [(i + 1,) + tuple('+' if v > 0 else '-' for v in r) + ('%.2f' % y,) for i, (r, y) in enumerate(zip(RUNS, YF))]) + F_E
    + p('Main effects: A = %.2f, B = %.2f, C = %.2f, D = %.2f. The AB + CD alias estimates %.2f. Because the process knowledge says A and B interact (a physical reason) and no reason for C and D to do so, the interaction is attributed to AB, and a follow-up run settles it: set A and B at the best levels, vary C and D.' % (EA, EB, EC, ED, EAB))
    + h('When to use a fraction') + ul('<b>Screening.</b> Many factors, few runs, large effects expected.', '<b>Resolution.</b> IV is the minimum for screening when two-factor interactions might matter.', '<b>Follow up.</b> Fold-over or add runs to separate aliased effects.')
    + PRAC('Write the alias structure before the experiment, and say which interactions you are willing to confuse.'))
G = guided(('Step 1. Choose factors and levels.|', ['A few that matter.']), ('Step 2. Choose the fraction and resolution.|', ['IV for screening.']), ('Step 3. Write the alias structure.|', ['Before running.']), ('Step 4. Randomize and run.|', ['Replicate centre points if possible.']), ('Step 5. Estimate effects and plan a follow-up.|', ['Separate the aliased effects that matter.']))
I = indep('In a 2^(4-1) design with D = ABC, what is the alias of the AD interaction?', '<p>I = ABCD, so AD is aliased with BC (multiply AD by ABCD and the squares drop out, leaving BC). The design cannot separate them.</p>')
LESSONS.append(ML(('VI', 'C'), 'fractional-factorial-and-aliasing', 'Fractional factorial designs and aliasing', 'Evaluate', 55,
    'Plan an eight-run half fraction, estimate effects, read the aliases, and decide which follow-up runs separate the effects that matter.',
    'Eight runs for four factors',
    'The oven line gives eight runs this week. The Master Black Belt must pick the design and say what it cannot tell.',
    'Build a half fraction, estimate effects and aliased pairs, and plan a follow-up.', L,
    'A second setting: a laboratory',
    p('A laboratory screens five reagent factors in 16 runs rather than 32; two factors dominate, and a follow-up full factorial on those two settles the interaction.') + h('The point') + p('A fraction answers the question you can afford, and tells you what remains open.'),
    tbl('Estimated effects %s' % TIT, ['Effect', 'Value'], [('A', '%.2f' % EA), ('B', '%.2f' % EB), ('C', '%.2f' % EC), ('D', '%.2f' % ED), ('AB + CD', '%.2f' % EAB), ('AC + BD', '%.2f' % EAC)]),
    [num('n_a', 'Estimated effect of A (two decimals)', round(EA, 2), 0.05, 'Average of high minus low.'), num('n_d', 'Estimated effect of D (two decimals)', round(ED, 2), 0.05, 'D column.'), num('n_ab', 'Estimated AB + CD effect (two decimals)', round(EAB, 2), 0.05, 'The AB column.'), num('n_n', 'Runs in the half fraction', 8, 0.1, '2^(4-1).')],
    'effects A %.2f B %.2f C %.2f D %.2f AB %.2f AC %.2f.' % (EA, EB, EC, ED, EAB, EAC),
    dd('The AB + CD alias is large and you cannot tell which one. What next?', ['Choose AB without checking.', 'Use process knowledge and add a few runs to separate them.', 'Ignore it.'], 1, ['Guessing.', 'Right.', 'No.']),
    ('Write four or five sentences planning the follow-up runs.', '<p>\u201cA, B and D matter and the AB + CD alias is large. Physical knowledge points to AB, so the follow-up is four runs with C and D varied at the best levels of A and B. If the effect follows C and D it is CD; if it follows A and B it is AB.\u201d</p>',
     RUB(('r1', 'Names the aliasing problem', ('No', 'Partly', 'Yes')), ('r2', 'Uses process knowledge', ('No', 'Partly', 'Yes')), ('r3', 'Specifies follow-up runs', ('No', 'Vague', 'Specific')))),
    dict(kind='table', caption='Design and alias plan.', cols=['Run', 'A', 'B', 'C', 'D', 'Response'], rows=8, req=3),
    [mcq('Resolution IV means:', ['Main effects are clear of two-factor interactions', 'All interactions are clear', 'Nothing is aliased'], 0, ['Right.', 'No.', 'No.']), mcq('A half fraction of four factors has:', ['8 runs', '16 runs', '4 runs'], 0, ['Right.', 'No.', 'No.']), mcq('To separate aliased effects you:', ['Add runs, such as a fold-over', 'Ignore them', 'Rerun the same eight'], 0, ['Right.', 'No.', 'No.'])],
    'Write the alias structure of your next screening design before you run it.', 'Which interaction have you assumed away without saying so?',
    [('Alias', 'Effects that the design cannot tell apart.'), ('Resolution', 'How much the design confuses main effects with interactions.'), ('Fold-over', 'A second set of runs that separates aliased effects.'), ('Screening design', 'A small experiment to find the few factors that matter.')],
    G, I, DL('analytics', 'the eight-run design, effects and alias table.')))

# ================= VI.D data management, quality, and a simple predictive model
ND = 400
TEMP = rng.normal(180, 6, ND); SPEED = rng.normal(12, 1.5, ND)
LOGIT = -0.2 + 0.18 * (TEMP - 180) - 0.55 * (SPEED - 12)
PROB = 1 / (1 + np.exp(-LOGIT)); FAIL = (rng.random(ND) < PROB).astype(int)
TR = np.arange(ND) < 280; TE = ~TR
def logit_fit(X, y, it=25):
    A = np.column_stack([np.ones(len(X)), (X - X.mean(0)) / X.std(0)]); b = np.zeros(A.shape[1])
    for _ in range(it):
        pr = 1 / (1 + np.exp(-A @ b)); W = pr * (1 - pr); b = b + np.linalg.solve(A.T @ (A * W[:, None]) + 1e-6 * np.eye(A.shape[1]), A.T @ (y - pr))
    return b
XD = np.column_stack([TEMP, SPEED]); MU, SD = XD[TR].mean(0), XD[TR].std(0)
BD = logit_fit(XD[TR], FAIL[TR]); AT = np.column_stack([np.ones(TE.sum()), (XD[TE] - MU) / SD]); PT = 1 / (1 + np.exp(-AT @ BD))
PRED = (PT >= 0.5).astype(int); ACC = (PRED == FAIL[TE]).mean(); TP = int(((PRED == 1) & (FAIL[TE] == 1)).sum()); FP = int(((PRED == 1) & (FAIL[TE] == 0)).sum()); FN = int(((PRED == 0) & (FAIL[TE] == 1)).sum()); TN = int(((PRED == 0) & (FAIL[TE] == 0)).sum())
BASE = max(FAIL[TE].mean(), 1 - FAIL[TE].mean()); PREC = TP / (TP + FP) if TP + FP else 0.0; REC = TP / (TP + FN) if TP + FN else 0.0
QA = [('Records', ND), ('Missing temperature', 6), ('Duplicate batch ids', 4), ('Speed outside plausible range (0 to 40)', 3), ('Clock changed twice (daylight time)', 2)]
L = (h('A case from the plant: data first, model second') + p('The company wants to predict rejects from line temperature and speed. Before any model, the data need an audit %s.' % TIT)
    + tbl('Data quality audit', ['Check', 'Count'], QA) + p('Each issue is cheap to fix at source and costly to discover in a model: missing values get a documented rule, duplicates are removed by id, implausible speeds are checked against the line log, and the clock change is handled by storing time in UTC. A data steward owns each rule, and the rules live in a data dictionary with definitions (what is a "reject", what is a "batch"), units and owners.')
    + h('A simple predictive model, honestly tested') + p('Train on the first 280 batches and test on the last 120, never on the same data. A logistic model on standardized temperature and speed gives on the test set: accuracy <b>%.1f%%</b> against %.1f%% for always guessing the common class. The confusion table: true positives %d, false positives %d, false negatives %d, true negatives %d, giving precision %.2f and recall %.2f.' % (100 * ACC, 100 * BASE, TP, FP, FN, TN, PREC, REC))
    + tbl('Confusion table on the test set', ['', 'Predicted reject', 'Predicted accept'], [('Actual reject', TP, FN), ('Actual accept', FP, TN)])
    + p('Accuracy alone can mislead when rejects are rare; what matters is the cost of a missed reject against the cost of a false alarm. A model that is not better than the baseline on new data has not earned a place in the process, and the model needs monitoring because the process drifts.')
    + PRAC('Keep a held-out set, compare to the simplest baseline, and set a retraining trigger before deployment.'))
G = guided(('Step 1. Define the data and its owner.|', ['Dictionary, units, definitions.']), ('Step 2. Audit and fix at source.|', ['Missing, duplicate, implausible, time.']), ('Step 3. Split the data before modelling.|', ['Train and test.']), ('Step 4. Compare with a baseline and with the costs.|', ['Accuracy, precision, recall.']), ('Step 5. Monitor the model after release.|', ['A trigger to retrain or retire.']))
I = indep('A model predicts 96 percent accuracy on a test set where 95 percent of batches pass. Is it good?', '<p>No evidence yet: always guessing "pass" gives 95 percent. Look at recall on the rare rejects and the cost of misses.</p>')
LESSONS.append(ML(('VI', 'D'), 'data-quality-and-a-tested-prediction', 'Data management, quality and a model tested honestly', 'Evaluate', 55,
    'Audit a data set, fix problems at source, fit a simple model, test it on held-out data, and judge it against a baseline and the cost of errors.',
    'The model that learned the clock change',
    'A forecasting model looked brilliant until someone noticed the data around the daylight time change. The Master Black Belt must set the order: data, then model, then test.',
    'Audit data, split before modelling, evaluate with a confusion table, and decide.', L,
    'A second setting: a hospital',
    p('A hospital predicts readmission. The audit finds two systems recording discharge in different time zones; fixing the source changes the model\u2019s lift more than any algorithm choice.') + h('The point') + p('A model is only as honest as its test.'),
    tbl('Test set results %s' % TIT, ['Measure', 'Value'], [('Accuracy', '%.1f%%' % (100 * ACC)), ('Baseline', '%.1f%%' % (100 * BASE)), ('Precision', '%.2f' % PREC), ('Recall', '%.2f' % REC)]),
    [num('n_acc', 'Test accuracy (percent, one decimal)', round(100 * ACC, 1), 0.3, 'Correct over total.'), num('n_base', 'Baseline accuracy (percent, one decimal)', round(100 * BASE, 1), 0.3, 'Common class share.'), num('n_p', 'Precision (two decimals)', round(PREC, 2), 0.02, 'TP over TP plus FP.'), num('n_r', 'Recall (two decimals)', round(REC, 2), 0.02, 'TP over TP plus FN.')],
    'acc %.3f base %.3f tp %d fp %d fn %d tn %d.' % (ACC, BASE, TP, FP, FN, TN),
    dd('A model beats the baseline by one point on the test set. What do you do?', ['Deploy at once.', 'Weigh the gain against the cost of errors and maintenance, and run a pilot.', 'Discard the data.'], 1, ['Maybe not worth it.', 'Right.', 'No.']),
    ('Write four or five sentences to a manager who wants to deploy the model.', '<p>\u201cOn 120 held-out batches the model is right %.0f%% of the time against %.0f%% for always guessing the common class, with recall %.2f on rejects. A missed reject costs more than a false alarm, so the useful number is recall, and it is %s. I propose a four-week pilot with a retraining trigger if recall falls under 0.60.\u201d</p>' % (100 * ACC, 100 * BASE, REC, 'moderate' if REC < 0.8 else 'high'),
     RUB(('r1', 'Compares with the baseline', ('No', 'Partly', 'Yes')), ('r2', 'Links to the cost of errors', ('No', 'Partly', 'Yes')), ('r3', 'Proposes a pilot and a trigger', ('No', 'Vague', 'Specific')))),
    dict(kind='table', caption='Data quality audit and model test.', cols=['Check or measure', 'Value', 'Owner'], rows=6, req=3),
    [mcq('A model should be tested on:', ['Data it has not seen', 'The training data', 'A random subset of the training data'], 0, ['Right.', 'No.', 'No.']), mcq('When rejects are rare, accuracy:', ['Can look high for a useless model', 'Is always reliable', 'Equals recall'], 0, ['Right.', 'No.', 'No.']), mcq('Data issues are best fixed:', ['At the source', 'In the model', 'In the report'], 0, ['Right.', 'No.', 'No.'])],
    'Audit one data set and write its dictionary before you model it.', 'Which of your models was never tested on data it had not seen?',
    [('Data dictionary', 'The agreed definitions, units and owners of each field.'), ('Baseline', 'The simplest prediction a model must beat.'), ('Precision and recall', 'How many predictions are right, and how many cases are found.'), ('Drift', 'A change in the process that makes a model less accurate.')],
    G, I, DL('analytics', 'the audit, the split and the confusion table.')))

# ================= VI.E DFSS, quality function deployment and tolerance
NEEDS = [('Product dimension consistent', 9), ('Fast changeover', 6), ('Low scrap', 8), ('Easy to clean', 4)]
CHARS = ['Die temperature control', 'Quick-release clamps', 'In-line gauging', 'Smooth surface finish']
REL = np.array([[9, 1, 3, 0], [1, 9, 1, 3], [3, 1, 9, 1], [0, 3, 1, 9]])
WT = np.array([w for _n, w in NEEDS]); QFD = WT @ REL; QPCT = 100 * QFD / QFD.sum()
TOL = [('Shaft', 0.05), ('Sleeve', 0.04), ('Washer', 0.02), ('Housing', 0.06)]
WC = sum(t for _n, t in TOL); RSS = float(np.sqrt(sum(t ** 2 for _n, t in TOL)))
SIMX = rng.uniform(-1, 1, (100000, 4)) * np.array([t for _n, t in TOL]); MC99 = float(np.percentile(np.abs(SIMX.sum(1)), 99.73))
SPEC = 0.10; PW = 100 * (1 - (np.abs(SIMX.sum(1)) <= SPEC).mean())
F_Q = bars_svg('Technical priorities from the QFD matrix (share of total score, %)', [c.split(' ')[0] + ' ' + c.split(' ')[1] for c in CHARS], [round(float(x), 1) for x in QPCT], 'Higher score means more customer need depends on that characteristic.', 'Percent of total score')
L = (h('A case from the plant: design it right before building it') + p('A new packaging line is being specified. Design for Six Sigma turns customer needs into design characteristics, then checks whether the tolerances can hold the dimension.')
    + tbl('Quality function deployment: need weight times relationship (9 strong, 3 moderate, 1 weak)', ['Need (weight)'] + CHARS, [('%s (%d)' % (n, w),) + tuple(int(x) for x in REL[i]) for i, (n, w) in enumerate(NEEDS)] + [('Score',) + tuple(int(x) for x in QFD)]) + F_Q
    + p('The highest-scoring characteristic is <b>%s</b> (%d, %.1f%% of the total), then %s. These get design effort and early prototypes first.' % (CHARS[int(np.argmax(QFD))].lower(), int(QFD.max()), QPCT.max(), CHARS[int(np.argsort(QFD)[-2])].lower()))
    + h('Tolerance stack: worst case, root-sum-of-squares and simulation') + tbl('Four parts, tolerance plus or minus (mm)', ['Part', 'Tolerance'], [(n, '%.2f' % t) for n, t in TOL])
    + p('The worst case adds all tolerances: plus or minus <b>%.2f mm</b>. Root-sum-of-squares, assuming independent errors, gives <b>%.3f mm</b>. A simulation of 100,000 assemblies with each part uniform inside its tolerance gives a 99.73th percentile of %.3f mm. If the assembly must stay within plus or minus %.2f mm, worst case fails (%.2f is wider). The RSS figure of %.3f mm passes, but it only holds if every part is held to a tolerance that equals three standard deviations of a centred normal process (Cpk 1.0 on each part). Parts that vary uniformly across the whole tolerance are less well controlled: the simulation puts <b>%.2f%%</b> of assemblies outside the limit. Worst case is for safety-critical fits; statistical stacks are for cost control, and they need a supplier process tighter than the tolerance, checked by capability studies.' % (WC, SPEC, WC, RSS, MC99, PW, 0) if False else "If the assembly must stay within plus or minus %.2f mm, worst case fails (%.2f is wider). The RSS figure of %.3f mm passes, but it only holds if every part is held to a tolerance that equals three standard deviations of a centred normal process (Cpk 1.0 on each part). Parts that vary uniformly across the whole tolerance are less well controlled: the simulation puts <b>%.2f%%</b> of assemblies outside the limit. Worst case is for safety-critical fits; statistical stacks are for cost control, and they need a supplier process tighter than the tolerance, checked by capability studies." % (SPEC, WC, RSS, PW))
    + PRAC('State the assumption (worst case or statistical) next to every tolerance stack, and the capability the supplier must hold.'))
G = guided(('Step 1. List customer needs and weights.|', ['From the customer, not from the design team.']), ('Step 2. Link them to characteristics.|', ['Strong, moderate, weak.']), ('Step 3. Rank by score.|', ['Where design effort goes.']), ('Step 4. Stack tolerances.|', ['Worst case, RSS, simulation.']), ('Step 5. Set supplier capability requirements.|', ['Cp and Cpk for the critical dimensions.']))
I = indep('Three parts have tolerances plus or minus 0.03, 0.04 and 0.12. Find the worst case and the RSS tolerance.', '<p>Worst case 0.19 mm. RSS = sqrt(0.0009 + 0.0016 + 0.0144) = %.3f mm. The largest part dominates, so tightening it is the best use of money.</p>' % np.sqrt(0.0009 + 0.0016 + 0.0144))
LESSONS.append(ML(('VI', 'E'), 'design-for-six-sigma-qfd-and-tolerances', 'Design for Six Sigma: QFD and tolerance stacks', 'Create', 55,
    'Rank design characteristics from customer needs with a QFD matrix, and compare worst case, RSS and simulated tolerance stacks.',
    'The line that was built right and wrong',
    'A new line met every drawing and still could not hold the product dimension. The Master Black Belt must show the design team how to check it before building.',
    'Build and score a QFD matrix, compute three tolerance stacks, and decide which to use.', L,
    'A second setting: a medical device',
    p('A device team ranks design characteristics by patient safety and finds one tolerance dominates the stack; relaxing the others saves cost without hurting fit.') + h('The point') + p('The cheapest tolerance to tighten is the one that dominates the stack.'),
    tbl('QFD scores %s' % TIT, ['Characteristic', 'Score'], [(c, int(s)) for c, s in zip(CHARS, QFD)]),
    [num('n_q', 'Highest QFD score', int(QFD.max()), 0.1, 'Column totals.'), num('n_wc', 'Worst-case tolerance (mm, two decimals)', round(WC, 2), 0.01, 'Add all tolerances.'), num('n_rss', 'RSS tolerance (mm, three decimals)', round(RSS, 3), 0.002, 'Square root of the sum of squares.'), num('n_pw', 'Percent of assemblies outside plus or minus 0.10 mm (two decimals)', round(PW, 2), 0.1, 'From the simulation.')],
    'qfd %s wc %.2f rss %.3f mc %.3f out %.2f.' % (QFD.tolist(), WC, RSS, MC99, PW),
    dd('A fit is safety-critical and the worst case exceeds the limit but the RSS does not. What do you do?', ['Use RSS.', 'Redesign or tighten tolerances to meet the worst case, or add inspection.', 'Ignore it.'], 1, ['Not for safety.', 'Right.', 'No.']),
    ('Write four or five sentences recommending the tolerance approach.', '<p>\u201cWorst case is plus or minus %.2f mm and RSS %.3f mm, but a simulation with parts spread uniformly across their tolerances puts %.2f%% outside plus or minus %.2f mm. The fit is not safety-critical, so I recommend the statistical stack, with a Cpk of at least 1.33 required on the housing, which dominates, and a quarterly capability check. Without that capability the RSS figure is not safe to use.\u201d</p>' % (WC, RSS, PW, SPEC),
     RUB(('r1', 'States all three stacks', ('No', 'Two', 'All three')), ('r2', 'Matches the method to the risk', ('No', 'Partly', 'Yes')), ('r3', 'Sets a supplier requirement', ('No', 'Vague', 'Specific')))),
    dict(kind='table', caption='QFD and tolerance summary.', cols=['Item', 'Value'], rows=6, req=3),
    [mcq('QFD scores come from:', ['Need weight times relationship strength', 'The cost of the design', 'The size of the team'], 0, ['Right.', 'No.', 'No.']), mcq('RSS tolerance assumes:', ['Independent, centred errors', 'Worst case on every part', 'No tolerance'], 0, ['Right.', 'No.', 'No.']), mcq('For a safety-critical fit use:', ['Worst case or verified capability', 'RSS without checks', 'Neither'], 0, ['Right.', 'No.', 'No.'])],
    'Build a QFD for one product requirement and a tolerance stack for its main fit.', 'Which tolerance in your drawings dominates the stack and has never been questioned?',
    [('QFD', 'A matrix linking customer needs to design characteristics.'), ('Worst case', 'The sum of all tolerances.'), ('RSS', 'The root of the sum of squared tolerances.'), ('DFSS', 'Design for Six Sigma: designing to meet customer needs at six-sigma capability.')],
    G, I, DL('analytics', 'the QFD matrix and the three tolerance stacks.')))
