"""Master Black Belt deep lessons, batch M4 (Domain II, D to F: communication, feedback, finance and performance measures). Original wording; invented Prairie Works data; every number is computed here."""
from scipy.optimize import brentq
from ymbc import *
LESSONS = []

# ================= II.D communication up the line and culture change
ACC = 0.85; HOPS = 4; Q4 = ACC ** HOPS; Q2 = ACC ** 2
CAD = [('Executive summary to the steering group', 'Monthly', 1.0, 8), ('Plant manager review of each project set', 'Monthly', 3.0, 4), ('Failure and lessons-learned note', 'Quarterly', 2.0, 1), ('Belt town hall', 'Quarterly', 1.5, 2)]
CH_Y = 12 * 1.0 * 8 + 12 * 3.0 * 4 + 4 * 2.0 * 1 * 3 + 4 * 1.5 * 2
assert round(Q4, 3) == 0.522 and abs(Q2 - 0.7225) < 1e-9 and CH_Y == 96 + 144 + 24 + 12
F_CS = bars_svg('Message kept after each hop, percent', ['Origin', '1 hop', '2 hops', '3 hops', '4 hops'], [100, 85.0, round(100 * ACC ** 2, 1), round(100 * ACC ** 3, 1), round(100 * ACC ** 4, 1)], 'Message kept falls from 100 to 85, 72.2, 61.4 and 52.2 percent over four hops.', 'Percent')
L = (h('A case from the programme: what reaches the top, and what reaches the floor?') + p('Two messages travel in the plant. A result goes up to the executives; a change goes down to the floor. Each hop through a layer keeps about 85 percent of the meaning (an assumption, %s).' % SIM)
    + F_CS + p('After four hops only <b>%.1f percent</b> of the message is kept. Cut the layers to two and it is <b>%.1f percent</b>. The same arithmetic applies to bad news going up: each layer softens it, and the executives learn late. Use short, direct channels for the messages that matter.' % (100 * Q4, 100 * Q2))
    + tbl('A communication plan with its cost in hours', ['Message', 'Cadence', 'Hours each', 'People'], [(a, b, c, d) for a, b, c, d in CAD])
    + p('Hours a year: monthly summary 12 &times; 1.0 &times; 8 = 96; monthly review 12 &times; 3.0 &times; 4 = 144; quarterly note 4 &times; 2.0 &times; 1 &times; 3 authors = 24; town hall 4 &times; 1.5 &times; 2 = 12; total <b>%d hours</b>, which is the price of keeping leaders informed.' % CH_Y)
    + tbl('What management needs to hear', ['Topic', 'How to say it'], [('Benefit', 'Verified number, how it was checked, who agreed it'), ('Failure', 'What happened, what it cost, what changes; early, not softened'), ('Lessons learned', 'One page, searchable, with an owner'), ('Decision needed', 'The choice, the options, your recommendation, the date')])
    + tbl('Techniques to change culture', ['Technique', 'Works when', 'Fails when'], [('Rewards and recognition tied to behaviour', 'People see the link to what they did', 'Rewards go only to results that were lucky'), ('Cascading goals', 'Each level can see its own part', 'Goals arrive without the reason'), ('Publishing program successes', 'Stories are specific and credible', 'Slogans replace stories'), ('Visible leader behaviour', 'Leaders attend reviews and follow up', 'Leaders delegate the attendance')])
    + PRAC('Say what is behind schedule in the first line of every status update at the ' + GFW + ' gate. People copy what leaders reward.'))
G = guided(('Step 1. List the messages that must move.|', ['Up: results, failures. Down: decisions, changes.']), ('Step 2. Count the hops.|', ['Each layer is a hop.']), ('Step 3. Estimate what survives.|', ['Retention per hop to the power of the hops.']), ('Step 4. Cut hops for the critical messages.|', ['Direct channels, live Q&A.']), ('Step 5. Cost the communication plan.|', ['Hours times people times frequency.']))
I = indep('A change goes through 3 hops at 90 percent retention each. What survives? What if two of the hops are removed?', '<p>0.9<sup>3</sup> = <b>72.9 percent</b>. With one hop, <b>90 percent</b>. Cutting two layers recovers 17.1 points of the message.</p>')
LESSONS.append(ML(('II', 'D'), 'communicate-up-and-change-the-culture', 'Plan communication with management and culture-change techniques', 'Apply', 50,
    'Compute how much of a message survives successive hops, cost a communication plan in hours, and choose culture-change techniques that fit.',
    'The good news arrived in March and the bad news in June',
    'An executive asks why the failure of a pilot was reported in June when the data were clear in March. You are asked to redesign how results and failures move.',
    'Compute message survival, cost the plan, and pick techniques.', L,
    'A second setting: a hospital',
    p('A ward finds a recurring medication error. The report passes through five layers and arrives at the quality committee a quarter late and without numbers.') + h('The realistic mistake') + p('Adding a reporting layer to improve control.') + h('The correction') + p('Give the front line a direct route for safety events and set a rule for how fast they must be reviewed.'),
    tbl('The communication plan (%s)' % SIM, ['Message', 'Cadence', 'Hours each', 'People'], CAD),
    [num('n_q4', 'Message kept after 4 hops at 85 percent each (percent)', round(100 * Q4, 1), 0.06, '0.85 to the fourth power.'), num('n_q2', 'Message kept after 2 hops (percent)', round(100 * Q2, 1), 0.06, 'Square 0.85.'), num('n_h', 'Hours a year for the plan', CH_Y, 0.01, 'The sum of the four lines.')],
    'Q4 %.4f; Q2 %.4f; hours %d.' % (Q4, Q2, CH_Y),
    dd('A pilot failed in March and the executives heard in June. What do you change?', ['Add a monthly summary layer.', 'Add a rule that failures are reported directly to the sponsor within a week, with numbers.', 'Wait for a stronger result.'], 1, ['More layers lose more of the message.', 'Right.', 'Delay is what happened.']),
    ('Write four or five sentences to the executive team: why the delay happened and how you will fix it.', '<p>\u201cThe pilot data showed the failure in March, but the message passed through four layers and kept about half its meaning. From now on any pilot that misses its target will be reported to the sponsor within a week, in one page with the numbers, the cost and the change we propose. Routine monthly summaries stay. The cost of the plan is about 276 hours a year.\u201d</p>',
     RUB(('r1', 'Explains the delay with the hop arithmetic', ('No', 'Partly', 'Yes')), ('r2', 'Sets a specific fast channel', ('No', 'Vague', 'Specific')), ('r3', 'States the cost', ('No', 'Mentions', 'Computes')))),
    dict(kind='table', caption='Communication plan.', cols=['Message', 'Audience', 'Channel', 'Cadence', 'Hours a year'], rows=5, req=4),
    [mcq('More layers mean:', ['Less message lost', 'More message lost', 'No change'], 1, ['No.', 'Right.', 'No.']),
     mcq('Which is a lessons-learned item?', ['A slogan', 'A one-page note with an owner', 'A thank-you'], 1, ['No.', 'Right.', 'No.']),
     mcq('Culture change through rewards works when:', ['People see the link to their behaviour', 'Rewards are random', 'Only the leader is rewarded'], 0, ['Right.', 'No.', 'No.'])],
    'Trace a recent message from the floor to the executives. Count the hops and write what changed on the way.',
    'What was lost, and who lost it?',
    [('Hop', 'One step a message passes through between levels.'), ('Lessons learned', 'A short record of what happened, what it cost and what changes.'), ('Cascade', 'Passing goals or messages down the levels.'), ('Recognition', 'Public credit tied to behaviour or results.')],
    G, I, DL('deploy', 'message survival by hop and the communication plan hours.')))

# ================= II.E organizational feedback: voice of the customer and voice of the process
PR_, PA_, DE_ = 0.46, 0.34, 0.20; NPS = 100 * (PR_ - DE_); NN = 400
SE = np.sqrt((PR_ + DE_ - (PR_ - DE_) ** 2) / NN); MOE = 100 * 1.96 * SE
COMP = [('Late delivery', 118), ('Edge damage', 74), ('Wrong label', 41), ('Core size', 22), ('Invoice error', 13)]
CT = sum(c for _, c in COMP); SHIP = 52000; CPM = 1e6 * CT / SHIP; TOP2 = 100.0 * (COMP[0][1] + COMP[1][1]) / CT
assert round(NPS) == 26 and round(MOE, 1) == 7.5 and CT == 268 and round(CPM) == 5154 and round(TOP2, 1) == 71.6
F_CP = bars_svg('Complaints by type, last 12 months', [c[0] for c in COMP], [c[1] for c in COMP], 'Complaints: late delivery 118, edge damage 74, wrong label 41, core size 22 and invoice error 13.', 'Complaints')
L = (h('A case from the customers: what do we hear, and from whom?') + p('A survey of 400 customers gave <b>%d percent</b> promoters, <b>%d percent</b> passives and <b>%d percent</b> detractors (%s).' % (100 * PR_, 100 * PA_, 100 * DE_, SIM))
    + p('Net promoter score is promoters minus detractors: <b>%.0f</b>. Its standard error is the square root of (p + d &minus; (p &minus; d)<sup>2</sup>) / n = %.4f, so a 95 percent margin is <b>&plusmn;%.1f points</b>. A score of 26 could be anywhere from about 18 to 34, so a move of 3 points between quarters means nothing.' % (NPS, SE, MOE))
    + F_CP + p('Complaints total <b>%d</b> on %s shipments: <b>%.0f per million</b>. Late delivery and edge damage account for <b>%.1f percent</b>. That is what the customer says; the voice of the process says whether it is true.' % (CT, '{:,}'.format(SHIP), CPM, TOP2))
    + tbl('Two voices and how they meet', ['Voice', 'Source', 'Example', 'Risk if used alone'], [('Voice of the customer', 'Surveys, complaints, interviews, returns', 'Late delivery is the top complaint', 'Perception, small samples, loud minorities'), ('Voice of the process', 'Process data, capability, control charts', 'Late orders 12 percent, 38 percent from slitter wait', 'Measures what is easy, not what matters'), ('Joined', 'CTQ tree, QFD, a measure for each need', 'On-time delivery by order, with the definition customers use', 'Needs an agreed definition')])
    + p('A feedback strategy needs a cadence (what is collected how often), a sample you can defend, a route to action (who reads the complaint file this week), and a loop back to the customer. Collecting without acting teaches customers to stop answering.')
    + PRAC('Add a voice-of-the-customer line to every ' + GFW + ' charter: which customer need, which process measure, and how the customer will see the change.'))
G = guided(('Step 1. Define the customer groups and the questions.|', ['One question that asks about the thing you can change.']), ('Step 2. Choose a sample you can defend.|', ['Random within group, with a plan for non-response.']), ('Step 3. Compute the score and its margin.|', ['Report both.']), ('Step 4. Rank complaints and pair with process data.|', ['Pareto, then the measure behind the top one.']), ('Step 5. Decide who acts and how the customer hears back.|', ['An owner and a date.']))
I = indep('A survey of 250 gives 40 percent promoters and 25 percent detractors. Find the score and the 95 percent margin.', '<p>Score = 40 &minus; 25 = <b>15</b>. SE = sqrt((0.40 + 0.25 &minus; 0.15<sup>2</sup>) / 250) = sqrt(0.6275 / 250) = 0.0501, so the margin is 1.96 &times; 5.01 = <b>&plusmn;9.8 points</b>. A score of 15 may be 5 to 25.</p>')
LESSONS.append(ML(('II', 'E'), 'voice-of-the-customer-and-the-process', 'Capture customer feedback and join it to process data', 'Evaluate', 55,
    'Compute a net promoter score with its margin, rank complaints, and join the customer voice to process measures so feedback leads to action.',
    'Up three points, and nobody could say if it mattered',
    'The sales director reports that net promoter score rose three points and wants a bonus for the team. You are asked whether the change is real and what the complaints say.',
    'Compute the score and margin, rank complaints, and write the joining step.', L,
    'A second setting: a software company',
    p('A company reports a satisfaction score of 8.1 from 60 responses, up from 7.9. The sample was customers who had just called support.') + h('The realistic mistake') + p('Treating a small, selected sample as the customer.') + h('The correction') + p('Report the margin, check who responded, and add a measure from the process, such as time to resolve.'),
    tbl('Survey and complaint data (%s)' % SIM, ['Item', 'Value'], [('Responses', NN), ('Promoters', '46%'), ('Passives', '34%'), ('Detractors', '20%'), ('Shipments, last 12 months', '{:,}'.format(SHIP))] + [(c[0], c[1]) for c in COMP]),
    [num('n_nps', 'Net promoter score', round(NPS), 0.6, 'Promoters minus detractors.'), num('n_moe', '95 percent margin (points)', round(MOE, 1), 0.06, '1.96 times the standard error, in points.'), num('n_ct', 'Total complaints', CT, 0.01, 'Add.'), num('n_cpm', 'Complaints per million shipments', round(CPM), 1, 'Complaints over shipments times a million.'), num('n_t2', 'Share from the top two types (percent)', round(TOP2, 1), 0.06, 'Late delivery plus edge damage.')],
    'NPS %.1f; moe %.2f; CT %d; cpm %.0f; top2 %.1f.' % (NPS, MOE, CT, CPM, TOP2),
    dd('The score rose three points between quarters on 400 responses each. What do you tell the sales director?', ['It is real; pay the bonus.', 'The change is within a margin of about 7.5 points, so we cannot say it is real yet; here is what complaints and on-time delivery show.', 'The survey is useless.'], 1, ['A change smaller than the margin may be noise.', 'Right.', 'The survey is useful for large changes.']),
    ('Write four or five sentences to the sales director: what the score tells you, what it does not, and what to track.', '<p>\u201cThe score is 26 with a margin of about 7.5 points, so the three-point rise is inside the noise. Complaints are clearer: 268 in a year, 71.6 percent about late delivery and edge damage. I suggest we track on-time delivery by order and edge damage per million shipped, and report the score only with its margin. The bonus should wait for a sustained change in the process measures.\u201d</p>',
     RUB(('r1', 'Reports the margin and what it implies', ('No', 'Partly', 'Yes')), ('r2', 'Uses complaints as evidence', ('No', 'Partly', 'Yes')), ('r3', 'Joins to a process measure', ('No', 'Mentions', 'Names measures')))),
    dict(kind='table', caption='Feedback plan.', cols=['Customer need', 'Customer evidence', 'Process measure', 'Owner', 'Cadence'], rows=4, req=4),
    [mcq('A net promoter score is:', ['Promoters plus detractors', 'Promoters minus detractors', 'Passives over total'], 1, ['No.', 'Right.', 'No.']),
     mcq('A change smaller than the margin of error is:', ['Certainly real', 'Possibly noise', 'Impossible'], 1, ['No.', 'Right.', 'No.']),
     mcq('Collecting feedback with no action:', ['Builds trust', 'Teaches customers not to answer', 'Is required'], 1, ['No.', 'Right.', 'No.'])],
    'Take your current customer score. Compute the margin and tell the reader whether the last change was real.',
    'Which customer need did the complaints reveal that the score had not?',
    [('Voice of the customer', 'What customers say they need and think.'), ('Voice of the process', 'What the process data say it does.'), ('Net promoter score', 'Percent promoters minus percent detractors.'), ('Critical to quality', 'A measurable requirement that matters to the customer.')],
    G, I, DL('deploy', 'score, margin and complaint ranking.')))

# ================= II.F financial measures
INV = 400000; SAVE = 180000; YRS = 4; RATE = 0.10
FLOWS = [-INV] + [SAVE] * YRS
NPV_ = npv(RATE, FLOWS); PAY = INV / SAVE; IRR_ = brentq(lambda r: npv(r, FLOWS), -0.5, 3)
COQ = [('Prevention', 40000), ('Appraisal', 180000), ('Internal failure', 420000), ('External failure', 260000)]; REV = 18000000
COQT = sum(c for _, c in COQ); COQP = 100 * COQT / REV; SHIFT = 60000; FAILRED = 150000
NETSH = FAILRED - SHIFT
BE = 400000 / (SAVE / 12)
assert round(NPV_) == 170576 and round(PAY, 2) == 2.22 and round(100 * IRR_, 1) == 28.5 and COQT == 900000 and round(COQP, 1) == 5.0 and NETSH == 90000, (NPV_, PAY, IRR_)
F_CQ = bars_svg('Cost of quality by category, thousand dollars', [c[0] for c in COQ], [c[1] / 1000 for c in COQ], 'Cost of quality: prevention 40, appraisal 180, internal failure 420 and external failure 260 thousand dollars.', '$ thousand')
L = (h('A case from the business: what does the project return, and what does quality cost?') + p('A project costs <b>%s</b> and saves <b>%s</b> a year for <b>%d years</b>, discounted at <b>%d percent</b> (%s).' % (money(INV), money(SAVE), YRS, 100 * RATE, SIM))
    + tbl('Cash flow by year', ['Year', 'Cash flow', 'Discounted'], [(t, money(f), money(f / (1 + RATE) ** t)) for t, f in enumerate(FLOWS)] + [('Total', money(sum(FLOWS)), money(NPV_))])
    + p('Net present value is <b>%s</b>; the internal rate of return, the rate that makes NPV zero, is <b>%.1f percent</b>; simple payback is %s &divide; %s = <b>%.2f years</b>, or about %.0f months. Return on investment over four years is (%s &minus; %s) / %s = %.0f percent, which ignores the timing of the money.' % (money(NPV_), 100 * IRR_, money(INV), money(SAVE), PAY, 12 * PAY, money(SAVE * YRS), money(INV), money(INV), 100 * (SAVE * YRS - INV) / INV))
    + F_CQ + p('Cost of quality is <b>%s</b> on revenue of %s, <b>%.1f percent</b>. Failure costs (internal plus external) are <b>%s</b>, about 76 percent of the total, against 4 percent spent on prevention. If a 60,000 move into prevention cuts failure costs by 150,000, the net gain is <b>%s</b> a year.' % (money(COQT), money(REV), COQP, money(COQ[2][1] + COQ[3][1]), money(NETSH)))
    + tbl('Measures and what each answers', ['Measure', 'Answers', 'Weakness'], [('NPV', 'What the project is worth now at our required return', 'Needs a discount rate'), ('IRR', 'The return rate the project earns', 'Misleading for unusual cash flows'), ('Payback', 'How long to recover the cost', 'Ignores what happens after'), ('ROI', 'Return as a share of the cost', 'Ignores timing'), ('Breakeven time', 'When cumulative cash turns positive', 'Depends on the savings pattern'), ('Cost of quality', 'What failure and appraisal cost the business', 'Soft costs are estimates'), ('Direct and indirect cost, opportunity cost', 'What is counted and what is given up', 'Allocation rules matter')])
    + PRAC('Finance must accept the baseline and the savings pattern before the ' + GFW + ' gate; a project whose savings finance does not recognize is a risk.'))
G = guided(('Step 1. Put every flow on a timeline.|', ['Cost at time zero, savings by year.']), ('Step 2. Choose the discount rate with finance.|', ['The company\u2019s required return.']), ('Step 3. Compute NPV, IRR and payback.|', ['Excel: NPV() discounts from year one, so add the time-zero cost separately.']), ('Step 4. Add the cost of quality view.|', ['What is spent on prevention, appraisal, failures.']), ('Step 5. Test the savings pattern.|', ['What if savings arrive a year late?']))
I = indep('A project costs $250,000 and saves $100,000 a year for 4 years at 8 percent. Find NPV and payback.', '<p>PV of savings = 100,000 &times; 3.3121 = $331,213; NPV = <b>$81,213</b>. Payback = 250,000 / 100,000 = <b>2.5 years</b>.</p>')
LESSONS.append(ML(('II', 'F'), 'financial-measures-and-cost-of-quality', 'Use NPV, IRR, payback and cost of quality to judge a project', 'Analyze', 60,
    'Compute NPV, IRR, payback and ROI on one cash flow, read cost of quality in four categories, and say what each measure hides.',
    'Payback said yes, and finance said no',
    'A project passes the payback rule but finance questions the savings. You are asked to show the project on NPV and IRR and to put it in the context of what the plant spends on quality.',
    'Compute the measures and read the cost of quality.', L,
    'A second setting: a hospital imaging centre',
    p('A new scanner costs $2.4 million and saves $600,000 a year for 5 years. Payback is 4 years; at 9 percent the NPV is negative.') + h('The realistic mistake') + p('Approving on payback because it is easy to explain.') + h('The correction') + p('Show NPV at the required rate and the point at which the project turns positive.'),
    tbl('Project cash flow (%s)' % SIM, ['Item', 'Value'], [('Cost at time zero', money(INV)), ('Savings a year', money(SAVE)), ('Years', YRS), ('Discount rate', '10%')]) + tbl('Cost of quality', ['Category', 'Dollars'], [(c[0], money(c[1])) for c in COQ]) + p('Revenue %s.' % money(REV)),
    [num('n_npv', 'NPV (dollars)', round(NPV_), 5, 'Discount four years of savings and subtract the cost.'), num('n_pay', 'Payback (years)', round(PAY, 2), 0.006, 'Cost over annual saving.'), num('n_irr', 'IRR (percent)', round(100 * IRR_, 1), 0.06, 'The rate that makes NPV zero.'), num('n_coq', 'Cost of quality as percent of revenue', round(COQP, 1), 0.06, 'Total over revenue.'), num('n_ns', 'Net annual gain from the prevention shift (dollars)', NETSH, 1, 'Failure reduction minus spend.')],
    'NPV %.0f; payback %.3f; IRR %.4f; COQ %.2f%%; net shift %d.' % (NPV_, PAY, IRR_, COQP, NETSH),
    dd('The project returns an IRR of 28.5 percent and NPV of $170,576 at 10 percent, but the savings are one-off in year 1 according to finance. What do you do?', ['Report the NPV as it stands.', 'Recompute with the savings pattern finance accepts, then decide.', 'Replace NPV with payback.'], 1, ['The NPV depends on the pattern.', 'Right.', 'Payback ignores the pattern even more.']),
    ('Write four or five sentences for finance and the sponsor: what the project returns and what could change it.', '<p>\u201cThe project costs $400,000 and, at $180,000 a year for four years and a 10 percent rate, is worth $170,576 in today\u2019s money, with a payback of 2.2 years and an IRR of 28.5 percent. The result depends on the savings arriving every year. Finance should confirm the baseline and the pattern; if the savings are one-off, the NPV turns negative. Separately, the plant spends 5 percent of revenue on quality, about 76 percent of it on failures.\u201d</p>',
     RUB(('r1', 'Reports NPV, IRR and payback', ('No', 'Partly', 'Yes')), ('r2', 'Names the assumption that drives it', ('No', 'Vague', 'Specific')), ('r3', 'Links to cost of quality', ('No', 'Mentions', 'With numbers')))),
    dict(kind='table', caption='Financial summary.', cols=['Measure', 'Value', 'What it assumes', 'What it hides'], rows=5, req=3),
    [mcq('NPV is:', ['Sum of savings', 'Discounted cash flows including the cost', 'Cost over savings'], 1, ['No.', 'Right.', 'No.']),
     mcq('Payback ignores:', ['The cost', 'What happens after recovery', 'The first year'], 1, ['No.', 'Right.', 'No.']),
     mcq('Which belongs to internal failure cost?', ['Scrap before shipment', 'Warranty claims', 'Training'], 0, ['Right.', 'External.', 'Prevention.'])],
    'Take one of your projects. Compute NPV, IRR and payback, and list the assumption that would change the answer.',
    'Which assumption would finance challenge first?',
    [('Net present value', 'Value today of future cash flows less the cost.'), ('Internal rate of return', 'The discount rate that makes NPV zero.'), ('Cost of quality', 'Prevention, appraisal and failure costs.'), ('Opportunity cost', 'The value of the best alternative given up.'), ('Breakeven time', 'When cumulative cash flow turns positive.')],
    G, I, DL('deploy', 'NPV, IRR, payback and the cost of quality table.')))

# ================= II.F business performance measures: scorecard and customer loyalty
M = 12000; D = 0.08; R0, R1 = 0.88, 0.91; N = 1000
CL0 = M * R0 / (1 + D - R0); CL1 = M * R1 / (1 + D - R1); DEL = CL1 - CL0; TOTV = DEL * N
VIEWS = [('Financial', 'Margin on shipped orders', 'Percent', 0.30, 92, 100), ('Customer', 'On-time delivery', 'Percent', 0.25, 90.7, 95), ('Internal process', 'First pass yield', 'Percent', 0.25, 94, 97), ('Learning and growth', 'Belts completing projects on time', 'Percent', 0.20, 70, 85)]
ATT = [round(100 * a / t, 1) for *_, a, t in VIEWS]; SCOREC = sum(w * 100 * a / t for (_, _, _, w, a, t) in VIEWS)
assert round(CL0) == 52800 and round(CL1) == 64235 and round(TOTV) == 11435294 and ATT == [92.0, 95.5, 96.9, 82.4] and round(SCOREC, 1) == 92.2, (CL0, CL1, TOTV, ATT, SCOREC)
F_BS = bars_svg('Attainment against target by view, percent', [v[0] for v in VIEWS], ATT, 'Attainment: financial 92.0, customer 95.5, internal process 96.9 and learning and growth 82.4 percent of target.', 'Percent of target')
L = (h('A case from the scorecard: what does loyalty add, and what do we watch?') + p('Prairie Works has %s customers who each generate %s of margin a year. Retention is %d percent. The discount rate is %d percent (%s).' % ('{:,}'.format(N), money(M), 100 * R0, 100 * D, SIM))
    + p('Customer lifetime value, with a constant margin and retention r, is margin &times; r / (1 + d &minus; r). At 88 percent it is %s &times; 0.88 / 0.20 = <b>%s</b>; at 91 percent it is %s &times; 0.91 / 0.17 = <b>%s</b>. Three points of retention add <b>%s</b> per customer and <b>%s</b> across the base. Loyalty is a financial measure.' % (money(M), money(CL0), money(M), money(CL1), money(DEL), money(TOTV)))
    + tbl('Balanced scorecard: four views', ['View', 'KPI', 'Weight', 'Actual', 'Target', 'Attainment'], [(v[0], v[1], '%.2f' % v[3], v[4], v[5], '%.1f%%' % a) for v, a in zip(VIEWS, ATT)]) + F_BS
    + p('Weighted attainment is <b>%.1f percent</b>. The weakest view is <b>learning and growth</b> at %.1f percent, and it is the one that feeds the others a year from now. A scorecard that shows only the view with the best number hides what to do next.' % (SCOREC, ATT[3]))
    + tbl('What makes a KPI useful', ['Test', 'Question'], [('Defined', 'Is the formula written and the same for everyone?'), ('Owned', 'Who answers for it?'), ('Led or lagged', 'Does it predict or report?'), ('Linked', 'Which objective does it serve?'), ('Used', 'Which decision changes when it moves?')])
    + PRAC('Choose the project metric first from the scorecard view it moves, then check that no other view worsens: the ' + GFW + ' gate reviews the full set.'))
G = guided(('Step 1. List the four views and one KPI each.|', ['Few and meaningful.']), ('Step 2. Set targets and weights with the executives.|', ['Write the formula for each.']), ('Step 3. Compute attainment and the weighted total.|', ['Actual over target, times weight.']), ('Step 4. Add the financial value of loyalty.|', ['Margin times retention over (1 plus discount minus retention).']), ('Step 5. Name the weakest view and the action.|', ['A person and a date.']))
I = indep('Margin per customer $5,000, discount rate 10 percent. Retention rises from 80 to 85 percent. Find the lifetime value change per customer.', '<p>At 80 percent: 5,000 &times; 0.80 / 0.30 = <b>$13,333</b>. At 85 percent: 5,000 &times; 0.85 / 0.25 = <b>$17,000</b>. Change <b>$3,667</b> per customer.</p>')
LESSONS.append(ML(('II', 'F'), 'scorecards-kpis-and-customer-loyalty', 'Build a scorecard and value customer loyalty', 'Analyze', 55,
    'Compute weighted attainment for a four-view scorecard, find the weakest view, and put a dollar figure on a retention gain.',
    'Green on three views and red on the one that matters next year',
    'The executive team asks for one page that shows how the programme is doing and why customers matter to the bottom line.',
    'Compute attainment, find the weakest view, and value a retention gain.', L,
    'A second setting: a software subscription business',
    p('A company has a 12 percent monthly churn and no loyalty measure on its dashboard. Marketing focuses on new accounts.') + h('The realistic mistake') + p('Counting new customers while the base leaks.') + h('The correction') + p('Show lifetime value and retention on the same page as acquisition.'),
    tbl('Scorecard (%s)' % SIM, ['View', 'Weight', 'Actual', 'Target'], [(v[0], v[3], v[4], v[5]) for v in VIEWS]) + p('Margin %s; discount %d percent; retention %d to %d percent; %s customers.' % (money(M), 100 * D, 100 * R0, 100 * R1, '{:,}'.format(N))),
    [num('n_cl0', 'Lifetime value at 88 percent retention (dollars)', round(CL0), 1, 'Margin times r over (1 plus d minus r).'), num('n_cl1', 'Lifetime value at 91 percent retention (dollars)', round(CL1), 1, 'Same formula.'), num('n_sc', 'Weighted attainment (percent)', round(SCOREC, 1), 0.06, 'Sum of weight times attainment.'), num('n_w', 'Attainment of the weakest view (percent)', ATT[3], 0.06, 'Actual over target.')],
    'CL %.0f and %.0f; total %.0f; attainment %s; score %.2f.' % (CL0, CL1, TOTV, ATT, SCOREC),
    dd('Learning and growth is at 82.4 percent of target while the other views are above 92 percent. What do you do?', ['Remove it from the scorecard.', 'Name an owner and an action for it, because it feeds the other views next year.', 'Report only the average.'], 1, ['Hiding it loses the early warning.', 'Right.', 'The average hides the weak view.']),
    ('Write four or five sentences for the executives: the overall score, the weakest view, and the value of loyalty.', '<p>\u201cWeighted attainment is 92.2 percent. The weakest view is learning and growth at 82.4 percent: only 70 percent of belts finish projects on time against 85 percent. That will show in the other views in a year, so I ask for protected time for belts. Separately, three points of retention are worth about $11,400 per customer in lifetime value, or $11.4 million across 1,000 customers.\u201d</p>',
     RUB(('r1', 'Reports the overall and the weakest view', ('No', 'Partly', 'Yes')), ('r2', 'Links the weak view to a future result', ('No', 'Vague', 'Specific')), ('r3', 'Values loyalty with the formula', ('No', 'Mentions', 'Computes')))),
    dict(kind='table', caption='Scorecard.', cols=['View', 'KPI', 'Weight', 'Actual', 'Target', 'Attainment'], rows=4, req=5),
    [mcq('Lifetime value with constant margin m and retention r is:', ['m times r', 'm times r over (1 plus d minus r)', 'm over r'], 1, ['No.', 'Right.', 'No.']),
     mcq('A leading indicator:', ['Reports what happened', 'Predicts what will happen', 'Is always financial'], 1, ['No.', 'Right.', 'No.']),
     mcq('A KPI that changes no decision is:', ['Valuable', 'Not worth tracking', 'Required'], 1, ['No.', 'Right.', 'No.'])],
    'Draw your own four-view scorecard. Compute attainment and name the weakest view with an action.',
    'Which KPI would you drop because it changed no decision?',
    [('Balanced scorecard', 'Measures in four views: financial, customer, internal process, learning and growth.'), ('KPI', 'A key performance indicator with a defined formula and owner.'), ('Customer lifetime value', 'Present value of margin from a customer over time.'), ('Retention', 'Share of customers kept from one period to the next.')],
    G, I, DL('deploy', 'scorecard attainment and the loyalty value formula.')))
