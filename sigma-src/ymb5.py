"""Master Black Belt deep lessons, batch M5 (Domain III, Project Portfolio Management). Original wording; invented Prairie Works data; every number is computed here."""
from ymbc import *
LESSONS = []

# ================= III.A project management principles and life cycle: PERT and risk
ACT = {'A': (3, 5, 9), 'B': (4, 6, 10), 'C': (2, 3, 6), 'D': (5, 8, 14), 'E': (2, 4, 6)}
EXPD = {k: (o + 4 * m + p_) / 6 for k, (o, m, p_) in ACT.items()}; VARD = {k: ((p_ - o) / 6) ** 2 for k, (o, m, p_) in ACT.items()}
PATHS = {'A-B-D-E': ['A', 'B', 'D', 'E'], 'A-C-D-E': ['A', 'C', 'D', 'E']}
PM = {k: sum(EXPD[a] for a in v) for k, v in PATHS.items()}; CRIT = max(PM, key=PM.get); MU = PM[CRIT]
SD = float(np.sqrt(sum(VARD[a] for a in PATHS[CRIT]))); SLK = PM['A-B-D-E'] - PM['A-C-D-E']
PR27 = float(ss.norm.cdf((27 - MU) / SD)); PR25 = float(ss.norm.cdf((25 - MU) / SD))
assert CRIT == 'A-B-D-E' and round(MU, 2) == 24.17 and round(SD, 2) == 2.17 and round(SLK, 1) == 3.0 and round(PR27, 3) == 0.905 and round(PR25, 2) == 0.65, (MU, SD, PR27, PR25)
F_PE = bars_svg('Expected duration by activity, weeks', list(EXPD), [round(v, 2) for v in EXPD.values()], 'Expected weeks: A 5.33, B 6.33, C 3.33, D 8.5 and E 4.', 'Weeks')
L = (h('A case from the plan: when will it finish, and how sure are we?') + p('A line upgrade has five activities (%s). A and then B or C feed D, which feeds E. Each has an optimistic, most likely and pessimistic duration in weeks.' % SIM)
    + tbl('Three-point estimates', ['Activity', 'Optimistic', 'Most likely', 'Pessimistic', 'Expected (O + 4M + P) / 6', 'Variance ((P &minus; O) / 6)<sup>2</sup>'], [(k, o, m, p_, '%.2f' % EXPD[k], '%.2f' % VARD[k]) for k, (o, m, p_) in ACT.items()]) + F_PE
    + p('Path A-B-D-E is <b>%.2f weeks</b> and A-C-D-E is %.2f, so the <b>critical path is A-B-D-E</b> and C has <b>%.1f weeks of slack</b>. The critical path variance is %.2f, so the standard deviation is <b>%.2f weeks</b>. The chance of finishing within 27 weeks is the normal probability of a z of (27 &minus; %.2f) / %.2f = %.2f, or <b>%.1f percent</b>; within 25 weeks it is <b>%.0f percent</b>. A date promised at the expected value has about a coin-flip chance.' % (MU, PM['A-C-D-E'], SLK, SD ** 2, SD, MU, SD, (27 - MU) / SD, 100 * PR27, 100 * PR25))
    + tbl('Life-cycle phases and the question each answers', ['Phase', 'Question', 'Output'], [('Initiation', 'Is it worth doing and who owns it?', 'Charter, sponsor, objectives'), ('Planning', 'What, when, who, how much, what could go wrong?', 'Scope, schedule, budget, risk register, communication plan'), ('Execution', 'Is the work being done to plan?', 'Deliverables, status, issues'), ('Control', 'Are we on track, and if not what do we change?', 'Variance reports, corrective actions'), ('Closure', 'What did we deliver and learn?', 'Acceptance, handover, lessons learned')])
    + p('A Master Black Belt oversees critical projects against scope, goals, time, cost, quality, people, communication and risk. The test is whether a date has an honest probability behind it. Replace \u201cwe will be done in week 24\u201d with \u201cweek 27 at about 90 percent\u201d.')
    + PRAC('Put the finish probability beside the date in every ' + GFW + ' gate pack, and add the slack of the second path so people see where the watch is needed.'))
G = guided(('Step 1. List activities and dependencies.|', ['Draw the network before estimating.']), ('Step 2. Get three estimates for each.|', ['Optimistic, most likely, pessimistic, from the people who will do the work.']), ('Step 3. Compute expected time and variance.|', ['(O + 4M + P) / 6, and ((P minus O) / 6) squared.']), ('Step 4. Find the critical path and slack.|', ['The longest path; slack on the others.']), ('Step 5. State the finish date with a probability.|', ['Normal approximation on the critical path.']))
I = indep('A path has expected 20 weeks and variance 9. What is the chance of finishing in 23 weeks? In 17?', '<p>SD = 3. z = (23 &minus; 20) / 3 = 1.0, probability <b>84.1 percent</b>. z = (17 &minus; 20) / 3 = &minus;1.0, probability <b>15.9 percent</b>.</p>')
LESSONS.append(ML(('III', 'A'), 'plan-with-three-point-estimates', 'Give a project date an honest probability', 'Analyze', 55,
    'Compute expected durations and variances, find the critical path and slack, and state a finish date with a probability.',
    'The date was the expected value, and everyone treated it as a promise',
    'A sponsor wants to announce a start-up date. The plan shows 24 weeks. You are asked how sure you are and which tasks to watch.',
    'Compute the critical path, its standard deviation and the finish probabilities.', L,
    'A second setting: a hospital renovation',
    p('A ward renovation shows 40 weeks. The critical path standard deviation is 4 weeks, so the chance of 40 weeks is 50 percent and of 44 weeks 84 percent.') + h('The realistic mistake') + p('Telling patients the ward opens in week 40.') + h('The correction') + p('Quote week 44 as the planning date, with week 40 as the target.'),
    tbl('Three-point estimates (%s)' % SIM, ['Activity', 'O', 'M', 'P'], [(k,) + v for k, v in ACT.items()]) + p('Network: A, then B or C in parallel, then D, then E.'),
    [num('n_ea', 'Expected duration of A (weeks)', round(EXPD['A'], 2), 0.006, 'Two decimals.'), num('n_ed', 'Expected duration of D (weeks)', round(EXPD['D'], 2), 0.006, 'Two decimals.'), num('n_cp', 'Critical path length (weeks)', round(MU, 2), 0.006, 'Sum along the longest path.'), num('n_sd', 'Critical path standard deviation (weeks)', round(SD, 2), 0.006, 'Square root of the sum of variances.'), num('n_sl', 'Slack on the other path (weeks)', round(SLK, 1), 0.06, 'Difference of the two paths.'), num('n_p', 'Chance of finishing within 27 weeks (percent)', round(100 * PR27, 1), 0.6, 'Normal probability, one decimal.')],
    'EXP %s; CP %.3f; SD %.3f; slack %.2f; P27 %.4f; P25 %.4f.' % ({k: round(v, 2) for k, v in EXPD.items()}, MU, SD, SLK, PR27, PR25),
    dd('The expected finish is 24.2 weeks and the sponsor wants to announce week 24. What do you advise?', ['Announce week 24.', 'Announce week 27 as the planning date at about 90 percent, with week 24 as the internal target.', 'Announce week 30 to be safe.'], 1, ['Week 24 is roughly a 47 percent chance.', 'Right.', 'Padding without a probability hides the information.']),
    ('Write four or five sentences for the sponsor: the date, its probability, and what to watch.', '<p>\u201cThe critical path is activities A, B, D and E, expected at 24.2 weeks with a standard deviation of 2.2. Week 24 is close to a coin-flip. I recommend we announce week 27, which is about a 90 percent chance, and keep 24 as the team target. Activity C has three weeks of slack and needs no extra watch; D has the widest range and should be reviewed weekly.\u201d</p>',
     RUB(('r1', 'Gives the date with a probability', ('No', 'Partly', 'Yes')), ('r2', 'Names the critical path', ('No', 'Vague', 'Yes with slack')), ('r3', 'Says what to watch', ('No', 'Mentions', 'Specific')))),
    dict(kind='table', caption='Schedule risk.', cols=['Activity', 'Expected', 'Variance', 'On critical path?', 'Slack'], rows=5, req=4),
    [mcq('Expected duration with three points is:', ['(O + M + P) / 3', '(O + 4M + P) / 6', '(P minus O) / 6'], 1, ['That is the simple mean.', 'Right.', 'That is the standard deviation.']),
     mcq('Slack on a path means:', ['It can slip without moving the finish', 'It is the critical path', 'It has no risk'], 0, ['Right.', 'No.', 'No.']),
     mcq('A date at the expected value has about:', ['100 percent chance', '50 percent chance', '10 percent chance'], 1, ['No.', 'Right.', 'No.'])],
    'Take a plan with a date. Get three-point estimates, compute the finish probability and quote a date with it.',
    'How much did the probability change the date you gave?',
    [('Critical path', 'The longest path through the activities; it sets the finish.'), ('Slack', 'Time an activity can slip without moving the finish.'), ('PERT estimate', 'Expected duration from three points.'), ('Variance', 'Square of the standard deviation.')],
    G, I, DL('portfolio', 'expected duration, variance, critical path and finish probability.')))

# ================= III.B cross-functional assessment and prioritization
PRJ = {'P1 Coater control upgrade': {'coater', 'slitter', 'labels'}, 'P2 Splice scrap programme': {'slitter', 'winding'}, 'P3 Label automation': {'labels', 'packing'}, 'P4 Slitter changeover': {'coater', 'slitter'}}
names = list(PRJ)
def jac(a, b): return len(PRJ[a] & PRJ[b]) / len(PRJ[a] | PRJ[b])
PAIRS = [(a, b, jac(a, b)) for i, a in enumerate(names) for b in names[i + 1:]]
TOPP = max(PAIRS, key=lambda x: x[2]); H1, H4 = 800, 600; MERGE = 0.35 * H4; RATE_H = 85
assert round(TOPP[2], 3) == 0.667 and (TOPP[0], TOPP[1]) == ('P1 Coater control upgrade', 'P4 Slitter changeover') and MERGE == 210 and MERGE * RATE_H == 17850
F_OV = bars_svg('Overlap between pairs of projects, percent of steps shared', ['%s / %s' % (a.split()[0], b.split()[0]) for a, b, _ in PAIRS], [round(100 * j, 1) for _, _, j in PAIRS], 'Overlap by pair: P1 with P4 66.7 percent; P2 with P4 33.3; P1 with P2 25; P1 with P3 25; P2 with P3 and P3 with P4 zero.', 'Percent')
L = (h('A case from the portfolio: which projects are really one?') + p('Four projects each name the process steps they will change (%s). The overlap between two projects is shared steps divided by all steps either touches.' % SIM)
    + tbl('Process steps touched', ['Project', 'Steps'], [(k, ', '.join(sorted(v))) for k, v in PRJ.items()]) + F_OV
    + p('<b>%s and %s</b> share two of three steps (%.1f percent). Both would redesign the slitter and the coater. Merging them lets one team own the design: if about 35 percent of the smaller project\u2019s %d hours is duplicated design, the saving is %.0f hours, or <b>%s</b> at %s an hour, and the risk of two incompatible changes falls.' % (TOPP[0], TOPP[1], 100 * TOPP[2], H4, MERGE, money(MERGE * RATE_H), money(RATE_H)))
    + h('Prioritizing by criticality, not by who asked first')
    + tbl('A criticality score', ['Criterion', 'Question'], [('Safety, legal, customer commitment', 'Must be done, or a penalty follows'), ('Strategic objective', 'Does it close a named gap?'), ('Value and chance of success', 'Expected net value'), ('Dependencies', 'Does something else wait for it?'), ('Capacity', 'Can the people be released now?')])
    + p('Prioritization is done by the group that owns the portfolio, using one score and one list. Executives and mid-level managers are engaged in a different way: executives are given a short list of options with a recommendation; mid-level managers, whose people supply the capacity, are asked early what they can release and when.')
    + PRAC('Keep an overlap matrix beside the ' + GFW + ' register and review it each quarter. Overlap above 50 percent triggers a merge discussion.'))
G = guided(('Step 1. List the steps, assets and people each project touches.|', ['Same vocabulary for every project.']), ('Step 2. Build the overlap table.|', ['Shared over total, by pair.']), ('Step 3. Flag pairs above the threshold.|', ['50 percent is a common starting point.']), ('Step 4. Decide: merge, sequence or keep apart.|', ['State the effect on hours and risk.']), ('Step 5. Re-rank the portfolio.|', ['By criticality, with capacity checked.']))
I = indep('Project X touches steps {a, b, c, d}; project Y touches {c, d, e}. Find the overlap and say what you would do if the threshold is 40 percent.', '<p>Shared steps: c, d = 2. All steps: a, b, c, d, e = 5. Overlap = <b>40.0 percent</b>. It is on the threshold, so review it: if both would change c and d, merge or sequence the work.</p>')
LESSONS.append(ML(('III', 'B'), 'overlap-and-prioritization', 'Find overlapping projects and prioritize by criticality', 'Evaluate', 50,
    'Compute overlap between pairs of projects, value a merge, and prioritize with a criticality score that executives and mid-level managers can both accept.',
    'Two teams, one slitter',
    'Two Black Belts have separate projects to redesign the same slitter. Nobody noticed until the pilot week. You are asked to find other overlaps and to say what to do.',
    'Compute pair overlap, value the merge, and write the prioritization rule.', L,
    'A second setting: a bank',
    p('Three projects change the account-opening form in different departments. Each pilots with a different version.') + h('The realistic mistake') + p('Letting each team finish its own pilot.') + h('The correction') + p('Merge the form design under one owner and run one pilot.'),
    tbl('Steps (%s)' % SIM, ['Project', 'Steps'], [(k, ', '.join(sorted(v))) for k, v in PRJ.items()]),
    [num('n_o14', 'Overlap P1 and P4 (percent)', round(100 * TOPP[2], 1), 0.06, 'Shared over all steps.'), num('n_o12', 'Overlap P1 and P2 (percent)', 25.0, 0.06, 'One shared step of four.'), num('n_o24', 'Overlap P2 and P4 (percent)', round(100 / 3, 1), 0.06, 'One of three.'), num('n_hrs', 'Hours saved by merging P1 and P4', MERGE, 0.6, '35 percent of 600.'), num('n_val', 'Value of the saving (dollars)', MERGE * RATE_H, 1, 'Hours times 85.')],
    'overlap %s; merge hours %.0f; value %.0f.' % ([(a[:2], b[:2], round(j, 3)) for a, b, j in PAIRS], MERGE, MERGE * RATE_H),
    dd('P1 and P4 overlap by 67 percent. P1 is led by the sponsor\u2019s favourite Black Belt. What do you do?', ['Leave both; the sponsor will be upset otherwise.', 'Propose a merge under one owner, with the data on duplicated design and the risk of conflicting changes.', 'Cancel P4.'], 1, ['Duplicated design is waste and risk.', 'Right.', 'Cancelling without analysis is premature.']),
    ('Write four or five sentences to the steering group: what overlaps, what it costs, and what you recommend.', '<p>\u201cP1 and P4 share two of three steps, 67 percent, and both change the slitter and the coater. About 210 hours of design, $17,850, is duplicated, and two designs could conflict at the pilot. I recommend merging them under one owner and re-planning the dates. The other pairs overlap by a third or less and can proceed. I will bring the merged charter next week.\u201d</p>',
     RUB(('r1', 'States the overlap with numbers', ('No', 'Partly', 'Yes')), ('r2', 'Gives the cost of leaving it', ('No', 'Vague', 'Specific')), ('r3', 'Recommends an action with a date', ('No', 'Partly', 'Yes')))),
    dict(kind='table', caption='Overlap matrix.', cols=['Pair', 'Shared steps', 'All steps', 'Overlap', 'Decision'], rows=6, req=4),
    [mcq('Overlap between two projects is:', ['Shared steps over steps either touches', 'Shared steps over the smaller project', 'Cost over time'], 0, ['Right.', 'Not this definition.', 'No.']),
     mcq('Who supplies the capacity to a project?', ['Mid-level managers', 'The sponsor alone', 'The Master Black Belt'], 0, ['Right: ask them early.', 'No.', 'No.']),
     mcq('A criticality score is:', ['One list agreed by the portfolio owner', 'A vote of each sponsor', 'A ranking by cost'], 0, ['Right.', 'No.', 'No.'])],
    'List your projects and the steps each touches. Build the overlap table and find the highest pair.',
    'What would have happened if the two teams had both piloted?',
    [('Scope overlap', 'Two projects changing the same steps or assets.'), ('Criticality', 'How important and urgent a project is to the organization.'), ('Dependency', 'A project that cannot finish before another.'), ('Mid-level manager', 'The layer that releases people to projects.')],
    G, I, DL('portfolio', 'the overlap matrix and merge saving.')))

# ================= III.B supply and demand management
DEM = [('Jan', 380), ('Feb', 520), ('Mar', 610), ('Apr', 560), ('May', 430), ('Jun', 360)]; SUP = 480
BL = []; b = 0
for _, d in DEM: b = max(0, b + d - SUP); BL.append(b)
PEAK = max(BL); TD = sum(d for _, d in DEM); TS = SUP * 6; UT = 100.0 * TD / TS
assert BL == [0, 40, 170, 250, 200, 80] and PEAK == 250 and TD == 2860 and TS == 2880 and round(UT, 1) == 99.3
F_SD = bars_svg('Backlog of belt hours at the end of each month', [m for m, _ in DEM], BL, 'Backlog hours: January 0, February 40, March 170, April 250, May 200, June 80.', 'Hours')
L = (h('A case from the portfolio: enough hours, in the wrong months') + p('The belts supply <b>%d hours</b> a month (4 belts, 120 hours each, %s). Project starts create demand in each month.' % (SUP, SIM))
    + tbl('Demand against supply', ['Month', 'Demand hours', 'Supply hours', 'Backlog at month end'], [(m, d, SUP, bl) for (m, d), bl in zip(DEM, BL)]) + F_SD
    + p('Total demand is %d against a supply of %d, <b>%.1f percent</b> utilization, which looks fine. But the backlog peaks at <b>%d hours in April</b> and does not clear until after June. A project waiting 250 hours of belt time is waiting about half a month more. The problem is timing, not total capacity.' % (TD, TS, UT, PEAK))
    + tbl('Levers on supply and demand', ['Lever', 'Effect', 'Cost'], [('Shift project starts earlier or later', 'Smooths demand', 'Delays some benefit'), ('Add contract belt hours for the peak', 'Raises supply for two months', 'Premium rate'), ('Split large projects into phases', 'Lowers the peak', 'Management overhead'), ('Pull Green Belt work to the troughs', 'Uses spare hours', 'Needs a ready pipeline'), ('Reject or defer low-priority starts', 'Cuts demand', 'Lost opportunity')])
    + p('Moving 130 hours of March work to January (which has 100 hours spare) and 30 to May cuts the peak backlog to zero in the plan. Forecasts need to be updated monthly because starts slip.')
    + PRAC('Draw the demand and supply bars for the next six months beside the ' + GFW + ' calendar, so a gate decision shows its effect on capacity.'))
G = guided(('Step 1. Forecast demand by month from start dates and phase hours.|', ['One line per project.']), ('Step 2. Set supply from belt availability.|', ['Allow for leave and training.']), ('Step 3. Compute the backlog month by month.|', ['Backlog = previous backlog plus demand minus supply, not below zero.']), ('Step 4. Find the peak and when it clears.|', ['That decides the lever.']), ('Step 5. Choose levers and recheck.|', ['Cost of each lever against the cost of delay.']))
I = indep('Supply 300 hours a month. Demand: 250, 380, 400, 280. Find the backlog at each month end and the peak.', '<p>Backlog: 0, 80, 180, 160. Peak <b>180 hours</b> in month 3. Total demand 1,310 against supply 1,200, so even the total is short by 110 hours: add supply, not just move starts.</p>')
LESSONS.append(ML(('III', 'B'), 'supply-and-demand-for-belt-hours', 'Balance belt hours against project demand', 'Create', 50,
    'Compute monthly backlog from demand and supply, find the peak, and choose levers that smooth it.',
    'Utilization of 99 percent and projects still waiting',
    'The portfolio looks fully loaded, but projects wait for belts every spring. You are asked to explain why and to propose a plan.',
    'Compute backlog, find the peak, and choose levers.', L,
    'A second setting: a hospital\u2019s improvement team',
    p('A team of five improvement staff supports 20 projects. Demand clusters in the budget season and drops in summer.') + h('The realistic mistake') + p('Hiring to the peak and leaving staff idle in summer.') + h('The correction') + p('Move optional work to summer and contract the peak hours.'),
    tbl('Demand hours (%s)' % SIM, ['Month', 'Demand'], DEM) + p('Supply %d hours a month.' % SUP),
    [num('n_ut', 'Utilization over six months (percent)', round(UT, 1), 0.06, 'Total demand over total supply.'), num('n_b3', 'Backlog at the end of March (hours)', BL[2], 0.6, 'Carry forward month by month.'), num('n_pk', 'Peak backlog (hours)', PEAK, 0.6, 'The largest.'), num('n_b6', 'Backlog at the end of June (hours)', BL[5], 0.6, 'Carry forward.'), num('n_td', 'Total demand (hours)', TD, 0.6, 'Add.')],
    'backlog %s; peak %d; util %.2f.' % (BL, PEAK, UT),
    dd('Demand totals 2,860 hours and supply 2,880, but the backlog peaks at 250. What do you do?', ['Do nothing: the totals balance.', 'Shift 130 hours of March starts to January and defer low-priority work, and consider contract hours for April.', 'Hire two full-time belts.'], 1, ['The totals hide the timing.', 'Right.', 'Hiring to the peak leaves idle staff.']),
    ('Write four or five sentences to the sponsor: the capacity picture and the plan.', '<p>\u201cDemand for the six months is 2,860 hours against 2,880 supplied, 99 percent, but the backlog reaches 250 hours in April and is not cleared by June. I propose to move 130 hours of March starts into January, where we have 100 spare, and to defer two low-priority starts to May. If April still shows more than 100 hours of backlog we will buy contract hours. I will update the forecast monthly.\u201d</p>',
     RUB(('r1', 'Shows the timing problem with numbers', ('No', 'Partly', 'Yes')), ('r2', 'Chooses levers with costs', ('No', 'Vague', 'Specific')), ('r3', 'Sets a review cadence', ('No', 'Mentions', 'Dated')))),
    dict(kind='table', caption='Capacity plan.', cols=['Month', 'Demand', 'Supply', 'Backlog', 'Lever'], rows=6, req=4),
    [mcq('Backlog at month end equals:', ['Demand minus supply', 'Previous backlog plus demand minus supply, never below zero', 'Supply over demand'], 1, ['Ignores the carry-over.', 'Right.', 'No.']),
     mcq('High overall utilization with a peak backlog shows:', ['A timing problem', 'Too much supply', 'No problem'], 0, ['Right.', 'No.', 'No.']),
     mcq('A lever that smooths demand is:', ['Shifting starts', 'Raising targets', 'Hiring to the peak'], 0, ['Right.', 'No.', 'Leaves idle time.'])],
    'Build a six-month demand forecast for your belts. Compute the backlog and the peak.',
    'Which lever cost least per hour of backlog removed?',
    [('Supply', 'Hours available to do project work.'), ('Demand', 'Hours the project work needs.'), ('Backlog', 'Hours waiting for capacity.'), ('Levelling', 'Smoothing demand over time.')],
    G, I, DL('portfolio', 'demand, supply and backlog with the peak month.')))

# ================= III.B monitoring, status communication and corrective action: earned value
BAC = 600000; PV = 0.55 * BAC; EVV = 0.50 * BAC; AC = 345000
CPI = EVV / AC; SPI = EVV / PV; EAC = BAC / CPI; VAC = BAC - EAC; CV = EVV - AC; SV = EVV - PV; TCPI = (BAC - EVV) / (BAC - AC)
assert round(CPI, 3) == 0.870 and round(SPI, 3) == 0.909 and round(EAC) == 690000 and round(VAC) == -90000 and round(TCPI, 3) == 1.176, (CPI, SPI, EAC, TCPI)
F_EV = bars_svg('Planned value, earned value and actual cost, thousand dollars', ['Planned value', 'Earned value', 'Actual cost'], [PV / 1000, EVV / 1000, AC / 1000], 'Planned value 330, earned value 300 and actual cost 345 thousand dollars.', '$ thousand')
L = (h('A case from the status review: behind and over budget, or just early spending?') + p('A project has a budget at completion of <b>%s</b>. At the review it should be 55 percent done (planned value %s), it is 50 percent done (earned value %s), and it has spent %s (%s).' % (money(BAC), money(PV), money(EVV), money(AC), SIM)) + F_EV
    + tbl('Earned value measures', ['Measure', 'Formula', 'Value', 'Reads'], [('Cost variance', 'EV &minus; AC', money(CV), 'Over budget by this much to date'), ('Schedule variance', 'EV &minus; PV', money(SV), 'Behind plan by this much work'), ('Cost performance index', 'EV / AC', '%.3f' % CPI, 'Each dollar spent earns 87 cents of work'), ('Schedule performance index', 'EV / PV', '%.3f' % SPI, 'Doing 91 percent of planned work'), ('Estimate at completion', 'BAC / CPI', money(EAC), 'If the cost trend continues'), ('Variance at completion', 'BAC &minus; EAC', money(VAC), 'Expected overrun'), ('To-complete index', '(BAC &minus; EV) / (BAC &minus; AC)', '%.3f' % TCPI, 'Needed efficiency for the rest to meet budget')])
    + p('The project is behind and over budget. To finish on budget it must earn <b>%.2f</b> dollars of work per dollar spent from now, against 0.87 so far: unlikely without a change. If the trend continues the final cost is <b>%s</b>, an overrun of <b>%s</b>.' % (TCPI, money(EAC), money(-VAC)))
    + tbl('Corrective action options', ['Option', 'Effect', 'Risk'], [('Reduce scope', 'Cuts the cost to complete', 'Value lost; needs sponsor approval'), ('Add resources', 'Recovers schedule', 'Costs more; learning curve'), ('Re-plan the remaining work', 'Resets the baseline honestly', 'Seen as moving the goalposts'), ('Recover the cause', 'Fixes the cause of the cost trend', 'Needs diagnosis first'), ('Stop the project', 'Avoids sunk-cost spending', 'Politics; lost partial value')])
    + p('Status goes to critical stakeholders in the same shape each time: where we are, what changed, the number, what we decide. A red status with no action is a complaint, not a status.')
    + PRAC('Show CPI and SPI at each ' + GFW + ' gate. Below 0.9 on either triggers a corrective action plan before more money is released.'))
G = guided(('Step 1. Fix the baseline: budget at completion and the plan by period.|', ['No baseline, no earned value.']), ('Step 2. Measure earned value from the work done.|', ['Percent complete times budget, from agreed milestones.']), ('Step 3. Compute the variances and indices.|', ['CPI = EV over AC; SPI = EV over PV.']), ('Step 4. Forecast the cost at completion.|', ['BAC over CPI if the trend continues.']), ('Step 5. Choose a corrective action and a date to check it.|', ['Name the owner.']))
I = indep('BAC $200,000. PV $120,000, EV $100,000, AC $130,000. Find CPI, SPI and EAC.', '<p>CPI = 100,000 / 130,000 = <b>0.769</b>; SPI = 100,000 / 120,000 = <b>0.833</b>; EAC = 200,000 / 0.769 = <b>$260,000</b>. Overrun $60,000 if the trend continues.</p>')
LESSONS.append(ML(('III', 'B'), 'monitor-with-earned-value-and-correct', 'Monitor a project with earned value and choose a corrective action', 'Evaluate', 55,
    'Compute cost and schedule variances and indices, forecast the final cost, and choose a corrective action with a date to check it.',
    'Spent 57 percent, done 50 percent',
    'A project review is tomorrow. The team will report that it is \u201con track\u201d. You are asked to look at the numbers and recommend a response.',
    'Compute earned value measures and choose a corrective action.', L,
    'A second setting: a construction fit-out',
    p('A fit-out has spent 60 percent of its budget with 45 percent complete. The contractor asks for more money.') + h('The realistic mistake') + p('Approving the extra money without finding the cause.') + h('The correction') + p('Compute CPI, find where the cost went, and agree a recovery with a check.'),
    tbl('Status data (%s)' % SIM, ['Item', 'Value'], [('Budget at completion', money(BAC)), ('Planned value', money(PV)), ('Earned value', money(EVV)), ('Actual cost', money(AC))]),
    [num('n_cpi', 'Cost performance index', round(CPI, 3), 0.0006, 'EV over AC.'), num('n_spi', 'Schedule performance index', round(SPI, 3), 0.0006, 'EV over PV.'), num('n_eac', 'Estimate at completion (dollars)', round(EAC), 10, 'BAC over CPI.'), num('n_vac', 'Variance at completion (dollars)', round(VAC), 10, 'BAC minus EAC.'), num('n_tc', 'To-complete performance index', round(TCPI, 3), 0.0006, '(BAC minus EV) over (BAC minus AC).')],
    'CPI %.4f; SPI %.4f; EAC %.0f; VAC %.0f; TCPI %.4f.' % (CPI, SPI, EAC, VAC, TCPI),
    dd('CPI is 0.87 and the to-complete index is 1.18. The team says it will catch up. What do you do?', ['Accept: they know the work.', 'Ask what has changed to lift efficiency from 0.87 to 1.18, and agree a corrective action with a check in a month.', 'Cancel the project.'], 1, ['A 35 percent efficiency jump needs a reason.', 'Right.', 'Cancelling needs more than this.']),
    ('Write four or five sentences for the steering group: the status, the forecast, and what you recommend.', '<p>\u201cThe project is 50 percent complete against 55 percent planned and has spent 345 thousand against 300 thousand of earned value. Cost performance is 0.87 and schedule performance 0.91. If the trend continues the project finishes at 690 thousand, 90 thousand over. To hold the budget the team would need an efficiency of 1.18 from now, which nothing in the plan supports. I recommend we diagnose the cost cause this week, re-plan the remaining work, and review again in a month.\u201d</p>',
     RUB(('r1', 'States status with indices', ('No', 'Partly', 'Yes')), ('r2', 'Forecasts the final cost', ('No', 'Mentions', 'Computes')), ('r3', 'Recommends action with a check', ('No', 'Vague', 'Specific')))),
    dict(kind='table', caption='Status report.', cols=['Measure', 'Value', 'Reading', 'Action'], rows=6, req=3),
    [mcq('CPI below 1 means:', ['Under budget', 'Over budget for the work done', 'Ahead of schedule'], 1, ['No.', 'Right.', 'No.']),
     mcq('EAC with the trend continuing is:', ['BAC times CPI', 'BAC over CPI', 'BAC minus AC'], 1, ['No.', 'Right.', 'No.']),
     mcq('A red status report with no action is:', ['Complete', 'A complaint, not a status', 'Required'], 1, ['No.', 'Right.', 'No.'])],
    'Take one live project. Compute CPI, SPI and EAC and write the status line you would send to the sponsor.',
    'What did the numbers say that the narrative did not?',
    [('Earned value', 'The budgeted value of work actually done.'), ('CPI', 'Earned value over actual cost.'), ('SPI', 'Earned value over planned value.'), ('Estimate at completion', 'Forecast of the final cost.'), ('Corrective action', 'A change to bring a project back toward its plan.')],
    G, I, DL('portfolio', 'earned value measures and the forecast.')))

# ================= III.C project portfolio financial tools: hard and soft dollars, activity-based costing
POOL = [('Setups', 360000, 'setups'), ('Material handling', 240000, 'moves')]
PRD = {'A (high volume)': dict(u=10000, setups=20, moves=50), 'B (low volume)': dict(u=4000, setups=60, moves=150)}
TU = sum(v['u'] for v in PRD.values()); TOTP = sum(p_[1] for p_ in POOL)
TRAD = {k: TOTP * v['u'] / TU / v['u'] for k, v in PRD.items()}
RS = POOL[0][1] / sum(v['setups'] for v in PRD.values()); RM = POOL[1][1] / sum(v['moves'] for v in PRD.values())
ABC = {k: (v['setups'] * RS + v['moves'] * RM) / v['u'] for k, v in PRD.items()}
SAV = [('Scrap reduced', 120000, 'Hard'), ('Overtime removed', 60000, 'Hard'), ('Hours of effort avoided, valued at $45', 108000, 'Soft'), ('Avoided price increase', 12000, 'Cost avoidance')]
HARD = sum(v for _, v, k in SAV if k == 'Hard'); TOTS = sum(v for _, v, _ in SAV)
assert round(TRAD['A (high volume)'], 2) == 42.86 and round(ABC['A (high volume)'], 2) == 15.0 and round(ABC['B (low volume)'], 2) == 112.5 and RS == 4500 and RM == 1200 and HARD == 180000 and TOTS == 300000
F_AB = bars_svg('Overhead cost per unit, dollars', ['A by volume', 'A by activity', 'B by volume', 'B by activity'], [round(TRAD['A (high volume)'], 2), round(ABC['A (high volume)'], 2), round(TRAD['B (low volume)'], 2), round(ABC['B (low volume)'], 2)], 'Overhead per unit: product A 42.86 by volume and 15.00 by activity; product B 42.86 by volume and 112.50 by activity.', '$ per unit')
L = (h('A case from the budget: what does a project really save, and what does a product really cost?') + p('A project claims <b>%s</b> a year (%s). Finance accepts only some of it as a budget change.' % (money(TOTS), SIM))
    + tbl('The claim, by type', ['Saving', 'Dollars', 'Type'], [(a, money(b), c) for a, b, c in SAV] + [('Total', money(TOTS), ''), ('Hard dollars', money(HARD), '%.0f%% of the claim' % (100 * HARD / TOTS))])
    + p('<b>Hard dollars</b> change a budget line: scrap and overtime go down and the cash is there. <b>Soft dollars</b> are real time or capacity but nothing leaves the budget unless someone uses the time or the people are redeployed. <b>Cost avoidance</b> is a price or cost that would have risen. Report the three separately and put only hard dollars in the forecast: <b>%s</b>, %.0f percent.' % (money(HARD), 100 * HARD / TOTS))
    + h('Costing: the volume product carries the overhead it does not cause')
    + p('Overhead of %s (setups %s, handling %s) is spread by units under a traditional method. Product A makes 10,000 units and B makes 4,000, so each gets <b>%s per unit</b>. But B causes 60 of 80 setups and 150 of 200 moves. Activity-based costing uses rates of %s a setup and %s a move: A costs <b>%s</b> a unit and B <b>%s</b>. B is not the profit it looked like.' % (money(TOTP), money(POOL[0][1]), money(POOL[1][1]), '$%.2f' % TRAD['A (high volume)'], money(RS), money(RM), '$%.2f' % ABC['A (high volume)'], '$%.2f' % ABC['B (low volume)'])) + F_AB
    + tbl('Budget and forecast habits that hold up', ['Practice', 'Why'], [('Zero-base the savings: only count what leaves a budget line', 'Finance trusts the total'), ('Update the forecast monthly from actuals', 'Errors compound if left'), ('Show a range for risky items', 'Honest about uncertainty'), ('Cost of poor quality as a link to the project savings', 'Same categories finance already knows')])
    + PRAC('Classify every saving as hard, soft or avoided before the ' + GFW + ' gate, and have finance sign the hard figure.'))
G = guided(('Step 1. List each claimed saving.|', ['One line each, with its source.']), ('Step 2. Classify: hard, soft, avoided.|', ['Ask: does a budget line fall?']), ('Step 3. Compute the hard total and share.|', ['Hard over claim.']), ('Step 4. For costing, find the activity rates.|', ['Pool over total driver count.']), ('Step 5. Cost each product by what it uses.|', ['Activities times rates, over units.']))
I = indep('Overhead $300,000 by setups only. Product X has 10 setups for 5,000 units; Y has 40 setups for 5,000 units. Find the overhead per unit by activity and by volume.', '<p>By volume: 300,000 / 10,000 = <b>$30</b> each. By setups: rate = 300,000 / 50 = $6,000; X = 60,000 / 5,000 = <b>$12</b>; Y = 240,000 / 5,000 = <b>$48</b>.</p>')
LESSONS.append(ML(('III', 'C'), 'hard-soft-dollars-and-activity-costing', 'Separate hard from soft dollars and cost products by what they use', 'Apply', 55,
    'Classify claimed savings as hard, soft or avoided, compute the hard share, and compare volume-based with activity-based product costs.',
    'Three hundred thousand claimed, one hundred and eighty accepted',
    'A project claims $300,000 and finance asks which part is real. A separate question asks why a low-volume product that looks profitable loses money.',
    'Classify savings, compute the hard share, and cost two products by activity.', L,
    'A second setting: a hospital',
    p('A project saves 3,000 nursing hours a year. The ward\u2019s budget does not change because the hours go to other patients.') + h('The realistic mistake') + p('Reporting 3,000 hours times the wage as a budget saving.') + h('The correction') + p('Report it as soft dollars, or capacity, and name what the hours will be used for.'),
    tbl('Savings claimed (%s)' % SIM, ['Saving', 'Dollars', 'Type'], [(a, money(b), c) for a, b, c in SAV]) + p('Overhead: setups %s; handling %s. Product A: 10,000 units, 20 setups, 50 moves. Product B: 4,000 units, 60 setups, 150 moves.' % (money(POOL[0][1]), money(POOL[1][1]))),
    [num('n_h', 'Hard dollars', HARD, 1, 'Scrap plus overtime.'), num('n_hs', 'Hard share of the claim (percent)', round(100 * HARD / TOTS), 0.6, 'Hard over total.'), num('n_tr', 'Overhead per unit by volume (dollars)', round(TRAD['A (high volume)'], 2), 0.006, 'Pool over total units.'), num('n_ra', 'Product A overhead per unit by activity (dollars)', round(ABC['A (high volume)'], 2), 0.006, 'Activities times rates over units.'), num('n_rb', 'Product B overhead per unit by activity (dollars)', round(ABC['B (low volume)'], 2), 0.006, 'Same.')],
    'hard %d; trad %.2f; ABC %.2f and %.2f; rates %.0f and %.0f.' % (HARD, TRAD['A (high volume)'], ABC['A (high volume)'], ABC['B (low volume)'], RS, RM),
    dd('Finance accepts $180,000 of the $300,000 claim. The sponsor wants the full amount reported to the board. What do you do?', ['Report $300,000.', 'Report $180,000 as hard, $108,000 as soft capacity with its use, and $12,000 as avoided cost.', 'Report $180,000 and drop the rest.'], 1, ['It mixes types and invites challenge.', 'Right.', 'Capacity and avoided cost are real but different.']),
    ('Write four or five sentences for finance: what is hard, what is soft, and how you will track it.', '<p>\u201cThe project claims $300,000 a year. $180,000 is hard: scrap down $120,000 and overtime down $60,000, both visible in budget lines. $108,000 is soft, 2,400 hours of effort I propose to redeploy to the second shift backlog, and $12,000 is avoided cost. I will report the hard figure monthly against the two budget lines and the soft hours against what they are used for.\u201d</p>',
     RUB(('r1', 'Separates hard, soft and avoided', ('No', 'Partly', 'Yes')), ('r2', 'Links hard dollars to budget lines', ('No', 'Vague', 'Specific')), ('r3', 'Says how it will be tracked', ('No', 'Mentions', 'Specific')))),
    dict(kind='table', caption='Savings classification.', cols=['Saving', 'Dollars', 'Hard, soft or avoided', 'Budget line', 'Finance agreed?'], rows=4, req=4),
    [mcq('Hard dollars are:', ['Savings that change a budget line', 'Any saving of time', 'Prices that did not rise'], 0, ['Right.', 'No.', 'No.']),
     mcq('Activity-based costing assigns overhead by:', ['Units made', 'The activities each product uses', 'Labour hours only'], 1, ['No.', 'Right.', 'No.']),
     mcq('A low-volume product with many setups under volume costing looks:', ['More expensive than it is', 'Cheaper than it is', 'Unchanged'], 1, ['No.', 'Right.', 'No.'])],
    'Take one project\u2019s savings claim. Classify each line and compute the hard share.',
    'How much of the claim would finance stand behind?',
    [('Hard dollars', 'Savings that reduce a budget line.'), ('Soft dollars', 'Value of time or capacity freed but not removed from a budget.'), ('Cost avoidance', 'A cost that would have risen but did not.'), ('Activity-based costing', 'Assigning overhead by the activities that cause it.')],
    G, I, DL('portfolio', 'hard and soft classification and the activity-based costing table.')))
