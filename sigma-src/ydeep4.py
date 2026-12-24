"""Yellow Belt II.A deep lessons: voice of the customer to CTQ (customer claims), and SIPOC with the supply chain (unplanned delay).
Original wording, invented Prairie Works data. All numbers computed here."""
import statistics as st
import numpy as np
from yc_base import *
import figs

# ================================================================= Lesson 1: VOC to CTQ
CLAIMS = [('Late delivery', 84), ('Length out of tolerance', 61), ('Surface damage', 47), ('Wrong certificate', 28), ('Other', 20)]; NCL = sum(v for _, v in CLAIMS); assert NCL == 240
SHIP = 12000; CLAIM_PCT = 100 * NCL / SHIP; CLAIM_PPM = NCL / SHIP * 1e6
TOP2 = 100 * (84 + 61) / NCL
DELIV, INWIN = 120, 102; ONTIME = 100 * INWIN / DELIV; OUTWIN = 100 - ONTIME
rng = np.random.default_rng(21)
LENS = [round(float(x), 1) for x in rng.normal(1000.5, 1.3, 40)]
LSL, USL, NOM = 998.0, 1002.0, 1000.0
L_OUT = sum(1 for x in LENS if x < LSL or x > USL); L_OUT_PCT = 100 * L_OUT / 40; L_MEAN = st.mean(LENS); L_SD = st.stdev(LENS)
L_HI = sum(1 for x in LENS if x > USL); L_LO = sum(1 for x in LENS if x < LSL)

def ctq_tree_svg():
    rows = [('Customer says', 'Need behind it', 'CTQ with a limit', 'How measured'),
            ('\u201cDeliveries are unreliable\u201d', 'Tube arrives when the line needs it', 'Delivery inside the agreed one-day window', 'Dock date against order date, every delivery'),
            ('\u201cThe tubes do not fit\u201d', 'Tubes assemble first time', 'Length 1,000 mm \u00b1 2 mm', 'Calibrated tape, 5 tubes a coil'),
            ('\u201cThe paperwork is wrong\u201d', 'Material can be used without a hold', 'Certificate matches heat number, zero mismatches', 'Check at dispatch, every shipment')]
    s = ''; xs = [10, 150, 290, 430]; y = 8
    for r, row in enumerate(rows):
        for c, t in enumerate(row):
            fill = 'var(--accent,#a88645)' if r == 0 else 'none'; col = '#111' if r == 0 else figs.INK
            s += '<rect x="%d" y="%d" width="132" height="%d" fill="%s" stroke="%s" rx="3"/>' % (xs[c], y, 34 if r == 0 else 58, fill, figs.MUTED)
            words = t.split(); lines = []; cur = ''
            for wd in words:
                if len(cur) + len(wd) + 1 > 21: lines.append(cur); cur = wd
                else: cur = (cur + ' ' + wd).strip()
            lines.append(cur)
            for k, ln in enumerate(lines[:4]): s += '<text x="%d" y="%d" font-size="12" fill="%s">%s</text>' % (xs[c] + 6, y + 16 + k * 12, col, figs.E(ln))
            if c < 3: s += '<text x="%d" y="%d" font-size="14" fill="%s">\u2192</text>' % (xs[c] + 134, y + (20 if r == 0 else 34), figs.MUTED)
        y += 40 if r == 0 else 64
    return figs._wrap(s, 'From what the customer says to a measure', 'A table of four columns read left to right. A customer comment is traced to the need behind it, then to a characteristic with a limit, then to how it will be measured. Three rows: late deliveries, tubes that do not fit, and wrong paperwork.', h=y)
F_CTQ = ctq_tree_svg()
F_CLAIMS = figs.pareto('Customer claims by reason, one quarter', [n.replace('Length out of tolerance', 'Length') for n, _ in CLAIMS], [v for _, v in CLAIMS], 'Late delivery is 84 of 240 claims, length out of tolerance 61, surface damage 47, wrong certificate 28 and other 20. The first two are %.1f percent of all claims.' % TOP2, 'Claims')
F_HIST = figs.histogram('Histogram of 40 tube lengths', [996 + 1 * i for i in range(0, 10)], [sum(1 for x in LENS if 996 + i <= x < 997 + i) for i in range(0, 9)], 'Forty tube lengths in millimetres, grouped by whole millimetre from 996 to 1005. The limits are 998 and 1002. %d tubes fall above 1,002 and %d below 998. The mean is %.2f and the standard deviation %.2f.' % (L_HI, L_LO, L_MEAN, L_SD), xlabel='Length, mm', lsl=LSL, usl=USL)

LEARN1 = (
 h('Customers speak in complaints; projects need numbers')
 + p('\u201cYour deliveries are unreliable.\u201d The team nods, and nobody can say what number would show it getting better. That gap is the whole subject of this lesson. A project can only improve something it can count, and customers rarely say things you can count. The <b>voice of the customer</b> (VOC) is everything customers tell you, in any form. A <b>critical-to-quality characteristic</b> (CTQ) is the countable bridge: a characteristic of the product or service, with a limit, that matters to the customer and that you can measure.')
 + h('Step 1. Collect the voice of the customer')
 + tbl('Sources, and what each is good for', ['Source', 'What it tells you', 'Watch out for'], [
    ('Claims, returns and complaints', 'What went wrong badly enough to report', 'Only the customers who complain. Most do not.'),
    ('Warranty and field failure data', 'What fails in use', 'Delay: it arrives months after the cause'),
    ('Interviews and site visits', 'The reason behind the words', 'Small numbers; the interviewer\u2019s bias'),
    ('Surveys', 'How many agree, on questions you chose', 'The questions decide the answers'),
    ('Lost orders and lost bids', 'Why you were not chosen', 'Hard to get honest answers'),
    ('Delivery and quality records', 'What you can already count', 'Measures your own view, not the customer\u2019s'),
    ('Social media and reviews', 'Unprompted comments', 'Loud minorities; no way to count the quiet majority')])
 + p('Listen for three kinds of need: those the customer states, those they take for granted and never state (the tube is straight), and those they have not yet thought of. Most defects that reach a customer breach the second kind.')
 + F_CLAIMS
 + p('A Pareto of claims is a first sort of the VOC. In the example, 240 claims came from 12,000 shipments in a quarter: %.1f percent of shipments, or %s per million. Late delivery and length out of tolerance are %.1f percent of the claims, which says where to look first. It does not yet say what to measure.' % (CLAIM_PCT, format(round(CLAIM_PPM), ','), TOP2))
 + h('Steps 2 to 5. From comment to CTQ')
 + F_CTQ
 + ol('<b>Find the need behind the comment.</b> Ask what the customer was trying to do when it went wrong. \u201cUnreliable\u201d usually means \u201cthe tube was not there when the line needed it\u201d.', '<b>Turn the need into a characteristic you can count or time.</b> Days late, millimetres off, errors per document.', '<b>Set a limit with the customer where you can.</b> A limit that is a guess will either be ignored or chased for no reason. The agreed window is one day, the drawing says \u00b12 mm.', '<b>Write an operational definition.</b> Say exactly what is measured, when, with what, and by whom, so two people get the same number. \u201cOn time\u201d needs a clock: dock arrival against the date on the order, in working days.', '<b>Check that you can collect it.</b> A CTQ you cannot measure cheaply is a wish.')
 + p('<b>Test any proposed CTQ with four questions.</b> Would the customer recognise it? Does it have a number and a limit? Is there one way to measure it? Can it be collected at reasonable cost? \u201cReliable delivery\u201d fails the second and third questions. \u201cDelivered inside the agreed one-day window\u201d passes all four.')
 + h('Two CTQs measured on the same shipments')
 + p('On time: of %d deliveries in a quarter, %d arrived inside the customer\u2019s one-day window, so %.1f percent were on time and %.1f percent were outside it. Length: 40 tubes were measured against 1,000 mm \u00b1 2 mm.' % (DELIV, INWIN, ONTIME, OUTWIN))
 + F_HIST
 + p('Mean length is %.2f mm and the standard deviation %.2f. %d of 40 tubes (%.1f percent) are outside 998 to 1,002, %d above and %d below. The centre is above the nominal 1,000, so all of the loss is on the high side. The claim \u201cthe tubes do not fit\u201d now has a number and a direction.' % (L_MEAN, L_SD, L_OUT, L_OUT_PCT, L_HI, L_LO))
 + p('<b>Common mistakes.</b> Writing a CTQ without asking the customer; averaging a CTQ that the customer feels one delivery at a time; setting a limit from what the process already does; and keeping every comment as a CTQ. Not everything customers say is critical: keep the few that matter most and that you can measure. For product design there is a larger tool for this translation, quality function deployment (the house of quality). A Yellow Belt needs only to know it exists.')
 + h('In practice: how this connects to Praise\u2019s method')
 + p('This part is Praise Koobee\u2019s own method, added to the Yellow Belt course. It is not part of any ASQ body of knowledge.')
 + ul('<b>Problem statement for the gate.</b> A <a href="/frameworks/profit/">PROFIT</a> business case opens with the problem stated as a condition with a size: \u201c2.0 percent of shipments each quarter produce a claim, 60 percent of them for late delivery and length\u201d is a problem; \u201cwe need a new scheduler\u201d is not.', '<b>Cost of the claims.</b> Put a cost on each claim before you rank projects. The count says how often, not how much.')
)
EX1 = (p('A hospital laboratory hears from clinicians: \u201cResults take too long.\u201d The need behind it is a result in the clinician\u2019s hands while the patient is still in the department. The CTQ is time from sample receipt to result released for emergency tests, with a limit of 60 minutes. The operational definition names the clock: receipt scan to the release time in the laboratory system, for emergency-priority samples only, measured on every sample. Last month, 412 of 460 emergency samples were released inside 60 minutes: %.1f percent.' % (100 * 412 / 460))
       + p('<b>The realistic mistake:</b> using the average time of 41 minutes, which hides the 48 samples that were late. <b>The correction:</b> report the share inside the limit, and look at the late ones.'))
GUIDED1 = (p('Work in order using the data in Step 1.') + '<ol class="ss-guided"><li><b>Rank the claims.</b> Add the first two reasons and divide by all claims.<details><summary>Hint</summary><p>84 + 61 = 145. Divide by 240.</p></details></li><li><b>Claim rate.</b> Claims divided by shipments.<details><summary>Hint</summary><p>240 / 12,000, and per million multiply by 1,000,000.</p></details></li><li><b>On-time CTQ.</b> Share of deliveries inside the window.<details><summary>Hint</summary><p>102 / 120.</p></details></li><li><b>Length CTQ.</b> Count tubes above 1,002 or below 998 in the table of 40, then divide by 40.<details><summary>Hint</summary><p>Scan the table once for each limit; do not double-count.</p></details></li></ol>')
INDEP1 = (p('<b>Problem (a call centre, not a mill).</b> Callers say: \u201cI always wait forever.\u201d Of 5,000 calls last week, 3,900 were answered within 30 seconds, and the customer-agreed limit is 80 percent within 30 seconds. (1) Write the CTQ with its limit. (2) Compute the result. (3) Name one thing the operational definition must say.')
          + '<details><summary>Show a full solution</summary>' + p('(1) CTQ: share of calls answered within 30 seconds, limit 80 percent or more. (2) 3,900 / 5,000 = %.1f percent, which meets the limit at the week level. (3) It must say when the clock starts (the caller enters the queue, not when the phone first rings) and what counts as answered (a person, not the menu). You would also look at hours: a weekly figure can pass while the early-morning hour fails.' % (100 * 3900 / 5000)) + '</details>')
INTER1 = (p('The widget below is a Pareto of the claims. Change the counts, for example move 40 claims from late delivery to surface damage, and see whether the first two reasons still explain most of the claims. A different top two means a different CTQ to choose first.')
          + '<div class="ss-widget" data-widget="pareto" data-cats="%s" data-vals="%s" aria-live="polite"></div>' % (E('|'.join(n for n, _ in CLAIMS)), ','.join(str(v) for _, v in CLAIMS)))
LESSON1 = dict(key=('II', 'A'), slug='voice-of-the-customer-to-ctq', title='Voice of the customer to CTQ', level='Apply', minutes=70,
    summary='Collect the voice of the customer, find the need behind each comment, and write a CTQ with a limit, an operational definition and a way to measure it.',
    hook='What number would show it getting better?',
    scenario='A customer says: \u201cYour deliveries are unreliable.\u201d The team nods. Nobody can say what number would show it getting better. Over this lesson you take claims, deliveries and tube lengths and turn them into measures with limits.',
    predict=('which of these is a CTQ?', [('a', 'Delivered inside the agreed one-day window.'), ('b', 'Reliable delivery.'), ('c', 'Customers should be happy.')], 'Keep your answer. A CTQ needs a characteristic, a number and a limit that someone can measure. Only one of these has all three.'),
    objective='Define the voice of the customer (VOC), find the need behind a comment, translate it into a critical-to-quality (CTQ) characteristic with a limit and an operational definition, and test a proposed CTQ with four questions. Level: Apply.',
    learn=LEARN1, example_title='A second setting: hospital laboratory', example=EX1, interactive=INTER1, guided=GUIDED1, independent=INDEP1,
    data=tbl('Customer claims, one quarter, 12,000 shipments (%s)' % SIM, ['Reason', 'Claims'], [(n, v) for n, v in CLAIMS])
        + tbl('Deliveries against the one-day window (%s)' % SIM, ['Item', 'Value'], [('Deliveries', DELIV), ('Inside the window', INWIN), ('Outside the window', DELIV - INWIN)])
        + tbl('Tube lengths in mm, 40 tubes, limits 998 to 1,002 (%s)' % SIM, ['Readings'], [(', '.join('%.1f' % x for x in LENS),)]),
    nums_intro='<p>One decimal unless shown.</p>',
    nums=[num('n_top2', 'Share of claims from the top two reasons', round(TOP2, 1), 0.06, 'Add the two largest and divide by 240.', '%'), num('n_rate', 'Claims per million shipments', round(CLAIM_PPM), 2, 'Claims over shipments times a million.'),
          num('n_ontime', 'On-time share (inside the window)', round(ONTIME, 1), 0.06, '102 over 120.', '%'), num('n_lenout', 'Tubes outside 998 to 1,002', L_OUT, 0, 'Count above 1,002 and below 998.'), num('n_lenpct', 'Share of the 40 tubes outside the limits', round(L_OUT_PCT, 1), 0.06, 'Count over 40.', '%')],
    checked='claims %d of %d shipments %.3f%% = %.0f ppm; top two %.2f%%; on time %.2f%%; lengths: mean %.3f sd %.3f out %d (above %d below %d) %.1f%%.' % (NCL, SHIP, CLAIM_PCT, CLAIM_PPM, TOP2, ONTIME, L_MEAN, L_SD, L_OUT, L_HI, L_LO, L_OUT_PCT),
    decide=('ctq', 'Which of these is a CTQ?', [('a', 'A. Delivered inside the agreed one-day window.'), ('b', 'B. Customers should be happy with delivery.'), ('c', 'C. Improve delivery performance.')], 'a', {'a': 'Right: a characteristic, a limit and a way to measure it.', 'b': 'There is no number, limit or measure.', 'c': 'That is a goal with no measure.'}),
    write=('Write the CTQ for \u201cthe tubes do not fit\u201d: the characteristic, the limit, and the operational definition (what is measured, with what, how often).', p('\u201cCTQ: tube length. Limit: 1,000 mm plus or minus 2 mm, from the drawing. Operational definition: measure five tubes from each coil with a calibrated tape at the cutting station, at 20 degrees C, record to 0.1 mm, report the share outside 998 to 1,002. In the sample %d of 40 tubes (%.1f percent) were outside, all above 1,002.\u201d' % (L_OUT, L_OUT_PCT)), rub3(('r1', 'Characteristic and limit', ('Missing', 'One of them', 'Both, from the customer or drawing')), ('r2', 'Operational definition', ('Vague', 'Says what', 'Says what, with what, how often, by whom')), ('r3', 'Can be collected', ('No', 'Probably', 'Cost and frequency stated')))),
    check=[('A CTQ must have:', [('a', 'A characteristic, a limit and a way to measure it.'), ('b', 'A customer name.'), ('c', 'A cost.')], 'a', {'a': 'Right.', 'b': 'Not required.', 'c': 'Useful later, not part of a CTQ.'}),
        ('An operational definition says:', [('a', 'Exactly what is measured, when, with what and by whom.'), ('b', 'What the customer prefers.'), ('c', 'Who is to blame.')], 'a', {'a': 'Right.', 'b': 'That is the voice of the customer.', 'c': 'It is neutral.'}),
        ('A need the customer takes for granted and never states is:', [('a', 'Still a need, and a common cause of complaints.'), ('b', 'Not a need.'), ('c', 'A supplier problem.')], 'a', {'a': 'Right.', 'b': 'It is a need, just unspoken.', 'c': 'It belongs to the customer.'}),
        ('100 shipments, 3 claims. The claim rate per million is:', [('a', '30,000'), ('b', '3,000'), ('c', '300,000')], 'a', {'a': '3 / 100 = 0.03.', 'b': 'A decimal slip.', 'c': 'Two decimals out.'}),
        ('Why report the share inside the limit and not only the average?', [('a', 'An average can look fine while many items are late.'), ('b', 'The average cannot be computed.'), ('c', 'The share is easier to compute.')], 'a', {'a': 'Right.', 'b': 'It can.', 'c': 'The point is what it shows.'})],
    assign='Pick one customer complaint in your area. Find the need behind it, write a CTQ with a limit, write the operational definition, and say how you would collect 30 values this week.',
    review='Which complaint do you hear most that has no number attached?',
    terms=[('Voice of the customer', 'Everything customers tell you, stated or not.'), ('CTQ', 'A measurable characteristic with a limit that matters to the customer.'), ('Operational definition', 'Exact wording of what is measured and how.'), ('Claim rate', 'Claims divided by shipments.')])

# ================================================================= Lesson 2: SIPOC and the supply chain
ORDERS = 30
DELAYS = [('Credit check waiting', 21), ('Drawing missing or wrong', 15), ('Material not allocated', 12), ('Customer change', 7), ('Other', 5)]
DELAY_DAYS = sum(d for _, d in DELAYS); N_LATE = 18
AVG_DELAY = DELAY_DAYS / N_LATE; LATE_PCT = 100 * N_LATE / ORDERS; TOPDEL = 100 * (21 + 15) / DELAY_DAYS
PILOT, LEADWD = 20, 14; LATEST = PILOT - LEADWD; FLOAT_DAYS = 3; LATEST_W_BUFFER = LATEST - FLOAT_DAYS
assert DELAY_DAYS == 60
def sipoc_svg():
    cols = [('Suppliers', ['Sales desk', 'Customer', 'Credit team', 'Steel supplier']), ('Inputs', ['Order and drawing', 'Credit decision', 'Coil allocation']), ('Process', ['1 Receive order', '2 Check credit', '3 Check drawing', '4 Allocate material', '5 Release to mill']), ('Outputs', ['Released work order', 'Material reservation']), ('Customers', ['Cutting', 'Welding', 'Dispatch'])]
    s = ''; x = 8; w = 104
    for n, items in cols:
        s += '<rect x="%d" y="8" width="%d" height="26" fill="var(--accent,#a88645)" rx="3"/><text x="%d" y="26" font-size="12" font-weight="bold" text-anchor="middle" fill="#111111">%s</text>' % (x, w, x + w / 2, n)
        for k, it in enumerate(items): s += '<rect x="%d" y="%d" width="%d" height="26" fill="none" stroke="%s" rx="3"/><text x="%d" y="%d" font-size="12" text-anchor="middle" fill="%s">%s</text>' % (x, 42 + k * 32, w, figs.MUTED, x + w / 2, 59 + k * 32, figs.INK, figs.E(it))
        x += w + 8
    return figs._wrap(s, 'SIPOC for releasing a tube order', 'Five columns, suppliers, inputs, process, outputs and customers. The process column holds five high-level steps from receiving the order to release to the mill. Suppliers are the sales desk, the customer, the credit team and the steel supplier. The customers of the output are cutting, welding and dispatch.', h=210)
F_SIPOC = sipoc_svg()
F_DEL = figs.pareto('Delay days by cause, 18 late orders', [n.replace(' waiting', '').replace(' missing or wrong', '') for n, _ in DELAYS], [d for _, d in DELAYS], 'Of 60 delay days, credit check waiting is 21, drawing missing or wrong 15, material not allocated 12, customer change 7 and other 5. The first two are %.0f percent of the delay.' % TOPDEL, 'Days')
LEARN2 = (
 h('Before improving a process, agree what it is')
 + p('Ask five people to describe \u201cthe order process\u201d and you will get five start points and five end points. A <b>SIPOC</b> fixes the boundary on one page: <b>S</b>uppliers, <b>I</b>nputs, <b>P</b>rocess, <b>O</b>utputs, <b>C</b>ustomers. It is a high-level map, four to seven steps, and it is the first picture a project draws because every later measure depends on where the process begins and ends.')
 + F_SIPOC
 + tbl('The five columns', ['Column', 'What goes in it', 'Common slip'], [('Suppliers', 'Who or what provides the inputs, inside or outside the company', 'Naming a person when it is a department, or leaving out internal suppliers'), ('Inputs', 'What the process needs: material, information, equipment, decisions', 'Listing a step as an input'), ('Process', 'Four to seven high-level steps from the first trigger to the last', 'Filling it with detail; fifteen steps is a flowchart, not a SIPOC'), ('Outputs', 'What the process produces: product, information, decisions', 'Confusing the output with the customer\u2019s need'), ('Customers', 'Who receives the outputs, inside or outside', 'Forgetting internal customers')])
 + p('Read it <b>from the right</b>: the customers and outputs first, because they define value, then the process. Fill it from the left when you check for missing inputs. A missing input is the usual cause of the delay you see in the process.')
 + h('Building one, step by step')
 + ol('Write the process name and the two boundaries: the event that starts it and the event that ends it. For the example: starts when the order is received, ends when the work order is released to the mill.', 'List four to seven high-level steps in order, each a verb and an object.', 'For each output, name who receives it. Those are the customers.', 'For each step, name what it needs. Those are the inputs, and who provides them are the suppliers.', 'Walk the SIPOC with the people who do the work. Fix what they correct. Then use it to choose what to measure.')
 + h('What the SIPOC points at: unplanned delay')
 + p('Of %d orders released in a month, %d were released late (%.0f percent). The late orders lost %d days between them, an average of %.1f days each. A delay is waiting, and waiting shows up on a SIPOC as an input that was missing when the step needed it.' % (ORDERS, N_LATE, LATE_PCT, DELAY_DAYS, AVG_DELAY))
 + F_DEL
 + p('Credit check waiting and drawings that were missing or wrong are %.0f percent of the delay days. Both are inputs from a supplier on the SIPOC: the credit team, and the sales desk that passes on the drawing. The fix is not in the mill. It sits in the process the SIPOC just fenced.' % TOPDEL)
 + h('The supply chain and the project plan')
 + p('A supply chain is the network of suppliers, makers and carriers that moves material from source to customer. It touches a project in two ways. A supplier\u2019s lead time can fix the earliest date of a pilot, and a change inside your process can create a problem for a supplier or a carrier. Put external lead times in the plan and talk to the supplier before you commit a date.')
 + p('Example: a pilot needs tube on site by project day %d. The supplier\u2019s lead time is %d working days. The latest day to place the order is day %d - %d = day %d, and with a %d-day buffer for a late truck, day %d. A plan that says \u201corder when ready\u201d has already missed the pilot if the project reaches day %d without one.' % (PILOT, LEADWD, PILOT, LEADWD, LATEST, FLOAT_DAYS, LATEST_W_BUFFER, LATEST + 1))
 + h('In practice: how this connects to Praise\u2019s method')
 + p('This part is Praise Koobee\u2019s own method, added to the Yellow Belt course. It is not part of any ASQ body of knowledge.')
 + ul('<b>Boundaries come first.</b> A project entering the <a href="/frameworks/g-framework/">G-Framework</a> gates needs a process boundary the committee can see. A one-page SIPOC is the quickest way to give it one.', '<b>Delay is lost time.</b> Delay days can be turned into lost hours and then, with the cost per hour, into a figure for a <a href="/frameworks/profit/">PROFIT</a> case.')
)
EX2 = (p('A hospital discharge process starts when the doctor signs the discharge and ends when the patient leaves the ward. Its SIPOC process column has five steps: sign discharge, prepare medicines, write the letter, arrange transport, patient leaves. Suppliers include the pharmacy, the discharge nurse and the transport service. Inputs include the signed order, the medicines and a booked ride. Customers are the patient, the family and the community team.')
       + p('A delay audit of 20 discharges found 36 delay hours in total. Medicines waiting at pharmacy were 15 of them, transport 12, the letter 6 and others 3. The SIPOC points at two suppliers, the pharmacy and the transport service, for %.0f percent of the delay hours.' % (100 * 27 / 36))
       + p('<b>The realistic mistake:</b> starting the SIPOC at the ward and missing the pharmacy altogether. <b>The correction:</b> read it from the customers and trace the outputs back through every supplier.'))
GUIDED2 = (p('Work through these in order using the data in Step 1.') + '<ol class="ss-guided"><li><b>Share of orders late.</b> Late orders over all orders.<details><summary>Hint</summary><p>18 divided by 30.</p></details></li><li><b>Average delay per late order.</b> Total delay days over late orders.<details><summary>Hint</summary><p>Add the delay days by cause, then divide by 18.</p></details></li><li><b>The top two causes.</b> Share of delay days.<details><summary>Hint</summary><p>21 + 15 over the total.</p></details></li><li><b>Latest order day.</b> Pilot day less supplier lead time, then less the buffer.<details><summary>Hint</summary><p>Pilot day 20, lead time 14, buffer 3.</p></details></li></ol>')
INDEP2 = (p('<b>Problem (a bank, not a mill).</b> A loan decision process starts when the application is received and ends when the customer is told the decision. Delay audit of 40 applications: 30 delay days from missing income documents, 18 from waiting for a credit bureau report, 8 from an address mismatch and 4 other. (1) What share of the delay do the top two causes make up? (2) Which two SIPOC columns would you look at? (3) A branch opening needs 25 files released by day 40. A document request takes 10 working days from the customer. What is the latest day to send the requests?')
          + '<details><summary>Show a full solution</summary>' + p('(1) Total 60 days; 30 + 18 = 48, so %.0f percent. (2) Inputs and Suppliers: missing documents come from the customer, the report from the bureau. (3) Day 40 less 10 working days is day 30; with a few days of buffer for chasing, send them by day 25 to 27.' % (100 * 48 / 60)) + '</details>')
INTER2 = (p('Move delay days between causes and see whether the same two inputs still explain most of the delay. A different top two is a different supplier to talk to.')
          + '<div class="ss-widget" data-widget="pareto" data-cats="%s" data-vals="%s" aria-live="polite"></div>' % (E('|'.join(n for n, _ in DELAYS)), ','.join(str(d) for _, d in DELAYS)))
LESSON2 = dict(key=('II', 'A'), slug='sipoc-and-the-supply-chain', title='SIPOC and the supply chain', level='Apply', minutes=65,
    summary='Draw a one-page SIPOC to fix a process boundary, use it to find where unplanned delay enters, and put supplier lead times into the plan.',
    hook='Where does the process start and end?',
    scenario='A team is asked to improve \u201cthe order process\u201d. Each person describes a different start and end. Meanwhile the tube supplier has a lead time of two weeks that nobody has put in the plan.',
    predict=('what do you draw first?', [('a', 'The process boundary and the customers of its outputs.'), ('b', 'A flowchart with every step.'), ('c', 'The solution.')], 'Keep your answer. A SIPOC fixes the boundary and starts from the customers. Detail comes later.'),
    objective='Use a SIPOC (suppliers, inputs, process, outputs, customers) to define a process and trace where delay enters, and describe how supply chain lead times set the project plan. Level: Apply.',
    learn=LEARN2, example_title='A second setting: hospital discharge', example=EX2, interactive=INTER2, guided=GUIDED2, independent=INDEP2,
    data=tbl('Orders released in a month (%s)' % SIM, ['Item', 'Value'], [('Orders released', ORDERS), ('Released late', N_LATE)]) + tbl('Delay days by cause (%s)' % SIM, ['Cause', 'Delay days'], [(n, d) for n, d in DELAYS]) + tbl('Planning check: tube supplier (%s)' % SIM, ['Item', 'Value'], [('Pilot needs tube on site by project day', PILOT), ('Supplier lead time, working days', LEADWD), ('Buffer for a late truck, days', FLOAT_DAYS)]),
    nums_intro='<p>One decimal unless shown.</p>',
    nums=[num('n_late', 'Share of orders released late', round(LATE_PCT, 1), 0.06, '18 over 30.', '%'), num('n_avg', 'Average delay per late order', round(AVG_DELAY, 2), 0.01, 'Total delay days over late orders.', 'days'), num('n_top', 'Share of delay days from the top two causes', round(TOPDEL, 1), 0.06, '(21 + 15) over the total.', '%'),
          num('n_latest', 'Latest day to place the order, no buffer', LATEST, 0, 'Pilot day less lead time.', 'day'), num('n_latestb', 'Latest day to place the order with the 3-day buffer', LATEST_W_BUFFER, 0, 'Subtract the buffer too.', 'day')],
    checked='late %d/%d = %.2f%%; delay days %d, avg %.3f; top two %.2f%%; latest day %d, with buffer %d.' % (N_LATE, ORDERS, LATE_PCT, DELAY_DAYS, AVG_DELAY, TOPDEL, LATEST, LATEST_W_BUFFER),
    decide=('wrong', 'On a SIPOC for order release, which item is in the wrong column?', [('a', 'A. \u201cCredit decision\u201d listed as an input.'), ('b', 'B. \u201cSales desk\u201d listed as a supplier.'), ('c', 'C. \u201cCheck credit\u201d listed under Suppliers.')], 'c', {'a': 'A decision from the credit team is an input.', 'b': 'The sales desk supplies the order. It is a supplier.', 'c': 'Right: \u201cCheck credit\u201d is a step, and belongs in the process column.'}),
    write_grid=['Suppliers', 'Inputs', 'Process', 'Outputs', 'Customers'], write_rows=4,
    write=('Fill in the table for a process in your own area: at least two entries in each column, and write where it starts and where it ends.', p('\u201cStarts: when the order is received. Ends: when the work order is released to the mill. Suppliers: sales desk, credit team, steel supplier. Inputs: signed order and drawing, credit decision, coil allocation. Process: receive order, check credit, check drawing, allocate material, release to mill. Outputs: released work order, material reservation. Customers: cutting, welding, dispatch.\u201d'), rub3(('r1', 'Boundary stated', ('Missing', 'One end', 'Both ends as events')), ('r2', 'Columns hold the right things', ('Mixed', 'Mostly', 'Each item in the right column')), ('r3', 'Four to seven process steps', ('No', 'Close', 'Yes, all high level')))),
    check=[('A SIPOC is read first from:', [('a', 'The customers and outputs.'), ('b', 'The suppliers.'), ('c', 'The cost.')], 'a', {'a': 'Right: they define value.', 'b': 'You fill suppliers in when checking inputs.', 'c': 'A SIPOC has no cost column.'}),
        ('How many process steps does a SIPOC usually hold?', [('a', 'Four to seven.'), ('b', 'Fifteen to twenty.'), ('c', 'One.')], 'a', {'a': 'Right: high-level steps.', 'b': 'That is a flowchart.', 'c': 'Too little to fence a process.'}),
        ('Pilot on day 20, supplier lead time 14 working days. The latest order day is:', [('a', 'Day 6'), ('b', 'Day 20'), ('c', 'Day 34')], 'a', {'a': 'Right: 20 less 14.', 'b': 'That is the pilot day.', 'c': 'You added.'}),
        ('A missing input on a SIPOC usually causes:', [('a', 'Waiting and delay in the step that needs it.'), ('b', 'A faster process.'), ('c', 'Nothing.')], 'a', {'a': 'Right.', 'b': 'Missing items slow work.', 'c': 'They stop work.'}),
        ('Who should check a SIPOC?', [('a', 'The people who do the work.'), ('b', 'Only the project sponsor.'), ('c', 'No one.')], 'a', {'a': 'Right: they know where it differs.', 'b': 'The sponsor does not do the work.', 'c': 'Unchecked it is a guess.'})],
    assign='Draw a SIPOC for one process in your area, with both boundaries. Walk it with two people who do the work and correct it. Then list the three inputs most often late.',
    review='Which supplier to your process, inside or outside, do you talk to least?',
    terms=[('SIPOC', 'Suppliers, inputs, process, outputs, customers, on one page.'), ('Supply chain', 'The network that moves material from source to customer.'), ('Lead time', 'Time from order to delivery.'), ('Float', 'Spare time before a task delays the plan.')])
