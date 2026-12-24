"""Black Belt course, batch 6: Part VII (Improve). Original wording, invented data (Prairie Works). Every number comes from code."""
import math, itertools
import numpy as np
from scipy import stats as S
from yc_base import *

LESSONS = []
def add(**k): LESSONS.append(k)
def Q(q, opts, key, fb): return (q, opts, key, fb)

# ============================================================ VII.A-1 full factorial 2^3
RUNS = [(-1, -1, -1), (1, -1, -1), (-1, 1, -1), (1, 1, -1), (-1, -1, 1), (1, -1, 1), (-1, 1, 1), (1, 1, 1)]
RESP = [(42, 44), (53, 55), (45, 47), (66, 64), (43, 41), (52, 54), (48, 46), (69, 71)]
mean_r = [sum(r) / 2 for r in RESP]
def eff(sign):
    hi = [m for m, s in zip(mean_r, sign) if s > 0]; lo = [m for m, s in zip(mean_r, sign) if s < 0]
    return sum(hi) / len(hi) - sum(lo) / len(lo)
sA = [r[0] for r in RUNS]; sB = [r[1] for r in RUNS]; sC = [r[2] for r in RUNS]
sAB = [a * b for a, b in zip(sA, sB)]; sAC = [a * c for a, c in zip(sA, sC)]
eA, eB, eC, eAB, eAC = eff(sA), eff(sB), eff(sC), eff(sAB), eff(sAC)
nrep = 2; N8 = 8 * nrep
ssA = N8 * (eA / 2) ** 2           # SS = N * (effect/2)^2
sse = sum(sum((y - m) ** 2 for y in r) for r, m in zip(RESP, mean_r)); dfe = 8
mse = sse / dfe; FA = ssA / mse; pA = S.f.sf(FA, 1, dfe)
se_eff = math.sqrt(4 * mse / N8)       # SE of an effect
tc = S.t.ppf(0.975, dfe); hw = tc * se_eff
cm = {(a, b): np.mean([mean_r[i] for i, r in enumerate(RUNS) if r[0] == a and r[1] == b]) for a in (-1, 1) for b in (-1, 1)}
add(key=('VII', 'A'), slug='factorial-effects', title='A replicated 2\u00b3 factorial: effects, interactions and error', level='Apply', minutes=60,
    summary='Plan a replicated eight-run design, compute main and interaction effects, and judge them against pure error.',
    hook='Eight conditions, two seals each, one honest estimate of noise',
    scenario='Prairie Works wants stronger seals. Three factors are on the table: temperature (A), pressure (B) and dwell time (C). The Black Belt runs every combination at a low and high level, twice each, in random order.',
    objective='State the design principles (randomization, replication, blocking, balance), compute main and interaction effects from a 2\u00b3 design, and test them against the error from replication. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('A designed experiment changes factors on purpose and together, so effects and interactions can be separated. It fails when run order follows convenience, when nothing is replicated, and when the noise is guessed instead of measured.')
        + ul('<b>Randomization:</b> run order is chosen at random so unknown drifts (warm-up, operator fatigue) do not line up with a factor.', '<b>Replication:</b> repeating a run, with the whole setup redone, gives a pure error estimate. Repeated measures on one setup do not.', '<b>Blocking:</b> runs are grouped into blocks (a day, a batch of material) so block differences leave the factor effects.', '<b>Balance:</b> every level of every factor is run equally often, which makes the effect estimates uncorrelated.', '<b>Main effect</b> = mean response at the high level \u2212 mean at the low level. A <b>two-factor interaction</b> is half the difference between the effect of one factor at the two levels of the other.', '<b>Sum of squares</b> for a 2\u1d4f effect = N \u00d7 (effect / 2)\u00b2, with 1 degree of freedom. <b>MSE</b> = SSE / (N \u2212 number of runs), from the replicates.', '<b>Standard error of an effect</b> = \u221a(4 \u00d7 MSE / N). Check residual plots before trusting the tests.', '<b>Power and sample size:</b> choose the number of replicates from the smallest effect worth detecting and an estimate of the noise.')
        + p('Statistical significance is not the same as importance. Report the size of each effect in the response units.'),
    example_title='A second setting: a bakery',
    example=p('A bakery runs oven temperature, time and dough rest at two levels each, twice. The temperature effect is 6 points of loaf score and the noise standard error of an effect is 0.8. The interval is 6 \u00b1 1.8, so temperature clearly matters. The rest-time effect is 1.0 \u00b1 1.8, so the data cannot say.')
        + h('The realistic mistake') + p('The baker runs the low-temperature batches in the morning and the high-temperature batches in the afternoon.')
        + h('The correction') + p('Temperature is now confounded with the time of day. Randomize the order, or block by day.'),
    data=tbl('Seal strength in newtons, two replicates per run (%s)' % SIM, ['Run', 'A temp', 'B pressure', 'C dwell', 'Rep 1', 'Rep 2'], [(i + 1, *RUNS[i], *RESP[i]) for i in range(8)]) + p('Levels are coded \u22121 (low) and +1 (high). Runs were performed in random order. N = 16 observations.'),
    nums_intro='<p>Two decimals unless shown.</p>',
    nums=[num('n_eA', 'Main effect of A (temperature), N', round(eA, 2), 0.006, 'Mean of the four high-A runs minus mean of the four low-A runs.'), num('n_eB', 'Main effect of B (pressure), N', round(eB, 2), 0.006, ''), num('n_eC', 'Main effect of C (dwell), N', round(eC, 2), 0.006, ''), num('n_eAB', 'AB interaction effect, N', round(eAB, 2), 0.006, 'Use the product of the A and B signs.'), num('n_sse', 'Pure error sum of squares (SSE)', round(sse, 1), 0.06, 'Sum over runs of squared differences from the run mean.'), num('n_mse', 'Mean square error (8 df)', round(mse, 3), 0.0006, ''), num('n_se', 'Standard error of an effect', round(se_eff, 3), 0.0006, '\u221a(4 MSE / N).'), num('n_FA', 'F ratio for A', round(FA, 1), 0.06, 'SS for A divided by MSE.')],
    checked='effects A %.3f B %.3f C %.3f AB %.3f AC %.3f; SSE %.3f MSE %.4f SE(effect) %.4f half-width %.3f; SSA %.2f F(A) %.2f p %.2g; cell means %s.' % (eA, eB, eC, eAB, eAC, sse, mse, se_eff, hw, ssA, FA, pA, {k: round(float(v), 2) for k, v in cm.items()}),
    decide=('dd', 'A colleague runs the same setup twice in a row and measures each part twice. They say that gives them replication. What do you say?', [('a', 'A. Agreed, any repeat counts as replication.'), ('b', 'B. Repeated measurements of one setup estimate measurement error, not run-to-run error. Replication means redoing the whole setup, in random order.'), ('c', 'C. Replication is not needed in a factorial design.')], 'b',
            {'a': 'Repeated measures understate the real noise.', 'b': 'Right.', 'c': 'Without it there is no pure error, unless effects are pooled by assumption.'}),
    write=('Four or five sentences. Report the experiment to the process owner.',
           p('\u201cTemperature is the dominant factor: raising it adds about %.1f N to seal strength (\u00b1 %.1f at 95 percent), and the effect is far above the noise (F = %.0f). Pressure adds %.1f N and the AB interaction is %.1f N, so the benefit of heat is larger at the high pressure setting. Dwell time is %.1f N, within the noise of %.1f. Runs were randomized and replicated, so the noise estimate is real. I would move temperature and pressure up together on a pilot, hold dwell at the cheaper level, and confirm with a fresh set of runs before changing the standard.\u201d' % (eA, hw, FA, eB, eAB, eC, hw)),
           rub3(('r1', 'Reports effects with units and an interval', ('No', 'Partly', 'Yes')), ('r2', 'Uses the interaction', ('No', 'Mentioned', 'Acted on')), ('r3', 'Plans a confirmation run', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Effects table.', cols=['Term', 'Effect', 'Sum of squares', 'F', 'Decision'], rows=5, req=4),
    check=[Q('Replication provides:', [('a', 'An estimate of pure error.'), ('b', 'Faster runs.'), ('c', 'Fewer factors.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('Randomization protects against:', [('a', 'Unknown drifts lining up with a factor.'), ('b', 'Measurement error.'), ('c', 'Too many levels.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('In a balanced design the effect estimates are:', [('a', 'Uncorrelated.'), ('b', 'Always significant.'), ('c', 'Always zero.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('Blocking is used to:', [('a', 'Remove known nuisance variation such as day or batch.'), ('b', 'Hide interactions.'), ('c', 'Add factors.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('A 2\u00b3 design with two replicates has how many runs?', [('a', '16'), ('b', '8'), ('c', '6')], 'a', {'a': 'Right: 8 \u00d7 2.', 'b': 'That is one replicate.', 'c': 'No.'})],
    assign='Choose two factors from your own process and design a 2\u00b2 with two replicates. Write the random run order.',
    review='What could drift during your experiment, and how did your design guard against it?',
    terms=[('Main effect', 'Mean response at the high level minus the mean at the low level.'), ('Interaction', 'The effect of one factor depends on the level of another.'), ('Pure error', 'Variation among true replicates.'), ('Balanced design', 'Each level occurs equally often, within each level of the others.')])

# ============================================================ VII.A-2 fractional factorial
base = list(itertools.product([-1, 1], repeat=3))        # A,B,C
frac = [(a, b, c, a * b * c) for a, b, c in base]        # D = ABC
RESP2 = [34, 52, 38, 61, 37, 49, 41, 66]
def eff2(sign): 
    hi = [y for y, s in zip(RESP2, sign) if s > 0]; lo = [y for y, s in zip(RESP2, sign) if s < 0]
    return sum(hi) / len(hi) - sum(lo) / len(lo)
cols = list(zip(*frac))
mainE = {n: eff2(c) for n, c in zip('ABCD', cols)}
abcd = [a * b * c * d for a, b, c, d in frac]; assert all(v == 1 for v in abcd)
ABc = [a * b for a, b, c, d in frac]; CDc = [c * d for a, b, c, d in frac]; assert ABc == CDc
effAB_CD = eff2(ABc)
add(key=('VII', 'A'), slug='fractional-factorials', title='Fractional factorials, aliasing and resolution', level='Analyze', minutes=55,
    summary='Cut a four-factor study from 16 runs to 8, and work out what has been traded away.',
    hook='Half the runs, and a price you can read off the defining relation',
    scenario='Four factors are suspected, but each run costs a day of line time. Prairie Works can afford eight runs, not sixteen. The Black Belt must choose the half-fraction and say what it cannot separate.',
    objective='Construct a half-fraction, derive its alias structure from the defining relation, state its resolution, and say when screening designs are appropriate. Level: Analyze.',
    learn=h('Why the tool matters, and when it fails') + p('A fractional factorial runs only part of the full design, which saves runs when many factors are screened. It fails when the confounding falls on interactions that matter, and when nobody wrote down which effects are tangled together.')
        + ul('<b>Notation:</b> a 2\u1d4f\u207b\u1d56 design has k factors in 2\u1d4f\u207b\u1d56 runs. A 2\u2074\u207b\u00b9 half-fraction has 4 factors in 8 runs.', '<b>Generator and defining relation:</b> set D = ABC. Multiplying both sides by D gives I = ABCD. Every effect is aliased with the effect you get by multiplying it by the defining word, so A = BCD, AB = CD, AC = BD and AD = BC.', '<b>Resolution:</b> the length of the shortest word in the defining relation. Resolution III: main effects are aliased with two-factor interactions. Resolution IV: main effects are clear of two-factor interactions, but two-factor interactions are aliased with each other. Resolution V: main effects and two-factor interactions are clear of each other.', '<b>Confounded effects cannot be estimated separately,</b> and leaving one out of the model when both are active biases the other.', '<b>Screening principles:</b> effect sparsity (few factors drive most variation), hierarchy (main effects matter more than interactions), and heredity (interactions usually involve factors with main effects).', '<b>Other designs:</b> Plackett\u2013Burman designs are Resolution III screening designs, and a screening design can be augmented (folded over or extended) once the active factors are known.')
        + p('Before choosing a fraction, list which effects are confounded and whether you can live with it.'),
    example_title='A second setting: a call centre',
    example=p('A call centre screens five scheduling factors in 8 runs (2\u2075\u207b\u00b2, resolution III). Two main effects stand out. The team then runs a small follow-up full factorial on just those two, because in the screening design each main effect is aliased with an interaction.')
        + h('The realistic mistake') + p('The team acts on a main effect that was aliased with a two-factor interaction.')
        + h('The correction') + p('A screening result is a lead. A follow-up design on the few active factors confirms it.'),
    data=tbl('Half-fraction 2\u2074\u207b\u00b9 with D = ABC and response (%s)' % SIM, ['Run', 'A', 'B', 'C', 'D', 'Yield, %'], [(i + 1, *frac[i], RESP2[i]) for i in range(8)]),
    nums_intro='<p>Whole numbers or two decimals.</p>',
    nums=[num('n_runs', 'Runs in the half-fraction', 8, 0, ''), num('n_full', 'Runs saved compared with the full 2\u2074', 16 - 8, 0, ''), num('n_res', 'Resolution (length of the shortest word in I = ABCD)', 4, 0, ''), num('n_eA', 'Estimated effect of A (aliased with BCD)', round(mainE['A'], 2), 0.006, ''), num('n_eB', 'Estimated effect of B', round(mainE['B'], 2), 0.006, ''), num('n_eC', 'Estimated effect of C (aliased with ABD)', round(mainE['C'], 2), 0.006, ''), num('n_eAB', 'Estimated AB + CD (aliased pair)', round(effAB_CD, 2), 0.006, 'Use the product of the A and B signs.'), num('n_pairs', 'Pairs of two-factor interactions that are aliased with each other', 3, 0, 'AB=CD, AC=BD, AD=BC.')],
    checked='effects %s; AB+CD %.3f; I=ABCD verified for all 8 runs; AB column equals CD column; resolution IV; 6 two-factor interactions in 3 aliased pairs.' % ({k: round(v, 3) for k, v in mainE.items()}, effAB_CD),
    decide=('dd', 'Suppose the screening run had shown a large AB + CD effect. What do you do?', [('a', 'A. Conclude that A and B interact.'), ('b', 'B. Conclude that C and D interact.'), ('c', 'C. Say the data cannot tell AB from CD, use process knowledge to guess which is plausible, and run a follow-up to separate them.')], 'c',
            {'a': 'CD is just as consistent with the data.', 'b': 'AB is just as consistent with the data.', 'c': 'Right.'}),
    write=('Four or five sentences. Report the screening result and what you will do next.',
           p('\u201cWith eight runs I could estimate four main effects and the aliased interaction sums. The dominant main effect is C at %.1f points, then B at %.1f; A and D are each only %.1f. The AB + CD sum is %.1f, small here, but this design could not tell AB from CD if it were large. Main effects are clear of two-factor interactions because the design is resolution IV, so I trust that C and B lead. The next step is a replicated 2\u00b2 full factorial on B and C, with A and D held at their cheaper levels, to confirm the effects and check their interaction.\u201d' % (mainE['C'], mainE['B'], mainE['A'], effAB_CD)),
           rub3(('r1', 'Reads effects correctly', ('No', 'Partly', 'Yes')), ('r2', 'States the confounding', ('No', 'Mentioned', 'Specific')), ('r3', 'Plans a follow-up', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Alias structure.', cols=['Effect', 'Aliased with', 'Can I separate them?', 'Follow-up'], rows=6, req=4),
    check=[Q('A defining relation I = ABCD gives resolution:', [('a', 'IV'), ('b', 'III'), ('c', 'V')], 'a', {'a': 'Right: the word has four letters.', 'b': 'No.', 'c': 'No.'}),
           Q('In a resolution IV design, main effects are aliased with:', [('a', 'Three-factor interactions.'), ('b', 'Two-factor interactions.'), ('c', 'Other main effects.')], 'a', {'a': 'Right.', 'b': 'That is Resolution III.', 'c': 'No.'}),
           Q('Why fractional factorials?', [('a', 'To screen many factors in fewer runs.'), ('b', 'To avoid randomization.'), ('c', 'To remove noise.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('Effect sparsity means:', [('a', 'Few factors account for most of the variation.'), ('b', 'Every factor matters equally.'), ('c', 'Effects are zero.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('After screening, a sound next step is:', [('a', 'A follow-up design on the active factors.'), ('b', 'Stopping all testing.'), ('c', 'Adding ten more factors.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Pick four factors from your own process. Write the half-fraction table and the alias list before running anything.',
    review='Which aliased pair would worry you most in your process?',
    terms=[('Defining relation', 'The word set equal to I that fixes the aliasing.'), ('Alias', 'An effect that cannot be separated from another.'), ('Resolution', 'The length of the shortest word in the defining relation.'), ('Screening design', 'A small design to find the few active factors.')])

# ============================================================ VII.B lean tools
avail = 450 * 60 - 2 * 15 * 60; demand = 450; takt = avail / demand
D_h, L_h, SS, Cc = 120, 0.5, 0.10, 12; kan = math.ceil(D_h * L_h * (1 + SS) / Cc)
chg_total, chg_int, chg_ext_init = 48, 36, 12; mov = 8; new_int = chg_int - mov; new_total = new_int + 4   # 4 min of external work remain off-line, 4? kept simple
chg_after = new_int
plan, down, ict, tot, good = 480, 60, 0.5, 700, 665
oper = plan - down; Av = oper / plan; Pf = ict * tot / oper; Qu = good / tot; OEE = Av * Pf * Qu
add(key=('VII', 'B'), slug='lean-flow-and-oee', title='Takt time, kanban sizing, SMED and OEE', level='Apply', minutes=60,
    summary='Size takt time, a kanban loop and a changeover target, and read OEE as availability, performance and quality.',
    hook='Four numbers that tell you whether the flow can hold',
    scenario='A Prairie Works cell must make 450 units per shift, change over between products, and feed the next cell by kanban. The Black Belt must say what the line can sustain and where the minutes are lost.',
    objective='Compute takt time, size a kanban loop, analyse a changeover with SMED, and compute OEE from its three parts. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('These tools turn lean ideas into numbers a team can plan with. They fail when the data is a guess, when the target is set without the demand behind it, and when the improvement is judged by a single figure.')
        + ul('<b>Takt time</b> = available time / customer demand. It is the pace of demand, not the speed of the machine.', '<b>Kanban cards:</b> N = D \u00d7 L \u00d7 (1 + s) / C, where D is demand rate, L replenishment lead time, s safety factor and C container size. Round up.', '<b>SMED (single-minute exchange of dies):</b> separate internal elements (done while the machine is stopped) from external ones (done while it runs), then move internal to external, then simplify what is left.', '<b>Volume and product leveling (heijunka)</b> smooth the demand signal so the cell is not whipsawed.', '<b>OEE</b> = availability \u00d7 performance \u00d7 quality. Availability = operating time / planned time. Performance = ideal cycle time \u00d7 total pieces / operating time. Quality = good pieces / total pieces.', '<b>Six big losses:</b> breakdowns, setups and adjustments, minor stoppages, reduced speed, process defects, and start-up rejects.', '<b>Other tools:</b> standard work, poka-yoke (mistake-proofing), 5S, kaizen events, and theory-of-constraints thinking (drum, buffer, rope) at the bottleneck.')
        + p('OEE is useful for comparing a line against itself over time. Comparing unlike lines by OEE alone can mislead.'),
    example_title='A second setting: a hospital laboratory',
    example=p('A lab has 420 available minutes and 210 samples to run: takt is 2 minutes. The analyser takes 1.5 minutes per sample, so it is fast enough on paper, but a 40-minute setup between panels costs the shift a fifth of its time.')
        + h('The realistic mistake') + p('The lab buys a faster analyser.')
        + h('The correction') + p('The analyser was never the limit. The setup was.'),
    data=tbl('Cell data (%s)' % SIM, ['Item', 'Value'], [('Shift length', '450 minutes'), ('Breaks', '2 \u00d7 15 minutes'), ('Demand per shift', '450 units'), ('Downstream demand', '120 units per hour'), ('Kanban lead time', '0.5 hours'), ('Safety factor', '10%'), ('Container size', '12 units'), ('Changeover', '48 minutes; 36 internal, 12 external already'), ('SMED action', '8 internal minutes can be moved outside'), ('OEE data', 'Planned 480 min; downtime 60; ideal cycle 0.5 min; total 700; good 665')]),
    nums_intro='<p>One decimal unless shown.</p>',
    nums=[num('n_av', 'Available time per shift, seconds', avail, 0, ''), num('n_takt', 'Takt time, seconds per unit', round(takt, 1), 0.06, ''), num('n_kan', 'Kanban cards needed', kan, 0, 'Round up.'), num('n_chg', 'Internal changeover minutes after SMED', new_int, 0, ''), num('n_A', 'Availability, %', round(100 * Av, 1), 0.06, '', '%'), num('n_P', 'Performance, %', round(100 * Pf, 1), 0.06, '', '%'), num('n_Q', 'Quality, %', round(100 * Qu, 1), 0.06, '', '%'), num('n_oee', 'OEE, %', round(100 * OEE, 1), 0.06, 'The product of the three.', '%')],
    checked='available %d s; takt %.2f s; kanban raw %.2f -> %d; internal changeover %d -> %d; availability %.4f performance %.4f quality %.4f OEE %.4f; minute losses: downtime %d, speed %.1f, quality %.1f.' % (avail, takt, D_h * L_h * (1 + SS) / Cc, kan, chg_int, new_int, Av, Pf, Qu, OEE, down, oper - ict * tot, ict * (tot - good)),
    decide=('dd', 'OEE is 69 percent. The plant manager wants the line to run faster. What do you check first?', [('a', 'A. Speed only, because performance is the lowest part.'), ('b', 'B. Which of the three parts, and which of the six big losses behind it, costs the most minutes, and whether the line is the bottleneck at all.'), ('c', 'C. Nothing: 69 percent is world class.')], 'b',
            {'a': 'Performance is not necessarily the largest loss in minutes.', 'b': 'Right.', 'c': 'World-class is usually quoted for a specific setting and is not a target to copy blindly.'}),
    write=('Four or five sentences. Report the flow numbers to the cell supervisor.',
           p('\u201cTakt is %.0f seconds: the cell must complete a unit every %.0f seconds to meet 450 per shift. The downstream kanban loop needs %d cards of 12 at 10 percent safety. Moving 8 minutes of changeover work outside the stoppage brings internal time from 36 to %d minutes. OEE is %.0f percent, from availability %.0f, performance %.0f and quality %.0f; the largest loss in minutes is reduced speed and minor stoppages (about 70 minutes), ahead of the 60 minutes of downtime and about 17 minutes of rework and scrap, so that is where I would start. I would measure the changeover again after the change before claiming the saving.\u201d' % (takt, takt, kan, new_int, 100 * OEE, 100 * Av, 100 * Pf, 100 * Qu)),
           rub3(('r1', 'Computes the numbers correctly', ('No', 'Partly', 'Yes')), ('r2', 'Prioritizes by loss', ('No', 'Mentioned', 'Acted on')), ('r3', 'Plans to verify the saving', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Flow numbers.', cols=['Measure', 'Formula', 'Inputs', 'Result', 'What it says'], rows=5, req=4),
    check=[Q('Takt time is:', [('a', 'Available time divided by demand.'), ('b', 'The cycle time of the slowest machine.'), ('c', 'The lead time.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('An external changeover element is done:', [('a', 'While the machine is running.'), ('b', 'Only when it is stopped.'), ('c', 'By the customer.')], 'a', {'a': 'Right.', 'b': 'That is internal.', 'c': 'No.'}),
           Q('OEE is the product of:', [('a', 'Availability, performance and quality.'), ('b', 'Speed and cost.'), ('c', 'Takt and cycle.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('Heijunka aims to:', [('a', 'Level the volume and mix of production.'), ('b', 'Maximize batch size.'), ('c', 'Remove operators.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('Poka-yoke is:', [('a', 'Mistake-proofing.'), ('b', 'A pay system.'), ('c', 'A kind of kanban.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Compute takt time for one real cell, then list its changeover elements as internal or external.',
    review='Which of the six big losses is the largest in your cell?',
    terms=[('Takt time', 'Available time divided by demand.'), ('Kanban', 'A card signal for replenishment.'), ('SMED', 'A method for cutting changeover time.'), ('OEE', 'Availability \u00d7 performance \u00d7 quality.')])

# ============================================================ VII.C implementation
OPTS = ['Option 1: new fixture', 'Option 2: retrain operators', 'Option 3: change the supplier spec']
CRIT = [('Effect on defects', 0.40), ('Cost to implement', 0.25), ('Time to implement', 0.15), ('Risk', 0.20)]
SC = {OPTS[0]: [9, 3, 5, 7], OPTS[1]: [5, 8, 8, 6], OPTS[2]: [7, 5, 3, 4]}
tot_opt = {o: round(sum(w * s for (_, w), s in zip(CRIT, v)), 2) for o, v in SC.items()}
cost, saving = 84000, 3500; payback = cost / saving
DRV = [('Customer complaints', 4), ('Scrap cost', 5), ('Management support', 3)]; RES = [('Fear of change', 4), ('Shift handover habits', 3), ('Training time', 2)]
nd, nr = sum(v for _, v in DRV), sum(v for _, v in RES)
AUD = [('Operators', 24), ('Supervisors', 6), ('Maintenance', 8), ('Quality', 5), ('Planners', 3)]; na = sum(v for _, v in AUD)
add(key=('VII', 'C'), slug='implementation-planning', title='Selecting and implementing a solution: criteria, payback, resistance and communication', level='Apply', minutes=55,
    summary='Score solutions against weighted criteria, compute payback, weigh driving and resisting forces, and size a communication plan.',
    hook='The best solution on paper still has to reach the floor',
    scenario='Three fixes are on the table for a recurring defect. The Black Belt must pick one with a transparent method, show the payback, and plan how the change will actually be adopted.',
    objective='Select a solution with a weighted decision matrix, compute payback, assess driving and resisting forces, and write a communication plan. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('Most quality gains come from simplifying, and most failures come from implementation, not from the idea. These tools fail when criteria and weights are set after a favourite emerges, when payback ignores the cost of change, and when communication is a single announcement.')
        + ul('<b>Weighted decision matrix:</b> agree criteria and weights first, score each option 1 to 10 on each criterion, then compute the weighted total. Weights sum to 1.', '<b>Payback period</b> = investment / annual (or monthly) saving. Payback ignores what happens after it, and net present value fills that gap.', '<b>Pilot first:</b> a small, time-boxed trial with defined success measures shows problems before a full rollout. Plan the exit and rollback.', '<b>Force-field analysis:</b> list driving and resisting forces and rate each; then act on the resisting forces, which usually do more than adding drivers.', '<b>Communication plan:</b> who needs to know what, by which channel, how often, from whom, and how feedback returns.', '<b>Implementation plan:</b> tasks, owners, dates, dependencies, training, and the measure that will show the change worked.', '<b>Readiness:</b> a solution can be technically right and still stall without sponsorship, skills and time.')
        + p('Change management is not separate from the project. A solution is only finished when people use it.'),
    example_title='A second setting: a warehouse',
    example=p('A warehouse scores three pick-path designs. The cheapest scores lowest on error rate, which has the largest weight, so it loses. Payback of the winner is 14 months, and the force-field analysis shows that shift supervisors resist because the new path breaks their break schedule.')
        + h('The realistic mistake') + p('The team announces the design on a Friday and expects the new path on Monday.')
        + h('The correction') + p('Pilot on one shift, adjust the schedule with the supervisors, and then spread it.'),
    data=tbl('Decision matrix scores 1 to 10 (%s)' % SIM, ['Criterion', 'Weight'] + OPTS, [(c, w, *[SC[o][i] for o in OPTS]) for i, (c, w) in enumerate(CRIT)])
        + p('Option 1 costs $84,000 and saves $3,500 per month. Forces: driving %s; resisting %s (1 to 5 each). Audiences for the rollout: %s.' % (DRV, RES, AUD)),
    nums_intro='<p>Two decimals unless shown.</p>',
    nums=[num('n_o1', 'Weighted total, Option 1', tot_opt[OPTS[0]], 0.006, ''), num('n_o2', 'Weighted total, Option 2', tot_opt[OPTS[1]], 0.006, ''), num('n_o3', 'Weighted total, Option 3', tot_opt[OPTS[2]], 0.006, ''), num('n_pb', 'Payback of Option 1, months', round(payback, 1), 0.06, 'Investment / monthly saving.'), num('n_ann', 'Annual saving of Option 1, $', 3500 * 12, 0, ''), num('n_drv', 'Total driving force score', nd, 0, ''), num('n_res', 'Total resisting force score', nr, 0, ''), num('n_aud', 'People in the rollout audience', na, 0, '')],
    checked='weighted totals %s; payback %.2f months; driving %d resisting %d; audience %d.' % (tot_opt, payback, nd, nr, na),
    decide=('dd', 'The top-scoring option has a 24-month payback and strong resistance from the shift supervisors. What should the plan include?', [('a', 'A. A company-wide announcement and a hard start date.'), ('b', 'B. A pilot on one shift with the supervisors in the planning, defined success measures and a rollback step, then a staged rollout.'), ('c', 'C. Drop it, because resistance means it will fail.')], 'b',
            {'a': 'Announcing is not adoption.', 'b': 'Right.', 'c': 'Resistance is information, not a verdict.'}),
    write=('Four or five sentences. Present your choice and plan to the steering group.',
           p('\u201cOption 1 scores highest at %.2f, ahead of Option 2 at %.2f and Option 3 at %.2f, using weights agreed before scoring. It costs $84,000 and pays back in %.0f months at $3,500 per month, the margin over Option 2 is small, so I would test the weights as well, and run a 90-day pilot on one shift first, with a rollback if defects do not fall. Resisting forces total %d against %d driving, mainly fear of change, so I would involve the shift supervisors in the pilot and adjust the schedule with them. The %d people affected would get a short briefing before the pilot and weekly updates during it.\u201d' % (tot_opt[OPTS[0]], tot_opt[OPTS[1]], tot_opt[OPTS[2]], payback, nr, nd, na)),
           rub3(('r1', 'Uses the matrix and payback correctly', ('No', 'Partly', 'Yes')), ('r2', 'Addresses resistance', ('No', 'Mentioned', 'Acted on')), ('r3', 'Defines a pilot and rollback', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Communication plan.', cols=['Audience', 'Message', 'Channel', 'Frequency', 'From', 'Feedback route'], rows=5, req=4),
    check=[Q('Weights in a decision matrix are:', [('a', 'Agreed before scoring options.'), ('b', 'Adjusted until the favourite wins.'), ('c', 'Not needed.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('Payback period is:', [('a', 'Investment divided by periodic saving.'), ('b', 'Saving divided by investment.'), ('c', 'The lifetime of the equipment.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('A pilot is useful because:', [('a', 'It reveals problems before full rollout.'), ('b', 'It avoids measurement.'), ('c', 'It is always profitable.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('In force-field analysis the usual best lever is:', [('a', 'Reducing resisting forces.'), ('b', 'Adding more pressure.'), ('c', 'Ignoring them.')], 'a', {'a': 'Right.', 'b': 'More pressure often hardens resistance.', 'c': 'No.'}),
           Q('A communication plan names:', [('a', 'Audience, message, channel, frequency, sender and feedback route.'), ('b', 'Only the date.'), ('c', 'Only the sponsor.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Score three real options against four criteria with weights fixed first. Compute payback for the winner.',
    review='What resistance did you not expect, and how would you find it earlier next time?',
    terms=[('Decision matrix', 'Options scored against weighted criteria.'), ('Payback period', 'Investment divided by periodic saving.'), ('Force-field analysis', 'Listing driving and resisting forces.'), ('Pilot', 'A small trial before rollout.')])
