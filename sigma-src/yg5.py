"""Green Belt course, batch 5: Domain I (overview of Six Sigma and the organization) plus one team-tools lesson for II.F. Original wording, invented data (Prairie Works)."""
import math
from scipy import stats
from yc_base import *

LESSONS = []
def add(**k): LESSONS.append(k)

# ================================================================ I.A cost of quality, DPMO and goals
COQ = [('Prevention', 'Training, process planning, preventive maintenance', 90_000), ('Appraisal', 'Inspection, testing, audits', 210_000), ('Internal failure', 'Scrap, rework, re-inspection', 480_000), ('External failure', 'Returns, warranty, complaints, re-shipments', 320_000)]
_tc = sum(c for *_, c in COQ); _cpoq = COQ[2][2] + COQ[3][2]; _sales = 18_000_000
_pct_s = 100 * _tc / _sales; _pf = 100 * _cpoq / _tc
_units, _opp, _def = 50_000, 5, 1_250
_dpmo = _def / (_units * _opp) * 1e6
from scipy.stats import norm
_sigma = norm.ppf(1 - _dpmo / 1e6) + 1.5
_target = 40_000   # projected annual saving from halving internal failure on one family
_save = COQ[2][2] * 0.5 * 0.3   # project covers 30% of internal failure and halves it
assert (_tc, _cpoq) == (1_100_000, 800_000) and round(_pct_s, 2) == 6.11 and round(_pf, 1) == 72.7 and round(_dpmo) == 5000 and round(_sigma, 2) == 4.08, (_tc, _pct_s, _pf, _dpmo, _sigma)
add(key=('I', 'A'), slug='six-sigma-and-organizational-goals', title='Six Sigma and the organization: cost of quality and goals', level='Understand', minutes=45,
    summary='Read a cost-of-quality table, state a defect rate as DPMO and sigma level, and link a project to a goal.',
    hook='Where does the money go, and which goal does the project serve?',
    scenario='Prairie Works spends $1.1 million a year on quality-related activity. The plant manager asks what share of it is failure, how bad the defect rate is in sigma terms, and which goal a proposed project would move.',
    objective='Classify quality costs, calculate cost of poor quality as a share of sales, convert defects into DPMO and a sigma level, outline DMAIC, and write a SMART project goal tied to an organizational goal. Level: Understand.',
    learn=h('Why the tool matters, and when it fails') + p('Six Sigma is a way of running improvement projects with data. It earns its place when each project is tied to something the organization wants and measures. It fails when projects are chosen because the tools are fashionable, when savings are claimed that finance does not recognize, and when \u201csigma level\u201d is quoted without saying how it was calculated.')
        + tbl('The four quality-cost categories', ['Category', 'What it covers', 'Behaviour'], [('Prevention', 'Work done to stop defects: training, planning, maintenance', 'Cost of conformance'), ('Appraisal', 'Finding defects: inspection, testing, audits', 'Cost of conformance'), ('Internal failure', 'Defects found before the customer: scrap, rework', 'Cost of poor quality'), ('External failure', 'Defects found by the customer: returns, warranty, complaints', 'Cost of poor quality')])
        + p('The cost of poor quality is the internal plus external failure cost. The aim is to move spending toward prevention so that total quality cost falls over time. It often rises at first, because prevention and appraisal go up before failure comes down.')
        + h('Sigma level and DPMO') + p('<b>Defects per million opportunities</b> = defects / (units \u00d7 opportunities per unit) \u00d7 1,000,000. The sigma level is found from the normal curve; by common convention a 1.5-sigma shift is added to account for long-term drift. 3.4 DPMO is called six sigma by that convention. State the convention you use.')
        + h('DMAIC and goals') + p('DMAIC (define, measure, analyze, improve, control) is the usual project roadmap. A project goal should be <b>SMART</b>: specific, measurable, achievable, relevant, time-bound, and tied to an organizational goal (cost, quality, delivery, safety or people). Process inputs, outputs and feedback connect the project to the whole organization: a change in one process changes what the next one receives.'),
    example_title='A second setting: a bank',
    example=p('A bank spends $2.0 million on failure (corrections, complaints) and $0.3 million on prevention. Its customer-complaint goal is a 30% reduction in two years. A project on mortgage document errors is relevant because document errors are the largest complaint category.')
        + h('The realistic mistake') + p('A project is launched on branch decor because a manager likes it.')
        + h('The correction') + p('Choose projects that move a named goal, and write the goal in SMART form.'),
    data=tbl('Annual quality costs (%s)' % SIM, ['Category', 'Examples', 'Cost, $'], COQ) + p('Annual sales: $18,000,000. A sample line made 50,000 units with five inspection opportunities each, and 1,250 defects were found.'),
    nums_intro='<p>Dollars as whole numbers, percentages to one decimal, sigma level to two decimals.</p>',
    nums=[num('n_tc', 'Total cost of quality, $', _tc, 0, 'Add the four categories.'), num('n_cp', 'Cost of poor quality (internal plus external failure), $', _cpoq, 0, ''), num('n_ps', 'Total cost of quality as % of sales', round(_pct_s, 1), 0.06, '', '%'), num('n_pf', 'Failure share of total quality cost, %', round(_pf, 1), 0.06, 'Cost of poor quality over the total.', '%'), num('n_dp', 'DPMO', round(_dpmo), 0.5, '1,250 over (50,000 \u00d7 5), times a million.'), num('n_sg', 'Sigma level (with the 1.5 shift)', round(_sigma, 2), 0.02, 'The normal z for the yield, plus 1.5.')],
    checked='total $%s; failure $%s (%.1f%% of the total); %.1f%% of sales; DPMO %.0f; sigma %.2f.' % (format(_tc, ','), format(_cpoq, ','), _pf, _pct_s, _dpmo, _sigma),
    decide=('dd', 'Failure is 73% of total quality cost, and prevention is 8%. What does that suggest?', [('a', 'A. Cut appraisal immediately.'), ('b', 'B. Spend more on prevention aimed at the biggest failure causes, and expect total cost to rise before it falls.'), ('c', 'C. Quality is fine.')], 'b',
            {'a': 'Cutting appraisal without fixing causes lets more defects through.', 'b': 'Right.', 'c': 'A failure-heavy mix says otherwise.'}),
    write=('Three or four sentences. Write a SMART goal for a project to cut internal failure cost, and say which organizational goal it supports.',
           p('\u201cReduce internal failure cost (scrap and rework) on the carton line from $480,000 to $400,000 a year by the end of the fourth quarter, confirmed by finance. This supports the plant\u2019s cost goal and its quality goal for customer-ready first-pass yield.\u201d'),
           rub3(('r1', 'Specific and measurable', ('No', 'Partly', 'Yes with units')), ('r2', 'Time-bound with an owner of the numbers', ('No', 'One', 'Both')), ('r3', 'Linked to an organizational goal', ('No', 'Vague', 'Named')))),
    form=dict(kind='rows', caption='Your project goal.', rows=[('goal', 'Organizational goal it supports', ''), ('smart', 'SMART project goal', 'Specific, measurable, achievable, relevant, time-bound.'), ('baseline', 'Baseline and source', ''), ('coq', 'Which quality-cost category it moves', ''), ('who', 'Who confirms the savings', '')]),
    check=[('Scrap is which kind of cost?', [('a', 'Internal failure'), ('b', 'External failure'), ('c', 'Prevention')], 'a', {'a': 'Right.', 'b': 'The customer has not seen it.', 'c': 'No.'}),
           ('Cost of poor quality is:', [('a', 'Internal plus external failure cost.'), ('b', 'All quality spending.'), ('c', 'Prevention only.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('DPMO counts:', [('a', 'Defects per million opportunities.'), ('b', 'Defective units per million.'), ('c', 'Days per month.')], 'a', {'a': 'Right.', 'b': 'That is parts per million defective.', 'c': 'No.'}),
           ('DMAIC stands for:', [('a', 'Define, measure, analyze, improve, control.'), ('b', 'Design, make, assess, install, check.'), ('c', 'Decide, manage, act, inspect, close.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Why tie a project to an organizational goal?', [('a', 'So it gets support and its result matters to the business.'), ('b', 'So it takes longer.'), ('c', 'It is optional.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='List your area\u2019s quality costs in the four categories, estimating where you must. Mark the largest.',
    review='Which category did you find hardest to estimate, and why?',
    terms=[('Cost of poor quality', 'Internal plus external failure cost.'), ('DPMO', 'Defects per million opportunities.'), ('SMART goal', 'Specific, measurable, achievable, relevant, time-bound.'), ('DMAIC', 'Define, measure, analyze, improve, control.')])

# ================================================================ I.B lean
_avail, _dem = 450, 90
_takt = _avail / _dem
_va, _lt = 24, 4 * 60 + 30
_pce = 100 * _va / _lt
_wip, _thr = 120, 40
_ll = _wip / _thr
assert (_takt, round(_pce, 1), _ll) == (5.0, 8.9, 3.0)
add(key=('I', 'B'), slug='lean-principles-and-flow', title='Lean principles: value, waste, flow and takt', level='Apply', minutes=45,
    summary='Separate value from waste, calculate takt time and process cycle efficiency, and use Little\u2019s law.',
    hook='Twenty-four minutes of work in a four-and-a-half-hour wait',
    scenario='An order takes 270 minutes from release to ship. The team times the actual hands-on work at 24 minutes. Demand is 90 orders in a 450-minute shift, and 120 orders are in process at any time.',
    objective='Identify value-added activity and the eight wastes, calculate takt time and process cycle efficiency, apply Little\u2019s law to lead time, and describe the pull, flow and perfection principles. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('Lean looks at the whole flow from the customer\u2019s side. It fails when it is reduced to tools without respect for the people doing the work, when a waste is removed in one step and appears in the next, and when time measures are quoted without a clear start and end.')
        + ul('<b>Value:</b> defined by the customer. A step is value-added if the customer would pay for it, it changes the product or service, and it is done right the first time.', '<b>Value stream:</b> every step, value-added or not, from request to delivery.', '<b>Flow, pull and perfection:</b> make work move without stopping, produce on the signal of downstream need, and keep removing waste.')
        + tbl('The eight wastes', ['Waste', 'Example'], [('Defects', 'Rework, scrap'), ('Overproduction', 'Making more or earlier than needed'), ('Waiting', 'Orders sitting in a queue'), ('Non-utilized talent', 'Skills not used'), ('Transportation', 'Moving material between steps'), ('Inventory', 'Stock beyond what is needed'), ('Motion', 'Walking and reaching'), ('Extra processing', 'More work than the customer wants')])
        + h('Three calculations') + p('<b>Takt time</b> = available time / customer demand: the pace of the customer. <b>Process cycle efficiency</b> = value-added time / total lead time. <b>Little\u2019s law</b>: lead time = work in process / throughput.')
        + p('Other tools in the Lean toolkit include theory of constraints, one-piece flow, spaghetti diagrams to show movement, go-and-see (gemba) visits, and just-in-time. The Toyota Production System also stresses respect for people and stopping to fix problems at the source (jidoka).'),
    example_title='A second setting: a claims office',
    example=p('A claim takes 12 working days from receipt to payment, but the examiner spends 55 minutes on it. A working day is 450 minutes, so 12 days is 5,400 minutes and the process cycle efficiency is 55 / 5,400 = 1.0%. Almost all of the time is waiting.')
        + h('The realistic mistake') + p('The office tries to speed up the examiner.')
        + h('The correction') + p('The examiner has 1% of the time. The wait between steps is 99%. Look at queues and handoffs.'),
    data=p('Available time per shift %d minutes. Demand %d orders. Value-added time per order %d minutes. Lead time per order %d minutes. Orders in process %d. Throughput %d orders per hour.' % (_avail, _dem, _va, _lt, _wip, _thr)),
    nums_intro='<p>One decimal.</p>',
    nums=[num('n_tk', 'Takt time, minutes per order', _takt, 0, 'Available time divided by demand.', 'min'), num('n_pce', 'Process cycle efficiency, %', round(_pce, 1), 0.06, '24 over 270.', '%'), num('n_ll', 'Lead time from Little\u2019s law, hours', _ll, 0, 'Orders in process divided by throughput per hour.', 'h'), num('n_nv', 'Non-value-added minutes in lead time', _lt - _va, 0, ''), num('n_w', 'Waiting share of lead time if all non-value time is waiting, %', round(100 * (_lt - _va) / _lt, 1), 0.06, '', '%')],
    checked='takt %.1f min; PCE %.1f%%; Little\u2019s-law lead time %.1f h (agrees with 270 min); non-value time %d min.' % (_takt, _pce, _ll, _lt - _va),
    decide=('dd', 'PCE is 8.9%. Where is the biggest opportunity?', [('a', 'A. Make the hands-on work faster.'), ('b', 'B. Reduce the waiting and handoffs between steps, which make up 91% of lead time.'), ('c', 'C. Add inspectors.')], 'b',
            {'a': 'Only 9% of the time is hands-on.', 'b': 'Right.', 'c': 'Inspection is non-value-added.'}),
    write=('Three or four sentences. Explain to the plant manager what the numbers say about the order flow and where you would look first.',
           p('\u201cAn order spends 270 minutes in the building but only 24 of them are work, so 9% of the time adds value. The customer needs one order every 5 minutes, and 120 orders are waiting in the system. I would start with where those orders queue and why, rather than with how fast people work, and I would walk the flow with the team to see it.\u201d'),
           rub3(('r1', 'Uses the numbers', ('No', 'One', 'Several')), ('r2', 'Looks at flow, not just speed', ('No', 'Partly', 'Yes')), ('r3', 'Proposes going to see it', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Waste walk.', cols=['Step', 'Value-added?', 'Waste type', 'Minutes', 'Idea'], rows=6, req=4),
    check=[('Takt time is:', [('a', 'Available time divided by demand.'), ('b', 'Cycle time.'), ('c', 'Lead time.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Which is not one of the eight wastes?', [('a', 'Efficiency'), ('b', 'Waiting'), ('c', 'Motion')], 'a', {'a': 'Right.', 'b': 'It is a waste.', 'c': 'It is a waste.'}),
           ('Little\u2019s law relates lead time to:', [('a', 'WIP and throughput.'), ('b', 'Takt time.'), ('c', 'Demand variability.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('A value-added step is one the customer:', [('a', 'Would pay for.'), ('b', 'Does not see.'), ('c', 'Complains about.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Pull means:', [('a', 'Work is released by downstream need.'), ('b', 'Work is pushed by the schedule.'), ('c', 'Workers pull carts.')], 'a', {'a': 'Right.', 'b': 'That is push.', 'c': 'No.'})],
    assign='Time one item from request to completion. Mark the minutes of hands-on work and waiting.',
    review='What fraction of the time was waiting, and what surprised you?',
    terms=[('Value-added', 'A step the customer would pay for, done right the first time.'), ('Takt time', 'Available time over demand.'), ('Process cycle efficiency', 'Value-added time over lead time.'), ('Little\u2019s law', 'Lead time equals WIP over throughput.')])

# ================================================================ I.C DFSS
_c = [(1, 1), (10, 8), (100, 70)]
add(key=('I', 'C'), slug='design-for-six-sigma', title='Design for Six Sigma: DMADV, IDOV and designing in quality', level='Understand', minutes=40,
    summary='Choose DMAIC or DMADV, compare concept options with a weighted matrix, and see why design-stage fixes are cheaper.',
    hook='Fix the process, or design a new one?',
    scenario='Prairie Works will launch a new carton design. The team must choose a method and pick one of three design concepts using customer requirements and cost, before any tooling is built.',
    objective='Distinguish DMAIC from DMADV and IDOV, name common design-for tools, score concepts with a weighted matrix, and explain why design changes cost less early. Level: Understand.',
    learn=h('Why the tool matters, and when it fails') + p('Most of the cost and quality of a product are locked in at design. Design for Six Sigma (DFSS) applies data to the design itself. It fails when requirements are guessed, when concepts are scored by the loudest voice, and when the team uses DMAIC on a process that really needs to be designed again.')
        + tbl('Methods compared', ['Method', 'Steps', 'Use when'], [('DMAIC', 'Define, measure, analyze, improve, control', 'An existing process falls short and can be improved'), ('DMADV', 'Define, measure, analyze, design, verify', 'A new product or process, or an existing one so poor it must be redesigned'), ('IDOV', 'Identify, design, optimize, validate', 'Engineering-style product design, often with robust design tools')])
        + ul('<b>Design for X</b> families: cost, manufacturing and assembly, test, maintainability, robustness, usability, reliability.', '<b>QFD:</b> turns customer needs into technical requirements.', '<b>FMEA:</b> looks for failure modes before they happen.', '<b>Pugh or weighted matrices:</b> compare concepts against criteria.', '<b>Tolerance design and robust design:</b> make performance insensitive to variation in parts and conditions.')
        + p('The cost of changing a design rises sharply once tooling is cut and product is in customers\u2019 hands. Doing the thinking early is cheaper than redoing it late.'),
    example_title='A second setting: a new app screen',
    example=p('A team scores three screen layouts on usability (weight 5), build effort (3) and accessibility (4). The layout with the highest weighted sum is chosen, and the team writes down the scores so they can be challenged.')
        + h('The realistic mistake') + p('The design is chosen after a senior manager\u2019s favourite is shown first.')
        + h('The correction') + p('Score all concepts against the same weighted criteria before discussing.'),
    data=tbl('Concept scores, 1 (poor) to 5 (best) (%s)' % SIM, ['Criterion', 'Weight', 'Concept A', 'Concept B', 'Concept C'], [('Meets customer need', 5, 4, 5, 3), ('Cost to build', 3, 3, 2, 5), ('Ease of assembly', 2, 4, 3, 4), ('Robust to variation', 4, 3, 4, 3)]) + p('Illustrative cost to fix the same error, relative units (assumed for teaching): at design 1, at prototype %d, in production %d.' % (_c[1][0], _c[2][0])),
    nums_intro='<p>Weighted totals.</p>',
    nums=[num('n_a', 'Weighted score, concept A', 5 * 4 + 3 * 3 + 2 * 4 + 4 * 3, 0, 'Weight times score, summed.'), num('n_b', 'Weighted score, concept B', 5 * 5 + 3 * 2 + 2 * 3 + 4 * 4, 0, ''), num('n_c', 'Weighted score, concept C', 5 * 3 + 3 * 5 + 2 * 4 + 4 * 3, 0, ''), num('n_r', 'Times more expensive to fix in production than at design', 100, 0, 'From the teaching figures.'), num('n_maxw', 'Total of the weights', 14, 0, 'The highest possible score is five times this.')],
    checked='A %d, B %d, C %d; maximum possible %d. Concept B wins on customer need and robustness, while C is cheapest to build. The fix-cost figures are an assumed teaching illustration.' % (5 * 4 + 3 * 3 + 2 * 4 + 4 * 3, 5 * 5 + 3 * 2 + 2 * 3 + 4 * 4, 5 * 3 + 3 * 5 + 2 * 4 + 4 * 3, 5 * 14),
    decide=('dd', 'You are launching a new product with no existing process. Which method fits?', [('a', 'A. DMAIC.'), ('b', 'B. DMADV or IDOV.'), ('c', 'C. Neither: just build it.')], 'b',
            {'a': 'DMAIC improves something that exists.', 'b': 'Right.', 'c': 'Skipping design analysis is how late changes happen.'}),
    write=('Three or four sentences. Which concept do you recommend, and what check would you run before tooling?',
           p('\u201cConcept B scores highest (53 of 70) because it best meets the customer need and is the most robust to variation, even though it costs more to build. Before cutting tooling I would run an FMEA on its two weakest points and build a small prototype batch to check the dimensions that matter to the customer.\u201d'),
           rub3(('r1', 'Uses the scores', ('No', 'Partly', 'Yes')), ('r2', 'Acknowledges the trade-off', ('No', 'Mentions', 'Explains')), ('r3', 'Names a check before commitment', ('None', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Concept matrix.', cols=['Criterion', 'Weight', 'Concept A', 'Concept B', 'Concept C'], rows=5, req=4),
    check=[('DMADV is used for:', [('a', 'New designs or a full redesign.'), ('b', 'Small tweaks.'), ('c', 'Audits.')], 'a', {'a': 'Right.', 'b': 'DMAIC fits.', 'c': 'No.'}),
           ('QFD is used to:', [('a', 'Translate customer needs into design requirements.'), ('b', 'Schedule production.'), ('c', 'Measure gauges.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Why change a design early?', [('a', 'It costs far less than after tooling or release.'), ('b', 'Customers prefer it.'), ('c', 'It is required.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('The D in IDOV stands for:', [('a', 'Design'), ('b', 'Define'), ('c', 'Deploy')], 'a', {'a': 'Right: identify, design, optimize, validate.', 'b': 'That is in DMAIC.', 'c': 'No.'}),
           ('A weighted matrix is better than discussion alone because:', [('a', 'It makes the criteria and scores visible and open to challenge.'), ('b', 'It is always right.'), ('c', 'It is faster.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'Not necessarily.'})],
    assign='Take a new product, form or service you could design. List the customer needs and weights, and score two concepts.',
    review='Did the matrix change which concept you favoured at the start?',
    terms=[('DMADV', 'Define, measure, analyze, design, verify.'), ('IDOV', 'Identify, design, optimize, validate.'), ('DFSS', 'Design for Six Sigma.'), ('Robust design', 'A design that tolerates variation in parts and conditions.')])

# ================================================================ II.F team tools
_votes = {'Late supplier data': [4, 3, 5, 3, 4], 'Unclear priorities': [2, 4, 2, 5, 3], 'Rework from errors': [5, 5, 4, 4, 5], 'Meeting overload': [1, 2, 3, 1, 2]}
_tot = {k: sum(v) for k, v in _votes.items()}
_top = max(_tot, key=_tot.get)
_mv = {'Late supplier data': 3, 'Unclear priorities': 1, 'Rework from errors': 5, 'Meeting overload': 1}
assert _top == 'Rework from errors' and sum(_mv.values()) == 10 and _tot['Rework from errors'] == 23
add(key=('II', 'F'), slug='decide-together', title='Decide together: brainstorming, nominal group technique and multivoting', level='Apply', minutes=40,
    summary='Generate ideas without bias, rank them with a nominal group, and narrow a long list with multivoting.',
    hook='One loud voice versus the whole team',
    scenario='A project team has 22 ideas about why rework is high. The sponsor will review the top three. The team wants a method that gives quiet members a vote and avoids anchoring on the first idea.',
    objective='Run brainstorming and a nominal group technique, apply multivoting and weighted ranking, and say how each protects against dominant voices. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('Group decisions are only as good as the process that makes them. They fail when senior people speak first, when ideas are criticized as they appear, and when ranking has no clear criterion.')
        + ul('<b>Brainstorming:</b> many ideas, no criticism, build on others, quantity first. Silent writing first reduces anchoring.', '<b>Nominal group technique:</b> each person writes ideas silently, ideas are shared round the table, clarified, then each person ranks them privately and the ranks are added. The lowest total (or highest score, depending on the scale) wins.', '<b>Multivoting:</b> each person gets a limited number of votes (about one third of the items) to spread over a long list. Count, cut the list, and repeat if needed.', '<b>Facilitation:</b> state the purpose, keep time, make sure everyone speaks, record visibly, and summarize decisions and actions.')
        + p('Use the right tool: multivoting narrows a long list quickly, and nominal group technique ranks a short list with fair influence from each person.'),
    example_title='A second setting: a school',
    example=p('A staff team lists 18 problems with morning arrival. Each member gets six votes. Three problems get most votes. The team ranks the three with the nominal group technique, scoring 3 for the most important.')
        + h('The realistic mistake') + p('The principal states a preference before the vote.')
        + h('The correction') + p('Collect votes before discussion, and reveal them together.'),
    data=tbl('Five members score four causes of rework, 5 = most important (%s)' % SIM, ['Cause', 'M1', 'M2', 'M3', 'M4', 'M5'], [(k, *v) for k, v in _votes.items()]) + p('A separate multivote of the same four causes used 10 votes in total.'),
    nums_intro='<p>Totals.</p>',
    nums=[num('n_t1', 'Total score for Rework from errors', _tot['Rework from errors'], 0, 'Add the five scores.'), num('n_t2', 'Total score for Late supplier data', _tot['Late supplier data'], 0, ''), num('n_t3', 'Total score for Unclear priorities', _tot['Unclear priorities'], 0, ''), num('n_t4', 'Total score for Meeting overload', _tot['Meeting overload'], 0, ''), num('n_mv', 'Votes the top cause received in the multivote', 5, 0, 'In the multivote: Late supplier data 3, Unclear priorities 1, Rework from errors 5, Meeting overload 1.')],
    checked='totals: %s. Top cause: %s. Multivote total %d votes.' % (', '.join('%s %d' % (k, v) for k, v in _tot.items()), _top, sum(_mv.values())),
    decide=('dd', 'Two members always agree with the manager. Which technique reduces that influence?', [('a', 'A. Open discussion.'), ('b', 'B. Silent writing and private ranking, as in the nominal group technique.'), ('c', 'C. Raise hands in order.')], 'b',
            {'a': 'Open discussion allows anchoring.', 'b': 'Right.', 'c': 'Public voting invites following.'}),
    write=('Three or four sentences. Describe how you would run the session to choose the top three causes with 22 ideas and eight people.',
           p('\u201cI would first have everyone write ideas silently, then share them round the table without comment and group the duplicates. With the list cut to about 12, each person gets four votes to spread privately and we count them together. The top five then go through a nominal group ranking, and I record the totals on the wall so the choice is visible.\u201d'),
           rub3(('r1', 'Uses silent generation or private voting', ('No', 'One', 'Both')), ('r2', 'Narrows in steps', ('No', 'Partly', 'Clear steps')), ('r3', 'Makes results visible', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Session plan.', cols=['Step', 'Technique', 'Time', 'Output'], rows=4, req=3),
    check=[('The nominal group technique starts with:', [('a', 'Silent individual writing.'), ('b', 'Open debate.'), ('c', 'A vote.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Multivoting is used to:', [('a', 'Narrow a long list.'), ('b', 'Prove a cause.'), ('c', 'Measure variation.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('A good brainstorming rule is:', [('a', 'Do not criticize ideas as they come.'), ('b', 'Only the leader speaks.'), ('c', 'Stop at five ideas.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('In multivoting, each person usually gets about:', [('a', 'One third as many votes as there are items.'), ('b', 'Exactly one vote.'), ('c', 'Unlimited votes.')], 'a', {'a': 'Right.', 'b': 'Too few.', 'c': 'Defeats the purpose.'}),
           ('A facilitator should:', [('a', 'Keep time, include everyone and record visibly.'), ('b', 'Decide the answer.'), ('c', 'Stay silent.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Plan a 30-minute session for a real decision. List the steps, the technique for each and how you will record the outcome.',
    review='Who would have dominated an open discussion, and how would this process change that?',
    terms=[('Nominal group technique', 'Silent generation and private ranking with shared totals.'), ('Multivoting', 'Limited votes to narrow a long list.'), ('Brainstorming', 'Many ideas, no criticism at first.'), ('Facilitator', 'Guides the process, not the answer.')])
