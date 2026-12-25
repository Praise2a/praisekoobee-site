"""Depth batch 4: a second worked case and a decision rule for twelve more Master lessons. Every number is computed here from stated or simulated data; assumptions are labelled."""
import itertools, math
import numpy as np
from scipy import stats as ss, optimize as so
from yc_base import h, p, tbl, SIM
from ymb_depth import DEPTH, rule, f1, f2, f3
d = lambda v: '${:,.0f}'.format(v)
N = ss.norm

# 1. Three-point estimates: two paths that merge
def _pert():
    m1, s1, m2, s2 = 20.0, 2.5, 19.0, 3.0
    P = lambda T: (N.cdf((T - m1) / s1), N.cdf((T - m2) / s2))
    rows = []
    for T in (20, 22, 24, 26):
        a, b = P(T); rows.append(('Week %d' % T, '%.0f%%' % (100 * a), '%.0f%%' % (100 * b), '%.0f%%' % (100 * a * b)))
    t80 = so.brentq(lambda T: P(T)[0] * P(T)[1] - 0.8, 15, 40); t80a = m1 + N.ppf(0.8) * s1; t80b = m2 + N.ppf(0.8) * s2
    rng = np.random.default_rng(3); sim = float(np.mean(np.maximum(rng.normal(m1, s1, 200000), rng.normal(m2, s2, 200000)) <= 22)); assert abs(sim - P(22)[0] * P(22)[1]) < 0.006 and t80 > max(t80a, t80b)
    return (h('A second case: two paths feed one milestone')
        + p('Two independent paths of the plan, a mechanical one and a controls one, must both be complete before the commissioning test starts (%s). The mechanical path is expected to take %.0f weeks with a standard deviation of %.1f; the controls path %.0f weeks with a standard deviation of %.1f. The critical path is the mechanical one, so a schedule built on expected values says week 20.' % (SIM, m1, s1, m2, s2),
            'The chance that the mechanical path is done by week 20 is 50 percent, and the controls path has a %.0f percent chance. Because both must finish, the chance that the milestone is met is the product, %.0f percent. The week with an 80 percent chance of finishing the mechanical path is %.1f, but for the milestone as a whole it is %.1f. The extra %.1f weeks are the cost of the merge, which a plan on expected durations does not show. The simulation of 200,000 runs agrees with the product.' % (100 * P(20)[1], 100 * P(20)[0] * P(20)[1], t80a, t80, t80 - t80a))
        + tbl('Chance of finishing by each week', ['Date', 'Mechanical path', 'Controls path', 'Both (the milestone)'], rows)
        + h('A decision rule for scheduling')
        + rule('<b>Find every point where paths merge</b> and give the date as a chance, not only as the longest path.',
               '<b>Promise the date for the milestone as a whole,</b> at the confidence the sponsor accepts (80 percent is common), and say what it is.',
               '<b>Treat the product as an upper bound on the chance</b> when the paths share people or equipment, because delays on both then tend to come together.'))
DEPTH['plan-with-three-point-estimates'] = _pert

# 2. Scope and resource: a few hours decide a whole project
def _scope():
    R = [('Fewer roll rejects at slitting', 450, 0.70), ('Cut changeover time on line 3', 380, 0.55), ('Cut late shipments to key accounts', 300, 0.35)]
    rows = []; res = {}
    for av in (0.55, 0.60, 0.75, 0.80):
        pool = 3 * 1000 * av * 0.5; best = (0, ())
        for r in range(len(R) + 1):
            for c in itertools.combinations(R, r):
                hrs = sum(x[1] for x in c)
                if hrs <= pool + 1e-9 and sum(x[2] for x in c) > best[0] + 1e-12: best = (sum(x[2] for x in c), c)
        used = sum(x[1] for x in best[1]); res[av] = (pool, best[0], used)
        rows.append(('%.0f%%' % (100 * av), '{:,.0f}'.format(pool), ', '.join(x[0].lower() for x in best[1]) or 'none', f2(best[0]), '{:,.0f}'.format(pool - used)))
    assert abs(res[0.75][1] - 1.25) < 1e-9 and abs(res[0.80][1] - 1.60) < 1e-9 and res[0.55][1] < res[0.75][1]
    return (h('A second case: what the last few hours are worth')
        + p('The pool in the lesson comes from three Black Belts with 1,000 hours a year each, a six-month window and 75 percent of the time available for projects: 1,125 hours (%s). Only three of the six requests are within the 500-hour limit: slitting rejects (450 hours, $0.70 million), line 3 changeover (380, $0.55 million) and late shipments (300, $0.35 million). Together they need 1,130 hours.' % SIM,
            'At 75 percent availability the pool is five hours short of all three, so the late-shipments project is left out and $0.35 million of benefit is not planned. At 80 percent availability all three fit and the planned benefit is $1.60 million, against $1.25 million. If availability drops to 55 percent the pool falls to 825 hours, the changeover project no longer fits beside the rejects project, and the plan falls back to rejects and late shipments at $1.05 million. Between a pool of 900 and one of 1,125 hours the benefit does not change at all, and between 1,125 and 1,200 it rises by $0.35 million, which is why the availability assumption matters more than it looks.')
        + tbl('What fits as belt availability changes', ['Availability', 'Pool (hours)', 'Projects that fit', 'Benefit ($ million)', 'Hours unused'], rows)
        + h('A decision rule for resourcing')
        + rule('<b>Show the sponsors the threshold,</b> not only the total: how many hours separate the plan from the next project in or out.',
               '<b>Protect the availability assumption</b> with a named agreement from the managers who release the belts.',
               '<b>Keep a ranked waiting list</b> so that a lost hour removes the lowest-ranked project and not a little of every project.'))
DEPTH['scope-resource-and-review-with-champions'] = _scope

# 3. Belt ratios scale badly down: small sites
def _ratio():
    rows = []; out = {}
    for emp in (600, 1200, 4200, 12000):
        bb = math.ceil(emp / 100); gb = math.ceil(emp / 40); mbb = math.ceil(bb / 15); proj = (bb * 3 + gb * 1.5) * 0.7; out[emp] = (bb, gb, mbb, proj)
        rows.append(('{:,}'.format(emp), str(bb), str(gb), '%.1f' % (bb / 15), str(mbb), '%.0f' % proj, f1(bb / mbb)))
    assert out[4200][:3] == (42, 105, 3) and abs(out[4200][3] - 198.45) < 1e-9 and out[600][2] == 1
    return (h('A second case: the same ratios at other sizes')
        + p('The ratios in the lesson are one Black Belt per 100 employees, one Green Belt per 40 and one Master Black Belt per 15 Black Belts, with 3 and 1.5 projects a year per belt at a 70 percent completion rate (%s). Applied to four company sizes, rounding up each role, they give the table.' % SIM,
            'At 4,200 employees the numbers are those of the lesson, 3 Master Black Belts for 42 Black Belts and about 198 projects a year. At 600 employees the ratio asks for 0.4 of a Master Black Belt, which cannot be hired, so the company either buys a share of one or pays for one who has only 6 Black Belts to coach. At 12,000 the ratio gives 8 Master Black Belts, a team that in practice needs someone to lead it. A ratio is a place to start, and its rounding matters most at the small end.')
        + tbl('Belts and projects at four company sizes', ['Employees', 'Black Belts', 'Green Belts', 'Master Black Belts by ratio', 'Master Black Belts hired', 'Projects a year', 'Black Belts per Master'], rows)
        + h('A decision rule for structure')
        + rule('<b>Round the Master Black Belt up</b> and look at the number of Black Belts per Master, not at the ratio alone.',
               '<b>For a small site, share the role</b> across sites or with a supplier before creating a post that has too little to coach.',
               '<b>Check the projects the structure produces</b> against what the executives expect, and change the belts or the expectation, not only the ratio.'))
DEPTH['deployment-structure-and-belt-ratios'] = _ratio

# 4. Make or buy: the horizon matters because upkeep accumulates
def _mob():
    dev = 260 * 85 + 80 * 110; maint = 4500; var_in = 140; lic = 1150; rows = []; be = {}
    for y in (1, 2, 3, 5):
        fixed = dev + maint * y; be[y] = fixed / (lic - var_in)
        rows.append((str(y), d(fixed), '%.1f' % be[y], d(fixed + var_in * 75), d(lic * 75)))
    assert abs(be[2] - 39.5) < 0.05 and be[1] < be[2] < be[3] < be[5]
    return (h('A second case: how long will the course be used?')
        + p('The in-house course costs $30,900 to develop (260 hours at $85 and 80 at $110) and $4,500 a year to keep up to date, against a licence at $1,150 a head (%s). The table repeats the comparison for 75 people over different lives of the course.' % SIM,
            'The longer the course is kept, the more upkeep it carries and the more people are needed before building pays: the break-even is %.1f people over one year, %.1f over two and %.1f over five. At 75 people building is still cheaper in each case, but the margin falls from %s to %s. A course that will be rebuilt after two years because the content changes is a two-year course, and a licence that updates itself carries that cost for you.' % (be[1], be[2], be[5], d(lic * 75 - (dev + maint + var_in * 75)), d(lic * 75 - (dev + maint * 5 + var_in * 75))))
        + tbl('Build against buy for 75 people over different lives', ['Years the course is used', 'Fixed cost to build and keep up', 'Break-even number of people', 'Total cost to build', 'Total cost to buy'], rows)
        + h('A decision rule for make or buy')
        + rule('<b>Put the upkeep in the fixed cost for the whole life,</b> not for one year, and state the life you assumed.',
               '<b>Compare at the number of people and years you expect,</b> and then at a lower number and a shorter life.',
               '<b>If the answer changes with the assumption,</b> choose the route you can reverse more cheaply, usually the licence.'))
DEPTH['make-or-buy-and-adult-learning'] = _mob

# 5. Leadership roles: the Master Black Belt load as the programme grows
def _lead():
    ceiling = 144; rows = []; out = {}
    for lab, bb, gb in (('Plan as written', 7, 18), ('25% more belts', 9, 23), ('50% more belts', 11, 27), ('Double', 14, 36)):
        load = 8 * bb + 2 * gb + 12 + 20; out[lab] = load
        rows.append((lab, str(bb), str(gb), str(load), '%.0f%%' % (100 * load / ceiling), str(math.ceil(load / ceiling))))
    assert out['Plan as written'] == 124 and out['25% more belts'] > ceiling and out['Double'] == 216
    return (h('A second case: when does one Master Black Belt run out?')
        + p('The Master Black Belt\u2019s monthly load is 8 hours for each Black Belt, 2 for each Green Belt, 12 for the portfolio review and 20 for training (%s). The realistic ceiling is 144 hours a month, 90 percent of 160. The table grows the number of belts and counts the load.' % SIM,
            'The plan as written uses 124 hours, 86 percent of the ceiling. With a quarter more belts the load is %d hours, over the ceiling, and a second Master Black Belt is needed before the programme doubles, not after it. At double the size the load is 216 hours, a Master Black Belt and a half. The lesson scales the whole load by 25 percent and gets 155 hours; here only the belts grow, as whole people, and the 32 hours for review and training stay fixed, so the figure is %d. If those 32 hours grew with the programme the ceiling would be reached sooner.' % (out['25% more belts'], out['25% more belts']))
        + tbl('Monthly load on the Master Black Belt as the programme grows', ['Programme', 'Black Belts', 'Green Belts', 'Hours a month', 'Share of the 144-hour ceiling', 'Master Black Belts needed'], rows)
        + h('A decision rule for sizing roles')
        + rule('<b>Add the next coach when the load passes about 90 percent of the ceiling,</b> not when it passes 100.',
               '<b>Write the hours for each role into the plan,</b> so that a growth decision shows the staffing it needs.',
               '<b>Count the champion and sponsor time too.</b> A programme that lacks their hours will push the work onto the Master Black Belt.'))
DEPTH['size-leadership-roles'] = _lead

# 6. Force field: is a net of +3 reliable
def _ff():
    drv = [5, 4, 3, 3]; rst = [4, 3, 3, 2]; base = sum(drv) - sum(rst); assert base == 3
    clip = lambda v: min(5, max(1, v)); tot = 0; pos = 0; neg = 0; nets = []
    for dl in itertools.product((-1, 0, 1), repeat=8):
        a = sum(clip(v + e) for v, e in zip(drv + rst, dl)) if False else sum(clip(v + e) for v, e in zip(drv, dl[:4])) - sum(clip(v + e) for v, e in zip(rst, dl[4:]))
        nets.append(a)
    nets = np.array(nets); ppos = float((nets > 0).mean()); pneg = float((nets < 0).mean()); pzero = float((nets == 0).mean())
    assert 0.55 < ppos < 0.95 and pneg > 0.02
    rows = [('The net as scored', '+3'), ('Net above zero if every score is off by up to one point, in either direction', '%.0f%%' % (100 * ppos)), ('Net exactly zero', '%.0f%%' % (100 * pzero)), ('Net below zero (the change is actually opposed)', '%.0f%%' % (100 * pneg)), ('Range of the net across all 6,561 combinations', '%d to +%d' % (nets.min(), nets.max()))]
    return (h('A second case: how much weight can a net of +3 carry?')
        + p('The force field in the lesson scores four driving forces (5, 4, 3, 3) and four restraining forces (4, 3, 3, 2), a net of +3 (%s). Scores from 1 to 5 are judgements, so suppose each could be one point higher or lower, and that scores stay between 1 and 5. There are 3 to the eighth power, 6,561, combinations of such errors, and all of them are counted.' % SIM,
            'The net stays above zero in %.0f percent of them, equals zero in %.0f percent and is negative in %.0f percent. A net of +3 is a favourable reading but not a safe one: the conclusion turns on whether the scorers could have misjudged each force by a point. What the scores are for is to find the strongest restraint and to start the conversation, not to settle the question.' % (100 * ppos, 100 * pzero, 100 * pneg))
        + tbl('Reliability of the net under scoring errors of one point', ['Quantity', 'Value'], rows)
        + h('A decision rule for force field analysis')
        + rule('<b>Do not act on a small net.</b> A net within about three points of zero is a prompt to look for more evidence, not a verdict.',
               '<b>Score as a group, with reasons written down,</b> and treat a force that two people score three points apart as a topic to discuss.',
               '<b>Work on the largest restraint first,</b> and re-score afterwards; removing it changes the net more than adding to the drivers.'))
DEPTH['engage-stakeholders-and-intervene'] = _ff

# 7. ROI: how much of the savings belong to the training
def _roi():
    sg = lambda v: ('minus %.0f' % abs(v)) if v < 0 else '%.0f' % v
    import ymb6 as A
    B, C = A.BENEF, A.PROGC; rows = []
    for share in (1.0, 0.75, 0.50, 0.40):
        roi = (B * share - C) / C * 100; rows.append(('%.0f%%' % (100 * share), d(B * share), d(C), '%.0f%%' % roi))
    be = C / B; assert abs(A.ROI - ((B - C) / C * 100)) < 1e-9 and be < 0.5
    adj = (B * 0.5 * 0.8 - C) / C * 100
    return (h('A second case: how much of the benefit is the training\u2019s?')
        + p('The lesson credits the whole of the validated hard savings, %s, to the programme, which cost %s (%s). Many things changed in the same nine months, so the evaluator asks the participants and their managers what share of each improvement came from the training and how sure they are, and scales the benefit by both.' % (d(B), d(C), SIM),
            'If 75 percent of the savings are credited the return is %s percent; at 50 percent it is %s percent; at 40 percent it is %s percent. The programme pays back at any share above %.0f percent of the benefit. If the evaluators are also only 80 percent sure of a 50 percent share, the adjusted return is %s percent. The result is a range with a floor, which is easier to defend than one large number.' % (sg(100 * ((B * 0.75 - C) / C)), sg(100 * ((B * 0.5 - C) / C)), sg(100 * ((B * 0.4 - C) / C)), 100 * be, sg(adj)))
        + tbl('Return on investment at different shares credited to the training', ['Share of benefit credited', 'Benefit counted', 'Programme cost', 'Return on investment'], rows)
        + h('A decision rule for ROI')
        + rule('<b>Report the share of the benefit credited to the training and who estimated it,</b> next to the ROI.',
               '<b>Report the break-even share</b> (here %.0f percent), because it answers whether the programme was worth running under any reasonable attribution.' % (100 * be),
               '<b>Count only validated hard dollars</b> in the benefit, and say what was left out, so that the figure survives questions from finance.'))
DEPTH['evaluate-training-from-test-to-roi'] = _roi

# 8. Data quality: dimension scores are not record quality
def _dq():
    S = [('Completeness', 0.958), ('Uniqueness', 0.980), ('Validity', 0.966), ('Timeliness', 0.912), ('Conformity', 0.966)]
    ind = float(np.prod([s for _, s in S])); lo = max(0.0, 1 - sum(1 - s for _, s in S)); hi = min(s for _, s in S)
    assert abs(ind - 0.80) < 0.005 and lo < ind < hi
    rows = []
    for nm, sc in S:
        new = ind / sc * 0.99 if sc < 0.99 else ind; rows.append((nm, '%.1f%%' % (100 * sc), '%.1f%%' % (100 * new), '%+.1f' % (100 * (new - ind))))
    best = max(rows, key=lambda r: float(r[3]))
    return (h('A second case: every dimension looks good, one record in five does not')
        + p('The five dimension scores in the lesson run from 91.2 to 98.0 percent (%s). A report that quotes them looks healthy. The quality of a record is a different thing: a record is usable only if it passes all five checks.' % SIM,
            'If the failures fall independently on different records, the share of records that pass all five is the product, %.1f percent, so about one record in five has at least one fault. The true figure lies between %.1f percent, when no two failures hit the same record, and %.1f percent, when every failure hits the same records as the worst dimension. Counting the real records settles which. Raising any one dimension to 99 percent helps, and the most is gained by %s.' % (100 * ind, 100 * lo, 100 * hi, best[0].lower()))
        + tbl('Share of clean records if one dimension is raised', ['Dimension raised to 99%', 'Dimension score now', 'Share of records passing all five after', 'Gain (points)'], rows)
        + h('A decision rule for data quality')
        + rule('<b>Report the share of records that pass every check</b> next to the dimension scores.',
               '<b>Fix the dimension with the largest gain first,</b> at the source, and give it an owner and a target.',
               '<b>Count rather than assume independence</b> before quoting a record-level figure; the product is a guide, and the real count is one query away.'))
DEPTH['data-management-elements-and-predictive-methods'] = _dq

# 9. Risk reserve: expected value against a distribution
def _rsv():
    R = [('Supplier delay', 0.30, 120), ('Design change', 0.25, 80), ('Commissioning rework', 0.20, 150), ('Key person leaves', 0.15, 200), ('Permit delay', 0.40, 40), ('Equipment failure in test', 0.10, 300)]
    emv = sum(pr * im for _, pr, im in R); rng = np.random.default_rng(17)
    tot = sum((rng.random(200000) < pr) * im for _, pr, im in R); p50, p80, p90 = (float(np.percentile(tot, q)) for q in (50, 80, 90)); flat = 0.10 * 555; cov_emv = float((tot <= emv).mean()); cov_flat = float((tot <= flat).mean())
    assert abs(emv - 162) < 1e-9 and p80 > emv > 0 and abs(float(tot.mean()) - emv) < 1.5 and p90 > p80 > p50
    rows = [(nm, '%.0f%%' % (100 * pr), '$%d thousand' % im, '$%.0f thousand' % (pr * im)) for nm, pr, im in R]
    return (h('A second case: how big should the risk reserve be?')
        + p('The nozzle project has a budget of $555 thousand. Its risk register lists six risks with a probability and a cost if they happen (%s). The expected cost of all six is $%.0f thousand, and a flat 10 percent contingency would be $%.1f thousand.' % (SIM, emv, flat),
            'Most of the risks will not happen, but some will. A simulation of 200,000 projects, each risk happening independently with its probability, gives a total risk cost of $%.0f thousand at the median, $%.0f thousand at 80 percent confidence and $%.0f thousand at 90 percent. A reserve at the expected value, $%.0f thousand, covers the risk cost in %.0f percent of the runs; the flat 10 percent, $%.1f thousand, covers it in %.0f percent; a reserve at 80 percent confidence covers it four times in five.' % (p50, p80, p90, emv, 100 * cov_emv, flat, 100 * cov_flat))
        + tbl('Risk register', ['Risk', 'Probability', 'Cost if it happens', 'Expected cost'], rows)
        + h('A decision rule for the reserve')
        + rule('<b>Set the reserve from the distribution at the confidence the sponsor accepts,</b> and say what that confidence is.',
               '<b>Hold part of it as management reserve</b> that only the sponsor can release, so that the team does not spend it as slack.',
               '<b>Do not add a reserve to cover a risk with no owner.</b> An unowned risk is a task for the next review, not a line in the budget.'))
DEPTH['project-management-principles-life-cycle-and-risk-reserve'] = _rsv

# 10. Rollout: replicate the lesson's model, then stress it
def _roll():
    waves = [dict(q0=1, people=40, belts=6, rate=0.55), dict(q0=4, people=90, belts=10, rate=0.60), dict(q0=8, people=140, belts=14, rate=0.65)]
    def model(rate_shift=0.0, delay2=0, nq=14):
        cum = 0.0; out = []
        for q in range(1, nq + 1):
            cost = 0.0; ben = 0.0; active = 0
            for i, w in enumerate(waves):
                q0 = w['q0'] + (delay2 if i == 1 else 0)
                if q == q0: cost += w['people'] * 9500
                if q >= q0: active += w['belts']
                if q >= q0 + 3: ben += w['belts'] * 0.5 * (w['rate'] + rate_shift) * 150000
            cost += active * 100 * 140 / 4.0; cum += ben - cost; out.append(cum / 1e6)
        return out
    base = model(); assert [round(v, 2) for v in base[:8]] == [-0.40, -0.42, -0.44, -1.11, -0.92, -0.72, -0.08, -0.82]
    def pay(c):
        return next((i + 1 for i, v in enumerate(c) if v >= 0 and all(x >= 0 for x in c[i:])), None)
    fm = lambda v: ('minus $%.2f million' % abs(v)) if v < 0 else '$%.2f million' % v
    sc = [('As planned', base), ('Completion rates 10 points lower', model(-0.10)), ('Wave 2 starts two quarters late', model(0, 2)), ('Both', model(-0.10, 2))]
    rows = [(nm, f2(c[7]), f2(c[11]), f2(min(c)), str(pay(c)) if pay(c) else 'after quarter 14') for nm, c in sc]
    assert pay(base) is not None and (pay(sc[1][1]) is None or pay(sc[1][1]) >= pay(base))
    return (h('A second case: what if the waves do not go to plan?')
        + p('The model of the lesson (people trained, belts running, completion rates and a benefit that starts three quarters after a wave starts) is run again with two changes, one at a time and together: completion rates ten points lower in every wave, and wave 2 starting two quarters late (%s). The base run reproduces the lesson, with the cumulative net at quarter 7 of %s and at quarter 8 of %s.' % (SIM, fm(base[6]), fm(base[7])),
            'The plan is cumulative-positive for good from quarter %s. If completion rates are ten points lower the programme is at %s after quarter 12 and turns positive for good in quarter %s. The deepest point of the plan is %s, at quarter %d; in the stress cases the lowest point moves to quarter %d and reaches %s when both problems come together. The sponsor has to commit cash for the worst case that they would accept, not for the plan.' % (pay(base), fm(sc[1][1][11]), pay(sc[1][1]) or 'beyond 14', fm(min(base)), base.index(min(base)) + 1, sc[3][1].index(min(sc[3][1])) + 1, fm(min(sc[3][1]))))
        + tbl('Cumulative net, $ million', ['Scenario', 'After quarter 8', 'After quarter 12', 'Lowest point', 'First quarter at or above zero for good'], rows)
        + h('A decision rule for a multiphase rollout')
        + rule('<b>Release the next wave on evidence from the last,</b> using the completion rate and the benefit per project that the first wave actually shows.',
               '<b>Set the budget from the lowest point,</b> not from the final result, and from the worst scenario you would accept.',
               '<b>Re-run the model each quarter</b> with the observed rates; a plan that is never re-run is a promise, not a forecast.'))
DEPTH['resource-planning-and-multiphase-rollout'] = _roll

# 11. Queues: how many staff for a service target
def _erl():
    mu = 10.0
    def ec(lam, c):
        A = lam / mu
        if c <= A: return 1.0, float('inf')
        top = A ** c / math.factorial(c) * c / (c - A); pw = top / (sum(A ** k / math.factorial(k) for k in range(c)) + top); return pw, pw / (c * mu - lam) * 60
    rows = []; need = {}
    for lam in (24, 30, 36, 48):
        c = int(lam / mu) + 1
        while ec(lam, c)[0] > 0.20: c += 1
        pw, wq = ec(lam, c); need[lam] = c
        rows.append((str(lam), str(c), '%.0f%%' % (100 * lam / (c * mu)), '%.0f%%' % (100 * pw), f2(wq)))
    assert abs(ec(24, 4)[0] - 0.29) < 0.01 and abs(ec(24, 5)[0] - 0.11) < 0.01 and need[24] == 5 and need[48] <= 8
    return (h('A second case: staffing to a target as the load grows')
        + p('The help desk of the lesson handles 10 requests an hour per person (%s). The service target is that no more than 20 percent of callers wait. The Erlang C model gives the smallest team that meets the target at four arrival rates.' % SIM,
            'At 24 an hour the answer is %d people; at 48 it is %d. Doubling the load needs %d more people, not a doubling of the team, because the larger a pool is, the higher the utilization it can carry at the same chance of waiting. Utilization rises from %s to %s. The model assumes random arrivals and service times and ignores callers who give up, so it gives the shape and a starting number.' % (need[24], need[48], need[48] - need[24], rows[0][2], rows[3][2]))
        + tbl('Smallest team with at most 20 percent of callers waiting', ['Requests an hour', 'Staff', 'Utilization', 'Chance of waiting', 'Average wait of all callers (minutes)'], rows)
        + h('A decision rule for staffing')
        + rule('<b>Staff to the service target</b> (the chance of waiting or the wait time), and let the utilization follow.',
               '<b>Re-run the calculation when arrivals grow,</b> and expect the team to grow more slowly than the load.',
               '<b>Compare the model with a week of real data</b> before relying on it, especially if requests arrive in bursts.'))
DEPTH['simulation-queuing-and-linear-programming'] = _erl

# 12. DMADV: how many pilot parts to show the gate
def _gate():
    cpk = 1.45; gate = 1.33; z = ss.norm.ppf(0.95)
    def lower(n): return cpk - z * math.sqrt(1 / (9 * n) + cpk ** 2 / (2 * (n - 1)))
    n_need = next(n for n in range(10, 5000) if lower(n) >= gate)
    rows = [(str(n), f2(lower(n)), 'Passes' if lower(n) >= gate else 'Not shown') for n in (30, 100, n_need, 300, 1000)]
    assert lower(30) < gate and lower(100) < gate < lower(300) and 100 < n_need < 300
    return (h('A second case: a predicted Cpk of 1.45, and the gate is 1.33')
        + p('A critical characteristic has a predicted Cpk of %.2f, above the gate of %.2f (%s). The prediction rests on a pilot run. A Cpk estimated from a sample has a margin of error, and a rough one-sided 95 percent lower bound is the estimate less %.2f times the square root of 1/(9n) + Cpk squared/(2(n \u2212 1)), where n is the number of parts.' % (cpk, gate, SIM, z),
            'With 30 parts the lower bound is only %.2f, well below the gate; with 100 parts it is %.2f and with 300 it is %.2f. The gate is shown to be met with 95 percent confidence at about %d parts. A pilot of 30 parts can fit a point estimate above 1.33 and still not show that the process meets the gate.' % (lower(30), lower(100), lower(300), n_need))
        + tbl('One-sided lower bound on a Cpk estimate of 1.45', ['Parts in the pilot', 'Lower 95% bound', 'Gate of 1.33'], rows)
        + h('A decision rule for design gates')
        + rule('<b>State the gate as a bound,</b> for example the lower 95 percent limit of Cpk at or above 1.33, and size the pilot to test it.',
               '<b>If the pilot is small, say the gate is not yet shown</b> and release the build on a stated condition, with a plan to confirm.',
               '<b>Check the formula used for the interval</b> and whether the data are close enough to normal for it to apply.'))
DEPTH['dmadv-phase-gates-for-a-new-product'] = _gate
