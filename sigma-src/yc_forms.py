"""Ready-made table forms for exercises that have a fixed shape. Applied to the lesson dicts by slug.
kinds:  cols = columns with several blank rows (SIPOC style)
        rows = labelled rows, one entry each
        table = named columns, N blank rows, optional computed column (rpn)"""
FORMS = {
 'voice-of-the-customer-to-ctq': dict(form=dict(kind='table', caption='Your CTQ. One row is enough, two is better.', cols=['Customer need (in their words)', 'What you can measure', 'Limit', 'How it would be measured'], rows=2, req=1)),
 'choosing-projects-and-people': dict(form=dict(kind='table', caption='Your stakeholder table. Name the project idea first.', head=[('project', 'Project idea')], cols=['Stakeholder', 'How they are affected', 'How they could help', 'How they could block'], rows=3, req=3)),
 'the-project-charter': dict(form=dict(kind='rows', caption='Your charter, short form. Invented numbers are fine.', rows=[('problem', 'Problem statement', 'What is wrong, where, since when, how big, what it costs. No cause or solution.'), ('goal', 'Goal', 'A measure, a target and a date.'), ('scope', 'Scope', 'What is in, and what is out.'), ('benefit', 'Business benefit', 'Why it matters, in money, time or risk.')])),
 'planning-the-work': dict(form=dict(kind='table', caption='Your task list. Seven rows. Dependencies: the task number it waits for.', cols=['Task', 'Days', 'Waits for task no.'], rows=7, req=6, tail=[('critical', 'Critical path (task numbers) and total days')])),
 'deciding-together': dict(form=dict(kind='rows', caption='Your meeting minutes.', rows=[('decision', 'Decision', 'What the team agreed.'), ('a1', 'Action 1: what, who, by when', ''), ('a2', 'Action 2: what, who, by when', ''), ('a3', 'Action 3: what, who, by when', ''), ('next', 'Next meeting', 'Date and purpose.')])),
 'collecting-data-you-can-trust': dict(form=dict(kind='rows', caption='Your data collection plan.', rows=[('what', 'What to measure', ''), ('def', 'Operational definition', 'Exactly what counts, so two people get the same answer.'), ('source', 'Data source', ''), ('method', 'Method', 'Check sheet, survey, automatic capture, and so on.'), ('freq', 'Frequency and sample', 'How often, how many.'), ('who', 'Who collects, and who reviews', '')])),
 'finding-waste-and-failure-risk': dict(form=dict(kind='table', caption='Your FMEA. Scores run from 1 to 10. The RPN is worked out for you.', cols=['Failure mode', 'Severity (S)', 'Occurrence (O)', 'Detection (D)'], rows=3, req=3, calc='rpn', numeric=[1, 2, 3], tail=[('first', 'Which would you act on first, and why?')])),
 'finding-the-root-cause': dict(form=dict(kind='table', caption='Your chain of whys. Start from the problem and go at least four deep.', head=[('problem', 'The problem')], cols=['Why?', 'Because...', 'Evidence you would want'], rows=5, req=4, rowlabel='Why', tail=[('cause', 'The cause you could act on')])),
 'corrective-action': dict(form=dict(kind='rows', caption='Your corrective action.', head=[('problem', 'The problem')], rows=[('contain', 'Containment', 'What you do now, to protect the customer.'), ('permanent', 'Permanent action', 'What removes the cause.'), ('verify', 'Verification', 'How you check the action was done.'), ('validate', 'Validation', 'How you show that it worked.')])),
 'preventive-action': dict(form=dict(kind='rows', caption='Your preventive action.', rows=[('failure', 'Possible failure', ''), ('action', 'Preventive action', ''), ('strength', 'Strength', 'Remove, make hard, make obvious, detect or remind. Pick one.'), ('check', 'How you will check it worked', '')])),
 'improvement-techniques': dict(form=dict(kind='rows', caption='Your PDCA cycle.', rows=[('idea', 'Improvement idea', ''), ('plan', 'Plan', 'The small change, the measure, and your prediction.'), ('do', 'Do', 'Where, with whom, for how long.'), ('check', 'Check', 'What you will compare, and with what.'), ('act', 'Act', 'What you will do if it worked, and if it did not.')])),
 'keeping-the-gain': dict(form=dict(kind='rows', caption='Your control plan.', rows=[('what', 'What is measured', ''), ('freq', 'How often', ''), ('limit', 'Limit or rule for action', ''), ('react', 'Reaction when it is out', 'What to do, and who is told.'), ('owner', 'Owner', '')])),
}
def apply(lessons):
    for l in lessons:
        f = FORMS.get(l['slug'])
        if f: l.update(f)
