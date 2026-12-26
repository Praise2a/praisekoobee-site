"""Black Belt deep lessons, batch B4 (Part V, Measure): flow and yield, sampling, measurement systems, statistics, probability, capability.
Original wording, invented Prairie Works data. Every number in the text is computed here."""
import math
import black_course
from ybc import *

# ================= V.A process flow and yield
STEPS = [('Slit', 5000, 4900, 60, 40), ('Coat', 4900, 4580, 230, 90), ('Cure', 4580, 4510, 40, 30), ('Inspect', 4510, 4400, 80, 30), ('Pack', 4400, 4385, 10, 5)]  # in, out good first pass, reworked, scrapped
FPY = [o / i for _, i, o, rw, sc in STEPS]; RTY = float(np.prod(FPY))
FINAL = 4385 / 5000; RW_COST = 85.0; SC_COST = 640.0
HID = sum(rw * RW_COST for _, i, o, rw, sc in STEPS); SCR = sum(sc * SC_COST for _, i, o, rw, sc in STEPS)
DPU = -math.log(RTY); NORM_Y = RTY ** (1 / 5)
assert abs(RTY - 0.877) < 0.01
F_FP = bars_svg('First-pass yield by step, percent', [s[0] for s in STEPS], [round(100 * f, 1) for f in FPY], 'First-pass yield for five steps: slit %.1f, coat %.1f, cure %.1f, inspect %.1f and pack %.1f percent. Coating is the lowest.' % tuple(100 * f for f in FPY), 'Percent')
L5A = (h('A case from the line: the yield nobody reports') + p('One batch of 5,000 coils-equivalent through five steps (%s). A unit counts as first-pass good only if it needs no rework and is not scrapped.' % SIM)
    + tbl('Step results', ['Step', 'In', 'Good first time', 'Reworked', 'Scrapped', 'First-pass yield'], [(n, '{:,}'.format(i), '{:,}'.format(o), rw, sc, '%.1f%%' % (100 * o / i)) for n, i, o, rw, sc in STEPS]) + F_FP
    + p('<b>Rolled throughput yield</b> is the product of the step yields: %s = <b>%.1f percent</b>. Reported final yield counts rework as good, so it shows %.1f percent (4,385 of 5,000 shipped) and hides the loss. The difference is the <b>hidden factory</b>: units that were made twice.' % (' &times; '.join('%.3f' % f for f in FPY), 100 * RTY, 100 * FINAL))
    + p('Cost of the hidden factory: rework %s (at $%d a unit) plus scrap %s (at $%d) = <b>%s</b> on this batch. <b>Defects per unit</b> DPU = &minus;ln(RTY) = %.3f, the average number of defects each unit would have if defects were Poisson. The <b>normalised yield</b> per step is the fifth root of RTY: %.3f.' % (money(HID), RW_COST, money(SCR), SC_COST, money(HID + SCR), DPU, NORM_Y))
    + p('Look for improvement where the lowest FPY and the highest cost meet: coating, with %d reworked and %d scrapped. Check also that the process-flow data match a process map and that each step\u2019s definition of "good" is the same.' % (STEPS[1][3], STEPS[1][4]))
    + PRAC('Use RTY, not the reported yield, in the ' + DIFT + ' to rank lines; the difference between the two is the headroom.'))
GUIDED_VA = guided(('Step 1. Count in, good first time, reworked and scrapped at every step.|', ['Agree one definition of first-pass good.']), ('Step 2. Compute FPY per step and multiply for RTY.|', ['Product, not average.']), ('Step 3. Cost the hidden factory.|', ['Rework units times rework cost plus scrap times scrap cost.']), ('Step 4. Rank steps by cost and by yield.|', ['Start where both are worst.']))
INDEP_VA = indep('A clinic lab has three steps with first-pass yields of 98%%, 95%% and 99%%. What is RTY? If 1,000 specimens enter, how many need rework or are lost?', '<p>RTY = 0.98 &times; 0.95 &times; 0.99 = <b>%.4f</b>, or %.1f%%. So %d of 1,000 are good the first time and about <b>%d</b> need rework or are lost.</p>' % (0.98 * 0.95 * 0.99, 100 * 0.98 * 0.95 * 0.99, round(1000 * 0.98 * 0.95 * 0.99), 1000 - round(1000 * 0.98 * 0.95 * 0.99)))
LESSON_VA = up('process-flow-and-yield', L5A, guided=GUIDED_VA, independent=INDEP_VA, downloads=DL('measure', 'step yields, RTY, DPU and the cost of the hidden factory.'))

# ================= V.B data collection and sampling
Z = 1.96; P0 = 0.10; E0 = 0.03; N_POP = 1200
N_INF = math.ceil(Z ** 2 * P0 * (1 - P0) / E0 ** 2); N_FPC = math.ceil(N_INF / (1 + (N_INF - 1) / N_POP))
STR = [('Standard', 700, 0.04), ('Heavy gauge', 350, 0.09), ('Specialty', 150, 0.20)]; NS = 120; TOTP = sum(n for _, n, _ in STR)
PROP = [round(NS * n / TOTP) for _, n, _ in STR]; DEN = sum(n * math.sqrt(p * (1 - p)) for _, n, p in STR); NEY = [round(NS * n * math.sqrt(p * (1 - p)) / DEN) for _, n, p in STR]
SIGMA = 2.4; MARG = 0.5; N_MEAN = math.ceil((Z * SIGMA / MARG) ** 2)
assert N_FPC < N_INF
F_SS = bars_svg('Sample size by approach', ['Infinite pop.', 'Finite (N = 1,200)'], [N_INF, N_FPC], 'Sample size for a proportion near 10 percent within 3 points: %d if the population is treated as unlimited and %d once the finite population of %s coils is allowed for.' % (N_INF, N_FPC, '{:,}'.format(N_POP)), 'Sample size')
L5B = (h('A case from the dock audit: how many coils, drawn how?') + p('Question: what share of incoming coils have edge damage? Suspected near %d percent, wanted within &plusmn;%d points at 95 percent confidence, in a month of %s coils.' % (100 * P0, 100 * E0, '{:,}'.format(N_POP)))
    + p('Unlimited-population sample size n = z\u00b2 p(1 &minus; p) / E\u00b2 = %d. With a small population correct it: n<sub>adj</sub> = n / (1 + (n &minus; 1) / N) = <b>%d</b>.' % (N_INF, N_FPC)) + F_SS
    + p('For a mean, the sample size is n = (z&sigma; / E)\u00b2. A standard deviation of %g with a margin of %g needs <b>%d</b>.' % (SIGMA, MARG, N_MEAN))
    + h('Stratified sampling') + p('Damage rates differ by product (%s). A simple random sample of %d could under-represent the small, high-risk product. Allocate by stratum:' % (SIM, NS))
    + tbl('Allocation of %d samples' % NS, ['Stratum', 'Coils', 'Assumed damage rate', 'Proportional allocation', 'Neyman allocation'], [(n, c, '%.0f%%' % (100 * p), PROP[i], NEY[i]) for i, (n, c, p) in enumerate(STR)])
    + p('<b>Proportional</b> allocation follows size. <b>Neyman</b> allocation also follows variability, so it puts more samples into specialty coils where the rate is uncertain. Total %d either way.' % NS)
    + tbl('Scales and what you may do', ['Scale', 'Example', 'Meaningful summaries'], [('Nominal', 'Product code, supplier', 'Counts, mode'), ('Ordinal', 'Satisfaction 1 to 5', 'Median, ranks, percentiles'), ('Interval', 'Temperature in degrees C', 'Mean, standard deviation, differences'), ('Ratio', 'Weight, time, count of defects', 'All of the above, and ratios')])
    + p('Write a <b>data collection plan</b>: the question, the measure and its operational definition, the sampling scheme, who collects, when, and how the data are checked before use. Beware of bias: sampling the easy coils, measuring only after a complaint, and recording more carefully on day shift.')
    + PRAC('Quote the sample size and the allocation in each ' + GFW + ' baseline; a baseline without them cannot be challenged or repeated.'))
GUIDED_VB = guided(('Step 1. State the question and the precision wanted.|', ['"Within 3 points at 95 percent."']), ('Step 2. Compute n and correct for a finite population.|', ['Divide by 1 + (n minus 1) / N.']), ('Step 3. Choose the scheme: simple, stratified, systematic.|', ['Stratify when groups differ.']), ('Step 4. Write the operational definition and the plan.|', ['A different person must get the same count.']))
INDEP_VB = indep('A warehouse has 400 pallets and wants the share with label errors, near 15%%, within 5 points at 95%%. Find n with the finite population correction.', '<p>n = 1.96\u00b2 &times; 0.15 &times; 0.85 / 0.05\u00b2 = %.1f, round to %d. Corrected: %d / (1 + %d / 400) = <b>%d</b> pallets.</p>' % (1.96 ** 2 * 0.15 * 0.85 / 0.0025, math.ceil(1.96 ** 2 * 0.15 * 0.85 / 0.0025), math.ceil(1.96 ** 2 * 0.15 * 0.85 / 0.0025), math.ceil(1.96 ** 2 * 0.15 * 0.85 / 0.0025) - 1, math.ceil(math.ceil(1.96 ** 2 * 0.15 * 0.85 / 0.0025) / (1 + (math.ceil(1.96 ** 2 * 0.15 * 0.85 / 0.0025) - 1) / 400))))
LESSON_VB = up('data-collection-and-sampling', L5B, guided=GUIDED_VB, independent=INDEP_VB, downloads=DL('measure', 'sample size with the finite correction and stratified allocation.'))

# ================= V.C measurement system analysis: crossed ANOVA gage R&R, bias and linearity, kappa
rng = np.random.default_rng(703)
A_, B_, N2 = 10, 3, 3
PARTS = rng.normal(100.0, 1.5, A_); OPB = [0.0, 0.18, -0.12]
Y = np.zeros((A_, B_, N2))
for i in range(A_):
    for j in range(B_):
        for r in range(N2): Y[i, j, r] = round(float(PARTS[i] + OPB[j] + (0.07 * (i - 4.5) / 4.5 if j == 1 else 0) + rng.normal(0, 0.16)), 2)
def grr(Y):
    a, b, n = Y.shape; g = Y.mean(); pm = Y.mean(axis=(1, 2)); om = Y.mean(axis=(0, 2)); cm = Y.mean(axis=2)
    ssp = b * n * ((pm - g) ** 2).sum(); sso = a * n * ((om - g) ** 2).sum(); ssi = n * ((cm - pm[:, None] - om[None, :] + g) ** 2).sum(); sse = ((Y - cm[:, :, None]) ** 2).sum()
    msp, mso, msi, mse = ssp / (a - 1), sso / (b - 1), ssi / ((a - 1) * (b - 1)), sse / (a * b * (n - 1))
    pint = float(ss.f.sf(msi / mse, (a - 1) * (b - 1), a * b * (n - 1)))
    rep = mse; inter = max(0.0, (msi - mse) / n); oper = max(0.0, (mso - msi) / (a * n)); part = max(0.0, (msp - msi) / (b * n))
    gr = rep + inter + oper; tot = gr + part
    return dict(rep=rep, inter=inter, oper=oper, part=part, grr=gr, tot=tot, pint=pint, msp=msp, mso=mso, msi=msi, mse=mse, pct_sv=100 * (gr / tot) ** .5, pct_c=100 * gr / tot, ndc=int(1.41 * (part / gr) ** .5))
R = grr(Y); TOL = 6.0; PCT_TOL = 100 * 6 * R['grr'] ** .5 / TOL
REFS = [96.0, 98.0, 100.0, 102.0, 104.0]; BIAS = [-0.05, 0.02, 0.10, 0.22, 0.38]
LIN = ss.linregress(REFS, BIAS)
AG = [('Appraiser 1 vs standard', 46, 50), ('Appraiser 2 vs standard', 42, 50)]
def kappa(pa, pe): return (pa - pe) / (1 - pe)
KAP = [kappa(ag / 50, 0.5 * 0.5 + 0.5 * 0.5) for _, ag, _ in AG]
assert R['pct_sv'] < 30 and R['ndc'] >= 5, R
F_GR = bars_svg('Sources of variation, percent of study variation', ['Gage R&R', 'Repeatability', 'Reproducibility', 'Part to part'], [round(R['pct_sv'], 1), round(100 * (R['rep'] / R['tot']) ** .5, 1), round(100 * ((R['oper'] + R['inter']) / R['tot']) ** .5, 1), round(100 * (R['part'] / R['tot']) ** .5, 1)], 'Percent of study variation from 90 readings (10 parts, 3 operators, 3 repeats): gage R&R %.1f, repeatability %.1f, reproducibility %.1f and part to part %.1f.' % (R['pct_sv'], 100 * (R['rep'] / R['tot']) ** .5, 100 * ((R['oper'] + R['inter']) / R['tot']) ** .5, 100 * (R['part'] / R['tot']) ** .5), 'Percent')
L5C = (h('A case from the QA lab: can this gauge tell the parts apart?') + p('Ten parts, three operators, three repeats each, in random order (%s).' % SIM)
    + tbl('ANOVA-based gage R&R', ['Source', 'Variance component', 'Std dev', '% of study variation'], [('Repeatability', '%.4f' % R['rep'], '%.3f' % R['rep'] ** .5, '%.1f' % (100 * (R['rep'] / R['tot']) ** .5)), ('Operator', '%.4f' % R['oper'], '%.3f' % R['oper'] ** .5, '%.1f' % (100 * (R['oper'] / R['tot']) ** .5)), ('Operator by part interaction', '%.4f' % R['inter'], '%.3f' % R['inter'] ** .5, '%.1f' % (100 * (R['inter'] / R['tot']) ** .5)), ('Total gage R&R', '%.4f' % R['grr'], '%.3f' % R['grr'] ** .5, '%.1f' % R['pct_sv']), ('Part to part', '%.4f' % R['part'], '%.3f' % R['part'] ** .5, '%.1f' % (100 * (R['part'] / R['tot']) ** .5)), ('Total', '%.4f' % R['tot'], '%.3f' % R['tot'] ** .5, '100')]) + F_GR
    + p('Gage R&R is <b>%.1f percent</b> of study variation, %.1f percent of a tolerance of %g (6 sigma of the gage over the tolerance) and the gauge separates <b>%d</b> distinct categories. The operator-by-part interaction has p = %.3f: %s.' % (R['pct_sv'], PCT_TOL, TOL, R['ndc'], R['pint'], 'significant, so some operators read some parts differently' if R['pint'] < 0.05 else 'not significant'))
    + p('<b>Bias and linearity.</b> Measure reference standards across the range. The bias at five references is %s. Regressing bias on the reference gives a slope of %.4f per unit (p = %.4f): the gauge reads progressively higher at the top of the range. Linearity error over the range = |slope| &times; range = %.2f.' % (', '.join('%+.2f' % b for b in BIAS), LIN.slope, LIN.pvalue, abs(LIN.slope) * (REFS[-1] - REFS[0])))
    + p('<b>Attribute gauges.</b> For pass or fail checks compare each appraiser with a known standard on 50 parts. Appraiser 1 agrees on %d of 50, kappa = (%.2f &minus; 0.50) / (1 &minus; 0.50) = <b>%.2f</b>; appraiser 2 agrees on %d, kappa = <b>%.2f</b>. Above 0.9 is excellent, 0.7 to 0.9 acceptable, below 0.7 needs work.' % (AG[0][1], AG[0][1] / 50, KAP[0], AG[1][1], KAP[1]))
    + PRAC('Run this study before any capability or baseline number reaches a ' + GFW + ' gate pack; state the gauge study date next to the number.'))
GUIDED_VC = guided(('Step 1. Pick parts that span the process range.|', ['At least 10; include some near the limits.']), ('Step 2. Randomise and blind the order.|', ['Operators should not know the part numbers.']), ('Step 3. Fit the two-way ANOVA with interaction and split the variance.|', ['Repeatability is the error mean square.']), ('Step 4. Check bias, linearity and stability separately.|', ['Reference standards across the range, then over time.']))
INDEP_VC = indep('A gage study gives repeatability variance 0.010, operator 0.004, interaction 0.001 and part-to-part 0.40. Find gage R&R %%SV and ndc.', '<p>Gage variance = 0.015; total 0.415. %%SV = sqrt(0.015/0.415) = <b>%.1f%%</b>. ndc = 1.41 &times; sqrt(0.40/0.015) = <b>%d</b>. Acceptable on both.</p>' % (100 * math.sqrt(0.015 / 0.415), int(1.41 * math.sqrt(0.40 / 0.015))))
LESSON_VC = up('measurement-system-analysis', L5C, guided=GUIDED_VC, independent=INDEP_VC, downloads=DL('measure', 'the 90 readings with the ANOVA, bias and linearity, and kappa.'))

# ================= V.D basic statistics: intervals, normality, transformation
rng = np.random.default_rng(705)
RT = np.round(rng.lognormal(math.log(18), 0.45, 60), 1)
LN = np.log(RT); AD_RAW = ss.anderson(RT).statistic if False else float(ss.anderson(RT).statistic); AD_LOG = float(ss.anderson(LN).statistic)
SW_RAW = ss.shapiro(RT); SW_LOG = ss.shapiro(LN)
M_, S_ = float(RT.mean()), float(RT.std(ddof=1)); N_ = len(RT); T_ = ss.t.ppf(0.975, N_ - 1)
CI_M = (M_ - T_ * S_ / N_ ** .5, M_ + T_ * S_ / N_ ** .5)
CI_S = (S_ * math.sqrt((N_ - 1) / ss.chi2.ppf(0.975, N_ - 1)), S_ * math.sqrt((N_ - 1) / ss.chi2.ppf(0.025, N_ - 1)))
GMEAN = float(np.exp(LN.mean())); X_, NP = 14, 80; PH = X_ / NP; CI_P = (PH - 1.96 * math.sqrt(PH * (1 - PH) / NP), PH + 1.96 * math.sqrt(PH * (1 - PH) / NP))
assert SW_RAW.pvalue < 0.05 and SW_LOG.pvalue > 0.05
E_ = [0, 10, 20, 30, 40, 50, 60, 70, 80]; F_RT = figs.histogram('Repair times, 60 jobs, minutes', E_, [int(sum(1 for x in RT if E_[i] <= x < E_[i] + 10)) for i in range(8)], 'Sixty repair times in minutes. Most fall between 10 and 30; a long tail runs past 60. Mean %.1f, median %.1f, standard deviation %.1f.' % (M_, float(np.median(RT)), S_), xlabel='Minutes')
L5D = (h('A case from the maintenance log: describe it, bound it, then test the shape') + F_RT
    + tbl('Summary and intervals (%s)' % SIM, ['Quantity', 'Value'], [('Mean', '%.1f minutes' % M_), ('Median', '%.1f minutes' % float(np.median(RT))), ('Standard deviation', '%.1f minutes' % S_), ('95% interval for the mean', '%.1f to %.1f' % CI_M), ('95% interval for the standard deviation', '%.1f to %.1f' % CI_S), ('Geometric mean (back-transformed log mean)', '%.1f minutes' % GMEAN)])
    + p('The interval for the mean uses t: mean &plusmn; t s / sqrt(n). The interval for the standard deviation uses chi-square: s sqrt((n&minus;1) / \u03c7\u00b2), with the larger \u03c7\u00b2 giving the lower bound. For a proportion, %d of %d jobs overran, so p = %.3f with an approximate interval of %.3f to %.3f.' % (X_, NP, PH, CI_P[0], CI_P[1]))
    + p('<b>Is it normal?</b> The histogram is skewed to the right. A Shapiro-Wilk test on the raw times gives p %s (reject normality); on the natural logs p = %.3f (no evidence against). Anderson-Darling statistics are %.2f raw and %.2f after the log. Repair times are lognormal, so analyse the logs, or use methods that do not assume normality.' % ('< 0.001' if SW_RAW.pvalue < 0.001 else '= %.4f' % SW_RAW.pvalue, SW_LOG.pvalue, AD_RAW, AD_LOG))
    + p('<b>Central limit theorem</b> still helps with the <i>mean</i> of 60 jobs, but not with a capability index on single repair times or a prediction for the next job. State the conclusion with its validity: "the geometric mean repair time is %.1f minutes (back-transformed from the log scale)", not just "the mean is %.1f".' % (GMEAN, M_))
    + PRAC('When a ' + OEE + ' review quotes a mean time to repair, ask for the median and a percentile; a skewed distribution makes the mean a poor planning number.'))
GUIDED_VD = guided(('Step 1. Plot the data before computing anything.|', ['Histogram and box plot.']), ('Step 2. Compute the summary and the intervals.|', ['t for the mean, chi-square for the standard deviation.']), ('Step 3. Test normality and look at the plot, not just the p-value.|', ['Probability plot straight? Tail points off?']), ('Step 4. Transform or choose a method that fits the shape.|', ['Log for right skew and positive data; state the back-transform.']))
INDEP_VD = indep('A bakery records 25 loaf weights: mean 502 g, sd 4 g. Find the 95%% interval for the mean (t = 2.064).', '<p>Margin = 2.064 &times; 4 / sqrt(25) = 1.65 g. Interval = <b>%.1f to %.1f g</b>. It describes the mean, not individual loaves; most loaves will fall roughly within 502 &plusmn; 8 g.</p>' % (502 - 2.064 * 4 / 5, 502 + 2.064 * 4 / 5))
LESSON_VD = up('basic-statistics', L5D, guided=GUIDED_VD, independent=INDEP_VD, downloads=DL('measure', 'the 60 repair times with intervals, a normality check on raw and log data.'))

# ================= V.E probability: Bayes, binomial, Poisson, exponential
SENS, SPEC, PREV = 0.92, 0.95, 0.04
PPV = SENS * PREV / (SENS * PREV + (1 - SPEC) * (1 - PREV)); NPV_ = SPEC * (1 - PREV) / (SPEC * (1 - PREV) + (1 - SENS) * PREV)
NN = 1000; TP = SENS * PREV * NN; FP = (1 - SPEC) * (1 - PREV) * NN; FN = (1 - SENS) * PREV * NN; TN = SPEC * (1 - PREV) * NN
BIN = ss.binom.sf(2, 40, 0.04); POI = ss.poisson.sf(3, 1.8); MTBF = 400.0; REL = math.exp(-100 / MTBF); R2 = REL ** 2
Z6 = ss.norm.cdf((10.2 - 10.0) / 0.1) - ss.norm.cdf((9.8 - 10.0) / 0.1)
assert PPV < 0.5
F_BY = bars_svg('Of 1,000 coils: what the camera flags', ['True defects caught', 'False alarms', 'Defects missed'], [round(TP, 1), round(FP, 1), round(FN, 1)], 'Of 1,000 coils with %d percent defective, a camera with %.0f percent sensitivity and %.0f percent specificity flags %.1f true defects and %.1f good coils, and misses %.1f defects.' % (100 * PREV, 100 * SENS, 100 * SPEC, TP, FP, FN), 'Coils')
L5E = (h('A case from the inspection camera: a flag is not a defect') + p('A vision system flags defects with sensitivity %.0f percent (P(flag | defect)) and specificity %.0f percent (P(no flag | good)). Four percent of coils are defective (%s).' % (100 * SENS, 100 * SPEC, SIM)) + F_BY
    + p('<b>Bayes:</b> P(defect | flag) = P(flag | defect) P(defect) / P(flag) = %.2f &times; %.2f / (%.2f &times; %.2f + %.2f &times; %.2f) = <b>%.1f percent</b>. Most flags are false alarms because defects are rare: %.1f false alarms for every %.1f true catches. P(good | no flag) = %.1f percent.' % (SENS, PREV, SENS, PREV, 1 - SPEC, 1 - PREV, 100 * PPV, FP, TP, 100 * NPV_))
    + tbl('The standard calculations', ['Situation', 'Model', 'Result'], [('3 or more defective in 40 items, p = 4%', 'Binomial(40, 0.04)', '%.3f' % BIN), ('4 or more defects on a part averaging 1.8', 'Poisson(1.8)', '%.3f' % POI), ('A part with mean life %g hours survives 100 hours' % MTBF, 'Exponential: e^(&minus;t/MTBF)', '%.3f' % REL), ('Two such parts in series both survive', 'Product of independent reliabilities', '%.3f' % R2), ('Fill 10.0 g, sd 0.1, limits 9.8 to 10.2: share in limits', 'Normal', '%.4f' % Z6)])
    + p('Series systems multiply reliabilities, so many reliable parts can make an unreliable machine. <b>Conditional probability</b> (P(A | B)), <b>independence</b> (P(A and B) = P(A) P(B)), and <b>mutually exclusive</b> events (P(A or B) = P(A) + P(B)) are the building blocks; most errors come from treating dependent events as independent, as when one bad coil causes several bad splices.')
    + PRAC('A detection system in a ' + PROFIT + ' case should show both the catch rate and the false-alarm cost; at 4 percent prevalence, precision of %.0f percent changes the labour estimate.' % (100 * PPV)))
GUIDED_VE = guided(('Step 1. Write the events and what is known about each.|', ['Prevalence, sensitivity, specificity.']), ('Step 2. Build the table for 1,000 items.|', ['True flags, false flags, misses, true passes.']), ('Step 3. Read off the conditional probability you need.|', ['Flags that are real: TP / (TP + FP).']), ('Step 4. Check independence before you multiply.|', ['A shared cause makes events dependent.']))
INDEP_VE = indep('A lab test has sensitivity 90%%, specificity 98%%, prevalence 1%%. Of 10,000 people, how many positives are real?', '<p>True positives = 0.90 &times; 100 = 90. False positives = 0.02 &times; 9,900 = 198. Real share of positives = 90 / (90 + 198) = <b>%.1f%%</b>. A positive result needs confirming.</p>' % (100 * 90 / 288))
LESSON_VE = up('probability-and-distributions', L5E, guided=GUIDED_VE, independent=INDEP_VE, downloads=DL('measure', 'the Bayes table and the binomial, Poisson, exponential and normal calculations.'))

# ================= V.F capability: normal, non-normal, attribute, confidence intervals
rng = np.random.default_rng(707)
SUBG = np.array([np.round(rng.normal(25.0 + (0.5 if k >= 14 else 0.0), 0.45, 5), 2) for k in range(20)])
GMn = float(SUBG.mean()); RB = float((SUBG.max(axis=1) - SUBG.min(axis=1)).mean()); SDW = RB / 2.326; SDO = float(SUBG.std(ddof=1)); LSLc, USLc = 23.5, 26.5; TGT = 25.0
CP = (USLc - LSLc) / (6 * SDW); CPK = min(USLc - GMn, GMn - LSLc) / (3 * SDW); PP = (USLc - LSLc) / (6 * SDO); PPK = min(USLc - GMn, GMn - LSLc) / (3 * SDO)
CPM = (USLc - LSLc) / (6 * math.sqrt(SDO ** 2 + (GMn - TGT) ** 2)); NSAMP = SUBG.size
CPK_SE = CPK * math.sqrt(1 / (9 * NSAMP * CPK ** 2) + 1 / (2 * (NSAMP - 1))); CPK_CI = (CPK - 1.96 * CPK_SE, CPK + 1.96 * CPK_SE)
LNX = rng.lognormal(math.log(6.0), 0.35, 100); PCTS = np.percentile(LNX, [0.135, 50, 99.865]); USLN = 14.0
CPK_NN = (USLN - PCTS[1]) / (PCTS[2] - PCTS[1]); CPK_NAIVE = (USLN - LNX.mean()) / (3 * LNX.std(ddof=1))
DEF, UNITS, OPP = 52, 8000, 5; DPMO = DEF / (UNITS * OPP) * 1e6; SIG = float(ss.norm.isf(DPMO / 1e6) + 1.5)
assert PP < CP
F_CP = figs.histogram('All 100 values, mm', [23.5 + 0.3 * i for i in range(11)], [int(sum(1 for x in SUBG.ravel() if 23.5 + 0.3 * i <= x < 23.8 + 0.3 * i)) for i in range(10)], 'One hundred measurements against limits of 23.5 and 26.5 mm. The centre sits near %.2f mm. The within-subgroup index Cpk is %.2f; the overall index Ppk is %.2f.' % (GMn, CPK, PPK), xlabel='mm', lsl=23.5, usl=26.5, normal=(float(SUBG.mean()), float(SUBG.std(ddof=1))))
L5F = (h('A case from the cut-off station: five indices, five questions') + F_CP
    + tbl('Capability indices (%s)' % SIM, ['Index', 'Spread used', 'Value', 'Question it answers'], [('Cp', 'Within subgroups', '%.2f' % CP, 'Could it fit if centred?'), ('Cpk', 'Within subgroups', '%.2f' % CPK, 'Does it fit, given where the mean sits?'), ('Pp', 'Overall', '%.2f' % PP, 'Overall spread against the tolerance'), ('Ppk', 'Overall', '%.2f' % PPK, 'What the customer actually got'), ('Cpm', 'Overall plus distance from target', '%.2f' % CPM, 'How close to the target, not just inside the limits')])
    + p('Within-subgroup sigma = R-bar / 2.326 = %.3f; overall sigma = %.3f. The gap between Cpk and Ppk (%.2f against %.2f) shows the step in the mean after subgroup 14. <b>Cpm</b> penalises the offset from the target of %.1f; a process centred on target has Cpm equal to Cp.' % (SDW, SDO, CPK, PPK, TGT))
    + p('<b>Uncertainty.</b> With only %d values, Cpk of %.2f has an approximate 95 percent interval of %.2f to %.2f. A claim of "Cpk above 1.33" needs the lower bound, not the point estimate.' % (NSAMP, CPK, CPK_CI[0], CPK_CI[1]))
    + p('<b>Non-normal data.</b> A positive, right-skewed measurement (100 values, upper limit %g) gives a naive Cpk of %.2f from the mean and standard deviation, but the percentile method (distance from the median to the upper limit over the 99.865th percentile minus the median) gives <b>%.2f</b>. The naive index is too optimistic because the right tail is longer than a normal curve allows.' % (USLN, CPK_NAIVE, CPK_NN))
    + p('<b>Attribute data.</b> %d defects in %s units with %d opportunities each: DPMO = %.0f, sigma level %.2f with the 1.5 shift. Always say which convention you used.' % (DEF, '{:,}'.format(UNITS), OPP, DPMO, SIG))
    + PRAC('A ' + GFW + ' gate should read the short-term (Cpk) and long-term (Ppk) index side by side, with the interval and the gauge study date.'))
GUIDED_VF = guided(('Step 1. Confirm stability with a control chart first.|', ['Capability on an unstable process is a description of the past.']), ('Step 2. Compute within and overall sigma.|', ['R-bar over d2 and the standard deviation of all values.']), ('Step 3. Compute the five indices and an interval.|', ['Use the lower bound for a claim.']), ('Step 4. For skewed data use a fitted distribution or percentiles.|', ['Check the fit; do not force normality.']))
INDEP_VF = indep('A bore has limits 50.00 to 50.30 mm, mean 50.12, within sigma 0.03, overall sigma 0.045. Find Cp, Cpk, Pp and Ppk.', '<p>Cp = 0.30 / (6 &times; 0.03) = <b>%.2f</b>. Cpk = min(0.18, 0.12) / (3 &times; 0.03) = <b>%.2f</b>. Pp = 0.30 / (6 &times; 0.045) = <b>%.2f</b>. Ppk = 0.12 / (3 &times; 0.045) = <b>%.2f</b>. The mean is off centre and the overall spread is wider than the within spread: fix centring and the between-subgroup drift.</p>' % (0.30 / 0.18, 0.12 / 0.09, 0.30 / 0.27, 0.12 / 0.135))
LESSON_VF = up('process-capability-and-performance', L5F, guided=GUIDED_VF, independent=INDEP_VF, downloads=DL('measure', 'the 20 subgroups with the five indices, the interval and the percentile method.'))
LESSONS = [LESSON_VA, LESSON_VB, LESSON_VC, LESSON_VD, LESSON_VE, LESSON_VF]
