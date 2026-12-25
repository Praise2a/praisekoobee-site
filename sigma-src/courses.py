"""Single authoritative curriculum for Six Sigma Sensei. Pages, progress, counts and reports all read this.
Source facts (handbook chapter titles, printed page numbers) come from the private source check, not copied text.
A section 'code' is shown only where the Body of Knowledge numbering was seen in the supplied handbook; never invent one.
"""
V = 'preview-0.1'   # content version, stored with every submission

def largest_remainder(counts, total=250):
    s = sum(counts); raw = [c * total / s for c in counts]; fl = [int(r) for r in raw]
    rem = sorted(range(len(counts)), key=lambda i: (-(raw[i] - fl[i]), i))   # ties in domain order
    for i in rem[:total - sum(fl)]: fl[i] += 1
    return fl

LESSON_ID = 'green.iii-a.map-release'

BELTS = [
 dict(id='yellow', name='Yellow Belt', slug='yellow-belt', colour='#E3C14B', tag='Recognize, measure and contribute',
  role='Contribute to an improvement team: collect data, read basic charts, escalate when evidence is thin.',
  product='A one-page problem statement, process map, check sheet, Pareto chart and a proposed next observation.',
  audience='Operators, supervisors, analysts and new team members.',
  prereq='Basic arithmetic. No statistics background.', maths='Percentages, ratios and reading simple charts.', project='Supports a project led by someone else.',
  bok='2022 CSSYB (public insert; to be re-checked)', insert=[20, 14, 15, 17, 14], source='Ramu (ed.), The ASQ Certified Six Sigma Yellow Belt Handbook, 2nd ed., 2022',
  domains=[('I', 'Six Sigma Fundamentals'), ('II', 'Define Phase'), ('III', 'Measure Phase'), ('IV', 'Analyze Phase'), ('V', 'Improve and Control Phases')]),
 dict(id='green', name='Green Belt', slug='green-belt', colour='#4E9A62', tag='Lead a bounded improvement project',
  role='Lead a bounded DMAIC project in your own area, alongside a day job.',
  product='A DMAIC project file: charter, measurement check, baseline, verified or unresolved causes, pilot recommendation, financial assumptions and a reaction plan with owners.',
  audience='Project leads and process owners.',
  prereq='Yellow Belt knowledge or the statistics refresher in this course.', maths='Descriptive statistics, simple probability, confidence intervals and comparing two proportions or means.', project='Leads one project end to end.',
  bok='2022 CSSGB (public insert; to be re-checked)', insert=[11, 20, 20, 18, 16, 15], source='Munro, Ramu and Zrymiak (eds.), The ASQ Certified Six Sigma Green Belt Handbook, 3rd ed., 2022',
  domains=[('I', 'Overview: Six Sigma and the Organization'), ('II', 'Define Phase'), ('III', 'Measure Phase'), ('IV', 'Analyze Phase'), ('V', 'Improve Phase'), ('VI', 'Control Phase')]),
 dict(id='black', name='Black Belt', slug='black-belt', colour='#15130F', tag='Make and defend technical decisions',
  role='Lead complex projects, choose and defend a statistical method, and coach Green Belts.',
  product='A technical review pack: reproducible analysis, experimental plan, limitations, control strategy and a one-page executive recommendation.',
  audience='Experienced project leads.',
  prereq='A completed improvement project. Comfort with a spreadsheet or statistical script.', maths='Regression, designed experiments, power and sample size, non-normal data.', project='Leads complex or cross-functional projects and coaches others.',
  bok='2022 CSSBB (public insert; to be re-checked)', insert=[12, 12, 15, 20, 25, 22, 21, 17, 6], source='McShane-Vaughn (ed.), The ASQ Certified Six Sigma Black Belt Handbook, 4th ed., 2022',
  domains=[('I', 'Organization-Wide Planning and Deployment'), ('II', 'Organizational Process Management and Measures'), ('III', 'Team Management'), ('IV', 'Define'), ('V', 'Measure'), ('VI', 'Analyze'), ('VII', 'Improve'), ('VIII', 'Control'), ('IX', 'Design for Six Sigma Framework and Methodologies')]),
 dict(id='master', name='Master Black Belt', slug='master-black-belt', colour='#B4332E', tag='Design deployment and coach leaders',
  role='Design a deployment, manage a project portfolio, train and coach belts, and review technical work.',
  product='A deployment plan with a portfolio defence, a coaching plan, a technical critique and a 90-day learning-transfer check, plus four written performance tasks.',
  audience='Senior practitioners, deployment leaders and coaches.',
  prereq='Black Belt knowledge and experience coaching others.', maths='Advanced data management and analytic methods, selection of method under constraints.', project='Designs the programme and reviews other people\'s projects.',
  bok='2018 CMBB (public insert; the supplied handbook is dated 2012, see source check)', insert=[20, 20, 15, 10, 10, 25], source='Kubiak, The Certified Six Sigma Master Black Belt Handbook, 2012 (supplied copy)',
  domains=[('I', 'Enterprise-wide Planning'), ('II', 'Organizational Competencies for Deployment'), ('III', 'Project Portfolio Management'), ('IV', 'Training Design and Delivery'), ('V', 'Coaching and Mentoring Responsibilities'), ('VI', 'Advanced Data Management and Analytic Methods')]),
]
TOTALS = {'yellow': 80, 'green': 100, 'black': 150, 'master': 100}   # scored questions on ASQ's public insert for each belt
for b in BELTS:
    b['alloc'] = list(b['insert'])          # a full practice attempt uses the insert's topic counts (Praise's decision 2026-12-24 21:06 UTC)
    b['bank_target'] = [3 * x for x in b['alloc']]   # three full attempts without a repeated question
    assert sum(b['alloc']) == TOTALS[b['id']] and len(b['alloc']) == len(b['domains'])
# Green Belt topic outline: handbook chapter titles only. Code shown only where seen in the book (III.A).
GREEN_SECTIONS = {   # codes confirmed against the public ASQ CSSGB insert (2026-12-24); chapter numbers from the handbook contents pages
 'I':  [('A', 'Six Sigma and Organizational Goals', 'Handbook chapter 1'), ('B', 'Lean Principles in the Organization', 'Handbook chapter 2'), ('C', 'Design for Six Sigma (DFSS) Methodologies', 'Handbook chapter 3')],
 'II': [('A', 'Project Identification', 'Handbook chapter 4'), ('B', 'Voice of the Customer (VOC)', 'Handbook chapter 5'), ('C', 'Project Management Basics', 'Handbook chapter 6'),
        ('D', 'Management and Planning Tools', 'Handbook chapter 7'), ('E', 'Business Results for Projects', 'Handbook chapter 8'), ('F', 'Team Dynamics and Performance', 'Handbook chapter 9')],
 'III': [('A', 'Process Analysis and Documentation', 'Handbook chapter 10, printed pages 168 to 181'), ('B', 'Probability and Statistics', 'Handbook chapter 11'), ('C', 'Statistical Distributions', 'Handbook chapter 12'),
         ('D', 'Collecting and Summarizing Data', 'Handbook chapter 13'), ('E', 'Measurement System Analysis (MSA)', 'Handbook chapter 14'), ('F', 'Process and Performance Capability', 'Handbook chapter 15')],
 'IV': [('A', 'Exploratory Data Analysis', 'Handbook chapter 16'), ('B', 'Hypothesis Testing', 'Handbook chapter 17'), ('C', 'Additional Analysis Methods', 'Handbook chapter 18')],
 'V':  [('A', 'Design of Experiments (DoE)', 'Handbook chapter 19'), ('B', 'Implementation Planning', 'Handbook chapter 20'), ('C', 'Lean Tools', 'Handbook chapter 21')],
 'VI': [('A', 'Statistical Process Control (SPC)', 'Handbook chapter 22'), ('B', 'Sustain Improvements', 'Handbook chapter 23'), ('C', 'Lean Tools for Process Control', 'Handbook chapter 24 (total productive maintenance and visual factory)')],
}
# Black Belt sections: codes and titles from the public ASQ CSSBB insert; chapter numbers from the handbook contents pages.
BLACK_SECTIONS = {
 'I': [('A', 'Organization-wide Considerations', 'Handbook chapter 1'), ('B', 'Leadership', 'Handbook chapter 2')],
 'II': [('A', 'Impact on Stakeholders', 'Handbook chapter 3'), ('B', 'Benchmarking', 'Handbook chapter 4'), ('C', 'Business Measures', 'Handbook chapter 5')],
 'III': [('A', 'Team Formation', 'Handbook chapter 6'), ('B', 'Team Facilitation', 'Handbook chapter 7'), ('C', 'Team Dynamics', 'Handbook chapter 8'), ('D', 'Team Training', 'Handbook chapter 9')],
 'IV': [('A', 'Voice of the Customer', 'Handbook chapter 10'), ('B', 'Business Case', 'Handbook chapter 11'), ('C', 'Project Management (PM) Tools', 'Handbook chapter 12'), ('D', 'Analytical Tools', 'Handbook chapter 13')],
 'V': [('A', 'Process Characteristics', 'Handbook chapter 14'), ('B', 'Data Collection', 'Handbook chapter 15'), ('C', 'Measurement Systems', 'Handbook chapter 16'), ('D', 'Basic Statistics', 'Handbook chapter 17'), ('E', 'Probability', 'Handbook chapter 18'), ('F', 'Process Capability', 'Handbook chapter 19')],
 'VI': [('A', 'Measuring and Modeling Relationships Between Variables', 'Handbook chapter 20'), ('B', 'Hypothesis Testing', 'Handbook chapter 21'), ('C', 'Risk Analysis and Management', 'Handbook chapter 22'), ('D', 'Additional Analysis Methods', 'Handbook chapter 23')],
 'VII': [('A', 'Design of Experiments (DOE)', 'Handbook chapter 24'), ('B', 'Lean Methods', 'Handbook chapter 25'), ('C', 'Implementation', 'Handbook chapter 26')],
 'VIII': [('A', 'Statistical Process Control (SPC)', 'Handbook chapter 27'), ('B', 'Other Controls', 'Handbook chapter 28'), ('C', 'Maintain Controls', 'Handbook chapter 29'), ('D', 'Sustain Improvements', 'Handbook chapter 30')],
 'IX': [('A', 'Common DFSS Methodologies', 'Handbook chapter 31'), ('B', 'Design for X (DFX)', 'Handbook chapter 32'), ('C', 'Robust Designs', 'Handbook chapter 33')],
}
MASTER_SECTIONS = {   # codes confirmed against the public ASQ CMBB insert; chapter numbers from the supplied 2012 handbook contents pages
 'I':   [('A', 'Strategic Plan Development', 'Handbook chapter 1'), ('B', 'Strategic Plan Alignment', 'Handbook chapter 2'), ('C', 'Infrastructure Elements of Improvement Systems', 'Handbook chapter 3'),
         ('D', 'Improvement Methodologies', 'Handbook chapter 4'), ('E', 'Opportunities for Improvement', 'Handbook chapter 5'), ('F', 'Pipeline Management', 'Handbook chapter 6')],
 'II':  [('A', 'Organizational Design', 'Handbook chapter 7'), ('B', 'Executive and Team Leadership Roles', 'Handbook chapter 12'), ('C', 'Organizational Challenges', 'Handbook chapter 11'),
         ('D', 'Organizational Change Management', 'Handbook chapter 8'), ('E', 'Organizational Feedback', 'Handbook chapter 10'), ('F', 'Organizational Performance Metrics', 'Handbook chapter 9')],
 'III': [('A', 'Project Management Principles and Life Cycle', 'Handbook chapter 14'), ('B', 'Project Portfolio Infrastructure and Management', 'Handbook chapters 13, 14 and 15'), ('C', 'Project Portfolio Financial Tools', 'Handbook chapter 16')],
 'IV':  [('A', 'Training Needs Analysis', 'Handbook chapter 17'), ('B', 'Training Plan Elements', 'Handbook chapter 18'), ('C', 'Training Materials and Curriculum Development', 'Handbook chapter 19'), ('D', 'Training Program Effectiveness', 'Handbook chapter 20')],
 'V':   [('A', 'Executives and Champions', 'Handbook chapter 21'), ('B', 'Teams and Individuals', 'Handbook chapters 22 and 23')],
 'VI':  [('A', 'Measurement Systems Analysis, Process Capability, and Control', 'Handbook chapters 24 and 27'), ('B', 'Measuring and Modeling Relationships Between Variables', 'Handbook chapter 25'), ('C', 'Design of Experiments (DOE)', 'Handbook chapter 26'),
         ('D', 'Data Management and Analytics', 'Insert only; the 2012 handbook predates this topic'), ('E', 'Design for Six Sigma (DFSS)', 'Handbook chapter 4 (DFSS tools)')],
}
# Sections for belts other than Green: only where a model lesson sits. Everything else is 'in preparation'.
OTHER_SECTIONS = {
 # yellow: generated from yellow_course.py below
}
LESSONS = {   # section key -> list of written lessons
 ('yellow', 'I', 'A'): [dict(id='yellow.i-a.variation-customer', slug='variation-and-the-customer', title='Variation and the customer', level='Understand', minutes=35, kind='lab',
      summary='Explain, with a number, how less spread helps a customer, and tell spread from average.')],
 ('black', 'VII', 'A'): [dict(id='black.vii.interaction', slug='when-an-average-hides-a-risk', title='When an average hides a rollout risk', level='Evaluate', minutes=55, kind='lab',
      summary='Read an interaction plot, test a rollout claim against replicated data, and write a defensible recommendation.')],
 ('master', 'III', 'B'): [dict(id='master.iii.pb3-portfolio', slug='portfolio-under-a-capacity-limit', title='Portfolio under a capacity limit', level='Evaluate', minutes=90, kind='lab',
      summary='Performance lab PB-3: choose a portfolio, defend it to a steering committee and revise the plan.')],
 ('green', 'III', 'A'): [dict(id=LESSON_ID, slug='map-the-release-process', title='Map the release process', level='Create', minutes=40,
      summary='Draw the route an urgent order really took, compare it with the written procedure, and propose a decision point.')],
}
import yellow_course as _YC, green_course as _GC
for _k, _v in _GC.lessons().items(): LESSONS.setdefault(_k, []).extend(_v)
import black_course as _BC
import master_course as _MC
for _k, _v in _MC.lessons().items(): LESSONS.setdefault(_k, []).extend(_v)
for _k, _v in _BC.lessons().items(): LESSONS.setdefault(_k, []).extend(_v)
for _k, _v in _YC.lessons().items(): LESSONS.setdefault(_k, []).extend(_v)
for _rom, _secs in _YC.sections().items(): OTHER_SECTIONS[('yellow', _rom)] = _secs
def section_slug(title):
    import re
    return re.sub(r'[^a-z0-9]+', '-', title.lower()).strip('-')
