"""Black Belt deep lessons, batch B7 (Part VIII, Control). Original wording, invented Prairie Works data; numbers computed here."""
import math
import black_course
from ybc import *

# ===== VIII.A X-bar and R chart, run rules, then attribute charts
rng = np.random.default_rng(901)
NS, SZ = 25, 5
SG = np.array([np.round(rng.normal(50.0 + (0.0 if k < 18 else 0.9), 0.5, SZ), 2) for k in range(NS)])
XB = SG.mean(axis=1); RG = SG.max(axis=1) - SG.min(axis=1)
A2, D3, D4, D2 = 0.577, 0.0, 2.114, 2.326
CL_X = float(XB[:15].mean()); CL_R = float(RG[:15].mean())
UCLX, LCLX = CL_X + A2 * CL_R, CL_X - A2 * CL_R; UCLR = D4 * CL_R; LCLR = D3 * CL_R; SIG = CL_R / D2
OUT_X = [i for i, v in enumerate(XB) if v > UCLX or v < LCLX]
def run8(x, cl):   # run of nine on one side (Nelson rule 2); the name is kept
    for i in range(len(x) - 8):
        w = x[i:i + 9]
        if all(v > cl for v in w) or all(v < cl for v in w): return i + 9
    return None
RUN = run8(list(XB), CL_X); ARL = 1 / (1 - (ss.norm.cdf(3 - 1.0 * math.sqrt(SZ)) - ss.norm.cdf(-3 - 1.0 * math.sqrt(SZ))))
SHIFT_SIG = 1.0; BETA = ss.norm.cdf(3 - SHIFT_SIG * math.sqrt(SZ)) - ss.norm.cdf(-3 - SHIFT_SIG * math.sqrt(SZ))
assert OUT_X or RUN
F_X = cc_svg('X-bar chart, limits from the first 15 subgroups', [float(v) for v in XB], CL_X, UCLX, LCLX, 'Means of 25 subgroups of five with limits from the first 15. %s' % ('The mean steps up from subgroup 19; the first point beyond the limit is subgroup %d.' % (OUT_X[0] + 1) if OUT_X else 'A run of nine on one side appears at subgroup %d.' % RUN), 'Mean', flags=set(OUT_X))
F_R = cc_svg('R chart', [float(v) for v in RG], CL_R, UCLR, LCLR, 'Subgroup ranges with the centre line %.2f and upper limit %.2f; the spread did not change.' % (CL_R, UCLR), 'Range')
NP_, NP = 20, 150; DEFS = [int(v) for v in np.random.default_rng(902).binomial(NP, 0.06, NP_)]; PBAR = sum(DEFS) / (NP_ * NP)
UCLP = PBAR + 3 * math.sqrt(PBAR * (1 - PBAR) / NP); LCLP = max(0, PBAR - 3 * math.sqrt(PBAR * (1 - PBAR) / NP))
CNT = [int(v) for v in np.random.default_rng(903).poisson(3.2, 20)]; CBAR = sum(CNT) / 20; UCLC = CBAR + 3 * math.sqrt(CBAR)
CHART = [('Continuous, subgroups of 2 to 9', 'X-bar and R'), ('Continuous, subgroups of 10 or more', 'X-bar and S'), ('Continuous, individual values', 'Individuals and moving range'), ('Small shifts in continuous data', 'EWMA or CUSUM'), ('Defective units, varying sample size', 'p'), ('Defective units, constant sample size', 'np'), ('Defects per unit, constant area', 'c'), ('Defects per unit, varying area', 'u')]
L8A = (h('A case from the filling line: when is a move a signal?') + F_X + F_R
    + p('Limits come from the first 15 subgroups of five (%s): X-bar centre line %.3f, R-bar %.3f, sigma from R-bar/d2 = %.3f. UCL for X-bar = %.3f + %.3f &times; %.3f = %.3f; LCL = %.3f; R upper limit = %.3f &times; %.3f = %.3f.' % (SIM, CL_X, CL_R, SIG, CL_X, A2, CL_R, UCLX, LCLX, D4, CL_R, UCLR))
    + p('The R chart is stable; read it first, because the X-bar limits depend on a stable spread. %s Nine in a row on one side of the centre line is also a signal%s. With a one-sigma shift of individual values, the chance that one subgroup of five lies outside the limits is only %.0f percent, so the average run length to a signal is about %.1f subgroups: that is why run rules help.' % ('The mean chart signals at subgroup %d.' % (OUT_X[0] + 1) if OUT_X else 'No single point crosses the limit.', (' (found at subgroup %d)' % RUN) if RUN else ' (none here, because points beyond the limit came first)', 100 * (1 - BETA), ARL))
    + h('Attribute charts') + p('For %d samples of %d with a mean defective rate of %.4f, the p chart limits are %.4f to %.4f (constant n, so np and p give the same message). For counts of defects per unit averaging %.2f, the c chart upper limit is %.2f.' % (NP_, NP, PBAR, LCLP, UCLP, CBAR, UCLC))
    + tbl('Choosing the chart', ['Data', 'Chart'], CHART)
    + p('<b>Rational subgroups</b> are chosen so that variation inside a subgroup is the common-cause noise and any change between subgroups is the signal. Subgrouping by shift hides a shift effect; subgrouping across shifts buries it inside the limits. The control chart tells you whether to react; the capability index tells you whether the process meets the specification. They answer different questions.')
    + PRAC('Put the chart choice and the subgroup rule on the control plan; the ' + GFW + ' gate then checks that the sustain mechanism will actually detect a shift.'))
GUIDED_8A = guided(('Step 1. Choose the subgroup so noise is inside it.|', ['Consecutive parts from one source.']), ('Step 2. Compute limits from a stable stretch.|', ['R first, then X-bar.']), ('Step 3. Apply the rules: a point beyond the limits, nine in a row, six trending.|', ['Mark each signal and investigate.']), ('Step 4. Match the chart to the data type.|', ['Variable or attribute, size constant or not.']))
INDEP_8A = indep('A call centre samples 12 calls a day; mean handle time 6.4 min and R-bar 2.1; the chart constant A2 for n = 12 is 0.266. Find the X-bar limits.', '<p>UCL = 6.4 + 0.266 &times; 2.1 = <b>%.2f</b>; LCL = 6.4 &minus; 0.559 = <b>%.2f</b> min. A daily mean outside this is a signal.</p>' % (6.4 + 0.266 * 2.1, 6.4 - 0.266 * 2.1))
LESSON_8A1 = up('xbar-r-chart-and-signals', L8A, guided=GUIDED_8A, independent=INDEP_8A, downloads=DL('control', 'the 25 subgroups with limits, the p-chart counts and the chart choice table.'))

PCH = [('Day 1', 9), ('Day 2', 7), ('Day 3', 13), ('Day 4', 6), ('Day 5', 8), ('Day 6', 17), ('Day 7', 7), ('Day 8', 8)]
NPP = 150; PB = sum(v for _, v in PCH) / (8 * NPP); U_ = PB + 3 * math.sqrt(PB * (1 - PB) / NPP); OUTP = [n for n, v in PCH if v / NPP > U_]
VAR_N = [(80, 7), (120, 6), (60, 8), (200, 9)]; PV_ = sum(d for _, d in VAR_N) / sum(n for n, _ in VAR_N)
LIM_V = [(n, PV_ + 3 * math.sqrt(PV_ * (1 - PV_) / n)) for n, _ in VAR_N]
L8B = (h('A case from the inspection log: counts of defectives and defects') + tbl('Daily rejects of %d inspected (%s)' % (NPP, SIM), ['Day', 'Rejected', 'Share'], [(n, v, '%.1f%%' % (100 * v / NPP)) for n, v in PCH])
    + p('Average share %.3f; upper limit %.3f. %s Because the sample size changes in real life, the p chart draws limits that move with n: at n = 60 the upper limit is %.3f and at n = 200 it is %.3f (pooled p = %.3f).' % (PB, U_, ('Signal on %s.' % ', '.join(OUTP)) if OUTP else 'No day is outside the limits.', LIM_V[2][1], LIM_V[3][1], PV_))
    + p('Use <b>p or np</b> for defective units (a unit is good or bad), <b>c or u</b> for defects counted on a unit (many per unit possible). When the average count is small (under about 5) the c-chart lower limit sits at zero, so a run of low values is not detectable; widen the area of opportunity.')
    + p('<b>Small shifts.</b> A Shewhart chart is slow to see a half-sigma shift. An EWMA chart (lambda 0.2) or a CUSUM accumulates evidence from earlier points and detects a half-sigma shift in about a dozen points, compared with more than 40 for a three-sigma limit. Use them when a small drift is costly.')
    + PRAC('When a ' + DIFT + ' ranking depends on a reject rate, plot it as a p chart first so that you chase signals and not noise.'))
GUIDED_8B = guided(('Step 1. Decide: defective units or defects per unit?|', ['A unit that is good or bad is a defective.']), ('Step 2. Constant or varying size?|', ['Varying size needs moving limits.']), ('Step 3. Compute the average and the limits.|', ['3 sigma of the binomial or Poisson.']), ('Step 4. For slow drifts add an EWMA or CUSUM.|', ['Choose lambda before the data.']))
INDEP_8B = indep('A lab rejects 18 of 600 samples over 4 days (150 a day). Find the p-chart limits for n = 150.', '<p>p-bar = 0.030; sigma = sqrt(0.03 &times; 0.97 / 150) = %.4f; UCL = <b>%.4f</b>; LCL = max(0, %.4f) = <b>0</b>.</p>' % (math.sqrt(0.03 * 0.97 / 150), 0.03 + 3 * math.sqrt(0.03 * 0.97 / 150), 0.03 - 3 * math.sqrt(0.03 * 0.97 / 150)))
LESSON_8A2 = up('attribute-charts-and-chart-choice', L8B, guided=GUIDED_8B, independent=INDEP_8B, downloads=DL('control', 'the daily reject counts with moving p-chart limits.'))

# ===== VIII.B TPM and visual controls
LOSS6 = [('Breakdowns', 62), ('Setup and adjustments', 48), ('Minor stops', 37), ('Reduced speed', 55), ('Start-up rejects', 21), ('Production rejects', 33)]
TOT6 = sum(v for _, v in LOSS6); CUM6 = np.cumsum([v for _, v in sorted(LOSS6, key=lambda x: -x[1])]) / TOT6
MTBF = 180 / 4; MTTR = 62 / 4; AV = MTBF / (MTBF + MTTR); PM_COST = 6 * 45; FAIL_COST = 2.2 * 310
F_TP = bars_svg('Six big losses, minutes per week', [n for n, _ in LOSS6], [v for _, v in LOSS6], 'Weekly minutes for the six losses: breakdowns %d, reduced speed %d, setup %d, minor stops %d, production rejects %d, start-up rejects %d.' % (62, 55, 48, 37, 33, 21), 'Minutes')
L8C = (h('A case from the winder: autonomous care and the six big losses') + F_TP + p('The six big losses weekly for the winder (%s) total %d minutes, and the top three make %.0f percent.' % (SIM, TOT6, 100 * CUM6[2]))
    + p('<b>MTBF</b> = operating time / failures = 180 h / 4 = %.0f h. <b>MTTR</b> = repair time / failures = 62 h / 4 = %.1f h. Inherent availability = MTBF / (MTBF + MTTR) = <b>%.1f percent</b>. Cutting MTTR in half (spares at the line, a lube route) lifts it to %.1f percent; doubling MTBF with condition checks lifts it to %.1f percent.' % (MTBF, MTTR, 100 * AV, 100 * MTBF / (MTBF + MTTR / 2), 100 * 2 * MTBF / (2 * MTBF + MTTR)))
    + tbl('Planned against failure cost', ['Item', 'Cost'], [('Six planned lube and clean checks a month at $45', money(PM_COST)), ('Expected cost of 2.2 failures at $310 each', money(FAIL_COST)), ('Net monthly benefit if checks cut failures by 60%', money(0.6 * FAIL_COST - PM_COST))])
    + p('The TPM pillars most useful here are <b>autonomous maintenance</b> (operators clean, inspect and lubricate), <b>planned maintenance</b>, focused improvement and training. Make abnormalities visible: colour bands on gauges, labelled lube points, a shadow board, a red tag for a defect, an andon light and a one-page standard work sheet at the station. If an abnormality takes a specialist to spot, the control is not yet visual.')
    + PRAC('Link the six losses to the ' + OEE + ': each loss belongs to availability, performance or quality, so the pareto shows where a point of OEE sits.'))
GUIDED_8C = guided(('Step 1. Quantify the six big losses.|', ['Minutes per week, by loss.']), ('Step 2. Compute MTBF, MTTR and availability.|', ['From the maintenance log.']), ('Step 3. Cost planned checks against failures.|', ['Frequency times cost.']), ('Step 4. Make each abnormality visible at the point of use.|', ['Colour, label, shadow, light.']))
INDEP_8C = indep('A pump runs 1,200 h with 6 failures and 30 h of repair. Find MTBF, MTTR and availability.', '<p>MTBF = <b>200 h</b>; MTTR = <b>5 h</b>; availability = 200 / 205 = <b>%.1f%%</b>.</p>' % (100 * 200 / 205))
LESSON_8B = up('tpm-and-visual-controls', L8C, guided=GUIDED_8C, independent=INDEP_8C, downloads=DL('control', 'the six losses, MTBF and MTTR, and the planned-against-failure cost.'))

# ===== VIII.C measurement reanalysis and control plan
CP_OLD = 1.15; CP_NEW = 1.46; CPK_OLD = 1.03; CPK_NEW = 1.31; BEFORE = 0.082; AFTER = 0.035
SAVE_Y = (BEFORE - AFTER) * 1_800_000 * 2.10 * 0.65
CTRL = [('Seal temperature', 'Operator, each hour', 'X-bar and R chart (n = 5)', 'Out of limits: stop, call the lead', 'Line lead', 'Weekly'), ('Dwell time', 'PLC log', 'Automatic limit alarm', 'Alarm stops the feed', 'Maintenance', 'Monthly'), ('Seal strength', 'Lab, each shift', 'Individuals chart', 'Re-test, hold the lot', 'Quality', 'Weekly'), ('Reject rate', 'End of shift', 'p chart', 'Review at the next meeting', 'Supervisor', 'Weekly')]
L8D = (h('A case from the handover: did the fix hold, and who owns it?') + tbl('Re-analysis after the improvement (%s)' % SIM, ['Measure', 'Before', 'After'], [('Cp', '%.2f' % CP_OLD, '%.2f' % CP_NEW), ('Cpk', '%.2f' % CPK_OLD, '%.2f' % CPK_NEW), ('Reject rate', '%.1f%%' % (100 * BEFORE), '%.1f%%' % (100 * AFTER))])
    + p('Compare like with like: the same gauge study, the same sampling and the same definition of a reject. Test whether the change is real with a capability interval and a two-proportion test, not by eye. A reject-rate drop from %.1f to %.1f percent on 1.8 million units at $2.10 with 65 percent of the scrap cost avoidable is worth about <b>%s</b> a year; claim it only after three months of stable data.' % (100 * BEFORE, 100 * AFTER, money(SAVE_Y)))
    + tbl('Control plan', ['Characteristic', 'How measured', 'Control method', 'Reaction plan', 'Owner', 'Review'], CTRL)
    + p('A control plan names the characteristic, how and how often it is measured, the method, the reaction plan, and the owner. A plan without a reaction plan is a data collection exercise. Update the process map, the FMEA (re-scored detection), the standard work and the training record at the same time; otherwise the next shift runs the old way.')
    + PRAC('Use the control plan as the artefact the ' + GFW + ' handover signs off; the owner, not the project team, holds it.'))
GUIDED_8D = guided(('Step 1. Re-run the baseline measures the same way.|', ['Same gauge, same definition.']), ('Step 2. Test the change and value it.|', ['Interval and test, then dollars.']), ('Step 3. Write the control plan with a reaction plan.|', ['Who does what when it goes out.']), ('Step 4. Update FMEA, process map and standard work.|', ['One change, five documents.']))
INDEP_8D = indep('A school bus route cut late arrivals from 14%% to 6%% of 900 trips. Is that a lasting change? What would you check before claiming it?', '<p>z = %.2f, p = %.5f: it is real in the data. Before claiming it, check the gauge (how lateness is measured), that the weather and driver mix are comparable, and that the gain holds for three months with a control chart and a named owner.</p>' % ((0.14 - 0.06) / math.sqrt(0.10 * 0.90 * 2 / 900), 2 * ss.norm.sf((0.14 - 0.06) / math.sqrt(0.10 * 0.90 * 2 / 900))))
LESSON_8C = up('measurement-reanalysis-and-control-plan', L8D, guided=GUIDED_8D, independent=INDEP_8D, downloads=DL('control', 'the before and after table and the control-plan template.'))

# ===== VIII.D sustaining the gain
MO = list(range(1, 13)); AUDIT = [94, 93, 92, 90, 88, 85, 82, 80, 78, 76, 75, 74]; DEC = (AUDIT[0] - AUDIT[-1]) / 11
STD = 85
SLIP = [i + 1 for i, v in enumerate(AUDIT) if v < STD][0]
F_AU = figs.runchart('Monthly audit score, percent', [float(v) for v in AUDIT], 'The audit score slides from 94 to 74 percent over 12 months; it first falls below the 85 percent standard in month %d.' % SLIP, xlabel='Month', ylabel='Score', median=float(STD))
AVOID = 35000
L8E = (h('A case from month nine: the gain is leaking') + F_AU
    + p('Twelve monthly audits of the new standard work (%s). The score loses an average of %.1f points a month and first falls below the %d percent standard in month %d. Two years of data in many plants look like this: a gain that is not maintained decays on a straight line, not in a single step.' % (SIM, DEC, STD, SLIP))
    + tbl('What holds a gain', ['Mechanism', 'What it does', 'What happens without it'], [('Standard work and visual controls', 'Makes the right way the easy way', 'Each shift improvises'), ('Control chart with a reaction plan', 'Detects drift while it is small', 'Found by a complaint'), ('Layered audit', 'Supervisor checks daily, manager weekly', 'Audit stops after the project'), ('Training and refreshers', 'Brings new people up to standard', 'Knowledge leaves with turnover'), ('Metric in the weekly review', 'Keeps it on the agenda', 'Replaced by the next priority'), ('Named owner', 'Someone answers for the gain', 'Everyone assumes someone else does')])
    + p('Put a value on the slide: if the gain is worth %s a year and the score decays to the pre-project level in about a year, the cost of doing nothing is close to the whole gain. Two hours a week of layered audit (about %s a year at $55 an hour) is cheap by comparison.' % (money(AVOID), money(2 * 52 * 55)))
    + p('Close the project formally: hand the control plan to the process owner, transfer the lessons learned to the library, thank the team, and set a 90-day review. Lessons learned are specific: what was tried, what it cost, what held and what did not.')
    + PRAC('The ' + GFW + ' sustain gate does exactly this: it asks for the owner, the layered audit schedule and the 90-day review date before release.'))
GUIDED_8E = guided(('Step 1. Chart the post-project measure, not just the project target.|', ['Audit and result, monthly.']), ('Step 2. Set the standard and the trigger.|', ['Below the standard, act.']), ('Step 3. Assign the owner and the layered audit.|', ['Daily, weekly, monthly.']), ('Step 4. Plan the 90-day review and the lessons learned.|', ['On the calendar before closing.']))
INDEP_8E = indep('A hospital hand-hygiene audit falls from 96%% to 82%% over 8 months against a 90%% standard. When did it cross, assuming a straight decline, and what do you do?', '<p>Decline = 14/8 = %.2f points a month; it crosses 90 after (96&minus;90)/%.2f = <b>%.1f months</b>. Restart the layered audit, retrain, check the supplies and name an owner.</p>' % (14 / 8, 14 / 8, 6 / (14 / 8)))
LESSON_8D = up('sustaining-the-gain', L8E, guided=GUIDED_8E, independent=INDEP_8E, downloads=DL('control', 'the 12-month audit with the standard line and the owner schedule.'))
LESSONS = [LESSON_8A1, LESSON_8A2, LESSON_8B, LESSON_8C, LESSON_8D]
