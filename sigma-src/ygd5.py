"""Green Belt deep lessons, batch G4b (Control): X-bar and R chart, p and c charts, making the gain stick, TPM and OEE.
Original wording, invented Prairie Works data. Every number in the text is computed here."""
import numpy as np
from scipy import stats as ss
import green_course as G
from yc_base import *
import figs
from ydeep5 import PRAC, guided, indep
from ydeep7 import bars_svg
from ygd1 import up, DIFT, PROFIT, GFW, OEE
from ygcc import cc_svg
LINK = '/six-sigma-sensei/green-belt/downloads/control/green-control-workbook.xlsx'
def DL(what): return '<div class="ss-callout"><h3>Download for this lesson</h3><p><a href="%s" download>Excel workbook</a>: %s</p></div>' % (LINK, what)

# ============ VI.A X-bar and R chart: carton fill, 25 subgroups of 5; limits from the first 20
rng = np.random.default_rng(401)
XS = np.array([np.round(rng.normal(500.0 + (3.4 if k >= 20 else 0.0), 2.0, 5), 1) for k in range(25)])
XB = XS.mean(axis=1); RG = XS.max(axis=1) - XS.min(axis=1)
A2, D3, D4, D2 = 0.577, 0.0, 2.114, 2.326
XBB = float(XB[:20].mean()); RB = float(RG[:20].mean())
UCLX, LCLX = XBB + A2 * RB, XBB - A2 * RB; UCLR = D4 * RB; LCLR = D3 * RB; SIGW = RB / D2
OUTX = [i for i in range(25) if XB[i] > UCLX or XB[i] < LCLX]
RUN = []
for i in range(8, 25):
    seg = XB[i - 8:i + 1]
    if all(v > XBB for v in seg) or all(v < XBB for v in seg): RUN.append(i)
FLAG = sorted(set(OUTX) | set(RUN))
assert len(OUTX) >= 1 and min(FLAG) >= 20
F_X = cc_svg('X-bar chart, carton fill weight in grams', [float(v) for v in XB], XBB, UCLX, LCLX, 'Averages of 25 subgroups of five cartons. Limits are set from the first 20 subgroups: centre %.1f g, limits %.1f and %.1f. From subgroup 21 the averages climb; subgroups %s are flagged in the accent colour.' % (XBB, LCLX, UCLX, ', '.join(str(i + 1) for i in FLAG)), 'Grams', flags=set(FLAG))
F_R = cc_svg('R chart, range within each subgroup', [float(v) for v in RG], RB, UCLR, LCLR, 'Ranges of the same 25 subgroups. Centre %.1f g, upper limit %.1f. All ranges stay inside, so the spread within subgroups did not change; only the average did.' % (RB, UCLR), 'Grams')
L6A = (h('A case from the packing line: limits from the process, not the customer') + p('Every half hour take five consecutive cartons and weigh them (%s). Plot each subgroup average on an <b>X-bar chart</b> and each range on an <b>R chart</b>. Set the limits from 20 stable subgroups, then keep using them.' % SIM)
    + tbl('The calculation', ['Quantity', 'Value', 'Rule'], [('Grand average of the 20 subgroup averages', '%.2f g' % XBB, 'Centre line of the X-bar chart'), ('Average range', '%.2f g' % RB, 'Centre line of the R chart'), ('X-bar limits', '%.2f to %.2f g' % (LCLX, UCLX), 'Centre &plusmn; A2 &times; R-bar, A2 = %.3f for n = 5' % A2), ('R chart upper limit', '%.2f g' % UCLR, 'D4 &times; R-bar, D4 = %.3f for n = 5' % D4), ('Within-subgroup sigma', '%.2f g' % SIGW, 'R-bar / d2, d2 = %.3f for n = 5' % D2)])
    + F_X + F_R
    + p('<b>Signals.</b> A point beyond a limit, or nine in a row on one side of the centre line, means something changed (older books use eight). Here the average moves up from subgroup 21: subgroup%s %s flagged. The R chart is quiet, so the spread is unchanged. A weigher or filler setting shifted. Find it, correct it, and record what you did on the chart.' % ('s' if len(FLAG) > 1 else '', ', '.join(str(i + 1) for i in FLAG)))
    + p('<b>Do not</b> put specification limits on a control chart, and do not recalculate the limits every time you plot (they would chase the drift). Recalculate only after a confirmed, lasting improvement. Control limits show what the process <i>is doing</i>; specifications state what the customer <i>wants</i>. A process in control can still be incapable, and a capable one can drift out of control.')
    + PRAC('The charts above turn the ' + GFW + ' sustainment gate from a promise into a routine: someone plots, someone reacts, and the reaction is logged.'))
GUIDED_A = guided(('Step 1. Choose the characteristic and the subgroup.|', ['Consecutive items from one machine: variation inside a subgroup is the short-term noise.']), ('Step 2. Collect 20 to 25 subgroups.|', ['Enough to include normal variation across shifts.']), ('Step 3. Compute averages and ranges, then limits.|', ['A2, D3, D4 from the table for your subgroup size.']), ('Step 4. Plot, read the signals, react, annotate.|', ['A signal with no action is a wasted chart.']))
INDEP_A = indep('A clinic lab weighs 4 samples every hour. From 20 stable subgroups, X-double-bar = 12.40 g and R-bar = 0.30 g. The constants for n = 4 are A2 = 0.729 and D4 = 2.282. Find the X-bar limits and the upper range limit.', '<p>X-bar limits: 12.40 &plusmn; 0.729 &times; 0.30 = 12.40 &plusmn; %.3f, so %.3f to %.3f g. R chart upper limit: 2.282 &times; 0.30 = %.3f g. The lower range limit for n = 4 is zero.</p>' % (0.729 * 0.30, 12.40 - 0.729 * 0.30, 12.40 + 0.729 * 0.30, 2.282 * 0.30))
LESSON_A = up('build-and-read-a-control-chart', L6A, guided=GUIDED_A, independent=INDEP_A, downloads=DL('the 25 subgroups, limits from the first 20, signals flagged by formula.'))

# ============ VI.A p chart and c chart
rng = np.random.default_rng(403)
NP = [int(v) for v in rng.integers(340, 460, 20)]; PD = [int(rng.binomial(n, 0.05)) for n in NP]; PD[13] = int(NP[13] * 0.10)
PBAR = sum(PD) / sum(NP); PU = [PBAR + 3 * np.sqrt(PBAR * (1 - PBAR) / n) for n in NP]; PL = [max(0.0, PBAR - 3 * np.sqrt(PBAR * (1 - PBAR) / n)) for n in NP]; PP = [d / n for d, n in zip(PD, NP)]
POUT = [i for i in range(20) if PP[i] > PU[i] or PP[i] < PL[i]]
CC = [int(v) for v in rng.poisson(4.2, 20)]; CC[7] = 12; CBAR = float(np.mean(CC)); CU = CBAR + 3 * np.sqrt(CBAR); CL = max(0.0, CBAR - 3 * np.sqrt(CBAR)); COUT = [i for i in range(20) if CC[i] > CU or CC[i] < CL]
assert len(POUT) >= 1 and len(COUT) >= 1
F_P = cc_svg('p chart, share of cartons rejected, by day', PP, PBAR, PU[-1], PL[-1], 'Daily reject share on about 400 cartons a day. The limits step up and down with each day\u2019s sample size. Centre %.3f. Day %s is flagged above its upper limit.' % (PBAR, ', '.join(str(i + 1) for i in POUT)), 'Share', flags=set(POUT), ucls=PU, lcls=PL)
F_C = cc_svg('c chart, surface defects per 100 m of coil', [float(v) for v in CC], CBAR, CU, CL, 'Defects counted on each of 20 coils of 100 metres. Centre %.1f, upper limit %.1f. Coil %s is flagged.' % (CBAR, CU, ', '.join(str(i + 1) for i in COUT)), 'Defects', flags=set(COUT))
L6B = (h('A case from final inspection: charts for counts') + tbl('Which chart for counts', ['Data', 'Chart', 'Centre line and limits'], [('Share of items defective, sample size varies', 'p chart', 'p-bar &plusmn; 3 &times; square root of p-bar (1 &minus; p-bar) / n'), ('Number of defective items, constant sample size', 'np chart', 'n p-bar &plusmn; 3 &times; square root of n p-bar (1 &minus; p-bar)'), ('Defects per unit of constant size', 'c chart', 'c-bar &plusmn; 3 &times; square root of c-bar'), ('Defects per unit, size varies', 'u chart', 'u-bar &plusmn; 3 &times; square root of u-bar / n'), ('Single measurements, one per time', 'Individuals and moving range', 'Mean &plusmn; 2.66 &times; average moving range')])
    + p('<b>p chart.</b> Twenty days of final inspection, %d to %d cartons a day (%s). The overall reject share is p-bar = %.3f. Each day gets its own limits, so a day with 340 cartons has wider limits than one with 460. Day %s is above its limit: %d rejects of %d, or %.1f percent.' % (min(NP), max(NP), SIM, PBAR, ', '.join(str(i + 1) for i in POUT), PD[POUT[0]], NP[POUT[0]], 100 * PP[POUT[0]]))
    + F_P
    + p('<b>c chart.</b> Surface defects on 20 coils of 100 metres each. Average c-bar = %.1f. Upper limit = %.1f + 3 &times; square root of %.1f = %.1f. Coil %s has %d defects, a clear signal; look at what ran that day.' % (CBAR, CBAR, CBAR, CU, ', '.join(str(i + 1) for i in COUT), CC[COUT[0]]))
    + F_C
    + p('A defective item and a defect are not the same thing (see the Yellow Belt lesson): a defective carton may carry several defects, and a p chart counts the cartons, a c chart counts the marks. Choose the chart from what you counted.')
    + PRAC('Reject rate and claims are the two counts most worth charting for a ' + DIFT + ' review: a signal on the chart is the cheapest early warning there is.'))
GUIDED_B = guided(('Step 1. Decide what you are counting.|', ['Defective items or defects? Constant or varying area or sample?']), ('Step 2. Pick the chart from the table.|', ['p or np for items, c or u for defects.']), ('Step 3. Compute the centre line and limits.|', ['For a p chart, limits change with each sample size.']), ('Step 4. Investigate signals the same day.|', ['Record the cause beside the point.']))
INDEP_B = indep('A call centre logs missed calls over 20 days: about 300 calls a day, with 18 missed on an average day. Find p-bar and the upper control limit for a day of 300 calls.', '<p>p-bar = 18 / 300 = 0.060. Upper limit = 0.060 + 3 &times; square root of (0.060 &times; 0.940 / 300) = 0.060 + 3 &times; %.4f = <b>%.3f</b>, about %.0f missed calls. A day with more than %.0f missed calls out of 300 is a signal.</p>' % (np.sqrt(0.06 * 0.94 / 300), 0.06 + 3 * np.sqrt(0.06 * 0.94 / 300), 300 * (0.06 + 3 * np.sqrt(0.06 * 0.94 / 300)), 300 * (0.06 + 3 * np.sqrt(0.06 * 0.94 / 300))))
LESSON_B = up('charts-for-counts-and-proportions', L6B, guided=GUIDED_B, independent=INDEP_B, downloads=DL('the p chart and c chart with limits computed per point.'))

# ============ VI.B make the gain stick: individuals chart of weekly yield after the improvement
rng = np.random.default_rng(405)
WK = np.round(np.r_[rng.normal(91.5, 0.5, 12), rng.normal(91.5, 0.3, 10) - np.linspace(0.8, 2.2, 10)], 1)
MRV = np.abs(np.diff(WK[:12])); MRB = float(MRV.mean()); XBAR = float(WK[:12].mean()); UCLI = XBAR + 2.66 * MRB; LCLI = XBAR - 2.66 * MRB
SLIP = [i for i in range(8, 22) if all(v < XBAR for v in WK[i - 8:i + 1])]
FLAGI = sorted(set(SLIP) | {i for i in range(22) if WK[i] < LCLI or WK[i] > UCLI})
GAIN_PTS = 1.5; GAIN_YR = GAIN_PTS / 100 * 4200 * 140 * 12; LOST = GAIN_YR * 0.5
assert len(FLAGI) >= 1
F_I = cc_svg('Weekly yield after the improvement, individuals chart', [float(v) for v in WK], XBAR, UCLI, LCLI, 'Weekly yield in percent for 22 weeks after the change. Limits come from the first 12 weeks: centre %.1f, limits %.1f and %.1f. From week 13 the yield drifts downward; weeks %s are flagged.' % (XBAR, LCLI, UCLI, ', '.join(str(i + 1) for i in FLAGI)), 'Yield %', flags=set(FLAGI))
L6C = (h('A case from the slitter: the saving that disappears') + p('The edge-guide change lifted yield by %.1f points, worth $%s a year. Twenty-two weeks later the chart tells a different story (%s).' % (GAIN_PTS, '{:,.0f}'.format(GAIN_YR), SIM)) + F_I
    + p('There is no point outside the limits, but weeks %s are flagged because a run of nine below the centre line is a signal. Yield has been sliding, and nobody saw it because each week still looked acceptable. If half the gain leaks away over a year, the loss is about <b>$%s</b>.' % (', '.join(str(i + 1) for i in FLAGI), '{:,.0f}'.format(LOST)))
    + tbl('A control plan: who watches what', ['What', 'How', 'How often', 'Limit or rule', 'Reaction', 'Owner'], [('Edge guide setting', 'Gauge check against the setpoint sheet', 'Each coil change', 'Within 0.2 mm', 'Reset and log', 'Operator'), ('Yield', 'Individuals chart', 'Weekly', 'Beyond limits or 8 on one side', 'Open an A3, check the setting', 'Supervisor'), ('Method', 'Standard work audit', 'Monthly', '10 checks, 9 or more pass', 'Retrain and re-audit', 'Area manager'), ('Gain', 'Savings vs baseline', 'Quarterly', 'At least 1.0 point held', 'Review at the gate meeting', 'Finance and champion')])
    + p('<b>Making it stick:</b> standard work with the new setting written in, training of the crew that was not in the project, layered audits at the supervisor and manager level, a named owner for the chart, and a PDCA loop: <b>Plan</b> the action when a signal appears, <b>Do</b> it, <b>Check</b> the chart, <b>Act</b> to keep or change the standard. Hand over formally: the project closes, the process owner signs.')
    + PRAC('Handover is a ' + GFW + ' gate: the project is not closed until the owner accepts the chart, the control plan and the audit schedule.'))
GUIDED_C = guided(('Step 1. Chart the metric every period after the change.|', ['Individuals chart: limits from the first 12 stable points.']), ('Step 2. Write the control plan.|', ['What, how, how often, limit, reaction, owner.']), ('Step 3. Add audits at two levels.|', ['A supervisor check and a manager check.']), ('Step 4. Review the chart at a fixed meeting.|', ['A signal that nobody reviews is just a line on paper.']))
INDEP_C = indep('A hospital reduced medication errors from 12 to 5 a month by a new double-check. Three months later it is 8. What do you do and what do you put in the control plan?', '<p>Treat the rise as a signal and look at what changed: staffing, who does the double-check, whether it is skipped on busy shifts. Control plan: audit the double-check weekly on a sample of 20 administrations, chart errors monthly on an individuals chart, name the pharmacy manager as owner, and re-train new staff within two weeks of hire.</p>')
LESSON_C = up('make-the-gain-stick', L6C, guided=GUIDED_C, independent=INDEP_C, downloads=DL('the 22-week individuals chart with moving ranges and the savings leak calculation.'))

# ============ VI.C TPM and OEE: one shift on Line 3
PLAN = 480; BRK = 34; CHG = 28; RUN_T = PLAN - BRK - CHG; IDEAL = 25.0 / 60; TOTAL = 150.0; GOODT = 142.5
AV = RUN_T / PLAN; IDEAL_OUT = RUN_T * IDEAL; PF = TOTAL / IDEAL_OUT; QL = GOODT / TOTAL; OEEV = AV * PF * QL
CAL = 1440; LOAD = PLAN / CAL; TEEP = OEEV * LOAD
B2 = BRK * 0.5; RUN2 = PLAN - B2 - CHG; OEE2 = (RUN2 / PLAN) * (TOTAL * RUN2 / RUN_T / (RUN2 * IDEAL)) * QL
assert 0.60 < OEEV < 0.80
F_OE = bars_svg('OEE parts, percent', ['Availability', 'Performance', 'Quality', 'OEE'], [round(100 * AV, 1), round(100 * PF, 1), round(100 * QL, 1), round(100 * OEEV, 1)], 'The three parts of OEE for one shift on Line 3: availability %.1f percent, performance %.1f percent, quality %.1f percent. Multiplied, they give OEE of %.1f percent.' % (100 * AV, 100 * PF, 100 * QL, 100 * OEEV), 'Percent')
L6D = (h('A case from Line 3: one shift, three losses') + p('The same definitions as the <a href="/lean-sensei/oee-ooe-and-teep/">OEE, OOE and TEEP course</a>; here we compute them once and read the losses. Planned production time is %d minutes. Breakdowns took %d minutes and a changeover %d. The ideal rate is 25 tonnes an hour. The line made %.0f tonnes, of which %.1f were good (%s).' % (PLAN, BRK, CHG, TOTAL, GOODT, SIM))
    + tbl('OEE for the shift', ['Part', 'Calculation', 'Result'], [('Availability', 'Run time %d / planned %d' % (RUN_T, PLAN), '%.1f%%' % (100 * AV)), ('Performance', 'Actual %.0f t / ideal %.1f t at the ideal rate' % (TOTAL, IDEAL_OUT), '%.1f%%' % (100 * PF)), ('Quality', 'Good %.1f t / total %.0f t' % (GOODT, TOTAL), '%.1f%%' % (100 * QL)), ('OEE', 'Availability &times; performance &times; quality', '%.1f%%' % (100 * OEEV)), ('TEEP', 'OEE &times; loading (%d planned of %d calendar minutes)' % (PLAN, CAL), '%.1f%%' % (100 * TEEP))])
    + F_OE
    + p('The lost time reads three ways: %d minutes of <b>availability</b> loss (breakdown and changeover), %.0f tonnes of <b>performance</b> loss against the ideal rate during run time (slow running and small stops), and %.1f tonnes of <b>quality</b> loss. If breakdowns were halved, availability rises by %.1f points and OEE to about %.1f percent, if the running rate holds.' % (BRK + CHG, IDEAL_OUT - TOTAL, TOTAL - GOODT, 100 * (B2 / PLAN) if False else 100 * ((BRK - B2) / PLAN), 100 * OEE2))
    + h('What TPM adds') + ul('<b>Autonomous maintenance:</b> operators clean, inspect and lubricate against a standard, so wear shows early.', '<b>Planned maintenance:</b> time-based and condition-based tasks, spares kept for the parts that fail.', '<b>Focused improvement:</b> attack the biggest losses with project teams.', '<b>Early equipment management and training:</b> design out the known problems, train operators and maintainers.')
    + p('Track mean time between failures and mean time to repair for the worst assets, and put the maintenance work on the control plan from the previous lesson.')
    + PRAC('Run OEE with the ' + DIFT + ': the Index ranks which loss to attack first, and OEE shows the effect after the fix.'))
GUIDED_D = guided(('Step 1. Record planned time, stops, ideal rate and counts.|', ['Everything must reconcile: total equals good plus bad.']), ('Step 2. Compute availability, performance, quality.|', ['Multiply them for OEE.']), ('Step 3. Rank the losses.|', ['A Pareto chart in minutes or tonnes.']), ('Step 4. Pick one loss and set an action with an owner.|', ['Track the part of OEE it should move.']))
INDEP_D = indep('A filling line has 450 planned minutes, 45 minutes of stops, an ideal rate of 40 units a minute, 14,400 units made and 13,900 good. Find OEE.', '<p>Availability = 405 / 450 = %.3f. Ideal output = 405 &times; 40 = 16,200; performance = 14,400 / 16,200 = %.3f. Quality = 13,900 / 14,400 = %.3f. OEE = %.3f, or <b>%.1f percent</b>.</p>' % (405 / 450, 14400 / 16200, 13900 / 14400, 405 / 450 * 14400 / 16200 * 13900 / 14400, 100 * 405 / 450 * 14400 / 16200 * 13900 / 14400))
LESSON_D = up('total-productive-maintenance-and-oee', L6D, guided=GUIDED_D, independent=INDEP_D, downloads=DL('the OEE calculation, loss ranking and the halved-breakdown scenario.'))
LESSONS = [LESSON_A, LESSON_B, LESSON_C, LESSON_D]
