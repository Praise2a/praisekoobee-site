"""Black Belt deep lessons, batch B2 (Part III, team management): team formation, facilitation, dynamics and conflict, training.
Original wording, invented Prairie Works data. Every number in the text is computed here."""
import black_course
from ybc import *

# ================= III.A form the team: skill coverage, channels, capacity
SKILLS = ['Process knowledge', 'Statistics', 'Maintenance', 'Finance', 'Coating chemistry', 'Facilitation']
PEOPLE = [('Dana (line supervisor)', [3, 1, 1, 0, 1, 1], 0.30), ('Amir (process engineer)', [3, 2, 1, 0, 1, 0], 0.40), ('Lee (maintenance lead)', [2, 0, 3, 0, 0, 0], 0.20), ('Priya (finance analyst)', [0, 1, 0, 3, 0, 0], 0.10), ('Sam (Black Belt)', [1, 3, 0, 1, 0, 3], 0.50)]
COV = [max(p[1][i] for p in PEOPLE) for i in range(6)]; GAPS = [SKILLS[i] for i in range(6) if COV[i] < 2]
FTE = sum(p[2] for p in PEOPLE); CH = lambda n: n * (n - 1) // 2
assert GAPS == ['Coating chemistry']
F_CH = bars_svg('Communication channels by team size', ['3', '5', '7', '9', '12'], [CH(n) for n in (3, 5, 7, 9, 12)], 'Number of person-to-person channels for teams of 3, 5, 7, 9 and 12: %d, %d, %d, %d and %d. Channels grow much faster than the team.' % tuple(CH(n) for n in (3, 5, 7, 9, 12)), 'Channels')
L3A = (h('A case from the coating project: who is on the team, and is the skill there?') + p('Skills scored 0 (none) to 3 (expert) for five proposed members (%s).' % SIM)
    + tbl('Skill coverage', ['Person'] + SKILLS + ['Share of time'], [(n,) + tuple(s) + ('%d%%' % (100 * t),) for n, s, t in PEOPLE] + [('Best on the team',) + tuple(COV) + ('%.1f FTE' % FTE,)])
    + p('The best score in each skill column is the team\u2019s cover. Anything below 2 is a gap: %s. Fix gaps by adding a member, borrowing an expert for specific tasks, or training. The team\u2019s total time is %.1f full-time equivalents, so a project plan that needs 2 FTE of effort will run at about %.0f percent of schedule.' % (', '.join(GAPS) if GAPS else 'none', FTE, 100 * FTE / 2.0))
    + F_CH
    + p('<b>Size.</b> Every extra person adds channels and meeting cost. Five to seven core members is usual, with experts called in as needed. <b>Types of team:</b> a core team (does the work), an extended team (provides data and access), and a steering group (decides). <b>Constraints</b> to settle at the start: time released from the line, shift cover, budget, the Belt\u2019s share of time, and who signs off the people\u2019s release.')
    + PRAC('Add a capacity row to the ' + GFW + ' charter: names, share of time, release approved by whom.'))
GUIDED_IIIA = guided(('Step 1. List the skills the project needs.|', ['From the charter and the plan.']), ('Step 2. Score candidates 0 to 3.|', ['Ask them; check with their manager.']), ('Step 3. Find the best score per skill and the gaps.|', ['Below 2 is a gap.']), ('Step 4. Add the time shares and compare with the plan.|', ['Effort needed divided by FTE available gives the duration.']))
INDEP_IIIA = indep('A project needs 90 person-days of effort in 12 weeks (60 working days). Five people can give 30%%, 20%%, 20%%, 10%% and 10%% of their time. Is the plan feasible?', '<p>FTE = 0.9. Over 60 days that gives 0.9 &times; 60 = 54 person-days, short of 90. The effort needs 1.5 FTE. Either release more time (for example 50%% from the lead), cut scope, or extend the plan to about %d working days (%.0f weeks).</p>' % (round(90 / 0.9), 90 / 0.9 / 5))
LESSON_IIIA = up('form-the-right-team', L3A, guided=GUIDED_IIIA, independent=INDEP_IIIA, downloads=DL('team', 'the skill coverage grid and the capacity check.'))

# ================= III.B facilitate: airtime and action closure
SPEAK = [('Plant manager', 38), ('Process engineer', 24), ('Supervisor', 14), ('Maintenance lead', 9), ('Operator rep', 5), ('Finance', 10)]
TOT = sum(m for _, m in SPEAK); TOPSHARE = 100 * SPEAK[0][1] / TOT; EVEN = 100 / len(SPEAK)
WK = list(range(1, 9)); OPEN = [6, 7, 5, 6, 4, 5, 3, 2]; CLOSED = [3, 5, 5, 5, 4, 5, 3, 2]
CLOSE = [100 * c / o for o, c in zip(OPEN, CLOSED)]
assert TOPSHARE > 30
F_SP = bars_svg('Share of meeting airtime, percent', [s[0].split(' ')[0] + ' ' + s[0].split(' ')[-1] for s in SPEAK], [round(100 * m / TOT, 1) for _, m in SPEAK], 'Share of 100 minutes of meeting talk by person. The plant manager speaks %.0f percent of the time and the operator representative %.0f percent; an even share for six people would be %.0f percent.' % (TOPSHARE, 100 * SPEAK[4][1] / TOT, EVEN), 'Percent')
L3B = (h('A case from the weekly meeting: who talks, and do actions close?') + p('Minutes of talk by person in one 100-minute meeting (%s):' % SIM) + F_SP
    + p('The plant manager holds <b>%.0f percent</b> of the airtime against an even share of %.0f percent, while the operator representative, who runs the process, holds %.0f percent. The people who know the most are silent. Facilitation fixes this with structure: a round-robin on key questions, written input first, a timekeeper, and the sponsor speaking last.' % (TOPSHARE, EVEN, 100 * SPEAK[4][1] / TOT))
    + p('Meetings are judged by what they close. Track open actions and the share closed each week:')
    + tbl('Action closure', ['Week'] + [str(w) for w in WK], [('Actions due',) + tuple(OPEN), ('Closed on time',) + tuple(CLOSED), ('Closure rate',) + tuple('%.0f%%' % c for c in CLOSE)])
    + p('Closure improves from %.0f percent in week 1 to %.0f percent in week 8 once owners and dates were named at the meeting. A drop below 60 percent for two weeks is a flag that the team is overloaded or the actions are unclear.' % (CLOSE[0], CLOSE[-1]))
    + tbl('Team stages and what the facilitator does', ['Stage', 'What you see', 'What to do'], [('Forming', 'Polite, unsure of roles', 'Clarify the charter, roles, ground rules'), ('Storming', 'Conflict over method and roles', 'Surface disagreements; agree decision rules'), ('Norming', 'Roles settle, trust builds', 'Share ownership; set standards'), ('Performing', 'Team solves problems itself', 'Step back; remove obstacles'), ('Adjourning', 'Work ends, mixed feelings', 'Recognise results; record lessons')])
    + p('<b>Motivation.</b> Pay and conditions prevent dissatisfaction but do not motivate by themselves; recognition, ownership and visible results do. <b>Communication:</b> use the channel to match the message; say it, write it, check it was understood.')
    + PRAC('A short meeting rhythm for a ' + GFW + ' project: agenda in advance, round-robin on the key decision, action log with owner and date, five-minute review at the end.'))
GUIDED_IIIB = guided(('Step 1. Time the talking in one meeting.|', ['A tick sheet by person for every minute.']), ('Step 2. Compare with an even share.|', ['A big gap means structure is needed.']), ('Step 3. Add a round-robin and a written-first step.|', ['Silent writing for two minutes, then each person reads.']), ('Step 4. Track action closure weekly.|', ['Due, closed, on time.']))
INDEP_IIIB = indep('In a 60-minute design review, the lead engineer speaks 30 minutes, the buyer 6, the technician 4, and three others 20 between them. What is the lead\u2019s share, and what two changes would you try?', '<p>Share = 30 / 60 = <b>50%</b>. Try: (1) ask each person to write their concern before discussion and read it out in turn; (2) have the lead speak last on each item. Check the next meeting\u2019s airtime and the number of concerns raised.</p>')
LESSON_IIIB = up('facilitate-the-team', L3B, guided=GUIDED_IIIB, independent=INDEP_IIIB, downloads=DL('team', 'the airtime tally and the weekly action closure log.'))

# ================= III.C dynamics and conflict: team health survey, conflict styles
DIMS = ['Clear goal', 'Roles', 'Trust', 'Open conflict about ideas', 'Commitment', 'Accountability']
SURVEY = [[4, 4, 3, 2, 3, 2], [5, 4, 4, 2, 3, 3], [4, 3, 2, 1, 2, 2], [4, 4, 3, 3, 4, 3], [5, 5, 4, 2, 3, 2], [3, 3, 2, 1, 2, 2]]
MEANS = [float(np.mean([r[i] for r in SURVEY])) for i in range(6)]; SDS = [float(np.std([r[i] for r in SURVEY], ddof=1)) for i in range(6)]
LOW = DIMS[int(np.argmin(MEANS))]
STY = [('Competing', 'Firm and quick; important and urgent; use sparingly', 'Safety, a decision the team cannot make'), ('Collaborating', 'Both sides get what they need; takes time', 'Where both interests matter and time allows'), ('Compromising', 'Each gives up something; quick middle ground', 'Moderate importance, time pressure'), ('Avoiding', 'Postpone or withdraw', 'Trivial issue, or to cool down first'), ('Accommodating', 'Give way to keep the peace', 'The issue matters more to the other side')]
assert LOW == 'Open conflict about ideas'
F_TH = bars_svg('Team health survey, average score out of 5', DIMS, [round(m, 2) for m in MEANS], 'Average of six members on six dimensions. Open conflict about ideas is the lowest at %.2f, followed by accountability at %.2f; the goal is the highest at %.2f.' % (MEANS[3], MEANS[5], MEANS[0]), 'Score')
L3C = (h('A case from the team room: polite on the surface, stuck underneath') + p('A short survey of the six members (1 = disagree, 5 = agree), %s:' % SIM)
    + tbl('Survey results', ['Dimension', 'Average', 'Spread (sd)'], [(d, '%.2f' % m, '%.2f' % s) for d, m, s in zip(DIMS, MEANS, SDS)]) + F_TH
    + p('The team agrees on the goal (%.2f) but does not argue about ideas (%.2f) and does not hold each other accountable (%.2f). That is a pattern: people avoid conflict about ideas, then complain privately, and actions slip. The fix is to make disagreement safe: a rule that every idea gets one objection before it is accepted, and a rotating devil\u2019s advocate.' % (MEANS[0], MEANS[3], MEANS[5]))
    + tbl('Five ways to handle conflict', ['Style', 'What it is', 'When it fits'], STY)
    + p('<b>Disruptive behaviour</b> (dominating, withdrawing, side talks, attacking people): name the behaviour, not the person; check the effect on the work; agree the rule; follow up privately if it continues; involve the sponsor if it does not stop. Respond early; the cost of waiting is lost trust.')
    + PRAC('Run the survey at every ' + GFW + ' gate review; a falling "open conflict" score is an early warning that the team has stopped challenging the plan.'))
GUIDED_IIIC = guided(('Step 1. Survey anonymously, in the same six dimensions each time.|', ['Five minutes, a 1 to 5 scale.']), ('Step 2. Find the lowest averages and the largest spread.|', ['A big spread means members see it differently.']), ('Step 3. Pick the behaviour to change and a rule for it.|', ['One rule at a time.']), ('Step 4. Re-run after four weeks.|', ['Compare the same dimensions.']))
INDEP_IIIC = indep('A hospital quality team scores trust 2.1, commitment 3.8 and accountability 2.3 out of 5. Which dimension would you work on first and why?', '<p>Trust (2.1). Commitment and accountability depend on it: people will not commit to a plan or hold each other to it if they do not trust the others\u2019 intent. Start with small, safe exercises (shared problem solving, honest feedback rounds), and re-measure.</p>')
LESSON_IIIC = up('team-dynamics-and-conflict', L3C, guided=GUIDED_IIIC, independent=INDEP_IIIC, downloads=DL('team', 'the survey grid with averages and spread.'))

# ================= III.D training: needs, plan, evaluation
ROLES = [('Operators', 4, 2), ('Supervisors', 3, 1), ('Maintenance', 4, 3)]
REQ = {'Operators': 4, 'Supervisors': 4, 'Maintenance': 3}; HAVE = {'Operators': 2, 'Supervisors': 1, 'Maintenance': 3}
HRS = {'Operators': 8, 'Supervisors': 12, 'Maintenance': 0}; HEAD = {'Operators': 48, 'Supervisors': 9, 'Maintenance': 14}; RATE_H = 52.0
COST_T = sum(HRS[g] * HEAD[g] * RATE_H for g in HRS) + 18000
rng = np.random.default_rng(601)
PRE = np.round(rng.normal(58, 9, 20), 0); POST = np.round(PRE + rng.normal(14, 7, 20), 0)
PT = ss.ttest_rel(POST, PRE); DM = float((POST - PRE).mean())
BEN = 142000 * 0.6; ROI_T = 100 * (BEN - COST_T) / COST_T
assert PT.pvalue < 0.001
F_TR = bars_svg('Training gap by group (required minus current level)', list(REQ), [REQ[g] - HAVE[g] for g in REQ], 'Gap between required and current skill level (1 to 5 scale): operators %d, supervisors %d, maintenance %d. Maintenance needs no training on this skill.' % (REQ['Operators'] - HAVE['Operators'], REQ['Supervisors'] - HAVE['Supervisors'], REQ['Maintenance'] - HAVE['Maintenance']), 'Gap')
L3D = (h('A case from the rollout: who needs training, how much, and did it work?') + p('First the <b>needs analysis</b>: compare the skill level the new method requires with what each group has (%s).' % SIM)
    + tbl('Gap and plan', ['Group', 'Required', 'Current', 'Gap', 'Hours each', 'People', 'Cost at $%d an hour' % RATE_H], [(g, REQ[g], HAVE[g], REQ[g] - HAVE[g], HRS[g], HEAD[g], money(HRS[g] * HEAD[g] * RATE_H)) for g in REQ]) + F_TR
    + p('Plus $18,000 for materials and an outside trainer. Total cost: <b>%s</b>. Design the training for the gap: hands-on practice for operators, coaching skills for supervisors, nothing for maintenance on this topic.' % money(COST_T))
    + p('<b>Evaluation (Kirkpatrick).</b> Level 1 reaction (did they find it useful?), level 2 learning (did the skill rise?), level 3 behaviour (are they using it on the job?), level 4 results (did the process improve?). Twenty operators took a test before and after:')
    + tbl('Learning check, 20 operators', ['Measure', 'Value'], [('Mean score before', '%.1f' % PRE.mean()), ('Mean score after', '%.1f' % POST.mean()), ('Mean gain', '%.1f points' % DM), ('Paired t-test p-value', '< 0.001' if PT.pvalue < 0.001 else '%.4f' % PT.pvalue)])
    + p('The gain is real, but level 2 alone does not show the method is used. Check level 3 with audits four weeks later, and level 4 with the yield trend. If the full-year benefit of the method is %s and 60 percent is credited to the training, the return is (%s &minus; %s) / %s = <b>%.0f percent</b>.' % (money(142000), money(BEN), money(COST_T), money(COST_T), ROI_T))
    + PRAC('A training plan is a project deliverable: attach its cost, evaluation dates and owner to the ' + GFW + ' gate, as with any other action.'))
GUIDED_IIID = guided(('Step 1. Define required levels for the new method.|', ['By role, on a 1 to 5 scale.']), ('Step 2. Measure current levels.|', ['A short test or a skills observation.']), ('Step 3. Cost the plan: hours times people times rate, plus materials.|', ['Include the lost output if the line must stop.']), ('Step 4. Evaluate at four levels and credit honestly.|', ['Do not give training the whole benefit.']))
INDEP_IIID = indep('A clinic trains 12 nurses for 6 hours each at $45 an hour plus $2,000 for materials. Test scores rise from 62 to 78. Benefit credited to training: $9,000 a year. What is the cost and first-year return?', '<p>Cost = 12 &times; 6 &times; 45 + 2,000 = <b>%s</b>. Return = (9,000 &minus; %d) / %d = <b>%.0f%%</b>. A modest return, so check whether behaviour (level 3) changed.</p>' % (money(12 * 6 * 45 + 2000), 12 * 6 * 45 + 2000, 12 * 6 * 45 + 2000, 100 * (9000 - (12 * 6 * 45 + 2000)) / (12 * 6 * 45 + 2000)))
LESSON_IIID = up('plan-and-evaluate-training', L3D, guided=GUIDED_IIID, independent=INDEP_IIID, downloads=DL('team', 'the needs gap, cost plan and the paired learning check.'))
LESSONS = [LESSON_IIIA, LESSON_IIIB, LESSON_IIIC, LESSON_IIID]
