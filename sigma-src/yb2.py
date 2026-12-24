"""Black Belt course, batch 2: Part III (team management). Original wording, invented data (Prairie Works)."""
import math, statistics as st
from yc_base import *

LESSONS = []
def add(**k): LESSONS.append(k)

# ================================================================ III.A team formation
SITES = [('Regina plant', -6.0), ('Halifax office', -4.0), ('Rotterdam supplier', 1.0), ('Pune supplier', 5.5)]
def overlap(a, b, start=9, end=17):
    s1, e1 = start - a, end - a; s2, e2 = start - b, end - b      # UTC windows
    return max(0.0, min(e1, e2) - max(s1, s2))
_ov = {(a[0], b[0]): overlap(a[1], b[1]) for i, a in enumerate(SITES) for b in SITES[i + 1:]}
CAND = [('Process owner, warehouse', 5, 3, 4, 2), ('Finance analyst', 3, 5, 3, 4), ('Order desk lead', 4, 4, 5, 3), ('IT analyst', 2, 4, 2, 5)]   # process knowledge, data skills, credibility, availability
WT = (0.35, 0.25, 0.25, 0.15)
_cs = [round(sum(w * v for w, v in zip(WT, c[1:])), 2) for c in CAND]
assert (_ov[('Regina plant','Halifax office')], _ov[('Regina plant','Rotterdam supplier')], _ov[('Halifax office','Rotterdam supplier')], _ov[('Rotterdam supplier','Pune supplier')], _ov[('Regina plant','Pune supplier')]) == (6.0, 1.0, 3.0, 3.5, 0.0), _ov
add(key=('III', 'A'), slug='form-the-right-team', title='Form the team: types, roles, selection and constraints', level='Apply', minutes=45,
    summary='Choose a team type for the constraints, define roles, and select members with explicit criteria.',
    hook='Four sites, one project team, two shared hours',
    scenario='A Black Belt project needs people from the Regina plant, the Halifax office and two suppliers abroad. The team must meet across time zones, and the sponsor wants the four internal seats filled by the right people.',
    objective='Select a team type for a set of constraints, calculate shared working hours across time zones, define roles, and score candidates against selection criteria. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('A team that is wrongly formed fails for reasons no tool can fix later: nobody owns the process, key knowledge is missing, or the meeting times exclude half the members. Formation fails when seats go to whoever is available, when roles are assumed and not written down, and when constraints are discovered after the kickoff.')
        + tbl('Team types', ['Type', 'What it is', 'Fits when'], [('Formal', 'Has a charter, mission and management support', 'Most improvement projects'), ('Informal', 'No charter, fluid membership', 'Short-lived or ad hoc work'), ('Cross-functional', 'Members from several functions affected by the process', 'Most process improvement teams'), ('Virtual', 'Members in different places, often meeting online', 'Distance, time zones, travel cost matter'), ('Self-managed work team', 'Owns day-to-day work and its decisions', 'Needs preparation, not just a declaration')])
        + ul('<b>Roles:</b> sponsor, project leader, facilitator, scribe, timekeeper, process owner, subject matter experts, and members. Write the responsibilities down in the charter.', '<b>Selection criteria:</b> knowledge of the process, relevant skills (data, technical), credibility with the people affected, availability, and the ability to work with others. Score the candidates against the criteria and weight them.', '<b>Constraints</b> include geography, technology, schedules and time zones. For a virtual team, find the overlapping working hours first; if there are none, rotate the inconvenience.', '<b>Resources:</b> the team needs time released from their normal jobs, a budget and access to data.')
        + p('Success factors include a clear mission, support from management, defined roles, ground rules, and time for the work. A team that lacks any of these needs attention early.'),
    example_title='A second setting: a hospital',
    example=p('A hospital forms a team to cut discharge delays. Nurses, a pharmacist, a social worker, a bed coordinator and a physician are chosen because each controls part of the discharge. The pharmacist has the least availability, so a weekly 30-minute slot is agreed with the sponsor, and a delegate covers absences.')
        + h('The realistic mistake') + p('The team is filled with volunteers from one department.')
        + h('The correction') + p('Choose by the criteria. The process crosses departments, so the team must too.'),
    data=tbl('Site offsets from UTC, hours (%s)' % SIM, ['Site', 'Offset'], SITES) + p('Working day 09:00 to 17:00 local time.')
        + tbl('Candidates scored 1 (low) to 5 (high) (%s)' % SIM, ['Candidate', 'Process knowledge', 'Data skills', 'Credibility', 'Availability'], CAND) + p('Weights: process knowledge 0.35, data skills 0.25, credibility 0.25, availability 0.15.'),
    nums_intro='<p>Hours to one decimal; scores to two decimals. Overlap is the time when both sites are in their working day.</p>',
    nums=[num('n_o1', 'Shared working hours, Regina and Halifax', _ov[('Regina plant', 'Halifax office')], 0, 'Convert both working days to UTC and find the overlap.', 'h'), num('n_o2', 'Shared working hours, Regina and Rotterdam', _ov[('Regina plant', 'Rotterdam supplier')], 0, '', 'h'), num('n_o3', 'Shared working hours, Halifax and Rotterdam', _ov[('Halifax office', 'Rotterdam supplier')], 0, '', 'h'), num('n_o4', 'Shared working hours, Rotterdam and Pune', _ov[('Rotterdam supplier', 'Pune supplier')], 0, '', 'h'), num('n_c1', 'Weighted score, Process owner, warehouse', _cs[0], 0.006, ''), num('n_c2', 'Weighted score, Finance analyst', _cs[1], 0.006, ''), num('n_c3', 'Weighted score, Order desk lead', _cs[2], 0.006, ''), num('n_c4', 'Weighted score, IT analyst', _cs[3], 0.006, '')],
    checked='overlaps %s; candidate scores %s.' % ({'%s/%s' % k: v for k, v in _ov.items()}, _cs),
    decide=('dd', 'Regina and Pune have no shared working hours. What is a fair approach?', [('a', 'A. Hold the meeting at 07:00 Regina time every week and ask only Pune to adjust.'), ('b', 'B. Rotate the meeting time so no site always takes the inconvenient slot, and keep most work asynchronous.'), ('c', 'C. Drop the Pune member.')], 'b',
            {'a': 'One site carries the burden every week.', 'b': 'Right.', 'c': 'You lose the expertise you needed.'}),
    write=('Four or five sentences. Which members do you recommend for the four seats, and how will you run meetings across the time zones?',
           p('\u201cI recommend the warehouse process owner (highest process knowledge), the order desk lead (strong credibility), the finance analyst and the IT analyst for data. Regina and Halifax share six hours, so core meetings go there, with a rotating slot once a month for the suppliers (Rotterdam overlaps Halifax by three hours and Regina by one). Between meetings the team works from a shared log, and every decision is written down so members who miss a meeting can review it.\u201d'),
           rub3(('r1', 'Selects by the criteria', ('No', 'Partly', 'Yes, with scores')), ('r2', 'Handles the time zones', ('No', 'Mentioned', 'Specific')), ('r3', 'Includes a way to include absent members', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Team roster.', cols=['Name or role', 'Team role', 'Why chosen', 'Time released', 'Backup'], rows=6, req=4),
    check=[('A team with members in different places is:', [('a', 'A virtual team.'), ('b', 'An informal team.'), ('c', 'A self-managed team.')], 'a', {'a': 'Right.', 'b': 'Informality is about a charter.', 'c': 'No.'}),
           ('A process improvement team is usually:', [('a', 'Cross-functional.'), ('b', 'One department.'), ('c', 'Self-managed.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Which is a selection criterion?', [('a', 'Knowledge of the process.'), ('b', 'Seniority only.'), ('c', 'Who volunteered first.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('A formal team usually has:', [('a', 'A charter and management support.'), ('b', 'No goals.'), ('c', 'Fluid membership.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'That is informal.'}),
           ('To find shared hours across sites, first:', [('a', 'Convert each working day to the same time scale.'), ('b', 'Ask the sponsor.'), ('c', 'Pick the busiest site.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Draft the roster for your next project with the criteria and weights you would use. Share it with your sponsor.',
    review='Which criterion did you weight highest, and did your sponsor agree?',
    terms=[('Formal team', 'A team with a charter and management support.'), ('Cross-functional team', 'Members from several functions.'), ('Virtual team', 'Members in different places.'), ('Self-managed team', 'Owns daily work and its decisions.')])

# ================================================================ III.B facilitation
SURV = {'Trust': [2, 3, 2, 4, 3, 2], 'Healthy conflict': [3, 3, 4, 3, 4, 3], 'Commitment': [4, 4, 3, 4, 5, 4], 'Accountability': [4, 3, 4, 3, 4, 4], 'Results focus': [4, 4, 5, 4, 4, 5]}
_m = {k: st.mean(v) for k, v in SURV.items()}; _low = min(_m, key=_m.get)
_att, _hrs, _rate, _wk = 8, 1.5, 55, 12
_mc = _att * _hrs * _rate; _mt = _mc * _wk; _mt2 = 5 * 1.0 * _rate * _wk
assert _low == 'Trust' and _mc == 660 and _mt == 7920 and _mt2 == 3300
add(key=('III', 'B'), slug='facilitate-the-team', title='Facilitating the team: motivation, stages and communication', level='Apply', minutes=50,
    summary='Read a team survey against the five dysfunctions, price a meeting schedule, and write a communication plan.',
    hook='Everyone attends. Nothing changes.',
    scenario='A Prairie Works team has met weekly for a month. Attendance is good, but decisions are not made and people do not own their actions. The Black Belt ran a short survey and wants to know what to work on first.',
    objective='Use a team survey and the five dysfunctions to decide what to address first, describe the stages of team development, identify demotivating factors, price meetings and write a communication plan. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('A facilitator\u2019s job is to help the team get its work done, not to do it. Facilitation fails when it is all process and no content, when the facilitator takes sides, and when meetings are held because the calendar says so.')
        + ul('<b>Tuckman stages:</b> forming (polite, unsure), storming (conflict over roles and approach), norming (agreeing how to work), performing (productive), adjourning. A team can move back when members or goals change.', '<b>The five dysfunctions:</b> absence of trust, fear of conflict, lack of commitment, avoidance of accountability, inattention to results. Each builds on the one before, so trust comes first.', '<b>Demotivators:</b> constantly changing scope, unclear roles, no support from management, personality clashes, a workload that ignores the team\u2019s other jobs, and no recognition.', '<b>Recognition and rewards:</b> recognition costs little and works best when it is specific and timely. Monetary rewards need clear rules to avoid resentment.')
        + h('Communication') + p('A communication plan lists what is communicated, to whom, by whom, how, and when. Ongoing communication matters throughout the project, and lack of it is a common cause of failure. Include a way for people to respond.')
        + p('Meetings have a cost. Count attendees \u00d7 hours \u00d7 an average loaded hourly rate, and ask whether each meeting needs all of them.'),
    example_title='A second setting: a nursing unit',
    example=p('A unit team rates \u201cwe say what we think in meetings\u201d at 2.1 of 5, but \u201cwe are committed to the plan\u201d at 4.0. The lack of open discussion means the commitment is probably shallow. The facilitator builds in a round where each person gives a concern before decisions.')
        + h('The realistic mistake') + p('The facilitator tries to fix accountability with a tracking sheet.')
        + h('The correction') + p('The lowest scores sit upstream (trust, conflict). Start there.'),
    data=tbl('Team survey, 1 (disagree) to 5 (agree), six members (%s)' % SIM, ['Dysfunction (as positive statement)', 'M1', 'M2', 'M3', 'M4', 'M5', 'M6'], [(k, *v) for k, v in SURV.items()]) + p('Weekly meeting: 8 people, 1.5 hours, loaded rate $55 an hour, 12 weeks. An alternative: 5 people for 1 hour.'),
    nums_intro='<p>Averages to two decimals; costs in dollars.</p>',
    nums=[num('n_m1', 'Average score, Trust', round(_m['Trust'], 2), 0.006, ''), num('n_m2', 'Average score, Healthy conflict', round(_m['Healthy conflict'], 2), 0.006, ''), num('n_m3', 'Average score, Results focus', round(_m['Results focus'], 2), 0.006, ''), num('n_mc', 'Cost of one weekly meeting, $', _mc, 0, 'Attendees \u00d7 hours \u00d7 rate.'), num('n_mt', 'Cost of the 12-week schedule, $', _mt, 0, ''), num('n_mt2', 'Cost of the alternative (5 people, 1 hour), $', _mt2, 0, ''), num('n_sv', 'Saving by the alternative, $', _mt - _mt2, 0, '')],
    checked='averages %s; lowest: %s. Meeting cost $%d a week, $%d for 12 weeks; alternative $%d; saving $%d.' % ({k: round(v, 2) for k, v in _m.items()}, _low, _mc, _mt, _mt2, _mt - _mt2),
    decide=('dd', 'Trust scores lowest, and accountability is weak. Where should the facilitator start?', [('a', 'A. Build a tracking sheet for actions.'), ('b', 'B. Work on trust first: share concerns safely, agree ground rules, and show that mistakes can be discussed.'), ('c', 'C. Replace members.')], 'b',
            {'a': 'A sheet does not fix an upstream cause.', 'b': 'Right: the dysfunctions build on one another.', 'c': 'A last resort.'}),
    write=('Four or five sentences. Describe your plan for the next three meetings and one thing you will communicate to the sponsor.',
           p('\u201cMeeting 1: agree ground rules and run a round where each person names one concern. Meeting 2: make one real decision using that structure, and record who owns what. Meeting 3: review the decision and ask what made it easier or harder. I will tell the sponsor that the team is storming, which is normal, and that I am spending these meetings on trust before the data work so the analysis has buy-in. I will also shorten the meeting to five people for one hour on analysis weeks.\u201d'),
           rub3(('r1', 'Starts with the lowest-scoring cause', ('No', 'Mentioned', 'Yes with a plan')), ('r2', 'Links to team stage', ('No', 'Mentioned', 'Explained')), ('r3', 'Communicates to the sponsor', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Communication plan.', cols=['What', 'To whom', 'From whom', 'How', 'When', 'Feedback route'], rows=5, req=5),
    check=[('The first of Lencioni\u2019s dysfunctions is:', [('a', 'Absence of trust.'), ('b', 'Fear of conflict.'), ('c', 'Inattention to results.')], 'a', {'a': 'Right.', 'b': 'That is second.', 'c': 'That is last.'}),
           ('Storming is the stage where:', [('a', 'Members challenge roles and approach.'), ('b', 'Everyone agrees.'), ('c', 'The team disbands.')], 'a', {'a': 'Right.', 'b': 'That is norming.', 'c': 'That is adjourning.'}),
           ('Constantly changing scope is usually a sign to:', [('a', 'Revisit the charter with the sponsor.'), ('b', 'Add more meetings.'), ('c', 'Ignore it.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Effective recognition is:', [('a', 'Specific and timely.'), ('b', 'Saved for the end.'), ('c', 'Only monetary.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('A communication plan should include:', [('a', 'What, to whom, by whom, how, when and how people respond.'), ('b', 'Only the sponsor.'), ('c', 'The meeting minutes only.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Run a five-item anonymous survey on your team and read it against the five dysfunctions.',
    review='What did the lowest score surprise you with?',
    terms=[('Tuckman stages', 'Forming, storming, norming, performing, adjourning.'), ('Facilitator', 'Guides the process without taking sides.'), ('Groupthink', 'Agreement without real discussion.'), ('Communication plan', 'What, to whom, by whom, how and when.')])

# ================================================================ III.C dynamics
SPK = [('Anita', 24), ('Ben', 6), ('Carla', 4), ('Dev', 3), ('Eun', 11), ('Femi', 12)]
_tot = sum(m for _, m in SPK); _top = max(SPK, key=lambda t: t[1]); _fair = _tot / len(SPK); _topshare = 100 * _top[1] / _tot
_lowc = sum(1 for _, m in SPK if m < _fair / 2)
_int = [3, 5, 4, 6, 2]; _imean = st.mean(_int)
assert _tot == 60 and _top[0] == 'Anita' and _topshare == 40.0 and _fair == 10.0
add(key=('III', 'C'), slug='team-dynamics-and-conflict', title='Team dynamics: disruptive behaviour, conflict and intervention', level='Apply', minutes=45,
    summary='Use a speaking-time record to see participation, choose a conflict approach, and decide when and how to intervene.',
    hook='Who spoke, and who agreed with whom?',
    scenario='In a 60-minute meeting, the scribe recorded speaking time. One person spoke for forty percent of it, three people said almost nothing, and two members interrupted each other five times on average per meeting.',
    objective='Identify disruptive group and individual behaviours, choose among conflict approaches, describe coaching and mentoring, and decide when and how to intervene. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('Team problems rarely announce themselves. A simple record of participation turns an impression into a fact you can discuss. Intervention fails when it is public and personal, when the facilitator acts on one meeting, and when the team norms were never agreed.')
        + ul('<b>Group behaviours that disrupt:</b> groupthink, feuding, floundering, rushing to a decision, and unfocused discussion.', '<b>Individual behaviours:</b> dominating, withdrawing, derailing with tangents, negativity, and agreeing with whoever spoke last.', '<b>Techniques to include everyone:</b> silent writing first, round-robin, nominal group technique, and idea floating.', '<b>Conflict approaches:</b> avoid, accommodate, compromise, compete, collaborate. Collaboration aims for an outcome that works for both sides and is usually best for important issues. Competing is a win-lose and is sometimes needed for a safety issue.', '<b>Coaching and mentoring:</b> coaching builds a specific skill by feedback and practice. Mentoring is a longer relationship about career and judgment.')
        + h('Intervening') + p('Intervene when team norms are broken, when behaviour is hurting the work, or when the sponsor\u2019s rules are violated. Start with the least intrusive option: a process check, a pause, a private conversation. Refer to the team\u2019s own norms. Keep it about behaviour and its effect on the work, not about character.'),
    example_title='A second setting: a school staff team',
    example=p('A staff team spends 50% of its meeting time on one person\u2019s story about a past event. The chair says \u201cLet us park this and come back to the agenda\u201d, then speaks to the person afterwards to ask what they were hoping to achieve.')
        + h('The realistic mistake') + p('The chair corrects the person in front of the group.')
        + h('The correction') + p('Redirect to the agenda in the meeting, and have the private conversation after.'),
    data=tbl('Speaking time in one 60-minute meeting, minutes (%s)' % SIM, ['Member', 'Minutes'], SPK) + p('Interruptions counted in five meetings: %s.' % ', '.join(str(i) for i in _int)),
    nums_intro='<p>Percentages to one decimal.</p>',
    nums=[num('n_t', 'Total speaking time, minutes', _tot, 0, ''), num('n_f', 'Fair share per person if everyone spoke equally, minutes', _fair, 0, ''), num('n_s', 'Share of speaking time of the most frequent speaker, %', _topshare, 0.06, '', '%'), num('n_l', 'Number of members who spoke less than half of the fair share', _lowc, 0, 'Fewer than 5 minutes.'), num('n_i', 'Average interruptions per meeting', round(_imean, 1), 0.06, '')],
    checked='total %d; fair share %.1f; top speaker %s %.1f%%; %d members below half the fair share; interruptions mean %.1f.' % (_tot, _fair, _top[0], _topshare, _lowc, _imean),
    decide=('dd', 'One member dominates and three barely speak. What do you try first?', [('a', 'A. Tell the dominant member in front of everyone to stop talking.'), ('b', 'B. Introduce a round-robin or silent-writing step, and speak privately with the dominant member afterwards.'), ('c', 'C. Remove the quiet members.')], 'b',
            {'a': 'Public correction damages trust.', 'b': 'Right: change the process first, and keep the conversation private.', 'c': 'That loses their knowledge.'}),
    write=('Four or five sentences. Write what you would say privately to the member who spoke for 40% of the meeting.',
           p('\u201cI value your knowledge of the process, and the team relies on it. I noticed in Tuesday\u2019s meeting that you spoke for about 24 of 60 minutes while three colleagues spoke for under five each. I am worried we are missing their views. Could you help by holding your comments until two others have spoken, and by asking them what they think? I will also bring in a round-robin to make that easier.\u201d'),
           rub3(('r1', 'Describes behaviour and effect, not character', ('Judges the person', 'Mixed', 'Behaviour and effect')), ('r2', 'Uses a fact', ('No', 'General', 'The numbers')), ('r3', 'Asks for help and offers support', ('No', 'One', 'Both')))),
    form=dict(kind='table', caption='Meeting observation.', cols=['Member', 'Minutes spoken', 'Interruptions made', 'Behaviour observed', 'Technique to try'], rows=6, req=3),
    check=[('Which is a conflict approach that seeks a result good for both sides?', [('a', 'Collaborate'), ('b', 'Avoid'), ('c', 'Compete')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'Win-lose.'}),
           ('Groupthink is:', [('a', 'Agreement without real discussion.'), ('b', 'Too many ideas.'), ('c', 'A form of brainstorming.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Coaching differs from mentoring because coaching:', [('a', 'Builds a specific skill with feedback.'), ('b', 'Is only for executives.'), ('c', 'Lasts longer.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'Mentoring does.'}),
           ('The first intervention is usually:', [('a', 'The least intrusive one.'), ('b', 'Removing a member.'), ('c', 'Reporting to the sponsor.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Reference to team norms helps because:', [('a', 'The team agreed to them.'), ('b', 'They are legal.'), ('c', 'The facilitator wrote them alone.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='At your next meeting, record minutes spoken for each person. Share the result privately with your sponsor.',
    review='Was the pattern what you expected?',
    terms=[('Groupthink', 'Agreement without real discussion.'), ('Collaborate', 'Seek an outcome that works for both sides.'), ('Intervention', 'A facilitator step taken to redirect behaviour.'), ('Mentoring', 'A longer relationship about career and judgment.')])

# ================================================================ III.D training
PEOPLE = [('Ana', 3, 4), ('Bo', 2, 4), ('Cy', 1, 3), ('Di', 3, 3), ('Ed', 1, 4), ('Fay', 2, 3)]   # current, required (0-5)
_gaps = [(n, r - c) for n, c, r in PEOPLE]; _tg = sum(g for _, g in _gaps if g > 0); _n_gap = sum(1 for _, g in _gaps if g > 0)
PRE = [48, 52, 40, 55, 45, 50, 38, 60]; POST = [72, 78, 65, 80, 70, 75, 62, 85]
_gain = st.mean(b - a for a, b in zip(PRE, POST)); _lvl3 = 5 / 8
_cost_t = 8 * 16 * 55 + 4200; _benefit = 11500
_troi = 100 * (_benefit - _cost_t) / _cost_t
assert _tg == 9 and _n_gap == 5 and round(_gain, 3) == 24.875 and _cost_t == 11240, (_tg, _n_gap, _gain, _cost_t)
add(key=('III', 'D'), slug='plan-and-evaluate-training', title='Team training: needs, plan and evaluation', level='Apply', minutes=50,
    summary='Find the training gap, size a plan, and evaluate training at four levels.',
    hook='We trained them. Did it change anything?',
    scenario='Prairie Works wants eight supervisors trained in basic data collection before a project starts. The Black Belt must find who needs what, plan the course, and show whether it worked.',
    objective='Run a training needs assessment, build a training matrix and plan, use the ADDIE model, and evaluate with the four Kirkpatrick levels, including a simple training ROI. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('Training is an investment, so it should answer a gap that is real and be tested for results. It fails when training is the default answer to every problem, when content is chosen before the gap is known, and when evaluation stops at \u201cthey liked it\u201d.')
        + ul('<b>Needs assessment:</b> compare required skill with current skill for each person. Training closes a skill or knowledge gap. It does not fix a motivation or process problem.', '<b>Training matrix:</b> people down the side, skills across, current level against required level.', '<b>ADDIE:</b> analysis, design, development, implementation, evaluation, with evaluation feeding back into each step.', '<b>Training plan:</b> objectives, audience, content, delivery method (in person, online, on the job), schedule, resources, materials and evaluation.', '<b>Kirkpatrick levels:</b> 1 reaction (did they like it), 2 learning (did they gain knowledge), 3 behaviour (do they do it at work), 4 results (did the business measure move).')
        + p('Evaluate at several levels. A high score at level 1 says little about level 3. Pre- and post-tests show learning, a follow-up observation shows behaviour, and a business measure shows results. Include the cost of people\u2019s time.'),
    example_title='A second setting: a call centre',
    example=p('A call centre trains 20 agents in a new system. The post-test average rises from 55 to 82. Three months later, a spot check finds 11 of 20 use the new shortcuts. The team asks why the other nine do not, and finds the shortcut key is missing on older keyboards. That is a process fix, not more training.')
        + h('The realistic mistake') + p('The centre runs the course again.')
        + h('The correction') + p('Level 3 failed for a reason that training will not fix.'),
    data=tbl('Training matrix: skill level 0 to 5 in data collection (%s)' % SIM, ['Supervisor', 'Current', 'Required'], PEOPLE)
        + tbl('Pre- and post-test scores (%s)' % SIM, ['Participant', 'Pre', 'Post'], [(i + 1, a, b) for i, (a, b) in enumerate(zip(PRE, POST))]) + p('Three months later, 5 of the 8 participants were observed using the method at work. Cost: 8 people \u00d7 16 hours \u00d7 $55 plus $4,200 for materials and trainer. Measured benefit in the first year: $11,500.'),
    nums_intro='<p>Whole numbers except the averages and ROI.</p>',
    nums=[num('n_gp', 'Supervisors with a training gap (required above current)', _n_gap, 0, ''), num('n_tg', 'Total levels of gap across them', _tg, 0, 'Sum of required minus current where positive.'), num('n_gain', 'Average gain from pre to post test, points', round(_gain, 1), 0.06, 'Mean of the eight differences.'), num('n_l3', 'Share applying the method at work three months later, %', round(100 * _lvl3, 1), 0.06, '5 of 8.', '%'), num('n_c', 'Cost of the training, $', _cost_t, 0, '8 \u00d7 16 \u00d7 55 + 4,200.'), num('n_r', 'Training ROI, %', round(_troi, 1), 0.06, '(benefit \u2212 cost) / cost.', '%')],
    checked='%d supervisors have a gap (%d levels in all); mean gain %.1f; level 3: %.1f%%; cost $%s; ROI %.1f%%.' % (_n_gap, _tg, _gain, 100 * _lvl3, format(_cost_t, ','), _troi),
    decide=('dd', 'Post-test scores rose by 25 points, but only 5 of 8 use the method at work. What next?', [('a', 'A. Call the training a success.'), ('b', 'B. Find out why three do not use it (a barrier at work, support from their manager, or a gap in the content) before deciding on more training.'), ('c', 'C. Repeat the course.')], 'b',
            {'a': 'Learning without behaviour change is not the goal.', 'b': 'Right.', 'c': 'Repeating without a reason is unlikely to help.'}),
    write=('Four or five sentences. Report the evaluation of the course to the sponsor.',
           p('\u201cLearning was strong: the average test score rose about 25 points. Five of the eight supervisors use the method three months later, and the measured benefit in the first year is about $11,500 against a cost of $11,240, a return of about 2%. I will talk to the three who do not use it to see whether something at work blocks them. The return will improve if the other three apply it, and I will report again in three months.\u201d'),
           rub3(('r1', 'Reports more than one level', ('One', 'Two', 'Three or more')), ('r2', 'Honest about the return', ('Overstated', 'Stated', 'Stated with context')), ('r3', 'Plans the next step', ('None', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Training plan.', cols=['Objective', 'Audience', 'Method', 'Hours', 'Evidence it worked'], rows=4, req=4),
    check=[('Kirkpatrick level 3 measures:', [('a', 'Behaviour on the job.'), ('b', 'Reaction.'), ('c', 'Business results.')], 'a', {'a': 'Right.', 'b': 'That is level 1.', 'c': 'That is level 4.'}),
           ('ADDIE stands for:', [('a', 'Analysis, design, development, implementation, evaluation.'), ('b', 'Assess, decide, deliver, inspect, end.'), ('c', 'Aim, do, document, improve, evaluate.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Training is the right answer to:', [('a', 'A skill or knowledge gap.'), ('b', 'Every problem.'), ('c', 'A broken process.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('A training matrix compares:', [('a', 'Current and required skill by person.'), ('b', 'Costs by year.'), ('c', 'Courses by popularity.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Why include people\u2019s time in the cost?', [('a', 'It is often the largest cost.'), ('b', 'It is required.'), ('c', 'It is small.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Build a training matrix for your team on one skill. Count the gaps and decide what training would close them.',
    review='Was training the right answer for every gap?',
    terms=[('ADDIE', 'Analysis, design, development, implementation, evaluation.'), ('Training matrix', 'People against skills, current against required level.'), ('Kirkpatrick model', 'Four levels of evaluation: reaction, learning, behaviour, results.'), ('Needs assessment', 'Finding the gap between required and current skill.')])
