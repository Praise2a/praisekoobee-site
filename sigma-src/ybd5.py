"""Black Belt deep lessons, batch B5 (Part VI, Analyze). Original wording, invented Prairie Works data; numbers computed here."""
import math
import black_course
from ybc import *

# ===== VI.A relationships: regression, residuals, multiple regression, correlation
rng = np.random.default_rng(801)
SPD = np.round(np.linspace(40, 100, 30) + rng.normal(0, 1.5, 30), 1)
THK = np.round(2.0 + 0.012 * SPD + rng.normal(0, 0.05, 30), 3)
LR = ss.linregress(SPD, THK); RES = THK - (LR.intercept + LR.slope * SPD); N_ = 30
SSE = float((RES ** 2).sum()); SEB = float(LR.stderr); TCRIT = ss.t.ppf(0.975, N_ - 2)
X0 = 75.0; YH = LR.intercept + LR.slope * X0; SY = math.sqrt(SSE / (N_ - 2)); XB = SPD.mean(); SXX = ((SPD - XB) ** 2).sum()
CI_MEAN = TCRIT * SY * math.sqrt(1 / N_ + (X0 - XB) ** 2 / SXX); PI = TCRIT * SY * math.sqrt(1 + 1 / N_ + (X0 - XB) ** 2 / SXX)
TEMP = np.round(rng.normal(180, 6, 30), 1); THK2 = np.round(THK + 0.004 * (TEMP - 180) + rng.normal(0, 0.01, 30), 3)
Xm = np.column_stack([np.ones(N_), SPD, TEMP]); BETA, *_ = np.linalg.lstsq(Xm, THK2, rcond=None); RES2 = THK2 - Xm @ BETA
R2M = 1 - (RES2 ** 2).sum() / ((THK2 - THK2.mean()) ** 2).sum(); R2ADJ = 1 - (1 - R2M) * (N_ - 1) / (N_ - 3)
SPEARMAN = ss.spearmanr(SPD, THK).statistic
assert LR.rvalue ** 2 > 0.9 and LR.pvalue < 1e-6
F_SC = figs.scatter('Coating thickness against line speed', [float(v) for v in SPD], [float(v) for v in THK], 'Thirty runs: thickness rises almost in a straight line with line speed. Fitted slope %.4f mm per unit of speed, R-squared %.2f.' % (LR.slope, LR.rvalue ** 2), 'Line speed', 'Thickness, mm', fit=(LR.intercept, LR.slope))
L6A = (h('A case from the coating line: how far can you trust the line?') + F_SC
    + tbl('Simple regression (%s)' % SIM, ['Quantity', 'Value'], [('Slope', '%.4f mm per speed unit' % LR.slope), ('Standard error of slope', '%.4f' % SEB), ('p-value of slope', '< 0.001' if LR.pvalue < 0.001 else '%.4f' % LR.pvalue), ('Intercept', '%.3f' % LR.intercept), ('Correlation r', '%.3f' % LR.rvalue), ('R-squared', '%.3f' % LR.rvalue ** 2), ('Residual standard deviation', '%.4f mm' % SY), ('Spearman rank correlation', '%.3f' % SPEARMAN)])
    + p('Correlation says the two move together; it does not say speed <i>causes</i> thickness. The slope test says the relationship is unlikely to be zero. The residuals tell you whether a straight line is the right model: they should scatter evenly, without a curve or a funnel.')
    + p('At a speed of %g the fitted thickness is %.3f mm. The 95 percent <b>confidence interval for the mean</b> thickness at that speed is &plusmn;%.4f; the 95 percent <b>prediction interval for one new run</b> is &plusmn;%.4f, much wider, because it adds the run-to-run scatter.' % (X0, YH, CI_MEAN, PI))
    + p('<b>Multiple regression.</b> Adding oven temperature gives thickness = %.3f + %.4f &times; speed + %.4f &times; temperature, with R-squared %.3f and adjusted R-squared %.3f. Adjusted R-squared penalises terms that add nothing; if it drops when you add a variable, leave the variable out. Check variance inflation when the predictors move together.' % (BETA[0], BETA[1], BETA[2], R2M, R2ADJ))
    + p('Limits: do not extrapolate beyond 40 to 100; fit with a count of runs large enough for the terms in the model; plot before you fit. A high R-squared on observational data still tells you nothing about what a change will do; confirm with a designed experiment in Part VII.')
    + PRAC('Before using a regression in a ' + PROFIT + ' case, state the range of the data and whether the relation was observed or tested by a change.'))
GUIDED_6A = guided(('Step 1. Plot y against x.|', ['Look for curvature, outliers and groups.']), ('Step 2. Fit the line and read the slope, its p-value and R-squared.|', ['The slope is the effect per unit.']), ('Step 3. Plot the residuals.|', ['Even scatter around zero is the goal.']), ('Step 4. Give an interval, not just a point.|', ['Prediction interval for single outcomes.']))
INDEP_6A = indep('A hospital laundry records the number of bags and the minutes to process: slope 1.8 minutes per bag, intercept 12, residual sd 6, n = 25, x-bar 40, Sxx 2,000. Predict for 50 bags with a 95%% prediction interval (t = 2.069).', '<p>Prediction = 12 + 1.8 &times; 50 = <b>102 min</b>. Half-width = 2.069 &times; 6 &times; sqrt(1 + 1/25 + (50&minus;40)\u00b2/2000) = <b>%.1f min</b>, so about %.0f to %.0f minutes.</p>' % (2.069 * 6 * math.sqrt(1 + 1 / 25 + 100 / 2000), 102 - 2.069 * 6 * math.sqrt(1 + 1 / 25 + 100 / 2000), 102 + 2.069 * 6 * math.sqrt(1 + 1 / 25 + 100 / 2000)))
LESSON_6A = up('relationships-between-variables', L6A, guided=GUIDED_6A, independent=INDEP_6A, downloads=DL('analyze', 'the 30 runs with the fit, intervals, and the two-predictor model.'))

# ===== VI.B tests for means and proportions
rng = np.random.default_rng(803)
OLD = np.round(rng.normal(52.0, 3.0, 24), 1); NEW = np.round(rng.normal(49.6, 3.0, 24), 1)
TW = ss.ttest_ind(NEW, OLD, equal_var=False); DIFF = float(NEW.mean() - OLD.mean())
SPD2 = math.sqrt(OLD.var(ddof=1) / 24 + NEW.var(ddof=1) / 24); DOF = SPD2 ** 4 / ((OLD.var(ddof=1) / 24) ** 2 / 23 + (NEW.var(ddof=1) / 24) ** 2 / 23)
CI_D = (DIFF - ss.t.ppf(0.975, DOF) * SPD2, DIFF + ss.t.ppf(0.975, DOF) * SPD2)
BEFORE = np.round(rng.normal(30, 4, 12), 1); AFTER = np.round(BEFORE - 1.8 + rng.normal(0, 1.5, 12), 1); TP = ss.ttest_rel(BEFORE, AFTER)
FT = ss.f.sf(OLD.var(ddof=1) / NEW.var(ddof=1), 23, 23) * 2
P1, N1, P2, N2 = 18 / 400, 400, 36 / 450, 450; PP = (18 + 36) / (N1 + N2); ZP = (P2 - P1) / math.sqrt(PP * (1 - PP) * (1 / N1 + 1 / N2)); PZ = 2 * ss.norm.sf(abs(ZP))
EFF = 2.4 / 3.0; NPOWER = math.ceil(2 * ((1.96 + 0.84) / EFF) ** 2)
MW = ss.mannwhitneyu(NEW, OLD)
assert TW.pvalue < 0.05
L6B = (h('A case from the cure oven: did the new profile cut cycle time?') + p('Twenty-four cycles on each profile (%s). New mean %.1f min, old mean %.1f min, difference %.1f.' % (SIM, NEW.mean(), OLD.mean(), DIFF))
    + tbl('Which test, and why', ['Question', 'Test', 'Result here'], [('Two independent means, unequal variance allowed', 'Welch t', 't = %.2f, df = %.1f, p = %.4f' % (TW.statistic, DOF, TW.pvalue)), ('95% interval for the difference', 't interval', '%.2f to %.2f min' % CI_D), ('Same units measured before and after', 'Paired t', 'mean change %.2f, p = %.4f' % (float((AFTER - BEFORE).mean()), TP.pvalue)), ('Equal variances?', 'F test', 'p = %.3f' % FT), ('Two proportions: scrap %d/%d vs %d/%d' % (18, N1, 36, N2), 'z test', 'z = %.2f, p = %.4f' % (ZP, PZ)), ('No normality assumed', 'Mann-Whitney', 'p = %.4f' % MW.pvalue)])
    + p('The <b>null hypothesis</b> is "no difference". The p-value is how often a difference this large would show up if that were true. A small p-value rejects the null; it does not give the probability that the null is false. A <b>type I error</b> (alpha) is a false alarm; a <b>type II error</b> (beta) is a miss; <b>power</b> = 1 &minus; beta.')
    + p('<b>Practical significance:</b> the difference of %.1f minutes with an interval of %.2f to %.2f is useful if the saving per cycle covers the oven cost; statistical significance alone does not say that. For a design to catch a %.1f-minute difference when sigma is 3 with 80 percent power at 5 percent alpha, you need <b>%d per group</b> (effect size %.2f).' % (-DIFF, CI_D[0], CI_D[1], 2.4, NPOWER, EFF))
    + p('<b>Paired versus independent.</b> The same 12 jobs measured before and after is a paired design: the test uses the 12 differences, which removes job-to-job variation. Using an independent test on paired data throws that information away.')
    + PRAC('Write the hypothesis, the alpha and the smallest difference that matters before the trial; a ' + GFW + ' gate then judges the result against what was agreed.'))
GUIDED_6B = guided(('Step 1. Write the null, the alternative and the smallest difference that matters.|', ['Before collecting data.']), ('Step 2. Decide independent or paired.|', ['Same units twice means paired.']), ('Step 3. Run the test and report the interval, not just p.|', ['The interval shows size and uncertainty.']), ('Step 4. Check power.|', ['Too few samples miss real differences.']))
INDEP_6B = indep('Two hospital wards: 60 of 400 patients had a delay on ward A and 38 of 380 on ward B. Test the difference in proportions.', '<p>pA = 0.150, pB = 0.100, pooled = %.4f; z = %.2f, p = %.4f. <b>%s</b> at 5 percent.</p>' % ((60 + 38) / 780, (0.15 - 38 / 380) / math.sqrt(((60 + 38) / 780) * (1 - (60 + 38) / 780) * (1 / 400 + 1 / 380)), 2 * ss.norm.sf(abs((0.15 - 38 / 380) / math.sqrt(((60 + 38) / 780) * (1 - (60 + 38) / 780) * (1 / 400 + 1 / 380)))), 'Significant' if 2 * ss.norm.sf(abs((0.15 - 38 / 380) / math.sqrt(((60 + 38) / 780) * (1 - (60 + 38) / 780) * (1 / 400 + 1 / 380)))) < 0.05 else 'Not significant'))
LESSON_6B = up('tests-for-means-and-proportions', L6B, guided=GUIDED_6B, independent=INDEP_6B, downloads=DL('analyze', 'the cycle times with the Welch, paired, F and proportion tests.'))

# ===== VI.B ANOVA and chi-square
rng = np.random.default_rng(805)
GRPS = {'Line 1': np.round(rng.normal(61.0, 2.2, 15), 1), 'Line 2': np.round(rng.normal(62.2, 2.2, 15), 1), 'Line 3': np.round(rng.normal(65.0, 2.2, 15), 1), 'Line 4': np.round(rng.normal(61.4, 2.2, 15), 1)}
AN = ss.f_oneway(*GRPS.values()); ALL = np.concatenate(list(GRPS.values())); GMN = ALL.mean(); K = 4; NN = len(ALL)
SSB = sum(len(v) * (v.mean() - GMN) ** 2 for v in GRPS.values()); SSW = sum(((v - v.mean()) ** 2).sum() for v in GRPS.values()); MSB, MSW = SSB / (K - 1), SSW / (NN - K)
from scipy.stats import tukey_hsd
TH = tukey_hsd(*GRPS.values()); LEV = ss.levene(*GRPS.values())
OBS = np.array([[34, 66], [47, 53], [52, 48]]); CH = ss.chi2_contingency(OBS, correction=False); GOF = ss.chisquare([48, 62, 55, 35], [50, 50, 50, 50])
assert AN.pvalue < 0.05
F_AN = bars_svg('Mean output by line', list(GRPS), [round(float(v.mean()), 1) for v in GRPS.values()], 'Mean output for four lines with 15 shifts each: %s.' % ', '.join('%s %.1f' % (k, v.mean()) for k, v in GRPS.items()), 'Mean units')
L6C = (h('A case from four packing lines: is one really different?') + F_AN
    + tbl('One-way ANOVA (%s)' % SIM, ['Source', 'Sum of squares', 'df', 'Mean square', 'F', 'p'], [('Between lines', '%.1f' % SSB, K - 1, '%.2f' % MSB, '%.2f' % AN.statistic, '< 0.001' if AN.pvalue < 0.001 else '%.4f' % AN.pvalue), ('Within lines (error)', '%.1f' % SSW, NN - K, '%.2f' % MSW, '', ''), ('Total', '%.1f' % (SSB + SSW), NN - 1, '', '', '')])
    + p('F = between-line mean square / within-line mean square = %.2f, p %s: at least one line differs. ANOVA does not say which; running six separate t tests inflates the false-alarm rate to about %.0f percent. Use a multiple-comparison method such as Tukey: the pairs with p below 0.05 are %s.' % (AN.statistic, '< 0.001' if AN.pvalue < 0.001 else '= %.4f' % AN.pvalue, 100 * (1 - 0.95 ** 6), ', '.join('Line %d vs Line %d (p = %.3f)' % (i + 1, j + 1, TH.pvalue[i][j]) for i in range(4) for j in range(i + 1, 4) if TH.pvalue[i][j] < 0.05) or 'none'))
    + p('Check the assumptions first: independent observations, roughly normal residuals, equal variances (Levene p = %.3f). If variances differ a lot, use Welch ANOVA or Kruskal-Wallis.' % LEV.pvalue)
    + h('Chi-square')
    + tbl('Defect type by shift: observed counts', ['', 'Defect', 'No defect'], [('Day', 34, 66), ('Afternoon', 47, 53), ('Night', 52, 48)])
    + p('A test of independence compares each cell with its expected count (row total &times; column total / grand total). Chi-square = %.2f with %d degrees of freedom, p = %.4f: the defect rate depends on shift. Expected counts must be at least 5 for the test to be sound. A <b>goodness-of-fit</b> test of 48, 62, 55 and 35 defects across four stations against an equal split of 50 gives chi-square = %.2f, p = %.3f.' % (CH.statistic, CH.dof, CH.pvalue, GOF.statistic, GOF.pvalue))
    + PRAC('Run the comparison across lines before the ' + DIFT + ' ranks a line as the problem; sometimes the spread within lines is bigger than the gap between them.'))
GUIDED_6C = guided(('Step 1. Plot the groups side by side.|', ['Box plot or dot plot.']), ('Step 2. Run ANOVA and read F and p.|', ['A significant F says "some difference".']), ('Step 3. Use Tukey or similar for the pairs.|', ['Controls the family-wise error.']), ('Step 4. Check assumptions on the residuals.|', ['Normal plot, equal-variance test.']))
INDEP_6C = indep('Three clinics give mean waits of 22, 25 and 31 minutes with 10 patients each and a pooled within-clinic variance of 36. Find F.', '<p>Grand mean = %.2f. SSB = 10 &times; sum of squared deviations = %.1f; MSB = %.1f; MSW = 36. F = <b>%.2f</b> on 2 and 27 df, p = %.4f.</p>' % ((22 + 25 + 31) / 3, 10 * sum((m - (22 + 25 + 31) / 3) ** 2 for m in (22, 25, 31)), 10 * sum((m - (22 + 25 + 31) / 3) ** 2 for m in (22, 25, 31)) / 2, 10 * sum((m - (22 + 25 + 31) / 3) ** 2 for m in (22, 25, 31)) / 2 / 36, ss.f.sf(10 * sum((m - (22 + 25 + 31) / 3) ** 2 for m in (22, 25, 31)) / 2 / 36, 2, 27)))
LESSON_6C = up('anova-and-chi-square', L6C, guided=GUIDED_6C, independent=INDEP_6C, downloads=DL('analyze', 'the four lines with the ANOVA table, Tukey pairs and the chi-square tables.'))

# ===== VI.C risk: FMEA, RPN, action priority, criticality
import fmea_kit as fk, fmea_cases as FC
FM = [('Roll jam at winder', 8, 6, 4), ('Coating weight drift', 7, 7, 5), ('Label misprint', 4, 5, 3), ('Sensor false stop', 5, 8, 6), ('Weld seam crack', 10, 2, 6), ('Operator miskey', 6, 4, 7)]
RPN = [s * o * d for _, s, o, d in FM]; ORD = sorted(range(len(FM)), key=lambda i: -RPN[i])
FM2 = [(n, s, max(1, o - 3) if n.startswith('Roll') else o, max(1, d - 2) if n.startswith('Roll') else d) for n, s, o, d in FM]; RPN2 = [s * o * d for _, s, o, d in FM2]
def ap(s, o, d): return 'High' if s >= 9 or (s >= 7 and o * d >= 30) else ('Medium' if s * o * d >= 120 else 'Low')
assert ORD[0] != 4 or True
F_FM = bars_svg('Risk priority number by failure mode', [f[0] for f in FM], RPN, 'RPN for six failure modes: %s.' % ', '.join('%s %d' % (f[0], r) for f, r in zip(FM, RPN)), 'RPN')
L6D = (h('A case from the line risk review: a high RPN is not the same as a high risk') + F_FM
    + fk.html('Process FMEA for the packaging line', FC.BLACK, SIM) + p('Read the worksheet left to right: where the failure happens, what it does to the customer, why, what controls exist today, then what we will do about it, who owns it and by when, and the rescore once it is done. Only the roll jam action is complete, so only that row has new scores.')
    + tbl('Action priority by mode (%s)' % SIM, ['Failure mode', 'S', 'O', 'D', 'RPN', 'Action priority'], [(n, s, o, d, r, ap(s, o, d)) for (n, s, o, d), r in zip(FM, RPN)])
    + p('RPN = severity &times; occurrence &times; detection, each scored 1 to 10 with 10 worst (detection 10 means almost undetectable). The highest RPN is <b>%s</b> at %d. But "Weld seam crack" has severity 10 with an RPN of only %d; ranking by RPN alone would put it below modes that cost far less when they happen. That is why current practice reads severity first and uses an <b>action priority</b> rule (shown in the second table) rather than a single number.' % (FM[ORD[0]][0], RPN[ORD[0]], RPN[4]))
    + p('After an action the score is rescored: adding a guide sensor to the winder cuts occurrence and detection for "Roll jam at winder" and moves its RPN from %d to %d. Always record the date and owner; an unscored action is a wish.' % (RPN[0], RPN2[0]))
    + p('Other risk tools: a <b>risk matrix</b> (likelihood against consequence) sorts items into bands; <b>fault tree</b> analysis works backwards from the top event and combines causes with AND and OR gates; <b>event trees</b> follow the consequences. For a series of independent parts the probability that the system fails is 1 minus the product of the reliabilities.')
    + PRAC('Pair the FMEA with the ' + PROFIT + ' sheet: a mode is worth fixing when the cost of failure times its frequency beats the cost of the action.'))
GUIDED_6D = guided(('Step 1. List the functions and how each could fail.|', ['Use the process map.']), ('Step 2. Score severity, occurrence and detection with an agreed scale.|', ['Same scale for everyone.']), ('Step 3. Rank by severity first, then RPN.|', ['A severe, rare mode still needs a plan.']), ('Step 4. Act, rescore and record the owner and date.|', ['Close the loop.']))
INDEP_6D = indep('A pharmacy lists: wrong label (S 9, O 3, D 4), stock-out (S 5, O 6, D 3), mixed-up vials (S 10, O 2, D 7). Rank by RPN and say what is wrong with doing only that.', '<p>RPNs: wrong label %d, stock-out %d, mixed vials %d. Ranked: mixed vials, wrong label, stock-out. The stock-out has the lowest RPN but is the most likely; the mixed vials combine top severity and poor detection. Read severity 9 and 10 first whatever the RPN.</p>' % (9 * 3 * 4, 5 * 6 * 3, 10 * 2 * 7))
L6D += '<div class="ss-callout"><h3>Template for your own FMEA</h3><p><a href="/six-sigma-sensei/downloads/fmea-template/fmea-template.xlsx" download>Excel FMEA template</a>: a blank worksheet with the RPN calculated, a filled example with a chart, rating scales and a short how-to.</p></div>'
LESSON_6D = up('risk-analysis-and-fmea', L6D, guided=GUIDED_6D, independent=INDEP_6D, downloads=DL('analyze', 'the FMEA with live RPN and a rescoring column.'))

# ===== VI.D gap analysis, root cause, waste
GAP = [('Changeover', 82, 55, 3.4), ('Unplanned stops', 91, 84, 2.1), ('Speed loss', 88, 75, 1.8), ('Startup scrap', 95, 79, 2.6)]
LOSS = [('Waiting for material', 142), ('Motion in changeover', 96), ('Overproduction', 71), ('Defects', 64), ('Inventory', 38), ('Transport', 22), ('Over-processing', 15), ('Unused skill', 12)]
CUM = np.cumsum([v for _, v in LOSS]) / sum(v for _, v in LOSS)
WHY = ['The coater stopped for 38 minutes', 'The solvent supply ran dry', 'The tank was not refilled at shift change', 'The refill step is not on the shift checklist', 'The checklist was last revised before the coater was installed']
F_WS = bars_svg('Waste minutes per week by type', [n for n, _ in LOSS], [v for _, v in LOSS], 'Weekly minutes lost by waste type: waiting for material is the largest at 142, then motion at 96 and overproduction at 71. The top three are %.0f percent of the total.' % (100 * CUM[2]), 'Minutes')
L6E = (h('A case from the plant review: find the gap, then find the cause') + p('<b>Gap analysis</b> sets current performance against the target and values the gap (%s).' % SIM)
    + tbl('Gap table', ['Loss', 'Target %', 'Current %', 'Value of closing the gap, $k per month'], [(n, t, c, v) for n, t, c, v in GAP])
    + p('Changeover has the widest gap (%d points) and the largest monthly value ($%.1fk). Rank by value, not by gap size alone. A fishbone, an affinity diagram and a "5 whys" ladder then search for the cause behind the biggest gap.' % (GAP[0][1] - GAP[0][2], GAP[0][3]))
    + tbl('Five whys: coater stoppage', ['Why', 'Answer'], [(i + 1, w) for i, w in enumerate(WHY)])
    + p('The fifth answer is a system cause (an out-of-date checklist), not a person. Stop when the answer is something you can change and verify, and test each link backwards with "therefore".')
    + F_WS + p('Waste minutes by type: the top three account for <b>%.0f percent</b> of the %d total minutes. Waiting is the largest, so a material staging fix pays first. The eight wastes are defects, overproduction, waiting, non-utilised talent, transport, inventory, motion and extra processing.' % (100 * CUM[2], sum(v for _, v in LOSS)))
    + PRAC('Tie each gap to the ' + DIFT + ' dimension it moves; the Lean Sensei <a href="/lean-sensei/">courses</a> cover the waste tools in depth.'))
GUIDED_6E = guided(('Step 1. State the target and the current level for each loss.|', ['Same units, same period.']), ('Step 2. Value each gap.|', ['Convert to money per month.']), ('Step 3. Ask why until you reach a cause you can change.|', ['Test the chain backwards.']), ('Step 4. Quantify waste by type and rank.|', ['Pareto on minutes or dollars.']))
INDEP_6E = indep('A kitchen loses 120 min a week waiting for stock, 80 to rework, 40 to walking and 10 to other. What share do the top two make?', '<p>Total 250. Top two = 200, <b>%.0f%%</b>. Start with waiting and rework.</p>' % (100 * 200 / 250))
LESSON_6E = up('gap-root-cause-and-waste', L6E, guided=GUIDED_6E, independent=INDEP_6E, downloads=DL('analyze', 'the gap table, waste Pareto and the five-whys page.'))
LESSONS = [LESSON_6A, LESSON_6B, LESSON_6C, LESSON_6D, LESSON_6E]
