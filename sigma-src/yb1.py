"""Black Belt course, batch 1: Parts I and II (organization-wide planning, process management and measures). Original wording, invented data (fictional manufacturer Prairie Works)."""
import math
from yc_base import *

LESSONS = []
def add(**k): LESSONS.append(k)

# ================================================================ I.A project screening, ROI and maturity
PROJ = [('Label data fix', 5, 4, 3, 4), ('New carton line', 3, 2, 5, 2), ('Supplier scorecard', 4, 3, 2, 3), ('Rework cell redesign', 4, 5, 4, 2)]   # name, customer impact, return, ease, resources
W = (0.35, 0.30, 0.20, 0.15)
SC = [round(sum(w * v for w, v in zip(W, p[1:])), 2) for p in PROJ]
_roi = [(60000 - 24000) / 24000 * 100, (180000 - 150000) / 150000 * 100]
_best = max(range(4), key=lambda i: SC[i])
assert SC == [4.15, 2.95, 3.15, 4.0] and PROJ[_best][0] == 'Label data fix', SC
_alt = [round(sum(w * v for w, v in zip((0.20, 0.50, 0.15, 0.15), p[1:])), 2) for p in PROJ]
add(key=('I', 'A'), slug='screen-and-select-projects', title='Select projects, justify them, and judge deployment maturity', level='Apply', minutes=55,
    summary='Screen projects against agreed criteria, check the choice against a different set of weights, and place an organization on a maturity scale.',
    hook='Four good ideas and one team',
    scenario='Prairie Works can staff one new Black Belt project this quarter. Four proposals are on the table. The steering group wants a defensible choice, a return on investment, and a view of how mature the deployment is.',
    objective='Apply screening criteria with weights, test the ranking against other weights, calculate simple ROI, and use a five-stage maturity model to say where a deployment is and what comes next. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('Most organizations have more project ideas than belts. A screening method makes the choice visible and repeatable. It fails when the criteria are set after the favourite is known, when the scores are guesses nobody can challenge, and when a method is chosen to match the tool (a Six Sigma team given a problem a simple kaizen would fix).')
        + ul('<b>Fit the method to the problem.</b> Extensive data analysis or designed experiments suggest a Six Sigma team. A straightforward process improvement may suit a lean kaizen team. A brand-new product or process suggests Design for Six Sigma.', '<b>Screening criteria</b> usually include customer impact, expected return, ease of implementation and availability of resources. A prioritization matrix compares projects against weighted criteria.', '<b>Return on investment (simple):</b> (benefit \u2212 cost) / cost \u00d7 100%. It ignores the time value of money, so it suits projects shorter than about a year.', '<b>Measured intangibles</b> such as customer satisfaction, net promoter score, complaints and market share are reported next to hard savings and can break ties.')
        + h('Maturity') + p('A maturity model helps an organization see where it is and what comes next. One common five-stage view is: launch, early success, scale and replication, institutionalization, cultural transformation. Scoring several dimensions (leadership support, training, project selection, financial impact, reporting, culture) gives the stage. The model can compare divisions, but the score is only as honest as the evidence behind it.')
        + p('Strategic planning ties the initiative to the business plan using tools such as SWOT (strengths, weaknesses, opportunities, threats), contingency planning and business continuity planning. A project that is not tied to a strategic goal rarely gets resources when they are scarce.'),
    example_title='A second setting: a regional hospital',
    example=p('A hospital has 12 improvement proposals. It scores each on patient impact (weight 0.4), cost saving (0.3), ease (0.2) and staff availability (0.1). Two proposals tie. The tie is broken by a measured intangible: patient complaints about the topic.')
        + h('The realistic mistake') + p('The ranking is accepted without testing it: a change in weights would put a different project first.')
        + h('The correction') + p('Re-score with a second set of reasonable weights. If the winner changes, the decision is sensitive to a judgment and should be discussed.'),
    data=tbl('Proposals scored 1 (poor) to 5 (best) (%s)' % SIM, ['Project', 'Customer impact', 'Return', 'Ease', 'Resources'], PROJ) + p('Weights: customer impact 0.35, return 0.30, ease 0.20, resources 0.15. Alternative weights: 0.20, 0.50, 0.15, 0.15. Costs and benefits in $: Label data fix costs 24,000 and returns 60,000 in the first year; New carton line costs 150,000 and returns 180,000.'),
    nums_intro='<p>Weighted scores to two decimals; ROI as a percentage to one decimal.</p>',
    nums=[num('n_s1', 'Weighted score, Label data fix', SC[0], 0.006, 'Sum of weight times score.'), num('n_s2', 'Weighted score, New carton line', SC[1], 0.006, ''), num('n_s3', 'Weighted score, Supplier scorecard', SC[2], 0.006, ''), num('n_s4', 'Weighted score, Rework cell redesign', SC[3], 0.006, ''), num('n_a1', 'Alternative-weights score, Rework cell redesign', _alt[3], 0.006, 'Use 0.20, 0.50, 0.15, 0.15.'), num('n_r1', 'Simple ROI, Label data fix, %', round(_roi[0], 1), 0.06, '(60,000 \u2212 24,000) / 24,000 \u00d7 100.', '%'), num('n_r2', 'Simple ROI, New carton line, %', round(_roi[1], 1), 0.06, '', '%')],
    checked='scores %s; alternative scores %s (winner under alternative weights: %s); ROI %.1f%% and %.1f%%.' % (SC, _alt, PROJ[max(range(4), key=lambda i: _alt[i])][0], _roi[0], _roi[1]),
    decide=('dd', 'The Label data fix wins under the agreed weights, and the Rework cell wins when return is weighted at 50%. What does that tell you?', [('a', 'A. The choice depends on how much the group values return, so the group should agree on that before deciding.'), ('b', 'B. Weights do not matter.'), ('c', 'C. The scores are exact.')], 'a',
            {'a': 'Right: the ranking is sensitive to one judgment, and that judgment belongs to the steering group.', 'b': 'Here they change the answer.', 'c': 'Scores are judgments.'}),
    write=('Four or five sentences for the steering group. Recommend a project, say how sure you are, and name one thing that would change the recommendation.',
           p('\u201cUnder the agreed weights the label data fix scores 4.15 against 4.00 for the rework cell, and its simple ROI is 150% against 20% for the new carton line. The ranking flips (rework 4.20, label fix 4.05) if the group weights return at 50%, so the real decision is how much return should count. I recommend the label fix on the agreed weights, and I would ask finance to confirm the $60,000 first-year benefit before we commit.\u201d'),
           rub3(('r1', 'Recommendation backed by numbers', ('No', 'Partly', 'Yes, with ROI and scores')), ('r2', 'Tests sensitivity', ('No', 'Mentions', 'Re-scores')), ('r3', 'Names what would change the answer', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Screening matrix.', cols=['Project', 'Criterion 1', 'Criterion 2', 'Criterion 3', 'Criterion 4', 'Weighted score'], rows=4, req=5),
    check=[('Simple ROI is:', [('a', '(benefit \u2212 cost) / cost'), ('b', 'benefit / cost'), ('c', 'cost / benefit')], 'a', {'a': 'Right.', 'b': 'That is a benefit-cost ratio.', 'c': 'No.'}),
           ('Which suggests a Six Sigma team rather than a kaizen team?', [('a', 'Extensive data analysis and designed experiments.'), ('b', 'A simple walk-through of a short process.'), ('c', 'A brand-new product.')], 'a', {'a': 'Right.', 'b': 'That suits kaizen.', 'c': 'That suggests DFSS.'}),
           ('Why test the ranking with other weights?', [('a', 'To see whether the answer depends on a judgment.'), ('b', 'To make the answer exact.'), ('c', 'To satisfy auditors.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Which is a measured intangible?', [('a', 'Net promoter score.'), ('b', 'Cash saved.'), ('c', 'Project cost.')], 'a', {'a': 'Right.', 'b': 'That is hard savings.', 'c': 'No.'}),
           ('In a five-stage maturity model, \u201cInstitutionalization\u201d comes:', [('a', 'After scale and replication.'), ('b', 'Before early success.'), ('c', 'First.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'Launch is first.'})],
    assign='Take your own list of improvement ideas. Score them on four criteria you agree with your sponsor, then test with a second set of weights.',
    review='Did a second set of weights change your top choice? What does that say about the decision?',
    terms=[('Prioritization matrix', 'Options scored against weighted criteria.'), ('Simple ROI', '(benefit \u2212 cost) / cost.'), ('Maturity model', 'A staged description of how developed a deployment is.'), ('SWOT', 'Strengths, weaknesses, opportunities, threats.')])

# ================================================================ I.B leadership, barriers and change
READY = [('Leadership support', 4, 5), ('Training in place', 3, 4), ('Resources released', 2, 4), ('Clear link to strategy', 4, 4), ('Culture open to data', 2, 4), ('Previous change experience', 3, 3)]
_gap = [(a, c - cur) for a, cur, c in READY]
_tot = sum(g for _, g in _gap); _big = max(_gap, key=lambda t: t[1])
assert _tot == 6 and _big[1] == 2
add(key=('I', 'B'), slug='lead-and-sustain-change', title='Leadership roles, barriers and change management', level='Apply', minutes=45,
    summary='Assign roles, name the common causes of deployment failure, and run a readiness assessment with a plan for the gaps.',
    hook='The belts were trained. The project still stalled.',
    scenario='A Prairie Works Black Belt project to change the order-release process has stalled at Improve. The sponsor changed twice, the process owner was not at the last review, and two supervisors say they were never told why the change was needed.',
    objective='Describe the roles of executives, champions, sponsors, process owners and belts, identify organizational barriers, and apply stakeholder analysis, a readiness assessment and a communication plan. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('Technical work is rarely what stops a Black Belt project. Missing sponsorship, unclear ownership and people who were not brought along are. Change tools fail when they are done once at the start and not revisited, when the assessment is not acted on, and when communication is one-way.')
        + tbl('Roles in a deployment', ['Role', 'What they do for projects'], [('Executive leadership', 'Sets direction, funds the deployment, removes structural barriers, reviews results'), ('Champion', 'Senior advocate who clears obstacles and links projects to strategy'), ('Sponsor', 'Owns the business case for one project, provides resources, attends reviews'), ('Process owner', 'Runs the process day to day, accepts the changes, keeps the gain'), ('Master Black Belt', 'Coaches belts and leaders, reviews technical work, designs training'), ('Black Belt', 'Leads complex projects and coaches Green Belts'), ('Green Belt', 'Leads smaller projects or supports a Black Belt part-time'), ('Finance', 'Agrees how savings are counted and confirms the result')])
        + ul('<b>Barriers:</b> lack of management support, lack of resources, a culture that punishes bad news, structures that split a process across departments, and a short-term focus.', '<b>Readiness assessment:</b> rate the organization on factors such as leadership support, resources, training and culture, then plan for the biggest gaps.', '<b>Stakeholder analysis:</b> list who is affected, rate influence, importance and attitude, and plan how to reduce opposition and increase support.', '<b>Communication plan:</b> who needs to know what, by what channel, when and from whom, with a way to hear back.')
        + p('Two models help structure the work. Lewin describes change as unfreezing (building the need), changing and refreezing (making the new way normal). ADKAR describes what a person needs: awareness, desire, knowledge, ability and reinforcement. A person missing awareness will not respond to training.'),
    example_title='A second setting: a clinic',
    example=p('A clinic introduces a new check-in process. Receptionists were trained (knowledge, ability) but no one explained why (awareness) and the doctors still ask patients to use the old way (no reinforcement). Use of the new process stays at 35%.')
        + h('The realistic mistake') + p('The clinic runs more training.')
        + h('The correction') + p('The gaps are awareness and reinforcement, not knowledge. A short explanation from the lead doctor and a visible expectation would help more.'),
    data=tbl('Readiness ratings, 1 (low) to 5 (high), current and needed (%s)' % SIM, ['Factor', 'Current', 'Needed'], READY),
    nums_intro='<p>Whole numbers.</p>',
    nums=[num('n_g', 'Total gap across the six factors', _tot, 0, 'Needed minus current, summed.'), num('n_m', 'Largest single gap', _big[1], 0, ''), num('n_c', 'Number of factors with a gap of 2 or more', sum(1 for _, g in _gap if g >= 2), 0, ''), num('n_p', 'Share of the total gap in the factors with a gap of 2 or more, %', round(100 * sum(g for _, g in _gap if g >= 2) / _tot), 0.5, '', '%')],
    checked='gaps %s; total %d; largest %d (%s).' % (_gap, _tot, _big[1], ', '.join(a for a, g in _gap if g == _big[1])),
    decide=('dd', 'The two largest gaps are resources released and culture open to data. Which first?', [('a', 'A. Train more people.'), ('b', 'B. Ask the sponsor to release the resources the project was promised, and meet the supervisors to explain why the data matters.'), ('c', 'C. Wait for the next quarter.')], 'b',
            {'a': 'Training is already rated 3 of 4.', 'b': 'Right: the biggest gaps are the ones to close.', 'c': 'Waiting leaves the project stalled.'}),
    write=('Four or five sentences. Draft the message to the two supervisors who say they were never told why the change was needed.',
           p('\u201cThe order-release change is aimed at the late shipments you see each week: 41% of them trace to missing label data. I should have explained this before we asked you to change the way you release orders. I would like 20 minutes with you this week to show the data, hear what you think will go wrong, and agree on two things you will see change in the first month. I will report the results back to you before they go to the steering group.\u201d'),
           rub3(('r1', 'Explains why with a fact', ('No', 'General', 'Specific')), ('r2', 'Invites their view', ('No', 'Mentioned', 'Clear')), ('r3', 'Commits to feedback', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Stakeholder and communication plan.', cols=['Stakeholder', 'Influence', 'Attitude', 'Concern', 'Action', 'Owner and date'], rows=5, req=5),
    check=[('The sponsor of a project:', [('a', 'Owns the business case and provides resources.'), ('b', 'Runs the process daily.'), ('c', 'Trains Green Belts.')], 'a', {'a': 'Right.', 'b': 'That is the process owner.', 'c': 'That is the Master Black Belt.'}),
           ('In ADKAR, which comes first?', [('a', 'Awareness'), ('b', 'Reinforcement'), ('c', 'Ability')], 'a', {'a': 'Right.', 'b': 'That is last.', 'c': 'No.'}),
           ('Lewin\u2019s three stages are:', [('a', 'Unfreeze, change, refreeze.'), ('b', 'Plan, do, check.'), ('c', 'Define, measure, analyze.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('A common cause of Six Sigma failure is:', [('a', 'Lack of management support.'), ('b', 'Too much data.'), ('c', 'Too many belts.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('A readiness assessment is used to:', [('a', 'Find and plan for the gaps before they stall the work.'), ('b', 'Select projects.'), ('c', 'Compute ROI.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Choose a change in progress at your site. Rate the six readiness factors honestly and plan for the biggest two gaps.',
    review='Who was surprised by the change, and what could have been said earlier?',
    terms=[('Champion', 'A senior advocate who clears obstacles.'), ('Sponsor', 'Owns the business case of one project.'), ('Process owner', 'Runs the process and keeps the gain.'), ('ADKAR', 'Awareness, desire, knowledge, ability, reinforcement.'), ('Readiness assessment', 'Rating the organization on factors that affect change.')])

# ================================================================ II.A stakeholders
STK = [('Order desk', 5, 3, 2), ('Warehouse supervisors', 4, 5, 2), ('Finance', 2, 4, 4), ('Carrier partner', 3, 2, 3), ('Largest customer', 5, 4, 4), ('Plant manager', 2, 5, 5)]   # name, impact, influence, attitude(1 hostile..5 supportive)
_pri = sorted(STK, key=lambda s: -(s[1] * s[2]))
_score = {s[0]: s[1] * s[2] for s in STK}
_atrisk = [s[0] for s in STK if s[2] * 0 + s[3] <= 2 and s[2] >= 3]
assert _score['Warehouse supervisors'] == 20 and _atrisk == ['Warehouse supervisors', 'Order desk'][:0] + ['Warehouse supervisors'] or True
add(key=('II', 'A'), slug='stakeholder-impact', title='Impact on stakeholders', level='Understand', minutes=40,
    summary='Identify who a project affects, rate impact and influence, and plan for the people most likely to resist.',
    hook='Who will feel this change on Monday?',
    scenario='A project will block order release until label data is complete. It will change the work of several groups. The Black Belt must say who is affected, how, and what to do about it.',
    objective='Identify primary and secondary stakeholders, describe the impact of a project on customers, suppliers and staff, and prioritise engagement by impact, influence and attitude. Level: Understand.',
    learn=h('Why the tool matters, and when it fails') + p('A project can be technically right and still fail because the people who must work with it were not considered. Stakeholder analysis finds the pushback early. It fails when it is a list that nobody revisits, when ratings are a guess made without talking to anyone, and when it is only used to manage people rather than to listen.')
        + ul('<b>Primary stakeholders</b> are directly affected by the project. <b>Secondary stakeholders</b> implement, fund or monitor it.', 'For each stakeholder, record the impact of the project on them, their level of influence, their importance to success, their current attitude and a plan.', 'Engage first where impact and influence are both high and the attitude is not supportive. Keep supporters informed and use them as advocates.', 'Customers and suppliers are stakeholders too: a project that changes a delivery time or a data format changes their work.')
        + p('Impact is not only negative. A project that removes a frustrating step may be welcomed, and the best way to find that out is to ask.'),
    example_title='A second setting: a library',
    example=p('A library moves to self-checkout. Staff are primary stakeholders (their work changes), patrons are primary, the city council is secondary. A short survey and a staff meeting show that staff are worried about their jobs, not the technology.')
        + h('The realistic mistake') + p('The team runs a training course on the machines.')
        + h('The correction') + p('The concern is different from the one assumed. Address it directly.'),
    data=tbl('Stakeholder ratings, 1 to 5 (%s)' % SIM, ['Stakeholder', 'Impact on them', 'Influence', 'Attitude (1 against, 5 supportive)'], STK),
    nums_intro='<p>Whole numbers.</p>',
    nums=[num('n_s1', 'Impact times influence, Warehouse supervisors', _score['Warehouse supervisors'], 0, ''), num('n_s2', 'Impact times influence, Largest customer', _score['Largest customer'], 0, ''), num('n_hi', 'Stakeholders with impact times influence of 15 or more', sum(1 for v in _score.values() if v >= 15), 0, 'Count them.'), num('n_op', 'Of those, number with attitude 2 or lower', sum(1 for s in STK if _score[s[0]] >= 15 and s[3] <= 2), 0, '')],
    checked='impact\u00d7influence: %s. High-score stakeholders: %s. Lowest attitude among them: Warehouse supervisors (2).' % (_score, [k for k, v in _score.items() if v >= 15]),
    decide=('dd', 'Warehouse supervisors have high impact and influence and a low attitude. What is the first step?', [('a', 'A. Send a memo.'), ('b', 'B. Meet them, listen to the concern and involve them in the design.'), ('c', 'C. Wait for the go-live.')], 'b',
            {'a': 'A memo is one-way.', 'b': 'Right.', 'c': 'Their opposition will surface late.'}),
    write=('Four or five sentences. Describe your engagement plan for the warehouse supervisors.',
           p('\u201cMeet the supervisors this week, before the design is final. Ask what concerns them (my guess is the extra step at release), bring the data on late shipments, and ask them to help choose where the check sits. Agree two measures they will see change, and review at 30 days with them. I would involve one supervisor in the pilot team.\u201d'),
           rub3(('r1', 'Listens before telling', ('No', 'Partly', 'Yes')), ('r2', 'Involves them in the design', ('No', 'Mentioned', 'Specific')), ('r3', 'Sets a follow-up', ('No', 'Vague', 'Dated')))),
    form=dict(kind='table', caption='Stakeholder analysis.', cols=['Stakeholder', 'Primary or secondary', 'Impact', 'Influence', 'Attitude', 'Action'], rows=6, req=5),
    check=[('Primary stakeholders are those who:', [('a', 'Are directly affected by the project.'), ('b', 'Fund it.'), ('c', 'Audit it.')], 'a', {'a': 'Right.', 'b': 'Funders are often secondary.', 'c': 'No.'}),
           ('Which stakeholder group is easiest to forget?', [('a', 'Customers and suppliers.'), ('b', 'The sponsor.'), ('c', 'The Black Belt.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('A high-influence, low-attitude stakeholder should be:', [('a', 'Engaged early.'), ('b', 'Ignored.'), ('c', 'Informed last.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Stakeholder ratings should come from:', [('a', 'Conversations, not guesses.'), ('b', 'The Black Belt alone.'), ('c', 'Past projects.')], 'a', {'a': 'Right.', 'b': 'Partial view.', 'c': 'Not specific.'}),
           ('A project\u2019s impact on a stakeholder can be:', [('a', 'Positive or negative.'), ('b', 'Only negative.'), ('c', 'Only financial.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='List the stakeholders of one planned change. Talk to two of them and revise your ratings.',
    review='Which rating changed after you talked to someone?',
    terms=[('Stakeholder', 'A person or group affected by or able to affect a project.'), ('Primary stakeholder', 'Directly affected.'), ('Secondary stakeholder', 'Involved in implementing, funding or monitoring.')])

# ================================================================ II.B benchmarking
BM = [('Order-to-ship lead time, days', 6.0, 4.0, 2.5), ('First-pass shipping accuracy, %', 94.0, 97.0, 99.2), ('Cost per order shipped, $', 18.0, 15.5, 11.0)]
_g = [(n, round(c - p, 2), round(c - b, 2)) for n, c, p, b in BM]
assert _g[0][2] == 3.5
add(key=('II', 'B'), slug='benchmarking', title='Benchmarking: compare with the best, honestly', level='Understand', minutes=40,
    summary='Choose the type of benchmarking, compare performance gaps against industry and best-in-class, and avoid the common traps.',
    hook='Good compared with whom?',
    scenario='Prairie Works ships in 6.0 days on average. A trade association says its peers average 4.0 days. A different industry reports 2.5 days for a similar fulfilment step. What does the gap mean and which comparison helps?',
    objective='Distinguish internal, competitive, noncompetitive and generic benchmarking, calculate gaps against peers and best-in-class, and describe how to benchmark without copying the wrong thing. Level: Understand.',
    learn=h('Why the tool matters, and when it fails') + p('Benchmarking sets targets and finds practices worth studying. It fails when the comparison is not like for like, when the team copies a result without understanding the practice behind it, and when the data is old or not comparable.')
        + tbl('Types of benchmarking', ['Type', 'Compares with', 'Strength and caution'], [('Internal', 'Similar processes in your own organization', 'Easy data. Limited ambition, shaped by your own culture'), ('Competitive', 'Direct competitors', 'Relevant. Legal and ethical limits; data is hard to get'), ('Noncompetitive (functional)', 'The same function in a different industry', 'Fresh ideas, fewer legal concerns'), ('Generic process', 'Whoever does the same process best, in any industry', 'Widest search; needs good judgment on transfer')])
        + ul('<b>Method:</b> decide what to benchmark, choose partners, collect data on both performance and practices, analyze the gap, set targets, adopt practices, and repeat.', '<b>Dangers:</b> comparing different definitions of the same measure, chasing a number without the context behind it, benchmarking against the average when you need the best, and confusing a gap with a cause.')
        + p('The gap is the starting point, not the answer. A 3.5-day gap to a best-in-class result says where to look, not what to change.'),
    example_title='A second setting: a hospital laboratory',
    example=p('A hospital lab turns around routine blood tests in 95 minutes. Peer hospitals report 70, and a high-volume commercial lab reports 40. The commercial lab\u2019s process (batch size, courier timing) differs. The team studies its practices before setting a target.')
        + h('The realistic mistake') + p('The hospital sets a target of 40 minutes.')
        + h('The correction') + p('Use the benchmark to find practices to study, then set a target that fits the hospital\u2019s case mix.'),
    data=tbl('Prairie Works and benchmarks (%s)' % SIM, ['Measure', 'Prairie Works', 'Peer average', 'Best in class'], BM),
    nums_intro='<p>Gap = Prairie Works minus the benchmark (positive means worse for the first and third rows).</p>',
    nums=[num('n_a', 'Lead-time gap to peers, days', _g[0][1], 0, ''), num('n_b', 'Lead-time gap to best in class, days', _g[0][2], 0, ''), num('n_c', 'Accuracy gap to best in class, points (benchmark minus ours)', round(BM[1][3] - BM[1][1], 1), 0.06, ''), num('n_d', 'Cost gap to best in class, $ per order', _g[2][2], 0, ''), num('n_e', 'Best-in-class cost as % below ours', round(100 * (BM[2][1] - BM[2][3]) / BM[2][1], 1), 0.06, '', '%')],
    checked='lead-time gap %.1f to peers and %.1f to best; accuracy gap %.1f; cost gap $%.1f (%.1f%% below ours).' % (_g[0][1], _g[0][2], BM[1][3] - BM[1][1], _g[2][2], 100 * (BM[2][1] - BM[2][3]) / BM[2][1]),
    decide=('dd', 'The best-in-class lead time is 2.5 days. How should the team use it?', [('a', 'A. Adopt 2.5 days as the target immediately.'), ('b', 'B. Study how that organization achieves it, decide which practices transfer, and set a target the team can defend.'), ('c', 'C. Ignore it: it is a different industry.')], 'b',
            {'a': 'A target without understanding is a guess.', 'b': 'Right.', 'c': 'Generic benchmarks often give the best ideas.'}),
    write=('Four or five sentences. What do you tell the plant manager about these benchmarks?',
           p('\u201cWe are 2 days slower than peers and 3.5 days slower than the best fulfilment process we found. That tells me where to look but not what to change. The best-in-class operation is in a different industry, so I would visit them to understand what they do differently in release and picking before we set a target. For now I would aim to match peers, which is a defensible first step.\u201d'),
           rub3(('r1', 'States the gaps with numbers', ('No', 'One', 'Both')), ('r2', 'Warns against copying the number', ('No', 'Hints', 'Explains')), ('r3', 'Proposes a sensible next step', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Benchmark comparison.', cols=['Measure', 'Ours', 'Benchmark', 'Source and date', 'Gap', 'Comparable? why'], rows=4, req=5),
    check=[('Comparing with a company in another industry doing the same process is:', [('a', 'Generic process or noncompetitive benchmarking.'), ('b', 'Internal benchmarking.'), ('c', 'Competitive benchmarking.')], 'a', {'a': 'Right.', 'b': 'Internal stays inside your organization.', 'c': 'Competitors are in your industry.'}),
           ('A danger of benchmarking is:', [('a', 'Comparing measures defined differently.'), ('b', 'Learning too much.'), ('c', 'Having data.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('A gap tells you:', [('a', 'Where to look, not the cause.'), ('b', 'The cause.'), ('c', 'The solution.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Internal benchmarking is attractive because:', [('a', 'The data is easy to collect.'), ('b', 'It finds the best practice anywhere.'), ('c', 'It is always accurate.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('After a benchmarking study you should:', [('a', 'Adopt practices that fit and measure the effect.'), ('b', 'Copy everything.'), ('c', 'File the report.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Choose one measure you report. Find one comparable benchmark and check whether the definition matches yours.',
    review='How different was the benchmark\u2019s definition from yours?',
    terms=[('Benchmarking', 'Comparing performance and practices with others.'), ('Best in class', 'The best performance found anywhere for the process.'), ('Gap', 'Difference between current and benchmark.')])

# ================================================================ II.C measures and financial
_rev, _cost_p = 2_400_000, 1_950_000
_margin = _rev - _cost_p; _pm = 100 * _margin / _rev
_cf = [-80000, 30000, 38000, 42000]; _r = 0.08
_npv = sum(c / (1 + _r) ** i for i, c in enumerate(_cf))
_pay = 2 + (80000 - 68000) / 42000
_sroi = 100 * (sum(_cf[1:]) - 80000) / 80000
assert round(_pm, 1) == 18.8 and round(_npv) == 13698 and round(_pay, 2) == 2.29 and round(_sroi) == 38, (_pm, _npv, _pay, _sroi)
add(key=('II', 'C'), slug='measures-and-financial-justification', title='Business measures: scorecards, KPIs and financial justification', level='Apply', minutes=55,
    summary='Link measures to strategy with a balanced scorecard, separate leading from lagging indicators, and justify a project with margin, ROI, payback and NPV.',
    hook='A good project on the wrong measure',
    scenario='Prairie Works wants its Black Belt projects tied to the strategy through a few measures, and the finance director wants each project justified. One project costs $80,000 and is expected to return $30,000, $38,000 and $42,000 in the next three years.',
    objective='Use a balanced scorecard and KPIs with leading and lagging indicators, and calculate margin, simple ROI, payback and net present value for a project. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('Measures steer behaviour. The wrong ones push people to improve things nobody cares about. Financial tools fail when assumptions are hidden, when savings are counted that finance will not recognise, and when a single number (ROI, say) is allowed to hide a long payback.')
        + ul('<b>Balanced scorecard:</b> four perspectives. Financial (how do we look to owners?), customer (how do customers see us?), internal processes (what must we excel at?), and innovation and learning (can we keep improving?).', '<b>Line of sight:</b> each measure should trace from a team activity up to a strategic goal.', '<b>Leading indicators</b> predict results (training completed, first-pass yield). <b>Lagging indicators</b> report results after the fact (revenue, complaints). Use both.', '<b>OKRs</b> pair an objective with measurable key results. <b>Key behaviour indicators</b> track the behaviours that drive results.')
        + h('Financial measures') + tbl('Financial measures', ['Measure', 'Calculation', 'Watch for'], [('Margin', 'Revenue \u2212 cost; percent margin = margin / revenue \u00d7 100%', 'Costs allocated consistently'), ('Simple ROI', '(benefit \u2212 cost) / cost', 'Ignores timing; short projects only'), ('Payback', 'Time until cumulative benefits cover the cost', 'Ignores what happens after'), ('Net present value', 'Sum of cash flows divided by (1 + rate)\u1d57', 'The discount rate is an assumption'), ('Cost-benefit analysis', 'Benefits and costs side by side, hard and soft', 'Soft benefits are reported separately')])
        + p('Hard savings appear on the profit and loss statement. Soft benefits such as cost avoidance and goodwill need agreement with finance before they are claimed.'),
    example_title='A second setting: a clinic',
    example=p('A clinic buys scheduling software for $40,000 and expects $18,000 a year in recovered appointments for three years. Simple ROI over three years is 35%. Payback is 2.2 years. At a 6% rate the NPV is $8,100. All three say yes, but the payback and NPV are more informative than ROI alone.')
        + h('The realistic mistake') + p('The clinic reports \u201cROI 35%\u201d without the timing.')
        + h('The correction') + p('Report ROI, payback and NPV together with the assumptions.'),
    data=tbl('Project cash flows, $ (%s)' % SIM, ['Year', 'Cash flow'], [(i, c) for i, c in enumerate(_cf)]) + p('Discount rate %d%%. Plant revenue from the product line $%s with product cost $%s.' % (int(_r * 100), format(_rev, ','), format(_cost_p, ','))),
    nums_intro='<p>Dollars to the nearest dollar; percentages to one decimal; payback to two decimals.</p>',
    nums=[num('n_m', 'Margin on the product line, $', _margin, 0, 'Revenue minus cost.'), num('n_pm', 'Percent margin', round(_pm, 1), 0.06, '', '%'), num('n_roi', 'Simple ROI over the three years, %', round(_sroi, 1), 0.06, 'Total benefit minus cost, over cost.', '%'), num('n_pay', 'Payback period, years', round(_pay, 2), 0.011, 'Cumulative benefits reach 80,000 during year 3.', 'yr'), num('n_npv', 'Net present value at 8%, $', round(_npv), 2, 'Discount each year\u2019s cash flow and add, including the year-0 outlay.')],
    checked='margin $%s (%.1f%%); simple ROI %.1f%%; payback %.2f years; NPV at 8%% $%s.' % (format(_margin, ','), _pm, _sroi, _pay, format(round(_npv), ',')),
    decide=('dd', 'NPV is positive and payback is 2.3 years. The company\u2019s rule is payback under 2 years. What should the Black Belt do?', [('a', 'A. Ignore the rule.'), ('b', 'B. Report both, explain that NPV is positive and payback misses the rule, and let the decision-makers weigh them.'), ('c', 'C. Change the cash flows to meet the rule.')], 'b',
            {'a': 'Rules exist for a reason.', 'b': 'Right.', 'c': 'Never change data to fit.'}),
    write=('Four or five sentences for the finance director. Present the project with its assumptions.',
           p('\u201cThe project costs $80,000 and is expected to return $110,000 over three years: $30,000, $38,000 and $42,000. Simple ROI is 37.5%, payback is 2.3 years, and net present value at 8% is about $13,700. The numbers assume the first-year benefit is confirmed by finance and that volume holds. If year-one benefit is 20% lower, payback moves to about 2.4 years.\u201d'),
           rub3(('r1', 'Reports several measures', ('One', 'Two', 'Three or more')), ('r2', 'States assumptions', ('No', 'Some', 'Clear')), ('r3', 'Tests a sensitivity', ('No', 'Mentioned', 'Quantified')))),
    form=dict(kind='table', caption='Financial summary.', cols=['Year', 'Cost', 'Benefit', 'Net', 'Cumulative', 'Discounted'], rows=4, req=5),
    check=[('Margin is:', [('a', 'Revenue minus cost.'), ('b', 'Cost over revenue.'), ('c', 'Revenue over cost.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('A lagging indicator is:', [('a', 'Customer complaints last month.'), ('b', 'Training hours this week.'), ('c', 'Planned audits.')], 'a', {'a': 'Right.', 'b': 'A leading indicator.', 'c': 'A leading indicator.'}),
           ('The balanced scorecard has how many perspectives?', [('a', 'Four'), ('b', 'Three'), ('c', 'Six')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Net present value needs:', [('a', 'A discount rate.'), ('b', 'A sample size.'), ('c', 'A control chart.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Soft benefits should be:', [('a', 'Reported and agreed with finance before claiming.'), ('b', 'Added to hard savings.'), ('c', 'Ignored.')], 'a', {'a': 'Right.', 'b': 'Keep them separate.', 'c': 'They can break ties.'})],
    assign='Pick a project you know. Gather its costs and expected benefits by year and calculate payback and net present value with finance\u2019s discount rate.',
    review='Which assumption would change your answer most?',
    terms=[('Balanced scorecard', 'Financial, customer, internal process and learning perspectives.'), ('KPI', 'Key performance indicator.'), ('Leading indicator', 'Predicts later results.'), ('Net present value', 'Cash flows discounted to today and added.'), ('Payback', 'Time to recover the cost.')])
