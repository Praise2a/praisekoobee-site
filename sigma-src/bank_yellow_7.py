"""Yellow Belt question bank, batch 7: Domain II (Define), second set. Numeric answers are recomputed in checks()."""
from bank_lib import make, check
Q = make('yellow', 'YB', 'II', 100)
I = []
def a(*x, **k): I.append(Q(*x, **k))

a('Understand', 'easy', 'Charter element', 'Which item belongs on a project charter?',
  'The name of the project sponsor', ['The full list of data values', 'The final results', 'The control chart'], 'A charter names the sponsor and team.', ['Data comes later.', 'Results come at the end.', 'A control chart belongs to the Control phase.'])
a('Understand', 'medium', 'Charter element', 'A charter lists \u201cassumptions\u201d to:',
  'Record what the team takes as true for planning, so they can be checked later', ['Hide risks', 'Replace the data', 'Give the sponsor an excuse'], 'Assumptions are stated so they can be tested.', ['They make risks visible.', 'They do not replace data.', 'They are not excuses.'])
a('Understand', 'medium', 'Charter element', 'A constraint on a project is:',
  'A limit the team must work within, such as a fixed budget or end date', ['A suggestion', 'A result', 'A cause of the defect'], 'Constraints bound the solution.', ['Constraints are firm.', 'A result comes later.', 'A cause belongs to analysis.'])
a('Apply', 'medium', 'Problem statement', 'Which sentence is a problem statement and not a solution?',
  'Between January and March, 14 percent of invoices were paid late, against a target of 5 percent', ['We need to install new invoicing software', 'Staff should be trained on invoicing', 'The accounts team is careless'], 'It states the size, period and target without naming a fix or a person.', ['It names a solution.', 'It names a solution.', 'It blames people.'])
a('Apply', 'medium', 'Goal statement', 'A baseline of 14 percent late invoices is to fall to 5 percent. What is the reduction in percentage points?',
  '9 points', ['2.8 points', '19 points', '64 points'], '14 \u2212 5 = 9 percentage points.', ['That divides rather than subtracts.', 'That adds instead of subtracting.', 'That is the relative reduction, not the difference in points.'], calc='14-5')
a('Apply', 'hard', 'Goal statement', 'A baseline of 14 percent late invoices is to fall to 5 percent. What is the relative reduction, to the nearest percent?',
  '64 percent', ['9 percent', '36 percent', '280 percent'], '(14 \u2212 5) / 14 = 0.643.', ['That is the points reduction.', 'That is the share remaining.', 'That is the ratio of baseline to target.'], calc='9/14')
a('Understand', 'medium', 'Scope', 'A project to cut delivery time says it covers orders from receipt to dispatch. Which item is outside this scope?',
  'Redesigning the product', ['Picking the order', 'Packing the order', 'Booking the carrier'], 'Product design is not between order receipt and dispatch.', ['Picking is in scope.', 'Packing is in scope.', 'Booking the carrier is in scope.'])
a('Understand', 'medium', 'Project risk', 'A risk register lists:',
  'Possible problems, their likelihood, their impact and planned responses', ['Only completed tasks', 'Team members\u2019 holidays only', 'Only the budget'], 'It records risks and how they will be managed.', ['That is a progress record.', 'Holidays are one input at most.', 'Budget is one input at most.'])
a('Apply', 'medium', 'Risk rating', 'A risk has likelihood 4 and impact 5 on a 1 to 5 scale. What is the risk score if likelihood \u00d7 impact is used?',
  '20', ['9', '1', '45'], 'The risk score is likelihood times impact: 4 \u00d7 5 = 20.', ['That adds the two.', 'That subtracts them.', 'That is not the product.'], calc='4*5')
a('Understand', 'medium', 'Stakeholders', 'Why should a Yellow Belt know who the stakeholders are?',
  'To plan who needs to be informed, consulted or involved', ['To decide who to blame', 'To avoid asking anyone', 'To choose the sponsor\u2019s salary'], 'Stakeholder knowledge guides communication.', ['Blame is not the purpose.', 'Involvement is the point.', 'Salary is unrelated.'])
a('Apply', 'medium', 'Resistance to change', 'A team member says, \u201cWe have always done it this way.\u201d Which response is most constructive?',
  'Ask what they see as the risks of changing and listen', ['Tell them to stop complaining', 'Ignore them', 'Remove them'], 'Listening finds the real concern.', ['Dismissal increases resistance.', 'Ignoring leaves the concern.', 'Removal is premature.'])
a('Understand', 'medium', 'Change management', 'Which factor most helps people accept a process change?',
  'Understanding why it is needed and how it affects them', ['Not telling them until it happens', 'Making it a surprise', 'Reducing their pay'], 'People support what they understand.', ['Secrecy breeds resistance.', 'Surprises breed resistance.', 'Pay cuts do not help.'])
a('Understand', 'easy', 'VOC source', 'A complaint call from a customer is an example of:',
  'Reactive voice-of-the-customer data', ['Process capability data', 'A control chart', 'A cost of quality'], 'It is feedback the customer volunteers, usually after a problem.', ['Capability is computed from measurements.', 'A control chart is a plot.', 'Cost of quality is a financial measure.'])
a('Understand', 'medium', 'VOC source', 'A team observes customers using a product to see where they struggle. This is:',
  'Proactive voice-of-the-customer data gathering', ['A control plan', 'A cost estimate', 'A pilot'], 'Observation collects needs before complaints.', ['A control plan is for sustaining.', 'It does not estimate cost.', 'A pilot tests a change.'])
a('Apply', 'medium', 'Kano', 'Which feature is most likely an attractive (delighter) requirement for a delivery service?',
  'Free live tracking with a one-hour delivery window', ['The parcel arrives at all', 'The parcel is not damaged', 'The address is correct'], 'An unexpected extra delights; the others are basic expectations.', ['Arrival is must-be.', 'No damage is must-be.', 'A correct address is must-be.'])
a('Understand', 'medium', 'CTQ tree', 'In a CTQ tree, the first level beneath the customer need is usually:',
  'Drivers of that need', ['The control limits', 'The sponsor', 'The final results'], 'The tree breaks a need into drivers and then measures.', ['Limits come later.', 'The sponsor is not a driver.', 'Results are outputs.'])
a('Apply', 'hard', 'CTQ measure', 'The customer need is \u201cquick answer to my call\u201d. Which is the best CTQ measure?',
  'Percent of calls answered within 30 seconds', ['Average satisfaction', 'Number of agents', 'Length of the greeting script'], 'It is measurable and ties directly to the need.', ['Satisfaction is too broad.', 'Agent number is an input.', 'Script length is not the need.'])
a('Understand', 'medium', 'SIPOC', 'In a SIPOC, the \u201cC\u201d column lists:',
  'The customers who receive the outputs', ['The causes of defects', 'The controls', 'The costs'], 'Customers receive the outputs.', ['Causes are not in SIPOC.', 'Controls are not in SIPOC.', 'Costs are not a column.'])
a('Apply', 'medium', 'SIPOC', 'A SIPOC for an online order process lists \u201cwarehouse\u201d under Process, \u201cpacked order\u201d under Outputs and \u201cbuyer\u201d under Customers. Where does \u201ccarrier\u201d usually go?',
  'Suppliers or Customers, depending on whether it provides or receives the product', ['Process only', 'Outputs only', 'It is not placed'], 'A carrier receives the packed order and provides transport.', ['A party is not a process step.', 'An output is a thing delivered.', 'Every party is listed.'])
a('Understand', 'medium', 'Process boundaries', 'Defining the start and end of the process at the beginning of the project is important because:',
  'It prevents the team from drifting into unrelated areas', ['It removes the need for data', 'It speeds up the final report', 'It makes the sponsor optional'], 'Clear boundaries focus the work.', ['Data is still needed.', 'The report is unrelated.', 'The sponsor is still needed.'])
a('Apply', 'medium', 'Gantt reading', 'On a Gantt chart, Task B starts only after Task A finishes, and Task C runs in parallel with Task B. What does this tell you?',
  'B depends on A, and B and C can overlap in time', ['A and C cannot overlap', 'C depends on B', 'The chart is wrong'], 'Bars show sequence and overlap.', ['A and C are independent as drawn.', 'C runs in parallel with B, not after it.', 'The chart is consistent.'])
a('Apply', 'medium', 'Duration', 'Task A takes 4 days, then Task B takes 3 days, and Task C takes 5 days starting at the same time as Task B. When does the project end if it ends when B and C are both done?',
  'Day 9', ['Day 7', 'Day 12', 'Day 5'], 'A ends on day 4; C ends on day 4 + 5 = 9, later than B (day 7).', ['That only counts A and B.', 'That adds all three in series.', 'That counts C alone.'], calc='4+max(3,5)')
a('Understand', 'medium', 'Milestone review', 'A tollgate or milestone review is held to:',
  'Check progress and decide whether to continue to the next phase', ['Assign blame for delay', 'Replace the charter', 'Close the data collection'], 'It is a decision point.', ['It is not about blame.', 'The charter stays.', 'Data collection continues as needed.'])
a('Understand', 'medium', 'Communication', 'A weekly one-page update to the sponsor is an example of:',
  'A planned, regular communication', ['A crisis response', 'A data collection method', 'A control chart'], 'It is scheduled and consistent.', ['It is planned, not reactive.', 'It is not a data method.', 'A chart plots data.'])
a('Understand', 'medium', 'Team charter', 'Which belongs in the team\u2019s ground rules?',
  'How decisions are made and how meetings run', ['The final defect rate', 'The customer\u2019s complaint list', 'The supplier\u2019s cost'], 'Ground rules set expectations for behaviour.', ['Results are not rules.', 'Complaints are inputs.', 'Cost is not a rule.'])
a('Understand', 'medium', 'Benefit estimate', 'Which statement about estimating project benefits is most sound?',
  'State the assumptions and have finance review the figures', ['Use the highest number possible', 'Leave the assumptions out', 'Count benefits twice'], 'Documented assumptions allow checking.', ['Inflated numbers harm credibility.', 'Assumptions need recording.', 'Double counting is wrong.'])
a('Apply', 'medium', 'Payback', 'A project costs 12,000 dollars and saves 3,000 dollars a month. What is the simple payback?',
  '4 months', ['0.25 months', '36 months', '15 months'], 'Cost divided by monthly saving: 12,000 / 3,000 = 4.', ['That divides the wrong way.', 'That multiplies.', 'That adds instead of dividing.'], calc='12000/3000')
a('Apply', 'hard', 'Annual saving', 'A project cuts scrap by 150 units a month. Each scrapped unit costs 40 dollars. What is the annual saving?',
  '72,000 dollars', ['6,000 dollars', '600 dollars', '7,200 dollars'], '150 \u00d7 40 \u00d7 12 = 72,000.', ['That is the monthly saving.', 'That is a rounding of the unit cost.', 'That is ten times too small.'], calc='150*40*12')
a('Understand', 'medium', 'Project selection', 'Which project is the stronger candidate for a Yellow Belt team?',
  'A small, well-defined problem in their own work area with data available', ['A company-wide strategy overhaul', 'A problem nobody can measure', 'A project outside their area with no sponsor'], 'Size, scope and data suit the role.', ['It is too large.', 'Without a measure there is no baseline.', 'Without a sponsor it will stall.'])
a('Understand', 'medium', 'Pareto for selection', 'A Pareto chart of complaints shows one type causes 55 percent of them. What does this suggest for choosing a project?',
  'Starting with that type is likely to give the largest effect', ['Ignoring that type', 'Treating all types equally', 'Waiting for more types'], 'A few categories often cause most of the problem.', ['It is the biggest.', 'Equal treatment wastes effort.', 'Waiting delays the benefit.'])
a('Understand', 'easy', 'Team size', 'Which team size is usually most workable for an improvement project?',
  'Five to eight people from the affected areas', ['One person', 'Thirty people', 'Only managers'], 'A small group with the right knowledge works best.', ['One person lacks perspective.', 'Thirty is hard to manage.', 'Managers lack first-hand knowledge.'])
a('Understand', 'medium', 'Sponsor expectations', 'What should a team do if it cannot meet a milestone date?',
  'Tell the sponsor early with the cause and a revised plan', ['Hide it', 'Wait until the end', 'Cancel the project silently'], 'Early notice lets the sponsor help.', ['Hiding damages trust.', 'Waiting makes it worse.', 'Silent cancellation is not acceptable.'])

def checks():
    assert 14 - 5 == 9 and round(9 / 14 * 100) == 64 and 4 * 5 == 20 and 12000 / 3000 == 4 and 150 * 40 * 12 == 72000 and 4 + max(3, 5) == 9
    return check(I)
ITEMS = I
if __name__ == '__main__': print(len(I), checks())
