"""Master Black Belt deep lessons, batch M2 (Domain I, E and F: opportunities and pipeline). Original wording; invented Prairie Works data; every number is computed here."""
import itertools
from ymbc import *
LESSONS = []

# ================= I.E identify and qualify projects
CR = [('Business case tied to an objective', 0.25), ('Baseline data exist and are trusted', 0.20), ('Sponsor named and available', 0.20), ('Scope bounded and chartered', 0.15), ('Resources released in writing', 0.20)]
CAND = [('Splice scrap programme', (90, 60, 80, 70, 50)), ('Slitter changeover', (70, 90, 60, 80, 70)), ('Label automation', (95, 40, 90, 60, 60))]
QS = [round(sum(w * s for (_, w), s in zip(CR, sc)), 2) for _, sc in CAND]; PASS = 72
FUN = [('Ideas raised', 40, None), ('Pass the screen', None, 0.70), ('Fully qualified', None, 0.60), ('Approved', None, 0.80)]
n = 40.0; FN = [n]
for _, _, pr in FUN[1:]: n *= pr; FN.append(n)
SAV = 100 * (0.22 - 0.12) * 38000
assert QS == [71.0, 73.5, 70.75] and round(FN[-1], 2) == 13.44 and SAV == 380000, (QS, FN)
F_F = bars_svg('Ideas at each stage of the funnel', ['Raised', 'Screened', 'Qualified', 'Approved'], [round(x, 1) for x in FN], 'A funnel from 40 ideas to 28 screened, 16.8 qualified and 13.4 approved.', 'Ideas')
LE = (h('A case from the funnel: which ideas become projects?') + p('Forty ideas were raised at working sessions this quarter. Each passes a screen, a qualification check and an approval. The qualification checklist scores five items from 0 to 100 and a project must reach <b>%d</b> to be approved (%s).' % (PASS, SIM))
    + tbl('Qualification checklist weights', ['Item', 'Weight'], [(c, '%.2f' % w) for c, w in CR]) + tbl('Candidate ratings and score', ['Project'] + ['Item %d' % (i + 1) for i in range(5)] + ['Score', 'Result'], [(nm,) + sc + ('%.2f' % q, 'Qualified' if q >= PASS else 'Return for work') for (nm, sc), q in zip(CAND, QS)])
    + p('Only the slitter changeover qualifies, at <b>%.1f</b>. The splice programme is close at %.1f and fails on resources (50); label automation is strong on the business case and weak on the baseline (40). Returning them with a specific gap is cheaper than approving them. The funnel passes <b>%.1f</b> of 40 ideas (70 percent, then 60, then 80) to approval.' % (QS[1], QS[0], FN[-1])) + F_F
    + p('Why bother: if qualification cuts later failures from 22 to 12 per 100 projects, and a late failure wastes %s, the check saves <b>%s</b> for every 100 projects started.' % (money(38000), money(SAV)))
    + tbl('What a qualified project has', ['Element', 'Test'], [('Business case', 'A number finance accepts and an objective it serves'), ('Charter', 'Problem, scope, goal, team, dates, in one page'), ('Baseline', 'Measured with a definition everyone uses'), ('Tools used to define', 'Process map or value stream map, QFD, FMEA, critical-to-X as needed'), ('Approval path', 'Who says yes, on what evidence, by when')])
    + PRAC('Make the qualification score part of the entry gate to the ' + GFW + ' funnel. A return-for-work note with the failed item is a normal outcome, not a rejection.'))
GE = guided(('Step 1. Run a working session to raise ideas.|', ['Include people who do the work, and customers where possible.']), ('Step 2. Screen quickly.|', ['One page, five minutes per idea.']), ('Step 3. Score qualification with agreed weights.|', ['SUMPRODUCT of weights and ratings.']), ('Step 4. Return failures with the failed item named.|', ['The sponsor can fix a resource gap; a team cannot.']), ('Step 5. Count the funnel monthly.|', ['A stage that passes everything is not screening.']))
IE = indep('Weights 0.4, 0.3, 0.3 and a pass mark of 75. A project is rated 80, 70, 75. Does it qualify? What if the first weight is changed to 0.2 and the last to 0.5?', '<p>First: 0.4 &times; 80 + 0.3 &times; 70 + 0.3 &times; 75 = 32 + 21 + 22.5 = <b>75.5</b>, qualifies. Second: 0.2 &times; 80 + 0.3 &times; 70 + 0.5 &times; 75 = 16 + 21 + 37.5 = <b>74.5</b>, does not. The project sits on the line, so the weights decide: that is a conversation for the sponsor, not a verdict.</p>')
LESSONS.append(ML(('I', 'E'), 'identify-and-qualify-projects', 'Qualify projects before they are approved', 'Apply', 55,
    'Score candidates against a weighted qualification checklist, follow ideas through a funnel, and value the late failures that qualification prevents.',
    'Three good ideas, one real project',
    'The deployment office has 40 ideas and capacity for a handful of projects. Sponsors want yes or no. You are asked to qualify the candidates and explain the result.',
    'Score and qualify, count the funnel, and value qualification.', LE,
    'A second setting: a school district',
    p('A district gathers 25 ideas for improving bus punctuality. Twelve have no baseline data and five have no owner.') + h('The realistic mistake') + p('Approving the eight with the best stories and finding in month two that nobody has data.') + h('The correction') + p('Return each idea with its missing item. The two that return fixed are better projects.'),
    tbl('Ratings (%s)' % SIM, ['Project'] + ['Item %d' % (i + 1) for i in range(5)], [(nm,) + sc for nm, sc in CAND]) + p('Weights 0.25, 0.20, 0.20, 0.15, 0.20. Pass mark %d.' % PASS),
    [num('n_a', 'Score, splice scrap programme', QS[0], 0.006, 'Weighted sum, two decimals.'), num('n_b', 'Score, slitter changeover', QS[1], 0.006, 'Same.'), num('n_c', 'Score, label automation', QS[2], 0.006, 'Same.'), num('n_q', 'Candidates that qualify', 1, 0.01, 'Count scores of 72 or more.'), num('n_f', 'Ideas approved from 40 (one decimal)', round(FN[-1], 1), 0.06, '40 times 0.7 times 0.6 times 0.8.'), num('n_s', 'Saving per 100 projects (dollars)', SAV, 1, '100 times 0.10 times 38,000.')],
    'scores %s; funnel %s; saving %d.' % (QS, [round(x, 2) for x in FN], SAV),
    dd('Label automation scores 70.75 against a pass mark of 72, with a baseline rating of 40. What do you do?', ['Approve it: the business case is strongest.', 'Return it with a request for a trusted baseline, and resubmit.', 'Lower the pass mark to 70.'], 1, ['A weak baseline is the usual reason a project cannot show results.', 'Right.', 'Moving the mark to fit one project defeats it.']),
    ('Write four or five sentences to the sponsors: which project qualified, which did not and why, and what each sponsor must do.', '<p>\u201cThe slitter changeover qualifies at 73.5. The splice scrap programme scores 71.0 and fails on resources: please release the engineer\u2019s time in writing and resubmit. Label automation scores 70.75; its business case is strong but there is no trusted baseline, so I ask the sponsor to have the first month of data collected. Returning two is cheaper than starting them and stalling: at our rates qualification saves about $380,000 per 100 projects.\u201d</p>',
     RUB(('r1', 'States who qualified with scores', ('No', 'Partly', 'Yes')), ('r2', 'Names the failed item for each return', ('No', 'Vague', 'Specific')), ('r3', 'Gives each sponsor an action', ('No', 'Partly', 'Yes')))),
    dict(kind='table', caption='Qualification record.', cols=['Project', 'Score', 'Qualified?', 'Failed item', 'Action and owner'], rows=3, req=4),
    [mcq('A project is returned for work when:', ['It is unpopular', 'It fails a named qualification item', 'The team is new'], 1, ['No.', 'Right.', 'No.']),
     mcq('Why use a written weight for each item?', ['To make the decision repeatable and open', 'To avoid discussion', 'To guarantee approval'], 0, ['Right.', 'No.', 'No.']),
     mcq('A stage that passes every idea is:', ['Efficient', 'Not screening', 'Required'], 1, ['Not necessarily.', 'Right.', 'No.'])],
    'Take the last 10 ideas raised in your organization and score them on the five items. Report how many qualify and what the commonest failed item is.',
    'Which item failed most, and what would it cost to fix it at the source?',
    [('Qualification', 'Checking that a project is well defined before approval.'), ('Charter', 'A one-page statement of problem, scope, goal and team.'), ('Funnel', 'Stages that narrow ideas to approved projects.'), ('Baseline', 'The measured starting performance.')],
    GE, IE, DL('plan', 'qualification scores with SUMPRODUCT and the funnel arithmetic.')))

# ================= I.E stakeholders, intervention and creativity: force field
DRV = [('Customer pressure on delivery', 5), ('Cost of expediting', 4), ('New plant manager supports it', 3), ('Safety near misses at the slitter', 3)]
RST = [('Crews distrust past programmes', 4), ('Tight maintenance budget', 3), ('No access to downtime data', 3), ('Planner overload', 2)]
SD = sum(v for _, v in DRV); SR = sum(v for _, v in RST); NET = SD - SR
top = max(RST, key=lambda x: x[1]); SR2 = SR - top[1]; NET2 = SD - SR2
assert (SD, SR, NET, SR2, NET2) == (15, 12, 3, 8, 7) and top[0] == 'Crews distrust past programmes'
F_FF = bars_svg('Forces for and against, total score', ['Driving', 'Restraining', 'Restraining after the top one is addressed'], [SD, SR, SR2], 'Driving forces total 15 against restraining forces of 12; addressing the strongest restraint cuts it to 8.', 'Score')
LE2 = (h('A case from the project: who is for, who is against, and what do we do?') + p('A cross-functional project to re-sequence the coating schedule needs planners, operators and maintenance to change what they do. A force field analysis scores each force from 1 (weak) to 5 (strong) (%s).' % SIM)
    + tbl('Force field', ['Driving force', 'Score', 'Restraining force', 'Score'], [(d[0], d[1], r[0], r[1]) for d, r in zip(DRV, RST)] + [('Total', SD, 'Total', SR)]) + F_FF
    + p('The net is <b>+%d</b>: the change is favoured but narrowly. The largest restraint is <b>%s</b> (%d). Addressing it, for example with an operator on the design team and an honest review of what happened last time, cuts the restraint total to <b>%d</b> and lifts the net to <b>+%d</b>. Adding pressure on the driving side raises resistance; removing the restraint does not.' % (NET, top[0].lower(), top[1], SR2, NET2))
    + tbl('Matching intervention to situation', ['Situation', 'Intervention style that fits'], [('Stakeholder opposes and has power over resources', 'Meet one to one, listen, find the interest behind the objection, then negotiate scope'), ('Group is willing but unskilled', 'Coach with a short, practical example and a first win'), ('Two departments blame each other', 'Bring the data to both, agree facts, then agree one owner'), ('Team stuck on the same ideas', 'Creative tools: brainstorm, then SCAMPER or TRIZ prompts, then evaluate'), ('Project drifting at the second review', 'Intervene early with the sponsor on scope, resources or stop')])
    + p('<b>Creativity tools</b> separate two moves: diverge (many ideas, no judgement) and converge (select against criteria). Brainstorming, mind maps and SCAMPER support divergence; a decision matrix or multivoting supports convergence. Running both at once produces timid ideas.')
    + PRAC('Use the force field before every ' + GFW + ' gate review: if the net is below +3, the plan to remove the biggest restraint belongs in the gate pack.'))
GE2 = guided(('Step 1. List the forces for and against, with evidence.|', ['Interview, do not guess.']), ('Step 2. Score them 1 to 5 and total each side.|', ['Two people scoring separately often disagree; discuss the gaps.']), ('Step 3. Find the largest restraint.|', ['That is the first action.']), ('Step 4. Choose an intervention that fits the situation.|', ['Listen first when the opponent holds power.']), ('Step 5. Re-score after the action.|', ['A check that it worked.']))
IE2 = indep('Driving forces score 4, 3, 3 and restraining forces 5, 4, 2. What is the net, and what is it if the 5 is cut to 2?', '<p>Driving 10, restraining 11, net <b>&minus;1</b>: the change is not favoured. With the 5 cut to 2, restraining is 8 and the net is <b>+2</b>. The effort belongs on the largest restraint first.</p>')
LESSONS.append(ML(('I', 'E'), 'engage-stakeholders-and-intervene', 'Engage stakeholders and choose an intervention that fits', 'Analyze', 50,
    'Score forces for and against a change, find the restraint to act on first, and match an intervention style to the situation.',
    'More pressure made it worse',
    'A schedule change is stalled. The sponsor wants to push harder. You are asked to find what is really holding the change and say what to do.',
    'Total the forces, find the largest restraint, and choose an intervention.', LE2,
    'A second setting: a retail chain',
    p('A chain rolls out a new inventory count method. Store managers cite the extra hour of work; head office adds a bonus for compliance. Compliance falls.') + h('The realistic mistake') + p('Raising the driving force while the restraint, extra work, stays.') + h('The correction') + p('Cut the extra hour, for example by counting smaller areas each day, then re-score.'),
    tbl('Force field scores (%s)' % SIM, ['Driving', 'Score', 'Restraining', 'Score'], [(d[0], d[1], r[0], r[1]) for d, r in zip(DRV, RST)]),
    [num('n_d', 'Total driving score', SD, 0.01, 'Add.'), num('n_r', 'Total restraining score', SR, 0.01, 'Add.'), num('n_n', 'Net score', NET, 0.01, 'Driving minus restraining.'), num('n_r2', 'Restraining total after the largest is removed', SR2, 0.01, 'Subtract the largest.'), num('n_n2', 'Net after that action', NET2, 0.01, 'Recompute.')],
    'driving %d, restraining %d, net %d; after %d and %d.' % (SD, SR, NET, SR2, NET2),
    dd('The sponsor proposes a bonus for compliance. The largest restraint is crew distrust of past programmes. What do you advise?', ['Add the bonus; it increases the driving force.', 'Address distrust first, with crew members on the design team, and review the bonus afterward.', 'Ignore distrust; it will pass.'], 1, ['Pressure on the driving side tends to raise resistance.', 'Right.', 'Unaddressed distrust persists.']),
    ('Write four or five sentences to the sponsor: what the force field shows and what you will do first.', '<p>\u201cThe change is favoured by only three points: driving forces total 15 and restraining 12. The largest restraint is crew distrust from past programmes (4). I propose to seat two operators on the schedule design team and to review with them what went wrong last time. That would lower restraint to 8 and lift the net to 7. I would hold the bonus until we see the effect.\u201d</p>',
     RUB(('r1', 'States net and the biggest restraint', ('No', 'Partly', 'Yes')), ('r2', 'Chooses a fitting intervention', ('No', 'Vague', 'Specific')), ('r3', 'Gives a check on the effect', ('No', 'Mentions', 'Re-score')))),
    dict(kind='table', caption='Force field.', cols=['Force', 'Driving or restraining', 'Score', 'Action'], rows=8, req=3),
    [mcq('Pushing harder on driving forces usually:', ['Removes restraint', 'Can raise resistance', 'Has no effect'], 1, ['No.', 'Right.', 'No.']),
     mcq('Divergent thinking means:', ['Choosing the best idea', 'Generating many ideas without judging', 'Voting'], 1, ['That is convergent.', 'Right.', 'No.']),
     mcq('First action against an opponent who controls resources:', ['Go over their head', 'Listen to find the interest behind the objection', 'Wait'], 1, ['Risky.', 'Right.', 'Passive.'])],
    'Take a stalled change. Build the force field with evidence from at least three interviews and write the first action.',
    'Which restraint did you not know about before the interviews?',
    [('Force field analysis', 'Scoring driving and restraining forces for a change.'), ('Intervention', 'An action to change the course of a project or group.'), ('Divergent thinking', 'Generating many options before judging.'), ('SCAMPER', 'Prompts: substitute, combine, adapt, modify, put to other use, eliminate, reverse.')],
    GE2, IE2, DL('plan', 'the force field table with net score and the effect of removing the top restraint.')))

# ================= I.F pipeline creation and life cycle
ST_ = [('Idea', 60, 0.60), ('Screened', 36, 0.61), ('Qualified', 22, 0.64), ('Active', 14, 0.80), ('Complete', 11, None)]
WIP = 14; RATE = 1.4; LT = WIP / RATE
BEN_ = [('Qualified', 22, 0.64, 95000), ('Active', 14, 0.80, 95000)]
EV = sum(c * p_ * b for _, c, p_, b in BEN_)
AGE = [('P-04', 15, 'Milestone met'), ('P-09', 14, 'No milestone for 5 months'), ('P-12', 7, 'On plan'), ('P-15', 13, 'No milestone for 6 months'), ('P-18', 4, 'On plan')]
RET = [a for a in AGE if a[1] > 12 and 'No milestone' in a[2]]
assert round(LT, 1) == 10.0 and round(EV) == round(22 * .64 * 95000 + 14 * .8 * 95000) and len(RET) == 2
F_PL = bars_svg('Projects at each stage of the pipeline', [s[0] for s in ST_], [s[1] for s in ST_], 'Pipeline counts: 60 ideas, 36 screened, 22 qualified, 14 active and 11 completed over the period.', 'Projects')
LF = (h('A case from the pipeline: how long, and what is stale?') + p('The pipeline holds ideas at five stages (%s). Counts and the share that moves on are taken from the last twelve months.' % SIM)
    + tbl('Pipeline by stage', ['Stage', 'Projects now', 'Share that moves on'], [(s[0], s[1], ('%d%%' % round(100 * s[2])) if s[2] else '') for s in ST_]) + F_PL
    + p('There are %d active projects and about %.1f complete each month, so a project spends about <b>%.0f months</b> in the active stage by Little\u2019s law (work in process divided by completion rate). Expected completions from the qualified and active stages are %.1f &times; 0.64 plus %.1f &times; 0.80, or <b>%.1f projects</b>; at $95,000 each that is an expected <b>%s</b>.' % (WIP, RATE, LT, 22, 14, 22 * .64 + 14 * .8, money(EV)))
    + tbl('Age and status of active projects', ['Project', 'Months open', 'Status'], AGE)
    + p('Two projects are over twelve months old with no milestone for five months or more (%s). A rule to <b>retire or re-scope</b> stale projects frees people for ideas that are waiting. The pipeline must have an exit as well as an entrance.' % ' and '.join(a[0] for a in RET))
    + PRAC('Add an age and next-milestone column to your ' + GFW + ' register. Anything stale at two reviews in a row is re-scoped or stopped at the next gate.'))
GF = guided(('Step 1. Count projects by stage.|', ['One list, one definition of each stage.']), ('Step 2. Find the average time in the active stage.|', ['Little\u2019s law: work in process divided by completion rate.']), ('Step 3. Estimate expected completions and value.|', ['Count times pass rate times benefit.']), ('Step 4. Flag stale projects with a rule.|', ['Age and no milestone for two review periods.']), ('Step 5. Decide: re-scope, merge or retire.|', ['Say what the freed people do next.']))
IF = indep('A pipeline has 18 active projects and finishes 3 a month. What is the average time in the active stage? If 5 are stale and are retired, with throughput unchanged, what is it?', '<p>18 &divide; 3 = <b>6 months</b>. After retiring 5 stale projects, work in process is 13 and, if completions stay at 3 a month, the time falls to 13 &divide; 3 = <b>4.3 months</b>. If the stale projects were not completing anyway, completions are unaffected, so the active projects finish sooner.</p>')
LESSONS.append(ML(('I', 'F'), 'build-and-manage-the-pipeline', 'Create, age and retire a project pipeline', 'Create', 55,
    'Count a pipeline by stage, compute the time in the active stage with Little\u2019s law, value expected completions, and set a rule for stale projects.',
    'The pipeline nobody retired',
    'Fourteen projects are active and two have not moved in months. The steering group asks why new ideas wait so long. You are asked to design the pipeline controls.',
    'Count by stage, apply Little\u2019s law, estimate expected value, and write the retirement rule.', LF,
    'A second setting: a software team',
    p('A team has 40 features in progress and ships six a month. A feature takes about seven months to ship.') + h('The realistic mistake') + p('Starting more features to feel productive.') + h('The correction') + p('Limit work in process and retire stalled features. Time in system falls without anyone working faster.'),
    tbl('Pipeline counts (%s)' % SIM, ['Stage', 'Projects', 'Pass rate'], [(s[0], s[1], s[2] if s[2] else '') for s in ST_]),
    [num('n_lt', 'Months in the active stage (WIP over completions per month)', round(LT, 1), 0.06, '14 divided by 1.4.'), num('n_ex', 'Expected completions from qualified and active', round(22 * .64 + 14 * .8, 1), 0.06, 'Counts times rates.'), num('n_ev', 'Expected benefit (dollars)', round(EV), 1, 'Completions times 95,000.'), num('n_st', 'Stale projects to review', len(RET), 0.01, 'Over twelve months with no milestone.')],
    'LT %.1f; EV %.0f; stale %s.' % (LT, EV, [a[0] for a in RET]),
    dd('Two projects are 14 and 13 months old with no milestone for over five months. What is the right rule?', ['Leave them; they may finish.', 'Re-scope or retire them at the next gate unless the owner shows a dated plan.', 'Start more projects to compensate.'], 1, ['Stale work holds capacity.', 'Right.', 'It adds work in process.']),
    ('Write four or five sentences to the steering group: where the time goes, what is stale, and what rule you propose.', '<p>\u201cWith 14 active projects and 1.4 completions a month a project spends about 10 months in the active stage. Two of the 14, P-09 and P-15, have had no milestone in five or six months. I propose a rule: any project over twelve months old with no milestone for two review periods is re-scoped or retired unless its owner brings a dated plan. That frees two people, and the 22 qualified ideas wait less.\u201d</p>',
     RUB(('r1', 'Uses the pipeline numbers', ('No', 'Partly', 'Yes')), ('r2', 'Names the stale projects', ('No', 'Vague', 'Specific')), ('r3', 'Proposes a rule with an exit', ('No', 'Partly', 'Yes')))),
    dict(kind='table', caption='Pipeline register.', cols=['Project', 'Stage', 'Months open', 'Next milestone', 'Keep, re-scope or retire'], rows=6, req=4),
    [mcq('Little\u2019s law relates:', ['Cost, scope and time', 'Work in process, throughput and time in system', 'Mean and variance'], 1, ['No.', 'Right.', 'No.']),
     mcq('A pipeline that never retires projects:', ['Is healthy', 'Wastes capacity on stale work', 'Needs no rule'], 1, ['No.', 'Right.', 'No.']),
     mcq('Expected completions from a stage equal:', ['Count times pass rate', 'Count divided by pass rate', 'Count minus rate'], 0, ['Right.', 'No.', 'No.'])],
    'List your active projects with age and next milestone. Apply a retirement rule and report what it frees.',
    'Which project was hardest to retire, and what made it so?',
    [('Pipeline', 'The set of projects at all stages from idea to completion.'), ('Little\u2019s law', 'Work in process equals throughput times time in system.'), ('Retire', 'Formally stop a project and release its resources.'), ('Re-scope', 'Reduce a project to a smaller, achievable goal.')],
    GF, IF, DL('plan', 'stage counts, Little\u2019s law and the age and retire flags.')))

# ================= I.F regulatory impact and pipeline risk
MAND = ('Effluent monitoring upgrade (regulatory deadline)', 260000); BUD = 900000
CD = [('A Splice scrap programme', 220000, 600000, 0.80), ('B Label automation', 180000, 400000, 0.90), ('C New slitter line', 300000, 900000, 0.50), ('D Ergonomic packing', 150000, 330000, 0.70), ('E Coating control upgrade', 260000, 700000, 0.85)]
EVN = [p_ * b - c for _, c, b, p_ in CD]
REM = BUD - MAND[1]
best = max((s for r in range(len(CD) + 1) for s in itertools.combinations(range(len(CD)), r) if sum(CD[i][1] for i in s) <= REM), key=lambda s: sum(EVN[i] for i in s))
BV = sum(EVN[i] for i in best); BC = sum(CD[i][1] for i in best)
assert [round(x) for x in EVN] == [260000, 180000, 150000, 81000, 335000] and REM == 640000 and best == (0, 3, 4) and round(BV) == 676000 and BC == 630000
F_RK = bars_svg('Expected net value if funded, thousand dollars', [c[0].split(' ', 1)[0] for c in CD], [round(x / 1000) for x in EVN], 'Expected net values: A 260, B 180, C 150, D 81 and E 335 thousand dollars.', '$ thousand')
LF2 = (h('A case from the budget: a regulation comes first') + p('The plant has a budget of <b>%s</b>. A regulatory requirement, <b>%s</b>, costs %s and has a fixed deadline, so it is funded first. That leaves <b>%s</b> for five candidates (%s).' % (money(BUD), MAND[0].lower(), money(MAND[1]), money(REM), SIM))
    + tbl('Candidates and expected net value', ['Project', 'Cost', 'Benefit if it succeeds', 'Chance of success', 'Expected net value'], [(c[0], money(c[1]), money(c[2]), '%.0f%%' % (100 * c[3]), money(e)) for c, e in zip(CD, EVN)]) + F_RK
    + p('Expected net value is chance of success times benefit, minus cost. The best set that fits %s is <b>%s</b>, costing %s with an expected net value of <b>%s</b>. Note that the largest nominal benefit (C, the new line) is not in the set: at 50 percent chance it is the weakest per dollar.' % (money(REM), ', '.join(CD[i][0].split(' ', 1)[0] for i in best), money(BC), money(BV)))
    + tbl('Risk tools for the pipeline', ['Tool', 'Use'], [('Risk register by project', 'Likelihood, impact, owner and response for each risk'), ('Probability of success', 'Adjusts benefit for execution and technical risk'), ('Portfolio view', 'Shows concentration: one supplier, one shift, one site'), ('Regulatory calendar', 'Fixed dates and penalties; funded before optional work'), ('Stage-gate evidence', 'Risk reduced at each gate before more money is committed')])
    + p('Regulation changes the arithmetic in two ways: some work becomes mandatory and takes capacity first, and the cost of delay can be a fine or a shutdown. Treat the deadline as a constraint, not as one more candidate.')
    + PRAC('List regulatory dates beside the ' + GFW + ' gate calendar. If a gate date falls after a compliance date, escalate at once.'))
GF2 = guided(('Step 1. Fund the mandatory work first.|', ['Subtract it from the budget.']), ('Step 2. Compute expected net value for each candidate.|', ['Chance times benefit minus cost.']), ('Step 3. Find the best set under the remaining budget.|', ['With five candidates, try every combination in a table.']), ('Step 4. Check concentration and dependencies.|', ['Two projects needing the same engineer cannot both start.']), ('Step 5. Record what you did not fund and why.|', ['A short note protects the decision.']))
IF2 = indep('Budget $500,000 after mandatory work. Candidates: X costs 200,000, benefit 450,000, chance 0.8; Y costs 300,000, benefit 700,000, chance 0.6; Z costs 250,000, benefit 500,000, chance 0.9. Which set has the best expected net value?', '<p>EV: X = 360,000 &minus; 200,000 = <b>160,000</b>; Y = 420,000 &minus; 300,000 = <b>120,000</b>; Z = 450,000 &minus; 250,000 = <b>200,000</b>. Sets within $500,000: X+Y = 500,000 &rarr; 280,000; X+Z = 450,000 &rarr; <b>360,000</b>; Y alone 120,000; Z+Y = 550,000 over budget. Best: <b>X and Z</b>, expected net value $360,000.</p>')
LESSONS.append(ML(('I', 'F'), 'risk-and-regulation-in-the-pipeline', 'Fund the pipeline with regulation and risk in the arithmetic', 'Evaluate', 55,
    'Fund mandatory regulatory work first, compute expected net value with a chance of success, and find the best set of projects under a budget.',
    'The new line looked best until we asked how likely it was',
    'A budget meeting has five candidates and a regulatory item with a fixed deadline. You are asked which set to fund and to defend it against the largest nominal benefit.',
    'Subtract mandatory work, compute expected net value, and choose the best set.', LF2,
    'A second setting: a chemical plant',
    p('A plant must install a new vapour recovery unit by a regulatory date. It will cost 40 percent of the year\u2019s improvement budget.') + h('The realistic mistake') + p('Treating it as one more candidate and ranking it against optional projects.') + h('The correction') + p('Fund it first, recompute what is left, and rank the optional work against the smaller budget.'),
    tbl('Candidates (%s)' % SIM, ['Project', 'Cost', 'Benefit', 'Chance'], [(c[0], money(c[1]), money(c[2]), '%.2f' % c[3]) for c in CD]) + p('Budget %s; mandatory item %s.' % (money(BUD), money(MAND[1]))),
    [num('n_rem', 'Budget left after the mandatory item (dollars)', REM, 1, 'Subtract.'), num('n_ea', 'Expected net value, A (dollars)', round(EVN[0]), 1, 'Chance times benefit minus cost.'), num('n_ee', 'Expected net value, E (dollars)', round(EVN[4]), 1, 'Same.'), num('n_ec', 'Expected net value, C (dollars)', round(EVN[2]), 1, 'Same.'), num('n_bv', 'Best set: total expected net value (dollars)', round(BV), 1, 'A, D and E.'), num('n_bc', 'Best set: total cost (dollars)', BC, 1, 'Add the costs.')],
    'EV %s; best %s; value %.0f; cost %d.' % ([round(x) for x in EVN], best, BV, BC),
    dd('The CEO prefers the new slitter line (C) because it has the largest benefit. What do you advise?', ['Fund C: the benefit is $900,000.', 'Do not fund C: at 50 percent chance it returns an expected $150,000, less than A, D or E per dollar.', 'Fund C and drop the regulatory item.'], 1, ['The nominal benefit ignores the chance.', 'Right.', 'The regulatory item cannot be dropped.']),
    ('Write four or five sentences to the budget group: the set you recommend, what it costs, what it returns, and what you left out.', '<p>\u201cAfter the $260,000 regulatory item, $640,000 remains. I recommend A, D and E at $630,000, with an expected net value of $676,000. The new slitter line (C) has the largest nominal benefit, $900,000, but only a 50 percent chance, so its expected net value is $150,000 and it does not fit with A and E. I left out B and C. I suggest we revisit C when a pilot has reduced the technical risk.\u201d</p>',
     RUB(('r1', 'Funds mandatory work first', ('No', 'Mentions', 'Yes with numbers')), ('r2', 'Uses expected value for the choice', ('No', 'Partly', 'Yes')), ('r3', 'Says what was left out and why', ('No', 'Vague', 'Specific')))),
    dict(kind='table', caption='Funding decision.', cols=['Project', 'Cost', 'Chance', 'Expected net value', 'Fund?'], rows=5, req=4),
    [mcq('Expected net value equals:', ['Benefit minus cost', 'Chance times benefit minus cost', 'Cost divided by benefit'], 1, ['Ignores chance.', 'Right.', 'No.']),
     mcq('A regulatory deadline is best treated as:', ['One more candidate', 'A constraint funded first', 'A risk to ignore'], 1, ['No.', 'Right.', 'No.']),
     mcq('A large nominal benefit with a low chance of success:', ['Is always best', 'May have a lower expected value than a smaller sure benefit', 'Is free of risk'], 1, ['No.', 'Right.', 'No.'])],
    'List your candidate projects with cost, benefit and your honest chance of success. Find the best set under your budget and compare it with the ranking by nominal benefit.',
    'Did the ranking change when you used expected value, and who needed convincing?',
    [('Expected net value', 'Chance of success times benefit, minus cost.'), ('Mandatory project', 'Work required by law or contract, with a fixed date.'), ('Pipeline risk', 'Risk that affects the set of projects, not only one.'), ('Concentration risk', 'Too much depending on one person, supplier or site.')],
    GF2, IF2, DL('plan', 'expected net value for each candidate and the best set under the budget.')))
