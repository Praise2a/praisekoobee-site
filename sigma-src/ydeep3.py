"""Yellow Belt I.B deep lesson: waste, flow, downtime, speed loss and overtime. Original wording, invented Prairie Works data (a tube mill).
Definitions of OEE, OOE and TEEP are NOT repeated here: the lesson links to the Lean Sensei course on OEE, OOE and TEEP and uses its formulas."""
from yc_base import *
import figs

# ---- flow: an order for steel tube, from receipt to shipment (minutes of working time)
STEPS = [('Cut', 30, 1200), ('Weld', 40, 900), ('Inspect', 25, 685)]
VA = sum(s[1] for s in STEPS); WAIT = sum(s[2] for s in STEPS); LEAD = VA + WAIT; assert LEAD == 2880
PCE = 100 * VA / LEAD; WSH = 100 * WAIT / LEAD
LEAD_DAYS = LEAD / 480; THRU = 5; WIP = THRU * LEAD_DAYS
assert LEAD_DAYS == 6.0 and WIP == 30.0
# ---- one week on the mill (hours and tonnes)
PPT = 120.0
STOPS = [('Guide roll jam', 288, 12), ('Weld seam sensor', 216, 30), ('Coil splice', 144, 8), ('Waiting for crane', 108, 9), ('Other', 108, 15)]  # minutes, events
STOP_H = sum(m for _, m, _ in STOPS) / 60.0; OT = PPT - STOP_H
assert abs(STOP_H - 14.4) < 1e-9 and abs(OT - 105.6) < 1e-9
PROD = [('A', 40.0, 58.0, 2030.0, 40.0), ('B', 30.0, 32.0, 704.0, 33.0), ('C', 50.0, 15.6, 702.0, 13.0)]  # name, ideal t/h, hours run, tonnes made, tonnes scrapped
assert abs(sum(p[2] for p in PROD) - OT) < 1e-9
MADE = sum(p[3] for p in PROD); SCR = sum(p[4] for p in PROD); GOOD = MADE - SCR
NET_H = sum(p[3] / p[1] for p in PROD); FPT = sum((p[3] - p[4]) / p[1] for p in PROD)
AV = 100 * OT / PPT; PE = 100 * NET_H / OT; QU = 100 * FPT / NET_H; OEE = 100 * FPT / PPT; TEEP = 100 * FPT / 168.0
assert abs(AV * PE * QU / 1e4 - OEE) < 1e-9
SPEED_LOSS = [(p[0], p[2] - p[3] / p[1], 100 * (p[3] / p[1]) / p[2], p[3] / p[2]) for p in PROD]  # name, hours lost, performance %, actual rate
SPEED_H = sum(x[1] for x in SPEED_LOSS); QUAL_H = NET_H - FPT
assert abs(STOP_H + SPEED_H + QUAL_H + FPT - PPT) < 1e-9
B_SHARE = 100 * SPEED_LOSS[1][1] / SPEED_H
GOOD_RATE = GOOD / OT                       # good tonnes per operating hour this week
STOP_T = STOP_H * GOOD_RATE
# ---- overtime
CREW, REG_H, OT_H, WAGE, PREM = 12, 120, 8, 38.0, 1.5
REG_HOURS = CREW * REG_H; OT_HOURS = CREW * OT_H; OT_SHARE = 100 * OT_HOURS / REG_HOURS
OT_COST = OT_HOURS * WAGE * PREM; OT_GOOD = 240.0; OT_PER_T = OT_COST / OT_GOOD
assert round(OT_SHARE, 1) == 6.7 and OT_COST == 5472.0 and round(OT_PER_T, 2) == 22.80

# ---- figures
def flow_svg():
    s = ''; x0, x1 = 20, 540; tot = LEAD; x = x0; y = 40; labels = []
    for n, va, w in STEPS:
        wv = (x1 - x0) * w / tot; s += '<rect x="%.1f" y="%d" width="%.1f" height="34" fill="#7d868c"/>' % (x, y, wv); x += wv
        ww = max((x1 - x0) * va / tot, 3); s += '<rect x="%.1f" y="%d" width="%.1f" height="34" fill="var(--accent,#a88645)"/>' % (x, y, ww); labels.append((x, n, va, w)); x += ww
    for lx, n, va, w in labels: s += '<text x="%.1f" y="%d" font-size="12" fill="%s" text-anchor="%s">%s %d min</text>' % (min(lx + 3, 536), y + 54, figs.INK, 'end' if lx > 480 else 'middle', n, va)
    s += '<rect x="20" y="130" width="12" height="12" fill="var(--accent,#a88645)"/><text x="40" y="141" font-size="12" fill="%s">Value-adding minutes: %d (%.1f%% of lead time)</text>' % (figs.INK, VA, PCE)
    s += '<rect x="20" y="152" width="12" height="12" fill="#7d868c"/><text x="40" y="163" font-size="12" fill="%s">Waiting minutes: %s (%.1f%%)</text>' % (figs.INK, format(WAIT, ','), WSH)
    s += '<text x="20" y="22" font-size="12" fill="%s">One order, %s minutes of working time from receipt to shipment</text>' % (figs.INK, format(LEAD, ','))
    return figs._wrap(s, 'Where the time goes in one tube order', 'Three thin gold slices (cut 30, weld 40, inspect 25 minutes) sit between grey waits of 1,200, 900 and 685 minutes. Value-adding time is %d of %s minutes, which is %.1f percent. Almost all of the lead time is waiting.' % (VA, format(LEAD, ','), PCE), h=190)
def loss_svg():
    segs = [('Stops', STOP_H, '#7d868c'), ('Speed loss', SPEED_H, '#5f94b8'), ('Quality loss', QUAL_H, '#b5836a'), ('Fully productive', FPT, 'var(--accent,#a88645)')]
    x0, x1 = 20, 540; x = x0; s = ''
    for n, v, c in segs:
        w = (x1 - x0) * v / PPT; s += '<rect x="%.1f" y="36" width="%.1f" height="40" fill="%s" opacity=".9"/>' % (x, w, c)
        if w > 40: s += '<text x="%.1f" y="61" font-size="12" font-weight="700" text-anchor="middle" fill="#111111">%.1f h</text>' % (x + w / 2, v)
        x += w
    ly = 100
    for n, v, c in segs: s += '<rect x="20" y="%d" width="12" height="12" fill="%s"/><text x="40" y="%d" font-size="12" fill="%s">%s: %.1f h of 120.0</text>' % (ly, c, ly + 11, figs.INK, n, v); ly += 20
    s += '<text x="20" y="22" font-size="12" fill="%s">120 planned production hours: where they went</text>' % figs.INK
    return figs._wrap(s, 'Where the 120 planned hours went', 'Of 120.0 planned production hours, stops took %.1f, speed loss %.1f, quality loss %.1f and %.1f hours were fully productive. OEE is %.1f percent.' % (STOP_H, SPEED_H, QUAL_H, FPT, OEE), h=190)
def prod_svg():
    x0, y0, x1, y1 = 56, 24, 520, 210; s = figs._axes(x0, y0, x1, y1, 'Product', 'Tonnes per hour'); mx = 55.0; bw = (x1 - x0) / 3
    for i, (n, ideal, h_, made, scr) in enumerate(PROD):
        act = made / h_; bx = x0 + i * bw + bw * .2
        s += '<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="var(--accent,#a88645)" opacity=".9"/>' % (bx, y1 - (y1 - y0) * act / mx, bw * .25, (y1 - y0) * act / mx)
        s += '<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="none" stroke="%s" stroke-dasharray="4 3"/>' % (bx + bw * .3, y1 - (y1 - y0) * ideal / mx, bw * .25, (y1 - y0) * ideal / mx, figs.INK)
        s += '<text x="%.1f" y="%.1f" font-size="12" text-anchor="middle" fill="%s">%.1f</text><text x="%.1f" y="%.1f" font-size="12" text-anchor="middle" fill="%s">%.0f</text><text x="%.1f" y="%d" font-size="12" text-anchor="middle" fill="%s">Product %s</text>' % (bx + bw * .125, y1 - (y1 - y0) * act / mx - 4, figs.INK, act, bx + bw * .425, y1 - (y1 - y0) * ideal / mx - 4, figs.INK, ideal, bx + bw * .275, y1 + 18, figs.MUTED, n)
    s += '<text x="%d" y="14" font-size="12" fill="%s">Solid = actual rate. Dashed = ideal rate.</text>' % (x0 + 6, figs.MUTED)
    return figs._wrap(s, 'Actual against ideal rate, by product', 'Product A ran at %.1f t/h against an ideal 40, product B at %.1f against 30, and product C at %.1f against 50. B reached %.0f percent of its ideal rate, A %.0f percent and C %.0f percent.' % (PROD[0][3] / PROD[0][2], PROD[1][3] / PROD[1][2], PROD[2][3] / PROD[2][2], SPEED_LOSS[1][2], SPEED_LOSS[0][2], SPEED_LOSS[2][2]))
F_FLOW = flow_svg(); F_LOSS = loss_svg(); F_PROD = prod_svg()
F_PARETO = figs.pareto('Unplanned stops by reason, minutes', [n for n, _, _ in STOPS], [m for _, m, _ in STOPS], 'Guide roll jams 288 minutes, weld seam sensor 216, coil splice 144, waiting for the crane 108 and other 108, in total 864 minutes, which is 14.4 hours. Two reasons are 58 percent of the stop time.', 'Minutes')
OEE_LINK = '<a href="/lean-sensei/oee-ooe-and-teep/">OEE, OOE and TEEP</a>'

LEARN = (
 h('Waste is time, not effort')
 + p('Ask a team where the time goes and they will tell you how hard everyone works. Both are true: people are busy all day and the order still takes six working days. Lean separates the two by asking only one question of each minute: is the product being changed, in a way the customer values, for the first time? If not, the minute is either necessary support or waste. This lesson uses two views of the same plant: the <b>flow</b> of one order, which shows waiting, and the <b>time on one machine</b> for a week, which shows stops, slow running and rejects.')
 + tbl('The eight wastes, with a floor example each', ['Waste', 'What it is', 'On a tube mill'], [
    ('Overproduction', 'Making more or earlier than the next step needs', 'Running a long batch of tube nobody has ordered yet'),
    ('Waiting', 'People or product idle for the next event', 'Orders queued 1,200 minutes before welding; the crew waiting for the crane'),
    ('Transport', 'Moving product that does not need to move', 'Coils moved to a staging bay and then back'),
    ('Over-processing', 'More work than the customer needs', 'Polishing a surface that is painted afterwards'),
    ('Inventory', 'Material and work in progress above what flow needs', 'Thirty open orders in the system at once'),
    ('Motion', 'People moving more than the task needs', 'Walking to another bay to find a gauge'),
    ('Defects', 'Making and fixing what is wrong', '86 tonnes scrapped in the week below'),
    ('Underused people', 'Skill and ideas not used', 'The operator who knows why the seam sensor trips is never asked')])
 + h('The flow view: lead time, value-adding time and process cycle efficiency')
 + F_FLOW
 + p('Lead time is the elapsed time from the customer\u2019s order to delivery. Value-adding time is the part of it in which the product is really changed in a way the customer values. Process cycle efficiency (PCE) is value-adding time divided by lead time. For this tube order PCE = %d / %s = %.1f percent, and waiting is %.1f percent of the lead time.' % (VA, format(LEAD, ','), PCE, WSH))
 + p('A PCE of a few percent is normal in job shops and offices. It does not mean the people are lazy. It means orders wait for a batch, a signature or a machine. <b>Attack the wait, not the working time.</b> Making the welder 10 percent faster saves four minutes of a %s-minute lead time; shortening the queue before welding saves hundreds.' % format(LEAD, ','))
 + h('Work in progress and lead time: Little\u2019s law')
 + p('For a stable process, work in progress equals throughput times lead time. The mill finishes about 5 orders a day and each takes %.0f working days (%s minutes at 480 minutes a day), so about %.0f orders are open at any time. To halve the lead time without finishing more orders per day you must halve the work in progress. This is why kanban and pull systems limit work in progress: they are the control on lead time.' % (LEAD_DAYS, format(LEAD, ','), WIP))
 + tbl('The lean toolbox, one line each', ['Tool', 'What it does'], [('Just-in-time (JIT)', 'Make and move only what the next step needs, when it needs it.'), ('Kanban', 'A signal, such as a card or an empty bin, that tells the previous step to make more. It limits work in progress.'), ('Poka-yoke', 'Design that makes a mistake hard or impossible, for example a fixture that takes the part only one way round.'), ('Value stream mapping', 'A picture of every step and wait from order to delivery with times, drawn where the work is done. It exposes waiting and inventory between steps.'), ('Standard work, 5S, pull', 'The groundwork kanban relies on: the best known way written down, an ordered workplace, and making only what the next step signals.')])
 + h('The machine view: one week, three products')
 + p('The same ideas apply to a machine. Here is one week on the tube mill: 120 planned production hours, three products with different ideal rates, 14.4 hours of unplanned stops, and 86 tonnes scrapped. The calculations follow the Lean Sensei course on %s, and the definitions are not repeated here; read it for the exact rules, including why planned stops and unplanned stops are kept apart.' % OEE_LINK)
 + F_LOSS
 + p('Availability is operating time over planned production time: %.1f / %.1f = %.1f percent. Performance is net operating time over operating time. Net operating time is found for each product by dividing the tonnes it made by its ideal rate, and then adding the <b>hours</b>, never the tonnes, because products with different ideal rates cannot be added: %.1f / %.1f = %.1f percent. Quality is fully productive time over net operating time: %.1f / %.1f = %.1f percent. OEE is the product, %.1f percent, and also fully productive time over planned production time, %.1f / 120.0. Against all 168 calendar hours the same fully productive time is TEEP, %.1f percent.' % (OT, PPT, AV, NET_H, OT, PE, FPT, NET_H, QU, OEE, FPT, TEEP))
 + h('Downtime: rank the stops before you chase one')
 + F_PARETO
 + p('Stops took 14.4 hours. Guide roll jams and the weld seam sensor together are 58 percent of the stop time. But a Pareto of minutes hides how often each happens: the seam sensor stops the line 30 times for about 7 minutes each, the guide roll jam 12 times for 24 minutes each. A frequent small stop and a rare long one need different responses: the sensor probably needs a setting and a standard, the jam may need a repair. The week\u2019s stops cost about %.0f good tonnes at this week\u2019s good rate of %.1f t per operating hour.' % (STOP_T, GOOD_RATE))
 + h('Speed loss that differs by product')
 + F_PROD
 + tbl('Speed loss by product', ['Product', 'Ideal t/h', 'Actual t/h', 'Performance', 'Hours lost to slow running'], [(n, '%.0f' % ideal, '%.1f' % rate, '%.1f%%' % perf, '%.2f' % lost) for (n, ideal, _, _, _), (_, lost, perf, rate) in zip(PROD, SPEED_LOSS)])
 + p('Product B ran for %.0f hours, under a third of the planned time, yet it holds %.0f percent of the speed loss (%.1f of %.1f hours). Averaged over the week the line looks like a general slow-running problem; split by product it is mostly one product, and the useful question is what differs when B runs: the setup, the coil, the guide settings or the ideal rate itself. Check the ideal rate too. If it was set from a different gauge or a better coil, part of this loss is a standard problem and not a running problem.' % (PROD[1][2], B_SHARE, SPEED_LOSS[1][1], SPEED_H))
 + h('Overtime is where the losses show up on the payroll')
 + p('When stops, slow running and rejects leave an order short, the plant recovers the tonnes with extra hours. Two numbers keep overtime honest. <b>Overtime share</b> is overtime hours over regular hours: the crew of %d worked %d regular hours each, %s regular hours in all, plus %d overtime hours each on Saturday, %d in all, so %.1f percent. <b>Overtime cost per good tonne recovered</b> is the premium pay divided by the good tonnes it produced: %d \u00d7 %d h \u00d7 $%.0f \u00d7 %.1f = $%s for %.0f good tonnes, or $%.2f a tonne. Overtime is a symptom to trace to the loss behind it, not a cost to cut by banning it.' % (CREW, REG_H, format(REG_HOURS, ','), OT_H, OT_HOURS, OT_SHARE, CREW, OT_H, WAGE, PREM, format(round(OT_COST), ','), OT_GOOD, OT_PER_T))
 + h('In practice: how this connects to Praise\u2019s method')
 + p('This part is Praise Koobee\u2019s own method, added to the Yellow Belt course. It is not part of any ASQ body of knowledge.')
 + ul('<b>Which stop first?</b> The <a href="/frameworks/dift-index/">DIFT Index</a> brings duration, impact, frequency and trend together. The seam sensor (30 events) and the guide roll jam (12 long events) would score very differently from how the Pareto of minutes ranks them.', '<b>The overtime case.</b> A <a href="/frameworks/profit/">PROFIT</a> business case for fixing the product B running loss would use the overtime cost per tonne above as the cost of leaving the problem alone.', '<b>The same losses in time.</b> The Lean Sensei course on %s is the reference for the definitions. If a figure on this page and that course differ, the course is the definition.' % OEE_LINK)
)

EXAMPLE = (
 p('An outpatient imaging clinic sees patients from check-in to report. A typical patient spends 155 minutes in the building: 5 at the front desk, 10 changing, 20 in the scanner and 15 for the radiologist to read, and the remaining 105 waiting in the four queues between those steps.')
 + p('Value-adding time is the scan and the read, which change what is known about the patient: 20 + 15 = 35 minutes. PCE = 35 / 155 = %.1f percent, and waiting is %.1f percent of the visit. The clinic\u2019s first idea, a faster scanner, would save a few minutes of the 20. The second idea, a rule that the changing room is never empty when a scan slot opens, attacks the largest wait.' % (100 * 35 / 155, 100 * 105 / 155))
 + p('<b>The realistic mistake:</b> counting every minute with staff present as value-adding. <b>The correction:</b> ask whether the patient would pay for that minute and whether it changes the outcome the right way the first time.')
)

GUIDED = (
 p('Work through these in order using the data in Step 1.')
 + '<ol class="ss-guided">'
 + '<li><b>Lead time and PCE for the tube order.</b> Add every wait and every step, then divide the value-adding minutes by the total.<details><summary>Hint 1</summary><p>Value-adding: 30 + 40 + 25. Waiting: 1,200 + 900 + 685.</p></details><details><summary>Hint 2</summary><p>Lead time is the sum of both. PCE = value-adding over lead time, times 100.</p></details></li>'
 + '<li><b>Work in progress.</b> Orders open = orders finished per day times lead time in days.<details><summary>Hint</summary><p>Lead time in days = 2,880 / 480 working minutes a day.</p></details></li>'
 + '<li><b>Availability, performance and quality.</b> Convert each product to hours before adding.<details><summary>Hint 1</summary><p>Net operating hours = tonnes made divided by ideal rate, for each product, then added.</p></details><details><summary>Hint 2</summary><p>Fully productive hours use good tonnes (made less scrapped) in the same way.</p></details></li>'
 + '<li><b>Speed loss for product B.</b> Hours it ran minus the hours its tonnes should have needed at the ideal rate.<details><summary>Hint</summary><p>B ran 32 hours; 704 t at 30 t/h needs 23.47 hours.</p></details></li>'
 + '<li><b>Overtime.</b> Share = overtime hours over regular hours. Cost per good tonne = premium pay over good tonnes recovered.<details><summary>Hint</summary><p>12 people times 8 hours, at $38 times 1.5.</p></details></li></ol>'
)

INDEP = (
 p('<b>Problem (a bank back office, not a mill).</b> A loan file takes 9 working days from application to decision (4,320 minutes at 480 a day). Hands-on work is 20 minutes of data entry, 45 of credit analysis and 15 of sign-off. The bank decides about 8 files a day. (1) Compute PCE. (2) How many files are in the process at any time? (3) Management wants the lead time halved without adding staff or finishing more files per day. How many files may be open?')
 + '<details><summary>Show a full solution</summary>'
 + p('(1) Value-adding time is 20 + 45 + 15 = 80 minutes, so PCE = 80 / 4,320 = %.1f percent. (2) Work in progress = 8 files a day \u00d7 9 days = 72 files. (3) Halving lead time to 4.5 days at 8 files a day means 8 \u00d7 4.5 = 36 files open, so the limit is 36. The route is to cut work in progress, for example by limiting files released to credit analysis, not to ask analysts to work faster: a faster analyst saves a few of the 45 minutes, not days of queue.' % (100 * 80 / 4320))
 + '<p>Notice that the solution never mentions effort. Flow is about waiting, and work in progress is the lever.</p></details>'
)

INTERACTIVE = (
 p('Change the minutes lost to each stop and watch the ranking and the 80 percent line change. Try swapping the order of the top two, then ask whether the right response to the sensor, which stops 30 times, is the same as the response to the jam, which stops 12 times for longer.')
 + '<div class="ss-widget" data-widget="pareto" data-cats="%s" data-vals="%s" aria-live="polite"></div>' % (E('|'.join(n for n, _, _ in STOPS)), ','.join(str(m) for _, m, _ in STOPS))
)

LESSON = dict(
    key=('I', 'B'), slug='waste-and-flow', title='Waste and flow', level='Apply', minutes=80,
    summary='Find where time goes: waiting in an order, and stops, slow running and rejects on a machine. Rank stops, split speed loss by product, and read overtime as a symptom.',
    hook='Where does the time go?',
    scenario='A standard order for steel tube takes six working days from receipt to shipment. The people are busy all day and the customer still asks why it takes so long. On the machine side, the weekly output is short again and Saturday overtime is booked. Both are the same question: where does the time go?',
    predict=('what would shorten the six-day lead time most?', [('a', 'Cut the waiting before welding.'), ('b', 'Make the welder 10 percent faster.'), ('c', 'Ask the crew to work harder.')], 'Keep your answer. Value-adding time is 95 of 2,880 minutes, so almost all of the lead time is waiting. Speed-ups on the working steps barely move it.'),
    objective='Name the eight wastes, compute lead time, process cycle efficiency and work in progress, describe JIT, kanban, poka-yoke and value stream mapping, and read a week of machine time as stops, speed loss and quality loss: rank the stops, split speed loss by product, and trace overtime to the loss behind it. Level: Apply.',
    learn=LEARN, example_title='A second setting: an imaging clinic', example=EXAMPLE, interactive=INTERACTIVE, guided=GUIDED, independent=INDEP,
    data=tbl('One tube order (%s)' % SIM, ['Step', 'Value-adding minutes', 'Wait before the next step (min)'], [(n, v, w) for n, v, w in STEPS])
        + tbl('One week on the tube mill, 120 planned hours (%s)' % SIM, ['Product', 'Ideal rate (t/h)', 'Hours run', 'Tonnes made', 'Tonnes scrapped'], [(n, '%.0f' % i, '%.1f' % hrs, '%s' % format(int(m), ','), '%.0f' % s) for n, i, hrs, m, s in PROD])
        + tbl('Unplanned stops, minutes and events (%s)' % SIM, ['Reason', 'Minutes', 'Events'], [(n, m, e) for n, m, e in STOPS])
        + tbl('Saturday overtime (%s)' % SIM, ['Item', 'Value'], [('Crew', '12 people'), ('Regular hours each', '120 for the week'), ('Overtime hours each', '8'), ('Wage', '$38 an hour, overtime at 1.5 times'), ('Good tonnes recovered', '240')]),
    nums_intro='<p>One decimal unless shown. Use hours for the machine calculations and add products as hours, not tonnes.</p>',
    nums=[num('n_pce', 'Process cycle efficiency of the tube order', round(PCE, 1), 0.06, 'Value-adding minutes over lead time.', '%'),
          num('n_wip', 'Orders open at any time', WIP, 0.01, 'Throughput of 5 a day times lead time in days.'),
          num('n_av', 'Availability', round(AV, 1), 0.06, 'Operating hours over planned production hours.', '%'),
          num('n_pe', 'Performance', round(PE, 1), 0.06, 'Net operating hours over operating hours.', '%'),
          num('n_qu', 'Quality', round(QU, 1), 0.06, 'Fully productive hours over net operating hours.', '%'),
          num('n_oee', 'OEE', round(OEE, 1), 0.06, 'Fully productive hours over 120.', '%'),
          num('n_teep', 'TEEP against 168 calendar hours', round(TEEP, 1), 0.06, 'Fully productive hours over 168.', '%'),
          num('n_b', 'Hours lost to slow running on product B', round(SPEED_LOSS[1][1], 2), 0.006, 'Hours run less the hours its tonnes need at the ideal rate.', 'h'),
          num('n_ots', 'Overtime share of regular hours', round(OT_SHARE, 1), 0.06, 'Overtime hours over regular hours.', '%'),
          num('n_otc', 'Overtime cost per good tonne recovered', round(OT_PER_T, 2), 0.006, 'Premium pay divided by good tonnes.', '$')],
    checked='lead %d min, VA %d, PCE %.2f%%, WIP %.0f; planned 120 h, stops %.1f h, operating %.1f, net operating %.3f, FPT %.3f; A %.2f P %.2f Q %.2f OEE %.2f TEEP %.2f; speed loss A %.2f B %.2f C %.2f h (B %.0f%% of %.2f h); stops %.0f good t; overtime %.1f%% cost $%.0f per good t $%.2f.' % (LEAD, VA, PCE, WIP, STOP_H, OT, NET_H, FPT, AV, PE, QU, OEE, TEEP, SPEED_LOSS[0][1], SPEED_LOSS[1][1], SPEED_LOSS[2][1], B_SHARE, SPEED_H, STOP_T, OT_SHARE, OT_COST, OT_PER_T),
    decide=('first', 'The mill has 14.4 stop hours and 17.3 speed-loss hours, 8.5 of them on product B. Where do you look first?', [('a', 'A. The product B running conditions, then the stops.'), ('b', 'B. The guide roll jam only, because it is the largest single stop.'), ('c', 'C. Overtime, by cutting Saturday shifts.')], 'a',
            {'a': 'Right: the product B speed loss (8.5 h) is larger than any single stop (4.8 h), and the stops can be ranked in parallel. Check B\u2019s ideal rate as part of that work.', 'b': 'The jam is 4.8 hours. It is a good quick win, but B\u2019s slow running is bigger.', 'c': 'Cutting overtime hides the shortfall. It is a symptom of the losses above.'}),
    write=('Four or five sentences for the plant manager: where the week\u2019s hours went, which loss you would work on first and why, and what overtime tells you.',
           p('\u201cOf 120 planned hours, %.1f were stops, %.1f slow running and %.1f rejects, so only %.1f hours (OEE %.1f percent, TEEP %.1f percent) made saleable tube first time. Product B runs for under a third of the hours but has %.0f percent of the speed loss: it ran at %.0f percent of its ideal rate. I would start with the product B running conditions and check the ideal rate, and work the stops in parallel, ranking them by frequency as well as minutes because the seam sensor stops the line 30 times. Overtime of %.1f percent of regular hours cost $%.2f per good tonne recovered, which is the price of these losses and the starting figure for the business case.\u201d' % (STOP_H, SPEED_H, QUAL_H, FPT, OEE, TEEP, B_SHARE, SPEED_LOSS[1][2], OT_SHARE, OT_PER_T)),
           rub3(('r1', 'Accounts for the hours', ('Vague', 'Names the losses', 'Gives the hours and OEE and TEEP')), ('r2', 'Chooses and justifies the first target', ('No reason', 'Names one', 'Justifies it by comparing hours')), ('r3', 'Reads overtime correctly', ('A cost to cut', 'Mentions it', 'A symptom with a cost per tonne')))),
    check=[
        ('Process cycle efficiency is:', [('a', 'Value-adding time divided by lead time.'), ('b', 'Operating time divided by planned time.'), ('c', 'Good output divided by input.')], 'a', {'a': 'Right.', 'b': 'That is availability.', 'c': 'That is a yield.'}),
        ('Which is poka-yoke?', [('a', 'A fixture that accepts the part only one way round.'), ('b', 'A card telling the last step to make more.'), ('c', 'A map of all steps and waits.')], 'a', {'a': 'Right: it makes the mistake hard to make.', 'b': 'That is kanban.', 'c': 'That is a value stream map.'}),
        ('Work in progress, throughput and lead time are related by:', [('a', 'WIP = throughput \u00d7 lead time.'), ('b', 'WIP = throughput + lead time.'), ('c', 'WIP = lead time / throughput.')], 'a', {'a': 'Right (Little\u2019s law, for a stable process).', 'b': 'The units do not match.', 'c': 'That gives something else.'}),
        ('Why add products with different ideal rates in hours and not tonnes?', [('a', 'Because an hour of one is not worth the same tonnes as an hour of another.'), ('b', 'Because tonnes cannot be measured.'), ('c', 'Because it is the usual convention only.')], 'a', {'a': 'Right: hours put different products on one scale.', 'b': 'Tonnes can be measured; they just cannot be added across products here.', 'c': 'It is needed for a correct result.'}),
        ('Overtime rises while output stays short. The best first reading is:', [('a', 'A symptom of losses upstream to be traced.'), ('b', 'The crew is lazy in normal hours.'), ('c', 'A cost to ban.')], 'a', {'a': 'Right: trace it to stops, slow running or rejects.', 'b': 'Nothing here suggests that.', 'c': 'Banning it hides the shortfall.'})],
    assign='Take one order or product in your area. Time each step and each wait with a stopwatch or a log, compute lead time and PCE, and list the three longest waits. Then take one machine for a week and split the planned hours into stops, slow running, rejects and productive time.',
    review='Which wait in your area would shorten the lead time most, and who owns it?',
    terms=[('Waste (muda)', 'Work or waiting that adds cost but no value.'), ('Lead time', 'Order to delivery.'), ('PCE', 'Value-adding time over lead time.'), ('Work in progress', 'Orders or units open in the process.'), ('Kanban', 'A signal that limits work in progress.'), ('Poka-yoke', 'A design that prevents a mistake.'), ('Speed loss', 'Hours lost running below the ideal rate.'), ('Overtime share', 'Overtime hours over regular hours.')])
