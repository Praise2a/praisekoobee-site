# -*- coding: utf-8 -*-
G = '/library/glossary/#/term/'

BODY = '''
<p>The numbers move, the project closes, the team goes to the next site, and some weeks later the line is back near where it started. Anyone who has run improvement work has seen it. Nobody faked the result. It was real while the team was standing on the line, and it was never handed over.</p>

<p>The usual explanations are that people resist change or that the standard was weak. Both happen, but neither explains why the same thing shows up on well-run projects with good standards. A more useful explanation is structural, and it comes from how the G-Framework treats the end of a project: a gate that asks only whether the numbers moved can be answered yes while the project team is still making the result happen.</p>

<p class="ar-pull">A result the project team is still producing has not been validated. It has been demonstrated.</p>

<div class="ar-ill"><span class="tag">Illustration, invented</span>
<p>A press line cuts its changeover from 50 minutes to 35 over eight weeks. The project team ran every changeover during the trial, kept the kit cart stocked and corrected steps as they went. The project closes with the measure on target. Over the next two months the cart loses items nobody replaces, a new operator is trained by a colleague who learned the old sequence, and the team is no longer there to catch either. Changeover time creeps back to 44 minutes. No one decided to go back, and the monthly report shows a slow drift, not an event.</p>
<p>The numbers are made up. The pattern is the point: the gain depended on people who were not on the line any more.</p></div>

<h2>What leaves with the team</h2>

<p>During a project the team does three jobs that are never written on the plan. When the team leaves, all three stop at once.</p>

<ul class="ar-keys">
<li><b>Knowledge</b><span>People know how to work the new way. The standard is updated, the work instruction is rewritten, and the training reached the crews who run the process, not just the supervisors who sat in the project meetings.</span></li>
<li><b>Ability</b><span>People can do it under real conditions: on nights, short-handed, with the usual variation in material and the usual pressure on the schedule. Knowledge is the classroom. Ability is the floor.</span></li>
<li><b>Reinforcement</b><span>Someone keeps asking for the new way. While the project runs, that someone is the project team: they check the line, notice the drift and fix the small thing before it grows. After closure nobody has the job.</span></li>
</ul>

<p>These are the last three elements of ADKAR, the Prosci model: Knowledge, Ability and Reinforcement. Awareness and Desire get most of the effort because they are visible and they happen while the programme still has budget: the town hall, the communication plan, the site visits. Then the project completes and change management withdraws just when the remaining three are due. That has little to do with how good the original change plan was.</p>

<p>Prosci says reinforcement should be designed into a change from the start, not added later, and that a single event or a project-close celebration is not enough.<sup><a href="#r2">2</a></sup> John Kotter reached a similar place from a different direction in 1995. Two of his eight reasons transformations fail are declaring victory too soon and not anchoring changes in the culture. His test for the second is that a change sticks when it becomes &ldquo;the way we do things around here.&rdquo;<sup><a href="#r1">1</a></sup></p>

<p>One thing worth saying plainly about reinforcement: without it a change usually does not snap back. It drifts. Drift is harder to notice and harder to argue about, because every week looks a little like the one before.</p>

<h2>Why the gate lets it through</h2>

<p>A conventional stage gate at the end of a project asks one question: did the numbers move? That question can be answered yes on the day the project team is still on the line. Most stage gate pictures end there, with a single arrow after execution, as if shipping the project were the end of the job.</p>

<p>In the G-Framework the work after execution is two gates, and each one asks for something checkable.</p>

<ol>
<li><b>G4, transfer and tracking</b> asks two questions. Did the numbers move against the original baseline, for long enough to tell a real shift from a good month? And can the people who own the work produce the result without us? Knowledge and Ability are exit criteria for this gate, not nice-to-haves.</li>
<li><b>G5, sustainment</b> is reinforcement and nothing else. It can be audited: a named owner on the line, a review cadence that actually runs, a measure still live on a board somebody looks at, and a way to surface drift before it turns into a repeat project.</li>
</ol>

<p>The second question at G4 is the one that is usually skipped, because the evidence for it is awkward to collect. Training records prove that people were told. They do not prove that people can do it. The check that does is watching the work on the shift the project team never attended, with the team out of the area. How long the team stays out is a site decision; what matters is that the period includes at least one ordinary bad week.</p>

<p>Practical criteria worth requiring before G4 is signed off:</p>
<ul>
<li>A crew that was not part of the project has run the new method on its own, including on the least-supported shift.</li>
<li>An operator can say why each critical step is there, not only what it is.</li>
<li>The measure held through at least one ordinary bad week with the project team out of the area.</li>
<li>The line owner has named the first thing they expect to drift, and has a check booked for it.</li>
</ul>
<p>These are recommendations, not a checklist from a standard. Each site should set its own period and its own evidence.</p>

<h2>What reinforcement looks like on the floor</h2>

<p>None of the mechanisms is new. Each has its own entry in the <a href="/library/glossary/">glossary</a>. What the funnel adds is a gate that will not call the work finished until they are running.</p>

<ul>
<li><b><a href="%(G)skaizen-sustainability-audits">Follow-up audits</a></b> at set intervals after an improvement, typically 30, 60 and 90 days. Each one checks that the standard is still in use and the measure still holds, and raises an action if either has slipped.</li>
<li><b><a href="%(G)sleader-standard-work">Leader standard work</a></b>: a written routine of regular tasks for each leader, such as checking the board and walking the line, so that supervision follows a standard like any other work. David Mann describes it as a core element of a lean management system.<sup><a href="#r4">4</a></sup></li>
<li><b><a href="%(G)slayered-process-audit">Layered process audits</a></b> where a missed standard is expensive. People from several levels of management audit the same short list of questions at the process while the work is running. AIAG publishes the CQI-8 guideline for the automotive supply chain.<sup><a href="#r3">3</a></sup> CQI-8 does not fix how many layers there are or how often each audits; the common arrangement of supervisors daily, engineers weekly and plant leaders monthly comes from practitioner articles, and each site decides its own.</li>
</ul>

<p>These work as reinforcement because they answer a question that otherwise has no owner: who asks for this, and when? They do it in a way that does not depend on one motivated person staying in the job.</p>

<h2>Where this breaks</h2>

<p>These are the weak points, and some of them are in the design itself.</p>

<ul>
<li><b>G5 gets declared rather than demonstrated.</b> Nobody wants to tell a plant that its finished project is not finished. Narrowing the gate to reinforcement gives it a standard that can be checked, but a review cadence can run on paper and be dead in practice.</li>
<li><b>Ability gets assumed.</b> It is inferred from the training record, and the inference is where most G4 gates quietly fail.</li>
<li><b>Audits become a formality.</b> A layered audit is only as good as its questions. If the same questions pass for months, the list needs review. Findings that nobody acts on add work and give no protection.</li>
<li><b>It costs capacity.</b> Holding a project open at G4 until the line can run it uses the team&rsquo;s time and, under the WIP limit at G3, a scarce execution slot. The framework&rsquo;s position is that an improvement that decays over eighteen months costs everything it was meant to save, which is worth more than the slot. That is reasoning, not a measurement, and a site with very low slip-back would reasonably choose a lighter gate.</li>
</ul>

<p>There is outside evidence that sustainment is the weak point. Grigg, Goodyer and Frater followed 20 New Zealand manufacturers that had taken part in a government-backed lean programme, assessing them at least two years and again at least eight years after implementation. Lean was being sustained in only one of the 20. Two were trying to sustain it, two were trying to re-implement it, four had abandoned it, and several had gone out of business.<sup><a href="#r5">5</a></sup> The authors point to strategy, leadership, and behaviour and engagement, and conclude that quick-win tools do not create the cultural shift lasting lean needs.</p>
<p>Two limits on that. The firms were small and medium-sized, the programme was lean as a whole and not single projects, and the study says nothing about G4 or G5. And the G-Framework itself has no published before-and-after comparison of how many gains were still holding at six or twelve months. Its case rests on the mechanism described above and on its use in production across 8 mills, not on a measured result.</p>

<h2>Six questions before you close the next project</h2>

<ol>
<li>Who on the line owns the result, by name, and have they agreed to own it?</li>
<li>Has the result been produced on the least-supported shift, with the project team out of the area?</li>
<li>What does the training record actually prove: that people were told, or that they can do it?</li>
<li>Where is the measure now, and who looks at it without being asked?</li>
<li>When is the first follow-up audit, and whose calendar is it in?</li>
<li>What happens, and who hears about it, when that audit fails?</li>
</ol>

<p>If the answers to the first two are not yet &ldquo;yes&rdquo;, the project is not finished. It is still being demonstrated.</p>
''' % {'G': G}

REFS = '''<ol>
<li id="r1">Kotter, J. P. &ldquo;Leading Change: Why Transformation Efforts Fail.&rdquo; <em>Harvard Business Review</em>, spring 1995. Read as a <a href="https://fcm.ucsf.edu/sites/g/files/tkssra17611/files/Kotter_WhyTransformationEffortsFail.pdf" rel="noopener">copy hosted by UCSF</a>. The sections are Error 7, declaring victory too soon, and Error 8, not anchoring changes in the corporation&rsquo;s culture.</li>
<li id="r2">Prosci. <a href="https://prosci.com/blog/adkar-model-reinforcement" rel="noopener">Reinforcement, the Prosci ADKAR Model</a>. Reinforcement is the fifth ADKAR element; the page says it should be designed in from the start and that a single event or a project-close celebration is not enough.</li>
<li id="r3">AIAG. <a href="https://blog.aiag.org/aiag-simplifies-layered-process-audits" rel="noopener">&ldquo;AIAG simplifies layered process audits,&rdquo;</a> 1 June 2015, on the CQI-8 Layered Process Audit Guideline, 2nd edition.</li>
<li id="r4">Mann, D. (2015) <a href="https://www.routledge.com/Creating-a-Lean-Culture-Tools-to-Sustain-Lean-Conversions-Third/Mann/p/book/9781482243239" rel="noopener"><em>Creating a Lean Culture: Tools to Sustain Lean Conversions</em></a>, 3rd ed. Productivity Press. The chapter &ldquo;Standard Work for Leaders&rdquo; covers leader standard work.</li>
<li id="r5">Grigg, N. P., Goodyer, J. E. and Frater, T. G. <a href="https://www.researchgate.net/publication/323209215_Sustaining_lean_in_SMEs_key_findings_from_a_10-year_study_involving_New_Zealand_manufacturers" rel="noopener">&ldquo;Sustaining lean in SMEs: key findings from a 10-year study involving New Zealand manufacturers.&rdquo;</a> <em>Total Quality Management &amp; Business Excellence</em>, first published online 2018, <a href="https://doi.org/10.1080/14783363.2018.1436964" rel="noopener">DOI 10.1080/14783363.2018.1436964</a>. The counts above come from the abstract.</li>
</ol>
<p>The G-Framework material is on <a href="/frameworks/g-framework/">its own page</a>. ADKAR is a Prosci model; the G-Framework uses its Knowledge, Ability and Reinforcement elements at G4 and G5.</p>'''

ARTICLE = dict(
    slug='why-improvements-slip-back',
    path='/learning-hub/articles/why-improvements-slip-back/',
    title='Why improvements slip back after the project team leaves',
    dek='The result was real while the team was on the line. The question a gate should ask is whether the people who own the work can produce it without them.',
    desc='Why gains fade after the project team leaves, and what a transfer gate and a sustainment gate need to check: Knowledge, Ability and Reinforcement, follow-up audits, leader standard work and layered process audits.',
    topic='Sustainment', date='2026-12-23', minutes=8,
    body=BODY, refs=REFS,
    next_text='The G-Framework page sets out G4 and G5 in full, and the glossary has the three audit and routine mechanisms with worked steps.',
    next_links='<a href="/frameworks/g-framework/">The G-Framework</a><a href="/library/glossary/#/term/layered-process-audit">Layered process audit</a><a href="/library/glossary/#/term/leader-standard-work">Leader standard work</a><a href="/learning-hub/articles/why-your-project-list-never-gets-shorter/">Why your project list never gets shorter</a><a href="/learning-hub/articles/what-a-business-case-must-prove/">What a business case must prove</a><a href="/learning-hub/#brief">The Operating Brief</a>',
)
