"""Green Belt deep lessons, batch G1 (Define): project selection (II.A), voice of the customer (II.B), charter (II.C), critical path (II.C), process performance numbers (II.E), team roles (II.F).
Original wording, invented Prairie Works data. Every number in the text is computed here. The first-pass lessons supply checks, decisions and written tasks."""
import statistics as st
import numpy as np
from scipy import stats as ss
import green_course as G
from yc_base import *
import figs
from ydeep5 import PRAC, guided, indep, cpm, gantt_svg
from ydeep7 import bars_svg
DIFT = '<a href="/frameworks/dift-index/">DIFT Index</a>'; PROFIT = '<a href="/frameworks/profit/">PROFIT</a>'; GFW = '<a href="/frameworks/g-framework/">G-Framework</a>'
OEE = '<a href="/lean-sensei/oee-ooe-and-teep/">OEE, OOE and TEEP course</a>'
_old = {l['slug']: l for l in G.ALL}
def up(slug, learn_add, **over):
    o = dict(_old[slug]); o['learn'] = o['learn'] + learn_add; o.update(over); return o
LINK = '/six-sigma-sensei/green-belt/downloads/define/green-define-workbook.xlsx'
def DL(what): return '<div class="ss-callout"><h3>Download for this lesson</h3><p><a href="%s" download>Excel workbook</a>: %s</p></div>' % (LINK, what)

# ======================================================= II.A select a project: cost of poor quality and the boundary
COPQ = [('Internal failure', 'Scrap and rework in coating', 412000), ('External failure', 'Claims and credits for late or damaged shipments', 268000), ('Appraisal', 'Final inspection and certificate checks', 154000), ('Prevention', 'Training and preventive maintenance on the coater', 61000)]
COPQ_T = sum(c for _, _, c in COPQ); FAIL_SHARE = 100 * (COPQ[0][2] + COPQ[1][2]) / COPQ_T
assert COPQ_T == 895000
CAND_SAV = [('Coating scrap', 412000, 0.40, 45000), ('Late shipments', 268000, 0.35, 30000), ('Label reprints', 38000, 0.60, 4000), ('Forklift near misses', 0, 0, 12000)]
EXPECT = [(n, c * f, cost) for n, c, f, cost in CAND_SAV]
PAYB = [(n, (cost / (e / 12.0)) if e else None) for n, e, cost in EXPECT]
assert round(EXPECT[0][1]) == 164800 and round(EXPECT[1][1]) == 93800
F_COPQ = bars_svg('Cost of poor quality, $ thousand', ['Internal failure', 'External failure', 'Appraisal', 'Prevention'], [round(c / 1000) for _, _, c in COPQ], 'Four bars: internal failure $412 thousand, external failure $268 thousand, appraisal $154 thousand and prevention $61 thousand, $895 thousand in all. Failure costs are %.0f percent of the total and prevention is the smallest bar.' % FAIL_SHARE, '$ thousand')
L2A = (h('A case from the plant: put a dollar value on the candidates') + p('The selection matrix in the first part ranks ideas. Before a charter is signed the sponsor also wants the money. Start from the plant\'s <b>cost of poor quality</b>, grouped the usual way: failure costs (internal when found before shipment, external when found by the customer), appraisal and prevention.')
    + tbl('Cost of poor quality, last year (%s)' % SIM, ['Category', 'What it covers', 'Cost'], [(a, b, '$' + format(c, ',')) for a, b, c in COPQ] + [('Total', '', '$' + format(COPQ_T, ','))])
    + F_COPQ
    + p('Failure costs are <b>%.0f percent</b> of the total, and prevention is the smallest line. That is the typical pattern: money goes to finding and fixing problems because little goes into preventing them.' % FAIL_SHARE)
    + tbl('A first screen of the candidates (%s)' % SIM, ['Project', 'Annual cost today', 'Expected reduction', 'Expected annual saving', 'Cost to implement', 'Payback (months)'], [(n, '$' + format(c, ','), '%.0f%%' % (100 * f), '$' + format(int(round(e)), ','), '$' + format(cost, ','), ('%.1f' % pb) if pb is not None else 'safety, not a cash saving') for (n, c, f, cost), (_, e, _), (_, pb) in zip(CAND_SAV, EXPECT, PAYB)])
    + p('Coating scrap has the largest expected saving, $%s a year, and pays back in %.1f months. Forklift near misses have no cash saving here, but a safety link may override the dollar screen. Say so in the charter instead of forcing a made-up dollar figure.' % (format(int(round(EXPECT[0][1])), ','), PAYB[0][1]))
    + h('Set the boundary') + tbl('Scope for the coating scrap project', ['In scope', 'Out of scope'], [('Coating line 2, from coil unwind to cured part inspection', 'Coating line 1 and the paint kitchen'), ('Scrap and rework of painted parts, all products', 'Customer returns after shipment (a separate project)'), ('Settings, handling and cure temperature', 'Replacing the oven (a capital project)')])
    + p('A boundary says where the project starts and ends and what the team may change. Without it a coating scrap project drifts into a coating line replacement.')
    + PRAC('The ' + DIFT + ' ranks downtime candidates; the cost-of-poor-quality view above ranks quality candidates. A ' + PROFIT + ' business case then takes the top candidate through G0 and G1 of the ' + GFW + '. Kept apart: savings from lower cost, and gain from extra tonnes, which needs a customer.'))
GUIDED_A = guided(('Step 1. Sort last year\'s costs into the four categories.|', ['Use the ledger or the quality system. Where an item fits two categories, pick one and note it.']), ('Step 2. Estimate each candidate\'s annual cost and the share you can remove.|', ['Be honest about the share. A project that removes 100 percent is not an estimate.']), ('Step 3. Add the cost to implement and compute payback.|', ['Payback in months = cost to implement divided by the monthly saving.']), ('Step 4. Write the in-scope and out-of-scope lists.|', ['Ask: what could the team change, and what is someone else\'s decision?']))
INDEP_A = indep('A hospital laundry has costs of poor quality: rewash $90,000, lost linen $45,000, a quality auditor $30,000, staff training $10,000. List each under internal failure, external failure, appraisal or prevention, and give the failure share.', '<p>Rewash is internal failure ($90,000). Lost linen is an external failure if it is found missing by the ward after delivery ($45,000). The auditor is appraisal ($30,000). Training is prevention ($10,000). Total $175,000; failure costs are (90,000 + 45,000) / 175,000 = %.0f%%.</p>' % (100 * 135 / 175))
LESSON_A = up('select-a-project-and-set-its-boundary', L2A, guided=GUIDED_A, independent=INDEP_A, downloads=DL('the cost of poor quality, the project screen with payback, and the scoring matrix.'))

# ======================================================= II.B voice of the customer: Kano from survey answers
KANO_ITEMS = [('Delivery inside the agreed window', 'must-be', 38, 2, 6, 3, 1), ('Tracking message when shipped', 'one-dimensional', 4, 31, 10, 3, 2), ('Certificate sent with the tubes', 'must-be', 30, 5, 9, 4, 2), ('Online order status page', 'attractive', 6, 9, 31, 2, 2), ('Free sample of a new coating', 'attractive', 3, 8, 34, 3, 2)]
# columns: item, expected class, counts of the answer pattern: must-be, one-dim, attractive, indifferent, reverse (n=50)
for it in KANO_ITEMS: assert sum(it[2:]) == 50
def kano_class(counts):
    names = ['must-be', 'one-dimensional', 'attractive', 'indifferent', 'reverse']
    return names[max(range(5), key=lambda i: counts[i])]
for it in KANO_ITEMS: assert kano_class(it[2:]) == it[1], it
F_KANO = figs.pareto('Kano answers, 50 customers', [i[0].split(' ')[0] + ' ' + i[0].split(' ')[1] for i in KANO_ITEMS], [max(i[2:]) for i in KANO_ITEMS], 'For each of five features, the largest answer group out of 50 customers: %s. The tallest bar is not the most important feature, it is the feature whose class is clearest.' % '; '.join('%s: %d of 50 %s' % (i[0].lower(), max(i[2:]), i[1]) for i in KANO_ITEMS), ylabel='Customers')
L2B = (h('A case from the dispatch desk: classify what customers say') + p('Fifty customers answered a paired question for each feature: how would you feel <b>if we had it</b>, and how would you feel <b>if we did not</b>. Each pair of answers is read from the Kano table and placed in one class: must-be, one-dimensional, attractive, indifferent or reverse. The most common class wins.')
    + tbl('Kano classes (%s)' % SIM, ['Feature', 'Must-be', 'One-dim.', 'Attractive', 'Indiff.', 'Reverse', 'Class'], [(i[0], i[2], i[3], i[4], i[5], i[6], kano_class(i[2:])) for i in KANO_ITEMS])
    + p('<b>Must-be</b> features are expected: nobody praises on-time delivery and everyone complains when it fails. <b>One-dimensional</b> features give satisfaction in proportion to how well they are done. <b>Attractive</b> features are not expected and delight. The point for a Green Belt is that meeting must-be requirements removes dissatisfaction but does not create loyalty, while an attractive feature does little if the must-be items are failing.')
    + F_KANO
    + h('From the class to a requirement') + tbl('Turning a customer need into a measurable requirement', ['Customer says', 'Need', 'Requirement (CTQ)', 'Limit', 'Measured by'], [('Deliveries are unreliable', 'Tubes arrive when the line needs them', 'Delivery inside the agreed window', 'Within the 1-day window, 95% of orders', 'Dock date against order date'), ('The paperwork is wrong', 'Material usable without a hold', 'Certificate matches heat number', 'Zero mismatches', 'Dispatch check on every shipment'), ('I never know where my order is', 'Status without calling', 'Tracking message within 2 hours of dispatch', '98% of shipments', 'Message log time stamps')])
    + p('A requirement is only a requirement when it has a limit and a way to measure it. "Reliable" is not a requirement. "Inside the one-day window for 95 percent of orders" is.')
    + PRAC('Late delivery lands in the same list as the downtime and quality candidates in the project screen. A ' + PROFIT + ' case should name the customer requirement a project protects and the claim cost when it fails.'))
GUIDED_B = guided(('Step 1. Ask each question in pairs.|', ['"If we had it, how would you feel?" and "If we did not, how would you feel?" Offer the same five answer choices each time.']), ('Step 2. Tally the answer patterns by feature.|', ['Use the Kano table to turn each pair of answers into a class. Count by class.']), ('Step 3. Choose the class with the most answers.|', ['If two classes are close, say so and plan a follow-up conversation.']), ('Step 4. Write each as a requirement with a limit and a measure.|', ['Strike every word that cannot be measured.']))
INDEP_B = indep('A gym surveys 40 members about a towel service. Answer patterns: must-be 4, one-dimensional 8, attractive 19, indifferent 8, reverse 1. What class is it, and what would you do?', '<p>Attractive (19 of 40). Members do not expect it and like it, so it can differentiate the gym. Do not let it displace must-be items such as clean showers and working equipment. Try it at one site and watch whether renewals or satisfaction scores change.</p>')
LESSON_B = up('from-customer-voice-to-requirements', L2B, guided=GUIDED_B, independent=INDEP_B, downloads=DL('the Kano answer counts with the class chosen by formula.'))

# ======================================================= II.C charter: baseline and metrics
rng = np.random.default_rng(91)
REL = [round(float(max(0.5, x)), 1) for x in rng.gamma(6, 0.55, 24)]
REL_MEAN = st.mean(REL); REL_MED = st.median(REL); REL_SD = st.stdev(REL)
TARGET = 2.5
N_OVER = sum(1 for x in REL if x > 4.0)
F_REL = figs.runchart('Days from order to release, 24 orders', REL, 'The 24 orders before the project in time order. The median is %.1f days and there is no downward or upward trend, only scatter, with a few orders well above the rest. The target is %.1f days.' % (REL_MED, TARGET), 'Order', 'Days', median=REL_MED)
RED = 100 * (REL_MEAN - TARGET) / REL_MEAN
L2C = (h('A case from order release: a baseline the sponsor can trust') + p('The charter says "cut order release time". Before the sponsor signs, the team collects 24 recent orders and plots them in time order.')
    + F_REL
    + tbl('Baseline (%s)' % SIM, ['Measure', 'Value'], [('Orders', len(REL)), ('Mean', '%.2f days' % REL_MEAN), ('Median', '%.1f days' % REL_MED), ('Standard deviation', '%.2f days' % REL_SD), ('Orders over 4 days', '%d of %d' % (N_OVER, len(REL))), ('Target (mean)', '%.1f days' % TARGET), ('Reduction needed', '%.0f%%' % RED)])
    + p('Now the metrics section of the charter can be written with numbers. A good charter names <b>one primary metric</b>, <b>secondary metrics</b> that must not get worse, and a <b>baseline</b> with its date range.')
    + tbl('Metrics for the charter (%s)' % SIM, ['Type', 'Metric', 'Baseline', 'Target'], [('Primary', 'Mean days from order to release', '%.2f' % REL_MEAN, '%.1f' % TARGET), ('Secondary', 'Orders released with a missing or wrong drawing', '9 of 24', 'No increase'), ('Balancing', 'Overtime hours in the order desk', '6% of regular hours', 'No increase'), ('Financial', 'Cost of late releases', '$41,000 a year', '$20,000 or less')])
    + p('The <b>balancing metric</b> guards against solving the problem by moving it. If release time falls because staff work overtime, the project has not improved the process.')
    + tbl('Risks (%s)' % SIM, ['Risk', 'Severity 1-3', 'Probability 1-3', 'Score', 'Response'], [('Data owner not available', 3, 2, 6, 'Name a deputy before the charter is signed'), ('Customer changes the specification', 3, 3, 9, 'Freeze the order template for the pilot'), ('Key team member moves', 2, 1, 2, 'Accept and monitor')])
    + PRAC('The charter feeds the G1 gate of the ' + GFW + '. A ' + PROFIT + ' case supplies the financial line and the date range of the baseline.'))
GUIDED_C = guided(('Step 1. Pull a baseline sample in time order.|', ['At least 20 values from the period the project is about. Include the bad weeks.']), ('Step 2. Plot it before computing anything.|', ['A run chart shows trends and outliers that averages hide.']), ('Step 3. Choose the metrics.|', ['One primary, at least one secondary and one balancing.']), ('Step 4. Set the target and justify it.|', ['What would the customer or finance accept? A target without a reason is a guess.']))
INDEP_C = indep('A call centre samples 20 calls: mean wait 6.0 minutes, standard deviation 2.5. The sponsor wants "under 4". Write a primary metric, a balancing metric and a risk.', '<p>Primary: mean wait in minutes, baseline 6.0, target 4.0 (a 33 percent reduction). Balancing: percentage of calls resolved at first contact, so shorter waits are not bought by rushing callers. Risk: a seasonal volume peak in the pilot weeks masks the effect; plan to compare against the same weeks last year.</p>')
LESSON_C = up('charter-metrics-and-risk', L2C, guided=GUIDED_C, independent=INDEP_C, downloads=DL('the 24 baseline orders with mean, median and standard deviation.'))

# ======================================================= II.C critical path: the labelling pilot and crashing
T = [('Define scope', 2, []), ('Draft SOP', 3, ['Define scope']), ('Buy labelling stand', 6, ['Define scope']), ('Train crew', 2, ['Draft SOP']), ('Install stand', 2, ['Buy labelling stand']), ('Pilot run', 5, ['Train crew', 'Install stand']), ('Review and decide', 1, ['Pilot run'])]
END, SL, ES, EF = cpm(T); assert END == 16, END
CRASH = [('Buy labelling stand', 6, 4, 900), ('Pilot run', 5, 4, 1500), ('Draft SOP', 3, 2, 400)]    # normal, crash, extra cost per day
CRIT = [n for n, _, _ in T if SL[n] == 0]
T_C = [(n, (4 if n == 'Buy labelling stand' else d), pr) for n, d, pr in T]; END_C, SL_C, _, _ = cpm(T_C)
GA = gantt_svg(T, ES, SL, 'Plan for the labelling pilot', 'Seven tasks drawn as bars on a day scale. The critical path, shown in gold, runs from defining the scope through buying the stand, installing it, the pilot run and the review. The two tasks in the other branch, drafting the SOP and training the crew, have slack of %d days.' % SL['Train crew'])
NET = '<div class="ss-widget" data-widget="cpm" data-net="%s" aria-live="polite"></div>' % E(__import__('json').dumps([[n, d, pr] for n, d, pr in T]))
L2D = (h('A case from the packing area: a pilot with a dependency') + p('Seven tasks put a new labelling method on trial. Buying the stand takes the longest and the pilot cannot start until both the crew is trained and the stand is installed.')
    + GA
    + p('Project length is <b>%d days</b>. The critical path is %s. The branch through the SOP and training has <b>%d days</b> of slack, so a one-day slip there changes nothing, and a one-day slip on the stand moves the finish by one day.' % (END, ', '.join(CRIT), SL['Train crew']))
    + h('Crash the critical path, not the plan') + p('The sponsor wants the pilot sooner. Crashing means paying to shorten a task. Only tasks on the critical path shorten the project, and each task has a limit.')
    + tbl('Crash options (%s)' % SIM, ['Task', 'Normal days', 'Crash days', 'Extra cost per day saved', 'On critical path?'], [(n, a, b, '$%d' % c, 'yes' if SL[n] == 0 else 'no') for n, a, b, c in CRASH])
    + p('Shortening the stand purchase by two days (expedited freight) costs $%d and brings the finish to %d days. Shortening the SOP would cost money and gain nothing. Watch for a second path becoming critical: once the stand takes 4 days the install path and the training path are close.' % (2 * 900, END_C))
    + p('Try it: change the durations in the tool below and watch the critical path and the slack move.') + NET
    + PRAC('The ' + GFW + ' asks for a plan with a critical path at G2. The DIFT Index decides which downtime project to plan; this is how you plan it.'))
GUIDED_D = guided(('Step 1. List the tasks and what each waits for.|', ['Use the verbs "do" or "buy", not nouns. Estimate each in whole days.']), ('Step 2. Compute start, finish and slack.|', ['Forward pass for the earliest finish. Backward pass for the latest start. Slack is the difference.']), ('Step 3. Mark the critical path.|', ['Tasks with zero slack.']), ('Step 4. Decide where to crash and where to add a buffer.|', ['Crash only the critical path. Put a buffer at the end of the project, not inside each task.']))
INDEP_D = indep('A restaurant plans a menu change: A design menu (3 days), B source ingredients (5, after A), C print menus (2, after A), D train staff (2, after B and C). Find the length and the critical path.', '<p>Start A 0-3. B 3-8. C 3-5. D starts when both B and C finish: day 8, ends day 10. Length 10 days. Critical path A, B, D. C has 3 days of slack.</p>')
LESSON_D = up('plan-with-a-critical-path', L2D, guided=GUIDED_D, independent=INDEP_D, downloads=DL('the pilot task network with start, finish, slack and crash options.'))

# ======================================================= II.E process performance numbers: capability of carton weight
rng = np.random.default_rng(97)
CW = np.round(rng.normal(25.03, 0.19, 50), 2)
LSL_W, USL_W, NOM_W = 24.5, 25.5, 25.0
cm, cs = float(np.mean(CW)), float(np.std(CW, ddof=1))
CP = (USL_W - LSL_W) / (6 * cs); CPK = min(USL_W - cm, cm - LSL_W) / (3 * cs)
Z_B = 3 * CPK; PPM_ = 1e6 * (ss.norm.cdf((LSL_W - cm) / cs) + 1 - ss.norm.cdf((USL_W - cm) / cs))
assert CP > CPK
E_ = [round(24.5 + 0.1 * i, 1) for i in range(11)]
F_CW = figs.histogram('Carton weight, 50 cartons, kg', E_, [int(sum(1 for x in CW if E_[i] <= x < E_[i] + 0.1)) for i in range(10)], 'Fifty carton weights between the limits of 24.5 and 25.5 kg, bunched slightly above 25.0. The mean is %.2f kg and the standard deviation %.2f kg. Cp is %.2f and Cpk %.2f.' % (cm, cs, CP, CPK), xlabel='kg', lsl=LSL_W, usl=USL_W)
L2E = (h('A case from the packing line: how capable is the carton fill?') + p('The previous part gives defect-based measures. For a measured characteristic, such as carton weight, capability compares the spread of the process with the width of the specification.')
    + F_CW
    + tbl('Capability, carton weight (%s)' % SIM, ['Measure', 'Calculation', 'Value'], [('Mean', 'average of 50', '%.3f kg' % cm), ('Standard deviation', 'sample, n - 1', '%.3f kg' % cs), ('Cp', '(USL - LSL) / (6 &times; s)', '%.2f' % CP), ('Cpk', 'smaller of (USL - mean) and (mean - LSL), divided by 3 &times; s', '%.2f' % CPK), ('Expected out of limits', 'normal model', '%.0f per million' % PPM_)])
    + p('<b>Cp</b> compares the spread with the tolerance width: here the process spread (six standard deviations) is %.0f percent of the %.1f kg tolerance, so even a perfectly centred process would not fit. <b>Cpk</b> also penalises an off-centre mean. Here Cp (%.2f) and Cpk (%.2f) are almost equal because the mean, %.3f kg, is already close to the %.1f kg target. The problem is the spread, not the setting. When Cp is well above Cpk instead, centring is the cheapest improvement, a setting change rather than a process change.' % (600 * cs / (USL_W - LSL_W), USL_W - LSL_W, CP, CPK, cm, NOM_W))
    + p('Two cautions. Capability assumes the process is <b>stable</b>: check a run chart or control chart first, because a capability index on an unstable process predicts nothing. And it assumes the data are roughly normal. Short-term (Cp, Cpk, within-subgroup spread) and long-term (Pp, Ppk, overall spread) indices differ; state which you report.')
    + PRAC('Capability shows up in a ' + PROFIT + ' case as giveaway: a carton filled above its nominal weight gives product away. Ask what the mean offset costs per year before spending on a better filler.'))
GUIDED_E = guided(('Step 1. Check stability first.|', ['Plot the 50 weights in time order. Look for shifts, trends and outliers.']), ('Step 2. Compute mean and standard deviation.|', ['Sample standard deviation (divide by n minus 1).']), ('Step 3. Compute Cp and Cpk.|', ['Cp from the spread alone. Cpk from the nearer limit.']), ('Step 4. Say what would improve it.|', ['Centre first if Cp is high and Cpk low; reduce the spread if Cp is itself low.']))
INDEP_E = indep('A bakery bun weight: limits 85 to 95 g, mean 91, standard deviation 1.5. Find Cp and Cpk and say what to do.', '<p>Cp = 10 / (6 &times; 1.5) = 1.11. Cpk = (95 &minus; 91) / (3 &times; 1.5) = 0.89, because the mean sits close to the upper limit. Moving the mean to 90 would raise Cpk to 1.11, which equals Cp. Centre the process first; the spread then needs work to go further.</p>')
LESSON_E = up('process-performance-numbers', L2E, guided=GUIDED_E, independent=INDEP_E, downloads=DL('the 50 carton weights with Cp and Cpk by formula.'))

# ======================================================= II.F team roles: RACI, stakeholders and the cost of meetings
STK = [('Plant manager', 'high', 'high', 'Manage closely: monthly one-to-one'), ('Maintenance lead', 'high', 'high', 'Manage closely: involve in solutions'), ('Night shift crew', 'low', 'high', 'Keep informed and involved: they run the new method'), ('Finance analyst', 'high', 'low', 'Keep satisfied: validate the savings'), ('Corporate quality', 'low', 'low', 'Monitor: monthly note')]
MEET = 8; HRS = 1.5; RATE = 52.0; WEEKS = 12
MEET_COST = MEET * HRS * RATE * WEEKS
def raci(tasks, cols):
    s = ''; x0 = 190
    for j, t in enumerate(cols): s += '<text x="%d" y="12" font-size="12" text-anchor="middle" fill="%s">%s</text>' % (x0 + j * 62 + 26, figs.INK, ''.join('<tspan x="%d" dy="%d">%s</tspan>' % (x0 + j * 62 + 26, 0 if k == 0 else 14, figs.E(w)) for k, w in enumerate(t.split(' ', 1))))
    for i, r in enumerate(tasks):
        y = 34 + i * 32; s += '<text x="8" y="%d" font-size="12" fill="%s">%s</text>' % (y + 17, figs.INK, figs.E(r[0]))
        for j, c in enumerate(r[1:]):
            hot = c in ('A', 'R'); s += '<rect x="%d" y="%d" width="52" height="26" fill="%s" stroke="%s" rx="3"/>' % (x0 + j * 62, y, figs.ACC if hot else 'none', figs.MUTED) + '<text x="%d" y="%d" font-size="12" font-weight="%d" text-anchor="middle" fill="%s">%s</text>' % (x0 + j * 62 + 26, y + 17, 700 if hot else 400, '#111111' if hot else figs.INK, c)
    return figs._wrap(s, 'RACI chart for the coating project', 'A table of five tasks against six roles with one letter per cell. Every row has exactly one A. R marks who does the work, C who is consulted, I who is informed.', 600, 34 + len(tasks) * 32 + 14)
F_RACI = raci([('Select the project', 'A', 'R', 'C', 'C', 'I', ''), ('Collect baseline data', 'I', 'A', 'C', 'R', 'R', ''), ('Validate the savings', 'I', 'C', 'I', 'R', '', 'A'), ('Run the pilot', 'I', 'C', 'A', 'R', 'R', ''), ('Close the project', 'A', 'C', 'I', 'R', 'I', 'C')], ['Sponsor', 'Green Belt', 'Process owner', 'Team', 'Operators', 'Finance'])
L2F = (h('A case from the coating project: who decides, who is told') + F_RACI
    + p('Every row has exactly one <b>A</b> (accountable: the one person who signs off). That is the single rule that prevents the stall in the first part.')
    + h('Who needs what from you') + tbl('Stakeholder map (%s)' % SIM, ['Stakeholder', 'Power', 'Interest', 'What to do'], [(a, b, c, d) for a, b, c, d in STK])
    + p('The night shift crew has little formal power and high interest, and they run the new method every night. A project that ignores them fails quietly. Two good questions for every project: who can stop this, and who has to live with it?')
    + h('What a team meeting costs') + p('Eight people meet for %g hours weekly for %d weeks at a blended $%.0f an hour: %d &times; %g &times; $%.0f &times; %d = <b>$%s</b>. That is worth spending if each meeting decides something. It is waste if the same updates could be an email.' % (HRS, WEEKS, RATE, MEET, HRS, RATE, WEEKS, format(int(MEET_COST), ',')))
    + PRAC('The ' + GFW + ' gates are decisions with named approvers. A RACI chart is how you name them before the gate meeting, not during it.'))
GUIDED_F = guided(('Step 1. List the decisions and tasks.|', ['Use verbs. One line each.']), ('Step 2. Assign exactly one A per row.|', ['If two people both think they are accountable, the work stalls.']), ('Step 3. Add R, C and I.|', ['Too many Cs slow the work. Ask: does this person have information we need?']), ('Step 4. Map the stakeholders.|', ['Power and interest. For each, one action and one owner.']))
INDEP_F = indep('A school plans a new timetable. Tasks: choose the system (A: principal), enter data (R: office manager), tell parents (R: secretary). Who else would you consult, and who must be told?', '<p>Consult the heads of department (they know the room and teacher constraints) and the teachers\' union representative if hours change. Inform parents and students. Keep one accountable person per task: do not make the office manager and the principal both accountable for the data.</p>')
LESSON_F = up('team-roles-and-dynamics', L2F, guided=GUIDED_F, independent=INDEP_F, downloads=DL('the RACI chart and the cost of meetings.'))

LESSONS = [LESSON_A, LESSON_B, LESSON_C, LESSON_D, LESSON_E, LESSON_F]
