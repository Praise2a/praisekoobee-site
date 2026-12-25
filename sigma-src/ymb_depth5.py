"""Depth batch 5: a second worked case and decision rule for the last eleven Master lessons. Every number is computed here from stated or simulated data; assumptions are labelled."""
import itertools, math
import numpy as np
from scipy import stats as ss
from yc_base import h, p, tbl, SIM
from ymb_depth import DEPTH, rule, f1, f2, f3
d = lambda v: '${:,.0f}'.format(v)
N = ss.norm

# 1. Workshop screening: two facilitators score the same twenty ideas
def _ws():
    rng = np.random.default_rng(41); n = 20; w = np.array([0.40, 0.25, 0.20, 0.15])
    base = rng.integers(1, 6, (n, 4)).astype(float)
    def score(r):
        x = r.copy(); x[:, 2:] = 6 - x[:, 2:]; return x @ w
    a = np.clip(base + rng.integers(-1, 2, (n, 4)), 1, 5); b = np.clip(base + rng.integers(-1, 2, (n, 4)), 1, 5)
    sa, sb = score(a), score(b); rho = float(ss.spearmanr(sa, sb)[0]); top = lambda s: set(np.argsort(-s)[:5]); ov = len(top(sa) & top(sb))
    big = int((np.abs(a - b) >= 2).sum()); tot = a.size; assert 0.6 < rho < 0.97 and 1 <= ov <= 4 and big > 0
    ra = {int(i): r + 1 for r, i in enumerate(np.argsort(-sa))}; rb = {int(i): r + 1 for r, i in enumerate(np.argsort(-sb))}
    both = sorted(top(sa) | top(sb), key=lambda i: ra[int(i)])
    rows = [('Idea %d' % (int(i) + 1), '%d (%.2f)' % (ra[int(i)], sa[i]), '%d (%.2f)' % (rb[int(i)], sb[i])) for i in both]
    return (h('A second case: two people score the same ideas')
        + p('Two facilitators score the 20 ideas of the workshop separately on the same four criteria and weights, benefit 40 percent, alignment 25, effort 20 and risk 15 (%s). They are the same kind of people with the same briefing; each rating can differ from the other by up to one point.' % SIM,
            'The rankings agree with a Spearman correlation of %.2f, which sounds high, but only %d of the 5 ideas are on both top-five lists. Of the %d individual ratings, %d differ by two points or more. A top-five list built from one person\u2019s scores is one draw from a range of reasonable lists; the ideas on both lists are the safe choices, and the ideas on one list only are the ones to talk about.' % (rho, ov, tot, big))
        + tbl('Ideas that reach either top five: rank (score) by each facilitator', ['Idea', 'Facilitator A', 'Facilitator B'], rows)
        + h('A decision rule for screening')
        + rule('<b>Take forward the ideas that both scorers put at the top,</b> and discuss the ones that only one of them did.',
               '<b>Score separately first, then together,</b> and talk through every rating that differs by two points or more.',
               '<b>Keep the weights fixed before scoring starts.</b> Changing a weight after seeing the ranking is choosing the answer.'))
DEPTH['project-identification-workshop'] = _ws

# 2. Choose the method: route twelve problems and compare the effort
def _route():
    def route(pr):
        if pr['cause'] and pr['fix']: return 'Just do it'
        if not pr['process']: return 'DMADV'
        if pr['multi']: return 'Process management'
        if pr['repeat']: return '8D'
        if pr['flow']: return 'Theory of constraints' if pr['limit'] else 'Lean'
        return 'DMAIC'
    P = [('Scrap varies by roll', dict(cause=0, fix=0, process=1, multi=0, repeat=0, flow=0, limit=0)), ('New coating line to specification', dict(cause=0, fix=0, process=0, multi=0, repeat=0, flow=0, limit=0)), ('Material waits between stations', dict(cause=1, fix=0, process=1, multi=0, repeat=0, flow=1, limit=0)), ('Output stuck at one station', dict(cause=1, fix=0, process=1, multi=0, repeat=0, flow=1, limit=1)),
         ('Same defect returns', dict(cause=0, fix=0, process=1, multi=0, repeat=1, flow=0, limit=0)), ('Order to cash across four departments', dict(cause=0, fix=0, process=1, multi=1, repeat=0, flow=0, limit=0)), ('Label printer jams, cause found', dict(cause=1, fix=1, process=1, multi=0, repeat=0, flow=0, limit=0)), ('Late deliveries, cause unknown', dict(cause=0, fix=0, process=1, multi=0, repeat=0, flow=0, limit=0)),
         ('New product, no process yet', dict(cause=0, fix=0, process=0, multi=0, repeat=0, flow=0, limit=0)), ('Pallet damage repeats monthly', dict(cause=0, fix=0, process=1, multi=0, repeat=1, flow=0, limit=0)), ('Slow changeovers on line 3', dict(cause=1, fix=0, process=1, multi=0, repeat=0, flow=1, limit=0)), ('Lab results wait for a signature', dict(cause=1, fix=1, process=1, multi=0, repeat=0, flow=0, limit=0))]
    wk = {'Just do it': 0.5, 'DMAIC': 20, 'DMADV': 30, 'Lean': 3, 'Theory of constraints': 4, '8D': 3, 'Process management': 12}
    got = [route(x) for _, x in P]; tot = sum(wk[g] for g in got); dmaic = 20 * len(P)
    from collections import Counter
    c = Counter(got); assert c['Just do it'] == 2 and c['DMAIC'] == 2 and c['DMADV'] == 2 and tot < 0.6 * dmaic
    rows = [(n, g, '%g' % wk[g]) for (n, _), g in zip(P, got)]
    return (h('A second case: twelve problems, one route each')
        + p('Twelve problems arrive in one quarter (%s). Each is classified on six questions: is the cause known, is the fix known, does a process exist, does it span several departments, does it repeat, and is it a flow problem with one limiting step. A short decision rule turns the answers into a route. The weeks of effort per route are assumed round numbers.' % SIM,
            'The routing sends %d to just do it, %d each to DMAIC and DMADV, and the rest to lean, theory of constraints, 8D and process management. The total effort is %g weeks. Putting all twelve through DMAIC, because the team is trained in it, would cost %d weeks, %.1f times as much, and would have been the wrong tool for the new line and the order-to-cash flow.' % (c['Just do it'], c['DMAIC'], tot, dmaic, dmaic / tot))
        + tbl('Route and assumed effort for each problem', ['Problem', 'Route', 'Effort (weeks)'], rows)
        + h('A decision rule for choosing a method')
        + rule('<b>Ask whether it needs a method at all.</b> A known cause with a known fix goes to an owner and a date.',
               '<b>Classify the problem before choosing the tool,</b> using the same questions each time, so that the choice does not depend on who is in the room.',
               '<b>Review the routing each quarter.</b> If most problems end up in one route, check whether the classification is being bent to fit the team\u2019s training.'))
DEPTH['choose-the-improvement-method'] = _route

# 3. Culture survey: who answered
def _cult():
    n = {'Executives': 12, 'Front line': 180}; resp = {'Executives': 1.00, 'Front line': 0.40}; mean = {'Executives': 3.8, 'Front line': 2.1}; sd = {'Executives': 0.7, 'Front line': 1.0}
    k = {g: round(n[g] * resp[g]) for g in n}; se = math.sqrt(sd['Executives'] ** 2 / k['Executives'] + sd['Front line'] ** 2 / k['Front line']); gap = mean['Executives'] - mean['Front line']
    lo, hi = gap - 1.96 * se, gap + 1.96 * se
    rows = []
    for shift in (0.0, 0.3, 0.6, 1.0):
        true = (resp['Front line'] * mean['Front line'] + (1 - resp['Front line']) * (mean['Front line'] - shift)); rows.append(('%.1f' % shift, f2(true), f2(mean['Executives'] - true)))
    assert 1.5 < gap < 2.0 and lo > 1.0 and rows[-1][1] < rows[0][1]
    return (h('A second case: how much should we trust the gap?')
        + p('On the statement about time for improvement, executives average %.1f and the front line %.1f (%s). Twelve executives answered, all of them; 72 of the 180 front-line staff did, a 40 percent response. The assumed standard deviations are %.1f for executives and %.1f for the front line.' % (mean['Executives'], mean['Front line'], SIM, sd['Executives'], sd['Front line']),
            'The gap of %.1f points has a 95 percent interval of %.1f to %.1f, so the sampling error is small next to the gap. The response rate is the larger question. If the people who did not answer are less satisfied than those who did, the front-line mean is lower than %.1f and the true gap is wider; if the non-respondents were 0.6 points lower, the front-line mean is %s and the gap %s. The measured gap is more likely understated than overstated.' % (gap, lo, hi, mean['Front line'], rows[2][1], rows[2][2]))
        + tbl('Front-line average if the 60 percent who did not answer were lower by', ['Points lower', 'Front-line average, everyone', 'Gap to executives'], rows)
        + h('A decision rule for culture surveys')
        + rule('<b>Report the response rate by group</b> with every score, and do not compare groups with very different rates without a caution.',
               '<b>Follow up non-respondents on a sample,</b> by a short call or a paper form on the shift, to see whether they differ.',
               '<b>Act on the gaps that stay large under a pessimistic assumption,</b> and repeat the survey at the same time each year with the same questions.'))
DEPTH['systems-thinking-culture-and-maturity'] = _cult

# 4. Coaching: did the weakest behaviour improve
def _coach():
    pre = [3, 2, 4, 2, 4, 1, 3, 3]; post = [4, 3, 4, 3, 4, 2, 3, 4]; assert sum(pre) / 8 == 2.75
    dif = np.array(post) - np.array(pre); t = ss.ttest_rel(post, pre); w = ss.wilcoxon(post, pre)
    rows = [('Champion %d' % (i + 1), str(a), str(b), '%+d' % (b - a)) for i, (a, b) in enumerate(zip(pre, post))]
    rows.append(('Average', f2(np.mean(pre)), f2(np.mean(post)), '%+.2f' % dif.mean())); assert t.pvalue < 0.02 and w.pvalue > 0.05 and dif.min() >= 0 and int((dif > 0).sum()) == 5
    return (h('A second case: did the coaching work?')
        + p('The weakest behaviour in the lesson was removing barriers within a week, averaging 2.75 across the eight champions. After 90 days of coaching the belts and the programme office rate it again (%s).' % SIM,
            'Five of the eight champions improved by one point and none fell. The mean rose from 2.75 to %.2f, a paired t of %.1f with p = %s. The Wilcoxon signed-rank test, which suits a 1-to-5 rating better, gives p = %s: with only five champions changing, it cannot go below 0.0625. So the evidence points to an improvement but does not settle it. The raters also know who was coached, so the scores can drift upward, and a rating is a judgement. A record of how many days each barrier stayed open is a harder measure.' % (np.mean(post), t.statistic, f3(t.pvalue), f3(w.pvalue)))
        + tbl('Removes barriers within a week, 1 to 5', ['Champion', 'Before', 'After', 'Change'], rows)
        + h('A decision rule for coaching executives')
        + rule('<b>Pick one behaviour and one measure from records</b> (days a barrier stays open) as well as the rating.',
               '<b>Have someone who did not coach do the second rating,</b> and rate both times with the same scale.',
               '<b>Keep coaching the champions who did not move</b> and look at what is in their way; a rating that stays at 2 or below after 90 days is a conversation with the sponsor.'))
DEPTH['coach-executives-and-champions'] = _coach

# 5. Deployment goals: many divisions, each with a chance of falling short
def _goal():
    D = [('Coating', 5.1, 0.55), ('Slitting and packaging', 3.2, 0.60), ('Laminating', 2.4, 0.60), ('Shipping and warehouse', 1.3, 0.70)]; rng = np.random.default_rng(29)
    mean = [c * f * 0.4 * 3 for _, c, f in D]; sd = [0.25 * m for m in mean]
    draws = np.column_stack([rng.normal(m, s, 200000) for m, s in zip(mean, sd)]); tot = draws.sum(axis=1); q20 = [float(np.percentile(draws[:, i], 20)) for i in range(4)]
    goal = 12.0; p_goal = float((tot >= goal).mean()); p_sum20 = float((tot >= sum(q20)).mean()); p50 = float(np.percentile(tot, 50)); p80 = float(np.percentile(tot, 20))
    assert p_goal < 0.05 and p_sum20 > 0.85 and p80 > sum(q20)
    rows = [(nm, f2(c), '%.0f%%' % (100 * f), f2(m), f2(q)) for (nm, c, f), m, q in zip(D, mean, q20)] + [('Total', f2(sum(c for _, c, _ in D)), '', f2(sum(mean)), f2(sum(q20)))]
    return (h('A second case: the goal and the sum of the commitments')
        + p('The executives set $12.0 million of poor-quality cost to remove in three years (%s). Each division reports the share of its poor-quality cost it can address with its resources; its most removable amount over three years is 40 percent of a year\u2019s cost for each of the three years, times that share. The best estimate is the mean in the table, and each division\u2019s result is uncertain by about 25 percent (one standard deviation, assumed).' % SIM,
            'The means sum to $%.2f million, below the $12.0 million goal, and a simulation of 200,000 outcomes gives only a %.1f percent chance of reaching it. A division that promises its 80 percent figure, the amount it beats four times in five, commits to $%.2f million in total; the chance that the four together beat that total is %.0f percent, because the shortfalls of the divisions rarely come together. The enterprise goal can sit above the sum of the commitments, but the gap to $12.0 million has to be closed by new projects, not by asking the divisions for more.' % (sum(mean), 100 * p_goal, sum(q20), 100 * p_sum20))
        + tbl('What each division can remove in three years, $ million', ['Division', 'Poor-quality cost a year', 'Feasibility reported', 'Best estimate', 'Amount beaten 4 times in 5'], rows)
        + h('A decision rule for setting goals')
        + rule('<b>Ask each division for a commitment it expects to beat four times in five,</b> and ask for the best estimate as well.',
               '<b>Set the enterprise goal from the simulation of the total,</b> not from the sum of the commitments or the sum of the best estimates.',
               '<b>Where the goal exceeds the estimate, name the gap and the projects to close it</b> before the goal is published.'))
DEPTH['deployment-goals-and-catchball'] = _goal

# 6. Line of sight: do the projects add up to the objective
def _los():
    late = 1440; need = 840; cost = 310; causes = [('Waiting for the slitter', 0.38, 0.60), ('Material shortage', 0.27, 0.50), ('Quality hold', 0.20, 0.50)]
    rows = []; cum = 0.0
    for nm, sh, rm in causes:
        a = late * sh * rm; cum += a; rows.append((nm, '%.0f%%' % (100 * sh), '%.0f%%' % (100 * rm), '%.0f' % a, '%.0f' % cum, '%.1f%%' % (100 * (1 - (late - cum) / 12000)), '%.0f%%' % (100 * cum / need)))
    assert abs(cum - 667.2) < 0.5 and cum < need
    short = need - cum; other = late * 0.15; left_named = late * (0.38 * 0.4 + 0.27 * 0.5 + 0.20 * 0.5)
    return (h('A second case: three projects, one objective')
        + p('The lesson tested one project, the slitter changeover, which removes 328 late orders. Two more projects are proposed (%s): one on material shortages, expected to remove 50 percent of the late orders they cause, and one on quality holds, also 50 percent. Each project counts orders from its own cause, so the amounts can be added; two projects aimed at the same cause could not.' % SIM,
            'Together the three projects remove %.0f late orders a year, worth %s, and lift on-time delivery to %.1f percent. They close %.0f percent of the 840-order gap. The target needs %.0f orders more. That is %.0f percent of the %.0f late orders still caused by the three named causes, or %.0f percent of the %.0f in the "other" group, so the plan needs either deeper cuts in the named causes or a fourth project on the rest. As it stands, the portfolio is not aligned with the objective.' % (cum, d(cum * cost), 100 * (1 - (late - cum) / 12000), 100 * cum / need, short, 100 * short / left_named, left_named, 100 * short / other, other))
        + tbl('Late orders removed by three projects, added cause by cause', ['Cause', 'Share of late orders', 'Removed by the project', 'Orders avoided', 'Cumulative', 'On-time delivery', 'Share of the gap closed'], rows)
        + h('A decision rule for line of sight')
        + rule('<b>Add the benefits of projects cause by cause,</b> and count a cause once, however many projects claim it.',
               '<b>Show the part of the gap that no project covers,</b> next to the part that is covered.',
               '<b>Do not call a portfolio aligned until the numbers add up.</b> A list of projects that each look useful can still leave the objective short.'))
DEPTH['line-of-sight-alignment'] = _los

# 7. Project review: which actions are borderline
def _rev():
    P = [('P1', .92, 1.05, 4, 'Yes'), ('P2', .71, .88, 2, 'Partly'), ('P3', 1.00, 1.10, 5, 'Yes'), ('P4', .55, .60, 1, 'No'), ('P5', .85, .95, 3, 'Yes'), ('P6', .48, .45, 1, 'No'), ('P7', .78, 1.02, 4, 'Partly'), ('P8', .95, .97, 4, 'Yes'), ('P9', .62, .70, 2, 'Partly'), ('P10', .90, 1.00, 5, 'Yes'), ('P11', .40, .35, 0, 'No'), ('P12', .80, .85, 3, 'Yes')]
    def act(s, f, m, sp):
        if s < 0.5 and f < 0.5 and m <= 1: return 'Cancel or reassign'
        if s < 0.75 or f < 0.8 or sp == 'No': return 'Coach and re-plan'
        return 'Continue'
    base = [act(s, f, m, sp) for _, s, f, m, sp in P]; from collections import Counter; assert Counter(base) == {'Continue': 7, 'Coach and re-plan': 3, 'Cancel or reassign': 2}
    rng = np.random.default_rng(6); R = 20000; chg = np.zeros(len(P))
    for _ in range(R):
        for i, (nm, s, f, m, sp) in enumerate(P):
            if act(s + rng.normal(0, 0.05), f + rng.normal(0, 0.05), m, sp) != base[i]: chg[i] += 1
    chg /= R; rows = [(nm, '%.2f / %.2f' % (s, f), base[i], '%.0f%%' % (100 * chg[i])) for i, (nm, s, f, m, sp) in enumerate(P) if chg[i] > 0.05]
    nb = int((chg > 0.05).sum()); assert nb >= 3
    return (h('A second case: which of the twelve calls are close?')
        + p('The rules of the lesson turn the scorecard into an action. The schedule and saving indexes are reported by the project teams, and a reporting error of a few hundredths is normal (%s). Add a random error with a standard deviation of 0.05 to both indexes, apply the rules again and count how often each project would get a different action; 20,000 repetitions are used.' % SIM,
            'The other %d projects keep the same action in at least 19 repetitions in 20. For %d projects the action changes in more than 1 in 20 of the repetitions: they sit within the reporting error of a threshold. These are the projects to spend the review hour on, because the label on them depends on rounding, and not the projects that are clearly healthy or clearly lost.' % (len(P) - nb, nb))
        + tbl('Projects whose action changes in more than 5 percent of the repetitions', ['Project', 'Schedule / saving index', 'Action now', 'Share of repetitions with a different action'], rows)
        + h('A decision rule for project reviews')
        + rule('<b>Treat the rules as a way to sort, not to decide,</b> and put the borderline projects first in the review.',
               '<b>Ask for the data behind an index</b> when a project sits within a few hundredths of a threshold.',
               '<b>Never cancel a project on one month of indexes.</b> Two months below the line, or the sponsor\u2019s agreement, is the rule.'))
DEPTH['review-projects-and-coach-belts'] = _rev

# 8. Gap analysis: where do the person-days go
def _gap():
    G = [('Executives', 12, [1.9, 0.5, 1.8, 0.0, 0.4, 1.6]), ('Champions', 20, [2.0, 0.4, 1.6, 0.6, 1.0, 1.4]), ('Black Belts', 15, [0.7, 1.0, 0.9, 0.8, 1.6, 1.4]), ('Green Belts', 60, [0.5, 1.2, 0.8, 0.9, 1.5, 1.1]), ('Yellow Belts', 180, [0.2, 0.8, 0.6, 0.2, 1.0, 0.9])]
    per = 2.0; rows = []; tot = 0
    for nm, n, g in G: tot += n * sum(g) * per
    for nm, n, g in G:
        pdays = n * sum(g) * per; rows.append((nm, str(n), f1(sum(g)), '{:,.0f}'.format(pdays), '%.0f%%' % (100 * pdays / tot), f1(pdays / n)))
    assert abs(sum(n for _, n, _ in G) - 287) < 1e-9 and abs(tot - 2672.8) < 0.5
    ex = G[0][1] * sum(G[0][2]) * per; yb = G[4][1] * sum(G[4][2]) * per
    return (h('A second case: what does it cost to close the gaps?')
        + p('Take the gaps of the lesson and suppose that closing one level of gap in one skill takes two days of training and practice for one person (an assumed round number, %s). The effort for a group is the number of people times the total gap per person times two days.' % SIM,
            'Closing every gap needs %s person-days. The 180 Yellow Belts take %.0f percent of that, though their gaps per person are the smallest, and the 12 executives take %.0f percent although their gaps per person are among the largest. The effort is not the whole story: the executive gaps in project selection and change leadership are the ones that stop projects reaching the plant, so a small number of days there is worth more than the same days in a large group. Effort and value both belong in the plan.' % ('{:,.0f}'.format(tot), 100 * yb / tot, 100 * ex / tot))
        + tbl('Gap and effort by group', ['Group', 'People', 'Total gap per person (levels)', 'Person-days to close', 'Share of the effort', 'Days per person'], rows)
        + h('A decision rule for gap analysis')
        + rule('<b>Show the effort next to the gap,</b> so that a large group with small gaps is not hidden by an average.',
               '<b>Rank by gap and by leverage:</b> start where a small amount of training unlocks the work of many people.',
               '<b>Check the days per level</b> against what your trainers report; the figure of two days is an assumption, and the shares change only if the days per level differ between groups.'))
DEPTH['gap-analysis-for-the-whole-programme'] = _gap

# 9. Response surface: how tightly must the settings be held
def _rsm():
    b0, b1, b2, b11, b22, b12 = 79.95, 4.20, 2.17, -3.14, -2.00, 1.22
    Hm = np.array([[2 * b11, b12], [b12, 2 * b22]]); g = lambda x: b0 + b1 * x[0] + b2 * x[1] + b11 * x[0] ** 2 + b22 * x[1] ** 2 + b12 * x[0] * x[1]
    xs = np.linalg.solve(-Hm, np.array([b1, b2])); ymax = g(xs); ev, V = np.linalg.eigh(Hm)
    assert abs(xs[0] - 0.82) < 0.02 and abs(xs[1] - 0.79) < 0.02 and abs(ymax - 82.5) < 0.1
    rows = []
    for k, (lam, vec) in enumerate(sorted(zip(ev, V.T.tolist()), key=lambda z: z[0])): rows.append(('Direction %d' % (k + 1), '%.2f' % lam, '(%.2f, %.2f)' % tuple(vec), '%.2f' % math.sqrt(2 / abs(lam))))
    r1 = math.sqrt(2 / abs(ev.min())); r2 = math.sqrt(2 / abs(ev.max()))
    edge = g([1.414, 1.414]); out = g([2.2, 2.2]); assert out < g([1.0, 1.0])
    return (h('A second case: how tightly must the settings be held?')
        + p('The fitted surface of the lesson peaks at coded settings (%.2f, %.2f) with a predicted yield of %.1f (%s). In production the settings will wander. Along any direction away from the peak the yield falls by half the curvature times the distance squared; the curvatures are the eigenvalues of the second-order terms, %.2f and %.2f.' % (xs[0], xs[1], ymax, SIM, ev.min(), ev.max()),
            'Moving a distance of %.2f coded units from the peak in the steepest direction, or %.2f in the gentlest, costs one point of yield. In the coded units of the design (the corners of the square are at \u00b11, the star points at \u00b11.41), that is a window about half a unit wide. The surface is only supported by runs inside the design region: at (2.2, 2.2), well outside the star points, the model says %.1f, a figure no run supports. Predictions outside the region are an extrapolation and should be confirmed.' % (r1, r2, out))
        + tbl('Distance from the optimum that costs one point of yield', ['Direction', 'Curvature (eigenvalue)', 'Direction in coded units (x1, x2)', 'Distance for a one-point loss'], rows)
        + h('A decision rule for response surfaces')
        + rule('<b>Turn the surface into a tolerance:</b> state how far each setting may drift for the yield to stay within an agreed loss.',
               '<b>Control the stiff direction more tightly</b> than the flat one, and tell the operators which combination matters.',
               '<b>Do not predict outside the design region,</b> and confirm the optimum with runs before changing the process.'))
DEPTH['response-surface-and-other-design-structures'] = _rsm

# 10. Ansoff: how wrong can the probability be
def _ans():
    import ymb9
    rows = []; out = {}
    for nm, ds, inv, pr, mg in ymb9.ANS:
        be = inv / (mg * 5); ev = pr * mg * 5 - inv; out[nm] = (be, ev, pr); rows.append((nm, f1(inv), f1(mg), '%.0f%%' % (100 * pr), '%.0f%%' % (100 * be), '%+.0f' % (100 * (pr - be)), f2(ev)))
    assert out['Diversification'][1] < 0 and out['Market penetration'][0] < 0.3 and out['Product development'][2] - out['Product development'][0] < out['Market penetration'][2] - out['Market penetration'][0]
    return (h('A second case: how wrong can the probability be?')
        + p('The expected value of each option of the lesson is the probability of success times five years of margin, less the investment (%s). The probability is the weakest number in the table, because it is a judgement. The break-even probability is the one at which the expected value is zero: the investment divided by five years of margin.' % SIM,
            'Market penetration breaks even at %.0f percent against an estimate of 80, a cushion of %.0f points. Product development, the highest expected value at $4.1 million, breaks even at %.0f percent against 45, a cushion of only %.0f points. Diversification needs %.0f percent and is judged at 20, so it loses money on the stated numbers. The option with the highest expected value is not the one whose answer survives the largest error in the probability.' % (100 * out['Market penetration'][0], 100 * (out['Market penetration'][2] - out['Market penetration'][0]), 100 * out['Product development'][0], 100 * (out['Product development'][2] - out['Product development'][0]), 100 * out['Diversification'][0]))
        + tbl('Break-even probability for each growth option ($ million)', ['Option', 'Investment', 'Margin a year', 'Probability used', 'Break-even probability', 'Cushion (points)', 'Expected value'], rows)
        + h('A decision rule for strategic options')
        + rule('<b>Show the break-even probability,</b> and ask the sponsor whether the estimate could be that far wrong.',
               '<b>Rank by expected value, then check the cushion;</b> a large value on a thin cushion is a bet.',
               '<b>Combine options, do not choose one:</b> a safe option can fund the information needed to judge a riskier one.'))
DEPTH['strategic-planning-tools-pestle-five-forces-ansoff'] = _ans

# 11. X-matrix: when capacity falls, keep every objective covered
def _xm():
    P = [('Coater edge-guide control', 5.10, 300, {'O1'}), ('Splice scrap programme', 4.40, 240, {'O1'}), ('Changeover reduction, slitter', 4.50, 280, {'O2'}), ('Label automation', 1.50, 160, set()), ('Inventory buffer rules', 3.15, 200, {'O2'}), ('Operator lift assist', 1.80, 100, {'O3'})]; cap = 720
    best = None; bestc = None
    for r in range(7):
        for c in itertools.combinations(range(6), r):
            hrs = sum(P[i][2] for i in c)
            if hrs > cap: continue
            v = sum(P[i][1] for i in c); cov = set().union(*[P[i][3] for i in c]) if c else set()
            if best is None or v > best[0] + 1e-9: best = (v, c, hrs)
            if cov == {'O1', 'O2', 'O3'} and (bestc is None or v > bestc[0] + 1e-9): bestc = (v, c, hrs)
    assert 5 not in best[1] and 5 in bestc[1] and best[0] > bestc[0]
    rows = [(nm, f2(s), str(hh), 'Yes' if i in best[1] else 'No', 'Yes' if i in bestc[1] else 'No') for i, (nm, s, hh, _) in enumerate(P)]
    rows.append(('Total', '', '', '%s points, %d hours' % (f2(best[0]), best[2]), '%s points, %d hours' % (f2(bestc[0]), bestc[2])))
    return (h('A second case: belt capacity falls to 720 hours')
        + p('The six projects of the lesson need 1,280 belt hours (%s): the hours are assumed, 300, 240, 280, 160, 200 and 100. A reorganization cuts the belt capacity to 720 hours. Two ways to choose are compared: take the set with the highest total weighted link score that fits, or take the best set that still leaves at least one project linked to each of the three objectives.' % SIM,
            'The highest total, %s points, comes from splice scrap, slitter changeover and inventory buffer rules, and it leaves the safety objective with no project at all. Keeping a link to every objective costs %s points of score, %s in total, and includes the lift assist project. Maximizing the total score treats the objectives as interchangeable, which they are not: a zero for injuries is not made up by a better score on scrap.' % (f2(best[0]), f2(best[0] - bestc[0]), f2(bestc[0])))
        + tbl('Two ways to choose within 720 hours', ['Project', 'Weighted link score', 'Belt hours', 'Chosen by highest total', 'Chosen with every objective covered'], rows)
        + h('A decision rule for cutting a plan')
        + rule('<b>Check the coverage of every objective</b> before dropping a project with a low score.',
               '<b>Say what the plan gives up:</b> the objective that loses its only project, or the share of its link strength that goes.',
               '<b>If an objective cannot be covered within capacity,</b> take it back to the executives as a decision, not as a result of the scoring.'))
DEPTH['strategic-planning-and-the-x-matrix'] = _xm
