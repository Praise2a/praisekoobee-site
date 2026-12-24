"""Yellow Belt I.E deep lesson: The basic quality tools. Original wording and invented Prairie Works data (a paint line).
Every figure and number is computed here, and the same data goes into the Excel workbook and the Minitab test pack (ydeep1_files.py)."""
import math, statistics as st
import numpy as np
from yc_base import *
import figs

# ------------------------------------------------------------------ data
CATS = ['Scratches', 'Dents', 'Burrs', 'Wrong length', 'Other']; VALS = [46, 28, 14, 7, 5]; TOT = sum(VALS); assert TOT == 100
CUM = [sum(VALS[:i + 1]) for i in range(5)]
SHIFT = {'Scratches': (12, 14, 20), 'Dents': (9, 10, 9), 'Burrs': (4, 5, 5), 'Wrong length': (2, 2, 3), 'Other': (2, 1, 2)}
for c, v in zip(CATS, VALS): assert sum(SHIFT[c]) == v
SHIFT_TOT = [sum(SHIFT[c][i] for c in CATS) for i in range(3)]; assert sum(SHIFT_TOT) == 100
rng = np.random.default_rng(5)
THICK = [round(float(x) * 2) / 2 for x in rng.normal(53.0, 5.5, 60)]
LSL, USL = 40.0, 60.0
EDGES = list(range(34, 74, 2)); COUNTS = [sum(1 for x in THICK if EDGES[i] <= x < EDGES[i + 1]) for i in range(len(EDGES) - 1)]
assert sum(COUNTS) == 60, (sum(COUNTS), min(THICK), max(THICK))
T_MEAN = st.mean(THICK); T_SD = st.stdev(THICK); T_OUT_HI = sum(1 for x in THICK if x > USL); T_OUT_LO = sum(1 for x in THICK if x < LSL)
TEMP = [170, 172, 174, 176, 178, 180, 182, 184, 186, 188, 190, 192, 194, 196, 198, 200]
r2 = np.random.default_rng(9)
GLOSS = [round(float(60 + 0.9 * (t - 170) + r2.normal(0, 2.2)), 1) for t in TEMP]
mx, my = st.mean(TEMP), st.mean(GLOSS)
SXX = sum((x - mx) ** 2 for x in TEMP); SXY = sum((x - mx) * (y - my) for x, y in zip(TEMP, GLOSS)); SYY = sum((y - my) ** 2 for y in GLOSS)
SLOPE = SXY / SXX; ICPT = my - SLOPE * mx; R = SXY / math.sqrt(SXX * SYY)
RATE = [6.1, 5.8, 6.4, 5.9, 6.2, 6.0, 5.7, 6.3, 6.1, 5.6, 6.9, 7.2, 7.0, 7.4, 7.1, 7.6, 7.3, 7.0, 7.5, 7.2]
MED = st.median(RATE)
def longest_run(xs, med):
    best = cur = 0; side = 0
    for v in xs:
        if v == med: continue
        s = 1 if v > med else -1
        cur = cur + 1 if s == side else 1; side = s; best = max(best, cur)
    return best
LRUN = longest_run(RATE, MED)
ED = [('Waiting time', 52), ('Staff manner', 21), ('Cleanliness', 12), ('Billing', 9), ('Parking', 6)]; ED_TOT = sum(v for _, v in ED)
ED_TOP2 = round(100 * (52 + 21) / ED_TOT, 1); ED_NEED = next(i + 1 for i in range(5) if sum(v for _, v in ED[:i + 1]) / ED_TOT >= .8)

# ------------------------------------------------------------------ figures
F_FLOW = figs.flowchart('Paint line process flowchart', [('start', 'Parts arrive'), ('step', 'Clean and degrease'), ('step', 'Spray coat'), ('step', 'Cure in oven'), ('step', 'Inspect'), ('decision', 'Pass?'), ('step', 'Pack and ship')],
    'The process runs left to right and then back along the second row. Parts arrive, are cleaned and degreased, sprayed, cured in the oven, and inspected. At the decision, passing parts are packed and shipped. Failing parts go back to be re-sprayed, which is hidden rework if nobody draws it.')
F_PARETO = figs.pareto('Pareto chart of paint defects', CATS, VALS, 'Five bars from largest to smallest: scratches 46, dents 28, burrs 14, wrong length 7, other 5. The line climbs to 46, 74, 88, 95 and 100 percent. The dashed 80 percent line is crossed at the third bar, so three kinds account for most of the defects.')
F_FISH = figs.fishbone('Cause-and-effect diagram for scratches', ('Scratches', 'on painted parts'), [('Machine', ['Worn conveyor guides', 'Dirty rollers']), ('Method', ['No handling standard', 'Racks overloaded']), ('People', ['Gloves not changed', 'New starters']), ('Material', ['Thin coating', 'Rough substrate'])],
    'A fishbone with the effect, scratches on painted parts, at the head on the right. Four bones carry the categories Machine, Method, People and Material, each with two possible causes. These are possibilities to test with data, not findings.')
F_HIST = figs.histogram('Histogram of coating thickness', EDGES, COUNTS, 'Sixty film thickness readings in two-micron groups from 38 to 66. The tallest groups are in the low 50s. The upper limit, 60, is marked: %d readings are above it and %d are below the lower limit of 40. The mean is %.1f and the standard deviation %.1f.' % (T_OUT_HI, T_OUT_LO, T_MEAN, T_SD), xlabel='Thickness, micrometres', lsl=LSL, usl=USL)
F_SCAT = figs.scatter('Scatter diagram of gloss against oven temperature', TEMP, GLOSS, 'Sixteen points rise from lower left to upper right. The fitted line has a slope of %.2f gloss units for every degree and the correlation r is %.3f. A strong straight-line link, from a process where nothing else was deliberately changed, is still not proof of cause.' % (SLOPE, R), 'Oven temperature, degrees C', 'Gloss units', fit=(ICPT, SLOPE))
F_RUN = figs.runchart('Run chart of daily defect rate', RATE, 'Twenty daily defect rates, in percent. The median is %.2f. Days 1 to 10 sit around 6 percent and the last ten days all sit above the median, a run of %d points on one side, which is a signal that the process shifted.' % (MED, LRUN), 'Day', 'Defect rate, %', median=MED, mark=(11, 20))
F_CHECK = figs.checksheet('Check sheet for paint defects, one month', ['Defect', 'Shift A', 'Shift B', 'Shift C', 'Total'], [(c, *SHIFT[c], VALS[i]) for i, c in enumerate(CATS)] + [('Total', *SHIFT_TOT, TOT)],
    'Each cell holds the number of defects of that type found on that shift. The totals agree with the Pareto chart. Shift C has 39 of the 100 defects, 20 of them scratches.')

DL = lambda slug: '/six-sigma-sensei/yellow-belt/downloads/basic-quality-tools/' + slug
DOWNLOADS = ('<div class="ss-callout"><h3>Downloads for this lesson</h3><p>Same data, same numbers as on this page.</p><ul>'
    '<li><a href="%s" download>Excel workbook</a>: training steps, data, the exercise with working formulas, charts, and the solution on its own tab. Values are saved in the cells, so it opens in Protected View.</li>'
    '<li><a href="%s" download>Minitab test pack (zip)</a>: data files that Minitab opens directly, step-by-step menu instructions, and a short command file. Written without running Minitab, so the menu paths and commands are to be confirmed there.</li>'
    '<li><a href="%s" download>Data as CSV</a> for any other tool.</li></ul></div>') % (DL('basic-quality-tools-workbook.xlsx'), DL('basic-quality-tools-minitab-pack.zip'), DL('paint-line-data.csv'))

# ------------------------------------------------------------------ lesson text
LEARN = (
 h('Why this lesson matters, and where it goes wrong')
 + p('Most improvement work begins with a pile of numbers and an argument. The seven basic quality tools turn the pile into a picture that settles the argument, or at least moves it onto facts. They are called basic because a team can draw every one of them with a pen, a clipboard and a calculator, and because they answer the questions you ask first: what happens, how often, where, when, and how much.')
 + p('They go wrong in three predictable ways. People draw a chart before they know the question, so the picture answers nothing. They draw it from data nobody checked, so it answers the wrong question with confidence. And they stop at the picture, when the picture only tells them where to look next. Keep one rule for the whole lesson: <b>name the question before you choose the tool.</b>')
 + tbl('Question first, then tool', ['The question you are asking', 'Tool', 'What you get'], [
     ('What are the steps, and where does it branch or loop?', 'Flowchart', 'A map of the process as it is run'),
     ('What is happening, and how often?', 'Check sheet', 'A tally form that doubles as the data'),
     ('Which few problems matter most?', 'Pareto chart', 'Bars ranked largest to smallest, with a running total'),
     ('What could be causing it?', 'Cause-and-effect diagram', 'A fishbone of possible causes, to be tested'),
     ('How are the values spread, and do they fit the limits?', 'Histogram', 'The shape, centre and spread of a set of measurements'),
     ('Do two measures move together?', 'Scatter diagram', 'Direction and strength of a relationship'),
     ('Is it changing over time?', 'Run chart (and its big brother, the control chart)', 'Values in time order against a median')])
 + p('All the examples use one fictional paint line at Prairie Works, so you can see how the tools hand work to each other: the flowchart shows where defects can be created, the check sheet collects them, the Pareto ranks them, the fishbone lists causes of the top one, the histogram and scatter test two of those causes, and the run chart shows whether the fix held. The data is invented and the numbers are computed, so every figure on this page can be reproduced in the downloads.')

 + h('1. Flowchart: draw the process as it is run')
 + F_FLOW
 + p('A flowchart answers \u201cwhat actually happens?\u201d. Its value is in the arguments it starts: the people who run the process rarely agree with the procedure, and nobody has drawn the rework loop.')
 + ol('Name where the process starts and where it ends. Keep it to one process, not the whole plant.', 'Walk the process with the people who do the work and list the steps in order, one action each, starting with a verb.', 'Mark each decision as a diamond with at least two exits, labelled. Every exit must go somewhere.', 'Draw rework and waiting as steps, not as footnotes. The loop back to the sprayer is where the cost hides.', 'Walk it again, this time as the work really happens, and correct the chart. Show it to the operators and ask what is missing.')
 + p('<b>Common mistakes.</b> Drawing the procedure instead of the practice; mixing levels (one box says \u201cproduce\u201d, the next says \u201ctighten bolt\u201d); leaving out the inspection, the queue and the rework; and drawing it alone at a desk.')

 + h('2. Check sheet: design the data collection before the data arrives')
 + F_CHECK
 + p('A check sheet is a form where events are tallied as they happen. A good one is designed so that the person at the machine can fill it in without thinking, and so that the totals are what the Pareto needs. The one above counts each defect type by shift, so it answers two questions at once: which defects, and when.')
 + ul('<b>Decide the question first.</b> The columns come from the question. Here it is \u201cwhich defects, on which shift?\u201d.', '<b>Define each category in words.</b> If two inspectors disagree on what a scratch is, the sheet records their disagreement and not the defects.', '<b>Include the period and the sample.</b> A count of 100 defects means little without \u201cin one month, from 500 parts\u201d.', '<b>Keep it to one sheet.</b> If it takes a minute to fill in, it will be filled in at the end of the shift from memory.', '<b>Record other, but watch it.</b> If \u201cother\u201d grows past about 10 percent, one of your categories is missing.')

 + h('3. Pareto chart: find the few that matter')
 + F_PARETO
 + p('A Pareto chart ranks categories from largest to smallest and adds a running total. The reason is the pattern seen in most defect data: a few categories produce most of the problem. The roughly 80/20 pattern is a tendency, not a law. In the data above, scratches alone are 46 percent, and three types reach 88 percent.')
 + ol('Choose the categories and the measure (count, cost or time) from the question. Count is easy to collect; cost is usually what matters.', 'Add up each category. Sort from largest to smallest and put \u201cOther\u201d last, however large it is.', 'Compute each category as a share of the total, then the running total: 46, 74, 88, 95, 100.', 'Draw bars for the categories and a line for the running total. Mark 80 percent.', 'Read it: which categories carry most of the total, and what would be gained by removing the top one?')
 + p('<b>Reading it carefully.</b> The top bar is where to <i>look</i> first, not automatically where to <i>act</i> first. Compare counts with cost: a rare defect that scraps the part can matter more than a common one that wipes off. Break a big bar down by another variable, such as shift, and draw a second Pareto, because that is where the cause often shows. And draw the chart again after the fix: the bars should shrink and the order may change.')
 + p('<b>Common mistakes.</b> Too many categories (more than about eight, merge the small ones); categories that overlap, so the same defect is counted twice; mixing a period of one month with a period of one week; and no \u201cOther\u201d, which hides the fact that half the defects were never classified.')

 + h('4. Cause-and-effect diagram: list the possible causes, then go and test them')
 + F_FISH
 + p('The fishbone (also called the Ishikawa diagram) puts the effect at the head and groups possible causes along bones. Typical groups are Machine, Method, People, Material, Measurement and Environment. It is a way to get a team to widen its thinking before it narrows, and to make the group of causes visible.')
 + ol('Write the effect as a specific problem, with a measure: \u201cscratches on painted parts, 46 per 100 parts\u201d, not \u201cquality problems\u201d.', 'Choose the bones (the six above are a start, not a rule).', 'Brainstorm causes on sticky notes, one per note, and place each on a bone. For each cause ask \u201cwhy does that happen?\u201d and add the answer as a smaller branch.', 'Mark the causes the team suspects most. Do not argue about them: assign each a test.', 'Test the marked causes with data: the Pareto by shift, a histogram, a scatter, a quick trial. Cross out the ones the data clears.')
 + p('<b>The trap.</b> A fishbone is a list of guesses. A team that stops at the diagram has produced a poster. The tools that follow are how you turn guesses into findings.')

 + h('5. Histogram: see the shape, the centre and the spread')
 + F_HIST
 + p('A histogram groups measurements into ranges and shows how many fall in each. It answers three things at once: where the centre is, how wide the spread is, and what shape the values take. With the specification limits drawn on, it also answers whether the process fits inside them.')
 + ol('Collect at least 30 readings, preferably 50 or more, from one process over a representative period.', 'Find the smallest and largest. Choose a bin width so you get about 6 to 12 bins (a handy start is the square root of the number of readings: for 60 it is about 8).', 'Make bins with no gaps and no overlaps, and decide which end is included. Here a reading of 50.0 belongs to 50 to 52.', 'Count the readings in each bin and draw bars with no gaps between them.', 'Mark the specification limits and the mean. Read the picture.')
 + tbl('What the shape tells you', ['Shape', 'Often means', 'Look for'], [('One hump, roughly symmetric', 'One stable source of variation', 'Where the hump sits against the limits'), ('Two humps', 'Two processes mixed together (two shifts, machines or suppliers)', 'Split the data by that variable'), ('Cliff on one side', 'Sorting or screening has removed part of the data', 'Ask what happens before the measurement'), ('Long tail to one side', 'A natural lower or upper limit, or occasional large events', 'Whether the tail is outside the specification'), ('Edge-peaked or flat', 'Mixed conditions or poor measurement', 'Gauge resolution and rounding')])
 + p('In the data above the mean is %.1f micrometres with a standard deviation of %.1f. The limits are 40 and 60, so the middle of the window is 50. The centre sits about %.0f above it, and %d of the 60 readings are above the upper limit while none is below the lower one. Moving the centre down by about 2 would balance the two sides, and narrowing the spread is the lasting fix. A histogram shows all of this, and a table of averages would not.' % (T_MEAN, T_SD, T_MEAN - 50, T_OUT_HI))

 + h('6. Scatter diagram: do two things move together?')
 + F_SCAT
 + p('A scatter diagram plots one measure against another, one point per observation, to see whether they are related. Put the thing you suspect is the cause on the horizontal axis, and the result you care about on the vertical axis. Then read three things: the direction (up or down), the strength (a tight band or a cloud) and the odd points that do not fit.')
 + ul('<b>Correlation coefficient r</b> runs from \u22121 to +1. Near +1 or \u22121 the points sit close to a straight line; near 0 there is no straight-line pattern. Here r = %.3f and the fitted line rises %.2f gloss units per degree.' % (R, SLOPE), '<b>Correlation is not cause.</b> Something else may move both measures, or the relationship may run the other way. Only a trial in which you change the factor on purpose, and nothing else, can show cause.', '<b>Stay inside the range.</b> The line describes temperatures from 170 to 200 degrees. Do not use it at 230.', '<b>Look at the outliers</b> before you compute anything. One bad reading can create or hide a relationship.')

 + h('7. Run chart: is it changing over time?')
 + F_RUN
 + p('A run chart plots values in time order, with a median line. It is the simplest way to see a shift or a trend, and it is the first chart to draw when someone says \u201cit has been getting worse\u201d. Plot at least 15 to 20 points; with fewer the picture is mostly noise.')
 + ul('<b>Median line.</b> Half the points lie above it and half below, which is why it is used rather than the mean when there are a few extreme points.', '<b>A shift.</b> Seven or eight points in a row on the same side of the median is unlikely to be chance. In the chart above the last ten days are all above it.', '<b>A trend.</b> Six or seven points in a row going up, or all going down.', '<b>Too many or too few crossings</b> of the median can also point to patterns such as alternating shifts.', '<b>What it cannot do.</b> A run chart does not give statistical control limits. When you need to decide whether one point is unusual, use a control chart, which you meet later in the course.')
 + p('Ask what changed at the point where the pattern started. Day 11 in this data is the day a new batch of coating arrived. That is a lead, to be checked against the log, not a conclusion.')

 + h('Choosing between them: three working questions')
 + ol('<b>What is the question?</b> (what happens, which few, what causes, how spread, do they move together, is it changing).', '<b>What is the data?</b> Counts of categories need a check sheet and a Pareto. Measurements need a histogram. Pairs of measures need a scatter. Values in time order need a run chart.', '<b>What will the picture change?</b> If no decision depends on it, do not draw it.')
 + p('The tools are used together and in sequence. A common order is flowchart, check sheet, Pareto, fishbone, then histogram or scatter to test the top suspects, and a run chart to confirm the fix held.')
 + h('In practice: how this connects to Praise\u2019s method')
 + p('This part is Praise Koobee\u2019s own method, added to the Yellow Belt course. It is not part of any ASQ body of knowledge.')
 + ul('<b>After the Pareto, rank the downtime.</b> A Pareto of stoppage hours shows where time goes. The <a href="/frameworks/dift-index/">DIFT Index</a> scores each stoppage reason on duration, impact, frequency and trend, so the first response goes to the loss that matters most and not only to the one with the most hours. Draw the Pareto first, then ask which of its bars deserves engineering time.',
      '<b>Take the picture to the gate.</b> A Pareto, a histogram against the limits and a run chart make the problem statement of a <a href="/frameworks/profit/">PROFIT</a> business case: what is wrong, where, how big, and what it costs to leave alone.',
      '<b>Keep downtime and reject rate in the same units.</b> The time view of the same losses (availability, performance and quality) is in the Lean Sensei course on <a href="/lean-sensei/oee-ooe-and-teep/">OEE, OOE and TEEP</a>.')
)

EXAMPLE = (
 p('A hospital emergency department has 100 complaints in a quarter, collected on a check sheet that records the category and the shift. The counts are: waiting time 52, staff manner 21, cleanliness 12, billing 9, parking 6.')
 + figs.pareto('Pareto chart of emergency department complaints', [n for n, _ in ED], [v for _, v in ED], 'Waiting time is 52 of 100 complaints. Staff manner brings the running total to 73, cleanliness to 85, billing to 94 and parking to 100. The dashed 80 percent line is crossed at the third bar.')
 + h('Working it step by step')
 + ol('<b>Question.</b> Which few complaint types should the ED work on first?', '<b>Data check.</b> One quarter, one check sheet, categories defined in words. Good enough to start.', '<b>Rank.</b> The counts are already in order: 52, 21, 12, 9, 6.', '<b>Running total.</b> 52, 73, 85, 94, 100 percent.', '<b>Read it.</b> Waiting time is half of all complaints. Waiting time and staff manner together are 73 percent. Three categories reach 85 percent.', '<b>Next question, next tool.</b> Break waiting time down by shift on a second check sheet or Pareto, and draw a flowchart of the patient journey to find where people wait. A fishbone for waiting follows.')
 + h('The realistic mistake') + p('The hospital launches a parking project, because the loudest complaint came from a board member. Parking is 6 percent of the complaints.')
 + h('The correction') + p('The picture shows where the weight of the problem is. A quick win on parking is fine if it is cheap, but it should not take the effort that waiting time needs. If waiting complaints are much cheaper than, say, billing errors that lose payments, weight the chart by cost and say that you did.')
)

GUIDED = (
 p('Work through these four tasks in order, using the paint defect data in Step 1. Open a hint only after you have tried. The answers feed the number boxes in the next step.')
 + '<ol class="ss-guided">'
 + '<li><b>Rank and total.</b> Sort the five defect types from largest to smallest. What is the total?<details><summary>Hint 1</summary><p>The table in Step 1 is already in order, but check it. Largest first, and \u201cOther\u201d last.</p></details><details><summary>Hint 2</summary><p>Add the five counts. They should come to 100, the number of units inspected.</p></details></li>'
 + '<li><b>Running percentage.</b> For each type, add its count to the ones above and divide by the total.<details><summary>Hint 1</summary><p>Running total after the first two is 46 + 28.</p></details><details><summary>Hint 2</summary><p>74 divided by 100 is 74 percent. Do the same for the third: add 14.</p></details></li>'
 + '<li><b>How many types reach 80 percent?</b> Find the first running total at or above 80.<details><summary>Hint</summary><p>Two types give 74 percent, which is short of 80. Check three.</p></details></li>'
 + '<li><b>Break it down.</b> Use the check sheet. Which shift has the largest share of all defects, and what is that share?<details><summary>Hint</summary><p>Add each shift column, then divide by 100. Shift C has the most.</p></details></li></ol>'
)

INDEP = (
 p('<b>Problem (hospital, not paint).</b> The emergency department complaint counts from the worked example were: waiting time %d, staff manner %d, cleanliness %d, billing %d, parking %d. Your manager says the department has resources for one improvement project this quarter.' % tuple(v for _, v in ED))
 + p('Decide what to do, in four steps: (1) the share of all complaints from the top two types, (2) the number of types needed to reach 80 percent, (3) one more check you would make before starting, (4) the next tool you would use on the top type.')
 + '<details><summary>Show a full solution</summary>'
 + p('(1) Top two = 52 + 21 = 73 of 100, so %.1f percent. (2) Running totals are 52, 73, 85, so three types reach 80 percent (85 percent). (3) Check how complaints were classified (who decided that something was \u201cwaiting\u201d), whether the quarter was normal, and whether the cost or harm per complaint differs by type: a billing error that loses a payment may cost more than a long wait. (4) Waiting time is half the complaints, so break it down by shift and hour on a check sheet, and flowchart the patient journey to find where people queue. Choose the project once the breakdown shows where the wait builds.' % ED_TOP2)
 + '<p>Notice what the solution did not say: it did not conclude that the department is slow. It found where the weight is and named the next question.</p></details>'
)

INTERACTIVE = (
 p('Change the counts and watch the chart. Make \u201cOther\u201d bigger than \u201cBurrs\u201d, then try making all five counts equal. Read the line at 80 percent each time.')
 + '<div class="ss-widget" data-widget="pareto" data-cats="%s" data-vals="%s" aria-live="polite"></div>' % (E('|'.join(CATS)), ','.join(str(v) for v in VALS))
 + p('<b>What to notice.</b> With equal counts the bars are flat and the Pareto gives no priority, which is itself a finding: the problem has no vital few, and a different tool or a different breakdown is needed. When one bar dominates, the line shoots up and the choice is easy.')
)

LESSON = dict(
    key=('I', 'E'), slug='the-seven-basic-quality-tools', title='The basic quality tools', level='Apply', minutes=75,
    summary='Pick the right tool for the question, then build and read a flowchart, check sheet, Pareto, fishbone, histogram, scatter and run chart.',
    hook='Which chart answers which question?',
    scenario='A paint line produces many defects and everyone has a theory about the cause. You have a month of data, a clipboard and one afternoon. Over this lesson you will use seven tools on the same case and see how each hands work to the next.',
    predict=('what should you chart first?', [('a', 'Every defect type, ranked by count.'), ('b', 'A fishbone diagram of all possible causes.'), ('c', 'A scatter plot of paint temperature against time of day.')], 'Keep your answer. Ranking the problems tells you where to look. The fishbone and scatter are for the next questions, once you know which defect to ask about.'),
    objective='Choose the right basic tool for a question, build a Pareto table and read it, read a histogram against specification limits, read a scatter diagram and a run chart, and say what each tool cannot tell you. Level: Apply.',
    learn=LEARN, downloads=DOWNLOADS, example_title='A second setting: hospital complaints', example=EXAMPLE,
    interactive=INTERACTIVE, guided=GUIDED, independent=INDEP,
    data=tbl('Paint defects in one month, 100 units inspected (%s)' % SIM, ['Defect', 'Shift A', 'Shift B', 'Shift C', 'Total'], [(c, *SHIFT[c], VALS[i]) for i, c in enumerate(CATS)])
        + p('Coating thickness: %d readings in micrometres, limits %d to %d. Mean %.1f, standard deviation %.1f.' % (len(THICK), LSL, USL, T_MEAN, T_SD))
        + tbl('Coating thickness readings (%s)' % SIM, ['Reading'] + [str(i + 1) for i in range(len(THICK))][:0] + ['Values'], [('1 to 60', ', '.join('%g' % x for x in THICK))])
        + tbl('Oven temperature and gloss (%s)' % SIM, ['Temperature, \u00b0C'] + TEMP, [('Gloss units', *GLOSS)])
        + tbl('Daily defect rate, percent (%s)' % SIM, ['Day'] + list(range(1, 21)), [('Rate', *RATE)]),
    nums_intro='<p>One decimal unless shown. The tables above are the same data as the Excel and Minitab files.</p>',
    nums=[num('n_two', 'Share of all defects from the top two types', 74.0, 0.06, 'Add the two largest counts, divide by 100.', '%'),
          num('n_cats', 'Number of types needed to reach at least 80% of the defects', 3, 0, 'Use the running totals 46, 74, 88.'),
          num('n_shift', 'Share of all defects found on the worst shift', max(SHIFT_TOT) * 1.0, 0.06, 'Add the shift columns and divide by 100.', '%'),
          num('n_mean', 'Mean coating thickness', round(T_MEAN, 1), 0.06, 'Add the 60 readings and divide by 60, or use the table.', 'micrometres'),
          num('n_hi', 'Readings above the upper limit of 60', T_OUT_HI, 0, 'Count readings greater than 60.'),
          num('n_slope', 'Slope of gloss against temperature', round(SLOPE, 2), 0.006, 'Gloss units per degree: Sxy divided by Sxx.'),
          num('n_r', 'Correlation coefficient r', round(R, 3), 0.0006, ''),
          num('n_med', 'Median daily defect rate', MED, 0.006, 'The middle of 20 values is the mean of the 10th and 11th when sorted.', '%')],
    checked='Pareto %s cumulative %s; worst shift %d%%; thickness mean %.3f sd %.3f above USL %d below LSL %d; slope %.4f intercept %.3f r %.4f; median %.2f longest run %d; ED top two %.1f%% needs %d types.' % (VALS, CUM, max(SHIFT_TOT), T_MEAN, T_SD, T_OUT_HI, T_OUT_LO, SLOPE, ICPT, R, MED, LRUN, ED_TOP2, ED_NEED),
    decide=('tool', 'You want to know whether paint thickness and run-off defects move together. Which tool?', [('a', 'A. Pareto chart.'), ('b', 'B. Scatter diagram.'), ('c', 'C. Flowchart.')], 'b',
            {'a': 'Pareto ranks categories by count. It does not show a relationship between two measures.', 'b': 'Right: a scatter diagram plots one measure against another.', 'c': 'A flowchart shows steps, not relationships.'}),
    write=('Four or five sentences for the line supervisor. Say where the improvement effort should go first, what you checked about the data, and which tool you would use next.',
           p('\u201cScratches are 46 of the 100 defects, and scratches plus dents are 74, so I would start with scratches. Shift C has 39 of the defects, 20 of them scratches, so I would first compare what is different on that shift. Before I start I would check that all three shifts classified scratches the same way and whether a scratch costs more or less to fix than a dent. The next tool is a fishbone for scratches, followed by a check sheet by position on the part. The coating thickness histogram shows %d of 60 readings above the upper limit, so thickness should be on the list of causes to test, and the run chart shows a step up from day 11 that I would match to the batch log.\u201d' % T_OUT_HI),
           rub3(('r1', 'Uses the ranking and shares', ('Ignores the chart', 'Names the largest category', 'Uses the running total to justify the focus')), ('r2', 'Checks the data before acting', ('None', 'Mentions it', 'Names a specific check (definition, inspectors, period)')), ('r3', 'Names the next tool and why', ('No', 'Names one', 'Links the next tool to the next question')))),
    check=[Q for Q in (
        ('A Pareto chart shows:', [('a', 'Categories ranked by size with a running total.'), ('b', 'Values over time.'), ('c', 'Process steps.')], 'a', {'a': 'Right.', 'b': 'That is a run chart.', 'c': 'That is a flowchart.'}),
        ('Which tool is a tally form filled in as events occur?', [('a', 'Check sheet.'), ('b', 'Histogram.'), ('c', 'Scatter diagram.')], 'a', {'a': 'Right.', 'b': 'A histogram plots the spread of values.', 'c': 'It plots two measures.'}),
        ('A run chart shows ten points in a row above the median. What does that suggest?', [('a', 'A shift in the process.'), ('b', 'Normal random variation.'), ('c', 'A bad gauge.')], 'a', {'a': 'A run that long on one side is unlikely by chance.', 'b': 'Ten in a row is not what chance usually produces.', 'c': 'Possible, but the chart does not show that.'}),
        ('A histogram of fill weights has two humps. The best next step is to:', [('a', 'Split the data by machine, shift or supplier.'), ('b', 'Compute the mean and stop.'), ('c', 'Delete the lower hump.')], 'a', {'a': 'Two humps often mean two processes mixed together.', 'b': 'The mean describes neither hump.', 'c': 'Never delete data to make a chart look better.'}),
        ('A scatter diagram of temperature and gloss shows r = 0.97. Which statement is safe?', [('a', 'Temperature and gloss move together strongly in this data.'), ('b', 'Raising temperature causes more gloss at any temperature.'), ('c', 'Gloss causes temperature.')], 'a', {'a': 'Right: it is a description of the data.', 'b': 'Cause needs a controlled trial, and the line only covers the range observed.', 'c': 'Nothing in the picture supports a direction of cause.'}))],
    assign='Take one month of defect or complaint records in your area. Design a check sheet, count them by type and one other variable, rank them, and say what the top two are and what you would check before acting.',
    review='What would change in your ranking if you weighted the bars by cost?',
    terms=[('Pareto chart', 'Bars ranked largest to smallest with a running total.'), ('Check sheet', 'A form used to tally events as they happen.'), ('Histogram', 'A chart of how often values fall in each range.'), ('Cause-and-effect diagram', 'A fishbone of possible causes grouped by category.'), ('Scatter diagram', 'A plot of one measure against another.'), ('Run chart', 'Values in time order with a median line.'), ('Flowchart', 'A diagram of the steps in a process.')])
