"""Executive essays. Separate paragraphs with blank lines, headings with # and pull quotes with >."""
from html import escape
from math import ceil
SOURCES = {
 'plants': ('https://www.aeaweb.org/articles?id=10.1257/aer.20170491','Bloom et al., “What Drives Differences in Management Practices?” American Economic Review, 2019.'),
 'system': ('https://www.nist.gov/baldrige/core-values-and-concepts','NIST Baldrige, Core Values and Concepts, especially the systems perspective.'),
 'cost': ('https://asq.org/quality-resources/cost-of-quality','American Society for Quality, Cost of Quality.'),
 'chart': ('https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc31.htm','NIST/SEMATECH, What Are Control Charts?'),
 'flow': ('https://kanbanguides.org/english/','The Kanban Guide, controlling work in progress and selecting new work.'),
 'voice': ('https://www.osha.gov/safety-management/worker-participation','OSHA, Worker Participation, on reporting concerns and providing feedback.'),
 'test': ('https://asq.org/quality-resources/pdca-cycle','American Society for Quality, Plan–Do–Check–Act.'),
}
ESSAYS = []
def essay(slug,title,topic,dek,refs,case,body):
    tags={'#':'h2','>':'p class="ar-pull"'}
    def paragraph(s):
        tag=tags.get(s[0],'p')
        return '<'+tag+'>'+escape(s.lstrip('#> '))+'</'+tag.split()[0]+'>'
    links=[SOURCES[key] for key in refs.split()]
    ESSAYS.append(dict(slug=slug,path='/learning-hub/articles/'+slug+'/',title=title,topic=topic,
        dek=dek,desc=dek,date='2026-12-25',minutes=ceil(len(body.split())/205),
        body='\n'.join(map(paragraph,body.strip().split('\n\n'))),
        refs='<ol>'+''.join(f'<li><a href="{url}">{escape(label)}</a></li>' for url,label in links)+'</ol>',
        next_text='Read a related account from my work in manufacturing.',
        next_links=f'<a href="/leadership-case-studies/{case}/">Leadership case study</a><a href="/learning-hub/articles/">All articles</a>'))

essay('why-strategy-execution-fails','Why Strategy Execution Fails Despite Good Planning','Strategy',
      'Two managers, one electrician and a Friday shutdown. Who gets to decide which promise the plant will keep?',
      'plants system test','strategy-deployment',"""
On Monday, the plant manager tells the leadership team that late deliveries have to come down. On Tuesday, the quality manager gets approval to install a sensor that could catch a recurring defect. By Thursday afternoon, both managers have booked the same electrician for the same four hours on Friday.

The electrician finds out first.

This is an illustrative story, but the position that electrician is in will be familiar to anyone who has ever been handed two urgent jobs and told to use good judgement. Choosing between them means deciding which commitment the company will break. The person with the least authority over either commitment has been left to make the call.

# How two good plans collide

Suppose the delivery team wants to use the shutdown to repair a feed unit that keeps stopping the line. Quality needs the same window to install the sensor. Both jobs require four hours. Both teams have the parts. Both have a credible estimate of the loss they want to prevent. Neither job involves a mandatory safety or compliance requirement, which would change the decision.

Look at either plan on its own and it appears ready. Put the two schedules side by side and the company has committed eight hours of electrical work against four hours of capacity.

I think about that difference when I hear that a strategy failed because people resisted change. Before asking why someone failed to execute, I want to see the calendar they were given.

# The same company can run several different ways

In a 2019 American Economic Review paper, Nicholas Bloom and colleagues reported results from two waves of a survey covering 35,000 U.S. manufacturing plants. Forty percent of the variation they observed in structured management practices was between plants belonging to the same firm.

That figure describes differences in management practices. It does not measure the percentage of strategies that fail or tell us what caused a particular delay. It does give a leader with several sites good reason to visit more than one planning meeting before assuming the corporate process works the same way everywhere.

In my own work across eight mills, I standardized how we reported yield, availability and productivity. We set targets for different product mixes and reviewed the results weekly. The common format made it easier to ask a consistent question across sites. When a gap kept recurring, who was going to investigate it, and when would we hear back?

The Friday example takes that question one step further. What happens when the person we name is already committed to something else?

# What I would ask before giving up the shutdown

First, what happens if each job waits? A job with a large annual benefit may be inexpensive to defer for seven days. A smaller job might have to wait six weeks for the next suitable outage. Comparing annual benefits alone hides that difference.

Second, what protection is already in place? Suppose the quality manager confirms that a temporary inspection is catching the defect and can remain effective for another week. Maintenance confirms the feed unit has stopped the line on four of the last five shifts. The next shipment has a firm departure time. I would give the repair the Friday window, subject to the team confirming the work can proceed safely.

Now change one fact. The inspection misses a defect that could reach the customer. The previous decision needs reopening immediately. Quality may need to hold affected material while the team assesses the risk. A priority list that cannot respond to new evidence is a poor substitute for judgement.

# Give the team that waits a real answer

The easy part is telling maintenance it has the electrician. The harder conversation is with quality. Its manager still owns the defect problem and now has one less opportunity to solve it.

I would want the meeting record to say who owns the temporary inspection, when the next installation window is reserved, who will confirm the electrician’s availability and what would trigger an earlier review. If the next window is uncertain, put that uncertainty beside the plant manager’s name. Otherwise, quality walks out with the same responsibility and fewer means to meet it.

> When I approve a priority, I want the person whose work just moved to know what changed, who made the decision and when their work will resume.

# Find out whether the decision paid off

At the following review, ask how many stops the feed unit caused after the repair, whether the shipment left on time and what happened to inspection workload. Then check the sensor installation date. A repaired feed unit and another missed installation window would tell two different stories about the quality of the decision.

You can try a small version of this at your next planning meeting. Ask the owners of your three highest priorities to bring the name of the specialist, equipment window or approval they need next. Put those commitments on a single calendar. Look for the first overlap and resolve it before anyone leaves.

The electrician should arrive on Friday knowing which job to do. The two managers should know why. And the person who made the trade-off should still be there next week to answer for it.
""")

essay('economics-of-operational-excellence','The Economics of Operational Excellence','Finance',
      'A crew frees up ten hours. What would have to happen for those hours to show up in the financial results?',
      'cost system','portfolio-management',"""
The crew has shortened a changeover. The supervisor has the time records. The production manager has already multiplied the hours by the shop rate. Then someone from Finance asks which line in next month’s accounts will move.

That question can make an excellent project team feel as if its work has just been dismissed. I would keep the time records on the table and pull up the production schedule. The answer usually sits somewhere between the two.

# Follow the next ten hours

Take a hypothetical line that recovers ten hours a week. Someone values those hours at a fully allocated rate of $400 an hour. The resulting $4,000 looks precise. Yet some of that rate may pay for the building, depreciation and salaried supervision. Those expenses can remain unchanged when a changeover gets shorter.

Consider three ways the next week could unfold.

The first plant has been paying overtime. Its scheduler cancels six overtime hours because the work now fits into the regular week. If the avoidable cost is $90 per hour, the immediate reduction is $540. The other four hours remain available. Check the payroll record and whether another department had to cover the work.

The second plant has a backlog. The improved line limits shipments, and downstream operations have room. It uses all ten hours to ship 20 additional units at a contribution of $75 per unit after incremental costs. That is $1,500 of additional contribution, provided the orders are truly incremental. A shipment pulled forward from next week may only change the timing.

The third plant has spare capacity and no overtime. It uses the time to train two operators. The cross-training may prove valuable when a senior operator is away. Today the plant can document ten hours recovered and two people trained. It has no basis yet for claiming a payroll reduction.

# The same hour can appear in two budgets

One trap is especially easy to miss. Operations books the ten hours at the shop rate. Sales books the contribution on the additional units. At the portfolio review, both figures arrive as separate wins.

Ask the scheduler to walk through the ten hours once. Which hours disappeared from a paid shift? Which produced more units? Were extra materials, inspection or freight needed? Different benefits can coexist, but each needs its own evidence. Adding a full allocation for the recovered hours to the margin they generated can count the same gain twice.

# Give the operational result a permanent home

ASQ’s cost of quality framework distinguishes prevention and appraisal from the cost of failures inside the operation and failures that reach customers. That distinction helps when a team spends more on inspection while it works to reduce claims. Follow both expenses over a comparable period. A decline in claims alone leaves half the story untold.

In the portfolio I led, Finance reported more than $20 million in realized savings across more than 1,200 projects. That is a portfolio result. The changeover numbers above are invented to show how I would examine a single claim.

My preference is to keep the operational gain visible even when the financial column is blank. It lets the supervisor take credit for the time the crew recovered and gives management a decision to make about how to use it.
""")

essay('when-kpi-reporting-becomes-a-liability','When KPI Reporting Becomes a Management Liability','Performance',
      'A late order can disappear from a dashboard without leaving the loading dock. Start with the promise the customer heard.',
      'chart system','strategy-deployment',"""
The customer remembers Tuesday. Your order system says Friday. The truck left Thursday, so the dashboard shows an on-time shipment. The customer has already called twice asking where it is.

Imagine explaining at the next review that both the customer and the report are right. The report used the latest scheduled date. The customer used the date your team originally promised. Someone changed a field to make the production schedule useful, and in the process erased the evidence of a broken promise.

# What changed when the number improved?

Suppose a plant commits to ship 100 orders this month. Eighty leave by the original date. Fifteen of the remaining twenty are rescheduled and ship by their revised dates. Five miss both dates.

The team can now report 95% adherence to the revised schedule and 80% adherence to the original promise. The same 100 orders support both calculations. No one had to manipulate a single shipping record.

The 95% measure helps a planner decide whether the revised schedule is workable. The 80% measure tells the commercial team something about the promises it makes. Presenting the first number to answer the second question is where the trouble starts.

# Keep the history that makes a decision possible

I would preserve the original commitment, the current schedule, the actual shipment time and the reason for any revision. A customer who asks the plant to hold a shipment deserves a separate reason code from a plant that ran out of material. Keep both records available when deciding how to treat a legitimate customer change.

Then take a sample of the fifteen rescheduled orders. Read the correspondence. Ask who requested the change and when the customer first knew. If the same shortage appears repeatedly, bring the buyer into the review. If customers keep asking for later dates, the sales and planning teams have a different problem to examine.

# A colour cannot tell you what to do

Once the definition is stable, look at the sequence of results. NIST’s guidance on control charts explains why a nonrandom pattern can deserve attention even when individual points remain within control limits. A green cell can hide a steady drift. A single red week may also reflect routine variation in a process that has never been capable of meeting the promise consistently.

Before reaching for a chart, check whether the calculation changed. If the plant switched from original to revised dates in June, a jump in June could be entirely administrative. Recalculate the earlier months on the same basis if the records exist. Otherwise mark the break in the series.

# Start with the complaint that seems impossible

At the next review, choose one order that the dashboard calls successful and the customer calls late. Ask someone from sales and someone from planning to reconstruct its history together.

If they agree on what happened but disagree on what the number means, you have found a management decision hiding inside a reporting rule. Decide which promise the company intends to measure before asking anyone to improve it.
""")

essay('hidden-cost-of-too-many-projects','The Hidden Cost of Too Many Improvement Projects','Portfolio',
      'Every project is on budget. The one engineer they all need has six weeks of work due by Friday.',
      'flow test','portfolio-management',"""
Ask six project sponsors how much support they need from the controls engineer. Each says a day or two. Ask the engineer when she last had an uninterrupted day to finish a job.

That is where I would start looking for the cost of an overloaded portfolio. It rarely appears on a project expense report. It appears in the time between a team being ready to test a change and someone being available to help them do it.

# The cost of a fair allocation

Consider three fictional improvements that have passed their technical reviews. Each needs two full days with the same specialist before the plant can use it. She has two days available for projects each week. All other work is complete, and there are no safety or regulatory dependencies.

Each improvement would avoid $1,000 of scrap for every full week it operates. Assume the estimates hold, implementation happens at the end of a week and benefits start the following Monday.

Split the specialist’s time evenly and all three jobs finish at the end of week three. Give her one job at a time and the first finishes at the end of week one, the second at the end of week two and the third at the end of week three.

The labour bill is identical. So is the date the last job finishes. The difference is that the first job has two productive weeks and the second has one before the evenly divided schedule delivers anything. That is $3,000 of avoidable scrap in this example, even if switching between tasks takes no time at all.

# When the arithmetic changes

The example assumes the work can be divided freely. A real site may need a supplier visit, a planned outage or a particular product run to test the change. If the first job cannot be tested until next month, giving it the specialist’s only free day now may buy nothing.

The Kanban Guide describes a pull system in which new work starts when capacity is available. The useful detail for an executive is deciding whose capacity matters. An engineering department can have room overall while the only person authorized to commission a particular installation has none.

# Give sponsors a choice they can see

For the next four weeks, ask each sponsor to name the first date their project could produce a usable result, the scarce resource it needs and the consequence of waiting one more week. Mark immovable windows and mandatory work first. Then order the discretionary work.

I would make one more change to the review. When a sponsor asks to move up the list, show the sponsor whose date would move back. Let both explain the consequence while the person with authority to choose is still in the room.

The strongest argument for limiting simultaneous projects is often sitting in the budget already. It is the scrap the plant keeps paying for while three nearly finished solutions wait for the same engineer.
""")

essay('why-improvement-teams-lose-support','Why Continuous Improvement Teams Lose Executive Support','Leadership',
      'What a supervisor hears when the same request for help comes back as another workshop invitation.',
      'voice test','team-development',"""
Imagine a supervisor opening an invitation to a third workshop on missing tools. The subject line says “Sustainment.” The two replacement cabinets approved at the last workshop have yet to arrive.

If the supervisor declines, what will the executive sponsor hear? Perhaps that production is too busy to participate. Perhaps that the team needs help with engagement. Both explanations leave out the purchase order.

# Where credibility goes missing

An improvement team can be busy and useful while its standing falls with both executives and crews. The executive sees a calendar full of events and keeps hearing about the same delays. The crew gives up time to explain a problem and watches another shift search for the same tool.

In this example, the most useful thing the improvement lead can do before booking another meeting is to find the person holding the order. Maybe procurement needs a cost centre. Maybe the proposed location blocks an aisle. Maybe the cabinets were delivered to another building. Each answer points to a different owner.

There is a harder possibility. The cabinets may have arrived, and the tools may still be missing. Now we have a reason to go back to the crew, acknowledge that the first idea fell short and ask what happened during the trial.

# What I would put in front of the sponsor

Start with the last commitment. “We agreed to trial point-of-use storage on the finishing line. The cabinet is still awaiting location approval. We need a facilities decision by Thursday to run the trial during the next product change.”

That short account tells the sponsor what the team tried, where progress stopped and what authority would help. If the sponsor cannot make that decision, ask for the person who can. Leave with a name and a date to report back to the shift.

There is a useful parallel in OSHA’s guidance on worker participation in safety programmes. It asks employers to provide feedback so workers know their concerns have been heard and addressed. I apply that principle to improvement work too. The person who first raised the issue should hear what became of it, including when management declines a proposal.

# Put the recommendation at risk

Suppose the cabinet is installed. Agree in advance on what would count as evidence. During comparable changeovers, record how long crews spend looking for tools, whether the right tools are available and who now replenishes them. Include the night shift. A day-shift gain can be an unpaid debt to the person who spends half an hour restocking before handover.

A small trial follows the logic of Plan–Do–Check–Act. It also gives the improvement lead permission to return with an uncomfortable finding. If the tool is missing because it is away for calibration, a cabinet alone will never solve the problem.

# Cancel one meeting

Before your next steering committee, ask for the oldest unresolved commitment that requires a leadership decision. Resolve it, decline it with a reason or tell the people waiting exactly what evidence is missing. Then ask the improvement lead to report back to the original crew.

If I were that supervisor, the most convincing invitation to the next workshop would be a message telling me what happened after the last one.
""")

essay('enterprise-business-system-that-lasts','Designing an Enterprise Business System That Lasts','Operating systems',
      'The real test comes when the manager who built the system takes a holiday and the night shift has a problem.',
      'system plants test','strategy-deployment',"""
At 2 a.m., a supervisor puts a batch on hold. The product is safely contained. The customer expects a shipment at noon. The quality manager who normally coordinates the response is away, and the person covering the role cannot open the shared record.

By morning, three people have made their own spreadsheets. The plant manager will spend the first half of the daily meeting establishing which one is current.

This hypothetical night shift is the test I would give an enterprise business system before rolling it out to another site. Follow one decision through a change of shift, a change of function and the absence of a key person. See where the work stops.

# Start with the authority to act

In the example, the supervisor needs to know how to identify and contain affected material. An authorized quality representative needs the evidence required for disposition. Customer service needs a reliable time for the next update. Nobody should infer release authority from the urgency of a delivery.

For each handover, identify the named role, its authorized alternate and the record both can access. Test the permissions on the workstation people actually use at night. A role on an organization chart does little good if its alternate cannot read the inspection record.

# Decide what every site must share

Across eight mills, I used a common format to report yield, availability and productivity while setting targets for different product mixes. The distinction between what stays common and what varies locally matters just as much in the night-shift example.

I would standardize the minimum information that must travel with a hold. Which material is affected? What is its status? Who has authority to make the next decision? When is the next update due? Local teams may use different inspection methods or storage locations. The person taking over should still be able to answer those four questions.

NIST’s Baldrige guidance describes a systems perspective as managing the components of an organization together. A useful way to see whether that happens is to follow the same batch from the quality record into dispatch. If one system shows a hold while the other still offers the product for shipment, both departments can follow their own procedures and leave the business exposed.

# Give each review a different job

At shift handover, the immediate question is whether the material is secure and the next owner has accepted responsibility. At the daily meeting, the question is what stands in the way of a disposition and what the customer has been told. At the weekly review, ask whether delays recur when a particular role is absent or a particular test is required.

If the same unresolved item travels through all three meetings, look at the authority available in each room. Escalation should bring the problem to someone who can make a decision the previous owner could not.

# Run the absence test

Choose a recent closed case, remove personal and customer details and replay it with the designated alternates. Keep the exercise separate from live release controls. Ask each participant to find the record, explain what they may authorize and pass the case to the next person. Record the first point at which someone reaches for a personal phone number.

Fix that dependency and repeat the exercise on another shift. The most revealing result may be a small one. A colleague who once needed to call a manager at home can now locate the approved instruction, reach the authorized alternate and give the customer a time for the next update.

That is the kind of continuity I would want to see before describing a business system as ready to scale.
""")
