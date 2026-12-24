"""Yellow Belt question bank, batch 2: Domain II (Define). Original families. Status 'machine-checked' only."""
from bank_lib import make, check
Q = make('yellow', 'YB', 'II')
I = []
def a(*x, **k): I.append(Q(*x, **k))

# --- II.A voice of the customer, project selection, stakeholders, SIPOC
a('Understand', 'easy', 'CTQ', 'A customer says, \u201cI want my order to arrive quickly.\u201d Turning this into a critical-to-quality (CTQ) requirement means:',
  'Stating a measurable target, such as delivery within two working days', ['Repeating the sentence on the charter', 'Choosing a supplier', 'Drawing a fishbone'], 'A CTQ is measurable and specific.', ['A vague wish is not yet a measure.', 'Supplier choice is separate.', 'A fishbone explores causes, not requirements.'])
a('Understand', 'medium', 'Kano model', 'A customer is not impressed when a hotel room has a clean bed, but is very unhappy if it is dirty. In the Kano model the clean bed is a:',
  'Must-be requirement', ['Attractive requirement', 'One-dimensional requirement', 'Reverse requirement'], 'Must-be needs are expected and only noticed when missing.', ['Attractive features delight when present and are not missed when absent.', 'One-dimensional needs give more satisfaction as performance rises.', 'A reverse requirement is a feature some customers do not want.'])
a('Understand', 'medium', 'Kano model', 'A phone maker adds a feature customers did not ask for, and it delights them. In the Kano model this is a:',
  'Attractive (delighter) requirement', ['Must-be requirement', 'Indifferent requirement', 'Constraint'], 'A pleasant surprise that raises satisfaction when present is an attractive feature.', ['Must-be needs are assumed.', 'An indifferent one makes no difference.', 'A constraint limits the project.'])
a('Understand', 'easy', 'Voice of the customer', 'Which is a way to gather the voice of the customer?',
  'A structured interview with customers', ['A review of last year\u2019s budget', 'The shift handover log', 'A tool-wear chart'], 'Interviews collect needs straight from the customer.', ['A budget is internal, so it does not voice the customer.', 'A handover log is internal.', 'A tool-wear chart is internal process data.'])
a('Understand', 'medium', 'Voice of the customer', 'Which statement about customer surveys is most accurate?',
  'Leading questions and a low response rate can bias the results', ['A survey always represents all customers', 'More questions always give better data', 'Surveys cannot be wrong'], 'Question wording and who answers both affect the result.', ['Only responders are represented.', 'Long surveys lower response and quality.', 'Surveys have bias like any method.'])
a('Apply', 'medium', 'Project selection', 'A team ranks three candidate projects by saving, effort and risk. Project A saves 80,000 dollars with low effort; B saves 120,000 with very high effort and high risk; C saves 20,000 with low effort. Which is the best first choice on these facts?',
  'A, because the saving is large for the effort and risk', ['B, because the saving is highest', 'C, because the effort is lowest', 'None; every project should be started at once'], 'A balances saving against effort and risk.', ['B\u2019s saving comes with high effort and risk.', 'C is easy but saves little, so it adds little value.', 'Resources are limited, so projects are prioritized.'])
a('Understand', 'medium', 'Project selection', 'Which is a good reason to link a project to a business goal?',
  'It makes the project matter to the sponsor and get resources', ['It removes the need for data', 'It guarantees success', 'It lets the team skip the charter'], 'Alignment gives the project priority and support.', ['Alignment gives priority, but the problem must still be measured.', 'Nothing guarantees success.', 'The charter is still needed.'])
a('Understand', 'easy', 'Stakeholders', 'Which group is a stakeholder of a project?',
  'Anyone affected by or able to influence the project', ['Only the project team', 'Only customers', 'Only senior managers'], 'Stakeholders include all who are affected by or influence the work.', ['The team is only one of the groups with a stake in the project.', 'Customers are one group.', 'Managers are only one of the groups with a stake in the project.'])
a('Apply', 'medium', 'Stakeholder analysis', 'A stakeholder has high influence over the project and low support for it. What is the sensible response?',
  'Engage them early to understand concerns and win support', ['Ignore them', 'Send monthly newsletters only', 'Wait until the project ends to inform them'], 'High influence with low support is a risk to manage actively.', ['Ignoring risks blocking the project.', 'A newsletter is too passive.', 'Waiting increases resistance.'])
a('Apply', 'medium', 'Stakeholder analysis', 'A stakeholder has low influence and high interest. Which approach fits best?',
  'Keep them informed', ['Ignore them', 'Give them the final say', 'Remove them from the list'], 'They care but cannot change the outcome much, so keep them informed.', ['Interest should be recognized.', 'They have little influence.', 'They still belong on the list.'])
a('Understand', 'easy', 'SIPOC', 'In SIPOC, the letter S stands for:',
  'Suppliers', ['Steps', 'Standards', 'Samples'], 'SIPOC is suppliers, inputs, process, outputs, customers.', ['Steps are in the process.', 'Standards are not a SIPOC column.', 'Samples are not a column.'])
a('Apply', 'easy', 'SIPOC', 'In a SIPOC for invoice payment, the signed purchase order that starts the process belongs under:',
  'Inputs', ['Outputs', 'Customers', 'Process'], 'It is something the process receives.', ['Outputs are what the process delivers.', 'Customers receive the output.', 'The process is the set of steps.'])
a('Apply', 'easy', 'SIPOC', 'In the same SIPOC, the payment sent to the supplier belongs under:',
  'Outputs', ['Inputs', 'Suppliers', 'Process'], 'It is what the process delivers.', ['Inputs are what the process receives, not what it delivers.', 'Suppliers provide inputs.', 'The process is the steps.'])
a('Understand', 'medium', 'SIPOC', 'What is the main use of a SIPOC diagram at the start of a project?',
  'To agree the boundaries and the high-level shape of the process', ['To compute the sigma level', 'To assign blame', 'To list every minor step in detail'], 'It gives a one-page view of start, end and parties.', ['SIPOC is a map of the process, not a metric.', 'SIPOC describes the process, not who is at fault.', 'Detail comes from a process map.'])
a('Understand', 'medium', 'Supply chain', 'In a simple supply chain, the party that receives the product from your plant is your:',
  'Customer', ['Supplier', 'Competitor', 'Regulator'], 'Whoever receives your output is your customer.', ['Suppliers send you inputs.', 'Competitors sell to the same market.', 'Regulators set rules but do not receive the product.'])
a('Understand', 'medium', 'Internal customers', 'The packing area uses cut parts from the cutting area. From the cutting area\u2019s side, packing is:',
  'An internal customer', ['A supplier', 'A stakeholder with no interest', 'An external customer'], 'People inside the organization who use your output are internal customers.', ['Packing receives the output.', 'Packing is directly affected by the output.', 'Packing is inside the organization.'])
a('Apply', 'hard', 'CTQ translation', 'A customer wants \u201cdocuments with no mistakes\u201d. Which is the best measurable CTQ?',
  'Fewer than 2 errors per 100 documents', ['As few errors as possible', 'Good documents', 'Documents the customer likes'], 'It is a number and a unit that can be checked.', ['\u201cAs few as possible\u201d has no target.', '\u201cGood\u201d is not measurable.', '\u201cLikes\u201d is subjective and cannot be checked.'])

# --- II.B charter and planning
a('Understand', 'easy', 'Project charter', 'A project charter is best described as:',
  'A short agreement on the problem, goal, scope and team', ['A detailed process map', 'A final report', 'A set of control charts'], 'It records what the project will do and who is involved.', ['A process map is a separate document with more detail.', 'A final report comes at the end.', 'Control charts are data tools.'])
a('Understand', 'medium', 'Problem statement', 'Which is the best problem statement?',
  'In the last quarter, 8 percent of orders shipped late against a 2 percent target', ['Our shipping is awful', 'We should buy a new scheduling system', 'The warehouse team does not work hard enough'], 'It states what, how much, when and against what.', ['It has no measure, so progress cannot be judged.', 'It names a solution before the problem is defined.', 'It blames people and gives no facts.'])
a('Understand', 'medium', 'Goal statement', 'Which goal statement is the best?',
  'Cut late orders from 8 percent to 2 percent by 30 June', ['Improve delivery', 'Do our best on delivery', 'Make customers happier'], 'It has a measure, a baseline, a target and a date.', ['\u201cImprove\u201d has no target.', 'It has no measure, so progress cannot be judged.', 'It is vague, with no baseline, target or date.'])
a('Understand', 'medium', 'Scope', 'Why does a charter state what is out of scope?',
  'To prevent the project growing without agreement', ['To make the project look smaller', 'To avoid reporting results', 'To hide the problem'], 'Stating exclusions protects the schedule and resources.', ['The aim is clarity, not making the project look smaller.', 'Results still need reporting.', 'Exclusions do not hide the problem.'])
a('Apply', 'medium', 'Scope', 'A sponsor asks the team to add a second product line to a project already under way, with no more time. What should the team do first?',
  'Discuss the effect on time and resources and agree the change in writing', ['Agree and say nothing', 'Refuse and stop the project', 'Ignore the request'], 'Scope changes are decisions with consequences.', ['Silent growth causes late projects.', 'Stopping is extreme; the change can be discussed first.', 'Ignoring the sponsor damages trust.'])
a('Understand', 'easy', 'Milestones', 'A milestone in a project plan is:',
  'A key point or deliverable that marks progress', ['A daily task', 'A supplier', 'A budget line'], 'It marks a significant event.', ['Tasks are smaller pieces of the work, not the marker of progress.', 'A supplier is a party to the project, not a progress marker.', 'A budget line is a cost, not a progress marker.'])
a('Understand', 'medium', 'Communication plan', 'A communication plan should say:',
  'Who needs what information, from whom, how and when', ['Only the project end date', 'Only the team\u2019s names', 'Only who to blame'], 'It sets out the audience, message, channel and timing.', ['It covers far more than the end date.', 'Names alone are not a plan.', 'Blame has no place in it.'])
a('Apply', 'medium', 'Communication plan', 'A project affects night-shift workers who never attend the day meetings. Which communication step is best?',
  'Brief them at a night-shift meeting or by a short written update', ['Assume they will hear second hand', 'Send the update after the project is closed', 'Ask them to attend day meetings only'], 'Reaching each group where and when they work.', ['Second hand news is unreliable.', 'Late news breeds resistance.', 'It excludes the group who most need the news.'])
a('Understand', 'medium', 'RACI', 'In a RACI chart, the \u201cA\u201d stands for:',
  'Accountable', ['Approved', 'Assigned', 'Aware'], 'The accountable person owns the outcome.', ['Approval is not the term.', 'Assigned is not the term.', 'The A in RACI is not \u201caware\u201d.'])
a('Apply', 'medium', 'RACI', 'A RACI chart shows two people marked \u201cA\u201d for the same task. What is the problem?',
  'Each task should have one accountable person', ['There is no problem', 'Both should also be \u201cR\u201d', 'The task should be removed'], 'Shared accountability tends to mean none.', ['It is a problem, because accountability is split.', 'It does not fix accountability.', 'The task is still needed.'])
a('Understand', 'medium', 'Work breakdown', 'Breaking a project into smaller deliverables and tasks is called a:',
  'Work breakdown structure', ['Pareto chart', 'Scatter plot', 'Control plan'], 'A WBS decomposes the work so it can be estimated and assigned.', ['A Pareto chart ranks categories.', 'A scatter plot relates two variables.', 'A control plan is for sustaining.'])
a('Apply', 'hard', 'Critical path', 'A project has two paths. Path 1 takes 5 + 4 + 6 = 15 days. Path 2 takes 8 + 3 = 11 days. How long is the project, and which path sets it?',
  '15 days; Path 1', ['11 days; Path 2', '26 days; both paths', '15 days; Path 2'], 'The longest path sets the duration.', ['The shorter path does not set the end.', 'Parallel paths do not add.', 'The 15 days are right, but Path 2 is the shorter path.'], calc='max(5+4+6, 8+3)=15')
a('Apply', 'medium', 'Gantt chart', 'A Gantt chart is best for:',
  'Showing tasks against a calendar', ['Showing the share of defects by cause', 'Showing the shape of a distribution', 'Showing correlation'], 'Bars on a time axis show scheduling and overlap.', ['That describes a Pareto chart.', 'That describes a histogram.', 'That describes a scatter plot.'])
a('Understand', 'medium', 'Risk to a project', 'Which is a sensible response to a project risk with high impact and high likelihood?',
  'Plan a way to prevent it or reduce its effect', ['Hope it does not happen', 'Remove it from the plan', 'Tell the team to work faster'], 'High risks need an active plan.', ['Hoping the risk does not occur is not a plan.', 'Deleting it does not remove the risk.', 'Working faster does not address it.'])
a('Understand', 'easy', 'Project closure', 'Which is part of closing a project?',
  'Handing over to the process owner and recording what was learned', ['Deleting the data', 'Ending contact with the sponsor', 'Starting a new project without review'], 'Handover and learning are closure activities.', ['Data may be needed later.', 'The sponsor should hear the result.', 'A review of what worked comes before a new project.'])

def checks():
    assert max(5 + 4 + 6, 8 + 3) == 15
    return check(I)
ITEMS = I
if __name__ == '__main__': print(len(I), checks())
