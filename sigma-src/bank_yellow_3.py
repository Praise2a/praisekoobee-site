"""Yellow Belt question bank, batch 3: Domain III (Measure). Numeric answers are recomputed in checks(). Status 'machine-checked' only."""
import statistics as st
from bank_lib import make, check
Q = make('yellow', 'YB', 'III')
I = []
def a(*x, **k): I.append(Q(*x, **k))
def f(x, d=1): return ('%.' + str(d) + 'f') % x

A = [12, 15, 11, 14, 18, 13, 15]        # mean 14.0, median 14, mode 15, range 7
B = [4, 9, 6, 7, 9, 10, 9]              # sorted 4,6,7,9,9,9,10 : median 9, mean 7.7, range 6
C = [22, 25, 21, 24, 28, 23, 25, 90]    # outlier 90
E = [4, 6, 8]                           # sample sd 2.0, variance 4.0
sa = ', '.join(map(str, A)); sb = ', '.join(map(str, B)); sc = ', '.join(map(str, C))

a('Apply', 'easy', 'Mean', 'Seven delivery times in minutes are %s. What is the mean?' % sa,
  f(st.mean(A)), ['15.0', '7.0', '98.0'], 'The sum is 98, and 98 / 7 = 14.0.', ['That is the most frequent value, the mode.', 'That is the range.', 'That is the sum, not the mean.'], calc='98/7')
a('Apply', 'easy', 'Median', 'Seven process times in minutes are %s. What is the median?' % sb,
  f(st.median(B), 0), ['7.7', '10', '6'], 'In order the values are 4, 6, 7, 9, 9, 9, 10, and the middle one is 9.', ['That is the mean of the values.', 'That is the largest value.', 'That is the range.'], calc='sorted middle value')
a('Apply', 'easy', 'Mode', 'Seven delivery times in minutes are %s. Which value is the mode?' % sa,
  '15', ['14', '18', '11'], '15 appears twice, and no other value appears more than once.', ['14 is the mean and median but appears once.', '18 is the largest and appears once.', '11 is the smallest and appears once.'])
a('Apply', 'easy', 'Range', 'Seven delivery times in minutes are %s. What is the range?' % sa,
  f(max(A) - min(A), 0), ['14', '15', '18'], 'Range = largest minus smallest = 18 \u2212 11 = 7.', ['That is the mean.', 'That is the mode.', 'That is the largest value.'], calc='18-11')
a('Analyze', 'medium', 'Choosing a measure of centre', 'Eight order times in minutes are %s. The 90 was a day when the system failed. Which statement is best?' % sc,
  'The median, 24.5, describes a typical order better because the 90 pulls the mean up to about 32', ['The mean, 32.25, is the best because it uses every value', 'The mode is the best because two values repeat', 'No measure of centre can be used'],
  'A single extreme value pulls the mean, while the median is little affected.', ['Using every value is a weakness when one is extreme.', 'The mode is not a stable summary here.', 'A centre can still be reported, with the extreme value noted.'], calc='median (24+25)/2=24.5; mean 258/8=32.25')
a('Apply', 'medium', 'Standard deviation', 'A sample has the values 4, 6 and 8. What is the sample standard deviation?',
  f(st.stdev(E)), ['1.6', '4.0', '2.7'], 'The mean is 6, squared deviations add to 8, divided by n \u2212 1 = 2 gives 4, and the square root is 2.0.', ['This divides by n instead of n \u2212 1.', 'This is the variance, not the standard deviation.', 'This is a rounding of an unrelated number.'], calc='sqrt(8/2)=2')
a('Apply', 'medium', 'Variance', 'The sample standard deviation of a set of waiting times is 3 minutes. What is the sample variance?',
  '9 square minutes', ['3 minutes', '1.73 minutes', '6 minutes'], 'Variance is the square of the standard deviation: 3 \u00d7 3 = 9.', ['That is the standard deviation itself.', 'That is the square root of 3.', 'That doubles instead of squaring.'], calc='3^2')
a('Understand', 'easy', 'Standard deviation', 'What does the standard deviation measure?',
  'How spread out the values are around the mean', ['The most common value', 'The middle value', 'The largest value'], 'It describes typical distance from the mean.', ['That is the mode.', 'That is the median.', 'That is the maximum.'])
a('Understand', 'medium', 'Sample and population', 'Which statement correctly pairs the symbol with its meaning?',
  '\u03bc is the population mean and x\u0305 is the sample mean', ['\u03bc is the sample mean and x\u0305 is the population mean', 'Both are always equal', '\u03c3 is the sample mean'], 'Greek letters usually denote population parameters and Latin letters sample statistics.', ['The pairing is reversed.', 'A sample mean varies from sample to sample.', '\u03c3 is the population standard deviation.'])
a('Understand', 'medium', 'Histogram shape', 'A histogram of repair times has a long tail to the right. Which statement is true?',
  'The distribution is skewed right, and the mean is usually greater than the median', ['The distribution is symmetric', 'The mean is usually less than the median', 'The data must be wrong'], 'A long right tail pulls the mean above the median.', ['Symmetric data has no long tail.', 'The tail pulls the mean up, not down.', 'Skewed data is common for times.'])
a('Understand', 'medium', 'Bimodal data', 'A histogram of fill weights shows two clear humps. What is the most likely explanation?',
  'Two machines, shifts or batches with different averages are mixed in the data', ['The measurement is perfect', 'The process is perfectly in control', 'The sample is too large'], 'Two humps usually mean two sources.', ['Perfect measurement does not give two humps.', 'Control does not require one hump.', 'More data would show the humps more clearly.'])
a('Apply', 'medium', 'Normal distribution', 'A process has a mean of 50 and a standard deviation of 4 and is approximately normal. Between which two values do about 95 percent of the values fall?',
  '42 to 58', ['46 to 54', '38 to 62', '50 to 58'], '95 percent lie within two standard deviations: 50 \u00b1 8.', ['That is one standard deviation.', 'That is three standard deviations.', 'That is one side only.'], calc='50 +- 2*4')
a('Apply', 'medium', 'Normal distribution', 'A process has a mean of 100 and a standard deviation of 5 and is approximately normal. About what share of values fall between 95 and 105?',
  'About 68 percent', ['About 50 percent', 'About 95 percent', 'About 99.7 percent'], 'The range is one standard deviation each side of the mean.', ['50 percent is one side of the mean.', '95 percent is two standard deviations.', '99.7 percent is three standard deviations.'])
a('Understand', 'easy', 'Data types', 'Which of these is continuous (variable) data?',
  'The length of a part in millimetres', ['The number of defects found', 'Pass or fail', 'The colour of a part'], 'Length can take any value in a range.', ['Counts are discrete.', 'Pass or fail is attribute data.', 'Colour is a category.'])
a('Understand', 'easy', 'Data types', 'Pass or fail for each part is an example of:',
  'Attribute data', ['Continuous data', 'Interval data', 'Ratio data'], 'It classifies each unit into one of two categories.', ['Continuous data is measured.', 'Interval data is measured with equal steps.', 'Ratio data has a true zero.'])
a('Understand', 'medium', 'Sampling', 'Which sampling method gives every unit an equal chance of being chosen?',
  'Simple random sampling', ['Choosing the first ten units', 'Choosing units the operator likes', 'Choosing units from one shift only'], 'Random selection gives each unit the same chance.', ['The first ten may not represent the rest.', 'Operator preference introduces bias.', 'One shift may differ from the others.'])
a('Understand', 'medium', 'Sampling', 'Stratified sampling is useful when:',
  'The population has distinct groups that differ from each other', ['All units are identical', 'Only one unit exists', 'Cost does not matter'], 'Sampling each group in proportion keeps the sample representative.', ['Identical units need no stratification.', 'One unit needs no sample.', 'Cost is still a factor.'])
a('Apply', 'medium', 'Sampling bias', 'A team measures only parts made on the day shift to judge the whole plant. What is the main risk?',
  'Bias, because the night and evening shifts may differ', ['No risk, because day shift is largest', 'Measurement error only', 'The sample will be too small to compute a mean'], 'The sample does not represent all shifts.', ['Size does not remove the bias.', 'The problem is the sample, not the gauge.', 'A mean can still be computed.'])
a('Understand', 'medium', 'Sample size', 'A larger random sample generally gives:',
  'A more precise estimate of the population mean', ['A guarantee of no error', 'A less precise estimate', 'No change in precision'], 'Random error shrinks as the sample grows.', ['Some error always remains.', 'Precision improves with size.', 'Size affects precision.'])
a('Understand', 'medium', 'Operational definition', 'What is the purpose of an operational definition of a defect?',
  'To make sure everyone counts and measures the same way', ['To set the price', 'To choose the supplier', 'To avoid collecting data'], 'A clear definition reduces differences between people.', ['Price is unrelated.', 'Suppliers are unrelated.', 'It supports data collection.'])
a('Understand', 'easy', 'Check sheet', 'A tally sheet that records how often each type of defect occurs is a:',
  'Check sheet', ['Control chart', 'Scatter plot', 'Gantt chart'], 'A check sheet collects counts in a simple form.', ['A control chart plots values over time with limits.', 'A scatter plot shows two variables.', 'A Gantt chart shows a schedule.'])
a('Understand', 'medium', 'Data collection plan', 'Which item belongs in a data collection plan?',
  'Who collects what data, how, when and from where', ['The names of defaulting operators', 'The supplier price list', 'The sponsor\u2019s salary'], 'The plan says how to get reliable data.', ['A plan is not for blaming.', 'Prices are not collected for the measure.', 'Salary is not relevant.'])
a('Understand', 'easy', 'Repeatability', 'Repeatability is the variation seen when:',
  'The same person measures the same part several times with the same gauge', ['Different people measure the same part', 'Different parts are measured', 'A gauge is calibrated'], 'It is the gauge and method variation under identical conditions.', ['That is reproducibility.', 'That includes part-to-part variation.', 'Calibration is a separate activity.'])
a('Understand', 'easy', 'Reproducibility', 'Reproducibility is the variation between:',
  'Different operators measuring the same part', ['Repeated readings by one person', 'Two different products', 'Two different customers'], 'It shows how much the operator changes the result.', ['That is repeatability.', 'Products differ in many ways.', 'Customers are not part of it.'])
a('Understand', 'medium', 'Bias', 'A scale reads 0.2 kg too high on every item. This is an example of:',
  'Bias', ['Poor repeatability', 'Poor reproducibility', 'Random error'], 'A consistent offset from the true value is bias.', ['Repeatability is about scatter in repeat readings.', 'Reproducibility is between operators.', 'A consistent offset is systematic, not random.'])
a('Apply', 'medium', 'Gauge acceptability', 'A gauge study shows that measurement variation is 6 percent of the total variation. How is this usually judged?',
  'Acceptable, because it is below 10 percent', ['Unacceptable, because it is above 5 percent', 'Impossible, because variation cannot be below 10 percent', 'Acceptable only if above 30 percent'], 'Below 10 percent is generally considered acceptable.', ['The usual limit is 10, not 5.', 'Smaller is better.', 'Above 30 percent is generally unacceptable.'])
a('Apply', 'medium', 'Gauge acceptability', 'A gauge study shows that measurement variation is 40 percent of the total variation. What should the team do?',
  'Improve the measurement system before using the data to make decisions', ['Use the data as it is', 'Double the sample size and carry on', 'Blame the operators'], 'Above 30 percent the system is generally unacceptable.', ['Poor data gives poor decisions.', 'More data does not fix the gauge.', 'The system needs fixing, not blaming.'])
a('Understand', 'medium', 'Resolution', 'A gauge reads only to the nearest 5 mm, and the tolerance on a part is \u00b12 mm. What is the problem?',
  'The gauge cannot discriminate small differences that matter', ['The gauge is too accurate', 'There is no problem', 'The tolerance is too wide'], 'The smallest reading step is larger than the tolerance.', ['It is not too accurate.', 'It cannot tell good from bad parts.', 'The tolerance is narrow.'])
a('Understand', 'easy', 'Calibration', 'Calibration compares a gauge with:',
  'A known reference standard', ['The operator\u2019s opinion', 'The previous reading', 'The customer\u2019s complaint'], 'A standard of known value checks the gauge\u2019s accuracy.', ['Opinions are not standards.', 'Readings of the same gauge cannot show bias.', 'Complaints are not a reference.'])
a('Apply', 'medium', 'Attribute agreement', 'Two inspectors classify 20 parts as pass or fail and agree on 18. What is the percent agreement?',
  '90 percent', ['10 percent', '18 percent', '95 percent'], 'Agreement = 18 / 20 = 0.90.', ['That is the share that disagreed.', 'That is the count, not a percentage.', 'The correct figure is 90 percent, not 95.'], calc='18/20')
a('Apply', 'hard', 'Gauge variation share', 'Measurement standard deviation is 0.3 and total standard deviation is 1.5. What percent of the total standard deviation is measurement?',
  '20 percent', ['5 percent', '30 percent', '0.2 percent'], '0.3 / 1.5 = 0.20.', ['That divides the wrong way.', 'That ignores the 1.5.', 'That is the ratio, not a percent.'], calc='0.3/1.5')
a('Understand', 'medium', 'Stability', 'A gauge gives the same reading on a master part on Monday but a different one on Friday. Which property is poor?',
  'Stability', ['Resolution only', 'Linearity only', 'Capability only'], 'Stability is consistency over time.', ['Resolution concerns step size.', 'Linearity concerns the range.', 'Capability describes a process.'])

def checks():
    assert st.mean(A) == 14 and st.median(B) == 9 and st.mode(A) == 15 and max(A) - min(A) == 7
    assert st.median(C) == 24.5 and st.mean(C) == 32.25 and st.stdev(E) == 2.0 and st.variance(E) == 4.0
    assert abs(st.mean(B) - 7.714) < 0.001 and 18 / 20 == 0.9 and abs(0.3 / 1.5 - 0.2) < 1e-9
    return check(I)
ITEMS = I
if __name__ == '__main__': print(len(I), checks())
