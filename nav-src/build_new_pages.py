#!/usr/bin/env python3
"""Writes /about/, /results/ and /assessment/.

Run:  python3 -I nav-src/build_new_pages.py praisekoobee-github-pages   (then nav-src/build_nav.py, then nav-src/build_seo.py)
Only facts already on the site are used. Items that need Praise are kept as HTML comments marked UNPUBLISHED.
"""
import os, sys, json
ROOT = sys.argv[1] if len(sys.argv) > 1 else 'praisekoobee-github-pages'
SITE = 'https://praisekoobee.com'

HEAD = '''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%(title)s</title>
<meta name="description" content="%(desc)s">
<meta name="author" content="Praise Koobee">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
<meta name="theme-color" content="#131110">
<link rel="canonical" href="%(site)s%(path)s">
<meta property="og:url" content="%(site)s%(path)s">
<meta property="og:site_name" content="Praise Koobee">
<meta property="og:type" content="website">
<meta property="og:title" content="%(title)s">
<meta property="og:description" content="%(desc)s">
<meta property="og:locale" content="en_CA">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="%(title)s">
<meta name="twitter:description" content="%(desc)s">
<link rel="icon" href="data:image/svg+xml,%%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%%3E%%3Crect width='64' height='64' fill='%%23131110'/%%3E%%3Crect x='5' y='5' width='54' height='54' fill='none' stroke='%%23C9A961' stroke-width='2'/%%3E%%3Ctext x='32' y='44' font-family='Georgia,Times,serif' font-size='30' letter-spacing='1' fill='%%23C9A961' text-anchor='middle'%%3EPK%%3C/text%%3E%%3C/svg%%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<script>(function(){try{var t=localStorage.getItem("pk-theme"),q=location.search.match(/[?&]theme=(light|dark)/);if(q){t=q[1];localStorage.setItem("pk-theme",t)}if(t==="light")document.documentElement.setAttribute("data-theme","light")}catch(e){}})()</script>
<link rel="stylesheet" href="/pk.css">
<link rel="stylesheet" href="/pages2.css">
<link rel="stylesheet" href="/theme.css">
<link rel="stylesheet" href="/dark-shop.css">
</head>
<body data-route="%(route)s">
<nav class="nav"></nav>
<main id="main">
%(body)s
</main>
<footer></footer>
<script src="/nav.js"></script>
%(scripts)s<script src="/theme.js"></script>
</body>
</html>
'''

def write(path, route, title, desc, body, scripts=''):
    d = os.path.join(ROOT, path.strip('/'))
    os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, 'index.html'), 'w') as f:
        f.write(HEAD % dict(title=title, desc=desc, site=SITE, path=path, route=route, body=body, scripts=scripts))

CREDS = [
    ('P.Eng.', 'Professional Engineer, registered with APEGS (Saskatchewan)'),
    ('PMP', 'Project Management Professional, issued by PMI (Project Management Institute)'),
    ('ASQ CSSBB', 'ASQ Certified Six Sigma Black Belt'),
    ('ASQ CMQ/OE', 'ASQ Certified Manager of Quality / Organizational Excellence'),
    ('ASQ CQE', 'ASQ Certified Quality Engineer'),
    ('ASQ Lean Specialized Credential', 'Issued by ASQ. A credential, not a certification, in ASQ\u2019s own terms'),
    ('Prosci CCP', 'Prosci Certified Change Practitioner'),
    ('DASSM', 'Disciplined Agile Senior Scrum Master, issued by PMI (Project Management Institute)'),
]


def creds_html():
    return '<ul class="pg-creds">' + ''.join('<li><b>%s</b>%s</li>' % (a, ('<span>%s</span>' % b) if b else '') for a, b in CREDS) + '</ul>'

# ---------------------------------------------------------------- About
ABOUT = """<section class="pg"><div class="wrap">
<p class="pg-crumb"><a href="/">Home</a> / About</p>
<p class="eyebrow">About Praise Koobee</p>
<h1>Grounded in operations.<br><em>Driven by strategy and execution.</em></h1>
<p class="lede bio">I am Praise Koobee, a professional engineer and operational excellence leader specializing in strategy planning, deployment and execution. I bring together engineering, business strategy, continuous improvement and organizational change to help organizations translate strategic priorities into measurable and sustainable business outcomes.</p>
<p class="bio">My leadership experience includes overseeing strategy execution and continuous improvement across eight mills for a Canadian steel and tubular manufacturer in Western Canada. I built and led a team of five responsible for managing a portfolio of more than 1,200 improvement projects that delivered over $20 million in realized savings, as reported by Finance. I presented portfolio performance and results to executive leadership weekly.</p>
<p class="bio">My approach is rooted in systems thinking, evidence-based decision-making and the practical realities of industrial operations. I believe sustainable improvement requires clear strategic direction, disciplined execution and the development of people and organizational capabilities.</p>
<p class="bio">These principles shaped the development of the <a href="/frameworks/">Koobee Method</a>, an integrated system of seven original frameworks designed to address recurring challenges in strategy execution, operational performance and organizational improvement.</p>
<!-- UNPUBLISHED: professional headshot. Add a real photograph here when Praise supplies one (alt text: "Praise Koobee"). -->

<h2 id="impact">Leadership &amp; Enterprise Impact</h2>
<table class="as-levels" aria-labelledby="impact">
<thead><tr><th scope="col">Area</th><th scope="col">Leadership scope</th></tr></thead>
<tbody>
<tr><th scope="row">Enterprise operations</th><td>8 manufacturing mills across Western Canada</td></tr>
<tr><th scope="row">Organizational reach</th><td>1,000+ employees across operations</td></tr>
<tr><th scope="row">Portfolio management</th><td>1,200+ improvement projects</td></tr>
<tr><th scope="row">Financial impact</th><td>$20M+ in realized savings reported by Finance</td></tr>
<tr><th scope="row">People leadership</th><td>Built and led a team of five</td></tr>
<tr><th scope="row">Executive engagement</th><td>Weekly portfolio performance presentations</td></tr>
<tr><th scope="row">Strategy deployment</th><td>Enterprise-wide business system implementation</td></tr>
</tbody>
</table>

<h2 id="experience">Professional experience</h2>
<p>I was on the equipment before I was in the framework. The eight mills employed more than a thousand people across four sites in Regina and one each in Red Deer, Calgary, Camrose and Edmonton, Alberta.</p>
<p>The reporting behind the portfolio ran on Power BI, SQL Server and Azure DevOps. I work as comfortably with unionized crews, contractors and vendors on the floor as I do with directors and vice-presidents at the review table.</p>
<p>The portfolio ran on process rather than attention: every project had a business case before it started, moved forward only at a gate, and was capped by the work-in-progress limit. The <a href="/frameworks/g-framework/">G-Framework</a> and its Asymmetric Funnel are in production across those mills, and <a href="/frameworks/profit/">PROFIT</a> has been applied in all of them. The <a href="/frameworks/dift-index/">DIFT Index</a> was validated on three weld lines; the worked example on its page uses synthetic data.</p>
<p>The figures above are employment results, not separate client engagements, and no employer or site is named. I have not attributed the savings or project counts to any single framework. For a worked example of how the method behaves, with invented figures that are labelled as such, see <a href="/learning-hub/case-studies/operational-readiness/">Getting a new site ready to operate, gate by gate</a>.</p>

<h2 id="industries">Industry experience</h2>
<ul class="pg-list"><li>Steel and tubular manufacturing: melt shop, casting, rolling mill, scrap processing and shipping operations</li><li>Supply chain</li><li>Energy</li></ul>

<h2 id="credentials">Credentials</h2>
<p>Held credentials, with ASQ shown in front of the ASQ certifications. An ASQ Master Black Belt portfolio is in progress.</p>
CREDS_HTML

<h3 style="margin-top:28px">Memberships</h3>
<p>American Society for Quality (ASQ) and the Association of Professional Engineers and Geoscientists of Saskatchewan (APEGS).</p>

<h2 id="philosophy">Professional philosophy</h2>
<p>Most organizations are competent at one of strategy planning, deployment and execution, tolerable at a second, and lose the plan somewhere in the third. The problem is rarely the strategy. It is the distance between the executive room and the shift that runs it: targets nobody can act on, more initiatives started than finished, and gains that fade once the project team moves on.</p>
<p>My answer is to set targets against a benchmark, run the portfolio through gates with a work-in-progress limit, and measure the result against the original baseline, so it holds after handover. The frameworks that came out of that work are collected as <a href="/frameworks/">The Koobee Method</a>.</p>

<h2 id="publications">Writing and published work</h2>
<p>You can also find me on <a href="https://www.linkedin.com/in/praisekoobee/" rel="me noopener">LinkedIn</a>. Longer pieces are in <a href="/learning-hub/articles/">Articles and Publications</a>. An article on PROFIT is in progress for ASQ&rsquo;s <em>Lean &amp; Six Sigma Review</em>. The <a href="/#brief">Operating Brief</a> is the newsletter.</p>
<!-- UNPUBLISHED: professional memberships, speaking engagements and authorized endorsements.
     Nothing has been supplied yet. Add each as its own section when Praise provides verified details. -->

<div class="pg-cta"><div><h2>Get in touch</h2><p>I welcome conversations about leadership opportunities, strategic advisory, operational excellence and professional collaboration.</p></div><a class="btn btn-solid" href="/#contact">Get in Touch</a></div>
</div></section>""".replace('CREDS_HTML', creds_html())

write('/about/', 'about', 'About Praise Koobee | Operational Excellence and Strategy Execution',
      'Praise Koobee is a professional engineer and operational excellence leader specializing in strategy planning, deployment and execution. Experience, credentials and the thinking behind the Koobee Method.',
      ABOUT)

# ---------------------------------------------------------------- Results
RESULTS = """<section class="pg"><div class="wrap">
<p class="pg-crumb"><a href="/">Home</a> / Results</p>
<p class="eyebrow">Results and professional impact</p>
<h1>What the work has <em>produced so far.</em></h1>
<p class="lede">These figures come from the business system I led at a Canadian steel and tubular producer. They are employment results, and I have set out what each one covers so you can judge how far it applies to your own operation.</p>

<ul class="pg-big" aria-label="Professional impact">
<li><b>8</b><span>Mills</span><small>Four in Regina and four in Alberta. The scope of the business system I led.</small></li>
<li><b>1,200+</b><span>Projects in portfolio</span><small>The portfolio passed 1,200 projects, each moving through gates with a work-in-progress limit.</small></li>
<li><b>$20M+</b><span>Documented savings</span><small>Documented in the portfolio reporting. This page does not break the total down by project or by framework.</small></li>
<li><b>7</b><span>Original frameworks</span><small>Developed from that work and collected as <a href="/frameworks/">The Koobee Method</a>. This is an output, not a financial result.</small></li>
</ul>

<h2 id="scope">What I was responsible for</h2>
<div class="pg-cols">
<div><span class="k">Portfolio governance</span><p>I built and led the team of five that ran the improvement portfolio, and took the results to the executive table every week.</p></div>
<div><span class="k">Strategy planning</span><p>I set targets against benchmark and ranked a capital program of more than $20 million.</p></div>
<div><span class="k">Strategy deployment</span><p>I carried one business system from Regina to the Alberta sites, with people, velocity, quality and cost on a single scorecard and Prosci change management driving adoption at each plant.</p></div>
<div><span class="k">Strategy execution</span><p>I ran the gated delivery underneath it, where a project moves forward only when its case holds.</p></div>
</div>

<h2 id="frameworks-in-use">Where the frameworks have been used</h2>
<ul class="pg-list">
<li>The <a href="/frameworks/g-framework/">G-Framework</a> and its Asymmetric Funnel are in production across the eight mills.</li>
<li><a href="/frameworks/profit/">PROFIT</a> has been applied in all eight mills for capital and improvement business cases.</li>
<li>The <a href="/frameworks/dift-index/">DIFT Index</a> was validated on three weld lines. The worked example on its page uses synthetic data, so it does not show the real site.</li>
</ul>
<p class="pg-note"><b>Attribution.</b> I have not attributed the savings or project counts above to any single framework. The frameworks describe how the work was organized; they are not a claim about where the dollars came from.</p>

<h2 id="not-claimed">What this page does not claim</h2>
<ul class="pg-list">
<li>These are not results from independent advisory clients.</li>
<li>No employer or site is named, and no confidential figures are shown beyond those above.</li>
<li>I have not published testimonials, and I will not publish one without the permission of the person who gave it.</li>
</ul>

<h2 id="case-studies">Case studies</h2>
<p>Detailed write-ups of employment work are not yet published. Until they are, these two pieces show how the method behaves, using invented figures that are labelled as such.</p>
<div class="pg-cards">
<a class="pg-card" href="/learning-hub/case-studies/operational-readiness/"><span class="pg-k">Worked example</span><b>Getting a new site ready to operate, gate by gate</b><small>The 4D Approach laid along capital gates G0 to G5. Illustrative figures, not a client engagement.</small></a>
<a class="pg-card" href="/learning-hub/articles/capex-gate-deliverables/"><span class="pg-k">Worked example</span><b>What a CAPEX project must deliver to pass each gate</b><small>An IT project and a construction project, side by side, with invented examples.</small></a>
</div>
<!-- UNPUBLISHED: employment case studies in the 12-part format (see the template file shared with Praise).
     Subjects that could be written up once Praise supplies and clears the details: governance across eight mills; a portfolio over 1,200 projects;
     documented savings; downtime prioritization; portfolio selection; strategy deployment; capital project governance; sustaining improvements.
     Testimonials: none supplied. Do not publish a case study or testimonial without Praise's confirmation of the facts and release. -->

<p style="margin-top:48px">If you are looking for the work I take on and how to start, see <a href="/advisory/">Advisory</a>.</p>
</div></section>"""
PUBLISH_RESULTS = False   # Results page is kept as source only; set True to bring /results/ back (also re-add it in build_nav.py, nav.js, build_seo.py LABELS)
def write_results(*a, **k):
    if PUBLISH_RESULTS: return write(*a, **k)
    os.makedirs(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'unpublished'), exist_ok=True)
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'unpublished', 'results-body.html'), 'w').write(a[4])
    import shutil; shutil.rmtree(os.path.join(ROOT, 'results'), ignore_errors=True)
write_results('/results/', 'results', 'Results and Professional Impact | Praise Koobee',
      'Verified professional impact from leading a business system across eight mills: a 1,200-project portfolio and over $20 million in documented savings, with what each figure covers.',
      RESULTS)

# ---------------------------------------------------------------- Assessment
ASSESS = """<section class="pg"><div class="wrap">
<p class="pg-crumb"><a href="/">Home</a> / <a href="/learning-hub/">Learning Hub</a> / Self-assessment</p>
<p class="eyebrow">Self-assessment</p>
<h1>How mature is your <em>operational excellence system?</em></h1>
<p class="lede">Twenty-nine statements across ten areas, about ten minutes. You get an overall score, a score for each area, and a short list of where to look first. Answers stay in your browser: nothing is sent, saved or asked for in return.</p>
<p class="pg-note"><b>An indicative self-assessment.</b> This is a thinking tool, not an independently validated instrument. It reflects your own view on the day, and one person&rsquo;s answers will differ from another&rsquo;s in the same organization. Use it to start a conversation inside your team, ideally with several people answering separately.</p>

<details class="pg-note" style="margin-top:14px"><summary style="cursor:pointer;color:var(--paper);font-weight:500">How the score works</summary>
<p style="margin-top:10px">Each statement is answered on four steps: not true today (1), partly true (2), mostly true (3), consistently true (4). A category score is the average of its answers, rescaled so that all 1s give 0 and all 4s give 100: score = (average &minus; 1) &divide; 3 &times; 100. The overall score is the average of all 29 answers, rescaled the same way, so each statement counts equally.</p>
<table class="as-levels"><caption class="sr-only">Maturity levels</caption><thead><tr><th scope="col">Score</th><th scope="col">Level</th><th scope="col">What it usually looks like</th></tr></thead><tbody>
<tr><th scope="row">0 to 24</th><td>Reactive</td><td>Improvement happens, but it depends on individuals. Few routines hold it in place.</td></tr>
<tr><th scope="row">25 to 49</th><td>Emerging</td><td>Some routines exist in some places. Results are uneven and often depend on who is leading.</td></tr>
<tr><th scope="row">50 to 74</th><td>Established</td><td>Routines exist and mostly work. The gaps are in consistency across sites or in sustaining results.</td></tr>
<tr><th scope="row">75 to 100</th><td>Embedded</td><td>The routines are part of how the organization runs and survive changes in people and priorities.</td></tr>
</tbody></table>
<p>The level names and cut-offs are my own working scale, chosen for clarity. They are not taken from a published maturity model.</p></details>

<div class="as-wrap">
<div class="as-prog" aria-live="polite"><span id="as-count">0 of 29 answered</span><span class="as-bar" aria-hidden="true"><i id="as-bar"></i></span></div>
<form id="as-form" novalidate>
<div class="as-actions"><button type="submit" class="btn btn-solid">Show my results</button><p class="as-err" id="as-err" role="alert" hidden></p></div>
</form>
<section id="as-res" class="as-res" aria-live="polite" hidden></section>
</div>
</div></section>"""
write('/assessment/', 'assessment', 'Operational Excellence Self-Assessment | Praise Koobee',
      'A free, private self-assessment of operational excellence maturity: 29 statements across ten areas, with category scores, where to look first and related frameworks and learning resources.',
      ASSESS, '<script src="/assessment/assess.js" defer></script>\n')

# Leadership case studies
CASES = [
    ('strategy-deployment', 'Strategy deployment', 'One scorecard for eight mills',
     'How I set common priorities across Western Canada while accounting for the cost of performance gaps at each mill.',
     """<p>When my responsibilities expanded from four operations in Saskatchewan to eight mills across two provinces, the business system had to work for more than 1,000 people. I needed a way to explain to executives why two mills working toward the same goal might need to tackle different problems first.</p>
<h2>What to standardize</h2>
<p>I carried the business system from Regina to the Alberta operations. We used one scorecard covering people, velocity, quality and cost. I worked with operations managers and superintendents to translate those priorities into more than ten measures and targets.</p>
<p>For each site, I compared performance with a benchmark and calculated what the gap cost in dollars. Take quality as an example. A defect rate tells you how often something goes wrong. The cost per ton helps you decide where that problem deserves management attention.</p>
<h2>What to leave to the mill</h2>
<p>In a process control project involving three mills, I analysed claims and established a separate baseline for the cost of poor quality per ton at each mill. A single regional average would have hidden those starting points. Each operation could measure progress against its own baseline while using the same definition of cost.</p>
<h2>How the weekly review worked</h2>
<p>I presented performance to executive leadership every week. We closed each review with decisions, named owners and dates. That gave the next meeting a concrete starting point. We could return to the decision and ask what had changed at the mill.</p>
<p class="pg-note"><b>Leadership lesson</b><br>Before asking two sites to follow the same action plan, ask what the performance gap costs at each one. The answer may change which problem each team takes on first.</p>"""),
    ('portfolio-management', 'Portfolio management', 'Leading a portfolio of 1,200+ improvement projects',
     'How we separated a promising business case from a realized financial result and reported both to leadership.',
     """<p>A project can have a convincing business case long before it saves a dollar. With more than 1,200 improvement projects in the portfolio, I had to keep that distinction clear every week when I presented results to executive leadership.</p>
<h2>Deciding which work to start</h2>
<p>I required a business case before a project entered the portfolio. A team could make its case on safety, quality, cost, delivery or people. That mattered because a safety improvement deserves consideration even when the team cannot attach a credible savings figure to it.</p>
<p>We limited the number of projects in progress. When a new proposal came forward, the practical question was which team had the capacity to finish it alongside its existing commitments.</p>
<h2>Following the evidence</h2>
<p>I designed a review process that tracked work from the initial hypothesis through sustainment. At the feasibility review, we examined whether the site could carry out the proposed change. I used Azure DevOps to track initiatives through these decisions.</p>
<p>Consider a process control problem. We could use historical claims and the cost of poor quality per ton to establish the size of the loss. That figure described the problem. We still needed to see what changed in production and what Finance reported before discussing realized savings.</p>
<h2>Reporting the result</h2>
<p>The improvement portfolio under my leadership delivered <strong>$20M+ in realized savings, as reported by Finance</strong>. That figure reflects the combined work of the teams across the portfolio at a Canadian steel and tubular manufacturer.</p>
<p class="pg-note"><b>Leadership lesson</b><br>Ask three questions at a portfolio review. What does the problem cost today? What could the proposed change recover? How much has Finance reported as realized? Each answer supports a different decision.</p>"""),
    ('team-development', 'People leadership', 'Building and leading an operational excellence team of five',
     'How I connected analyst training to the decisions crews and supervisors make on the mill floor.',
     """<p>I built and led a team of five supporting eight mills. With more mills than team members, I had to decide which skills every analyst needed and where deeper technical training would help.</p>
<h2>Starting with the work</h2>
<p>I hired and onboarded operational excellence analysts in Alberta and coached them as the business system expanded. My own experience working alongside unionized crews shaped how I approached that coaching.</p>
<p>In an earlier project, I worked with crews to redesign a critical changeover. Average changeover time fell by 32.4%. The share of changeovers meeting the target rose from 13.5% to 93.5%, and the improvement held for 12 months. Those two measures tell different parts of the story. The average showed how much time we saved. The second showed how often a crew could count on meeting the target.</p>
<h2>Choosing what to teach</h2>
<p>I built training in value stream mapping so analysts could trace how work moved through an operation. Yellow Belt training and a toolkit for defining, measuring, analysing, improving and controlling a process gave the team a common approach to investigating problems.</p>
<p>For more complex work, I developed a 20-day Black Belt curriculum and a 30-day masterclass in statistical process control and Lean analytics. A question like the one behind the changeover project explains why those skills matter. If the average improves, how can we tell whether the process is also more dependable?</p>
<h2>What I look for in an analyst</h2>
<p>I want an analyst to be able to stand beside a supervisor, explain what changed in the process and identify what the next shift should watch. That is the test I would use when deciding what to teach a new team.</p>
<p class="pg-note"><b>Leadership lesson</b><br>Start with a decision a supervisor has to make. Work backwards from that decision to the evidence the analyst needs and the skills required to gather it.</p>""")
]
case_root = '/leadership-case-studies/'
case_title = 'Leadership Case Studies'
intro = 'Three decisions from my work in Canadian steel and tubular manufacturing, from setting mill targets to developing the people who carry out the work.'
def case_card(i):
    slug, topic, title, summary, _ = CASES[i]
    return f'<a class="pg-card" href="{case_root}{slug}/"><span class="eyebrow">0{i+1} / {topic}</span><b>{title}</b><small>{summary}</small></a>'

cards = '\n'.join(case_card(i) for i in range(len(CASES)))
write(case_root, 'insights', case_title + ' | Praise Koobee', intro,
      f"""<section class="pg"><div class="wrap">
<p class="pg-crumb"><a href="/">Home</a> / Insights</p>
<p class="eyebrow">Praise Koobee</p>
<h1>Leadership <em>Case Studies</em></h1>
<p class="lede">{intro}</p>
<div style="display:grid;gap:16px;max-width:76ch">{cards}</div>
</div></section>""")
for i, (slug, topic, title, summary, story) in enumerate(CASES):
    write(case_root + slug + '/', 'insights', title + ' | Praise Koobee', summary,
          f"""<article class="pg"><div class="wrap">
<p class="pg-crumb"><a href="/">Home</a> / <a href="{case_root}">{case_title}</a></p>
<p class="eyebrow">0{i+1} / {topic}</p>
<h1>{title}</h1>
<p>By <a href="/about/">Praise Koobee</a></p>
{story}
<h2>Next case study</h2>
<div style="max-width:76ch">{case_card((i+1) % len(CASES))}</div>
<p><a href="{case_root}">All leadership case studies</a></p>
</div></article>""")
