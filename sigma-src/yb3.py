"""Black Belt course, batch 3: Part IV (Define). Original wording, invented data (Prairie Works)."""
import statistics as st
from yc_base import *

LESSONS = []
def add(**k): LESSONS.append(k)

# ================================================================ IV.A voice of the customer
REQ = [('Arrives complete', 5), ('Arrives on the promised day', 4), ('Easy to track', 2), ('Clear invoice', 3)]
TECH = ['Line fill accuracy', 'Dock-to-door time', 'Tracking updates sent', 'Invoice accuracy']
REL = [[9, 1, 0, 0], [3, 9, 1, 0], [0, 1, 9, 0], [1, 0, 0, 9]]
_w = [sum(REQ[i][1] * REL[i][j] for i in range(4)) for j in range(4)]
_wt = sum(_w); _wp = [round(100 * x / _wt, 1) for x in _w]
TH = [('Late delivery', 14, 9, 22), ('Missing items', 8, 12, 10), ('Invoice errors', 3, 15, 7)]
SW = (3, 2, 1)
_ts = [sum(a * b for a, b in zip(SW, t[1:])) for t in TH]
assert _w == [60, 43, 22, 27] and _wt == 152 and _wp[0] == 39.5 and _ts == [82, 58, 46], (_w, _ts)
add(key=('IV', 'A'), slug='voice-of-the-customer', title='Voice of the customer: from comments to technical requirements', level='Apply', minutes=55,
    summary='Weight customer comments by source, build a QFD matrix, and translate needs into measurable CTQs.',
    hook='The customer said \u201cdependable\u201d. What do you measure?',
    scenario='Prairie Works has complaints from calls, emails and a survey. The Black Belt must decide which themes matter most and which technical measures the project should move.',
    objective='Identify and segment customers, validate and weight voice-of-the-customer data, build a CTQ flow-down and a QFD matrix, and place requirements on the Kano model. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('Customer data is only useful if it changes what the organization does. It fails when it is collected without a plan, when everything is treated as equally important, and when requirements stay in the customer\u2019s words instead of becoming something the process can measure.')
        + ul('<b>Customer identification:</b> list external customers, internal customers and end users, then segment them by what they need (for example by industry, order size or channel).', '<b>Collection methods:</b> surveys, interviews, focus groups, observation, complaints, warranty and claim data, transaction data and defection data. Each has a bias, so use more than one.', '<b>Validity and reliability:</b> a method is valid if it measures what you intend, and reliable if it gives similar results when repeated. Check for leading questions, a poor sample, and non-response.', '<b>Listening posts:</b> places where customer information arrives. Rate the data by criticality, so that a phone call outranks a ticked survey box.', '<b>CTX and CTQ:</b> a critical-to-X requirement is something the customer needs, where X can be quality, cost, delivery or safety. A CTQ tree breaks a vague need into drivers and then into measures with specifications.', '<b>Kano model:</b> must-be needs (expected, noticed when missing), one-dimensional needs (more is better), and attractive features (unexpected delight).')
        + h('QFD and the house of quality') + p('A QFD matrix links the customer requirements (with importance ratings) to the technical requirements that respond to them. The relationship matrix uses arbitrary weights, commonly 9 for strong, 3 for moderate and 1 for weak. Multiply each requirement\u2019s importance by the relationship value and add down the column to get a technical weight. The weights point to where to put effort. They are a ranking aid, not a measurement.'),
    example_title='A second setting: a clinic',
    example=p('Patients say they want \u201cshort waits\u201d and \u201cclear answers\u201d. The CTQ tree turns \u201cshort waits\u201d into time from arrival to nurse and nurse to provider, each with a target. \u201cClear answers\u201d becomes the share of visits where the patient can state their next step at checkout, measured by a two-question exit check.')
        + h('The realistic mistake') + p('The clinic measures patient satisfaction with a single score.')
        + h('The correction') + p('A single score cannot be improved without knowing which driver moved it.'),
    data=tbl('Customer requirements and importance (1 to 5) (%s)' % SIM, ['Requirement', 'Importance'], REQ)
        + tbl('Relationship matrix (9 strong, 3 moderate, 1 weak, 0 none)', ['Requirement'] + TECH, [(r[0], *REL[i]) for i, r in enumerate(REQ)])
        + tbl('Complaint themes by source (%s)' % SIM, ['Theme', 'Phone calls', 'Emails', 'Survey comments'], TH) + p('Criticality weights: phone call 3, email 2, survey comment 1.'),
    nums_intro='<p>Whole numbers except the percentage, which is to one decimal.</p>',
    nums=[num('n_w1', 'Technical weight, Line fill accuracy', _w[0], 0, 'Importance \u00d7 relationship, added down the column.'), num('n_w2', 'Technical weight, Dock-to-door time', _w[1], 0, ''), num('n_w3', 'Technical weight, Tracking updates sent', _w[2], 0, ''), num('n_w4', 'Technical weight, Invoice accuracy', _w[3], 0, ''), num('n_p1', 'Line fill accuracy as a share of total weight, %', _wp[0], 0.06, '', '%'), num('n_t1', 'Criticality score, Late delivery', _ts[0], 0, 'Calls \u00d7 3 + emails \u00d7 2 + survey \u00d7 1.'), num('n_t2', 'Criticality score, Missing items', _ts[1], 0, ''), num('n_t3', 'Criticality score, Invoice errors', _ts[2], 0, '')],
    checked='weights %s (total %d; shares %s); theme scores %s.' % (_w, _wt, _wp, _ts),
    decide=('dd', 'Survey comments show many more mentions of invoice errors than calls do. Late delivery has the highest weighted score. What should the Black Belt do?', [('a', 'A. Rank by raw count of mentions only.'), ('b', 'B. Use the weighted ranking, note that invoice errors appear mostly in a low-effort channel, and confirm with a short follow-up on both.'), ('c', 'C. Drop invoice errors because they scored lowest.')], 'b',
            {'a': 'A raw count ignores how strongly each customer expressed the need.', 'b': 'Right: the weights are a judgement, so test them.', 'c': 'The weighting is an aid, not a reason to discard a theme.'}),
    write=('Four or five sentences. Which technical requirement gets the most effort, and what is one thing the matrix cannot tell you?',
           p('\u201cLine fill accuracy carries 60 of 152 points, about 39.5%, so the project should start there, and dock-to-door time is next at 43. The weights come from importance ratings and 9/3/1 values that are our own choices, so they rank the effort and do not measure customer benefit. They also say nothing about how hard each requirement is to move or how much it costs. I would test the top two against a short customer follow-up before committing.\u201d'),
           rub3(('r1', 'Uses the weights correctly', ('No', 'Partly', 'Yes with numbers')), ('r2', 'Names a limit of the matrix', ('No', 'Vague', 'Specific')), ('r3', 'Proposes a check', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='CTQ flow-down.', cols=['Customer need (their words)', 'Driver', 'Measure (CTQ)', 'Specification or target', 'How we will measure'], rows=4, req=3),
    check=[('A CTQ differs from a raw customer need because it:', [('a', 'Is measurable with a specification.'), ('b', 'Is always about quality.'), ('c', 'Comes from a competitor.')], 'a', {'a': 'Right.', 'b': 'X can be cost, delivery or safety.', 'c': 'No.'}),
           ('Which Kano category gets worse the less you deliver, and better the more?', [('a', 'One-dimensional'), ('b', 'Must-be'), ('c', 'Attractive')], 'a', {'a': 'Right.', 'b': 'Must-be needs are noticed only when missing.', 'c': 'Attractive features delight when present.'}),
           ('A survey is reliable when:', [('a', 'It gives similar results when repeated.'), ('b', 'It measures what you intend.'), ('c', 'It is long.')], 'a', {'a': 'Right.', 'b': 'That is validity.', 'c': 'No.'}),
           ('The 9/3/1 values in a QFD matrix are:', [('a', 'Chosen by the team, so they rank effort.'), ('b', 'Measured from data.'), ('c', 'Fixed by a standard.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Defection data comes from:', [('a', 'Customers who left.'), ('b', 'New customers.'), ('c', 'Suppliers.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Build a one-page CTQ flow-down for one customer complaint in your area. Test it with one customer.',
    review='Which requirement did you find hardest to turn into a measure?',
    terms=[('CTQ', 'Critical to quality: a measurable requirement with a specification.'), ('QFD', 'A matrix linking customer requirements to technical requirements.'), ('Kano model', 'Must-be, one-dimensional and attractive needs.'), ('Listening post', 'A place where customer information arrives.')])

# ================================================================ IV.B business case and charter
VOL, REJ, CPR = 12000, 1008, 14
_rate = 100 * REJ / VOL; _ann = REJ * CPR * 12; _goal = REJ // 2; _sav = (REJ - _goal) * CPR * 12
_cost = 38000; _pay = _cost / (_sav / 12); _red = 100 * (REJ - _goal) / REJ; _nr = _sav - _cost
assert _rate == 8.4 and _ann == 169344 and _sav == 84672 and round(_pay, 2) == 5.39 and _nr == 46672, (_rate, _ann, _sav, _pay)
add(key=('IV', 'B'), slug='business-case-and-charter', title='Business case, problem statement and charter', level='Apply', minutes=50,
    summary='Write a problem statement, size the business case, and review a charter for scope, goals and measures.',
    hook='\u201cReduce defects\u201d is not a problem statement',
    scenario='A sponsor asks for a project on rejects at one Prairie Works line. The Black Belt must build the business case and charter so the sponsor can say yes or no.',
    objective='Write a problem statement, develop goals, set scope, build a business case with payback, and review a charter. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('A charter is the agreement between the team and the sponsor. It fails when the problem statement contains the solution or a cause, when goals have no baseline, when scope is a wish list, and when nobody reviews it again after kickoff.')
        + ul('<b>Business case:</b> why the project is worth doing, tied to safety, quality, cost, delivery or people, with a financial estimate.', '<b>Problem statement:</b> what is wrong, where, since when, how big, and what it costs. No cause, no solution, no blame.', '<b>Goals and objectives:</b> specific, measurable, achievable, relevant and time-bound, with a baseline and a stated measurement method.', '<b>Scope:</b> start and end of the process, what is in, what is out, constraints and assumptions. The in/out table prevents scope creep.', '<b>Project team and plan:</b> roles, time commitments, milestones and tollgates.', '<b>Performance measures:</b> cost, schedule, scope and quality of the project itself, which are separate from the process measure it targets.', '<b>Charter review:</b> review at each tollgate and when something material changes. The champion asks whether the project is still aligned with the goals.')
        + p('Simple payback is the investment divided by the monthly saving. It ignores the time value of money, so for larger projects use net present value as well.'),
    example_title='A second setting: a library',
    example=p('A library\u2019s draft problem statement reads \u201cThe checkout system is too slow, so we need new kiosks.\u201d The revised statement reads \u201cSince March, 31% of checkouts take over three minutes at the main desk, against 9% last year, and 220 patrons a month leave the queue.\u201d The first names a solution. The second gives a baseline.')
        + h('The realistic mistake') + p('The draft goal says \u201cimprove checkout\u201d.')
        + h('The correction') + p('A goal needs a measure, a baseline, a target and a date.'),
    data=p('Prairie Works Line 4 (%s): monthly volume %s units; %s rejects a month (baseline); cost of one reject $%d; goal: halve the rejects by month 6; project cost $%s.' % (SIM, format(VOL, ','), format(REJ, ','), CPR, format(_cost, ','))),
    nums_intro='<p>Dollars to the nearest dollar; payback in months to two decimals.</p>',
    nums=[num('n_r', 'Baseline reject rate, %', _rate, 0.06, '', '%'), num('n_a', 'Annual cost of rejects, $', _ann, 0, 'Rejects \u00d7 cost \u00d7 12.'), num('n_g', 'Goal: rejects per month', _goal, 0, ''), num('n_s', 'Annual saving at the goal, $', _sav, 0, ''), num('n_p', 'Simple payback, months', round(_pay, 2), 0.006, 'Project cost / monthly saving.', 'mo'), num('n_n', 'First-year net benefit, $', _nr, 0, 'Saving minus project cost.')],
    checked='reject rate %.1f%%; annual cost $%s; goal %d a month; saving $%s; payback %.2f months; first-year net $%s.' % (_rate, format(_ann, ','), _goal, format(_sav, ','), _pay, format(_nr, ',')),
    decide=('dd', 'Which is a usable problem statement?', [('a', 'A. Rejects are too high because operators do not follow the work instruction.'), ('b', 'B. Since January, Line 4 rejects 8.4% of units (1,008 a month) against a 4% target, costing about $169,000 a year.'), ('c', 'C. We need a new inspection system on Line 4.')], 'b',
            {'a': 'It names a cause before the data does.', 'b': 'Right: what, where, since when, how big, what cost.', 'c': 'It states a solution.'}),
    write=('Four or five sentences. Write the in-scope and out-of-scope statement for this charter.',
           p('\u201cIn scope: the Line 4 process from material receipt at the line to final inspection, all product families, rejects at final inspection. Out of scope: supplier material quality programmes, design changes to the product, and Lines 1 to 3 unless the pilot shows the same cause. Assumption: volume stays near 12,000 a month. Constraint: no capital over $20,000 without a separate request.\u201d'),
           rub3(('r1', 'Clear start and end', ('No', 'Partly', 'Yes')), ('r2', 'Lists what is out', ('No', 'Some', 'Specific')), ('r3', 'States assumptions and constraints', ('No', 'One', 'Both')))),
    form=dict(kind='rows', caption='Charter summary.', rows=[('f_prob', 'Problem statement', 'What, where, since when, how big, cost.'), ('f_bc', 'Business case', 'Link to a business measure and the estimate.'), ('f_goal', 'Goal with baseline and date', ''), ('f_in', 'In scope', ''), ('f_out', 'Out of scope', ''), ('f_team', 'Team and roles', ''), ('f_mile', 'Milestones and tollgates', '')]),
    check=[('A problem statement should not contain:', [('a', 'A cause or solution.'), ('b', 'A baseline.'), ('c', 'A date.')], 'a', {'a': 'Right.', 'b': 'It should include one.', 'c': 'It should include one.'}),
           ('Simple payback is:', [('a', 'Project cost divided by monthly saving.'), ('b', 'Saving divided by cost.'), ('c', 'The net present value.')], 'a', {'a': 'Right.', 'b': 'That is a ratio of benefit to cost.', 'c': 'No.'}),
           ('A scope statement should include:', [('a', 'What is in and what is out.'), ('b', 'Only what is in.'), ('c', 'The solution.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('When should the charter be reviewed?', [('a', 'At tollgates and when something material changes.'), ('b', 'Never.'), ('c', 'Only at closure.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('A goal without a baseline:', [('a', 'Cannot show improvement.'), ('b', 'Is fine.'), ('c', 'Is a problem statement.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Rewrite one project goal from your area with a measure, baseline, target and date.',
    review='What did you have to find out to write the baseline?',
    terms=[('Business case', 'Why the project is worth doing, with an estimate.'), ('Problem statement', 'What is wrong, where, since when, how big, and cost.'), ('Scope', 'What is in and out of the project.'), ('Tollgate', 'A review point at the end of a phase.')])

# ================================================================ IV.C project management tools
ACT = [('A', 'Agree the charter', 3, []), ('B', 'Collect baseline data', 5, ['A']), ('C', 'Map the process', 4, ['A']), ('D', 'Check the measurement system', 3, ['B']), ('E', 'Analyze causes', 6, ['C', 'D']), ('F', 'Run the pilot', 7, ['E']), ('G', 'Train the operators', 4, ['E']), ('H', 'Write the control plan', 3, ['F', 'G'])]
ES, EF = {}, {}
for k, n, d, pr in ACT:
    ES[k] = max([EF[x] for x in pr], default=0); EF[k] = ES[k] + d
_dur = max(EF.values()); LF, LS = {}, {}
for k, n, d, pr in reversed(ACT):
    succ = [a for a in ACT if k in a[3]]
    LF[k] = min([LS[a[0]] for a in succ], default=_dur); LS[k] = LF[k] - d
FL = {k: LS[k] - ES[k] for k, *_ in ACT}; _crit = [k for k, *_ in ACT if FL[k] == 0]
BAC, PV, EV, AC = 40000, 22000, 18000, 21000
_cpi, _spi, _cv, _sv = EV / AC, EV / PV, EV - AC, EV - PV
assert _dur == 27 and _crit == ['A', 'B', 'D', 'E', 'F', 'H'] and FL['G'] == 3 and FL['C'] == 4, (_dur, _crit, FL)
add(key=('IV', 'C'), slug='plan-the-project', title='Project management tools: activity network, critical path and tollgates', level='Apply', minutes=55,
    summary='Find the critical path and float, read a RACI chart and tollgate, and track cost and schedule.',
    hook='Which delay moves the finish date?',
    scenario='The Line 4 project has eight activities. The sponsor asks when it will finish and which tasks cannot slip.',
    objective='Build a work breakdown structure, find the critical path and float in an activity network, assign roles with a RACI chart, run a tollgate review, and track cost and schedule performance. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('Project management tools exist to tell you early that the plan is in trouble. They fail when the plan is built once and never updated, when durations are guesses nobody challenges, and when the critical path is calculated but nobody manages it.')
        + ul('<b>Work breakdown structure (WBS):</b> break the work into deliverables and tasks until each can be estimated and assigned.', '<b>Gantt chart:</b> bars against a calendar. It shows overlap and progress but not dependencies well.', '<b>Activity network and critical path:</b> compute earliest start and finish going forward and latest start and finish going back. Float is latest start minus earliest start. Zero float means critical.', '<b>PERT:</b> uses three estimates (optimistic, most likely, pessimistic) for each activity when durations are uncertain.', '<b>RACI chart:</b> for each task, who is Responsible, Accountable (one only), Consulted and Informed.', '<b>Tollgate review:</b> a go/no-go decision at the end of each phase, with the champion asking about alignment, budget, schedule and barriers.', '<b>Earned value basics:</b> cost variance = earned value \u2212 actual cost; schedule variance = earned value \u2212 planned value; CPI and SPI are the ratios.')
        + p('A project is late when a critical activity slips. A non-critical activity can slip by its float without moving the end date, but it then becomes critical.'),
    example_title='A second setting: a kitchen renovation',
    example=p('Cabinets take 10 days and plumbing takes 4, both after demolition. Countertops follow cabinets, and the final inspection follows both countertops and plumbing. Plumbing has six days of float. A two-day plumbing delay changes nothing; a two-day cabinet delay moves the inspection by two days.')
        + h('The realistic mistake') + p('The owner pays for overtime on plumbing to catch up.')
        + h('The correction') + p('Spend effort on the critical path, not the activity that is behind.'),
    data=tbl('Activities (%s)' % SIM, ['Id', 'Activity', 'Days', 'After'], [(k, n, d, ', '.join(pr) or '-') for k, n, d, pr in ACT])
        + p('Cost status at the end of week 3 (%s): budget at completion $%s; planned value $%s; earned value $%s; actual cost $%s.' % (SIM, format(BAC, ','), format(PV, ','), format(EV, ','), format(AC, ','))),
    nums_intro='<p>Days are whole numbers. Indexes to two decimals.</p>',
    nums=[num('n_d', 'Project duration, days', _dur, 0, 'Longest path.'), num('n_e', 'Earliest finish of activity E, day', EF['E'], 0, ''), num('n_fg', 'Float of G (Train the operators), days', FL['G'], 0, 'Latest start minus earliest start.'), num('n_fc', 'Float of C (Map the process), days', FL['C'], 0, ''), num('n_nc', 'Number of critical activities', len(_crit), 0, ''), num('n_cpi', 'Cost performance index (EV / AC)', round(_cpi, 2), 0.006, ''), num('n_spi', 'Schedule performance index (EV / PV)', round(_spi, 2), 0.006, ''), num('n_cv', 'Cost variance, $', _cv, 0, 'EV \u2212 AC.')],
    checked='duration %d; critical path %s; float G %d, C %d; CPI %.2f, SPI %.2f; CV %d; SV %d. ES %s EF %s.' % (_dur, _crit, FL['G'], FL['C'], _cpi, _spi, _cv, _sv, ES, EF),
    decide=('dd', 'Training (G) falls two days behind. What happens to the end date?', [('a', 'A. The project finishes two days late.'), ('b', 'B. Nothing, because G has three days of float, but its float is now one day.'), ('c', 'C. The project finishes one day late.')], 'b',
            {'a': 'Only critical activities move the end date.', 'b': 'Right.', 'c': 'The float absorbs it.'}),
    write=('Four or five sentences. Report the status to the sponsor in plain terms.',
           p('\u201cThe project is planned for 27 days and the critical path runs through the baseline data, the measurement check, the analysis, the pilot and the control plan. At the end of week 3 we have earned $18,000 of value for $21,000 spent (CPI 0.86) and are behind plan on value delivered (SPI 0.82). I am asking for approval to cut scope on the pilot report, because the pilot is on the critical path and spending is already above the plan. Training has three days of float and is not a concern yet.\u201d'),
           rub3(('r1', 'States the critical path correctly', ('No', 'Partly', 'Yes')), ('r2', 'Reports cost and schedule performance', ('No', 'One', 'Both')), ('r3', 'Makes a specific ask', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='RACI chart (one A per task).', cols=['Task', 'Black Belt', 'Sponsor', 'Process owner', 'Team member'], rows=6, req=4),
    check=[('Zero float means the activity is:', [('a', 'On the critical path.'), ('b', 'Finished.'), ('c', 'Optional.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('In a RACI chart, each task has:', [('a', 'Exactly one Accountable person.'), ('b', 'Several Accountable people.'), ('c', 'No Accountable person.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('A CPI below 1.0 means:', [('a', 'Cost more than the work earned.'), ('b', 'Ahead of schedule.'), ('c', 'Under budget.')], 'a', {'a': 'Right.', 'b': 'That is SPI.', 'c': 'No.'}),
           ('A tollgate review ends in:', [('a', 'A go or no-go decision.'), ('b', 'A report only.'), ('c', 'A new charter.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('PERT uses:', [('a', 'Three duration estimates.'), ('b', 'Only one.'), ('c', 'No estimates.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Draw the activity network for your next project. Mark the critical path.',
    review='Which activity surprised you by being critical?',
    terms=[('Critical path', 'The longest path through the network.'), ('Float', 'Time an activity can slip without moving the end date.'), ('RACI', 'Responsible, Accountable, Consulted, Informed.'), ('CPI', 'Earned value divided by actual cost.')])

# ================================================================ IV.D analytical tools
FAC = ['Unclear specifications (S)', 'Late supplier data (L)', 'Rework (R)', 'Overtime (O)', 'Missed ship dates (M)']
ARR = [('S', 'R'), ('S', 'L'), ('S', 'M'), ('L', 'R'), ('L', 'M'), ('R', 'O'), ('R', 'M'), ('O', 'M')]
_out = {k: sum(1 for a, b in ARR if a == k) for k in 'SLROM'}; _in = {k: sum(1 for a, b in ARR if b == k) for k in 'SLROM'}
OPT = [('Spec checklist at order entry', 5, 4, 4), ('Supplier data portal', 4, 2, 2), ('Rework cell redesign', 4, 2, 3), ('Overtime approval rule', 2, 5, 5)]
CW = (0.5, 0.3, 0.2)
_os = [round(sum(w * v for w, v in zip(CW, o[1:])), 2) for o in OPT]
assert _out == dict(S=3, L=2, R=2, O=1, M=0) and _in == dict(S=0, L=1, R=2, O=1, M=4) and _os == [4.5, 3.0, 3.2, 3.5], (_out, _in, _os)
add(key=('IV', 'D'), slug='management-and-planning-tools', title='Analytical tools: affinity, tree, matrix, prioritization and digraph', level='Apply', minutes=50,
    summary='Use an interrelationship digraph to find the driver of a problem and a prioritization matrix to rank the fixes.',
    hook='Five things are wrong. Which one causes the others?',
    scenario='A brainstorm produced five linked problems and four candidate fixes. The team cannot agree where to start.',
    objective='Choose among the seven management and planning tools, read an interrelationship digraph for drivers and outcomes, and rank options with a weighted prioritization matrix. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('The seven management and planning tools help a team organize ideas that do not come as numbers. They fail when they replace data, when the diagram is built by one person, and when the output is filed instead of used.')
        + tbl('The seven tools', ['Tool', 'What it does', 'Use when'], [('Affinity diagram', 'Groups many ideas by natural similarity', 'After a brainstorm, to see themes'), ('Tree diagram', 'Breaks a goal into levels of detail', 'Turning a broad goal into tasks'), ('Matrix diagram', 'Shows relationships between two to four sets of items', 'Linking needs, owners or measures'), ('Prioritization matrix', 'Scores options against weighted criteria', 'Choosing among options'), ('Activity network diagram', 'Shows sequence and dependency of tasks', 'Scheduling and critical path'), ('PDPC', 'Plans for what could go wrong and the contingencies', 'A new or risky plan'), ('Interrelationship digraph', 'Maps cause-effect arrows between issues', 'Finding root drivers in a tangle')])
        + ul('<b>Reading a digraph:</b> count arrows out and in for each item. Many arrows out and few in marks a driver (a root cause). Many in and few out marks an outcome.', '<b>Prioritization matrix:</b> agree the criteria and weights first, score each option, multiply and add. The weights decide the answer, so test whether the ranking changes when they change.')
        + p('Use these tools to structure a discussion, then verify with data. A digraph is an opinion map; a driver is a hypothesis.'),
    example_title='A second setting: a school',
    example=p('A school team maps late homework, missed class, unclear instructions, and low sleep. The digraph shows unclear instructions with three arrows out and none in. The team tests it by clarifying instructions in one class for three weeks and comparing late homework with a control class.')
        + h('The realistic mistake') + p('The team removes homework to fix lateness.')
        + h('The correction') + p('That treats an outcome, not the driver.'),
    data=tbl('Interrelationship arrows (%s)' % SIM, ['From', 'To'], ARR) + p('Items: ' + '; '.join(FAC) + '.')
        + tbl('Fix options scored 1 to 5 (5 best) (%s)' % SIM, ['Option', 'Impact', 'Low cost', 'Speed'], OPT) + p('Weights: impact 0.5, low cost 0.3, speed 0.2.'),
    nums_intro='<p>Whole numbers for arrow counts; scores to two decimals.</p>',
    nums=[num('n_os', 'Arrows out of S (Unclear specifications)', _out['S'], 0, ''), num('n_is', 'Arrows into S', _in['S'], 0, ''), num('n_im', 'Arrows into M (Missed ship dates)', _in['M'], 0, ''), num('n_or', 'Arrows out of R (Rework)', _out['R'], 0, ''), num('n_p1', 'Weighted score, Spec checklist', _os[0], 0.006, ''), num('n_p2', 'Weighted score, Supplier data portal', _os[1], 0.006, ''), num('n_p3', 'Weighted score, Rework cell redesign', _os[2], 0.006, ''), num('n_p4', 'Weighted score, Overtime approval rule', _os[3], 0.006, '')],
    checked='out %s; in %s; option scores %s.' % (_out, _in, _os),
    decide=('dd', 'The digraph shows Unclear specifications as a driver and Missed ship dates as an outcome. What is a sensible next step?', [('a', 'A. Fix missed ship dates directly with overtime.'), ('b', 'B. Treat unclear specifications as the hypothesis, collect data on how often specs are incomplete, and check it before investing.'), ('c', 'C. Accept the digraph as proven.')], 'b',
            {'a': 'That treats an outcome.', 'b': 'Right: the digraph is an opinion map, so test it with data.', 'c': 'A digraph is a hypothesis.'}),
    write=('Four or five sentences. Recommend which fix to start with, and say what would change your mind.',
           p('\u201cThe spec checklist scores highest at 4.5 and it targets the item that has three arrows out and none in, so I recommend starting there. The weights favour impact; if cost mattered more than impact the overtime rule would move up, so I will check with the sponsor that the weights are right. I would also measure how often orders arrive with an incomplete specification before spending effort, because the digraph is based on the team\u2019s opinion.\u201d'),
           rub3(('r1', 'Recommends by the scores', ('No', 'Partly', 'Yes')), ('r2', 'Checks the weights', ('No', 'Mentioned', 'Specific')), ('r3', 'Proposes a data check', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Prioritization matrix.', cols=['Option', 'Criterion 1 score', 'Criterion 2 score', 'Criterion 3 score', 'Weighted total'], rows=5, req=4),
    check=[('An item with many arrows out and few in is probably:', [('a', 'A driver.'), ('b', 'An outcome.'), ('c', 'A distraction.')], 'a', {'a': 'Right.', 'b': 'That has many in.', 'c': 'No.'}),
           ('An affinity diagram groups ideas by:', [('a', 'Natural similarity.'), ('b', 'Cost.'), ('c', 'Date.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('PDPC is used to:', [('a', 'Plan for what could go wrong.'), ('b', 'Rank options.'), ('c', 'Group ideas.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('In a prioritization matrix, the result depends on:', [('a', 'The criteria and weights.'), ('b', 'Only the scores.'), ('c', 'Neither.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('A tree diagram:', [('a', 'Breaks a goal into detail.'), ('b', 'Shows relationships between two lists.'), ('c', 'Scores options.')], 'a', {'a': 'Right.', 'b': 'That is a matrix.', 'c': 'No.'})],
    assign='Run a digraph with your team on a tangled problem. Pick the driver and test it with data.',
    review='Did the team agree on the driver?',
    terms=[('Affinity diagram', 'Groups ideas by similarity.'), ('Interrelationship digraph', 'Cause-effect arrows between issues.'), ('Prioritization matrix', 'Scores options against weighted criteria.'), ('PDPC', 'Process decision program chart: plans for what could go wrong.')])
