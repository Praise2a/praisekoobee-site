"""Yellow Belt deep lessons, batch 6: improvement techniques (V.A), keeping the gain (V.B), defects vs defective units (I.E), choosing projects (II.A).
Original wording, invented Prairie Works data. Every number in the text is computed here."""
import statistics as st
import numpy as np
from yc_base import *
import figs
import shipments as SH
from ydeep5 import PRAC, guided, indep
from ydeep6 import up, DIFT, PROFIT, OEE
from ydeep7 import bars_svg
GFW = '<a href="/frameworks/g-framework/">G-Framework</a>'
DL = '<div class="ss-callout"><h3>Download for this lesson</h3><p><a href="/six-sigma-sensei/yellow-belt/downloads/improve-and-select/improve-and-select-workbook.xlsx" download>Excel workbook</a>: the changeover tasks before and after, the 20 changeovers with control limits, the defect counts, and the project scoring matrix.</p></div>'

# ======================================================= V.A improvement techniques: SMED on the slitter
TASKS = [('Find and fetch the next knife set', 6, 'external'), ('Wait for the crane', 5, 'external'), ('Stop line and strip coil', 7, 'internal'), ('Remove old knives', 9, 'internal'), ('Fit and space new knives', 12, 'internal'), ('Trial cut and adjust', 6, 'internal')]
BEFORE = sum(t for _, t, _ in TASKS); EXT = sum(t for _, t, k in TASKS if k == 'external')
AFTER = BEFORE - EXT - 4    # externals prepared while running (-11) and a quick-release knife clamp saves 4 more internal minutes
assert BEFORE == 45 and AFTER == 30
CHG_WEEK = 14; SAVED_MIN = (BEFORE - AFTER) * CHG_WEEK; SAVED_H = SAVED_MIN / 60; RATE_T = 38.0; MARGIN = 324.0
EXTRA_T = SAVED_H * RATE_T
F_SMED = bars_svg('Changeover time before and after', ['Before', 'After SMED'], [BEFORE, AFTER], 'Two bars: the slitter changeover took %d minutes before the work and %d minutes after. The external tasks, fetching knives and booking the crane, moved to run time, and a quick-release clamp shortened the knife change.' % (BEFORE, AFTER), 'Minutes')
L5A = (h('A case from the slitter: shorten the changeover, then decide what the time is worth') + p('The slitter changes knife sets %d times a week and each changeover takes %d minutes with the line stopped. The team splits every task into <b>internal</b> (the line must be stopped) and <b>external</b> (can be done while it runs).' % (CHG_WEEK, BEFORE))
    + tbl('Changeover tasks (%s)' % SIM, ['Task', 'Minutes', 'Type'], [(n, t, k) for n, t, k in TASKS] + [('Total', BEFORE, '')])
    + p('Fetching knives and waiting for the crane are external: do them before the line stops. That alone removes <b>%d minutes</b>. A quick-release clamp on the knife shaft saves another 4 on the internal work. The changeover falls from %d to <b>%d minutes</b>.' % (EXT, BEFORE, AFTER))
    + F_SMED
    + h('Improve in small, checked steps') + tbl('Plan, do, check, act', ['Step', 'On the slitter'], [('Plan', 'Predict: moving external tasks cuts 11 minutes. Decide how to measure: stopwatch from last good cut to first good cut'), ('Do', 'Run it on one shift for one week'), ('Check', 'Compare the stopwatch times with the old 45. Did the external tasks really move?'), ('Act', 'If it worked, write it into the changeover standard and roll out; if not, find out why and plan again')])
    + p('Other techniques the Yellow Belt will meet: <b>5S</b> (sort, set in order, shine, standardise, sustain) so knives and tools have a place; <b>standard work</b> so every crew changes over the same way; <b>mistake-proofing</b> (the last lesson); and <b>visual controls</b> so a problem shows at a glance.')
    + h('What is the saved time worth?') + p('Fifteen minutes saved on %d changeovers is %.1f hours a week. At %.0f t/h that is up to %.0f tonnes of capacity. <b>Capacity is not profit.</b> If a customer will buy the extra tonnes, each one earns the contribution margin (selling price less variable cost) of about $%.0f a tonne, or about $%s a week. If no one will, the saving is the cost of the crew time you do not need to pay for, and the margin is zero.' % (CHG_WEEK, SAVED_H, RATE_T, EXTRA_T, MARGIN, format(int(round(EXTRA_T * MARGIN, -1)), ',')))
    + PRAC('Changeover time is a setup loss in the ' + OEE + '. The ' + PROFIT + ' case separates the gain from extra tonnes, which needs a customer, from the gain from lower cost.'))
GUIDED_A = guided(('Step 1. Time the current changeover and list every task.|', ['Video or watch one changeover. Note when the line stops and starts.']), ('Step 2. Mark each task internal or external.|', ['Ask of each task: could it be done with the line running?']), ('Step 3. Move externals out and shorten internals.|', ['Prepare tools and materials beforehand. Replace bolts with clamps where possible.']), ('Step 4. Check, then write it down.|', ['Time the new method for a week. If the new time holds, update the standard.']))
INDEP_A = indep('A bakery oven changes pans between products in 30 minutes, 8 times a week. Preparing the next trays (6 minutes) and fetching the oven mitts and cart (4 minutes) are done with the oven stopped. What is the best first step and how much time does it save per week?', '<p>Both are external: do them while the oven is still baking the previous product. That removes 10 minutes from each changeover: 10 &times; 8 = 80 minutes a week, about 1.3 hours. Then look at the internal 20 minutes.</p>')
LESSON_A = up('improvement-techniques', L5A, guided=GUIDED_A, independent=INDEP_A, downloads=DL)

# ======================================================= V.B keeping the gain: individuals chart and control plan
rng = np.random.default_rng(81)
CT = [round(float(x), 1) for x in rng.normal(30.0, 1.6, 20)]
CT[14] = 37.5
MEAN = st.mean(CT); MR = [abs(CT[i] - CT[i - 1]) for i in range(1, 20)]; MRBAR = st.mean(MR)
UCL = MEAN + 2.66 * MRBAR; LCL = MEAN - 2.66 * MRBAR
OUT = [i + 1 for i, v in enumerate(CT) if v > UCL or v < LCL]
assert OUT == [15], OUT
def ctrl_svg():
    x0, y0, x1, y1 = 56, 20, 520, 230; n = 20; yl, yh = 22.0, 40.0
    px = lambda i: x0 + 10 + i * (x1 - x0 - 20) / (n - 1); py = lambda v: y1 - (v - yl) / (yh - yl) * (y1 - y0 - 10)
    s = figs._axes(x0, y0, x1, y1, 'Changeover number', 'Minutes')
    for v, lab, dash in ((UCL, 'UCL %.1f' % UCL, '5 4'), (MEAN, 'mean %.1f' % MEAN, ''), (LCL, 'LCL %.1f' % LCL, '5 4')):
        s += '<line x1="%d" y1="%.1f" x2="%d" y2="%.1f" stroke="%s" %s/><text x="%d" y="%.1f" fill="%s" font-size="12" text-anchor="end">%s</text>' % (x0, py(v), x1, py(v), figs.MUTED, ('stroke-dasharray="%s"' % dash) if dash else '', x1 - 4, py(v) - 5, figs.INK, lab)
    s += '<polyline fill="none" stroke="%s" stroke-width="1.5" points="%s"/>' % (figs.INK, ' '.join('%.1f,%.1f' % (px(i), py(v)) for i, v in enumerate(CT)))
    for i, v in enumerate(CT): s += '<circle cx="%.1f" cy="%.1f" r="%d" fill="%s"/>' % (px(i), py(v), 6 if (i + 1) in OUT else 3.5, '#E5604D' if (i + 1) in OUT else figs.INK)
    for i in (0, 4, 9, 14, 19): s += '<text x="%.1f" y="%d" fill="%s" font-size="11.5" text-anchor="middle">%d</text>' % (px(i), y1 + 14, figs.MUTED, i + 1)
    return figs._wrap(s, 'Changeover time after SMED, 20 changeovers', 'Twenty changeover times in minutes with the centre line at %.1f and limits at %.1f and %.1f. Nineteen points sit inside the limits and scatter around the line. Changeover 15, %.1f minutes, is above the upper limit and is marked.' % (MEAN, LCL, UCL, CT[14]))
F_CC = ctrl_svg()
L5B = (h('A case from the slitter: has the gain held?') + p('The new changeover standard is in. The team now times every changeover and plots it. Twenty changeovers after the change:')
    + F_CC
    + p('The chart has three lines: the <b>centre line</b> (mean %.1f min) and two <b>control limits</b> placed at the mean plus and minus 2.66 times the average moving range (%.2f min), a standard rule for an individuals chart. Points inside the limits are ordinary variation. <b>Changeover 15 at %.1f minutes is outside.</b> That is a special cause and deserves a question: what was different? (In the story, the crane was down and the old knife set was not back on its rack.)' % (MEAN, MRBAR, CT[14]))
    + p('The limits come from the process, not from a target. A control chart tells you whether the process is stable. It does not say whether it meets the customer\'s need. A stable process can still be too slow.')
    + h('The control plan: who does what when the chart signals') + tbl('Control plan for the changeover standard', ['What is controlled', 'How measured', 'How often', 'Who', 'If out of control'], [('Changeover time', 'Stopwatch, last good cut to first good cut', 'Every changeover', 'Crew lead', 'Note the cause on the log, tell the supervisor'), ('External tasks done before stop', 'Checklist tick', 'Every changeover', 'Crew lead', 'Review at shift handover'), ('Knife rack complete', '5S audit', 'Weekly', 'Area lead', 'Fix before next changeover'), ('The standard itself', 'Review against the chart', 'Quarterly', 'Process owner', 'Update the standard, retrain')])
    + p('Gains slip when no one looks. A control plan names the measure, the frequency, the owner and the reaction before the project team leaves. Without the owner and the reaction, a chart is a wall decoration.')
    + PRAC('The G-Framework\'s sustainment gate asks for this plan before a project closes. A ' + PROFIT + ' case should count the gain only after it has held for a stated period.'))
GUIDED_B = guided(('Step 1. Collect at least 20 results in time order.|', ['Fewer than 20 gives shaky limits.']), ('Step 2. Find the mean and the moving ranges.|', ['A moving range is the absolute difference between neighbouring points. Average them.']), ('Step 3. Compute the limits.|', ['Upper = mean + 2.66 times the average moving range. Lower = mean minus the same.']), ('Step 4. Write the reaction plan.|', ['For each signal: who is told, what is checked, what is written down.']))
INDEP_B = indep('A hospital kitchen plots daily plate waste (kg). Mean 12.0 kg, average moving range 1.5 kg. What are the control limits, and is a day with 17 kg a signal?', '<p>Limits: 12.0 &plusmn; 2.66 &times; 1.5 = 12.0 &plusmn; 4.0, so 8.0 to 16.0 kg. A day with 17 kg is above the upper limit: a signal. Look at that day: a special event, a menu change, a mis-count.</p>')
LESSON_B = up('keeping-the-gain', L5B, guided=GUIDED_B, independent=INDEP_B, downloads=DL)

# ======================================================= I.E defects vs defective units: add a figure and the 'second look'
S = SH.S
F_DEF = bars_svg('Defects against defective shipments', ['Defects', 'Defective shipments'], [S['defects'], S['defective']], 'Two bars from the same 200 shipments: %d defects and %d defective shipments. They differ because three shipments had more than one problem.' % (S['defects'], S['defective']), 'Count')
MULTI = sum(1 for v in SH.FAIL.values() if len(v) > 1)
L1E = (h('A second look at the shipments') + F_DEF
    + p('Three counts answer three different questions. <b>%d defects</b> says how many things went wrong. <b>%d defective shipments</b> says how many customers got a problem. <b>%d opportunities</b> (200 shipments &times; 4 checks) lets you compare with another process that has a different number of checks.' % (S['defects'], S['defective'], 800))
    + tbl('Four measures from the same data', ['Measure', 'Calculation', 'Result'], [('Percent defective', '%d / 200' % S['defective'], '%.1f%%' % S['pct']), ('First-pass yield', '(200 - %d) / 200' % S['defective'], '%.1f%%' % S['fpy']), ('Defects per unit (DPU)', '%d / 200' % S['defects'], '%.3f' % S['dpu']), ('Defects per million opportunities (DPMO)', '%d / 800 &times; 1,000,000' % S['defects'], '{:,}'.format(round(S['dpmo'])))])
    + p('%d shipments had more than one defect. Counting defects overstates the number of unhappy customers; counting shipments hides the second problem on the same shipment. Report the one that answers the question being asked, and say which it is.' % MULTI)
    + PRAC('The same distinction matters in the ' + OEE + ': a unit rejected for two reasons is one reject, but two lines on the loss tree. Say which you are counting.'))
GUIDED_E = guided(('Step 1. Decide what a unit is.|', ['A shipment, a tube, a claim form. Write it down.']), ('Step 2. Count defective units.|', ['A unit is defective if it has at least one defect.']), ('Step 3. Count defects and opportunities.|', ['Defects can be more than defective units. Opportunities are units times checks.']), ('Step 4. Compute the four measures.|', ['Percent defective, first-pass yield, DPU, DPMO.']))
INDEP_E = indep('A lab runs 500 samples, each with 3 tests. There are 20 failed tests across 16 samples. Find percent defective, DPU and DPMO.', '<p>Percent defective: 16 / 500 = 3.2%. DPU: 20 / 500 = 0.04. Opportunities: 500 &times; 3 = 1,500, DPMO = 20 / 1,500 &times; 1,000,000 = 13,333.</p>')
LESSON_E = up('defects-and-defective-units', L1E, guided=GUIDED_E, independent=INDEP_E, downloads=DL)

# ======================================================= II.A choosing projects and people: scoring matrix
CRIT = [('Safety, quality, cost, delivery or people impact', 0.35), ('Business case strength', 0.25), ('Effort and time to complete', 0.20), ('Data available now', 0.10), ('Sponsor support', 0.10)]
CAND = [('Guide roll alignment standard', [9, 8, 8, 9, 8]), ('Slitter changeover (SMED)', [7, 8, 7, 8, 9]), ('Weld seam sensor drift', [8, 6, 4, 5, 6]), ('Certificate errors at dispatch', [6, 5, 9, 9, 7]), ('Warehouse relayout', [5, 4, 2, 3, 4]), ('New ERP report', [3, 3, 3, 5, 4])]
SC = sorted([(n, sum(w * s for (_, w), s in zip(CRIT, v))) for n, v in CAND], key=lambda x: -x[1])
assert abs(sum(w for _, w in CRIT) - 1) < 1e-9
F_PROJ = bars_svg('Weighted project scores', [n.split(' ')[0] + ' ' + n.split(' ')[1] for n, _ in SC], [round(v, 2) for _, v in SC], 'Six candidate projects ranked by weighted score out of 10: %s.' % ', '.join('%s %.2f' % (n.lower(), v) for n, v in SC), 'Score')
L2A = (h('A case from the mill: six ideas, two places on the team') + p('The plant has six candidate projects and capacity for two Yellow Belt projects this quarter. Each is scored 1 to 10 on five criteria. The weights add to 1.')
    + tbl('Criteria and weights', ['Criterion', 'Weight'], [(n, w) for n, w in CRIT])
    + tbl('Scores (%s)' % SIM, ['Project'] + ['C%d' % (i + 1) for i in range(5)] + ['Weighted score'], [(n,) + tuple(v) + ('%.2f' % dict(SC)[n],) for n, v in CAND])
    + F_PROJ
    + p('The two highest are <b>%s</b> (%.2f) and <b>%s</b> (%.2f). The warehouse relayout and the ERP report score low because the impact is vague, the effort is large and no data exists yet. A low score does not mean a bad idea; it means it is not ready or not the best use of this quarter.' % (SC[0][0].lower(), SC[0][1], SC[1][0].lower(), SC[1][1]))
    + p('A project should enter the funnel only with a business case tied to <b>safety, quality, cost, delivery or people</b>. If it cannot be tied to one, it is a preference, not a project. Check also the goal is a measurable outcome, the scope fits in a quarter, and the process owner agrees.')
    + h('Choosing the people') + tbl('Who to ask', ['Role', 'What to look for'], [('Project lead (Yellow Belt)', 'Works in the process, has time, respected by the crew'), ('Process owner', 'Has the authority to change the process and the budget for small changes'), ('Team members', 'Each step of the process represented, including the night shift'), ('Sponsor', 'Senior enough to clear obstacles, interested enough to ask questions')])
    + p('Match the person to the work, not the title. The best team has someone who does the job every day.')
    + PRAC('The ' + DIFT + ' ranks downtime candidates by frequency and duration, and its output is an input to this scoring. A ' + PROFIT + ' case replaces the guess in the "business case" criterion with dollars. The ' + GFW + ' gate G0 and G1 decide which scored ideas become funded projects.'))
GUIDED_P = guided(('Step 1. List the candidates.|', ['One line each. No solutions, just the problem and the process it sits in.']), ('Step 2. Agree the criteria and weights before scoring.|', ['If you weigh after seeing the scores you will tune the answer.']), ('Step 3. Score independently, then compare.|', ['Each person scores alone. Discuss the biggest differences.']), ('Step 4. Test the top two against the funnel rule.|', ['Is the benefit tied to safety, quality, cost, delivery or people? Who owns the process?']))
INDEP_P = indep('A school office weights impact 0.5, effort 0.3 and data 0.2. Project X scores 8, 4, 6. Project Y scores 6, 8, 7. Which ranks higher?', '<p>X: 0.5&times;8 + 0.3&times;4 + 0.2&times;6 = 4.0 + 1.2 + 1.2 = 6.4. Y: 0.5&times;6 + 0.3&times;8 + 0.2&times;7 = 3.0 + 2.4 + 1.4 = 6.8. Y ranks higher: its smaller impact is outweighed by easier effort and better data.</p>')
LESSON_P = up('choosing-projects-and-people', L2A, guided=GUIDED_P, independent=INDEP_P, downloads=DL)

LESSONS = [LESSON_A, LESSON_B, LESSON_E, LESSON_P]
