"""Black Belt bank, families for the twelve newest lessons (nonparametric tests, regression, response surface, power, after the ANOVA,
pull and kanban, mistake-proofing and the constraint, reliability, design selection, cost of quality, Box-Cox, nested designs) and the
extended probability and training lessons. Original wording and numbers; every answer is computed in code. Machine-checked only."""
from bank_black_lib import *
import numpy as np
from scipy import stats as S

# ---------------- VI Analyze
A_, B_ = [41.2, 38.5, 44.0, 47.3], [36.1, 39.8, 35.2, 37.4, 40.6]
allv = sorted(A_ + B_); rk = S.rankdata(A_ + B_); WA = float(sum(rk[:4])); WB = float(sum(rk[4:]))
assert WA + WB == 45
N('VI', 'Rank-sum test', 'Apply', 'medium', 'Two machines give these weights. Machine A: %s. Machine B: %s. All nine values are ranked together from smallest to largest. What is the sum of the ranks of machine A?' % (', '.join(map(str, A_)), ', '.join(map(str, B_))),
  '%g' % WA, [('%g' % WB, 'That is the rank sum of machine B.'), ('%g' % sum(range(1, 5)), 'That is the smallest four ranks, 1 to 4, not the ranks of the machine A values.'), ('%g' % (WA + 4), 'That is the right idea with one rank mis-assigned.')], 'Rank all nine values together and add the ranks that belong to machine A.', calc='ranks of A: %s' % [float(x) for x in rk[:4]])
n_pairs, n_better = 14, 11
p_sign = 2 * float(S.binom.sf(n_better - 1, n_pairs, 0.5))
N('VI', 'Sign test', 'Apply', 'hard', 'Fourteen operators are timed before and after a change. Eleven are faster, three are slower and none are tied. What is the two-sided p value of the exact sign test?', '%.3f' % p_sign,
  [('%.3f' % (p_sign / 2), 'That is the one-sided value; a two-sided test doubles it.'), ('%.3f' % (11 / 14), 'That is the proportion faster, not a p value.'), ('%.3f' % (2 * float(S.binom.sf(n_better, n_pairs, 0.5))), 'That counts only the outcomes beyond eleven and misses eleven itself.')],
  'Under no change, each operator is faster with probability 0.5. Add the binomial probabilities for 11 or more of 14 and double it.', calc='2 x P(X >= 11), n = 14, p = 0.5')
n_, k_, r2 = 36, 5, 0.78; adj = 1 - (1 - r2) * (n_ - 1) / (n_ - k_ - 1)
N('VI', 'Adjusted R squared', 'Apply', 'medium', 'A multiple regression with %d observations and %d predictors has R squared = %.2f. What is the adjusted R squared?' % (n_, k_, r2), '%.3f' % adj,
  [('%.3f' % r2, 'That is the unadjusted value.'), ('%.3f' % (1 - (1 - r2) * (n_ - 1) / (n_ - k_)), 'That uses n minus k instead of n minus k minus 1.'), ('%.3f' % (1 - (1 - r2) * n_ / (n_ - k_ - 1)), 'That uses n instead of n minus 1 in the numerator.')],
  'Adjusted R squared is 1 minus (1 - R squared)(n - 1)/(n - k - 1).', calc='1 - 0.22 x 35/30')
r2j = 0.92; vif = 1 / (1 - r2j)
N('VI', 'Collinearity', 'Apply', 'easy', 'When one predictor is regressed on the other predictors, R squared is %.2f. What is its variance inflation factor?' % r2j, '%.1f' % vif,
  [('%.2f' % (1 / r2j), 'That divides by R squared instead of by 1 minus R squared.'), ('%.1f' % (1 - r2j), 'That is the tolerance, the reciprocal of the VIF.'), ('%.1f' % (r2j * 100 / 10), 'That is not a formula for the VIF.')],
  'VIF = 1 / (1 - R squared of that predictor on the others).', calc='1 / 0.08')
coef = 0.55; orr = float(np.exp(coef))
N('VI', 'Logistic regression', 'Apply', 'medium', 'In a logistic model for scrap, the coefficient for a one-hour increase in oven time is %.2f. By what factor do the odds of scrap change for one extra hour?' % coef, '%.2f' % orr,
  [('%.2f' % coef, 'That is the change in the log odds, not in the odds.'), ('%.2f' % (1 + coef), 'The odds do not change additively by 1 plus the coefficient.'), ('%.2f' % np.exp(-coef), 'That is the factor for a one-hour decrease.')],
  'Exponentiate the coefficient to get the odds ratio.', calc='exp(0.55)')
sd_, dl, a_, pw = 5.0, 4.0, 0.05, 0.90; n_pg = 2 * ((S.norm.ppf(1 - a_ / 2) + S.norm.ppf(pw)) * sd_ / dl) ** 2
N('VI', 'Sample size', 'Apply', 'hard', 'How many in each group are needed to detect a difference of %g between two means, with a standard deviation of %g, a two-sided alpha of 0.05 and 90 percent power? (z method, rounded up)' % (dl, sd_), '%d' % math.ceil(n_pg),
  [('%d' % math.ceil(n_pg / 2), 'That is half the answer; the formula has a factor of 2 for two groups.'), ('%d' % math.ceil(2 * ((S.norm.ppf(1 - a_ / 2) + S.norm.ppf(0.8)) * sd_ / dl) ** 2), 'That is the figure for 80 percent power.'), ('%d' % math.ceil(2 * ((S.norm.ppf(1 - a_ / 2) + S.norm.ppf(pw)) * dl / sd_) ** 2), 'That swaps the standard deviation and the difference.')],
  'n per group = 2 (z alpha/2 + z beta)^2 sigma^2 / delta^2, rounded up.', calc='2 (1.960 + 1.282)^2 x 25/16 = %.1f' % n_pg)
n_p, m_p, s_p = 12, 80.0, 3.0; t_p = S.t.ppf(0.975, n_p - 1); hw_p = t_p * s_p * math.sqrt(1 + 1 / n_p); hw_c = t_p * s_p / math.sqrt(n_p)
N('VI', 'Prediction interval', 'Apply', 'hard', 'Twelve parts have a mean of %g and a standard deviation of %g. What is the half-width of the 95 percent prediction interval for the next single part?' % (m_p, s_p), '%.2f' % hw_p,
  [('%.2f' % hw_c, 'That is the confidence interval for the mean, which leaves out the new part\'s own variation.'), ('%.2f' % (1.96 * s_p), 'That uses z and ignores the uncertainty in the estimates.'), ('%.2f' % (t_p * s_p), 'That omits the 1/n term under the root.')],
  'Half-width = t x s x sqrt(1 + 1/n).', calc='%.3f x 3 x sqrt(1 + 1/12)' % t_p)
k_g = 5; m_c = k_g * (k_g - 1) // 2
N('VI', 'Multiple comparisons', 'Apply', 'easy', 'All pairs of %d machine means are compared. With a Bonferroni correction to hold the family error at 0.05, what significance level does each comparison use?' % k_g, '%.3f' % (0.05 / m_c),
  [('0.050', 'That is the unadjusted level.'), ('%.3f' % (0.05 / k_g), 'That divides by the number of machines, not the number of pairs.'), ('%.4f' % (0.05 / m_c / 2), 'That splits the level in half a second time.')],
  'There are 10 pairs; divide 0.05 by 10.', calc='0.05 / 10')
mse, nn_, kk, df_e = 5.0, 8, 4, 28; q = float(S.studentized_range.ppf(0.95, kk, df_e)); hsd = q * math.sqrt(mse / nn_)
N('VI', 'Tukey comparisons', 'Apply', 'hard', 'A one-way study has %d machines with %d readings each and a mean square error of %g on %d degrees of freedom. The studentized range value q is %.2f. What is the Tukey limit for a difference between two means?' % (kk, nn_, mse, df_e, q), '%.2f' % hsd,
  [('%.2f' % (q * math.sqrt(2 * mse / nn_)), 'That uses the standard error of a difference, which Tukey\'s q already allows for.'), ('%.2f' % (q * mse / nn_), 'That is missing the square root.'), ('%.2f' % (S.t.ppf(0.975, df_e) * math.sqrt(2 * mse / nn_)), 'That is the unadjusted t limit for one comparison.')],
  'HSD = q x sqrt(MSE / n).', calc='%.3f x sqrt(5/8)' % q)
C('VI', 'Nonparametric tests', 'Understand', 'medium', 'Three independent groups of skewed data are to be compared and a transformation does not help. Which test fits?', 'Kruskal-Wallis',
  ['Paired t test', 'Sign test on one sample', 'Two-sample rank-sum test'], 'Kruskal-Wallis ranks all values and compares three or more independent groups without assuming normality.',
  ['A paired t test needs paired data and normal differences.', 'The sign test handles one sample or matched pairs, not three independent groups.', 'The rank-sum test compares only two groups.'])
C('VI', 'Regression diagnostics', 'Understand', 'medium', 'A point has a large Cook\'s distance. What does that tell you?', 'Removing it would change the fitted model noticeably',
  ['It is certainly a data entry error', 'It lies exactly on the fitted line', 'It has no effect on the slope'], 'Cook\'s distance combines leverage and residual size to show how much the fit depends on one point.',
  ['A large value flags a point to investigate, not a proven error.', 'A point on the line with small leverage would have a small distance.', 'A large distance means the point does influence the coefficients.'])
C('VI', 'Equivalence testing', 'Understand', 'hard', 'A supplier claims a new material is equivalent to the old one. Which question does a TOST equivalence test answer?', 'Is the difference smaller than a stated margin in both directions?',
  ['Is the difference exactly zero?', 'Is the new material better?', 'Are the variances equal?'], 'Equivalence reverses the burden: two one-sided tests show the difference lies inside a margin you set in advance.',
  ['A test for no difference cannot prove the difference is exactly zero.', 'Equivalence is about similarity, not superiority.', 'Equal variances are a separate question.'])
C('VI', 'Unequal variances', 'Apply', 'medium', 'Machine fill variances differ by a factor of four across four machines. Which analysis is sensible?', 'Welch\'s ANOVA, with Games-Howell comparisons',
  ['Ordinary ANOVA with Tukey comparisons', 'A paired t test', 'Combine all machines into one sample'], 'Welch\'s method does not assume equal variances, and Games-Howell is the matching follow-up.',
  ['Tukey assumes equal variances, which the data contradict.', 'The machines are not paired.', 'Pooling hides the difference you are testing.'])
mtbf_h, units_t, fails_t = None, 6, 2; tot_t = 250.0 * 4 + 80.0 + 130.0; mtbf_c = tot_t / fails_t
N('VI', 'Reliability, MTBF', 'Apply', 'medium', 'Six units are tested. Four run the full 250 hours without failing. One fails at 80 hours and one at 130 hours. Assuming a constant failure rate, what is the MTBF estimate?', '%g hours' % mtbf_c,
  [('%.0f hours' % ((80 + 130) / 2), 'That averages only the failure times and ignores the unit-hours that survived.'), ('%.0f hours' % (tot_t / units_t), 'That divides by units, not by failures.'), ('%.0f hours' % (1000 / fails_t), 'That counts only the four survivors\' hours.')],
  'MTBF = total unit-hours on test / number of failures.', calc='(4 x 250 + 80 + 130) / 2')
mtbf2, mttr = 400.0, 12.0; av = mtbf2 / (mtbf2 + mttr)
N('VI', 'Availability', 'Apply', 'easy', 'A machine has an MTBF of %g hours and an MTTR of %g hours. What is its inherent availability?' % (mtbf2, mttr), '%.3f' % av,
  [('%.3f' % (1 - mttr / mtbf2), 'That subtracts the ratio and overstates availability.'), ('%.3f' % (mttr / (mtbf2 + mttr)), 'That is the unavailability.'), ('%.3f' % (mtbf2 / mttr / 100), 'That is not a formula for availability.')],
  'Availability = MTBF / (MTBF + MTTR).', calc='400 / 412')
rs = [0.97, 0.92, 0.95]; rser = float(np.prod(rs)); rpar = 1 - (1 - 0.90) ** 3
N('VI', 'System reliability', 'Apply', 'medium', 'Three components in series have reliabilities %s. What is the system reliability?' % ', '.join('%.2f' % r for r in rs), '%.3f' % rser,
  [('%.3f' % min(rs), 'That is the weakest link; the system is lower still because all three must work.'), ('%.3f' % (sum(rs) / 3), 'That averages the three, which ignores that they depend on one another.'), ('%.3f' % (1 - float(np.prod([1 - r for r in rs]))), 'That is the parallel formula.')],
  'In series, multiply the reliabilities.', calc='0.97 x 0.92 x 0.95')
N('VI', 'Redundancy', 'Apply', 'medium', 'Three identical units, each with reliability 0.90, are arranged in parallel and the system works if any one works. What is the system reliability?', '%.3f' % rpar,
  [('%.3f' % (0.9 ** 3), 'That is the series value.'), ('%.3f' % (1 - 0.1 * 3), 'That subtracts the failure probabilities instead of multiplying them.'), ('%.3f' % (1 - 0.1 ** 2), 'That counts only two units.')],
  'The system fails only if all three fail: 1 - 0.1^3.', calc='1 - 0.1^3')
C('VI', 'Bathtub curve', 'Understand', 'easy', 'A product shows a falling failure rate over its first weeks. Which part of the bathtub curve is this, and which action fits?', 'Early failures; burn-in or tighter process control',
  ['Wear-out; scheduled replacement', 'Useful life; preventive greasing', 'Random failures; do nothing'], 'A falling hazard at the start is infant mortality, usually from defects in assembly or components.',
  ['Wear-out is a rising rate late in life.', 'The useful-life period has a roughly constant rate.', 'A falling rate is a pattern worth acting on.'])

# ---------------- VII Improve
cf_k, nfac = 3, 3; ccd_runs = 2 ** nfac + 2 * nfac + 5; alpha4 = (2 ** 3) ** 0.25
N('VII', 'Central composite design', 'Apply', 'easy', 'A central composite design for three factors uses a full 2^3 factorial, the axial points and 5 centre points. How many runs is that?', '%d' % ccd_runs,
  [('%d' % (2 ** nfac + 2 * nfac), 'That leaves out the centre points.'), ('%d' % (3 ** 3), 'That is a full three-level factorial.'), ('%d' % (2 ** nfac + 5), 'That leaves out the axial points.')],
  'Factorial 8, axial 6 (two for each factor) and 5 centre points.', calc='8 + 6 + 5')
N('VII', 'Rotatable design', 'Apply', 'medium', 'For a rotatable central composite design built on a full 2^3 factorial, what is the axial distance alpha?', '%.2f' % alpha4,
  [('%.2f' % (3 ** 0.5), 'That is the square root of the number of factors, which is the spherical design, not the rotatable one.'), ('1.00', 'That is a face-centred design, where the axial points sit on the cube faces.'), ('%.2f' % (8 ** 0.5), 'That takes the square root instead of the fourth root of the factorial points.')],
  'Alpha = (number of factorial runs)^(1/4).', calc='8^(1/4)')
b1, b11 = 4.8, -1.2; xstar = -b1 / (2 * b11)
N('VII', 'Stationary point', 'Apply', 'medium', 'A fitted curve for one factor in coded units is y = 60 + %.1f x %s %.1f x^2. At what coded value of x is y at its maximum?' % (b1, '-', abs(b11)), '%.1f' % xstar,
  [('%.1f' % (-b1 / b11), 'That forgets the factor of 2 in the derivative.'), ('%.1f' % (b1 / (2 * b11)), 'That has the wrong sign.'), ('%.1f' % (b1 / abs(b11) / 4), 'That is not the solution of the derivative equal to zero.')],
  'Set the slope b1 + 2 b11 x to zero and solve.', calc='-4.8 / (2 x -1.2)')
C('VII', 'Steepest ascent', 'Understand', 'medium', 'Why is a path of steepest ascent used before a response surface design?', 'To move quickly toward the region where the response improves, then fit a curved model there',
  ['To prove the model has curvature', 'To replace the confirmation run', 'To remove the need for centre points'], 'The first-order model suggests a direction; curvature matters near the optimum, so a quadratic design is run there.',
  ['Curvature is checked with centre points or a second-order design.', 'A confirmation run is still needed.', 'Centre points are still how curvature is detected.'])
dem, lt_, cq_, al_ = 48.0, 0.75, 8, 0.25; kan = math.ceil(dem * lt_ * (1 + al_) / cq_)
N('VII', 'Kanban sizing', 'Apply', 'medium', 'A part is used at %g an hour. Replenishment takes %g hours, a container holds %d and the plan allows a %d percent safety allowance. How many kanban cards are needed (rounded up)?' % (dem, lt_, cq_, al_ * 100), '%d' % kan,
  [('%d' % math.ceil(dem * lt_ / cq_), 'That leaves out the safety allowance.'), ('%d' % math.ceil(dem * lt_ * (1 + al_)), 'That counts parts, not containers.'), ('%d' % (math.ceil(dem * lt_ * (1 + al_) / cq_) + 3), 'That adds cards with no calculation behind them.')],
  'Cards = demand x lead time x (1 + allowance) / container size, rounded up.', calc='48 x 0.75 x 1.25 / 8 = 5.6')
avail, dm = 7.5 * 3600 - 20 * 60, 360; takt = avail / dm
N('VII', 'Takt time', 'Apply', 'easy', 'A cell works 7.5 hours a day with 20 minutes of that time lost to planned stops. Customer demand is %d units a day. What is the takt time in seconds?' % dm, '%.0f seconds' % takt,
  [('%.0f seconds' % (7.5 * 3600 / dm), 'That ignores the planned stops.'), ('%.1f minutes' % (avail / dm / 60), 'That is in minutes, not seconds.'), ('%.0f units an hour' % (dm / avail * 3600), 'That inverts the ratio, giving units per hour.')],
  'Takt = available time / demand.', calc='(27,000 - 1,200) / 360')
C('VII', 'Heijunka', 'Understand', 'medium', 'A plant builds product A on Monday, B on Tuesday and C on Wednesday. Which change applies heijunka?', 'Build a small mix of A, B and C in each shift in proportion to demand',
  ['Build larger batches of each product', 'Add finished-goods stock of C', 'Run A and B on separate shifts'], 'Heijunka levels volume and mix so that upstream demand is steady.',
  ['Larger batches make the swings bigger.', 'Stock is a buffer, not levelling.', 'Separating products does not smooth the mix.'])
s_, o0, d0, o1, d1 = 8, 6, 7, 3, 2; r0_, r1_ = s_ * o0 * d0, s_ * o1 * d1
N('VII', 'Mistake-proofing and FMEA', 'Apply', 'medium', 'A mistake-proofing fixture changes occurrence from %d to %d and detection from %d to %d. Severity stays at %d. By how much does the risk priority number fall?' % (o0, o1, d0, d1, s_), '%d' % (r0_ - r1_),
  [('%d' % r1_, 'That is the new RPN, not the fall.'), ('%d' % (r0_ // r1_), 'That is the ratio of the two RPNs, not the difference.'), ('%d' % (s_ * (o0 - o1) * (d0 - d1)), 'That multiplies the changes, which is not how RPN is built.')],
  'RPN = S x O x D; compute before and after and subtract.', calc='8 x 6 x 7 = 336; 8 x 3 x 2 = 48')
caps = [52, 44, 60, 47]; cons = min(caps); caps2 = [52, 44 + 6, 60, 47]; new_out = min(caps2)
N('VII', 'Constraint', 'Apply', 'medium', 'Four stations in line can make %s units an hour. The system makes what the slowest station allows. Six units an hour are added to the %d-per-hour station. What is the new system output?' % (', '.join(map(str, caps)), caps[1]), '%d units an hour' % new_out,
  [('%d units an hour' % cons, 'That is the old output; adding capacity at the constraint does raise it.'), ('%d units an hour' % (cons + 6), 'That assumes the constraint does not move, but another station becomes the limit.'), ('%d units an hour' % sum(caps2), 'That adds the capacities, but a line is limited by its slowest station.')],
  'The constraint moves to the next-slowest station once the first is raised.', calc='min(52, 50, 60, 47) = 47')
C('VII', 'Poka-yoke', 'Understand', 'medium', 'A fixture will not close unless a part is placed in the correct orientation. Which type of mistake-proofing is this?', 'A contact method that detects the shape of the part',
  ['A warning method using a light', 'A fixed-value check of a count', 'A motion-step check of a sequence'], 'Contact methods use the shape, size or colour of the part to stop a wrong placement.',
  ['A light only warns; the fixture here physically blocks the error.', 'A fixed-value method checks that a number of parts or motions is complete.', 'A motion-step method checks that steps happen in order.'])
C('VII', 'Nested designs', 'Understand', 'medium', 'Each of three suppliers provides its own four batches of resin, and no batch is shared between suppliers. How are batches related to suppliers?', 'Batches are nested within suppliers',
  ['Batches are crossed with suppliers', 'Batches are a fixed factor with suppliers', 'Batches are a blocking variable only'], 'Each batch appears under only one supplier, which is the definition of nested.',
  ['Crossed would require every batch to appear with every supplier.', 'Batches drawn from many possible batches are usually random, and the question is about structure, not fixed or random.', 'The batches are a source of variation of their own, which the analysis must estimate.'])
msb_, mse_, nn2 = 15.0, 3.0, 4; vcb = (msb_ - mse_) / nn2
N('VII', 'Variance components', 'Apply', 'medium', 'In a nested study, the mean square for batches within suppliers is %g and the mean square for error is %g, with %d samples per batch. What is the variance component for batches?' % (msb_, mse_, nn2), '%.1f' % vcb,
  [('%.1f' % (msb_ - mse_), 'That forgets to divide by the number of samples per batch.'), ('%.1f' % (msb_ / mse_), 'That is the F ratio, not a variance.'), ('%.1f' % ((msb_ - mse_) / 2), 'That divides by 2 instead of by the number of samples per batch.')],
  'Component = (MS batch - MS error) / n.', calc='(15 - 3) / 4')
a_s, b_b = 4, 3; dfb = a_s * (b_b - 1)
N('VII', 'Nested analysis of variance', 'Apply', 'easy', 'A nested design has %d suppliers and %d batches within each supplier. How many degrees of freedom does the batch-within-supplier term have?' % (a_s, b_b), '%d' % dfb,
  [('%d' % (a_s * b_b - 1), 'That is the degrees of freedom for all twelve batch means.'), ('%d' % (a_s - 1), 'That is the degrees of freedom for suppliers.'), ('%d' % ((a_s - 1) * (b_b - 1)), 'That is the interaction formula for crossed factors.')],
  'a x (b - 1) for b batches nested within each of a suppliers.', calc='4 x 2')

# ---------------- V Measure
bc_x, bc_l = 16.0, 0.5; bcv = (bc_x ** bc_l - 1) / bc_l
N('V', 'Box-Cox transformation', 'Apply', 'easy', 'Apply the Box-Cox transformation with lambda = %g to the value %g. What is the result?' % (bc_l, bc_x), '%g' % bcv,
  [('%g' % (bc_x ** bc_l), 'That is the square root without subtracting one and dividing by lambda.'), ('%g' % ((bc_x ** bc_l - 1)), 'That omits the division by lambda.'), ('%g' % math.log(bc_x), 'That is the natural log, the case lambda = 0.')],
  'y = (x^lambda - 1) / lambda for lambda not zero.', calc='(16^0.5 - 1) / 0.5')
ml_, sl_, usl_ = 1.8, 0.30, 12.0; ppkl = (math.log(usl_) - ml_) / (3 * sl_)
N('V', 'Capability of transformed data', 'Apply', 'hard', 'Delay times are right-skewed, so a log transformation is used. The mean of ln(time) is %g and its standard deviation is %g. The upper limit is %g minutes. What is Ppk on the log scale?' % (ml_, sl_, usl_), '%.2f' % ppkl,
  [('%.2f' % ((usl_ - math.exp(ml_)) / (3 * sl_)), 'That subtracts the back-transformed mean from the limit in minutes but divides by a log-scale standard deviation.'), ('%.2f' % ((usl_ - ml_) / (3 * sl_)), 'That does not transform the limit.'), ('%.2f' % ((math.log(usl_) - ml_) / sl_), 'That omits the factor of 3.')],
  'Transform the limit as well: Ppk = (ln USL - mean of ln) / (3 s of ln).', calc='(ln 12 - 1.8) / 0.9')
C('V', 'Box-Cox interval', 'Apply', 'medium', 'A Box-Cox analysis gives a best lambda of 0.1 with a 95 percent interval of -0.2 to 0.4. Which transformation is sensible?', 'The natural log, because zero is inside the interval and it is easy to explain',
  ['No transformation, because lambda is not exactly 1', 'The reciprocal, because lambda is below 0.5', 'A cube, because the interval is narrow'], 'Any value inside the interval fits about equally well, so choose a familiar one such as the log.',
  ['One is outside the interval, so no change is not supported.', 'Minus one is outside the interval.', 'Three is far outside the interval.'])
p1_, p2_, pj = 0.32, 0.21, 0.08; por = p1_ + p2_ - pj
N('V', 'Addition rule', 'Apply', 'easy', 'The probability that a lot fails the dimension check is %.2f and that it fails the visual check is %.2f. The probability it fails both is %.2f. What is the probability that it fails at least one?' % (p1_, p2_, pj), '%.2f' % por,
  [('%.2f' % (p1_ + p2_), 'That counts the lots that fail both twice.'), ('%.2f' % (p1_ * p2_), 'That multiplies, which applies only to independent events and gives the probability of both.'), ('%.2f' % (1 - por), 'That is the probability of failing neither check.')],
  'P(A or B) = P(A) + P(B) - P(A and B).', calc='0.32 + 0.21 - 0.08')
q_, n_s = 0.04, 12; pall = 1 - (1 - q_) ** n_s
N('V', 'Complement rule', 'Apply', 'medium', 'Each of 12 independent samples has a %.2f probability of being nonconforming. What is the probability that at least one is nonconforming?' % q_, '%.3f' % pall,
  [('%.3f' % (n_s * q_), 'That adds the probabilities and overstates the answer.'), ('%.3f' % (1 - q_ * n_s), 'That subtracts the sum from one.'), ('%.3f' % ((1 - q_) ** n_s), 'That is the probability that none is nonconforming.')],
  'Use the complement: 1 minus the probability that all 12 conform.', calc='1 - 0.96^12')

# ---------------- IX Design for Six Sigma
tol = [0.10, 0.15, 0.20]; wc = sum(tol); rss = math.sqrt(sum(t * t for t in tol))
N('IX', 'Tolerance stack', 'Apply', 'medium', 'Three parts in an assembly have tolerances of plus or minus %s. What is the root-sum-of-squares tolerance for the stack?' % ', '.join('%.2f' % t for t in tol), '%.3f' % rss,
  [('%.2f' % wc, 'That is the worst-case stack, which assumes all three are at their limits together.'), ('%.3f' % (wc / 3), 'That is the average tolerance.'), ('%.3f' % (sum(t * t for t in tol)), 'That is the sum of squares without the square root.')],
  'RSS = square root of the sum of the squared tolerances.', calc='sqrt(0.01 + 0.0225 + 0.04)')
cn = [(8, 0.30), (6, 0.20), (9, 0.25), (7, 0.25)]; pscore = sum(a * b for a, b in cn)
N('IX', 'Weighted concept selection', 'Apply', 'medium', 'A concept is scored on four criteria with weights %s, and its scores are %s. What is its weighted score?' % ([w for _, w in cn], [s for s, _ in cn]), '%.2f' % pscore,
  [('%.2f' % (sum(s for s, _ in cn) / 4), 'That is the unweighted average.'), ('%.2f' % sum(s for s, _ in cn), 'That is the unweighted total.'), ('%.2f' % (sum(w for _, w in cn)), 'That is the total of the weights.')],
  'Multiply each score by its weight and add.', calc='8 x 0.30 + 6 x 0.20 + 9 x 0.25 + 7 x 0.25')
C('IX', 'Concept selection', 'Understand', 'medium', 'In a Pugh matrix, why is one concept chosen as the datum?', 'Every other concept is rated better, same or worse against the same reference',
  ['It is the cheapest concept', 'It is the one the sponsor prefers', 'It has the highest weighted score'], 'A common reference makes the comparison consistent across criteria.',
  ['The datum need not be the cheapest.', 'Preference would bias the rating.', 'Scores come after the comparison, not before.'])
C('IX', 'Contradictions', 'Understand', 'medium', 'A designer wants a part both stronger and lighter. In TRIZ terms, this is', 'A technical contradiction that is resolved with inventive principles',
  ['A tolerance stack', 'A design failure mode', 'A control plan requirement'], 'TRIZ treats improving one parameter while worsening another as a contradiction to be resolved, not compromised.',
  ['A tolerance stack concerns dimensional build-up.', 'A failure mode describes how something fails.', 'A control plan describes how to keep a process stable.'])

# ---------------- II Organizational process management
cpi_ev, cpi_ac, cpi_pv, bac = 90.0, 120.0, 100.0, 600.0; cpi = cpi_ev / cpi_ac; spi = cpi_ev / cpi_pv; eac = bac / cpi
N('II', 'Earned value', 'Apply', 'medium', 'At the review date a project has earned value of $%g, planned value of $%g and actual cost of $%g, with a budget at completion of $%g. What is the cost performance index?' % (cpi_ev, cpi_pv, cpi_ac, bac), '%.2f' % cpi,
  [('%.2f' % spi, 'That is the schedule performance index.'), ('%.2f' % (cpi_ac / cpi_ev), 'That inverts the ratio.'), ('%.2f' % (cpi_ev - cpi_ac), 'That is the cost variance in dollars, not an index.')],
  'CPI = earned value / actual cost.', calc='90 / 120')
N('II', 'Estimate at completion', 'Apply', 'medium', 'With the same project (budget at completion $%g, earned value $%g, actual cost $%g), what is the estimate at completion if cost performance continues as it is?' % (bac, cpi_ev, cpi_ac), '$%s' % '{:,.0f}'.format(eac),
  [('$%s' % '{:,.0f}'.format(bac), 'That is the budget and assumes no overrun.'), ('$%s' % '{:,.0f}'.format(bac + (cpi_ac - cpi_ev)), 'That adds only the overrun to date, which assumes future work goes to budget.'), ('$%s' % '{:,.0f}'.format(bac * cpi), 'That multiplies instead of dividing by the index.')],
  'EAC = budget at completion / CPI.', calc='600 / 0.75')
sales_, prev_, appr_, intf_, extf_ = 4000.0, 60.0, 90.0, 140.0, 210.0; fail_ = intf_ + extf_
N('II', 'Cost of poor quality', 'Apply', 'easy', 'A plant with sales of $%s spends $%g on prevention, $%g on appraisal, $%g on internal failure and $%g on external failure (all in thousands). What are its total failure costs as a percentage of sales?' % ('{:,.0f}'.format(sales_), prev_, appr_, intf_, extf_), '%.2f%%' % (fail_ / sales_ * 100),
  [('%.2f%%' % ((prev_ + appr_ + fail_) / sales_ * 100), 'That is the total cost of quality, which includes prevention and appraisal.'), ('%.2f%%' % (extf_ / sales_ * 100), 'That is external failure alone.'), ('%.2f%%' % (fail_ / (prev_ + appr_ + fail_) * 100), 'That is the failure share of the quality costs, not of sales.')],
  'Add internal and external failure costs, then divide by sales.', calc='(140 + 210) / 4000')
C('II', 'Balanced scorecard', 'Understand', 'medium', 'Which set lists the four perspectives of a balanced scorecard?', 'Financial, customer, internal process, learning and growth',
  ['Cost, quality, delivery, safety', 'Define, measure, analyze, improve', 'Strengths, weaknesses, opportunities, threats'], 'The scorecard balances financial results with the customer, process and capability measures that lead to them.',
  ['Those are common operating measures, not the four perspectives.', 'Those are the DMAIC phases.', 'Those are the SWOT headings.'])

# ---------------- III Team management
pre_, post_ = 52.0, 79.0; ng = (post_ - pre_) / (100 - pre_)
N('III', 'Training evaluation', 'Apply', 'medium', 'A learner scores %g before a course and %g after it, out of 100. What is the normalized gain?' % (pre_, post_), '%.2f' % ng,
  [('%.2f' % ((post_ - pre_) / pre_), 'That divides by the starting score, not by the room left to improve.'), ('%.2f' % ((post_ - pre_) / 100), 'That divides by the maximum score, ignoring the starting point.'), ('%.0f' % (post_ - pre_), 'That is the raw gain in points.')],
  'Normalized gain = gain / (100 - pre-test score).', calc='27 / 48')
C('III', 'Adult learning', 'Understand', 'medium', 'Which choice best follows how adults learn a new skill on the job?', 'Start from the problem they have, practise on real equipment soon, and follow up with coaching',
  ['Give a long lecture first and test later', 'Match all content to each person\'s preferred learning style', 'Use only e-learning because it is flexible'], 'Adults want a reason, bring experience, learn by doing and need to apply it soon.',
  ['Long lectures before practice lose people; the skill needs doing.', 'Research has not found that matching teaching to a preferred style improves results.', 'E-learning suits facts but gives little feedback on a hands-on skill.'])
