"""Master Black Belt bank, computed families, Domains IV to VI. Every figure is computed in this file. Original; machine-checked only."""
import math
import numpy as np
from scipy import stats as ss
from bank_master_lib import *

# ================= IV Training design and delivery (10 computed)
for need, have in [(240, 90), (180, 75)]:
    N('IV', 'Training gap', 'Apply', 'easy', 'A deployment needs %d people trained at Green Belt level and %d already are. How many must still be trained?' % (need, have), str(need - have),
      [(str(need), 'That ignores those already trained.'), (str(need + have), 'That adds instead of subtracting.'), (pct(have / need, 0), 'That is the share trained, not the number to train.')],
      'The gap is the need minus the people already at the level.', calc='%d - %d' % (need, have))
for people, size, days in [(150, 18, 8), (96, 12, 5), (210, 24, 10)]:
    cl = math.ceil(people / size)
    N('IV', 'Class planning', 'Apply', 'easy', 'You must train %d people in classes of at most %d. Each class runs %d days. How many class days are needed in total?' % (people, size, days), str(cl * days),
      [(str(people * days // size), 'That does not round up to whole classes.') if people * days // size != cl * days else (str(cl * days + days), 'That adds an extra class.'), (str(cl), 'That is the number of classes, not days.'), (str(people * days), 'That counts a day for every person.')],
      'Classes = people / class size, rounded up; days = classes times days per class.', calc='%d x %d' % (cl, days))
for cost_cls, cl, mat in [(14000, 9, 60), (9000, 6, 45)]:
    pp = 18
    N('IV', 'Training cost', 'Apply', 'medium', 'Each class costs %s for the instructor and room, plus %s of materials per person. There are %d classes of %d people. What is the total cost?' % (money(cost_cls), money(mat), cl, pp), money(cl * cost_cls + cl * pp * mat),
      [(money(cl * cost_cls), 'That leaves out materials.'), (money(cost_cls + cl * pp * mat), 'That counts the instructor cost once.'), (money(cl * pp * mat), 'That is the materials only.')],
      'Add class cost and materials for every class.', calc='%d x %d + %d x %d x %d' % (cl, cost_cls, cl, pp, mat))
for cost, benefit in [(180000, 420000), (75000, 105000)]:
    N('IV', 'Return on training investment', 'Apply', 'medium', 'A program costs %s and returns %s in measured benefit. What is the return on investment as a percentage of cost?' % (money(cost), money(benefit)), pct((benefit - cost) / cost, 0),
      [(pct(benefit / cost, 0), 'That is the benefit-cost ratio, not net return.'), (pct((benefit - cost) / benefit, 0), 'That divides by the benefit.'), (pct(cost / benefit, 0), 'That is cost over benefit.')],
      'ROI is net benefit over cost.', calc='(%d - %d) / %d' % (benefit, cost, cost))
N('IV', 'Item difficulty', 'Apply', 'medium', 'On a knowledge test 36 of 48 trainees answer item 7 correctly. What is the difficulty index of the item (proportion correct)?', f2(36 / 48),
  [(f2(12 / 48), 'That is the proportion who missed it.'), (f2(36 / 12), 'That is a ratio of correct to incorrect.'), (f2(48 / 36), 'That divides the wrong way round.')], 'Difficulty index is correct answers over takers.', calc='36 / 48')
N('IV', 'Hours of instruction', 'Apply', 'easy', 'A curriculum has 4 modules of 3 hours, 2 of 2 hours and a 6-hour practicum. How many hours of instruction does a trainee receive?', '22',
  [('16', 'That leaves out the practicum.'), ('12', 'That counts only the 3-hour modules.'), ('26', 'That double counts the practicum.')], '12 + 4 + 6 = 22.', calc='4x3 + 2x2 + 6')
N('IV', 'Pre and post gain', 'Apply', 'medium', 'Trainees averaged 54 percent before a course and 81 percent after. What is the normalized gain (post minus pre over the room to improve)?', pct((81 - 54) / (100 - 54), 0),
  [(pct(27 / 100, 0), 'That is the raw gain, not the gain over the room to improve.'), (pct(27 / 54, 0), 'That divides by the starting score.'), (pct(81 / 100, 0), 'That is the post score.')],
  'Normalized gain is (post - pre) / (100 - pre).', calc='27 / 46')

# ================= V Coaching and mentoring (6 computed)
for belts, hrs_each, mbb_hrs in [(24, 3, 480), (30, 4, 900)]:
    need = belts * hrs_each * 12
    N('V', 'Coaching load', 'Apply', 'medium', 'A Master Black Belt coaches %d belts, each for %d hours a month, and has %d hours a year for coaching. How many hours short is the plan over a year?' % (belts, hrs_each, mbb_hrs), num(max(need - mbb_hrs, 0)),
      [(num(need), 'That is the demand, not the shortfall.'), (num(belts * hrs_each - mbb_hrs), 'That mixes monthly demand with annual supply.'), (num(need + mbb_hrs), 'That adds supply to demand.')],
      'Annual demand is belts x hours x 12; subtract the hours available.', calc='%d - %d' % (need, mbb_hrs))
for start, comp in [(40, 31), (25, 22)]:
    N('V', 'Completion rate', 'Apply', 'easy', 'Of %d projects started with coaching this year, %d reached a validated close. What is the completion rate?' % (start, comp), pct(comp / start, 0),
      [(pct(1 - comp / start, 0), 'That is the share not completed.'), (pct(start / comp, 0), 'That divides started by completed.'), (pct(comp / (start + comp), 0), 'That adds completed projects to the denominator.')],
      'Completion rate is completed over started.', calc='%d / %d' % (comp, start))
N('V', 'Stop or continue', 'Apply', 'hard', 'A project has spent $120,000. Finishing needs a further $60,000 and the finished project is worth $90,000. Which decision follows from the numbers going forward?', 'Continue, because remaining benefit exceeds remaining cost by $30,000',
  [('Stop, because the project is over budget by $90,000', 'The $120,000 already spent is a sunk cost and does not change the choice.'), ('Stop, because total cost exceeds the benefit', 'Sunk cost should not decide; compare what is still to spend with the benefit still to gain.'), ('Continue, because $120,000 has already been spent', 'Sunk cost is not a reason to continue; the remaining benefit is.')],
  'Compare remaining cost ($60,000) with remaining benefit ($90,000); the sunk $120,000 is irrelevant.', calc='90,000 - 60,000')
N('V', 'Review cadence', 'Apply', 'easy', 'A coach holds a 40-minute review for each of 18 projects every other week for 50 weeks. How many review hours is that in a year?', num(18 * 40 * 25 // 60),
  [(num(18 * 40 * 50 // 60), 'That treats the reviews as weekly.'), (num(18 * 40 * 25), 'That leaves the total in minutes.'), (num(18 * 25), 'That treats each review as one hour.')],
  '25 review cycles x 18 projects x 40 minutes = 18,000 minutes = 300 hours.', calc='18 x 40 x 25 / 60')

# ================= VI Advanced data management and analytic methods (computed)
# --- gage R&R (5)
for rep, repro, part in [(0.0004, 0.0001, 0.0095), (0.0009, 0.0016, 0.0075)]:
    grr = rep + repro; tot = grr + part
    N('VI', 'Gage R&R: percent study variation', 'Apply', 'hard', 'A gage study gives variance components: repeatability %s, reproducibility %s, part-to-part %s. What is the gage R&R as a percentage of total study variation?' % (rep, repro, part), pct(math.sqrt(grr / tot)),
      [(pct(grr / tot), 'That is percent contribution, which uses variances.'), (pct(math.sqrt(rep / tot)), 'That is repeatability only.'), (pct(math.sqrt(part / tot)), 'That is the part-to-part share.')],
      'Percent study variation uses standard deviations: square root of gage variance over total variance.', calc='sqrt(%.4f / %.4f)' % (grr, tot))
    N('VI', 'Gage R&R: distinct categories', 'Apply', 'hard', 'A gage study gives repeatability %s, reproducibility %s and part-to-part %s as variances. What is the number of distinct categories (truncated to a whole number)?' % (rep, repro, part), str(int(1.41 * math.sqrt(part / grr))),
      [(str(int(math.sqrt(part / grr))), 'That omits the 1.41 factor.'), (str(int(1.41 * math.sqrt(grr / part))) , 'That inverts the ratio.'), (str(int(1.41 * part / grr)), 'That uses variances instead of standard deviations.')],
      'ndc = 1.41 x (part standard deviation / gage standard deviation).', calc='%.2f' % (1.41 * math.sqrt(part / grr)))
tol = 0.5; rep, repro = 0.0004, 0.0001
N('VI', 'Gage R&R: percent tolerance', 'Apply', 'hard', 'The gage standard deviation (repeatability and reproducibility combined) is %.5f and the tolerance is %.1f. Using a 6 sigma spread, what is the gage R&R as a percent of tolerance?' % (math.sqrt(rep + repro), tol), pct(6 * math.sqrt(rep + repro) / tol),
  [(pct(math.sqrt(rep + repro) / tol), 'That omits the 6 sigma spread.'), (pct(3 * math.sqrt(rep + repro) / tol), 'That uses a 3 sigma spread.'), (pct(6 * (rep + repro) / tol), 'That uses the variance, not the standard deviation.')],
  'Percent tolerance is six gage standard deviations over the tolerance.', calc='6 x %.4f / %.1f' % (math.sqrt(rep + repro), tol))
# --- capability (4)
for mu, sd, lsl, usl in [(50.4, 0.8, 47, 53), (10.12, 0.05, 9.9, 10.3), (200, 4, 185, 215)]:
    cp = (usl - lsl) / (6 * sd); cpk = min(usl - mu, mu - lsl) / (3 * sd)
    N('VI', 'Cpk', 'Apply', 'medium', 'A stable normal process has mean %s, standard deviation %s and specification limits %s to %s. What is Cpk?' % (mu, sd, lsl, usl), f2(cpk),
      [(f2(cp), 'That is Cp, which ignores centring.'), (f2(max(usl - mu, mu - lsl) / (3 * sd)), 'That uses the farther limit; Cpk uses the nearer.'), (f2(min(usl - mu, mu - lsl) / (6 * sd)), 'That uses six standard deviations on one side.')],
      'Cpk is the distance to the nearer limit over three standard deviations.', calc='%.3f' % cpk) if abs(cp - cpk) > 0.05 else None
N('VI', 'Defect rate from Cpk', 'Apply', 'hard', 'A centred normal process has Cpk = 1.33 with limits at both ends. About what fraction of output is outside the specification?', '%.0f ppm' % (2 * ss.norm.sf(3 * 1.33) * 1e6),
  [('%.0f ppm' % (ss.norm.sf(3 * 1.33) * 1e6), 'That counts one tail only; a centred process has two.'), ('%.0f ppm' % (2 * ss.norm.sf(1.33) * 1e6), 'That uses Cpk as the z value instead of 3 x Cpk.'), ('%.0f ppm' % (2 * ss.norm.sf(3 * 1.0) * 1e6), 'That corresponds to Cpk of 1.00.')],
  'The nearer limit is 3 x Cpk = 4 standard deviations away.', calc='z = 3.99')
p50, p99, p01 = 100, 118, 91; usl, lsl = 130, 80
ppk = min((usl - p50) / (p99 - p50), (p50 - lsl) / (p50 - p01))
N('VI', 'Percentile Ppk', 'Apply', 'hard', 'A skewed process has median %d, 99.865th percentile %d and 0.135th percentile %d. Limits are %d and %d. Using the percentile method, what is Ppk?' % (p50, p99, p01, lsl, usl), f2(ppk),
  [(f2((usl - lsl) / (p99 - p01)), 'That is the percentile Pp, which ignores centring.'), (f2(max((usl - p50) / (p99 - p50), (p50 - lsl) / (p50 - p01))), 'That uses the larger of the two sides.'), (f2(min(usl - p50, p50 - lsl) / (3 * 5.0)), 'That assumes normality with an invented standard deviation.')],
  'Use the median and the one-sided percentile spreads: the smaller ratio is Ppk.', calc='%.3f and %.3f' % ((usl - p50) / (p99 - p50), (p50 - lsl) / (p50 - p01)))
N('VI', 'Short-run Z chart', 'Apply', 'medium', 'A short-run chart standardizes each reading as (x minus the part target) over the part\u2019s standard deviation. Part A has target 20 and standard deviation 0.5, and a reading of 21. What is the plotted value?', '2.0',
  [('1.0', 'That subtracts but does not divide by the standard deviation.'), ('0.5', 'That divides the deviation by 2 rather than by 0.5.'), ('42.0', 'That divides the reading by the standard deviation.')],
  'z = (21 - 20) / 0.5 = 2.0.', calc='(21 - 20) / 0.5')
# --- regression (8)
for sst, sse, n, k in [(480, 120, 30, 3), (250, 90, 24, 2)]:
    r2 = 1 - sse / sst; adj = 1 - (1 - r2) * (n - 1) / (n - k - 1)
    N('VI', 'R squared', 'Apply', 'easy', 'A regression has total sum of squares %d and error sum of squares %d. What is R squared?' % (sst, sse), f3(r2),
      [(f3(sse / sst), 'That is the unexplained share.'), (f3(sst / sse), 'That is a ratio greater than 1.'), (f3(math.sqrt(r2)), 'That is the correlation, not R squared.')],
      'R squared is one minus error over total sum of squares.', calc='1 - %d / %d' % (sse, sst))
    N('VI', 'Adjusted R squared', 'Apply', 'hard', 'A regression with n = %d and %d predictors has R squared %.3f. What is adjusted R squared?' % (n, k, r2), f3(adj),
      [(f3(r2), 'That is unadjusted R squared.'), (f3(1 - (1 - r2) * (n - 1) / (n - k)), 'That omits the intercept from the degrees of freedom.'), (f3(1 - (1 - r2) * (n - k - 1) / (n - 1)), 'That inverts the degrees-of-freedom ratio.')],
      'Adjusted R squared = 1 - (1 - R2)(n - 1)/(n - k - 1).', calc='%.4f' % adj)
for r2j in [0.80, 0.92]:
    N('VI', 'Variance inflation factor', 'Apply', 'medium', 'Regressing one predictor on the others gives R squared of %.2f. What is its variance inflation factor?' % r2j, f1(1 / (1 - r2j)),
      [(f1(1 / r2j), 'That divides by R squared instead of 1 - R squared.'), (f1(1 - r2j), 'That is the tolerance, the inverse of the VIF.'), (f1(1 / (1 - r2j) ** 2), 'That squares the denominator.')],
      'VIF = 1 / (1 - R2).', calc='1 / (1 - %.2f)' % r2j)
b0, b1, b2 = 12.0, 2.5, -0.8
N('VI', 'Regression prediction', 'Apply', 'easy', 'A fitted model is y = %.1f + %.1f x1 %s %.1f x2. What is the prediction at x1 = 4 and x2 = 10?' % (b0, b1, '-', abs(b2)), f1(b0 + b1 * 4 + b2 * 10),
  [(f1(b0 + b1 * 4 + abs(b2) * 10), 'That adds the negative term.'), (f1(b1 * 4 + b2 * 10), 'That omits the intercept.'), (f1(b0 + b1 + b2), 'That sets x1 and x2 to 1.')], 'Substitute into the equation.', calc='12 + 10 - 8')
N('VI', 'Coefficient t statistic', 'Apply', 'medium', 'A coefficient is estimated at 3.6 with a standard error of 0.9. What is its t statistic?', '4.0',
  [('0.25', 'That divides the standard error by the estimate.'), ('3.24', 'That multiplies the two.'), ('2.7', 'That subtracts the standard error.')], 't = estimate / standard error.', calc='3.6 / 0.9')
msr, mse = 84.0, 12.0
N('VI', 'Regression F statistic', 'Apply', 'medium', 'A regression table gives mean square regression %.0f and mean square error %.0f. What is the F statistic?' % (msr, mse), '7.0',
  [('0.14', 'That divides error by regression.'), ('96', 'That adds the two mean squares.'), ('72', 'That subtracts the two mean squares.')], 'F is mean square regression divided by mean square error.', calc='84 / 12')
# --- DOE (7)
for k, p in [(5, 2), (6, 1), (7, 3)]:
    N('VI', 'Design size', 'Apply', 'easy', 'How many runs are in a two-level 2^(%d-%d) fractional factorial (one replicate, no centre points)?' % (k, p), str(2 ** (k - p)),
      [(str(2 ** k), 'That is the full factorial size.'), (str(2 ** p), 'That is the number of fraction levels only.'), (str(2 * (k - p)), 'That multiplies instead of exponentiating.')],
      'Runs = 2 raised to (factors - generators).', calc='2^%d' % (k - p))
N('VI', 'Aliasing', 'Apply', 'medium', 'In a 2^(5-1) design with defining relation I = ABCDE, what is the main effect A aliased with?', 'The four-factor interaction BCDE',
  [('The two-factor interaction BC', 'That is aliased with ADE.'), ('The three-factor interaction BCD', 'That is aliased with AE.'), ('Nothing, because the design is a half fraction', 'Every effect in a fraction has an alias.')], 'Multiply A by the defining word: A x ABCDE = BCDE.', calc='A x ABCDE')
N('VI', 'Resolution', 'Apply', 'medium', 'A 2^(6-2) design has defining relation I = ABCE = BCDF = ADEF. What is its resolution?', 'IV',
  [('III', 'The shortest word has four letters, not three.'), ('V', 'The shortest word has four letters, not five.'), ('VI', 'Resolution equals the shortest word, which is four.')], 'Resolution is the length of the shortest word in the defining relation.', calc='ABCE has 4 letters')
for lo, hi in [((62, 64, 61, 65), (74, 71, 76, 75)), ((15.2, 14.8, 15.6, 15.0), (18.4, 17.8, 18.9, 18.1))]:
    e = np.mean(hi) - np.mean(lo)
    N('VI', 'Main effect estimate', 'Apply', 'easy', 'Four runs at the low level of factor A averaged %.2f and four runs at the high level averaged %.2f. What is the estimated main effect of A?' % (np.mean(lo), np.mean(hi)), '%+.2f' % e,
      [('%+.2f' % (e / 2), 'That is the coefficient (half effect), not the effect.'), ('%+.2f' % ((np.mean(lo) + np.mean(hi)) / 2), 'That is the overall mean.'), ('%+.2f' % -e, 'The sign is reversed.')], 'Effect is mean at high minus mean at low.', calc='%.3f' % e)
N('VI', 'Centre points', 'Apply', 'hard', 'A 2^3 design with 4 centre points is run once. How many runs in total?', '12',
  [('8', 'That omits the centre points.'), ('16', 'That doubles the factorial portion.'), ('4', 'That counts only the centre points.')], '8 corner runs plus 4 centre runs.', calc='8 + 4')
# --- logistic (3)
b0, b1 = -4.0, 0.08
N('VI', 'Logistic probability', 'Apply', 'hard', 'A logistic model for failure has logit = %.1f + %.2f x temperature. What is the probability of failure at 60 degrees?' % (b0, b1), f2(1 / (1 + math.exp(-(b0 + b1 * 60)))),
  [(f2(b0 + b1 * 60), 'That is the logit, not the probability.'), (f2(math.exp(b0 + b1 * 60)), 'That is the odds, not the probability.'), (f2(1 - 1 / (1 + math.exp(-(b0 + b1 * 60)))), 'That is the probability of no failure.')],
  'Compute the logit and convert: p = 1 / (1 + e^-logit).', calc='logit = %.2f' % (b0 + b1 * 60))
N('VI', 'Odds ratio', 'Apply', 'medium', 'A logistic regression coefficient for a binary factor is 0.69. About how much does the factor multiply the odds of the outcome?', f1(math.exp(0.69)),
  [('0.7', 'That treats the coefficient as the multiplier.'), (f1(0.69 * 2), 'That doubles the coefficient.'), (f1(1 / math.exp(0.69)), 'That is the multiplier in the opposite direction.')], 'The odds ratio is e raised to the coefficient.', calc='e^0.69')
# --- reliability (4)
eta, beta = 1000.0, 2.0
for t in [500, 800]:
    r = math.exp(-(t / eta) ** beta)
    N('VI', 'Weibull reliability', 'Apply', 'medium', 'A component life follows a Weibull with shape %d and scale %d hours. What is the reliability at %d hours?' % (beta, eta, t), f3(r),
      [(f3(1 - r), 'That is the probability of failing by that time.'), (f3(math.exp(-(t / eta))), 'That omits the shape exponent.'), (f3(math.exp(-(t / eta) ** (1 / beta))), 'That inverts the shape exponent.')],
      'R(t) = exp(-(t / scale)^shape).', calc='exp(-(%d/%d)^2)' % (t, eta))
b10 = eta * (-math.log(0.9)) ** (1 / beta)
N('VI', 'B10 life', 'Apply', 'hard', 'A Weibull life has shape 2 and scale 1,000 hours. What is the B10 life (time by which 10 percent have failed)?', '%.0f hours' % b10,
  [('{:,.0f} hours'.format(eta * (-math.log(0.1)) ** (1 / beta)), 'That uses 10 percent reliability, not 10 percent failed.'), ('%.0f hours' % (eta * 0.1), 'That takes 10 percent of the scale.'), ('%.0f hours' % (eta * (-math.log(0.9))), 'That omits the shape exponent.')],
  'Solve R = 0.90: t = scale x (-ln 0.9)^(1/shape).', calc='%.1f' % b10)
rs = (0.95, 0.90, 0.98)
N('VI', 'System reliability', 'Apply', 'medium', 'Three components in series have reliabilities %s. What is the system reliability?' % ', '.join(str(x) for x in rs), f3(rs[0] * rs[1] * rs[2]),
  [(f3(1 - (1 - rs[0]) * (1 - rs[1]) * (1 - rs[2])), 'That is the parallel formula.'), (f3(sum(rs) / 3), 'That averages; series reliabilities multiply.'), (f3(min(rs)), 'That is only the weakest part and ignores the others.')],
  'Series reliability is the product.', calc='%.4f' % (rs[0] * rs[1] * rs[2]))
rp = (0.90, 0.85)
N('VI', 'Parallel reliability', 'Apply', 'medium', 'Two redundant units in parallel have reliabilities %s and %s. What is the system reliability?' % rp, f3(1 - (1 - rp[0]) * (1 - rp[1])),
  [(f3(rp[0] * rp[1]), 'That is the series formula.'), (f3(max(rp)), 'That ignores the benefit of the second unit.'), (f3((rp[0] + rp[1]) / 2), 'That averages the two.')],
  'Parallel reliability is one minus the product of the failure probabilities.', calc='1 - 0.10 x 0.15')
# --- queues (3)
for lam, mu in [(8, 10), (45, 60)]:
    rho = lam / mu
    N('VI', 'M/M/1 queue', 'Apply', 'hard', 'Jobs arrive at %d an hour and a single server completes %d an hour (exponential times). What is the average number of jobs in the whole system?' % (lam, mu), f2(rho / (1 - rho)),
      [(f2(rho ** 2 / (1 - rho)), 'That is the average number waiting in queue, not in the system.'), (f2(rho), 'That is the utilization.'), (f2(1 / (mu - lam)), 'That is the time in the system in hours.')],
      'L = rho / (1 - rho) with rho = arrival rate over service rate.', calc='rho = %.2f' % rho)
lam, mu = 8, 10
N('VI', 'M/M/1 waiting time', 'Apply', 'hard', 'Jobs arrive at 8 an hour and one server completes 10 an hour. What is the average time a job spends in the system, in minutes?', '30.0',
  [('24.0', 'That is the time waiting in the queue only.'), ('6.0', 'That is the service time only.'), ('7.5', 'That is the average time between arrivals.')], 'W = 1 / (mu - lambda) = 0.5 hour.', calc='60 / (10 - 8)')
# --- LP (1) tolerance (2) nested (1) autocorr (2) QFD (1) propagation (2) sample (1)
corners = [(0, 0), (40, 0), (30, 20), (0, 30)]
vals = [(3 * x + 4 * y, (x, y)) for x, y in corners]; best = max(vals)
N('VI', 'Linear programming', 'Apply', 'medium', 'A feasible region has corner points (0,0), (40,0), (30,20) and (0,30). The objective is to maximise 3x + 4y. At which corner is it maximised?', '(%d, %d), value %d' % (best[1][0], best[1][1], best[0]),
  [('(%d, %d), value %d' % (c[1][0], c[1][1], c[0]), 'That corner gives a lower value.') for c in sorted(vals)[:3] if c != best][:3], 'Evaluate the objective at each corner; the optimum of a linear program is at a corner.', calc=str(vals))
parts = [0.10, 0.15, 0.20]
N('VI', 'Tolerance stack', 'Apply', 'medium', 'Three parts have tolerances of %s. What is the worst-case stack tolerance?' % ', '.join('\u00b1' + str(x) for x in parts), '\u00b1%.2f' % sum(parts),
  [('\u00b1%.2f' % math.sqrt(sum(x * x for x in parts)), 'That is the root-sum-square, which is statistical, not worst case.'), ('\u00b1%.2f' % (sum(parts) / 3), 'That is the average tolerance.'), ('\u00b1%.2f' % (sum(parts) * 2), 'That doubles the sum.')],
  'Worst case adds the tolerances.', calc=str(sum(parts)))
N('VI', 'Statistical tolerance stack', 'Apply', 'hard', 'Three independent parts have tolerances of %s. Using root-sum-square, what is the stack tolerance?' % ', '.join('\u00b1' + str(x) for x in parts), '\u00b1%.3f' % math.sqrt(sum(x * x for x in parts)),
  [('\u00b1%.3f' % sum(parts), 'That is the worst case sum.'), ('\u00b1%.3f' % (sum(x * x for x in parts)), 'That is the sum of squares without the root.'), ('\u00b1%.3f' % max(parts), 'That is the largest single tolerance.')],
  'Root-sum-square of independent tolerances.', calc='sqrt(0.01 + 0.0225 + 0.04)')
vp = [('Plant to plant', 2.0), ('Line within plant', 5.0), ('Shift within line', 1.0), ('Within shift', 12.0)]; tot = sum(v for _, v in vp)
N('VI', 'Components of variance', 'Apply', 'medium', 'A nested study gives variance components: %s. What percent of total variance is the line-within-plant component?' % ', '.join('%s %.1f' % x for x in vp), pct(5 / tot, 0),
  [(pct(12 / tot, 0), 'That is the within-shift share.'), (pct(2 / tot, 0), 'That is the plant-to-plant share.'), (pct(5 / 12, 0), 'That divides by one component instead of the total.')],
  'Component over the sum of all components.', calc='5 / %.0f' % tot)
N('VI', 'Autocorrelation forecast', 'Apply', 'medium', 'A stable series has mean 100 and lag-1 autocorrelation 0.6 and follows a first-order autoregressive model. The latest value is 110. What is the one-step forecast?', '106.0',
  [('110.0', 'That repeats the last value, ignoring the pull back toward the mean.'), ('100.0', 'That ignores the autocorrelation.'), ('116.0', 'That moves away from the mean rather than toward it.')], 'Forecast = mean + phi x (last - mean).', calc='100 + 0.6 x 10')
N('VI', 'Durbin-Watson', 'Apply', 'medium', 'Residuals have a lag-1 autocorrelation of 0.5. Approximately what is the Durbin-Watson statistic?', '1.0',
  [('2.0', 'That corresponds to no autocorrelation.'), ('0.5', 'That is the autocorrelation itself.'), ('3.0', 'That would indicate negative autocorrelation.')], 'DW is about 2 (1 - r).', calc='2 x (1 - 0.5)')
imp = [5, 3, 4]; rel = [9, 3, 1]
N('VI', 'QFD scoring', 'Apply', 'medium', 'Customer needs have importance %s. One design feature relates to them with strengths 9, 3 and 1. What is the feature\u2019s technical importance score?' % imp, str(sum(i * r for i, r in zip(imp, rel))),
  [(str(sum(imp) + sum(rel)), 'That adds instead of multiplying.'), (str(sum(rel)), 'That ignores importance.'), (str(sum(imp) * 9), 'That treats every relationship as strong.')], 'Sum importance times relationship strength.', calc='45 + 9 + 4')
N('VI', 'Propagation of error', 'Apply', 'hard', 'A result is the sum of two independent measurements with standard deviations 3 and 4. What is the standard deviation of the sum?', '5.0',
  [('7.0', 'That adds standard deviations; variances add.'), ('25.0', 'That is the variance.'), ('3.5', 'That is the average of the two.')], 'Add variances: 9 + 16 = 25; take the root.', calc='sqrt(25)')
N('VI', 'Sample size for a mean', 'Apply', 'hard', 'A standard deviation of 12 is assumed. How many readings are needed to estimate the mean within \u00b13 at 95 percent confidence (z = 1.96)? Round up.', str(math.ceil((1.96 * 12 / 3) ** 2)),
  [(str(math.ceil(1.96 * 12 / 3)), 'That omits the square.'), (str(math.ceil((12 / 3) ** 2)), 'That omits the 1.96.'), (str(math.ceil((1.96 * 3 / 12) ** 2)), 'That inverts the ratio.')], 'n = (z x sigma / E)^2.', calc='(1.96 x 12 / 3)^2')
