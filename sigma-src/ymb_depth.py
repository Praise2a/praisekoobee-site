"""A second worked case and a decision rule for the thinnest Master lessons. Every number is computed here from simulated or stated data; nothing is typed in by hand."""
import itertools, math
import numpy as np
from scipy import stats as ss
from yc_base import h, p, ul as _ul, tbl, SIM
def rule(*items):
    """Decision rules: each rule is one complete sentence (bold lead, then the reason), numbered, so no sentence is split across columns."""
    from yc_base import E
    return '<table class="ss-deftab ss-rules"><thead><tr><th scope="col">No.</th><th scope="col">Rule</th></tr></thead><tbody>%s</tbody></table>' % ''.join('<tr><th scope="row">%d</th><td>%s</td></tr>' % (n, i) for n, i in enumerate(items, 1))
DEPTH = {}
_pv = lambda v: 'p < 0.001' if v < 0.001 else 'p = %.3f' % v
f1 = lambda v: '%.1f' % v
f2 = lambda v: '%.2f' % v
f3 = lambda v: '%.3f' % v

# 1. Multiple regression: independent predictors, and how to compare models honestly
def _mr():
    rng = np.random.default_rng(41); n = 30
    x1 = rng.normal(180, 5, n); x2 = rng.normal(40, 3, n); y = 12 + 0.30 * x1 + 0.90 * x2 + rng.normal(0, 2.0, n)
    def fit(X):
        X = np.column_stack([np.ones(n)] + X); b, *_ = np.linalg.lstsq(X, y, rcond=None); res = y - X @ b
        k = X.shape[1]; sse = float(res @ res); sst = float(((y - y.mean()) ** 2).sum()); mse = sse / (n - k)
        cov = mse * np.linalg.inv(X.T @ X); se = np.sqrt(np.diag(cov)); t = b / se; pv = 2 * ss.t.sf(abs(t), n - k)
        H = X @ np.linalg.inv(X.T @ X) @ X.T; press = float(((res / (1 - np.diag(H))) ** 2).sum())
        return b, se, t, pv, 1 - sse / sst, 1 - (sse / (n - k)) / (sst / (n - 1)), 1 - press / sst
    both = fit([x1, x2]); only1 = fit([x1]); only2 = fit([x2]); r = float(np.corrcoef(x1, x2)[0, 1]); vif = 1 / (1 - r * r)
    assert vif < 1.2 and both[5] > only1[5] + 0.05 and both[5] > only2[5] + 0.05 and both[3][1] < 0.001 and both[3][2] < 0.001
    rows = [('Both predictors', f3(both[4]), f3(both[5]), f3(both[6])), ('Oven temperature only', f3(only1[4]), f3(only1[5]), f3(only1[6])), ('Line speed only', f3(only2[4]), f3(only2[5]), f3(only2[6]))]
    return (h('A second case: two predictors that do not overlap')
        + p('A coating line records thickness, oven temperature and line speed for 30 runs (%s). The two predictors are almost uncorrelated (r = %.2f, so the variance inflation factor is %.2f), which is the opposite of the first case.' % (SIM, r, vif),
            'Both stay in the model: temperature has coefficient %.3f (%s) and speed %.3f (%s). Dropping either one costs fit, as the table shows. Predicted R-squared comes from leaving each run out in turn, refitting, and asking how well the model predicts the run it has not seen.' % (both[0][1], _pv(both[3][1]), both[0][2], _pv(both[3][2])))
        + tbl('Three candidate models for thickness', ['Model', 'R-squared', 'Adjusted R-squared', 'Predicted R-squared'], rows)
        + h('A decision rule for the model')
        + rule('<b>Check overlap first.</b> A variance inflation factor near 1 means the coefficients can be read one at a time; above about 5, find the pair that moves together before reading any p-value.',
             '<b>Keep a predictor for a reason you can state.</b> Its coefficient should have a sign and size that the process physics can explain, not only a small p-value.',
             '<b>Compare models on adjusted and predicted R-squared.</b> A predicted R-squared far below R-squared means the model is fitting noise: %s against %s for temperature alone, but %s against %s for the full model, which holds up.' % (f3(only1[6]), f3(only1[4]), f3(both[6]), f3(both[4]))))
DEPTH['multiple-regression-and-collinearity'] = _mr

# 2. Gauge R&R: percent study variation against percent of tolerance
def _gage():
    sg = math.sqrt(0.2354); sp = math.sqrt(4.2677); tot = math.sqrt(sg ** 2 + sp ** 2)
    sv = 100 * sg / tot
    def pt(tol): return 100 * 6 * sg / tol
    tols = (60.0, 20.0, 8.0); pts = [pt(t) for t in tols]
    ndc = 1.41 * sp / sg
    assert pts[0] < 10 < pts[1] < 30 < pts[2] and abs(sv - 22.9) < 0.1
    rows = [(f1(t), f1(v), 'Good' if v < 10 else ('Marginal' if v < 30 else 'Not acceptable')) for t, v in zip(tols, pts)]
    return (h('A second case: the same gauge, three specifications')
        + p('The gauge in the case above has a measurement standard deviation of %.2f and the parts have a spread of %.2f, so it uses %.1f percent of the study variation whatever the specification. The percent of tolerance depends on how wide the specification is: six measurement standard deviations (%.2f) set against the tolerance width.' % (sg, sp, sv, 6 * sg),
            'Take the same gauge to three products (%s). A wide tolerance of %.0f units gives %.1f percent of tolerance, a gauge that is good for sorting parts. A tolerance of %.0f gives %.1f percent, marginal. At %.0f units it uses %.1f percent and is not acceptable for accepting or rejecting parts, even though the study variation is unchanged.' % (SIM, tols[0], pts[0], tols[1], pts[1], tols[2], pts[2]))
        + tbl('One gauge against three tolerance widths', ['Tolerance width', 'Percent of tolerance', 'Reading'], rows)
        + h('A decision rule for the gauge')
        + rule('<b>Study variation answers one question:</b> can this gauge see differences between parts well enough to improve the process? The number of distinct categories, here %d, answers the same question in a different form.' % int(ndc),
             '<b>Percent of tolerance answers another:</b> can this gauge accept and reject parts against a specification? Check it whenever the gauge decides conformance.',
             '<b>Report both, and the tolerance used.</b> A gauge that passes one test and fails the other is not broken; it is suited to one job and not the other.'))
DEPTH['gage-rr-and-capability-with-intervals'] = _gage

# 3. Pipeline: how work in process sets the time in the system
def _pipe():
    thr = 0.75; wip = (12, 9, 6, 4); tgt = 8.0; cap = thr * tgt
    times = [w / thr for w in wip]; assert abs(cap - 6.0) < 1e-9
    rows = [(str(w), f1(t)) for w, t in zip(wip, times)]
    return (h('A second case: a work-in-process cap')
        + p('A deployment office completes %.2f projects a month (%s). With %d projects active, Little\u2019s law gives %.0f months in the system for each one, because the time in the system is the work in process divided by the completion rate.' % (thr, SIM, wip[0], times[0]),
            'Nobody works faster in the table below. Only the number of projects started at once changes, and the time each one takes to finish falls with it. The office wants projects done inside %.0f months, so the cap is %.2f completions a month times %.0f months, or %d active projects.' % (tgt, thr, tgt, int(cap)))
        + tbl('Time in the system at a fixed completion rate of %.2f a month' % thr, ['Active projects', 'Months from start to finish'], rows)
        + h('A decision rule for the pipeline')
        + rule('<b>Set the cap from the target, not from the demand:</b> cap = completion rate \u00d7 months allowed. Here that is %d active projects.' % int(cap),
             '<b>Start a new project only when one finishes or is retired.</b> The queue of ideas waits; the active stage does not grow.',
             '<b>Watch the completion rate.</b> If it falls, the same cap now means longer projects, so lower the cap rather than let the time drift up.'))
DEPTH['build-and-manage-the-pipeline'] = _pipe

# 4. Fractional factorial: a half fraction of five factors, with its alias structure verified by computing it
def _frac():
    runs = list(itertools.product((-1, 1), repeat=4)); A = np.array([r[0] for r in runs]); B = np.array([r[1] for r in runs]); C = np.array([r[2] for r in runs]); D = np.array([r[3] for r in runs]); E5 = A * B * C * D
    cols = {'A': A, 'B': B, 'C': C, 'D': D, 'E': E5}
    ok = True
    for k in cols: ok = ok and bool(np.all(cols[k] == {'A': B * C * D * E5, 'B': A * C * D * E5, 'C': A * B * D * E5, 'D': A * B * C * E5, 'E': A * B * C * D}[k]))
    ok = ok and bool(np.all(A * B == C * D * E5)) and bool(np.all(A * B * C * D * E5 == 1))
    assert ok and len(runs) == 16
    rows = [('Full factorial, 5 factors', '32', 'None', 'Everything separate'), ('Half fraction, E = ABCD', '16', 'V', 'Main effects with four-factor terms; two-factor with three-factor terms'), ('Quarter fraction, 5 factors', '8', 'III', 'Main effects with two-factor terms')]
    return (h('A second case: five factors in sixteen runs')
        + p('A team wants to test five factors on a filling line (%s). A full factorial is 32 runs. A half fraction sets the fifth factor equal to the product of the other four (E = ABCD), so the defining relation is I = ABCDE and the design is resolution V. This was checked by building the 16 runs and confirming that each main-effect column equals the product of the other four columns, and that AB equals CDE.' % SIM,
            'Resolution V is the usual choice when two-factor interactions might matter. Each main effect is aliased only with a four-factor interaction, and each two-factor interaction only with a three-factor interaction, and those are rarely large. A quarter fraction in 8 runs is resolution III: it would mix main effects with two-factor interactions, which is a poor trade here.')
        + tbl('Three ways to study five factors', ['Design', 'Runs', 'Resolution', 'What is aliased'], rows)
        + h('A decision rule for choosing a fraction')
        + rule('<b>Choose resolution IV or higher</b> when you cannot rule out two-factor interactions; resolution III only for screening many factors when you expect most to do nothing.',
             '<b>Write the alias structure before the runs,</b> and read every effect as its alias chain, not as a single term.',
             '<b>Plan the fold-over.</b> If a large effect has a suspicious alias, a second block with the signs reversed separates them for the cost of another fraction.'))
DEPTH['fractional-factorial-and-aliasing'] = _frac

# 5. Nonlinear fits: straight line against an exponential decay
def _nl():
    from scipy.optimize import curve_fit
    rng = np.random.default_rng(23); t = np.arange(0, 21, 1.5); y = 8.0 * np.exp(-0.18 * t) + 1.5 + rng.normal(0, 0.12, len(t))
    f = lambda t, a, b, c: a * np.exp(-b * t) + c
    (a, b, c), cov = curve_fit(f, t, y, p0=(6, 0.1, 1)); sse_nl = float(((y - f(t, a, b, c)) ** 2).sum())
    sl, ic = np.polyfit(t, y, 1); sse_ln = float(((y - (sl * t + ic)) ** 2).sum())
    n = len(t); aic = lambda s, k: n * math.log(s / n) + 2 * k
    assert sse_nl < sse_ln / 5 and aic(sse_nl, 3) < aic(sse_ln, 2) - 10
    rows = [('Straight line', '2', f2(sse_ln), f1(aic(sse_ln, 2))), ('Exponential decay to a floor', '3', f3(sse_nl), f1(aic(sse_nl, 3)))]
    return (h('A second case: a curve that levels off')
        + p('A mould cools after each shot and a technician logs the surface temperature above the cooling-water temperature (%s). The readings fall quickly and then level off at about %.1f degrees. A straight line fits the middle and misses both ends.' % (SIM, c),
            'The model temperature = a \u00d7 exp(\u2212b \u00d7 time) + c gives a = %.2f, b = %.3f per minute and c = %.2f, with a residual sum of squares of %.3f against %.2f for the line. The half-life of the cooling is ln 2 divided by b, or %.1f minutes, which is the number the production planner can use.' % (a, b, c, sse_nl, sse_ln, math.log(2) / b))
        + tbl('Two models for the same %d readings' % n, ['Model', 'Parameters', 'Residual sum of squares', 'AIC'], rows)
        + h('A decision rule for a curved relationship')
        + rule('<b>Look at the residuals of the straight line first.</b> A pattern of runs above and below the line is the signal that it is the wrong shape.',
             '<b>Prefer a model whose parameters mean something</b> (a rate, a floor, a half-life) over a polynomial that only follows the points.',
             '<b>Compare with AIC, not R-squared alone.</b> The lower AIC (%s against %s here) pays for the extra parameter. Check the start values and that the fit converged.' % (f1(aic(sse_nl, 3)), f1(aic(sse_ln, 2)))))
DEPTH['nonlinear-fits-and-general-linear-models'] = _nl

# 6. Revenue growth and margin: how much volume can a price rise lose
def _rev():
    P, c, d = 100.0, 70.0, 0.05; m = P - c; newm = P * (1 + d) - c; v = 1 - m / newm
    rows = []
    for vol in (0.0, 0.05, 0.10, v, 0.20):
        gp = newm * (1 - vol); rev = P * (1 + d) * (1 - vol); rows.append(('%.1f%%' % (100 * vol), f1(rev), f1(gp), f1(100 * gp / rev)))
    assert abs(newm * (1 - v) - m) < 1e-9 and 0.14 < v < 0.145
    return (h('A second case: a price rise against lost volume')
        + p('A product sells at a price of $100 with a unit cost of $70 and 100 units a month, so gross profit is $%.0f a unit and $%.0f a month (%s). The commercial team proposes a 5 percent price rise and fears losing customers.' % (m, 100 * m, SIM),
            'After the rise the profit per unit is $%.0f. Gross profit stays level only if volume falls by %.1f percent: 1 minus %.0f over %.0f. Any loss smaller than that makes the company better off, even though revenue per unit rises and total revenue may fall. The table shows revenue and gross profit per 100 original units.' % (newm, 100 * v, m, newm))
        + tbl('Price up 5 percent: revenue and gross profit by volume lost', ['Volume lost', 'Revenue', 'Gross profit', 'Gross margin (%)'], rows)
        + h('A decision rule for growth and margin')
        + rule('<b>Compute the break-even volume loss</b> before debating a price move: 1 minus the old unit margin over the new unit margin.',
             '<b>Do not read revenue alone.</b> Here revenue falls when volume loss passes %.1f percent, a long way before profit does.' % (100 * (1 - 1 / 1.05)),
             '<b>Put the improvement project\u2019s hours against their next best use,</b> which is the opportunity cost, and compare projects on gross profit per belt-hour.'))
DEPTH['revenue-growth-margin-market-share-and-opportunity-cost'] = _rev

# 7. Belt-hour supply and demand: levelling the load instead of hiring for the peak
def _sd():
    cap = 400
    projA = {1: 160, 2: 160, 3: 160, 4: 60}; projB = {1: 120, 2: 160, 3: 120}; projC = {1: 120, 2: 160, 3: 160, 4: 100}
    def demand(start_c):
        d = {m: 0 for m in range(1, 9)}
        for proj, st in ((projA, 1), (projB, 1), (projC, start_c)):
            for k, v in proj.items(): d[st + k - 1] += v
        return d
    d1 = demand(1); d2 = demand(4)
    over1 = sum(max(0, v - cap) for v in d1.values()); over2 = sum(max(0, v - cap) for v in d2.values())
    pk1 = max(d1.values()); pk2 = max(d2.values()); assert over1 > 0 and over2 == 0 and pk1 > cap >= pk2
    rows = [('Month %d' % m, str(d1[m]), str(d2[m])) for m in range(1, 9)]
    return (h('A second case: level the load before hiring')
        + p('A deployment office has %d belt-hours a month (%s). Three projects are planned. Starting all three in month 1 puts demand at %d hours in the peak month, %d hours over capacity, and %d hours over in total. The office could hire for the peak, but demand is back under capacity three months later.' % (cap, SIM, pk1, pk1 - cap, over1),
            'Moving the start of project C three months, to month 4, leaves the other two untouched. Demand never exceeds %d hours, so the overload falls to %d. The total work is the same; it is spread differently.' % (pk2, over2))
        + tbl('Monthly demand in belt-hours against a capacity of %d' % cap, ['Month', 'All start in month 1', 'Project C starts in month 4'], rows)
        + h('A decision rule for belt hours')
        + rule('<b>Move the start, not the people.</b> Delay the project with the most schedule slack until the load allows it.',
             '<b>Hire only for demand that stays above capacity</b> in the months after the peak, not for the peak itself.',
             '<b>Keep a reserve</b> (about 10 to 15 percent is a working figure, not a standard) for rework and for the projects that overrun, so levelling is done to a target below full capacity.'))
DEPTH['supply-and-demand-for-belt-hours'] = _sd

# 8. Tolerance stacks: worst case, root sum of squares, simulation
def _tol():
    parts = [('Housing', 10.00, 0.10), ('Spacer', 20.00, 0.15), ('Seal', 8.00, 0.05)]; nom = sum(x[1] for x in parts)
    wc = sum(x[2] for x in parts); rss = math.sqrt(sum(x[2] ** 2 for x in parts)); spec = 0.25
    rng = np.random.default_rng(5); sd = [x[2] / 3 for x in parts]; N = 400000
    tot = sum(rng.normal(0, s, N) for s in sd); frac = float((np.abs(tot) > spec).mean()); ppm_t = 2 * ss.norm.sf(spec / math.sqrt(sum(s * s for s in sd))) * 1e6
    assert wc > spec > rss and abs(frac * 1e6 - ppm_t) < 40
    rows = [('Worst case', '\u00b1%.3f' % wc, 'Fails the \u00b1%.2f requirement' % spec), ('Root sum of squares', '\u00b1%.3f' % rss, 'Meets it'), ('Simulation, 400,000 assemblies', '%.0f ppm outside \u00b1%.2f' % (frac * 1e6, spec), 'Meets it if each part is centred and its tolerance is three standard deviations')]
    return (h('A second case: a three-part stack')
        + p('A seal housing is built from three parts whose dimensions add: a housing of 10.00 \u00b1 0.10, a spacer of 20.00 \u00b1 0.15 and a seal of 8.00 \u00b1 0.05, giving a nominal gap of %.2f (%s). The assembly requirement is \u00b1%.2f.' % (nom, SIM, spec),
            'Worst case adds the tolerances: \u00b1%.2f, which is outside the requirement, so the stack fails on paper. Root sum of squares gives \u00b1%.3f, inside it. A simulation that treats each tolerance as three standard deviations of a centred normal distribution puts about %.0f assemblies per million outside \u00b1%.2f.' % (wc, rss, frac * 1e6, spec))
        + tbl('Three answers to the same stack', ['Method', 'Result', 'Reading'], rows)
        + h('A decision rule for tolerances')
        + rule('<b>Use worst case when the assembly is safety critical</b> or the parts come from one setup, because the extremes can then occur together.',
             '<b>Use root sum of squares or simulation only when the parts are independent</b> and each process is centred with a capability index of about 1.33 or better.',
             '<b>Spend tolerance where it is cheap:</b> in this stack the spacer contributes %.0f percent of the variance, so tightening it does the most.' % (100 * 0.15 ** 2 / sum(x[2] ** 2 for x in parts))))
DEPTH['design-for-six-sigma-qfd-and-tolerances'] = _tol

# 9. Nested design: where does the variation sit, and where should sampling go
def _nest():
    rng = np.random.default_rng(17); S, B, R = 3, 4, 3
    sup = rng.normal(0, 0.5, S); data = np.zeros((S, B, R))
    for i in range(S):
        bat = rng.normal(0, 1.2, B)
        for j in range(B): data[i, j] = 50 + sup[i] + bat[j] + rng.normal(0, 0.6, R)
    gm = data.mean(); sm = data.mean(axis=(1, 2)); bm = data.mean(axis=2)
    ssS = B * R * ((sm - gm) ** 2).sum(); ssB = R * ((bm - sm[:, None]) ** 2).sum(); ssE = ((data - bm[:, :, None]) ** 2).sum()
    msS = ssS / (S - 1); msB = ssB / (S * (B - 1)); msE = ssE / (S * B * (R - 1))
    vE = msE; vB = max(0.0, (msB - msE) / R); vS = max(0.0, (msS - msB) / (B * R)); tot = vE + vB + vS
    assert vB > vS and vB > vE
    rows = [('Supplier', f3(vS), f1(100 * vS / tot)), ('Batch within supplier', f3(vB), f1(100 * vB / tot)), ('Reading within batch', f3(vE), f1(100 * vE / tot))]
    return (h('A second case: three suppliers, four batches each')
        + p('A resin is bought from %d suppliers, %d batches from each, and each batch is measured %d times (%s). The design is nested because batch 1 from one supplier has nothing to do with batch 1 from another.' % (S, B, R, SIM),
            'The mean squares give the variance components: reading error is %s, batch within supplier %s and supplier %s (a negative estimate would be set to zero). Batches differ more than suppliers do, which would be missed if the batches were pooled and compared by supplier alone.' % (f3(vE), f3(vB), f3(vS)))
        + tbl('Variance components, nested design', ['Source', 'Variance', 'Share of total (%)'], rows)
        + h('A decision rule for sampling')
        + rule('<b>Put the sampling where the variance is.</b> Here more batches from each supplier tell you more than more readings from each batch.',
             '<b>Do not compare suppliers by their means</b> unless the batch-to-batch variance is small next to the supplier effect, because the batches are the real replicates.',
             '<b>Treat a negative variance estimate as zero</b> and say so; it usually means the effect is small and the study could not show it.'))
DEPTH['components-of-variation-and-nested-designs'] = _nest

# 10. Net promoter score and its margin of error
def _nps():
    n = 200; pro, pas, det = 90, 70, 40; pp, pd = pro / n, det / n; nps = 100 * (pp - pd); se = 100 * math.sqrt((pp + pd - (pp - pd) ** 2) / n); lo, hi = nps - 1.96 * se, nps + 1.96 * se
    n2 = 800; se2 = 100 * math.sqrt((pp + pd - (pp - pd) ** 2) / n2)
    assert abs(nps - 25) < 1e-9 and 10 < 1.96 * se < 11
    rows = [('Promoters (score 9 or 10)', str(pro), f1(100 * pp)), ('Passives (7 or 8)', str(pas), f1(100 * pas / n)), ('Detractors (0 to 6)', str(det), f1(100 * pd)), ('Net promoter score', '', f1(nps))]
    return (h('A second case: is a score of 25 better than last quarter\u2019s 20?')
        + p('A survey of %d customers gives the split below (%s). The net promoter score is promoters minus detractors, in percentage points: %.0f.' % (n, SIM, nps),
            'The standard error of the score is the square root of (promoters plus detractors minus the square of their difference) over n, or %.1f points. The 95 percent interval is %.1f to %.1f. A last-quarter score of 20 lies well inside it, so the five-point rise is not evidence of change. With %d responses the interval would narrow to \u00b1%.1f points.' % (se, lo, hi, n2, 1.96 * se2))
        + tbl('Survey of %d customers' % n, ['Group', 'Customers', 'Percent'], rows)
        + h('A decision rule for scorecards')
        + rule('<b>Put an interval beside every survey measure on a scorecard</b> and act only on movement that clears it.',
             '<b>Pair a loyalty score with a behaviour</b> such as repeat orders or complaints, because a score is an opinion and the behaviour is the money.',
             '<b>Size the survey for the decision:</b> to see a five-point change you need far more than %d responses.' % n))
DEPTH['scorecards-kpis-and-customer-loyalty'] = _nps

# 11. Force field with weights
def _ff():
    drv = [('Customer complaints', 5, 4), ('Scrap cost', 4, 5), ('Audit finding', 3, 3)]; res = [('Fear of blame', 5, 5), ('Shift handover habits', 3, 4), ('Training time', 2, 3)]
    sd = sum(a * b for _, a, b in drv); sr = sum(a * b for _, a, b in res); ratio = sd / sr
    big = max(res, key=lambda r: r[1] * r[2]); assert big[0] == 'Fear of blame' and sd > sr
    rows = [('Driving: ' + n, str(a), str(b), str(a * b)) for n, a, b in drv] + [('Restraining: ' + n, str(a), str(b), str(a * b)) for n, a, b in res]
    return (h('A second case: scoring the forces')
        + p('A site considers moving to a single standard work sheet (%s). The team lists three forces for the change and three against, and scores each from 1 to 5 for strength and for how likely it is to persist. The product is the weight. Driving forces total %d and restraining forces %d, a ratio of %.2f.' % (SIM, sd, sr, ratio),
            'The total favours the change, but the largest single weight is a restraining force, fear of blame (%d). A plan that adds more drivers, such as another audit finding, raises the pressure and the resistance together. A plan that removes the fear of blame moves the ratio more than any extra driver can.' % (big[1] * big[2]))
        + tbl('Force field scores', ['Force', 'Strength (1 to 5)', 'Persistence (1 to 5)', 'Weight'], rows)
        + h('A decision rule for force field analysis')
        + rule('<b>Work on the biggest restraining force first.</b> Pushing harder on a driver raises resistance as well.',
             '<b>Score the forces in a group and write the reasons,</b> or the numbers just record who spoke last.',
             '<b>Rescore after the change plan.</b> If the ratio does not move, the plan has not touched the real restraint.'))
DEPTH['qualitative-analysis-affinity-and-force-field'] = _ff

# 12. Overlap between projects, by shared process steps
def _ov():
    P = {'P-1 Reduce slitter scrap': {'slitting', 'knife set-up', 'coil handling', 'inspection'}, 'P-2 Faster changeover': {'slitting', 'knife set-up', 'tooling store'}, 'P-3 Cut label errors': {'labelling', 'inspection', 'shipping'}}
    names = list(P); pairs = []
    for a, b in itertools.combinations(names, 2):
        inter = P[a] & P[b]; uni = P[a] | P[b]; pairs.append((a, b, len(inter), len(uni), len(inter) / len(uni), sorted(inter)))
    best = max(pairs, key=lambda x: x[4]); assert best[0].startswith('P-1') and best[1].startswith('P-2') and abs(best[4] - 2 / 5) < 1e-9
    rows = [('%s and %s' % (a[:3], b[:3]), ', '.join(i) or 'none', '%d of %d' % (k, u), '%.0f%%' % (100 * r)) for a, b, k, u, r, i in pairs]
    return (h('A second case: three projects, one slitter')
        + p('Three projects are proposed in the same plant (%s). Each is described by the process steps it touches. Overlap is the number of shared steps divided by the number of steps in either project, which is the measure used to compare sets.' % SIM,
            'The scrap and changeover projects share the slitting and knife set-up steps, %d of %d, or %.0f percent. They would change the same knife set-up routine in different ways and measure the same coils. The label project shares only inspection with the scrap project and nothing with the changeover project.' % (best[2], best[3], 100 * best[4]))
        + tbl('Shared process steps by pair of projects', ['Pair', 'Steps in common', 'Shared of total', 'Overlap'], rows)
        + h('A decision rule for overlap')
        + rule('<b>Review any pair above about 30 to 40 percent overlap together</b> (a working threshold, not a standard). Combine them under one lead, or sequence them so the second starts from the first\u2019s result.',
             '<b>Check shared resources as well as shared steps.</b> Two projects can need the same engineer and the same machine time without touching a common step.',
             '<b>Log the overlap at the gate,</b> so that a project that is approved is approved knowing what else is changing the same process.'))
DEPTH['overlap-and-prioritization'] = _ov
