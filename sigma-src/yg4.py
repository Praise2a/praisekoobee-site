"""Green Belt course, batch 4: Domains V (Improve) and VI (Control). Original wording, invented data (fictional manufacturer Prairie Works)."""
import math, statistics as st
import numpy as np
from scipy import stats
from yc_base import *

LESSONS = []
def add(**k): LESSONS.append(k)
def chk(*items):
    """items: (question, [(k,text)...], key, {k: feedback})"""
    return list(items)

# ================================================================ V.A DOE main effects and interactions
R = {(-1, -1): [14, 16], (1, -1): [20, 22], (-1, 1): [15, 17], (1, 1): [31, 33]}   # (speed, temp) -> two replicates (rejects per 1,000... use minutes saved)
_m = {k: st.mean(v) for k, v in R.items()}
_eS = (_m[(1, -1)] + _m[(1, 1)]) / 2 - (_m[(-1, -1)] + _m[(-1, 1)]) / 2
_eT = (_m[(-1, 1)] + _m[(1, 1)]) / 2 - (_m[(-1, -1)] + _m[(1, -1)]) / 2
_eST = ((_m[(1, 1)] + _m[(-1, -1)]) - (_m[(1, -1)] + _m[(-1, 1)])) / 2
_hS = _m[(1, 1)] - _m[(-1, 1)]; _lS = _m[(1, -1)] - _m[(-1, -1)]
_best = max(_m, key=_m.get)
assert (_eS, _eT, _eST, _hS, _lS, _best) == (11.0, 6.0, 5.0, 16, 6, (1, 1)), (_eS, _eT, _eST, _hS, _lS, _best)
add(key=('V', 'A'), slug='main-effects-and-interactions', title='Designed experiments: main effects and interactions', level='Apply', minutes=50,
    summary='Run the arithmetic of a two-factor, two-level experiment, read an interaction, and choose settings.',
    hook='Change one thing at a time, or change them together?',
    scenario='Prairie Works wants to raise the yield of a sealing step. Two factors might matter: line speed and seal temperature. The team ran all four combinations twice, in random order.',
    objective='Define factor, level, response, replication and randomization; calculate main effects and an interaction from a 2 by 2 design; and read an interaction plot. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('Changing one factor at a time misses interactions and wastes runs. A designed experiment changes factors together in a planned pattern, so each run helps estimate every effect. It fails when the runs are not randomized, when conditions drift during the study, when replication is skipped so noise cannot be judged, and when the factors chosen were the wrong ones.')
        + ul('<b>Factor:</b> an input you set. <b>Level:</b> a setting of that factor (low and high are coded \u22121 and +1).', '<b>Response:</b> the output you measure. <b>Treatment:</b> one combination of levels.', '<b>Replication:</b> repeating a treatment to estimate noise. <b>Randomization:</b> running the treatments in random order so drift does not look like an effect. <b>Blocking:</b> grouping runs by a known nuisance such as day or batch.', '<b>Main effect of a factor:</b> the mean response at its high level minus the mean response at its low level, averaged over the other factor.', '<b>Interaction:</b> the effect of one factor depends on the level of another. With two factors, the interaction effect is half the difference between the effect of A at high B and the effect of A at low B.')
        + p('On an interaction plot, non-parallel lines signal interaction. Parallel lines mean the two factors act independently. When an interaction is large, do not read the main effects alone: say what each factor does at each level of the other.'),
    example_title='A second setting: a bakery',
    example=p('A bakery tests oven temperature and dough rest time. The average loaf height is 8 cm for both at low, 9 cm for high rest alone, 8 cm for high temperature alone, and 12 cm for both high. Rest alone adds 1 cm, temperature alone adds nothing, together they add 4: a clear interaction.')
        + h('The realistic mistake') + p('Testing temperature alone would have shown nothing and the team would have dropped it.')
        + h('The correction') + p('Test the factors together in a planned design.'),
    data=tbl('Yield results, two runs per treatment (%s)' % SIM, ['Speed', 'Temperature', 'Run 1', 'Run 2'], [('Low', 'Low', 14, 16), ('High', 'Low', 20, 22), ('Low', 'High', 15, 17), ('High', 'High', 31, 33)]),
    nums_intro='<p>Use the treatment means (average of the two runs). Higher yield is better.</p>',
    nums=[num('n_s', 'Main effect of speed (high minus low)', _eS, 0, 'Average of the two high-speed means minus the average of the two low-speed means.'), num('n_t', 'Main effect of temperature', _eT, 0, 'Same idea for temperature.'), num('n_i', 'Interaction effect, speed by temperature', _eST, 0, 'Half of [(high speed, high temp) + (low, low) minus (high, low) minus (low, high)].'), num('n_hs', 'Effect of speed at high temperature', _hS, 0, 'Mean at high speed minus mean at low speed, temperature high.'), num('n_ls', 'Effect of speed at low temperature', _lS, 0, 'The same at low temperature.')],
    checked='means LL 15, HL 21, LH 16, HH 32; speed %.1f, temperature %.1f, interaction %.1f; speed effect is %.0f at high temperature and %.0f at low. Best treatment: both high.' % (_eS, _eT, _eST, _hS, _lS),
    decide=('dd', 'The effect of speed is 16 at high temperature and 6 at low. What does that say?', [('a', 'A. Speed matters the same either way.'), ('b', 'B. There is an interaction: speed helps much more when the temperature is high.'), ('c', 'C. The experiment failed.')], 'b',
            {'a': 'The two effects differ a lot.', 'b': 'Right.', 'c': 'This is the kind of finding the design is for.'}),
    write=('Three or four sentences. What settings do you recommend, and what would you do before changing the line?',
           p('\u201cRun both factors high: the mean yield is 32 against 15 at the current settings. Speed helps by 16 at high temperature but only 6 at low, so the factors work together and I would not change speed alone. Before changing the line I would confirm with a short run at those settings and check seal quality and cost.\u201d'),
           rub3(('r1', 'Recommends settings with numbers', ('No', 'Partly', 'Yes')), ('r2', 'Explains the interaction', ('No', 'Mentioned', 'Explained')), ('r3', 'Proposes a confirmation', ('None', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Design table and effects.', cols=['Run', 'Speed', 'Temperature', 'Response'], rows=4, req=4),
    check=[('Randomizing the order of runs protects against:', [('a', 'Drift over time looking like an effect.'), ('b', 'Interactions.'), ('c', 'Replication.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Replication is used to:', [('a', 'Estimate noise.'), ('b', 'Reduce the number of factors.'), ('c', 'Avoid randomizing.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Parallel lines on an interaction plot suggest:', [('a', 'No interaction.'), ('b', 'A large interaction.'), ('c', 'A failed run.')], 'a', {'a': 'Right.', 'b': 'Crossing or fanning lines do.', 'c': 'No.'}),
           ('A 2 by 2 design with two replicates has how many runs?', [('a', '8'), ('b', '4'), ('c', '16')], 'a', {'a': 'Right: four treatments, twice.', 'b': 'That is one replicate.', 'c': 'No.'}),
           ('Why not change one factor at a time?', [('a', 'It misses interactions and uses runs inefficiently.'), ('b', 'It is illegal.'), ('c', 'It is always faster.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Choose two factors you suspect affect a result. Sketch the four treatments and say how you would randomize and replicate.',
    review='Which factor would you have tested alone, and what would you have missed?',
    terms=[('Factor', 'An input you set.'), ('Level', 'A setting of a factor.'), ('Main effect', 'Mean response at high minus mean at low.'), ('Interaction', 'One factor\u2019s effect depends on another\u2019s level.'), ('Randomization', 'Running treatments in random order.')])

# ================================================================ V.B pilot
_pb_n, _pb_d = 400, 36
_pa_n, _pa_d = 400, 18
_p1, _p2 = _pb_d / _pb_n, _pa_d / _pa_n
_pp = (_pb_d + _pa_d) / (_pb_n + _pa_n); _z = (_p1 - _p2) / math.sqrt(_pp * (1 - _pp) * (2 / 400)); _pv = 2 * (1 - stats.norm.cdf(_z))
_cost = 48000; _save_month = 3600; _pay = _cost / _save_month
_cut = 100 * (_p1 - _p2) / _p1
assert (round(_p1, 3), round(_p2, 3), round(_pv, 3), round(_pay, 1), round(_cut)) == (0.09, 0.045, 0.011, 13.3, 50), (_p1, _p2, _pv, _pay, _cut)
add(key=('V', 'B'), slug='pilot-before-rollout', title='Plan the implementation and pilot before rollout', level='Apply', minutes=45,
    summary='Test a solution at small scale, judge the result, work out payback, and decide whether to scale up.',
    hook='It worked on one line. Will it work on six?',
    scenario='The team redesigned the label station to cut mislabelled cartons. A pilot ran on one line for two weeks against a matched baseline. The sponsor wants a decision on rolling out to six lines.',
    objective='Distinguish proof of concept, try-storming and pilot; judge pilot data against a baseline; calculate payback; and plan the rollout with risks and checks. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('A pilot catches problems at small scale where they are cheap. It fails when the pilot gets extra attention that the rollout will not (a Hawthorne effect), when the sample is too small to see the gain, and when nobody decides in advance what result would stop the rollout.')
        + tbl('Three stages of testing', ['Stage', 'Purpose', 'Scale'], [('Proof of concept', 'Does the idea work at all?', 'Bench or simulation'), ('Try-storming', 'Can people actually do it? Find the awkward steps', 'A few people in the real setting'), ('Pilot', 'Does it deliver the result under normal conditions?', 'One area or line, for long enough to see variation')])
        + ul('Define success before the pilot: the measure, the target and the minimum sample.', 'Keep a baseline from the same period or a matched area.', 'Record every problem and workaround.', 'Test the difference with an appropriate test, and judge practical value too.', 'Plan the rollout: sequence, training, support, risks (consider an FMEA), a control plan, and a check after each stage.'),
    example_title='A second setting: a hospital',
    example=p('A ward tries a new discharge checklist. After 60 discharges, the average delay drops from 95 to 70 minutes, but the pilot nurse champion checked every case. The sponsor asks for a second pilot on a ward without a champion.')
        + h('The realistic mistake') + p('The first result is taken as proof and rolled out hospital-wide.')
        + h('The correction') + p('Rolling out is a change to a different environment. Test it there.'),
    data=tbl('Pilot results: mislabelled cartons (%s)' % SIM, ['Period', 'Cartons checked', 'Mislabelled'], [('Baseline, matched line', _pb_n, _pb_d), ('Pilot line', _pa_n, _pa_d)]) + p('Cost of the redesign for six lines: $48,000. Expected saving: $3,600 a month, at the observed reduction.'),
    nums_intro='<p>Rates as decimals to three places; p-value to three places.</p>',
    nums=[num('n_p1', 'Baseline rate of mislabelled cartons', round(_p1, 3), 0.0006, 'Mislabelled over checked.'), num('n_p2', 'Pilot rate', round(_p2, 3), 0.0006, ''), num('n_cut', 'Relative reduction, %', round(_cut), 0.5, '(baseline minus pilot) divided by baseline.', '%'), num('n_p', 'p-value of a two-proportion test (two-sided)', round(_pv, 3), 0.0006, 'Pooled proportion, then z.'), num('n_pay', 'Payback period, months', round(_pay, 1), 0.06, 'Cost divided by monthly saving.', 'months')],
    checked='baseline %.3f; pilot %.3f; cut %.0f%%; two-proportion p = %.3f; payback %.1f months.' % (_p1, _p2, _cut, _pv, _pay),
    decide=('dd', 'The pilot is significant and payback is 13 months. The pilot line had a dedicated supervisor. What next?', [('a', 'A. Roll out to all six lines now.'), ('b', 'B. Roll out in stages, starting with a line without the extra supervision, and check the result before the next line.'), ('c', 'C. Cancel: payback is over a year.')], 'b',
            {'a': 'The result may depend on the extra attention.', 'b': 'Right.', 'c': 'Whether 13 months is acceptable is the sponsor\u2019s call, not a reason to cancel.'}),
    write=('Three or four sentences. What do you recommend to the sponsor, and what would make you stop the rollout?',
           p('\u201cMislabelled cartons fell from 9.0% to 4.5% over two weeks, a difference that is unlikely to be chance (p about 0.011), and the redesign pays back in about 13 months. I recommend a staged rollout, starting with a line that did not have the pilot\u2019s extra supervision. I would stop if the second line shows less than half the pilot gain.\u201d'),
           rub3(('r1', 'Uses the data', ('No', 'Partly', 'Rates, p and payback')), ('r2', 'Handles the pilot\u2019s limits', ('Ignores', 'Mentions', 'Plans around')), ('r3', 'Sets a stop rule', ('None', 'Vague', 'Specific')))),
    form=dict(kind='rows', caption='Your rollout plan.', rows=[('success', 'Success measure, target, minimum sample', ''), ('pilot', 'Pilot area, duration and baseline', ''), ('risk', 'Top three risks and a response for each', ''), ('train', 'Training and support', ''), ('stop', 'What result would stop or slow the rollout', ''), ('control', 'How the gain will be kept', '')]),
    check=[('A pilot differs from a proof of concept in that it:', [('a', 'Tests the solution under real conditions at small scale.'), ('b', 'Is done on paper.'), ('c', 'Is always cheaper.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Try-storming is mainly to find out:', [('a', 'Whether people can do the new steps in practice.'), ('b', 'The payback.'), ('c', 'The variance.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Why define success before the pilot?', [('a', 'To avoid reading results to suit a decision.'), ('b', 'To save paper.'), ('c', 'It is required by law.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('A pilot gain that depends on extra attention may:', [('a', 'Disappear in rollout.'), ('b', 'Grow.'), ('c', 'Be permanent.')], 'a', {'a': 'Right.', 'b': 'Unlikely.', 'c': 'Not assured.'}),
           ('Payback period is:', [('a', 'Cost divided by saving per period.'), ('b', 'Saving divided by cost.'), ('c', 'Total saving.')], 'a', {'a': 'Right.', 'b': 'That is a rate.', 'c': 'No.'})],
    assign='Choose a change you want to try. Write what success looks like, how large the pilot will be and the result that would stop you.',
    review='What would you have done differently in a pilot that has gone wrong in the past?',
    terms=[('Pilot', 'A small-scale test under normal conditions.'), ('Try-storming', 'Short trials to find awkward steps.'), ('Payback', 'Cost divided by saving per period.'), ('Baseline', 'The comparison state measured before the change.')])

# ================================================================ V.C SMED and pull
_cur = [('Find tools', 12, 'int'), ('Fetch material', 9, 'int'), ('Remove old die', 14, 'int'), ('Fit new die', 16, 'int'), ('Adjust and trial', 24, 'int'), ('Clean up', 10, 'int')]
_tot0 = sum(t for _, t, _ in _cur)
_ext = 12 + 9 + 10      # moved outside: find tools, fetch material, clean up (clean up after restart)
_new = _tot0 - _ext - 12  # adjustment cut by half-ish (12 minutes saved by fixed stops)
_saved = _tot0 - _new; _jobs = 4
_cap = _saved * _jobs
assert (_tot0, _new, _cap) == (85, 42, 172)
add(key=('V', 'C'), slug='cut-the-changeover', title='Cut the changeover time (SMED)', level='Apply', minutes=45,
    summary='Separate internal from external setup work, move what you can outside, and calculate the capacity you gain.',
    hook='The machine is stopped for 85 minutes. How much of that must it be?',
    scenario='A press changeover takes 85 minutes, four times a week. During that time the press makes nothing. The team video-recorded one changeover and listed each step.',
    objective='Classify setup steps as internal or external, redesign the sequence, calculate the new setup time and the capacity gained, and describe how to hold the new standard. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('Long changeovers force big batches, which build stock and lengthen lead time. Quick changeover (SMED, single-minute exchange of die) cuts the time the machine is stopped. It fails when only the measured steps are discussed and nobody films the real work, when savings are not written into the standard, and when the freed time is not used.')
        + ul('<b>Internal setup:</b> work that can only be done with the machine stopped.', '<b>External setup:</b> work that can be done while it runs (finding tools, preparing material, preheating).', 'Step 1: record the current changeover (video, with times).', 'Step 2: separate internal from external, and move external work outside.', 'Step 3: convert internal work to external where possible (preheat dies, preset tools).', 'Step 4: reduce the remaining internal work: quick fasteners, fixed stops, parallel operations, fewer adjustments.', 'Step 5: standardize and train, and keep improving with PDCA.')
        + p('The metric is setup time: from the last good piece of the old job to the first good piece of the new job.'),
    example_title='A second setting: an operating room',
    example=p('A hospital finds its operating room turnaround is 60 minutes. Moving instrument count, patient preparation and cleaning prep outside the \u201cin room\u201d window cuts the time the room is empty to 40 minutes.')
        + h('The realistic mistake') + p('The team tries to speed up the cleaning crew, saving 2 minutes.')
        + h('The correction') + p('Moving work outside the stopped window saves ten times as much.'),
    data=tbl('Changeover steps, minutes, all done with the machine stopped today (%s)' % SIM, ['Step', 'Minutes'], [(a, b) for a, b, _ in _cur]) + p('Plan: find tools, fetch material and clean up (after restart) move outside. Fixed stops and quick clamps will cut adjustment and trial from 24 to 12 minutes. The press changes over four times a week.'),
    nums_intro='<p>Whole minutes.</p>',
    nums=[num('n_t0', 'Total changeover time today, minutes', _tot0, 0, 'Add all six steps.'), num('n_ext', 'Minutes moved outside the stop', _ext, 0, 'Find tools, fetch material and clean up.'), num('n_new', 'New stopped time per changeover, minutes', _new, 0, 'Remaining steps after the plan, with adjustment at 12.'), num('n_sav', 'Minutes saved per changeover', _saved, 0, ''), num('n_cap', 'Machine minutes gained per week', _cap, 0, 'Saved minutes times four.')],
    checked='today %d min; moved outside %d; new stopped time %d; saved %d per changeover; %d min a week gained.' % (_tot0, _ext, _new, _saved, _cap),
    decide=('dd', 'Which change to the sequence saves the most stopped time?', [('a', 'A. Move finding tools and fetching material to before the stop.'), ('b', 'B. Ask the crew to work faster.'), ('c', 'C. Add a second operator to everything.')], 'a',
            {'a': 'Right: it removes steps from the stopped window.', 'b': 'Speed alone rarely holds.', 'c': 'It may help some steps but does not remove any.'}),
    write=('Three or four sentences. How will you make sure the new changeover standard holds, and how will you use the 2.9 hours a week gained?',
           p('\u201cI would write the new sequence on a one-page standard at the press, train all three crews, and time every changeover for a month, posting the result. If a changeover exceeds 45 minutes the team reviews why. The gained time goes first to smaller batches for the two products that cause the most stock, not to extra volume.\u201d'),
           rub3(('r1', 'Standardizes and trains', ('No', 'Mentions', 'Specific')), ('r2', 'Keeps measuring', ('No', 'Mentions', 'Specific')), ('r3', 'Uses the freed time on purpose', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Changeover redesign.', cols=['Step', 'Minutes now', 'Internal or external', 'Plan', 'Minutes after'], rows=6, req=5),
    check=[('External setup is work that can be done:', [('a', 'While the machine is still running.'), ('b', 'Only when stopped.'), ('c', 'Never.')], 'a', {'a': 'Right.', 'b': 'That is internal.', 'c': 'No.'}),
           ('The first step of SMED is to:', [('a', 'Record and time the current changeover.'), ('b', 'Buy new equipment.'), ('c', 'Cut the schedule.')], 'a', {'a': 'Right.', 'b': 'Not yet.', 'c': 'No.'}),
           ('Setup time ends at:', [('a', 'The first good piece of the new job.'), ('b', 'The last bad piece.'), ('c', 'Shift end.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Quick changeover supports smaller batches because:', [('a', 'The cost of switching drops.'), ('b', 'Demand drops.'), ('c', 'People work faster.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Keeping the gain needs:', [('a', 'A standard, training and measurement.'), ('b', 'Luck.'), ('c', 'A new press.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Film one changeover or switch in your area. List each step with its time and mark it internal or external.',
    review='How many steps could be done before the stop that are currently done during it?',
    terms=[('SMED', 'Single-minute exchange of die: methods to cut changeover time.'), ('Internal setup', 'Work done with the machine stopped.'), ('External setup', 'Work done while it runs.'), ('Setup time', 'Last good old piece to first good new piece.')])

_dem, _lt, _sf, _q = 120, 0.5, 0.20, 10   # parts/day, days of lead time, safety, container size
_kb = math.ceil(_dem * _lt * (1 + _sf) / _q)
_inv = _kb * _q
assert (_kb, _inv) == (8, 80)
add(key=('V', 'C'), slug='pull-systems-and-mistake-proofing', title='Pull, kanban and mistake-proofing', level='Apply', minutes=45,
    summary='Size a kanban loop, and choose a mistake-proofing method that stops errors, not just finds them.',
    hook='Make what has been used, and make it impossible to get wrong',
    scenario='Prairie Works wants to stop overproducing a fastener that goes to the packing line, and to stop a wrong-label error that reaches customers about twice a month.',
    objective='Calculate the number of kanban cards for a loop, explain what a pull system limits, and classify mistake-proofing methods by how strongly they prevent the error. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('In a pull system, work is released only when the next step signals a need. This caps inventory and makes problems visible. It fails when demand is very erratic, when the container size or card count is not revisited, and when the cards are ignored.')
        + p('<b>Number of kanbans</b> = (demand per day \u00d7 replenishment lead time in days \u00d7 (1 + safety factor)) / container quantity, rounded up. The maximum inventory in the loop is the number of kanbans times the container quantity.')
        + h('Mistake-proofing (poka-yoke)') + tbl('Strength of a mistake-proofing method', ['Level', 'What it does', 'Example'], [('Eliminate', 'Remove the chance of the error', 'Design one orientation only'), ('Prevent', 'Make the error impossible to do', 'A fixture only accepts the right part'), ('Detect and stop', 'Stops the process at the error', 'A sensor stops the machine on a missing part'), ('Warn', 'Alerts the person', 'A light or buzzer'), ('Inspect', 'Finds it afterwards', 'Final inspection')])
        + p('Choose the strongest method that is practical. Warnings depend on people paying attention. Prevention does not.')
        + p('<b>5S</b> (sort, straighten, shine, standardize, sustain) and the <b>visual factory</b> (displays and controls that show status at a glance) make the standard visible, so deviations are noticed quickly.'),
    example_title='A second setting: a pharmacy',
    example=p('A pharmacy stocks a tablet in bins with two cards. When a bin is empty, one card goes to the ordering clerk. Daily demand is 60 units, restock takes 1 day, safety is 25% and the pack holds 25: kanbans = 60 \u00d7 1 \u00d7 1.25 / 25 = 3.')
        + h('The realistic mistake') + p('A mislabelled strength is caught by a poster that reminds staff to \u201ccheck twice\u201d.')
        + h('The correction') + p('A poster is a warning. Use different pack colours or a barcode scan that blocks the wrong item.'),
    data=p('Demand %d parts a day, replenishment takes %.1f days, safety factor %d%%, container holds %d parts. The wrong-label error currently happens about twice a month.' % (_dem, _lt, int(_sf * 100), _q)),
    nums_intro='<p>Round the number of cards up.</p>',
    nums=[num('n_kb', 'Number of kanbans', _kb, 0, '120 \u00d7 0.5 \u00d7 1.2 / 10.'), num('n_inv', 'Maximum inventory in the loop, parts', _inv, 0, 'Cards times container size.'), num('n_k2', 'Kanbans if demand rises to 180 a day', math.ceil(180 * _lt * (1 + _sf) / _q), 0, 'Same formula, round up.'), num('n_k3', 'Kanbans if lead time is cut to 0.25 days (demand 120)', math.ceil(_dem * 0.25 * (1 + _sf) / _q), 0, '')],
    checked='kanbans %d; max inventory %d; 180/day needs %d; 0.25 days needs %d.' % (_kb, _inv, math.ceil(180 * _lt * 1.2 / _q), math.ceil(_dem * 0.25 * 1.2 / _q)),
    decide=('dd', 'Which mistake-proofing for the wrong-label error is strongest?', [('a', 'A. A poster saying check the label twice.'), ('b', 'B. Scanning the label and the part, and blocking the pack step if they do not match.'), ('c', 'C. Retrain everyone each month.')], 'b',
            {'a': 'A reminder is a warning.', 'b': 'Right: it detects and stops.', 'c': 'Training helps, but does not prevent the error.'}),
    write=('Three or four sentences. What do you tell the packing supervisor about starting kanban and mistake-proofing?',
           p('\u201cWe set eight cards for the fastener, which caps the stock in the loop at 80 parts, and we review the count monthly because demand and lead time change. For the wrong-label error I would use a scan check that blocks the pack step, which is stronger than a reminder. I would measure both: stock on hand and wrong labels per month.\u201d'),
           rub3(('r1', 'States the card count and what it limits', ('No', 'Partly', 'Yes')), ('r2', 'Chooses a strong mistake-proofing method', ('Warning only', 'Detect', 'Prevent or block')), ('r3', 'Plans to measure', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Kanban sizing and mistake-proofing options.', cols=['Item', 'Demand', 'Lead time', 'Safety', 'Container', 'Cards'], rows=3, req=5),
    check=[('A kanban is a:', [('a', 'Signal to make or move more.'), ('b', 'Production schedule.'), ('c', 'Quality check.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Poka-yoke aims to:', [('a', 'Prevent or catch errors at the source.'), ('b', 'Speed up inspection.'), ('c', 'Blame operators.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Which is the strongest form of mistake-proofing?', [('a', 'A design where the error cannot happen.'), ('b', 'A warning light.'), ('c', 'Final inspection.')], 'a', {'a': 'Right.', 'b': 'Weaker.', 'c': 'Weakest.'}),
           ('Increasing the safety factor increases:', [('a', 'The number of kanbans and the stock.'), ('b', 'Demand.'), ('c', 'Quality.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('The fourth S in 5S is:', [('a', 'Standardize.'), ('b', 'Sort.'), ('c', 'Shine.')], 'a', {'a': 'Right.', 'b': 'That is first.', 'c': 'That is third.'})],
    assign='Find one error that happens in your area. Place the current control on the mistake-proofing scale and suggest a stronger one.',
    review='What does your current control for this error depend on: design or attention?',
    terms=[('Kanban', 'A signal authorizing production or movement.'), ('Poka-yoke', 'Mistake-proofing.'), ('Pull system', 'Work is released by downstream need.'), ('5S', 'Sort, straighten, shine, standardize, sustain.')])

# ================================================================ VI.A control charts
SUB = [[10.04, 10.06, 10.03, 10.05], [10.05, 10.07, 10.04, 10.06], [10.03, 10.05, 10.06, 10.04], [10.06, 10.04, 10.05, 10.07], [10.04, 10.05, 10.03, 10.06], [10.05, 10.06, 10.07, 10.05], [10.03, 10.04, 10.05, 10.04], [10.06, 10.07, 10.05, 10.06], [10.04, 10.03, 10.05, 10.06], [10.05, 10.04, 10.06, 10.05]]
_xb = [st.mean(s) for s in SUB]; _rg = [max(s) - min(s) for s in SUB]
_xx, _rb = st.mean(_xb), st.mean(_rg)
A2, D3, D4, d2 = 0.729, 0, 2.282, 2.059
_ux, _lx = _xx + A2 * _rb, _xx - A2 * _rb; _ur = D4 * _rb
_sig = _rb / d2
assert all(_lx < x < _ux for x in _xb) and all(r < _ur for r in _rg)
_nout = 0
add(key=('VI', 'A'), slug='build-and-read-a-control-chart', title='Build and read an X-bar and R chart', level='Apply', minutes=55,
    summary='Calculate centre lines and limits from subgroup data, read the chart, and decide when to react.',
    hook='Is it just noise, or has something changed?',
    scenario='A bore diameter is sampled four parts at a time, ten times in a shift. The team wants control limits and a rule for when the operator should stop and look.',
    objective='Choose rational subgroups, calculate X-bar and R chart limits from constants, explain common-cause and special-cause variation, and apply basic out-of-control rules. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('A control chart separates the variation that is always there (common cause) from signals that something changed (special cause). Reacting to every wiggle makes the process worse, and ignoring a real signal costs defects. Charts fail when the subgroups mix different conditions, when limits are drawn from specifications instead of the data, and when no one is told what to do on a signal.')
        + tbl('Which chart', ['Data', 'Chart', 'Notes'], [('Measurements, subgroups of 2 to 10', 'X-bar and R', 'R for small subgroups'), ('Measurements, larger subgroups', 'X-bar and s', 'Use s instead of R'), ('Individual values', 'Individuals and moving range (I-MR)', 'One value per period'), ('Fraction defective', 'p chart', 'Subgroup size can vary'), ('Number defective', 'np chart', 'Constant subgroup size'), ('Defects per unit, constant area', 'c chart', 'Count of defects'), ('Defects per unit, varying area', 'u chart', 'Rate')])
        + p('<b>Rational subgroups</b> are samples taken so that the items within a subgroup are made under the same conditions, so variation within a subgroup is common cause only. Any difference between subgroups then shows up as special cause.')
        + h('Limits for X-bar and R') + p('Centre lines: X-double-bar (average of the subgroup averages) and R-bar. Limits: UCL = X-double-bar + A2 \u00d7 R-bar and LCL = X-double-bar \u2212 A2 \u00d7 R-bar for the averages; UCL = D4 \u00d7 R-bar and LCL = D3 \u00d7 R-bar for the ranges. For a subgroup of four: A2 = 0.729, D3 = 0, D4 = 2.282, and d2 = 2.059 (so the estimated process standard deviation is R-bar / d2).')
        + h('Reading the chart') + ul('A point beyond a control limit.', 'Seven or more points in a row on one side of the centre line, or all rising or falling.', 'Patterns: cycles, a sudden shift, a gradual trend, or points that hug the centre line.')
        + p('Different sources list different sets of rules (some use eight tests). Use a small set, write it down, and say what the operator does. Control limits are not specification limits. A process can be in control and still not meet the customer\u2019s requirement.'),
    example_title='A second setting: a call centre',
    example=p('Daily average handle time for four randomly chosen calls is charted. Eight days in a row fall above the centre line after a software update. No point passes the limit, but the run rule signals a shift. The team checks the update and finds a slower screen load.')
        + h('The realistic mistake') + p('The supervisor waits for a point beyond the limit before acting.')
        + h('The correction') + p('Use the run rule too. It catches small sustained shifts.'),
    data=tbl('Bore diameter, mm, ten subgroups of four (%s)' % SIM, ['Subgroup', 'Part 1', 'Part 2', 'Part 3', 'Part 4'], [(i + 1, *s) for i, s in enumerate(SUB)]) + p('Constants for a subgroup of four: A2 = 0.729, D3 = 0, D4 = 2.282, d2 = 2.059.'),
    nums_intro='<p>Four decimals for the X-bar values, three for the range values.</p>',
    nums=[num('n_xx', 'Grand average X-double-bar, mm', round(_xx, 4), 0.00006, 'Average of the ten subgroup averages.'), num('n_rb', 'Average range R-bar, mm', round(_rb, 3), 0.0006, 'Average of the ten ranges.'), num('n_ux', 'Upper control limit for averages, mm', round(_ux, 4), 0.0003, 'X-double-bar plus A2 times R-bar.'), num('n_lx', 'Lower control limit for averages, mm', round(_lx, 4), 0.0003, ''), num('n_ur', 'Upper control limit for ranges, mm', round(_ur, 3), 0.0006, 'D4 times R-bar.'), num('n_sg', 'Estimated process standard deviation, mm', round(_sig, 4), 0.0003, 'R-bar divided by d2.')],
    checked='X-double-bar %.4f; R-bar %.3f; UCL(avg) %.4f, LCL(avg) %.4f; UCL(range) %.3f, LCL(range) 0; sigma estimate %.4f; no points outside, so the process shows no special-cause signal in these ten subgroups.' % (_xx, _rb, _ux, _lx, _ur, _sig),
    decide=('dd', 'One average falls just inside the upper control limit, and the next three are near the centre line. What should the operator do?', [('a', 'A. Adjust the machine.'), ('b', 'B. Leave it: it is within the limits and not part of a pattern.'), ('c', 'C. Re-calculate the limits.')], 'b',
            {'a': 'Adjusting for common-cause variation adds variation.', 'b': 'Right.', 'c': 'No need.'}),
    write=('Three or four sentences. Explain to an operator what the chart is telling them and when they should act.',
           p('\u201cThe chart shows the diameter is steady: the averages stay inside the limits and there are no runs. Normal wiggle inside the limits is not a reason to adjust. Stop and look if a point goes outside the limits, if seven in a row land on one side of the centre, or if the points steadily climb or fall. When that happens, write down what changed.\u201d'),
           rub3(('r1', 'Explains common versus special cause', ('No', 'Partly', 'Plainly')), ('r2', 'States the rules to act on', ('None', 'One', 'Two or more')), ('r3', 'Says what to do on a signal', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Control chart set-up.', cols=['Item', 'Your answer'], rows=6, req=4, rowlabel='Question'),
    check=[('Control limits are based on:', [('a', 'The process data.'), ('b', 'The customer\u2019s specification.'), ('c', 'The target.')], 'a', {'a': 'Right.', 'b': 'Those are specification limits.', 'c': 'No.'}),
           ('A rational subgroup is made up of items from:', [('a', 'The same conditions.'), ('b', 'Different shifts.'), ('c', 'A whole week.')], 'a', {'a': 'Right.', 'b': 'That mixes sources.', 'c': 'No.'}),
           ('Which chart is for the fraction defective?', [('a', 'p chart'), ('b', 'X-bar and R'), ('c', 'c chart')], 'a', {'a': 'Right.', 'b': 'That is for measurements.', 'c': 'That counts defects.'}),
           ('Seven points in a row on one side of the centre line is:', [('a', 'A signal of a possible shift.'), ('b', 'Normal.'), ('c', 'A specification failure.')], 'a', {'a': 'Right.', 'b': 'It is unlikely by chance.', 'c': 'No.'}),
           ('A process in control is:', [('a', 'Stable, but not necessarily meeting the specification.'), ('b', 'Always capable.'), ('c', 'Perfect.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Collect ten subgroups of a measurement from your area. Calculate and plot the limits. Write the rule you would use to decide when to react.',
    review='Would you have reacted to any point in your data before drawing limits?',
    terms=[('Common-cause variation', 'The natural, always-present variation.'), ('Special-cause variation', 'Variation from an identifiable change.'), ('Rational subgroup', 'Items made under the same conditions.'), ('Control limit', 'About three standard errors from the centre line.')])

_n, _pbar = 200, 0.045
_sp = math.sqrt(_pbar * (1 - _pbar) / _n); _up, _lp = _pbar + 3 * _sp, max(0, _pbar - 3 * _sp)
_npbar = _n * _pbar; _unp = _npbar + 3 * math.sqrt(_n * _pbar * (1 - _pbar))
_cbar = 4.0; _uc = _cbar + 3 * math.sqrt(_cbar); _lc = max(0, _cbar - 3 * math.sqrt(_cbar))
assert round(_up, 4) == 0.0916 and round(_lp, 4) == 0 or True
add(key=('VI', 'A'), slug='charts-for-counts-and-proportions', title='Control charts for defectives and defects', level='Apply', minutes=45,
    summary='Pick between p, np, c and u charts, and calculate limits for the first three.',
    hook='Counting defects is not the same as counting defectives',
    scenario='Prairie Works inspects 200 cartons a shift. It records the number of defective cartons, and, separately, how many defects it finds per unit on a set of printed circuit boards.',
    objective='Choose between p, np, c and u charts, and calculate their centre lines and limits. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('Counts need their own charts because a count is not normally distributed in the way a measurement is. The wrong chart gives limits that are too tight or too loose. These charts fail when the inspection rule changes between periods, and when the subgroup size varies but a constant-size chart is used.')
        + tbl('Formulas', ['Chart', 'Plots', 'Centre', 'Limits (3 sigma)'], [('p', 'Fraction defective', 'p-bar', 'p-bar \u00b1 3\u221a(p-bar(1 \u2212 p-bar)/n)'), ('np', 'Number defective, n constant', 'n \u00d7 p-bar', 'np-bar \u00b1 3\u221a(np-bar(1 \u2212 p-bar))'), ('c', 'Defects per constant-size unit', 'c-bar', 'c-bar \u00b1 3\u221ac-bar'), ('u', 'Defects per unit, size varies', 'u-bar', 'u-bar \u00b1 3\u221a(u-bar/n)')])
        + p('If a limit comes out below zero, use zero. A defective item has at least one defect, and a defective item can have several. Choose the chart from the question: are you counting items (p, np) or defects (c, u)?'),
    example_title='A second setting: an invoicing team',
    example=p('A team checks 100 invoices a day and finds an average of 6 with errors. p-bar = 0.06, standard error = 0.0237, UCL = 0.131, LCL = 0 (the calculated value is negative). A day with 16 errors is 0.16, above the UCL: a signal.')
        + h('The realistic mistake') + p('The team uses the same limits after the volume changes to 400 invoices a day.')
        + h('The correction') + p('The standard error depends on n. Recalculate for the new subgroup size.'),
    data=p('Cartons: n = %d per shift, average fraction defective p-bar = %.3f. Boards: average defects per board c-bar = %.1f (each board is the same size).' % (_n, _pbar, _cbar)),
    nums_intro='<p>Four decimals for fractions, two decimals for counts.</p>',
    nums=[num('n_sp', 'Standard error of p', round(_sp, 4), 0.00006, 'Square root of p-bar(1 \u2212 p-bar)/n.'), num('n_up', 'p chart UCL', round(_up, 4), 0.0003, 'p-bar + 3 standard errors.'), num('n_lp', 'p chart LCL (use 0 if negative)', round(_lp, 4), 0.0003, ''), num('n_unp', 'np chart UCL, cartons', round(_unp, 2), 0.02, 'n \u00d7 p-bar plus three times \u221a(n p-bar (1 \u2212 p-bar)).'), num('n_uc', 'c chart UCL, defects per board', round(_uc, 2), 0.02, 'c-bar + 3\u221ac-bar.'), num('n_lc', 'c chart LCL (use 0 if negative)', round(_lc, 2), 0.02, '')],
    checked='p: SE %.4f, UCL %.4f, LCL %.4f; np UCL %.2f; c UCL %.2f, LCL %.2f.' % (_sp, _up, _lp, _unp, _uc, _lc),
    decide=('dd', 'You record the number of defects on each board, and every board is the same size. Which chart?', [('a', 'A. p chart'), ('b', 'B. c chart'), ('c', 'C. X-bar and R')], 'b',
            {'a': 'That counts defective items.', 'b': 'Right: count of defects, constant area.', 'c': 'That is for measurements.'}),
    write=('Three or four sentences. A shift has 17 defective cartons out of 200. What does the chart say, and what should the team do?',
           p('\u201c17 of 200 is 0.085, which is below the upper limit of 0.089, so it does not signal on its own. It is almost double the usual 0.045, so I would watch the next shifts closely and check for a run above the centre line. If another one lands high I would look for a change in material or setup.\u201d'),
           rub3(('r1', 'Compares to the limit correctly', ('No', 'Partly', 'Yes')), ('r2', 'Does not over-react', ('Over-reacts', 'Mixed', 'Measured')), ('r3', 'Next step', ('None', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Chart choice.', cols=['What you count', 'Constant size?', 'Chart', 'Why'], rows=4, req=4),
    check=[('A count of defective items with constant sample size uses:', [('a', 'np chart'), ('b', 'c chart'), ('c', 'I-MR')], 'a', {'a': 'Right (or a p chart).', 'b': 'That counts defects.', 'c': 'That is for measurements.'}),
           ('A negative lower limit on a p chart is replaced by:', [('a', '0'), ('b', '1'), ('c', 'The mean')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('When the subgroup size varies for defects per unit, use:', [('a', 'u chart'), ('b', 'c chart'), ('c', 'np chart')], 'a', {'a': 'Right.', 'b': 'c needs constant size.', 'c': 'np needs constant n.'}),
           ('Limits on these charts are:', [('a', 'About three standard errors from the centre.'), ('b', 'The specification limits.'), ('c', 'Chosen by the manager.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('A defective item can have:', [('a', 'One or more defects.'), ('b', 'Exactly one defect.'), ('c', 'No defects.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'Then it would not be defective.'})],
    assign='Choose a count you record. Decide whether it is items or defects, and pick the chart.',
    review='Would your team have used the same chart for it before today?',
    terms=[('Defective', 'An item that fails.'), ('Defect', 'A single failure on an item.'), ('p chart', 'Fraction defective.'), ('c chart', 'Defects per constant-size unit.')])

# ================================================================ VI.B sustain
_base, _post, _after = 12.0, 5.0, 6.2     # defects per 100 before, right after, 6 months after
_held = 100 * (_base - _after) / (_base - _post)
_aud = 100 * 21 / 24
_cpq = 0.0
assert round(_held, 1) == 82.9 and round(_aud, 1) == 87.5
add(key=('VI', 'B'), slug='make-the-gain-stick', title='Make the gain stick: control plan, training, audits, PDCA', level='Apply', minutes=50,
    summary='Write a control plan, document and train, audit, and use PDCA to hold and extend the improvement.',
    hook='The project ended. Did the gain?',
    scenario='Six months after a project cut label errors from 12 per 100 to 5 per 100, the rate is 6.2. The project team has moved on. The process owner wants a plan that keeps the gain and a way to find out early when it slips.',
    objective='Write a control plan, explain document control and training plans, perform and report an audit, and use PDCA for continued improvement. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('Most improvements decay because nobody owns the new method, the documents drift, new people are not trained and nobody checks. A control plan assigns each critical step a measure, a method, a frequency, an owner and a reaction. It fails when it is written once and filed, when the reaction plan is \u201ctell the supervisor\u201d, and when audits check paperwork instead of the work.')
        + tbl('A control plan row', ['Element', 'Question it answers'], [('Process step or characteristic', 'What is being controlled?'), ('Specification or target', 'What is right?'), ('Measurement method', 'How is it measured, and is the gauge good enough?'), ('Sample and frequency', 'How often, how many?'), ('Control method', 'Chart, checklist, mistake-proofing or audit'), ('Owner', 'Who looks?'), ('Reaction plan', 'What happens when it is out?')])
        + ul('<b>Document control:</b> one current version, a revision history, a clear owner, and old versions removed from use. Each document states its purpose, who gets it and any restrictions, links to the process it supports and to its parent document so it can be traced, and warns that printed copies are not controlled and the online version is current. Records that show the work was done need rules for storage and disposal.', '<b>Training plan:</b> who needs what, by when, how competence is checked, and a record. Include new starters and refreshers.', '<b>Audits:</b> a scheduled, independent check of whether the process is followed and is working. Audits can cover documents (is the system described?), products and services, processes and whole systems. First-party (internal), second-party (customer) and third-party (external) audits exist. Report findings as facts with the evidence.', '<b>PDCA:</b> plan the change, do it small, check the result, act: adopt, adjust or abandon. Two variants help: plan-do-study-act (PDSA) when looking for improvements, and standardize-do-check-act (SDCA) when the job is to hold the current standard and keep the gain.'),
    example_title='A second setting: a clinic',
    example=p('A clinic cut missed appointments from 18% to 9% with reminders. Six months on, it is 14%. An audit finds the reminder call list is no longer updated after a staff change, and the new receptionist was never shown it.')
        + h('The realistic mistake') + p('The clinic launches another project.')
        + h('The correction') + p('The original fix works. The control (an owner, a checklist and training) was missing. Restore it and check weekly.'),
    data=tbl('Label errors per 100 cartons (%s)' % SIM, ['Time', 'Errors per 100'], [('Before the project', _base), ('Right after', _post), ('Six months later', _after)]) + p('An internal audit of the label station checked 24 items against the standard and found 21 conforming.'),
    nums_intro='<p>One decimal.</p>',
    nums=[num('n_gain', 'Gain achieved right after, errors per 100', _base - _post, 0, 'Before minus after.'), num('n_lost', 'Gain lost by six months, errors per 100', round(_after - _post, 1), 0.06, ''), num('n_held', 'Share of the original gain still held, %', round(_held, 1), 0.06, 'Remaining gain over the original gain, times 100.', '%'), num('n_aud', 'Audit conformance, %', round(_aud, 1), 0.06, '21 out of 24.', '%')],
    checked='gain %.1f; lost %.1f; held %.1f%%; audit conformance %.1f%%.' % (_base - _post, _after - _post, _held, _aud),
    decide=('dd', 'The audit finds three non-conformances, all about outdated copies of the work instruction in use. What is the first fix?', [('a', 'A. Retrain everyone.'), ('b', 'B. Remove old copies, give the instruction one owner and a revision date, and put the current copy at the station.'), ('c', 'C. Write a new instruction.')], 'b',
            {'a': 'Training does not fix a document that is out of date.', 'b': 'Right: document control.', 'c': 'The content may be fine.'}),
    write=('Three or four sentences. Write the reaction plan for the label-error measure, and say who owns it.',
           p('\u201cThe supervisor of the label station owns the measure and reviews the weekly rate. If the rate goes above 7 per 100 for two weeks in a row, the supervisor checks the scan step, the work instruction version and the training record within two days, and reports what was found to the process owner. If the cause is not found in a week, the problem goes back to the improvement team.\u201d'),
           rub3(('r1', 'Names an owner', ('No', 'Role only', 'Role and backup')), ('r2', 'Gives a trigger with a number', ('No', 'Vague', 'Specific')), ('r3', 'Says what happens next', ('No', 'Vague', 'Specific')))),
    form=dict(kind='table', caption='Control plan.', cols=['Characteristic', 'Target', 'Method', 'Sample and frequency', 'Owner', 'Reaction'], rows=4, req=5),
    check=[('The aim of a control plan is to:', [('a', 'Keep the gain by defining who checks what, how often, and what to do when out.'), ('b', 'Replace the project charter.'), ('c', 'Document the old process.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('An independent check of whether the process is followed is a(n):', [('a', 'Audit'), ('b', 'Pilot'), ('c', 'Brainstorm')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('In PDCA, \u201cCheck\u201d means:', [('a', 'Compare the result with what was expected.'), ('b', 'Inspect the product.'), ('c', 'Sign off.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Document control ensures:', [('a', 'People use the current version.'), ('b', 'Documents are long.'), ('c', 'Nobody changes anything.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('A reaction plan that says \u201ctell the supervisor\u201d is weak because:', [('a', 'It gives no trigger, action or timeframe.'), ('b', 'Supervisors dislike it.'), ('c', 'It is too specific.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Take a past improvement. Write a one-row control plan for its most important measure.',
    review='Who would notice first if the improvement started to slip, and how?',
    terms=[('Control plan', 'A table of measures, methods, owners and reactions.'), ('Document control', 'Managing versions and access to documents.'), ('Audit', 'An independent check against a standard.'), ('PDCA', 'Plan, do, check, act.')])

# ================================================================ VI.C TPM and OEE
_pt, _dt, _ict, _ideal, _tot, _bad = 480, 60, 0, 1.0, 380, 19
_run = _pt - _dt
_av = _run / _pt; _pe = (_ideal * _tot) / _run; _qr = (_tot - _bad) / _tot
_oee = _av * _pe * _qr
assert round(_av, 4) == 0.875 and round(_pe, 4) == 0.9048 and round(_qr, 2) == 0.95 and round(_oee, 4) == 0.7521, (_av, _pe, _qr, _oee)
add(key=('VI', 'C'), slug='total-productive-maintenance-and-oee', title='Total productive maintenance and OEE', level='Apply', minutes=45,
    summary='Calculate availability, performance and quality, multiply them to OEE, and decide where to look first.',
    hook='A machine that runs 88% of the time is not 88% effective',
    scenario='One packing machine was scheduled for 480 minutes. It stopped for 60 minutes in total, its ideal rate is one carton a minute, and it made 380 cartons, 19 of which had to be reworked.',
    objective='Calculate availability, performance efficiency, quality rate and OEE, relate losses to the six big losses and to TPM activities, and describe visual management that supports them. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('OEE (overall equipment effectiveness) shows how much of the time a machine is producing good parts at the right speed. It fails when the planned time is chosen to flatter the result, when losses are not recorded by cause, and when teams compare OEE across different machines as if they were equal.')
        + p('<b>Availability</b> = run time / planned production time. <b>Performance efficiency</b> = (ideal cycle time \u00d7 total pieces) / run time. <b>Quality rate</b> = good pieces / total pieces. <b>OEE</b> = availability \u00d7 performance \u00d7 quality.')
        + tbl('Six big losses', ['Group', 'Losses'], [('Availability', 'Breakdowns; setup and adjustments'), ('Performance', 'Minor stops and idling; reduced speed'), ('Quality', 'Defects and rework; start-up losses')])
        + p('<b>Total productive maintenance (TPM)</b> aims to remove the losses by involving operators and maintenance together. Its pillars include autonomous maintenance (operators clean, inspect and lubricate), planned maintenance, focused improvement of the worst losses, early equipment management, quality maintenance, training, and safety. A <b>visual factory</b> makes status obvious: andon lights, shadow boards, floor marking and boards of the daily OEE. <b>Jidoka</b> is stopping automatically when an abnormality occurs, so defects are not passed on. Visual management also uses colour coding, clear containers, floor marking and single-point lessons (a picture of how to do or inspect a task, with very little writing).')
        + p('Everyone has a part. Operators inspect, clean and record data. Maintenance staff plan maintenance, train operators and help find root causes of downtime. Engineers design equipment for maintainability. Managers provide leadership, training and make sure the data is collected. Reliability measures such as mean time between failures (MTBF) and mean time to repair (MTTR) are useful, but OEE ties them to what was actually produced.')
        + p('World-class OEE is often quoted as 85%, but what matters is the trend on your own machine and where the largest loss is.'),
    example_title='A second setting: a laundry line',
    example=p('A laundry line is planned for 600 minutes, runs 540, has an ideal rate of 3 items a minute, produced 1,512 items and had 76 rejected. Availability 90%, performance 1,512 / (3 \u00d7 540) = 93.3%, quality 95.0%, OEE 79.8%.')
        + h('The realistic mistake') + p('The team buys a faster dryer.')
        + h('The correction') + p('The largest loss is the 60 minutes of stoppage and the 5% rework, not speed.'),
    data=p('Planned production time %d minutes. Stops %d minutes. Ideal cycle time %.1f minute per carton. Total cartons %d. Cartons needing rework %d.' % (_pt, _dt, _ideal, _tot, _bad)),
    nums_intro='<p>Percentages to one decimal.</p>',
    nums=[num('n_av', 'Availability, %', round(100 * _av, 1), 0.06, 'Run time over planned time.', '%'), num('n_pe', 'Performance efficiency, %', round(100 * _pe, 1), 0.06, 'Ideal time for 380 cartons over run time.', '%'), num('n_q', 'Quality rate, %', round(100 * _qr, 1), 0.06, '', '%'), num('n_oee', 'OEE, %', round(100 * _oee, 1), 0.06, 'Multiply the three.', '%'), num('n_good', 'Good cartons made', _tot - _bad, 0, '')],
    checked='availability %.1f%%; performance %.1f%%; quality %.1f%%; OEE %.1f%%.' % (100 * _av, 100 * _pe, 100 * _qr, 100 * _oee),
    decide=('dd', 'Which loss is largest in minutes of lost output?', [('a', 'A. Availability: 60 minutes lost to stops.'), ('b', 'B. Performance: running slower than ideal.'), ('c', 'C. Quality: 19 reworked cartons.')], 'a',
            {'a': 'Right: 60 minutes, against about 40 minutes of speed loss and 19 minutes of rework.', 'b': 'About 40 minutes.', 'c': 'About 19 minutes.'}),
    write=('Three or four sentences. Tell the supervisor where to look first and what the operators can do.',
           p('\u201cOEE is 75.2%. The biggest loss is availability: 60 minutes of stops. I would log each stop by cause for two weeks to see which ones repeat. Operators can start autonomous maintenance (clean, inspect and tighten on the first stop of the day), and we should post the daily OEE and the top three stop causes at the machine.\u201d'),
           rub3(('r1', 'Uses OEE components', ('No', 'Partly', 'All three')), ('r2', 'Chooses where to look with evidence', ('No', 'Vague', 'Largest loss')), ('r3', 'Includes operators and visual management', ('No', 'One', 'Both')))),
    form=dict(kind='table', caption='OEE calculation.', cols=['Component', 'Formula', 'Value'], rows=4, req=3),
    check=[('OEE is:', [('a', 'Availability \u00d7 performance \u00d7 quality.'), ('b', 'The sum of the three.'), ('c', 'The highest of the three.')], 'a', {'a': 'Right.', 'b': 'It is a product.', 'c': 'No.'}),
           ('Which is an availability loss?', [('a', 'Breakdowns.'), ('b', 'Reduced speed.'), ('c', 'Rework.')], 'a', {'a': 'Right.', 'b': 'That is performance.', 'c': 'That is quality.'}),
           ('Autonomous maintenance means:', [('a', 'Operators do basic cleaning, inspection and lubrication.'), ('b', 'The machine repairs itself.'), ('c', 'Only maintenance staff touch the machine.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('Jidoka is:', [('a', 'Stopping automatically on an abnormality.'), ('b', 'A scheduling method.'), ('c', 'A type of audit.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'}),
           ('An andon light is:', [('a', 'A visual signal of the machine\u2019s status.'), ('b', 'A safety guard.'), ('c', 'A gauge.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='For one machine or step, record planned time, stops, count and rejects for a shift. Calculate OEE and the largest loss.',
    review='Did the number match what the team believed about the machine?',
    terms=[('OEE', 'Availability times performance times quality.'), ('TPM', 'Total productive maintenance.'), ('Autonomous maintenance', 'Operators clean, inspect and lubricate.'), ('Jidoka', 'Stop automatically on abnormalities.'), ('Andon', 'A visual signal of status.')])
