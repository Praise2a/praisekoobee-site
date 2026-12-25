"""Black Belt deep lessons, batch B8 (Part IX, Design for Six Sigma). Original wording, invented Prairie Works data; numbers computed here."""
import math
import black_course
from ybc import *

# ===== IX.A DFSS frameworks and QFD
NEEDS = [('Opens without tools', 5), ('Keeps product fresh', 4), ('Survives a drop', 3), ('Costs under target', 4)]
FEATS = ['Peel force', 'Seal width', 'Film gauge', 'Unit cost']
REL = [[9, 3, 1, 0], [1, 9, 3, 1], [0, 3, 9, 3], [3, 1, 3, 9]]
SCORE = [sum(NEEDS[i][1] * REL[i][j] for i in range(4)) for j in range(4)]; SHARE = [100 * v / sum(SCORE) for v in SCORE]
COMP = {'Us': [3, 3, 3, 2], 'Competitor': [4, 2, 3, 4]}
assert SCORE.index(max(SCORE)) in (0, 1)
F_QF = bars_svg('Technical importance, QFD score', FEATS, SCORE, 'Weighted importance of four design features: %s.' % ', '.join('%s %d' % (f, v) for f, v in zip(FEATS, SCORE)), 'Score')
L9A = (h('A case from the new pouch: who is the design for?') + p('A new retort pouch for a ready-meal customer. Customer needs are weighted 1 to 5; relationships to design features are scored 9 (strong), 3 (medium), 1 (weak), 0 (none) (%s).' % SIM)
    + tbl('House of quality (core)', ['Customer need (weight)'] + FEATS, [('%s (%d)' % NEEDS[i],) + tuple(REL[i]) for i in range(4)]) + tbl('Technical importance', ['Feature', 'Score', 'Share'], [(FEATS[j], SCORE[j], '%.0f%%' % SHARE[j]) for j in range(4)]) + F_QF
    + p('Each score is the sum of weight &times; relationship down the column. %s leads with %d (%.0f percent), so it gets the tightest tolerance and the earliest test. Competitive benchmarking in the same house shows where the competitor beats you: on the competitor row the unit cost scores 4 against our 2.' % (FEATS[SCORE.index(max(SCORE))], max(SCORE), max(SHARE)))
    + tbl('Which framework when', ['Framework', 'Stages', 'Use it when'], [('DMAIC', 'Define, Measure, Analyze, Improve, Control', 'An existing process misses its target'), ('DMADV', 'Define, Measure, Analyze, Design, Verify', 'A new process or product replaces one'), ('DMADOV', 'Define, Measure, Analyze, Design, Optimize, Verify', 'The design needs an optimisation loop'), ('DCOV', 'Define, Characterize, Optimize, Verify', 'An existing design needs improving fast'), ('IDOV', 'Identify, Design, Optimize, Validate', 'A product with tight technical tolerances')])
    + p('Other design tools: <b>TRIZ</b> resolves a contradiction (stronger and cheaper) without compromise; <b>FMEA</b> on the design finds failure modes before tooling; <b>Pugh concept selection</b> compares concepts against a reference; <b>design reviews</b> at fixed gates stop surprises. Where DMAIC tunes what exists, design for Six Sigma works from the voice of the customer and the manufacturing capability before the drawing is frozen.')
    + PRAC('Take the QFD ranking into the ' + GFW + ' gate pack so the design scope follows the customer need and not the loudest voice.'))
GUIDED_9A = guided(('Step 1. List the needs in the customer\u2019s words and weight them.|', ['Survey or interviews.']), ('Step 2. Translate into measurable design features.|', ['A feature you can specify and test.']), ('Step 3. Score the relationships and total the columns.|', ['9, 3, 1, 0.']), ('Step 4. Set targets and carry the top features forward.|', ['To the next house or to the control plan.']))
INDEP_9A = indep('A clinic scheduling tool: needs "Short wait" (5) and "Easy booking" (3). Features: "Slots per hour" (9 and 3) and "Mobile form" (1 and 9). Find the technical scores.', '<p>Slots per hour = 5&times;9 + 3&times;3 = <b>54</b>. Mobile form = 5&times;1 + 3&times;9 = <b>32</b>. Slots per hour matters most; the mobile form is still needed for the second need.</p>')
LESSON_9A = up('dfss-frameworks-and-qfd', L9A, guided=GUIDED_9A, independent=INDEP_9A, downloads=DL('design', 'the QFD scoring table and the tolerance and loss calculations.'))

# ===== IX.B design for X: cost, test, service, reliability
RELT = [('Seal', 0.9990), ('Film', 0.9995), ('Valve', 0.9980), ('Print', 0.9999)]
SYS = float(np.prod([r for _, r in RELT])); REDUND = 1 - (1 - 0.9980) ** 2
SYS_R = SYS / 0.9980 * REDUND
PARTS_BEFORE = 42; PARTS_AFTER = 29; ASM_SEC = 4.5; LAB = 55 / 3600
SAV_UNIT = (PARTS_BEFORE - PARTS_AFTER) * ASM_SEC * LAB; SAV_YEAR = SAV_UNIT * 500_000
TEST = [('Seal leak test', 0.97, 0.01), ('Visual check', 0.80, 0.05)]; FIRST = 0.85
F_RL = bars_svg('Reliability by part, percent', [n for n, _ in RELT] + ['System'], [round(100 * r, 2) for _, r in RELT] + [round(100 * SYS, 2)], 'Reliability for four parts in series, and the system: %s.' % ', '.join('%s %.2f' % (n, 100 * r) for n, r in RELT + [('system', SYS)]), 'Percent')
L9B = (h('A case from the pouch: design for cost, test and reliability') + p('Design decisions made on the drawing set most of the final cost and defects (%s).' % SIM)
    + tbl('Design for assembly', ['Item', 'Before', 'After'], [('Number of parts', PARTS_BEFORE, PARTS_AFTER), ('Assembly seconds per part', ASM_SEC, ASM_SEC), ('Assembly seconds per unit', PARTS_BEFORE * ASM_SEC, PARTS_AFTER * ASM_SEC), ('Labour at $55/h, per unit', '$%.3f' % (PARTS_BEFORE * ASM_SEC * LAB), '$%.3f' % (PARTS_AFTER * ASM_SEC * LAB))])
    + p('Fewer parts save %s per unit, or <b>%s</b> a year at 500,000 units, before counting fewer defects and less inventory.' % (money(SAV_UNIT), money(SAV_YEAR)) if False else 'Cutting 13 parts saves $%.3f per unit, or <b>%s</b> a year at 500,000 units, before counting fewer defects, a shorter bill of materials and less inventory.' % (SAV_UNIT, money(SAV_YEAR)))
    + F_RL + p('System reliability for parts in series is the product: %s = <b>%.4f</b>. The valve is the weakest part; two valves in parallel give 1 &minus; (1 &minus; 0.998)\u00b2 = %.6f for that function and lift the system to %.4f. Redundancy costs money and space, so compare the cost against what a failure costs.' % (' &times; '.join('%.4f' % r for _, r in RELT), SYS, REDUND, SYS_R))
    + p('<b>Design for test and service:</b> a seal leak test with 97 percent detection and 1 percent false rejects finds most bad seals before shipping; a visual check alone detects 80 percent. Provide test points and access so a technician can find and swap a part in minutes. Use the same fasteners and standard parts across variants to cut spares and training.')
    + p('<b>Design for X</b> is a family: assembly, manufacturing, cost, test, service, environment, reliability. Each one asks a question of the drawing before tooling is cut, when a change costs almost nothing, instead of on the line, when it costs a great deal.')
    + PRAC('Add a design-for-X check to each ' + GFW + ' gate; the cost of a change rises by about an order of magnitude from stage to stage.'))
GUIDED_9B = guided(('Step 1. Count parts and steps; ask which could go.|', ['Combine, standardise, remove.']), ('Step 2. Compute system reliability from the parts.|', ['Product for series, 1 minus product of failures for parallel.']), ('Step 3. Add test and service access to the drawing.|', ['Where, how fast, by whom.']), ('Step 4. Compare the cost of the change with the cost of the failure.|', ['Frequency times consequence.']))
INDEP_9B = indep('A lamp has a switch (0.995), bulb (0.980) and cord (0.999) in series. Find reliability, then with two bulbs in parallel.', '<p>Series = 0.995 &times; 0.980 &times; 0.999 = <b>%.4f</b>. Two bulbs: 1 &minus; 0.02\u00b2 = %.4f; system = 0.995 &times; %.4f &times; 0.999 = <b>%.4f</b>.</p>' % (0.995 * 0.980 * 0.999, 1 - 0.02 ** 2, 1 - 0.02 ** 2, 0.995 * (1 - 0.02 ** 2) * 0.999))
LESSON_9B = up('design-for-x', L9B, guided=GUIDED_9B, independent=INDEP_9B, downloads=DL('design', 'the series and parallel reliability and the assembly savings.'))

# ===== IX.C robust design and tolerancing
T_PARTS = [('Pouch panel', 124.00, 0.20), ('Seal margin', 8.00, 0.08), ('Seal margin', 8.00, 0.08), ('Fill gap', 4.00, 0.12)]
GAP_MEAN = 124.0 - 8.0 - 8.0 - 4.0; WC = sum(t for _, _, t in T_PARTS); RSS = math.sqrt(sum(t ** 2 for _, _, t in T_PARTS))
SPEC = 104.0; SPECT = 0.4
SIG_STACK = math.sqrt(sum((t / 3) ** 2 for _, _, t in T_PARTS)); CPSTACK = SPECT / (3 * SIG_STACK)
K = 90 / SPECT ** 2; LOSS_ON = K * 0.1 ** 2; LOSS_EDGE = K * 0.3 ** 2
SN = [(1, 38.2, 0.42), (2, 36.1, 0.65), (3, 39.7, 0.31), (4, 35.4, 0.88)]
def snr(mean_, sd): return 10 * math.log10(mean_ ** 2 / sd ** 2)
SNR = [(r, snr(m, s)) for r, m, s in SN]; BESTR = max(SNR, key=lambda t: t[1])
assert GAP_MEAN == 104.0
F_TL = bars_svg('Stack-up tolerance, mm', ['Worst case', 'Statistical (RSS)', 'Specification'], [round(WC, 3), round(RSS, 3), SPECT], 'Four tolerances stacked: worst case &plusmn;%.2f, root-sum-square &plusmn;%.3f, against a specification of &plusmn;%.2f mm.' % (WC, RSS, SPECT), 'mm')
L9C = (h('A case from the pouch fit: how much tolerance can the stack take?') + p('A filled pouch must fit a 104.0 mm slot, tolerance &plusmn;%.1f mm (%s). Four dimensions stack: %s.' % (SPECT, SIM, '; '.join('%s %.2f &plusmn; %.2f' % x for x in T_PARTS)))
    + p('Mean gap = 124.0 &minus; 8.0 &minus; 8.0 &minus; 4.0 = %.1f mm. <b>Worst case</b> adds every tolerance: &plusmn;<b>%.2f</b>, so it fails the &plusmn;%.1f specification. <b>Root sum of squares</b> assumes the parts vary independently: &plusmn;<b>%.3f</b>, which passes. With each tolerance read as three standard deviations, the stack has a standard deviation of %.3f mm and a Cp of %.2f.' % (GAP_MEAN, WC, SPECT, RSS, SIG_STACK, CPSTACK)) + F_TL
    + p('<b>Taguchi loss function:</b> loss = k (y &minus; target)\u00b2. With a loss of $90 at the specification limit (k = %.0f dollars per mm\u00b2), a part 0.1 mm off target costs $%.2f and one 0.3 mm off, still within specification, costs $%.2f. Quality is not a cliff at the limit; it is a bowl that is lowest on target.' % (K, LOSS_ON, LOSS_EDGE))
    + tbl('Robust design: four runs, signal-to-noise', ['Run', 'Mean', 'Std dev under noise', 'Signal-to-noise (dB)'], [(r, m, s, '%.1f' % snr(m, s)) for r, m, s in SN])
    + p('Signal-to-noise (nominal is best) = 10 log10(mean\u00b2 / variance). Run %d has the highest ratio (%.1f dB): it delivers the target with the least spread when noise factors such as film lot and ambient temperature move. A robust setting makes the product tolerant of the noise instead of controlling the noise, which is usually cheaper. Parameter design first (find the robust setting), then tolerance design (tighten only where needed).' % (BESTR[0], BESTR[1]))
    + PRAC('Record the tolerance stack and the loss function beside the ' + PROFIT + ' case; a tighter tolerance has to pay for itself in reduced loss.'))
GUIDED_9C = guided(('Step 1. List every dimension in the loop with its tolerance.|', ['One chain from datum to datum.']), ('Step 2. Compute worst case and statistical stack.|', ['Worst-case sum, RSS root.']), ('Step 3. Compare with the specification and the loss.|', ['Taguchi bowl.']), ('Step 4. Choose the setting with the highest signal-to-noise.|', ['Then tighten what remains.']))
INDEP_9C = indep('Three layers stack: 5.0 &plusmn; 0.10, 3.0 &plusmn; 0.05 and 2.0 &plusmn; 0.05. Find the worst-case and RSS tolerance on the 10.0 total.', '<p>Worst case = 0.10 + 0.05 + 0.05 = <b>0.20</b>. RSS = sqrt(0.01 + 0.0025 + 0.0025) = <b>%.3f</b>. If the specification is &plusmn;0.15, worst case fails and RSS passes, so check process capability.</p>' % math.sqrt(0.015))
LESSON_9C = up('robust-design-and-tolerancing', L9C, guided=GUIDED_9C, independent=INDEP_9C, downloads=DL('design', 'the tolerance stack, loss function and signal-to-noise table.'))
LESSONS = [LESSON_9A, LESSON_9B, LESSON_9C]
