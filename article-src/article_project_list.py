# -*- coding: utf-8 -*-
G = '/library/glossary/#/term/'

BODY = '''
<p>Many improvement portfolios share the same shape. The list of projects is long, every item on it is genuinely in progress, and each month&rsquo;s review ends with a few new items added and very few removed. Everyone is busy and the list does not get shorter.</p>

<p>The common reaction is to ask for better prioritization. That helps less than it should, because the list is long for a structural reason: nothing in the system makes finishing a project the price of starting another. In the G-Framework that price is set at G3, a hard limit on work in progress. This article is about what that limit does, the arithmetic behind it, and where it fails.</p>

<p class="ar-pull">Starting is free and finishing is not. A portfolio that charges nothing for starts will always fill up with starts.</p>

<h2>The arithmetic</h2>

<p>The relationship that explains a long list is not new. John Little proved in 1961 that in a stable system the average number of items inside it equals the average arrival rate times the average time each item spends there.<sup><a href="#r1">1</a></sup> Operations people use the rearranged form: average time in the system equals the number of items in progress divided by the rate at which they finish. It is on the site as <a href="%(G)slittles-law">Little&rsquo;s Law</a>. The Kanban Guide, written for software and knowledge work, defines work in progress simply as work started but not yet finished.<sup><a href="#r2">2</a></sup></p>

<div class="ar-ill"><span class="tag">Illustration, invented</span>
<p>A plant has 24 improvement projects open. Its crews and engineers finish about two a month. Divide: the average project takes 12 months from the day it starts to the day it finishes. Nobody planned a year. It is what 24 open projects and two completions a month produce.</p>
<p>Cap the open projects at 6 and keep the same two completions a month. The same division gives 3 months. The other 18 projects have not disappeared. They wait in the backlog, where waiting costs almost nothing, instead of waiting half-done on the floor, where it costs attention, crew time and credibility.</p>
<p>The numbers are made up. The division is not.</p></div>

<p>Two cautions on that example, because it is easy to oversell. First, the law describes averages in a system that is roughly stable. It will not tell you how long any one project takes, and a site that adds and drops projects in bursts will see the average drift. Second, it assumes the completion rate stays the same when WIP drops. In practice it often rises, because people spend less time switching between projects, but that is an effect to measure at your own site, not one to promise. If the rate falls instead, the cap has hurt, and you will see it in the numbers within a quarter or two.</p>

<h2>Why the list keeps growing</h2>

<p>Three things keep it growing, and they are separate problems.</p>

<ol>
<li><b>Starting is cheap and visible.</b> A kickoff, a name on a board and an owner generate the feeling of progress. Finishing is slow and is the only part that pays. With no constraint on starts, the unconstrained pull from a large queue produces the same state every time: many initiatives, all in progress, none close to done, every owner carrying several, and a review that reports activity because there are no completions to report. The G-Framework page describes the same state.</li>
<li><b>Nothing can be killed.</b> Items raised by competent people who saw a real problem stay on the list indefinitely, because no criterion exists to remove them. The entry gate fixes this: nothing enters G1 without a business case tied to safety, quality, cost, delivery or people. A criterion that everyone applies in the same way does the arguing in advance. An orphan that cannot name the objective it serves is not rejected as a matter of opinion. It does not qualify.</li>
<li><b>Unready work gets pulled.</b> A project that starts before its outage window, crew or scope is settled holds an execution slot while it waits for something it should already have had. Everything behind it waits too. The cost of unreadiness lands on the queue, not on the project that was unready, which is why nobody feels responsible for it.</li>
</ol>

<h2>What the limit at G3 does</h2>

<p>G3 is the neck of the funnel. Work is pulled from the project backlog at G2 only when something in execution finishes. That is the whole rule, and its effect is to make every start a trade. If you want a project started, one has to finish, or one has to be explicitly stopped.</p>

<p>The second half of that sentence matters as much as the first. Stopping a project in execution has to be a legitimate outcome, recorded at the gate, with the reason. Otherwise the limit becomes a queue of zombies, projects nobody will finish and nobody will cancel, holding slots forever.</p>

<p>Four design choices make it work, and each has a failure mode if skipped.</p>

<ul class="ar-keys">
<li><b>Where the queue sits</b><span>At G2, not inside G3. Planned work waiting in the backlog costs almost nothing. Half-finished work in execution costs resource and decays. The limit is a decision about where to carry the inventory.</span></li>
<li><b>Ready to start</b><span>Anything in G2 must be ready to start. Feasibility is finished there, not begun. The PETROL checklist is run before an item is allowed to wait. A backlog without verified readiness is a list of intentions, and pulling from it is gambling.</span></li>
<li><b>One owner, one plan</b><span>Each slot holds one initiative with one plan and one owner. That also caps how many a single person carries.</span></li>
<li><b>A visible board</b><span>Real states, a pull signal, and the age of each item in the queue as the health measure, instead of sprint completion. Aging shows a stuck item before the quarterly review does.</span></li>
</ul>

<p>The cadence comes from Scrum and the pull mechanism and caps come from Kanban, in the hybrid usually called Scrumban. Improvement work often waits on an outage window or a production run, and forcing it into fixed two-week sprints produces carryover and fiction in the burndown. So the framework keeps the cadence and the explicit definition of done, and drops the fixed sprint length. For the Kanban side, see <a href="%(G)skanban">kanban</a> in the glossary; for the number itself, <a href="%(G)sstandard-wip">standard WIP</a>.</p>

<h2>What the number should be</h2>

<p>The framework does not give a universal number, and a figure offered without knowing the site should be treated with suspicion. A reasonable starting point: count the crews or owners who can genuinely run an initiative from start to finish at the same time, and set the limit at that count or a little below. Then adjust with evidence. If slots sit empty while the backlog is ready, the limit is too low. If items in G3 are ageing and owners are carrying more than one, it is too high.</p>

<p>This is a suggestion for a starting value. It is not a published rule, and each site should set its own.</p>

<p>Once the number is fixed and completions are roughly steady, something new becomes possible. You can tell a plant manager when their project will start. Before the limit that question has no honest answer, because the answer depended on whatever else happened to be open.</p>

<h2>Where this breaks</h2>

<ul>
<li><b>Exceptions erode the cap.</b> A safety fix, a regulatory deadline or a request from someone senior is a good reason to start now, and each one is easy to defend. A cap with unrecorded exceptions is a cap in name only. What helps is making the exception cost something visible: if it goes in ahead of the limit, name what moves out or waits.</li>
<li><b>The backlog becomes a dumping ground.</b> A limit at G3 pushes the queue to G2. If G2 has no readiness check and no ageing review, the list is still long, only in a different place, and the first pull from it will fail. The entry gate at G1 and the readiness check at G2 are what keep this honest.</li>
<li><b>Pull by resource is not pull by priority.</b> When a mechanical crew frees up, it draws forward the highest-ranked item that crew can execute, which may not be the highest-ranked item overall. That is correct, and it is also how priority gets quietly subverted. The discipline is to state the reason when a lower-ranked item goes first.</li>
<li><b>The intake can close.</b> If people see that new ideas wait months, they stop submitting. G0 has to stay genuinely open, or the portfolio narrows to what leadership already thought of. Waiting at G0 and G2 needs to be visible and expected, not a sign anyone is being ignored.</li>
<li><b>It requires saying no.</b> The mechanism is simple. The difficulty is in the room, when a senior sponsor wants their project started now. A WIP limit moves that conversation to the moment it is cheapest and most honest, in front of the people who own the work. It does not make the conversation pleasant.</li>
</ul>

<p>On evidence: Little&rsquo;s result is a proof, and the Kanban Guide describes the practice of WIP limits, but neither measures an improvement portfolio. The G-Framework has no published before-and-after comparison of project lead times with and without the limit. Its case rests on the arithmetic above and on its use in production across 8 mills, not on a measured result.</p>

<h2>Six questions before the next review</h2>

<ol>
<li>How many projects are open in execution right now, and how many do you finish in a month? Divide the first by the second.</li>
<li>Does anyone own more than one project in execution at the same time?</li>
<li>What is the oldest item at G2, and has anyone confirmed it is still ready to start?</li>
<li>When was a project last stopped on purpose, and who recorded why?</li>
<li>Can every item in the portfolio name the safety, quality, cost, delivery or people objective it serves?</li>
<li>What was started in the last quarter ahead of the limit, and what did it displace?</li>
</ol>

<p>If question 1 gives a number larger than anyone expected, the list was never a prioritization problem. It was a limit that nobody had set. The other half of the same funnel, what happens after a project finishes, is in <a href="/learning-hub/articles/why-improvements-slip-back/">Why improvements slip back after the project team leaves</a>.</p>
''' % {'G': G}

REFS = '''<ol>
<li id="r1">Little, J. D. C. &ldquo;A Proof for the Queuing Formula: L = &lambda;W.&rdquo; <em>Operations Research</em> 9(3), 1961, pp. 383&ndash;387. <a href="https://doi.org/10.1287/opre.9.3.383" rel="noopener">DOI 10.1287/opre.9.3.383</a>. Bibliographic details checked against the <a href="https://ideas.repec.org/a/inm/oropre/v9y1961i3p383-387.html" rel="noopener">RePEc record</a>. The operations form, lead time equals work in process divided by completions, is described in Little&rsquo;s own review, &ldquo;Little&rsquo;s Law as Viewed on Its 50th Anniversary&rdquo; (<a href="https://people.cs.umass.edu/~emery/classes/cmpsci691st/readings/OS/Littles-Law-50-Years-Later.pdf" rel="noopener">copy hosted by UMass</a>). The law needs a system that is stable on average.</li>
<li id="r2">Kanban Guides. <a href="https://kanbanguides.org/the-kanban-guide/2020.7" rel="noopener">The Kanban Guide, version 2020.7</a>. Defines work in progress as work started but not yet finished, and WIP limits as creating a pull system in which new work is pulled only when capacity exists. A newer version (2025.5) exists on the same site.</li>
</ol>
<p>The G-Framework material, including the gate definitions used here, is on <a href="/frameworks/g-framework/">its own page</a>. The WIP limit at G3 and the hybrid of Scrum cadence with Kanban pull are described there.</p>'''

ARTICLE = dict(
    slug='why-your-project-list-never-gets-shorter',
    path='/learning-hub/articles/why-your-project-list-never-gets-shorter/',
    title='Why your project list never gets shorter',
    dek='Every project on the list is in progress, so none of them is close to done. A limit on work in progress is what turns starting into a trade.',
    desc='Why improvement portfolios keep growing, the Little\'s Law arithmetic behind it, and how a WIP limit at G3, a ready backlog at G2 and a business-case gate at G1 keep the list short.',
    topic='Portfolio', date='2026-12-23', minutes=8,
    body=BODY, refs=REFS,
    next_text='The G-Framework page sets out the gates and the WIP limit in full, and the glossary has the pull and flow terms used here.',
    next_links='<a href="/frameworks/g-framework/">The G-Framework</a><a href="/library/glossary/#/term/littles-law">Little&rsquo;s law</a><a href="/library/glossary/#/term/kanban">Kanban</a><a href="/learning-hub/articles/what-a-business-case-must-prove/">What a business case must prove</a><a href="/learning-hub/#brief">The Operating Brief</a>',
)
