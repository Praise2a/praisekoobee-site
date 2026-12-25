"""Master Black Belt gap lessons, batch M11 (Domain VI: nonlinear and general linear models, components of variation, simulation, queues, linear programming, reliability). Original wording; invented Prairie Works data; every number is computed here."""
from ymbq import *
from scipy import optimize as _opt
LESSONS = []
R11 = np.random.default_rng(1111)

# ===== VI.B nonlinear model fitting and general linear models (ANCOVA)
TM = np.array([0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20.0])
ACT = 92 * np.exp(-0.085 * TM) + 8 + R11.normal(0, 1.2, len(TM))
def model(t, a, k, c): return a * np.exp(-k * t) + c
POPT, PCOV = _opt.curve_fit(model, TM, ACT, p0=[80, 0.1, 5]); PSE = np.sqrt(np.diag(PCOV))
RES_N = ACT - model(TM, *POPT); R2_N = 1 - float((RES_N ** 2).sum() / ((ACT - ACT.mean()) ** 2).sum())
HALF = float(np.log(2) / POPT[1]); LIFE40 = float(-np.log((40 - POPT[2]) / POPT[0]) / POPT[1])
LIN = np.polyfit(TM, ACT, 1); R2_LIN = 1 - float(((ACT - np.polyval(LIN, TM)) ** 2).sum() / ((ACT - ACT.mean()) ** 2).sum())
NS = 10; SUP = np.repeat([0, 1, 2], NS); SPD = R11.normal(12, 1.5, 3 * NS); EFF_S = np.array([0.0, 1.2, -0.6])
YS = 40 + 1.8 * (SPD - 12) + EFF_S[SUP] + R11.normal(0, 1.0, 3 * NS)
RAW = [float(YS[SUP == i].mean()) for i in range(3)]
Xc = np.column_stack([np.ones(3 * NS), SUP == 1, SUP == 2, SPD - SPD.mean()]).astype(float); BC, *_ = np.linalg.lstsq(Xc, YS, rcond=None)
ADJ = [float(BC[0]), float(BC[0] + BC[1]), float(BC[0] + BC[2])]; SLOPE = float(BC[3])
def ssr(X): b, *_ = np.linalg.lstsq(X, YS, rcond=None); r = YS - X @ b; return float(r @ r)
SSE_F = ssr(Xc); SSE_R = ssr(np.column_stack([np.ones(3 * NS), SPD - SPD.mean()])); FSUP = ((SSE_R - SSE_F) / 2) / (SSE_F / (3 * NS - 4)); PSUP = float(1 - ss.f.cdf(FSUP, 2, 3 * NS - 4))
SSE_A = ssr(np.column_stack([np.ones(3 * NS), SUP == 1, SUP == 2]).astype(float)); SSE_0 = float(((YS - YS.mean()) ** 2).sum()); FUN = ((SSE_0 - SSE_A) / 2) / (SSE_A / (3 * NS - 3)); PUN = float(1 - ss.f.cdf(FUN, 2, 3 * NS - 3))
FCV = (SSE_A - SSE_F) / (SSE_F / (3 * NS - 4)); PCV = float(1 - ss.f.cdf(FCV, 1, 3 * NS - 4))
L = (h('A case from the plant: a curve that is not a line, and groups that differ in what they started with') + p('A catalyst loses activity with run time. Eleven readings %s are plotted against time.' % TIT)
    + tbl('Fitting activity = a e^(-k t) + c', ['Parameter', 'Estimate', 'Standard error'], [('a (starting drop)', '%.1f' % POPT[0], '%.1f' % PSE[0]), ('k (decay rate per hour)', '%.3f' % POPT[1], '%.3f' % PSE[1]), ('c (floor)', '%.1f' % POPT[2], '%.1f' % PSE[2])])
    + p('A model that is nonlinear in its parameters is fitted by iteration from starting values; poor starting values can fail or find a local fit, so plot the curve before trusting it. R-squared is <b>%.3f</b> against %.3f for a straight line, which misses the flattening. The half-life of the decay is ln 2 / k = <b>%.1f hours</b>, and activity reaches 40 at %.1f hours, a basis for the changeout interval.' % (R2_N, R2_LIN, HALF, LIFE40))
    + h('General linear model with a covariate (ANCOVA)') + p('Three suppliers\u2019 material is run, ten lots each, at different line speeds. Speed affects strength, so the raw supplier averages are partly a speed effect.')
    + tbl('Raw and adjusted strength averages', ['Supplier', 'Raw average', 'Adjusted to the mean speed'], [('Supplier %s' % 'ABC'[i], '%.2f' % RAW[i], '%.2f' % ADJ[i]) for i in range(3)])
    + p('The slope on speed is %.2f per unit. Speed is a strong covariate (F = %.1f, p %s). Without it the supplier differences are not clear (F = %.1f, p = %.3f); adjusted for speed they are (F = %.1f, p %s), because the groups were run at different speeds and the raw averages hid the supplier effect. ANOVA, regression and ANCOVA are all general linear models: a response explained by factors (categories) and covariates (numbers), with the same least-squares machinery. Crossed, nested and mixed models are further members of the family (see the lesson on components of variation).' % (SLOPE, FCV, '< 0.0001' if PCV < 1e-4 else '= %.4f' % PCV, FUN, PUN, FSUP, '< 0.0001' if PSUP < 1e-4 else '= %.4f' % PSUP))
    + PRAC('Plot before fitting a curve, give starting values from the shape, and adjust group comparisons for covariates that differ between the groups.'))
LESSONS.append(Q(('VI', 'B'), 'nonlinear-fits-and-general-linear-models', 'Nonlinear model fitting and general linear models (ANCOVA)', 'Apply',
    'Fit an exponential decay by iteration, read its half-life, and compare groups adjusted for a covariate.',
    'The line that missed the flattening',
    'A straight-line fit of catalyst activity overstated the loss late in the run and set the changeout too early. The Master Black Belt must fit the right curve and read it.',
    'Fit a nonlinear model, compute a half-life, and adjust supplier means for line speed.', L,
    ('A second setting: a hospital', 'A clinic compares three treatments on recovery time, adjusting for patient age; the raw means differ more than the adjusted means because the groups had different ages.'), 'The model must have the right shape and the right comparison.',
    tbl('Results %s' % TIT, ['Quantity', 'Value'], [('Decay rate k', '%.3f' % POPT[1]), ('Half-life (h)', '%.1f' % HALF), ('Adjusted mean, supplier B', '%.2f' % ADJ[1]), ('Speed slope', '%.2f' % SLOPE)]),
    [('n_k', 'Decay rate k per hour (three decimals)', round(float(POPT[1]), 3), 0.006, 'From the iterative fit.'), ('n_h', 'Half-life in hours (one decimal)', round(HALF, 1), 0.5, 'ln 2 over k.'), ('n_a', 'Adjusted mean for supplier B (two decimals)', round(ADJ[1], 2), 0.1, 'Intercept plus the supplier B coefficient.'), ('n_s', 'Slope of strength on speed (two decimals)', round(SLOPE, 2), 0.1, 'Covariate coefficient.')],
    'popt %s r2 %.4f lin %.4f half %.3f life40 %.2f slope %.3f adj %s raw %s fsup %.2f p %.5f fcv %.2f pun %.5f.' % (POPT.round(4).tolist(), R2_N, R2_LIN, HALF, LIFE40, SLOPE, np.round(ADJ, 3).tolist(), np.round(RAW, 3).tolist(), FSUP, PSUP, FCV, PUN),
    ('The fit will not converge. What do you do first?', ['Use more digits.', 'Plot the data, choose starting values from the shape (start, floor, rate), and try again.', 'Switch to a straight line.'], 1, ['Not the cause.', 'Right.', 'Wrong shape.']),
    ('Write four or five sentences recommending a changeout interval.', '<p>\u201cActivity decays with a rate of %.3f per hour and a half-life of %.1f hours, so a straight line misses the flattening. Activity reaches the minimum of 40 at %.1f hours, and I recommend a changeout at 80 percent of that, about %.0f hours, to stay clear of the limit while the model is checked on the next batch.\u201d</p>' % (POPT[1], HALF, LIFE40, 0.8 * LIFE40), ['States the model and its parameter', 'Gives the interval with its basis', 'Builds in margin']),
    dict(kind='table', caption='Fitted parameters.', cols=['Parameter', 'Estimate', 'Standard error'], rows=3, req=3),
    [('A nonlinear model is fitted:', 'By iteration from starting values', 'In a single step', 'Only in software'), ('ANCOVA adjusts group means for:', 'A numeric covariate', 'The sample size', 'The mean'), ('Half-life of an exponential decay is:', 'ln 2 divided by k', 'k divided by 2', '1 over k squared')],
    'Fit a decay curve to one of your wear or ageing measurements.', 'Which line of yours predicts a negative number?',
    [('Nonlinear model', 'A model that is nonlinear in its parameters.'), ('Half-life', 'The time for a decaying quantity to halve.'), ('Covariate', 'A numeric variable that affects the response and is adjusted for.'), ('General linear model', 'A family that includes regression, ANOVA and ANCOVA.')],
    [('Plot and choose the form.', 'Exponential, logistic.'), ('Pick starting values.', 'From the plot.'), ('Fit and check residuals.', 'Curve and residual plot.'), ('Read the parameters.', 'Half-life, floor.'), ('Adjust comparisons.', 'For covariates.')],
    ('k = 0.1 per hour. What is the half-life?', '<p>ln 2 / 0.1 = %.1f hours.</p>' % (np.log(2) / 0.1)),
    ('analytics', 'the decay data, the fit and the ANCOVA.')))

# ===== VI.B components of variation and nested designs
NSUP, NLOT, NSMP = 3, 4, 3
SUPE = R11.normal(0, 2.0, NSUP); LOTE = R11.normal(0, 1.2, (NSUP, NLOT)); NY = np.array([[[60 + SUPE[i] + LOTE[i, j] + R11.normal(0, 0.8) for _ in range(NSMP)] for j in range(NLOT)] for i in range(NSUP)])
LM = NY.mean(2); SM = NY.mean((1, 2)); G_ = NY.mean()
MS_S = NLOT * NSMP * ((SM - G_) ** 2).sum() / (NSUP - 1); MS_L = NSMP * ((LM - SM[:, None]) ** 2).sum() / (NSUP * (NLOT - 1)); MS_E = ((NY - LM[:, :, None]) ** 2).sum() / (NSUP * NLOT * (NSMP - 1))
V_E = MS_E; V_L = max((MS_L - MS_E) / NSMP, 0); V_S = max((MS_S - MS_L) / (NLOT * NSMP), 0); V_T = V_E + V_L + V_S
F_SL = MS_S / MS_L; P_SL = float(1 - ss.f.cdf(F_SL, NSUP - 1, NSUP * (NLOT - 1)))
SD_T = float(np.sqrt(V_T)); SD_MEAN = float(np.sqrt(V_S / NSUP + V_L / (NSUP * NLOT) + V_E / (NSUP * NLOT * NSMP)))
F_V = bars_svg('Components of variation (share of total variance, %)', ['Supplier', 'Lot within supplier', 'Sample within lot'], [round(100 * V_S / V_T, 1), round(100 * V_L / V_T, 1), round(100 * V_E / V_T, 1)], 'The largest source is where to work first.', 'Percent of total variance')
L = (h('A case from the plant: where does the variation come from?') + p('Three suppliers, four lots from each, three samples from each lot %s. This is a nested design: lots belong to one supplier only, and samples belong to one lot only, so lot cannot be crossed with supplier.' % TIT)
    + tbl('Nested analysis of variance', ['Source', 'Mean square', 'Variance component', 'Share of total'], [('Supplier', '%.2f' % MS_S, '%.3f' % V_S, '%.1f%%' % (100 * V_S / V_T)), ('Lot within supplier', '%.2f' % MS_L, '%.3f' % V_L, '%.1f%%' % (100 * V_L / V_T)), ('Sample within lot', '%.2f' % MS_E, '%.3f' % V_E, '%.1f%%' % (100 * V_E / V_T)), ('Total', '', '%.3f' % V_T, '100%')]) + F_V
    + p('The expected mean squares give each component: sample variance = MS(sample); lot variance = (MS(lot) - MS(sample)) / 3; supplier variance = (MS(supplier) - MS(lot)) / 12. The supplier-to-lot F ratio is %.1f (p = %.3f), tested against the lot mean square because lots are the random replicates of a supplier.' % (F_SL, P_SL))
    + p('The total standard deviation of one sample is <b>%.2f</b>. The standard deviation of the grand mean of all 36 samples is only %.2f, because the supplier component averages over just three suppliers: more samples per lot do almost nothing when most of the variance sits above the sample level. That is the design lesson: allocate sampling to the level that carries the variance.' % (SD_T, SD_MEAN))
    + h('Crossed, nested and mixed') + ul('<b>Crossed</b> when every level of one factor appears with every level of the other (operators and parts in a gage study).', '<b>Nested</b> when levels of one factor exist only inside one level of another (lots within supplier).', '<b>Mixed</b> when some factors are fixed (chosen machines) and others random (lots).')
    + PRAC('Draw the sampling tree before collecting data and put the samples where the variance is.'))
LESSONS.append(Q(('VI', 'B'), 'components-of-variation-and-nested-designs', 'Components of variation and nested designs', 'Evaluate',
    'Estimate variance components from a nested design, test the upper level against the right mean square, and plan sampling around them.',
    'Forty more samples and nothing changed',
    'The team took 40 extra samples to reduce uncertainty in the mean and the interval barely moved. The Master Black Belt must show where the variance sits.',
    'Compute nested mean squares, variance components, F test and the standard deviation of a mean.', L,
    ('A second setting: a hospital', 'A hospital measures turnaround across sites, shifts within sites and patients within shifts; most variance is between shifts, so a staffing rule is the lever, not more patients per shift.'), 'Sample the level that carries the variance.',
    tbl('Components %s' % TIT, ['Source', 'Variance'], [('Supplier', '%.3f' % V_S), ('Lot', '%.3f' % V_L), ('Sample', '%.3f' % V_E)]),
    [('n_s', 'Supplier variance component (two decimals)', round(V_S, 2), 0.1, '(MS supplier - MS lot) / 12.'), ('n_l', 'Lot variance component (two decimals)', round(V_L, 2), 0.05, '(MS lot - MS sample) / 3.'), ('n_e', 'Sample variance (two decimals)', round(V_E, 2), 0.05, 'MS sample.'), ('n_f', 'F ratio for supplier against lot (one decimal)', round(F_SL, 1), 0.3, 'MS supplier over MS lot.')],
    'ms %.3f %.3f %.3f vc %.4f %.4f %.4f f %.3f p %.4f sd %.3f %.3f.' % (MS_S, MS_L, MS_E, V_S, V_L, V_E, F_SL, P_SL, SD_T, SD_MEAN),
    ('Most variance is between lots. What do you do?', ['Take more samples per lot.', 'Work on lot-to-lot causes, and sample more lots instead of more samples within each.', 'Ignore it.'], 1, ['Little gain.', 'Right.', 'No.']),
    ('Write four or five sentences about where to look.', '<p>\u201cSample-to-sample variance within a lot is %.0f%% of the total, lot-to-lot %.0f%% and supplier-to-supplier %.0f%%. The largest single source is the supplier, so incoming control or supplier selection is the lever. More samples per lot would shrink only the within-lot part.\u201d</p>' % (100 * V_E / V_T, 100 * V_L / V_T, 100 * V_S / V_T), ['Reports the shares', 'Explains why samples will not help', 'Names the next work']),
    dict(kind='table', caption='Nested variance components.', cols=['Source', 'Mean square', 'Variance component', 'Share'], rows=3, req=3),
    [('In a nested design lot is:', 'Inside one supplier only', 'Crossed with supplier', 'The response'), ('Supplier is tested against:', 'The lot mean square', 'The sample mean square', 'Nothing'), ('When most variance is above the sample level:', 'More samples per lot help little', 'More samples always help', 'Variance is zero')],
    'Draw the sampling tree for one of your quality measurements and estimate the components.', 'At which level of your sampling plan is the variance, and where do you put the samples?',
    [('Nested factor', 'A factor whose levels exist inside one level of another factor.'), ('Variance component', 'The share of total variance from one source.'), ('Mixed model', 'A model with both fixed and random factors.'), ('Expected mean square', 'What a mean square estimates, used to build the test.')],
    [('Draw the sampling tree.', 'Levels and nesting.'), ('Collect balanced data.', 'Equal at each level.'), ('Compute mean squares.', 'ANOVA.'), ('Solve for components.', 'Expected mean squares.'), ('Allocate sampling.', 'To the large component.')],
    ('MS(lot) = 6.0, MS(sample) = 1.2 with 3 samples per lot. Find the lot variance component.', '<p>(6.0 - 1.2) / 3 = 1.6.</p>'),
    ('analytics', 'the nested data, mean squares and components.')))

# ===== VI.B simulation, queuing theory and linear programming
R_ = np.random.default_rng(5)
TA = R_.triangular(3, 4, 7, 100000); TB = R_.triangular(2, 3, 6, 100000); TC = R_.triangular(4, 6, 10, 100000); TD = R_.triangular(2, 3, 5, 100000)
TOT = TA + np.maximum(TB, TC) + TD
P50, P80, P95 = [float(np.percentile(TOT, q)) for q in (50, 80, 95)]; DET = 4 + 6 + 3; PBEAT = float((TOT <= 14).mean() * 100)
LAM_, MU_ = 24.0, 10.0
def erlang_c(c, a):
    from math import factorial
    s = sum(a ** k / factorial(k) for k in range(c)); top = a ** c / factorial(c) * (c / (c - a)); return top / (s + top)
QR = []
for c in (3, 4, 5):
    a = LAM_ / MU_; pw = erlang_c(c, a); wq = pw / (c * MU_ - LAM_) * 60; QR.append((c, 100 * LAM_ / (c * MU_), 100 * pw, wq))
BENE = np.array([55.0, 42.0, 30.0]); HRS = np.array([[120, 80, 40], [1, 1, 1]])
LP_ = _opt.linprog(-BENE, A_ub=[[120, 80, 40], [1, 1, 1], [1, 0, 0]], b_ub=[200, 3, 1], bounds=[(0, 1)] * 3, method='highs')
LPX = LP_.x; LPV = float(-LP_.fun); LP2 = _opt.linprog(-BENE, A_ub=[[120, 80, 40], [1, 1, 1], [1, 0, 0]], b_ub=[201, 3, 1], bounds=[(0, 1)] * 3, method='highs'); SHADOW = float(-LP2.fun - LPV)
L = (h('A case from the programme: three questions, three tools') + p('<b>1. How long will the project really take?</b> Four tasks (A, then B and C in parallel, then D) have three-point estimates in weeks (minimum, most likely, maximum): A 3-4-7, B 2-3-6, C 4-6-10, D 2-3-5 %s. The plan using most-likely values gives A + C + D = %d weeks. A Monte Carlo simulation of 100,000 runs, drawing each task from its triangular distribution and taking the longer of B and C, gives a median of %.1f weeks, <b>80%% by %.1f</b> and 95%% by %.1f. The probability of finishing in 14 weeks or less is only <b>%.0f%%</b>: the plan hides the skew and the merge of two paths.' % (TIT, DET, P50, P80, P95, PBEAT))
    + p('<b>2. How many people does the help desk need?</b> Requests arrive at %.0f an hour and one person handles %.0f an hour. Queuing theory (the M/M/c model, with the Erlang C formula) gives the chance a caller waits and the average wait:' % (LAM_, MU_))
    + tbl('Help desk staffing', ['Staff', 'Utilization', 'Chance of waiting', 'Average wait of all callers (minutes)'], [(c, '%.0f%%' % u, '%.0f%%' % pw, '%.2f' % wq) for c, u, pw, wq in QR])
    + p('Three staff run at %.0f%% utilization; the wait is the long tail. Four staff cut the chance of waiting to %.0f%% and the average wait to %.2f minutes. The M/M/c model assumes random arrivals and random service times and ignores abandonment; it gives the shape of the trade-off, and a simulation can add the complications.' % (QR[0][1], QR[1][2], QR[1][3]))
    + p('<b>3. Which projects get the belt hours?</b> Three projects offer annual benefits of $%d, %d and %d thousand and need %d, %d and %d belt hours. There are 200 hours, three projects at most, and each can be done once or not at all (here relaxed to a fraction by the linear programme, the usual first step). The optimal plan is to do project 1 in the amount %.2f, project 2 %.2f and project 3 %.2f for a benefit of <b>$%.1f thousand</b>. One extra hour is worth <b>$%.2f thousand</b> (the shadow price), the right figure for deciding whether to hire.' % (BENE[0], BENE[1], BENE[2], HRS[0][0], HRS[0][1], HRS[0][2], LPX[0], LPX[1], LPX[2], LPV, SHADOW))
    + p('Critical path analysis is itself a linear programme: it finds the longest chain of tasks, and the shadow prices say which task\u2019s delay delays the project.')
    + PRAC('Simulate when estimates are ranges, use queuing formulas for service staffing, and use linear programming for allocation under limits.'))
LESSONS.append(Q(('VI', 'B'), 'simulation-queuing-and-linear-programming', 'Monte Carlo simulation, queuing theory and linear programming', 'Apply',
    'Simulate a project\u2019s duration from ranges, size a service desk with the Erlang C formula, and allocate scarce hours with linear programming.',
    'The plan that was right on average and late every time',
    'The plan said 13 weeks and the project took 16. The Master Black Belt must show what the plan hid, and then size the help desk and the belt hours.',
    'Run a Monte Carlo, compute a queue, and solve a small linear programme.', L,
    ('A second setting: a hospital', 'A hospital simulates operating-room turnaround from time ranges, sizes its pharmacy window with the Erlang formula, and allocates nurse hours across wards with a linear programme.'), 'Three tools for three kinds of question.',
    tbl('Results %s' % TIT, ['Quantity', 'Value'], [('P80 duration (weeks)', '%.1f' % P80), ('Chance of 14 weeks or less', '%.0f%%' % PBEAT), ('Wait with 4 staff (minutes)', '%.2f' % QR[1][3]), ('Shadow price ($ thousand per hour)', '%.2f' % SHADOW)]),
    [('n_p80', 'Duration with 80 percent confidence (weeks, one decimal)', round(P80, 1), 0.2, 'Simulation 80th percentile.'), ('n_pb', 'Percent chance of finishing in 14 weeks or less', round(PBEAT), 1.5, 'Share of simulated runs.'), ('n_w', 'Average wait with 4 staff (minutes, two decimals)', round(QR[1][3], 2), 0.05, 'Erlang C.'), ('n_v', 'Optimal benefit ($ thousand, one decimal)', round(LPV, 1), 0.2, 'Linear programme objective.')],
    'tot p50 %.2f p80 %.2f p95 %.2f det %d beat %.2f q %s lp %s v %.3f shadow %.4f.' % (P50, P80, P95, DET, PBEAT, [(c, round(u, 1), round(pw, 1), round(wq, 3)) for c, u, pw, wq in QR], LPX.round(3).tolist(), LPV, SHADOW),
    ('A manager wants the plan to promise 14 weeks. What do you say?', ['Promise it.', 'Show that the chance of 14 weeks is about %.0f percent, and propose 80 percent at %.1f weeks or a plan to shorten the risky tasks.' % (PBEAT, P80), 'Add 10 percent.'], 1, ['Too risky.', 'Right.', 'Arbitrary.']),
    ('Write four or five sentences giving the board a schedule commitment.', '<p>\u201cThe plan with most-likely times says 13 weeks, but simulating the ranges gives a median of %.1f weeks, 80 percent by %.1f and 95 percent by %.1f. The probability of 14 weeks is %.0f percent. I recommend committing to %.0f weeks and reviewing the two longest tasks in week 2.\u201d</p>' % (P50, P80, P95, PBEAT, np.ceil(P80)), ['Uses the distribution', 'States the probability', 'Gives a commitment and a review']),
    dict(kind='table', caption='Duration percentiles and help-desk staffing.', cols=['Quantity', 'Value'], rows=5, req=3),
    [('Monte Carlo simulation draws:', 'Random values from each input distribution', 'The mean of each input', 'The worst case'), ('A shadow price is:', 'The value of one more unit of a limiting resource', 'The cost of a task', 'A tax'), ('Erlang C gives:', 'The chance a caller waits in an M/M/c queue', 'The mean of a process', 'A control limit')],
    'Simulate the duration of your next project from three-point estimates.', 'Which of your plans is right only if everything goes to the most-likely value?',
    [('Monte Carlo', 'Repeated random sampling to find the distribution of an outcome.'), ('Erlang C', 'The formula for the probability of waiting in a multi-server queue.'), ('Linear programming', 'Optimization of a linear objective under linear limits.'), ('Shadow price', 'The gain from one more unit of a binding resource.')],
    [('Name the question.', 'Duration, staffing or allocation.'), ('Pick the tool.', 'Simulation, queue, programme.'), ('Build the model.', 'Inputs and ranges.'), ('Read the answer with its range.', 'Percentiles, shadow prices.'), ('Test the assumptions.', 'Randomness, limits.')],
    ('A queue has arrivals of 18 an hour and service of 10 an hour per person. What is the minimum staff and why?', '<p>Offered load is 1.8, so at least 2 people are needed to avoid an unstable queue, and more to keep the wait short; at 2 staff utilization is 90 percent, which is high, so 3 is a better start.</p>'),
    ('analytics', 'the simulation, the staffing table and the linear programme.')))

# ===== VI.B reliability modelling
NF = 20; WTRUE = (2.1, 800.0)
FT = WTRUE[1] * R11.weibull(WTRUE[0], NF); CUT = 1100.0; CENS = FT > CUT; OBS = np.minimum(FT, CUT)
def wnll(par):
    k, lam = np.exp(par); z = OBS / lam
    ll = np.where(~CENS, np.log(k / lam) + (k - 1) * np.log(z) - z ** k, -z ** k); return -ll.sum()
_wr = _opt.minimize(wnll, [0.5, 6.5], method='Nelder-Mead'); KH, LH = [float(v) for v in np.exp(_wr.x)]
def R_t(t): return float(np.exp(-(t / LH) ** KH))
B10 = LH * (-np.log(0.9)) ** (1 / KH); R500 = R_t(500); MTTF = LH * float(__import__('math').gamma(1 + 1 / KH))
NCENS = int(CENS.sum())
RC = [0.97, 0.95, 0.99]; SERIES = float(np.prod(RC)); PAR2 = 1 - (1 - 0.95) ** 2; STAN = 0.97 * 0.99 * (1 - (1 - 0.95) ** 2)
L = (h('A case from the plant: how long will the pump last, and what if there are two?') + p('Twenty pumps were run to failure or to 1,100 hours, whichever came first; %d had not failed when the test stopped (censored) %s. Ignoring the censored units or treating them as failures biases the answer; maximum likelihood uses what is known about each unit.' % (NCENS, TIT))
    + tbl('Weibull fit by maximum likelihood', ['Quantity', 'Value'], [('Shape (beta)', '%.2f' % KH), ('Scale (eta, hours)', '%.0f' % LH), ('Reliability at 500 hours', '%.1f%%' % (100 * R500)), ('B10 life (hours until 10% have failed)', '%.0f' % B10), ('Mean time to failure (hours)', '%.0f' % MTTF)])
    + p('A shape above 1 means the failure rate rises with age (wear-out): at %.1f the pump needs planned replacement, not just repair after failure. A shape near 1 would mean random failures (the exponential case, where the failure rate is constant and the mean time between failures is a useful number); a shape below 1 means infant mortality. Together they make the bathtub curve. The mean time to failure is eta times the gamma function of 1 + 1/beta = %.0f hours, but B10 (%.0f hours) is a better basis for a replacement interval, because it speaks of the early failures.' % (KH, MTTF, B10))
    + h('System reliability') + p('A line has three components in series with reliabilities %s over the mission: the system works only if all work, so the reliability is the product, <b>%.3f</b>. Adding a second parallel copy of the weakest (0.95) makes that block 1 - (1 - 0.95)^2 = %.4f, and the system rises to <b>%.3f</b>. Redundancy helps most at the weakest link.' % (RC, SERIES, PAR2, STAN))
    + PRAC('Include the censored units, read the shape before the mean, and choose the replacement interval from a low percentile life, not the average.'))
LESSONS.append(Q(('VI', 'B'), 'reliability-modelling-and-weibull-life-data', 'Reliability modelling: Weibull life data, censoring and system reliability', 'Apply',
    'Fit a Weibull life model with censored data, read the shape, compute B10 and reliability, and combine components in series and parallel.',
    'The average life that said nothing about the first failures',
    'A pump\u2019s mean time to failure looked fine and three failed in the first month. The Master Black Belt must show why the average was the wrong number.',
    'Fit by maximum likelihood with censoring, compute B10 and reliability, and combine components.', L,
    ('A second setting: a hospital', 'A hospital fits infusion pump life data, finds a shape near 3, and replaces pumps at B10 instead of waiting for failure; a spare in parallel for the critical ventilator raises mission reliability to 0.99.'), 'Reliability needs the shape and a low percentile.',
    tbl('Life results %s' % TIT, ['Quantity', 'Value'], [('Shape', '%.2f' % KH), ('Scale', '%.0f' % LH), ('B10', '%.0f' % B10), ('System reliability', '%.3f' % SERIES)]),
    [('n_k', 'Weibull shape (two decimals)', round(KH, 2), 0.2, 'Maximum likelihood.'), ('n_b', 'B10 life in hours (nearest ten)', round(B10, -1), 60, 'Hours at which reliability is 0.90.'), ('n_r', 'Reliability at 500 hours (percent, one decimal)', round(100 * R500, 1), 2.0, 'exp(-(t over eta) to the power beta).'), ('n_s', 'Series system reliability (three decimals)', round(SERIES, 3), 0.002, 'Product of reliabilities.')],
    'k %.3f lam %.1f b10 %.1f r500 %.4f mttf %.1f cens %d series %.4f par %.4f stan %.4f.' % (KH, LH, B10, R500, MTTF, NCENS, SERIES, PAR2, STAN),
    ('The Weibull shape is 0.6. What does it mean and what do you do?', ['Wear-out: replace on a schedule.', 'Infant mortality: failures come early, so fix quality at the start and consider burn-in, not scheduled replacement.', 'Random failures.'], 1, ['That is shape above 1.', 'Right.', 'That is shape near 1.']),
    ('Write four or five sentences recommending a replacement policy.', '<p>\u201cThe pump life is Weibull with shape %.1f, so the failure rate rises with age. Mean life is about %.0f hours, but 10 percent have failed by %.0f hours, and the chance a pump lasts 500 hours is %.0f%%. I recommend replacing at %.0f hours, with a spare in parallel for the critical duty.\u201d</p>' % (KH, MTTF, B10, 100 * R500, 0.8 * B10), ['Reads the shape', 'Uses a low percentile', 'Covers the critical duty']),
    dict(kind='table', caption='Reliability summary.', cols=['Quantity', 'Value'], rows=5, req=3),
    [('A Weibull shape above 1 means:', 'Failure rate rises with age', 'Failure rate falls with age', 'No failures'), ('Censored data are:', 'Units not failed when the test stopped', 'Bad data', 'Duplicates'), ('For two components in series, reliability is:', 'The product', 'The sum', 'The larger')],
    'Fit a Weibull to one component\u2019s life data and choose a replacement interval.', 'Which of your maintenance intervals comes from an average life?',
    [('Weibull distribution', 'A model of life data with shape and scale.'), ('Censoring', 'Units that have not failed when the test ends.'), ('B10 life', 'The time by which 10 percent have failed.'), ('Series system', 'A system that works only if all components work.')],
    [('Collect all units, including survivors.', 'Censoring.'), ('Fit a Weibull.', 'Maximum likelihood.'), ('Read the shape.', 'Wear-out, random or early.'), ('Compute B10 and reliability.', 'For the interval.'), ('Combine components.', 'Series and parallel.')],
    ('Three components with reliabilities 0.9, 0.95 and 0.98 work in series. Find the system reliability.', '<p>0.9 x 0.95 x 0.98 = %.4f.</p>' % (0.9 * 0.95 * 0.98)),
    ('analytics', 'the life data, the Weibull fit and the system reliability.')))
