"""Black Belt bank, computed families, Domains VI to IX."""
from bank_black_lib import *
import itertools

# ---------------- VI Analyze
for b, a, sy, n_, xb, sxx, x0 in [(1.8, 12, 6, 25, 40, 2000, 50), (0.9, 4, 2.5, 30, 20, 900, 25), (2.5, 30, 10, 20, 15, 500, 18)]:
    yh = a + b * x0
    N('VI', 'Regression prediction', 'Apply', 'easy', 'A fitted line is y = %s + %s x. What is the predicted y at x = %d?' % (a, b, x0), f1(yh),
      [(f1(a + b), 'That uses x = 1.'), (f1(b * x0), 'That drops the intercept.'), (f1(a * x0 + b), 'That swaps the coefficients.')], 'Substitute x into the fitted equation.', calc='%s + %s x %d' % (a, b, x0))
    t = ss.t.ppf(0.975, n_ - 2); hw = t * sy * math.sqrt(1 + 1 / n_ + (x0 - xb) ** 2 / sxx); hwc = t * sy * math.sqrt(1 / n_ + (x0 - xb) ** 2 / sxx)
    N('VI', 'Prediction interval', 'Apply', 'hard', 'A regression with n = %d, residual standard deviation %s, x-bar %s and Sxx %s predicts y at x = %d. What is the half-width of the 95 percent prediction interval for one new observation?' % (n_, sy, xb, sxx, x0), f2(hw),
      [(f2(hwc), 'That is the confidence interval for the mean response, which omits the 1.'), (f2(t * sy), 'That ignores the estimation uncertainty.'), (f2(1.96 * sy), 'That uses z and ignores the estimation uncertainty.')],
      'A prediction interval for one value adds 1 inside the square root.', calc='%.3f' % hw)
for r_ in [0.8, 0.6, 0.95, 0.5]:
    N('VI', 'R-squared', 'Understand', 'easy', 'A simple regression has a correlation of r = %s. What share of the variation in y is explained by x?' % r_, pct(r_ ** 2, 0),
      [(pct(r_, 0), 'That is r, not r squared.'), (pct(1 - r_ ** 2, 0), 'That is the unexplained share.'), (pct(math.sqrt(r_), 0), 'That takes the square root.')], 'R-squared is r squared.', calc='%.2f squared' % r_)
for d_, sd, n_ in [(-2.4, 3.0, 24), (1.5, 2.0, 20), (-0.8, 1.5, 36)]:
    se = sd * math.sqrt(2 / n_); t = d_ / se; df = 2 * n_ - 2; p_ = 2 * ss.t.sf(abs(t), df)
    N('VI', 'Two-sample t test', 'Apply', 'hard', 'Two groups of %d have a mean difference of %s and a common standard deviation of %s. What is the t statistic?' % (n_, d_, sd), f2(t),
      [(f2(d_ / sd), 'That is an effect size, not t.'), (f2(d_ / (sd / math.sqrt(n_))), 'That uses the one-sample standard error.'), (f2(-t), 'That has the opposite sign.')],
      't = difference / (sd x sqrt(2/n)).', calc='se = %.3f' % se)
for x1, n1, x2, n2 in [(18, 400, 36, 450), (60, 400, 38, 380), (25, 300, 40, 300)]:
    p1, p2 = x1 / n1, x2 / n2; pp = (x1 + x2) / (n1 + n2); z = (p2 - p1) / math.sqrt(pp * (1 - pp) * (1 / n1 + 1 / n2))
    N('VI', 'Two proportions', 'Apply', 'hard', 'Group 1 had %d defects in %d and group 2 had %d in %d. What is the pooled z statistic for p2 - p1?' % (x1, n1, x2, n2), f2(z),
      [(f2(p2 - p1), 'That is the difference only.'), (f2((p2 - p1) / math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)), 'That uses unpooled variances, which gives a different value.'), (f2(-z), 'That has the opposite sign.')],
      'Use the pooled proportion in the standard error.', calc='pooled p = %.4f' % pp)
for r_t, c_t, tot, cell in [(100, 150, 300, 150), (60, 80, 200, 100), (40, 90, 260, 130)]:
    pass
for row, col, tot in [(100, 150, 400), (60, 120, 300), (90, 200, 450), (40, 70, 280)]:
    e = row * col / tot
    N('VI', 'Chi-square expected count', 'Apply', 'easy', 'In a contingency table the row total is %d, the column total is %d and the grand total is %d. What is the expected count for that cell under independence?' % (row, col, tot), f2(e),
      [(f2(row * col), 'That does not divide by the grand total.'), (f2(tot / (row * col)), 'That inverts the formula.'), (f2((row + col) / 2), 'That averages the totals.')], 'Expected = row total x column total / grand total.', calc='%d x %d / %d' % (row, col, tot))
for k, n_, ssb, ssw in [(4, 60, 120.0, 620.0), (3, 30, 85.0, 270.0), (5, 50, 64.0, 360.0)]:
    msb = ssb / (k - 1); msw = ssw / (n_ - k); F = msb / msw
    N('VI', 'ANOVA F', 'Apply', 'medium', 'A one-way ANOVA has %d groups and %d observations in total. SS between is %s and SS within is %s. What is F?' % (k, n_, ssb, ssw), f2(F),
      [(f2(ssb / ssw), 'That divides sums of squares, not mean squares.'), (f2(msw / msb), 'That inverts the ratio.'), (f2(ssb / (k * (n_ - k)) / (ssw / (n_ - 1))), 'That uses the wrong degrees of freedom.')], 'F = MS between / MS within.', calc='%.3f / %.3f' % (msb, msw))
for diff, sd in [(2.4, 3.0), (1.0, 2.0), (5.0, 4.0)]:
    n_ = math.ceil(2 * ((1.96 + 0.84) / (diff / sd)) ** 2)
    N('VI', 'Sample size for power', 'Apply', 'hard', 'To detect a difference of %s with a standard deviation of %s at 5 percent significance and 80 percent power (two groups, equal size), roughly how many per group?' % (diff, sd), str(n_),
      [(str(math.ceil(n_ / 2)), 'That halves the size.'), (str(n_ * 2), 'That doubles the size.'), (str(math.ceil(((1.96) / (diff / sd)) ** 2 * 2)), 'That leaves out the power term.')], 'n = 2 ((z_a + z_b)/effect size)^2.', calc='%d' % n_)
for s, o, d in [(8, 6, 4), (10, 2, 6), (7, 7, 5), (9, 3, 8), (5, 8, 7)]:
    N('VI', 'RPN', 'Apply', 'easy', 'A failure mode has severity %d, occurrence %d and detection %d. What is the RPN?' % (s, o, d), str(s * o * d),
      [(str(s + o + d), 'That adds the scores.'), (str(s * o), 'That omits detection.'), (str((s + o + d) // 3), 'That averages the scores.')], 'RPN = severity x occurrence x detection.', calc='%d x %d x %d' % (s, o, d))
for lam in [(0.30, 0.20), (0.5, 0.1)]:
    pass
for a_, b_ in [(0.3, 0.2), (0.4, 0.1)]:
    pass
for fm in [(10, 2, 6, 8, 5, 5), (9, 3, 4, 6, 8, 6)]:
    s1, o1, d1, s2, o2, d2 = fm
    r1, r2 = s1 * o1 * d1, s2 * o2 * d2
    N('VI', 'Severity first', 'Analyze', 'medium', 'Mode A has severity %d, occurrence %d and detection %d (RPN %d). Mode B has severity %d, occurrence %d and detection %d (RPN %d). Which should be reviewed first under a severity-first rule?' % (s1, o1, d1, r1, s2, o2, d2, r2), 'Mode A, because severity %d is the highest' % s1,
      [('Mode B, because its RPN is higher' if r2 > r1 else 'Mode B, because its occurrence is higher', 'That ranks by RPN or occurrence, not by severity first.'), ('Neither until RPNs match', 'Severity decides review order here.'), ('Whichever has the higher detection score', 'Detection alone does not set priority.')],
      'High-severity modes get attention regardless of a lower RPN.', calc='')
for hi, lo in [(0.15, 0.10), (0.08, 0.05)]:
    pass
for n_, r_, k in [(30, 0.55, None)]:
    pass

# ---------------- VII Improve
for ms in [(60, 70, 66, 90), (45, 55, 50, 80), (30, 42, 36, 60), (72, 80, 78, 100)]:
    mm, pm, mp, pp = ms
    A = (pm + pp - mm - mp) / 2; B = (mp + pp - mm - pm) / 2; AB = (mm + pp - pm - mp) / 2
    N('VII', 'Factorial effects', 'Apply', 'medium', 'A 2x2 design has cell means: low-low %d, A high only %d, B high only %d, both high %d. What is the main effect of A?' % (mm, pm, mp, pp), f1(A),
      [(f1(AB), 'That is the interaction.'), (f1(B), 'That is the effect of B.'), (f1(pm - mm), 'That is the effect of A at the low level of B only.')], 'Effect of A = mean at A high minus mean at A low.', calc='(%d + %d - %d - %d)/2' % (pm, pp, mm, mp))
    N('VII', 'Interaction effect', 'Apply', 'hard', 'Same design: low-low %d, A high only %d, B high only %d, both high %d. What is the AB interaction effect?' % (mm, pm, mp, pp), f1(AB),
      [(f1(A), 'That is the effect of A.'), (f1(pp - mm), 'That is the combined change.'), (f1(-AB), 'That has the wrong sign.')], 'AB = (both high + both low - the two mixed cells) / 2.', calc='(%d + %d - %d - %d)/2' % (mm, pp, pm, mp))
for k, p_ in [(3, 0), (4, 1), (5, 1), (6, 2), (7, 3), (5, 2), (4, 0)]:
    N('VII', 'Run count', 'Understand', 'easy', 'How many runs does a two-level %s design have (no replicates, no centre points)?' % ('full factorial with %d factors' % k if p_ == 0 else '2^(%d-%d) fractional factorial' % (k, p_)), str(2 ** (k - p_)),
      [(str(2 * k), 'That is 2 times the number of factors.'), (str(2 ** k) if p_ else str(k ** 2), 'That is the full factorial or the wrong rule.'), (str(2 ** (k - p_ + 1)), 'That doubles the correct count.')], 'Runs = 2^(k - p).', calc='')
for gen, res in [('I = ABCD (2^(4-1))', 'IV'), ('I = ABC (2^(3-1))', 'III'), ('I = ABCDE (2^(5-1))', 'V')]:
    N('VII', 'Resolution', 'Understand', 'medium', 'A fractional design has the defining relation %s. What is its resolution?' % gen, res,
      [({'IV': 'III', 'III': 'IV', 'V': 'IV'}[res], 'Resolution equals the length of the shortest word in the defining relation.'), ({'IV': 'V', 'III': 'II', 'V': 'VI'}[res], 'Count the letters in the defining word.'), ('Cannot be found without data', 'It follows from the defining relation alone.')], 'Resolution is the length of the shortest defining word.', calc='')
for dem, avail in [(390, 430), (215, 430), (120, 400)]:
    t = avail * 60 / dem
    N('VII', 'Takt', 'Apply', 'easy', 'Demand is %d units in %d available minutes. What is takt time in seconds?' % (dem, avail), f1(t),
      [(f1(avail / dem), 'That is minutes per unit, not seconds.'), (f1(dem / avail), 'That inverts takt.'), (f1(avail * 60 * dem / 1000), 'That multiplies.')], 'Takt = available time / demand.', calc='%d x 60 / %d' % (avail, dem))
for dm, lt, sf, cs in [(60, 2.5, 0.15, 12), (30, 4.0, 0.20, 10), (100, 1.0, 0.10, 20)]:
    k = math.ceil(dm * lt * (1 + sf) / cs)
    N('VII', 'Kanban sizing', 'Apply', 'medium', 'Demand is %d units a day, lead time %s days, safety factor %s, container size %d. How many kanban containers?' % (dm, lt, pct(sf, 0), cs), str(k),
      [(str(math.ceil(dm * lt / cs)), 'That omits the safety factor.'), (str(math.ceil(dm * (1 + sf) / cs)), 'That omits the lead time.'), (str(math.ceil(dm * lt * (1 + sf))), 'That does not divide by container size.')], 'Containers = demand x lead time x (1 + safety) / container size, rounded up.', calc='%d' % k)
for plan, down, ideal, tot, good in [(480, 62, 0.9, 310, 296), (450, 45, 1.0, 380, 360), (420, 70, 0.8, 250, 240)]:
    op = plan - down; a = op / plan; pf = ideal * tot / op; q = good / tot; oee = a * pf * q
    N('VII', 'OEE', 'Apply', 'medium', 'Planned time %d min, downtime %d min, ideal rate %s units/min, %d units made, %d good. What is OEE?' % (plan, down, ideal, tot, good), pct(oee),
      [(pct(a), 'That is availability only.'), (pct(good / (ideal * plan)), 'That uses planned time instead of run time for performance.'), (pct((a + pf + q) / 3), 'That averages the three factors.')], 'OEE = availability x performance x quality.', calc='%.3f x %.3f x %.3f' % (a, pf, q))
for before, ext, intl, ext_moved, cut in [(46, 15, 31, 9, 8), (60, 20, 40, 10, 10), (35, 10, 25, 6, 5)]:
    after = before - ext_moved - cut
    N('VII', 'SMED', 'Apply', 'medium', 'A %d-minute changeover has %d minutes of internal and %d of external work. After moving %d minutes of internal work outside the stop and cutting %d minutes from the remaining internal steps, what is the new machine-stopped time?' % (before, intl, ext, ext_moved, cut), '%d min' % (intl - ext_moved - cut),
      [('%d min' % after, 'That is the full changeover less improvements, not the stopped time.'), ('%d min' % (intl - cut), 'That ignores the work moved outside.'), ('%d min' % (intl - ext_moved), 'That ignores the cut.')], 'Stopped time is the internal work that remains.', calc='%d - %d - %d' % (intl, ext_moved, cut))
for cost, sav, rate in [(18500, 7400, 0.10), (50000, 18000, 0.12), (30000, 9000, 0.08)]:
    v = npv(rate, [-cost] + [sav] * 4)
    N('VII', 'Solution payback and NPV', 'Apply', 'medium', 'A fix costs %s and saves %s a year for four years at %s discount. What is the four-year NPV?' % (money(cost), money(sav), pct(rate, 0)), money(v),
      [(money(sav * 4 - cost), 'That ignores discounting.'), (money(v + cost), 'That omits the cost.'), (money(sav * 4), 'That is undiscounted savings.')], 'NPV discounts each saving and subtracts the cost.', calc='%.0f' % v)

# ---------------- VIII Control
for xb, rb, a2, n_ in [(50.0, 1.7, 0.577, 5), (6.4, 2.1, 0.266, 12), (100, 4.0, 0.729, 4)]:
    u = xb + a2 * rb
    N('VIII', 'X-bar limits', 'Apply', 'easy', 'An X-bar chart has a grand mean of %s, R-bar %s and A2 = %s (subgroup size %d). What is the upper control limit?' % (xb, rb, a2, n_), f2(u),
      [(f2(xb + 3 * rb), 'That uses 3 R-bar.'), (f2(xb - a2 * rb), 'That is the lower limit.'), (f2(xb + a2), 'That omits R-bar.')], 'UCL = X-double-bar + A2 R-bar.', calc='%s + %s x %s' % (xb, a2, rb))
for rb, d4, n_ in [(1.7, 2.114, 5), (2.1, 1.717, 12), (4.0, 2.282, 4)]:
    N('VIII', 'R chart limit', 'Apply', 'easy', 'The average range is %s and D4 = %s (n = %d). What is the upper control limit of the R chart?' % (rb, d4, n_), f2(d4 * rb),
      [(f2(rb * 3), 'That uses 3 R-bar.'), (f2(rb / d4), 'That divides instead of multiplying.'), (f2(rb + d4), 'That adds.')], 'UCL(R) = D4 R-bar.', calc='%s x %s' % (d4, rb))
for pb, n_ in [(0.06, 150), (0.03, 150), (0.10, 200), (0.045, 120)]:
    u = pb + 3 * math.sqrt(pb * (1 - pb) / n_)
    N('VIII', 'p chart limit', 'Apply', 'medium', 'The average defective rate is %s with a constant sample of %d. What is the upper control limit of the p chart?' % (f3(pb), n_), f4(u),
      [(f4(pb + 3 * math.sqrt(pb / n_)), 'That omits the 1 - p factor.'), (f4(pb + math.sqrt(pb * (1 - pb) / n_)), 'That uses one sigma.'), (f4(pb + 3 * pb * (1 - pb) / n_), 'That does not take the square root.')], 'UCL = p-bar + 3 sqrt(p-bar(1 - p-bar)/n).', calc='%.4f' % u)
for cb in [3.2, 4.0, 9.0, 1.5]:
    N('VIII', 'c chart limit', 'Apply', 'medium', 'The average number of defects per unit is %s. What is the upper control limit of the c chart?' % cb, f2(cb + 3 * math.sqrt(cb)),
      [(f2(cb + 3 * cb), 'That uses 3c.'), (f2(cb + math.sqrt(cb)), 'That uses one sigma.'), (f2(3 * math.sqrt(cb)), 'That omits the centre line.')], 'UCL = c-bar + 3 sqrt(c-bar).', calc='')
for hrs, fails, rep in [(180, 4, 62), (1200, 6, 30), (500, 5, 20)]:
    mtbf = hrs / fails; mttr = rep / fails; av = mtbf / (mtbf + mttr)
    N('VIII', 'Availability', 'Apply', 'medium', 'A machine ran %d hours with %d failures and %d hours of repair in total. What is the inherent availability?' % (hrs, fails, rep), pct(av),
      [(pct(1 - rep / hrs), 'That uses repair over running hours incorrectly.'), (pct(mtbf / (mtbf + rep)), 'That uses total repair hours instead of MTTR.'), (pct(mttr / mtbf), 'That is the ratio of repair to uptime.')], 'Availability = MTBF / (MTBF + MTTR).', calc='MTBF %.1f, MTTR %.1f' % (mtbf, mttr))
for shift in [1.0, 1.5, 2.0, 0.5]:
    n_ = 5; b = ss.norm.cdf(3 - shift * math.sqrt(n_)) - ss.norm.cdf(-3 - shift * math.sqrt(n_)); arl = 1 / (1 - b)
    N('VIII', 'Average run length', 'Analyze', 'hard', 'A shift of %s sigma occurs in individual values and subgroups of five are plotted. The chance a subgroup mean signals is %.3f. What is the average run length to signal?' % (shift, 1 - b), f1(arl),
      [(f1(1 / b), 'That uses the non-signal probability.'), (f1(1 / (1 - b) ** 2), 'That squares the probability.'), (f1(370.4), 'That is the in-control run length.')], 'ARL = 1 / probability of a signal.', calc='')
for a_, b_ in [(94, 74), (96, 82), (90, 70)]:
    mo = 11 if a_ == 94 else 8
    sl = (a_ - b_) / mo
    N('VIII', 'Decay rate', 'Apply', 'easy', 'An audit score falls from %d to %d over %d months. What is the average monthly decline in points?' % (a_, b_, mo), f2(sl),
      [(f2((a_ - b_) / mo / a_ * 100), 'That is a percentage of the start.'), (f2(a_ - b_), 'That is the total decline.'), (f2((a_ - b_) / (mo + 1)), 'That divides by the wrong number of intervals.')], 'Decline per month = total fall / months.', calc='')
for mech, hold in [('A named process owner and a layered audit', True)]:
    pass

# ---------------- IX Design for Six Sigma
for rs in [(0.999, 0.9995, 0.998, 0.9999), (0.99, 0.98, 0.995), (0.97, 0.99, 0.995, 0.98)]:
    r = math.prod(rs)
    N('IX', 'Series reliability', 'Apply', 'easy', 'Parts in series have reliabilities %s. What is the system reliability?' % ', '.join(str(x) for x in rs), f4(r),
      [(f4(sum(rs) / len(rs)), 'That averages the parts.'), (f4(min(rs)), 'That is the weakest part only.'), (f4(1 - math.prod(1 - x for x in rs)), 'That is the parallel formula.')], 'Series reliability is the product.', calc='')
for r in [0.98, 0.95, 0.9]:
    N('IX', 'Parallel reliability', 'Apply', 'medium', 'Two identical parallel units each have reliability %s. What is the reliability of the pair?' % r, f4(1 - (1 - r) ** 2),
      [(f4(r * r), 'That is the series formula.'), (f4(r), 'That is one unit.'), (f4(2 * r), 'That adds and can exceed one.')], 'Parallel = 1 - (1 - R)^2.', calc='')
for tols in [(0.20, 0.08, 0.08, 0.12), (0.10, 0.05, 0.05), (0.15, 0.10, 0.06)]:
    wc = sum(tols); rss = math.sqrt(sum(t * t for t in tols))
    N('IX', 'Tolerance stack', 'Apply', 'medium', 'Independent tolerances stack as %s mm. What is the root-sum-square tolerance?' % ', '.join('+/-%.2f' % t for t in tols), '+/-%.3f mm' % rss,
      [('+/-%.3f mm' % wc, 'That is the worst-case sum.'), ('+/-%.3f mm' % (wc / len(tols)), 'That averages the tolerances.'), ('+/-%.3f mm' % (rss ** 2), 'That squares the root-sum-square.')], 'RSS = sqrt(sum of squares).', calc='')
for k_loss, tol, dev in [(90, 0.4, 0.1), (60, 0.5, 0.2), (100, 0.25, 0.1)]:
    k = k_loss / tol ** 2
    N('IX', 'Taguchi loss', 'Apply', 'medium', 'The loss at the specification limit of +/-%s is %s. What is the loss for a part %s off target under the quadratic loss function?' % (tol, money(k_loss), dev), money(k * dev ** 2),
      [(money(k_loss * dev / tol), 'That is a linear loss, not quadratic.'), (money(0), 'That treats anything inside the limit as no loss.'), (money(k_loss), 'That is the loss at the limit.')], 'Loss = k (y - target)^2, with k = loss at limit / tolerance squared.', calc='k = %.0f' % k)
for sc_, imp in [((9, 3, 1), (5, 4, 3)), ((1, 9, 3), (5, 3, 4)), ((3, 3, 9), (2, 5, 4))]:
    tot = sum(a * b for a, b in zip(sc_, imp))
    N('IX', 'QFD score', 'Apply', 'easy', 'A design feature has relationships %s to three needs weighted %s. What is its technical importance score?' % (sc_, imp), str(tot),
      [(str(sum(sc_)), 'That ignores the weights.'), (str(sum(imp)), 'That adds the weights only.'), (str(tot // 3), 'That averages instead of summing.')], 'Sum of weight x relationship.', calc='')
if __name__ == '__main__':
    print({d: len(OUT[d]) for d in DOMS})
