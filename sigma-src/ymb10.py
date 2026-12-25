"""Master Black Belt gap lessons, batch M10 (Domain VI, measurement systems, capability and time series). Original wording; invented Prairie Works data; every number is computed here."""
from ymbq import *
from scipy import optimize as _opt
LESSONS = []
R10 = np.random.default_rng(1010)

# ===== VI.A attribute and destructive measurement systems, propagation of errors
NP = 30; TRUTH = (R10.random(NP) < 0.4).astype(int)
def appraise(acc):
    return np.where(R10.random(NP) < acc, TRUTH, 1 - TRUTH)
APP = {n: (appraise(a), appraise(a)) for n, a in (('Ana', 0.93), ('Ben', 0.86), ('Cho', 0.80))}
PCT_W = {n: 100 * float((t1 == t2).mean()) for n, (t1, t2) in APP.items()}
PCT_S = {n: 100 * float(((t1 == TRUTH) & (t2 == TRUTH)).mean()) for n, (t1, t2) in APP.items()}
def kappa(a, b):
    po = float((a == b).mean()); pe = float(a.mean() * b.mean() + (1 - a.mean()) * (1 - b.mean())); return (po - pe) / (1 - pe)
KAP = {n: kappa(t1, TRUTH) for n, (t1, t2) in APP.items()}
ALL_AGREE = 100 * float(np.mean([(APP['Ana'][0][i] == APP['Ana'][1][i] == APP['Ben'][0][i] == APP['Ben'][1][i] == APP['Cho'][0][i] == APP['Cho'][1][i] == TRUTH[i]) for i in range(NP)]))
NR = 10; LAT = R10.normal(3.0, 1.0, NR)
RATE = np.array([np.clip(np.round(LAT + R10.normal(0, s, NR)), 1, 5) for s in (0.35, 0.45, 0.6)])   # 3 appraisers x 10 parts
def kendall_w(R):
    from scipy.stats import rankdata
    m, n = R.shape; rk = np.array([rankdata(r) for r in R]); S = ((rk.sum(0) - rk.sum(0).mean()) ** 2).sum()
    T = sum(((np.unique(r, return_counts=True)[1] ** 3 - np.unique(r, return_counts=True)[1]).sum()) for r in rk)
    return 12 * S / (m ** 2 * (n ** 3 - n) - m * T)
KW = kendall_w(RATE)
NB = 12; BATCH = R10.normal(50, 2.0, NB); DEST = np.array([[b + R10.normal(0, 0.8) for _ in range(2)] for b in BATCH])
BM = DEST.mean(1); GM = DEST.mean(); MSB = 2 * ((BM - GM) ** 2).sum() / (NB - 1); MSW = ((DEST - BM[:, None]) ** 2).sum() / NB
V_B = max((MSB - MSW) / 2, 0); V_W = MSW; PCT_WITH = 100 * V_W / (V_B + V_W)
MASS, SDM, VOL, SDV = 125.0, 0.6, 50.0, 0.45
RHO = MASS / VOL; SDR = RHO * np.sqrt((SDM / MASS) ** 2 + (SDV / VOL) ** 2)
L = (h('A case from the laboratory: can people agree, and can we measure what we destroy?') + p('Thirty parts are judged good or bad by three appraisers, twice each, against a master decision %s.' % TIT)
    + tbl('Attribute study results', ['Appraiser', 'Agreement with self', 'Agreement with the standard (both trials)', 'Kappa against the standard'], [(n, '%.0f%%' % PCT_W[n], '%.0f%%' % PCT_S[n], '%.2f' % KAP[n]) for n in APP])
    + p('All three appraisers agree with each other and with the standard on %.0f%% of parts. As a rough reading, kappa above 0.9 is excellent, 0.7 to 0.9 acceptable and below 0.7 needs improvement; it corrects the plain agreement for the agreement expected by chance. When the rating is ordinal (1 to 5) use Kendall\u2019s coefficient of concordance W, which runs from 0 (no agreement) to 1: for ten parts rated by the same three appraisers, <b>W = %.2f</b>. Intra-class correlation is the usual choice when the ratings are continuous.' % (ALL_AGREE, KW))
    + h('Destructive testing') + p('A tensile test destroys the part, so repeat readings on the same part are impossible. The study uses 12 batches of nominally identical parts, tested twice. Within-batch variation (%.2f) mixes the gauge with real part-to-part variation inside a batch; the batch variance is %.2f. The within share is <b>%.0f%%</b> of the total, and it is an upper limit on the gauge error. To get a better estimate, make the batches as homogeneous as possible, or add a crossed factor such as operator.' % (V_W, V_B, PCT_WITH))
    + h('Propagation of errors') + p('Density is mass over volume. With mass %.0f g (standard deviation %.2f) and volume %.0f cm3 (standard deviation %.2f), density is %.2f g/cm3. By the delta method the relative errors add in quadrature, giving a standard deviation of <b>%.4f</b> in density. A calculated result is only as good as the worst input, relative to its size.' % (MASS, SDM, VOL, SDV, RHO, SDR))
    + PRAC('Choose the measurement system analysis by data type: kappa for attribute, Kendall W for ordinal, gage R&R for continuous, nested for destructive.'))
LESSONS.append(Q(('VI', 'A'), 'attribute-and-destructive-measurement-systems', 'Attribute, ordinal and destructive measurement systems; propagation of errors', 'Evaluate',
    'Assess attribute and ordinal measurement systems with kappa and Kendall W, handle destructive tests with a nested study, and propagate errors in a calculated value.',
    'Three people, two answers',
    'Inspectors disagreed on a visual defect and a lab destroyed its samples. The Master Black Belt must choose the right study for each.',
    'Compute agreement, kappa and Kendall W, a nested estimate, and a propagated error.', L,
    ('A second setting: a hospital', 'Three pathologists grade slides on a 1 to 5 scale; Kendall W is 0.78, so their ranking is consistent even though their absolute grades differ, and the lab agrees on a reference set for calibration.'), 'Measurement system analysis is not only gage R&R.',
    tbl('Summary %s' % TIT, ['Measure', 'Value'], [('Kappa, Ana', '%.2f' % KAP['Ana']), ('Kappa, Cho', '%.2f' % KAP['Cho']), ('Kendall W', '%.2f' % KW), ('Density standard deviation', '%.4f' % SDR)]),
    [('n_k', 'Kappa for Cho against the standard (two decimals)', round(KAP['Cho'], 2), 0.02, 'Observed minus chance agreement, over one minus chance.'), ('n_w', 'Kendall W for the ordinal ratings (two decimals)', round(KW, 2), 0.02, 'With tie correction.'), ('n_p', 'Within-batch share of variance in the destructive study (percent)', round(PCT_WITH), 1, 'Within variance over total.'), ('n_s', 'Standard deviation of density (four decimals)', round(float(SDR), 4), 0.0005, 'Density times root of the sum of squared relative errors.')],
    'pct_w %s pct_s %s kap %s kw %.3f within %.3f sdr %.5f.' % (PCT_W, PCT_S, KAP, KW, PCT_WITH, SDR),
    ('An attribute study gives 85 percent agreement but kappa of 0.4. What does it mean?', ['The system is good.', 'Much of the agreement is by chance, probably because one category is common; the system needs improvement.', 'Kappa is wrong.'], 1, ['Kappa says otherwise.', 'Right.', 'No.']),
    ('Write four or five sentences about the visual inspection and what to do next.', '<p>\u201cAgainst the standard, Cho agrees on only %.0f%% of parts and has kappa %.2f, below the 0.7 we need. Ana is at %.2f. The three together agree on %.0f%% of parts. I propose a reference set of 20 photographs with the master decisions, a one-hour calibration, and a repeat of the study in a month.\u201d</p>' % (PCT_S['Cho'], KAP['Cho'], KAP['Ana'], ALL_AGREE), ['Reports kappa with the threshold', 'Identifies who needs help', 'Plans a repeat']),
    dict(kind='table', caption='Attribute agreement by appraiser.', cols=['Appraiser', 'Agreement with self', 'Agreement with standard', 'Kappa'], rows=3, req=3),
    [('Kappa corrects agreement for:', 'Chance agreement', 'Operator skill', 'Sample size'), ('For ordinal ratings use:', 'Kendall\u2019s W', 'Gage R&R only', 'The mean'), ('In a destructive test the within-batch variation:', 'Includes real batch heterogeneity as well as the gauge', 'Is only the gauge', 'Is zero')],
    'Run an attribute agreement study on a visual defect you inspect.', 'Which of your inspections has never been compared with a standard?',
    [('Kappa', 'A measure of agreement beyond chance.'), ('Kendall W', 'A coefficient of concordance for ranked ratings.'), ('Destructive test', 'A test that destroys the part, so it cannot be repeated.'), ('Propagation of errors', 'How input uncertainty carries into a calculated result.')],
    [('Match the study to the data type.', 'Attribute, ordinal, continuous, destructive.'), ('Choose parts and a standard.', 'Include borderline cases.'), ('Compute agreement and kappa.', 'Within and against the standard.'), ('Add nested design where needed.', 'For destructive tests.'), ('Propagate errors.', 'In calculated results.')],
    ('Mass 200 g (sd 1) and volume 80 cm3 (sd 0.4). Find the relative error of the density.', '<p>Relative errors: 1/200 = 0.005 and 0.4/80 = 0.005; the quadrature sum is %.4f, or 0.71 percent.</p>' % np.sqrt(0.005 ** 2 + 0.005 ** 2)),
    ('analytics', 'the agreement study, Kendall W and the propagation example.')))

# ===== VI.A non-normal capability, Ppk, short-run charts, APC versus SPC
WSH, WSC = 2.4, 40.0; WDATA = WSC * R10.weibull(WSH, 250); LSL = 15.0
from scipy.stats import weibull_min as _wb
_c, _loc, _sc = _wb.fit(WDATA, floc=0)
X50 = float(_wb.ppf(0.5, _c, 0, _sc)); XL = float(_wb.ppf(0.00135, _c, 0, _sc))
PPK_N = (WDATA.mean() - LSL) / (3 * WDATA.std(ddof=1)); PPK_W = (X50 - LSL) / (X50 - XL)
BELOW_E = 100 * float((WDATA < LSL).mean()); BELOW_W = 100 * float(_wb.cdf(LSL, _c, 0, _sc)); BELOW_N = 100 * float(ss.norm.cdf(LSL, WDATA.mean(), WDATA.std(ddof=1)))
Z_T = [('Product A', 50.0, 1.0), ('Product B', 80.0, 1.6), ('Product C', 30.0, 0.7)]
ZV = [(n, round((t + 1.5 * s - t) / s, 2)) for n, t, s in Z_T]
N_APC = 400; DRIFT = np.cumsum(R10.normal(0, 0.25, N_APC)) ; NOISE = R10.normal(0, 0.5, N_APC)
UNC = DRIFT + NOISE
adj = 0.0; CON = np.zeros(N_APC)
for i in range(N_APC):
    CON[i] = DRIFT[i] + NOISE[i] - adj
    adj += 0.6 * (CON[i])
SD_U, SD_C = float(UNC.std(ddof=1)), float(CON.std(ddof=1))
L = (h('A case from the plant: strength that is not bell shaped, and a process that drifts') + p('Tear strength is skewed: the lower specification is %.0f. Treating the data as normal and using Ppk misleads %s.' % (LSL, TIT))
    + tbl('Estimating the fraction below the lower limit', ['Method', 'Ppk (lower)', 'Percent below the limit'], [('Normal assumption', '%.2f' % PPK_N, '%.3f%%' % BELOW_N), ('Weibull fit (percentile method)', '%.2f' % PPK_W, '%.3f%%' % BELOW_W), ('Observed in 250 readings', '-', '%.3f%%' % BELOW_E)])
    + p('The Weibull fit gives shape %.2f and scale %.1f. The percentile method replaces the mean and three standard deviations with the median and the 0.135th percentile, giving Ppk = (median - LSL) / (median - x0.00135) = %.2f. The normal assumption gives %.2f and a different tail. Pp and Ppk use the overall standard deviation (long term); Cp and Cpk use the within-subgroup standard deviation. Always state which.' % (_c, _sc, PPK_W, PPK_N))
    + h('Short runs') + p('When each product has its own target and standard deviation, a chart per product is impractical. Standardize each reading as (x - target) / sigma and plot the Z values on one chart: the Z chart (Z-MR). For example, a reading of target + 1.5 sigma is Z = 1.5 for every product.')
    + tbl('Short-run example', ['Product', 'Target', 'Sigma', 'A reading 1.5 sigma above target plots at Z'], [(n, t, s, z) for (n, t, s), (_n, z) in zip(Z_T, ZV)])
    + h('Automated process control (APC) or SPC?') + p('SPC signals that something changed so people can find a cause. APC adjusts an input automatically after each reading to hold the output on target. In a simulation of 400 readings of a process that drifts like a random walk, the standard deviation is <b>%.2f</b> without control and <b>%.2f</b> with a feedback adjustment of 60 percent of each deviation. Use APC when the drift cannot be removed at source and adjusting is cheap; keep SPC alongside to catch changes that the controller hides.' % (SD_U, SD_C))
    + PRAC('Say which standard deviation a Ppk uses, fit the distribution before computing a capability, and keep SPC running on a controlled process.'))
LESSONS.append(Q(('VI', 'A'), 'non-normal-capability-short-run-charts-and-apc', 'Non-normal capability, short-run charts, and automated process control', 'Apply',
    'Compute Ppk by the percentile method for Weibull data, standardize short-run data, and decide between APC and SPC.',
    'Two answers from the same readings',
    'Two engineers computed Ppk on the same tear-strength readings and got different answers. The Master Black Belt must show why, and which to trust.',
    'Fit a Weibull, compute percentile Ppk and the fraction below the limit, build a Z chart, and compare APC with no control.', L,
    ('A second setting: a hospital', 'A pharmacy\u2019s turnaround times are skewed; the normal Ppk says the lower tail is safe, and a lognormal fit shows 2 percent over the target. A feedback rule on staffing, with a chart on its output, stabilizes the process.'), 'Fit the shape before you compute the capability.',
    tbl('Capability by method %s' % TIT, ['Method', 'Ppk'], [('Normal', '%.2f' % PPK_N), ('Weibull percentile', '%.2f' % PPK_W)]),
    [('n_pn', 'Normal Ppk (lower, two decimals)', round(PPK_N, 2), 0.02, 'Mean minus LSL over three sigma.'), ('n_pw', 'Weibull percentile Ppk (two decimals)', round(PPK_W, 2), 0.03, '(median - LSL) over (median - 0.135th percentile).'), ('n_bw', 'Percent below LSL by the Weibull fit (three decimals)', round(BELOW_W, 3), 0.01, 'Weibull cumulative at the limit.'), ('n_sd', 'Standard deviation with the controller (two decimals)', round(SD_C, 2), 0.03, 'From the simulation.')],
    'wb c %.3f sc %.2f ppk n %.3f w %.3f below %.3f %.3f %.3f sd %.3f %.3f.' % (_c, _sc, PPK_N, PPK_W, BELOW_N, BELOW_W, BELOW_E, SD_U, SD_C),
    ('A drifting process is adjusted by feedback and the SPC chart looks perfect. Is the process in control?', ['Yes.', 'The chart shows the controlled output; watch the adjustments themselves, because they hide the drift.', 'SPC is useless.'], 1, ['Not necessarily.', 'Right.', 'No.']),
    ('Write four or five sentences about the capability of tear strength.', '<p>\u201cThe distribution is skewed, so I fitted a Weibull. The percentile Ppk is %.2f against %.2f if the data were normal, and the Weibull fit puts %.3f%% below the limit against %.3f%% observed. Either way the process cannot meet the limit reliably, with about %.0f%% below it. I recommend reporting the Weibull figure, and checking again after 500 more readings.\u201d</p>' % (PPK_W, PPK_N, BELOW_W, BELOW_E, BELOW_W), ['Fits the distribution', 'Compares the methods', 'States a next step']),
    dict(kind='table', caption='Capability estimates by method.', cols=['Method', 'Ppk', 'Percent below limit'], rows=3, req=3),
    [('Percentile Ppk uses:', 'The median and tail percentiles', 'Always the mean and three sigma', 'Only the range'), ('A Z chart for short runs plots:', 'Standardized deviations from target', 'Raw readings', 'Ranges only'), ('APC differs from SPC in that it:', 'Adjusts the process automatically', 'Only signals', 'Never needs data')],
    'Fit a distribution to a skewed measurement and recompute its capability.', 'Which of your capability studies assumed normality without a plot?',
    [('Percentile method', 'Capability from the median and tail percentiles of a fitted distribution.'), ('Short-run chart', 'A chart of standardized values for products with different targets.'), ('APC', 'Automated adjustment of an input to hold the output on target.'), ('Pp, Ppk', 'Capability indices using the overall standard deviation.')],
    [('Plot and test the shape.', 'Histogram, probability plot.'), ('Fit a distribution.', 'Weibull, lognormal.'), ('Compute the tail fraction.', 'And the percentile Ppk.'), ('Choose chart type.', 'Short run if targets differ.'), ('Choose APC or SPC.', 'Often both.')],
    ('A reading is 2 sigma above target for a product with sigma 0.8 and target 40. What is the Z value and the reading?', '<p>Z = 2.0 and the reading is 40 + 2 x 0.8 = 41.6.</p>'),
    ('analytics', 'the Weibull fit, percentile Ppk, the Z chart and the controller simulation.')))

# ===== VI.B autocorrelation, time-series modelling and forecasting
NT = 120; PHI = 0.72; E = R10.normal(0, 1.0, NT); XT = np.zeros(NT)
for t in range(1, NT): XT[t] = PHI * XT[t - 1] + E[t]
Y_TS = 50 + XT
def acf(x, k): d = x - x.mean(); return float((d[:-k] * d[k:]).sum() / (d * d).sum())
AC = [acf(Y_TS, k) for k in (1, 2, 3, 4)]
TRN = Y_TS[:100]; HOLD = Y_TS[100:]
d = TRN - TRN.mean(); PH_HAT = float((d[:-1] * d[1:]).sum() / (d[:-1] ** 2).sum())
PREV = Y_TS[99:119]; FC = TRN.mean() + PH_HAT * (PREV - TRN.mean())
MAE_AR = float(np.abs(HOLD - FC).mean()); MAE_NAIVE = float(np.abs(HOLD - PREV).mean()); MAE_MEAN = float(np.abs(HOLD - TRN.mean()).mean())
BEST_F = min((('AR(1)', MAE_AR), ('naive', MAE_NAIVE), ('mean', MAE_MEAN)), key=lambda r: r[1])[0]
RES = TRN[1:] - (TRN.mean() + PH_HAT * (TRN[:-1] - TRN.mean())); DW_ = float(((RES[1:] - RES[:-1]) ** 2).sum() / (RES ** 2).sum()); DW_RAW = float(((TRN[1:] - TRN[:-1]) ** 2).sum() / ((TRN - TRN.mean()) ** 2).sum())
RW = np.cumsum(R10.normal(0.05, 0.6, 80)) + 100
def ses_sse(a):
    l = RW[0]; sse = 0.0
    for v in RW[1:]: sse += (v - l) ** 2; l = a * v + (1 - a) * l
    return sse
_r = _opt.minimize_scalar(ses_sse, bounds=(0.01, 0.99), method='bounded'); ALPHA = float(_r.x)
DIFFSD = float(np.diff(RW).std(ddof=1)); RWSD = float(RW.std(ddof=1))
L = (h('A case from the plant: tomorrow\u2019s temperature looks like today\u2019s') + p('A furnace temperature is logged every shift; readings are not independent %s. The correlation of each reading with the one before is <b>%.2f</b>, at two lags %.2f, three %.2f.' % (TIT, AC[0], AC[1], AC[2]))
    + tbl('Autocorrelation function', ['Lag', 'Correlation'], [(k + 1, '%.2f' % a) for k, a in enumerate(AC)])
    + p('The first value is large and the rest decay geometrically, the signature of an AR(1) process. A control chart with individual readings treats each point as independent, so the limits are too narrow and false alarms follow; the Durbin-Watson statistic of the raw readings is <b>%.2f</b> (2 means no serial correlation). Fit the model x(t) - mean = phi x(t-1) - mean + error: with the first 100 readings, phi is estimated at <b>%.2f</b> and the Durbin-Watson of the residuals rises to %.2f, so the model has removed the correlation. Chart the residuals, or use limits that allow for it.' % (DW_RAW, PH_HAT, DW_))
    + tbl('One-step-ahead forecasts of the next 20 readings: mean absolute error', ['Method', 'Mean absolute error'], [('AR(1) forecast', '%.2f' % MAE_AR), ('Same as last reading (naive)', '%.2f' % MAE_NAIVE), ('Overall mean', '%.2f' % MAE_MEAN)])
    + p('The one-step AR(1) forecast uses the previous reading, pulled back towards the mean by the factor phi; the lowest error here is the <b>%s</b> forecast. Over longer horizons the AR(1) forecast decays towards the mean at rate phi per step. ARIMA(p, d, q) names the general family: p autoregressive terms, d differences to remove a trend, q moving-average terms. A random walk with drift needs d = 1: the 80 readings of a slowly wandering level have standard deviation %.2f, but the differences have only %.2f. An ARIMA(0,1,1) model is the same as simple exponential smoothing, and the best smoothing constant by least squares is <b>%.2f</b>.' % (BEST_F, RWSD, DIFFSD, ALPHA))
    + PRAC('Plot the autocorrelation before charting; when it is strong, chart the residuals of a time-series model and use it to forecast.'))
LESSONS.append(Q(('VI', 'B'), 'autocorrelation-time-series-and-arima-forecasting', 'Autocorrelation, time-series models and forecasting', 'Analyze',
    'Detect autocorrelation, fit an AR(1) model, forecast with it, and recognize when differencing and ARIMA or exponential smoothing are needed.',
    'Every point looked like the last one',
    'A control chart signalled for days and every signal was false. The Master Black Belt must show why independence failed and what to chart instead.',
    'Compute the autocorrelation function, fit and test an AR(1) model, compare forecasts, and fit an exponential smoothing constant.', L,
    ('A second setting: a hospital', 'Daily emergency arrivals are correlated day to day; the control chart signals constantly until the team charts the residuals of a time-series model, and the forecast helps with staffing.'), 'Correlated data break the usual control chart.',
    tbl('Time-series summary %s' % TIT, ['Quantity', 'Value'], [('Lag-1 autocorrelation', '%.2f' % AC[0]), ('Fitted phi', '%.2f' % PH_HAT), ('AR(1) MAE', '%.2f' % MAE_AR), ('Smoothing constant', '%.2f' % ALPHA)]),
    [('n_a', 'Lag-1 autocorrelation (two decimals)', round(AC[0], 2), 0.02, 'Sum of lagged products over sum of squares.'), ('n_p', 'Fitted phi (two decimals)', round(PH_HAT, 2), 0.02, 'Regress deviations on lagged deviations.'), ('n_m', 'Mean absolute error of the AR(1) forecast (two decimals)', round(MAE_AR, 2), 0.05, 'Average of absolute errors.'), ('n_al', 'Exponential smoothing constant (two decimals)', round(ALPHA, 2), 0.03, 'Minimize the sum of squared one-step errors.')],
    'acf %s phi %.3f dw %.3f %.3f mae %.3f %.3f %.3f alpha %.3f.' % ([round(a, 3) for a in AC], PH_HAT, DW_RAW, DW_, MAE_AR, MAE_NAIVE, MAE_MEAN, ALPHA),
    ('A chart of autocorrelated readings keeps signalling. What do you do?', ['Widen the limits at random.', 'Fit a time-series model and chart its residuals, or use limits that reflect the correlation.', 'Ignore the signals.'], 1, ['No basis.', 'Right.', 'False alarms cost time.']),
    ('Write four or five sentences explaining the false alarms.', '<p>\u201cEach reading is correlated %.2f with the one before it, so the individuals chart\u2019s limits are too narrow and it signals when nothing has changed. After fitting an AR(1) model (phi %.2f) the residuals are close to independent (Durbin-Watson %.2f). I propose to chart the residuals and to use the model\u2019s forecast for planning.\u201d</p>' % (AC[0], PH_HAT, DW_), ['Reports the autocorrelation', 'Explains the false alarms', 'Proposes the fix']),
    dict(kind='table', caption='Autocorrelation by lag.', cols=['Lag', 'Correlation'], rows=4, req=2),
    [('Positive autocorrelation makes an individuals chart:', 'Signal too often', 'Signal too rarely', 'Perfect'), ('Differencing is used to:', 'Remove a trend or random-walk level', 'Add noise', 'Normalize'), ('ARIMA(0,1,1) is equivalent to:', 'Simple exponential smoothing', 'A regression', 'A control chart')],
    'Compute the lag-1 autocorrelation of one of your logged measurements.', 'Which of your control charts signals every week for no reason?',
    [('Autocorrelation', 'Correlation of a series with its own earlier values.'), ('AR(1)', 'A model where each value depends on the one before.'), ('ARIMA', 'A family of models with autoregressive, differencing and moving-average terms.'), ('Durbin-Watson', 'A statistic for first-order serial correlation.')],
    [('Plot the series and the autocorrelation.', 'Look for slow decay.'), ('Fit a simple model.', 'AR(1) or differencing.'), ('Check the residuals.', 'Durbin-Watson, ACF.'), ('Forecast and compare.', 'Against naive and mean.'), ('Chart the residuals.', 'For control.')],
    ('A series has lag-1 autocorrelation of 0.9 and a slowly wandering level. What do you try first?', '<p>Difference once (d = 1) and look at the autocorrelation of the differences; if it vanishes, the series is a random walk, and exponential smoothing or ARIMA(0,1,1) fits it.</p>'),
    ('analytics', 'the autocorrelation table, the AR(1) fit and the forecasts.')))

# ===== VI.B logistic regression: binary, ordinal and nominal
NL = 300; DELAY = R10.exponential(2.0, NL); PREM = (R10.random(NL) < 0.35).astype(int)
LP = -2.2 + 0.55 * DELAY - 0.8 * PREM
U = R10.random(NL); P1 = 1 / (1 + np.exp(-LP))
YB = (U < P1).astype(int)
def irls(X, y, it=30):
    A = np.column_stack([np.ones(len(X)), X]); b = np.zeros(A.shape[1])
    for _ in range(it):
        pr = 1 / (1 + np.exp(-A @ b)); W = pr * (1 - pr); H = A.T @ (A * W[:, None]); b = b + np.linalg.solve(H, A.T @ (y - pr))
    return b, np.sqrt(np.diag(np.linalg.inv(H)))
XB = np.column_stack([DELAY, PREM]); BB, SEB = irls(XB, YB)
OR_D = float(np.exp(BB[1])); CI_D = (float(np.exp(BB[1] - 1.96 * SEB[1])), float(np.exp(BB[1] + 1.96 * SEB[1]))); OR_P = float(np.exp(BB[2]))
ORD = np.digitize(DELAY * 0.45 - PREM * 0.7 + R10.logistic(0, 1, NL), [0.4, 1.8])
def ord_nll(par):
    th1, d, b1, b2 = par[0], np.exp(par[1]), par[2], par[3]; th2 = th1 + d
    eta = b1 * DELAY + b2 * PREM; c1 = 1 / (1 + np.exp(-(th1 - eta))); c2 = 1 / (1 + np.exp(-(th2 - eta)))
    pr = np.where(ORD == 0, c1, np.where(ORD == 1, c2 - c1, 1 - c2)); return -np.log(np.clip(pr, 1e-12, None)).sum()
RO = _opt.minimize(ord_nll, [0.0, 0.0, 0.0, 0.0], method='BFGS'); B_OD, B_OP = float(RO.x[2]), float(RO.x[3])
def nom_nll(par):
    b = par.reshape(2, 3); eta = np.column_stack([np.zeros(NL), b[0, 0] + b[0, 1] * DELAY + b[0, 2] * PREM, b[1, 0] + b[1, 1] * DELAY + b[1, 2] * PREM])
    eta -= eta.max(1, keepdims=True); pr = np.exp(eta) / np.exp(eta).sum(1, keepdims=True); return -np.log(pr[np.arange(NL), ORD]).sum()
RN = _opt.minimize(nom_nll, np.zeros(6), method='BFGS'); BN_ = RN.x.reshape(2, 3)
L = (h('A case from the company: what makes a customer complain?') + p('For 300 deliveries, the outcome is whether the customer complained, and also how severe the complaint was (none, minor, major). Predictors are the delay in days and whether the customer is a premium account %s.' % TIT)
    + h('Binary outcome') + tbl('Binary logistic regression (complaint yes or no)', ['Term', 'Coefficient', 'Standard error', 'Odds ratio'], [('Constant', '%.2f' % BB[0], '%.2f' % SEB[0], '-'), ('Delay (per day)', '%.2f' % BB[1], '%.2f' % SEB[1], '%.2f' % OR_D), ('Premium account', '%.2f' % BB[2], '%.2f' % SEB[2], '%.2f' % OR_P)])
    + p('Each extra day of delay multiplies the odds of a complaint by <b>%.2f</b> (95%% interval %.2f to %.2f). Premium customers have odds multiplied by %.2f, so they complain less at the same delay. Odds are the ratio of the probability of complaining to that of not complaining; an odds ratio of 1 means no effect.' % (OR_D, CI_D[0], CI_D[1], OR_P))
    + h('Ordinal outcome') + p('When the outcome has an order (none, minor, major) the proportional-odds model gives one coefficient per predictor, assuming each predictor has the same effect across the cut-points. Fitted by maximum likelihood, the delay coefficient is <b>%.2f</b> and the premium coefficient %.2f, so each day of delay raises the odds of a worse category by a factor of %.2f.' % (B_OD, B_OP, np.exp(B_OD)))
    + h('Nominal outcome') + p('When the categories have no order (say, the type of complaint: late, damaged, wrong item), the multinomial model fits a set of coefficients for each category against a reference. With the minor and major categories treated as nominal, the delay coefficients are %.2f for minor and %.2f for major against none. If the nominal coefficients are not roughly ordered, the proportional-odds assumption does not hold.' % (BN_[0, 1], BN_[1, 1]))
    + PRAC('Match the model to the outcome type: binary, ordinal or nominal; report odds ratios with intervals and check the model\u2019s assumptions.'))
LESSONS.append(Q(('VI', 'B'), 'logistic-regression-binary-ordinal-and-nominal', 'Logistic regression: binary, ordinal and nominal outcomes', 'Analyze',
    'Fit and interpret logistic models for binary, ordinal and nominal outcomes, with odds ratios and their intervals.',
    'The day that a delivery becomes a complaint',
    'A manager asks how many days of delay trigger a complaint. The outcome is yes or no and also how bad. The Master Black Belt must pick the right model for each.',
    'Compute odds ratios with intervals for a binary model, and interpret ordinal and nominal coefficients.', L,
    ('A second setting: a hospital', 'A hospital models readmission within 30 days (yes or no) with age and number of medications; the odds ratio per extra medication is 1.15, and the severity of the readmission is modelled ordinally.'), 'The outcome type picks the model.',
    tbl('Binary model %s' % TIT, ['Term', 'Odds ratio'], [('Delay (per day)', '%.2f' % OR_D), ('Premium account', '%.2f' % OR_P)]),
    [('n_b', 'Coefficient of delay in the binary model (two decimals)', round(float(BB[1]), 2), 0.03, 'From the fit.'), ('n_or', 'Odds ratio for a day of delay (two decimals)', round(OR_D, 2), 0.04, 'Exponential of the coefficient.'), ('n_lo', 'Lower 95 percent bound of that odds ratio (two decimals)', round(CI_D[0], 2), 0.04, 'Exponential of coefficient minus 1.96 standard errors.'), ('n_od', 'Ordinal coefficient for delay (two decimals)', round(B_OD, 2), 0.06, 'Proportional-odds fit.')],
    'binary %s se %s or %.3f ci %s ord %.3f %.3f nom %s.' % (BB.tolist(), SEB.tolist(), OR_D, CI_D, B_OD, B_OP, BN_.tolist()),
    ('A model has an odds ratio of 1.7 for a variable with a 95 percent interval from 0.9 to 3.2. What do you say?', ['It is significant.', 'The interval includes 1, so the data do not show an effect; collect more data.', 'The model is wrong.'], 1, ['Includes 1.', 'Right.', 'No.']),
    ('Write four or five sentences for the customer service lead.', '<p>\u201cEach extra day of delay multiplies the odds of a complaint by %.2f (95%% interval %.2f to %.2f), and premium customers are less likely to complain at the same delay, odds multiplied by %.2f. The ordinal model agrees: delay raises the odds of a worse complaint. I would put a trigger on any shipment late by two days.\u201d</p>' % (OR_D, CI_D[0], CI_D[1], OR_P), ['Reports odds ratios with an interval', 'Compares the premium effect', 'Proposes a trigger']),
    dict(kind='table', caption='Logistic model terms.', cols=['Term', 'Coefficient', 'Odds ratio'], rows=3, req=3),
    [('An odds ratio of 1 means:', 'No effect', 'A certain event', 'An impossible event'), ('For ordered categories use:', 'Ordinal logistic regression', 'Binary logistic regression only', 'A mean'), ('A nominal outcome with three types needs:', 'Multinomial logistic regression', 'A control chart', 'ANOVA')],
    'Fit a binary logistic model to a yes or no outcome you track.', 'Which yes or no outcome have you modelled with a line?',
    [('Odds ratio', 'The multiplication of the odds for a unit change in a predictor.'), ('Proportional odds', 'An ordinal model with the same predictor effect at each cut-point.'), ('Multinomial model', 'A logistic model for unordered categories.'), ('Maximum likelihood', 'Estimation by finding the parameters that make the data most probable.')],
    [('Identify the outcome type.', 'Binary, ordinal, nominal.'), ('Fit the model.', 'Maximum likelihood.'), ('Report odds ratios with intervals.', 'Exponentiate.'), ('Check the assumption.', 'Proportional odds for ordinal.'), ('Translate to action.', 'A trigger or a rule.')],
    ('A coefficient is 0.4. What is the odds ratio and what does it mean?', '<p>exp(0.4) = %.2f: each unit multiplies the odds by about 1.49, a 49 percent increase in the odds.</p>' % np.exp(0.4)),
    ('analytics', 'the binary, ordinal and nominal fits.')))
