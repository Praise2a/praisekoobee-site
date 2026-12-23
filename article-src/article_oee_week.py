# -*- coding: utf-8 -*-
BODY = '''
<p>A weekly OEE figure that meets its target is easy to report and easy to believe. It is also an average, and an average is the one thing a bad day cannot be seen through. A line can hit its number while one shift lost more than half its output, and nothing on the weekly chart will say so.</p>

<p>This article works through one invented week to show how that happens, then through three habits that make a good number say less than it appears to: averaging percentages, moving the ideal rate, and trimming the planned time. It uses the OEE formulas from the <a href="/lean-sensei/oee-ooe-and-teep/">OEE, OOE and TEEP course</a> and the <a href="/glossary/">glossary</a> without change. The last section covers where DIFT and the G-Framework take over, because a weekly OEE figure on its own does not tell anyone whether a project is needed.</p>

<p class="ar-pull">OEE is a diagnostic. The week gives the average, the day gives the problem, and the downtime record gives the cause.</p>

<h2>The formulas, as the site defines them</h2>

<p>OEE is availability times performance times quality. Because each factor is a ratio of times, the same figure comes from fully productive time divided by planned production time.</p>

<ul>
<li>Availability = operating time &divide; planned production time</li>
<li>Performance = (ideal cycle time &times; total count) &divide; operating time</li>
<li>Quality = good count &divide; total count</li>
<li>OEE = availability &times; performance &times; quality = fully productive time &divide; planned production time</li>
</ul>

<p>The glossary works one case through: a caster with 128 h of planned production time, 114 h of operating time, 102 h of net operating time and 97.6 h of fully productive time. Availability is 0.891, performance 0.895, quality 0.957, and OEE is 76.3 percent, which equals 97.6 &divide; 128. The check is worth doing on any figure you are shown: multiply the three factors, then divide fully productive time by planned time, and the two answers should agree.</p>

<div class="ar-ill"><span class="tag">Illustration, invented</span>
<p>A packing line is planned for 24 hours a day over a five-day week, so planned production time is 120 h. The site has a weekly OEE target of 75 percent. Fully productive time by day was:</p>
<ul>
<li>Monday: 21.6 h, which is 90 percent of 24 h</li>
<li>Tuesday: 19.2 h, 80 percent</li>
<li>Wednesday: 8.4 h, 35 percent</li>
<li>Thursday: 20.4 h, 85 percent</li>
<li>Friday: 20.4 h, 85 percent</li>
</ul>
<p>The total is 90.0 h. Weekly OEE is 90.0 &divide; 120, which is 75.0 percent. The week meets its target, and the report goes out as green.</p>
<p>Wednesday is the problem. Planned time was 24 h and operating time was 14 h, so availability was 14 &divide; 24, or 0.583. The line ran at an ideal-rate equivalent of 12 h in those 14 h, so performance was 12 &divide; 14, or 0.857. Of that output, 8.4 h worth was good, so quality was 8.4 &divide; 12, or 0.700. Multiplied: 0.583 &times; 0.857 &times; 0.700 = 0.350, which matches 8.4 &divide; 24.</p>
<p>All of the numbers and the line are made up. The week was built to show the effect, and it does not describe any real line.</p></div>

<h2>What the weekly figure cannot show</h2>

<p>In the example, Wednesday lost 10 h to stops, about 2 h to slow running and about 3.6 h of output to rejects. Those three losses belong to three different families in the Six Big Losses, and they probably have three different causes. The weekly figure folds them into one number that sits exactly on target.</p>

<p>Four things are lost when a day or a shift is folded into a week.</p>

<ul class="ar-keys">
<li><b>Which day</b><span>An average of 75 percent is consistent with five days at 75 or with four at 85 and one at 35. The first is a process that behaves. The second is a process that works and then fails, and it needs a different response.</span></li>
<li><b>Which factor</b><span>Wednesday&rsquo;s loss was spread across all three factors. A week where the same OEE came from availability alone would point at a different team and different tools.</span></li>
<li><b>How often</b><span>One 10 h stop and forty 15-minute stops are both 10 h of downtime. The first is a repair and the second is a minor-stop problem, and the hours alone cannot tell them apart.</span></li>
<li><b>Which direction</b><span>A week that meets target can still be getting worse. If the previous three weeks were at 82 percent, 75 is a decline that reads as a pass.</span></li>
</ul>

<p>None of this is a fault of the formula. OEE answers one question, how much of the planned time produced good output at the ideal rate. It was never built to say how that time was lost.</p>

<h2>Three ways a good number can be made better than it is</h2>

<p>Each of these can happen without anyone intending it. Each is covered by the glossary under the mistakes to avoid, and each is easy to test with arithmetic.</p>

<ul class="ar-keys">
<li><b>Averaging percentages</b><span>Take two shifts. The first is planned for 8 h at 80 percent OEE and produces 6.4 h of fully productive time. The second is planned for 2 h, at 20 percent, and produces 0.4 h. The simple average of 80 and 20 is 50 percent. The correct figure is the total fully productive time over the total planned time: 6.8 &divide; 10, which is 68 percent. Add the times first and divide once. In the invented week above all five days carry equal planned time, which is why a simple average happened to match.</span></li>
<li><b>Moving the ideal rate</b><span>Performance is built on the ideal cycle time, so changing it changes OEE with no change on the line. If Wednesday&rsquo;s ideal cycle time were relaxed by 10 percent, performance would go from 0.857 to 0.943 and OEE from 35.0 to 38.5 percent. The glossary says the ideal rate must be agreed and stated, and that nameplate speed is not the right choice by default. A stated ideal rate that has not changed is the reason a trend means anything.</span></li>
<li><b>Trimming planned time</b><span>If Wednesday&rsquo;s 10 h stop were reclassified as planned maintenance and taken out of planned production time, planned time would fall from 24 h to 14 h. Fully productive time stays at 8.4 h, so the day moves from 35 to 60 percent. The week moves from 90 &divide; 120 = 75.0 percent to 90 &divide; 110, which is 81.8 percent. Nothing on the line changed. The loss moved from OEE to a place the number does not look. OOE and TEEP use wider time bases, so read beside OEE they show what the planned-time boundary has excluded.</span></li>
</ul>

<p>A useful rule for any OEE figure in a review is to ask for three things beside it: the planned-time definition, the ideal rate, and whether the aggregate was calculated from times or from percentages. If any one is missing, the number cannot be compared with last month&rsquo;s.</p>

<h2>What to look at next to the weekly number</h2>

<p>No extra tool is needed. The weekly figure goes beside four small things that are usually already in the data.</p>

<ol>
<li>The daily or shift figure, shown as the lowest value as well as the average.</li>
<li>The three factors for the period, so that the bar for the week can be read as availability, performance or quality.</li>
<li>Hours lost by reason, grouped into the six loss categories, with the number of events beside each.</li>
<li>The same figures for the previous periods on the same definitions, so that direction is visible.</li>
</ol>

<p>Where the reason coding is weak, that is the first thing to repair. A downtime log where most hours go to &ldquo;other&rdquo; supports a weekly figure and nothing beyond it. The glossary lists using a single reason for everything as a common mistake for this reason.</p>

<h2>From a bad day to a decision about a project</h2>

<p>Finding Wednesday does not by itself justify a project. A one-off event with a known cause, repaired and recovered, is a repair. The question at the front of the funnel is different: is this loss recurring, is it getting worse, and is it large enough to compete for one of the limited execution slots?</p>

<p>That is the question the <a href="/frameworks/dift-index/">DIFT Index</a> is built to help with. It works from the downtime record by reason, and brings Duration, Impact, Frequency and Trend into one score, then points to a first response. In the G-Framework it belongs to strategy planning and acts at G0 to G2, where it shows why a project is needed. The OEE week finds the day to look at. The ranked downtime reasons show which causes are worth a project. The case that follows then has to meet the tests in <a href="/learning-hub/articles/what-a-business-case-must-prove/">What a business case must prove before a project starts</a>, including a baseline taken before any work begins.</p>

<p>The OEE figure is useful at that later point too. At G4 the question is whether the numbers moved against the original baseline for long enough to tell a real shift from a good month. An OEE baseline that was stated with its planned-time definition and ideal rate can be checked. One that was not can only be argued about. The wider issue of what happens after the project team leaves is covered in <a href="/learning-hub/articles/why-improvements-slip-back/">Why improvements slip back after the project team leaves</a>.</p>

<h2>Where this breaks</h2>

<ul>
<li><b>Hunting for the worst day every time.</b> One bad day in a week is not always a signal. If the process has normal variation, some low days are expected. The question is whether the low day has a reason that can be named and whether it recurs.</li>
<li><b>OEE used as a target for people.</b> The glossary lists this as a mistake. When an operator or supervisor is judged on the number, the pressure moves to the definitions: planned time shrinks, reasons get reclassified, and the figure improves while the line does not.</li>
<li><b>Comparing unlike equipment.</b> A 75 percent line that runs a high mix with frequent changeovers and a 75 percent line on a single product are not the same achievement. The glossary says OEE is not suitable for comparing unlike equipment without care.</li>
<li><b>Too many views.</b> Daily figures, factor splits and loss tables are only useful if someone reads them. A short routine that looks at the lowest day, the largest loss and the direction is better than a dashboard nobody opens.</li>
<li><b>Not enough data for the trend.</b> A direction drawn from three weeks is weak evidence. Say so, and wait for more data when the decision is not urgent.</li>
</ul>

<p>On evidence: the formulas and definitions here are the site&rsquo;s own, and the week is invented. The article does not report a measured improvement from any of the habits it describes. The arithmetic can be checked by hand, which is the only claim it makes for itself.</p>

<h2>Six questions before the next OEE review</h2>

<ol>
<li>What is the lowest day or shift in the period, and is it named in the report?</li>
<li>Was the aggregate calculated from times, or by averaging percentages?</li>
<li>Is the planned-time definition written down, and has it changed since the last baseline?</li>
<li>Is the ideal rate stated, and was it agreed or taken from nameplate speed?</li>
<li>Is the downtime coded to a reason, and what share goes to &ldquo;other&rdquo;?</li>
<li>If a project is proposed from this data, does the case record the baseline with its definitions?</li>
</ol>

<p>If question 3 gets a pause, the number is not yet comparable to anything. Fix that before debating the target.</p>
'''

REFS = '''<p>The OEE, OOE and TEEP formulas, the Six Big Losses and the common mistakes quoted here come from the site&rsquo;s own pages: the <a href="/lean-sensei/oee-ooe-and-teep/">OEE, OOE and TEEP course</a> and the <a href="/glossary/">glossary</a>. The glossary traces OEE to TPM and Seiichi Nakajima. That book was not consulted for this article. The DIFT Index, G-Framework and business-case points come from <a href="/frameworks/dift-index/">DIFT Index</a> and <a href="/frameworks/g-framework/">the G-Framework</a>. The packing line and its week are invented, and every figure in the illustration was checked by hand against the formulas above.</p>
<p>No outside source is cited. Two journal papers on OEE were looked for and could not be opened from here, so they are left out.</p>'''

ARTICLE = dict(
    slug='when-a-good-oee-hides-a-bad-week',
    path='/learning-hub/articles/when-a-good-oee-hides-a-bad-week/',
    title='When a good OEE hides a bad week',
    dek='A weekly OEE that meets target can hide a day that lost most of its output. One invented week shows how, and how averaging, the ideal rate and planned time change the answer.',
    desc='How a weekly OEE figure can meet its target while one day fails, worked with checked arithmetic, and how DIFT and the G-Framework take over at G0 to G2.',
    topic='OEE', date='2026-12-23', minutes=8, draft=True,
    body=BODY, refs=REFS,
    next_text='The OEE course and the glossary hold the formulas in full. DIFT ranks downtime reasons, and the earlier articles cover the business case and what happens after a project closes.',
    next_links='<a href="/lean-sensei/oee-ooe-and-teep/">OEE, OOE and TEEP</a><a href="/frameworks/dift-index/">DIFT Index</a><a href="/learning-hub/articles/what-a-business-case-must-prove/">What a business case must prove</a><a href="/learning-hub/articles/why-improvements-slip-back/">Why improvements slip back</a><a href="/learning-hub/#brief">The Operating Brief</a>',
)
