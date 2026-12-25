"""Black Belt deep lessons, batch B1 (Parts I and II): project selection, change leadership, stakeholders, benchmarking, measures and finance.
Original wording, invented Prairie Works data. Every number in the text is computed here."""
import black_course
from ybc import *

# ================= I.A select projects: NPV, profitability index under a budget
RATE = 0.10
PRJ = [('Coater edge-guide control', 180000, [90000, 90000, 90000]), ('Splice scrap programme', 120000, [60000, 55000, 50000]), ('Changeover reduction, slitter', 90000, [45000, 45000, 40000]), ('Label automation', 110000, [40000, 50000, 50000]), ('Inventory counting redesign', 60000, [25000, 25000, 25000])]
RES = []
for n, c, fl in PRJ:
    fw = [-c] + fl; v = npv(RATE, fw); RES.append((n, c, sum(fl), v, v / c, irr(fw), c / (sum(fl) / 3.0)))
BUDGET = 350000
ORDER = sorted(RES, key=lambda r: -r[4]); PICK = []; SP = 0
for r in ORDER:
    if SP + r[1] <= BUDGET and r[3] > 0: PICK.append(r); SP += r[1]
TOTNPV = sum(r[3] for r in PICK)
assert 2 <= len(PICK) <= 4 and all(r[3] > 0 for r in RES)
F_PI = bars_svg('Profitability index (NPV per dollar spent)', [r[0].split(' ')[0] + ' ' + r[0].split(' ')[1] for r in RES], [round(r[4], 2) for r in RES], 'NPV per dollar invested for five candidate projects at a 10 percent discount rate. The coater edge-guide project returns %.2f of present value per dollar and label automation only %.2f.' % (RES[0][4], RES[3][4]), 'PI')
L1A = (h('A case from the portfolio meeting: five projects, one budget') + p('Five candidates, each with a one-time cost and three years of savings (%s). Discount rate %d percent.' % (SIM, 100 * RATE))
    + tbl('Candidate projects', ['Project', 'Cost', '3-year savings', 'NPV at 10%', 'Profitability index', 'IRR', 'Simple payback, years'], [(r[0], money(r[1]), money(r[2]), money(r[3]), '%.2f' % r[4], '%.0f%%' % (100 * r[5]), '%.1f' % r[6]) for r in RES]) + F_PI
    + p('<b>NPV</b> adds the savings after discounting each year: NPV = &minus;cost + &Sigma; saving<sub>t</sub> / (1.10)<sup>t</sup>. <b>Profitability index</b> = NPV / cost, the value created per dollar. <b>IRR</b> is the discount rate that makes NPV zero. With a budget limit, rank by profitability index, not by NPV or payback alone.')
    + p('With a budget of %s the ranking selects: <b>%s</b>, for a total spend of %s and a combined NPV of <b>%s</b>. A project can have a large NPV and still be crowded out by a better use of the same dollars.' % (money(BUDGET), '; '.join(r[0] for r in PICK), money(SP), money(TOTNPV)))
    + h('Screening and deployment maturity') + tbl('Questions before a project enters the portfolio', ['Question', 'What a weak answer looks like'], [('Is it tied to a stated business objective?', '"It seemed worth doing"'), ('Is the baseline measured, with a definition finance accepts?', 'Savings taken from a slide'), ('Is there a sponsor with budget authority?', 'The champion is the only supporter'), ('Is the scope finishable in 4 to 6 months?', 'A programme with no end date'), ('Does the deployment have the capacity (Belts, mentors, data)?', 'Everyone is already at 120 percent load')])
    + p('Deployment maturity matters as much as project value: a strong project run by a team with no time, no mentor and no data access fails. Screen on value and on readiness, and keep a reserve project for each constraint that cannot be relaxed.')
    + PRAC('Use the ' + DIFT + ' to filter the long list, then rank the survivors by profitability index as above. G-Framework gates then test the evidence for each pick.'))
GUIDED_IA = guided(('Step 1. Put every candidate on one cash-flow basis.|', ['Cost at time zero, savings by year, same discount rate.']), ('Step 2. Compute NPV, PI, IRR and payback.|', ['Excel: NPV(), IRR(); note that Excel NPV discounts the first value, so add the time-zero cost outside.']), ('Step 3. Rank by PI and fill the budget.|', ['Skip any project that does not fit; check whether swapping two small ones beats one large one.']), ('Step 4. Test readiness.|', ['Sponsor, baseline, capacity, scope.']))
INDEP_IA = indep('A clinic has $100,000 and two options: A costs $60,000 and saves $30,000 a year for 3 years; B costs $50,000 and saves $22,000 a year for 3 years. Rate 8%. Which should it fund, or both?', '<p>NPV(A) = &minus;60,000 + 30,000 &times; %.4f = <b>%s</b>, PI = %.2f. NPV(B) = &minus;50,000 + 22,000 &times; %.4f = <b>%s</b>, PI = %.2f. Both cost $110,000 together, over the $100,000 budget, so choose one: A has the larger NPV and the higher PI, so fund A.</p>' % (sum(1 / 1.08 ** t for t in (1, 2, 3)), money(-60000 + 30000 * sum(1 / 1.08 ** t for t in (1, 2, 3))), (-60000 + 30000 * sum(1 / 1.08 ** t for t in (1, 2, 3))) / 60000, sum(1 / 1.08 ** t for t in (1, 2, 3)), money(-50000 + 22000 * sum(1 / 1.08 ** t for t in (1, 2, 3))), (-50000 + 22000 * sum(1 / 1.08 ** t for t in (1, 2, 3))) / 50000))
LESSON_IA = up('screen-and-select-projects', L1A, guided=GUIDED_IA, independent=INDEP_IA, downloads=DL('portfolio', 'NPV, IRR, profitability index and budget fill with Excel functions.'))

# ================= I.B lead and sustain change: ADKAR scoring and adoption
GROUPS = [('Operators', [4, 3, 3, 2, 2]), ('Supervisors', [5, 4, 3, 3, 2]), ('Maintenance', [3, 2, 2, 2, 1]), ('Planners', [5, 5, 4, 4, 3])]
ADK = ['Awareness', 'Desire', 'Knowledge', 'Ability', 'Reinforcement']
BARR = {g: ADK[min(range(5), key=lambda i: s[i])] for g, s in GROUPS}
WEEKS = list(range(0, 13, 2)); ADOPT = [0, 10, 30, 55, 75, 88, 92]; FULL = 140000
REAL = [FULL * a / 100 * w / 52 for a, w in zip(ADOPT, WEEKS)]
LOST_W = sum(FULL / 52 * (1 - a / 100) * 2 for a in ADOPT[1:])
assert BARR['Maintenance'] == 'Reinforcement'
F_AD = bars_svg('Adoption of the new method, percent of crews', ['Wk 0', 'Wk 2', 'Wk 4', 'Wk 6', 'Wk 8', 'Wk 10', 'Wk 12'], ADOPT, 'Share of crews using the new method at two-week intervals: 0, 10, 30, 55, 75, 88 and 92 percent. Half the crews are on the method by about week 6.', 'Percent')
L1B = (h('A case from the rollout: where is each group stuck?') + p('ADKAR scores each group from 1 to 5 on five steps: <b>Awareness</b> of the need, <b>Desire</b> to take part, <b>Knowledge</b> of how, <b>Ability</b> to do it, <b>Reinforcement</b> to keep doing it. The lowest score is the barrier to work on first (%s).' % SIM)
    + tbl('ADKAR scores by group', ['Group'] + ADK + ['Barrier'], [(g,) + tuple(s) + (BARR[g],) for g, s in GROUPS])
    + p('Maintenance scores 2 or lower on four of five and 1 on reinforcement: nobody follows up, and the old method returns after the training week. Operators score 2 on both ability and reinforcement, supervisors are held back by reinforcement, and planners have no step below 3. A single all-hands session would help none of them where it counts.')
    + F_AD
    + p('Adoption is not a switch. The method delivers a full-year saving of %s only at 100 percent adoption. Weighting the ramp by week, the plant earns %s in the first 12 weeks; the shortfall against an instant rollout is <b>%s</b>. Every week saved on adoption is worth about %s.' % (money(FULL), money(sum(FULL / 52 * a / 100 * 2 for a in ADOPT[1:])), money(LOST_W), money(FULL / 52)))
    + tbl('Roles in a change', ['Role', 'Job'], [('Sponsor', 'Visible, funds the change, removes blockers'), ('Change agent (Black Belt)', 'Designs the change, coaches, measures adoption'), ('Line leaders', 'Reinforce daily: ask, check, recognise'), ('Employees', 'Try the method, give honest feedback'), ('Champions on each shift', 'Peer support where the supervisor is not present')])
    + PRAC('Add an adoption row to every ' + GFW + ' sustainment gate pack: crews trained, crews using the method, last audit score.'))
GUIDED_IB = guided(('Step 1. Score each group on all five steps.|', ['Ask them; do not guess for them.']), ('Step 2. Find the lowest step for each group.|', ['That is where the next action goes.']), ('Step 3. Match the action to the barrier.|', ['Awareness: explain the case. Ability: practice with coaching. Reinforcement: audits and recognition.']), ('Step 4. Track adoption weekly and value the delay.|', ['Weeks to 80 percent times weekly value.']))
INDEP_IB = indep('A hospital ward rolls out a new handover checklist. After 6 weeks 40 percent of nurses use it. The full benefit is $60,000 a year. What is the value of getting to 80 percent two weeks sooner, taking the benefit as proportional to adoption?', '<p>Extra adoption of 40 points for two weeks = 0.40 &times; (60,000 / 52) &times; 2 = <b>%s</b>. Modest in dollars, but it also shortens the exposure to the old risk; the main cost is the confusion of two methods running side by side.</p>' % money(0.40 * 60000 / 52 * 2))
LESSON_IB = up('lead-and-sustain-change', L1B, guided=GUIDED_IB, independent=INDEP_IB, downloads=DL('portfolio', 'the ADKAR grid and the adoption value calculation.'))

# ================= II.A stakeholder impact
STK = [('Plant manager', 5, 4, 'Decides the budget'), ('Operators', 2, 5, 'Run the new method every shift'), ('Maintenance lead', 3, 5, 'Owns the equipment that changes'), ('Finance analyst', 3, 2, 'Validates the savings'), ('Customer service', 2, 3, 'Takes the calls if quality slips'), ('Supplier', 1, 2, 'Supplies the coating')]
def quad(pw, it): return 'Manage closely' if pw >= 3 and it >= 3 else ('Keep satisfied' if pw >= 3 else ('Keep informed' if it >= 3 else 'Monitor'))
CHG = [('Operators', 5, 2), ('Maintenance lead', 4, 3), ('Customer service', 2, 4), ('Finance analyst', 1, 4)]
RISK = [(n, i * (6 - rd), i, rd) for n, i, rd in CHG]
assert quad(5, 4) == 'Manage closely' and quad(2, 5) == 'Keep informed'
F_ST = bars_svg('Change risk score: impact times (6 minus readiness)', [r[0] for r in RISK], [r[1] for r in RISK], 'Risk score for four groups where impact on the group is multiplied by how unready it is. Operators score %d and maintenance %d; finance scores %d.' % (RISK[0][1], RISK[1][1], RISK[3][1]), 'Score')
L2A = (h('A case from the coating project: who is affected and how ready are they?') + tbl('Power and interest grid (%s)' % SIM, ['Stakeholder', 'Power (1-5)', 'Interest (1-5)', 'Stake', 'Quadrant'], [(n, pw, it, st, quad(pw, it)) for n, pw, it, st in STK])
    + p('The rule: <b>manage closely</b> when power and interest are both high, <b>keep satisfied</b> when power is high and interest low, <b>keep informed</b> when interest is high and power low, <b>monitor</b> otherwise. The operators sit in "keep informed" on the grid, yet they run the change; power on paper is not influence in practice, so add a second view.')
    + tbl('Impact and readiness (%s)' % SIM, ['Group', 'Impact on their work (1-5)', 'Readiness (1-5)', 'Risk score = impact &times; (6 &minus; readiness)'], [(n, i, rd, s) for n, s, i, rd in RISK]) + F_ST
    + p('Operators carry the highest risk (%d): large change, low readiness. Maintenance is next (%d). Finance has a small impact and high readiness, so a short briefing is enough. Put effort where the score is highest.' % (RISK[0][1], RISK[1][1]))
    + p('Stakeholder impact also covers <b>unintended effects</b>: the new method cuts scrap, so the scrap-credit income that the purchasing group counted on falls. Ask each group "what stops being true for you if this works?" and list the answers with an owner.')
    + PRAC('Take the grid into the ' + GFW + ' gate pack so the sponsor sees who must say yes and who must be able to.'))
GUIDED_IIA = guided(('Step 1. List every group touched, including suppliers and customers.|', ['Walk the process end to end.']), ('Step 2. Score power, interest, impact and readiness.|', ['Ask two people; compare.']), ('Step 3. Compute the risk score and rank.|', ['Impact times (6 minus readiness).']), ('Step 4. Write one action and one owner per high-risk group.|', ['Specific: what, by when, by whom.']))
INDEP_IIA = indep('A call centre moves to a new CRM. Billing agents: impact 5, readiness 2. Sales agents: impact 3, readiness 4. IT support: impact 4, readiness 5. Rank by risk score.', '<p>Billing: 5 &times; (6&minus;2) = <b>20</b>. Sales: 3 &times; 2 = <b>6</b>. IT support: 4 &times; 1 = <b>4</b>. Billing agents first: train them early, give them a floor walker, and remove a duty during the change.</p>')
LESSON_IIA = up('stakeholder-impact', L2A, guided=GUIDED_IIA, independent=INDEP_IIA, downloads=DL('portfolio', 'the power-interest grid and the impact-readiness risk scores.'))

# ================= II.B benchmarking: normalise before comparing
PL = [('Plant A', 86.0, 1.8, 0.9), ('Plant B', 79.0, 3.1, 1.3), ('Plant C', 83.5, 2.2, 1.5), ('Plant D', 74.0, 4.5, 1.9), ('Us (Prairie Works)', 76.5, 3.8, 1.2)]
ADJ = [(n, o, s / ci, ci) for n, o, s, ci in PL]  # scrap % adjusted for complexity
BEST = min(a[2] for a in ADJ if not a[0].startswith('Us')); BESTN = [a[0] for a in ADJ if a[2] == BEST][0]; US = [a for a in ADJ if a[0].startswith('Us')][0]
MEDIAN = float(np.median([a[2] for a in ADJ if not a[0].startswith('Us')]))
OUT_T = 48000; MARG = 140.0; CLOSE = 0.5
GAP_PTS = US[2] - BEST; VAL = GAP_PTS / 100 * OUT_T * MARG * CLOSE
assert US[2] > BEST and US[2] == max(a[2] for a in ADJ)
F_BM = bars_svg('Complexity-adjusted scrap rate, percent', [a[0].replace('Us (Prairie Works)', 'Us') for a in ADJ], [round(a[2], 2) for a in ADJ], 'Scrap rate divided by a complexity index for five plants. %s is lowest at %.2f percent and we are at %.2f, the highest. Raw scrap makes Plant D look worst at 4.5, but after the adjustment it is %.2f.' % (BESTN, BEST, US[2], ADJ[3][2]), 'Percent')
L2B = (h('A case from the benchmarking visit: compare like with like') + p('Four plants shared figures with the network (%s). The raw numbers are not comparable: each plant makes a different mix. A <b>complexity index</b> (1.0 = an average mix) divides the scrap rate to put them on one footing.' % SIM)
    + tbl('Raw and adjusted figures', ['Plant', 'OEE %', 'Raw scrap %', 'Complexity index', 'Adjusted scrap %'], [(n, o, s, ci, '%.2f' % (s / ci)) for (n, o, s, ci) in PL]) + F_BM
    + p('Adjusted, the best is %s at %.2f percent and the median of the others %.2f. Prairie Works is at %.2f, so the <b>gap to best</b> is %.2f points. On %s tonnes a year at $%d contribution per tonne, closing half the gap to the best is worth <b>%s</b> a year. A plant that looks worst on raw data (Plant D) may be doing better than its numbers say.' % (BESTN, BEST, MEDIAN, US[2], GAP_PTS, '{:,}'.format(OUT_T), MARG, money(VAL)))
    + tbl('Types of benchmarking', ['Type', 'Compare with', 'Watch for'], [('Internal', 'Another line or plant in the same company', 'Easy data, limited ceiling'), ('Competitive', 'A direct competitor', 'Data are hard to get and hard to trust'), ('Functional', 'The best in a function, from any industry', 'Needs translation to your setting'), ('Generic (process)', 'The same process in a different industry', 'Needs care in matching definitions')])
    + p('<b>Ground rules:</b> agree definitions first (does scrap include rework? does availability exclude planned stops?), compare practices, not just numbers, protect sources, and do not copy a method without testing it at home. A benchmark gives a target and a lead; the project still has to find the cause.')
    + PRAC('The ' + DIFT + ' uses benchmark gaps as one of its inputs; label benchmark data with their source and date before they go into a gate pack.'))
GUIDED_IIB = guided(('Step 1. Agree metric definitions with the partners.|', ['One page, with inclusions and exclusions.']), ('Step 2. Normalise for mix, scale and conditions.|', ['A complexity index, per-tonne or per-hour rates.']), ('Step 3. Compute the gap to best and to median.|', ['Convert it to dollars.']), ('Step 4. Learn the practice behind the number.|', ['Visit, observe, ask what they stopped doing.']))
INDEP_IIB = indep('Two hospitals report infection rates: Hospital P 4.0 per 1,000 patient-days with a case-mix index of 1.6; Hospital Q 3.0 with index 1.0. Which performs better after adjusting?', '<p>P adjusted: 4.0 / 1.6 = <b>2.5</b>. Q adjusted: 3.0 / 1.0 = <b>3.0</b>. After adjustment P is better, although its raw rate is higher. Before copying either, check that the case-mix index is a fair adjustment.</p>')
LESSON_IIB = up('benchmarking', L2B, guided=GUIDED_IIB, independent=INDEP_IIB, downloads=DL('portfolio', 'raw and adjusted benchmark table with the value of the gap.'))

# ================= II.C measures and financial justification: NPV, IRR, break-even and sensitivity
CAPEX = 250000; SAVE_Y = [95000, 110000, 110000, 100000, 90000]; R2 = 0.10
FLOWS = [-CAPEX] + SAVE_Y; NPV0 = npv(R2, FLOWS); IRR0 = irr(FLOWS)
cum = np.cumsum(FLOWS); PB = next(i for i in range(len(cum)) if cum[i] >= 0)
PB_FRAC = (PB - 1) + (-cum[PB - 1]) / FLOWS[PB]
dcum = np.cumsum([f / (1 + R2) ** t for t, f in enumerate(FLOWS)]); DPB = next(i for i in range(len(dcum)) if dcum[i] >= 0)
DPB_FRAC = (DPB - 1) + (-dcum[DPB - 1]) / (FLOWS[DPB] / (1 + R2) ** DPB)
SENS = [('Savings 20% lower', npv(R2, [-CAPEX] + [x * 0.8 for x in SAVE_Y])), ('Savings 20% higher', npv(R2, [-CAPEX] + [x * 1.2 for x in SAVE_Y])), ('Capex 20% higher', npv(R2, [-CAPEX * 1.2] + SAVE_Y)), ('Capex 20% lower', npv(R2, [-CAPEX * 0.8] + SAVE_Y)), ('Rate 15% instead of 10%', npv(0.15, FLOWS)), ('Rate 6% instead of 10%', npv(0.06, FLOWS))]
FIXED = 180000; PRICE = 520.0; VC = 380.0; BE = FIXED / (PRICE - VC)
assert NPV0 > 0 and 0.2 < IRR0 < 0.5
F_SE = bars_svg('NPV under each sensitivity case', [s[0].replace('Savings ', 'Sav ').replace('Capex ', 'Cap ').replace(' instead of 10%', '') for s in SENS], [round(s[1] / 1000, 1) for s in SENS], 'NPV in thousands of dollars for six cases. The base case is %.0f thousand; savings 20 percent lower gives %.0f thousand and a 15 percent discount rate gives %.0f thousand. Every case stays above zero.' % (NPV0 / 1000, SENS[0][1] / 1000, SENS[4][1] / 1000), '$ thousand')
L2C = (h('A case from the capital request: does it still pay if we are wrong?') + p('The request: $%s now, with savings of %s over five years (%s). Rate %d percent.' % ('{:,}'.format(CAPEX), ', '.join(money(x) for x in SAVE_Y), SIM, 100 * R2))
    + tbl('Financial measures', ['Measure', 'Value', 'Reading'], [('NPV at 10%', money(NPV0), 'Value created above the 10% hurdle'), ('IRR', '%.1f%%' % (100 * IRR0), 'The discount rate at which NPV is zero'), ('Simple payback', '%.1f years' % PB_FRAC, 'Undiscounted time to recover the cost'), ('Discounted payback', '%.1f years' % DPB_FRAC, 'Time to recover the cost in today\u2019s dollars'), ('Profitability index', '%.2f' % (NPV0 / CAPEX), 'NPV per dollar invested')])
    + p('<b>Sensitivity.</b> Change one assumption at a time and watch NPV. The most fragile assumption is the one that moves NPV most.')
    + tbl('Sensitivity of NPV', ['Case', 'NPV'], [(n, money(v)) for n, v in SENS]) + F_SE
    + p('Every case stays positive, so the request survives being wrong by 20 percent on either savings or cost, and by 5 points on the rate. A request that turns negative at a 10 percent shortfall in savings deserves a pilot first.')
    + p('<b>Break-even.</b> With fixed cost of %s a year, a price of $%d and a variable cost of $%d, break-even volume is %s / (%d &minus; %d) = <b>%s tonnes</b>.' % (money(FIXED), PRICE, VC, money(FIXED), PRICE, VC, '{:,.0f}'.format(BE)))
    + p('<b>Scorecards and indicators.</b> A balanced scorecard keeps the financial view beside customer, internal process and learning measures. Use leading indicators (first-pass yield, training completed) to predict the lagging ones (revenue, complaints). Each measure should have a definition, an owner and a target.')
    + PRAC('A PROFIT business case should show NPV, IRR and discounted payback together with the sensitivity table, not one number. See the ' + PROFIT + ' for the method.'))
GUIDED_IIC = guided(('Step 1. List the cash flows by year.|', ['Cost negative at time zero, savings positive afterwards; use hard savings only.']), ('Step 2. Compute NPV, IRR, payback and discounted payback.|', ['Excel: NPV(rate, years 1..n) + year 0, IRR().']), ('Step 3. Vary one assumption at a time.|', ['Plus and minus 20 percent on savings and cost, and two rates.']), ('Step 4. State the break-even condition.|', ['"The project fails if savings fall below X."']))
INDEP_IIC = indep('A bakery buys a mixer for $40,000. It saves $14,000 a year for 4 years. Rate 8%. Find NPV and say whether it is worthwhile.', '<p>Annuity factor for 4 years at 8%% = %.4f. NPV = &minus;40,000 + 14,000 &times; %.4f = <b>%s</b>. Positive: worthwhile at 8%%. Simple payback = 40,000 / 14,000 = %.1f years.</p>' % (sum(1 / 1.08 ** t for t in range(1, 5)), sum(1 / 1.08 ** t for t in range(1, 5)), money(-40000 + 14000 * sum(1 / 1.08 ** t for t in range(1, 5))), 40000 / 14000))
LESSON_IIC = up('measures-and-financial-justification', L2C, guided=GUIDED_IIC, independent=INDEP_IIC, downloads=DL('portfolio', 'NPV, IRR, payback, break-even and the sensitivity table.'))
LESSONS = [LESSON_IA, LESSON_IB, LESSON_IIA, LESSON_IIB, LESSON_IIC]
