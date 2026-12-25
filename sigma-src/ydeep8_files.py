"""Excel workbook for Yellow batch 6 (changeover, control chart, defect measures, project scoring), built with xlkit: native charts tied to cells,
an Exercise tab with blank cells and a Solution tab. Calculated values are stored in the cells."""
import ydeep8 as D
from xlkit import Kit, GOLD, INKC, GREY

import statistics as st
import numpy as np

def _stats(vals):
    mean = st.mean(vals); mr = [abs(vals[i] - vals[i - 1]) for i in range(1, len(vals))]; mrbar = st.mean(mr)
    return dict(mean=mean, mr=mr, mrbar=mrbar, ucl=mean + 2.66 * mrbar, lcl=mean - 2.66 * mrbar, mrucl=3.267 * mrbar)

# ---- the exercise has its own data set: pack line B (a bagger), not the slitter used in the worked tabs
X_TASKS = [('Remove the old film reel', 6, 'internal'), ('Fetch the next reel and film', 5, 'external'), ('Clean the sealing jaws', 8, 'internal'), ('Fit the new jaw set', 11, 'internal'), ('Print and check the date code', 4, 'external'), ('Trial packs and adjust', 9, 'internal')]
X_BEFORE = sum(t for _, t, _ in X_TASKS); X_EXT = sum(t for _, t, k in X_TASKS if k == 'external'); X_CLAMP = 3; X_AFTER = X_BEFORE - X_EXT - X_CLAMP; X_WEEK = 12; X_HRS = (X_BEFORE - X_AFTER) * X_WEEK / 60
_r = np.random.default_rng(19); X_CT = [round(float(x), 1) for x in _r.normal(31.0, 1.3, 20)]; X_CT[11] = 38.6
XS = _stats(X_CT); X_OUT = [i + 1 for i, v in enumerate(X_CT) if v > XS['ucl'] or v < XS['lcl']]
assert X_BEFORE == 43 and X_EXT == 9 and X_AFTER == 31 and abs(X_HRS - 2.4) < 1e-9 and X_OUT == [12], (X_BEFORE, X_AFTER, X_OUT, XS)
X_SHIP, X_CHK, X_DEF_SHIP, X_DEFECTS = 150, 5, 13, 19
X_PCT = 100 * X_DEF_SHIP / X_SHIP; X_DPMO = X_DEFECTS / (X_SHIP * X_CHK) * 1e6
X_W = [0.30, 0.30, 0.20, 0.10, 0.10]
X_CAND = [('Bagger film waste', [8, 7, 6, 8, 7]), ('Pallet label errors', [6, 6, 9, 9, 8]), ('Press brake noise survey', [4, 3, 8, 7, 5]), ('New dock scheduler', [7, 8, 3, 4, 6])]
X_SC = [(n, sum(w * v for w, v in zip(X_W, sc))) for n, sc in X_CAND]; X_TOP = max(X_SC, key=lambda x: x[1])[0]
assert sorted(X_SC, key=lambda x: -x[1])[0][1] - sorted(X_SC, key=lambda x: -x[1])[1][1] > 0.05

def control_tab(k, name, title, vals, src=None, ymin=None, ymax=None):
    """Individuals and moving range chart tab. Data left, statistics right, two large charts beside them; helper columns are on the hidden Calc sheet."""
    H, B, IN, N1, N2 = k.H, k.B, k.IN, k.N1, k.N2; S = _stats(vals); n = len(vals)
    q = k.sheet(name, title, {'A:A': 9, 'B:C': 13, 'D:D': 3, 'E:E': 46, 'F:F': 12}); q.set_margins(0.4, 0.4, 0.5, 0.5)
    q.write_row('A3', ['Number', 'Minutes', 'Moving range'], H)
    for i, v in enumerate(vals):
        q.write(3 + i, 0, i + 1, B)
        if src: q.write_formula(3 + i, 1, "='%s'!%s%d" % (src[0], src[1], src[2] + i), N1, v)
        else: q.write(3 + i, 1, v, IN)
        if i: q.write_formula(3 + i, 2, '=ABS(B%d-B%d)' % (4 + i, 3 + i), N2, abs(v - vals[i - 1]))
    last = 3 + n; out = sum(1 for v in vals if v > S['ucl'] or v < S['lcl'])
    rows = [('Mean (centre line)', '=AVERAGE(B4:B%d)' % last, S['mean']), ('Average moving range', '=AVERAGE(C5:C%d)' % last, S['mrbar']), ('UCL = mean + 2.66 x average moving range', '=F3+2.66*F4', S['ucl']),
            ('LCL = mean - 2.66 x average moving range', '=F3-2.66*F4', S['lcl']), ('Upper limit of the moving range = 3.267 x average', '=3.267*F4', S['mrucl']),
            ('Points outside the limits (red on the chart)', '=SUMPRODUCT(--(B4:B%d>F5))+SUMPRODUCT(--(B4:B%d<F6))' % (last, last), out)]
    for j, (lab, f, v) in enumerate(rows): q.write(2 + j, 4, lab, H); q.write_formula(2 + j, 5, f, B if j == 5 else N2, v)
    ref = lambda c: "'%s'!$F$%d" % (name, c)
    k.ctrl_chart(q, 'E10', 'Individuals chart: changeover time', name, 'A', 'B', 4, [float(v) for v in vals], ref(3), ref(5), ref(6), S['mean'], S['ucl'], S['lcl'], xt='Changeover number', yt='Minutes', size=(780, 340), ymin=ymin, ymax=ymax)
    k.limit_chart(q, 'E29', 'Moving range chart', name, 'A', 'C', 5, S['mr'], [('Upper limit', ref(7), S['mrucl'], GREY, 'dash'), ('Average MR', ref(4), S['mrbar'], GOLD, 'solid')], hi=(ref(7), S['mrucl']), cat_r0=5, xt='Changeover number', yt='Minutes', yfmt='0.0', size=(780, 320), ymin=0)
    return q

def write(outdir):
    k = Kit(outdir, 'improve-and-select-workbook.xlsx', 'Yellow Belt improve and select workbook (simulated data)'); H, B, IN, N1, N2, W, T = k.H, k.B, k.IN, k.N1, k.N2, k.W, k.T
    k.steps(['Changeover tab: tasks, internal or external, and the time saved. Change a task time or its type (type internal or external) and watch the totals and the chart.',
             'Control chart tab: 20 changeovers with moving ranges and the limits. Change a value; the limits, the centre line and the red signal marks all move. The chart helper columns sit on a hidden tab, so nothing else needs editing.',
             'Defects tab: the four measures from the shipment counts, with a chart.', 'Projects tab: weights and scores; the weighted score is a SUMPRODUCT. Change a weight and the ranking chart re-sorts.',
             'Exercise tab: a new problem on pack line B with its own data. Fill in the yellow cells; the Exercise chart tab draws the control chart from your answers, so the lines appear as you type them.',
             'Solution and Solution chart tabs: the answers, how to get them, and the finished charts. Do not open them before you have tried.'])
    # ---- Changeover
    c = k.sheet('Changeover', 'Slitter changeover tasks', {'A:A': 40, 'B:C': 14, 'E:E': 22})
    c.write_row('A3', ['Task', 'Minutes', 'Type'], H)
    for i, (n, t, ty) in enumerate(D.TASKS): c.write(3 + i, 0, n, B); c.write(3 + i, 1, t, IN); c.write(3 + i, 2, ty, IN)
    c.write('A11', 'Total before', H); c.write_formula('B11', '=SUM(B4:B9)', B, D.BEFORE); c.write('A12', 'External minutes (move out)', H); c.write_formula('B12', '=SUMIF(C4:C9,"external",B4:B9)', B, D.EXT)
    c.write('A13', 'Other internal saving (clamp)', H); c.write('B13', 4, IN); c.write('A14', 'Total after', H); c.write_formula('B14', '=B11-B12-B13', B, D.AFTER)
    c.write('A15', 'Changeovers a week', H); c.write('B15', D.CHG_WEEK, IN); c.write('A16', 'Hours saved a week', H); c.write_formula('B16', '=(B11-B14)*B15/60', N1, D.SAVED_H)
    c.write('E3', 'Chart data', H); c.write('F3', 'Minutes', H); c.write('E4', 'Before', B); c.write_formula('F4', '=B11', B, D.BEFORE); c.write('E5', 'After', B); c.write_formula('F5', '=B14', B, D.AFTER)
    k.col_chart(c, 'E8', 'Changeover time before and after (minutes)', 'Changeover', '$E$4:$E$5', '$F$4:$F$5', name='Minutes', yt='Minutes', size=(420, 280))
    # ---- Control chart (worked example)
    control_tab(k, 'Control chart', 'Slitter changeover time, 20 changeovers (min): individuals and moving range', [float(v) for v in D.CT], ymin=20, ymax=40)
    # ---- Defects
    S = D.S; d = k.sheet('Defects', 'Shipment defect measures', {'A:A': 40, 'B:B': 14, 'D:D': 22})
    rows = [('Shipments', 200), ('Checks per shipment', 4), ('Defective shipments', S['defective']), ('Defects', S['defects'])]
    for i, (n, v) in enumerate(rows): d.write(2 + i, 0, n, H); d.write(2 + i, 1, v, IN)
    meas = [('Percent defective', '=100*B5/B3', S['pct']), ('First-pass yield %', '=100-B8', S['fpy']), ('DPU', '=B6/B3', S['dpu']), ('DPMO', '=B6/(B3*B4)*1000000', S['dpmo'])]
    for i, (n, f, v) in enumerate(meas): d.write(7 + i, 0, n, H); d.write_formula(7 + i, 1, f, N2, v)
    d.write('D3', 'Chart data', H); d.write('E3', 'Share, %', H); d.write('D4', 'Good first time', B); d.write_formula('E4', '=B9', N2, S['fpy']); d.write('D5', 'Defective', B); d.write_formula('E5', '=B8', N2, S['pct'])
    k.col_chart(d, 'D8', 'Shipments good first time and defective, %', 'Defects', '$D$4:$D$5', '$E$4:$E$5', name='%', yt='Percent', size=(420, 280), ymin=0, ymax=100)
    # ---- Projects: named criteria, bars sorted highest to lowest
    p = k.sheet('Projects', 'Project scoring (weights add to 1)', {'A:A': 40, 'B:F': 17, 'G:G': 12}); nc = len(D.CAND)
    wrapH = k.wb.add_format({'bold': True, 'bg_color': '#EAE2D6', 'border': 1, 'text_wrap': True, 'valign': 'top'})
    p.write('A3', 'Criterion', H); [p.write(2, 1 + j, nme, wrapH) for j, (nme, _) in enumerate(D.CRIT)]; p.set_row(2, 64)
    p.write('A4', 'Weight (the five add to 1)', H); [p.write(3, 1 + j, w, IN) for j, (_, w) in enumerate(D.CRIT)]
    p.write('A6', 'Project (scores 1 to 10)', H); [p.write(5, 1 + j, nme, wrapH) for j, (nme, _) in enumerate(D.CRIT)]; p.write('G6', 'Weighted score', wrapH); p.set_row(5, 64)
    for i, (n, v) in enumerate(D.CAND):
        p.write(6 + i, 0, n, B); [p.write(6 + i, 1 + j, x, IN) for j, x in enumerate(v)]
        p.write_formula(6 + i, 6, '=SUMPRODUCT($B$4:$F$4,B%d:F%d)' % (7 + i, 7 + i), N2, dict(D.SC)[n])
    k.sorted_bar(p, 'A15', 'Weighted score by project, highest first', 'Projects', 'A', 'G', 7, [n for n, _ in D.CAND], [dict(D.SC)[n] for n, _ in D.CAND], size=(700, 340))
    # ---- Exercise: new data, pack line B
    ex = k.sheet('Exercise', 'Exercise: pack line B (new data). Write your answers in the yellow cells; white cells are given', {'A:A': 36, 'B:G': 11, 'H:J': 2, 'K:K': 76, 'L:L': 16}); ex.set_margins(0.4, 0.4, 0.5, 0.5)
    ex.merge_range('A2:L2', 'Pack line B has a new tooling routine and new shipment records. The same four steps as the worked tabs: changeover, control chart, defects, project choice. The Exercise chart tab draws the control chart from your answers.', k.NOTE); ex.set_row(1, 30)
    ex.write_row('A4', ['Task', 'Minutes', 'Type'], H)
    for i, (n, t, ty) in enumerate(X_TASKS): ex.write(4 + i, 0, n, B); ex.write(4 + i, 1, t, B); ex.write(4 + i, 2, ty, B)
    ex.write('A11', 'Changeovers a week', H); ex.write('B11', X_WEEK, B); ex.write('A12', 'Clamp saving, extra internal (min)', H); ex.write('B12', X_CLAMP, B)
    ex.write_row('A14', ['Shipment records', ''], H); [(ex.write(14 + i, 0, n, B), ex.write(14 + i, 1, v, B)) for i, (n, v) in enumerate([('Shipments', X_SHIP), ('Checks per shipment', X_CHK), ('Defective shipments', X_DEF_SHIP), ('Defects', X_DEFECTS)])]
    ex.write_row('E4', ['Number', 'Minutes', 'Moving range'], H)
    for i, v in enumerate(X_CT):
        ex.write(4 + i, 4, i + 1, B); ex.write(4 + i, 5, v, B); ex.write(4 + i, 6, '', IN if i else B)
    wr = k.wb.add_format({'bold': True, 'bg_color': '#EAE2D6', 'border': 1, 'text_wrap': True, 'valign': 'top', 'font_size': 9})
    ex.write('A27', 'Project scoring (scores 1 to 10)', H); [ex.write(26, 1 + j, nme, wr) for j, (nme, _) in enumerate(D.CRIT)]; ex.set_row(26, 84)
    ex.write('A28', 'Weight', H); [ex.write(27, 1 + j, w, B) for j, w in enumerate(X_W)]
    for i, (n, v) in enumerate(X_CAND): ex.write(28 + i, 0, n, B); [ex.write(28 + i, 1 + j, x, B) for j, x in enumerate(v)]
    ex.write('A34', 'Fill the yellow Moving range cells (G6 to G24) first, then answer the questions at the right.', k.NOTE)
    items = [('Total changeover time before the work (minutes)', X_BEFORE, 'Sum of the six task times: 6 + 5 + 8 + 11 + 4 + 9.'),
             ('Minutes that are external tasks', X_EXT, 'Add the tasks typed external: fetching the reel (5) and the date code (4).'),
             ('Changeover time after moving the external tasks and fitting the clamp', X_AFTER, 'Before, minus the external minutes, minus the 3 minutes the quick-change clamp saves: 43 - 9 - 3.'),
             ('Hours saved a week', round(X_HRS, 2), '(before - after) x changeovers a week / 60 = (43 - 31) x 12 / 60.'),
             ('Mean changeover time (centre line)', round(XS['mean'], 2), 'AVERAGE of the 20 minutes.'),
             ('Average moving range', round(XS['mrbar'], 2), 'AVERAGE of the 19 moving ranges (each is the absolute difference from the changeover before it).'),
             ('Upper control limit (UCL)', round(XS['ucl'], 2), 'Mean + 2.66 x average moving range.'),
             ('Lower control limit (LCL)', round(XS['lcl'], 2), 'Mean - 2.66 x average moving range.'),
             ('Upper limit of the moving range', round(XS['mrucl'], 2), '3.267 x average moving range.'),
             ('Number of changeovers outside the limits', len(X_OUT), 'Compare each minute with the UCL and LCL; the chart shows it as a red mark.'),
             ('Which changeover number is outside the limits?', X_OUT[0], 'Changeover %d took %.1f minutes, against a UCL of %.2f.' % (X_OUT[0], X_CT[X_OUT[0] - 1], XS['ucl'])),
             ('Percent defective shipments', round(X_PCT, 2), '100 x defective shipments / shipments = 100 x 13 / 150.'),
             ('DPMO', round(X_DPMO), 'Defects / (shipments x checks) x 1,000,000 = 19 / (150 x 5) x 1,000,000.')]
    items += [('Weighted score: %s' % n, round(v, 2), 'Sum of weight x score across the five criteria (SUMPRODUCT).') for n, v in X_SC]
    items += [('Highest-scoring project', X_TOP, 'The largest weighted score.')]
    ex.write('K4', 'Question', H); ex.write('L4', 'Your answer', H)
    import os
    fill = bool(os.environ.get('XL_FILL_TEST'))   # test only: fills the yellow answer cells to check that the exercise chart responds
    for i, (qn, a, hw) in enumerate(items): ex.write(4 + i, 10, qn, W); ex.write(4 + i, 11, a if fill else '', IN)
    if fill: [ex.write(5 + i, 6, v, IN) for i, v in enumerate(XS['mr'])]
    r = 5 + len(items); ex.write(r, 10, 'Is pack line B stable after the changeover work? What would you do about changeover %d, and what would you not do? (3 to 4 sentences)' % X_OUT[0], W)
    ex.merge_range(r + 1, 10, r + 6, 11, '', IN); ex.set_row(r, 32)
    ans = lambda i: "'Exercise'!$L$%d" % (5 + i)
    # ---- Exercise chart: reads the learner's answers; lines appear as they type
    ec = k.sheet('Exercise chart', 'Exercise chart: draws from your answers on the Exercise tab', {'A:A': 100}); ec.set_margins(0.4, 0.4, 0.5, 0.5)
    ec.write('A2', 'Type the mean, UCL and LCL on the Exercise tab and the lines appear here. A red mark shows a changeover outside your limits. Fill the Moving range column to draw the lower chart.', k.NOTE)
    k.ctrl_chart(ec, 'A4', 'Pack line B changeover time: individuals chart (from your answers)', 'Exercise', 'E', 'F', 5, X_CT, ans(4), ans(6), ans(7), xt='Changeover number', yt='Minutes', size=(900, 360))
    k.limit_chart(ec, 'A25', 'Moving range chart (from your answers)', 'Exercise', 'E', 'G', 6, [None] * 19, [('Upper limit', ans(8), None, GREY, 'dash'), ('Average MR', ans(5), None, GOLD, 'solid')], hi=(ans(8), None), cat_r0=6, xt='Changeover number', yt='Minutes', size=(900, 320))
    # ---- Solution and Solution chart
    rec = ('The limits are %.1f to %.1f minutes and 19 of 20 changeovers sit inside them, so the process is stable apart from changeover %d at %.1f minutes. Do not change the standard because of one point: find out what happened that day (crane delay, wrong film, a new operator), fix that cause if it can recur, and leave the limits alone until you have a run of normal data. Do not re-time every task or retrain the crew on the strength of one signal.' % (XS['lcl'], XS['ucl'], X_OUT[0], X_CT[X_OUT[0] - 1]))
    E_ = lambda c, a_, b_: 'Exercise!$%s$%d:$%s$%d' % (c, a_, c, b_)
    ct, nn, mrb = E_('F', 5, 24), E_('E', 5, 24), 'SUMPRODUCT(ABS(%s-%s))/19' % (E_('F', 6, 24), E_('F', 5, 23)); mn = 'AVERAGE(%s)' % ct
    ucl, lcl = '(%s+2.66*(%s))' % (mn, mrb), '(%s-2.66*(%s))' % (mn, mrb); mins, typ = E_('B', 5, 10), E_('C', 5, 10); ext = 'SUMIF(%s,"external",%s)' % (typ, mins)
    SR = '$B$%d:$B$%d' % (4 + 13, 4 + 12 + len(X_SC))
    SF = ['SUM(%s)' % mins, ext, 'SUM(%s)-%s-Exercise!$B$12' % (mins, ext), '(%s+Exercise!$B$12)*Exercise!$B$11/60' % ext, mn, mrb, '%s+2.66*(%s)' % (mn, mrb), '%s-2.66*(%s)' % (mn, mrb), '3.267*(%s)' % mrb,
          'COUNTIF(%s,">"&%s)+COUNTIF(%s,"<"&%s)' % (ct, ucl, ct, lcl), 'SUMPRODUCT(((%s>%s)+(%s<%s))*%s)' % (ct, ucl, ct, lcl, nn), '100*Exercise!$B$17/Exercise!$B$15', 'Exercise!$B$18/(Exercise!$B$15*Exercise!$B$16)*1000000']
    SF += ['SUMPRODUCT(Exercise!$B$28:$F$28,Exercise!$B$%d:$F$%d)' % (29 + n, 29 + n) for n in range(len(X_SC))] + ['INDEX(%s,MATCH(MAX(%s),%s,0))' % (E_('A', 29, 28 + len(X_SC)), SR, SR)]
    assert len(SF) == len(items), (len(SF), len(items))
    items = [it_ + ('=' + f_,) for it_, f_ in zip(items, SF)]
    k.solution(items, rec)
    control_tab(k, 'Solution chart', 'Solution: pack line B, solved from the Exercise data', X_CT, src=('Exercise', 'F', 5))
    k.close()
