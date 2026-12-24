#!/usr/bin/env python3
"""Builds the DRAFT Sigma Sensei landing (Six Sigma belt training outline) at <root>/sigma-sensei/index.html.
Chrome (head, menu, footer) is copied from /learning-hub/. Not wired into the menu or sitemap: preview only.
Run:  python3 -I nav-src/build_sigma.py praisekoobee-github-pages
Working title 'Sigma Sensei' is Claude's suggestion and not confirmed; change TITLE below.
"""
import sys, os, re, html
ROOT = sys.argv[1] if len(sys.argv) > 1 else 'praisekoobee-github-pages'
TITLE = 'Sigma Sensei'
E = html.escape

LS = '/lean-sensei/'
BELTS = [
 dict(id='yellow', name='Yellow Belt', tag='Understand and support', who='Team members, supervisors and engineers who will sit on an improvement project, collect data for it, or work in a process that is being changed.',
  after='You can read a process map, collect clean data, draw and read the basic charts, and take a defined role on a Green Belt project.',
  prereq='None. Some comfort with a spreadsheet helps.', size='7 modules',
  mods=[('What Six Sigma is, and is not', 'Variation as the cause of defects, defects per million opportunities, cost of poor quality, and how Six Sigma sits beside Lean rather than against it.'),
        ('The DMAIC road map', 'Define, Measure, Analyze, Improve, Control: what each phase must produce before the next may start, and how a project charter is written.'),
        ('Define: customer, problem and scope', 'Voice of the customer, critical-to-quality requirements, SIPOC, a problem statement with a number in it, and the business case.'),
        ('Measure: map the process and collect data', 'Process maps, operational definitions, check sheets, sampling basics, and why a measure nobody trusts is worse than none.'),
        ('Seeing variation', 'Run charts, histograms, Pareto charts, mean, median, range and standard deviation, with hand-worked examples.'),
        ('Analyze: find the cause', 'Fishbone, 5 Whys and scatter plots, and the difference between a cause you have proved and one you believe.'),
        ('Improve and Control: make it stick', 'Choosing between options, small pilots, standard work, mistake-proofing and a one-page control plan.')],
  tools='SIPOC, CTQ tree, process map, check sheet, Pareto chart, run chart, histogram, fishbone, 5 Whys, Pugh matrix, control plan.',
  practice='A short invented case with a data table: tally the defects, draw the Pareto, name the vital few, and write the problem statement. Closing exercise: chart a small improvement and say what you would measure to prove it held.',
  links=[(LS+'eight-wastes-and-flow/', 'Eight wastes and flow'), (LS+'value-stream-mapping/', 'Value stream mapping'), (LS+'standard-work/', 'Standard work'),
         ('/library/templates/root-cause-analysis-workbook/', 'Root cause analysis workbook'), ('/library/templates/pugh-matrix/', 'Pugh matrix'), ('/library/glossary/', 'Glossary')],
  builds='Starting point.'),
 dict(id='green', name='Green Belt', tag='Lead a project in your own area', who='Engineers, quality and process improvement staff, and supervisors or managers who will lead an improvement project in their own area, part time, alongside a day job.',
  after='You can run a full DMAIC project on a defined process, check your measurement system, calculate capability, test whether a change made a real difference, and hand the result over with a control plan.',
  prereq='Yellow Belt or equivalent knowledge.', size='12 modules plus capstone',
  mods=[('Chartering and selecting projects', 'Scope, baseline, target, sponsor and the business case; why a project that is not tied to safety, quality, cost, delivery or people should not start.'),
        ('Voice of the customer and project metrics', 'From CTQ to a measurable Y, operational definitions, and a data collection plan.'),
        ('Measurement system analysis', 'Repeatability, reproducibility, bias and attribute agreement, with a worked gauge study. Fix the measure before you measure the process.'),
        ('Probability and distributions in practice', 'The normal, binomial and Poisson distributions, and when each one fits real shop-floor data.'),
        ('Process capability and sigma level', 'Cp, Cpk, Pp, Ppk, DPMO and sigma level, with the arithmetic shown and the usual traps named.'),
        ('Graphical analysis', 'Box plots, time series, stratification, multi-vari charts and what each one can and cannot show.'),
        ('Hypothesis testing', 'Confidence intervals, p-values, one- and two-sample t-tests, tests on proportions, one-way ANOVA, chi-square, and how many samples you need.'),
        ('Correlation and simple regression', 'When two things move together, when one drives the other, and when neither is true.'),
        ('Lean tools inside DMAIC', 'Value stream mapping, 5S, SMED, kanban and standard work used as Improve-phase tools, linked to the Lean Sensei courses.'),
        ('Improve: FMEA, options and pilots', 'Failure mode and effects analysis, solution selection, cost and benefit, pilot design and the pilot readout.'),
        ('Control: SPC and handover', 'Control charts (individuals, X-bar and R, p and c), reaction plans, handover to the process owner, and sustainment.'),
        ('Leading the team and the change', 'Team roles, stakeholders, tollgate reviews and the people side of change using Knowledge, Ability and Reinforcement.'),
        ('Capstone: a full DMAIC project', 'A complete project on an invented data set, written up on one A3-style page and reviewed against a checklist.')],
  tools='Charter, SIPOC, data collection plan, gauge R&R, capability analysis, box plots, t-tests, ANOVA, chi-square, regression, FMEA, control charts, control plan.',
  practice='Each module ends with a worked data set and a calculator or template on the page. The capstone uses one invented process with known problems built in, so the answer can be checked.',
  links=[(LS+'kaizen-and-sustainment/', 'Kaizen and sustainment'), (LS+'oee-ooe-and-teep/', 'OEE, OOE and TEEP'), (LS+'pull-kanban-and-heijunka/', 'Pull, kanban and heijunka'),
         ('/library/templates/a3-problem-solving-report/', 'A3 report'), ('/library/templates/pugh-matrix/', 'Pugh matrix'), ('/learning-hub/articles/what-a-business-case-must-prove/', 'What a business case must prove')],
  builds='Adds the statistics that let you prove a change worked, and the skills to lead a project rather than support one.'),
 dict(id='black', name='Black Belt', tag='Lead complex projects and coach others', who='Experienced improvement leads, senior engineers and managers who will run large or cross-functional projects, often full time, and coach Green Belts.',
  after='You can pick the right statistical method for a messy problem, design an experiment, lead a cross-functional project to a verified financial result, and coach Green Belts through theirs.',
  prereq='Green Belt, plus at least one completed improvement project. Comfort with a statistics package or a spreadsheet.', size='12 modules plus capstone',
  mods=[('Leading projects that cross functions', 'Sponsor management, benefit tracking with finance, and how a project fits the stage-gate portfolio (the G-Framework and Asymmetric Funnel).'),
        ('Advanced measurement systems', 'Crossed and nested gauge studies, attribute agreement analysis, sampling plans and data you can defend.'),
        ('Distributions and non-normal data', 'Weibull and other skewed distributions, transformations, and when to leave the normal curve behind.'),
        ('Advanced capability and SPC', 'Non-normal capability, short-term versus long-term performance, rational subgrouping, CUSUM and EWMA charts.'),
        ('Hypothesis testing, power and sample size', 'Power, effect size, non-parametric tests, equal-variance tests, two-way ANOVA, and designing the test before collecting the data.'),
        ('Multiple regression and modelling', 'Multiple regression, residual checks, multicollinearity and logistic regression for pass/fail outcomes.'),
        ('Design of experiments, part 1', 'Why one-factor-at-a-time fails, full factorial designs, main effects and interactions, blocking and replication.'),
        ('Design of experiments, part 2', 'Fractional factorials, centre points, screening designs and an introduction to response surfaces.'),
        ('Risk, requirements and quality tools', 'Advanced FMEA, quality function deployment, Kano analysis and tolerance analysis.'),
        ('Flow, constraints and simulation', 'Little\'s Law, queueing intuition, line balancing and the Theory of Constraints, with a simple process simulation.'),
        ('Design for Six Sigma overview', 'DMADV for new products and processes, and when a redesign beats an improvement.'),
        ('Coaching Green Belts and running tollgates', 'Reviewing a Green Belt project, spotting weak analysis, giving feedback and deciding when a project should stop.'),
        ('Capstone: a multi-factor project', 'An invented plant problem with several interacting causes, to be solved with an experiment and written up for a steering committee.')],
  tools='Everything in Green Belt, plus nested gauge studies, non-parametric tests, multiple and logistic regression, factorial and fractional factorial designs, QFD, Kano, DMADV.',
  practice='Larger invented data sets with planted traps (a bad gauge, a hidden interaction, a non-normal response). Learners write the method choice before running the numbers, then compare it with the worked answer.',
  links=[(LS+'theory-of-constraints/', 'Theory of Constraints'), (LS+'line-balancing/', 'Line balancing'), (LS+'jidoka/', 'Jidoka'), (LS+'jishuken/', 'Jishuken'),
         ('/frameworks/g-framework/', 'G-Framework'), ('/frameworks/dift-index/', 'DIFT Index'), ('/lean-games/run-the-funnel/', 'Run the Funnel game')],
  builds='Adds depth in statistics and experiments, leadership across functions, and coaching.'),
 dict(id='master', name='Master Black Belt', tag='Build and run the improvement program', who='Senior improvement leaders who design, staff and sustain a belt program, choose the projects, coach the Black Belts and answer to the executive team for results.',
  after='You can set up a belt program tied to business priorities, select and develop belts, review the analysis behind a project, validate the savings with finance, and diagnose a program that is stalling.',
  prereq='Black Belt and a record of led projects and coached belts.', size='8 modules plus capstone',
  mods=[('Tying the program to strategy', 'From strategic priorities to a project pipeline: how a belt program plugs into the G-Framework, and why a portfolio needs a WIP limit.'),
        ('Selecting and developing belts', 'Who to pick, how many of each belt a site needs, what each belt is asked to deliver, and how to judge competence from the work, not an exam score.'),
        ('Reviewing the analysis', 'How to challenge a Black Belt\'s data: the common ways a capability study, a test or an experiment goes wrong, and the questions that expose them.'),
        ('Benefits and finance', 'Hard and soft savings, baselines, who signs off, and the habit of re-checking a claimed benefit twelve months later.'),
        ('Integrating Six Sigma, Lean, TPM and change', 'Where each method is the right tool, how to avoid running them as competing programs, and how to plan the people side of change.'),
        ('Teaching and facilitation', 'Designing a belt course, running a project review that helps rather than judges, and mentoring a belt through a stuck project.'),
        ('Governance and sustaining results', 'Steering committees, tollgates, audits, a handover that holds, and the signs that a program is turning into paperwork.'),
        ('Diagnosing a stalled program', 'A structured review of a program with many trained belts and little to show for it, using invented symptoms.'),
        ('Capstone: design a program', 'For an invented organisation, write a deployment plan, a pipeline and a belt plan, and review three invented belt projects in writing.')],
  tools='Portfolio scoring, belt selection criteria, project review checklist, benefit validation sheet, program health review, deployment plan outline.',
  practice='Case-based work with invented organisations and invented project files. Learners are graded against a rubric on the page that they can score themselves.',
  links=[('/frameworks/g-framework/', 'G-Framework'), ('/frameworks/profit/', 'PROFIT business case'), ('/learning-hub/articles/why-your-project-list-never-gets-shorter/', 'Why your project list never gets shorter'),
         ('/learning-hub/articles/why-improvements-slip-back/', 'Why improvements slip back'), (LS+'kaizen-and-sustainment/', 'Kaizen and sustainment')],
  builds='Moves from doing and coaching projects to designing and governing a whole program.'),
]

def belt_html(b, n):
    mods = ''.join('<li><b>%s</b><span>%s</span></li>' % (E(t), E(d)) for t, d in b['mods'])
    links = ''.join('<a href="%s">%s</a>' % (E(u), E(t)) for u, t in b['links'])
    return '''<section class="sg-belt sg-%s" id="%s" aria-labelledby="h-%s"><div class="wrap">
  <div class="sg-bh"><span class="sg-dot" aria-hidden="true"></span><p class="eyebrow">Belt %d &middot; %s</p></div>
  <h2 id="h-%s">%s</h2>
  <div class="sg-grid">
    <div>
      <dl class="sg-facts"><div><dt>Who it is for</dt><dd>%s</dd></div><div><dt>What you can do after</dt><dd>%s</dd></div><div><dt>Before you start</dt><dd>%s</dd></div><div><dt>Builds on the last belt</dt><dd>%s</dd></div></dl>
    </div>
    <div>
      <h3>Modules <small>(%s, outline only)</small></h3>
      <ol class="sg-mods">%s</ol>
    </div>
  </div>
  <div class="sg-more"><div><h3>Tools</h3><p>%s</p></div><div><h3>Practice work</h3><p>%s</p></div></div>
  <p class="sg-links"><span>Already on the site that this belt uses:</span>%s</p>
</div></section>''' % (b['id'], b['id'], b['id'], n, E(b['tag']), b['id'], E(b['name']), E(b['who']), E(b['after']), E(b['prereq']), E(b['builds']), E(b['size']), mods, E(b['tools']), E(b['practice']), links)

CSS = '''<style>
.sg-draft{margin-top:22px;border:1px dashed var(--accent);padding:12px 16px;max-width:70ch;font-size:.92rem;color:var(--t2)}
.sg-draft b{color:var(--accent)}
.sg-ladder{display:grid;grid-template-columns:repeat(4,1fr);gap:0;margin-top:30px;border-top:1px solid var(--line)}
.sg-ladder a{display:block;text-decoration:none;padding:20px 22px 22px 0;border-bottom:1px solid var(--line);color:inherit}
.sg-ladder a+a{padding-left:22px;border-left:1px solid var(--line)}
.sg-ladder b{display:block;font-family:var(--display);font-size:1.6rem;font-weight:400;line-height:1.1}
.sg-ladder small{display:block;margin-top:6px;color:var(--t3);font-size:.9rem;line-height:1.45}
.sg-ladder a:hover b,.sg-ladder a:focus-visible b{color:var(--accent)}
.sg-dot{display:inline-block;width:14px;height:14px;border-radius:50%;background:var(--bc);box-shadow:0 0 0 1px var(--line)}
.sg-ladder .sg-dot{margin-bottom:10px}
.sg-yellow{--bc:#E3C14B}.sg-green{--bc:#4E9A62}.sg-black{--bc:#15130F}.sg-master{--bc:#B4332E}
[data-theme="light"] .sg-black{--bc:#1b1916}
html:not([data-theme="light"]) .sg-black{--bc:#0b0a09}
html:not([data-theme="light"]) .sg-black .sg-dot{box-shadow:0 0 0 1px var(--t4)}
.sg-belt{padding:76px 0;border-top:1px solid var(--line);scroll-margin-top:72px}
.sg-bh{display:flex;gap:10px;align-items:center}
.sg-belt h2{margin-top:10px;font-size:clamp(1.9rem,3.6vw,2.8rem)}
.sg-grid{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.3fr);gap:48px;margin-top:30px;align-items:start}
.sg-facts{margin:0}.sg-facts div{padding:14px 0;border-top:1px solid var(--line)}.sg-facts div:first-child{border-top:0;padding-top:0}
.sg-facts dt{font-size:.66rem;letter-spacing:.18em;text-transform:uppercase;color:var(--accent);margin-bottom:5px}
.sg-facts dd{margin:0;color:var(--t2);font-size:.96rem;line-height:1.55}
.sg-belt h3{font-family:var(--body);font-size:.7rem;letter-spacing:.18em;text-transform:uppercase;color:var(--accent);font-weight:500;margin:0 0 12px}
.sg-belt h3 small{text-transform:none;letter-spacing:0;color:var(--t4);font-size:.8rem;font-weight:400}
.sg-mods{margin:0;padding-left:1.7em;border-top:1px solid var(--line)}
.sg-mods li{padding:12px 0 12px 4px;border-bottom:1px solid var(--line)}
.sg-mods li::marker{color:var(--accent);font-variant-numeric:tabular-nums}
.sg-mods b{display:block;font-weight:500}.sg-mods span{display:block;color:var(--t3);font-size:.9rem;margin-top:3px;line-height:1.5}
.sg-more{display:grid;grid-template-columns:1fr 1fr;gap:48px;margin-top:34px}
.sg-more p{color:var(--t2);font-size:.95rem;margin:0;max-width:60ch}
.sg-links{margin-top:28px;display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;font-size:.88rem}
.sg-links span{color:var(--t4);margin-right:6px}
.sg-links a{padding:5px 12px;border:1px solid var(--line);border-radius:999px;text-decoration:none;color:var(--t2)}
.sg-links a:hover,.sg-links a:focus-visible{border-color:var(--accent);color:var(--accent)}
.sg-table{width:100%;border-collapse:collapse;margin-top:26px;font-size:.93rem}
.sg-table th,.sg-table td{text-align:left;padding:12px 14px 12px 0;border-bottom:1px solid var(--line);vertical-align:top;color:var(--t2)}
.sg-table th{font-size:.66rem;letter-spacing:.16em;text-transform:uppercase;color:var(--accent);font-weight:500}
.sg-table td:first-child{color:var(--paper);font-weight:500;white-space:nowrap}
.sg-tw{overflow-x:auto}
.sg-how{display:grid;grid-template-columns:repeat(3,1fr);gap:0;margin-top:26px;border-top:1px solid var(--line)}
.sg-how div{padding:20px 24px 20px 0;border-bottom:1px solid var(--line)}.sg-how div+div{padding-left:24px;border-left:1px solid var(--line)}
.sg-how h3{margin:0 0 8px;font-size:1.25rem}.sg-how p{margin:0;color:var(--t3);font-size:.93rem}
@media (max-width:900px){.sg-ladder{grid-template-columns:1fr 1fr}.sg-ladder a,.sg-ladder a+a{padding:16px 14px 16px 0;border-left:0}.sg-ladder a:nth-child(even){padding-left:14px;border-left:1px solid var(--line)}
 .sg-grid,.sg-more{grid-template-columns:1fr;gap:28px}.sg-how{grid-template-columns:1fr}.sg-how div,.sg-how div+div{padding:18px 0;border-left:0}.sg-belt{padding:56px 0}}
@media (max-width:520px){.sg-ladder{grid-template-columns:1fr}.sg-ladder a,.sg-ladder a:nth-child(even){padding:14px 0;border-left:0}}
</style>'''

def build():
    src = open(os.path.join(ROOT, 'learning-hub', 'index.html'), encoding='utf-8').read()
    head_end = src.find('<main id="main">')
    tail_start = src.find('</main>')
    head, tail = src[:head_end], src[tail_start:]
    t = '%s | Six Sigma Belt Training: Yellow, Green, Black and Master Black Belt' % TITLE
    d = 'Draft outline of Six Sigma belt training, from Yellow Belt to Master Black Belt: who each belt is for, the modules, tools and practice work.'
    head = re.sub(r'<title>.*?</title>', '<title>%s</title>' % E(t), head, flags=re.S)
    head = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + E(d), head)
    head = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + E(t), head)
    head = re.sub(r'(<meta name="twitter:title" content=")[^"]*', lambda m: m.group(1) + E(t), head)
    head = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + E(d), head)
    head = re.sub(r'(<meta name="twitter:description" content=")[^"]*', lambda m: m.group(1) + E(d), head)
    head = re.sub(r'(<link rel="canonical" href=")[^"]*', r'\1https://praisekoobee.com/sigma-sensei/', head)
    head = re.sub(r'(<meta property="og:url" content=")[^"]*', r'\1https://praisekoobee.com/sigma-sensei/', head)
    head = head.replace('content="index, follow, max-snippet:-1, max-image-preview:large"', 'content="noindex, nofollow"')
    head = re.sub(r'<script type="application/ld\+json" data-pk="seo">.*?</script>\n?', '', head, flags=re.S)
    head = head.replace('data-route="learning-hub"', 'data-route="sigma-sensei"')
    head = head.replace('</head>', CSS + '\n</head>')
    ladder = ''.join('<a href="#%s" class="sg-%s"><span class="sg-dot" aria-hidden="true"></span><b>%s</b><small>%s</small></a>' % (b['id'], b['id'], E(b['name']), E(b['tag'])) for b in BELTS)
    rows = ''.join('<tr><td>%s</td><td>%s</td><td>%s</td><td>%s</td></tr>' % (E(b['name']), E(b['tag']), E(b['prereq']), E(b['size'])) for b in BELTS)
    main = '''<main id="main">
<header class="pk-page"><div class="wrap">
  <a class="pg-crumb" href="/learning-hub/">&larr; Learning Hub</a>
  <p class="eyebrow" style="margin-top:18px">Curriculum &middot; Six Sigma</p>
  <h1>%s <em>belt training.</em></h1>
  <p class="lede">Six Sigma taught the way Lean Sensei teaches Lean: one belt at a time, the arithmetic worked out, invented data to practise on, and links back to the Lean courses and templates already on this site. Four belts, each one building on the last.</p>
  <p class="sg-draft"><b>Draft for review.</b> This page is an outline of the four belts. The full courses are not written yet, and nothing here is live on the site menu. The name %s is a working title.</p>
  <nav class="pk-jump" aria-label="On this page"><a href="#belts">The four belts</a><a href="#yellow">Yellow</a><a href="#green">Green</a><a href="#black">Black</a><a href="#master">Master Black</a><a href="#how">How it works</a></nav>
</div></header>
<section class="pk-sec first" id="belts" aria-labelledby="h-belts"><div class="wrap">
  <p class="eyebrow">The path</p>
  <h2 id="h-belts" style="margin-top:10px">Four belts, one road</h2>
  <p class="lede" style="max-width:64ch">Each belt widens what you can do: first understand and support a project, then lead one, then lead the hard ones and coach others, then build and run the whole program.</p>
  <div class="sg-ladder">%s</div>
  <div class="sg-tw"><table class="sg-table"><thead><tr><th>Belt</th><th>Role</th><th>Before you start</th><th>Outline size</th></tr></thead><tbody>%s</tbody></table></div>
</div></section>
%s
<section class="pk-sec" id="how" aria-labelledby="h-how"><div class="wrap">
  <p class="eyebrow">How it works</p>
  <h2 id="h-how" style="margin-top:10px">What this training is, and is not</h2>
  <div class="sg-how">
    <div><h3>Training, not certification</h3><p>Each belt is a course with worked examples and practice. No exam is set, and no certificate is issued. This training is not accredited by, or endorsed by, ASQ or any other body. It is written independently, and the topics are checked against published bodies of knowledge for coverage only.</p></div>
    <div><h3>Practice on invented data</h3><p>Every data set, case and company in the courses is invented and labelled as such. No real employer or site is named. The point is to practise the method, so the right answers are known.</p></div>
    <div><h3>Progress stays in your browser</h3><p>The site has no accounts. Anything the courses save, such as which modules you have finished, stays in your own browser and is lost if you clear it.</p></div>
  </div>
  <p style="margin-top:34px;color:var(--t3);max-width:66ch">Six Sigma and Lean overlap, so the belts link to the Lean Sensei courses instead of repeating them. If you are new to both, start with <a href="/lean-sensei/eight-wastes-and-flow/">the eight wastes and flow</a>, then come back for the Yellow Belt.</p>
  <p style="margin-top:20px"><a class="btn btn-ghost" href="/learning-hub/">Back to the Learning Hub</a></p>
</div></section>
''' % (E(TITLE), E(TITLE), ladder, rows, '\n'.join(belt_html(b, i + 1) for i, b in enumerate(BELTS)))
    out = head + main + tail
    p = os.path.join(ROOT, 'sigma-sensei')
    os.makedirs(p, exist_ok=True)
    open(os.path.join(p, 'index.html'), 'w', encoding='utf-8').write(out)
    print('wrote', p, len(out))
build()
