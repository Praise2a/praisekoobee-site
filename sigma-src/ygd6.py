"""Green Belt deep lessons, batch G5: organisational goals (I.A), lean flow (I.B), design for Six Sigma (I.C), group decisions (II.F), planning tools (II.D).
Original wording, invented Prairie Works data. Every number in the text is computed here."""
import numpy as np
from scipy import stats as ss
import green_course as G
from yc_base import *
import figs
from ydeep5 import PRAC, guided, indep
from ydeep7 import bars_svg
from ygd1 import up, DIFT, PROFIT, GFW, OEE
LINK = '/six-sigma-sensei/green-belt/downloads/overview/green-overview-workbook.xlsx'
def DL(what): return '<div class="ss-callout"><h3>Download for this lesson</h3><p><a href="%s" download>Excel workbook</a>: %s</p></div>' % (LINK, what)

# ============ I.A organisational goals, DPMO and sigma level
def sigma_level(dpmo, shift=1.5): return float(ss.norm.isf(dpmo / 1e6) + shift)
PROC = [('Label printing', 9, 8000), ('Slitting edge quality', 6, 3200), ('Order entry', 12, 21000), ('Coil weigh-in', 4, 600)]
DPMO = {}
for name, opp, defects in PROC: DPMO[name] = defects
SL = {n: sigma_level(v) for n, v in DPMO.items()}
SL0 = {n: sigma_level(v, 0.0) for n, v in DPMO.items()}
assert 3.5 < SL['Label printing'] < 4.0 and SL['Coil weigh-in'] > 4.7
COPQ_ITEMS = [('Prevention', 180000), ('Appraisal', 310000), ('Internal failure', 520000), ('External failure', 290000)]; CT = sum(v for _, v in COPQ_ITEMS)
COPQ_PCT = 100 * (COPQ_ITEMS[2][1] + COPQ_ITEMS[3][1]) / CT; SALES = 18_500_000; COPQ_SALES = 100 * (COPQ_ITEMS[2][1] + COPQ_ITEMS[3][1]) / SALES
F_SG = bars_svg('Sigma level (1.5 shift) by process', list(SL.keys()), [round(v, 2) for v in SL.values()], 'Short-term sigma level of four processes from their defects per million opportunities, with the usual 1.5 shift. Order entry is lowest at %.2f and coil weigh-in highest at %.2f.' % (SL['Order entry'], SL['Coil weigh-in']), 'Sigma')
L1A = (h('A case from the plant manager\u2019s dashboard: which number goes on the wall?') + p('Six Sigma links process data to what the organization is measured on: safety, quality, cost, delivery, people. A project earns its place by moving one of those, with a number finance accepts.')
    + tbl('Four processes (%s)' % SIM, ['Process', 'Opportunities per unit', 'DPMO', 'Sigma level (1.5 shift)', 'Sigma level (no shift)'], [(n, o, '{:,}'.format(d), '%.2f' % SL[n], '%.2f' % SL0[n]) for n, o, d in PROC]) + F_SG
    + p('<b>DPMO</b> is defects per million opportunities: defects divided by (units times opportunities per unit) times one million. The sigma level converts it with the normal distribution; the usual convention adds a 1.5 sigma shift to reflect long-term drift. Always say which convention you used, because the same DPMO is %.2f sigma with the shift and %.2f without.' % (SL['Label printing'], SL0['Label printing']))
    + h('Cost of quality') + tbl('Cost of quality, this year (%s)' % SIM, ['Category', 'Cost, $', 'Share'], [(n, '{:,}'.format(v), '%.0f%%' % (100 * v / CT)) for n, v in COPQ_ITEMS] + [('Total', '{:,}'.format(CT), '100%')])
    + p('Failure costs (internal plus external) are <b>%.0f percent</b> of quality cost and %.1f percent of sales of $%s million. The shape matters: heavy spending on appraisal and failure, light on prevention. The fix is not to cut inspection first, but to move money toward prevention until failure falls, then trim appraisal.' % (COPQ_PCT, COPQ_SALES, '{:,.1f}'.format(SALES / 1e6)))
    + p('<b>Link to goals.</b> Put each project beside the objective it supports and the measure that proves it. Savings count only when finance agrees how they are calculated: hard (scrap bought less), soft (time freed) or avoided cost. Keep them in separate columns.')
    + PRAC('The ' + DIFT + ' ranks candidate projects on the plant measures; the cost of quality table is the dollars side of that ranking.'))
GUIDED_A = guided(('Step 1. Count defects and opportunities per unit.|', ['Agree what an opportunity is before counting; define it once.']), ('Step 2. Compute DPMO and convert.|', ['Excel: NORM.S.INV(1 - DPMO/1,000,000) + 1.5.']), ('Step 3. Split the quality cost into the four categories.|', ['With finance, from the ledger.']), ('Step 4. Tie each project to a goal and a number.|', ['Hard savings first, then soft.']))
INDEP_A = indep('A call centre handles 25,000 calls a month and logs 1,100 calls with a defect. Each call has 4 opportunities for a defect. Find DPMO and the sigma level with the 1.5 shift.', '<p>DPMO = 1,100 / (25,000 &times; 4) &times; 1,000,000 = <b>%s</b>. Sigma level = NORM.S.INV(1 &minus; 0.011) + 1.5 = %.2f + 1.5 = <b>%.2f</b>. Quote the convention you used.</p>' % ('{:,.0f}'.format(1100 / (25000 * 4) * 1e6), float(ss.norm.isf(0.011)), float(ss.norm.isf(0.011)) + 1.5))
LESSON_A = up('six-sigma-and-organizational-goals', L1A, guided=GUIDED_A, independent=INDEP_A, downloads=DL('the DPMO and sigma-level table and the cost of quality split.'))

# ============ I.B lean flow: value stream, takt, little's law
STEPS = [('Receive and log order', 4, 240), ('Cut to size', 18, 480), ('Coat', 25, 960), ('Inspect', 9, 360), ('Pack and label', 12, 300), ('Ship', 6, 720)]  # (work minutes, wait minutes before step)
WORK = sum(w for _, w, _ in STEPS); WAIT = sum(t for _, _, t in STEPS); LEAD = WORK + WAIT; VA = 100 * WORK / LEAD
AVAIL = 450 * 60; DEMAND = 90; TAKT = AVAIL / DEMAND; CYC = 25 * 60.0
WIP = 18; THR = 6.0; LT_LITTLE = WIP / THR
assert VA < 5 and TAKT == 300.0
F_VS = bars_svg('Minutes in the order flow: working versus waiting', ['Working', 'Waiting'], [WORK, WAIT], 'Of %d minutes from order to shipment, only %d are working time (%.1f percent). The remaining %d minutes are orders waiting between steps.' % (LEAD, WORK, VA, WAIT), 'Minutes')
L1B = (h('A case from order handling: how long does an order really take?') + tbl('One order through the plant (%s)' % SIM, ['Step', 'Work, minutes', 'Wait before the step, minutes'], [(a, b, c) for a, b, c in STEPS] + [('Total', WORK, WAIT)]) + F_VS
    + p('Lead time %d minutes, of which %d are work. <b>Value-added ratio</b> = %d / %d = <b>%.1f percent</b>. The step that looks busiest (coating, 25 minutes) is not the biggest opportunity: waiting is. Cutting 10 minutes from coating shortens the lead time by %.1f percent; halving the wait before shipping shortens it by %.1f percent.' % (LEAD, WORK, WORK, LEAD, VA, 100 * 10 / LEAD, 100 * 360 / LEAD))
    + p('<b>Takt time</b> = available time / customer demand = %d minutes &times; 60 / %d orders = <b>%.0f seconds</b>. If a step takes longer than takt per order (coating takes %.0f seconds), it cannot keep up without more capacity or parallel work. <b>Little\u2019s law</b>, for the packing area alone: time in the area = work in process / throughput = %d orders / %.0f an hour = %.1f hours. Cut WIP and lead time falls by the same ratio, with no change in speed.' % (450, DEMAND, TAKT, CYC, WIP, THR, LT_LITTLE))
    + p('Flow, pull and perfection: make the steps follow each other without stops, limit what is in progress, and ask in every review what is still waste. The eight wastes are a checklist for the walk, not a vocabulary test.')
    + PRAC('Link takt and flow to the ' + OEE + ': a line that cannot meet takt is a capacity problem, not a scheduling one.'))
GUIDED_B = guided(('Step 1. Walk the flow and time each step and each wait.|', ['Follow one order, not the average.']), ('Step 2. Compute lead time and the value-added ratio.|', ['Work divided by total time.']), ('Step 3. Compute takt and compare each cycle time.|', ['Available seconds / demand.']), ('Step 4. Attack the biggest wait first.|', ['A queue is WIP; limit it with a pull signal.']))
INDEP_B = indep('A clinic is open 8 hours (480 minutes) and sees 48 patients a day. Find the takt time. A nurse station takes 12 minutes a patient. Can it keep up alone?', '<p>Takt = 480 / 48 = <b>10 minutes</b> a patient. At 12 minutes the nurse station is slower than takt and cannot keep up alone. Add a second nurse station for part of the day, split the task, or remove 2 minutes of non-value work.</p>')
LESSON_B = up('lean-principles-and-flow', L1B, guided=GUIDED_B, independent=INDEP_B, downloads=DL('the order flow table, takt calculation and Little\u2019s law.'))

# ============ I.C design for Six Sigma: QFD, tolerance stack
NEEDS = [('Edge stays flat', 5), ('Coating thickness uniform', 4), ('Delivers on time', 3), ('Easy to unwind', 2)]
TECH = ['Strip tension control', 'Roll crown tolerance', 'Packaging design']
REL = [[9, 3, 1], [3, 9, 0], [0, 1, 9], [3, 0, 3]]
SC = [sum(NEEDS[i][1] * REL[i][j] for i in range(4)) for j in range(3)]; SCP = [100 * x / sum(SC) for x in SC]
assert SC[0] > SC[1] > SC[2]
TOLS = [0.10, 0.08, 0.06]; WC = sum(TOLS); RSS = float(np.sqrt(sum(t * t for t in TOLS)))
F_QF = bars_svg('QFD technical priority, percent of total', TECH, [round(x, 1) for x in SCP], 'Technical priority from the house of quality: strip tension control %.0f percent, roll crown tolerance %.0f percent, packaging design %.0f percent. Weights are customer importance times relationship strength.' % tuple(SCP), 'Percent')
L1C = (h('A case from product design: do it before the line is built') + p('Design for Six Sigma works when there is no process to improve yet, or the old one is beyond fixing. <b>DMADV</b>: define, measure (what the customer needs), analyze (concepts), design, verify. <b>IDOV</b>: identify, design, optimize, validate.')
    + p('<b>Quality function deployment</b> turns customer needs into technical priorities. Score each relationship 9 (strong), 3 (medium), 1 (weak) or 0, multiply by the customer importance (1 to 5) and add by column.')
    + tbl('House of quality (%s)' % SIM, ['Customer need', 'Importance'] + TECH, [(NEEDS[i][0], NEEDS[i][1]) + tuple(REL[i]) for i in range(4)] + [('Technical priority', '') + tuple(SC)]) + F_QF
    + p('Strip tension control carries <b>%.0f percent</b> of the weighted score, so spend design effort there first. The numbers rank where to look; they do not replace engineering judgment.' % SCP[0])
    + h('Tolerance stack') + p('Three parts stack in an assembly with tolerances of &plusmn;%.2f, &plusmn;%.2f and &plusmn;%.2f mm. <b>Worst case</b>: add them, &plusmn;%.2f mm. <b>Root sum of squares</b>: &plusmn;%.3f mm, which is realistic when parts vary independently and the process is centred. Designing to worst case is safe but expensive; to RSS it is cheaper but accepts a small risk. Choose with the cost of failure in mind.' % (TOLS[0], TOLS[1], TOLS[2], WC, RSS))
    + p('Other design tools in the family: FMEA on the design, robust design (find settings that make the output insensitive to noise), and Design for X (manufacture, test, service, cost). Verify with a pilot build before launch.')
    + PRAC('A design at G0 to G2 is the cheapest place to remove cost. Carry the QFD ranking into the ' + GFW + ' gate pack as the requirement list.'))
GUIDED_C = guided(('Step 1. List customer needs with importance scores.|', ['Use the voice-of-the-customer work, not the team\u2019s guesses.']), ('Step 2. List technical characteristics.|', ['Things you can measure and control.']), ('Step 3. Score relationships and sum weighted columns.|', ['9, 3, 1, 0 with a clear rule.']), ('Step 4. Check tolerances by worst case and RSS.|', ['Decide with the cost of failure.']))
INDEP_C = indep('Four parts stack to a gap with tolerances of 0.20, 0.15, 0.10 and 0.05 mm. Find the worst-case and RSS tolerance.', '<p>Worst case: 0.20 + 0.15 + 0.10 + 0.05 = <b>0.50 mm</b>. RSS = square root of (0.04 + 0.0225 + 0.01 + 0.0025) = square root of 0.075 = <b>%.3f mm</b>. Use RSS only if the parts vary independently and each process is centred.</p>' % np.sqrt(0.075))
LESSON_C = up('design-for-six-sigma', L1C, guided=GUIDED_C, independent=INDEP_C, downloads=DL('the QFD scoring grid and the tolerance stack.'))

# ============ II.F decide together: nominal group technique and multivote
IDEAS = ['Standard work for edge guides', 'Weekly splice audit', 'Supplier width check', 'Operator trim chart', 'New trim blades']
RK = np.array([[1, 3, 2, 4, 5], [2, 1, 3, 5, 4], [1, 2, 4, 3, 5], [3, 1, 2, 4, 5], [1, 4, 2, 3, 5], [2, 1, 3, 4, 5]])
TOTAL = RK.sum(axis=0); ORDER = np.argsort(TOTAL)
VOTES = [10, 7, 8, 3, 2]
assert IDEAS[ORDER[0]] in (IDEAS[0], IDEAS[1])
F_NG = bars_svg('Rank totals (lower is better)', [i.split(' ')[0] + ' ' + i.split(' ')[1] for i in IDEAS], [int(x) for x in TOTAL], 'Rank totals from six people ranking five ideas, where 1 is best: %s. The best-ranked idea is "%s" with a total of %d.' % (', '.join('%s %d' % (i, t) for i, t in zip(IDEAS, TOTAL)), IDEAS[ORDER[0]], TOTAL[ORDER[0]]), 'Rank total')
L2F2 = (h('A case from the trim team: six people, five ideas') + p('Silent writing first, then a round to share and clarify, then each person ranks privately (1 is best). The totals decide.')
    + tbl('Rankings by person (%s)' % SIM, ['Person'] + IDEAS, [('Person %d' % (i + 1),) + tuple(int(x) for x in RK[i]) for i in range(6)] + [('Total',) + tuple(int(x) for x in TOTAL)]) + F_NG
    + p('"%s" wins with %d, then "%s" with %d. The gap between first and second is small, so say so and test both, rather than treating the top one as the only answer. Compare with multivoting on a long list: each person gets about a third of the list as votes (six people with five votes each would give a tally such as %s for the five ideas), tallies are cut and repeated.' % (IDEAS[ORDER[0]], TOTAL[ORDER[0]], IDEAS[ORDER[1]], TOTAL[ORDER[1]], ', '.join(str(v) for v in VOTES)))
    + p('Why not just talk it through? The most senior or loudest person anchors the room, and the rest agree. Writing first and ranking in private removes that, and the arithmetic makes the result visible.')
    + PRAC('Use nominal group technique to pick which candidate goes to the next ' + GFW + ' gate when several look equally promising.'))
LESSON_F2 = up('decide-together', L2F2, guided=guided(('Step 1. State the question and the criterion.|', ['"Which fix to try first, judged on effect and cost."']), ('Step 2. Silent writing, then a round of ideas.|', ['One idea per person per turn.']), ('Step 3. Clarify, then rank privately.|', ['1 is best; everyone ranks every idea.']), ('Step 4. Add the ranks and discuss the top two.|', ['Close results mean test both.'])), independent=indep('Five reviewers rank four ideas. Totals are A 9, B 12, C 14, D 15. Which wins, and how confident are you?', '<p>A wins with the lowest total (9), but with five reviewers the minimum possible is 5 and the maximum is 20. The gap to B is 3 points, not large. Run a quick test of A and B, or check what the three reviewers who ranked B first valued.</p>'), downloads=DL('the six-person ranking grid with totals and the multivote tally.'))

# ============ II.D planning tools: prioritisation matrix, interrelationship digraph
OPT = ['Fix edge guides', 'Replace coater', 'Add inspector', 'Train crews']
CRIT = [('Cuts scrap', 0.4), ('Low cost', 0.25), ('Fast to start', 0.2), ('Safe', 0.15)]
SCO = np.array([[5, 4, 5, 4], [5, 1, 1, 3], [2, 3, 5, 4], [3, 4, 4, 5]])
WS = [float(sum(CRIT[j][1] * SCO[i][j] for j in range(4))) for i in range(4)]
FAC = ['Weak supplier width control', 'Wide trim by operators', 'No trim feedback', 'High scrap', 'Late shipments']
EDG = [(0, 1), (0, 3), (1, 3), (2, 1), (3, 4), (2, 3)]
OUT = [sum(1 for a, b in EDG if a == i) for i in range(5)]; INN = [sum(1 for a, b in EDG if b == i) for i in range(5)]
assert WS[0] == max(WS)
F_PM = bars_svg('Weighted score by option', OPT, [round(x, 2) for x in WS], 'Weighted scores out of five for four options against four criteria. "Fix edge guides" scores highest at %.2f; replacing the coater scores %.2f.' % (WS[0], WS[1]), 'Score')
L2D = (h('A case from the scrap team: pick the planning tool for the question') + p('<b>Prioritization matrix.</b> List options, list criteria, weight the criteria (they sum to 1), score each option 1 to 5, multiply and add.')
    + tbl('Prioritisation matrix (%s)' % SIM, ['Option'] + ['%s (%.0f%%)' % (c, 100 * w) for c, w in CRIT] + ['Weighted score'], [(OPT[i],) + tuple(int(x) for x in SCO[i]) + ('%.2f' % WS[i],) for i in range(4)]) + F_PM
    + p('Fixing the edge guides wins at %.2f. The method forces the team to say what matters (here, cutting scrap counts for 40 percent). If the result contradicts the room\u2019s instinct, check the weights, not the arithmetic.' % WS[0])
    + p('<b>Interrelationship digraph.</b> Draw an arrow from each factor to the one it influences. Count arrows out (drivers) and in (outcomes).')
    + tbl('Arrow counts', ['Factor', 'Arrows out', 'Arrows in', 'Role'], [(FAC[i], OUT[i], INN[i], 'Driver' if OUT[i] > INN[i] else ('Outcome' if INN[i] > OUT[i] else 'Linked')) for i in range(5)])
    + p('Weak supplier width control and missing trim feedback each have two arrows out and none in: they are the root drivers. Late shipments only receives. Work on the drivers. <b>Tree diagram</b>: break the goal into tasks. <b>PDPC</b>: ask what could go wrong with the plan and add a countermeasure for each. <b>Matrix diagram</b>: show who is responsible for what. <b>Activity network</b>: sequence tasks and find the critical path (see the critical path lesson).')
    + PRAC('A prioritisation matrix is the ' + PROFIT + ' ranking made explicit; weights should come from the plant objectives, not from the loudest voice.'))
LESSON_D = up('choose-the-planning-tool', L2D, guided=guided(('Step 1. Name the question: rank, relate, break down, or anticipate.|', ['That decides the tool.']), ('Step 2. Agree weights before scoring.|', ['Otherwise people tune them to the answer they want.']), ('Step 3. Score and compute.|', ['Weighted score = sum of weight times score.']), ('Step 4. Test sensitivity.|', ['Change the top weight by 10 points; does the winner change?'])), independent=indep('A school compares three after-school programmes on cost (weight 0.5), pupil interest (0.3), staffing ease (0.2). Scores out of 5: A 4, 3, 2; B 3, 5, 4; C 5, 2, 3. Which wins?', '<p>A: 0.5&times;4 + 0.3&times;3 + 0.2&times;2 = 3.30. B: 1.5 + 1.5 + 0.8 = 3.80. C: 2.5 + 0.6 + 0.6 = 3.70. B wins, narrowly over C. Check how sensitive: if cost weight rises to 0.6, C may win.</p>'), downloads=DL('the weighted matrix and arrow counts.'))
LESSONS = [LESSON_A, LESSON_B, LESSON_C, LESSON_F2, LESSON_D]
