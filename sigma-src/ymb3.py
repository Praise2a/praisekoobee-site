"""Master Black Belt deep lessons, batch M3 (Domain II, A to D). Original wording; invented Prairie Works data; every number is computed here."""
from ymbc import *
LESSONS = []

# ================= II.A systems thinking, culture and maturity
DIMS = ['Leadership commitment', 'Data-based decisions', 'Time for improvement', 'Recognition', 'Cross-functional cooperation']
LEAD = [4.5, 4.2, 3.8, 4.0, 4.1]; MID = [3.6, 3.4, 2.5, 2.9, 3.1]; FRONT = [3.0, 2.6, 2.1, 2.4, 2.8]
GAP = [round(a - c, 1) for a, c in zip(LEAD, FRONT)]; WORST = DIMS[GAP.index(max(GAP))]
ML_, MM_, MF_ = [round(sum(x) / 5, 2) for x in (LEAD, MID, FRONT)]
TH = 40; LT0, LT1 = 6.4, 8.3; WIP0, WIP1 = LT0 * TH, LT1 * TH; XW = WIP1 - WIP0; UNIT = 950; CARRY = 0.20; CC = XW * UNIT * CARRY; SETUP = 4 * 600 * 12; NETY = SETUP - CC
assert GAP == [1.5, 1.6, 1.7, 1.6, 1.3] and WORST == 'Time for improvement' and (ML_, MM_, MF_) == (4.12, 3.1, 2.58) and round(XW) == 76 and round(CC) == 14440 and SETUP == 28800 and round(NETY) == 14360
F_CU = bars_svg('Average culture score by group, 1 to 5', ['Executives', 'Middle managers', 'Front line'], [ML_, MM_, MF_], 'Average scores: executives 4.12, middle managers 3.10 and front line 2.58.', 'Score')
LA = (h('A case from the plant: two ways of seeing the same organization') + p('Prairie Works surveyed three groups on five statements about improvement (1 disagree, 5 agree; %s). The gap between the top and the front line says more than the average.' % SIM)
    + tbl('Scores by group', ['Statement'] + ['Executives', 'Middle managers', 'Front line', 'Gap'], [(d, a, m, f, g) for d, a, m, f, g in zip(DIMS, LEAD, MID, FRONT, GAP)]) + F_CU
    + p('Every dimension has a gap of more than 1.2 points. The largest, <b>%.1f</b>, is <b>%s</b>: executives believe time is made, the front line says it is not. A launch plan that assumes time exists will fail on the floor while looking fine in the boardroom. Group averages are <b>%.2f</b>, <b>%.2f</b> and <b>%.2f</b>.' % (max(GAP), WORST.lower(), ML_, MM_, MF_))
    + h('Systems thinking: a local win that costs the system')
    + p('Coating doubled its batch size to cut changeovers. It saves 4 setups a month at $600, or <b>%s</b> a year. Downstream, lead time rose from %.1f to %.1f days at a throughput of %d rolls a day. Work in process is lead time times throughput (Little\u2019s law): %.0f rolls before, %.0f after, <b>%.0f more</b>. At %s a roll and a 20 percent carrying cost the extra stock costs <b>%s</b> a year. The net gain is %s, and that ignores the slower response to customers. The local measure improved; the system measure did not improve as much as it appeared.' % (money(SETUP), LT0, LT1, TH, WIP0, WIP1, XW, money(UNIT), money(CC), money(NETY)))
    + tbl('Questions that test a change for system effects', ['Question', 'What it finds'], [('What happens to the step before and after?', 'Queues and starvation'), ('Which measure gets worse?', 'The trade-off hidden by the local metric'), ('Who gets the work this one removes?', 'Moved, not removed, effort'), ('What reinforces, what balances?', 'Loops that will amplify or damp the change'), ('Does the system measure improve?', 'The only test that counts')])
    + p('Maturity matters too: an organization that has run improvement for years needs different support from one that is starting. Use the survey gaps to choose where to begin, not only whether to begin.')
    + PRAC('Add \u201cwhat happens downstream\u201d to every ' + GFW + ' gate checklist for a local improvement.'))
GA = guided(('Step 1. Survey each level with the same questions.|', ['Anonymous, with enough responses per group to be reliable.']), ('Step 2. Find the largest gap between levels.|', ['Subtract front line from executives for each dimension.']), ('Step 3. Interview to see why.|', ['A gap is a prompt for a conversation, not a verdict.']), ('Step 4. Trace a local change through the flow.|', ['Use Little\u2019s law: WIP equals lead time times throughput.']), ('Step 5. Write the system test into the plan.|', ['A metric that must not worsen.']))
IA = indep('Scores for time for improvement are executives 4.0, front line 2.0. Throughput is 30 units a day and lead time rises from 5 to 7 days after a local change. How many units of work in process are added?', '<p>The gap is <b>2.0</b>. WIP rises from 5 &times; 30 = 150 to 7 &times; 30 = 210, so <b>60</b> more units are tied up. The stock is the cost the local metric did not show.</p>')
LESSONS.append(ML(('II', 'A'), 'systems-thinking-culture-and-maturity', 'Read the culture gap and test a change for system effects', 'Analyze', 55,
    'Compare survey scores across levels, find the biggest gap, and use Little\u2019s law to cost a local improvement that pushed work downstream.',
    'The executives said yes, the floor said no time',
    'Leaders believe the programme is ready to scale. You are asked to test that belief against the front line and against a recent change that looked successful.',
    'Compute group means and gaps, and cost a local win with Little\u2019s law.', LA,
    'A second setting: a hospital laboratory',
    p('A lab speeds up its first step by adding a robot and finds the second step is now a queue. Reports are late and clinicians complain.') + h('The realistic mistake') + p('Reporting the robot as a success on its own measure.') + h('The correction') + p('Measure the whole path from sample to report, and treat a queue downstream as the cost of the local gain.'),
    tbl('Survey scores (%s)' % SIM, ['Statement', 'Executives', 'Middle', 'Front line'], [(d, a, m, f) for d, a, m, f in zip(DIMS, LEAD, MID, FRONT)]) + p('Throughput %d rolls a day; lead time %.1f days before, %.1f after; %s a roll; carrying cost 20%%.' % (TH, LT0, LT1, money(UNIT))),
    [num('n_g', 'Largest gap, executives minus front line', max(GAP), 0.006, 'One decimal.'), num('n_me', 'Executive average', ML_, 0.006, 'Two decimals.'), num('n_mf', 'Front-line average', MF_, 0.006, 'Two decimals.'), num('n_x', 'Extra rolls of work in process', round(XW), 0.6, 'Difference of lead time times throughput.'), num('n_c', 'Annual carrying cost of the extra stock (dollars)', round(CC), 1, 'Rolls times 950 times 0.20.'), num('n_n', 'Net annual gain from the larger batch (dollars)', round(NETY), 1, 'Setup saving minus carrying cost.')],
    'gaps %s; means %s; WIP %.0f; carry %.0f; net %.0f.' % (GAP, (ML_, MM_, MF_), XW, CC, NETY),
    dd('Executives rate \u201ctime for improvement\u201d 3.8 and the front line 2.1. What do you do?', ['Average them and report 2.95.', 'Take the gap to the executive team, interview front-line staff about why, and agree protected time before scaling.', 'Dismiss the front-line score as negative.'], 1, ['Averaging hides the disagreement that matters.', 'Right.', 'Dismissal repeats the problem.']),
    ('Write four or five sentences for the executive team: what the survey shows, what it means for scaling, and one action.', '<p>\u201cExecutives and the front line disagree most on time for improvement, 3.8 against 2.1, a gap of 1.7. The front line average is 2.58 against 4.12 at the top. Scaling now would add projects to crews who say they have no time. I propose to agree protected hours per belt in writing before the next wave and to repeat the survey in six months.\u201d</p>',
     RUB(('r1', 'Uses the gap with numbers', ('No', 'Partly', 'Yes')), ('r2', 'Links the gap to the decision', ('No', 'Vague', 'Specific')), ('r3', 'Proposes an action with a check', ('No', 'Partly', 'Yes')))),
    dict(kind='table', caption='Culture gap.', cols=['Statement', 'Executives', 'Front line', 'Gap', 'Action'], rows=5, req=4),
    [mcq('Little\u2019s law says work in process equals:', ['Lead time times throughput', 'Cost times quantity', 'Cycle time over takt'], 0, ['Right.', 'No.', 'No.']),
     mcq('A large gap between levels on a survey item means:', ['The item is bad', 'Groups see the organization differently', 'The survey failed'], 1, ['Not necessarily.', 'Right.', 'No.']),
     mcq('A systems test for a local improvement is:', ['The local metric rises', 'The system measure improves', 'Cost per step falls'], 1, ['Not enough.', 'Right.', 'Not enough.'])],
    'Run the five-statement survey in your area. Report the largest gap and one local change that moved work downstream.',
    'What did the front line tell you that the data had not?',
    [('Systems thinking', 'Looking at how parts of a system affect each other.'), ('Maturity', 'How developed an organization\u2019s improvement capability is.'), ('Emergent property', 'A behaviour of the whole that no part shows alone.'), ('Local optimization', 'Improving one step at the cost of the whole.')],
    GA, IA, DL('deploy', 'survey gaps and the Little\u2019s law cost of a local change.')))

# ================= II.B executive and team leadership roles: the load on each role
ROLES = [('Champion', 4, 3.0, 'monthly review of 4 projects at 3 hours'), ('Master Black Belt', None, None, 'coaching, reviews and training')]
MBB_L = 7 * 8 + 18 * 2 + 12 + 20; MBB_AV = 160 * 0.9; MBB_SH = 100.0 * MBB_L / 160; CH = 4 * 3.0
GROW = MBB_L * 1.25
assert MBB_L == 124 and round(MBB_SH, 1) == 77.5 and CH == 12.0 and round(GROW) == 155 and GROW > MBB_AV
LOAD = [('Coach 7 Black Belts at 8 hours each', 7 * 8), ('Coach 18 Green Belts at 2 hours each', 18 * 2), ('Monthly portfolio review', 12), ('Training preparation and delivery', 20)]
assert sum(h_ for _, h_ in LOAD) == 124
F_LD = bars_svg('Master Black Belt hours a month by task', [t for t, _ in LOAD], [h_ for _, h_ in LOAD], 'Hours a month: coaching Black Belts 56, coaching Green Belts 36, portfolio review 12 and training 20.', 'Hours')
LB2 = (h('A case from the deployment: who carries the load?') + p('The plan from the infrastructure lesson needs 7 Black Belts and 18 Green Belts (%s). Executives set direction, champions remove barriers, and the Master Black Belt coaches. The question is whether one Master Black Belt can do it.' % SIM)
    + tbl('Monthly hours for one Master Black Belt', ['Task', 'Hours'], LOAD + [('Total', MBB_L)]) + F_LD
    + p('The load is <b>%d hours</b> against %d paid hours a month, <b>%.1f percent</b> of one person, before travel, emergencies or any own project. If the programme grows 25 percent the load is <b>%.0f hours</b>, above the %.0f hours that is realistic at 90 percent of time. The decision is not whether the Master Black Belt is good enough: it is whether the role is staffed for the plan.' % (MBB_L, 160, MBB_SH, GROW, MBB_AV))
    + tbl('Who does what', ['Role', 'Accountable for', 'Typical time'], [('Executive sponsor', 'Setting direction, resources, visible support, reviewing results', '2 to 4 hours a month'), ('Champion', 'Removing barriers, approving scope, reviewing a project set (here 4 at 3 hours = %d hours)' % CH, '10 to 15 hours a month'), ('Master Black Belt', 'Coaching belts, technical review, training, programme design', 'Most of a full-time job at this scale'), ('Black Belt', 'Leading complex projects, coaching Green Belts', 'Most of the time while on a project'), ('Process owner', 'Taking the control plan and holding the gain', 'Part of the normal job')])
    + p('Leadership roles fail in a common way: they are named and not resourced. Make time, reviews and decisions explicit, and add the ratio of coaches to belts to the plan.')
    + PRAC('Write the role hours into the programme budget the same way you plan belts. A role with no hours is a title.'))
GB2 = guided(('Step 1. List the recurring tasks for the role.|', ['Coaching, reviews, training, programme work.']), ('Step 2. Estimate hours per task from the plan.|', ['Number of belts times hours each.']), ('Step 3. Total and compare with capacity.|', ['Use 90 percent of paid time as the ceiling.']), ('Step 4. Test growth.|', ['What if the programme is 25 percent bigger?']), ('Step 5. Decide: staff, narrow or phase.|', ['Say who does the work you remove.']))
IB2 = indep('A champion reviews 6 projects a month at 2.5 hours each and attends a 6-hour portfolio review. A full month is 160 hours and the champion has a 10 percent allowance for the role. Is the load within the allowance?', '<p>Load = 6 &times; 2.5 + 6 = <b>21 hours</b>. Allowance = 0.10 &times; 160 = <b>16 hours</b>. The load is 5 hours over; either cut reviews to 1.5 hours each (6 &times; 1.5 + 6 = 15, inside the allowance) or lift the allowance to 15 percent (24 hours).</p>')
LESSONS.append(ML(('II', 'B'), 'size-leadership-roles', 'Size the leadership roles a deployment needs', 'Analyze', 50,
    'Add up the monthly hours of coaching, reviews and training that a plan puts on a Master Black Belt, and test it against capacity and growth.',
    'One coach for twenty-five belts',
    'The plan is approved and a single Master Black Belt has been named. You are asked whether that is enough and what to propose.',
    'Total the load by task, compare with capacity, and test a 25 percent growth.', LB2,
    'A second setting: a university',
    p('A university names six faculty champions for 30 projects. Each is also teaching three courses and has 4 hours free a month.') + h('The realistic mistake') + p('Counting the champions as capacity.') + h('The correction') + p('Show the hours the role needs and the hours available, then release time or reduce the role.'),
    tbl('Hours (%s)' % SIM, ['Task', 'Hours a month'], LOAD),
    [num('n_t', 'Total monthly hours for the Master Black Belt', MBB_L, 0.01, 'Add the four tasks.'), num('n_s', 'Share of a 160-hour month (percent)', round(MBB_SH, 1), 0.06, 'One decimal.'), num('n_g', 'Hours if the programme grows 25 percent', round(GROW), 0.6, 'Multiply by 1.25.'), num('n_c', 'Champion hours: 4 projects at 3 hours', CH, 0.01, 'Multiply.'), num('n_a', 'Practical ceiling at 90 percent of 160 hours', MBB_AV, 0.06, 'Multiply.')],
    'load %d; share %.1f; growth %.0f; ceiling %.0f.' % (MBB_L, MBB_SH, GROW, MBB_AV),
    dd('The load is 124 hours and would be 155 with growth. The ceiling is 144. What do you propose?', ['Ask the Master Black Belt to work harder.', 'Add a second coach or part-time coach before the growth, and narrow low-value reviews now.', 'Cut the Green Belt coaching to zero.'], 1, ['A role without capacity fails slowly.', 'Right.', 'Cutting coaching removes the support the plan relies on.']),
    ('Write four or five sentences to the sponsor: the load, the limit, and what you want.', '<p>\u201cThe plan puts 124 hours a month on one Master Black Belt, 78 percent of a full month, before projects of their own. With 25 percent growth the load is 155 hours, above the 144 that is realistic. I propose a part-time second coach from the next wave and a cut in review time of about 4 hours by merging two reviews. I will report load every quarter.\u201d</p>',
     RUB(('r1', 'States the load with numbers', ('No', 'Partly', 'Yes')), ('r2', 'Tests growth', ('No', 'Mentions', 'Computes')), ('r3', 'Asks for a specific resource', ('No', 'Vague', 'Specific')))),
    dict(kind='table', caption='Role load.', cols=['Role', 'Task', 'Hours a month', 'Capacity', 'Gap'], rows=6, req=4),
    [mcq('Why use 90 percent of paid time as the ceiling?', ['Meetings are free', 'Leave and interruptions take some time', 'To reduce staff'], 1, ['No.', 'Right.', 'No.']),
     mcq('A role with no hours attached is:', ['Fully funded', 'A title', 'A tool'], 1, ['No.', 'Right.', 'No.']),
     mcq('The champion\u2019s main job is:', ['Run the project', 'Remove barriers and approve scope', 'Collect data'], 1, ['No.', 'Right.', 'No.'])],
    'Add up the hours your own role needs next month. Compare with your free hours and write what would have to go.',
    'What did you find you were not doing because the role had no time?',
    [('Champion', 'A leader who removes barriers for projects.'), ('Sponsor', 'The executive who owns the resources and the result.'), ('Coaching load', 'Hours a coach needs for belts and reviews.'), ('Span of support', 'Belts supported by one coach.')],
    GB2, IB2, DL('deploy', 'role hours and the growth test.')))

# ================= II.C organizational challenges: conflict resolved with data
T = {('P', 'P'): 34, ('P', 'E'): 6, ('E', 'P'): 30, ('E', 'E'): 50}
N_ = sum(T.values()); AG = (T[('P', 'P')] + T[('E', 'E')]) / N_
mp = (T[('P', 'P')] + T[('P', 'E')]) / N_; pp = (T[('P', 'P')] + T[('E', 'P')]) / N_
EXP = mp * pp + (1 - mp) * (1 - pp); KAP = (AG - EXP) / (1 - EXP); DISP = T[('P', 'E')] + T[('E', 'P')]
assert N_ == 120 and round(AG, 3) == 0.7 and round(EXP, 4) == 0.4889 and round(KAP, 2) == 0.41 and DISP == 36
LC2 = (h('A case from the plant: two departments, one list of stops') + p('Maintenance says most unplanned stops come from <b>planning changes</b>; planning says <b>equipment</b>. Each coded the same 120 stops (%s).' % SIM)
    + tbl('Coding of 120 stops', ['', 'Planning codes: planning change', 'Planning codes: equipment', 'Total'], [('Maintenance codes: planning change', T[('P', 'P')], T[('P', 'E')], T[('P', 'P')] + T[('P', 'E')]), ('Maintenance codes: equipment', T[('E', 'P')], T[('E', 'E')], T[('E', 'P')] + T[('E', 'E')]), ('Total', T[('P', 'P')] + T[('E', 'P')], T[('P', 'E')] + T[('E', 'E')], N_)])
    + p('They agree on <b>%.1f percent</b> of stops (%d of %d). Agreement expected by chance from the two sets of totals is <b>%.1f percent</b>, so Cohen\u2019s kappa is (%.3f &minus; %.3f) / (1 &minus; %.3f) = <b>%.2f</b>: only moderate agreement beyond chance. The argument is partly about facts, and <b>%d stops</b> are coded differently by the two groups. The first step is not a ruling; it is a shared definition and a joint recoding of those %d.' % (100 * AG, T[('P', 'P')] + T[('E', 'E')], N_, 100 * EXP, AG, EXP, EXP, KAP, DISP, DISP))
    + h('Organizational dynamics and intervention styles')
    + tbl('Choosing a style', ['Situation', 'Style', 'Risk'], [('Facts are disputed', 'Facilitate: agree definitions, recode a sample together', 'Seen as slow'), ('Both parties are right about different parts', 'Collaborate: split the problem by cause and assign owners', 'Needs time'), ('Safety or legal exposure', 'Direct: the executive decides and explains', 'Less commitment'), ('The relationship matters more than this issue', 'Accommodate on this item, agree a review', 'Precedent'), ('Neither side will move', 'Escalate to the common manager with a one-page summary of the data', 'Resentment if used first')])
    + p('Interdepartmental conflict usually sits on a handoff: each side holds half of the data and a different definition. A Master Black Belt who brings an agreed measure, a sample both coded, and one process owner removes most of the heat before any ruling.')
    + PRAC('Where two departments share a flow, add one owner and one agreed measure to the ' + GFW + ' project charter before work starts.'))
GC2 = guided(('Step 1. Have each side code the same sample.|', ['Blind to the other\u2019s coding.']), ('Step 2. Build the two-by-two table.|', ['Rows one coder, columns the other.']), ('Step 3. Compute agreement and chance agreement.|', ['Chance agreement uses the totals.']), ('Step 4. Compute kappa.|', ['(agreement minus chance) over (1 minus chance).']), ('Step 5. Recode the disputed items together.|', ['The definition changes, not the people.']))
IC2 = indep('Two reviewers code 100 claims. They both say valid 55 times and both say invalid 25 times; reviewer 1 says valid and reviewer 2 invalid 10 times; the reverse 10 times. Find agreement, chance agreement and kappa.', '<p>Agreement = (55 + 25) / 100 = <b>0.80</b>. Reviewer 1 says valid 65 times, reviewer 2 says valid 65 times, so chance agreement = 0.65 &times; 0.65 + 0.35 &times; 0.35 = 0.4225 + 0.1225 = <b>0.545</b>. Kappa = (0.80 &minus; 0.545) / (1 &minus; 0.545) = <b>0.56</b>, moderate.</p>')
LESSONS.append(ML(('II', 'C'), 'resolve-conflict-with-an-agreed-measure', 'Resolve an interdepartmental dispute with an agreed measure', 'Apply', 55,
    'Quantify how far two departments agree beyond chance using kappa, find the disputed items, and choose an intervention style that fits.',
    'Maintenance says planning, planning says equipment',
    'Two departments blame each other for stops. The plant manager asks you to settle it by Friday. You can bring one analysis.',
    'Compute agreement, chance agreement and kappa, and choose an intervention style.', LC2,
    'A second setting: a call centre and billing',
    p('The call centre says billing errors cause most complaints; billing says agents mis-key. Each coded 100 complaints.') + h('The realistic mistake') + p('Letting each side present its own count.') + h('The correction') + p('Have both code one sample, find the disputed items, and agree a definition.'),
    tbl('Coding of 120 stops (%s)' % SIM, ['', 'Planning: change', 'Planning: equipment'], [('Maintenance: change', 34, 6), ('Maintenance: equipment', 30, 50)]),
    [num('n_a', 'Agreement (percent)', round(100 * AG, 1), 0.06, 'Diagonal over total.'), num('n_e', 'Chance agreement (percent)', round(100 * EXP, 1), 0.06, 'From the totals.'), num('n_k', 'Cohen\u2019s kappa', round(KAP, 2), 0.006, 'Two decimals.'), num('n_d', 'Disputed stops', DISP, 0.01, 'Off-diagonal cells.')],
    'agree %.4f; chance %.4f; kappa %.3f; disputed %d.' % (AG, EXP, KAP, DISP),
    dd('Kappa is 0.41 on the stop codes. What do you do first?', ['Rule that maintenance is right.', 'Have both teams agree a definition and recode the 36 disputed stops together.', 'Collect 1,000 more stops.'], 1, ['A ruling is premature while the definitions differ.', 'Right.', 'More data coded the same way repeats the dispute.']),
    ('Write four or five sentences for the plant manager: what the analysis shows, what you will do, and when you will report.', '<p>\u201cMaintenance and planning agree on 70 percent of the 120 stops, but 49 percent would be expected by chance, so kappa is 0.41. They disagree on 36 stops. Nobody has been wrong yet: the definitions differ. I will run a one-hour session where both teams agree what counts as a planning change and recode those 36 together, and report the result with a Pareto of stops by Friday of next week.\u201d</p>',
     RUB(('r1', 'Uses the agreement analysis', ('No', 'Partly', 'Yes')), ('r2', 'Treats it as a definition problem', ('No', 'Mentions', 'Explains')), ('r3', 'Proposes a next step with a date', ('No', 'Vague', 'Specific')))),
    dict(kind='table', caption='Agreement table.', cols=['', 'Coder 2: category 1', 'Coder 2: category 2', 'Total'], rows=3, req=3),
    [mcq('Kappa measures:', ['Agreement beyond chance', 'Accuracy against the truth', 'Sample size'], 0, ['Right.', 'No.', 'No.']),
     mcq('When two departments dispute facts, the first step is:', ['A ruling', 'An agreed definition and a shared sample', 'Escalation'], 1, ['No.', 'Right.', 'Too early.']),
     mcq('Safety exposure calls for:', ['A direct decision by the executive', 'Voting', 'Waiting'], 0, ['Right.', 'No.', 'No.'])],
    'Find a dispute in your area that rests on counts. Have each side code 50 items and compute kappa.',
    'Was the dispute about the facts, the definition, or the people?',
    [('Cohen\u2019s kappa', 'Agreement between two coders beyond what chance would give.'), ('Handoff', 'A point where work or data passes between groups.'), ('Process owner', 'One person accountable for a process end to end.'), ('Organizational dynamics', 'How groups behave and affect one another.')],
    GC2, IC2, DL('deploy', 'the agreement table with kappa and the disputed items.')))

# ================= II.D change management models and commitment
SH = [('Plant manager', 5, 4), ('Finance lead', 4, 2), ('Maintenance lead', 5, 3), ('Union representative', 3, 1), ('Shift supervisors', 4, 3), ('Planners', 4, 4)]
GAPS = [(n, a - b) for n, a, b in SH]; TG = sum(g for _, g in GAPS); CRIT = [n for n, g in GAPS if g >= 2]
assert TG == 8 and CRIT == ['Finance lead', 'Maintenance lead', 'Union representative']
F_CM = bars_svg('Commitment gap by stakeholder, levels needed minus held', [n for n, _ in GAPS], [g for _, g in GAPS], 'Gaps: plant manager 1, finance lead 2, maintenance lead 2, union representative 2, shift supervisors 1 and planners 0.', 'Levels')
LD2 = (h('A case from the rollout: how much commitment do we need, and how much do we have?') + p('Commitment is rated 1 (unaware) to 5 (champions it). For each stakeholder the team sets the level the change needs and the level held today (%s).' % SIM)
    + tbl('Commitment needed and held', ['Stakeholder', 'Needed', 'Held', 'Gap'], [(n, a, b, a - b) for n, a, b in SH] + [('Total gap', '', '', TG)]) + F_CM
    + p('Three stakeholders have a gap of two or more: <b>%s</b>. The total gap is <b>%d</b> levels. Spend effort there first. A stakeholder who needs level 3 does not need to be a champion; asking for more than the change needs wastes goodwill.' % (', '.join(CRIT), TG))
    + tbl('Three models and when each helps', ['Model', 'Core idea', 'Use it to'], [('Kotter\u2019s 8 steps', 'Urgency, coalition, vision, communicate, remove barriers, short-term wins, consolidate, anchor', 'Plan a large organization-wide change in sequence'), ('ADKAR', 'Awareness, desire, knowledge, ability, reinforcement', 'Diagnose where an individual or group is stuck'), ('Competing Values Framework', 'Four culture types: collaborate, create, control, compete', 'Match the change approach to the dominant culture')])
    + p('Gaining commitment from leadership is a separate task from gaining it from the floor: leaders need the business case and the cost of delay; the floor needs to see what changes for them and who will help. Barriers that recur: no time, no data, fear of job loss, and past programmes that were dropped.')
    + PRAC('Run the commitment table at every ' + GFW + ' gate where a change reaches people, and close the largest gap before the next gate.'))
GD2 = guided(('Step 1. List the stakeholders who must change or decide.|', ['Include the people who will carry the change daily.']), ('Step 2. Set the needed level for each.|', ['Do not ask for more than the change needs.']), ('Step 3. Assess the level held.|', ['By conversation, not by guess.']), ('Step 4. Rank the gaps.|', ['Two or more is critical.']), ('Step 5. Match the model to the gap.|', ['ADKAR for diagnosis of groups; Kotter for sequence.']))
ID2 = indep('Needed and held levels: Operators 4 and 2; Supervisors 4 and 4; Finance 3 and 1; Plant manager 5 and 3. Find the total gap and name the critical ones.', '<p>Gaps are 2, 0, 2 and 2: total <b>6</b>. Critical (two or more): <b>operators, finance and the plant manager</b>. The supervisors need no work.</p>')
LESSONS.append(ML(('II', 'D'), 'commitment-gaps-and-change-models', 'Measure commitment gaps and match a change model to them', 'Apply', 55,
    'Score needed and held commitment for each stakeholder, find the critical gaps, and choose among Kotter, ADKAR and the Competing Values Framework.',
    'Everyone said they supported it',
    'The sponsor reports broad support for a new planning method. You are asked to check, stakeholder by stakeholder, how deep it runs.',
    'Compute commitment gaps and choose an approach for the largest.', LD2,
    'A second setting: a bank branch network',
    p('A bank adds a sales-and-service standard in 40 branches. Branch managers say yes; tellers have never been told why.') + h('The realistic mistake') + p('Counting the yes of managers as commitment.') + h('The correction') + p('Rate the level needed and held for each group, and plan to the largest gap.'),
    tbl('Commitment levels (%s)' % SIM, ['Stakeholder', 'Needed', 'Held'], SH),
    [num('n_t', 'Total commitment gap', TG, 0.01, 'Sum of needed minus held.'), num('n_c', 'Stakeholders with a gap of two or more', len(CRIT), 0.01, 'Count.'), num('n_f', 'Gap for the finance lead', 2, 0.01, 'Needed minus held.'), num('n_p', 'Gap for the planners', 0, 0.01, 'Needed minus held.')],
    'gaps %s; total %d; critical %s.' % (GAPS, TG, CRIT),
    dd('The union representative needs level 3 and holds 1. What do you do?', ['Ask for level 5, which is safer.', 'Meet them to understand the concern and aim for level 3 with a clear role in the design.', 'Wait; the union will follow the managers.'], 1, ['Asking for more than needed wastes goodwill.', 'Right.', 'They do not follow, and the gap persists.']),
    ('Write four or five sentences to the sponsor: where commitment is thin and what you will do first.', '<p>\u201cSupport is deep among planners and the plant manager, but three groups have a gap of two or more: finance, maintenance and the union representative. The total gap is 8 levels. I will meet each of the three in the next two weeks, start with the union on job impact and with finance on the benefit definition, and re-rate in a month. I will use ADKAR to find where each group is stuck.\u201d</p>',
     RUB(('r1', 'Reports gaps with numbers', ('No', 'Partly', 'Yes')), ('r2', 'Prioritizes by gap size', ('No', 'Vague', 'Yes')), ('r3', 'Chooses actions and a re-check', ('No', 'Partly', 'Yes')))),
    dict(kind='table', caption='Commitment table.', cols=['Stakeholder', 'Needed', 'Held', 'Gap', 'First action'], rows=6, req=4),
    [mcq('ADKAR is most useful to:', ['Plan a whole programme in sequence', 'Diagnose where a group is stuck', 'Cost a project'], 1, ['That is closer to Kotter.', 'Right.', 'No.']),
     mcq('Which is not a step of Kotter\u2019s model?', ['Create urgency', 'Consolidate gains', 'Write a control plan'], 2, ['It is.', 'It is.', 'Right: that belongs to project control.']),
     mcq('Needing more commitment than the change requires:', ['Is harmless', 'Wastes goodwill', 'Is required'], 1, ['No.', 'Right.', 'No.'])],
    'List the stakeholders for your next change and rate needed and held. Report the critical gaps and your first action for each.',
    'Which stakeholder surprised you?',
    [('Kotter\u2019s 8 steps', 'An eight-step model for leading large change.'), ('ADKAR', 'Awareness, desire, knowledge, ability, reinforcement.'), ('Competing Values Framework', 'Four culture types used to match approaches.'), ('Commitment gap', 'Level needed minus level held.')],
    GD2, ID2, DL('deploy', 'the commitment table with the gap ranking.')))
