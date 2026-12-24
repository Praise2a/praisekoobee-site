"""Yellow Belt question bank, batch 10: Domain V (Improve and Control), second set. Numeric answers are recomputed in checks()."""
from bank_lib import make, check
Q = make('yellow', 'YB', 'V', 100)
I = []
def a(*x, **k): I.append(Q(*x, **k))

a('Understand', 'medium', 'Improvement selection', 'A team has three solution ideas. Which step should come before choosing one?',
  'Compare them against agreed criteria such as impact, cost and ease', ['Pick the cheapest without checking', 'Pick the one the sponsor mentioned first', 'Pick all of them at once'], 'Agreed criteria make the choice open and defensible.', ['Cheapest may not work.', 'Authority is not evidence.', 'Doing all at once hides what worked.'])
a('Apply', 'medium', 'Cost-benefit', 'A fix costs 6,000 dollars once and saves 1,500 dollars a month. How many months until the savings cover the cost?',
  '4 months', ['9,000 months', '0.25 months', '7.5 months'], '6,000 / 1,500 = 4.', ['That multiplies instead of dividing.', 'That divides the wrong way round.', 'That is not the arithmetic.'], calc='6000/1500')
a('Understand', 'medium', 'Implementation plan', 'Which item belongs in an implementation plan?',
  'Tasks, owners, dates and how progress will be checked', ['Only the savings estimate', 'A list of root causes', 'The charter signatures'], 'A plan says who does what by when.', ['Savings are one input.', 'Causes belong to Analyze.', 'Signatures belong to the charter.'])
a('Understand', 'medium', 'Pilot size', 'A pilot should usually be:',
  'Small enough to limit risk but representative enough to learn from', ['As large as the whole plant', 'One unit only', 'Chosen where nothing can go wrong'], 'A good pilot balances risk and realism.', ['Full scale defeats the purpose.', 'One unit teaches little.', 'An easy site hides problems.'])
a('Apply', 'medium', 'Before and after', 'A pilot reduced late orders from 10 percent to 6 percent. What is the relative reduction?',
  '40 percent', ['4 percent', '60 percent', '0.4 percent'], '(10 \u2212 6) / 10 = 0.40.', ['That is the points difference.', 'That is the share remaining.', 'That is the proportion written as a percent without scaling.'], calc='4/10')
a('Understand', 'medium', 'Mistake-proofing', 'What is the main difference between prevention and detection in mistake-proofing?',
  'Prevention stops the error from occurring, detection signals it after it occurs', ['They are the same', 'Detection is always better', 'Prevention only warns'], 'Prevention is stronger because the defect never forms.', ['They are different ideas with different strength.', 'Prevention is generally stronger.', 'Warning is a form of detection.'])
a('Understand', 'medium', 'Kanban', 'A kanban system limits:',
  'The amount of work in progress', ['The number of customers', 'The quality of the product', 'The shift length'], 'Cards cap what can be started.', ['Customers are not limited.', 'Quality is not capped.', 'Shifts are unrelated.'])
a('Understand', 'medium', 'Total productive maintenance', 'Total productive maintenance (TPM) aims to:',
  'Keep equipment reliable by involving operators in basic care', ['Replace all equipment yearly', 'Stop maintenance', 'Have only technicians touch machines'], 'Shared ownership prevents breakdowns.', ['Replacement is costly and unnecessary.', 'Maintenance is essential.', 'Operators take part in TPM.'])
a('Apply', 'medium', 'Availability', 'A machine is scheduled for 480 minutes and is down for 48 minutes. What is its availability?',
  '90 percent', ['10 percent', '48 percent', '99 percent'], '(480 \u2212 48) / 480 = 0.90.', ['That is the downtime share.', 'That is the downtime minutes.', 'That overstates the uptime.'], calc='432/480')
a('Understand', 'medium', 'Visual controls', 'A shadow board that shows where each tool belongs is a:',
  'Visual control that makes missing items obvious', ['Statistical test', 'Control chart', 'Gauge study'], 'It shows at a glance what is in place.', ['It tests nothing statistically.', 'A control chart plots data.', 'It does not study a gauge.'])
a('Understand', 'medium', 'Standardize', 'After a successful pilot, what should happen to the new method?',
  'It should be documented as the standard and the people trained in it', ['It should stay a secret', 'It should be left to each person', 'It should be discarded'], 'A written standard makes the gain repeatable.', ['Others need it.', 'Variation returns without a standard.', 'It worked, so keep it.'])
a('Apply', 'hard', 'Control limit use', 'A chart has a centre line of 50 and control limits at 44 and 56. A point plots at 55. What does this tell you?',
  'The point is inside the limits, so no signal on its own', ['The point is above the upper limit', 'The process has failed', 'The limits are wrong'], '55 lies between 44 and 56.', ['The upper limit is 56.', 'One inside point is no failure.', 'The limits are given.'], calc='44<55<56')
a('Understand', 'medium', 'Specification vs control limit', 'A product point lies inside the control limits but outside the specification. What does this mean?',
  'The process is behaving as usual, but its usual output does not meet the requirement', ['The process is out of control', 'The specification is wrong', 'Nothing needs to be done'], 'Control and capability are separate questions.', ['It is within the limits.', 'The customer sets the specification.', 'The product is outside the requirement.'])
a('Understand', 'medium', 'Sustaining', 'Which of these best helps a gain last?',
  'A named owner, a measure that is checked regularly, and a reaction plan', ['A one-off celebration', 'A thicker procedure', 'A larger team'], 'Ownership and monitoring keep the process in place.', ['A celebration does not keep the process.', 'Length does not ensure use.', 'Team size does not ensure sustainment.'])
a('Understand', 'medium', 'Lessons learned', 'At project closure, a lessons-learned review is used to:',
  'Capture what worked and what did not so others can use it', ['Assign blame', 'Delay the closure', 'Skip handover'], 'Learning is shared for later projects.', ['The aim is learning.', 'Closure goes ahead.', 'Handover is still required.'])
a('Apply', 'medium', 'Audit finding', 'A control plan says to check a setting hourly, but the audit finds it checked twice a shift. What is the best response?',
  'Find out why, and either fix the barrier or change the plan with approval', ['Ignore it', 'Blame the operator', 'Delete the check'], 'The gap shows that the plan or the conditions need attention.', ['Ignoring lets it drift further.', 'Blame does not fix the cause.', 'Removing the check removes the control.'])
a('Understand', 'medium', 'Response plan', 'Who should know what to do when a measure goes out of limits?',
  'Everyone who runs or supports the process, as stated in the reaction plan', ['Only the sponsor', 'Only the quality department', 'Nobody until a customer complains'], 'The people closest to the process must act quickly.', ['The sponsor is too far from the work.', 'Quality cannot respond to everything.', 'Waiting for complaints is too late.'])
a('Apply', 'medium', 'Rate of defects after change', 'Defects were 20 per 1,000 units before a change and 5 per 1,000 after. By what percent did the defect rate fall?',
  '75 percent', ['25 percent', '15 percent', '4 percent'], '(20 \u2212 5) / 20 = 0.75.', ['That is the share remaining.', 'That is the difference in counts, not a percent.', 'That is the ratio of before to after.'], calc='15/20')
a('Understand', 'medium', 'Process capability after improvement', 'After an improvement, a team wants to show the process now performs better. Which evidence is strongest?',
  'A control chart and capability measure over several weeks', ['One good day', 'The team\u2019s opinion', 'A single operator\u2019s report'], 'Sustained data shows real change.', ['One day could be luck.', 'Opinion is not data.', 'One report is anecdotal.'])
a('Understand', 'medium', 'Continuous improvement', 'Why is the check step in PDCA important?',
  'It shows whether the change produced the intended result', ['It replaces the plan', 'It ends the cycle forever', 'It assigns blame'], 'Checking turns a change into learning.', ['The plan is still needed.', 'The cycle repeats.', 'The aim is evidence, not blame.'])

def checks():
    assert 6000 / 1500 == 4 and (10 - 6) / 10 == 0.4 and (480 - 48) / 480 == 0.9 and (20 - 5) / 20 == 0.75 and 44 < 55 < 56
    return check(I)
ITEMS = I
if __name__ == '__main__': print(len(I), checks())
