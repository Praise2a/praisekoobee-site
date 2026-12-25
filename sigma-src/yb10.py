"""Black Belt course, batch 10: Part VIII (Control), the eight tests for special causes and one worked scenario in which all eight show up. Original wording, invented Prairie Works data;
every number comes from code. The scenario is the same one that sits on the 'All 8 rules' tab of the control chart template (downloads/control-chart-template)."""
import numpy as np
from yc_base import *
import cclib as C
import scen8
from ygcc import cc_svg

LESSONS = []
def add(**k): LESSONS.append(k)
def Q(q, opts, key, fb): return (q, opts, key, fb)
TPL = '<div class="ss-callout"><h3>Template for your own data</h3><p><a href="/six-sigma-sensei/downloads/control-chart-template/control-chart-template.xlsx?v=20261225-1" download>Control chart template (Excel)</a>: each chart tab has switches for the eight tests in cells J4 to Q4, a column that lists the rule numbers a point breaks, and the tab "All 8 rules" holds the scenario below. Example data are simulated.</p></div>'
def guided(*items):
    out = '<ol class="ss-guided">'
    for t, hints in items: out += '<li><b>%s</b>%s</li>' % (t, ''.join('<details><summary>Hint%s</summary><p>%s</p></details>' % ((' %d' % (i + 1)) if len(hints) > 1 else '', x) for i, x in enumerate(hints)))
    return out + '</ol>'
def indep(problem, solution): return p(problem) + '<details><summary>Show a full solution</summary>' + solution + '</details>'

# ------------------------------------------------------------------ one small picture per rule (values in sigma units, centre line 0, limits plus and minus 3)
def calm(g, k, lim=0.9):
    out = []
    while len(out) < k:
        v = float(g.normal(0, 0.55))
        if abs(v) < lim: out.append(round(v, 2))
    return out
CORE = {1: [3.4], 2: [0.3, 0.7, 0.4, 1.1, 0.5, 0.9, 0.35, 0.8, 0.6], 3: [-0.4, -0.1, 0.3, 0.6, 1.0, 1.5], 4: [1.2, -0.5, 1.4, -0.4, 1.1, -0.7, 1.3, -0.3, 1.5, -0.6, 1.2, -0.8, 1.3, -0.4],
        5: [0.4, 2.3, 0.6, 2.5], 6: [1.3, 1.4, 0.4, 1.6, 1.25], 7: [0.2, -0.3, 0.1, 0.4, -0.2, 0.0, 0.3, -0.4, 0.2, -0.1, 0.3, -0.3, 0.0, 0.2, -0.25], 8: [1.5, -1.4, 1.7, -1.3, 1.6, -1.5, 1.4, -1.6]}
def pattern(rule):
    g = np.random.default_rng(1)
    return calm(g, 3 if rule in (2, 4, 7, 8) else 6) + CORE[rule] + calm(g, 4 if rule == 7 else 5)
PAT = {r: pattern(r) for r in range(1, 9)}
FLAG = {}
for r, z in PAT.items():
    fl = C.nelson_flags(z, z); FLAG[r] = [i for i, h in enumerate(fl) if h]
    assert FLAG[r] and set(k for i in FLAG[r] for k in fl[i]) == {r}, r
def rule_fig(r, title, caption):
    z = PAT[r]; f0 = FLAG[r][0]
    return cc_svg(title, z, 0.0, 3.0, -3.0, caption, 'Distance from the centre line (sigma)', flags=FLAG[r], labels={f0: str(r)}, zones=True, xlabel='Sample')
CAUSE = {
    1: ('One point beyond three sigma', 'One point more than three sigma from the centre line, on either side.', 'A sudden change: wrong material, a broken tool, a spiked reading, a data entry slip. Look at the measurement first.', 'The test Shewhart wrote, and the one every chart carries.'),
    2: ('Nine in a row on one side', 'Nine points in a row on the same side of the centre line.', 'A shift in the average: a new setting, a new lot, a recalibrated gage, a new operator.', 'The mean has moved, but not far enough to cross a limit yet.'),
    3: ('Six in a row, rising or falling', 'Six points in a row, each higher than the one before, or each lower.', 'A trend: tool wear, a part heating up, fouling, a gage drifting, an operator tiring.', 'A trend crosses the centre line without a run on one side, so rule 2 can miss it.'),
    4: ('Fourteen alternating', 'Fourteen points in a row, each one up then down, then up again.', 'Two sources taking turns (two machines, two cavities, two shifts) or over-adjustment, where an operator reacts to every point.', 'Too much zig-zag for chance; the process is being alternated or tampered with.'),
    5: ('Two of three beyond two sigma', 'Two of three points in a row more than two sigma from the centre line, on the same side.', 'An early sign of a shift, or of more spread.', 'The third point can be anywhere; the two beyond two sigma must be on the same side.'),
    6: ('Four of five beyond one sigma', 'Four of five points in a row more than one sigma from the centre line, on the same side.', 'A small shift that has not yet pushed anything past two sigma.', 'Catches a smaller shift than rule 5 does, but takes longer to show.'),
    7: ('Fifteen within one sigma', 'Fifteen points in a row within one sigma of the centre line, on either side.', 'Less variation than the limits imply: mixed streams in each subgroup, limits too wide, readings averaged or rounded, or a gage that cannot see the variation.', 'The chart looks good. Do not celebrate before you check.'),
    8: ('Eight beyond one sigma, either side', 'Eight points in a row more than one sigma from the centre line, on either side.', 'A mixture: two streams, one running high and one running low, with nothing near the centre.', 'Look for two populations on one chart.')}
FIGS = ''
for r in range(1, 9):
    t, rule, cause, note = CAUSE[r]
    FIGS += h('Rule %d. %s' % (r, t)) + p('<b>The pattern.</b> %s <b>Usually means.</b> %s <b>Note.</b> %s' % (rule, cause, note)) \
        + rule_fig(r, 'Rule %d: %s' % (r, t.lower()), 'Simulated points in sigma units; a red square, with the rule number beside it, marks the point that completes the pattern. The dashed lines are one and two sigma.')

# ------------------------------------------------------------------ false alarm rates on a stable process (simulation)
def sim_rates(n=200000, seed=7):
    g = np.random.default_rng(seed); z = [float(v) for v in g.normal(0, 1, n)]; fl = C.nelson_flags(z, z)
    per = {k: sum(1 for h in fl if k in h) / n for k in range(1, 9)}
    f14 = C.nelson_flags(z, z, on=(1, 2, 3, 4)); a4 = sum(1 for h in f14 if h) / n; a8 = sum(1 for h in fl if h) / n
    return per, a4, a8
PER, A4, A8 = sim_rates()
assert 0.0020 < PER[1] < 0.0035 and 0.015 < A8 < 0.03 and A4 < A8
FALSE = tbl('False alarms on a stable process, simulated (%s)' % SIM, ['Tests switched on', 'Share of points that signal', 'About one false alarm in'],
            [('Rule %d alone' % k, '%.2f%%' % (100 * PER[k]), '%d points' % round(1 / PER[k])) for k in range(1, 9)] + [('Rules 1 to 4 together', '%.2f%%' % (100 * A4), '%d points' % round(1 / A4)), ('All eight rules together', '%.2f%%' % (100 * A8), '%d points' % round(1 / A8))])
ARL1 = round(1 / 0.0027)

# ------------------------------------------------------------------ the scenario
SEQ, CL, SG, MARKS = scen8.build(1); NS = len(SEQ)
okay, extra = scen8.audit(SEQ, CL, SG, MARKS); assert okay and not extra
ZS = [(v - CL) / SG for v in SEQ]; FL8 = C.nelson_flags(SEQ, ZS)
SPANS = [(0, 44, 'Stretch 1: samples 1 to 45. Baseline, then events A and B'), (45, 74, 'Stretch 2: samples 46 to 75. Events C, D and E'), (75, 104, 'Stretch 3: samples 76 to 105. Events F and G'), (105, NS - 1, 'Stretch 4: samples 106 to %d. Event H' % NS)]
def stretch(i0, i1, title):
    ys = SEQ[i0:i1 + 1]; fl = {i - i0: ','.join(str(k) for k in FL8[i]) for i in range(i0, i1 + 1) if FL8[i]}
    lab = {}
    for j in sorted(fl):   # label the first point of each run with the same rule numbers, so the labels do not pile up
        if j - 1 not in fl or fl[j - 1] != fl[j]: lab[j] = fl[j]
    return cc_svg(title, ys, CL, CL + 3 * SG, CL - 3 * SG, 'Furnace outlet temperature, one reading a shift. Centre line and sigma come from the first 30 readings only. Red squares with numbers give the rule numbers a point breaks.', 'Temperature (C)', flags=list(fl.keys()), labels=lab, zones=True, xlabel='Sample', x_start=i0 + 1)
SCEN_FIGS = ''.join(stretch(*s) for s in SPANS)
first = {}
for i, hh in enumerate(FL8):
    for k in hh: first.setdefault(k, i + 1)
EV = tbl('What happened, and what each test said (%s)' % SIM, ['Event', 'Samples', 'Built to break', 'What happened', 'First sample flagged for that rule'],
         [(n, '%d to %d' % (s, e) if e > s else '%d' % s, 'Rule %d' % r, note, min(i + 1 for i in range(s - 1, e) if r in FL8[i])) for n, r, note, s, e in MARKS])
MULTI = [(i + 1, ', '.join(str(k) for k in h)) for i, h in enumerate(FL8) if len(h) > 1]
MTAB = tbl('Samples that break more than one rule', ['Sample', 'Rules broken'], MULTI) if MULTI else ''
ZA = (SEQ[MARKS[0][3] - 1] - CL) / SG

L5 = (p('A control chart gives you eight questions to ask of every new point. The first one is the one Shewhart asked: is this point outside the limits? The other seven look for patterns that independent random points almost never make. This lesson works through all eight, shows what each looks like and what usually causes it, counts the false alarms they cost, and then follows one simulated process through eight events, one for each test.')
    + h('The tests, and where they come from') + p('The eight tests are those published by Lloyd S. Nelson in the Journal of Quality Technology in October 1984, the numbering that Minitab and most software use. They extend the four rules in the Western Electric handbook of 1956, which are: one point beyond three sigma; two of three beyond two sigma on the same side; four of five beyond one sigma on the same side; and <b>eight</b> in a row on one side of the centre line. Nelson lengthened that last run to <b>nine</b>, which is why older books say eight and software says nine. Both are in use. This course uses nine, and the template does too.')
    + p('A zone is one sigma wide: zone C is within one sigma of the centre line, zone B is between one and two sigma, zone A between two and three. The zone tests (rules 5 to 8) need those lines drawn, which is why the pictures below carry dashed lines at one and two sigma.')
    + FIGS
    + h('Which tests on which chart') + ul('<b>X-bar and individuals charts, and short-run charts:</b> all eight, if you accept the false alarm cost (see below).', '<b>R, S and moving range charts:</b> rules 1 to 4. The zone tests assume a roughly symmetric distribution, and ranges and standard deviations are skewed.', '<b>p, np, c and u charts:</b> rules 1 to 4. Counts are skewed too, and rule 2 should not be used on an asymmetric distribution unless the counts are large. When the limits step with sample size the tests were built for fixed limits; the template measures each point in sigma units of its own sample, which is our choice and not a published standard.', '<b>EWMA and CUSUM charts:</b> none of the run rules. Each plotted point already carries the weight of the points before it, so patterns such as a run on one side are expected, and the false alarm rates behind the rules no longer hold. Use the chart\'s own limit.')
    + h('Why not switch all eight on every chart') + p('Every extra test adds false alarms. The table shows what happens on a perfectly stable normal process, simulated with 200,000 points. One point beyond three sigma gives about one false alarm in %d points. The other tests are of the same order, so switching on all eight multiplies that by about eight: roughly one false alarm in %d points. On a chart updated every shift that is a false alarm about every fortnight, and people stop answering signals they have learned are usually wrong.' % (ARL1, round(1 / A8))) + FALSE
    + p('The rule of thumb is to start with rules 1 to 4, add the zone tests where a small shift would be expensive, and drop a test that keeps firing without finding a cause. Switch rules on and off in cells J4 to Q4 of the template.')
    + h('One process, eight events') + p('The next four pictures follow the outlet temperature of a reheating furnace at Prairie Works, one reading a shift for %d shifts (%s). The first 30 readings were stable, so they set the centre line (%.1f C) and sigma (%.2f C, from the average moving range divided by 1.128). The events that follow were built to break one rule each, and the limits were not recomputed afterwards, so the events do not move them. Red squares with numbers give the rule numbers a point breaks.' % (NS, SIM, CL, SG))
    + SCEN_FIGS + EV
    + p('Read the table with a sceptic\'s eye. A test fires on the point that <i>completes</i> the pattern, so the flagged sample is later than the start of the event, and it keeps firing while the pattern continues. Event A, one reading %.1f sigma above the centre line, breaks rule 1 at once. Event D, ten readings on the high side, first breaks rule 2 at sample %d, when nine in a row are on one side.' % (ZA, first[2]))
    + (p('A point can break more than one rule, and the template lists all of them:') + MTAB if MULTI else '')
    + p('Whatever the test, the next step is the same: find out what changed at that time, starting with the measurement system, then the process. A pattern with no cause found is still a finding; write it down and keep charting.') + TPL)
EX5 = p('A pharmacy compounding room charts the filled volume of one bag per batch on an individuals chart. After a pump tubing change, fifteen batches in a row fall within one sigma of the centre line. Nothing has gone wrong, and the Black Belt checks the logs anyway: the new set was calibrated to the same flow, and the technician now rounds each volume to the nearest millilitre. The "good news" came from the data entry.')
add(key=('VIII', 'A'), slug='the-eight-tests-for-special-causes', title='The eight tests for special causes, with one worked scenario', level='Apply', minutes=75,
    summary='Read all eight Nelson tests, know what usually causes each, count their false alarms, and follow one process through eight events, one for each test.',
    hook='Every point asks eight questions, and every extra question costs false alarms',
    scenario='A reheating furnace is charted one reading a shift. Over %d shifts eight different things happen to it. The Black Belt must say which test fires on which event, and which tests are worth switching on.' % NS,
    objective='State the eight tests for special causes, recognize each on a chart, name the usual cause of each, choose which tests belong on which chart, and estimate the false alarm cost of switching tests on. Level: Apply.',
    learn=L5, example_title='A second setting: a pharmacy compounding room', example=EX5,
    data=tbl('Furnace outlet temperature, first 30 readings, which set the centre line and sigma (%s)' % SIM, ['Sample', 'Temperature (C)'], [(i + 1, '%.1f' % SEQ[i]) for i in range(30)]),
    nums_intro='<p>Use the numbers in the lesson. Whole numbers unless a decimal is asked for.</p>',
    nums=[num('n_arl1', 'A stable chart with a three-sigma limit gives one false alarm in about ... points (1 divided by 0.0027)', ARL1, 3, 'One divided by the chance of a point beyond three sigma on either side.'),
          num('n_sig', 'Sigma of the furnace baseline (C), from the average moving range divided by 1.128', round(SG, 2), 0.02, 'The first 30 readings are in the table.'),
          num('n_za', 'How many sigma above the centre line is the reading in event A', round(ZA, 1), 0.1, 'Reading minus the centre line, divided by sigma.'),
          num('n_f7', 'First sample flagged for rule 7 in the scenario', first[7], 0.4, 'Use the table of events.'),
          num('n_all8', 'About one false alarm in ... points when all eight rules are on (use the table)', round(1 / A8), 3, 'One divided by the share of points that signal.')],
    checked='arl %d; baseline cl %.3f sigma %.4f; z of event A %.2f; first flags %s; false alarm per rule %s, rules 1 to 4 %.4f, all eight %.4f (200,000 simulated points, seed 7); multi-rule samples %s.' % (ARL1, CL, SG, ZA, first, {k: round(v, 4) for k, v in PER.items()}, A4, A8, MULTI),
    decide=('dd', 'A chart of the fill weight of cartons shows twenty readings in a row all within half a sigma of the centre line. The supervisor says the process has never been better. What do you do first?', [('a', 'A. Check whether the readings are averaged, rounded or taken from mixed streams, and whether the limits were set too wide.'), ('b', 'B. Tighten the specification limits.'), ('c', 'C. Congratulate the team and move the chart to monthly review.')], 'a',
            {'a': 'Right: fifteen or more within one sigma means less variation than the limits imply, and the usual causes are in how the data were collected.', 'b': 'Nothing has shown the process improved.', 'c': 'Check the data before you celebrate.'}),
    write=('Four or five sentences. Explain to a line supervisor why you will switch on rules 1 to 4 and not all eight on a new chart.',
           p('"Each extra test finds a few more real problems, but it also raises the number of false alarms. On a stable process, rule 1 alone gives a false alarm about once in %d points; with all eight on it is about once in %d. On a chart updated every shift, that is a stoppage every couple of weeks with nothing to find, and people stop trusting the chart. Rules 1 to 4 catch a big change, a shift, a trend and a zig-zag. We will add the zone tests later if a small shift would cost us money."' % (ARL1, round(1 / A8))),
           rub3(('r1', 'Gives the false alarm cost with numbers', ('No', 'Mentioned', 'Yes')), ('r2', 'Says what rules 1 to 4 catch', ('No', 'Partly', 'Yes')), ('r3', 'Offers a way to add tests later', ('No', 'Mentioned', 'Yes')))),
    form=dict(kind='table', caption='Match each event to the rule it breaks and the first thing you would check.', cols=['Event', 'Rule', 'First thing to check'], rows=4, req=4),
    check=[Q('Nelson rule 2 uses a run of:', [('a', 'Nine points on one side of the centre line.'), ('b', 'Seven points.'), ('c', 'Twelve points.')], 'a', {'a': 'Right. The Western Electric rules used eight.', 'b': 'No.', 'c': 'No.'}),
           Q('Fourteen points in a row that go up, down, up, down usually point to:', [('a', 'Two sources taking turns, or over-adjustment.'), ('b', 'A slow trend.'), ('c', 'A shift in the mean.')], 'a', {'a': 'Right.', 'b': 'A trend moves one way.', 'c': 'A shift moves the points to one side.'}),
           Q('Which charts should use only rules 1 to 4?', [('a', 'R, S, moving range, p, np, c and u charts.'), ('b', 'X-bar charts only.'), ('c', 'Every chart, all eight rules.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           Q('Why are run rules not applied to EWMA and CUSUM charts?', [('a', 'Each plotted point carries the weight of earlier points, so runs on one side are expected.'), ('b', 'Those charts have no limits.'), ('c', 'They are only for attribute data.')], 'a', {'a': 'Right.', 'b': 'They do have limits.', 'c': 'They are used for measurements.'}),
           Q('Switching on all eight rules, compared with rule 1 alone, will:', [('a', 'Raise the false alarm rate several times over.'), ('b', 'Leave it unchanged.'), ('c', 'Remove false alarms.')], 'a', {'a': 'Right.', 'b': 'Each test has its own false alarm rate.', 'c': 'More tests mean more alarms.'})],
    assign='Take one chart from your own process, switch on rules 1 to 4, and record every point flagged over 30 samples with its cause or "no cause found".', review='Which tests would you add to a chart on your own process after a month, and what would make you remove one?',
    terms=[('Special cause', 'A source of variation that is not part of the routine process.'), ('Zone', 'A band one sigma wide on each side of the centre line (C, B and A).'), ('Nelson tests', 'The eight tests for special causes published in 1984.'), ('Western Electric rules', 'The four earlier tests, with a run of eight on one side.')],
    guided=guided(('Step 1. Mark the zones.', ['Draw lines at one and two sigma on each side of the centre line.']), ('Step 2. Check each point against the eight tests.', ['A test fires on the point that completes the pattern.']), ('Step 3. For every flag, find what changed.', ['Start with the measurement, then the process.'])),
    independent=indep('A stable chart with rule 1 alone gives a false alarm about once in %d points. If the chart is updated once a shift, three shifts a day, about how many days between false alarms?' % ARL1, '<p>%d points at three a day is about <b>%d days</b>. With all eight rules on, one in %d points is about <b>%d days</b>.</p>' % (ARL1, round(ARL1 / 3), round(1 / A8), round(1 / A8 / 3))),
    downloads=TPL)
