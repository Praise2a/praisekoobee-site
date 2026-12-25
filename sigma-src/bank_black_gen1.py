"""Black Belt bank, computed families, Domains I to V."""
from bank_black_lib import *
from scipy.optimize import brentq

# ---------------- I Organization-wide planning and deployment
for cost, sav, yrs, r in [(100000, 40000, 4, 0.10), (240000, 90000, 4, 0.08), (60000, 25000, 3, 0.12), (500000, 160000, 5, 0.10), (80000, 30000, 4, 0.15)]:
    v = npv(r, [-cost] + [sav] * yrs)
    N('I', 'Net present value', 'Apply', 'medium', 'A project costs %s now and saves %s a year for %d years. The discount rate is %d percent and savings arrive at the end of each year. What is the net present value?' % (money(cost), money(sav), yrs, round(100 * r)), money(v),
      [(money(sav * yrs - cost), 'That ignores the time value of money.'), (money(v + cost), 'That is the present value of the savings before subtracting the cost.'), (money(npv(r, [-cost] + [sav] * (yrs - 1))), 'That drops the last year of savings.')],
      'NPV discounts each year\u2019s saving at the stated rate and subtracts the cost.', calc='NPV = -cost + sum of savings / (1 + r)^t = %s' % money(v))
for cost, sav in [(18000, 6000), (45000, 9000), (120000, 40000), (30000, 12500)]:
    N('I', 'Simple payback', 'Apply', 'easy', 'A project costs %s and saves %s a year. What is the simple payback in months?' % (money(cost), money(sav)), f1(cost / sav * 12),
      [(f1(cost / sav), 'That is payback in years, not months.'), (f1(sav / cost * 12), 'That divides the wrong way round.'), (f1(cost / (sav * 12)), 'That divides cost by twelve years of savings.')],
      'Payback in months is cost divided by annual savings, times twelve.', calc='%d / %d x 12 = %.1f' % (cost, sav, cost / sav * 12))
for flows in [[-100000, 45000, 45000, 45000], [-60000, 20000, 30000, 35000], [-250000, 90000, 90000, 90000, 90000]]:
    irr = brentq(lambda r: npv(r, flows), -0.5, 5)
    N('I', 'Internal rate of return', 'Apply', 'hard', 'A project has cash flows %s. The hurdle rate is %d percent. Which statement is correct about the internal rate of return (IRR)?' % (', '.join(money(f) for f in flows), 10),
      ('The IRR is about %.1f percent, %s the hurdle rate' % (100 * irr, 'above' if irr > 0.10 else 'below')),
      [('The IRR is about %.1f percent, %s the hurdle rate' % (100 * irr, 'below' if irr > 0.10 else 'above'), 'The comparison is reversed.'), ('The IRR equals total savings divided by cost', 'That is a simple return, not the rate that makes NPV zero.'), ('The IRR is the discount rate that makes the payback equal to one year', 'IRR makes NPV zero, not payback one year.')],
      'IRR is the rate at which NPV equals zero; compare it with the hurdle rate.', calc='IRR = %.4f' % irr)
for p_, ben, cost in [(0.6, 300000, 120000), (0.75, 180000, 140000), (0.4, 500000, 150000), (0.9, 90000, 70000)]:
    ev = p_ * ben - cost
    N('I', 'Expected value', 'Apply', 'medium', 'A project has a %d percent chance of delivering %s of benefit and costs %s either way. What is the expected net value?' % (round(100 * p_), money(ben), money(cost)), money(ev),
      [(money(ben - cost), 'That assumes the benefit is certain.'), (money(p_ * (ben - cost)), 'That applies the probability to the cost as well.'), (money(p_ * ben), 'That forgets to subtract the cost.')],
      'Expected value is probability times benefit minus the cost that is paid regardless.', calc='%.2f x %d - %d = %d' % (p_, ben, cost, ev))
for w, s1, s2 in [((0.5, 0.3, 0.2), (8, 4, 6), (6, 9, 7)), ((0.4, 0.4, 0.2), (7, 7, 3), (9, 4, 8)), ((0.6, 0.2, 0.2), (5, 9, 9), (8, 5, 6))]:
    a = sum(x * y for x, y in zip(w, s1)); b = sum(x * y for x, y in zip(w, s2))
    N('I', 'Weighted selection', 'Apply', 'medium', 'Two options are scored on three criteria with weights %s. Option X scores %s and option Y scores %s. Which result is correct?' % ('/'.join(str(x) for x in w), s1, s2),
      'Option %s wins, %.1f to %.1f' % (('X', a, b) if a > b else ('Y', b, a)),
      [('Option %s wins, %.1f to %.1f' % (('Y', b, a) if a > b else ('X', a, b)), 'The scores are reversed.'), ('They tie at %.1f' % ((a + b) / 2), 'The weighted totals differ.'), ('Option %s wins by raw average' % ('X' if sum(s1) > sum(s2) else 'Y'), 'A raw average ignores the weights.')],
      'Multiply each score by its weight and add.', calc='X = %.2f, Y = %.2f' % (a, b))
for n_ in [4, 6, 8, 12, 15]:
    N('I', 'Communication channels', 'Understand', 'easy', 'How many two-way communication channels exist in a team of %d people?' % n_, str(n_ * (n_ - 1) // 2),
      [(str(n_ * (n_ - 1)), 'That counts each pair twice.'), (str(n_), 'That is the head count, not the pairs.'), (str(n_ * (n_ + 1) // 2), 'That counts a person talking to themselves.')],
      'Channels = n(n-1)/2.', calc='%d x %d / 2 = %d' % (n_, n_ - 1, n_ * (n_ - 1) // 2))
for ours, best, worst in [(3.4, 1.9, 4.8), (62, 88, 40), (15, 8, 22)]:
    gap = ours - best
    N('I', 'Benchmark gap', 'Apply', 'easy', 'Our changeover time is %s minutes; the best-in-class partner reaches %s minutes. What is the gap to best in class, in minutes?' % (ours, best), f1(abs(gap)) if gap != 0 else '0',
      [(f1(ours + best), 'That adds instead of subtracting.'), (f1(abs(ours - worst)), 'That measures against the worst, not the best.'), (f1(abs(gap) / best * 100), 'That is a percentage, not minutes.')],
      'The gap is the difference between our value and the best-in-class value.', calc='|%s - %s| = %.1f' % (ours, best, abs(gap)))

# ---------------- II Organizational process management and measures
for ctr, fail in [(120000, 360000), (80000, 240000), (50000, 400000)]:
    N('II', 'Cost of poor quality share', 'Apply', 'easy', 'A plant has sales of %s and cost of poor quality of %s. What share of sales is that?' % (money(fail), money(ctr)) if False else 'A plant has sales of %s and cost of poor quality of %s. What share of sales is the cost of poor quality?' % (money(fail), money(ctr)), pct(ctr / fail),
      [(pct(fail / ctr, 0), 'That divides sales by cost.'), (pct(1 - ctr / fail), 'That is the share of sales that is not poor-quality cost.'), (pct(ctr / (fail + ctr)), 'That adds cost to sales in the denominator.')],
      'Share = cost / sales.', calc='%d / %d = %.3f' % (ctr, fail, ctr / fail))
for lead, lag in [(0.40, 0.10), (0.25, 0.30)]:
    pass
for pr in [(8, 3, 11), (14, 9, 4)]:
    a, b, c = pr
    N('II', 'Process measures', 'Apply', 'medium', 'A process has %d first-pass good units out of %d started, %d reworked and %d scrapped. What is the first-pass yield?' % (a * 100, (a + b + c // 11 * 0) * 100 if False else (a + b + 0) * 100 + c * 0, b * 100 if False else 0, c * 0) if False else 'A process started %d units; %d passed first time, %d were reworked and %d scrapped. What is the first-pass yield?' % (a * 100 + b * 100, a * 100, b * 100 - c, c), pct(a / (a + b)),
      [(pct((a * 100 + b * 100 - c) / (a * 100 + b * 100)), 'That counts reworked units as good.'), (pct(1 - a / (a + b)), 'That is the share that did not pass first time.'), (pct(c / (a * 100 + b * 100)), 'That is the scrap rate.')],
      'First-pass yield counts only units that were good without rework.', calc='%d / %d' % (a * 100, a * 100 + b * 100))
for demand, avail in [(390, 25800), (200, 27000), (520, 28800)]:
    t = avail / demand
    N('II', 'Takt time', 'Apply', 'easy', 'A line has %s seconds of available time per shift and customer demand of %d units per shift. What is the takt time in seconds?' % (num(avail), demand), f1(t),
      [(f1(demand / avail), 'That is units per second, the inverse of takt.'), (f1(avail * demand / 1000), 'That multiplies instead of dividing.'), (f1((avail + 3600) / demand), 'That adds break time back in.')],
      'Takt is available time divided by demand.', calc='%d / %d = %.1f' % (avail, demand, t))
for a_, b_ in [(0.9, 0.8), (0.85, 0.7), (0.95, 0.9)]:
    pass
for bl, mi in [(112, 118), (70, 62)]:
    pass
for rate, period in [(0.082, 0.047), (0.12, 0.07), (0.05, 0.02)]:
    N('II', 'Balanced scorecard', 'Understand', 'medium', 'Scrap fell from %s to %s of output. In balanced-scorecard terms this measure belongs mainly to which perspective?' % (pct(rate), pct(period)), 'Internal process',
      [('Customer', 'Customers see claims and delivery, not scrap.'), ('Learning and growth', 'That perspective covers skills and systems.'), ('Financial', 'The financial view would show the cost saving, not the scrap rate itself.')],
      'Scrap is a process-quality measure.', calc='')

# ---------------- III Team management
for n_ in [5, 8, 10]:
    pass
for before, after, sd, n_ in [(61, 74.2, 8.0, 12), (55, 63.5, 6.5, 10), (70, 82, 9.0, 16)]:
    d = (after - before)
    N('III', 'Training gain', 'Apply', 'easy', 'Mean test scores before and after training were %s and %s. What is the mean gain in points?' % (before, after), f1(d),
      [(f1(d / before * 100), 'That is a percentage gain, not points.'), (f1(after), 'That is the after score only.'), (f1(d / sd), 'That is the gain in standard deviations.')],
      'The gain is after minus before.', calc='%s - %s' % (after, before))
for cost_each, n_, gain in [(300, 40, 2800), (450, 24, 15000), (250, 60, 9000)]:
    c = cost_each * n_
    N('III', 'Training return', 'Apply', 'medium', 'Training costs %s per person for %d people and is expected to save %s a year. What is the first-year return on the training cost?' % (money(cost_each), n_, money(gain)), pct((gain - c) / c, 0),
      [(pct(gain / c, 0), 'That is savings over cost, before netting out the cost.'), (pct(c / gain, 0), 'That divides the wrong way round.'), (pct(gain / (c + gain), 0), 'That puts the savings in the denominator as well.')],
      'Return = (benefit - cost) / cost.', calc='(%d - %d) / %d' % (gain, c, c))
for stage_text, stage in [('People are polite, ask what the project is, and depend on the leader for direction.', 'Forming'), ('Members argue about methods and roles and subgroups form.', 'Storming'), ('Members agree on ground rules and start to share work.', 'Norming'), ('The team solves problems on its own and moves fast.', 'Performing')]:
    others = [s for s in ['Forming', 'Storming', 'Norming', 'Performing', 'Adjourning'] if s != stage]
    N('III', 'Team stages', 'Understand', 'easy', 'Which stage of team development is described? "%s"' % stage_text, stage,
      [(others[0], 'That stage has different behaviours.'), (others[1], 'That stage has different behaviours.'), (others[2], 'That stage has different behaviours.')], 'The behaviour matches the %s stage.' % stage.lower(), calc='')
for a_, tot in [(7, 20), (30, 100), (9, 12)]:
    pass
for spk in [(45, 20, 20, 15), (30, 30, 25, 15), (60, 15, 15, 10)]:
    top = max(spk)
    N('III', 'Facilitation', 'Apply', 'medium', 'In a one-hour meeting four people spoke for %s percent of the time. Which action best fixes the imbalance?' % ', '.join(str(x) for x in spk) + '?' if False else 'In a meeting four people held %s percent of the airtime. The facilitator wants broader input. Which action best fits?' % '/'.join(str(x) for x in spk), 'Use a round-robin and invite quieter members by name',
      [('Let the loudest speaker keep leading', 'That keeps the imbalance.'), ('End the meeting early', 'That removes the chance to hear everyone.'), ('Send the minutes without discussion', 'That avoids the problem instead of fixing it.')],
      'Structured turn-taking brings in quieter members.', calc='')

# ---------------- IV Define
for need, imp, sat in [('Arrives on the promised day', 9.2, 6.1), ('Easy to reorder', 6.0, 7.5), ('Accurate invoices', 8.0, 5.0)]:
    opp = imp + max(imp - sat, 0)
    N('IV', 'Opportunity score', 'Apply', 'medium', 'A need has importance %.1f and satisfaction %.1f on a ten-point scale. Using opportunity = importance + max(importance - satisfaction, 0), what is the score?' % (imp, sat), f1(opp),
      [(f1(imp - sat), 'That is the gap only.'), (f1(imp + sat), 'That adds the two ratings.'), (f1(imp * sat / 10), 'That multiplies the ratings.')],
      'The formula adds importance to the positive gap.', calc='%.1f + %.1f' % (imp, max(imp - sat, 0)))
for dur in [(3, 5, 2, 4), (6, 4, 7, 3), (2, 8, 3, 5)]:
    a, b, c, d = dur
    N('IV', 'Critical path', 'Apply', 'hard', 'Tasks: A takes %d days; B and C both follow A and take %d and %d days; D follows both B and C and takes %d days. What is the project length in days?' % (a, b, c, d), str(a + max(b, c) + d),
      [(str(a + b + c + d), 'That adds every task as if they ran in sequence.'), (str(a + min(b, c) + d), 'That takes the shorter parallel path.'), (str(max(b, c) + d), 'That drops the first task.')],
      'Length is the longest path through the network.', calc='%d + max(%d, %d) + %d' % (a, b, c, d))
for o, m, p_ in [(4, 6, 14), (3, 5, 13), (10, 12, 20)]:
    mean = (o + 4 * m + p_) / 6; sd = (p_ - o) / 6
    N('IV', 'PERT estimate', 'Apply', 'medium', 'A task has optimistic, most likely and pessimistic times of %d, %d and %d days. What is the PERT expected duration?' % (o, m, p_), f1(mean),
      [(f1((o + m + p_) / 3), 'That is the simple average.'), (f1(m), 'That is the most likely time only.'), (f1((o + p_) / 2), 'That is the midpoint of the range.')],
      'PERT weights the most likely value four times: (o + 4m + p) / 6.', calc='(%d + 4x%d + %d)/6 = %.2f' % (o, m, p_, mean))
    N('IV', 'PERT spread', 'Apply', 'medium', 'For the same task with optimistic %d and pessimistic %d days, what is the PERT standard deviation?' % (o, p_), f2(sd),
      [(f2((p_ - o) / 3), 'That divides by three instead of six.'), (f2((p_ - o)), 'That is the full range.'), (f2((p_ - o) / 12), 'That divides by twelve.')],
      'The standard deviation is the range divided by six.', calc='(%d - %d)/6' % (p_, o))
for mean, sd, dl in [(35.3, 2.38, 36), (20, 2.0, 22), (50, 5.0, 48)]:
    z = (dl - mean) / sd; pr = ss.norm.cdf(z)
    N('IV', 'Probability on time', 'Apply', 'hard', 'A critical path has a mean of %s days and a standard deviation of %s days. What is the probability of finishing within %d days?' % (mean, sd, dl), f2(pr),
      [(f2(1 - pr), 'That is the probability of finishing late.'), (f2(ss.norm.cdf(abs(z))), 'That ignores the sign of z.'), ('0.50', 'That is only true when the deadline equals the mean.')],
      'Find z = (deadline - mean) / sd and read the normal curve.', calc='z = %.2f, P = %.3f' % (z, pr))
for pw, pm in [(5, 3), (3, 1), (1, 5)]:
    pass
for hard, conf, cost in [((118000, 0.9), (64000, 0.7), 140000), ((80000, 0.5), (40000, 0.8), 50000)]:
    pass

# ---------------- V Measure
for steps in [(0.96, 0.93, 0.98), (0.99, 0.95, 0.97, 0.98), (0.91, 0.97, 0.99)]:
    r = math.prod(steps)
    N('V', 'Rolled throughput yield', 'Apply', 'medium', 'Step first-pass yields are %s. What is the rolled throughput yield?' % ', '.join(pct(x, 0) for x in steps), pct(r),
      [(pct(sum(steps) / len(steps)), 'That averages the steps instead of multiplying.'), (pct(min(steps)), 'That is only the worst step.'), (pct(1 - r), 'That is the loss, not the yield.')],
      'RTY is the product of the step yields.', calc=' x '.join('%.2f' % x for x in steps) + ' = %.4f' % r)
    N('V', 'Defects per unit', 'Apply', 'hard', 'A process has a rolled throughput yield of %s. What are the approximate defects per unit, assuming a Poisson model?' % pct(r), f3(-math.log(r)),
      [(f3(1 - r), 'That is the share of units with a defect, not defects per unit.'), (f3(math.log(r)), 'That has the wrong sign.'), (f3(r), 'That is the yield itself.')],
      'DPU = -ln(RTY).', calc='-ln(%.4f)' % r)
for p_, e_, N_ in [(0.10, 0.03, 1200), (0.20, 0.05, 500), (0.05, 0.02, 3000)]:
    n0 = math.ceil(1.96 ** 2 * p_ * (1 - p_) / e_ ** 2); n1 = math.ceil(n0 / (1 + (n0 - 1) / N_))
    N('V', 'Sample size', 'Apply', 'hard', 'To estimate a proportion near %s within %s at 95 percent confidence in a lot of %s items, with the finite-population correction, what sample size is needed?' % (pct(p_, 0), pct(e_, 0), num(N_)), str(n1),
      [(str(n0), 'That ignores the finite population.'), (str(math.ceil(n0 / 2)), 'That halves the size without justification.'), (str(math.ceil(1.96 ** 2 * 0.25 / e_ ** 2)), 'That uses p = 0.5 and no correction.')],
      'Compute n then adjust by n / (1 + (n - 1)/N).', calc='n0 = %d, adjusted = %d' % (n0, n1))
for s_, m_ in [(2.4, 0.5), (1.5, 0.25), (6.0, 1.0)]:
    n_ = math.ceil((1.96 * s_ / m_) ** 2)
    N('V', 'Sample size for a mean', 'Apply', 'medium', 'The standard deviation is %s and the margin of error wanted for the mean is %s at 95 percent confidence. What sample size is needed?' % (s_, m_), str(n_),
      [(str(math.ceil(n_ ** 0.5)), 'That takes the square root.'), (str(math.ceil(1.96 * s_ / m_)), 'That forgets to square.'), (str(math.ceil((1.645 * s_ / m_) ** 2)), 'That uses the 90 percent value.')],
      'n = (z sigma / E) squared.', calc='(1.96 x %s / %s)^2' % (s_, m_))
for gr, tot in [(0.04, 0.54), (0.015, 0.40), (0.09, 0.60)]:
    sv = math.sqrt(gr / tot); ndc = int(1.41 * math.sqrt((tot - gr) / gr))
    N('V', 'Gage R&R', 'Apply', 'hard', 'A gauge study gives a gage variance of %s and a total variance of %s. What percent of study variation is the gage?' % (gr, tot), pct(sv),
      [(pct(gr / tot), 'That is the percent of variance, not of study variation.'), (pct(1 - sv), 'That is the part-to-part share.'), (pct(gr), 'That treats the variance as a percent.')],
      'Percent of study variation uses standard deviations: sqrt(gage / total).', calc='sqrt(%s/%s)' % (gr, tot))
    N('V', 'Distinct categories', 'Apply', 'hard', 'Gage variance is %s and part-to-part variance is %s. How many distinct categories can the gauge resolve (1.41 times the ratio of standard deviations, truncated)?' % (gr, tot - gr), str(ndc),
      [(str(ndc + 2), 'That rounds up and inflates.'), (str(max(ndc - 2, 1)), 'That inverts the ratio.'), (str(int(math.sqrt((tot - gr) / gr))), 'That omits the 1.41 factor.')],
      'ndc = 1.41 x sd(part) / sd(gage).', calc='1.41 x sqrt(%.3f/%.3f)' % (tot - gr, gr))
for sens, spec, prev in [(0.92, 0.95, 0.04), (0.98, 0.90, 0.02), (0.85, 0.99, 0.10)]:
    ppv = sens * prev / (sens * prev + (1 - spec) * (1 - prev))
    N('V', 'Bayes', 'Apply', 'hard', 'A detector has sensitivity %s and specificity %s. %s of items are defective. Given a flag, what is the probability the item is defective?' % (pct(sens, 0), pct(spec, 0), pct(prev, 0)), pct(ppv),
      [(pct(sens, 0), 'That is the sensitivity, not the posterior.'), (pct(prev, 0), 'That is the prior.'), (pct(1 - spec, 0), 'That is the false-alarm rate.')],
      'Apply Bayes: true flags divided by all flags.', calc='%.3f' % ppv)
for n_, p_, k in [(40, 0.04, 3), (25, 0.08, 2), (60, 0.02, 4)]:
    pr = ss.binom.sf(k - 1, n_, p_)
    N('V', 'Binomial', 'Apply', 'hard', 'The defective rate is %s. In a sample of %d, what is the probability of %d or more defectives?' % (pct(p_, 0), n_, k), f3(pr),
      [(f3(ss.binom.pmf(k, n_, p_)), 'That is exactly %d, not %d or more.' % (k, k)), (f3(ss.binom.cdf(k, n_, p_)), 'That is %d or fewer.' % k), (f3(1 - pr), 'That is the probability of fewer than %d.' % k)],
      'Use the binomial upper tail.', calc='P = %.4f' % pr)
for lam, k in [(1.8, 4), (2.5, 5), (0.8, 2)]:
    pr = ss.poisson.sf(k - 1, lam)
    N('V', 'Poisson', 'Apply', 'hard', 'A part has on average %s defects. What is the probability of %d or more defects?' % (lam, k), f3(pr),
      [(f3(ss.poisson.pmf(k, lam)), 'That is exactly %d.' % k), (f3(ss.poisson.cdf(k, lam)), 'That is %d or fewer.' % k), (f3(math.exp(-lam)), 'That is the probability of none.')],
      'Use the Poisson upper tail.', calc='P = %.4f' % pr)
for mtbf, t in [(400, 100), (250, 50), (1000, 300)]:
    r = math.exp(-t / mtbf)
    N('V', 'Exponential reliability', 'Apply', 'medium', 'A component has a mean life of %d hours. What is the probability it survives %d hours (exponential model)?' % (mtbf, t), f3(r),
      [(f3(1 - r), 'That is the failure probability.'), (f3(1 - t / mtbf), 'That is a linear approximation.'), (f3(t / mtbf), 'That is the ratio itself.')],
      'R = e^(-t/MTBF).', calc='exp(-%d/%d)' % (t, mtbf))
for mean, sdv, usl, lsl in [(25.0, 0.4, 26.5, 23.5), (50.2, 0.05, 50.3, 50.0), (10.1, 0.08, 10.4, 9.8)]:
    cp = (usl - lsl) / (6 * sdv); cpk = min(usl - mean, mean - lsl) / (3 * sdv)
    N('V', 'Cpk', 'Apply', 'medium', 'A process has mean %s, standard deviation %s and limits %s to %s. What is Cpk?' % (mean, sdv, lsl, usl), f2(cpk),
      [(f2(cp), 'That is Cp, which ignores the centring.'), (f2(max(usl - mean, mean - lsl) / (3 * sdv)), 'That uses the farther limit.'), (f2(min(usl - mean, mean - lsl) / (6 * sdv)), 'That divides by 6 sigma instead of 3.')],
      'Cpk uses the nearer specification limit and three sigma.', calc='Cp = %.2f, Cpk = %.2f' % (cp, cpk))
for sw, so in [(0.30, 0.45), (0.10, 0.12), (0.20, 0.31)]:
    N('V', 'Cp versus Pp', 'Understand', 'medium', 'Within-subgroup sigma is %s and overall sigma is %s for the same data. Which index is smaller, and what does the gap show?' % (sw, so), 'Pp is smaller; the gap shows variation between subgroups such as drift',
      [('Cp is smaller; the gap shows gauge error', 'Gauge error is not the cause of the within and overall gap.'), ('They must be equal for stable data', 'They differ whenever the mean moves between subgroups.'), ('Pp is smaller; the gap shows the specification is wrong', 'The specification is not involved in the gap.')],
      'A larger overall sigma lowers Pp relative to Cp.', calc='')
for x, n_ in [(14, 80), (9, 60), (22, 150)]:
    ph = x / n_; hw = 1.96 * math.sqrt(ph * (1 - ph) / n_)
    N('V', 'Proportion interval', 'Apply', 'medium', '%d of %d jobs overran. What is the approximate 95 percent interval for the proportion?' % (x, n_), '%.3f to %.3f' % (ph - hw, ph + hw),
      [('%.3f to %.3f' % (ph - 2 * hw, ph + 2 * hw), 'That doubles the margin.'), ('%.3f to %.3f' % (ph - hw / 2, ph + hw / 2), 'That halves the margin.'), ('%.3f to %.3f' % (ph - 1.96 * math.sqrt(ph / n_), ph + 1.96 * math.sqrt(ph / n_)), 'That omits the 1 - p term.')],
      'Use p +/- z sqrt(p(1-p)/n).', calc='p = %.3f' % ph)
if __name__ == '__main__':
    from collections import Counter
    print({d: len(OUT[d]) for d in DOMS})
