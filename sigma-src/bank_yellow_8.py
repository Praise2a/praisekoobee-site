"""Yellow Belt question bank, batch 8: Domain III (Measure), second set. Numeric answers are recomputed in checks()."""
import statistics as st, math
from bank_lib import make, check
Q = make('yellow', 'YB', 'III', 100)
I = []
def a(*x, **k): I.append(Q(*x, **k))
def f(x, d=1): return ('%.' + str(d) + 'f') % x
def s(v): return ', '.join(map(str, v))

T = [31, 28, 35, 30, 33, 29, 34, 30]          # mean 31.25, median 30.5, range 7
U = [5, 7, 7, 8, 9, 10, 12]                    # mean 8.29, median 8, mode 7
W = [50, 52, 49, 51, 53, 50, 52, 51, 50, 52]  # mean 51.0
a('Apply', 'easy', 'Mean', 'Eight call durations in minutes are %s. What is the mean?' % s(T),
  f(st.mean(T), 2), ['30.50', '7.00', '35.00'], 'The sum is 250 and 250 / 8 = 31.25.', ['That is the median.', 'That is the range.', 'That is the largest value.'], calc='250/8')
a('Apply', 'easy', 'Median even count', 'Eight call durations in minutes are %s. What is the median?' % s(T),
  f(st.median(T), 1), ['31.25', '30.0', '35.0'], 'Ordered: 28, 29, 30, 30, 31, 33, 34, 35. The middle two are 30 and 31, so the median is 30.5.', ['That is the mean.', 'That is only one of the middle values.', 'That is the maximum.'], calc='(30+31)/2')
a('Apply', 'easy', 'Mode', 'Seven repair times in hours are %s. What is the mode?' % s(U),
  '7', ['8', '10', '12'], '7 appears twice and the other values once.', ['8 is the median.', '10 appears once.', '12 is the largest value.'])
a('Apply', 'medium', 'Mean of seven', 'Seven repair times in hours are %s. What is the mean, to one decimal place?' % s(U),
  f(st.mean(U), 1), ['8.0', '7.0', '9.7'], 'The sum is 58 and 58 / 7 = 8.3.', ['That is the median.', 'That is the mode.', 'That divides by 6.'], calc='58/7')
a('Apply', 'medium', 'Sample standard deviation', 'Ten fill weights in grams are %s. The mean is 51.0. What is the sample standard deviation, to two decimals?' % s(W),
  f(st.stdev(W), 2), ['1.18', '1.56', '4.00'], 'The squared deviations add to 14, divided by n \u2212 1 = 9 gives 1.56, and its square root is 1.25.', ['That divides by n, which gives the population value.', 'That is the sample variance, not its square root.', 'That is the range.'], calc='sqrt(14/9)=1.2472')
a('Apply', 'medium', 'Population standard deviation', 'For the same ten fill weights (mean 51.0), the population standard deviation, using n in the denominator, is closest to:',
  f(math.sqrt(14 / 10), 2), ['1.25', '1.56', '1.40'], 'The squared deviations add to 14; 14 / 10 = 1.4; the square root is 1.18.', ['That is the sample value using n \u2212 1.', 'That is the sample variance.', 'That is the population variance, not its square root.'], calc='sqrt(14/10)=1.1832')
a('Understand', 'medium', 'Box plot', 'In a box plot, the box spans:',
  'The middle half of the data, from the first to the third quartile', ['The full range', 'The mean plus or minus one standard deviation', 'The mode only'], 'The box shows the interquartile range.', ['Whiskers show the wider range.', 'That is a different summary.', 'The mode is not shown.'])
a('Understand', 'medium', 'Interquartile range', 'The first quartile is 20 and the third quartile is 32. What is the interquartile range?',
  '12', ['52', '26', '6'], 'IQR = Q3 \u2212 Q1 = 32 \u2212 20.', ['That adds the quartiles.', 'That is the average of the quartiles.', 'That is half of the IQR.'], calc='32-20')
a('Understand', 'medium', 'Run chart', 'A run chart is mainly used to look at:',
  'How a measure changes over time', ['The relationship between two measures', 'The share of each cause', 'The shape of a distribution at one moment'], 'It plots values in time order.', ['That is a scatter plot.', 'That is a Pareto chart.', 'That is a histogram.'])
a('Understand', 'medium', 'Histogram use', 'A histogram is mainly used to look at:',
  'The shape, centre and spread of a set of measurements', ['The order in which values occurred', 'The relationship between two measures', 'The cost of defects'], 'It groups values into bins to show the distribution.', ['That is a run chart.', 'That is a scatter plot.', 'Cost is a different display.'])
a('Understand', 'medium', 'Histogram interpretation', 'A histogram of fill weights is centred at 502 g, with the specification at 500 g \u00b1 5 g, and many bars extend past 505 g. What does this tell you?',
  'A noticeable share of units exceeds the upper limit', ['The process is perfectly centred', 'All units meet the specification', 'The measurement system is perfect'], 'Bars beyond the limit are out of specification.', ['It is centred above the target.', 'Some bars are past the limit.', 'The gauge is not shown.'])
a('Understand', 'medium', 'Outlier', 'A single reading is far from all the others. What should a Yellow Belt do first?',
  'Check whether it is a recording or measurement error before deciding what to do', ['Delete it at once', 'Keep it without checking', 'Replace it with the mean'], 'Investigate before removing.', ['Deleting without a reason hides information.', 'It may be an error.', 'Replacing it alters the data.'])
a('Apply', 'medium', 'Percent defective', 'In a sample of 250 units, 15 are defective. What is the percent defective?',
  '6 percent', ['0.06 percent', '15 percent', '16.7 percent'], '15 / 250 = 0.06.', ['That is the proportion written as a percent without scaling it.', 'That is the count of defective units, not the percentage.', 'That divides 250 by 15.'], calc='15/250')
a('Apply', 'medium', 'Z score', 'A process has a mean of 40 and a standard deviation of 5. How many standard deviations is a value of 50 above the mean?',
  '2', ['0.5', '10', '5'], '(50 \u2212 40) / 5 = 2.', ['That divides 5 by 10.', 'That is the raw difference.', 'That is the standard deviation.'], calc='(50-40)/5')
a('Apply', 'medium', 'Specification vs process', 'A specification is 20 \u00b1 3 mm. Which values are within the specification?',
  '17 mm to 23 mm', ['14 mm to 26 mm', '20 mm to 23 mm', '19 mm to 21 mm'], '20 \u2212 3 = 17 and 20 + 3 = 23.', ['That is a tolerance of plus or minus 6.', 'That is the upper half only.', 'That is a tolerance of plus or minus 1.'], calc='20+-3')
a('Apply', 'medium', 'Sample vs population', 'A manager checks 40 of 4,000 invoices and finds 2 errors. Which statement is most accurate?',
  'About 5 percent of the sample had errors, and this estimates the share in all invoices', ['Exactly 5 percent of all invoices have errors', 'Exactly 50 invoices have errors', 'Nothing can be said about all invoices'], 'A sample gives an estimate with some uncertainty.', ['A sample cannot give an exact figure.', 'That treats the estimate as exact.', 'A sample supports an estimate.'])
a('Understand', 'medium', 'Sampling frequency', 'Which sampling approach best detects a drift that happens slowly during a shift?',
  'Taking small samples at regular intervals through the shift', ['Taking one large sample at the start only', 'Sampling only after a complaint', 'Sampling only the best-looking units'], 'Regular samples show changes over time.', ['One early sample cannot show a later drift.', 'Complaints come late.', 'Selective samples bias the result.'])
a('Understand', 'medium', 'Rational subgroup', 'Why are subgroup samples usually taken close together in time?',
  'So variation within the subgroup reflects common-cause variation only', ['To save money only', 'To hide shifts in the data', 'To make the sample larger'], 'Close-in-time units reduce the chance of mixing causes.', ['Cost is not the main aim.', 'The aim is to show shifts between subgroups.', 'Size is unrelated.'])
a('Understand', 'easy', 'Discrete data', 'The number of errors on a form is:',
  'Discrete (count) data', ['Continuous data', 'Ratio data only', 'Nominal data only'], 'Counts take whole-number values.', ['Continuous data takes any value.', 'Count data is also discrete.', 'It is a count, not a name.'])
a('Understand', 'easy', 'Continuous data', 'Which of these is continuous data?',
  'The time to answer a call in seconds', ['The number of calls', 'The type of call', 'Whether a call was answered'], 'Time can take any value in a range.', ['A count is discrete.', 'A type is a category.', 'Answered or not is binary.'])
a('Understand', 'medium', 'Data choice', 'Which type of data generally gives more information for the same sample size?',
  'Continuous data', ['Attribute data', 'Binary data', 'Categorical data'], 'A measured value tells you how far, not just whether.', ['Attribute data has less detail.', 'Binary data has the least.', 'Categories have less detail.'])
a('Understand', 'medium', 'Stratification', 'Stratifying data means:',
  'Separating data into groups, such as by shift or machine, to see differences', ['Combining everything into one number', 'Deleting unusual values', 'Randomizing the order'], 'It reveals patterns hidden in the total.', ['That hides patterns.', 'Deleting is not stratifying.', 'Randomizing is a different step.'])
a('Apply', 'medium', 'Stratification reading', 'Overall defects are 4 percent. Machine A has 1 percent and Machine B has 7 percent, each making half of the output. What does stratifying show?',
  'The problem is concentrated on Machine B', ['Both machines are the same', 'There is no problem', 'Machine A is the problem'], 'The average hides the difference.', ['The rates differ.', 'The overall rate is 4 percent.', 'Machine A is the lower.'])
a('Understand', 'medium', 'Gauge discrimination', 'A gauge with a resolution of 1 mm is used on a part with a tolerance of 4 mm in total. Is the resolution adequate?',
  'It is marginal; a finer gauge is better, since common guidance wants resolution well below the tolerance', ['Yes, because 1 is less than 4, so it is perfect', 'No, because resolution does not matter', 'It is only a problem for large parts'], 'A resolution of one quarter of the tolerance is coarse.', ['Not perfect with only four steps across the tolerance.', 'Resolution matters.', 'It concerns tolerance, not size.'])
a('Understand', 'medium', 'Measurement error source', 'Which is a likely source of measurement error?',
  'Different operators reading the gauge differently', ['A bigger sample', 'A clear operational definition', 'A calibrated gauge'], 'Differences between people add variation.', ['A bigger sample helps.', 'A clear definition reduces error.', 'Calibration reduces error.'])
a('Apply', 'hard', 'Gauge share', 'Total variation has a variance of 25 and the measurement system contributes a variance of 4. What share of the total variance is measurement?',
  '16 percent', ['4 percent', '84 percent', '20 percent'], 'The ratio of variances is 4 / 25 = 0.16.', ['That ignores the total.', 'That is the share that is not measurement.', 'That is a ratio of standard deviations, not variances.'], calc='4/25')
a('Understand', 'medium', 'Attribute gauge', 'An attribute measurement system, such as a go/no-go gauge, is checked mainly for:',
  'Agreement between appraisers and with the standard', ['Linearity', 'Resolution', 'The mean'], 'Attribute systems are judged by agreement.', ['Linearity applies to variable gauges.', 'Resolution is about steps.', 'There is no mean in pass/fail.'])
a('Apply', 'medium', 'Check sheet reading', 'A check sheet shows scratches 22, dents 9, stains 4 and cracks 2. How many defects were recorded in total?',
  '37', ['22', '35', '15'], '22 + 9 + 4 + 2 = 37.', ['That is the largest category.', 'That leaves out cracks and miscounts.', 'That leaves out scratches.'], calc='22+9+4+2')
a('Apply', 'medium', 'Check sheet share', 'Using the same check sheet (scratches 22, dents 9, stains 4, cracks 2), what share of defects are scratches?',
  '59 percent', ['22 percent', '37 percent', '41 percent'], '22 / 37 = 0.595, about 59 percent.', ['That is the count.', 'That is the total count.', 'That is the share that are not scratches.'], calc='22/37')
a('Understand', 'medium', 'Data integrity', 'Which practice helps keep collected data trustworthy?',
  'Recording the data at the time of the work with a clear form', ['Writing it from memory at the end of the week', 'Rounding numbers heavily', 'Letting each person invent their own form'], 'Real-time recording on a standard form reduces errors.', ['Memory introduces errors.', 'Heavy rounding hides detail.', 'Different forms give inconsistent data.'])

def checks():
    assert st.mean(T) == 31.25 and st.median(T) == 30.5 and st.mode(U) == 7 and round(st.mean(U), 1) == 8.3
    assert round(st.stdev(W), 2) == 1.25 and round(st.pstdev(W), 2) == 1.18 and 32 - 20 == 12 and 15 / 250 == 0.06
    assert (50 - 40) / 5 == 2 and round(22 / 37 * 100) == 59 and 22 + 9 + 4 + 2 == 37 and 4 / 25 == 0.16
    return check(I)
ITEMS = I
if __name__ == '__main__': print(len(I), checks())
