"""Yellow Belt question bank, batch 4: Domain IV (Analyze). Numeric answers are recomputed in checks(). Status 'machine-checked' only."""
from bank_lib import make, check
Q = make('yellow', 'YB', 'IV')
I = []
def a(*x, **k): I.append(Q(*x, **k))

# --- IV.A waste and failure risk
a('Apply', 'easy', 'RPN', 'A failure mode is scored severity 7, occurrence 4 and detection 5. What is its risk priority number?',
  '140', ['16', '35', '28'], 'RPN = severity \u00d7 occurrence \u00d7 detection = 7 \u00d7 4 \u00d7 5 = 140.', ['That adds the three scores.', 'That multiplies only severity and detection and leaves out occurrence.', 'That multiplies only severity and occurrence and leaves out detection.'], calc='7*4*5')
a('Apply', 'medium', 'RPN priority', 'Failure mode X has RPN 96 and severity 3. Failure mode Y has RPN 72 and severity 10. Which deserves attention first?',
  'Y, because a severity of 10 is a safety-type risk even though its RPN is lower', ['X, because its RPN is higher and nothing else matters', 'Neither, because RPN below 100 is always safe', 'X, because severity never matters'], 'High-severity items are reviewed regardless of the total.', ['RPN alone can hide high-severity items.', 'There is no universal safe level.', 'Severity is a key input.'])
a('Understand', 'easy', 'FMEA', 'In FMEA, a high detection score means that the failure is:',
  'Hard to detect before it reaches the customer', ['Easy to detect', 'Impossible to occur', 'Not harmful'], 'On the usual scale, a high number means poor detection.', ['That would be a low score.', 'Occurrence covers likelihood.', 'Severity covers harm.'])
a('Understand', 'medium', 'FMEA', 'Which action reduces the occurrence score of a failure mode?',
  'Remove or control its cause, for example with a mistake-proofing fixture', ['Add another inspector at the end', 'Write a longer procedure only', 'Move the failure to another shift'], 'Reducing the cause lowers how often it happens.', ['An inspector improves detection, not occurrence.', 'A longer procedure alone rarely changes occurrence.', 'Moving it does not remove it.'])
a('Understand', 'easy', 'Value-added', 'Which activity is non-value-added but may be necessary, such as a legal inspection?',
  'Required non-value-added activity', ['Pure waste with no requirement', 'Value-added work', 'Customer delight'], 'Some activities add no value to the customer but are required.', ['Pure waste has no requirement.', 'Value-added changes the product.', 'Delight is a Kano concept.'])
a('Understand', 'medium', 'Flowchart', 'A decision in a flowchart is drawn as a:',
  'Diamond', ['Rectangle', 'Circle', 'Triangle'], 'A diamond marks a yes or no question.', ['A rectangle is a step.', 'A circle often marks a connector.', 'A triangle is not the decision symbol.'])
a('Apply', 'medium', 'Process time', 'Four sequential steps take 3, 5, 2 and 6 minutes. What is the total lead time if there is no waiting?',
  '16 minutes', ['6 minutes', '4 minutes', '10 minutes'], 'The step times add: 3 + 5 + 2 + 6 = 16.', ['That is the longest step.', 'That is the number of steps.', 'That is part of the sum.'], calc='3+5+2+6')
a('Apply', 'medium', 'Bottleneck', 'Steps A, B and C take 4, 7 and 5 minutes per unit and run in series. Which step limits the output rate?',
  'B, the slowest step', ['A, the first step', 'C, the last step', 'All steps equally'], 'The slowest step sets the pace of a series.', ['The first step is not the limit.', 'The last step is not the limit.', 'Steps differ in speed.'])

# --- IV.B root cause
a('Understand', 'easy', '5 whys', 'What is the purpose of the 5 whys?',
  'To keep asking why until you reach a cause that can be acted on', ['To ask exactly five questions', 'To find who to blame', 'To compute a probability'], 'The number five is a guide, not a rule.', ['The number may be fewer or more.', 'The aim is the cause, not a person.', 'It is not a statistical tool.'])
a('Apply', 'medium', '5 whys', 'A machine stopped because a fuse blew. Replacing the fuse is a fix for the:',
  'Symptom, because the cause of the overload is still there', ['Root cause', 'Customer requirement', 'Control limit'], 'The fuse is the first apparent cause, and the problem will recur.', ['The overload comes first.', 'This is not about customers.', 'Control limits are chart lines.'])
a('Understand', 'medium', 'Root cause', 'Which is a sign that an investigation has reached a root cause?',
  'Removing it would prevent the problem from recurring and you can act on it', ['It names the operator on duty', 'It is the first cause anyone suggested', 'It cannot be verified'], 'A root cause is specific, actionable and confirmed.', ['Blaming a person usually stops too early.', 'The first suggestion is often only apparent.', 'It should be verified.'])
a('Understand', 'medium', 'Fishbone', 'The usual main branches of a manufacturing fishbone are:',
  'People, methods, machines, materials, measurement and environment', ['Plan, do, check and act', 'Define, measure, analyze, improve and control', 'Sort, set in order, shine, standardize and sustain'], 'These are common cause categories.', ['Those four words are the PDCA cycle.', 'Those five words are the DMAIC phases.', 'Those five words are the 5S steps.'])
a('Understand', 'medium', 'Force-field analysis', 'In force-field analysis, restraining forces are those that:',
  'Work against the change', ['Support the change', 'Have no effect', 'Are always financial'], 'Driving forces push for the change and restraining forces oppose it.', ['That describes driving forces.', 'They affect the outcome.', 'They may be many kinds.'])
a('Apply', 'medium', 'Force-field analysis', 'Driving forces score 4, 3 and 2 and restraining forces score 5, 4 and 3. What does this suggest?',
  'The restraining forces are stronger, so reduce them or strengthen the drivers', ['The change will succeed without effort', 'The change is impossible', 'Only the driving forces matter'], '12 against 9: the restraints outweigh the drivers.', ['The scores do not support that.', 'Impossible is too strong.', 'Both sides matter.'], calc='4+3+2=9; 5+4+3=12')
a('Understand', 'medium', '8D', 'In the 8D method, containment actions are taken to:',
  'Protect the customer while the cause is found', ['Replace the team', 'Close the project', 'Set the price'], 'Containment limits harm before the fix is ready.', ['The team stays.', 'Closure comes later.', 'Price is not part of it.'])
a('Apply', 'medium', 'Prioritization matrix', 'In a prioritization matrix with criteria weights of 0.5 (impact) and 0.5 (cost saving), Option P scores 4 and 2, and Option Q scores 3 and 5. What are the weighted totals?',
  'P = 3.0 and Q = 4.0', ['P = 6 and Q = 8', 'P = 4.0 and Q = 3.0', 'P = 3.5 and Q = 3.5'], 'P: 0.5\u00d74 + 0.5\u00d72 = 3.0; Q: 0.5\u00d73 + 0.5\u00d75 = 4.0.', ['That adds the scores without weights.', 'That swaps the options.', 'That averages everything equally.'], calc='P=.5*4+.5*2=3; Q=.5*3+.5*5=4')

# --- IV.C corrective, IV.D preventive
a('Understand', 'easy', 'Corrective action', 'Corrective action is taken to:',
  'Eliminate the cause of a problem that has occurred', ['Prevent a problem that has not happened', 'Increase production volume', 'Delay the problem'], 'It addresses a problem that has occurred, by its cause.', ['That is preventive action.', 'It is not about volume.', 'The aim is removal.'])
a('Understand', 'easy', 'Preventive action', 'Preventive action is taken to:',
  'Remove a potential cause before the problem occurs', ['Fix a defect already shipped', 'Punish an operator', 'Add inspection only'], 'It works on risks and potential failures.', ['That is correction.', 'It is not punishment.', 'Inspection alone does not remove the cause.'])
a('Understand', 'medium', 'Correction vs corrective', 'Reworking a defective batch is a correction. Why is it not enough on its own?',
  'It fixes this batch but not the cause, so the defect can recur', ['It is illegal', 'It always costs more than scrapping', 'It removes the root cause'], 'A correction treats the symptom.', ['It is not illegal.', 'Cost varies, so this cannot be claimed.', 'It does not touch the cause.'])
a('Apply', 'medium', 'Verify effectiveness', 'After a corrective action, the defect rate stays at 5 percent for two months. What does this tell you?',
  'The action did not work, and the cause needs another look', ['The action worked perfectly', 'The measurement is wrong', 'Nothing can be learned'], 'No change in the measure means no demonstrated effect.', ['The data does not show improvement.', 'There is no sign of a measurement error.', 'The result is informative.'])
a('Understand', 'medium', 'Mistake-proofing', 'Which is an example of mistake-proofing (poka-yoke)?',
  'A connector shaped so it only fits one way', ['A warning poster', 'An extra inspection step', 'A reminder email'], 'The design makes the error impossible.', ['A poster relies on memory.', 'Inspection catches errors afterwards.', 'A reminder relies on attention.'])
a('Understand', 'medium', 'Preventive tools', 'Which tool is used before a failure occurs to find possible failures and rank their risk?',
  'FMEA', ['5 whys', 'Control chart', 'Scatter plot'], 'FMEA looks ahead at potential failures.', ['5 whys looks back at a failure.', 'A control chart monitors a process.', 'A scatter plot shows a relationship.'])
a('Apply', 'medium', 'Lessons learned', 'A fix works on Line 1. What is a sensible preventive step?',
  'Check whether Lines 2 and 3 have the same cause and apply the fix there', ['Leave the other lines alone', 'Retire the fix', 'Stop collecting data'], 'Spreading the learning prevents the same problem elsewhere.', ['The same risk may exist.', 'The fix worked on Line 1, so it is worth keeping.', 'Data confirms the result.'])

# --- IV.E variation and distributions
a('Understand', 'easy', 'Common cause', 'Variation that is always present in a stable process is called:',
  'Common-cause variation', ['Special-cause variation', 'Assignable-cause variation', 'Operator error'], 'It is the natural scatter of the system.', ['Special causes are not always present.', 'Assignable is another word for special.', 'It is not a person\u2019s error.'])
a('Understand', 'medium', 'Tampering', 'Adjusting a stable process after every point that is a little above or below target usually:',
  'Increases the variation', ['Reduces the variation', 'Has no effect', 'Makes the process capable'], 'Over-adjusting adds noise.', ['It does the opposite.', 'It has an effect.', 'It does not improve capability.'])
a('Apply', 'medium', 'Binomial', 'Which situation fits a binomial model?',
  'The number of defective units in a sample of 50', ['The length of a bolt', 'The time until a machine fails', 'The temperature of a room'], 'A count of yes or no outcomes in a fixed number of trials.', ['Length is continuous.', 'Time to failure is continuous.', 'Temperature is continuous.'])
a('Apply', 'medium', 'Central limit theorem', 'Individual order times are skewed. What does the central limit theorem say about the average of 40 order times?',
  'Its distribution will be close to normal', ['It will be as skewed as individual times', 'It will be bimodal', 'It will have the same spread as individual times'], 'Averages become nearly normal as the sample size grows.', ['Averages are more symmetric.', 'Nothing suggests two humps.', 'Averages vary less than individuals.'])
a('Apply', 'hard', 'Standard error', 'Individual times have a standard deviation of 12 minutes. What is the standard deviation of the average of 36 times?',
  '2 minutes', ['12 minutes', '6 minutes', '0.33 minutes'], 'It is 12 divided by the square root of 36 = 2.', ['That is the individual spread.', 'That divides by 2 instead of 6.', 'That divides by 36 instead of its square root.'], calc='12/sqrt(36)=2')

# --- IV.F correlation and regression
a('Understand', 'easy', 'Correlation coefficient', 'A correlation coefficient r of \u22120.9 means:',
  'A strong negative linear relationship', ['A weak positive relationship', 'No relationship', 'That x causes y'], 'The sign gives direction and the size gives strength.', ['Positive would have a plus sign.', 'No relationship is near zero.', 'Correlation does not prove cause.'])
a('Understand', 'medium', 'Correlation vs causation', 'Sales of umbrellas and sales of rain boots are strongly correlated. The best conclusion is:',
  'They may share a common cause, rain, so correlation alone does not prove one causes the other', ['Umbrellas cause rain boots to sell', 'Rain boots cause umbrellas to sell', 'The data must be wrong'], 'A third factor can explain both.', ['No causal link is shown.', 'No causal link is shown.', 'The data is plausible.'])
a('Apply', 'medium', 'Regression', 'A fitted line is y = 2 + 3x, with x in hours of training and y in units produced per hour. What is the predicted y at x = 4?',
  '14', ['12', '24', '9'], 'y = 2 + 3 \u00d7 4 = 14.', ['That is 3 \u00d7 4 alone.', 'That multiplies 2 \u00d7 3 \u00d7 4.', 'That adds 2 + 3 + 4.'], calc='2+3*4')
a('Understand', 'medium', 'Regression caution', 'A regression line was fitted using x values from 10 to 20. Using it to predict at x = 60 is risky because:',
  'The relationship may change outside the range of the data', ['The line is always wrong', 'x cannot exceed 20', 'Predictions are not allowed'], 'Extrapolation assumes the pattern continues.', ['Within the range it may be fine.', 'x can be any value, but the line may not hold.', 'Predictions are allowed with care.'])
a('Understand', 'medium', 'Slope', 'In y = 5 + 2x, the slope of 2 means:',
  'y increases by 2 for each one-unit increase in x', ['y equals 2 when x is 0', 'x increases by 2 for each unit of y', 'The correlation is 2'], 'The slope is the change in y per unit of x.', ['That is the intercept, which is 5.', 'The roles are reversed.', 'A correlation cannot exceed 1.'])

# --- IV.G hypothesis testing
a('Understand', 'medium', 'Null hypothesis', 'In a test of whether a new method changed the average cycle time, the null hypothesis usually states:',
  'There is no change in the average', ['The average has changed', 'The method is better', 'The sample is biased'], 'The null is the claim of no difference or no effect.', ['That is the alternative.', 'That is an alternative claim.', 'Bias is a separate issue.'])
a('Understand', 'medium', 'p-value', 'A test gives a p-value of 0.02, and the chosen significance level is 0.05. What is the usual conclusion?',
  'Reject the null hypothesis', ['Accept the null hypothesis as proven', 'The test is invalid', 'The sample was too small'], 'p is below alpha, so the result is statistically significant.', ['A test does not prove the null.', 'Nothing suggests invalidity.', 'Nothing suggests that.'])
a('Understand', 'medium', 'p-value', 'A test gives a p-value of 0.30, with a significance level of 0.05. The usual conclusion is:',
  'Do not reject the null hypothesis; the data do not show a clear difference', ['The null hypothesis is proven true', 'The alternative is proven true', 'The test must be repeated until p is below 0.05'], 'The evidence is not strong enough to reject.', ['Failing to reject does not prove it.', 'The alternative is not shown.', 'Repeating until significant is bad practice.'])
a('Understand', 'medium', 'Type I error', 'A Type I error occurs when we:',
  'Reject a true null hypothesis', ['Fail to reject a false null hypothesis', 'Collect too little data', 'Use the wrong chart'], 'It is a false alarm: finding a difference that is not there.', ['That is a Type II error.', 'Sample size is a separate issue.', 'Chart choice is a separate issue.'])
a('Understand', 'medium', 'Type II error', 'A Type II error occurs when we:',
  'Fail to reject a false null hypothesis', ['Reject a true null hypothesis', 'Reject a false null hypothesis', 'Choose alpha too small'], 'It is a miss: not detecting a real difference.', ['That is a Type I error.', 'That is a correct decision.', 'That affects the risk of Type II but is not the error itself.'])
a('Understand', 'medium', 'Confidence interval', 'A 95 percent confidence interval for a mean is 41 to 44. Which statement is correct?',
  'The method used produces intervals that contain the true mean about 95 percent of the time', ['95 percent of individual values lie between 41 and 44', 'There is a 95 percent chance the next value is between 41 and 44', 'The true mean is certainly between 41 and 44'], 'The 95 percent describes the method, not a single interval or the values.', ['That would describe individual values.', 'That confuses the mean with the next value.', 'There is no certainty.'])
a('Understand', 'medium', 'Practical vs statistical', 'A very large sample finds a statistically significant but tiny difference of 0.01 minutes in cycle time. What should the team consider?',
  'Whether the difference matters in practice, not only whether it is significant', ['That any significant result must be acted on', 'That the result is certainly wrong', 'That a large sample is always misleading'], 'Significance does not mean the difference is important.', ['Tiny differences may not matter.', 'Nothing says it is wrong.', 'Large samples are usually good.'])

def checks():
    assert 7 * 4 * 5 == 140 and 3 + 5 + 2 + 6 == 16 and 2 + 3 * 4 == 14
    assert 0.5 * 4 + 0.5 * 2 == 3.0 and 0.5 * 3 + 0.5 * 5 == 4.0 and 12 / 6 == 2 and 4 + 3 + 2 == 9 and 5 + 4 + 3 == 12
    return check(I)
ITEMS = I
if __name__ == '__main__': print(len(I), checks())
