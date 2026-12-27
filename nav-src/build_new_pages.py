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
<p class="bio">These principles shaped the development of the <a href="/frameworks/">Koobee Method</a>, an integrated system of eight original frameworks designed to address recurring challenges in strategy execution, operational performance and organizational improvement.</p>
<!-- UNPUBLISHED: professional headshot. Add a real photograph here when Praise supplies one (alt text: "Praise Koobee"). -->

<p><a href="/praise-koobee-executive-profile.pdf" download>Download executive profile (PDF, 2 pages)</a></p>
<h2 id="impact">Leadership &amp; Enterprise Impact</h2>
<table class="as-levels" aria-labelledby="impact">
<thead><tr><th scope="col">Area</th><th scope="col">Leadership scope</th></tr></thead>
<tbody>
<tr><th scope="row">Enterprise operations</th><td>8 manufacturing mills across Western Canada</td></tr>
<tr><th scope="row">Organizational reach</th><td>1,000+ employees across operations</td></tr>
<tr><th scope="row">Portfolio management</th><td>1,200+ projects</td></tr>
<tr><th scope="row">Financial impact</th><td>$20M+ in realized savings reported by Finance</td></tr>
<tr><th scope="row">People leadership</th><td>Built and led a team of five</td></tr>
<tr><th scope="row">Executive engagement</th><td>Weekly portfolio performance presentations</td></tr>
<tr><th scope="row">Strategy deployment</th><td>Enterprise-wide business system implementation</td></tr>
</tbody>
</table>

<h2 id="experience">Professional experience</h2>
<p>I was on the equipment before I was in the framework. The eight mills employed more than a thousand people across four sites in Regina and one each in Red Deer, Calgary, Camrose and Edmonton, Alberta.</p>
<p>The reporting behind the portfolio ran on Power BI, SQL Server and Azure DevOps. I work as comfortably with unionized crews, contractors and vendors on the floor as I do with directors and vice-presidents at the review table.</p>
<p>The portfolio ran on process rather than attention: every project had a business case before it started, moved forward only at a gate, and was capped by the work-in-progress limit. The <a href="/frameworks/g-framework/">Dual-Funnel Stage-Gate System</a> (G-Framework) and its Asymmetric Funnel are in production across those mills, and the <a href="/frameworks/profit/">One-Page Gate Case</a> (powered by PROFIT) has been applied in all of them. The <a href="/frameworks/dift-index/">DIFT Downtime Index</a> was validated on three weld lines; the worked example on its page uses synthetic data.</p>
<p>On the engineering side, I facilitated projects with Operations, Engineering, Maintenance, Capital, IT and Finance. I prioritized CAPEX projects using a Pugh matrix, took part in project selection, and estimated the business justification for CAPEX projects. I worked with the team to track progress and report benefit realization to the COO and executive board members.</p>
<p>In strategy planning, I set targets against benchmark and ranked a capital program. In deployment, I carried one business system from Regina out to the Alberta sites, with people, velocity, quality and cost on a single scorecard. Prosci change management drove adoption at each plant, and I led the change management that got the system adopted across sites. I also ran quality assurance and internal audits.</p>
<p>These experiences continue to inform my approach to strategy execution, operational performance and organizational capability development. For a worked example of how the method behaves, with invented figures that are labelled as such, see <a href="/learning-hub/case-studies/operational-readiness/">Getting a new site ready to operate, gate by gate</a>.</p>

<h2 id="credentials">Credentials</h2>
<p>Held credentials, with ASQ shown in front of the ASQ certifications. An ASQ Master Black Belt portfolio is in progress.</p>
CREDS_HTML

<h3 style="margin-top:28px">Memberships</h3>
<p>American Society for Quality (ASQ) and the Association of Professional Engineers and Geoscientists of Saskatchewan (APEGS).</p>

<h2 id="philosophy">Professional philosophy</h2>
<p>Most organizations are competent at one of strategy planning, deployment and execution, tolerable at a second, and lose the plan somewhere in the third. The problem is rarely the strategy. It is the distance between the executive room and the shift that runs it: targets nobody can act on, more initiatives started than finished, and gains that fade once the project team moves on.</p>
<p>My answer is to set targets against a benchmark, run the portfolio through gates with a work-in-progress limit, and measure the result against the original baseline, so it holds after handover. The frameworks that came out of that work are collected as <a href="/frameworks/">The Koobee Method</a>.</p>

<h2 id="publications">Writing and published work</h2>
<p>You can also find me on <a href="https://www.linkedin.com/in/praisekoobee/" rel="me noopener">LinkedIn</a>. Longer pieces are in <a href="/learning-hub/articles/">Articles and Publications</a>. An article on PROFIT, the method behind the One-Page Gate Case, is in progress for ASQ&rsquo;s <em>Lean &amp; Six Sigma Review</em>. The <a href="/#brief">Operating Brief</a> is the newsletter.</p>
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
<li><b>8</b><span>Original frameworks</span><small>Developed from that work and collected as <a href="/frameworks/">The Koobee Method</a>. This is an output, not a financial result.</small></li>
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
    ('strategy-deployment', 'Performance management', 'Standardizing KPI reporting across eight mills',
     'How I used one reporting format, targets tailored to each product mix and weekly reviews to help mill leaders act on recurring performance gaps.',
     """<p>Suppose a mill produces the same number of tonnes per hour two weeks in a row. Has performance held steady? Before I answer, I want to know what the mill ran. If the second week included more products that normally run faster, that steady number could be hiding a loss.</p>
<p>That question captures the challenge I faced in standardizing KPI reporting across eight steel and tubular mills in Western Canada. I wanted leaders to see the same three measures in the same format, judge their results against the right targets for their product mix and take responsibility for investigating recurring gaps.</p>
<h2>What belonged on one dashboard</h2>
<p>I centred the reporting format on three key performance indicators — Yield, Availability and Productivity. Each gave leaders a different starting point for investigating a shortfall. Reading them together helped frame the questions for the weekly review.</p>
<h3>Yield — where did the material go?</h3>
<p>For a mill, one useful way to examine yield is to compare the weight of acceptable output with the weight of material entering a process. If the gap widens, I want to know where in the process the loss appears. For example, does it come from trimming material to meet a specification, or from rejecting a product after processing? Those losses call for different investigations.</p>
<h3>Availability — how much planned time did we run?</h3>
<p>A common measure of availability divides running time by planned production time. The distinction matters when comparing weeks. A mill scheduled for fewer hours can produce less even if it runs reliably throughout the time available. When availability falls, the next useful question is which interruptions consumed the most planned running time.</p>
<h3>Productivity — what did we produce for the time used?</h3>
<p>The denominator matters here. Tonnes per labour hour and tonnes per operating hour answer different questions. Adding people to a crew can change the first measure even when the line runs at exactly the same speed. For the example below, I use tonnes per operating hour to isolate the effect of product mix.</p>
<p class="pg-note"><b>About the measures</b><br>These examples explain how to interpret the KPIs. The calculations and figures below illustrate the approach and do not disclose individual mill data or internal reporting formulas.</p>
<h2>How product mix changes the target</h2>
<p>I set targets for different product mixes and incorporated them into the dashboard alongside actual performance. Leaders could see what their mills were expected to achieve for the mix they ran that week. That gave us a way to examine a change in the result and a change in the target separately.</p>
<p>Consider a simplified mill that runs two product families. Family A has a target rate of 100 tonnes per operating hour. Family B has a target rate of 60. In this example, both weeks have 100 operating hours, so we can calculate expected output by multiplying the hours for each family by its target rate.</p>
<h3>Week one — 40 hours on A and 60 on B</h3>
<p>Family A accounts for 4,000 expected tonnes and Family B for 3,600. The combined target is 7,600 tonnes, or 76 tonnes per operating hour. If the mill produces 7,600 tonnes, it meets target.</p>
<h3>Week two — 70 hours on A and 30 on B</h3>
<p>The new mix calls for 7,000 tonnes of A and 1,800 tonnes of B. The target rises to 8,800 tonnes, or 88 tonnes per operating hour. Actual production is still 7,600 tonnes.</p>
<p class="pg-note"><b>What the dashboard reveals</b><br>Actual productivity stayed at 76 tonnes per operating hour. The second week finished 1,200 tonnes below its mix-adjusted target, a gap of 13.6%. The week-to-week comparison alone would have shown no change.</p>
<p>That gap tells a leader where to start asking questions. It does not establish why the mill missed target. I would first check the recorded hours and product classifications, then break the result down by family. A shortfall concentrated in one family deserves a closer look at that product’s operating conditions.</p>
<h2>Making the weekly review a leadership responsibility</h2>
<p>I established a weekly review in which mill leaders examined their own results. The common format let us move from one operation to another while keeping the discussion focused on the same questions.</p>
<ul class="pg-list">
<li><strong>What changed?</strong> Compare the actual result with the target for that week’s mix. Check how each moved since the previous review.</li>
<li><strong>Where is the gap recurring?</strong> Look back across comparable runs. Does the same issue follow a product family, a piece of equipment or a particular operating condition?</li>
<li><strong>What needs a decision?</strong> Identify the evidence needed to investigate the pattern, agree on an owner and set a date for follow-up.</li>
</ul>
<h2>Recognizing a systemic pattern</h2>
<p>A single missed target and a persistent shortfall need different responses. An isolated interruption may have an obvious cause that requires immediate attention. A series of smaller misses under similar conditions can be easier to overlook, especially when strong results elsewhere lift the weekly average.</p>
<p>For example, imagine availability meets target each week while yield repeatedly drops on the same product family. I would ask the team to trace material losses through that family’s process steps. Starting with a general downtime investigation would take us away from the clearest signal in the data.</p>
<p>A target describes the performance we expect. Statistical control limits describe the variation we see in a process over time. A process can be predictable and still fall short of its target. Conversely, a run of unusual results can merit investigation even when every point falls inside the control limits. That distinction matters when deciding whether to investigate a particular event or reconsider how the process normally operates.</p>
<h2>Following through on action items</h2>
<p>When the weekly review identified a pattern that suggested a systemic issue, leaders took action items. We closed the discussion with an owner and a due date. The following review gave us a place to return to the issue and check what the team had learned.</p>
<p>For the yield example, an initial action might be to separate trim losses from rejected material for the next comparable runs. Once the team identifies the source and makes a change, the next question is whether yield improves when that family runs again. A week dominated by a different product could make the overall number look better while the original problem persists.</p>
<p class="pg-note"><b>Leadership lesson</b><br>Across eight mills, I could ask every leader the same question even when their targets differed. When this product runs again, what evidence will tell us whether the action worked?</p>
<h2>Further reading</h2>
<p>These references provide technical context for the examples. The account of the eight mills comes from my own leadership experience.</p>
<ul class="pg-list">
<li>Vorne, <a href="https://www.oee.com/calculating-oee/">Calculating OEE</a> and <a href="https://www.oee.com/faq/">OEE frequently asked questions</a>, on planned production time and products with different cycle times.</li>
<li>U.S. Bureau of Labor Statistics, <a href="https://www.bls.gov/productivity/overview.htm">Productivity overview</a>, on the relationship between output and labour hours.</li>
<li>NIST/SEMATECH, <a href="https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc31.htm">What are control charts?</a>, on interpreting variation and nonrandom patterns.</li>
</ul>"""),
    ('portfolio-management', 'Portfolio management', 'Leading a portfolio of 1,200+ improvement projects',
     'How we separated a promising business case from a realized financial result and reported both to leadership.',
     """<p>What does a quality problem cost us? How much of that cost can we recover? How much have we actually saved? In a weekly executive review, those questions can sound almost interchangeable. Each calls for different evidence, and each leads to a different decision.</p>
<p>I built and led a team of five responsible for managing a portfolio of more than 1,200 improvement projects across eight mills at a Canadian steel and tubular manufacturer. The portfolio delivered <strong>$20M+ in realized savings, as reported by Finance</strong>. Behind that figure were hundreds of decisions about which problems to pursue, when to commit people and how to tell whether a change had held.</p>
<h2>Deciding what deserved a place in the portfolio</h2>
<p>I required a business case before a project entered the portfolio. The starting point was a problem tied to safety, quality, cost, delivery or people. A safety concern could warrant attention even when the team could not attach a credible dollar figure to it.</p>
<p>I developed the <a href="/frameworks/profit/">One-Page Gate Case</a>, which I built as PROFIT, to help teams make their case in improvement and capital reviews. I wanted decision makers to see who experienced the problem, what it cost the operation and what else might change if we acted. A proposal to increase production, for example, deserves a close look at the impact on quality and the capacity of the next operation.</p>
<p>For capital planning, I also built a weighted decision matrix to rank more than 20 projects per site. The useful part of weighting the criteria is the conversation it forces before anyone sees the final ranking. How much weight should delivery carry? What evidence supports the score for quality? Which assumptions would change the order of the projects?</p>
<h2>Protecting the capacity to finish</h2>
<p>In an earlier role, I managed more than ten projects concurrently. I set up reviews with the vice president and project sponsors that ended with a decision to proceed or stop. At the scale of eight mills, that experience shaped how I thought about the work waiting for approval.</p>
<p>We limited work in progress. Two proposals can each make a strong business case and still compete for the same maintenance window or engineering support. When that happens, approving both leaves the scheduling decision to the people already doing the work. I wanted that trade-off visible when leaders decided what to start.</p>
<h2>What a project had to demonstrate</h2>
<p>I designed and rolled out a business system that tracked initiatives in Azure DevOps through a series of decision points, from an initial hypothesis at Level 0 to sustainment at Level 5. At Level 2, I incorporated the six dimensions of the <a href="/frameworks/petrol/">PETROL feasibility checklist</a>, now the G2 Readiness Filter. This was the point to examine whether a site could carry out the proposed change.</p>
<p>Three questions illustrate how the evidence changes as a project advances.</p>
<ul class="pg-list">
<li><strong>Is the problem large enough to pursue?</strong> Establish the starting performance, the period it covers and the consequences for the operation.</li>
<li><strong>Can the site implement the change?</strong> Identify the people, equipment access and operating conditions the work depends on.</li>
<li><strong>Has the process improved?</strong> Compare performance under similar conditions and identify who will monitor it once the project team steps back.</li>
</ul>
<h2>What we learned from the cost of poor quality</h2>
<p>In a process control project spanning three mills, I analysed claims data and established a separate baseline for the cost of poor quality per tonne at each site. The claims gave us a way to examine the losses customers were experiencing. Expressing cost per tonne helped put the financial exposure in the context of each mill’s production volume.</p>
<p>Consider why the denominator matters. If a mill ships fewer tonnes and total claims fall by the same proportion, the claims cost per tonne has stayed flat. A lower total alone would give us little reason to conclude that the process had improved. We would also need to check that the claims and shipments covered comparable production periods.</p>
<p>That baseline answered the first question about the size of the problem. The next step was to narrow the scope to the losses a proposed change could reasonably address. A process change aimed at one defect cannot take credit for every claim on the line.</p>
<h2>How a financial claim can go wrong</h2>
<p>Imagine that a team reduces rework and frees up several hours on a production line. The hours are a measurable operational gain. What they mean financially depends on what happens next.</p>
<p>If the mill has orders waiting and the line limits shipments, the extra time may allow more product to reach customers. If demand is already covered, the benefit may instead come from avoiding consumables or overtime. Counting both the value of extra sales and the full cost of the same recovered hours could overstate the result.</p>
<p>This example illustrates the distinction I bring to portfolio reviews. A project team can explain the physical change in hours, tonnes or defects. Finance reports the realized savings. The published $20M+ figure covers the combined portfolio across the mills. It cannot be assigned to the three-mill quality project or to any single framework.</p>
<h2>What leadership needed each week</h2>
<p>I presented portfolio performance and results to executive leadership weekly. We closed reviews with decisions, owners and dates. That made it possible to return to a specific commitment the following week. Had a sponsor resolved the resource conflict? Had the team established a reliable baseline? Was there enough evidence to advance the work?</p>
<p class="pg-note"><b>Leadership lesson</b><br>Ask the project owner to explain what changed on the floor. Ask what portion of the original loss that change could address. Then ask what Finance reported. Keeping those answers separate protects the credibility of the whole portfolio.</p>
<h2>Further reading</h2>
<p>These American Society for Quality references explain the methods behind project selection and measurement. The portfolio figures come from my professional experience.</p>
<ul class="pg-list">
<li><a href="https://asq.org/quality-resources/decision-matrix">Decision matrix</a> — how to weigh criteria and compare options.</li>
<li><a href="https://asq.org/quality-resources/dmaic">DMAIC</a> — how to establish a baseline, test improvements and maintain control.</li>
</ul>"""),
    ('team-development', 'People leadership', 'Building and leading an operational excellence team of five',
     'How I connected training for engineers to the decisions crews and supervisors make on the mill floor.',
     """<p>Early in my continuous improvement work, I helped redesign a critical changeover with unionized crews. We cut average changeover time by 32.4%. The result that stayed with me was how often crews could finish on target. That figure rose from 13.5% to 93.5%, and the improvement held for 12 months.</p>
<p>Later, when I built and led an operational excellence team of five supporting eight mills, I kept coming back to the difference between those two measures. An engineer could calculate the average and deliver a technically correct report. Could that same engineer tell a superintendent how reliably the next shift could plan around the changeover?</p>
<h2>Building a team across two provinces</h2>
<p>My scope expanded from four operations in Saskatchewan to eight mills across Saskatchewan and Alberta, covering more than 1,000 employees. I hired and onboarded engineers for the operational excellence team in Alberta, coached them and developed the training they would use.</p>
<p>With five people supporting eight mills, we could not assign a dedicated engineer to every operation. I needed the team to have a common way of approaching an unfamiliar process. At the same time, crews at each mill knew details about the work that an engineer arriving from another site could easily miss.</p>
<p>That tension shaped what I chose to teach. An engineer needed to be able to follow material through a process, listen to the people running it and decide which data would help settle a practical question.</p>
<h2>What the changeover taught me about coaching</h2>
<p>Think about the earlier changeover from a scheduler’s perspective. Before the redesign, roughly one changeover in seven met the target. Afterwards, more than nine in ten did. The increase was 80 percentage points. That gives a supervisor a different picture of the process than the reduction in average time alone.</p>
<p>If I were coaching an engineer through that example, I would ask them to bring three things to the floor.</p>
<ul class="pg-list">
<li><strong>A clear start and finish.</strong> Agree with the crew on the events that mark the beginning and end of a changeover. A stopwatch is only useful once everyone is timing the same work.</li>
<li><strong>A view of individual runs.</strong> Put the changeovers in time order and mark the target. Look for the runs that took longer and ask the crew what was happening at the time.</li>
<li><strong>A way to check that the change lasts.</strong> Track both average time and the proportion meeting target. Check whether the improvement holds across comparable changeovers after the initial attention moves elsewhere.</li>
</ul>
<p>The changeover predates my leadership of the five-person team. It illustrates the kind of judgement I wanted engineers to develop when they worked with crews on a new problem.</p>
<h2>Designing the training around decisions</h2>
<h3>Where should we look first?</h3>
<p>I developed value stream mapping and Yellow Belt training. Mapping the work helps an engineer see where material waits, where information changes hands and where an apparent delay may have started. A crew waiting for equipment at the line may be experiencing a problem that began during preparation on the previous shift.</p>
<h3>What evidence would change our minds?</h3>
<p>I built a toolkit around the five stages of DMAIC — Define, Measure, Analyse, Improve and Control. I also developed a 20-day Black Belt curriculum. A practical test for an engineer at the measurement stage is whether another person could use the same records and reproduce the baseline. If two engineers reach different answers, I want to understand why before asking a crew to change its routine.</p>
<h3>When should a supervisor intervene?</h3>
<p>I developed a 30-day masterclass in statistical process control and Lean analytics. This is where a technical judgement can affect an entire shift. Adjusting a process after every small movement can introduce more variation. Missing a genuine shift in performance can allow a problem to continue. An engineer needs to explain the evidence for intervening and what to watch if the team decides to wait.</p>
<h2>Connecting the report to the floor</h2>
<p>One example from my own work involved operating delays. I built a reporting process using SQL Server, Python and Power BI to replace manual data extracts. That work addressed how the data reached the engineer. The harder question for a coaching conversation is what the engineer should do with the report once it arrives.</p>
<p>Imagine a dashboard showing that one delay category accounts for the most lost time. I would ask the engineer to walk through a few of those events with a supervisor. Does the code describe the original interruption or the waiting time that followed it? Could two crews have recorded the same event differently? The answers determine whether the next step is a change to the process, a clearer recording rule or a closer look at the equipment.</p>
<h2>What I expect from a recommendation</h2>
<p>My work took me from hands-on improvement activities with crews and superintendents to weekly performance reviews with executives. An engineer’s recommendation has to make sense in both settings. The crew needs to know what to try and how to tell whether it helped. The executive needs to know what decision is required and what risk comes with it.</p>
<p>For a proposed change to preparation work, for example, I would start with a small trial on comparable changeovers. Agree on the safety requirements, identify who will observe the work and decide how to judge the trial before it begins. If a faster changeover simply transfers extra work to another crew, the team needs to see that consequence too.</p>
<p class="pg-note"><b>Leadership lesson</b><br>When I think about developing an engineer, I start with the decision a supervisor faces on the next shift. Then I work backwards to the evidence, the conversation with the crew and the technical skills the engineer will need.</p>
<h2>Further reading</h2>
<p>These resources explain the methods used in the coaching examples. The changeover results come from my earlier work with production crews.</p>
<ul class="pg-list">
<li>American Society for Quality, <a href="https://asq.org/quality-resources/dmaic">DMAIC</a> and <a href="https://asq.org/quality-resources/pdca-cycle">Plan–Do–Check–Act</a>, on structured improvement and small-scale trials.</li>
<li>NIST/SEMATECH, <a href="https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc31.htm">What are control charts?</a>, on identifying unusual process behaviour.</li>
</ul>""")
]
case_root = '/leadership-case-studies/'
case_title = 'Leadership Case Studies'
intro = 'Three decisions from my work in manufacturing, from setting mill targets to developing the people who carry out the work.'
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
