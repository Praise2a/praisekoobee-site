"""Master Black Belt gap lessons, batch M13 (Domains I to V: deployment goals, resources and phasing, DMADV gates, project identification, deployment structure, project management and risk reserves, portfolio measurement, scoping and executive reviews, non-belt coaching). Original wording; invented Prairie Works data; every number is computed here."""
from ymbq import *
import itertools
LESSONS = []
R13 = np.random.default_rng(1313)
def pct(x, d=0): return ('%.' + str(d) + 'f%%') % (100 * x)

# ===== I.B strategic deployment goals: cascade and catchball
ENT_GOAL = 12.0   # $ million of cost of poor quality to remove in three years
DIV = [('Coating', 5.1, 0.55), ('Slitting and packaging', 3.2, 0.95), ('Laminating', 2.4, 0.50), ('Shipping and warehouse', 1.3, 0.90)]   # name, current COPQ $M a year, feasibility
COPQ_T = sum(d[1] for d in DIV)
SHARE0 = [d[1] / COPQ_T for d in DIV]; GOAL0 = [ENT_GOAL * s for s in SHARE0]
CAP = [d[1] * 3 * d[2] * 0.4 for d in DIV]   # most a division can remove in three years: forty percent of its yearly COPQ for each of three years, times feasibility
CAPPED = [min(g, c) for g, c in zip(GOAL0, CAP)]; SHORT = ENT_GOAL - sum(CAPPED)
ROOM = [c - g for g, c in zip(CAPPED, CAP)]; RT = sum(r for r in ROOM if r > 0)
GOAL1 = [g + (SHORT * r / RT if r > 0 else 0) for g, r in zip(CAPPED, ROOM)]
GOAL1 = [min(g, c) for g, c in zip(GOAL1, CAP)]
CHK = sum(GOAL1)
PROJ_SIZE = 0.35   # average $M benefit per project
NPROJ = [int(np.ceil(g / PROJ_SIZE)) for g in GOAL1]
L = (h('A case from the plant: one number at the top, four numbers at the bottom') + p('The executive team set a three-year goal: take <b>$%.1f million</b> out of the cost of poor quality. A <b>strategic deployment goal</b> is that number made specific for each part of the organization, with a measure, an owner and a date. If it is only stated at the top, nobody below owns any of it.' % ENT_GOAL)
    + p('The first draft splits the goal in proportion to each division\u2019s share of the %s of poor-quality cost %s.' % (money(COPQ_T * 1e6), TIT))
    + tbl('First-draft split', ['Division', 'COPQ ($M a year)', 'Share', 'Draft goal ($M)'], [(d[0], '%.1f' % d[1], pct(s), '%.2f' % g) for d, s, g in zip(DIV, SHARE0, GOAL0)])
    + h('Catchball') + p('<b>Catchball</b> is the back-and-forth in which each level tosses the goal down, the next level tests it against what it can really do and tosses it back with changes. Each division is asked for the most it could remove in three years. We take that as forty percent of a year\u2019s COPQ for each of three years, times the feasibility the division reports (how much of its COPQ it can address with the resources it has).')
    + tbl('What each division says it can do', ['Division', 'Feasibility', 'Most removable ($M)', 'Draft goal ($M)', 'Fits?'], [(d[0], pct(d[2]), '%.2f' % c, '%.2f' % g, 'Yes' if g <= c + 1e-9 else 'No, over by %.2f' % (g - c)) for d, c, g in zip(DIV, CAP, GOAL0)])
    + p('Where a draft goal is above what a division can do, it is capped. The shortfall of <b>$%.2f million</b> is passed to the divisions with room, in proportion to their room, and capped again.' % SHORT)
    + tbl('Goals after one round', ['Division', 'Goal ($M)', 'Projects at $%.2f M each' % PROJ_SIZE], [(d[0], '%.2f' % g, n) for d, g, n in zip(DIV, GOAL1, NPROJ)])
    + p('The goals now add to <b>$%.2f million</b>, %s of the enterprise goal. If the sum is below the target, the gap goes back to the executives as a decision: accept a smaller goal, fund more capacity, or add a division. Dividing the divisional goal by a typical project benefit gives the number of projects to find, <b>%d in total</b>, which feeds the pipeline.' % (CHK, 'equal to' if abs(CHK - ENT_GOAL) < 0.005 else pct(CHK / ENT_GOAL) + ' of', sum(NPROJ)))
    + PRAC('Cascade by a rule, test every share against what the owner can do, send the remainder back as a decision, and convert dollars to project counts.'))
LESSONS.append(Q(('I', 'B'), 'deployment-goals-and-catchball', 'Turn an enterprise goal into deployment goals with catchball', 'Create',
    'Split an enterprise goal by a rule, cap each share at what a division can do, pass the shortfall to others and count the projects it implies.',
    'A $12 million goal that nobody owns',
    'The executives announced a three-year cost of poor quality goal. The Master Black Belt must turn it into goals each division accepts and into a number of projects.',
    'Cascade a goal, apply catchball limits and count projects.', L,
    ('A second setting: a hospital system', 'A health system cuts avoidable readmissions by a set number of cases. The first split by hospital size gives a rural hospital more cases than it has, so its share is capped and the rest goes to the two larger sites.'),
    'A goal with no owner below the top is a wish. Catchball turns it into commitments, and shows early when the enterprise goal is larger than the sum of what the parts can do.',
    tbl('Summary %s' % TIT, ['Quantity', 'Value'], [('Enterprise goal', '$%.1f M' % ENT_GOAL), ('Shortfall after caps', '$%.2f M' % SHORT), ('Sum of goals after one round', '$%.2f M' % CHK), ('Projects implied', sum(NPROJ))]),
    [('n_s', 'Shortfall after capping the first-draft goals ($ million)', round(SHORT, 2), 0.02, 'Sum of the capped goals subtracted from the enterprise goal.'), ('n_c', 'Sum of the divisional goals after one round ($ million)', round(CHK, 2), 0.02, 'Add the four goals.'), ('n_p', 'Total projects implied at $0.35 million each', sum(NPROJ), 0.1, 'Round each division up, then add.'), ('n_l', 'Laminating goal after one round ($ million)', round(GOAL1[2], 2), 0.02, 'Its cap, since it is already at its limit.')],
    'shares %s caps %s short %.3f goals %s total %.3f projects %s.' % ([round(s, 3) for s in SHARE0], [round(c, 2) for c in CAP], SHORT, [round(g, 2) for g in GOAL1], CHK, NPROJ),
    ('After one round the goals add to less than the enterprise goal. What do you do?', ['Quietly raise the divisional goals to make the total match.', 'Take the gap back to the executives as a decision on goal, capacity or scope.', 'Drop the shortfall and report the smaller number as the goal.'], 1, ['Goals nobody can reach are not commitments.', 'Right: the choice belongs to those who set the goal.', 'Silent shrinking hides the gap.']),
    ('Write four or five sentences to the executive team presenting the cascade.', '<p>\u201cThe $%.0f million goal split by COPQ share put $%.1f million on Coating, but Coating can remove at most $%.1f million, so we capped it and passed the shortfall on. After one round the divisional goals add to $%.1f million against a target of $%.0f million, which means %s. This needs about %d projects at $0.35 million each. We ask you to decide on the remaining gap before the pipeline is built.\u201d</p>' % (ENT_GOAL, GOAL0[0], CAP[0], CHK, ENT_GOAL, ('we are on target' if abs(CHK - ENT_GOAL) < 0.05 else 'we are $%.1f million short' % (ENT_GOAL - CHK)), sum(NPROJ)), ['States the goal and the rule used', 'Shows where a cap applied', 'Gives the total and the gap', 'Asks for a decision']),
    dict(kind='table', caption='Cascade of the enterprise goal.', cols=['Division', 'Draft goal', 'Most removable', 'Final goal'], rows=5, req=3),
    [('Catchball means:', 'Goals pass down and back between levels until they are testable', 'A game played at team meetings', 'A forecast of project savings'), ('If a division cannot meet its share you:', 'Pass the shortfall to others with room and escalate any remaining gap', 'Ignore it', 'Raise its share'), ('Dividing the goal by average project benefit gives:', 'The number of projects to find', 'The payback time', 'The belt count')],
    'Cascade a goal you know from your organization and note which share does not fit.', 'Which goal in your organization has a number at the top and nothing below it?',
    [('Deployment goal', 'A strategic goal made specific for a part of the organization, with measure, owner and date.'), ('Catchball', 'The two-way testing of a goal between levels.'), ('Cap', 'The most a unit can deliver in the period.'), ('Shortfall', 'The part of the goal not covered after the caps.')],
    [('State the enterprise goal.', 'With a measure and a date.'), ('Split by a rule.', 'A share of the base the goal acts on.'), ('Test with owners.', 'Ask each for the most they can do.'), ('Pass the shortfall on.', 'To those with room, then cap again.'), ('Decide the rest.', 'Send any gap back to the executives.')],
    ('A goal of $6M is split 60/40 between A and B. B can only do $2M. How much does each end up with?', '<p>B is capped at $2M. A takes the rest, $4M, if it has the room.</p>'),
    ('plan', 'the cascade, caps, catchball round and project count.')))

# ===== I.C resource planning, development, execution and multiphase planning
WAVES = [('Wave 1', 1, 40, 6, 0.55), ('Wave 2', 4, 90, 10, 0.60), ('Wave 3', 8, 140, 14, 0.65)]   # name, start quarter, people in training, belts (BB-equivalents), completion rate
QUARTERS = list(range(1, 13)); TRAIN_COST = 9500.0; COACH_H = 100; COACH_RATE = 140.0; PROJ_PER_BELT_Q = 0.5; BENEFIT_PER_PROJ = 0.15; LAG = 3
cost_q = {q: 0.0 for q in QUARTERS}; ben_q = {q: 0.0 for q in QUARTERS}; belts_active = {q: 0.0 for q in QUARTERS}
for nm, q0, ppl, belts, comp in WAVES:
    cost_q[q0] += ppl * TRAIN_COST / 1e6
    for q in QUARTERS:
        if q >= q0:
            belts_active[q] += belts
            cost_q[q] += belts * COACH_H * COACH_RATE / 1e6 / 4
            if q >= q0 + 1: ben_q[q] += belts * PROJ_PER_BELT_Q * comp * BENEFIT_PER_PROJ if q >= q0 + LAG else 0.0
CUMC = np.cumsum([cost_q[q] for q in QUARTERS]); CUMB = np.cumsum([ben_q[q] for q in QUARTERS]); NETC = CUMB - CUMC
PAYQ = next((q for q, n in zip(QUARTERS, NETC) if n > 0), None); PEAK = float(-NETC.min()); PEAKQ = int(QUARTERS[int(np.argmin(NETC))])
TOTC, TOTB = float(CUMC[-1]), float(CUMB[-1])
L = (h('A case from the plant: three waves, not one big launch') + p('The deployment plan trains people in three waves. Each wave has a set number of people in training, a set number of belts who then run projects, and a completion rate for those projects. Resources are planned for <b>people</b> (who, how many, at what cost and benefit), developed by <b>training and coaching</b>, and <b>executed</b> by project delivery. A <b>multiphase plan</b> sequences the waves so that the early ones are measured and the later ones adjusted %s.' % TIT)
    + tbl('The three waves', ['Wave', 'Start quarter', 'People trained', 'Belts running projects', 'Project completion rate'], [(w[0], w[1], w[2], w[3], pct(w[4])) for w in WAVES])
    + p('Assumptions: training costs %s a person; each belt receives %d coaching hours a year at %s an hour; a belt completes %.1f projects a quarter once running, at a completion rate shown above; a completed project is worth %s; benefit starts %d quarters after a wave starts, which allows for training and the first project.' % (money(TRAIN_COST), COACH_H, money(COACH_RATE), PROJ_PER_BELT_Q, money(BENEFIT_PER_PROJ * 1e6), LAG))
    + tbl('Quarter by quarter (in $ million)', ['Quarter', 'Belts active', 'Cost', 'Benefit', 'Cumulative net'], [(q, int(belts_active[q]), '%.2f' % cost_q[q], '%.2f' % ben_q[q], '%.2f' % NETC[i]) for i, q in enumerate(QUARTERS)])
    + p('The cumulative net is lowest at quarter %d, at <b>-$%.2f million</b>: that is the most cash the program needs before it turns positive. The cumulative benefit passes the cumulative cost in <b>quarter %s</b>. By quarter 12 the plan has cost $%.2f million and delivered $%.2f million.' % (PEAKQ, PEAK, PAYQ, TOTC, TOTB))
    + p('Phasing matters for two reasons. The peak funding need is smaller than it would be if all %d people started together, and wave 1 produces completion data that you can use to adjust waves 2 and 3. If wave 1\u2019s completion rate is 40%% instead of 55%%, benefits fall and payback moves out, which is why the plan has a review gate after each wave.' % sum(w[2] for w in WAVES))
    + PRAC('Plan in waves, fund to the peak of the cumulative net, and put a measured gate after each wave before releasing the next.'))
LESSONS.append(Q(('I', 'C'), 'resource-planning-and-multiphase-rollout', 'Plan resources, develop them and phase the rollout', 'Create',
    'Plan three waves of training and coaching, find the peak funding need and the payback quarter, and set gates between waves.',
    'The most cash the program needs',
    'The executives will fund the program but ask when it pays back and how much cash it needs at its worst. The Master Black Belt must plan it in phases.',
    'Compute cost, benefit, peak need and payback for a phased plan.', L,
    ('A second setting: a hospital', 'A hospital trains three waves of staff in improvement methods. Wave 1 shows a lower completion rate than planned, so wave 2 adds coaching hours before it starts.'),
    'Waves limit the funding at risk and let results from one wave change the next. The plan is only as good as the completion rate assumption, so measure it at the first gate.',
    tbl('Summary %s' % TIT, ['Quantity', 'Value'], [('Peak funding need', '$%.2f M' % PEAK), ('Quarter of the peak', PEAKQ), ('Payback quarter', PAYQ), ('Cost to quarter 12', '$%.2f M' % TOTC), ('Benefit to quarter 12', '$%.2f M' % TOTB)]),
    [('n_pk', 'Peak funding need ($ million)', round(PEAK, 2), 0.02, 'The lowest cumulative net, as a positive number.'), ('n_pq', 'Payback quarter', PAYQ, 0.1, 'The first quarter with a positive cumulative net.'), ('n_tc', 'Total cost to quarter 12 ($ million)', round(TOTC, 2), 0.02, 'Add all quarterly costs.'), ('n_tb', 'Total benefit to quarter 12 ($ million)', round(TOTB, 2), 0.02, 'Add all quarterly benefits.')],
    'peak %.3f at q%d payback q%s cost %.3f benefit %.3f.' % (PEAK, PEAKQ, PAYQ, TOTC, TOTB),
    ('Wave 1 completes 40 percent of its projects against a plan of 55 percent. What do you do at the gate?', ['Release wave 2 as planned.', 'Hold wave 2, find why wave 1 is short, adjust coaching or project selection, then re-plan.', 'Cancel the program.'], 1, ['The gate exists to use this information.', 'Right.', 'Too drastic on one wave.']),
    ('Write four or five sentences to the sponsor on the funding need and payback.', '<p>\u201cThe plan trains three waves of people, 40, 90 and 140, beginning in quarters 1, 4 and 8. The program needs up to $%.2f million before it turns positive in quarter %d, and by quarter 12 it has cost $%.2f million and delivered $%.2f million. The result depends on the completion rate of the first wave, which we will measure at the gate before quarter 4.\u201d</p>' % (PEAK, PAYQ, TOTC, TOTB), ['States the peak need', 'Gives the payback quarter', 'Names the key assumption', 'Describes the gate']),
    dict(kind='table', caption='Quarterly plan.', cols=['Quarter', 'Cost', 'Benefit', 'Cumulative net'], rows=6, req=3),
    [('The peak funding need is:', 'The lowest point of the cumulative net', 'The largest single cost', 'The first quarter of benefit'), ('A phased rollout helps because it:', 'Limits funds at risk and lets early results adjust later waves', 'Makes the plan shorter', 'Removes the need for coaching'), ('Payback is the quarter in which:', 'Cumulative benefit passes cumulative cost', 'Training ends', 'The first project completes')],
    'Plan three waves for a rollout you know, with a cost and benefit for each quarter.', 'What did your last rollout assume about completion that you never measured?',
    [('Multiphase plan', 'A rollout in stages, with gates between them.'), ('Resource development', 'Training and coaching to build the capacity the plan needs.'), ('Cumulative net', 'Running total of benefit minus cost.'), ('Gate', 'A review that releases or adjusts the next wave.')],
    [('List the waves.', 'People, belts, start quarter.'), ('Cost each wave.', 'Training and coaching.'), ('Add benefits with a lag.', 'Completion rate times project value.'), ('Find the minimum net.', 'That is the funding need.'), ('Set the gates.', 'Measure completion before the next wave.')],
    ('Cumulative net by quarter: -1, -3, -2, 0, 2. What is the peak funding need and when is payback?', '<p>The peak is $3 in quarter 2. Cumulative net first exceeds zero in quarter 5.</p>'),
    ('plan', 'the wave table, quarterly cash flow and payback.')))

# ===== I.D DMADV gates for a new product
CTQ = [('Seal strength (N)', 42.0, 36.0, None, 0.55, 3.0), ('Film thickness (microns)', 50.0, 46.0, 54.0, 1.15, 3.0), ('Roll width (mm)', 1200.0, 1197.0, 1203.0, 0.55, 3.0), ('Surface gloss (GU)', 78.0, 72.0, None, 1.40, 3.0), ('Yellowing index', 3.1, None, 5.0, 0.45, 3.0), ('Haze (percent)', 2.1, None, 3.0, 0.25, 3.0)]   # name, predicted mean, LSL, USL, predicted sd
def cpk_of(m, lsl, usl, sd):
    c = []
    if usl is not None: c.append((usl - m) / (3 * sd))
    if lsl is not None: c.append((m - lsl) / (3 * sd))
    return min(c)
CPKS = [cpk_of(c[1], c[2], c[3], c[4]) for c in CTQ]
GATE = 1.33; FAIL = [c[0] for c, k in zip(CTQ, CPKS) if k < GATE]
def dpm_of(m, lsl, usl, sd):
    x = 0.0
    if usl is not None: x += float(ss.norm.sf((usl - m) / sd))
    if lsl is not None: x += float(ss.norm.cdf((lsl - m) / sd))
    return x
DEF = [dpm_of(c[1], c[2], c[3], c[4]) for c in CTQ]; RTYD = float(np.prod([1 - d for d in DEF])); DPMO_T = 1e6 * (1 - RTYD) / len(CTQ)
SIGMA_LVL = float(ss.norm.ppf(1 - DPMO_T / 1e6) + 1.5)
PH = [('Define', 'Customer needs, CTQs, business case', 'Charter and CTQ list approved'), ('Measure', 'Measure what matters to the customer, benchmark and set specifications', 'Specifications and targets signed off'), ('Analyze', 'Generate and choose concept designs', 'Preferred concept with predicted performance'), ('Design', 'Detailed design and a prediction of capability', 'Predicted Cpk at or above the gate for every CTQ'), ('Verify', 'Pilot, confirm capability and hand over', 'Pilot capability confirmed and control plan in place')]
L = (h('A case from the plant: a new film, designed to be right the first time') + p('A new packaging film is being designed. <b>DMADV</b> (define, measure, analyze, design, verify) is used when there is no process to improve or when an existing one cannot reach the target by improvement. It differs from DMAIC in the middle: instead of finding and removing causes, the team creates a design and shows it can meet the requirement before it is built. Each phase ends at a gate %s.' % TIT)
    + tbl('The five phases and their gates', ['Phase', 'Purpose', 'Gate to pass'], PH)
    + p('At the end of design the team predicts capability for six critical-to-quality characteristics (CTQs) from tolerance analysis and pilot trials. The company\u2019s gate is a predicted Cpk of at least <b>%.2f</b> for each CTQ.' % GATE)
    + tbl('Predicted capability at the design gate', ['CTQ', 'Predicted mean', 'LSL', 'USL', 'Predicted sd', 'Cpk', 'Gate'], [(c[0], '%g' % c[1], '-' if c[2] is None else '%g' % c[2], '-' if c[3] is None else '%g' % c[3], '%g' % c[4], '%.2f' % k, 'Pass' if k >= GATE else 'Fail') for c, k in zip(CTQ, CPKS)])
    + p('Two CTQs fail the gate: <b>%s</b>. The design does not pass. The team does not average the Cpk values or argue that the others are high; each CTQ is a customer requirement. The decision is to return to the design phase for the failing CTQs, by moving the mean, reducing variation or widening the tolerance with the customer\u2019s agreement.' % ' and '.join(FAIL))
    + p('Expected defects: treating each CTQ as normal with the predicted mean and sd, the chance of a unit being out of specification on at least one CTQ is <b>%s</b>, a rolled throughput yield of %s and about <b>%.0f defects per million opportunities</b>, a sigma level of roughly <b>%.1f</b> (with the usual 1.5 shift). DMADV exists to catch this before launch, when a change costs a drawing instead of a tool.' % (pct(1 - RTYD, 1), pct(RTYD, 1), DPMO_T, SIGMA_LVL))
    + PRAC('Hold the gate on every CTQ separately, report the predicted rolled yield, and send failing characteristics back to design before any tooling is bought.'))
LESSONS.append(Q(('I', 'D'), 'dmadv-phase-gates-for-a-new-product', 'Hold a DMADV design gate on predicted capability', 'Evaluate',
    'Run the five DMADV phases, test predicted Cpk for each CTQ against a gate, and compute the expected rolled yield and sigma level of a design.',
    'Six CTQs, two that fail',
    'A new film is at the design gate. Predicted capability is in for six CTQs. The Master Black Belt must decide whether the design may move to verification.',
    'Compute Cpk for each CTQ, apply the gate and estimate the rolled yield.', L,
    ('A second setting: a hospital', 'A new discharge process is designed for DMADV. The gate asks for predicted compliance on six required steps. Two steps fall short, so the design goes back before the pilot.'),
    'DMADV is gate driven. Averages hide the CTQs that fail, so the gate tests each one.',
    tbl('Summary %s' % TIT, ['Quantity', 'Value'], [('CTQs failing the gate', len(FAIL)), ('Lowest Cpk', '%.2f' % min(CPKS)), ('Rolled throughput yield', pct(RTYD, 1)), ('DPMO', '%.0f' % DPMO_T), ('Sigma level', '%.1f' % SIGMA_LVL)]),
    [('n_f', 'Number of CTQs below the Cpk gate of 1.33', len(FAIL), 0.1, 'Count the Fail rows.'), ('n_m', 'Lowest Cpk of the six', round(min(CPKS), 2), 0.02, 'The smaller of the two sided Cpk for each CTQ, then the minimum.'), ('n_r', 'Rolled throughput yield (percent)', round(100 * RTYD, 1), 0.2, 'Multiply the probabilities of being within specification.'), ('n_d', 'Defects per million opportunities', round(DPMO_T), 20, 'One minus yield, divided by six, times a million.')],
    'cpk %s fail %s rty %.4f dpmo %.0f sigma %.2f.' % ([round(k, 2) for k in CPKS], FAIL, RTYD, DPMO_T, SIGMA_LVL),
    ('Four of six CTQs pass with Cpk above 2.0 and two fail at 1.1. The average Cpk is 1.8. Does the design pass?', ['Yes, the average is above the gate.', 'No, each CTQ must meet the gate.', 'Yes, if the failing ones are not important to the team.'], 1, ['An average hides the failures.', 'Right.', 'Importance is set by the customer.']),
    ('Write four or five sentences to the design review board stating the gate outcome.', '<p>\u201cAt the design gate, %d of six CTQs meet the predicted Cpk of %.2f. %s fall below, with the lowest Cpk at %.2f. The predicted rolled throughput yield is %s, about %.0f DPMO, so the design does not pass and returns to the design phase for those two characteristics. We will bring back a revised prediction.\u201d</p>' % (6 - len(FAIL), GATE, ' and '.join(FAIL), min(CPKS), pct(RTYD, 1), DPMO_T), ['States the number passing', 'Names the failing CTQs', 'Gives yield and DPMO', 'States the decision']),
    dict(kind='table', caption='Gate review.', cols=['CTQ', 'Cpk', 'Pass or fail'], rows=6, req=4),
    [('DMADV is used when:', 'There is no process to improve or improvement cannot reach the target', 'A process has a small defect', 'Only cost is the issue'), ('The design gate tests:', 'Predicted capability for each CTQ', 'The average of all CTQs', 'Training attendance'), ('Rolled throughput yield is:', 'The product of the within-specification probabilities', 'The average yield', 'The lowest yield')],
    'List the CTQs of a design you know and estimate the Cpk for each.', 'Which design did your organization launch with a CTQ nobody had predicted capability for?',
    [('DMADV', 'Define, measure, analyze, design, verify: a method for creating a design or process.'), ('CTQ', 'A characteristic critical to the customer\u2019s quality.'), ('Design gate', 'The review that tests predicted capability before verification.'), ('Rolled throughput yield', 'The probability that a unit is good on every CTQ.')],
    [('List the CTQs.', 'From the customer requirements.'), ('Predict mean and sd.', 'From tolerance analysis and trials.'), ('Compute Cpk.', 'The smaller of the two sides.'), ('Apply the gate.', 'Every CTQ separately.'), ('Return or release.', 'Fix the failing ones first.')],
    ('A CTQ has mean 10, sd 0.5, LSL 8.5 and USL 12. What is its Cpk?', '<p>Upper: (12-10)/1.5 = 1.33. Lower: (10-8.5)/1.5 = 1.00. Cpk = 1.00, so it fails a gate of 1.33.</p>'),
    ('analytics', 'the CTQ table, Cpk, gate and rolled yield.')))

# ===== I.E project identification workshop
IDEAS = ['Reduce coating weight variation', 'Cut changeover time on line 3', 'Fewer roll rejects at slitting', 'Shorten laminating warm-up', 'Reduce pallet damage', 'Improve first-pass film inspection', 'Cut unplanned downtime on the winder', 'Reduce scrap from edge trim', 'Stabilize adhesive viscosity', 'Cut late shipments to key accounts', 'Reduce core shortages', 'Improve label accuracy', 'Standardize startup checks', 'Reduce rework at laminating', 'Cut warehouse picking errors', 'Improve supplier film quality', 'Reduce compressed air leaks', 'Cut paperwork on release', 'Speed up lab testing', 'Reduce customer claims for wrinkles']
NI = len(IDEAS)
BEN = R13.integers(1, 6, NI); EFF = R13.integers(1, 6, NI); RSK = R13.integers(1, 6, NI); ALIGN = R13.integers(1, 6, NI)
W_ = {'benefit': 0.40, 'alignment': 0.25, 'effort': 0.20, 'risk': 0.15}   # effort and risk count against, scored as (6 - score)
SC = [W_['benefit'] * BEN[i] + W_['alignment'] * ALIGN[i] + W_['effort'] * (6 - EFF[i]) + W_['risk'] * (6 - RSK[i]) for i in range(NI)]
ORD = list(np.argsort(SC)[::-1]); TH_ = 3.0; PASS_ = [i for i in range(NI) if SC[i] >= TH_]
FUN = [NI, len(PASS_), int(round(len(PASS_) * 0.5)), int(round(len(PASS_) * 0.5 * 0.6))]
WK_H = 3.0; PEOPLE = 12; WK_COST = PEOPLE * WK_H * 95
L = (h('A case from the plant: twenty ideas in one afternoon') + p('A <b>project identification workshop</b> is a facilitated session in which operations, quality, finance and customer-facing staff generate improvement ideas and screen them against the same criteria. The goal is a ranked list with enough shared understanding that the qualified ones can go to a charter, not a long list of complaints %s.' % TIT)
    + p('The facilitator keeps three rules: separate generating from judging, ask for ideas about customers, cost, safety and delivery in turn so no area dominates, and score only after every idea is clear to everyone. %d people met for %.0f hours (%s of staff time at $95 an hour). They produced %d ideas and scored each from 1 to 5 on four criteria. Effort and risk count against an idea, so they are reversed (6 minus the score). The weights are benefit %.0f%%, alignment with the plan %.0f%%, effort %.0f%% and risk %.0f%%.' % (PEOPLE, WK_H, money(WK_COST), NI, 100 * W_['benefit'], 100 * W_['alignment'], 100 * W_['effort'], 100 * W_['risk']))
    + tbl('The five highest scoring ideas', ['Idea', 'Benefit', 'Align', 'Effort', 'Risk', 'Score'], [(IDEAS[i], BEN[i], ALIGN[i], EFF[i], RSK[i], '%.2f' % SC[i]) for i in ORD[:5]])
    + p('With a screening threshold of <b>%.1f</b>, %d of the %d ideas qualify for the next step. The funnel after that is typical: about half of the qualified ideas survive a charter review with a business case, and about 60%% of those are approved and resourced.' % (TH_, len(PASS_), NI))
    + tbl('Expected funnel', ['Stage', 'Ideas'], [('Ideas generated', FUN[0]), ('Qualify at the screen', FUN[1]), ('Survive charter review (about half)', FUN[2]), ('Approved and resourced (about 60%)', FUN[3])])
    + p('The workshop is only the first filter. The scores are a conversation tool, not a verdict: the facilitator should look at the ideas that rank just below the threshold and at any high-benefit idea with a high effort or risk, which may need a smaller first step.')
    + PRAC('Generate first, score later with agreed weights, show the funnel, and check the borderline ideas before the list is closed.'))
LESSONS.append(Q(('I', 'E'), 'project-identification-workshop', 'Run a project identification workshop and screen the ideas', 'Apply',
    'Facilitate a session that generates ideas by area, score them with weights, apply a threshold and forecast how many reach approval.',
    'Twenty ideas and three hours',
    'A leadership team wants a list of improvement projects by Friday. The Master Black Belt must facilitate a workshop and screen the ideas.',
    'Score the ideas, apply a threshold and compute the funnel.', L,
    ('A second setting: a hospital', 'Twelve clinicians generate ideas for a ward. Weighted scores put a discharge delay idea first; a staffing idea scores high on benefit but is held back by effort and goes forward as a smaller pilot.'),
    'Screening with agreed weights keeps the loudest voice from choosing the projects, and the funnel sets expectations for how many will actually start.',
    tbl('Summary %s' % TIT, ['Quantity', 'Value'], [('Ideas', NI), ('Top score', '%.2f' % SC[ORD[0]]), ('Ideas at or above %.1f' % TH_, len(PASS_)), ('Expected approved projects', FUN[3]), ('Workshop staff cost', money(WK_COST))]),
    [('n_t', 'Score of the top idea', round(SC[ORD[0]], 2), 0.02, 'Weighted sum with effort and risk reversed.'), ('n_q', 'Ideas that score %.1f or higher' % TH_, len(PASS_), 0.1, 'Count the scores.'), ('n_a', 'Expected approved projects', FUN[3], 0.1, 'Half survive review, then 60 percent are approved.'), ('n_c', 'Staff cost of the workshop ($)', round(WK_COST), 1, 'People times hours times rate.')],
    'top %s score %.3f pass %d funnel %s.' % (IDEAS[ORD[0]], SC[ORD[0]], len(PASS_), FUN),
    ('An idea has the highest benefit score but also the highest effort score and ranks tenth. What do you do?', ['Drop it.', 'Keep it on the list and ask whether a smaller first step could capture part of the benefit.', 'Move it to first place because of the benefit.'], 1, ['It may hold value.', 'Right.', 'Ignores effort.']),
    ('Write four or five sentences telling the leaders what the workshop produced.', '<p>\u201cThe workshop of %d people produced %d ideas, scored on benefit, alignment, effort and risk. %d ideas scored %.1f or higher; the top three are %s, %s and %s. We expect about %d of them to be chartered and resourced after review. We recommend sending the top group to charter review next week, and looking again at the two high-benefit, high-effort ideas for a smaller first step.\u201d</p>' % (PEOPLE, NI, len(PASS_), TH_, IDEAS[ORD[0]].lower(), IDEAS[ORD[1]].lower(), IDEAS[ORD[2]].lower(), FUN[3]), ['States what was produced', 'Gives the screen result', 'Gives the funnel', 'Recommends the next step']),
    dict(kind='table', caption='Idea screening.', cols=['Idea', 'Benefit', 'Alignment', 'Effort', 'Risk', 'Score'], rows=6, req=3),
    [('A project identification workshop should:', 'Generate ideas first and score them later with agreed criteria', 'Vote on ideas as they appear', 'Be limited to quality staff'), ('Effort and risk in the score:', 'Count against an idea, so are reversed', 'Add to the score', 'Are ignored'), ('The expected funnel shows:', 'How many ideas are likely to become approved projects', 'Which idea is best', 'The workshop cost')],
    'Plan a workshop for your area: who attends, what criteria, what weights.', 'Which project in your organization was chosen because someone argued for it loudest?',
    [('Project identification workshop', 'A facilitated session that generates and screens improvement ideas.'), ('Screening criteria', 'The agreed measures used to score ideas.'), ('Funnel', 'The expected falling number of ideas at each stage.'), ('Threshold', 'The score above which an idea goes to charter review.')],
    [('Set the criteria and weights.', 'Before ideas are heard.'), ('Generate by area.', 'Customer, cost, safety, delivery.'), ('Clarify each idea.', 'So all understand it.'), ('Score and rank.', 'Reverse effort and risk.'), ('Apply the threshold and review the borderline.', 'Then forecast the funnel.')],
    ('An idea scores benefit 5, alignment 4, effort 4, risk 2. Weights 0.4, 0.25, 0.2, 0.15. What is its score?', '<p>0.4*5 + 0.25*4 + 0.2*(6-4) + 0.15*(6-2) = 2.0 + 1.0 + 0.4 + 0.6 = 4.0.</p>'),
    ('plan', 'the idea list, weights, scores and funnel.')))

# ===== II.D organizational structure for deployment
EMP = 4200; BB_RATIO = 100; GB_RATIO = 40; MBB_PER_BB = 15
NBB = int(np.ceil(EMP / BB_RATIO)); NGB = int(np.ceil(EMP / GB_RATIO)); NMBB = int(np.ceil(NBB / MBB_PER_BB))
BB_PROJ = 3.0; GB_PROJ = 1.5; COMPL = 0.7
PROJ_YR = (NBB * BB_PROJ + NGB * GB_PROJ) * COMPL
BB_TIME = 0.75; GB_TIME = 0.15   # share of working time spent on projects
FTE_BELT = NBB * BB_TIME + NGB * GB_TIME + NMBB * 1.0
OPTS = [('Central team', {'control and consistency': 5, 'speed of local response': 2, 'fit with local processes': 2, 'cost': 3, 'builds local ownership': 2}),
        ('Federated (each division runs its own)', {'control and consistency': 2, 'speed of local response': 5, 'fit with local processes': 5, 'cost': 2, 'builds local ownership': 5}),
        ('Hub and spoke (central core, belts in divisions)', {'control and consistency': 4, 'speed of local response': 4, 'fit with local processes': 4, 'cost': 4, 'builds local ownership': 4})]
WT = {'control and consistency': 0.25, 'speed of local response': 0.20, 'fit with local processes': 0.20, 'cost': 0.15, 'builds local ownership': 0.20}
OSC = [(n, sum(WT[k] * v for k, v in sc.items())) for n, sc in OPTS]; BESTO = max(OSC, key=lambda x: x[1])
DIVN = [('Coating', 1250), ('Slitting and packaging', 1100), ('Laminating', 900), ('Shipping and warehouse', 950)]
DBB = [(n, e, int(round(e / BB_RATIO))) for n, e in DIVN]
L = (h('A case from the plant: who reports to whom') + p('A deployment needs a structure as well as a plan. <b>Belt ratios</b> give a first size: here one Black Belt for every %d employees, one Green Belt for every %d and one Master Black Belt for every %d Black Belts, for a company of <b>%s employees</b> %s.' % (BB_RATIO, GB_RATIO, MBB_PER_BB, '{:,}'.format(EMP), TIT))
    + tbl('Belts needed', ['Role', 'Ratio', 'Number', 'Share of time on projects'], [('Master Black Belt', '1 per %d Black Belts' % MBB_PER_BB, NMBB, '100% (coaching, training, portfolio)'), ('Black Belt', '1 per %d employees' % BB_RATIO, NBB, pct(BB_TIME)), ('Green Belt', '1 per %d employees' % GB_RATIO, NGB, pct(GB_TIME))])
    + p('That is <b>%.0f full-time equivalents</b> of improvement capacity. If a Black Belt completes %.0f projects a year and a Green Belt %.1f, at a %s completion rate, the structure delivers about <b>%.0f projects a year</b>.' % (FTE_BELT, BB_PROJ, GB_PROJ, pct(COMPL), PROJ_YR))
    + h('Which structure?') + p('The next question is where the belts sit. Three common structures are scored from 1 to 5 on five criteria and weighted by what the executives said matters most.')
    + tbl('Structure options', ['Structure'] + list(WT.keys()) + ['Weighted score'], [[n] + [sc[k] for k in WT] + ['%.2f' % s] for (n, sc), (_n, s) in zip(OPTS, OSC)])
    + p('Weights: %s. The best score is <b>%s</b> at %.2f. A hub and spoke structure keeps method, training and the portfolio with a small central core, and places belts in the divisions where the process knowledge sits.' % (', '.join('%s %.0f%%' % (k, 100 * v) for k, v in WT.items()), BESTO[0].lower(), BESTO[1]))
    + tbl('Black Belts by division at one per 100 employees', ['Division', 'Employees', 'Black Belts'], DBB)
    + p('Two checks before agreeing the structure: every belt needs a named sponsor and a line manager who has released their time, and the central core needs enough Master Black Belts to coach the belts (here %d against %d Black Belts).' % (NMBB, NBB))
    + PRAC('Size by ratios, check the time each role really has, then choose the structure with scores the executives have weighted themselves.'))
LESSONS.append(Q(('II', 'D'), 'deployment-structure-and-belt-ratios', 'Design the deployment structure and size the belt roles', 'Apply',
    'Size the belt roles from ratios, compute capacity and projects, and score central, federated and hub and spoke structures.',
    'A company of 4,200 and no structure',
    'The executives have agreed to a program for 4,200 employees. The Master Black Belt must say how many belts, where they sit and what the program can deliver.',
    'Compute belt numbers, capacity and a weighted structure score.', L,
    ('A second setting: a hospital system', 'A health system of 9,000 uses a hub and spoke structure: a central quality office with Master Black Belts, and Black and Green Belts in each hospital.'),
    'Ratios give a first size, time shares give the real capacity, and the structure choice is a weighted decision, not a default.',
    tbl('Summary %s' % TIT, ['Quantity', 'Value'], [('Black Belts', NBB), ('Green Belts', NGB), ('Master Black Belts', NMBB), ('Full-time equivalents', '%.0f' % FTE_BELT), ('Projects a year', '%.0f' % PROJ_YR), ('Best structure', BESTO[0])]),
    [('n_b', 'Black Belts needed', NBB, 0.1, 'Employees divided by 100, rounded up.'), ('n_m', 'Master Black Belts needed', NMBB, 0.1, 'Black Belts divided by 15, rounded up.'), ('n_f', 'Full-time equivalents of improvement capacity', round(FTE_BELT), 1, 'Black Belts at 75 percent, Green Belts at 15 percent, Master Black Belts at 100 percent.'), ('n_s', 'Weighted score of the hub and spoke structure', round(OSC[2][1], 2), 0.02, 'Sum of weight times score.')],
    'bb %d gb %d mbb %d fte %.2f proj %.1f scores %s.' % (NBB, NGB, NMBB, FTE_BELT, PROJ_YR, [round(s, 3) for _n, s in OSC]),
    ('Finance proposes to double the belt ratios to save cost. What is the most useful reply?', ['Agree, since belts are expensive.', 'Show the effect on projects a year and on the capacity to coach, then let the executives decide.', 'Refuse any change.'], 1, ['Capacity falls.', 'Right.', 'Not a conversation.']),
    ('Write four or five sentences recommending the structure to the executives.', '<p>\u201cAt one Black Belt per 100 employees and one Green Belt per 40, the company needs %d Black Belts, %d Green Belts and %d Master Black Belts, about %.0f full-time equivalents, delivering around %.0f projects a year. On the five criteria you weighted, %s scores highest at %.2f. We recommend it, with every belt placed in a division and coached by the central core.\u201d</p>' % (NBB, NGB, NMBB, FTE_BELT, PROJ_YR, BESTO[0].lower(), BESTO[1]), ['Gives belt numbers', 'Gives capacity and projects', 'Names the structure and score', 'Gives a recommendation']),
    dict(kind='table', caption='Deployment structure.', cols=['Role', 'Ratio', 'Number', 'Time on projects'], rows=4, req=3),
    [('Belt ratios are:', 'A first sizing based on employees', 'A guarantee of results', 'Fixed by the standard'), ('A hub and spoke structure has:', 'A central core and belts in the divisions', 'No central team', 'Only Black Belts'), ('Master Black Belts per Black Belts is set so that:', 'There is time to coach every belt', 'Cost is zero', 'Every project is large')],
    'Size the roles for your organization using ratios, then check the time each role really has.', 'Who coaches your belts, and how many belts does each coach have?',
    [('Belt ratio', 'The number of belts per employee or per other belt.'), ('Hub and spoke', 'A central core with belts located in the divisions.'), ('Federated', 'Each division runs its own program.'), ('Full-time equivalent', 'A full-time worth of effort, regardless of how many people share it.')],
    [('Count employees.', 'The base for the ratios.'), ('Apply the ratios.', 'Round up each role.'), ('Add time shares.', 'Capacity in full-time equivalents.'), ('Compute projects.', 'Per belt and completion rate.'), ('Score the structures.', 'Weighted criteria.')],
    ('A company has 1,500 employees. At 1 Black Belt per 100 and 1 Master Black Belt per 15 Black Belts, how many of each?', '<p>15 Black Belts and 1 Master Black Belt.</p>'),
    ('deploy', 'belt ratios, capacity, projects and the weighted structure score.')))

# ===== III.B portfolio performance measurement
PJ = []
for i in range(14):
    plan_b = float(R13.choice([0.2, 0.3, 0.4, 0.5, 0.6, 0.8])); real = plan_b * float(R13.uniform(0.4, 1.15))
    plan_d = int(R13.choice([90, 120, 150, 180])); act_d = int(plan_d * R13.uniform(0.85, 1.5))
    done = i < 11
    PJ.append((i + 1, plan_b, round(real, 2) if done else None, plan_d, act_d if done else None, done))
DONE = [x for x in PJ if x[5]]
BREAL = sum(x[2] for x in DONE) / sum(x[1] for x in DONE)
ONTIME = sum(1 for x in DONE if x[4] <= x[3]) / len(DONE)
CYC = sum(x[4] for x in DONE) / len(DONE); CYCP = sum(x[3] for x in DONE) / len(DONE)
WIP = sum(1 for x in PJ if not x[5]); THR = len(DONE) / 12.0   # per month over twelve months
BACK = WIP / THR
LATE_RISK = [x[0] for x in DONE if x[4] > 1.25 * x[3]]
L = (h('A case from the plant: a dashboard the board can read') + p('A portfolio is measured on its results and on its flow. Four <b>portfolio measures</b> cover both: <b>benefit realization</b> (realized benefit divided by planned benefit for completed projects), <b>on-time completion</b> (the share finished by the planned date), <b>cycle time</b> (days from charter to close) and <b>flow</b> (work in progress against projects completed per month). Each has a threshold agreed in advance %s.' % TIT)
    + tbl('Fourteen projects in the portfolio over twelve months', ['Project', 'Planned benefit ($M)', 'Realized ($M)', 'Planned days', 'Actual days', 'Status'], [(x[0], '%.2f' % x[1], '-' if x[2] is None else '%.2f' % x[2], x[3], '-' if x[4] is None else x[4], 'Closed' if x[5] else 'Open') for x in PJ])
    + p('For the %d closed projects:' % len(DONE))
    + tbl('Portfolio measures', ['Measure', 'Value', 'Threshold', 'Status'], [('Benefit realization', pct(BREAL, 0), '85% or more', 'Meets' if BREAL >= 0.85 else 'Below'), ('On-time completion', pct(ONTIME, 0), '75% or more', 'Meets' if ONTIME >= 0.75 else 'Below'), ('Average cycle time (days)', '%.0f against %.0f planned' % (CYC, CYCP), 'Within 10% of plan', 'Meets' if CYC <= 1.1 * CYCP else 'Over'), ('Work in progress', WIP, '', ''), ('Throughput (closed per month)', '%.2f' % THR, '', ''), ('Time to clear the open projects (months)', '%.1f' % BACK, 'Under 4', 'Meets' if BACK < 4 else 'Over')])
    + p('Where a measure is below threshold, ask what drives it. A low realization with on-time delivery often means the benefit estimates were optimistic; a long cycle time with good realization means projects are too large or wait too long for resources. Project %s ran more than 25%% over their planned days: look at them first.' % (', '.join(str(i) for i in LATE_RISK) if LATE_RISK else '(none)'))
    + p('Realization is measured on <b>closed</b> projects only, because an open project has not yet realized its benefit. Reporting only the projects that are going well biases every measure upward, so the dashboard lists every chartered project.')
    + PRAC('Choose four measures, set thresholds before the data arrive, report all chartered projects, and use the pattern across measures to ask the next question.'))
LESSONS.append(Q(('III', 'B'), 'portfolio-performance-measures', 'Measure a project portfolio: realization, timeliness and flow', 'Evaluate',
    'Compute benefit realization, on-time completion, cycle time and time to clear the portfolio, and read them together against thresholds.',
    'Fourteen projects and four numbers',
    'The board asks for one page on how the program is performing. The Master Black Belt must choose the measures and read them.',
    'Compute the measures and compare them with thresholds.', L,
    ('A second setting: a hospital', 'A hospital reports realization and cycle time for its improvement projects. Good realization but a cycle time twice the plan points to projects waiting for sign-off, not poor ideas.'),
    'Read measures together: one number rarely explains itself, and the pattern across them points to the next question.',
    tbl('Summary %s' % TIT, ['Quantity', 'Value'], [('Benefit realization', pct(BREAL, 0)), ('On-time', pct(ONTIME, 0)), ('Average cycle time (days)', '%.0f' % CYC), ('Work in progress', WIP), ('Months to clear', '%.1f' % BACK)]),
    [('n_r', 'Benefit realization (percent)', round(100 * BREAL), 1, 'Realized divided by planned, closed projects only.'), ('n_o', 'On-time completion (percent)', round(100 * ONTIME), 1, 'Closed projects with actual days no more than planned.'), ('n_c', 'Average actual cycle time (days)', round(CYC), 1, 'Mean of actual days.'), ('n_b', 'Months to clear the open projects', round(BACK, 1), 0.1, 'Work in progress divided by closed per month.')],
    'realization %.3f ontime %.3f cycle %.1f plan %.1f wip %d thr %.3f clear %.2f.' % (BREAL, ONTIME, CYC, CYCP, WIP, THR, BACK),
    ('Realization is 95 percent but cycle time is double the plan. What is the most useful next question?', ['Are the benefit estimates wrong?', 'Why do projects wait: resources, approvals or scope?', 'Should the program stop?'], 1, ['Realization is fine.', 'Right.', 'No evidence for that.']),
    ('Write four or five sentences for the board on how the program is performing.', '<p>\u201cOf the %d projects chartered, %d have closed. Those closed realized %s of their planned benefit, and %s finished on time, with an average cycle time of %.0f days against %.0f planned. Work in progress would take %.1f months to clear at the current rate. We will look first at the projects that ran over by a quarter and report again next month.\u201d</p>' % (len(PJ), len(DONE), pct(BREAL, 0), pct(ONTIME, 0), CYC, CYCP, BACK), ['Reports realization and timeliness', 'Reports cycle time', 'Reports flow', 'States the next step']),
    dict(kind='table', caption='Portfolio measures.', cols=['Measure', 'Value', 'Threshold', 'Status'], rows=5, req=3),
    [('Benefit realization is measured on:', 'Closed projects', 'All projects', 'Open projects only'), ('Time to clear is:', 'Work in progress divided by projects closed per month', 'Planned days', 'The longest cycle time'), ('A dashboard should list:', 'Every chartered project', 'Only successful ones', 'Only open ones')],
    'Draft a one-page measure set for your portfolio with thresholds.', 'Which measure does your organization report that you cannot check against closed projects?',
    [('Benefit realization', 'Realized benefit divided by planned benefit for closed projects.'), ('On-time completion', 'Share of closed projects finished by the planned date.'), ('Cycle time', 'Days from charter to close.'), ('Time to clear', 'Work in progress divided by closed projects a month.')],
    [('Choose the measures.', 'Results and flow.'), ('Set thresholds.', 'Before the data.'), ('List every project.', 'Closed and open.'), ('Compute on closed.', 'For realization and cycle time.'), ('Read together.', 'Pattern points to the question.')],
    ('Planned benefit on 4 closed projects: $1.0M. Realized: $0.8M. What is realization?', '<p>0.8 / 1.0 = 80 percent.</p>'),
    ('portfolio', 'the project table, the four measures and the thresholds.')))

# ===== V.A scoping and resourcing with champions, and executive reviews
CAND6 = [('Reduce coating weight variation', 620, 0.90, 4), ('Cut changeover time on line 3', 380, 0.55, 3), ('Fewer roll rejects at slitting', 450, 0.70, 4), ('Reduce unplanned winder downtime', 700, 1.10, 5), ('Cut late shipments to key accounts', 300, 0.35, 3), ('Improve first-pass film inspection', 520, 0.60, 5)]   # name, belt hours, benefit $M, months
CAP_H = 3 * 1000 * 0.75 * 0.5   # three Black Belts, 1,000 hours a year each, 75 percent available, for six months
MAXH = 500
for_rank = sorted(CAND6, key=lambda c: -c[2] / c[1]); SEL = []; used = 0
for c in for_rank:
    if c[1] <= MAXH and used + c[1] <= CAP_H: SEL.append(c); used += c[1]
OVER = [c[0] for c in CAND6 if c[1] > MAXH]; SELB = sum(c[2] for c in SEL); LEFT_H = CAP_H - used
REVQ = ['Is the problem statement still the one in the charter?', 'What data show the current state, and who collected it?', 'What has changed since the last review?', 'What decision do you need from me?', 'What is the next milestone and what could delay it?']
L = (h('A case from the plant: six requests, one pool of belt hours') + p('Champions and executives bring more projects than a team can run. <b>Scoping</b> means sizing each request to what one belt can finish in a defined time, and <b>resourcing</b> means matching the sized requests to the belt hours actually available. Three Black Belts have 1,000 hours a year each; 75%% of that is available for projects, and the planning window is six months, so the pool is <b>%.0f hours</b> %s.' % (CAP_H, TIT))
    + tbl('Requests from the champions', ['Request', 'Belt hours', 'Benefit ($M)', 'Benefit per hour ($)', 'Months'], [(c[0], c[1], '%.2f' % c[2], '%.0f' % (c[2] * 1e6 / c[1]), c[3]) for c in CAND6])
    + p('Two rules apply. A project should not need more than %d belt hours (larger ones are split or run as a program), and projects are taken in order of benefit per hour until the pool is used. %s %s are above the size limit.' % (MAXH, ', '.join(OVER) if OVER else 'None', 'is' if len(OVER) == 1 else 'are') if OVER else 'None are above the limit.')
    + tbl('What fits', ['Project', 'Hours', 'Benefit ($M)'], [(c[0], c[1], '%.2f' % c[2]) for c in SEL] + [('Total', used, '%.2f' % SELB)])
    + p('The selected projects use <b>%d hours</b> and carry <b>%s million</b> of benefit, leaving %d hours. The champions whose projects do not fit need an honest answer: not now, and either a smaller scope or a second window.' % (used, '$%.2f' % SELB, LEFT_H))
    + h('Executive reviews') + p('Once projects are running, executives review them at set points. The Master Black Belt agrees the timing (for example at the end of each DMAIC phase), the questions and the expectations with the champion in advance, so reviews produce decisions instead of status reading. Five questions cover most reviews:')
    + ul(*REVQ)
    + p('A review should end with a decision recorded: continue, change scope, add a resource, or stop.')
    + PRAC('Size projects to the belt hours available, take them by benefit per hour, tell the others why, and agree the review questions before the first review.'))
LESSONS.append(Q(('V', 'A'), 'scope-resource-and-review-with-champions', 'Scope and resource projects with champions and run executive reviews', 'Create',
    'Size requests to belt hours, fill the pool by benefit per hour, say no clearly and set the review questions.',
    'Six requests and 1,125 hours',
    'Six champions want projects started this quarter. The Master Black Belt has three Black Belts and must choose.',
    'Rank by benefit per hour, fill the pool and respect the size limit.', L,
    ('A second setting: a hospital', 'A hospital has two improvement coaches and eight requests. Requests that need more than the size limit are split, and the rest are taken in order of benefit per coach hour.'),
    'A clear yes and a clear no, with the reasoning, serve champions better than starting everything and finishing little.',
    tbl('Summary %s' % TIT, ['Quantity', 'Value'], [('Pool of hours', '%.0f' % CAP_H), ('Projects selected', len(SEL)), ('Hours used', used), ('Benefit selected ($M)', '%.2f' % SELB), ('Hours left', '%.0f' % LEFT_H)]),
    [('n_p', 'Belt hours in the pool', round(CAP_H), 1, 'Belts times hours times availability times the share of the year.'), ('n_s', 'Number of projects selected', len(SEL), 0.1, 'Rank by benefit per hour and fill the pool.'), ('n_b', 'Benefit of the selected projects ($ million)', round(SELB, 2), 0.02, 'Add the benefits.'), ('n_l', 'Hours left in the pool', round(LEFT_H), 1, 'Pool minus hours used.')],
    'pool %.0f sel %s used %d benefit %.3f left %.1f over %s.' % (CAP_H, [c[0] for c in SEL], used, SELB, LEFT_H, OVER),
    ('A champion asks you to squeeze in a project that needs 700 hours although the limit is 500. What do you do?', ['Accept it and drop others.', 'Ask to split it into scoped projects or run it as a program with its own resources.', 'Reject it without discussion.'], 1, ['Too large for one belt in the window.', 'Right.', 'Not constructive.']),
    ('Write four or five sentences telling the champions the result.', '<p>\u201cWe have %.0f belt hours for six months. We selected %d projects, using %d hours, with an expected benefit of $%.2f million. %s is above the %d-hour limit and should be split before it is considered. The other projects are not selected now, and we will review them in the next window with their scope reduced.\u201d</p>' % (CAP_H, len(SEL), used, SELB, OVER[0] if OVER else 'None', MAXH), ['Gives the pool', 'Lists the selection', 'Handles the oversized request', 'Explains what happens next']),
    dict(kind='table', caption='Project selection.', cols=['Request', 'Hours', 'Benefit', 'Per hour', 'Selected'], rows=6, req=4),
    [('Scoping means:', 'Sizing a request to what a belt can finish in the time', 'Writing the charter', 'Assigning a champion'), ('Projects are taken in order of:', 'Benefit per belt hour', 'Request date', 'Champion rank'), ('An executive review should end with:', 'A recorded decision', 'A status report', 'No action')],
    'List the project requests in your area with hours and benefits, and fill a pool.', 'When did you last say no to a project with a clear reason?',
    [('Scoping', 'Sizing a project to the time and skill of the belt who will run it.'), ('Belt hours', 'Hours a belt has available for project work.'), ('Benefit per hour', 'Expected benefit divided by belt hours.'), ('Executive review', 'A scheduled review of a project by champions or executives.')],
    [('Count the hours.', 'Belts, availability, window.'), ('Size each request.', 'Hours and benefit.'), ('Rank by benefit per hour.', 'Respect the size limit.'), ('Fill the pool.', 'Tell the others why.'), ('Agree review questions.', 'End each review with a decision.')],
    ('A pool of 800 hours. Requests: A 400 hours, $0.8M; B 300 hours, $0.9M; C 300 hours, $0.3M. Which are chosen?', '<p>Benefit per hour: B 3,000, A 2,000, C 1,000. B (300) then A (400) = 700 hours, $1.7M. C does not fit.</p>'),
    ('deploy', 'the request table, benefit per hour ranking and the pool.')))

# ===== V.B coaching non-belt participants
NB = 60; AW_H = 4; SK_H = 16; COACH_H_ = 6; GB_CONV = 0.15; GB_COURSE = 4200.0; RATE = 85.0
AW_COST = NB * AW_H * RATE; SK_N = 24; SK_COST = SK_N * SK_H * RATE; CO_COST = 18 * COACH_H_ * 120.0
NEWGB = NB * GB_CONV; TOTAL_NB = AW_COST + SK_COST + CO_COST
FROM_NB = TOTAL_NB / NEWGB; DIRECT = GB_COURSE + 40 * RATE
SUCC = [('Awareness (all 60 people)', AW_H, 'What the program is, how a project works, what is asked of team members'), ('Skills for team members (24 people)', SK_H, 'Data collection, process mapping, basic charts, running a meeting'), ('Coaching on live projects (18 people)', COACH_H_, 'On the job, from the project belt')]
L = (h('A case from the plant: the people who are not belts') + p('Most people who work on projects are not belts. They collect data, map a process, test a change or live with the result. <b>Non-belt coaching</b> gives them enough understanding and skill to do their part, and it is also the best source of future Green Belts %s.' % TIT)
    + tbl('Three layers of support for %d non-belt participants' % NB, ['Layer', 'Hours per person', 'Content'], SUCC)
    + p('Costs at %s an hour of staff time: awareness %s; skills for %d people %s; coaching of 18 people, six hours each at a coach rate of $120 an hour, %s. The program costs <b>%s</b> in total.' % (money(RATE), money(AW_COST), SK_N, money(SK_COST), money(CO_COST), money(TOTAL_NB)))
    + p('If %s of the participants later qualify as Green Belts, that is <b>%.1f new Green Belts</b>, at <b>%s</b> each through this route. A Green Belt course taken directly costs %s plus 40 hours of time, or %s. The non-belt route is not a cheaper training course; it spreads understanding to more people and lets you choose belts who have already shown they can do the work.' % (pct(GB_CONV), NEWGB, money(FROM_NB), money(GB_COURSE), money(DIRECT)))
    + p('What the coach does: explain why a measure matters, show how to collect it without bias, sit in on the first meeting, and check the first chart a participant makes. The belt on the project is the first coach, and the Master Black Belt supports the belt and watches for projects where participants are confused or reluctant.')
    + p('Check that coaching is working with two simple measures: participants who finish their data task on time, and the proportion who say they could explain the project to a colleague. Ask after the project, not during it.')
    + PRAC('Give everyone awareness, give team members the skills they will use, coach on the live project, and use it as the first screen for future belts.'))
LESSONS.append(Q(('V', 'B'), 'coach-non-belt-participants', 'Coach non-belt participants and build the next belts', 'Evaluate',
    'Design three layers of support for people who are not belts, cost them, and compare the route to Green Belt with direct training.',
    '60 people who are not belts',
    'Sixty operators, technicians and supervisors will join projects. The Master Black Belt must decide how much support they get and what it costs.',
    'Cost the three layers and compare the Green Belt routes.', L,
    ('A second setting: a hospital', 'Nurses and technicians on a ward project receive a short awareness session, the team members a half-day on data collection, and the ones who make charts get coaching from the project belt. Two later go on to Green Belt training.'),
    'Support non-belts for the work they will do, and treat the group as a pipeline, without making it a cheaper course.',
    tbl('Summary %s' % TIT, ['Quantity', 'Value'], [('Total cost', money(TOTAL_NB)), ('New Green Belts', '%.1f' % NEWGB), ('Cost per new Green Belt via this route', money(FROM_NB)), ('Direct Green Belt cost', money(DIRECT))]),
    [('n_t', 'Total cost of the program ($)', round(TOTAL_NB), 5, 'Awareness plus skills plus coaching.'), ('n_g', 'New Green Belts expected', round(NEWGB, 1), 0.1, 'Participants times conversion.'), ('n_c', 'Cost per new Green Belt through this route ($)', round(FROM_NB), 5, 'Total cost divided by new Green Belts.'), ('n_d', 'Cost of direct Green Belt training ($)', round(DIRECT), 5, 'Course fee plus 40 hours of time.')],
    'aw %.0f sk %.0f co %.0f total %.0f gb %.2f per %.0f direct %.0f.' % (AW_COST, SK_COST, CO_COST, TOTAL_NB, NEWGB, FROM_NB, DIRECT),
    ('A participant is quiet and has not collected any data. What is the first thing a coach does?', ['Tell the belt to remove the person.', 'Ask what is stopping them, check that the task is clear and that they have the time, and help with the first collection.', 'Wait and see.'], 1, ['Too soon.', 'Right.', 'Silence does not help.']),
    ('Write four or five sentences recommending the support program for non-belts.', '<p>\u201cWe recommend three layers for the %d non-belt participants: four hours of awareness for all, a skills course for %d team members, and coaching for the 18 who will make charts or test changes. It costs %s. At a 15%% conversion we expect %.1f new Green Belts, at %s each, which is %s than direct training, but the program also gives every participant the basics. We will measure data tasks finished on time and the ability to explain the project.\u201d</p>' % (NB, SK_N, money(TOTAL_NB), NEWGB, money(FROM_NB), 'more' if FROM_NB > DIRECT else 'less'), ['Describes the three layers', 'Gives cost', 'Compares with direct training', 'States how success is measured']),
    dict(kind='table', caption='Support layers.', cols=['Layer', 'People', 'Hours', 'Cost'], rows=4, req=3),
    [('Non-belt coaching aims to:', 'Give participants the skills for their part of a project', 'Replace Green Belts', 'Report project results'), ('The belt on a project is:', 'The first coach for the team', 'Not involved in coaching', 'The sponsor'), ('A good check that coaching works is:', 'Participants finish data tasks on time and can explain the project', 'The number of slides', 'Attendance only')],
    'Define the three layers of support for the participants on one of your projects.', 'Who coached the last person who collected data for a project you led?',
    [('Non-belt participant', 'A team member who is not a certified belt.'), ('Awareness session', 'A short session explaining the program and what is asked of participants.'), ('Skills course', 'Training in specific tools a participant will use.'), ('Conversion rate', 'Share of participants who later become belts.')],
    [('List the participants.', 'By the role they will play.'), ('Choose the layers.', 'Awareness, skills, coaching.'), ('Cost each layer.', 'Staff time and coach time.'), ('Estimate conversion.', 'Share who become belts.'), ('Plan the check.', 'Data tasks and ability to explain.')],
    ('30 participants, 5 hours of awareness at $80 an hour. What is the cost?', '<p>30 x 5 x 80 = $12,000.</p>'),
    ('training', 'the three layers, the program cost and the Green Belt comparison.')))

# ===== III.A project management principles and life cycle: constraints, risks, reserves, communications
PHASES = [('Initiation', 2, 12, 'Charter, sponsor, stakeholders'), ('Planning', 4, 38, 'Scope, schedule, budget, risk plan'), ('Execution', 14, 410, 'Do the work, manage the team'), ('Control', 14, 70, 'Track, report, change control (runs through execution)'), ('Closure', 2, 25, 'Hand over, lessons learned, release resources')]
BUDGET = sum(ph[2] for ph in PHASES)   # $ thousand
RISKS = [('Key supplier late with the new nozzle', 0.30, 60), ('Trial line time cut by a rush order', 0.40, 35), ('Pilot result below target', 0.20, 90), ('Team member reassigned', 0.25, 40), ('Regulatory approval delay', 0.10, 120)]   # probability, impact $k
EXPO = [pr * imp for _n, pr, imp in RISKS]; EXPT = sum(EXPO)
VAR = sum(pr * (1 - pr) * imp ** 2 for _n, pr, imp in RISKS); SDR = float(np.sqrt(VAR)); RES80 = EXPT + float(ss.norm.ppf(0.8)) * SDR
TEAM = 9; CHAN = TEAM * (TEAM - 1) // 2; CHAN2 = (TEAM + 4) * (TEAM + 3) // 2
SCOPE = {'Scope': 'What is in and out', 'Time': '26 weeks', 'Cost': '$%d thousand' % BUDGET, 'Quality': 'Capability Cpk of 1.33 at handover', 'People': 'Nine team members and one sponsor', 'Communications': 'Weekly report, monthly steering', 'Risk': 'Reviewed every two weeks'}
L = (h('A case from the plant: a nozzle replacement that has to arrive on time') + p('Every project is managed against the same seven things: <b>scope, time, cost, quality, people, communications and risk</b>. They interact: a change in one moves others, and the Master Black Belt who oversees several projects looks for the one that is out of balance %s.' % TIT)
    + tbl('The seven management areas for one project', ['Area', 'Set for this project'], list(SCOPE.items()))
    + h('The life cycle') + p('A project passes through five phases: initiation, planning, execution, control and closure. Control runs alongside execution. Most of the effort and cost sits in execution, but most failures can be traced to planning that was thin or skipped.')
    + tbl('Phases, duration and budget', ['Phase', 'Weeks', 'Budget ($ thousand)', 'Share of budget', 'Main output'], [(ph[0], ph[1], ph[2], pct(ph[2] / BUDGET, 0), ph[3]) for ph in PHASES])
    + p('The total is <b>%s thousand</b>. Planning and initiation are %s of it, and an overrun in planning is cheap compared with one found in execution.' % ('$%d' % BUDGET, pct((PHASES[0][2] + PHASES[1][2]) / BUDGET, 0)))
    + h('Risk and reserves') + p('The risk register lists each risk with its probability and its cost if it happens. The <b>expected cost</b> of a risk is probability times impact, and the sum of the expected costs is the basis of a contingency reserve.')
    + tbl('Risk register', ['Risk', 'Probability', 'Impact ($k)', 'Expected cost ($k)'], [(n, pct(pr), imp, '%.1f' % e) for (n, pr, imp), e in zip(RISKS, EXPO)])
    + p('The total expected cost is <b>$%.1f thousand</b>. Holding only the expected value gives a reserve that is exceeded about half the time. Treating each risk as an independent event, the standard deviation of the total is $%.1f thousand, so a reserve for an 80 percent chance of being enough is %.1f + 0.84 x %.1f = <b>$%.0f thousand</b>, %s of the budget.' % (EXPT, SDR, EXPT, SDR, RES80, pct(RES80 / BUDGET, 1)))
    + h('Communications') + p('Communication channels grow quickly with team size: a team of n people has n(n - 1)/2 pairs. A team of %d has <b>%d</b> channels; adding four people makes %d. That is why a team needs a communication plan, not a hope that people will keep each other informed.' % (TEAM, CHAN, CHAN2))
    + PRAC('Keep the seven areas in one view, put effort in planning, size the reserve from the risks, and plan communication as the team grows.'))
LESSONS.append(Q(('III', 'A'), 'project-management-principles-life-cycle-and-risk-reserve', 'Oversee projects across scope, time, cost, quality, people, communications and risk', 'Evaluate',
    'Use the seven management areas and the project life cycle, compute a risk-based contingency reserve and count communication channels.',
    'A nozzle project and a reserve nobody sized',
    'A sponsor asks how much contingency the nozzle replacement needs. The Master Black Belt must size it from the risks.',
    'Build the budget by phase, sum expected risk, compute the reserve and count channels.', L,
    ('A second setting: a hospital', 'A ward renovation project lists five risks with probabilities and costs. The reserve is set at the level where the project has an 80 percent chance of staying within it, not at the expected total.'),
    'A reserve sized from the risks is more defensible than a flat percentage. The seven areas show which of them is under strain.',
    tbl('Summary %s' % TIT, ['Quantity', 'Value'], [('Budget', '$%d thousand' % BUDGET), ('Expected risk cost', '$%.1f thousand' % EXPT), ('Reserve for 80% confidence', '$%.0f thousand' % RES80), ('Communication channels, team of 9', CHAN), ('Channels after adding 4 people', CHAN2)]),
    [('n_b', 'Total budget ($ thousand)', BUDGET, 0.1, 'Add the phase budgets.'), ('n_e', 'Expected cost of the risks ($ thousand)', round(EXPT, 1), 0.2, 'Sum of probability times impact.'), ('n_r', 'Reserve for 80 percent confidence ($ thousand)', round(RES80), 1, 'Expected plus 0.84 standard deviations.'), ('n_c', 'Communication channels in a team of 9', CHAN, 0.1, 'n times n-1 divided by 2.')],
    'budget %d expected %.2f sd %.2f reserve %.2f channels %d %d.' % (BUDGET, EXPT, SDR, RES80, CHAN, CHAN2),
    ('A sponsor asks you to set the reserve at the expected cost of the risks. What do you say?', ['Agree, since it is the average.', 'Explain that the expected value is exceeded about half the time and show the reserve at 80 percent confidence.', 'Say reserves are not needed.'], 1, ['It leaves a 50 percent chance of overrun.', 'Right.', 'Ignores the risk.']),
    ('Write four or five sentences recommending the reserve to the sponsor.', '<p>\u201cThe project budget is $%d thousand across five phases, with %s in execution and control. The five identified risks have an expected cost of $%.1f thousand, so a reserve of that size is exceeded about half the time. We recommend a reserve of $%.0f thousand, which gives an 80 percent chance of staying within it, and a review of the risks every two weeks.\u201d</p>' % (BUDGET, pct((PHASES[2][2] + PHASES[3][2]) / BUDGET, 0), EXPT, RES80), ['States the budget', 'Gives the expected risk cost', 'Recommends the reserve and the confidence', 'States how the risks will be followed']),
    dict(kind='table', caption='Risk and reserve.', cols=['Risk', 'Probability', 'Impact', 'Expected cost'], rows=6, req=4),
    [('A project is managed across:', 'Scope, time, cost, quality, people, communications and risk', 'Cost and time only', 'Quality only'), ('Expected cost of a risk is:', 'Probability times impact', 'Impact only', 'Probability only'), ('Communication channels in a team of n are:', 'n(n-1)/2', 'n', '2n')],
    'Write a risk register for a project you know and size the reserve.', 'How did your last project decide its contingency?',
    [('Life cycle', 'Initiation, planning, execution, control and closure.'), ('Contingency reserve', 'Budget held for identified risks.'), ('Expected cost', 'Probability times impact.'), ('Communication channel', 'A pair of people who must communicate.')],
    [('List the seven areas.', 'With the set values.'), ('Budget by phase.', 'And total.'), ('Register the risks.', 'Probability and impact.'), ('Compute expected cost and spread.', 'For the reserve.'), ('Count channels.', 'And plan communication.')],
    ('Risks: 50% x $10k, 20% x $40k. What is the expected cost?', '<p>5 + 8 = $13 thousand.</p>'),
    ('portfolio', 'the phase budget, risk register, reserve and channels.')))
