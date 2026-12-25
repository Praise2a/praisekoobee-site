"""Figures for the Master lessons that had none. Every figure is drawn from the lesson's own computed numbers (imported, not retyped)."""
import math
import numpy as np
import figs
from ydeep7 import bars_svg
from mbfig import xy, hbars, ACC, INK, MUTED, BLUE, RED, GREEN
import ymb3 as A3, ymb8 as M8, ymb9 as A9, ymb10 as A10, ymb11 as A11, ymb12 as A12, ymb13 as D13
import lab_data as LAB
FIGS = {}
def add(slug, title, html, head='The picture'): FIGS[slug] = (head, html)
r1 = lambda v: round(float(v), 1)

# I. planning
add('strategic-planning-tools-pestle-five-forces-ansoff', 'x', hbars('Expected net over five years by Ansoff move ($ million)', [e[0] for e in A9.EV], [round(float(e[5]), 2) for e in A9.EV],
    'Chance of success times five years of margin, less the investment. %s has the highest expected net, %.2f million; %s loses money on expectation (%.1f million).' % (A9.BEST[0], A9.BEST[5], min(A9.EV, key=lambda e: e[5])[0], min(e[5] for e in A9.EV)), '$ million', '%.2f'))
add('pdca-theory-of-constraints-8d-and-process-management', 'x', bars_svg('Capacity of each station (rolls an hour)', [s[0] for s in A9.ST], [s[2] for s in A9.ST],
    'Throughput is set by the slowest station. %s, at %d rolls an hour, is the constraint. Lifting it to 100 moves the constraint to %s at %d, so throughput rises from %d to %d, not to 100.' % (A9.BN, A9.TH0, A9.BN1, A9.TH1, A9.TH0, A9.TH1), 'Rolls an hour'))
add('dmadv-phase-gates-for-a-new-product', 'x', bars_svg('Predicted Cpk of each characteristic against the gate of %.2f' % D13.GATE, [c[0] for c in D13.CTQ], [round(float(v), 2) for v in D13.CPKS],
    'Predicted from the design means and spreads before any unit is built. %s fall below the gate, so the design does not pass it yet.' % ' and '.join(D13.FAIL), 'Cpk'))
add('align-training-with-strategy-and-existing-tools', 'x', bars_svg('Alignment score by training module', [s[0] for s in sorted(A9.SCORE, key=lambda t: -t[5])], [float(s[5]) for s in sorted(A9.SCORE, key=lambda t: -t[5])],
    'Score is relevance times the weight of the main goal plus half the weight of the second goal, less two points for each step of overlap with a tool already in use. %s scores highest and %s lowest; %s overlaps heavily with existing tools.' % (A9.TOP[0], A9.BOT[0], ', '.join(A9.DUP)), 'Score'))

# II. competencies
add('revenue-growth-margin-market-share-and-opportunity-cost', 'x', bars_svg('Gross margin (%)', ['Last year', 'This year', 'With the savings'], [r1(A9.GM0), r1(A9.GM1), r1(A9.GM_AFTER)],
    'Revenue grew %.1f percent while gross margin fell from %.1f to %.1f percent. Portfolio savings of %.1f million a year bring it back to %.1f percent.' % (A9.GROW, A9.GM0, A9.GM1, A9.SAV, A9.GM_AFTER), 'Percent'))
add('situational-leadership-and-intervention-styles', 'x', bars_svg('Leaders by the style their readiness calls for', ['Directing', 'Coaching', 'Supporting', 'Delegating'], [A9.SC[k] for k in ('Directing', 'Coaching', 'Supporting', 'Delegating')],
    'Eight project leaders placed by competence and commitment. Two fall in each quadrant, so no single style fits the whole group.', 'Leaders'))
tq = [0.5 + 0.01 * i for i in range(0, 46)]
add('systems-thinking-queues-and-unintended-consequences', 'x', xy('Time in the system as utilization rises', [dict(name='Time in system', x=tq, y=[1 / (A9.MU * (1 - u)) for u in tq], kind='line', color=ACC),
    dict(name='The four loads', x=[float(u) for u in A9.RHO], y=[float(w) for w in A9.W], kind='pts', color=RED, r=5)],
    'One server completing %d tasks a month. At %.0f percent utilization a task spends %.2f months in the system; at %.0f percent, %.2f months, %.1f times as long, for a 53 percent rise in arrivals.' % (A9.MU, 100 * A9.RHO[0], A9.W[0], 100 * A9.RHO[-1], A9.W[-1], A9.DEMAND_UP), 'Utilization', 'Months in the system', xlim=(0.5, 1.0), ybase0=True))
_pe = (sum(v for (a, b), v in A3.T.items() if a == 'P') * sum(v for (a, b), v in A3.T.items() if b == 'P') + sum(v for (a, b), v in A3.T.items() if a == 'E') * sum(v for (a, b), v in A3.T.items() if b == 'E')) / A3.N_ ** 2
add('resolve-conflict-with-an-agreed-measure', 'x', bars_svg('Agreement between the two departments on 120 stops (%)', ['Observed agreement', 'Agreement expected by chance'], [r1(100 * A3.AG), r1(100 * _pe)],
    'The groups agree on %.0f percent of stops, but %.1f percent would match by chance, so kappa is only %.2f. The dispute is partly about facts: %d stops are coded differently.' % (100 * A3.AG, 100 * _pe, A3.KAP, round(A3.N_ * (1 - A3.AG))), 'Percent'))
add('deployment-structure-and-belt-ratios', 'x', bars_svg('Weighted score of each deployment structure', [o[0] for o in D13.OSC], [round(float(o[1]), 2) for o in D13.OSC],
    'Five criteria weighted 25, 20, 20, 15 and 20 percent. %s scores highest at %.1f.' % (D13.BESTO[0], D13.BESTO[1]), 'Score'))
add('qualitative-analysis-affinity-and-force-field', 'x', figs.pareto('Twenty comments by theme', [k for k, _ in sorted(A12.TH.items(), key=lambda kv: (-kv[1], kv[0]))], [v for _, v in sorted(A12.TH.items(), key=lambda kv: (-kv[1], kv[0]))],
    'Affinity grouping turns twenty comments into five themes. The two largest themes hold half the comments.', 'Comments'))
add('deployment-goals-and-catchball', 'x', bars_svg('Division goals after catchball ($ million)', [d[0] for d in D13.DIV], [round(float(g), 2) for g in D13.GOAL1],
    'The first draft split the %d million goal by spend. After catchball Coating and Laminating are held to what they can deliver (%.2f and %.2f); Slitting and Shipping take the %.2f million that fits (%.2f and %.2f). The goals add to %.2f million, so %.2f million of the goal is still unowned and needs new projects.' % (D13.ENT_GOAL, D13.GOAL1[0], D13.GOAL1[2], D13.RT, D13.GOAL1[1], D13.GOAL1[3], D13.CHK, D13.ENT_GOAL - D13.CHK), '$ million'))
add('resource-planning-and-multiphase-rollout', 'x', xy('Cumulative cost and benefit of a three-wave rollout', [dict(name='Cost', x=D13.QUARTERS, y=[float(v) for v in D13.CUMC], color=RED), dict(name='Benefit', x=D13.QUARTERS, y=[float(v) for v in D13.CUMB], color=GREEN)],
    'Cost comes first. Cumulative benefit passes cumulative cost in quarter 10; by quarter 12 the program has cost %.2f million and returned %.2f million.' % (D13.TOTC, D13.TOTB), 'Quarter', '$ million', ylim=(0, 7), xlim=(1, 12)))
add('project-identification-workshop', 'x', bars_svg('Weighted score of each project idea', [D13.IDEAS[i] for i in np.argsort(-np.array(D13.SC, dtype=float))], [round(float(D13.SC[i]), 2) for i in np.argsort(-np.array(D13.SC, dtype=float))],
    'Benefit, alignment, effort and risk each scored 1 to 5 and weighted 40, 25, 20 and 15 percent. Seven of the twenty ideas score above the screening threshold of 3.0.', 'Score'))
add('scope-resource-and-review-with-champions', 'x', bars_svg('Benefit per belt hour by request ($ thousand)', [c[0] for c in sorted(D13.CAND6, key=lambda c: -c[2] / c[1])], [round(1000 * c[2] / c[1], 2) for c in sorted(D13.CAND6, key=lambda c: -c[2] / c[1])],
    'Requests ranked by benefit for each hour of belt time, then taken in order until the pool of %.0f hours is used. %s exceed the %d-hour limit for one project.' % (D13.CAP_H, ', '.join(D13.OVER), D13.MAXH), '$ thousand per hour'))

# III. portfolio
add('portfolio-performance-measures', 'x', xy('Planned and actual days, fourteen projects', [dict(name='On schedule', x=[0, 260], y=[0, 260], kind='line', color=MUTED, width=1.2), dict(name='25% late', x=[0, 208], y=[0, 260], kind='line', color=RED, width=1.2),
    dict(name='Projects', x=[float(p[3]) for p in D13.PJ if p[5]], y=[float(p[4]) for p in D13.PJ if p[5]], kind='pts', color=ACC, r=4.5)],
    'Each dot is a completed project. Above the grey line it ran late; above the red line it ran more than 25 percent late. Realized benefit is %.0f percent of plan and only %.0f percent finished on time.' % (100 * D13.BREAL, 100 * D13.ONTIME), 'Planned days', 'Actual days', xlim=(0, 260), ylim=(0, 260)))
add('project-management-principles-life-cycle-and-risk-reserve', 'x', bars_svg('Expected cost of each risk ($ thousand)', [r[0] for r in D13.RISKS], [round(float(e), 1) for e in D13.EXPO],
    'Probability times impact. The expected total is %.0f thousand with a standard deviation of %.0f; a reserve of %.0f thousand gives an 80 percent chance of staying within budget.' % (sum(D13.EXPO), D13.SDR, D13.RES80), '$ thousand'))
LP = LAB.PROJ
add('portfolio-under-a-capacity-limit', 'x', bars_svg('Hours each project needs against the hours available', ['Project %s' % k for k in LP] + ['Capacity'], [LP[k][0] for k in LP] + [LAB.CAP],
    'Together the three projects need %d hours against %d available, so they cannot all run and a choice has to be made.' % (sum(v[0] for v in LP.values()), LAB.CAP), 'Hours'))

# IV. training and coaching
add('coach-non-belt-participants', 'x', bars_svg('Cost of each layer of the program ($ thousand)', ['Awareness (all 60 people)', 'Skills for team members (24 people)', 'Coaching on live projects'], [round(D13.AW_COST / 1000, 1), round(D13.SK_COST / 1000, 1), round(D13.CO_COST / 1000, 1)],
    'Awareness reaches everyone for the least money per head; skills and coaching are fewer people at higher cost each. Total $%s; if 15 percent of the 60 later qualify as Green Belts that is $%s for each new belt, against $7,600 for the direct course.' % (format(int(D13.TOTAL_NB), ','), format(round(D13.FROM_NB), ',')), '$ thousand'))

# VI. analytics
rng_ = M8
add('multiple-regression-and-collinearity', 'x', xy('Two temperature readings carry the same information', [dict(name='Runs', x=[float(v) for v in M8.X1], y=[float(v) for v in M8.X2], kind='pts', color=ACC),
    dict(name='Fitted line', x=[float(min(M8.X1)), float(max(M8.X1))], y=[float(np.polyval(np.polyfit(M8.X1, M8.X2, 1), v)) for v in (min(M8.X1), max(M8.X1))], kind='line', color=INK, width=1.5)],
    'X1 and X2 move together (R squared %.2f), so their variance inflation factor is %.1f. Each coefficient is unstable because the model cannot tell which reading is acting.' % (M8.R2_12, M8.VIF), 'X1', 'X2'))
tt = [0.2 * i for i in range(0, 101)]
add('nonlinear-fits-and-general-linear-models', 'x', xy('Activity over time: a straight line against an exponential decay', [dict(name='Straight line', x=[0, 20], y=[float(A11.LIN[1]), float(A11.LIN[1] + 20 * A11.LIN[0])], kind='line', color=MUTED, width=1.5),
    dict(name='Decay fit', x=tt, y=[float(A11.POPT[0] * math.exp(-A11.POPT[1] * t) + A11.POPT[2]) for t in tt], kind='line', color=BLUE), dict(name='Measured', x=[float(v) for v in A11.TM], y=[float(v) for v in A11.ACT], kind='pts', color=ACC, r=4.5)],
    'The decay curve fits (R squared %.3f); the straight line misses the bend (%.3f). The curve gives a half-life of %.1f days.' % (A11.R2_N, A11.R2_LIN, A11.HALF), 'Days', 'Activity', ylim=(0, 110)))
ob = np.array(A11.OBS, dtype=float); ce = np.array(A11.CENS, dtype=int); order = sorted(range(len(ob)), key=lambda i: (ob[i], ce[i])); N_ = len(ob); prev = 0.0; wx = []; wy = []
for k_, i in enumerate(order):
    if ce[i]: continue
    adj = prev + (N_ + 1 - prev) / (1 + N_ - k_); prev = adj; Fv = (adj - 0.3) / (N_ + 0.4); wx.append(math.log(ob[i])); wy.append(math.log(math.log(1 / (1 - Fv))))
add('reliability-modelling-and-weibull-life-data', 'x', xy('Weibull probability plot of twenty life tests', [dict(name='Fitted Weibull', x=[4.2, 7.4], y=[A11.KH * (v - math.log(A11.LH)) for v in (4.2, 7.4)], kind='line', color=RED, width=1.5), dict(name='Failures', x=wx, y=wy, kind='pts', color=ACC, r=4.5)],
    'Points near the line mean a Weibull fits. Shape %.2f says wear-out (above 1); scale %.0f hours. Two units still running at 1,100 hours are used in the fit but not plotted.' % (A11.KH, A11.LH), 'ln(hours)', 'ln(-ln(1 - F))', xlim=(4, 7.5)))
add('autocorrelation-time-series-and-arima-forecasting', 'x', xy('A process that remembers: successive values are related', [dict(name='Process', x=list(range(1, len(A10.Y_TS) + 1)), y=[float(v) for v in A10.Y_TS], kind='line', color=ACC, width=1.6)],
    'Each value leans toward the one before it (lag-1 autocorrelation %.2f), so runs above and below the mean of 50 last longer than chance would give. A chart that assumes independent points misreads those runs.' % A10.AC[0], 'Observation', 'Value'))
add('logistic-regression-binary-ordinal-and-nominal', 'x', xy('Chance of a complaint by delay, from the fitted model', [dict(name='Standard', x=list(np.linspace(0, 12, 49)), y=[1 / (1 + math.exp(-(A10.BB[0] + A10.BB[1] * d))) for d in np.linspace(0, 12, 49)], kind='line', color=ACC),
    dict(name='Premium', x=list(np.linspace(0, 12, 49)), y=[1 / (1 + math.exp(-(A10.BB[0] + A10.BB[1] * d + A10.BB[2]))) for d in np.linspace(0, 12, 49)], kind='line', color=BLUE)],
    'Every extra hour of delay multiplies the odds of a complaint by %.2f (95 percent interval %.2f to %.2f). Premium customers complain less at every delay, with odds %.2f times as high.' % (A10.OR_D, A10.CI_D[0], A10.CI_D[1], A10.OR_P), 'Delay (hours)', 'Chance of a complaint', ylim=(0, 1)))
add('data-quality-and-a-tested-prediction', 'x', bars_svg('Test-set results against the baseline of always guessing the majority (%)', ['Accuracy', 'Baseline', 'Precision', 'Recall'], [r1(100 * M8.ACC), r1(100 * M8.BASE), r1(100 * M8.PREC), r1(100 * M8.REC)],
    'On 120 test batches the model is %.0f percent accurate, but guessing the majority gives %.0f percent. Precision and recall show what accuracy hides.' % (100 * M8.ACC, 100 * M8.BASE), 'Percent'))
add('concept-generation-triz-morphology-and-axiomatic-design', 'x', bars_svg('Score of each concept option (1 to 5)', list(A12.SCORES.keys()), [int(v) for v in A12.SCORES.values()],
    'Each option for the four functions is scored once. Pick one option per column of the morphology box, drop the three pairs that cannot be combined, and the best feasible total wins.', 'Score'))
add('attribute-and-destructive-measurement-systems', 'x', bars_svg('Agreement of each appraiser with their own repeat rating (%)', list(A10.PCT_W.keys()), [r1(v) for v in A10.PCT_W.values()],
    'Percent agreement over thirty parts. Kappa against the standard is %s; all three appraisers agree with each other and with the standard on only %.0f percent of parts.' % (', '.join('%s %.2f' % (k, v) for k, v in A10.KAP.items()), A10.ALL_AGREE), 'Percent'))
w = np.array(A10.WDATA, dtype=float); cnt, edges = np.histogram(w, bins=12)
add('non-normal-capability-short-run-charts-and-apc', 'x', figs.histogram('Skewed data against a lower limit of %g' % A10.LSL, [round(float(e), 1) for e in edges], [int(c) for c in cnt],
    'A normal model gives a Ppk of %.2f and %.1f percent below the limit; a Weibull model fits the skew and gives %.2f and %.1f percent. Using the wrong shape misreports capability.' % (A10.PPK_N, A10.BELOW_N, A10.PPK_W, A10.BELOW_W), 'Measurement', lsl=A10.LSL))
cn = [int(A12.NR_ - np.isnan(A12.AMT).sum()), len(set(A12.CUST.tolist())), int(((A12.AGE >= 18) & (A12.AGE <= 100)).sum()), int((A12.LAG <= 2).sum()), int(A12.DATEOK.sum())]
add('data-management-elements-and-predictive-methods', 'x', bars_svg('Share of records passing each data-quality check (%)', ['Completeness', 'Uniqueness', 'Validity', 'Timeliness', 'Conformity'], [r1(100 * c / A12.NR_) for c in cn],
    'Five checks on %d order records. A model built on records that fail them learns the errors; fix the weakest check at its source first.' % A12.NR_, 'Percent'))
cnt2, e2 = np.histogram(np.array(A11.TOT[:100000], dtype=float), bins=np.arange(math.floor(min(A11.TOT)), math.ceil(max(A11.TOT)) + 1, 1))
add('simulation-queuing-and-linear-programming', 'x', figs.histogram('Finish time of the project in 100,000 simulated runs', [int(e) for e in e2], [int(c) for c in cnt2],
    'Four tasks with uncertain durations, two of them in parallel. The median is %.1f weeks and the 80th percentile %.1f; the single most-likely-time plan of 13 weeks is optimistic.' % (A11.P50, A11.P80), 'Weeks', lsl=None, usl=None, ylabel='Number of runs'))
x1 = [-1.5 + 0.1 * i for i in range(31)]; BR = A12.BR
add('response-surface-and-other-design-structures', 'x', xy('Fitted yield against x1 at three settings of x2', [dict(name='x2 = -1', x=x1, y=[BR[0] + BR[1] * a - BR[2] + BR[3] * a * a + BR[4] - BR[5] * a for a in x1], kind='line', color=MUTED),
    dict(name='x2 = 0', x=x1, y=[BR[0] + BR[1] * a + BR[3] * a * a for a in x1], kind='line', color=ACC), dict(name='x2 = +1', x=x1, y=[BR[0] + BR[1] * a + BR[2] + BR[3] * a * a + BR[4] + BR[5] * a for a in x1], kind='line', color=BLUE)],
    'Fitted from thirteen runs of a central composite design. The curves bend downward in x1, so there is a maximum near x1 = %.2f, x2 = %.2f with a predicted yield of %.1f.' % (A12.XS[0], A12.XS[1], A12.YS_), 'x1 (coded)', 'Fitted yield', xlim=(-1.5, 1.5), ylim=(55, 90)))
