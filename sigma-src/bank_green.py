"""Green Belt SAMPLE bank (18 original families, 3 per domain) for the preview of the practice engine.
Every item is original. The two sample items printed in the brief are NOT in this bank.
review status here is 'machine-checked' only (arithmetic recomputed in checks below). No editorial or expert review yet.
Difficulty is a provisional estimate until piloted.
"""
import math
DOM = {'I': 'Overview', 'II': 'Define', 'III': 'Measure', 'IV': 'Analyze', 'V': 'Improve', 'VI': 'Control'}

def Q(n, dom, level, diff, topic, stem, opts, key, expl, calc='', concept='', data=None):
    fam = 'GB-%s-%02d' % (dom, n)
    ids = ['%s-%s' % (fam, c) for c in 'abcd']
    assert len(opts) == 4 and key in 'abcd' and len(expl) == 4
    return dict(id=fam + '.v1', family=fam, version=1, belt='green', domain=dom, objective=topic, level=level, difficulty=diff, type='single-best',
                stem=stem, data=data or '', options=[dict(id=i, text=t) for i, t in zip(ids, opts)], correct=ids['abcd'.index(key)],
                why={i: e for i, e in zip(ids, expl)}, calc=calc, lesson=None, concept=concept, status='machine-checked')

ITEMS = [
 Q(1, 'I', 'Understand', 'easy', 'Cost of poor quality',
   'A plant spends CAD 40,000 a month on rework and scrap, and CAD 15,000 a month on inspecting finished goods. Which amount is internal failure cost?',
   ['CAD 15,000', 'CAD 40,000', 'CAD 55,000', 'CAD 0, because the customer has not seen the defects'], 'b',
   ['Inspection is an appraisal cost: it looks for defects rather than being caused by them.', 'Rework and scrap are failures found before the product leaves the plant, so they are internal failure cost.', 'This adds appraisal and internal failure together. Only the rework and scrap part is internal failure.', 'Failures found inside the plant still cost money. External failure is the kind the customer finds.'],
   'Internal failure = rework + scrap = 40,000', 'cost of poor quality categories'),
 Q(2, 'I', 'Apply', 'easy', 'Identify waste',
   'Operators in two cells walk 25 m, three times a shift, to fetch a gauge kept at the far wall. Which waste does this best describe?',
   ['Transportation', 'Motion', 'Overprocessing', 'Waiting'], 'b',
   ['Transportation is the movement of material or product, not of people.', 'People moving more than the work needs is motion waste.', 'Overprocessing is doing more to the product than the customer values.', 'Waiting is idle time for people or product; here people are moving, not idle.'],
   '', 'eight wastes'),
 Q(3, 'I', 'Analyze', 'medium', 'Link projects to organizational goals',
   'A site goal this year is fewer customer complaints about missing documents. Which proposed project links most directly to that goal?',
   ['Reduce forklift idle time in the yard', 'Raise uptime on a machine that makes an unrelated product', 'Reduce shipments leaving without a complete inspection record', 'Cut office paper use by 20%'], 'c',
   ['It may save money but does not touch the complaint driver.', 'Uptime on an unrelated product does not affect these complaints.', 'This attacks the cause of the complaints named in the goal.', 'A worthwhile saving, but not tied to the stated goal.'],
   '', 'linking projects to goals'),
 Q(1, 'II', 'Apply', 'medium', 'Write a problem statement',
   'Which is the best problem statement for a Green Belt charter?',
   ['Our release process is poor and customers are unhappy.', 'In the third quarter, 960 of 12,000 shipments (8%) left without a complete inspection record; the target is under 1%.', 'We should add a second inspector to the release process.', 'Inspection records are a problem on night shift.'], 'b',
   ['It has no measure, no scope and no period.', 'It states what, how much, when and against what target, and proposes no solution.', 'This is a solution, not a problem statement.', 'It names a place but gives no size, period or target.'],
   '960 / 12,000 = 8%', 'problem statement'),
 Q(2, 'II', 'Apply', 'easy', 'SIPOC',
   'In a SIPOC for shipment release, the inspection lab that provides the inspection records is placed under which heading?',
   ['Customers', 'Process', 'Suppliers', 'Outputs'], 'c',
   ['The customers receive the shipment; the lab hands over records.', 'The process is the sequence of steps from pack to release.', 'A supplier provides inputs to the process. The records are an input.', 'Outputs are what the process produces, such as the released shipment.'],
   '', 'SIPOC'),
 Q(3, 'II', 'Evaluate', 'medium', 'Manage project scope',
   'A charter limits the project to incomplete records on shipments from the tube mill. Midway, the sponsor asks the team to add plant-wide scheduling. What is the best response?',
   ['Add it without comment so the sponsor stays happy.', 'Refuse, because the charter cannot change.', 'Discuss the change with the sponsor, record its effect on scope, time and resources, and update the charter if it is agreed.', 'Quietly work on it after hours.'], 'c',
   ['Silent scope growth is how projects miss their dates.', 'Charters can change, but through an agreed and recorded decision.', 'Scope changes are decisions with consequences. Make them visibly and in writing.', 'Hidden work does not fix the planning problem and cannot be tracked.'],
   '', 'scope management'),
 Q(1, 'III', 'Apply', 'medium', 'DPMO',
   'A check of 500 invoices, each with 5 opportunities for error, finds 40 errors. What is the DPMO?',
   ['8,000', '16,000', '80,000', '160,000'], 'b',
   ['This divides by 10 opportunities instead of 5.', 'DPMO = 40 / (500 x 5) x 1,000,000 = 16,000.', 'This is 40 / 500 per million: it forgets that each invoice has 5 opportunities.', 'This is ten times the correct value.'],
   '40 / (500 x 5) = 0.016; x 1,000,000 = 16,000', 'defects per million opportunities'),
 Q(2, 'III', 'Apply', 'medium', 'Process capability',
   'A stable process has specification limits 10.0 mm plus or minus 0.3 mm, a mean of 10.1 mm and a standard deviation of 0.05 mm. What is Cpk?',
   ['0.67', '1.33', '2.00', '2.67'], 'b',
   ['This does not match either side of the process.', 'Cpk is the smaller of (USL - mean)/(3s) = 0.2/0.15 = 1.33 and (mean - LSL)/(3s) = 0.4/0.15 = 2.67.', 'This is Cp = 0.6 / 0.3, which ignores that the process is off centre.', 'This is only the distance to the lower limit, the larger side.'],
   'Cpu = (10.3-10.1)/(3 x 0.05) = 1.33; Cpl = (10.1-9.7)/0.15 = 2.67; Cpk = 1.33', 'capability index'),
 Q(3, 'III', 'Analyze', 'medium', 'Measurement system analysis',
   'Two inspectors classify the same 20 parts as pass or fail and disagree on 6. Which statement is supported?',
   ['Each inspector is 70% accurate.', 'They agree on 70% of the parts, but agreement does not show either one is correct.', 'The measurement system is acceptable because 70% is above 50%.', 'Measurement error is 30% of the process variation.'], 'b',
   ['Accuracy needs a known reference; agreement between two people does not provide one.', 'Agreement is 14 of 20 = 70%. It says nothing about truth without a reference standard.', 'Acceptance depends on stated criteria, and 50% is not one.', 'The share of disagreements is not a share of process variation.'],
   '(20 - 6) / 20 = 70%', 'attribute agreement'),
 Q(1, 'IV', 'Apply', 'medium', 'Interpret a hypothesis test',
   'A two-sided test of mean cycle time before and after a change, with independent samples, gives p = 0.03. The team set alpha at 0.05. Which conclusion is correct?',
   ['There is a 97% probability that the change works.', 'Reject the null hypothesis: the data show evidence that the means differ.', 'There is a 3% probability that the null hypothesis is true.', 'Fail to reject, because p is above 0.01.'], 'b',
   ['A p-value is not the probability that the change works.', 'p is below alpha, so reject the null. This is evidence of a difference, not proof of cause.', 'A p-value is computed assuming the null is true; it is not the probability that the null is true.', 'The team chose alpha before the test. 0.01 was not their threshold.'],
   '0.03 < 0.05', 'p-value'),
 Q(2, 'IV', 'Analyze', 'easy', 'Correlation',
   'Over 30 weeks, the correlation between workshop humidity and the number of defects is r = 0.82. Which statement is justified?',
   ['Humidity causes the defects.', 'There is a strong positive linear association; it does not by itself show cause.', 'Reducing humidity will cut defects by 82%.', 'There is no relationship, because r is below 1.'], 'b',
   ['Association does not prove cause; other factors may move with humidity.', 'r = 0.82 is a strong positive linear association. Cause needs more evidence.', 'r is not a percentage reduction.', 'An r of 0.82 is strong. It need not be 1 to matter.'],
   '', 'correlation'),
 Q(3, 'IV', 'Apply', 'easy', 'Pareto analysis',
   'Defect counts are A 45, B 25, C 15, D 10 and E 5 (total 100). What is the cumulative percentage after the two largest categories?',
   ['45%', '70%', '85%', '25%'], 'b',
   ['This is category A alone.', '(45 + 25) / 100 = 70%.', 'This is the cumulative share after three categories.', 'This is category B alone.'],
   '(45 + 25) / 100 = 0.70', 'Pareto chart'),
 Q(1, 'V', 'Evaluate', 'medium', 'Judge a pilot',
   'A pilot on one shift cut defects from 8% to 4%. The pilot shift also happened to have an unusually experienced crew. What is the best next step?',
   ['Roll out to every shift now.', 'Claim that the change caused the drop.', 'Repeat or extend the pilot on another shift, or compare against a control, to separate the change from the crew.', 'Drop the idea because the crew explains everything.'], 'c',
   ['The result may not carry over to other crews.', 'Crew experience is a competing explanation, so cause is not established.', 'A second shift or a control isolates the change from the crew effect.', 'The crew may explain some of it, not necessarily all. The evidence is unresolved, not negative.'],
   '', 'pilot evaluation'),
 Q(2, 'V', 'Apply', 'easy', 'FMEA risk priority number',
   'A failure mode is scored severity 8, occurrence 3 and detection 5. What is its risk priority number?',
   ['16', '120', '240', '15'], 'b',
   ['This adds the three scores.', 'RPN = severity x occurrence x detection = 8 x 3 x 5 = 120.', 'This uses a detection score of 10.', 'This multiplies only occurrence and detection.'],
   '8 x 3 x 5 = 120', 'FMEA'),
 Q(3, 'V', 'Understand', 'easy', 'Mistake-proofing',
   'Which is an example of mistake-proofing (poka-yoke)?',
   ['A poster reminding staff to check orientation', 'A fixture that accepts the part only in the correct orientation', 'Retraining on the work instruction', 'A second person who inspects every part'], 'b',
   ['A poster depends on memory.', 'The design makes the error impossible or immediately obvious.', 'Training depends on people remembering.', 'Inspection catches errors after they occur; it does not prevent them.'],
   '', 'poka-yoke'),
 Q(1, 'VI', 'Apply', 'medium', 'React to a control chart signal',
   'An individuals chart shows one point beyond the upper control limit; all other points look random. What should you do first?',
   ['Retune the whole process to a new target.', 'Look for a special cause tied to that point.', 'Widen the control limits.', 'Ignore it, because one point is not a trend.'], 'b',
   ['Adjusting a stable process in response to one signal adds variation.', 'A point beyond the limit signals a likely special cause. Investigate what was different then.', 'Widening limits hides signals instead of explaining them.', 'A point beyond a control limit is a signal on its own.'],
   '', 'control chart rules'),
 Q(2, 'VI', 'Analyze', 'medium', 'Stability and capability',
   'A process is in statistical control but has Cpk = 0.8 against a customer requirement of 1.33. Which statement is true?',
   ['It is stable but not capable; improvement must reduce variation or recentre it.', 'It is capable because it is in control.', 'It is not stable because Cpk is low.', 'Nothing can be said without more samples.'], 'a',
   ['Control means predictable; capability compares the spread with the requirement.', 'Being in control does not make a process meet the requirement.', 'Stability and capability are different questions.', 'The data given already show stable and short of the requirement.'],
   '0.8 < 1.33', 'stability vs capability'),
 Q(3, 'VI', 'Create', 'medium', 'Control plan',
   'Which element belongs in a control plan?',
   ['A list of brainstormed possible causes', 'A reaction plan that names the trigger and who acts', 'The project charter signatures', 'The baseline DPMO only'], 'b',
   ['Brainstormed causes belong to the Analyze phase.', 'A control plan says what to monitor and what to do, and who does it, when a signal appears.', 'Charter signatures belong to Define.', 'A baseline is useful context, but a plan needs monitoring and reaction.'],
   '', 'control plan'),
]

def checks():
    assert round(40 / (500 * 5) * 1e6) == 16000
    assert round(min((10.3 - 10.1) / (3 * .05), (10.1 - 9.7) / (3 * .05)), 2) == 1.33
    assert 8 * 3 * 5 == 120 and (45 + 25) / 100 == .7 and (20 - 6) / 20 == .7 and 960 / 12000 == .08
    fam = [i['family'] for i in ITEMS]; assert len(set(fam)) == len(fam) == 18
    for i in ITEMS:
        assert len(i['options']) == 4 and i['correct'] in [o['id'] for o in i['options']]
        # simple guard against position-dependent keys
    from collections import Counter
    pos = Counter('abcd'[[o['id'] for o in i['options']].index(i['correct'])] for i in ITEMS); print('key positions', dict(pos))
checks()
