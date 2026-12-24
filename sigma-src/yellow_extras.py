"""Yellow Belt supporting pages: start here, project, facilitator guide, reference, manual, workbook. Original wording; simulated Prairie Works data."""
import html, re
from yc_base import tbl, ul, ol, p, h, SIM, E
import shipments as SH

NOTICE_MIN = 'All data on these pages is simulated for the fictional manufacturer Prairie Works. It does not come from any real employer or site.'

# ------------------------------------------------------------------ small SVGs
def pareto_svg(labels, counts):
    tot = sum(counts); W, H = 440, 230; x0, y0, bw = 50, 20, 70
    ymax = max(counts) * 1.25
    out = '<svg viewBox="0 0 %d %d" class="ss-svg" role="img" aria-label="Pareto chart of documentation defects">' % (W, H)
    out += '<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="#888"/><line x1="%d" y1="%d" x2="%d" y2="%d" stroke="#888"/>' % (x0, y0, x0, H - 40, x0, H - 40, W - 30, H - 40)
    cum = 0; pts = []
    for i, (l, c) in enumerate(zip(labels, counts)):
        x = x0 + 12 + i * (bw + 12); hh = (H - 60) * c / ymax; y = H - 40 - hh
        out += '<rect x="%d" y="%.1f" width="%d" height="%.1f" fill="#c9a24a"/><text x="%d" y="%.1f" font-size="11" text-anchor="middle" fill="currentColor">%d</text>' % (x, y, bw, hh, x + bw / 2, y - 4, c)
        out += '<text x="%d" y="%d" font-size="10" text-anchor="middle" fill="currentColor">%s</text>' % (x + bw / 2, H - 25, html.escape(l))
        cum += c
    # cumulative line plotted on its own 0-100% scale
    cum = 0; pts = []
    for i, c in enumerate(counts):
        cum += c; x = x0 + 12 + i * (bw + 12) + bw / 2; y = H - 40 - (H - 60) * cum / tot; pts.append((x, y, 100 * cum / tot))
    out += '<polyline fill="none" stroke="#7fc08f" stroke-width="2" points="%s"/>' % ' '.join('%.1f,%.1f' % (a, b) for a, b, _ in pts)
    for a, b, v in pts: out += '<circle cx="%.1f" cy="%.1f" r="3" fill="#7fc08f"/><text x="%.1f" y="%.1f" font-size="10" fill="#7fc08f" text-anchor="middle">%.0f%%</text>' % (a, b, a, b - 6, v)
    out += '<text x="12" y="%d" font-size="10" fill="currentColor" transform="rotate(-90 12 %d)">Count (bars), running %% (line)</text></svg>' % (H // 2 + 40, H // 2 + 40)
    return out

def flow_svg(steps, label):
    W = 120 * len(steps) + 20; out = '<svg viewBox="0 0 %d 90" class="ss-svg" role="img" aria-label="%s">' % (W, html.escape(label))
    for i, s in enumerate(steps):
        x = 10 + i * 120
        out += '<rect x="%d" y="22" width="100" height="46" rx="4" fill="none" stroke="currentColor"/><text x="%d" y="48" font-size="11" text-anchor="middle" fill="currentColor">%s</text>' % (x, x + 50, html.escape(s))
        if i < len(steps) - 1: out += '<line x1="%d" y1="45" x2="%d" y2="45" stroke="currentColor"/><polygon points="%d,45 %d,41 %d,49" fill="currentColor"/>' % (x + 100, x + 118, x + 119, x + 112, x + 112)
    return out + '</svg>'

# ------------------------------------------------------------------ start here
DIAG = [
    ('What percentage is 18 out of 120?', [('a', '15%'), ('b', '18%'), ('c', '0.15%')], 'a', 'percent', 'defects-and-defective-units'),
    ('What is the mean of 4, 6, 8 and 12?', [('a', '7.5'), ('b', '8'), ('c', '30')], 'a', 'mean', 'centre-and-spread'),
    ('There were 3 defects in 60 units. How many defects per 100 units?', [('a', '5'), ('b', '3'), ('c', '20')], 'a', 'ratios', 'six-sigma-metrics'),
    ('Which is the largest number?', [('a', '0.07'), ('b', '0.075'), ('c', '0.0075')], 'b', 'decimals', 'defects-and-defective-units'),
    ('A table lists dents 28, scratches 46, burrs 14. Which has the biggest count?', [('a', 'Dents'), ('b', 'Scratches'), ('c', 'Burrs')], 'b', 'reading a table or chart', 'the-seven-basic-quality-tools'),
    ('What is 15% of 800?', [('a', '120'), ('b', '12'), ('c', '85')], 'a', 'percent of a number', 'defects-and-defective-units'),
    ('A task takes 45 minutes, three times a day, for five days. How many hours is that?', [('a', '11.25'), ('b', '675'), ('c', '22.5')], 'a', 'unit conversion', 'waste-and-flow'),
    ('A rate falls from 20% to 15%. By what share of the original rate did it fall?', [('a', '25%'), ('b', '5%'), ('c', '75%')], 'a', 'relative change', 'the-project-charter'),
]
def start_here(lurl, lessons_by_part):
    q = ''
    for i, (t, items, key, topic, les) in enumerate(DIAG):
        q += '<fieldset class="ss-q" data-key="%s" data-topic="%s" data-href="%s"><legend>%d. %s</legend>%s</fieldset>' % (key, E(topic), lurl[les], i + 1, E(t), ''.join('<label><input type="radio" name="dq%d" value="%s"> %s</label>' % (i, v, E(x)) for v, x in items))
    body = p('Before you start, here is what the course expects and how long it takes.')
    body += h('Prior knowledge check (optional, about 5 minutes)') + p('Eight short questions on arithmetic and reading tables. They are not part of any practice exam. Nothing is stored. The result lists the lessons that revisit the skills you missed.') + '<div class="ss-diag">' + q + '<div class="ss-acts"><button type="button" class="btn btn-solid ss-sm" id="diag-check">Check my answers</button></div><div id="diag-out" role="status" aria-live="polite"></div></div>'
    tot = 0; wk = ''
    for name, ls in lessons_by_part:
        m = sum(l['minutes'] for l in ls); tot += m
        wk += '<tr><th scope="row">%s</th><td>%d</td><td>%s</td></tr>' % (E(name), m, '; '.join('<a href="%s">%s</a>' % (l['url'], E(l['title'])) for l in ls))
    body += h('Study plan') + p('Estimated study time is calculated from the activities in each lesson (reading, worked example, practice, check). Your time will differ. At about two hours a week, the lessons take roughly %d weeks, plus about two hours for the project.' % round(tot / 120 + 0.49)) \
        + '<table class="ss-tab"><caption>Lesson time by part (minutes)</caption><thead><tr><th scope="col">Part</th><th scope="col">Minutes</th><th scope="col">Lessons</th></tr></thead><tbody>%s<tr><th scope="row">Total</th><td>%d</td><td></td></tr></tbody></table>' % (wk, tot)
    body += ul('Do one or two lessons a sitting. Do the prediction first, even if you are unsure.', 'Revisit the review prompt at the end of each lesson a week later.', 'Do the workplace assignments with real data from your own area.', 'Start the project once you have finished Part III (Measure).')
    return 'Start here', body

# ------------------------------------------------------------------ project
def project(lurl):
    labels = ['Record missing', 'Record unsigned', 'Quantity wrong', 'Label wrong']; counts = SH.S['by']; tot = sum(counts)
    run = 0; rows = []
    for l, c in zip(labels, counts): run += c; rows.append((l, c, '%.1f%%' % (100 * c / tot), '%.1f%%' % (100 * run / tot)))
    body = p('The Yellow Belt project is a one-page piece of work that you can show to a team leader. It is kept separate from practice scores. Use your own area, or use the Prairie Works data provided here (simulated).')
    body += h('The brief') + p('Prairie Works ships steel tube. A customer reported a shipment that arrived without its inspection record. A supervisor asks the team for a first look before anyone decides what to change. You are the Yellow Belt on the team.')
    body += h('What to submit, on one page') + ol('<b>Problem statement.</b> What is wrong, where, when, how big, and the effect. No cause and no solution.', '<b>Process map.</b> The steps from packed order to carrier pick-up, as they are done, with the step you suspect marked.', '<b>Completed check sheet.</b> With an operational definition for each check, so a teammate would count the same way.', '<b>Pareto chart.</b> From your check sheet, with the counts and the running percentage in a table beside it.', '<b>Proposed next observation.</b> What you would watch or count next, where, for how long, and what it would tell you. Say what it will not tell you.')
    body += h('Data and templates') + ul('<a href="../data/prairie-works-shipments.csv" download>Prairie Works inspection data, 200 shipments (CSV, simulated)</a>. Four checks per shipment: record present, record signed, quantity matches, label correct. A value of 1 means the check passed.', '<a href="../data/check-sheet-template.csv" download>Blank check sheet (CSV)</a>.') + p('Data shows the same case file as the lesson \u201cDefects are not defective units\u201d: 12 shipments had a problem and 15 defects were found in all.')
    body += h('Scoring: 100 points') + '<table class="ss-tab"><caption>Project rubric</caption><thead><tr><th scope="col">Criterion</th><th scope="col">Full (17 to 20)</th><th scope="col">Partial (9 to 16)</th><th scope="col">Weak (0 to 8)</th></tr></thead><tbody>' + ''.join('<tr><th scope="row">%s (20)</th><td>%s</td><td>%s</td><td>%s</td></tr>' % tuple(E(x) for x in r) for r in [
        ('Problem statement', 'Says what, where, when, how many, and the effect. Uses numbers from the data. No solution or cause in it.', 'Has numbers or the effect but not both, or hints at a cause.', 'Vague wording such as \u201cpaperwork is poor\u201d, or a solution.'),
        ('Process map', 'Steps in order, as done. Start and end are clear. The suspected step is marked. Another person could follow it.', 'Mostly right but a step is missing or the start and end are unclear.', 'Only the written procedure, or a list of departments.'),
        ('Check sheet', 'Each check has a definition anyone can apply, a data source and a period. The totals add up.', 'Has the counts but the definitions are loose.', 'Counts without definitions, or totals that do not reconcile.'),
        ('Pareto chart', 'Sorted largest to smallest, running percentage correct, labelled, with a table. States what it shows without overstating.', 'Right idea with an error in sorting, labels or percentages.', 'Not sorted, or the wrong data.'),
        ('Next observation', 'Specific, feasible, says what to count and where, and what the result could and could not show.', 'Reasonable but general.', 'A solution or a vague intention to \u201cmonitor\u201d.')]) + '</tbody></table>'
    body += h('Model submission (scores 94 of 100)') + '<div class="ss-callout">'
    body += p('<b>1. Problem statement.</b> In the 200 shipments inspected from 3 to 14 March, 12 (6.0%) failed at least one of four documentation checks, with 15 defects in all. Six of the 15 (40%) were a missing inspection record. A customer received one shipment without its record. This risks a rejected delivery and a repeat shipment. (Simulated.)')
    body += '<p><b>2. Process map.</b> As observed: pack, release; the verification step is sometimes not done.</p>' + flow_svg(['Order packed', 'Verify record', 'Label', 'Release', 'Carrier signs'], 'Process map: order packed, verify record, label, release, carrier signs. The verify step is the one suspected of being skipped.') + '<p class="ss-dim">Text version: five steps in a line. The suspected step is the second one, verify record, which was not seen on an urgent order.</p>'
    body += p('<b>3. Check sheet.</b> Counts from the 200 shipments. Definitions: <i>record present</i>, an inspection record for the heat number on the order is in the packing sleeve at release. <i>Record signed</i>, the inspector\u2019s signature and date are on it. <i>Quantity matches</i>, pieces counted equal the order. <i>Label correct</i>, order number, heat number and destination match the order.')
    body += tbl('Check sheet totals (%s)' % SIM, ['Check', 'Failures', 'Tally'], [('Record present', counts[0], '|||| |'), ('Record signed', counts[1], '||||'), ('Quantity matches', counts[2], '|||'), ('Label correct', counts[3], '||'), ('All defects', tot, ''), ('Shipments with at least one defect', SH.S['defective'], '')])
    body += p('<b>4. Pareto chart.</b>') + pareto_svg(labels, counts) + tbl('Pareto table', ['Defect', 'Count', 'Share', 'Running'], rows) + p('Two checks, record present and record signed, account for two thirds of the defects (66.7%). Four checks and 200 shipments is a small sample. It points to where to look first. It does not show why.')
    body += p('<b>5. Proposed next observation.</b> For two weeks, on all three shifts, I will watch the release of every order marked urgent and note on the check sheet whether the verify step was done. I will count urgent and normal orders separately. This would show whether missing records cluster in urgent orders. It will not show why people skip the step, so I will also ask two packers what happens at release. I will check with the process owner before I start.') + '</div>'
    body += h('A borderline submission (scores 61 of 100)') + '<div class="ss-callout">'
    body += p('<b>1. Problem statement.</b> Shipments often leave with problems in the paperwork and we need to improve documentation so customers are happier.') + p('<b>2. Process map.</b> Pack \u2192 verify \u2192 release.') + p('<b>3. Check sheet.</b> Record missing 6, record not signed 4, quantity 3, label 2. Total 15.') + p('<b>4. Pareto chart.</b> A bar chart with bars in the order the checks appear on the form, and the title \u201cDefects\u201d.') + p('<b>5. Next observation.</b> Monitor shipments and train packers.') + '</div>'
    body += tbl('Score and coaching feedback', ['Criterion', 'Score', 'What would improve it'], [
        ('Problem statement', '12 / 20', 'Say how many, which period and what the effect was: for example, how many shipments out of how many, over what dates. \u201cOften\u201d and \u201chappier\u201d cannot be checked. Keep \u201cimprove documentation\u201d out of it. That is a solution.'),
        ('Process map', '11 / 20', 'It shows the written procedure, not what happens. Add the steps that are really done, the start and the end, and mark where you think a step is skipped.'),
        ('Check sheet', '12 / 20', 'The counts are right and add up to 15. Add a definition for each check so another person would count the same way, and say where the data came from and for what period.'),
        ('Pareto chart', '14 / 20', 'The counts are correct. Sort the bars from largest to smallest, add the running percentage and label the axes. Then say what it shows: two checks make up two thirds of the defects.'),
        ('Next observation', '12 / 20', '\u201cMonitor\u201d is not yet an observation, and training is a solution. Say what you will count, where, for how long, and what the result could show.'),
        ('Total', '61 / 100', 'The facts are sound. The work is not yet something a teammate could repeat. Fixing the definitions and the problem statement is the quickest way to the next band.')])
    return 'Yellow Belt project', body

# ------------------------------------------------------------------ facilitator guide
MODS = [
    ('I. Six Sigma Fundamentals', ['I'], 'Lab: Defects are not defective units, using the 200-shipment case file. Split into pairs and give each pair a different denominator change.',
     ['Which of the four measures would you quote to a customer, and which to a process owner?', 'What happens to DPMO if the inspector adds a check that never fails?', 'Where in your area is a defect counted as a defective unit?'],
     ['A defect and a defective unit are the same.', 'Every step above 95% means the line is above 95%.', 'Lean means working faster or with fewer people.', 'A role title is a ranking.'],
     'Job aid: one card with the four formulas and the question each answers.', 'Completed example: the 200-shipment inspection worked through to percent defective 6.0%, first-pass yield 94.0%, DPU 0.075 and DPMO 18,750.'),
    ('II. Define Phase', ['II'], 'Lab: write a problem statement and charter for the missing-record complaint, then draw a SIPOC in teams of three.',
     ['What does the problem statement leave out on purpose, and why?', 'Which stakeholder would you meet first, and what do you want from them?', 'What was hard about choosing the boundary of the process?'],
     ['A problem statement should say what to do about it.', 'A scoring matrix gives the right answer.', 'A SIPOC is a detailed process map.', 'More communication is always better.'],
     'Job aid: a charter checklist and a SIPOC column check (people in suppliers and customers, things in inputs and outputs, verbs in process).', 'Completed example: the charter and SIPOC for the release process.'),
    ('III. Measure Phase', ['III'], 'Lab: collect 20 release times with an operational definition, then compute centre and spread. Swap definitions with another group and compare counts.',
     ['How did your two groups\u2019 numbers differ, and what caused it?', 'Which of mean or median would you report, and why?', 'How would you know the stopwatch is good enough?'],
     ['The mean is always the typical value.', 'A precise gauge is an accurate gauge.', 'A good definition is a short one.', 'Data collected is data trusted.'],
     'Job aid: a data collection plan template with the six elements.', 'Completed example: a plan for counting late orders, with a definition and a source.'),
    ('IV. Analyze Phase', ['IV'], 'Lab: score three failure modes in an FMEA, then run a 5 Whys on the highest. Finish with a scatter plot of speed against scratches.',
     ['Which of your whys is opinion and which is evidence?', 'What is the difference between your containment and your permanent action?', 'What else could explain the pattern in the scatter plot?'],
     ['The highest RPN is always the first job.', 'Correlation shows cause.', 'Retraining is a corrective action.', 'A point outside the limits is always a mistake by an operator.'],
     'Job aid: a 5 Whys sheet with a column for evidence, and a corrective action card (what, who, when, how it will be checked).', 'Completed example: an FMEA with three failure modes and a why chain to a process cause.'),
    ('V. Improve and Control Phases', ['V'], 'Lab: draw X-bar and R limits from five subgroups and write a four-line control plan.',
     ['What would make this control plan fail in six months?', 'Who acts when a point is out, and how do they know what to do?', 'What does the cost-benefit say, and which savings are soft?'],
     ['Control limits are the customer\u2019s specification.', 'A pilot proves the solution.', 'A kaizen event ends when the room is cleaned.', 'A procedure keeps itself current.'],
     'Job aid: a one-page control plan template.', 'Completed example: the control plan for the release check, with a reaction plan.')]
def facilitator(parts, keyed_answers):
    body = p('A guide for running the Yellow Belt content in a group. Timing is calculated from the lesson activity estimates. Add ten minutes per lesson for debrief.') + p('<b>Note.</b> This page is part of a public site and is not secret. Learners can see it. If you need a closed answer key for an assessment, keep your own copy off the site. Learners see model responses inside each lesson only after they submit their work.')
    for (name, roms, lab, debr, mis, job, ex) in MODS:
        ls = [l for r in roms for pn, pl in parts if pn.startswith(r + '.') for l in pl]
        mins = sum(l['minutes'] for l in ls)
        body += h(E(name)) + p('<b>Timing.</b> About %d minutes of learner activity across %d lessons. A workshop plan: %s.' % (mins, len(ls), 'two sessions of about %d minutes each' % (round(mins / 2 + 10))) ) + p('<b>Practical.</b> ' + E(lab))
        body += '<p><b>Lessons.</b> ' + '; '.join('<a href="%s">%s</a> (%d min)' % (l['url'], E(l['title']), l['minutes']) for l in ls) + '</p>'
        body += '<p><b>Debrief questions.</b></p>' + ul(*[E(x) for x in debr]) + '<p><b>Common misconceptions.</b></p>' + ul(*[E(x) for x in mis]) + p(E(job)) + p(E(ex))
    body += h('Instructor answer key for numeric steps') + '<table class="ss-tab"><caption>Computed answers by lesson</caption><thead><tr><th scope="col">Lesson</th><th scope="col">Values</th></tr></thead><tbody>' + ''.join('<tr><th scope="row">%s</th><td>%s</td></tr>' % (E(t), E(v)) for t, v in keyed_answers) + '</tbody></table>'
    return 'Facilitator guide', body

# ------------------------------------------------------------------ reference
def reference(glossary):
    body = p('One page of formulas, a tool chooser and the glossary for the Yellow Belt course. Use it with the lessons. It is a summary, not a substitute for them.')
    body += h('Formulas') + tbl('Formulas used in the course', ['Measure', 'Formula', 'Notes'], [
        ('Process cycle efficiency', 'value-adding time / lead time', 'As a percentage'), ('Percent defective', 'defective units / units inspected', 'Count a unit once, however many defects'), ('First-pass yield', '(units \u2212 defective units) / units', 'Only if first inspection, no rework before the check'),
        ('DPU', 'defects / units', 'Defects, not defective units'), ('DPMO', 'defects / (units \u00d7 opportunities) \u00d7 1,000,000', 'Define opportunities the same way each time'), ('Rolled throughput yield', 'product of the step yields', 'Steps treated as independent'),
        ('Mean', 'sum of values / count', ''), ('Sample standard deviation', 'square root of [sum of (value \u2212 mean) squared / (n \u2212 1)]', ''), ('RPN', 'severity \u00d7 occurrence \u00d7 detection', 'Scales agreed beforehand'),
        ('Correlation, slope', 'r from \u22121 to +1; slope = change in y per unit of x', 'Not proof of cause'), ('X-bar limits (n = 5)', 'grand mean \u00b1 0.577 \u00d7 average range', 'Constant A2 for subgroups of five'), ('R chart upper limit (n = 5)', '2.114 \u00d7 average range', 'Constant D4'), ('Payback', 'cost / saving per period', 'State whether savings are hard or soft')])
    body += h('Which tool answers which question') + tbl('Tool chooser', ['Question', 'Tool'], [
        ('What are the steps, and where do they differ from the procedure?', 'Process map or flowchart'), ('Who supplies and who receives, and where does it start and end?', 'SIPOC'), ('Which few problems matter most?', 'Pareto chart'), ('How often does something happen?', 'Check sheet'),
        ('What happens over time? Is there a pattern?', 'Run chart'), ('Do two measures move together?', 'Scatter diagram'), ('How is the data spread?', 'Histogram'), ('What could cause it?', 'Cause-and-effect diagram, 5 Whys'),
        ('What could go wrong, and which matters most?', 'FMEA'), ('Is the measuring good enough?', 'Gauge R&R'), ('Is a change real or chance?', 'Hypothesis test'), ('Is the process stable and is the gain holding?', 'Control chart')])
    body += h('Glossary') + '<dl>' + ''.join('<dt><b>%s</b></dt><dd>%s</dd>' % (E(a), E(b)) for a, b in sorted(glossary.items(), key=lambda kv: kv[0].lower())) + '</dl>'
    body += h('Sources') + ul('Ramu, G. (ed.), <i>The ASQ Certified Six Sigma Yellow Belt Handbook</i>, 2nd edition, ASQ Quality Press, 2022. Used as a reference for coverage. Nothing here is copied from it.', 'ASQ, <i>Certified Six Sigma Yellow Belt (CSSYB) body of knowledge insert</i>, https://asq.org/cert/resource/pdf/certification/cssyb-cert-insert.pdf, accessed 24 December 2026. Used to confirm the structure and section codes of the outline only. The insert does not print a year for the body of knowledge, so none is stated here.') + p('Six Sigma Sensei is an independent learning resource from Praise Koobee. ASQ does not sponsor or endorse this programme. Completion does not confer ASQ certification.')
    return 'Reference and glossary', body

# ------------------------------------------------------------------ manual and workbook
def _strip_predict(s):
    s = re.sub(r'<fieldset class="ss-q">.*?</fieldset>', '', s, flags=re.S)
    s = re.sub(r'<div id="lab-revealed".*?</div>', '', s, flags=re.S)
    s = re.sub(r'<p class="ss-acts">.*?</p>', '', s, flags=re.S)
    s = re.sub(r'</?section[^>]*>', '', s)
    return s
def manual(parts, content_of):
    body = p('All Yellow Belt lessons in one page, in order, without the interactive parts. Print it or save it as a PDF from your browser. The practice steps, solutions and retrieval checks are in the lessons themselves.')
    n = 0
    for name, ls in parts:
        body += '<h2>%s</h2>' % E(name)
        for l in ls:
            n += 1; c = content_of(l['id'])
            body += '<article class="ss-man"><h3>%d. %s</h3>%s%s</article>' % (n, E(l['title']), _strip_predict(c['learn']).replace('<h2>', '<h4>').replace('</h2>', '</h4>'), _strip_predict(c['example']).replace('<h2>', '<h4>').replace('</h2>', '</h4>'))
    return 'Learner manual', body
def workbook(parts, content_of):
    body = p('Print this page. Write by hand or save it to a file and type into it. It collects the write-up prompts and workplace assignments, without answers.')
    n = 0
    for name, ls in parts:
        body += '<h2>%s</h2>' % E(name)
        for l in ls:
            n += 1; c = content_of(l['id'])
            body += '<article class="ss-wb"><h3>%d. %s</h3><p><b>Practice write-up.</b> %s</p><div class="ss-lines"></div><p><b>Workplace assignment.</b> %s</p><div class="ss-lines"></div><p><b>Review a week later.</b> %s</p><div class="ss-lines short"></div></article>' % (n, E(l['title']), c['write_prompt'], c['assign'], c['review'])
    return 'Printable workbook', body
