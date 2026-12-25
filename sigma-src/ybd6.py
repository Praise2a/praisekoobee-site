"""Black Belt deep lessons, batch B6 (Part VII, Improve). Original wording, invented Prairie Works data; numbers computed here."""
import math, itertools
import black_course
from ybc import *

# ===== VII.A factorial effects: 2^3 with 2 replicates (seal strength)
RUNS = list(itertools.product([-1, 1], repeat=3))  # A temp, B dwell, C pressure; last factor fastest -> reorder standard order
RUNS = [(a, b, c) for c in (-1, 1) for b in (-1, 1) for a in (-1, 1)]
FACT = {'A': 'Seal temperature (170 / 190 C)', 'B': 'Dwell time (0.8 / 1.4 s)', 'C': 'Pressure (3.0 / 4.5 bar)'}
RESP = [(41.2, 42.8), (55.1, 54.0), (44.6, 46.1), (70.2, 68.9), (42.0, 40.7), (53.2, 54.8), (47.5, 46.0), (72.1, 73.4)]
MEAN = [sum(r) / 2 for r in RESP]
def eff(sign): return sum(m for m, s in zip(MEAN, sign) if s > 0) / 4 - sum(m for m, s in zip(MEAN, sign) if s < 0) / 4
cols = {'A': [r[0] for r in RUNS], 'B': [r[1] for r in RUNS], 'C': [r[2] for r in RUNS]}
cols['AB'] = [a * b for a, b, c in RUNS]; cols['AC'] = [a * c for a, b, c in RUNS]; cols['BC'] = [b * c for a, b, c in RUNS]; cols['ABC'] = [a * b * c for a, b, c in RUNS]
EFFS = {k: eff(v) for k, v in cols.items()}
SSE = sum(sum((y - m) ** 2 for y in r) for r, m in zip(RESP, MEAN)); DFE = 8; MSE = SSE / DFE; SEE = math.sqrt(4 * MSE / 16)
TC = ss.t.ppf(0.975, DFE); HW = TC * SEE
SSEF = {k: 16 * (v / 2) ** 2 for k, v in EFFS.items()}; PV = {k: float(ss.f.sf(SSEF[k] / MSE, 1, DFE)) for k in EFFS}
GM = sum(MEAN) / 8; COEF = {k: v / 2 for k, v in EFFS.items()}
def pred(a, b, c): return GM + COEF['A'] * a + COEF['B'] * b + COEF['AB'] * a * b
BEST = pred(1, 1, 1); LOWCELL = pred(-1, -1, -1)
CTR = [56.1, 57.4, 55.2, 58.0]; CURV = float(sum(CTR) / 4 - GM); SECT = math.sqrt(MSE) * math.sqrt(1 / 4 + 1 / 16)
assert PV['A'] < 0.001 and PV['AB'] < 0.05 and PV['C'] > 0.05
F_EF = bars_svg('Absolute effect on seal strength', ['Temp A', 'Dwell B', 'A x B', 'Pressure C', 'B x C', 'A x C', 'A x B x C'], [round(abs(EFFS[k]), 2) for k in ('A', 'B', 'AB', 'C', 'BC', 'AC', 'ABC')], 'Absolute effects in newtons: temperature %.1f, dwell %.1f, temperature by dwell %.1f; pressure and the other terms are below the %.1f-newton margin of error.' % (abs(EFFS['A']), abs(EFFS['B']), abs(EFFS['AB']), HW), 'Newtons')
L7A = (h('A case from the seal line: three settings, eight conditions, two seals each') + p('Seal strength in newtons for every combination of three settings, each run twice in random order (%s). Standard order: A fastest, then B, then C.' % SIM)
    + tbl('Design and results', ['Run', 'A temp', 'B dwell', 'C pressure', 'Seal 1', 'Seal 2', 'Mean'], [(i + 1, a, b, c, RESP[i][0], RESP[i][1], '%.2f' % MEAN[i]) for i, (a, b, c) in enumerate(RUNS)])
    + p('An <b>effect</b> is the mean at the high level minus the mean at the low level. Replicates give a pure-error estimate: error mean square %.3f on %d df; standard error of an effect %.3f; with t = %.2f the margin is <b>&plusmn;%.2f N</b>. Any effect larger than the margin is real at 5 percent.' % (MSE, DFE, SEE, TC, HW))
    + tbl('Effects', ['Term', 'Effect', 'Larger than margin?', 'p-value'], [(k, '%+.2f' % EFFS[k], 'Yes' if abs(EFFS[k]) > HW else 'No', '< 0.001' if PV[k] < 0.001 else '%.3f' % PV[k]) for k in ('A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC')]) + F_EF
    + p('Temperature adds %.1f N when it goes up, dwell adds %.1f N, and the A &times; B interaction is %+.1f N: the benefit of more dwell is larger at the high temperature. Pressure does nothing detectable, so set it by cost and wear, not by strength. The model is strength = %.2f + %.2f A + %.2f B + %.2f AB (coded &plusmn;1). At high temperature and high dwell it predicts <b>%.1f N</b>, against %.1f N in the low corner.' % (EFFS['A'], EFFS['B'], EFFS['AB'], GM, COEF['A'], COEF['B'], COEF['AB'], BEST, LOWCELL))
    + p('<b>Curvature check.</b> Four centre-point runs average %.1f N against a factorial mean of %.1f: a difference of %.1f N against a margin of &plusmn;%.1f. %s' % (sum(CTR) / 4, GM, CURV, TC * SECT, 'The centre sits within noise of the corners, so the straight-line model is adequate.' if abs(CURV) < TC * SECT else 'Curvature is present: add axial points (a response surface design) before trusting the corner prediction.'))
    + p('Randomise run order, replicate rather than repeat, and use blocks if the eight conditions cannot be run in one shift. Confirm the best setting with a few runs before changing the standard.')
    + PRAC('Report the effects with their margin of error in the ' + GFW + ' improve gate pack; a bar longer than the margin earns a setting change, a short one does not.'))
GUIDED_7A = guided(('Step 1. List factors, levels and the response; check the measurement first.|', ['Run the gage study before the design.']), ('Step 2. Randomise the run order and replicate.|', ['Replicates give the error estimate.']), ('Step 3. Compute effects and the margin of error.|', ['Effect = mean high minus mean low.']), ('Step 4. Build the model, predict, and confirm with runs.|', ['A prediction is not a result until confirmed.']))
INDEP_7A = indep('A bakery runs a 2^2 design (oven temp, proof time) twice. Means: (-,-) 60, (+,-) 70, (-,+) 66, (+,+) 90. Find the main and interaction effects.', '<p>A = (70 + 90 &minus; 60 &minus; 66)/2 = <b>17</b>. B = (66 + 90 &minus; 60 &minus; 70)/2 = <b>13</b>. AB = (60 + 90 &minus; 70 &minus; 66)/2 = <b>7</b>. Both factors help and they reinforce each other.</p>')
LESSON_7A = up('factorial-effects', L7A, guided=GUIDED_7A, independent=INDEP_7A, downloads=DL('improve', 'the 16 seals, effects, the margin of error and the prediction model.'))

# ===== VII.A fractional factorial 2^(4-1)
FR = [(a, b, c, a * b * c) for c in (-1, 1) for b in (-1, 1) for a in (-1, 1)]
FY = [48.2, 60.5, 52.3, 71.8, 49.0, 58.9, 54.1, 75.0]
def eff8(s): return sum(y for y, g in zip(FY, s) if g > 0) / 4 - sum(y for y, g in zip(FY, s) if g < 0) / 4
FC = {'A': [r[0] for r in FR], 'B': [r[1] for r in FR], 'C': [r[2] for r in FR], 'D': [r[3] for r in FR]}
FE = {k: eff8(v) for k, v in FC.items()}; FAB = eff8([a * b for a, b, c, d in FR]); FCD = eff8([c * d for a, b, c, d in FR])
assert all(a * b * c * d == 1 for a, b, c, d in FR)
HALF = sorted(((abs(v), k) for k, v in {**FE, 'AB+CD': FAB, 'AC+BD': eff8([a * c for a, b, c, d in FR]), 'AD+BC': eff8([a * d for a, b, c, d in FR])}.items()), reverse=True)
F_FR = bars_svg('Absolute effects, half fraction', [k for _, k in HALF], [round(v, 2) for v, _ in HALF], 'Absolute effects from eight runs on four factors: %s.' % ', '.join('%s %.1f' % (k, v) for v, k in HALF[:4]), 'Effect')
L7B = (h('A case from the screening run: four factors in eight runs') + p('A full 2<sup>4</sup> needs 16 runs. A <b>half fraction</b> 2<sup>4&minus;1</sup> needs 8 by setting D = ABC (generator). The <b>defining relation</b> is I = ABCD, so the design has resolution IV (%s).' % SIM)
    + tbl('Half-fraction design', ['Run', 'A', 'B', 'C', 'D = ABC', 'Response'], [(i + 1, a, b, c, d, FY[i]) for i, (a, b, c, d) in enumerate(FR)])
    + tbl('Alias structure (resolution IV)', ['Term', 'Aliased with', 'Meaning'], [('A', 'BCD', 'Main effects are clear of two-factor interactions'), ('B', 'ACD', ''), ('C', 'ABD', ''), ('D', 'ABC', ''), ('AB', 'CD', 'Two-factor interactions are confounded in pairs'), ('AC', 'BD', ''), ('AD', 'BC', '')])
    + F_FR + p('Main effects: A %+.1f, B %+.1f, C %+.1f, D %+.1f. The interaction pair AB + CD is %+.1f; you cannot tell from this design whether it is AB, CD, or both. <b>Resolution</b> says what is confounded with what: III = main effects with two-factor interactions; IV = main effects clear, two-factor interactions together; V = both clear.' % (FE['A'], FE['B'], FE['C'], FE['D'], FAB))
    + p('If the AB + CD pair matters, <b>fold over</b> (repeat with the signs reversed) to separate them, or add runs to make a full 2<sup>4</sup>. Because eight effects use all eight runs there is no error estimate: judge by a normal plot or Pareto of effects, with the small ones forming a line near zero. Use screening to find the few vital factors, then run a replicated full design on them.' )
    + PRAC('Use a screening design to cut a long list of suspects from the ' + DIFT + ' before spending line time on a full factorial.'))
GUIDED_7B = guided(('Step 1. Choose the fraction and the generator.|', ['Highest resolution you can afford.']), ('Step 2. Write the alias structure before running.|', ['Know what is confounded.']), ('Step 3. Compute effects and plot them.|', ['Small effects form a line.']), ('Step 4. Fold over or follow up on the survivors.|', ['Separate aliased pairs that matter.']))
INDEP_7B = indep('A 2^(5-1) design with generator E = ABCD. Give the defining relation, number of runs and the resolution.', '<p>Defining relation I = ABCDE; <b>16 runs</b>; resolution <b>V</b> (the shortest word has five letters). Main effects are aliased with four-factor interactions and two-factor interactions with three-factor interactions, so both can be estimated if higher interactions are small.</p>')
LESSON_7B = up('fractional-factorials', L7B, guided=GUIDED_7B, independent=INDEP_7B, downloads=DL('improve', 'the half fraction with the effects and alias table.'))

# ===== VII.B lean flow and OEE
AVAIL = 480 - 30 - 20; DEM = 390; TAKT = AVAIL * 60 / DEM
CT = 71.0; NSTAT = [('Cut', 52), ('Form', 68), ('Weld', 71), ('Inspect', 44), ('Pack', 49)]
LB = sum(t for _, t in NSTAT) / (len(NSTAT) * max(t for _, t in NSTAT)) * 100
DEMAND = 60; LEAD = 2.5; SAFE = 0.15; CONT = 12; KAN = math.ceil(DEMAND * LEAD * (1 + SAFE) / CONT)
CH_BEFORE = 46; INT = 31; EXT = 15; CH_AFTER = 46 - 9 - 8
PLAN = 480; DOWN = 62; IDEAL = 0.9; TOT = 310; GOOD = 296; OP = PLAN - DOWN
AVA = OP / PLAN; PERF = IDEAL * TOT / OP; QUA = GOOD / TOT; OEE_ = AVA * PERF * QUA
OEE_BY = [('Availability', AVA), ('Performance', PERF), ('Quality', QUA), ('OEE', OEE_)]
assert 0.5 < OEE_ < 0.95 and TAKT < 71
F_OE = bars_svg('OEE and its parts, percent', [n for n, _ in OEE_BY], [round(100 * v, 1) for _, v in OEE_BY], 'Availability %.1f, performance %.1f, quality %.1f and OEE %.1f percent for one shift.' % tuple(100 * v for _, v in OEE_BY), 'Percent')
L7C = (h('A case from the weld cell: takt, stock and changeover in one shift') + p('Available time is %d minutes (480 less 30 for breaks and 20 for meetings). Customer demand is %d units per shift (%s).' % (AVAIL, DEM, SIM))
    + p('<b>Takt time</b> = available time / demand = %d &times; 60 / %d = <b>%.0f seconds</b>. The slowest station, weld, takes %d seconds, which is %.1f seconds slower than the rate the customer needs, and Form (68 s) is also over. Line balance = %.0f percent (sum of times / (stations &times; slowest)).' % (AVAIL, DEM, TAKT, 71, 71 - TAKT, LB))
    + tbl('Station times', ['Station', 'Seconds', 'Against takt'], [(n, t, 'Over by %.0f s' % (t - TAKT) if t > TAKT else 'Within') for n, t in NSTAT])
    + p('<b>Kanban sizing:</b> containers = demand &times; lead time &times; (1 + safety) / container size = %d &times; %.1f &times; %.2f / %d = <b>%d</b>. <b>Changeover (SMED):</b> a %d-minute changeover has %d minutes of internal work (machine stopped) and %d minutes of external work. Moving 9 minutes of external-ready tasks out and cutting 8 from the internal steps takes it to <b>%d minutes</b>.' % (DEMAND, LEAD, 1 + SAFE, CONT, KAN, CH_BEFORE, INT, EXT, CH_AFTER))
    + F_OE + p('<b>OEE</b> for the shift: planned %d min, downtime %d, so availability = %d / %d = %.1f%%. Ideal rate %.1f units per minute; %d units produced in %d running minutes: performance = %.1f%%. Quality = %d / %d = %.1f%%. OEE = %.1f &times; %.1f &times; %.1f = <b>%.1f%%</b>. The formulas match the %s.' % (PLAN, DOWN, OP, PLAN, 100 * AVA, IDEAL, TOT, OP, 100 * PERF, GOOD, TOT, 100 * QUA, 100 * AVA, 100 * PERF, 100 * QUA, 100 * OEE_, OEE))
    + PRAC('Link takt, changeover and OEE in one view in the ' + PROFIT + ' case: a minute saved at the bottleneck is worth more than a minute saved anywhere else.'))
GUIDED_7C = guided(('Step 1. Compute takt from demand and available time.|', ['Remove breaks and meetings.']), ('Step 2. Compare each station with takt.|', ['The slowest is the line rate.']), ('Step 3. Size the stock or kanban.|', ['Demand, lead time, safety, container size.']), ('Step 4. Split changeover into internal and external work.|', ['Move work outside the stop.']))
INDEP_7C = indep('A clinic is open 400 minutes with 8 minutes of breaks, serving 40 patients. Find takt and compare it with a 9.5-minute visit.', '<p>Takt = (400 &minus; 8) / 40 = <b>9.8 min</b>. A 9.5-minute visit keeps pace with a 0.3-minute margin; any delay builds a queue.</p>')
LESSON_7C = up('lean-flow-and-oee', L7C, guided=GUIDED_7C, independent=INDEP_7C, downloads=DL('improve', 'takt, line balance, kanban sizing, SMED and OEE.'))

# ===== VII.C implementation planning
OPTS = [('New fixture', [9, 3, 5, 7]), ('Retrain operators', [5, 8, 8, 6]), ('Change supplier spec', [7, 5, 3, 4])]
CRIT = [('Effect on defects', 0.40), ('Cost to implement', 0.25), ('Time to implement', 0.15), ('Risk', 0.20)]
TOTS = [round(sum(w * s for (_, w), s in zip(CRIT, sc)), 2) for _, sc in OPTS]
COST = 18500; SAVE = 7400; PAYB = COST / SAVE * 12; NP = npv(0.10, [-COST] + [SAVE] * 4)
PILOT_N = 60; BASE = 0.082; NEWR = 0.047; PZ = (BASE - NEWR) / math.sqrt(((BASE + NEWR) / 2) * (1 - (BASE + NEWR) / 2) * 2 / PILOT_N)
FOR = [('Customer complaints', 4), ('Scrap cost', 5), ('Management support', 3)]; AGN = [('Fear of change', 4), ('Shift handover habits', 3), ('Training time', 2)]
assert TOTS.index(max(TOTS)) == 0
L7D = (h('A case from the packaging cell: choose, justify, pilot, roll out') + p('Three ways to cut seal defects, scored 1 to 10 (10 best) against weighted criteria (%s).' % SIM)
    + tbl('Weighted selection', ['Option'] + [c + ' (%.0f%%)' % (100 * w) for c, w in CRIT] + ['Weighted score'], [(n,) + tuple(sc) + ('%.2f' % TOTS[i],) for i, (n, sc) in enumerate(OPTS)])
    + p('"%s" scores %.2f against %.2f for retraining and %.2f for the spec change: a narrow lead of %.2f. With a margin that small the ranking can flip when the weights move, so rerun it with the weights changed by 10 points, and decide on the financial case and the pilot rather than on the score alone.' % (OPTS[0][0], TOTS[0], TOTS[1], TOTS[2], TOTS[0] - TOTS[1]))
    + p('Financial case for the fixture: cost %s, annual savings %s. Simple payback = %.1f months; NPV at 10%% over four years = <b>%s</b>.' % (money(COST), money(SAVE), PAYB, money(NP)))
    + tbl('Force field', ['Driving force', 'Strength 1 to 5', 'Resisting force', 'Strength 1 to 5'], [(a, b, c, d) for (a, b), (c, d) in zip(FOR, AGN)])
    + p('Driving total %d against resisting %d: the push is stronger but the resistance is concentrated in shift handover. Target it with a handover checklist and a named owner on each shift.' % (sum(b for _, b in FOR), sum(d for _, d in AGN)))
    + p('<b>Pilot</b> the fixture on one line for two weeks. With %d cycles per arm and defect rates of %.1f%% before and %.1f%% after, z = %.2f; this is not yet conclusive on its own, so extend the pilot or measure on all three shifts. A pilot proves the fix works under real conditions; it does not prove it works everywhere.' % (PILOT_N, 100 * BASE, 100 * NEWR, PZ))
    + p('Plan the roll-out with a Gantt chart, name an owner for each task, and agree how you will sustain it before launch: standard work, a control chart and a review date. Communicate to each audience in its own terms: operators need the "how", supervisors the "what changes on my shift", executives the money.')
    + PRAC('Take the weighted-selection table and the payback line straight to the ' + GFW + ' gate; if the pilot does not meet the target, the gate decision is a re-plan, not a rollout.'))
GUIDED_7D = guided(('Step 1. Agree the criteria and weights before scoring.|', ['Otherwise the scores follow the favourite.']), ('Step 2. Score each option and test the weights.|', ['Move the weights 10 points and re-rank.']), ('Step 3. Build the financial case and the force field.|', ['Payback, NPV and resistance.']), ('Step 4. Pilot, then roll out with an owner and a control.|', ['Pilot results decide the rollout.']))
INDEP_7D = indep('A restaurant scores two options on speed (weight 0.5), cost (0.3), risk (0.2). Option X: 8, 4, 6. Option Y: 6, 9, 7. Which wins?', '<p>X = 0.5&times;8 + 0.3&times;4 + 0.2&times;6 = <b>%.1f</b>. Y = 0.5&times;6 + 0.3&times;9 + 0.2&times;7 = <b>%.1f</b>. Y wins by %.1f; it also wins if speed is weighted 0.4, so the choice is stable.</p>' % (0.5 * 8 + 0.3 * 4 + 0.2 * 6, 0.5 * 6 + 0.3 * 9 + 0.2 * 7, (0.5 * 6 + 0.3 * 9 + 0.2 * 7) - (0.5 * 8 + 0.3 * 4 + 0.2 * 6)))
LESSON_7D = up('implementation-planning', L7D, guided=GUIDED_7D, independent=INDEP_7D, downloads=DL('improve', 'weighted selection, payback, NPV and the force-field table.'))
LESSONS = [LESSON_7A, LESSON_7B, LESSON_7C, LESSON_7D]
