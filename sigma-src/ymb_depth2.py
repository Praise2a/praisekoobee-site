"""Depth batch 2: a second worked case and a decision rule for the next thinnest Master lessons. Every number is computed here from simulated or stated data."""
import itertools, math
import numpy as np
from scipy import stats as ss, optimize as so
from yc_base import h, p, tbl, SIM
from ymb_depth import DEPTH, rule, f1, f2, f3, _pv
d = lambda v: '${:,.0f}'.format(v)

# 1. Earned value: three ways to forecast the cost at completion
def _ev():
    BAC, PV, EV, AC = 480000, 240000, 264000, 300000; cpi = EV / AC; spi = EV / PV
    e1 = BAC / cpi; e2 = AC + (BAC - EV); e3 = AC + (BAC - EV) / (cpi * spi); tcpi = (BAC - EV) / (BAC - AC)
    assert spi > 1 > cpi and e2 < e3 < e1 and abs(cpi - 0.88) < 1e-9
    rows = [('Past cost trend continues', 'BAC / CPI', d(e1), d(e1 - BAC)), ('The overrun was a one-off', 'AC + (BAC \u2212 EV)', d(e2), d(e2 - BAC)), ('Cost and schedule both stay as they are', 'AC + (BAC \u2212 EV) / (CPI \u00d7 SPI)', d(e3), d(e3 - BAC))]
    return (h('A second case: ahead of schedule and over budget')
        + p('A second project has a budget at completion of %s (%s). At the review its planned value is %s, its earned value %s and its actual cost %s. The cost performance index is %.2f and the schedule performance index %.2f, so the team is ahead of plan and paying more than planned for the work.' % (d(BAC), SIM, d(PV), d(EV), d(AC), cpi, spi),
            'One index gives one forecast, and the right one depends on why the cost is high. If the overrun came from a single event, such as an early purchase at a higher price, the remaining work should cost what was budgeted. If the cost rate will persist, the cost trend is the better guide. The to-complete index, %.2f, says how efficiently the rest must be done to finish on budget.' % tcpi)
        + tbl('Three forecasts of the cost at completion', ['If you believe', 'Formula', 'Estimate at completion', 'Over (+) or under (\u2212) budget'], rows)
        + h('A decision rule for forecasting')
        + rule('<b>Name the cause before choosing the formula.</b> A one-off event points to the second row; a rate problem points to the first.',
               '<b>Report the range, not one number.</b> Here the forecast runs from %s to %s, and the sponsor needs to see both.' % (d(e2), d(e1)),
               '<b>Treat a to-complete index well above 1 with suspicion.</b> If the rest of the project must run %.0f percent better than so far, the budget is not a forecast.' % (100 * (tcpi - 1))))
DEPTH['monitor-with-earned-value-and-correct'] = _ev

# 2. Two projects ranked by NPV and by IRR
def _npv():
    cash = {'Project A': (100000, [45000] * 3), 'Project B': (400000, [140000] * 4)}; r = 0.10
    def npv(rate, c0, fl): return -c0 + sum(f / (1 + rate) ** (t + 1) for t, f in enumerate(fl))
    res = {}
    for k, (c0, fl) in cash.items():
        irr = so.brentq(lambda x: npv(x, c0, fl), 0.0001, 5); n = npv(r, c0, fl); res[k] = (c0, n, irr, 1 + n / c0)
    a, b = res['Project A'], res['Project B']; assert a[2] > b[2] and b[1] > a[1] and a[3] > b[3]
    rows = [(k, d(v[0]), d(v[1]), '%.1f%%' % (100 * v[2]), f2(v[3])) for k, v in res.items()]
    return (h('A second case: two projects, two answers')
        + p('Two projects compete for the same capital at a discount rate of %.0f percent (%s). A costs $100,000 and saves $45,000 a year for 3 years; B costs $400,000 and saves $140,000 a year for 4 years.' % (100 * r, SIM),
            'A has the higher internal rate of return, %.1f against %.1f percent, and the higher return per dollar. B adds more value, %s against %s, because it puts more capital to work at a rate above the cost of capital. The measures disagree because they answer different questions: the rate of return says how efficiently the money is used, and net present value says how much value is created.' % (100 * a[2], 100 * b[2], d(b[1]), d(a[1])))
        + tbl('Net present value, internal rate of return and profitability index', ['Project', 'Cost', 'NPV at 10%', 'IRR', 'Profitability index'], rows)
        + h('A decision rule for ranking projects')
        + rule('<b>With capital to spare, take every project with a positive NPV.</b> The ranking does not matter when all can be funded.',
               '<b>With a capital limit, rank by profitability index</b> (present value of the savings divided by the cost) until the money runs out, and check the result against the best single project by NPV.',
               '<b>Never compare IRRs of projects of different size or length</b> without also showing NPV; the larger project can add more value at a lower rate.'))
DEPTH['financial-measures-and-cost-of-quality'] = _npv

# 3. Weibull shape at a fixed characteristic life
def _wb():
    eta = 1000.0; betas = (0.7, 1.0, 2.5); t = 500.0
    R = {b: math.exp(-(t / eta) ** b) for b in betas}; b10 = {b: eta * (-math.log(0.9)) ** (1 / b) for b in betas}; mttf = {b: eta * math.gamma(1 + 1 / b) for b in betas}
    assert R[0.7] < R[1.0] < R[2.5] and b10[0.7] < b10[1.0] < b10[2.5]
    use = {0.7: 'Infant mortality: burn in or screen before shipment; replacing on a schedule makes it worse', 1.0: 'Random failures: replacement by age does not help; improve the design or the load', 2.5: 'Wear-out: replace or overhaul before B10 life'}
    rows = [(f1(b), f1(100 * R[b]), '%.0f' % b10[b], '%.0f' % mttf[b], use[b]) for b in betas]
    return (h('A second case: the same life, three failure patterns')
        + p('Three components have the same scale, a characteristic life of %.0f hours, which is the age by which 63.2 percent have failed whatever the shape (%s). They differ only in the shape: 0.7, 1.0 and 2.5.' % (eta, SIM),
            'At %.0f hours the component with shape 2.5 is still %.1f percent reliable, the exponential one %.1f percent and the early-failure one %.1f percent. The mean time to failure hardly separates them (%.0f, %.0f and %.0f hours), while B10 life, the age by which 10 percent have failed, runs from %.0f to %.0f hours.' % (t, 100 * R[2.5], 100 * R[1.0], 100 * R[0.7], mttf[0.7], mttf[1.0], mttf[2.5], b10[0.7], b10[2.5]))
        + tbl('One scale, three shapes', ['Shape', 'Reliable at 500 h (%)', 'B10 life (hours)', 'Mean time to failure (hours)', 'What to do'], rows)
        + h('A decision rule for maintenance')
        + rule('<b>Read the shape before the mean.</b> The mean life of the three is nearly the same, and the right action for each is different.',
               '<b>Replace by age only when the shape is clearly above 1</b> and a planned replacement costs less than a failure.',
               '<b>Set the interval from B10 or B5 life,</b> not from the mean, because the mean hides the early failures that cause the cost.'))
DEPTH['reliability-modelling-and-weibull-life-data'] = _wb

# 4. Cost to serve: a customer that looks the same on revenue and is not
def _cts():
    cust = {'Customer X': dict(orders=40, rush=2, lines=120, rev=900000, mat=540000), 'Customer Y': dict(orders=40, rush=22, lines=320, rev=900000, mat=540000)}
    rate = dict(order=180.0, rush=950.0, line=35.0); out = {}
    for k, v in cust.items():
        serve = v['orders'] * rate['order'] + v['rush'] * rate['rush'] + v['lines'] * rate['line']; gp = v['rev'] - v['mat']; out[k] = (gp, serve, gp - serve, 100 * (gp - serve) / v['rev'])
    x, y = out['Customer X'], out['Customer Y']; assert x[3] - y[3] > 2.5 and x[2] > y[2]
    rows = [(k, d(cust[k]['rev']), d(v[0]), d(v[1]), d(v[2]), '%.1f%%' % v[3]) for k, v in out.items()]
    return (h('A second case: two customers with the same revenue')
        + p('Two customers each buy $900,000 a year at the same prices and the same material cost (%s). Customer X places 40 orders, 2 of them rush, with 120 lines. Customer Y places 40 orders, 22 of them rush, with 320 lines.' % SIM,
            'Activity rates from the cost study are $%.0f an order, $%.0f extra for a rush order and $%.0f a line. Customer X costs %s to serve and Customer Y %s. After the cost to serve, the margins are %.1f and %.1f percent, so two customers who look identical on a revenue report differ by %.1f points.' % (rate['order'], rate['rush'], rate['line'], d(x[1]), d(y[1]), x[3], y[3], x[3] - y[3]))
        + tbl('Margin after the cost to serve', ['Customer', 'Revenue', 'Gross profit', 'Cost to serve', 'Margin after serving', 'Margin (%)'], rows)
        + h('A decision rule for hard and soft dollars')
        + rule('<b>Show the driver behind each cost,</b> so that a saving on rush orders is traced to the orders that were not rushed.',
               '<b>Count a saving as hard only when a budget line moves.</b> Fewer rush orders reduces overtime and freight; it does not reduce a salary.',
               '<b>Report customer or product margin after the cost to serve</b> when a project changes how orders are taken or shipped, or the benefit will be misplaced.'))
DEPTH['hard-soft-dollars-and-activity-costing'] = _cts

# 5. Belt sizing under different completion rates
def _size():
    want = 16; per = 3; cost = 135000; sc = []
    for share, perbelt in ((0.85, 3), (0.70, 3), (0.85, 2), (0.70, 2)):
        starts = math.ceil(want / share); belts = math.ceil(starts / perbelt); sc.append((share, perbelt, starts, belts, belts * cost))
    assert sc[0][3] == 7 and sc[1][3] == 8 and sc[3][3] == 12
    rows = [('%.0f%%' % (100 * s), str(pb), str(st), str(b), d(c)) for s, pb, st, b, c in sc]
    return (h('A second case: what if the plan is optimistic?')
        + p('The plan above sizes the Black Belt group on an 85 percent completion rate and 3 projects per belt a year, which gives 7 belts. A deployment office should test how much that depends on two guesses (%s). Keeping the target at %d completed projects and the loaded cost at $135,000 a belt, the table changes each guess.' % (SIM, want),
            'If completion falls to 70 percent, 8 belts are needed. If each belt manages only 2 projects, 10 are needed at the original completion rate. If both go wrong the group is %d belts, %s a year, against 7 and %s in the plan.' % (sc[3][3], d(sc[3][4]), d(sc[0][4])))
        + tbl('Black Belts needed for %d completed projects' % want, ['Completion rate', 'Projects per belt per year', 'Projects to start', 'Belts needed', 'Annual belt cost'], rows)
        + h('A decision rule for sizing')
        + rule('<b>Size from the target backwards:</b> completed projects, divided by the completion rate, divided by the projects one belt can run.',
               '<b>Plan on the pessimistic row</b> for the first year and review the rates at the first two quarterly reviews.',
               '<b>Treat the completion rate as something to manage.</b> Stalled projects cost belt time, so a retirement rule is worth a belt or more.'))
DEPTH['size-the-improvement-infrastructure'] = _size

# 6. Qualification: how the pass mark and the weights change who qualifies
def _qual():
    w = (0.25, 0.20, 0.20, 0.15, 0.20)
    P = {'Press speed': (85, 70, 75, 80, 60), 'Core waste': (70, 80, 90, 60, 75), 'Label rework': (90, 55, 70, 80, 60), 'Slitter scrap': (75, 85, 65, 70, 80), 'Warehouse picks': (60, 90, 80, 65, 55), 'Coating weight': (80, 75, 85, 75, 70)}
    sc = {k: sum(a * b for a, b in zip(w, v)) for k, v in P.items()}
    cnt = {m: sum(1 for s in sc.values() if s >= m) for m in (70, 72, 75)}; assert cnt[70] > cnt[72] > cnt[75] >= 0
    wk = {}
    for v in P.values(): wk[v.index(min(v))] = wk.get(v.index(min(v)), 0) + 1
    names = ['business case', 'baseline data', 'sponsor', 'scope', 'resources']; worst = max(wk, key=wk.get)
    rows = [(k, f2(v), 'Qualified' if v >= 72 else ('Within 3 points' if v >= 69 else 'Return for work')) for k, v in sorted(sc.items(), key=lambda kv: -kv[1])]
    return (h('A second case: where the pass mark sits')
        + p('Six more ideas are scored on the same five items and weights (%s). At the pass mark of 72, %d qualify. At 70, %d would; at 75, %d. Moving the mark by a few points changes the portfolio more than any one project does, so the mark is a decision to make deliberately and not a detail.' % (SIM, cnt[72], cnt[70], cnt[75]),
            'Counting each project\u2019s weakest item shows what the funnel should fix upstream: %s is the weakest item for %d of the six. If the weakest item keeps landing in the same place, a template or a coaching session at the screening stage is cheaper than returning projects one by one.' % (names[worst], wk[worst]))
        + tbl('Weighted qualification scores', ['Idea', 'Score', 'Result at a pass mark of 72'], rows)
        + h('A decision rule for qualification')
        + rule('<b>Set the pass mark from capacity,</b> not from comfort: approve the number of projects the belts and sponsors can support.',
               '<b>Return a near miss with its one weakest item named,</b> and give a date to come back. A score within 3 points is a request for a specific fix.',
               '<b>Review the weakest items each quarter</b> and move the fix to the stage where the idea is first written down.'))
DEPTH['identify-and-qualify-projects'] = _qual

# 7. Stakeholder commitment map
def _commit():
    S = [('Plant manager', 5, 4, 5), ('Maintenance lead', 4, 2, 4), ('Shift supervisors', 5, 2, 4), ('Operators', 3, 2, 3), ('Finance partner', 3, 3, 4), ('Union steward', 4, 1, 4)]
    scale = {1: 'Oppose', 2: 'Let it happen', 3: 'Help it happen', 4: 'Make it happen'}
    rows = []; pr = []
    for nm, infl, cur, need in S:
        gap = need - cur; pri = infl * gap; pr.append((pri, nm)); rows.append((nm, str(infl), str(cur), str(need), str(gap), str(pri)))
    pr.sort(reverse=True); top = pr[0][1]; assert top in ('Shift supervisors', 'Union steward'), pr
    order = ', '.join(n for _, n in pr[:3])
    rows.sort(key=lambda r: -int(r[5]))
    return (h('A second case: a commitment map')
        + p('A site is introducing a new standard work process (%s). The team scores each stakeholder\u2019s influence from 1 to 5, current commitment from 1 (oppose) to 4 (make it happen), and the commitment the change needs. The priority is influence times the gap.' % SIM,
            'The shift supervisors and the union steward carry the largest gaps and a lot of influence, so the plan starts with them: %s. The plant manager and the supervisors both have the top influence score, but the plant manager is only one step short, so the plan asks for visible support there and not for persuasion.' % order)
        + tbl('Commitment gap by stakeholder', ['Stakeholder', 'Influence (1 to 5)', 'Now (1 to 4)', 'Needed (1 to 4)', 'Gap', 'Priority'], rows)
        + h('A decision rule for commitment')
        + rule('<b>Close the gaps of the people with most influence first;</b> a gap of two or more needs its own plan.',
               '<b>Ask for the commitment the change needs and no more.</b> Operators who only need to let it happen are not helped by being asked to lead it.',
               '<b>Re-score after each step.</b> A gap that does not move after two conversations needs a different approach, not a third conversation.'))
DEPTH['commitment-gaps-and-change-models'] = _commit

# 8. Voice of the customer weighted by who is speaking
def _voc():
    G = {'Large accounts': (0.60, {'Late delivery': 6, 'Wrong certificate': 3, 'Damaged coil': 2, 'Price': 1}), 'Mid-size': (0.28, {'Late delivery': 10, 'Wrong certificate': 4, 'Damaged coil': 8, 'Price': 6}), 'Small accounts': (0.12, {'Late delivery': 12, 'Wrong certificate': 2, 'Damaged coil': 10, 'Price': 22})}
    themes = ['Late delivery', 'Wrong certificate', 'Damaged coil', 'Price']
    raw = {t: sum(g[1][t] for g in G.values()) for t in themes}; tot = sum(raw.values())
    wt = {t: 0.0 for t in themes}
    for share, c in G.values():
        n = sum(c.values())
        for t in themes: wt[t] += share * c[t] / n
    rraw = sorted(themes, key=lambda t: -raw[t]); rwt = sorted(themes, key=lambda t: -wt[t]); assert rraw[0] != rwt[0]
    rows = [(t, str(raw[t]), f1(100 * raw[t] / tot), f1(100 * wt[t])) for t in rwt]
    return (h('A second case: counting comments, and weighing them')
        + p('A survey returns %d coded comments from three customer groups, which together buy 60, 28 and 12 percent of the volume (%s). Counting comments puts %s first (%.0f percent of comments). Small accounts write the most and spend the least.' % (tot, SIM, rraw[0].lower(), 100 * raw[rraw[0]] / tot),
            'Weighting each group\u2019s comments by its share of volume, so that every group counts in proportion to what it buys, puts %s first (%.1f percent against %.1f) and moves price down from %.1f to %.1f percent. The two rankings answer different questions: the raw count shows what is said most, and the weighted count shows what matters to the revenue.' % (rwt[0].lower(), 100 * wt[rwt[0]], 100 * raw[rwt[0]] / tot, 100 * raw['Price'] / tot, 100 * wt['Price']))
        + tbl('Themes by raw count and by volume-weighted share', ['Theme', 'Comments', 'Share of comments (%)', 'Weighted by volume (%)'], rows)
        + h('A decision rule for customer voice')
        + rule('<b>Report the count and the weighted share together,</b> and say which groups were over- or under-represented.',
               '<b>Weight by what the decision affects</b> (volume, margin or risk), and state the weight.',
               '<b>Do not drop the small accounts\u2019 theme.</b> A theme that only they raise is a candidate for a separate offer, not for the main CTQ list.'))
DEPTH['voice-of-the-customer-and-the-process'] = _voc

# 9. Overfitting: the model that fits the past and misses the next
def _pred():
    rng = np.random.default_rng(12); n = 24; x = np.linspace(0, 1, n); y = 3 + 9 * x - 8 * x ** 2 + rng.normal(0, 0.4, n)
    idx = rng.permutation(n); tr, te = idx[:16], idx[16:]
    def r2(yy, pr): return 1 - float(((yy - pr) ** 2).sum()) / float(((yy - yy.mean()) ** 2).sum())
    rows = []; res = {}
    for deg in (1, 2, 9):
        cf = np.polyfit(x[tr], y[tr], deg); a = r2(y[tr], np.polyval(cf, x[tr])); b = r2(y[te], np.polyval(cf, x[te])); res[deg] = (a, b); rows.append(('Degree %d' % deg, f3(a), f3(b)))
    assert res[9][0] > res[2][0] and res[9][1] < res[2][1] and res[2][1] > res[1][1]
    return (h('A second case: a model that fits too well')
        + p('A line records a quality score against a machine setting for 24 runs (%s). Sixteen are used to fit a model and eight are held back. A straight line, a quadratic and a ninth-degree polynomial are fitted to the sixteen.' % SIM,
            'The ninth-degree polynomial fits the training runs best, with R-squared %s, and predicts the held-back runs far worse than the quadratic, %s against %s; a negative R-squared means it does worse than simply guessing the average of those runs. The quadratic fits the training runs less well (%s) and is the one that matches the process: the extra terms of the ninth-degree model were fitting noise, which the held-back runs exposed. The straight line misses the curve in both sets.' % (f3(res[9][0]), f3(res[9][1]), f3(res[2][1]), f3(res[2][0])))
        + tbl('Fit on the runs used and on the runs held back', ['Model', 'R-squared, training runs', 'R-squared, held-back runs'], rows)
        + h('A decision rule for prediction')
        + rule('<b>Always hold some data back</b> before looking at any fit, and report the held-back result as the model\u2019s accuracy.',
               '<b>Prefer the simplest model whose held-back result is close to the best.</b> A gap between training and held-back fit is the sign of overfitting.',
               '<b>Check the data before the model.</b> A missing-value pattern or a changed gauge produces a clean fit to the wrong thing.'))
DEPTH['data-quality-and-a-tested-prediction'] = _pred

# 10. Risk and regulation: choosing within a budget when one project is not optional
def _risk():
    B = 500000; P = [('Regulatory: emissions monitor', 180000, 0.95, 400000, True), ('Press changeover', 150000, 0.70, 420000, False), ('Warehouse automation', 260000, 0.55, 600000, False), ('Label inspection', 90000, 0.80, 200000, False), ('Scrap programme', 120000, 0.75, 310000, False)]
    must = [x for x in P if x[4]]; opt = [x for x in P if not x[4]]; rem = B - sum(x[1] for x in must); best = None
    for r in range(len(opt) + 1):
        for c in itertools.combinations(opt, r):
            cost = sum(x[1] for x in c)
            if cost <= rem:
                val = sum(x[2] * x[3] for x in c)
                if best is None or val > best[0]: best = (val, c, cost)
    val_ev = {x[0]: x[2] * x[3] for x in P}; assert best[1] and len(best[1]) >= 2
    rows = [(x[0], d(x[1]), '%.0f%%' % (100 * x[2]), d(x[3]), d(x[2] * x[3]), 'Required' if x[4] else ('Funded' if x in best[1] else 'Not funded')) for x in P]
    return (h('A second case: one required project and a fixed budget')
        + p('A site has %s for the year and five candidates (%s). The emissions monitor is required by regulation, so it is funded first at %s whatever its return. That leaves %s for the other four, and the best combination is found by trying every set that fits the remaining budget.' % (d(B), SIM, d(must[0][1]), d(rem)),
            'The best set is %s, costing %s with an expected value of %s. The biggest single project, warehouse automation, is left out: its expected value per dollar is the lowest of the four.' % (' and '.join(x[0].lower() for x in best[1]), d(best[2]), d(best[0])))
        + tbl('Cost, chance of success and expected value', ['Project', 'Cost', 'Chance of success', 'Value if it succeeds', 'Expected value', 'Decision'], rows)
        + h('A decision rule for the pipeline under regulation')
        + rule('<b>Fund what is required first and show it separately,</b> so that the cost of compliance is not hidden in the improvement budget.',
               '<b>Rank the rest by expected value per dollar,</b> then check by trying the combinations; the largest project is often not in the best set.',
               '<b>Put the chance of success next to the value.</b> Warehouse automation has the largest payoff, $600,000, but at 55 percent and $260,000 it returns the least per dollar.'))
DEPTH['risk-and-regulation-in-the-pipeline'] = _risk

# 11. Logistic regression: the threshold is a cost decision
def _logit():
    rng = np.random.default_rng(31); n = 120; t = rng.normal(215, 10, n); pt = 1 / (1 + np.exp(-(t - 225) / 5.0)); y = (rng.random(n) < pt).astype(float)
    X = np.column_stack([np.ones(n), (t - 215) / 10]); b = np.zeros(2)
    for _ in range(50):
        pr = 1 / (1 + np.exp(-X @ b)); W = pr * (1 - pr); b = b + np.linalg.solve(X.T @ (X * W[:, None]), X.T @ (y - pr))
    pr = 1 / (1 + np.exp(-X @ b)); orr = math.exp(b[1])
    def at(temp): return 1 / (1 + math.exp(-(b[0] + b[1] * (temp - 215) / 10)))
    cfp, cfn = 1.0, 4.0; thr = cfp / (cfp + cfn)
    def tab(th):
        pred = pr >= th; tp = int(((pred) & (y == 1)).sum()); fn = int(((~pred) & (y == 1)).sum()); fp = int(((pred) & (y == 0)).sum()); return tp, fn, fp, cfp * fp + cfn * fn
    t5, t2 = tab(0.5), tab(thr); assert t2[3] < t5[3] and t2[1] < t5[1] and b[1] > 0
    rows = [('0.50', str(t5[0]), str(t5[1]), str(t5[2]), f1(t5[3])), ('%.2f' % thr, str(t2[0]), str(t2[1]), str(t2[2]), f1(t2[3]))]
    return (h('A second case: choosing the cut-off')
        + p('A press operator scraps a part for a surface defect, and 120 parts are recorded with die temperature and a defect flag (%s). The fitted model has a slope of %.2f per 10 degrees, so each 10 degrees multiplies the odds of a defect by %.1f. The probability of a defect at 205, 215 and 225 degrees is %.0f, %.0f and %.0f percent. The odds ratio is constant, but the change in probability is not.' % (SIM, b[1], orr, 100 * at(205), 100 * at(215), 100 * at(225)),
            'A cut-off decides which parts are held for inspection. Missing a defect costs 4 times as much as inspecting a good part, so the cut-off that minimizes cost is the cost of a false alarm over the cost of both mistakes, %.2f. At 0.50 the model misses %d defects; at %.2f it misses %d and inspects %d more good parts, and the total cost falls from %s to %s units.' % (thr, t5[1], thr, t2[1], t2[2] - t5[2], f1(t5[3]), f1(t2[3])))
        + tbl('Held for inspection at two cut-offs (120 parts)', ['Cut-off', 'Defects caught', 'Defects missed', 'Good parts held', 'Cost (units)'], rows)
        + h('A decision rule for a classifier')
        + rule('<b>Do not report the coefficient as a change in probability.</b> Report the odds ratio, and the probability at the settings people actually use.',
               '<b>Set the cut-off from the costs,</b> false-alarm cost over the sum of both costs, not at 0.50 by habit.',
               '<b>Report the table of caught, missed and held,</b> not only the percent correct, which hides the expensive mistake when defects are rare.'))
DEPTH['logistic-regression-binary-ordinal-and-nominal'] = _logit

# 12. Autocorrelation: how many independent readings do you really have
def _ts():
    n = 100; rho = 0.6; neff = n * (1 - rho) / (1 + rho); sd = 2.0
    se_naive = sd / math.sqrt(n); se_true = sd / math.sqrt(neff)
    rng = np.random.default_rng(12); e = rng.normal(0, 1, 4000); x = np.zeros(4000)
    for i in range(1, 4000): x[i] = rho * x[i - 1] + e[i]
    r1 = float(np.corrcoef(x[:-1], x[1:])[0, 1]); assert abs(r1 - rho) < 0.04 and abs(neff - 25) < 1e-9
    rows = [('Naive (treats readings as independent)', str(n), f3(se_naive), f3(1.96 * se_naive)), ('Allowing for autocorrelation %.1f' % rho, '%.0f' % neff, f3(se_true), f3(1.96 * se_true))]
    return (h('A second case: how many readings do you really have?')
        + p('A furnace temperature is logged every minute for %d minutes with a standard deviation of %.1f degrees (%s). Successive readings are correlated: the lag-1 autocorrelation is %.1f (in a simulation of the same process it comes out at %.2f). The readings are not independent, so they carry less information than their count suggests.' % (n, sd, SIM, rho, r1),
            'The effective number of independent readings is n times (1 \u2212 rho) over (1 + rho), or %.0f. The standard error of the mean is %.3f degrees, not the %.3f that a calculation assuming independence gives. The interval around the average is 2.0 times wider than the naive one, and any interval or test that assumes independent readings is too narrow.' % (neff, se_true, se_naive))
        + tbl('Standard error of the mean temperature', ['Method', 'Effective readings', 'Standard error', 'Half-width of a 95% interval'], rows)
        + h('A decision rule for serial data')
        + rule('<b>Plot the autocorrelation function before any test or limit</b> on data collected in time order.',
               '<b>Sample less often, not more.</b> Here 100 readings a minute apart carry the information of about 25 independent ones, so a reading every four minutes would tell you nearly as much.',
               '<b>If autocorrelation is real, use a model-based chart</b> (a chart of the residuals of a fitted time series) and say which model.'))
DEPTH['autocorrelation-time-series-and-arima-forecasting'] = _ts
