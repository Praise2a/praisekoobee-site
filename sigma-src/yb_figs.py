"""Figures for the Black and Yellow lessons that had none. Each is drawn from the lesson's own computed numbers (imported, not retyped)."""
import math
import numpy as np
import figs
from html import escape as E
from ydeep7 import bars_svg
from mbfig import xy, hbars, BLUE, RED, GREEN
from ygcc import cc_svg
import yb3, yb5, yb6, yb7, yb9, yb11, yb14, ydeep5
FIGS = {}
def add(slug, html, head='The picture'): FIGS[slug] = (head, html)
r1 = lambda v: round(float(v), 1)

# Black, Analyze: two-sample test
_x = list(range(1, 11))
add('tests-for-means-and-proportions', xy('Cycle time by batch, old and new method (minutes)',
    [dict(name='Old method', x=_x, y=yb5.A_, kind='pts', color=RED), dict(name='New method', x=_x, y=yb5.B_, kind='pts', color=BLUE),
     dict(name='', x=[1, 10], y=[float(np.mean(yb5.A_))] * 2, kind='line', color=RED, width=1.5), dict(name='', x=[1, 10], y=[float(np.mean(yb5.B_))] * 2, kind='line', color=BLUE, width=1.5)],
    'Ten batches per method, with each mean drawn as a line. The new method is faster by %.2f minutes on average (95 percent interval %.2f to %.2f; Welch t = %.2f, p below 0.001). The two spreads look alike, which matches the F test (p = %.2f).' % (yb5.da, yb5.ci_d[0], yb5.ci_d[1], yb5.ta.statistic, yb5.pF), 'Batch', 'Minutes'))

# Black, Analyze: multivariate
add('multivariate-tools-and-types-of-risk', xy('Scree plot: variance carried by each principal component',
    [dict(name='Eigenvalue', x=[1, 2, 3, 4, 5], y=[float(e) for e in yb14.EV], kind='both', color=BLUE), dict(name='', x=[1, 5], y=[1.0, 1.0], kind='line', color=RED, width=1.5)],
    'Five correlated properties reduce to two components that carry %.0f percent of the variation (eigenvalues %.2f and %.2f). The red line at 1 is the usual cut: a component below it carries less than one original variable.' % (float(np.cumsum(yb14.SHARE)[1]), yb14.EV[0], yb14.EV[1]), 'Component', 'Eigenvalue', ybase0=True))

# Black, Analyze: measurement re-analysis
add('measurement-reanalysis-and-control-plan', bars_svg('Percent study variation of the gauge, before and after the improvement', ['Before the improvement', 'After the improvement'], [r1(yb7.pv0), r1(yb7.pv1)],
    'Process sigma fell from %.1f to %.1f while measurement sigma stayed at %.1f, so the gauge takes a larger share of what is seen: %.1f percent against %.1f. Under 10 percent is usually acceptable, 10 to 30 percent is a judgement, and over 30 percent is usually not acceptable for process control.' % (yb7.sp0, yb7.sp1, yb7.sm, yb7.pv1, yb7.pv0), 'Percent study variation'))

# Black, Control: p chart with the signal on day 13
_py = [100.0 * v / yb7.nn for v in yb7.P]
add('attribute-charts-and-chart-choice', cc_svg('p chart of defective cartons per day (samples of %d)' % yb7.nn, _py, 100 * yb7.pbar, 100 * yb7.ucl_p, 100 * yb7.lcl_p,
    'Centre line %.2f percent, limits %.2f and %.2f percent. Day %d, at %.1f percent, is above the upper limit and needs a cause; the other 19 days sit inside. Limits are flat because every sample has %d cartons; with unequal samples they would step.' % (100 * yb7.pbar, 100 * yb7.lcl_p, 100 * yb7.ucl_p, yb7.flag_p[0], _py[yb7.flag_p[0] - 1], yb7.nn),
    ylabel='Percent defective', flags=[yb7.flag_p[0] - 1], xlabel='Day'))

# Black, Control: how fast each chart sees a shift
_k = [0.25 * i for i in range(2, 13)]
add('choose-the-chart-select-variables-and-read-rules', xy('Average run length of a three-sigma chart as the mean shifts',
    [dict(name='Subgroups of 4', x=_k, y=[float(yb9.arl_shew(k, 4)) for k in _k], kind='both', color=BLUE), dict(name='Single readings', x=_k, y=[float(yb9.arl_shew(k)) for k in _k], kind='both', color=RED)],
    'Samples taken before the chart signals. A stable process gives a false alarm about once in %.0f points. A shift of one sigma takes about %.0f single readings to show but only %.1f subgroups of four. The size of the subgroup, not only the chart type, decides how fast you see a shift.' % (yb9.arl_shew(0.0), yb9.arl_shew(1.0), yb9.arl_shew(1.0, 4)), 'Shift in the mean (multiples of sigma)', 'Average run length', ylim=(0, 160)))

# Black, Define: critical path
def gantt():
    rows = yb3.ACT; n = len(rows); x0, x1 = 222, 548; y0 = 14; rh = 24; dmax = max(yb3.EF.values()); sx = lambda d: x0 + (x1 - x0) * d / (dmax + 1.0)
    s = ''
    for t in range(0, dmax + 2, 3): s += '<line x1="%.1f" y1="%d" x2="%.1f" y2="%d" stroke="%s" stroke-opacity=".25"/><text x="%.1f" y="%d" fill="%s" font-size="11.5" text-anchor="middle">%d</text>' % (sx(t), y0 - 4, sx(t), y0 + n * rh, figs.MUTED, sx(t), y0 + n * rh + 15, figs.MUTED, t)
    for i, (k, name, d, pre) in enumerate(rows):
        y = y0 + i * rh; crit = k in yb3._crit; col = '#E8706A' if crit else '#7FB2E5'
        s += '<text x="%d" y="%.1f" fill="%s" font-size="12" text-anchor="end">%s %s</text>' % (x0 - 8, y + 15, figs.INK, k, E(name))
        s += '<rect x="%.1f" y="%.1f" width="%.1f" height="16" fill="%s" opacity=".9"/>' % (sx(yb3.ES[k]), y + 3, sx(yb3.EF[k]) - sx(yb3.ES[k]), col)
        if yb3.FL[k]: s += '<rect x="%.1f" y="%.1f" width="%.1f" height="16" fill="none" stroke="%s" stroke-dasharray="3 3"/>' % (sx(yb3.EF[k]), y + 3, sx(yb3.EF[k] + yb3.FL[k]) - sx(yb3.EF[k]), figs.MUTED)
    s += '<text x="%d" y="%d" fill="%s" font-size="12" text-anchor="middle">Working days</text>' % ((x0 + x1) // 2, y0 + n * rh + 32, figs.MUTED)
    return figs._wrap(s, 'Activity bars with float: the critical path in red', 'The project takes %d working days. Red bars are the critical path (%s): any slip moves the end date. Blue bars have float, shown by the dashed box: training (G) can slip %d days and mapping (C) %d days before they matter.' % (yb3._dur, ', '.join(yb3._crit), yb3.FL['G'], yb3.FL['C']))
add('plan-the-project', gantt())

# Black, Improve
add('implementation-planning', hbars('Weighted score of each option (1 to 10 scale)', [o.split(': ')[1] for o in yb6.OPTS], [round(float(yb6.tot_opt[o]), 2) for o in yb6.OPTS],
    'The new fixture scores %.1f and retraining %.1f, so the scores are nearly tied. The fixture takes %.0f months to pay back and meets the stronger resistance, which is why the plan needs a pilot, the supervisors in the design and a rollback step before the choice is final.' % (yb6.tot_opt[yb6.OPTS[0]], yb6.tot_opt[yb6.OPTS[1]], yb6.payback), 'Weighted score', fmt='%.1f'))
add('kaizen-blitz-and-smed', bars_svg('Changeover time with the machine stopped (minutes)', ['Before: every step stopped', 'External steps moved outside', 'Internal steps also shortened'], [yb14.T_BEFORE, yb14.T_MOVE, yb14.T_AFTER],
    'Moving the %d minutes of external steps (fetch the knives, pre-set the gap, bring the cart) outside the stop takes the changeover from %d to %d minutes. Shortening the internal steps then takes it to %d, a saving of %d minutes each time.' % (sum(m for _, m in yb14.SM_EXT), yb14.T_BEFORE, yb14.T_MOVE, yb14.T_AFTER, yb14.SAVE_MIN), 'Minutes'))
_cr = yb14.CRD
add('planning-experiments-and-one-factor-designs', xy('Burr height by knife grade, six coils each (micrometres)',
    [dict(name='Grade %s' % g, x=[i + 1] * len(_cr[g]), y=[float(v) for v in _cr[g]], kind='pts', color=c) for i, (g, c) in enumerate(zip('ABCD', (BLUE, GREEN, RED, '#C9A66B')))],
    'Completely randomized design: grade C sits well above the rest. F = %.2f (p = %.3f) and the least significant difference between two grade means is %.2f micrometres. Blocking on the coil lot removes the lot-to-lot spread and raises F to %.1f.' % (yb14.FCRD, yb14.PCRD, yb14.LSD, yb14.FR), 'Grade (1 = A, 2 = B, 3 = C, 4 = D)', 'Burr height', xlim=(0.5, 4.5)))

# Black, Team
add('training-needs-delivery-and-evaluation-worked-through', hbars('Average shortfall below the required level, by skill (levels)', yb11.SK, [round(float(g), 2) for g in yb11.GAPS],
    'Staff need level 4 in each skill. The largest shortfalls are %s (%.2f levels) and %s (%.2f); the other two are close to the requirement, so the course concentrates its time on the first two.' % (yb11.SK[0], yb11.GAPS[0], yb11.SK[2], yb11.GAPS[2]), 'Levels below the requirement', fmt='%.2f'))

# Yellow
add('hypothesis-testing-words', bars_svg('False alarms expected in 200 tests of changes that do nothing', ['At alpha = 0.05', 'At alpha = 0.01'], [10, 2],
    'Alpha is the false-alarm rate you accept. Run 200 tests on changes that do nothing and 5 percent of them, ten, will still look significant by chance; at 1 percent, two. That is why a single p just under 0.05 is a prompt to check, not proof.', 'Expected false alarms'))
add('the-project-charter', bars_svg('Late share of deliveries, baseline and goal (percent)', ['Baseline (18 of %d)' % ydeep5.DEL, 'Goal by 30 September'], [r1(ydeep5.BASE), 5.0],
    'The charter fixes the gap in numbers: %.0f percent late today, 5 percent at the goal, a drop of %.0f points. At the goal about %d deliveries a quarter would be late instead of 18, which is worth %s a year at the stated cost.' % (ydeep5.BASE, ydeep5.RED_PTS, ydeep5.LATE_GOAL, '${:,.0f}'.format(ydeep5.ANN_SAVE)), 'Percent of deliveries late'))
