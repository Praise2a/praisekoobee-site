"""Yellow Belt deep lessons, batch 5: corrective action (IV.C), preventive action (IV.D), distributions (IV.E), correlation and regression (IV.F), hypothesis words (IV.G).
Original wording, invented Prairie Works data. Every number in the text is computed here."""
import statistics as st
import numpy as np
from scipy import stats as ss
from yc_base import *
import figs
from ydeep5 import PRAC, guided, indep
from ydeep6 import up, DIFT, PROFIT, OEE

DL = '<div class="ss-callout"><h3>Download for this lesson</h3><p><a href="/six-sigma-sensei/yellow-belt/downloads/improve-and-control/improve-and-control-workbook.xlsx" download>Excel workbook</a>: the jam counts before and after, the RPN before and after, the repair-time data, the speed and reject data with the fitted line, and the two-group late-order test.</p></div>'

# ======================================================= IV.C corrective action: did the fix work?
rng = np.random.default_rng(51)
BEF = [int(x) for x in rng.poisson(5.4, 12)]; AFT = [int(x) for x in rng.poisson(1.8, 8)]
JAMS = BEF + AFT
mb, ma = st.median(BEF), st.median(AFT)
MIN_PER_JAM = 38
HRS_SAVED_YR = (st.mean(BEF) - st.mean(AFT)) * 52 * MIN_PER_JAM / 60
COST_PER_H = 1450.0; SAVING = HRS_SAVED_YR * COST_PER_H; ACT_COST = 18500
PAYBACK_WEEKS = ACT_COST / (SAVING / 52)
assert ma < mb
F_JAM = figs.runchart('Guide roll jams per week, 20 weeks', JAMS, 'Jams per week for twenty weeks. The first twelve weeks hover around %g with a median of %g. After the guide alignment standard was introduced in week 13, the eight weeks that follow have a median of %g. The break is visible in the chart and not just in the averages.' % (round(st.mean(BEF), 1), mb, ma), 'Week', 'Jams', median=mb, mark=(13, 20))
L4C = (h('A case from the mill: containment, correction, and proof') + p('Guide roll jams stopped the mill, on average, %.1f times a week for twelve weeks. The team did three different things, and it matters which is which.' % st.mean(BEF))
    + tbl('Containment is not correction', ['Type', 'What was done', 'Effect'], [('Containment', 'Spare guide rolls staged at the mill, one fitter on call each shift', 'Stops last less time. The jams still happen.'), ('Corrective action', 'Guide roll alignment standard: set to a written tolerance after every coil-width change, with a go/no-go gauge', 'Removes the cause the team found: guides left out of line after width changes.'), ('Verification', 'Count jams for eight more weeks against the same definition of a jam', 'Shows whether the corrective action worked.')])
    + F_JAM
    + p('After the standard, jams per week ran at a median of %g against %g before, a mean of %.1f against %.1f. Eight weeks is not forever, but the run of weeks below the old median is the evidence you want, because a one-off good week proves nothing. Keep the chart going: if jams creep back, the action has not held.' % (ma, mb, st.mean(AFT), st.mean(BEF)))
    + tbl('Value of the action (%s)' % SIM, ['Item', 'Value'], [('Jams avoided per week (means)', '%.1f' % (st.mean(BEF) - st.mean(AFT))), ('Average stop per jam', '%d minutes' % MIN_PER_JAM), ('Hours saved per year', '%.0f' % HRS_SAVED_YR), ('Cost of an hour of mill downtime', '$%s' % format(int(COST_PER_H), ',')), ('Saving per year', '$%s' % format(int(round(SAVING, -2)), ',')), ('Cost of the action', '$%s' % format(ACT_COST, ',')), ('Payback', '%.0f weeks' % PAYBACK_WEEKS)])
    + PRAC('The ' + DIFT + ' is what flagged guide roll jams as frequent and long. A ' + PROFIT + ' case sets the saving above against the cost of the action, as in the payback line.'))
GUIDED_C = guided(('Step 1. Separate containment from correction.|', ['Ask of each action: does it stop the problem from happening, or just reduce its effect?']), ('Step 2. Define how you will count.|', ['Use the same definition of a jam before and after. Write it down.']), ('Step 3. Plot and compare.|', ['Run chart, weeks on the bottom. Draw the median of the before period across the after period.']), ('Step 4. Value the action.|', ['Jams avoided times stop minutes, converted to hours, times the cost of an hour.']))
INDEP_C = indep('A hospital ward had 9, 8, 10, 7, 9, 8 patient falls over six months. After new bed alarms it had 4, 5, 3, 4. Did the action work, and what else would you check?', '<p>Before the median is 8.5, after it is 4, and every after month is below the before median, a run of four. That supports the action working. Check that falls were counted the same way, that the ward population and length of stay did not change, and keep counting for a few more months before declaring success.</p>')
LESSON_C = up('corrective-action', L4C, guided=GUIDED_C, independent=INDEP_C, downloads=DL)

# ======================================================= IV.D preventive action: error-proofing the skipped length check
RPN_B = 7 * 5 * 8; RPN_A = 7 * 2 * 2
assert RPN_B == 280 and RPN_A == 28
def bars_svg(title, cats, vals, caption, ylabel):
    """Bar chart. Short names sit under their columns, wrapped inside the column. When a name is too long for a column the chart is drawn
    with horizontal bars instead, with the full names in a left-hand column, so no name is ever cut, tilted or shortened."""
    import figs as _f
    n = len(cats); size = 12; cw = size * 0.55; bw = 460.0 / n; fit = max(int((bw - 22) / cw), 1)
    long_ = n > 8 or any(len(w) > fit for c in cats for w in str(c).split()) or fit < 5
    if long_:
        wrapw = 34; rows = []
        for c in cats:
            out = []; cur = ''
            for w in str(c).split():
                if cur and len(cur) + 1 + len(w) > wrapw: out.append(cur); cur = w
                else: cur = (cur + ' ' + w).strip()
            rows.append(out + [cur])
        lw = int(min(max(len(l) for r_ in rows for l in r_) * cw + 14, 270)); x0 = lw + 10; x1 = 540; mx = max(vals) * 1.15 or 1
        rh = [max(26, (len(r_) * (size + 3) + 10)) for r_ in rows]; y = 14; s = ''
        for i, (r_, v) in enumerate(zip(rows, vals)):
            bwid = (x1 - x0) * v / mx; cy = y + rh[i] / 2
            for j, ln in enumerate(r_): s += '<text x="%d" y="%.1f" fill="%s" font-size="%d" text-anchor="end">%s</text>' % (lw, cy - (len(r_) - 1) * (size + 3) / 2 + j * (size + 3) + 4, _f.INK, size, _f.E(ln))
            s += '<rect x="%d" y="%.1f" width="%.1f" height="%.1f" fill="%s"/>' % (x0, cy - 9, bwid, 18, _f.ACC)
            s += '<text x="%.1f" y="%.1f" fill="%s" font-size="13" font-weight="700">%s</text>' % (x0 + bwid + 6, cy + 5, _f.INK, v)
            y += rh[i]
        s += '<line x1="%d" y1="10" x2="%d" y2="%d" stroke="%s"/>' % (x0, x0, y + 2, _f.MUTED)
        if ylabel: s += '<text x="%d" y="%d" fill="%s" font-size="12" text-anchor="middle">%s</text>' % ((x0 + x1) // 2, y + 22, _f.MUTED, _f.E(ylabel))
        return _f._wrap(s, title, caption, h=y + 30)
    x0, y0, x1, y1 = 60, 20, 520, 220; mx = max(vals) * 1.15; bw = (x1 - x0) / len(cats); s = figs._axes(x0, y0, x1, y1, '', ylabel)
    centers = [x0 + i * bw + bw * .5 for i in range(len(cats))]
    ls, lh = figs.cat_labels(cats, centers, bw, y1 + 16)
    for i, (c, v) in enumerate(zip(cats, vals)):
        hh = (y1 - y0) * v / mx; bx = x0 + i * bw + bw * .2
        s += '<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="%s"/>' % (bx, y1 - hh, bw * .6, hh, figs.ACC)
        s += '<text x="%.1f" y="%.1f" fill="%s" font-size="13" font-weight="700" text-anchor="middle">%s</text>' % (centers[i], y1 - hh - 6, figs.INK, v)
    s += ls; hgt = y1 + 16 + lh + 6
    return figs._wrap(s, title, caption, h=hgt)
F_RPN2 = bars_svg('Risk priority number before and after', ['Before', 'After the interlock'], [RPN_B, RPN_A], 'Two bars: the risk priority number for the skipped length check was %d before and %d after the interlock was fitted. Occurrence fell from 5 to 2 and detection from 8 to 2.' % (RPN_B, RPN_A), 'RPN')
L4D = (h('A case from the finishing line: make the right way the only way') + p('From the FMEA in the last lesson, the highest risk was <b>operator skips length check</b> (severity 7, occurrence 5, detection 8, RPN %d). Training and reminders had been tried. They work for a month. The preventive option is to <b>error-proof</b> the step: the cut-off station will not release the tube until the length reading is entered within tolerance.' % RPN_B)
    + tbl('Levels of error-proofing, strongest first', ['Level', 'What it does', 'Example here'], [('Eliminate the step', 'Remove the chance to make the error', 'Length measured and logged automatically by a laser'), ('Make it impossible', 'The wrong thing cannot happen', 'Station interlock: no release without an in-tolerance reading'), ('Detect and stop', 'The error is caught before it moves on', 'Alarm and line stop on an out-of-tolerance entry'), ('Warn', 'A signal that people may ignore', 'A light or reminder'), ('Train or rely on vigilance', 'Weakest, decays over time', 'Reminder at the shift start')])
    + F_RPN2
    + p('After the interlock the team re-scores: occurrence 2 (the step is rarely skipped because it cannot be), detection 2 (the interlock catches what remains), severity unchanged at 7. The RPN falls from <b>%d to %d</b>. Severity does not change because the interlock reduces the chance, not the consequence of a bad tube.' % (RPN_B, RPN_A))
    + p('Corrective action fixes a problem that happened. <b>Preventive action</b> fixes the conditions that would let it happen, before it does. The FMEA is the source of preventive actions: attack the top RPN before the failure occurs.')
    + PRAC('A ' + PROFIT + ' business case for an interlock compares its cost with the cost of the claims and rework the skipped check would produce. The ' + DIFT + ' covers downtime; use the FMEA for failures that are rare but costly.'))
GUIDED_D = guided(('Step 1. Pick the highest risk.|', ['Use the RPN table, but look also at any severity of 9 or 10.']), ('Step 2. Find the cause of the failure mode.|', ['Why can the length check be skipped? Time pressure? No consequence? Nothing in the way?']), ('Step 3. Choose the strongest practical level of error-proofing.|', ['Go down the table from the top. Choose the highest level you can afford and implement.']), ('Step 4. Re-score and set a review date.|', ['Re-score S, O, D after the action. Check at 30 and 90 days that the interlock is still in place and not bypassed.']))
INDEP_D = indep('A pharmacy sometimes dispenses the wrong strength because two bottles look alike. List one action at each of three levels of error-proofing, strongest first.', '<p>Eliminate or make impossible: stock only one strength of that drug in the dispensing area, or use bar-code scanning that refuses a mismatch. Detect and stop: a second person checks the label against the prescription before release. Warn: a coloured shelf label. The strongest practical choice is the scanner. Training alone is the weakest.</p>')
LESSON_D = up('preventive-action', L4D, guided=GUIDED_D, independent=INDEP_D, downloads=DL)

# ======================================================= IV.E distributions: repair times and tube lengths
rng = np.random.default_rng(61)
REP = [round(float(x), 1) for x in rng.lognormal(np.log(1.6), 0.7, 40)]
rm, rmed = st.mean(REP), st.median(REP)
assert rm > rmed
LEN_MEAN, LEN_SD, LSL, USL = 1000.4, 1.0, 998.0, 1002.0
PAB = 100 * ss.norm.cdf((LSL - LEN_MEAN) / LEN_SD); PAA = 100 * (1 - ss.norm.cdf((USL - LEN_MEAN) / LEN_SD)); POUT = PAB + PAA
W1, W2, W3 = [100 * (ss.norm.cdf(k) - ss.norm.cdf(-k)) for k in (1, 2, 3)]
E_ = [0 + 1 * i for i in range(9)]
F_REP = figs.histogram('Repair time per stop, hours, 40 stops', E_, [sum(1 for x in REP if E_[i] <= x < E_[i] + 1) for i in range(8)], 'Forty repair times in hours. Most stops are fixed in one to three hours, a few take much longer, and the bars trail off to the right. The mean is %.1f hours and the median is %.1f hours, so the long repairs pull the mean up.' % (rm, rmed), xlabel='Hours')
L4E = (h('A case from the mill: not every set of data is a bell') + p('Two data sets from the same mill. Tube length is symmetric and bell-shaped. Repair time is not.')
    + F_REP
    + p('Repair times are <b>skewed to the right</b>: many short repairs and a few very long ones. The mean (%.1f h) is higher than the median (%.1f h). If you plan crews to the average repair you will under-staff the typical stop and still be caught short on the long ones. For skewed data report the median and a high percentile.' % (rm, rmed))
    + p('Tube length is different. With a mean of %.1f mm and a standard deviation of %.1f mm, the <b>normal distribution</b> gives the share of tubes outside the 998 to 1002 mm limits.' % (LEN_MEAN, LEN_SD))
    + tbl('Normal distribution rules of thumb', ['Within', 'Share of values'], [('1 standard deviation of the mean', '%.1f%%' % W1), ('2 standard deviations', '%.1f%%' % W2), ('3 standard deviations', '%.1f%%' % W3)])
    + p('Below 998 mm: %.2f%%. Above 1002 mm: %.2f%%. Together <b>%.2f%%</b> of tubes fall outside the limits. The mean is not centred (target 1000.0), which is why the high side is the larger loss. Centring the process on 1000 is free.' % (PAB, PAA, POUT))
    + h('Common-cause and special-cause variation') + p('<b>Common-cause variation</b> is the steady scatter built into the process: tube lengths differ by a millimetre because tape, saw and steel are never identical. <b>Special-cause variation</b> comes from something specific: a worn saw blade, a new operator, a bad coil. You act on special causes by finding and removing them. You reduce common causes only by changing the process itself. Reacting to common-cause noise as if it were special, adjusting the saw every time a tube is a little long, makes the variation worse.')
    + PRAC('Repair time skew is why the ' + DIFT + ' uses duration and frequency separately, and why the ' + OEE + ' loss tree treats long breakdowns apart from short stops.'))
GUIDED_E = guided(('Step 1. Draw the histogram.|', ['Group the values into equal-width bins. Look at the shape before computing anything.']), ('Step 2. Compare the mean and the median.|', ['A mean well above the median says right skew.']), ('Step 3. If symmetric, use the normal rules of thumb.|', ['Convert each limit to a number of standard deviations from the mean: (limit minus mean) divided by the standard deviation.']), ('Step 4. Ask whether the variation is common or special.|', ['Plot the values in time order. Points that stand apart or runs on one side point to special causes.']))
INDEP_E = indep('A courier\'s delivery times have a mean of 42 minutes and a standard deviation of 6, roughly normal. About what share of deliveries take more than 54 minutes?', '<p>54 is (54 &minus; 42) / 6 = 2 standard deviations above the mean. About %.1f%% of values lie above that, so roughly 2 deliveries in 100. A skewed delivery time would need a different calculation.</p>' % (100 * (1 - ss.norm.cdf(2))))
INTER_E = p('Try the repair times. Delete the three longest values and watch the mean fall toward the median.') + '<div class="ss-widget" data-widget="stats" data-vals="%s" data-unit="hours" aria-live="polite"></div>' % ','.join(str(x) for x in REP)
LESSON_E = up('distributions-and-kinds-of-variation', L4E, guided=GUIDED_E, independent=INDEP_E, interactive=INTER_E, downloads=DL)

# ======================================================= IV.F correlation and regression: speed and rejects
rng = np.random.default_rng(71)
SPD = np.round(rng.uniform(30, 44, 24), 1)
REJ = np.round(0.9 + 0.11 * (SPD - 30) + rng.normal(0, 0.45, 24), 2)
r, pr = ss.pearsonr(SPD, REJ); sl, ic = np.polyfit(SPD, REJ, 1); R2 = r * r
PRED38 = ic + sl * 38
assert r > 0.7
F_SC = figs.scatter('Reject rate against mill speed, 24 shifts', [float(x) for x in SPD], [float(x) for x in REJ], 'Twenty-four shifts. Each point is a shift\'s average mill speed in tonnes per hour and its reject rate in percent. The points rise from lower left to upper right: faster shifts have higher reject rates. The line is the least-squares fit, r = %.2f.' % r, 'Mill speed (t/h)', 'Reject rate (%)', fit=(float(ic), float(sl)))
L4F = (h('A case from the mill: faster, but at what quality cost?') + p('Operations wants more tonnes per hour. Quality notes that reject rates seem to go up when the mill runs faster. Twenty-four shifts of simulated data:')
    + F_SC
    + p('The correlation coefficient is <b>r = %.2f</b>, so the relationship is strong and positive. The fitted line is reject %% = %.2f + %.3f &times; speed. Each extra tonne per hour goes with about %.2f percentage points more rejects. R&sup2; is %.2f, so speed accounts for about %.0f percent of the shift-to-shift variation in rejects, and the rest is something else.' % (r, ic, sl, sl, R2, 100 * R2))
    + p('A prediction at 38 t/h gives %.1f%% rejects. Use the line only inside the range of the data (30 to 44 t/h). Reading it at 55 t/h would be a guess.' % PRED38)
    + tbl('Correlation is not cause', ['Possibility', 'Meaning here'], [('Speed causes rejects', 'Running faster leaves less time for the sensor and guides'), ('Reject rate drives speed', 'After a bad coil the crew slows down: the cause runs the other way'), ('A third factor drives both', 'Product B is slower and also harder to make: product mix lies behind both numbers')])
    + p('Correlation shows that two things move together. It does not say which moves the other, or whether a third thing moves both. To show cause you run a test: change the speed on purpose and watch the rejects. Splitting the shifts by product, as in the centre-and-spread lesson, is the first check on a third factor.')
    + PRAC('A ' + PROFIT + ' case that claims "faster mill, same quality" should show this relationship first. The ' + OEE + ' performance and quality factors pull in opposite directions when speed raises rejects.'))
GUIDED_F = guided(('Step 1. Plot before you calculate.|', ['A scatter plot shows curves, clusters and outliers that r hides.']), ('Step 2. Get r and the line.|', ['Excel: =CORREL(x,y), =SLOPE(y,x), =INTERCEPT(y,x). Minitab: Stat > Regression > Fitted Line Plot (not run in Minitab here).']), ('Step 3. Read R-squared.|', ['It is r squared: the share of the variation in y that the line accounts for.']), ('Step 4. Ask what else could explain it.|', ['Split by product, shift, coil or operator and see if the pattern holds within each group.']))
INDEP_F = indep('A café records daily temperature and iced drinks sold for 6 days. Temperature (&deg;C): 18, 22, 25, 28, 31, 34. Sales: 40, 55, 70, 80, 100, 115. Find the slope and say whether it is safe to predict sales at 45&deg;C.', '<p>The slope is about %.1f drinks per degree (sales rise by roughly that much for each degree). The correlation is very strong. Forty-five degrees is outside the observed 18 to 34, so the prediction is extrapolation and may not hold: people may stop going out in extreme heat.</p>' % np.polyfit([18,22,25,28,31,34],[40,55,70,80,100,115],1)[0])
LESSON_F = up('correlation-and-regression', L4F, guided=GUIDED_F, independent=INDEP_F, downloads=DL)

# ======================================================= IV.G hypothesis testing words: did the splice standard work?
B_LATE, B_N = 9, 12; A_LATE, A_N = 2, 14
_, P_F = ss.fisher_exact([[B_LATE, B_N - B_LATE], [A_LATE, A_N - A_LATE]])
PB, PA = 100 * B_LATE / B_N, 100 * A_LATE / A_N
assert P_F < 0.05
L4G = (h('A case from the mill: is this a real improvement or luck?') + p('Before the splice setting standard, %d of %d spliced orders ran late (%.0f percent). Afterwards, %d of %d (%.1f percent). The difference looks big. Could luck produce it?' % (B_LATE, B_N, PB, A_LATE, A_N, PA))
    + tbl('The words of a hypothesis test', ['Term', 'Meaning', 'In this case'], [('Null hypothesis (H0)', 'No real difference; any gap is chance', 'The late rate is the same before and after the standard'), ('Alternative (H1)', 'There is a real difference', 'The late rate is lower after the standard'), ('Significance level (&alpha;)', 'The chance of a false alarm we accept, usually 5%', '0.05'), ('p-value', 'If H0 were true, the chance of a gap this big or bigger', '%.3f' % P_F), ('Decision', 'Reject H0 if p is below &alpha;', 'p = %.3f is below 0.05: reject H0' % P_F)])
    + p('The p-value of about %.3f means: if the standard had changed nothing, a gap as large as 75 to 14 percent would turn up by chance roughly %.0f times in a thousand. That is unlikely enough that we act as if the standard helped. It does not prove it, and it says nothing about how large the benefit is beyond the sample: with only 26 orders, the true improvement could be much smaller or larger.' % (P_F, 1000 * P_F))
    + tbl('Two ways to be wrong', ['', 'H0 is true (no change)', 'H1 is true (a real change)'], [('We reject H0', 'Type I error: a false alarm. Chance = &alpha;', 'Correct'), ('We keep H0', 'Correct', 'Type II error: a missed real change')])
    + p('Small samples have little power: a real improvement can fail to reach p below 0.05. A p-value above 0.05 means "not enough evidence", not "no effect". And a tiny p-value in a huge sample can be statistically significant and still too small to matter in dollars. Always pair the p-value with the size of the change.')
    + PRAC('A ' + PROFIT + ' business case should show the size of the benefit and the evidence behind it. "Statistically significant" alone is not a business case.'))
GUIDED_G = guided(('Step 1. State the two hypotheses.|', ['Null: no difference. Alternative: a difference (or a lower rate).']), ('Step 2. Pick the significance level before looking.|', ['0.05 is common. State why for this decision.']), ('Step 3. Run the test.|', ['For counts in two groups: Fisher exact test or two-proportion test. Excel: use a calculator add-in or the CHISQ.TEST function on the table. Minitab: Stat > Basic Statistics > 2 Proportions (not run in Minitab here).']), ('Step 4. Say what it means in plain words.|', ['Give the p-value, the size of the difference, and whether it is worth acting on.']))
INDEP_G = indep('A clinic tests whether reminder texts cut no-shows. Before: 30 of 100 no-shows. After: 20 of 100. The p-value is 0.07. State the decision at 5 percent and what you would do.', '<p>0.07 is above 0.05, so at the 5 percent level we do not reject the null: there is not enough evidence. That is not proof the texts do nothing. The drop of 10 points is worth continuing for another month to collect more data, since the texts are cheap.</p>')
LESSON_G = up('hypothesis-testing-words', L4G, guided=GUIDED_G, independent=INDEP_G, downloads=DL)

LESSONS = [LESSON_C, LESSON_D, LESSON_E, LESSON_F, LESSON_G]
