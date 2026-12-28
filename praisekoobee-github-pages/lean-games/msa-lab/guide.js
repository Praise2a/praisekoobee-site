const root='https://support.minitab.com/en-us/minitab/help-and-how-to/quality-and-process-improvement/'
const base='measurement-system-analysis/how-to/'
const pages=['crossed-gage-r-r-study','type-1-gage-study','gage-linearity-and-bias-study','','','nested-gage-r-r-study','expanded-gage-r-r-study','attribute-gage-study-analytic-method']
const columns=[
 'Parts = Sample · Operators = Appraiser · Measurement data = Reading. Match the ANOVA or Xbar and R option, interaction setting and tolerance.',
 'Measurement data = Reading. Set the reference and tolerance to the values in the capability table. Use 20% of tolerance and six standard deviations.',
 'Part numbers = Sample · Reference values = Reference · Measurement data = Reading. Select the same repeatability estimator. Use the historical process variation only if supplied.',
 'Keep the original order. In I-MR Chart use Reading, moving range length 2, and all eight tests for individuals. Use tests 1–4 on moving ranges. Estimate parameters from the first 20 shifts only.',
 'Use a single attribute column. Attribute = Reading · Samples = Sample · Appraisers = Appraiser · Known standard = Reference. Keep trial order within each sample and appraiser. Accept and Reject are nominal categories.',
 'Parts = Sample · Operators = Appraiser · Measurement data = Reading. Use distinct part identifiers within each operator.',
 'Parts = Sample · Operators = Appraiser · Additional factor = Station · Measurement data = Reading. Match the fixed or random treatment and interactions in the ANOVA section.',
 'Use the reference values, acceptance counts, trial counts and the selected specification side. Match the bias test method.'
]
export function procedure(k){
 const path=k===3?'control-charts/how-to/variables-charts-for-individuals/i-mr-chart/':base+(k===4?'attribute-agreement-analysis/attribute-agreement-analysis/':'gage-study/'+pages[k]+'/')
 return '<details class="verification"><summary>Compare in Minitab Desktop</summary><p>'+columns[k]+'</p><p>For pasted worksheets use your corresponding columns. The browser computes these results independently. Compare using the same observations and options.</p><a href="'+root+path+'before-you-start/example/" target="_blank" rel="noopener">Minitab Support · example and procedure ↗</a></details>'
}
