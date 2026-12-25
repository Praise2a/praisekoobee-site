"""Black Belt deep lessons, batch B3 (Part IV, Define): voice of the customer, business case and charter, project planning, planning tools.
Original wording, invented Prairie Works data. Every number in the text is computed here."""
import black_course
from ybc import *

# ================= IV.A VOC: importance, satisfaction, opportunity
REQ = [('Arrives on the promised day', 9.2, 6.1), ('Edge free of damage', 8.8, 7.9), ('Certificate matches the coil', 7.9, 8.4), ('Coating thickness within spec', 9.0, 8.6), ('Easy to unwind on our line', 6.4, 5.8), ('Short quote turnaround', 5.5, 4.9)]
OPP = [(n, im, sa, im + max(im - sa, 0)) for n, im, sa in REQ]; RK = sorted(OPP, key=lambda r: -r[3])
KANO = [('Arrives on the promised day', 'One-dimensional', 'More on-time delivery raises satisfaction steadily'), ('Edge free of damage', 'Must-be', 'Expected; damage annoys, perfection is not praised'), ('Coating thickness within spec', 'Must-be', 'Taken for granted until it fails'), ('Advance shipping notice by text', 'Attractive', 'Nobody asked; delights when present')]
assert RK[0][0] == 'Arrives on the promised day'
F_OP = bars_svg('Opportunity score = importance + importance gap', [r[0].split(' ')[0] + ' ' + r[0].split(' ')[1] for r in RK], [round(r[3], 1) for r in RK], 'Opportunity scores for six requirements ranked highest first. On-time delivery is first at %.1f: it matters (%.1f) and is under-delivered (%.1f). Edge damage is high in importance but satisfaction is close to it.' % (RK[0][3], RK[0][1], RK[0][2]), 'Score')
L4A = (h('A case from the customer interviews: what to fix first') + p('Twenty customers rated six requirements on importance and on how well Prairie Works delivers (0 to 10, %s).' % SIM)
    + tbl('Ratings and opportunity', ['Requirement', 'Importance', 'Satisfaction', 'Opportunity'], [(r[0], '%.1f' % r[1], '%.1f' % r[2], '%.1f' % r[3]) for r in RK]) + F_OP
    + p('<b>Opportunity</b> = importance + max(importance &minus; satisfaction, 0). It ranks what to fix: high importance and a large shortfall. On-time delivery leads at %.1f. Certificates are over-delivered (satisfaction above importance), so no extra effort there.' % RK[0][3])
    + tbl('Kano classification', ['Requirement', 'Kano class', 'What it means'], KANO)
    + p('<b>From comments to technical requirements.</b> "Arrives on the promised day" becomes a CTQ: <i>percent of orders delivered within the promised window</i> with a target (95 percent), a definition (window = promised date plus or minus one day), and a source (shipping log). A <b>QFD</b> house then links each CTQ to the process parameters that drive it. Segment the customers before you average them: a distributor and a fabricator can want different things.')
    + PRAC('Feed the top two opportunities into the ' + DIFT + ' as the customer-impact input, with the survey date and sample.'))
GUIDED_IVA = guided(('Step 1. Gather comments, claims and interview notes.|', ['Use the customer\u2019s words.']), ('Step 2. Group them into requirements and rate importance and satisfaction.|', ['Two scales, same respondents.']), ('Step 3. Compute opportunity and rank.|', ['Importance plus the shortfall, never below zero.']), ('Step 4. Turn the top ones into CTQs with a definition and target.|', ['Measurable, with a data source.']))
INDEP_IVA = indep('A hospital rates four requirements (importance, satisfaction): wait under 30 minutes (9.0, 4.5), clear discharge notes (8.0, 7.5), parking (5.0, 3.0), friendly staff (8.5, 8.8). Rank by opportunity.', '<p>Wait: 9.0 + 4.5 = <b>13.5</b>. Parking: 5.0 + 2.0 = <b>7.0</b>. Notes: 8.0 + 0.5 = <b>8.5</b>. Staff: 8.5 + 0 = <b>8.5</b>. Rank: wait, then notes and staff (tie), then parking. Parking has a big gap but low importance.</p>')
LESSON_IVA = up('voice-of-the-customer', L4A, guided=GUIDED_IVA, independent=INDEP_IVA, downloads=DL('define', 'the importance-satisfaction table with opportunity scores.'))

# ================= IV.B business case: risk-adjusted value
BENE = [('Scrap reduction (hard)', 118000, 0.9), ('Fewer claims (hard)', 64000, 0.7), ('Overtime avoided (hard)', 38000, 0.8), ('Inspector time freed (soft)', 30000, 0.0)]
HARD = sum(b for n, b, _ in BENE if 'hard' in n); EXPECTED = sum(b * p_ for _, b, p_ in BENE); COSTP = 140000
RISKADJ = EXPECTED - COSTP; PSUC = 0.75; EV = PSUC * EXPECTED - COSTP
assert EXPECTED < HARD
F_BC = bars_svg('Annual benefit: claimed and risk-weighted', ['Scrap', 'Claims', 'Overtime', 'Inspector'], [b for _, b, _ in BENE], 'Claimed annual benefit by source: scrap %s, claims %s, overtime %s and inspector time %s (soft). Weighted by the confidence in each, the expected total falls from %s to %s.' % tuple([money(b) for _, b, _ in BENE] + [money(sum(b for _, b, _ in BENE)), money(EXPECTED)]), 'Dollars')
L4B = (h('A case from the sponsor review: claim less, defend more') + p('The claim and our confidence in each part (%s):' % SIM)
    + tbl('Business case benefits', ['Source', 'Annual claim', 'Confidence', 'Weighted'], [(n, money(b), '%d%%' % (100 * c), money(b * c)) for n, b, c in BENE] + [('Total', money(sum(b for _, b, _ in BENE)), '', money(EXPECTED))]) + F_BC
    + p('Claimed total %s. Hard savings only: %s. Weighted by confidence: <b>%s</b>. Soft benefits (inspector time) carry no dollars until the time is redeployed. Project cost %s, so the risk-weighted annual return is %s. If there is also a %d percent chance the project delivers at all, the expected annual value is %.2f &times; %s &minus; %s = <b>%s</b>.' % (money(sum(b for _, b, _ in BENE)), money(HARD), money(EXPECTED), money(COSTP), money(RISKADJ), 100 * PSUC, PSUC, money(EXPECTED), money(COSTP), money(EV)))
    + tbl('A charter that can be tested', ['Part', 'Weak', 'Strong'], [('Problem', 'Quality is poor', 'Coating scrap was 6.8% of output in the last quarter against a target of 4%, costing $412,000'), ('Goal', 'Improve quality', 'Cut coating scrap to 4.0% by 30 September, validated by finance'), ('Scope', 'The plant', 'Line 3 coating, excluding the supplier and shipping'), ('Metric', 'Customer satisfaction', 'Percent scrap by weight, daily, from the production system'), ('Risks', 'None listed', 'Crew turnover; two-week line shutdown in August')])
    + p('A <b>problem statement</b> has what, where, when, how big, and the effect; it does not name a cause or a solution. A goal is <b>SMART</b>: specific, measurable, achievable, relevant, time-bound.')
    + PRAC('A ' + PROFIT + ' case shows the weighted number and the claimed one side by side; the gap is the confidence haircut.'))
GUIDED_IVB = guided(('Step 1. List benefits by source and tag hard or soft.|', ['Hard changes a ledger line.']), ('Step 2. Give each a confidence level with a reason.|', ['Based on baseline quality and similar projects.']), ('Step 3. Compute the weighted total and the net of cost.|', ['Sum of claim times confidence.']), ('Step 4. Write the problem and goal so they can be tested.|', ['Numbers, dates, scope limits.']))
INDEP_IVB = indep('A project claims $200,000 a year: $120,000 hard (confidence 80%), $50,000 hard (60%), $30,000 soft (0). It costs $90,000. What is the weighted benefit and net?', '<p>Weighted = 120,000 &times; 0.8 + 50,000 &times; 0.6 + 0 = 96,000 + 30,000 = <b>%s</b>. Net of cost = <b>%s</b>. The claim of $200,000 overstates the defensible figure by about %.0f%%.</p>' % (money(126000), money(126000 - 90000), 100 * (200000 - 126000) / 126000))
LESSON_IVB = up('business-case-and-charter', L4B, guided=GUIDED_IVB, independent=INDEP_IVB, downloads=DL('define', 'the weighted benefit table and the expected-value calculation.'))

# ================= IV.C plan the project: CPM and PERT
TASKS = [('A Kick-off and charter', 2, (1, 2, 3), []), ('B Baseline data', 5, (3, 5, 9), ['A']), ('C Process mapping', 4, (2, 4, 6), ['A']), ('D Measurement study', 4, (3, 4, 7), ['B']), ('E Analyze causes', 6, (4, 6, 12), ['C', 'D']), ('F Design solution', 5, (4, 5, 8), ['E']), ('G Pilot', 8, (6, 8, 14), ['F']), ('H Control plan', 3, (2, 3, 4), ['G'])]
ES, EF = {}, {}
for n, d_, _, pre in TASKS:
    k = n[0]; ES[k] = max([EF[q] for q in pre], default=0); EF[k] = ES[k] + d_
END = max(EF.values())
LS, LF = {}, {}
for n, d_, _, pre in reversed(TASKS):
    k = n[0]; succ = [t[0][0] for t in TASKS if k in t[3]]; LF[k] = min([LS[s] for s in succ], default=END); LS[k] = LF[k] - d_
SLK = {k: LS[k] - ES[k] for k in ES}; CRIT = [k for k in ES if SLK[k] == 0]
PERT = {}
for n, d_, (o, m_, p_), pre in TASKS: PERT[n[0]] = ((o + 4 * m_ + p_) / 6.0, ((p_ - o) / 6.0) ** 2)
PM = sum(PERT[k][0] for k in CRIT); PV = sum(PERT[k][1] for k in CRIT); PSD = PV ** 0.5; DEAD = 36
PBY = float(ss.norm.cdf((DEAD - PM) / PSD))
assert CRIT == ['A', 'B', 'D', 'E', 'F', 'G', 'H'] and END == 33 and 0.05 < PBY < 0.99
gt = [(n.split(' ', 1)[1] if False else n, ES[n[0]], EF[n[0]], 0 if n[0] in CRIT else 1) for n, d_, _, pre in TASKS]
L4C = (h('A case from the project office: the schedule you can defend') + p('Eight tasks with durations in working days (%s). Forward pass gives earliest start and finish, backward pass gives latest, and slack is the difference.' % SIM)
    + tbl('Schedule', ['Task', 'Days', 'Depends on', 'Earliest start', 'Earliest finish', 'Latest finish', 'Slack'], [(n, d_, ', '.join(pre) or '-', ES[n[0]], EF[n[0]], LF[n[0]], SLK[n[0]]) for n, d_, _, pre in TASKS])
    + p('The project takes <b>%d days</b>. The critical path, with zero slack, is %s. Process mapping (C) has %d days of slack: it can slip that much without moving the end date, but baseline data (B) and the measurement study (D) cannot.' % (END, ' &rarr; '.join(CRIT), SLK['C']))
    + p('<b>PERT</b> turns a single estimate into three: optimistic, most likely and pessimistic. Expected = (o + 4m + p) / 6 and variance = ((p &minus; o) / 6)\u00b2. Along the critical path the expected total is <b>%.1f days</b> with a standard deviation of %.1f. The chance of finishing within %d days is <b>%.0f percent</b>.' % (PM, PSD, DEAD, 100 * PBY))
    + tbl('Three-point estimates on the critical path', ['Task', 'Optimistic, likely, pessimistic', 'Expected', 'Variance'], [(n, '%d, %d, %d' % t, '%.2f' % PERT[n[0]][0], '%.2f' % PERT[n[0]][1]) for n, d_, t, pre in TASKS if n[0] in CRIT])
    + p('A deterministic plan of %d days is not the same as a 50 percent plan. Quote the date with its probability, and keep a tollgate after each phase where the sponsor decides whether to continue, change or stop.' % END)
    + PRAC('A ' + GFW + ' gate date should be a P80 date from a three-point estimate, not the most likely path.'))
GUIDED_IVC = guided(('Step 1. List tasks, durations and dependencies.|', ['Verbs and nouns; one owner each.']), ('Step 2. Forward pass for earliest times, backward pass for latest.|', ['Earliest start is the largest earliest finish among predecessors.']), ('Step 3. Slack and the critical path.|', ['Slack zero: critical.']), ('Step 4. Add three-point estimates and compute the chance of the deadline.|', ['z = (deadline minus expected) / standard deviation.']))
INDEP_IVC = indep('A path has two critical tasks. Task 1: o 2, m 4, p 6. Task 2: o 3, m 5, p 13. Find the expected duration and the chance of finishing in 11 days.', '<p>Task 1: expected 4.0, variance (4/6)\u00b2 = 0.44. Task 2: expected %.2f, variance (10/6)\u00b2 = %.2f. Total expected %.2f, sd %.2f. z = (11 &minus; %.2f) / %.2f = %.2f, probability <b>%.0f%%</b>.</p>' % ((3 + 20 + 13) / 6, (10 / 6) ** 2, 4 + 6.0, (0.444 + 2.778) ** 0.5, 10.0, (0.444 + 2.778) ** 0.5, 1 / (0.444 + 2.778) ** 0.5, 100 * float(ss.norm.cdf(1 / (0.444 + 2.778) ** 0.5))))
LESSON_IVC = up('plan-the-project', L4C, guided=GUIDED_IVC, independent=INDEP_IVC, downloads=DL('define', 'the task network with the forward and backward pass and the PERT calculation.'))

# ================= IV.D planning tools: pairwise weights, affinity, digraph
CRIT4 = ['Cuts scrap', 'Low cost', 'Fast to start', 'Safe']
PW = np.array([[1, 3, 5, 3], [1 / 3, 1, 3, 1], [1 / 5, 1 / 3, 1, 1 / 3], [1 / 3, 1, 3, 1]])
GM = np.prod(PW, axis=1) ** (1 / 4); WT = GM / GM.sum()
lam = float((PW @ WT / WT).mean()); CI = (lam - 4) / 3; CR = CI / 0.90
OPT4 = ['Fix edge guides', 'Replace coater', 'Add inspector', 'Train crews']; SC4 = np.array([[5, 4, 5, 4], [5, 1, 1, 3], [2, 3, 5, 4], [3, 4, 4, 5]])
WS4 = SC4 @ WT
AFF = [('Equipment', 9), ('Method', 6), ('Material', 4), ('People', 3), ('Measurement', 2)]
assert CR < 0.1 and int(np.argmax(WS4)) == 0
F_PW = bars_svg('Criterion weights from pairwise comparison, percent', CRIT4, [round(100 * w, 1) for w in WT], 'Weights derived from pairwise judgements: cutting scrap %.0f percent, low cost %.0f, fast to start %.0f and safe %.0f. The consistency ratio is %.2f, below the 0.10 limit.' % tuple(list(100 * WT) + [CR]), 'Percent')
L4D = (h('A case from the scrap workshop: choose the weights, then the option') + p('Choosing criterion weights by feel is where prioritisation matrices go wrong. Compare the criteria in pairs on a 1 to 9 scale (3 = moderately more important, 5 = strongly; the reverse is the reciprocal). The geometric mean of each row, normalised, gives the weight.')
    + tbl('Pairwise matrix (%s)' % SIM, [''] + CRIT4, [(CRIT4[i],) + tuple('%.2f' % v for v in PW[i]) for i in range(4)] + [('Weight',) + tuple('%.1f%%' % (100 * w) for w in WT)]) + F_PW
    + p('Check that the judgements agree with each other: consistency index CI = (\u03bbmax &minus; n) / (n &minus; 1) = (%.3f &minus; 4) / 3 = %.3f, consistency ratio CR = CI / 0.90 = <b>%.3f</b>. Under 0.10 is acceptable.' % (lam, CI, CR))
    + tbl('Weighted score by option', ['Option'] + CRIT4 + ['Score'], [(OPT4[i],) + tuple(int(v) for v in SC4[i]) + ('%.2f' % WS4[i],) for i in range(4)])
    + p('Fixing the edge guides wins at %.2f. If a different mix of weights changes the winner, say so: the decision is sensitive to the weights, and the weights need the sponsor\u2019s agreement.' % WS4[0])
    + p('<b>Affinity diagram:</b> 40 brainstormed ideas fall into five groups of %s; the team works the largest first. <b>Interrelationship digraph:</b> arrows out of a factor mark it as a driver. <b>Tree diagram:</b> goal, means, tasks. <b>PDPC:</b> for each step, what could go wrong and what is the countermeasure. <b>Activity network:</b> the planning lesson above. Each has a job; none replaces data.' % ', '.join('%s (%d)' % a for a in AFF))
    + PRAC('Agree weights at the sponsor session, then score. Publish both so the ' + GFW + ' reviewer can rerun the arithmetic.'))
GUIDED_IVD = guided(('Step 1. List the criteria and compare them in pairs.|', ['Use 1, 3, 5, 7, 9 and their reciprocals.']), ('Step 2. Compute the weights and the consistency ratio.|', ['Geometric mean of rows, normalised.']), ('Step 3. Score each option on each criterion.|', ['1 to 5, with a written meaning for each score.']), ('Step 4. Test the winner against different weights.|', ['Raise the top weight 10 points; does it change?']))
INDEP_IVD = indep('Two criteria, cost and speed. Cost is judged 3 times as important as speed. Find the weights. Option X scores 4 on cost and 2 on speed; option Y scores 3 and 5. Which wins?', '<p>Matrix [[1, 3], [1/3, 1]]. Weights: cost 0.75, speed 0.25. X = 4 &times; 0.75 + 2 &times; 0.25 = <b>3.5</b>. Y = 3 &times; 0.75 + 5 &times; 0.25 = <b>3.5</b>. A tie: the decision rests on something else, such as risk or sponsor preference.</p>')
LESSON_IVD = up('management-and-planning-tools', L4D, guided=GUIDED_IVD, independent=INDEP_IVD, downloads=DL('define', 'the pairwise matrix, weights and consistency check.'))
LESSONS = [LESSON_IVA, LESSON_IVB, LESSON_IVC, LESSON_IVD]
