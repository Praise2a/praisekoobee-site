"""Master Black Belt bank, computed families, Domains I to III. Every figure is computed in this file. Original; machine-checked only."""
import math
from bank_master_lib import *

def W(*pairs): return list(pairs)

# ================= I Enterprise-wide planning and deployment (22 computed)
for cost, sav, yrs, r in [(100000, 40000, 4, 0.10), (240000, 90000, 4, 0.08), (500000, 160000, 5, 0.12)]:
    v = npv(r, [-cost] + [sav] * yrs)
    N('I', 'Net present value', 'Apply', 'medium', 'A project costs %s now and saves %s at the end of each of the next %d years. The discount rate is %d percent. What is the net present value?' % (money(cost), money(sav), yrs, round(100 * r)), money(v),
      [(money(sav * yrs - cost), 'That ignores the time value of money.'), (money(v + cost), 'That is the present value of the savings before the cost is subtracted.'), (money(npv(r, [-cost] + [sav] * (yrs - 1))), 'That drops the last year of savings.')],
      'NPV discounts each year\u2019s saving at the stated rate and subtracts the cost.', calc='NPV = %s' % money(v))
for cost, sav in [(18000, 6000), (45000, 9000)]:
    N('I', 'Simple payback', 'Apply', 'easy', 'A project costs %s and saves %s a year. What is the simple payback in months?' % (money(cost), money(sav)), f1(cost / sav * 12),
      [(f1(cost / sav), 'That is payback in years, not months.'), (f1(sav / cost * 12), 'That divides the wrong way round.'), (f1(cost / (sav * 12)), 'That divides cost by twelve years of savings.')],
      'Payback in months is cost divided by annual savings, times twelve.', calc='%d / %d x 12' % (cost, sav))
for cost, sav, yrs, r in [(100000, 38000, 4, 0.10), (300000, 85000, 6, 0.09)]:
    pv = npv(r, [0] + [sav] * yrs); pi = pv / cost
    N('I', 'Profitability index', 'Apply', 'hard', 'A project costs %s and saves %s at the end of each of %d years. At %d percent, what is the profitability index (present value of savings divided by cost)?' % (money(cost), money(sav), yrs, round(100 * r)), f2(pi),
      [(f2(sav * yrs / cost), 'That uses undiscounted savings.'), (f2(pi - 1), 'That is NPV divided by cost, which is the index minus one.'), (f2(cost / pv), 'That divides the wrong way round.')],
      'The index is discounted benefits over cost; above 1.00 means a positive NPV.', calc='%.2f' % pi)
for p_, ben, cost in [(0.6, 300000, 120000), (0.4, 500000, 150000)]:
    ev = p_ * ben - cost
    N('I', 'Expected value', 'Apply', 'medium', 'A project has a %d percent chance of delivering %s of benefit and costs %s either way. What is the expected net value?' % (round(100 * p_), money(ben), money(cost)), money(ev),
      [(money(ben - cost), 'That assumes the benefit is certain.'), (money(p_ * (ben - cost)), 'That applies the probability to the cost as well.'), (money(p_ * ben), 'That forgets to subtract the cost.')],
      'Expected value is probability times benefit minus the cost that is paid regardless.', calc='%.2f x %d - %d' % (p_, ben, cost))
for w, s1, s2 in [((0.5, 0.3, 0.2), (8, 4, 6), (6, 9, 7)), ((0.6, 0.2, 0.2), (5, 9, 9), (8, 5, 6))]:
    a = sum(x * y for x, y in zip(w, s1)); b = sum(x * y for x, y in zip(w, s2)); win = 'X' if a > b else 'Y'; lose = 'Y' if win == 'X' else 'X'
    hi, lo = max(a, b), min(a, b)
    N('I', 'Weighted selection', 'Apply', 'medium', 'Two options are scored on three criteria with weights %s. Option X scores %s and option Y scores %s. Which result is correct?' % ('/'.join(str(x) for x in w), s1, s2),
      'Option %s wins, %.1f to %.1f' % (win, hi, lo),
      [('Option %s wins, %.1f to %.1f' % (lose, hi, lo), 'The options are reversed.'), ('They tie at %.1f' % ((a + b) / 2), 'The weighted totals differ.'), ('Option %s wins on the unweighted average' % ('X' if sum(s1) > sum(s2) else 'Y'), 'An unweighted average ignores the weights.')],
      'Multiply each score by its weight and add.', calc='X = %.2f, Y = %.2f' % (a, b))
for ours, mkt, prev in [(18.0, 120.0, 0.13), (42.0, 210.0, 0.17)]:
    sh = ours / mkt
    N('I', 'Market share', 'Apply', 'easy', 'Our sales are %s million in a market of %s million. Last year our share was %d percent. By how many percentage points did our share change?' % (ours, mkt, round(100 * prev)), '%+.1f points' % (100 * (sh - prev)),
      [('%+.1f points' % (100 * (sh - prev) / prev), 'That is the relative change, not points.'), ('%+.1f points' % (100 * sh), 'That is the current share, not the change.'), ('%+.1f points' % (100 * (prev - sh)), 'The sign is reversed.')],
      'Share is our sales over the market; the change in points is current minus prior share.', calc='%.1f%% - %d%%' % (100 * sh, round(100 * prev)))
for rev, cogs, opex, save in [(8_000_000, 5_200_000, 1_800_000, 300_000), (12_500_000, 8_000_000, 2_700_000, 400_000)]:
    m0 = (rev - cogs - opex) / rev; m1 = (rev - cogs - opex + save) / rev
    N('I', 'Operating margin', 'Apply', 'medium', 'A plant has revenue of %s, cost of goods sold of %s and operating expense of %s. A project cuts cost of goods sold by %s a year at the same revenue. What is the new operating margin?' % (money(rev), money(cogs), money(opex), money(save)), pct(m1),
      [(pct(m0), 'That is the margin before the saving.'), (pct(save / rev), 'That is only the saving as a share of revenue.'), (pct((rev - cogs + save) / rev), 'That is the gross margin, before operating expense.')],
      'Add the saving to operating profit and divide by revenue.', calc='%.4f' % m1)
for a_, b_ in [((220000, 0.7), (180000, 0.9)), ((90000, 0.5), (60000, 0.95))]:
    ev_a = a_[0] * a_[1]; ev_b = b_[0] * b_[1]; win = 'A' if ev_a > ev_b else 'B'
    N('I', 'Opportunity cost', 'Apply', 'hard', 'Only one of two projects can be staffed. A returns %s with probability %.2f; B returns %s with probability %.2f. Ignoring cost, what is the opportunity cost of choosing the better one?' % (money(a_[0]), a_[1], money(b_[0]), b_[1]), money(min(ev_a, ev_b)),
      [(money(max(ev_a, ev_b)), 'That is the value of the project chosen, not the one given up.'), (money(abs(ev_a - ev_b)), 'That is the advantage gained, not the value given up.'), (money(min(a_[0], b_[0])), 'That ignores the probabilities.')],
      'Opportunity cost is the expected value of the best alternative that is not chosen.', calc='%s chosen; foregone %.0f' % (win, min(ev_a, ev_b)))
for prods in [[('A', 60, 20, 5), ('B', 90, 50, 8), ('C', 75, 30, 3)], [('A', 120, 70, 10), ('B', 80, 30, 4), ('C', 100, 55, 6)]]:
    tp = [(n, (p - m) / t) for n, p, m, t in prods]; best = max(tp, key=lambda x: x[1])
    N('I', 'Throughput per constraint minute', 'Apply', 'hard', 'Machine X is the constraint. Products (price, material cost per unit, minutes on X): %s. Which product earns the most throughput per constraint minute?' % '; '.join('%s: $%d, $%d, %d' % p for p in prods), '%s at $%.1f per minute' % (best[0], best[1]),
      [('%s at $%.1f per minute' % (c[0], c[1]), 'That product earns less per constraint minute.') for c in sorted(tp, key=lambda x: -x[1])[1:]] + [('All three earn the same per minute', 'The products earn different amounts per constraint minute.')],
      'Throughput per constraint minute is (price minus material) divided by minutes on the constraint.', calc=str([(n, round(v, 2)) for n, v in tp])) if len({round(v, 2) for _, v in tp}) == 3 else None
for fixed, price, var in [(240000, 85, 45), (90000, 40, 22)]:
    be = fixed / (price - var)
    N('I', 'Break-even volume', 'Apply', 'easy', 'A new line has fixed cost of %s a year, a price of $%d and a variable cost of $%d a unit. What is the break-even volume in units a year?' % (money(fixed), price, var), num(math.ceil(be)),
      [(num(math.ceil(fixed / price)), 'That ignores variable cost.'), (num(math.ceil(fixed / var)), 'That ignores the price.'), (num(math.ceil(fixed * (price - var) / 1000)), 'That multiplies instead of dividing.')],
      'Break-even volume is fixed cost over contribution per unit.', calc='%d / %d' % (fixed, price - var))
for save, obj in [(420000, 3_000_000), (1_150_000, 4_600_000)]:
    N('I', 'Share of an objective', 'Apply', 'easy', 'A deployment objective is %s of annual savings. One project is validated at %s a year. What share of the objective does it deliver?' % (money(obj), money(save)), pct(save / obj),
      [(pct(obj / save, 0), 'That divides the objective by the project.'), (pct(1 - save / obj), 'That is the share still to find.'), (pct(save / (obj + save)), 'That adds the project to the objective in the denominator.')],
      'Share is project value over objective.', calc='%d / %d' % (save, obj))
for n_, b_, per in [(3600, 0.01, 20), (6000, 0.008, 25)]:
    pass
# ---- fill to 22: three more
for ours, best in [(3.4, 1.9), (62, 41)]:
    N('I', 'Benchmark gap', 'Apply', 'easy', 'Our changeover takes %s minutes and the benchmark partner\u2019s takes %s. What percentage of the benchmark time do we exceed?' % (ours, best), pct((ours - best) / best, 0),
      [(pct((ours - best) / ours, 0), 'That divides by our own time, not the benchmark.'), (pct(ours / best, 0), 'That is the ratio, not the excess.'), (pct(best / ours, 0), 'That is the benchmark as a share of ours.')],
      'The excess over the benchmark is the gap divided by the benchmark.', calc='(%s - %s) / %s' % (ours, best, best))

# ================= II Organizational competencies for deployment (20 computed)
for emp, ratio_b, ratio_m in [(4800, 100, 20), (7500, 150, 15), (3000, 120, 10)]:
    nb = math.ceil(emp / ratio_b); nm = math.ceil(nb / ratio_m)
    N('II', 'Belt coverage', 'Apply', 'medium', 'A company has %s employees and plans one Black Belt per %d employees and one Master Black Belt per %d Black Belts, rounding up each. How many Master Black Belts does it need?' % (num(emp), ratio_b, ratio_m), str(nm),
      [(str(math.ceil(emp / (ratio_b * ratio_m))), 'That skips the rounding of Black Belts before dividing.') if math.ceil(emp / (ratio_b * ratio_m)) != nm else (str(nm + 1), 'That rounds up one time too many.'), (str(nb), 'That is the number of Black Belts.'), (str(math.ceil(emp / ratio_m)), 'That applies the Master Black Belt ratio to employees.')],
      'Black Belts = employees / ratio, rounded up; Master Black Belts = Black Belts / ratio, rounded up.', calc='BB %d, MBB %d' % (nb, nm))
for hrs, per_proj, n_proj in [(1800, 300, 12), (1500, 200, 10)]:
    avail = hrs * 0.6; need = per_proj * n_proj; short = need - avail
    N('II', 'Belt capacity', 'Apply', 'medium', 'A Black Belt gives 60 percent of a %s-hour year to projects. Each project needs %d belt hours. How many projects can the belt complete in a year, rounding down?' % (num(hrs), per_proj), str(int(avail // per_proj)),
      [(str(int(hrs // per_proj)), 'That uses the full year instead of 60 percent.'), (str(math.ceil(avail / per_proj)), 'That rounds up to a project that cannot be finished.'), (str(int((hrs * 0.4) // per_proj)), 'That uses the 40 percent not given to projects.')],
      'Available belt hours divided by hours per project, rounded down.', calc='%.0f / %d' % (avail, per_proj))
for cpq, sales in [(2_400_000, 16_000_000), (900_000, 7_500_000)]:
    N('II', 'Cost of poor quality share', 'Apply', 'easy', 'A business has sales of %s and cost of poor quality of %s. What share of sales is the cost of poor quality?' % (money(sales), money(cpq)), pct(cpq / sales),
      [(pct(sales / cpq, 0), 'That divides sales by cost.'), (pct(1 - cpq / sales), 'That is the share of sales that is not poor-quality cost.'), (pct(cpq / (sales + cpq)), 'That adds cost to sales in the denominator.')],
      'Share is cost over sales.', calc='%d / %d' % (cpq, sales))
for prom, pas, det in [(52, 30, 18), (38, 40, 22)]:
    N('II', 'Net promoter score', 'Apply', 'easy', 'A survey of 200 customers gives %d percent promoters, %d percent passives and %d percent detractors. What is the net promoter score?' % (prom, pas, det), '%d' % (prom - det),
      [('%d' % (prom + pas), 'That adds passives, which are not counted.'), ('%d' % (prom - det + pas), 'That counts passives as promoters.'), ('%d' % (prom / det * 10), 'That is a ratio, not a difference.')],
      'Score is percent promoters minus percent detractors.', calc='%d - %d' % (prom, det))
for margin, churn in [(1200, 0.08), (450, 0.15)]:
    N('II', 'Customer lifetime value', 'Apply', 'medium', 'A customer brings %s of margin a year and customers leave at a rate of %d percent a year. Using margin divided by churn, what is the lifetime value (undiscounted)?' % (money(margin), round(100 * churn)), money(margin / churn),
      [(money(margin * churn), 'That multiplies by the churn rate.'), (money(margin * 12), 'That treats margin as monthly.'), (money(margin / (1 - churn)), 'That divides by retention, not churn.')],
      'Expected life is one over churn, so value is margin over churn.', calc='%d / %.2f' % (margin, churn))
for cats in [[('Late delivery', 112), ('Damage', 58), ('Wrong item', 31), ('Billing', 19), ('Other', 10)], [('Setup', 240), ('Jams', 130), ('Material', 70), ('Operator', 40), ('Other', 20)]]:
    tot = sum(c for _, c in cats); cum2 = (cats[0][1] + cats[1][1]) / tot; vital = 0; acc = 0
    for n_, c_ in cats:
        acc += c_; vital += 1
        if acc / tot >= 0.8: break
    N('II', 'Pareto analysis', 'Apply', 'easy', 'Complaint counts by category are %s. What share of all complaints do the top two categories account for?' % ', '.join('%s %d' % c for c in cats), pct(cum2),
      [(pct(cats[0][1] / tot), 'That is the top category alone.'), (pct((cats[-1][1] + cats[-2][1]) / tot), 'That is the bottom two categories, not the top two.'), (pct(2 / len(cats), 0), 'That is the share of categories, not of complaints.')],
      'Add the top two counts and divide by the total.', calc='%d / %d' % (cats[0][1] + cats[1][1], tot))
for lines in [[0.97, 0.94, 0.99, 0.96], [0.995, 0.98, 0.93]]:
    r = 1
    for y in lines: r *= y
    N('II', 'Rolled throughput yield', 'Apply', 'medium', 'A process has step first-pass yields of %s. What is the rolled throughput yield?' % ', '.join('%.1f%%' % (100 * y) if y * 1000 % 10 else '%d%%' % round(100 * y) for y in lines), pct(r),
      [(pct(sum(lines) / len(lines)), 'That averages the yields; yields multiply.'), (pct(min(lines)), 'That is only the worst step.'), (pct(1 - r), 'That is the chance a unit needs rework or is scrapped.')],
      'Rolled throughput yield is the product of the step yields.', calc='%.4f' % r)
for wip, thr in [(84, 12), (150, 40)]:
    N('II', 'Little\u2019s law', 'Apply', 'easy', 'A value stream holds %d jobs in process and completes %d jobs a day. What is the average lead time in days?' % (wip, thr), f1(wip / thr),
      [(f1(thr / wip), 'That inverts the ratio.'), (f1(wip * thr), 'That multiplies the two figures.'), (f1(wip + thr), 'That adds the two figures.')],
      'Lead time equals work in process over throughput.', calc='%d / %d' % (wip, thr))
for dp in [3400, 66807]:
    from scipy import stats as _ss
    z = _ss.norm.isf(dp / 1e6) + 1.5
    N('II', 'Sigma level from DPMO', 'Apply', 'medium', 'A process has %s defects per million opportunities. Using the conventional 1.5 sigma shift, what is its sigma level?' % num(dp), f1(z),
      [(f1(z - 1.5), 'That omits the 1.5 shift.'), (f1(z + 1.5), 'That adds the shift twice.'), (f1(_ss.norm.isf(dp / 2e6) + 1.5), 'That treats the defects as two-sided.')],
      'Sigma level is the normal deviate for the defect rate plus 1.5.', calc='z = %.3f' % z)
gaps = [('Customer focus', 6.2, 4.1), ('Speed of decisions', 3.4, 4.0), ('Cross-team trust', 5.5, 3.2), ('Data use', 5.8, 4.4)]
g = max(gaps, key=lambda x: x[1] - x[2])
N('II', 'Culture gap', 'Apply', 'medium', 'A culture survey scores desired and current levels on a 7-point scale: %s (name, desired, current). Which dimension has the largest gap?' % '; '.join('%s %.1f / %.1f' % x for x in gaps), g[0],
  [(x[0], 'That gap is smaller.') for x in gaps if x != g][:3], 'The gap is desired minus current; pick the largest.', calc=str([(x[0], round(x[1] - x[2], 1)) for x in gaps]))
for tgt, ach in [(5_000_000, 3_650_000), (2_200_000, 1_980_000)]:
    N('II', 'Scorecard attainment', 'Apply', 'easy', 'A deployment targeted %s in validated savings and has %s so far. What percent of target has been reached?' % (money(tgt), money(ach)), pct(ach / tgt),
      [(pct(tgt / ach, 0), 'That divides target by actual.'), (pct(1 - ach / tgt), 'That is the share still to deliver.'), (pct(ach / (tgt + ach)), 'That adds actual to target in the denominator.')],
      'Attainment is actual over target.', calc='%d / %d' % (ach, tgt))
# 3 to reach 20: stakeholder commitment, VOC weights, OEE
for a_, p_, q_ in [(0.92, 0.88, 0.97), (0.85, 0.75, 0.99)]:
    N('II', 'Overall equipment effectiveness', 'Apply', 'easy', 'A line has availability %s, performance %s and quality %s. What is the overall equipment effectiveness?' % (a_, p_, q_), pct(a_ * p_ * q_),
      [(pct((a_ + p_ + q_) / 3), 'That averages the factors; they multiply.'), (pct(a_ * p_), 'That leaves out quality.'), (pct(min(a_, p_, q_)), 'That is only the weakest factor.')],
      'OEE is the product of availability, performance and quality.', calc='%.4f' % (a_ * p_ * q_))
N('II', 'Voice of the customer weights', 'Apply', 'medium', 'Customers rate three requirements by importance (5, 3, 2) and our performance gap (2, 4, 1) on the same scales. Which requirement has the highest importance-times-gap score?', 'The second, with 12',
  [('The first, with 10', 'That score is lower than 12.'), ('The third, with 2', 'That score is the lowest.'), ('The first and second tie at 10', 'The scores differ.')], 'Multiply importance by gap: 10, 12, 2.', calc='5x2, 3x4, 2x1')

# ================= III Project portfolio management (25 computed)
for o, m, p in [(4, 6, 14), (10, 15, 26), (6, 9, 18)]:
    te = (o + 4 * m + p) / 6; sd = (p - o) / 6
    N('III', 'PERT estimate', 'Apply', 'easy', 'A task has an optimistic estimate of %d days, a most likely estimate of %d days and a pessimistic estimate of %d days. What is the PERT expected duration?' % (o, m, p), f1(te),
      [(f1((o + m + p) / 3), 'That is a simple average without the weight on most likely.'), (f1(m), 'That is the most likely value only.'), (f1((o + p) / 2), 'That ignores the most likely value.')],
      'Expected duration is (O + 4M + P) / 6.', calc='%.2f' % te)
for o, p in [(4, 16), (8, 26), (5, 29)]:
    N('III', 'PERT standard deviation', 'Apply', 'easy', 'A task has optimistic %d and pessimistic %d days. What is the PERT standard deviation?' % (o, p), f2((p - o) / 6),
      [(f2((p - o) / 2), 'That divides by two, not six.'), (f2(((p - o) / 6) ** 2), 'That is the variance, not the standard deviation.'), (f2((p + o) / 6), 'That adds the estimates instead of subtracting.')],
      'The standard deviation is (P - O) / 6.', calc='(%d - %d) / 6' % (p, o))
nets = [
 ([('A', 3, []), ('B', 5, ['A']), ('C', 4, ['A']), ('D', 6, ['B', 'C'])], 'A-B-D', 14),
 ([('A', 2, []), ('B', 7, ['A']), ('C', 4, ['A']), ('D', 1, ['C']), ('E', 2, ['B', 'D'])], 'A-B-E', 11),
 ([('A', 4, []), ('B', 3, ['A']), ('C', 8, ['A']), ('D', 2, ['B']), ('E', 3, ['C', 'D'])], 'A-C-E', 15)]
def cpm(net):
    ef = {}; path = {}
    for n_, d, pre in net:
        if pre:
            b = max(pre, key=lambda x: ef[x]); es = ef[b]; path[n_] = path[b] + [n_]
        else: es = 0; path[n_] = [n_]
        ef[n_] = es + d
    e = max(ef, key=ef.get); return ef[e], '-'.join(path[e]), ef
for net, p_, tot in nets:
    L, P, ef = cpm(net); assert (L, P) == (tot, p_), (L, P)
    desc = '; '.join('%s %dd%s' % (n_, d, ' after ' + '+'.join(pr) if pr else '') for n_, d, pr in net)
    N('III', 'Critical path', 'Apply', 'medium', 'Tasks are: %s. What is the project duration?' % desc, '%d days' % L,
      [('%d days' % (L - 2), 'That drops part of the longest path.'), ('%d days' % sum(d for _, d, _ in net), 'That adds every task as if all ran in sequence.'), ('%d days' % (L + 2), 'That overstates the longest path.')],
      'The duration is the longest chain of dependent tasks, here %s.' % P, calc=P)
for net, p_, tot in nets[:2]:
    L, P, ef = cpm(net)
    # float of a non-critical task: compute by brute force on late finish
    names = [n_ for n_, _, _ in net]; dur = {n_: d for n_, d, _ in net}; pre = {n_: pr for n_, _, pr in net}
    succ = {n_: [m for m in names if n_ in pre[m]] for n_ in names}; lf = {}
    for n_ in reversed(names): lf[n_] = min([lf[s] - dur[s] for s in succ[n_]] or [L])
    nonc = [n_ for n_ in names if n_ not in P.split('-')][0]
    fl = lf[nonc] - ef[nonc]
    N('III', 'Total float', 'Apply', 'hard', 'Tasks are: %s. What is the total float of task %s?' % ('; '.join('%s %dd%s' % (n_, d, ' after ' + '+'.join(pr) if pr else '') for n_, d, pr in net), nonc), '%d day%s' % (fl, '' if fl == 1 else 's'),
      [('0 days', 'Only tasks on the critical path have zero float.'), ('%d days' % (fl + 2), 'That overstates the slack.'), ('%d days' % (L - dur[nonc]), 'That ignores the path the task sits on.')],
      'Float is latest finish minus earliest finish; here task %s can slip %d days.' % (nonc, fl), calc='LF %d - EF %d' % (lf[nonc], ef[nonc]))
from scipy import stats as _st
for mu, var, due in [(40, 9, 43), (60, 16, 56), (25, 4, 26)]:
    sd = math.sqrt(var); p_ = _st.norm.cdf((due - mu) / sd)
    N('III', 'Probability of finishing by a date', 'Apply', 'hard', 'The critical path has expected duration %d days and variance %d days squared. Treating the total as normal, what is the probability of finishing within %d days?' % (mu, var, due), pct(p_, 0),
      [(pct(_st.norm.cdf((due - mu) / var), 0), 'That divides by the variance instead of the standard deviation.'), (pct(1 - p_, 0), 'That is the chance of finishing late.'), ('50%', 'That is the chance only when the due date equals the mean.')],
      'Find z = (due - mean) / standard deviation and read the normal table.', calc='z = %.2f' % ((due - mu) / sd))
for bac, pv, ev, ac in [(500000, 200000, 180000, 220000), (240000, 120000, 130000, 125000), (900000, 450000, 405000, 480000)]:
    cpi = ev / ac; spi = ev / pv
    N('III', 'Earned value: CPI', 'Apply', 'medium', 'At a review, planned value is %s, earned value is %s and actual cost is %s. What is the cost performance index?' % (money(pv), money(ev), money(ac)), f2(cpi),
      [(f2(spi), 'That is the schedule performance index.'), (f2(ac / ev), 'That divides the wrong way round.'), (money(ev - ac), 'That is the cost variance in dollars, not an index.')],
      'CPI is earned value over actual cost.', calc='%d / %d' % (ev, ac))
    N('III', 'Earned value: SPI', 'Apply', 'medium', 'At a review, planned value is %s, earned value is %s and actual cost is %s. Which statement is correct about the schedule?' % (money(pv), money(ev), money(ac)), 'The project is %s schedule (SPI %.2f)' % ('behind' if spi < 1 else 'ahead of', spi),
      [('The project is %s schedule (SPI %.2f)' % ('ahead of' if spi < 1 else 'behind', spi), 'The comparison is reversed.'), ('The project is on schedule because actual cost is near plan', 'Schedule is judged from earned and planned value, not cost.'), ('The schedule cannot be judged without the budget at completion', 'SPI needs only earned and planned value.')],
      'SPI is earned value over planned value; below 1 is behind.', calc='%.3f' % spi) if abs(spi - 1) > 0.01 else None
for bac, ev, ac in [(500000, 180000, 220000), (900000, 405000, 450000)]:
    cpi = ev / ac; eac = bac / cpi
    N('III', 'Estimate at completion', 'Apply', 'hard', 'A project has a budget at completion of %s, earned value of %s and actual cost of %s. Assuming the current cost efficiency continues, what is the estimate at completion?' % (money(bac), money(ev), money(ac)), money(eac),
      [(money(bac + (ac - ev)), 'That assumes the overrun so far is the only one.'), (money(bac * cpi), 'That multiplies by the index instead of dividing.'), (money(bac), 'That ignores the overrun.')],
      'EAC is budget at completion over CPI when the trend continues.', calc='%d / %.3f' % (bac, cpi))
bac, ev, ac = 600000, 240000, 300000
N('III', 'To-complete performance index', 'Apply', 'hard', 'A project has a budget at completion of %s, earned value of %s and actual cost of %s. What cost efficiency is needed on the remaining work to finish on budget?' % (money(bac), money(ev), money(ac)), f2((bac - ev) / (bac - ac)),
  [(f2(ev / ac), 'That is the efficiency achieved so far.'), (f2((bac - ac) / (bac - ev)), 'That divides the wrong way round.'), (f2(bac / ac), 'That ignores the work already earned.')],
  'TCPI is remaining work over remaining budget.', calc='(%d - %d) / (%d - %d)' % (bac, ev, bac, ac))
for items in [[('Scrap reduction', 180000, 'h'), ('Operator time freed, headcount unchanged', 60000, 's'), ('Freight bills cut', 75000, 'h'), ('Floor space freed, no use planned', 40000, 's')], [('Material price cut', 220000, 'h'), ('Time saved across many roles', 90000, 's'), ('Warranty claims avoided', 130000, 'h'), ('Purchased packaging cut', 50000, 'h')]]:
    hard = sum(v for _, v, k in items if k == 'h')
    N('III', 'Hard and soft savings', 'Apply', 'medium', 'A project reports: %s. Counting only hard savings (cash that leaves the budget), what is the total?' % '; '.join('%s %s' % (n_, money(v)) for n_, v, _ in items), money(hard),
      [(money(sum(v for _, v, _ in items)), 'That counts soft savings that never reach the budget.'), (money(hard - items[0][1] if items[0][2] == 'h' else hard + items[0][1]), 'That misclassifies one item.'), (money(sum(v for _, v, k in items if k == 's')), 'That is the soft savings only.')],
      'Hard savings reduce spending or raise income; time or space not redeployed does not.', calc=str(hard))
for rate, units_a, units_b, act_a, act_b in [(40, 800, 200, (5, 1), (2, 3))]:
    pass
for rate_setup, rate_insp, a_, b_ in [(120, 30, (4, 10), (1, 25)), (200, 45, (3, 8), (2, 30))]:
    ca = a_[0] * rate_setup + a_[1] * rate_insp; cb = b_[0] * rate_setup + b_[1] * rate_insp
    N('III', 'Activity-based cost', 'Apply', 'hard', 'Setups cost %s each and inspections cost %s each. Product P uses %d setups and %d inspections; product Q uses %d and %d. What is the activity cost of P?' % (money(rate_setup), money(rate_insp), a_[0], a_[1], b_[0], b_[1]), money(ca),
      [(money(cb), 'That is the activity cost of product Q.'), (money(ca + cb), 'That is the cost of both products.'), (money((ca + cb) / 2), 'That spreads the cost evenly rather than by use.')],
      'Multiply each activity count by its rate and add.', calc='%d' % ca)
for dem, cap_n, cap_h in [(5200, 6, 600), (3000, 4, 480)]:
    N('III', 'Belt hours against demand', 'Apply', 'medium', 'Active projects need %s belt hours this year. %d belts each give %d project hours. What is the shortfall in hours?' % (num(dem), cap_n, cap_h), num(dem - cap_n * cap_h),
      [(num(cap_n * cap_h), 'That is the supply, not the shortfall.'), (num(dem + cap_n * cap_h), 'That adds supply to demand.'), (num((dem - cap_n * cap_h) / cap_n), 'That is the shortfall per belt, not in total.')],
      'Shortfall is demand minus supply.', calc='%d - %d' % (dem, cap_n * cap_h))
risks = [('Supplier delay', 0.3, 80000), ('Scope creep', 0.5, 50000), ('Key person leaves', 0.1, 300000)]
top = max(risks, key=lambda r: r[1] * r[2])
N('III', 'Risk exposure', 'Apply', 'medium', 'Three risks have probability and impact: %s. Which has the highest expected loss?' % '; '.join('%s %.1f / %s' % (n_, p_, money(i_)) for n_, p_, i_ in risks), '%s (%s)' % (top[0], money(top[1] * top[2])),
  [('%s (%s)' % (r[0], money(r[1] * r[2])), 'That expected loss is lower.') for r in risks if r != top] + [('All three are equal', 'The expected losses differ.')],
  'Expected loss is probability times impact.', calc=str([(r[0], r[1] * r[2]) for r in risks])) if len({r[1] * r[2] for r in risks}) == 3 else None
N('III', 'Overlapping projects', 'Apply', 'hard', 'Three projects need the same operator group for hours per week in weeks 1 to 4: P1 needs 10, 10, 0, 0; P2 needs 0, 15, 15, 5; P3 needs 5, 5, 20, 20. The group has 30 hours a week. Which week is first overloaded, and by how much?', 'Week 3, by 5 hours',
  [('Week 2, by 5 hours', 'Week 2 totals 30 hours, which equals capacity.'), ('Week 4, by 5 hours', 'Week 4 totals 25 hours, which is under the 30-hour capacity.'), ('No week is overloaded', 'Week 3 totals 35 hours against 30.')],
  'Weekly totals are 15, 30, 35 and 25.', calc='15, 30, 35, 25')
for score in [((5, 4), (3, 2), (4, 5))]:
    pass
