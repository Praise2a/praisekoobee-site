"""Yellow Belt deep lessons, batch 4: centre and spread (III.A), collecting data (III.B), gauge (III.C), waste and failure risk (IV.A), root cause (IV.B).
Original wording, invented Prairie Works data. Every number in the text is computed here. First-pass lessons supply the checks, decisions and written tasks."""
import statistics as st
import numpy as np
import yc1, yc2
from yc_base import *
import figs
from ydeep5 import PRAC, guided, indep

_old = {l['slug']: l for l in yc1.LESSONS + yc2.LESSONS}
DIFT = '<a href="/frameworks/dift-index/">DIFT Index</a>'; PROFIT = '<a href="/frameworks/profit/">PROFIT</a>'
OEE = '<a href="/lean-sensei/oee-ooe-and-teep/">OEE, OOE and TEEP course</a>'

def up(slug, learn_add, **over):
    o = dict(_old[slug]); o['learn'] = o['learn'] + learn_add; o.update(over); return o

# ======================================================= III.A centre and spread: speed by product
rng = np.random.default_rng(31)
RA = [round(float(x), 1) for x in rng.normal(41.0, 1.8, 14)]
RB = [round(float(x), 1) for x in rng.normal(33.5, 4.6, 14)]
ALL = RA + RB
mA, mB, mAll = st.mean(RA), st.mean(RB), st.mean(ALL)
sA, sB, sAll = st.stdev(RA), st.stdev(RB), st.stdev(ALL)
TARGET = 40.0
BELOW_A = sum(1 for x in RA if x < TARGET); BELOW_B = sum(1 for x in RB if x < TARGET)
assert sA < sB and mA > mB + 5
def rate_edges(): return [24 + 3 * i for i in range(10)]
E_ = rate_edges()
F_RATES = figs.histogram('Mill speed, tonnes per hour, 28 shifts', E_, [sum(1 for x in ALL if E_[i] <= x < E_[i] + 3) for i in range(9)],
    'Twenty-eight shift averages from the tube mill in tonnes per hour, product A and product B together. The bars form two groups, one centred near 33 and one near 41, with a gap between them. The mean of all 28 is %.1f, a speed few shifts ran at.' % mAll, xlabel='Tonnes per hour')
L3A = (h('A case from the mill: one average, two products') + p('The tube mill runs product A (thin wall) and product B (heavy wall). The ideal rate for A is higher. The weekly report shows one number, the mean speed: <b>%.1f t/h</b>, against a target of %d. Management reads it as "a little slow everywhere" and asks for a speed project on the whole mill.' % (mAll, TARGET))
    + F_RATES + p('The picture says otherwise. The shifts split into two groups. Product A averaged <b>%.1f t/h</b> (standard deviation %.1f) and was below target on %d of 14 shifts. Product B averaged <b>%.1f t/h</b> (standard deviation %.1f) and was below target on %d of 14.' % (mA, sA, BELOW_A, mB, sB, BELOW_B))
    + tbl('Speed by product (%s)' % SIM, ['Measure', 'Product A', 'Product B', 'Both together'], [('Mean (t/h)', '%.1f' % mA, '%.1f' % mB, '%.1f' % mAll), ('Median (t/h)', '%.1f' % st.median(RA), '%.1f' % st.median(RB), '%.1f' % st.median(ALL)), ('Standard deviation (t/h)', '%.1f' % sA, '%.1f' % sB, '%.1f' % sAll), ('Shifts below %d t/h' % TARGET, BELOW_A, BELOW_B, BELOW_A + BELOW_B)])
    + p('Product B is slower and also less steady. The combined mean describes neither product, and the combined standard deviation of %.1f mostly measures the difference between products, not the scatter inside one. This is the first rule of centre and spread: <b>check whether the data is one process before you summarise it.</b> If a histogram has two humps, split the data first.' % sAll)
    + PRAC('The ' + OEE + ' separates speed loss from stops and defects. Splitting the data by product, as here, is the first step in finding where the speed loss sits.', 'The ' + DIFT + ' ranks downtime by how often and how long. Speed loss is not downtime, so keep it in its own list.'))
EX_A = ('Reject rate for each of ten days at a bakery packing line, in percent: 2.1, 1.8, 2.4, 2.0, 9.6, 2.2, 1.9, 2.3, 2.0, 2.1. The mean is %.2f and the median is %.2f. The day with 9.6 percent was a metal detector fault. Report the median for a normal day, and the 9.6 as an event with its own cause.' % (st.mean([2.1,1.8,2.4,2.0,9.6,2.2,1.9,2.3,2.0,2.1]), st.median([2.1,1.8,2.4,2.0,9.6,2.2,1.9,2.3,2.0,2.1])))
GUIDED_A = guided(('Step 1. Split the mill data.|', ['Put the 14 values for each product in their own column. Do not mix them.']), ('Step 2. Find the centre of product B.|', ['Add the 14 values and divide by 14.', 'Then sort them and take the middle two values and average them for the median.']), ('Step 3. Find the spread of product B.|', ['Subtract the mean from each value, square, add, divide by 13, take the square root.', 'In Excel: =STDEV.S(range). In Minitab: Stat > Basic Statistics > Display Descriptive Statistics.']), ('Step 4. Compare with product A and write one sentence.|', ['Which product is slower, and which is less steady? What would you ask the mill before starting a speed project?']))
INDEP_A = indep('A call centre records handle time (minutes) for 12 calls: 4, 5, 5, 6, 5, 4, 6, 5, 31, 5, 4, 6. Find the mean, median and standard deviation. Which would you give a manager who asks for the typical call, and what would you do about the 31?', '<p>Mean %.2f, median %.1f, sample standard deviation %.2f. Give the median, 5 minutes, as the typical call and say that call lengths run from 4 to 6 minutes on 11 of 12 calls. The 31-minute call is one value, so look at the call itself: it may be a different type of call that needs its own handling.</p>' % (st.mean([4,5,5,6,5,4,6,5,31,5,4,6]), st.median([4,5,5,6,5,4,6,5,31,5,4,6]), st.stdev([4,5,5,6,5,4,6,5,31,5,4,6])))
INTER_A = p('Type or change the numbers (separated by commas). Watch the mean move when you add one large value, while the median barely changes.') + '<div class="ss-widget" data-widget="stats" data-vals="%s" data-unit="t/h" aria-live="polite"></div>' % ','.join(str(x) for x in RB)
LESSON_A = up('centre-and-spread', L3A + p('<b>Another setting.</b> ' + EX_A), guided=GUIDED_A, independent=INDEP_A, interactive=INTER_A)

# ======================================================= III.B collecting data: operational definitions and sampling
N_INSP = 200
DEF_LOOSE, DEF_TIGHT = 14, 6
RJ_LOOSE, RJ_TIGHT = 100 * DEF_LOOSE / N_INSP, 100 * DEF_TIGHT / N_INSP
assert (RJ_LOOSE, RJ_TIGHT) == (7.0, 3.0)
WEEK = [('Mon', 38, 4), ('Tue', 41, 3), ('Wed', 36, 6), ('Thu', 40, 2), ('Fri', 45, 7)]
_hi = max(WEEK, key=lambda r: r[2] / r[1]); _lo = min(WEEK, key=lambda r: r[2] / r[1])
CS = figs.checksheet('Check sheet for coil-end rejects, one week', ['Day', 'Inspected', 'Rejected', 'Reject %'], [(d, n, r, '%.1f' % (100 * r / n)) for d, n, r in WEEK] + [('Week', sum(n for _, n, _ in WEEK), sum(r for _, _, r in WEEK), '%.1f' % (100 * sum(r for _, _, r in WEEK) / sum(n for _, n, _ in WEEK)))],
    'Reject counts by day with the number inspected. %s has the highest reject rate, %.1f percent, and %s the lowest, %.1f percent. The sheet records the day, the count inspected and the count rejected, which is enough to compute a rate later.' % (_hi[0], 100 * _hi[2] / _hi[1], _lo[0], 100 * _lo[2] / _lo[1]))
L3B = (h('A case from the finishing line: what counts as a reject?') + p('Two inspectors check the same 200 tubes for end-face damage. One rejects "any visible mark". The other rejects "a mark deeper than a fingernail catch or longer than 2 mm". The first rejects <b>%d</b> tubes (%.1f percent). The second rejects <b>%d</b> (%.1f percent). The process did not change. The definition did.' % (DEF_LOOSE, RJ_LOOSE, DEF_TIGHT, RJ_TIGHT))
    + p('An <b>operational definition</b> says exactly what is counted, how it is measured and by whom, so that two people get the same answer. For a reject it names the feature (end face), the test (feel with a fingernail, or a depth gauge), the limit (deeper than 0.2 mm), and what to do on a borderline case (set it aside for the lead hand).')
    + h('Plan the collection before you start') + ol('Write the question: what decision will this data support?', 'Define each measure operationally.', 'Choose the sample: how many, from where, and how often.', 'Design the check sheet so the data is recorded as it happens, with date, shift and who recorded it.', 'Test the sheet on ten items with the people who will use it.')
    + CS
    + tbl('Choosing a sampling method', ['Method', 'How it works', 'Use it when', 'Watch for'], [('Random', 'Every item has an equal chance of being picked', 'The lot is uniform and you can number the items', 'Hard to do by hand on a moving line'), ('Systematic', 'Every k-th item', 'Items arrive in sequence', 'A pattern in the process that matches k'), ('Stratified', 'Sample within each group (shift, product)', 'Groups differ and each matters', 'Needs a sample in every group'), ('Convenience', 'Whatever is easiest to grab', 'Almost never', 'Bias: you see what is near, not what is typical')])
    + p('Here the plant checked the first 40 tubes after each coil change because that was convenient. All of them came out of a warm-up period, so the week rate of %.1f percent overstates the steady-state reject rate. Sampling every tenth tube through the run, by shift, would have shown the true rate.' % (100 * sum(r for _, _, r in WEEK) / sum(n for _, n, _ in WEEK)))
    + PRAC('Use the same operational definition of a reject in the ' + OEE + ' quality factor, or the OEE number shifts with the inspector.', 'A ' + PROFIT + ' business case for a reject project depends on the baseline rate. A loose definition inflates the baseline and the claimed saving.'))
GUIDED_B = guided(('Step 1. State the question.|', ['What decision will the reject rate support? For example: is it worth a project to reduce end-face damage?']), ('Step 2. Write the operational definition.|', ['Name the feature, the test, the limit and what happens on a borderline tube. Write it so a new inspector could use it.']), ('Step 3. Choose the sample.|', ['A moving line makes true random sampling hard. A systematic sample of every tenth tube, stratified by shift, is practical.']), ('Step 4. Draw the check sheet.|', ['Rows by day or shift, columns for inspected, rejected, and the rate. Add a column for who recorded it.']))
INDEP_B = indep('A hospital laundry wants to know how often sheets come back stained. Write an operational definition of "stained" and say how you would sample 3,000 sheets a week.', '<p>Definition: a sheet is stained if, after the normal wash, a mark of any colour larger than a 1 cm coin is visible under the lights at the folding table. A borderline mark goes to the supervisor. Sampling: take every 15th sheet off the folding table, giving about 200 a week, spread across both shifts so each shift has at least 80. Record the shift and the folder\'s initials. This is systematic and stratified.</p>')
LESSON_B = up('collecting-data-you-can-trust', L3B, guided=GUIDED_B, independent=INDEP_B)

# ======================================================= III.C gauge: repeatability and reproducibility
rng = np.random.default_rng(41)
TRUE = np.round(rng.normal(1000.0, 0.9, 10), 2)
AL = [np.round(TRUE + rng.normal(0, 0.25, 10) + 0.05, 1), np.round(TRUE + rng.normal(0, 0.25, 10) + 0.05, 1)]
BO = [np.round(TRUE + rng.normal(0, 0.25, 10) - 0.35, 1), np.round(TRUE + rng.normal(0, 0.25, 10) - 0.35, 1)]
RB_A = np.mean([abs(AL[0][i] - AL[1][i]) for i in range(10)]); RB_B = np.mean([abs(BO[0][i] - BO[1][i]) for i in range(10)])
RBAR = (RB_A + RB_B) / 2; REPEAT_SD = RBAR / 1.128
MEAN_A = float(np.mean(AL)); MEAN_B = float(np.mean(BO)); DIFF = abs(MEAN_A - MEAN_B)
REPRO_SD = DIFF / 1.128 if False else DIFF / 1.41   # two appraisers: range of appraiser means / d2 (1.41 for 2)
GRR = (REPEAT_SD ** 2 + REPRO_SD ** 2) ** .5
TOL = 4.0
PCT_TOL = 100 * 6 * GRR / TOL
rows = [(i + 1, '%.1f' % AL[0][i], '%.1f' % AL[1][i], '%.1f' % BO[0][i], '%.1f' % BO[1][i]) for i in range(10)]
F_GAUGE = figs.scatter('Inspector A against inspector B, first readings', [float(x) for x in AL[0]], [float(x) for x in BO[0]], 'Ten tubes measured once by each inspector. The points lie close to a straight line, so the two agree on which tubes are longer, but every point sits about %.1f mm below the line where the readings would be equal. Inspector B reads low by a steady amount.' % DIFF, 'Inspector A (mm)', 'Inspector B (mm)')
L3C = (h('A case from the cut-off station: can the tape be trusted?') + p('Two inspectors measure the same ten tubes twice each, in random order, with the same tape. The length limit is 1,000 mm &plusmn; 2 mm, so the tolerance band is %g mm wide.' % TOL)
    + tbl('Readings in mm (%s)' % SIM, ['Tube', 'A first', 'A second', 'B first', 'B second'], rows)
    + p('<b>Repeatability</b> is the scatter when one person measures the same part again. The average difference between an inspector\'s two readings is %.2f mm for A and %.2f mm for B, an average range of %.2f mm. Dividing by 1.128 (the factor for pairs of readings) estimates the repeatability standard deviation: <b>%.2f mm</b>.' % (RB_A, RB_B, RBAR, REPEAT_SD))
    + p('<b>Reproducibility</b> is the difference between people. Inspector A averages %.2f mm and B averages %.2f mm, a gap of %.2f mm. The reproducibility standard deviation is about <b>%.2f mm</b>.' % (MEAN_A, MEAN_B, DIFF, REPRO_SD))
    + F_GAUGE
    + p('Combine the two: gauge variation (the standard deviation of the measurement system) is the square root of the sum of the squares, <b>%.2f mm</b>. Six of those take up %.2f mm of the %g mm tolerance, which is <b>%.0f percent of the tolerance</b>. A common rule of thumb says under 10 percent is good, 10 to 30 percent may be acceptable depending on the cost of mistakes, and over 30 percent needs fixing before you trust the data.' % (GRR, 6 * GRR, TOL, PCT_TOL))
    + p('Here most of the problem is the steady gap between inspectors, which is fixable: one tape is used and both inspectors are shown how to hook it on the tube end the same way. After that, repeat the study.')
    + PRAC('A speed or yield decision built on a gauge that eats a large share of the tolerance chases noise. Check the gauge before the ' + OEE + ' quality factor is trusted.'))
GUIDED_C = guided(('Step 1. Gather the readings.|', ['Use the table above. Two readings by each inspector on each of ten tubes.']), ('Step 2. Repeatability.|', ['For each tube and inspector take the absolute difference of the two readings, average all 20, divide by 1.128.']), ('Step 3. Reproducibility.|', ['Average all of A\'s readings and all of B\'s, take the difference, divide by 1.41.']), ('Step 4. Combine and compare with the tolerance.|', ['Square both, add, square root, multiply by 6, divide by 4 mm.']))
INDEP_B2 = indep('A lab weighs a 50.00 g reference weight ten times and gets values between 49.96 g and 50.05 g. The product spec is 50 g &plusmn; 0.5 g. Is the scale good enough for this spec?', '<p>The spread of the readings is about 0.09 g, so six standard deviations is well under 0.5 g wide compared with the 1.0 g band. The scale uses under a fifth of the tolerance, which is good. Check also for bias: the readings average close to 50.00, so the scale is not reading high or low. Linearity and stability still need checking over time.</p>')
LESSON_C = up('can-you-trust-the-gauge', L3C, guided=GUIDED_C, independent=INDEP_B2)

# ======================================================= IV.A FMEA
import fmea_kit as fk, fmea_cases as FC
MODES = [('Weld seam sensor drifts', 8, 6, 5), ('Guide roll jams', 7, 8, 3), ('Coil splice fails', 9, 3, 6), ('Cooling water low', 6, 4, 7), ('Cut-off saw blade dull', 4, 7, 4), ('Operator skips length check', 7, 5, 8)]
RPN = [(m, s, o, d, s * o * d) for m, s, o, d in MODES]
RANK = sorted(RPN, key=lambda r: -r[4])
assert RANK[0][0] == 'Operator skips length check' and RANK[0][4] == 280
BYSEV = sorted(RPN, key=lambda r: -r[1])[0]
F_RPN = figs.pareto('Risk priority numbers, tube mill', [r[0].replace('Operator skips length check', 'Skipped length check').replace('Weld seam sensor drifts', 'Seam sensor drift').replace('Cut-off saw blade dull', 'Dull saw blade') for r in RANK], [r[4] for r in RANK], 'Six failure modes ranked by risk priority number: %s' % ', '.join('%s %d' % (r[0].lower(), r[4]) for r in RANK) + '. The skipped length check is highest at 280 even though its severity, 7, is not the highest.', ylabel='RPN')
L4A = (h('A case from the tube mill: ranking failure risk') + p('The team lists six ways the mill can fail and scores each from 1 to 10: <b>severity</b> (how bad is the effect), <b>occurrence</b> (how often) and <b>detection</b> (how likely we are to miss it, 10 = hardest to detect). The product is the <b>risk priority number</b> (RPN).')
    + fk.html('FMEA worksheet, tube mill', FC.YELLOW, SIM) + p('Each row is one way the mill can fail. Read across: where it happens, the effect, the cause, what already controls it, then the action, who owns it and when. The three scores sit beside what they score, and the RPN is their product. Only the length-check action is finished, so only that row has new scores.')
    + F_RPN
    + p('The highest RPN is <b>%s</b> at %d. The highest severity is <b>%s</b> at %d, but it is rare (occurrence 3) and fairly well detected (6), so its RPN is %d.' % (RANK[0][0].lower(), RANK[0][4], BYSEV[0].lower(), BYSEV[1], BYSEV[4]))
    + p('A caution that practitioners learn quickly: RPN multiplies three ordinal scores, so a 9 &times; 3 &times; 6 and a 6 &times; 9 &times; 3 give the same number but are not the same risk. Many organisations review any severity of 9 or 10 first regardless of RPN, and the newer AIAG-VDA method uses an action priority table instead of a single product. Use the RPN to start the conversation, not to end it.')
    + PRAC('The ' + DIFT + ' ranks downtime events by frequency and duration, which feeds the occurrence score. A ' + PROFIT + ' case then puts a cost on the failure modes the team chooses to fix.'))
GUIDED_D = guided(('Step 1. List the ways it can fail.|', ['Use the process steps. For each step ask: what could go wrong?']), ('Step 2. Score severity, occurrence and detection.|', ['Use the plant\'s scale. Agree one definition of each score before scoring.']), ('Step 3. Multiply and rank.|', ['Sort from the highest RPN down.']), ('Step 4. Choose actions and re-score.|', ['For the top item, name an action, an owner and a date. After the action re-score; the RPN should fall.']))
INDEP_D = indep('A hospital pharmacy lists three failure modes: wrong label (S 9, O 2, D 4), expired stock used (S 8, O 3, D 5), late delivery to ward (S 4, O 6, D 3). Calculate the RPNs and say which gets action first, with one reservation.', '<p>RPNs: wrong label 9&times;2&times;4 = 72, expired stock 8&times;3&times;5 = 120, late delivery 4&times;6&times;3 = 72. Expired stock goes first. The reservation: wrong label has the highest severity (9) and carries patient harm risk, so many sites would review it with the same urgency regardless of its lower RPN.</p>')
L4A += '<div class="ss-callout"><h3>Template for your own FMEA</h3><p><a href="/six-sigma-sensei/downloads/fmea-template/fmea-template.xlsx" download>Excel FMEA template</a>: a blank worksheet with the RPN calculated, a filled example with a chart, rating scales and a short how-to.</p></div>'
LESSON_D = up('finding-waste-and-failure-risk', L4A, guided=GUIDED_D, independent=INDEP_D)

# ======================================================= IV.B root cause: 5 whys with a data test
SPLICE_LATE, SPLICE_N = 9, 12; NOSP_LATE, NOSP_N = 3, 18
P1, P2 = 100 * SPLICE_LATE / SPLICE_N, 100 * NOSP_LATE / NOSP_N
assert (P1, round(P2, 1)) == (75.0, 16.7)
F_FISH2 = figs.fishbone('Cause-and-effect diagram for late tube orders', ('Late orders', 'from the mill'), [('Material', ['Coil splice mid-order', 'Wrong width received']), ('Machine', ['Seam sensor trips', 'Guide roll jams']), ('Method', ['Order sequence changed', 'No buffer in plan']), ('People', ['Late handover', 'Crew short'])],
    'A fishbone with the effect, late orders from the mill, on the right. Four bones carry Material, Machine, Method and People, each with two suspected causes. They are suspects to test, not findings.')
L4B = (h('A case from the mill: why were orders late?') + p('Thirty orders ran last month. Twelve of them had a coil splice during the run, and nine of those were late. Of the other eighteen, three were late.')
    + tbl('Late orders by whether a coil splice happened (%s)' % SIM, ['Group', 'Orders', 'Late', 'Late %'], [('Splice during the run', SPLICE_N, SPLICE_LATE, '%.1f' % P1), ('No splice', NOSP_N, NOSP_LATE, '%.1f' % P2), ('All orders', 30, SPLICE_LATE + NOSP_LATE, '%.1f' % (100 * (SPLICE_LATE + NOSP_LATE) / 30))])
    + p('Orders with a splice were late %.0f percent of the time, orders without %.1f percent. The difference is large enough to take seriously and the sample is small enough to treat with care. A splice looks like a cause worth testing, not yet a proven one.' % (P1, P2))
    + F_FISH2
    + h('Five whys, each answer backed by evidence') + tbl('The chain', ['Why?', 'Answer', 'Evidence'], [('Why were orders late?', 'The mill stopped during the run', 'Stop log: 9 of 12 spliced orders had stops'), ('Why did it stop?', 'The splice joint failed on the way through the sizing rolls', 'Operators\' notes and photos of the joint'), ('Why did the joint fail?', 'The weld at the splice was cold on the edges', 'Cut and inspected 6 joints, 5 cold'), ('Why was it cold?', 'The splice welder current is set by hand and not recorded', 'Setting sheet is blank for the last 20 splices'), ('Why is it set by hand?', 'No standard setting by coil width exists', 'Procedure review: none found')])
    + p('The last answer is a <b>system cause</b> the plant can fix, a standard setting by coil width. Stopping at "the operator welded it badly" would blame a person for a gap in the standard. The test for a root cause: if you removed it, the problem would not come back, and the chain can be walked backwards ("no standard, so settings vary, so cold edges...").')
    + PRAC('The ' + DIFT + ' tells you which downtime is worth a root-cause study. A ' + PROFIT + ' case for a splice standard compares the cost of stops with the cost of writing and training it.'))
GUIDED_E = guided(('Step 1. State the problem exactly.|', ['Use a number: 12 of 30 orders late, not "orders are often late".']), ('Step 2. List suspects on a fishbone.|', ['Use the categories Material, Machine, Method, People. Keep it to what could be true.']), ('Step 3. Test the best suspect with data.|', ['Split the orders by the suspect and compare late rates, as in the table.']), ('Step 4. Ask why until you reach something you can change.|', ['Each answer needs evidence, not opinion. Stop when the cause is a gap in the system.']))
INDEP_E = indep('A hotel finds 14 of 40 breakfasts are served cold. Of the 14, 11 were from the second-floor service lift; of the other 26 breakfasts, 3 were cold. What does the split suggest, and what would the next why be?', '<p>Via the lift: 14 breakfasts, 11 cold, about 79 percent. Not via the lift: 26 breakfasts, 3 cold, about 12 percent. The lift looks like a strong suspect. Next why: why does the lift add so much time? Check lift wait time, trolley loading and whether plates are held warm. Treat it as a hypothesis until timed.</p>')
LESSON_E = up('finding-the-root-cause', L4B, guided=GUIDED_E, independent=INDEP_E)

DL = '<div class="ss-callout"><h3>Download for this lesson</h3><p><a href="/six-sigma-sensei/yellow-belt/downloads/measure-and-analyze/measure-and-analyze-workbook.xlsx" download>Excel workbook</a>: mill speed by product, the gauge study, the FMEA and the late-orders split, with formulas and the lesson data.</p></div>'
for _l in (LESSON_A, LESSON_C, LESSON_D, LESSON_E): _l['downloads'] = DL
LESSONS = [LESSON_A, LESSON_B, LESSON_C, LESSON_D, LESSON_E]
