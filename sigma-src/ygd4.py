"""Green Belt deep lessons, batch G4a (Improve): designed experiments (V.A), pilot (V.B), SMED (V.C), pull and mistake-proofing (V.C).
Original wording, invented Prairie Works data. Every number in the text is computed here."""
import itertools
import numpy as np
from scipy import stats as ss
import green_course as G
from yc_base import *
import figs
from ydeep5 import PRAC, guided, indep
from ydeep7 import bars_svg
from ygd1 import up, DIFT, PROFIT, GFW, OEE
LINK = '/six-sigma-sensei/green-belt/downloads/improve/green-improve-workbook.xlsx'
def DL(what): return '<div class="ss-callout"><h3>Download for this lesson</h3><p><a href="%s" download>Excel workbook</a>: %s</p></div>' % (LINK, what)

from ygcc import cc_svg

# ============ V.A designed experiment: 2^3 with two replicates, scrap % on the coater
rng = np.random.default_rng(301)
FACT = ['Line speed', 'Air-knife pressure', 'Bath temperature']; RUNS = list(itertools.product([-1, 1], repeat=3))
TRUE = lambda a, b, c: 4.0 - 0.6 * a - 1.2 * b + 0.2 * c + 0.9 * a * b
Y = np.array([[round(float(TRUE(*r) + rng.normal(0, 0.35)), 2) for _ in range(2)] for r in RUNS])
ym = Y.mean(axis=1); X = np.array(RUNS, dtype=float)
def eff(cols): return float(np.mean([ym[i] * np.prod([X[i, c] for c in cols]) for i in range(8)]) * 2)
EFFS = {'Line speed (A)': eff([0]), 'Air-knife pressure (B)': eff([1]), 'Bath temperature (C)': eff([2]), 'A x B': eff([0, 1]), 'A x C': eff([0, 2]), 'B x C': eff([1, 2]), 'A x B x C': eff([0, 1, 2])}
MSE = float(np.mean([np.var(Y[i], ddof=1) for i in range(8)])); SE_EFF = float(np.sqrt(4 * MSE / 16)); TC = ss.t.ppf(0.975, 8)
PV = {k: float(2 * ss.t.sf(abs(v) / SE_EFF, 8)) for k, v in EFFS.items()}
assert PV['Air-knife pressure (B)'] < 0.05 and PV['A x B'] < 0.05 and PV['Bath temperature (C)'] > 0.05
BEST = min(((TRUE(a, b, c)), (a, b, c)) for a, b, c in RUNS)
CELL = {(a, b): float(np.mean([ym[i] for i, r in enumerate(RUNS) if r[0] == a and r[1] == b])) for a in (-1, 1) for b in (-1, 1)}
F_EF = bars_svg('Size of each effect on scrap, percentage points', ['B pressure', 'A x B', 'A speed', 'C temp', 'A x C', 'B x C', 'ABC'], [round(abs(EFFS[k]), 2) for k in ['Air-knife pressure (B)', 'A x B', 'Line speed (A)', 'Bath temperature (C)', 'A x C', 'B x C', 'A x B x C']], 'Absolute size of seven effects from 16 coater runs. Air-knife pressure is largest at %.2f points and the speed-by-pressure interaction is second at %.2f. Bath temperature and the other interactions are small relative to the noise (standard error of an effect %.2f).' % (abs(EFFS['Air-knife pressure (B)']), abs(EFFS['A x B']), SE_EFF), 'Points')
L5A = (h('A case from the coater: change factors together, on purpose') + p('Three factors, each at a low and a high setting: line speed, air-knife pressure and bath temperature. A <b>full factorial</b> runs all 2 &times; 2 &times; 2 = 8 combinations. Each ran twice in random order: 16 coils, scrap percent recorded (%s).' % SIM)
    + tbl('Design matrix and results', ['Run', 'Speed', 'Pressure', 'Temp', 'Scrap, rep 1', 'Scrap, rep 2', 'Mean'], [(i + 1, '+' if r[0] > 0 else '-', '+' if r[1] > 0 else '-', '+' if r[2] > 0 else '-', '%.2f' % Y[i, 0], '%.2f' % Y[i, 1], '%.2f' % ym[i]) for i, r in enumerate(RUNS)])
    + p('An <b>effect</b> is the average response at a factor\u2019s high setting minus the average at its low setting. Replicates give a pure-error estimate: the standard error of an effect here is %.2f points, so an effect needs to be larger than about %.2f (t of %.2f with 8 degrees of freedom) to be called real.' % (SE_EFF, TC * SE_EFF, TC))
    + tbl('Effects (%s)' % SIM, ['Term', 'Effect, points', 'p-value', 'Verdict'], [(k, '%+.2f' % v, '%.4f' % PV[k] if PV[k] >= 0.0001 else '< 0.0001', 'Real' if PV[k] < 0.05 else 'Not distinguishable from noise') for k, v in EFFS.items()])
    + F_EF
    + p('<b>Interaction.</b> The effect of speed depends on pressure. Average scrap by combination: at low pressure, %.2f percent at low speed and %.2f at high speed; at high pressure, %.2f at low speed and %.2f at high speed. At low pressure, speeding up cuts scrap by %.1f points; at high pressure it adds %.1f. The same change of speed does opposite things depending on pressure, and changing one factor at a time would have missed it.' % (CELL[(-1, -1)], CELL[(1, -1)], CELL[(-1, 1)], CELL[(1, 1)], CELL[(-1, -1)] - CELL[(1, -1)], CELL[(1, 1)] - CELL[(-1, 1)]))
    + p('<b>Decision.</b> Run at high pressure; with high pressure, speed matters less, so choose it for throughput. Confirm with a few coils at the chosen setting before changing the standard. Bath temperature can be set for cost. A factorial finds the settings; it does not tell you why the interaction exists.')
    + PRAC('A confirmed setting from an experiment is the strongest evidence you can bring to a ' + GFW + ' gate: it shows cause, not only association.'))
GUIDED_A = guided(('Step 1. Choose factors and two levels each.|', ['Levels should be far enough apart to matter, within safe operating limits.']), ('Step 2. Write the design in random run order.|', ['Randomise to keep drift from lining up with a factor.']), ('Step 3. Compute effects and the noise.|', ['Effect = high average minus low average. Replicates give the noise.']), ('Step 4. Look for interactions before choosing settings.|', ['Plot the four corner averages for the two factors involved.']))
INDEP_A = indep('A bakery tests oven temperature (low, high) and dough rest time (short, long) for loaf height. Corner averages in cm: low-short 9.0, low-long 9.2, high-short 9.1, high-long 10.6. Is there an interaction and what do you choose?', '<p>Rest time effect at low temperature: 9.2 &minus; 9.0 = 0.2. At high temperature: 10.6 &minus; 9.1 = 1.5. The effects differ a lot: an interaction. Longer rest only helps in a hot oven. Choose high temperature with long rest (10.6 cm). Check energy cost, and confirm with a few batches.</p>')
LESSON_A = up('main-effects-and-interactions', L5A, guided=GUIDED_A, independent=INDEP_A, downloads=DL('the 16-run design, effects and p-values, and the interaction table.'))

# ============ V.B pilot before rollout: pilot line vs control line, before and after
rng = np.random.default_rng(303)
PB = np.round(rng.normal(88.0, 0.9, 6), 1); PA = np.round(rng.normal(91.0, 0.9, 6), 1); CBb = np.round(rng.normal(88.4, 0.9, 6), 1); CAa = np.round(rng.normal(88.9, 0.9, 6), 1)
DID = float((PA.mean() - PB.mean()) - (CAa.mean() - CBb.mean()))
IMP_P = PA - PB; IMP_C = CAa - CBb; TT_DID = ss.ttest_ind(IMP_P, IMP_C, equal_var=False)
TONNES = 4200; MARGIN = 140.0; ROLL_COST = 85000; ROLL_LINES = 3
SAVE = DID / 100 * TONNES * MARGIN * 12; PAYB = ROLL_COST / (SAVE / 12)
assert TT_DID.pvalue < 0.05 and DID > 1.0
F_PI = bars_svg('Weekly yield, percent: before and after', ['Pilot before', 'Pilot after', 'Control before', 'Control after'], [round(float(x.mean()), 1) for x in (PB, PA, CBb, CAa)], 'Average weekly yield over six weeks in each period. The pilot line rises from %.1f to %.1f percent. The control line, which did not get the change, moves from %.1f to %.1f. The pilot gain beyond the control gain is %.1f points.' % (PB.mean(), PA.mean(), CBb.mean(), CAa.mean(), DID), 'Yield %')
L5B = (h('A case from slitting: a pilot is an experiment, so give it a control') + p('The change: new edge-guide settings. Pilot on Line 3, leave Line 1 as the control. Six weeks of weekly yield before and six after on both (%s).' % SIM)
    + F_PI
    + p('Pilot gain %.1f points. Control gain %.1f points (the plant got a little better anyway). The honest estimate of the effect is the <b>difference of the differences</b>: <b>%.1f points</b>. A Welch t-test on the six weekly improvements per line gives p = %.4f.' % (PA.mean() - PB.mean(), CAa.mean() - CBb.mean(), DID, TT_DID.pvalue))
    + p('Business case at rollout: %.1f points of yield on %d tonnes a month at a contribution margin of $%d a tonne is $%s a year. Rollout cost is $%s for %d lines, so payback is about %.1f months.' % (DID, TONNES, MARGIN, '{:,.0f}'.format(SAVE), '{:,.0f}'.format(ROLL_COST), ROLL_LINES, PAYB))
    + tbl('A go or no-go sheet', ['Question', 'Answer for this pilot'], [('Did the pilot beat the control by the agreed amount?', 'Yes: %.1f points against a target of 1.0' % DID), ('Is it sustained, not a first-week effect?', 'Check weeks 4 to 6 separately before approval'), ('Any new problem caused?', 'Track quality claims and safety'), ('Can the other lines run it without special help?', 'Test on a second shift crew'), ('What stops the rollout?', 'A fall in yield below target for two weeks')])
    + p('Plan the pilot before you run it: what is measured, how long, what counts as success, who decides, how it is undone. A pilot without a control tells you what happened, not what the change did.')
    + PRAC('A pilot is the evidence at the ' + GFW + ' gate between improvement and rollout, and the numbers feed the ' + PROFIT + ' payback.'))
GUIDED_B = guided(('Step 1. Pick the pilot and a comparable control.|', ['Same product mix and crew pattern if you can.']), ('Step 2. Agree the success measure and the threshold beforehand.|', ['"At least 1.0 point of yield, held for four of six weeks."']), ('Step 3. Compute the difference of differences.|', ['(Pilot after minus pilot before) minus (control after minus control before).']), ('Step 4. Put the rollout cost beside the saving.|', ['Payback in months and the downside if the gain fades.']))
INDEP_B = indep('A hospital pilots a new discharge checklist on ward A (average discharge time fell from 5.2 to 4.4 hours) with ward B as control (5.0 to 4.8 hours). What did the checklist do?', '<p>Ward A improved 0.8 hours, ward B 0.2 hours. The checklist effect is about 0.8 &minus; 0.2 = <b>0.6 hours</b>, not 0.8. Check the variability week to week before claiming it, and that the wards treat similar cases.</p>')
LESSON_B = up('pilot-before-rollout', L5B, guided=GUIDED_B, independent=INDEP_B, downloads=DL('the weekly yields, difference of differences and payback.'))

# ============ V.C SMED
EL = [('Walk to the tool store and fetch dies', 6, 'int', 'ext'), ('Warm the new die', 9, 'int', 'ext'), ('Remove clamp bolts (12)', 7, 'int', 'int'), ('Swap the die', 8, 'int', 'int'), ('Adjust gauges by trial', 12, 'int', 'int'), ('First-piece inspection', 6, 'int', 'int')]
BEFORE = sum(e[1] for e in EL); AFTER_EXT = sum(e[1] for e in EL if e[3] == 'int')
SIMP = AFTER_EXT - 4 - 9  # quick-release clamps save 4 min; preset gauges save 9 of 12 adjustment minutes
CPW = 14; CMIN = 38.0; SAVE_MIN = BEFORE - SIMP
ANNUAL = SAVE_MIN * CPW * 50 * CMIN / 1.0
assert BEFORE == 48 and AFTER_EXT == 33 and SIMP == 20
F_SM = bars_svg('Changeover minutes after each SMED stage', ['Before', 'Move outside', 'Quick clamps', 'Preset gauges'], [BEFORE, AFTER_EXT, AFTER_EXT - 4, SIMP], 'Changeover time at each stage: %d minutes now, %d after moving die fetch and warming outside the stoppage, %d after quick-release clamps replace twelve bolts, and %d after the gauges are preset so no trial adjustment is needed.' % (BEFORE, AFTER_EXT, AFTER_EXT - 4, SIMP), 'Minutes')
L5C = (h('A case from the press line: SMED, one stage at a time') + p('Changeover is a 48 minute stoppage, 14 times a week. Record every element, then sort it: <b>internal</b> work needs the machine stopped; <b>external</b> work can be done while it runs.')
    + tbl('Changeover elements (%s)' % SIM, ['Element', 'Minutes', 'Today', 'After stage 1'], [(n, m, a.replace('int', 'Internal').replace('ext', 'External'), b.replace('int', 'Internal').replace('ext', 'External')) for n, m, a, b in EL])
    + p('<b>Stage 1</b>: fetch and warm the next die while the machine runs, so %d minutes of internal time become external. The stoppage drops from %d to %d minutes. <b>Stage 2</b>: quick-release clamps cut 4 minutes. <b>Stage 3</b>: preset gauges cut 9 of the 12 minutes of trial adjustment. The stoppage is now <b>%d minutes</b>, a saving of %d minutes a change.' % (BEFORE - AFTER_EXT, BEFORE, AFTER_EXT, SIMP, SAVE_MIN))
    + F_SM
    + p('Value: %d minutes &times; %d changes a week &times; 50 weeks = %s minutes a year of press time, worth $%s at $%.0f a minute of contribution. Check that the press can actually sell the minutes (see the constraint rule in the Theory of Constraints course); if it cannot, the saving shows up as smaller batches and shorter lead time, not as extra output.' % (SAVE_MIN, CPW, '{:,.0f}'.format(SAVE_MIN * CPW * 50), '{:,.0f}'.format(ANNUAL), CMIN))
    + PRAC('Changeover time is the setup loss in the availability part of ' + OEE + '. Video a changeover with the crew, then sort the elements together.'))
GUIDED_C = guided(('Step 1. Time every element of the changeover.|', ['Video helps. Record who does what.']), ('Step 2. Sort each element: internal or external.|', ['Ask: can it happen while the machine runs?']), ('Step 3. Move externals out, then simplify internals.|', ['Quick clamps, presets, checklists, standard positions.']), ('Step 4. Standardise and re-time.|', ['A changeover checklist with target times, reviewed monthly.']))
INDEP_C = indep('A pharmacy changes a compounding line between products in 30 minutes: 8 to clean (internal), 10 to fetch and label ingredients (done during the stoppage today), 12 to verify. Which elements can move outside and what is the new time?', '<p>Fetching and labelling ingredients (10 minutes) can be done while the previous batch runs. New stoppage: 30 &minus; 10 = 20 minutes. Next: verification could be shortened by a prepared checklist; cleaning by a validated quick method.</p>')
LESSON_C = up('cut-the-changeover', L5C, guided=GUIDED_C, independent=INDEP_C, downloads=DL('the changeover element sort and the annual value calculation.'))

# ============ V.C pull and mistake-proofing
DEM = 120; LEAD = 0.5; SAFE = 0.25; CONT = 20; N_K = int(np.ceil(DEM * (LEAD * (1 + SAFE)) / CONT))
import fmea_kit as fk, fmea_cases as FC
MP = [('Wrong label printed', 9, 4, 3), ('Missing edge guard', 7, 6, 4), ('Reversed coil', 8, 3, 6)]
RPN_B = [s * o * d for _, s, o, d in MP]; RPN_A = [s * 1 * 2 for _, s, o, d in MP]
assert N_K == 4
F_RP = bars_svg('Risk priority number, before and after mistake-proofing', [m[0] for m in MP], RPN_B, 'Risk priority numbers (severity times occurrence times detection) for three error types today. After each fix the occurrence falls to 1 and detection to 2, so the new numbers are %s.' % ', '.join(str(x) for x in RPN_A), 'RPN')
L5D = (h('A case from the packing line: how many kanban cards?') + p('A pull system replaces a schedule with a signal: the downstream process takes from a small stock, and an empty container tells the upstream process what to make. Kanban cards or empty bins limit the work in process.')
    + p('<b>Number of cards</b> = demand during the replenishment lead time, plus a safety allowance, divided by the container size: N = D &times; L &times; (1 + s) / C = %d per hour &times; %.1f hours &times; %.2f / %d = %.1f, round up to <b>%d cards</b>.' % (DEM, LEAD, 1 + SAFE, CONT, DEM * LEAD * (1 + SAFE) / CONT, N_K))
    + p('Shorten the lead time (see the changeover lesson) and the same demand needs fewer cards. If cards keep running out, the lead time is longer than you assumed; if cards pile up, the demand is lower.')
    + h('Mistake-proofing (poka-yoke)') + p('Fix the process so the error cannot happen (a fixture that only fits one way) or is caught the moment it happens (a sensor). Warnings and training are weaker. Rank errors with the same RPN idea as FMEA: severity &times; occurrence &times; detection.')
    + fk.html('Error-proofing FMEA, packing line', FC.GREEN, SIM) + p('The worksheet shows each error with its effect, cause and today\'s controls, the fix chosen, and the scores after the fix. In every case the fix lowers occurrence to 1 and detection to 2; severity does not change, because a fixture changes how often the error happens, not how bad it is.')
    + F_RP
    + p('Attack the highest number first: the reversed coil, then the label. A mistake-proofing fix that is easy to defeat will be defeated; test it with the operators.')
    + PRAC('Pull signals and error-proofing are two of the cheapest items in a ' + PROFIT + ' improvement plan: low capital, quick to test.'))
GUIDED_D = guided(('Step 1. Choose the item and the container size.|', ['A size one person can move, close to what the customer takes at once.']), ('Step 2. Measure demand and replenishment time.|', ['Time from empty container to full container back.']), ('Step 3. Compute cards and add a safety allowance.|', ['Start with 25 percent and reduce as the process steadies.']), ('Step 4. Mistake-proof the worst errors.|', ['Rank by RPN; prefer prevention over detection.']))
INDEP_D = indep('A restaurant kitchen restocks sauce in 2-litre tubs. Usage is 6 tubs an hour, refill time is 20 minutes, safety allowance 20 percent. How many tubs on the pull loop?', '<p>N = 6 &times; (20/60) &times; 1.2 / 1 = 2.4 tubs, round up to <b>3 tubs</b>. Cutting the refill time to 10 minutes would need 1.2, so 2 tubs.</p>')
L5D += '<div class="ss-callout"><h3>Template for your own FMEA</h3><p><a href="/six-sigma-sensei/downloads/fmea-template/fmea-template.xlsx" download>Excel FMEA template</a>: a blank worksheet with the RPN calculated, a filled example with a chart, rating scales and a short how-to.</p></div>'
LESSON_D = up('pull-systems-and-mistake-proofing', L5D, guided=GUIDED_D, independent=INDEP_D, downloads=DL('the kanban card calculation and the RPN table.'))
LESSONS = [LESSON_A, LESSON_B, LESSON_C, LESSON_D]
