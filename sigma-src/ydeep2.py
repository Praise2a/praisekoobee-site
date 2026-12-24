"""Yellow Belt I.E deep lesson: Six Sigma metrics, yield and the cost of a good tonne. Original wording, invented Prairie Works data (a bar mill).
All numbers are computed here and shared with the Excel workbook (ydeep2_files.py)."""
import math
from scipy.stats import norm
from yc_base import *
import figs

# ---------------------------------------------------------------- data (one week, one bar line)
CHARGED = 1000.0            # tonnes of raw material charged
LOSS = [('Melt and oxidation loss', 52.0, False), ('Roll crop and scale', 36.0, True), ('Cast rejects', 28.0, True), ('Finish rejects', 16.0, True)]   # (name, tonnes, recoverable by remelt)
LOSS_T = sum(t for _, t, _ in LOSS); GOOD = CHARGED - LOSS_T; assert GOOD == 868.0
SCRAP = sum(t for _, t, r in LOSS if r); assert SCRAP == 80.0
RM_PRICE, SCRAP_CREDIT = 600.0, 350.0
SELL = 1050.0; DEMAND = 880.0
LABOUR, ENERGY, CONSUM, FIXOH = 64000.0, 41000.0, 17000.0, 40000.0
CONV = LABOUR + ENERGY + CONSUM + FIXOH; VARCONV = ENERGY + CONSUM
STEPS = [('Cast', 0.96), ('Roll', 0.92), ('Finish', 0.95)]
RTY = 1.0
for _, y in STEPS: RTY *= y
MYIELD = 100 * GOOD / CHARGED
RM_NET = CHARGED * RM_PRICE - SCRAP * SCRAP_CREDIT; RM_T = RM_NET / GOOD; CONV_T = CONV / GOOD; COST_T = RM_T + CONV_T
VAR_T = RM_T + VARCONV / GOOD; CM_T = SELL - VAR_T; GM_T = SELL - COST_T
# options for 30 tonnes less scrap
DS = 30.0
EXTRA_SOLD = min(DS, DEMAND - GOOD)
A_GAIN = EXTRA_SOLD * SELL - DS * SCRAP_CREDIT            # same charge, more good tonnes, only part sells; variable conversion unchanged
A_STOCK = DS - EXTRA_SOLD
B_GAIN = DS * RM_PRICE - DS * SCRAP_CREDIT + (VARCONV / CHARGED) * DS   # charge fewer tonnes for the same good output
assert round(MYIELD, 1) == 86.8
UNITS, DEFECTS, OPP = 100, 24, 5
DPU = DEFECTS / UNITS; DPMO = DEFECTS / (UNITS * OPP) * 1e6; SIGMA = norm.ppf(1 - DPMO / 1e6) + 1.5
P_DEFECT = 100 * (1 - 0.96 * 0.92 * 0.95)

# ---------------------------------------------------------------- figures
F_FLOW = figs.flowchart('One week on the bar line', [('start', '1,000 t charged'), ('step', 'Melt and cast'), ('step', 'Roll'), ('step', 'Finish and inspect'), ('start', '868 t shipped good')],
    'Raw material enters at 1,000 tonnes and 868 tonnes leave as good bars. Losses happen at every step: melt and oxidation loss 52 tonnes, cast rejects 28, roll crop and scale 36, finish rejects 16. The last three, 80 tonnes, are scrap that can be remelted. The melt loss cannot.')
F_PARETO = figs.pareto('Where the 132 tonnes of yield loss went', [n.replace('Melt and oxidation loss', 'Melt loss').replace('Roll crop and scale', 'Roll crop') for n, _, _ in sorted(LOSS, key=lambda x: -x[1])], [int(t) for _, t, _ in sorted(LOSS, key=lambda x: -x[1])],
    'Melt loss is 52 tonnes (39 percent of the loss), roll crop and scale 36, cast rejects 28 and finish rejects 16. The running total is 67 percent after the second bar and 88 percent after the third.', 'Tonnes')

def stack_svg():
    parts = [('Raw material, net of scrap credit', RM_T), ('Labour', LABOUR / GOOD), ('Energy and consumables', VARCONV / GOOD), ('Other fixed overhead', FIXOH / GOOD)]
    tot = sum(v for _, v in parts); x0, x1 = 20, 540; s = ''; x = x0; cols = ['var(--accent,#a88645)', 'var(--muted,#888)', 'var(--line,#bbb)', 'var(--paper,#555)']
    for (n, v), c in zip(parts, cols):
        w = (x1 - x0) * v / tot; s += '<rect x="%.1f" y="30" width="%.1f" height="46" fill="%s" opacity=".85"/>' % (x, w, c)
        if w > 44: s += '<text x="%.1f" y="58" font-size="12" text-anchor="middle" fill="var(--bg,#111)">%.0f</text>' % (x + w / 2, v)
        x += w
    ly = 110
    for (n, v), c in zip(parts, cols):
        s += '<rect x="20" y="%d" width="12" height="12" fill="%s"/><text x="40" y="%d" font-size="12" fill="%s">%s: $%.2f per good tonne</text>' % (ly, c, ly + 11, figs.INK, figs.E(n), v); ly += 22
    s += '<text x="20" y="20" font-size="12" fill="%s">Cost per good tonne: $%.2f</text>' % (figs.INK, tot)
    return figs._wrap(s, 'Cost of one good tonne, in four parts', 'One bar split into raw material net of scrap credit ($%.2f), labour ($%.2f), energy and consumables ($%.2f) and other fixed overhead ($%.2f). Raw material is about %.0f percent of the $%.2f total, so yield moves the cost more than labour does.' % (RM_T, LABOUR / GOOD, VARCONV / GOOD, FIXOH / GOOD, 100 * RM_T / tot, tot), h=200)
F_STACK = stack_svg()

OEE_LINK = '<a href="/lean-sensei/oee-ooe-and-teep/">OEE, OOE and TEEP</a>'
DIFT_LINK = '<a href="/frameworks/dift-index/">DIFT Index</a>'; PROFIT_LINK = '<a href="/frameworks/profit/">PROFIT</a>'; GFW = '<a href="/frameworks/g-framework/">G-Framework</a>'

LEARN = (
 h('Start with the question: which number, and for whom?')
 + p('A plant manager says the line yield is 87 percent. A quality engineer says first pass yield is 84 percent. Both are right, because they are different numbers answering different questions. Most arguments about \u201cour yield\u201d are two people using two definitions, and the cheapest improvement in this lesson is to ask which definition before anyone starts fixing anything.')
 + tbl('Four numbers that get called yield', ['Name', 'Question it answers', 'How it is computed', 'Who cares'], [
    ('Material yield', 'How much of what we put in comes out as good product?', 'Good tonnes out divided by tonnes in', 'Finance, purchasing, the plant manager'),
    ('First pass yield (FPY)', 'At one step, what share is right the first time, with no rework and no scrap?', 'Units passing first time divided by units entering the step', 'The step\u2019s supervisor, quality'),
    ('Rolled throughput yield (RTY)', 'What share of units come through every step right first time?', 'Multiply the step FPYs', 'Process owners, Six Sigma teams'),
    ('Final yield', 'Of what we shipped or tried to ship, what passed final inspection?', 'Good units divided by units reaching final inspection', 'Customers, sales')])
 + p('Final yield can be high while RTY is low: a line that reworks heavily and catches everything at the end looks fine at the gate and costs a great deal in between. RTY is the number that shows hidden rework. Material yield, in tonnes, is what the invoice for raw material shows. Keep the four apart and name the one you mean in every report.')
 + F_FLOW
 + p('The example is one week on a fictional bar line at Prairie Works. All data is invented. The line takes in 1,000 tonnes of raw material and ships 868 tonnes of good bar.')

 + h('Counting defects: DPU, DPMO and sigma level')
 + p('Yield tells you how much was lost. Defect measures tell you how often a failure happens, which is what you need when a unit can fail in more than one way. Use them when you have counts of defects (a scratch, a wrong length, a missing label), not only pass or fail.')
 + tbl('Counting measures', ['Measure', 'Formula', 'Reading it'], [
    ('Defects per unit (DPU)', 'Defects divided by units', 'Average defects on one unit. A unit can have several.'),
    ('Defects per million opportunities (DPMO)', 'Defects divided by (units times opportunities per unit), times 1,000,000', 'Allows comparison between products of different complexity. You must define what counts as an opportunity before you count.'),
    ('Sigma level', 'Position on the normal curve of the yield implied by DPMO, by convention plus 1.5', 'A convention for comparing processes, not a measurement of the process. State the convention when you quote it.')])
 + p('Worked example from the same line: 100 bars were inspected for surface defects. 24 defects were found, with 5 defined opportunities per bar (cracks, laps, scale pits, bend, length). DPU = 24 / 100 = %.2f. DPMO = 24 / (100 \u00d7 5) \u00d7 1,000,000 = %s. The yield implied is 1 \u2212 %.3f = %.1f percent, which is a sigma level of about %.2f by the usual convention that includes a 1.5 shift.' % (DPU, format(round(DPMO), ','), DPMO / 1e6, 100 * (1 - DPMO / 1e6), SIGMA))
 + p('<b>What goes wrong.</b> Opportunities are counted loosely, so DPMO looks better as the number of invented opportunities grows. Defects and defective units are mixed up (see the earlier lesson on shipments). And sigma level is quoted without its convention, so two plants cannot be compared.')

 + h('Rolled throughput yield: why three good steps do not make a good line')
 + tbl('First pass yield by step, from the line log (lots right first time)', ['Step', 'FPY'], [(n, '%.0f%%' % (100 * y)) for n, y in STEPS])
 + p('RTY = %.2f \u00d7 %.2f \u00d7 %.2f = %.3f, which is %.1f percent. Only %.1f lots in a hundred come through all three steps without rework or scrap, even though no single step is below 92 percent. The rest are not all lost: much of it is reworked, and rework costs hours, energy and delay even when the bar is eventually shipped. That hidden cost is what RTY exposes and final yield hides.' % (STEPS[0][1], STEPS[1][1], STEPS[2][1], RTY, 100 * RTY, 100 * RTY))
 + ul('<b>Steps must be independent for the product to be valid.</b> If a bad cast makes rolling fail, the failures are linked; the product is then a guide, not an exact value.', '<b>FPY counts only units right the first time.</b> A unit reworked and then passed is not first pass.', '<b>The lowest step is not always the one to fix.</b> Look at the cost of each loss, not only its rate. A 92 percent step that is cheap to rework may matter less than a 96 percent step that scraps expensive material.')

 + h('Where the tonnes went: a Pareto of yield loss')
 + F_PARETO
 + p('The 132 tonnes of loss split into four causes. Melt loss is the largest, but it is not recoverable by remelt, and the other three are 80 tonnes of scrap that goes back to the furnace at a credit. The Pareto ranks the tonnes. It does not yet rank the money, which depends on what each tonne costs to lose.')

 + h('From yield to money: raw material, conversion cost and margin')
 + p('The point of a yield number is the cost of a good tonne. Keep two cost blocks apart and add them at the end.')
 + tbl('Definitions used on this page', ['Term', 'Meaning here'], [
    ('Raw material cost', 'Cost of the material charged, less the credit for scrap that is remelted or sold. Divide by good tonnes, not charged tonnes.'),
    ('Conversion cost', 'The cost of turning raw material into finished product: direct labour plus manufacturing overhead, with no raw material in it. Usually quoted per good tonne.'),
    ('In this example', 'Manufacturing overhead includes energy, consumables and other fixed overhead. Some companies show energy and consumables as their own lines. Say which you use, because it changes the conversion number.'),
    ('Contribution margin', 'Selling price less variable cost per tonne: net raw material, energy and consumables here. It tells you what one more tonne sold would add.'),
    ('Gross margin', 'Selling price less the full cost per good tonne (raw material net plus all conversion cost). It tells you what each tonne sold earned after fixed cost.')])
 + F_STACK
 + p('Raw material charged costs $%s (%s t at $%.0f). The scrap that goes back to the furnace earns a credit of $%s (%.0f t at $%.0f), so the net is $%s, or $%.2f for each of the %.0f good tonnes. Conversion cost for the week is labour $%s plus energy $%s plus consumables $%s plus other fixed overhead $%s, which is $%s, or $%.2f per good tonne. Added together, a good tonne costs $%.2f. (The two parts are each rounded to the cent, so the rounded figures add to $%.2f; the exact total is $%.2f.)' % (format(round(CHARGED * RM_PRICE), ','), format(round(CHARGED), ','), RM_PRICE, format(round(SCRAP * SCRAP_CREDIT), ','), SCRAP, SCRAP_CREDIT, format(round(RM_NET), ','), RM_T, GOOD, format(round(LABOUR), ','), format(round(ENERGY), ','), format(round(CONSUM), ','), format(round(FIXOH), ','), format(round(CONV), ','), CONV_T, COST_T, round(RM_T, 2) + round(CONV_T, 2), COST_T))
 + p('At a selling price of $%s a tonne, the contribution margin is $%.2f per good tonne and the gross margin is $%.2f. Say which margin you mean every time. A manager who hears \u201cmargin improved\u201d and does not know which one will assume the better-looking number.' % (format(SELL, ',.0f'), CM_T, GM_T))

 + h('Two gains that look alike: lower cost and extra tonnes')
 + p('The mill cuts scrap by %.0f tonnes. There are two ways to use that, and they are not worth the same.' % DS)
 + tbl('Option comparison (weekly, dollars)', ['', 'A. Keep the charge, ship more', 'B. Charge less, ship the same'], [
    ('What changes', 'Same %.0f t charged, %.0f t good' % (CHARGED, GOOD + DS), 'Charge %.0f t, still %.0f t good' % (CHARGED - DS, GOOD)),
    ('Needs a customer for extra tonnes?', 'Yes. Demand is %.0f t a week, so only %.0f t extra can be sold; %.0f t goes to stock' % (DEMAND, EXTRA_SOLD, A_STOCK), 'No'),
    ('Weekly gain', '$%s' % format(round(A_GAIN), ','), '$%s' % format(round(B_GAIN), ','))])
 + p('A gain from extra tonnes only exists if someone buys them. B lowers cost on tonnes already sold, so it holds whatever the order book does. Option A also loses part of the scrap credit, because less scrap goes back to the furnace. Rule: before you claim a yield gain, ask whether the extra tonnes have a customer, or whether you are just spending less.')

 + h('How the other plant numbers fit in')
 + p('Downtime, speed loss and reject rate are the same losses seen from the other side. A reject becomes scrap tonnes, a slow run becomes a lower rate in the same hours, and downtime becomes lost hours. Overtime is where those losses show up in the wage bill: the plant works extra hours to recover the tonnes it lost. For the time view, with availability, performance, quality and the three time denominators (OEE, OOE and TEEP), use the Lean Sensei course on %s rather than a second definition here: a quality loss in OEE and a yield loss in tonnes are the same event measured in hours and in tonnes, and the two must reconcile.' % OEE_LINK)
 + h('In practice: how this connects to Praise\u2019s method')
 + p('This part is Praise Koobee\u2019s own method, added to the Yellow Belt course. It is not part of any ASQ body of knowledge.')
 + ul('<b>Prioritise the loss.</b> The Pareto above ranks tonnes. The %s goes a step further for downtime: it scores duration, impact, frequency and trend, so limited engineering time goes where it matters first, which is the question a plain Pareto leaves open.' % DIFT_LINK,
      '<b>Make the case.</b> The cost-per-good-tonne and margin figures are the financial impact a %s business case needs. State the problem as a cost, show options with the weekly gain of each, and say who buys any extra tonnes.' % PROFIT_LINK,
      '<b>Pass the gate.</b> In the %s, a project does not move on until the numbers hold up. A yield claim with an undefined denominator, or a gain that assumes unsold tonnes, should stop at the gate.' % GFW)
)

EXAMPLE = (
 p('A hospital pharmacy prepares 4,000 intravenous bags a month in three steps: compounding, checking and labelling. A bag counts as first pass if it needs no remake or correction at that step. Monthly first pass yields are compounding 98 percent, checking 95 percent and labelling 97 percent.')
 + p('RTY = 0.98 \u00d7 0.95 \u00d7 0.97 = %.3f, so %.1f percent of bags come through all three steps right the first time. The pharmacy remakes everything that fails, so final yield is close to 100 percent and the dashboard is green. About %.0f bags a month are remade or corrected somewhere, which is pharmacist time the dashboard does not show.' % (0.98 * 0.95 * 0.97, 100 * 0.98 * 0.95 * 0.97, 4000 * (1 - 0.98 * 0.95 * 0.97)))
 + p('<b>The realistic mistake:</b> reporting final yield only, and concluding the process is fine. <b>The correction:</b> report RTY next to it, and compute the hours of remake it implies. Then the checking step, at 95 percent the weakest, is the first question to ask.')
)

GUIDED = (
 p('Work through these in order using the bar line data in Step 1.')
 + '<ol class="ss-guided">'
 + '<li><b>Material yield.</b> Good tonnes out divided by tonnes charged.<details><summary>Hint</summary><p>868 divided by 1,000.</p></details></li>'
 + '<li><b>Net raw material.</b> Charged tonnes times the raw material price, minus scrap tonnes times the scrap credit.<details><summary>Hint 1</summary><p>Scrap that can be remelted is the three recoverable losses added: 36 + 28 + 16.</p></details><details><summary>Hint 2</summary><p>1,000 \u00d7 600 = 600,000. Take away 80 \u00d7 350.</p></details></li>'
 + '<li><b>Per good tonne.</b> Divide by good tonnes, never charged tonnes.<details><summary>Hint</summary><p>Divide the net raw material by 868. Do the same for conversion cost.</p></details></li>'
 + '<li><b>Margin.</b> Contribution margin uses net raw material plus energy and consumables. Gross margin uses the full cost.<details><summary>Hint</summary><p>Subtract each from the selling price of $1,050.</p></details></li></ol>'
)

INDEP = (
 p('<b>Problem (hospital, not a mill).</b> The pharmacy in the worked example makes 4,000 bags a month. Each remake costs 25 minutes of a pharmacist at $60 an hour, plus $4 of materials. How much does the pharmacy spend each month on remakes that RTY shows and final yield hides? And by how much would the cost fall if checking improved from 95 percent to 98 percent first pass?')
 + '<details><summary>Show a full solution</summary>'
 + p('Bags needing a remake or correction somewhere: 4,000 \u00d7 (1 \u2212 0.98 \u00d7 0.95 \u00d7 0.97) = 4,000 \u00d7 %.4f = %.0f. Cost per remake = 25/60 \u00d7 $60 + $4 = $29. Monthly cost = %.0f \u00d7 $29 = $%s. With checking at 98 percent, RTY = 0.98 \u00d7 0.98 \u00d7 0.97 = %.4f, remade bags = 4,000 \u00d7 %.4f = %.0f, cost = $%s. The saving is about $%s a month.' % (1 - 0.98 * 0.95 * 0.97, 4000 * (1 - 0.98 * 0.95 * 0.97), 4000 * (1 - 0.98 * 0.95 * 0.97), format(round(4000 * (1 - 0.98 * 0.95 * 0.97) * 29), ','), 0.98 * 0.98 * 0.97, 1 - 0.98 * 0.98 * 0.97, 4000 * (1 - 0.98 * 0.98 * 0.97), format(round(4000 * (1 - 0.98 * 0.98 * 0.97) * 29), ','), format(round((4000 * (1 - 0.98 * 0.95 * 0.97) - 4000 * (1 - 0.98 * 0.98 * 0.97)) * 29), ',')))
 + '<p>Notice that the saving is in hours and materials the dashboard never recorded. Anyone claiming it must show the remake log, not the final yield.</p></details>'
)

INTERACTIVE = (
 p('Change the tonnes and prices and watch every measure move. Try raising scrap recovered to 80 percent of the loss, then try cutting charge by 30 tonnes with good output unchanged.')
 + '<div class="ss-widget" data-widget="costtonne" data-charged="1000" data-good="868" data-scrap="80" data-rmprice="600" data-credit="350" data-sell="1050" data-labour="64000" data-varconv="58000" data-fixoh="40000" aria-live="polite"></div>'
)

LESSON = dict(
    key=('I', 'E'), slug='six-sigma-metrics', title='Six Sigma metrics and the cost of a good tonne', level='Apply', minutes=80,
    summary='Keep material yield, first pass yield and rolled throughput yield apart, count defects with DPU and DPMO, and turn yield into cost per good tonne and margin.',
    hook='Which yield, and what is it worth?',
    scenario='A bar line reports 87 percent yield. Quality says 84. Finance wants the cost of a good tonne and sales wants to know what 30 tonnes less scrap is worth. Over this lesson you will put the numbers on one footing.',
    predict=('which statement is safest to report?', [('a', 'State which yield you mean and report material yield and RTY side by side.'), ('b', 'Report the highest yield, since it is the best news.'), ('c', 'Report yield only at the final inspection.')], 'Keep your answer. The same line has several correct yields and each answers a different question. The safe habit is to name the one you mean.'),
    objective='Tell material yield, first pass yield, rolled throughput yield and final yield apart; compute DPU, DPMO and RTY; turn tonnes into cost per good tonne with conversion cost and raw material kept separate; state which margin is meant; and tell a gain from lower cost from a gain from extra tonnes. Level: Apply.',
    downloads='<div class="ss-callout"><h3>Download for this lesson</h3><p><a href="/six-sigma-sensei/yellow-belt/downloads/yield-and-cost/yield-and-cost-workbook.xlsx" download>Excel workbook</a>: inputs, yield measures, cost per good tonne, margins, the two options, an exercise and a solution tab. Calculated values are saved in the cells. Same numbers as this page.</p></div>', learn=LEARN, example_title='A second setting: pharmacy remakes', example=EXAMPLE, interactive=INTERACTIVE, guided=GUIDED, independent=INDEP,
    data=tbl('Bar line, one week (%s)' % SIM, ['Item', 'Value'], [('Raw material charged', '1,000 t'), ('Good bar shipped', '868 t'), ('Melt and oxidation loss (not recoverable)', '52 t'), ('Roll crop and scale (remelted)', '36 t'), ('Cast rejects (remelted)', '28 t'), ('Finish rejects (remelted)', '16 t'), ('Raw material price', '$600 per charged tonne'), ('Scrap credit', '$350 per tonne remelted'), ('Selling price', '$1,050 per good tonne'), ('Demand', '880 t a week')])
        + tbl('Cost for the week and step FPY (%s)' % SIM, ['Item', 'Value'], [('Direct labour', '$64,000'), ('Energy', '$41,000'), ('Consumables', '$17,000'), ('Other fixed overhead', '$40,000'), ('FPY: Cast', '96%'), ('FPY: Roll', '92%'), ('FPY: Finish', '95%'), ('Surface inspection', '100 bars, 24 defects, 5 opportunities each')]),
    nums_intro='<p>Dollars to the cent where shown. Use good tonnes, not charged tonnes, as the divisor.</p>',
    nums=[num('n_my', 'Material yield', round(MYIELD, 1), 0.06, 'Good tonnes divided by charged tonnes.', '%'),
          num('n_rty', 'Rolled throughput yield', round(100 * RTY, 1), 0.06, 'Multiply the three step FPYs.', '%'),
          num('n_dpmo', 'DPMO from the surface inspection', round(DPMO), 2, 'Defects over bars times opportunities, times a million.'),
          num('n_rm', 'Net raw material per good tonne', round(RM_T, 2), 0.015, 'Charge cost less scrap credit, divided by 868.', '$'),
          num('n_conv', 'Conversion cost per good tonne', round(CONV_T, 2), 0.015, 'Labour, energy, consumables and other fixed overhead, divided by 868.', '$'),
          num('n_cost', 'Total cost per good tonne', round(COST_T, 2), 0.02, 'Add the two.', '$'),
          num('n_cm', 'Contribution margin per good tonne', round(CM_T, 2), 0.02, 'Price less net raw material less energy and consumables per good tonne.', '$'),
          num('n_gm', 'Gross margin per good tonne', round(GM_T, 2), 0.02, 'Price less the full cost per good tonne.', '$'),
          num('n_b', 'Weekly gain from option B (charge 30 t less)', round(B_GAIN), 1, 'Material saved less scrap credit lost, plus variable conversion on 30 charged tonnes.', '$')],
    checked='material yield %.2f%%; RTY %.4f; DPU %.2f DPMO %.0f sigma %.2f; net raw material %.2f, conversion %.2f, total %.2f per good t; contribution %.2f; gross margin %.2f; option A %.0f (stock %.0f t), option B %.0f.' % (MYIELD, RTY, DPU, DPMO, SIGMA, RM_T, CONV_T, COST_T, CM_T, GM_T, A_GAIN, A_STOCK, B_GAIN),
    decide=('gain', 'Sales asks whether the 30 t of scrap reduction should go to extra shipments. Demand is 880 t a week and you already ship 868 t. What do you tell them?', [('a', 'A. Yes, 30 extra tonnes at the full price.'), ('b', 'B. Only 12 t can be sold; the larger, firmer gain is charging 30 t less.'), ('c', 'C. The scrap reduction has no value.')], 'b',
            {'a': 'Only 12 tonnes of demand are open. The other 18 tonnes would go to stock, which ties up cash, and you also lose part of the scrap credit.', 'b': 'Right: the extra-tonnes gain needs a customer, the lower-cost gain does not.', 'c': 'It does have value. Charging less material for the same good output saves money.'}),
    write=('Four or five sentences for the plant manager: which yield you would report, what a good tonne costs, which margin you quote and why, and which of the two ways to use the 30 tonnes you recommend.',
           p('\u201cI would report material yield of %.1f percent next to RTY of %.1f percent and name each. A good tonne costs $%.2f, of which $%.2f is net raw material and $%.2f is conversion cost with energy and consumables inside overhead. The contribution margin is $%.2f a tonne, and the gross margin $%.2f; I would quote contribution when we decide about one more tonne and gross margin when we judge the full year. I recommend charging 30 tonnes less (about $%s a week) because shipping 30 extra tonnes needs customers we do not have: only 12 tonnes of demand are open.\u201d' % (MYIELD, 100 * RTY, COST_T, RM_T, CONV_T, CM_T, GM_T, format(round(B_GAIN), ','))),
           rub3(('r1', 'Names the yield and the margin', ('Uses the words loosely', 'Names one', 'Names each and says which question it answers')), ('r2', 'Cost per good tonne is right and split', ('No', 'Total only', 'Raw material and conversion shown apart')), ('r3', 'Separates lower cost from extra tonnes', ('No', 'Mentions it', 'Recommends from the demand limit with numbers')))),
    check=[
        ('Rolled throughput yield is:', [('a', 'The product of the step first pass yields.'), ('b', 'The average of the step yields.'), ('c', 'Good tonnes out divided by tonnes in.')], 'a', {'a': 'Right.', 'b': 'Averaging overstates it: yields multiply.', 'c': 'That is material yield.'}),
        ('Conversion cost is:', [('a', 'Direct labour plus manufacturing overhead, without raw material.'), ('b', 'Raw material plus labour.'), ('c', 'Selling price less raw material.')], 'a', {'a': 'Right. Say whether energy and consumables sit inside overhead.', 'b': 'Raw material is a separate block.', 'c': 'That is closer to a margin before conversion.'}),
        ('100 bars, 12 defects, 4 opportunities each. DPMO is:', [('a', '30,000'), ('b', '120,000'), ('c', '3,000')], 'a', {'a': '12 / 400 = 0.03, so 30,000.', 'b': 'You divided by units only.', 'c': 'A decimal slip.'}),
        ('A cost-per-tonne figure should be divided by:', [('a', 'Good tonnes.'), ('b', 'Charged tonnes.'), ('c', 'Tonnes sold last month.')], 'a', {'a': 'Right: the cost of the bad tonnes belongs to the good ones.', 'b': 'That hides the yield loss.', 'c': 'A different period gives a different question.'}),
        ('An improvement ships 30 more tonnes, but demand allows only 12. The gain from extra tonnes is:', [('a', 'Limited to what customers will buy.'), ('b', '30 tonnes at full price.'), ('c', 'Not affected by demand.')], 'a', {'a': 'Right.', 'b': 'Unsold tonnes earn nothing until sold.', 'c': 'Demand is the limit.'})],
    assign='Take one process in your area. Write down which yield your report uses and how it is defined, collect the tonnes or units in and out for a week, and compute material yield and cost per good unit. List what is in and what is out of conversion cost.',
    review='Which of your site\u2019s yield numbers has no written definition?',
    terms=[('Material yield', 'Good output divided by input material.'), ('First pass yield', 'Share right the first time at one step.'), ('Rolled throughput yield', 'Product of step first pass yields.'), ('DPMO', 'Defects per million opportunities.'), ('Conversion cost', 'Labour plus manufacturing overhead, without raw material.'), ('Contribution margin', 'Price less variable cost.'), ('Gross margin', 'Price less full cost.')])
