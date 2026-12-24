"""Yellow Belt question bank, batch 9: Domain IV (Analyze), second set. Numeric answers are recomputed in checks()."""
from bank_lib import make, check
Q = make('yellow', 'YB', 'IV', 100)
I = []
def a(*x, **k): I.append(Q(*x, **k))

a('Apply', 'medium', 'RPN comparison', 'Failure mode P has severity 9, occurrence 2, detection 3. Failure mode R has severity 4, occurrence 6, detection 4. Which has the higher RPN?',
  'R, with 96 against 54', ['P, with 54 against 96', 'They are equal', 'P, with 96 against 54'], 'P = 9\u00d72\u00d73 = 54 and R = 4\u00d76\u00d74 = 96.', ['The values are swapped between the two modes.', 'The two products are different numbers.', 'The 96 belongs to R, not P.'], calc='9*2*3=54; 4*6*4=96')
a('Understand', 'medium', 'FMEA severity', 'In an FMEA, a severity rating of 10 usually means the failure:',
  'Has a very serious effect, such as a safety hazard', ['Is very rare', 'Is easy to detect', 'Costs nothing'], 'Severity describes the seriousness of the effect.', ['Rarity is the occurrence rating.', 'Ease of detection is the detection rating.', 'Severity is about harm, not just cost.'])
a('Understand', 'medium', 'FMEA occurrence', 'A high occurrence score in an FMEA means the cause is:',
  'Likely to occur often', ['Easy to spot', 'Not harmful', 'Already controlled'], 'Occurrence is the frequency of the cause.', ['Ease of spotting is detection.', 'Harm is severity.', 'Controls would lower the score.'])
a('Understand', 'medium', 'FMEA recommended actions', 'After ranking failure modes by RPN, the team should:',
  'Plan actions for the highest risks and recalculate the RPN afterward', ['Ignore the list', 'Only record the results', 'Remove all low-severity modes'], 'The point is to reduce risk and show that it fell.', ['The list is meant to be acted on.', 'Recording alone does not reduce risk.', 'Low severity items may still matter.'])
a('Apply', 'medium', 'RPN after action', 'A mistake-proofing fixture lowers detection from 8 to 2 on a failure mode with severity 6 and occurrence 4. By how much does the RPN fall?',
  '144', ['48', '192', '24'], 'Before: 6\u00d74\u00d78 = 192. After: 6\u00d74\u00d72 = 48. The fall is 144.', ['That is the new RPN, not the fall.', 'That is the old RPN, not the fall.', 'That is 6 \u00d7 4 only.'], calc='192-48')
a('Apply', 'medium', 'Time study', 'A flow has steps taking 4, 6, 2 and 8 minutes of work with 10, 30 and 20 minutes of waiting between them. What is the total time from start to finish?',
  '80 minutes', ['20 minutes', '60 minutes', '100 minutes'], 'Work is 4 + 6 + 2 + 8 = 20; waiting is 10 + 30 + 20 = 60; total 80.', ['That is the work alone.', 'That is the waiting alone.', 'That adds extra time that is not in the data.'], calc='20+60')
a('Apply', 'medium', 'Work share', 'In the same flow, work time is 20 minutes of an 80-minute total. What share is work time?',
  '25 percent', ['75 percent', '20 percent', '4 percent'], '20 / 80 = 0.25.', ['That is the waiting share.', 'That is the minutes, not a percentage.', 'That divides 80 by 20 by mistake.'], calc='20/80')
a('Understand', 'medium', 'Spaghetti diagram', 'A spaghetti diagram shows:',
  'The paths people or items travel, revealing excess movement', ['The distribution of defects', 'The sequence of control limits', 'The cost of each step'], 'Traced paths expose motion and transport waste.', ['That describes a histogram.', 'Limits belong to a control chart.', 'Cost is not shown on it.'])
a('Understand', 'medium', 'Value stream map', 'A value stream map shows:',
  'Material and information flow with times, to find where time is lost', ['Only the organization chart', 'Only the profit', 'Only the defects'], 'It maps flow from request to delivery.', ['It is not an organization chart.', 'It is a flow map, not a profit statement.', 'It shows more than defects.'])
a('Apply', 'medium', '5 whys example', 'A pump failed. Why? The seal leaked. Why? The seal was worn. Why? It was not replaced on schedule. Why? There was no maintenance schedule. What is the most useful root cause?',
  'There was no maintenance schedule for the seal', ['The seal leaked', 'The pump failed', 'The seal was worn'], 'It is a cause in the system that can be acted on.', ['That is a symptom.', 'That is the problem itself.', 'That is an intermediate cause.'])
a('Understand', 'medium', 'Is/is not', 'An is/is-not analysis helps by:',
  'Describing where, when and what the problem is and is not, to narrow the causes', ['Assigning blame', 'Setting the budget', 'Choosing the supplier'], 'The contrast points to what differs.', ['It is not about blame.', 'It does not set budgets.', 'It does not choose suppliers.'])
a('Apply', 'medium', 'Is/is not reading', 'A defect appears on Machine 3 but not on Machines 1 and 2, and only on the night shift. What does this suggest?',
  'Look for what is different about Machine 3 on the night shift', ['The defect is random', 'All machines are the same', 'The gauge never changes'], 'The pattern narrows where to look.', ['A pattern is not random.', 'The data says the machines differ.', 'Nothing here concerns the gauge.'])
a('Understand', 'medium', 'Cause verification', 'How can you confirm that a suspected root cause is real?',
  'Show that changing it changes the problem, for example by removing and restoring it', ['Ask three colleagues if they agree', 'Choose the most senior opinion', 'Wait and see'], 'A test of cause and effect is stronger than opinion.', ['Agreement is not evidence.', 'Seniority is not evidence.', 'Waiting gives no information.'])
a('Understand', 'medium', 'Cause categories', 'On a fishbone, the \u201cmeasurement\u201d branch asks about:',
  'The gauges, methods and definitions used to judge the output', ['The people\u2019s moods', 'The supplier\u2019s price', 'The building colour'], 'Measurement errors can create apparent problems.', ['Mood is not measurement.', 'Price is not measurement.', 'Colour is not measurement.'])
a('Understand', 'medium', 'Swim lane', 'A swim-lane map differs from a basic flowchart because it:',
  'Places each step in the lane of the group that does it', ['Shows only decisions', 'Has no arrows', 'Is drawn without steps'], 'Lanes show who does what and where the hand-offs are.', ['It shows steps and decisions.', 'It uses arrows to show flow.', 'It shows the steps of the process.'])
a('Understand', 'medium', 'Corrective action steps', 'Which is the correct order for a corrective action?',
  'Contain, find the cause, fix the cause, verify it worked', ['Fix the cause, contain, verify, find the cause', 'Verify, contain, fix, find the cause', 'Find the cause, verify, contain, fix'], 'Containment protects the customer first.', ['The cause must be found before it is fixed.', 'Verification comes after the fix.', 'Containment comes early, not last.'])
a('Understand', 'medium', 'Effectiveness check', 'How long should the team follow a corrective action before calling it effective?',
  'Long enough to see the problem not return under normal conditions', ['One day', 'Only until the report is written', 'There is no need to follow it'], 'Recurrence may show only over time.', ['One day is too short.', 'The report is not the test.', 'Follow-up is part of the action.'])
a('Understand', 'medium', 'Preventive thinking', 'Which question belongs to preventive action?',
  'Where else could this type of failure happen?', ['Who caused this?', 'How can we hide it?', 'Why did the customer complain?'], 'It looks ahead and across the system.', ['Blame is not preventive.', 'Hiding is not an action.', 'That concerns the failure already seen.'])
a('Understand', 'medium', 'Mistake-proofing types', 'A fixture that stops the machine when a part is missing is an example of:',
  'A control that prevents the error from continuing', ['A warning only', 'A report', 'Training'], 'The machine will not run, so the defect cannot pass.', ['It does more than warn.', 'It acts in the process itself.', 'It does not rely on knowledge.'])
a('Apply', 'medium', 'Ranking actions', 'Which action is usually the most reliable way to prevent an error?',
  'Redesign so the error cannot occur', ['Remind people to be careful', 'Add a sign', 'Inspect more often'], 'Elimination beats reminders and inspection.', ['Reminders fade over time.', 'Signs depend on attention.', 'Inspection finds errors afterward.'])
a('Understand', 'medium', 'Special cause example', 'Which is an example of special-cause variation?',
  'A sudden jump in defects after a new batch of material arrives', ['The normal scatter in daily output', 'Small hour-to-hour differences', 'The usual spread of readings'], 'A specific event changed the process.', ['That scatter is common cause.', 'Small differences are common cause.', 'The usual spread is common cause.'])
a('Understand', 'medium', 'Reducing common cause', 'Reducing common-cause variation generally requires:',
  'Changing the process or system', ['Reprimanding operators', 'Waiting', 'Adjusting after every point'], 'Common causes are built in.', ['Operators do not own the system.', 'Waiting changes nothing.', 'Over-adjusting adds variation.'])
a('Understand', 'medium', 'Skewed data', 'A distribution has a long tail to the right. Which is true about the mean and median?',
  'The mean is greater than the median', ['The mean is less than the median', 'They are always equal', 'The median is not defined'], 'The tail pulls the mean toward it.', ['That occurs with a left tail.', 'They are equal only when symmetric.', 'The median is always defined.'])
a('Apply', 'medium', 'Normal model', 'Order times are normal with mean 30 and standard deviation 4. About what share lie between 22 and 38?',
  'About 95 percent', ['About 68 percent', 'About 50 percent', 'About 99.7 percent'], 'The interval is two standard deviations on each side.', ['That is one standard deviation.', 'That is one side of the mean.', 'That is three standard deviations.'])
a('Apply', 'medium', 'Binomial mean', 'A process makes 5 percent defective units. In a sample of 100, what is the expected number of defective units?',
  '5', ['0.05', '20', '95'], 'Expected count = 100 \u00d7 0.05 = 5.', ['That is the proportion.', 'That is 100 divided by 5.', 'That is the number of good units.'], calc='100*0.05')
a('Understand', 'medium', 'Correlation size', 'Which correlation coefficient shows the strongest linear relationship?',
  '\u22120.92', ['0.30', '\u22120.10', '0.55'], 'The strength is the size, whatever the sign.', ['A value of 0.30 is a weak relationship.', 'A value of \u22120.10 is a very weak relationship.', 'A value of 0.55 is only moderate.'])
a('Understand', 'medium', 'Zero correlation', 'A correlation of about zero between x and y means:',
  'There is no straight-line relationship, though a curved one could exist', ['x and y are unrelated in every way', 'x causes y', 'y causes x'], 'Correlation measures linear association only.', ['A curve can give r near zero.', 'Correlation does not show cause.', 'Correlation does not show cause either way.'])
a('Apply', 'medium', 'Predict', 'A fitted line is y = 10 + 0.5x, where x is temperature and y is cycle time in minutes. What is the predicted cycle time at x = 24?',
  '22 minutes', ['12 minutes', '34 minutes', '5 minutes'], '10 + 0.5 \u00d7 24 = 22.', ['That is 0.5 \u00d7 24 alone.', 'That adds 10 + 24.', 'That is not the right arithmetic.'], calc='10+0.5*24')
a('Understand', 'medium', 'Independent variable', 'In a study of whether training hours change error rate, the independent variable is:',
  'Training hours', ['Error rate', 'The operator', 'The date'], 'It is the variable believed to drive the other.', ['That is the dependent variable.', 'The operator is not the measure.', 'The date is not the measure.'])
a('Understand', 'medium', 'Alternative hypothesis', 'In a test of whether a new method changes the average cycle time, the alternative hypothesis states:',
  'The average cycle time has changed', ['The average has not changed', 'The sample is too small', 'The data is normal'], 'The alternative is the claim of a difference.', ['That is the null hypothesis.', 'That is a limitation, not a hypothesis.', 'That is an assumption.'])
a('Understand', 'medium', 'Significance level', 'Choosing a significance level of 0.05 means accepting about a 5 percent chance of:',
  'Rejecting a true null hypothesis', ['Accepting a false null hypothesis', 'Having bad data', 'Getting the same sample twice'], 'Alpha is the Type I error risk.', ['That is the Type II error.', 'Alpha is not about data quality.', 'It is unrelated to repeating samples.'])
a('Apply', 'medium', 'Decision', 'A test gives p = 0.08 at a significance level of 0.05. What is the usual conclusion?',
  'Do not reject the null hypothesis', ['Reject the null hypothesis', 'The alternative is proven', 'The null is proven'], 'The p-value is above alpha.', ['That would need p below 0.05.', 'The alternative is not proven.', 'The null is not proven either.'])

def checks():
    assert 9 * 2 * 3 == 54 and 4 * 6 * 4 == 96 and 6 * 4 * 8 - 6 * 4 * 2 == 144 and 20 + 60 == 80 and 20 / 80 == 0.25
    assert 10 + 0.5 * 24 == 22 and 100 * 0.05 == 5
    return check(I)
ITEMS = I
if __name__ == '__main__': print(len(I), checks())
