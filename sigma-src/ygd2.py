"""Green Belt deep lessons, batch G2 (Measure): probability and CLT (III.B), distributions (III.C), collecting and summarising data (III.D), gage R&R (III.E), capability (III.F).
Original wording, invented Prairie Works data. Every number in the text is computed here."""
import statistics as st
import numpy as np
from scipy import stats as ss
import green_course as G
from yc_base import *
import figs
from ydeep5 import PRAC, guided, indep
from ydeep7 import bars_svg
from ygd1 import up, DIFT, PROFIT, GFW, OEE
LINK = '/six-sigma-sensei/green-belt/downloads/measure/green-measure-workbook.xlsx'
def DL(what): return '<div class="ss-callout"><h3>Download for this lesson</h3><p><a href="%s" download>Excel workbook</a>: %s</p></div>' % (LINK, what)
def bars(title, cats, vals, caption, ylabel): return bars_svg(title, cats, vals, caption, ylabel)

# ======================================================= III.B probability and the central limit theorem
P_DEF = 0.04
P_ATLEAST1 = 1 - (1 - P_DEF) ** 10
P_ALL_OK_3 = (1 - P_DEF) ** 3
rng = np.random.default_rng(101)
POP = rng.lognormal(np.log(1.6), 0.7, 20000)
MU, SIG = float(POP.mean()), float(POP.std())
def means(n, k=2000): return np.array([rng.choice(POP, n).mean() for _ in range(k)])
M1, M5, M30 = means(1), means(5), means(30)
SK = [float(ss.skew(m)) for m in (M1, M5, M30)]; SDM = [float(m.std()) for m in (M1, M5, M30)]
assert SK[2] < SK[0] and abs(SDM[2] - SIG / 30 ** .5) < 0.03
E_ = [round(0.8 + 0.1 * i, 1) for i in range(13)]
F_CLT = figs.histogram('Means of 30 repair times, 2,000 samples', E_, [int(sum(1 for x in M30 if E_[i] <= x < E_[i] + 0.1)) for i in range(12)], 'Two thousand averages of 30 repair times drawn from the skewed repair-time population. The averages form a symmetric bell around %.2f hours, even though the individual repair times are strongly skewed. The spread of the averages is %.2f hours, close to the theory value %.2f.' % (MU, SDM[2], SIG / 30 ** .5), xlabel='Hours')
L3B = (h('A case from the mill: probability in two places') + p('<b>Probability of defects.</b> A coil splice is defective 4 percent of the time. If ten splices go through in a week, the chance that <b>at least one</b> is defective is 1 &minus; 0.96<sup>10</sup> = <b>%.1f percent</b>. The chance that all three splices in one shift are good is 0.96<sup>3</sup> = %.1f percent. Rare events that look safe one at a time are not safe in bulk.' % (100 * P_ATLEAST1, 100 * P_ALL_OK_3))
    + p('<b>Rules used:</b> the probability that independent events all happen is the product of their probabilities; the probability that at least one happens is one minus the probability that none do; for mutually exclusive events, add. Conditional probability: P(A given B) = P(A and B) / P(B). A weld sensor trip given that a coil splice just occurred is not the same as a trip in general.')
    + h('The central limit theorem in one picture') + p('Repair times at the mill are skewed: many short, a few long (population mean %.2f h, standard deviation %.2f h). Take samples and average them, and something useful happens.' % (MU, SIG))
    + tbl('Sampling distribution of the mean (%s)' % SIM, ['Sample size', 'Skewness of the averages', 'Standard deviation of the averages', 'Theory: sigma / square root of n'], [(n, '%.2f' % sk, '%.3f' % sd, '%.3f' % (SIG / n ** .5)) for n, sk, sd in zip((1, 5, 30), SK, SDM)])
    + F_CLT
    + p('Skewness falls toward zero as the sample size rises, and the spread of the averages shrinks as sigma over the square root of n. That is why control charts on averages work even for skewed raw data, and why tests on means are robust with samples of 30 or so. It does <b>not</b> rescue small samples from heavily skewed data, nor does it help for a test of a spread or a single value.')
    + PRAC('The ' + DIFT + ' uses frequency and duration separately because durations are skewed; averaging weekly durations is where the CLT helps.'))
GUIDED_B = guided(('Step 1. Define the events and check independence.|', ['Is one splice failing related to the next one failing? If a bad coil produces several bad splices, they are not independent.']), ('Step 2. Use complements for "at least one".|', ['P(at least one) = 1 minus P(none).']), ('Step 3. Take samples and plot the averages.|', ['Start with n = 5, then n = 30. Watch the shape.']), ('Step 4. Compare the spread of averages with sigma over root n.|', ['If the two agree, the sampling distribution is behaving as theory says.']))
INDEP_B = indep('A pharmacy label printer jams on 2 percent of 8 labels in a batch (independent). What is the chance a batch of 8 prints with no jam, and with at least one?', '<p>No jam: 0.98<sup>8</sup> = %.3f, or %.1f%%. At least one: 1 &minus; %.3f = %.1f%%.</p>' % (0.98 ** 8, 100 * 0.98 ** 8, 0.98 ** 8, 100 * (1 - 0.98 ** 8)))
LESSON_B = up('probability-and-the-central-limit-theorem', L3B, guided=GUIDED_B, independent=INDEP_B, downloads=DL('probability calculations, and 2,000 sample means for sample sizes 1, 5 and 30.'))

# ======================================================= III.C choosing and using a distribution
N_, P_ = 50, 0.04
PB3 = float(1 - ss.binom.cdf(2, N_, P_)); PB0 = float(ss.binom.pmf(0, N_, P_))
LAM = 0.8; PP0 = float(ss.poisson.pmf(0, LAM)); PP3 = float(1 - ss.poisson.cdf(2, LAM))
MTBF = 40.0; PEXP60 = float(np.exp(-60 / MTBF))
LENM, LENS_, LS, US = 1000.3, 0.8, 998.0, 1002.0
PN = float(ss.norm.cdf((LS - LENM) / LENS_) + 1 - ss.norm.cdf((US - LENM) / LENS_))
BIN = [float(ss.binom.pmf(k, N_, P_)) for k in range(0, 8)]
F_BIN = bars('Binomial probabilities, n = 50, p = 0.04', [str(k) for k in range(8)], [round(100 * x, 1) for x in BIN], 'Probability, in percent, of finding 0 to 7 defective tubes in a sample of 50 when 4 percent are defective. Zero defectives has the highest probability at %.1f percent; the chance of three or more is %.1f percent.' % (100 * PB0, 100 * PB3), 'Percent')
L3C = (h('A case from the finishing line: pick the model that matches the question') + tbl('Which distribution for which question', ['Question about', 'Distribution', 'Why'], [('Count of defective items in a sample of fixed size', 'Binomial', 'Each item is pass or fail, independent, the same chance'), ('Count of defects per unit or per hour', 'Poisson', 'Events occur at an average rate, one at a time, independently'), ('A measurement such as length or weight', 'Normal', 'Many small independent influences add up'), ('Time between failures', 'Exponential', 'Constant chance of failing in any hour (no wear-out)'), ('Time to repair, strength, particle size', 'Lognormal or Weibull', 'Skewed and positive'), ('A value equally likely anywhere between limits', 'Uniform', 'Rounding or a random delay')])
    + p('<b>Binomial.</b> Sample 50 tubes at 4 percent defective. Probability of no defective tube: %.1f percent. Three or more: <b>%.1f percent</b>. A sampling plan that accepts the lot on two or fewer defectives passes it often even though 4 percent is poor.' % (100 * PB0, 100 * PB3))
    + F_BIN
    + p('<b>Poisson.</b> If a coated part averages %.1f defects, the chance of a clean part is e<sup>&minus;%.1f</sup> = %.1f percent and the chance of three or more defects is %.1f percent. Defects cluster on a few unlucky parts.' % (LAM, LAM, 100 * PP0, 100 * PP3))
    + p('<b>Exponential.</b> The seam sensor fails on average every %d hours of running. The probability it runs 60 hours without failing is e<sup>&minus;60/%d</sup> = <b>%.1f percent</b>. A scheduled replacement at 60 hours only pays if failures are more likely as the sensor ages, which an exponential model says they are not.' % (MTBF, MTBF, 100 * PEXP60))
    + p('<b>Normal.</b> Tube length with mean %.1f and standard deviation %.1f against limits of 998 and 1002: %.2f percent out of limits.' % (LENM, LENS_, 100 * PN))
    + p('Check the choice, do not assume it: a histogram, a probability plot, or a goodness-of-fit test. And check the data was generated by one process: a mixture of two products fits no single distribution well.')
    + PRAC('Time between failures and repair time feed the availability piece of the ' + OEE + '. Choosing the wrong model gives the wrong number of spare parts to hold.'))
GUIDED_C = guided(('Step 1. Say what is being modelled.|', ['A count of items, a count of events, a measurement, or a time?']), ('Step 2. Pick the family from the table.|', ['Note the assumptions it needs: independence, constant rate, symmetry.']), ('Step 3. Estimate its parameters from data.|', ['n and p for binomial, the mean rate for Poisson, mean and standard deviation for normal.']), ('Step 4. Check the fit and compute the probability.|', ['Histogram overlay or a probability plot, then the tail probability you need.']))
INDEP_C = indep('A hospital receives an average of 3 emergency admissions an hour. What is the probability of none in an hour, and of 6 or more?', '<p>Poisson with mean 3: P(0) = e<sup>&minus;3</sup> = %.3f (%.1f%%). P(6 or more) = 1 &minus; P(5 or fewer) = %.3f (%.1f%%). Staffing for the average hides the busy hours.</p>' % (ss.poisson.pmf(0, 3), 100 * ss.poisson.pmf(0, 3), 1 - ss.poisson.cdf(5, 3), 100 * (1 - ss.poisson.cdf(5, 3))))
LESSON_C = up('choosing-and-using-a-distribution', L3C, guided=GUIDED_C, independent=INDEP_C, downloads=DL('the binomial, Poisson, exponential and normal calculations with Excel functions.'))

# ======================================================= III.D collect and summarize: sample size and summary measures
Z95 = 1.96; SIG_W = 2.0; E_W = 0.5; N_MEAN = int(np.ceil((Z95 * SIG_W / E_W) ** 2))
P_EST = 0.05; E_P = 0.03; N_PROP = int(np.ceil(Z95 ** 2 * P_EST * (1 - P_EST) / E_P ** 2))
assert N_MEAN == 62 and N_PROP == 203
rng = np.random.default_rng(103)
WT = np.round(rng.normal(52, 2.0, 62), 1)
Q1, MED, Q3 = [float(np.percentile(WT, q)) for q in (25, 50, 75)]; IQR = Q3 - Q1
LOF, UPF = Q1 - 1.5 * IQR, Q3 + 1.5 * IQR; OUTL = [float(x) for x in WT if x < LOF or x > UPF]
E_ = [46 + 2 * i for i in range(9)]
F_WT = figs.histogram('Coil weights, 62 coils, tonnes', E_, [int(sum(1 for x in WT if E_[i] <= x < E_[i] + 2)) for i in range(8)], 'Sixty-two coil weights in tonnes. The mean is %.1f, the median %.1f, the standard deviation %.2f. Quartiles are %.1f and %.1f.' % (float(WT.mean()), MED, float(WT.std(ddof=1)), Q1, Q3), xlabel='Tonnes')
L3D = (h('A case from the receiving dock: how much data is enough?') + p('The question: what is the mean coil weight, to within 0.5 tonne, with 95 percent confidence? If the standard deviation is about %.1f tonnes, the sample size for a mean is n = (z &times; sigma / E)<sup>2</sup> = (%.2f &times; %.1f / %.1f)<sup>2</sup> = <b>%d coils</b>.' % (SIG_W, Z95, SIG_W, E_W, N_MEAN))
    + p('For a proportion, say the share of coils arriving with edge damage, believed to be near %d percent and wanted within &plusmn;%d points: n = z<sup>2</sup> p (1 &minus; p) / E<sup>2</sup> = <b>%d coils</b>. Rare events need big samples.' % (100 * P_EST, 100 * E_P, N_PROP))
    + F_WT
    + tbl('Summary of the 62 weights (%s)' % SIM, ['Measure', 'Value'], [('Mean', '%.2f' % float(WT.mean())), ('Median', '%.1f' % MED), ('Standard deviation', '%.2f' % float(WT.std(ddof=1))), ('First quartile (Q1)', '%.1f' % Q1), ('Third quartile (Q3)', '%.1f' % Q3), ('Interquartile range', '%.1f' % IQR), ('Lower fence, Q1 - 1.5 IQR', '%.1f' % LOF), ('Upper fence, Q3 + 1.5 IQR', '%.1f' % UPF), ('Values outside the fences', '%d' % len(OUTL) + (' (' + ', '.join('%.1f' % x for x in OUTL) + ')' if OUTL else ''))])
    + p('The <b>quartiles</b> split the sorted data into four equal-count groups and the <b>interquartile range</b> is a spread that outliers cannot distort. The fences (1.5 times the IQR beyond the quartiles) are a rule of thumb for flagging unusual values on a box plot, not a proof that a value is wrong.')
    + h('Plan before you collect') + tbl('A data collection plan', ['Question', 'Measure', 'Operational definition', 'Sample', 'Who and when'], [('What is the mean coil weight?', 'Weight', 'Weighbridge reading, net of the pallet, to 0.1 t', '%d coils, random across suppliers and weeks' % N_MEAN, 'Dock clerk, week of the audit'), ('What share arrive damaged?', 'Edge damage yes/no', 'Visible edge damage deeper than 1 mm', '%d coils' % N_PROP, 'Receiving inspector')])
    + PRAC('A baseline in a ' + PROFIT + ' case needs the sample size above, or the business case rests on a number that could be off by a third.'))
GUIDED_D = guided(('Step 1. Write the question and the precision you need.|', ['"Within 0.5 tonne at 95 percent" is a precision. "A good estimate" is not.']), ('Step 2. Estimate the spread from a pilot or from history.|', ['If you have no idea, take 15 values first.']), ('Step 3. Compute n and add a margin for bad records.|', ['If 10 percent of records will be unusable, divide by 0.9.']), ('Step 4. Summarise with centre, spread and shape.|', ['Mean or median, standard deviation or IQR, and a histogram or box plot.']))
INDEP_D = indep('A school wants the mean time pupils take to cross the playground, within 3 seconds at 95 percent confidence. A pilot gives a standard deviation of 12 seconds. What is the sample size?', '<p>n = (1.96 &times; 12 / 3)<sup>2</sup> = (7.84)<sup>2</sup> = %.1f, round up to <b>%d</b> pupils.</p>' % ((1.96 * 12 / 3) ** 2, int(np.ceil((1.96 * 12 / 3) ** 2))))
LESSON_D = up('collect-and-summarize-data', L3D, guided=GUIDED_D, independent=INDEP_D, downloads=DL('sample size calculators, the 62 weights with quartiles and fences.'))

# ======================================================= III.E gage R&R (crossed, ANOVA)
rng = np.random.default_rng(107)
A_, B_, N2 = 10, 3, 2
PART = rng.normal(1000.0, 0.9, A_); OPB = [0.0, 0.12, -0.10]
Y = np.zeros((A_, B_, N2))
for i in range(A_):
    for j in range(B_):
        for r in range(N2): Y[i, j, r] = round(float(PART[i] + OPB[j] + rng.normal(0, 0.14)), 2)
def grr(Y):
    a, b, n = Y.shape; g = Y.mean()
    pm = Y.mean(axis=(1, 2)); om = Y.mean(axis=(0, 2)); cm = Y.mean(axis=2)
    ssp = b * n * ((pm - g) ** 2).sum(); sso = a * n * ((om - g) ** 2).sum()
    ssi = n * ((cm - pm[:, None] - om[None, :] + g) ** 2).sum(); sse = ((Y - cm[:, :, None]) ** 2).sum()
    msp, mso, msi, mse = ssp / (a - 1), sso / (b - 1), ssi / ((a - 1) * (b - 1)), sse / (a * b * (n - 1))
    rep = mse; inter = max(0.0, (msi - mse) / n); oper = max(0.0, (mso - msi) / (a * n)); part = max(0.0, (msp - msi) / (b * n))
    gr = rep + inter + oper; tot = gr + part
    return dict(rep=rep, inter=inter, oper=oper, part=part, grr=gr, tot=tot, msp=msp, mso=mso, msi=msi, mse=mse, pct_contrib=100 * gr / tot, pct_sv=100 * (gr / tot) ** .5, ndc=int(1.41 * (part / gr) ** .5), sd_grr=gr ** .5, sd_part=part ** .5, sd_tot=tot ** .5)
R = grr(Y)
TOL_G = 4.0; PCT_TOL = 100 * 6 * R['sd_grr'] / TOL_G
assert R['pct_sv'] < 35
F_GRR = bars('Sources of variation, percent of study variation', ['Gage R&R', 'Repeatability', 'Reproducibility', 'Part to part'], [round(100 * (R['grr'] / R['tot']) ** .5, 1), round(100 * (R['rep'] / R['tot']) ** .5, 1), round(100 * ((R['oper'] + R['inter']) / R['tot']) ** .5, 1), round(100 * (R['part'] / R['tot']) ** .5, 1)], 'Four bars of percent of study variation: gage R&R %.1f, repeatability %.1f, reproducibility %.1f and part-to-part %.1f. A small gage bar and a large part bar mean the gauge can tell the parts apart.' % (R['pct_sv'], 100 * (R['rep'] / R['tot']) ** .5, 100 * ((R['oper'] + R['inter']) / R['tot']) ** .5, 100 * (R['part'] / R['tot']) ** .5), 'Percent')
L3E = (h('A case from the cut-off station: a crossed gage R&amp;R study') + p('Ten tubes, three inspectors, each measuring every tube twice in random order: 60 readings. The ANOVA method splits the variance into <b>part-to-part</b>, <b>repeatability</b> (the same inspector, the same tube), <b>reproducibility</b> (inspector to inspector) and an <b>inspector-by-part interaction</b>.')
    + tbl('Variance components (%s)' % SIM, ['Source', 'Variance', 'Standard deviation', '% of study variation'], [('Repeatability', '%.4f' % R['rep'], '%.3f' % R['rep'] ** .5, '%.1f' % (100 * (R['rep'] / R['tot']) ** .5)), ('Reproducibility (inspector + interaction)', '%.4f' % (R['oper'] + R['inter']), '%.3f' % (R['oper'] + R['inter']) ** .5, '%.1f' % (100 * ((R['oper'] + R['inter']) / R['tot']) ** .5)), ('Total gage R&R', '%.4f' % R['grr'], '%.3f' % R['sd_grr'], '%.1f' % R['pct_sv']), ('Part to part', '%.4f' % R['part'], '%.3f' % R['sd_part'], '%.1f' % (100 * (R['part'] / R['tot']) ** .5)), ('Total variation', '%.4f' % R['tot'], '%.3f' % R['sd_tot'], '100')])
    + F_GRR
    + p('Gage R&R takes <b>%.1f percent</b> of the study variation and %.1f percent of the %g mm tolerance (six standard deviations over the tolerance). The <b>number of distinct categories</b> is %d: the gauge can tell about %d groups of parts apart. The usual rules: under 10 percent is good, 10 to 30 percent conditionally acceptable, over 30 percent needs improvement, and at least 5 categories.' % (R['pct_sv'], PCT_TOL, TOL_G, R['ndc'], R['ndc']))
    + p('Also check what a gage study does not cover: <b>bias</b> (the average reading against a reference), <b>linearity</b> (bias across the range), and <b>stability</b> over time. For attribute data (pass or fail) use an attribute agreement study with kappa. A study with 10 parts is a minimum; it should span the real range of the process, not ten similar tubes.')
    + PRAC('Run this before the capability study: a gauge that eats a third of the variation makes the process look worse than it is. In Minitab the same analysis is Stat > Quality Tools > Gage Study > Gage R&amp;R Study (Crossed) (not run in Minitab here; the numbers above come from the ANOVA formulas in code).'))
GUIDED_E = guided(('Step 1. Choose parts that cover the process range.|', ['Include tubes from both ends of the specification if you can.']), ('Step 2. Randomise the order and hide the part numbers.|', ['Otherwise inspectors remember their last reading.']), ('Step 3. Fit the ANOVA and extract the variance components.|', ['Excel can do two-way ANOVA with replication (Data Analysis tool). Pull the mean squares, then follow the formulas in the workbook.']), ('Step 4. Compare with the rules and act.|', ['Reproducibility high: train and standardise. Repeatability high: improve the gauge or the fixture.']))
INDEP_E = indep('A gage R&R shows repeatability variance 0.020, reproducibility 0.005, part-to-part 0.50. Find the %study variation for gage R&R and say whether it is acceptable.', '<p>Gage R&R variance 0.025; total 0.525. Percent study variation = square root of (0.025 / 0.525) = %.1f%%. Between 10 and 30 percent: conditionally acceptable; decide by the cost of a wrong decision and how the gauge could be improved.</p>' % (100 * (0.025 / 0.525) ** .5))
LESSON_E = up('can-the-gauge-be-trusted', L3E, guided=GUIDED_E, independent=INDEP_E, downloads=DL('the 60 readings with the ANOVA calculation and the variance components.'))

# ======================================================= III.F capability and performance with subgroups
rng = np.random.default_rng(109)
SUB = []
for k in range(25):
    shift = 0.0 if k < 15 else 0.55
    SUB.append(np.round(rng.normal(1000.1 + shift, 0.52, 5), 2))
SUB = np.array(SUB); XB = SUB.mean(axis=1); RG = SUB.max(axis=1) - SUB.min(axis=1)
RBAR = float(RG.mean()); SD_W = RBAR / 2.326; SD_O = float(SUB.std(ddof=1)); GM = float(SUB.mean())
CPc = 4.0 / (6 * SD_W); CPKc = min(1002 - GM, GM - 998) / (3 * SD_W); PPc = 4.0 / (6 * SD_O); PPKc = min(1002 - GM, GM - 998) / (3 * SD_O)
assert PPc < CPc
F_XB = figs.runchart('Subgroup means, 25 subgroups of 5 tubes', [float(x) for x in XB], 'Averages of 25 subgroups of five tube lengths. The first 15 sit near 1000.1 and the last 10 step up by about half a millimetre, around 1000.65. Within each subgroup the spread is the same.', 'Subgroup', 'mm', median=float(np.median(XB)))
L3F = (h('A case from the cut-off station: within-subgroup versus overall') + p('Twenty-five subgroups of five consecutive tubes, taken every half hour. Limits are 998 and 1002 mm.')
    + F_XB
    + tbl('Capability and performance (%s)' % SIM, ['Index', 'Spread used', 'Value'], [('Cp', 'Within subgroups, R-bar / 2.326 = %.3f' % SD_W, '%.2f' % CPc), ('Cpk', 'Within subgroups', '%.2f' % CPKc), ('Pp', 'Overall, all 125 values, s = %.3f' % SD_O, '%.2f' % PPc), ('Ppk', 'Overall', '%.2f' % PPKc)])
    + p('<b>Cp and Cpk</b> use the short-term spread, within subgroups: what the process can do when nothing drifts. <b>Pp and Ppk</b> use the overall spread, including drift between subgroups: what the customer actually received. Here Pp (%.2f) is lower than Cp (%.2f) because the mean stepped up after subgroup 15. The gap between the two sets of indices is a measure of how much <b>stability</b> is costing you.' % (PPc, CPc))
    + p('Use the calculator to see how the indices move with the mean and the standard deviation.')
    + '<div class="ss-widget" data-widget="cap" data-mean="%.2f" data-sd="%.2f" data-lsl="998" data-usl="1002" aria-live="polite"></div>' % (GM, SD_O)
    + p('Capability on an unstable process describes the past. Plot first, compute second. Common minimums: Cpk of at least 1.33 for existing processes, 1.67 for new ones or safety-related characteristics, but the right target is set by what a defect costs.')
    + PRAC('A capability study is the evidence for the ' + GFW + ' gate that moves a project from analysis to improvement. A ' + PROFIT + ' case should state both the short-term and the long-term index.'))
GUIDED_F = guided(('Step 1. Take rational subgroups.|', ['Consecutive items made under the same conditions, so variation within a subgroup is the short-term scatter.']), ('Step 2. Plot the subgroup means and ranges.|', ['Look for shifts and trends before computing anything.']), ('Step 3. Compute both spreads.|', ['Within: R-bar divided by d2 (2.326 for subgroups of 5). Overall: the standard deviation of all values.']), ('Step 4. Compare the indices.|', ['If Cp and Pp are close the process is stable. A gap tells you how much drift costs.']))
INDEP_F = indep('A pharmacy fills 10 mL vials, limits 9.8 to 10.2. Short-term sd 0.04, overall sd 0.06, mean 10.01. Find Cp, Pp and Ppk and comment.', '<p>Cp = 0.4 / (6 &times; 0.04) = %.2f. Pp = 0.4 / (6 &times; 0.06) = %.2f. Ppk = min(10.2 &minus; 10.01, 10.01 &minus; 9.8) / (3 &times; 0.06) = 0.19 / 0.18 = %.2f. The gap between Cp and Pp says drift between batches adds about 50 percent to the spread; find what changes between batches.</p>' % (0.4 / 0.24, 0.4 / 0.36, 0.19 / 0.18))
LESSON_F = up('capability-and-performance', L3F, guided=GUIDED_F, independent=INDEP_F, downloads=DL('the 25 subgroups with within and overall capability.'))

LESSONS = [LESSON_B, LESSON_C, LESSON_D, LESSON_E, LESSON_F]
