"""Depth batch 3: a second worked case and a decision rule for the next twelve thinnest Master lessons. Every number is computed here from stated or simulated data; assumptions are labelled."""
import itertools, math
import numpy as np
from scipy import stats as ss
from yc_base import h, p, tbl, SIM
from ymb_depth import DEPTH, rule, f1, f2, f3
d = lambda v: '${:,.0f}'.format(v)

# 1. Situational leadership: readiness moves, so the style moves
def _sit():
    def style(c, m):
        return ('Delegating' if m >= 3 else 'Supporting') if c >= 3 else ('Coaching' if m >= 3 else 'Directing')
    L = [('Leader 1', (1, 1), (2, 3)), ('Leader 2', (2, 3), (3, 4)), ('Leader 3', (3, 4), (3, 2)), ('Leader 4', (4, 4), (4, 4)), ('Leader 5', (2, 1), (2, 1)), ('Leader 6', (3, 2), (4, 3))]
    rows = []; chg = 0
    for nm, a, b in L:
        s1, s2 = style(*a), style(*b); chg += s1 != s2
        rows.append((nm, '%d / %d' % a, s1, '%d / %d' % b, s2, 'Change' if s1 != s2 else 'Same'))
    assert chg == 4 and style(3, 2) == 'Supporting' and style(3, 4) == 'Delegating'
    return (h('A second case: the same leaders one quarter later')
        + p('Six project leaders were rated on competence and commitment (1 low to 4 high) at the start of the quarter and again at its end (%s). The style rule is the one in the lesson: low or high on each scale, split at 3.' % SIM,
            '%d of the 6 need a different style after one quarter. Leader 3 shows why the review must be repeated: competence stayed at 3 but commitment fell from 4 to 2, so the right style moved from delegating to supporting. Telling this leader what to do would have confirmed the drop in commitment; asking what changed and removing the barrier is the style that fits.' % chg)
        + tbl('Readiness and style at two reviews (competence / commitment)', ['Leader', 'Start', 'Style', 'End', 'Style', 'Move'], rows)
        + h('A decision rule for choosing a style')
        + rule('<b>Re-rate every leader each quarter and after any big event,</b> such as a change of sponsor, a missed gate or a reorganization.',
               '<b>Read both scales.</b> A fall in commitment with competence unchanged calls for listening, not for more instruction.',
               '<b>Move one style at a time.</b> Going from directing to delegating in one step leaves a new leader without the teaching that the coaching step provides.'))
DEPTH['situational-leadership-and-intervention-styles'] = _sit

# 2. Alignment: how stable is the ranking when management changes the weights
def _align():
    M = [('Process mapping', 'cycle', 'quality', 3, 2), ('Control charts', 'quality', 'cost', 3, 3), ('Standard work (lean)', 'cycle', 'cost', 2, 2), ('Statistical thinking for managers', 'cost', 'customer', 2, 1), ('Project management', 'customer', 'cycle', 1, 2), ('Root cause analysis', 'quality', 'cycle', 3, 1)]
    W = {'Base': dict(cycle=4, quality=5, cost=3, customer=4), 'Cost focus': dict(cycle=3, quality=3, cost=5, customer=3), 'Customer focus': dict(cycle=3, quality=4, cost=2, customer=5)}
    def score(m, w): return w[m[1]] * m[3] + 0.5 * w[m[2]] * m[3] - 2 * m[4]
    base = {m[0]: score(m, W['Base']) for m in M}; assert abs(base['Root cause analysis'] - 19.0) < 1e-9 and abs(base['Process mapping'] - 15.5) < 1e-9
    rank = {}
    for k, w in W.items():
        order = sorted(M, key=lambda m: -score(m, w)); rank[k] = {m[0]: i + 1 for i, m in enumerate(order)}
    stable = [m[0] for m in M if all(rank[k][m[0]] <= 3 for k in W)]
    mover = max(M, key=lambda m: max(rank[k][m[0]] for k in W) - min(rank[k][m[0]] for k in W)); span = max(rank[k][mover[0]] for k in W) - min(rank[k][mover[0]] for k in W)
    assert stable and span >= 2
    rows = [(m[0],) + tuple('%s (%.1f)' % (rank[k][m[0]], score(m, W[k])) for k in W) for m in sorted(M, key=lambda m: rank['Base'][m[0]])]
    return (h('A second case: how firm is the ranking?')
        + p('The alignment score depends on weights that management sets, and those weights can change at the next planning round (%s). The table repeats the scoring for the same six modules under three sets of goal weights: the base case, a year of cost focus (cost 5, cycle time 3, quality 3, customer 3) and a year of customer focus (customer 5, quality 4, cycle time 3, cost 2). Each cell shows the rank and, in brackets, the score.' % SIM,
            'The modules that stay in the top three in all three cases are %s. The ranking of %s moves by %d places, so a decision on it should wait for the weights. Presenting one ranking hides this; showing the three side by side tells the executives which choices are safe now.' % (' and '.join(x.lower() for x in stable), mover[0].lower(), span))
        + tbl('Rank and score of six modules under three sets of weights', ['Module', 'Base weights', 'Cost focus', 'Customer focus'], rows)
        + h('A decision rule for aligning training')
        + rule('<b>Schedule first the modules that stay in the top group under every weighting;</b> they will not be regretted.',
               '<b>Hold the modules whose rank swings</b> until the goals for the year are agreed, or run a pilot class only.',
               '<b>Show the weights with the ranking</b> and have management sign them, so that the plan follows the strategy and not the scorer.'))
DEPTH['align-training-with-strategy-and-existing-tools'] = _align

# 3. Portfolio measures: the simple average of ratios flatters the portfolio
def _port():
    plan = [0.20, 0.30, 0.30, 0.40, 0.50, 0.50, 0.60, 0.80, 0.80, 2.00]; real = [0.22, 0.31, 0.27, 0.36, 0.52, 0.48, 0.62, 0.75, 0.84, 0.95]
    ratios = [r / q for r, q in zip(real, plan)]; simple = sum(ratios) / len(ratios); weighted = sum(real) / sum(plan)
    assert simple > 0.85 > weighted and simple - weighted > 0.10
    n_ok = sum(1 for x in ratios if x >= 0.85)
    rows = [('Project %d' % (i + 1), f2(q), f2(r), '%.0f%%' % (100 * r / q)) for i, (q, r) in enumerate(zip(plan, real))]
    return (h('A second case: two ways to average benefit realization')
        + p('Ten closed projects have planned and realized benefit as shown (%s). The threshold for the portfolio is 85 percent. Averaging the ten ratios gives %.0f percent, and %d of the ten projects meet 85 percent on their own.' % (SIM, 100 * simple, n_ok),
            'Dividing the total realized benefit by the total planned benefit gives %.0f percent, below the threshold. The two answers differ because project 10, planned at $2.0 million, delivered %.0f percent: it holds %.0f percent of the planned dollars but only one tenth of the weight in the simple average.' % (100 * weighted, 100 * ratios[-1], 100 * plan[-1] / sum(plan)))
        + tbl('Planned and realized benefit, $ million', ['Project', 'Planned', 'Realized', 'Realization'], rows)
        + h('A decision rule for portfolio measures')
        + rule('<b>Report a portfolio ratio as total over total,</b> so that the figure answers the question about the dollars.',
               '<b>Show the largest project on its own line,</b> and say what the ratio would be without it.',
               '<b>Keep the simple average only as a count</b> of how many projects met the threshold, not as the portfolio result.'))
DEPTH['portfolio-performance-measures'] = _port

# 4. Pooling: one shared team against two small ones
def _pool():
    mu, lam = 5.0, 3.8; rho = lam / mu
    T2 = 1 / (mu - lam); Lq2 = rho ** 2 / (1 - rho); T1 = 1 / (2 * mu - 2 * lam); Lq1 = rho ** 2 / (1 - rho)
    assert abs(T2 / T1 - 2) < 1e-9 and rho < 0.8
    rows = [('Two teams, each with its own queue', '2 \u00d7 %.1f' % mu, '2 \u00d7 %.1f' % lam, '%.0f%%' % (100 * rho), f2(T2), f1(2 * Lq2)), ('One pooled team', '%.1f' % (2 * mu), '%.1f' % (2 * lam), '%.0f%%' % (100 * rho), f2(T1), f1(Lq1))]
    return (h('A second case: one team or two?')
        + p('Two belt teams each complete 5 project tasks a month, and each receives 3.8 a month (%s). Utilization is %.0f percent in both, which looks comfortable. Using the same M/M/1 result as in the lesson (a guide to the shape, not a forecast), a task spends %.2f months in a team that works alone.' % (SIM, 100 * rho, T2),
            'If the same 7.6 tasks a month go to one team of twice the capacity, the average time in the system halves, to %.2f months, and the number waiting falls from %.1f across the two queues to %.1f. Nothing was added: the gain comes from sharing the variation, since one team is never idle while the other has a queue. The gain assumes that the belts can do each other\u2019s work, and that the cost of moving between tasks is small.' % (T1, 2 * Lq2, Lq1))
        + tbl('Same load and capacity, one queue or two', ['Set-up', 'Capacity (tasks/month)', 'Arrivals (tasks/month)', 'Utilization', 'Average months in system', 'Tasks waiting'], rows)
        + h('A decision rule for capacity')
        + rule('<b>Pool capacity where the skills are interchangeable,</b> and keep separate queues only where they are not.',
               '<b>Plan for utilization at or below about 80 percent</b> and set a limit on work in progress before the queue forms.',
               '<b>Predict before adding work:</b> run the arithmetic of the loop first, because the slow-down is not proportional to the added load.'))
DEPTH['systems-thinking-queues-and-unintended-consequences'] = _pool

# 5. Non-belt coaching: when does the route pay
def _nb():
    cost = 66000; n = 60; direct = 7600; rates = (0.05, 0.10, 0.15, 0.25)
    rows = []
    for r in rates:
        belts = n * r; rows.append(('%.0f%%' % (100 * r), f1(belts), d(cost / belts), 'Cheaper' if cost / belts < direct else 'Dearer'))
    be = cost / (direct * n); assert abs(66000 / 9 - 7333.33) < 1 and 0.14 < be < 0.15
    return (h('A second case: how many belts must come out of it?')
        + p('The program costs %s for %d people (%s), and a Green Belt taken directly costs %s in fees and time. The cost per belt through the coaching route depends on how many participants go on to qualify.' % (d(cost), n, SIM, d(direct)),
            'The route matches the direct course at a qualifying rate of %.1f percent, or about %.1f belts. Below that it is the dearer way to make a belt, and at 5 percent it costs %s a belt. That is not a reason to drop it, since the people who do not qualify still learned to collect data and run a meeting, but the business case should say which of the two it is claiming.' % (100 * be, n * be, d(cost / (n * 0.05))))
        + tbl('Cost per new Green Belt through the coaching route', ['Share who qualify', 'New belts (of 60)', 'Cost per belt', 'Against the direct course'], rows)
        + h('A decision rule for coaching non-belts')
        + rule('<b>State the purpose before the budget:</b> wider understanding, a source of belts, or both. Judge each by its own measure.',
               '<b>Track the qualifying rate</b> from the first cohort, and compare it with the break-even rate in the table.',
               '<b>Put the value of the project work done by the non-belts on the benefit side,</b> and not only the cost of the classes on the cost side.'))
DEPTH['coach-non-belt-participants'] = _nb

# 6. Theory of constraints: each elevation, its payback, and when to stop
def _toc():
    cap = {'Cut': 120, 'Print': 90, 'Laminate': 70, 'Slit': 110, 'Pack': 95}; per = 4.20 * 16 * 330
    steps = [('Laminate', 100, 60000), ('Print', 105, 90000), ('Pack', 110, 70000)]; rows = []; thr = min(cap.values()); tot = 0
    for st, new, cost in steps:
        cap[st] = new; t2 = min(cap.values()); gain = (t2 - thr) * per; tot += gain
        rows.append(('Raise %s to %d' % (st.lower(), new), d(cost), '%d to %d' % (thr, t2), d(gain), '%.1f months' % (12 * cost / gain), min(cap, key=cap.get)))
        thr = t2
    assert thr == 100 and abs(tot - 30 * per) < 1e-6
    return (h('A second case: how far to elevate?')
        + p('The line in the lesson runs at 70 rolls an hour, limited by laminating. Each rise in the constraint\u2019s capacity moves the limit to the next station, so the gain from the next step is smaller. Suppose each step costs the amount shown (assumed costs, %s) and a roll an hour is worth $%s a year at the lesson\u2019s margin and hours.' % (SIM, '{:,.0f}'.format(per)),
            'The first step lifts the line from 70 to 90 and pays back in about 1.6 months. The second and third each add only 5 rolls an hour and take 9.7 and 7.6 months. After three steps the line makes 100 rolls an hour, 30 more than at the start, and laminating is the constraint again.')
        + tbl('Three elevations in turn', ['Step', 'Assumed cost', 'Line rate (rolls/hour)', 'Gain per year', 'Payback', 'Constraint after the step'], rows)
        + h('A decision rule for elevating the constraint')
        + rule('<b>Value each step by the gain to the whole line,</b> which is limited by the next station, and not by the station you improve.',
               '<b>Set a payback limit before you start</b> (for example 12 months) and stop when the next step does not meet it.',
               '<b>Re-find the constraint after every step.</b> Here it moves from laminate to print, then pack, then back to laminate.'))
DEPTH['pdca-theory-of-constraints-8d-and-process-management'] = _toc

# 7. Attribute agreement: the same 90 percent agreement, two very different kappas
def _kap():
    def k(t):
        n = sum(sum(r) for r in t); po = (t[0][0] + t[1][1]) / n; a = (t[0][0] + t[0][1]) / n; b = (t[0][0] + t[1][0]) / n; pe = a * b + (1 - a) * (1 - b); return po, pe, (po - pe) / (1 - pe)
    A = [[88, 5], [5, 2]]; B = [[45, 5], [5, 45]]; ka, kb = k(A), k(B)
    assert abs(ka[0] - 0.90) < 1e-9 and abs(kb[0] - 0.90) < 1e-9 and ka[2] < 0.3 < 0.7 < kb[2]
    rows = [('A: defect is rare (7 in 100)', '%.0f%%' % (100 * ka[0]), '%.1f%%' % (100 * ka[1]), f2(ka[2])), ('B: sample is half defective', '%.0f%%' % (100 * kb[0]), '%.1f%%' % (100 * kb[1]), f2(kb[2]))]
    return (h('A second case: the same 90 percent agreement, twice')
        + p('Two appraisers each judge 100 parts as good or defective (%s). In study A the defect is rare and the sample is drawn at random: they agree on 90 parts, 88 good and 2 defective, and split on 10. In study B the sample was built to be half defective: they again agree on 90 parts and split on 10.' % SIM,
            'Plain agreement is 90 percent in both. Kappa is %.2f for A and %.2f for B. In A, two appraisers who say \u201cgood\u201d almost every time would agree on %.1f percent of parts by chance, so a 90 percent score is barely above that; in B chance gives 50 percent, and 90 percent is a real result. Agreement is only comparable when the mix of parts is the same.' % (ka[2], kb[2], 100 * ka[1]))
        + tbl('Agreement and kappa for two samples', ['Study', 'Agreement', 'Agreement expected by chance', 'Kappa'], rows)
        + h('A decision rule for attribute studies')
        + rule('<b>Build the sample deliberately,</b> with about half good and half defective parts (and some borderline ones) rather than a random draw.',
               '<b>Report kappa next to the plain agreement,</b> and the standard each rating was checked against.',
               '<b>Read a low kappa on a rare-defect sample with care;</b> it may say more about the sample than about the appraisers.'))
DEPTH['attribute-and-destructive-measurement-systems'] = _kap

# 8. Conflict: two teams measure the same parts
def _conf():
    rng = np.random.default_rng(23); n = 16; true = rng.normal(12.5, 0.9, n); A = true + rng.normal(0, 0.12, n); B = true + 0.35 + rng.normal(0, 0.12, n)
    dif = B - A; tp = ss.ttest_rel(B, A); tu = ss.ttest_ind(B, A)
    assert tp.pvalue < 0.001 and tu.pvalue > 0.2
    se = dif.std(ddof=1) / math.sqrt(n); lo, hi = dif.mean() - ss.t.ppf(0.975, n - 1) * se, dif.mean() + ss.t.ppf(0.975, n - 1) * se
    rows = [('Team A mean', f2(A.mean())), ('Team B mean', f2(B.mean())), ('Mean difference (B \u2212 A), same parts', f2(dif.mean())), ('95% interval for the difference', '%s to %s' % (f2(lo), f2(hi))), ('p-value, comparing the two sets of readings as if independent', f3(tu.pvalue)), ('p-value, paired by part', '%s' % ('< 0.001' if tp.pvalue < 0.001 else f3(tp.pvalue)))]
    return (h('A second case: is the difference real?')
        + p('Two teams disagree about a dimension that one reads higher than the other. They each measure the same 16 parts (%s). The parts differ from each other with a standard deviation of about 0.9 units, far more than the gap between the teams.' % SIM,
            'Treating the two sets of 16 readings as independent groups gives a p-value of %s, so the argument looks unsettled. Pairing the readings by part removes the part-to-part variation and shows that team B reads %s higher on the same parts, with an interval of %s to %s. The dispute is about the gauge or the method and not about the parts, so the next step is a joint look at how each team measures, not a vote.' % (f3(tu.pvalue), f2(dif.mean()), f2(lo), f2(hi)))
        + tbl('Two teams, the same 16 parts', ['Result', 'Value'], rows)
        + h('A decision rule for conflict about data')
        + rule('<b>Settle the measurement before the cause.</b> If two groups cannot reproduce each other\u2019s readings, an argument about the process cannot be resolved.',
               '<b>Use a design that both groups accept in advance:</b> the same parts, both teams, readings recorded separately.',
               '<b>Pair the readings</b> whenever the same parts are measured twice, so that a real bias is not hidden by the variation between parts.'))
DEPTH['resolve-conflict-with-an-agreed-measure'] = _conf

# 9. Axiomatic design: classify the design matrix
def _ax():
    def cls(A):
        n = len(A); best = 'Coupled'
        for r in itertools.permutations(range(n)):
            for c in itertools.permutations(range(n)):
                B = [[A[r[i]][c[j]] for j in range(n)] for i in range(n)]
                if all(B[i][j] == 0 for i in range(n) for j in range(n) if j > i):
                    if all(B[i][j] == 0 for i in range(n) for j in range(n) if j != i): return 'Uncoupled'
                    best = 'Decoupled'
        return best
    L = [[1, 0, 0], [1, 1, 0], [1, 1, 1]]; rp = (2, 0, 1); cp = (1, 2, 0)
    S = [[L[rp[i]][cp[j]] for j in range(3)] for i in range(3)]
    D = [('Two-handle tap: hot valve, cold valve', [[1, 1], [1, 1]]), ('Single lever: lift and rotation', [[1, 0], [0, 1]]), ('Sealing station, as drafted', S), ('Sealing station, redrawn', [[1, 1, 0], [1, 1, 1], [0, 1, 1]])]
    got = [cls(m) for _, m in D]; assert got == ['Coupled', 'Uncoupled', 'Decoupled', 'Coupled']
    fmt = lambda m: ' / '.join(' '.join('X' if v else '\u00b7' for v in row) for row in m)
    act = {'Coupled': 'Redesign, or tolerance both parameters together', 'Uncoupled': 'Best case: set each parameter on its own', 'Decoupled': 'Acceptable: set the parameters in the right order'}
    rows = [(nm, fmt(m), g, act[g]) for (nm, m), g in zip(D, got)]
    return (h('A second case: does the design satisfy the independence axiom?')
        + p('Axiomatic design asks that each functional requirement be controlled by its own design parameter. The design matrix marks with an X which parameter affects which requirement (%s). The test is whether the rows and columns can be reordered to a diagonal (uncoupled) or a triangle (decoupled); if neither, the design is coupled.' % SIM,
            'The two-handle tap fails: each handle changes both flow and temperature. The single lever passes because lift sets the flow and rotation sets the temperature. The first sealing-station draft looks tangled, but reordering its rows and columns gives a triangle, so it is decoupled and works if the parameters are set in sequence. The redrawn version has no row with a single mark, so it is coupled however it is reordered.')
        + tbl('Design matrices (rows are requirements, columns parameters)', ['Design', 'Matrix', 'Class', 'What to do'], rows)
        + h('A decision rule for concept selection')
        + rule('<b>Draw the matrix for every serious concept</b> before scoring it; a coupled concept will cost more tuning than its score suggests.',
               '<b>Prefer uncoupled, accept decoupled,</b> and write down the order in which the parameters must be set.',
               '<b>If the design is coupled,</b> look for a parameter that can be split, or add one, before moving to detailed design.'))
DEPTH['concept-generation-triz-morphology-and-axiomatic-design'] = _ax

# 10. APC: do not adjust a stable process
def _apc():
    def run(policy, seed, n=4000, step=0.0, lam=0.2, band=0.7):
        rng = np.random.default_rng(seed); drift = 0.0; adj = 0.0; z = 0.0; outs = []
        for _ in range(n):
            drift += rng.normal(0, step); y = drift + adj + rng.normal(0, 1); outs.append(y)
            if policy == 'every': adj -= y
            elif policy == 'ewma':
                z = lam * y + (1 - lam) * z
                if abs(z) > band: adj -= z; z = 0.0
        return float(np.std(outs))
    res = {}
    for step in (0.0, 0.08):
        res[step] = {pol: float(np.mean([run(pol, s, step=step) for s in range(8)])) for pol in ('none', 'every', 'ewma')}
    a, b = res[0.0], res[0.08]
    assert abs(a['none'] - 1) < 0.05 and a['every'] > 1.3 and a['ewma'] < 1.15 and b['none'] > 1.8 and b['ewma'] < b['every'] < b['none']
    names = {'none': 'Leave it alone', 'every': 'Adjust after every reading', 'ewma': 'Adjust on an EWMA beyond a deadband'}
    rows = [(names[k], f2(a[k]), f2(b[k])) for k in ('none', 'every', 'ewma')]
    return (h('A second case: when does adjusting make things worse?')
        + p('A process is centred on target with a standard deviation of 1.00 when it is left alone (%s). The simulation compares three policies on the spread of the output, averaged over 8 runs of 4,000 readings. The first column is a stable process; the second adds a slow random drift in the centre.' % SIM,
            'On the stable process, correcting every reading by the full deviation raises the spread by about 40 percent, from %s to %s, because each correction adds the noise of the last reading to the next one. The EWMA rule, which acts only when the smoothed deviation passes 0.7 and then resets, raises it only to %s. When the process drifts, leaving it alone lets the spread grow to %s, and the EWMA rule holds it near %s, better than adjusting every reading (%s).' % (f2(a['none']), f2(a['every']), f2(a['ewma']), f2(b['none']), f2(b['ewma']), f2(b['every'])))
        + tbl('Standard deviation of the output under three adjustment policies', ['Policy', 'Stable process', 'Drifting process'], rows)
        + h('A decision rule for automatic adjustment')
        + rule('<b>Do not adjust a stable process.</b> Use the chart to find out whether the centre has moved before touching the setting.',
               '<b>Where drift is known and cheap to correct,</b> adjust from a smoothed value with a deadband, and keep the chart running on the output.',
               '<b>Check the result with the spread of the output,</b> not with the size of the adjustments; many small corrections can look like control.'))
DEPTH['non-normal-capability-short-run-charts-and-apc'] = _apc

# 11. Communicating up: how long does bad news take to reach the top
def _com():
    rows = []; rng = np.random.default_rng(5)
    for n in (1, 2, 3, 4):
        exact = 1 / math.factorial(n); sim = float(np.mean((rng.uniform(0, 7, (200000, n))).sum(axis=1) <= 7)); assert abs(exact - sim) < 0.006
        rows.append((str(n), '%.1f' % (3.5 * n), '%.1f%%' % (100 * exact)))
    return (h('A second case: how long does a problem take to reach the top?')
        + p('A quality problem is found on the floor. Each layer passes it up at its next weekly meeting, so the wait at each layer is anywhere between 0 and 7 days, 3.5 on average (%s). Each added layer adds its own wait.' % SIM,
            'With four layers the news takes 14 days on average, and the chance that it arrives within a week is one in 24, 4.2 percent. With two layers it is 7 days and one in two. The figures are exact for waits spread evenly over the week; the simulation of 200,000 problems agrees. Add the loss of meaning at each hop, from the first case, and the executive is both late and less well informed.')
        + tbl('Layers between the floor and the executive', ['Layers', 'Average days to arrive', 'Chance of arriving within 7 days'], rows)
        + h('A decision rule for communicating up')
        + rule('<b>Give safety, quality and customer problems a direct line</b> to the plant manager, outside the weekly chain.',
               '<b>Use the weekly chain for trends and decisions,</b> not for alarms.',
               '<b>Measure the delay:</b> take a few real problems of the past year and count the days from discovery to the first executive who knew.'))
DEPTH['communicate-up-and-change-the-culture'] = _com

# 12. Training plan: class size
def _cls():
    people, days = 54, 10; rate_day, seat = 1200, 150
    rows = []; costs = {}
    for size in (12, 18, 27):
        cl = math.ceil(people / size); td = cl * days; cost = td * rate_day + people * days * seat; costs[size] = cost
        rows.append((str(size), str(cl), str(td), d(td * rate_day), d(people * days * seat), d(cost)))
    assert costs[12] - costs[18] == 24000 and costs[18] - costs[27] == 12000
    return (h('A second case: how big should a class be?')
        + p('The plan trains 54 Green Belts in a 10-day course. Suppose a trainer day costs %s and each person costs %s a day in venue, materials and time (assumed rates, %s). The seat cost is the same whatever the class size, so only the trainer days change.' % (d(rate_day), d(seat), SIM),
            'Moving from classes of 12 to classes of 18 saves %s and 20 trainer days; moving from 18 to 27 saves a further %s and 10 more days. The saving halves at each step while the cost to the learner grows: with 27 people in the room, one trainer has less than half the time per person that a class of 12 gets for the hands-on exercises, which is where a Green Belt learns to analyze data.' % (d(costs[12] - costs[18]), d(costs[18] - costs[27])))
        + tbl('Cost of the Green Belt course by class size', ['Class size', 'Classes', 'Trainer days', 'Trainer cost', 'Seat cost', 'Total'], rows)
        + h('A decision rule for class size')
        + rule('<b>Set the class size by what the day is for:</b> a briefing for executives can take 25 or more; a hands-on analysis class should stay near 18 or fewer.',
               '<b>Compare the cost per person-day with the capacity of the trainers</b> before choosing, and check that the plan still fits the trainer days available.',
               '<b>When a class must grow,</b> add a second trainer or coach for the exercises and not only a larger room.'))
DEPTH['build-the-training-plan'] = _cls
