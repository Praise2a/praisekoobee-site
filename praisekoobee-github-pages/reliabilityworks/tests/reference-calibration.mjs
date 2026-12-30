import assert from 'node:assert/strict'
import {computeReferenceMetrics,compareReference,referenceTemplate,parseNumericWorksheet,calibrateLifetime,calibrateSensor,calibrateDetection,correctedReading,saveCalibration} from '../reference-calibration.mjs'
import {runProtocol} from '../protocols.mjs'
import {runCampaignExperiment} from '../experiment-records.mjs'
import {create} from '../engine.mjs'
const x=[[1],[2],[3],[4],[5]],report=computeReferenceMetrics(0,x,{unit:'mm/s'})
// Independently hand-calculated values, explicitly teaching reference; not Minitab output.
const csv='Metric,Unit,Value,Displayed decimals\nN,count,5,0\nmean,mm/s,3,3\nsd,mm/s,1.581,3\nse,mm/s,0.707,3\nmin,mm/s,1,3\nq1,mm/s,2,3\nmedian,mm/s,3,3\nq3,mm/s,4,3\nmax,mm/s,5,3'
const opts={referenceWorksheet:x,version:'Hand calculation v1 (not Minitab)',source:'Independent teaching fixture',settings:report.settings,confirmed:true,absolute:1e-8,relative:0,referenceCSV:csv}
const r=compareReference(report,opts);assert.equal(r.counts.matched,9);assert.ok(r.complete)
assert.equal(compareReference(report,{...opts,referenceCSV:csv.replace('mean,mm/s,3,3','mean,mm/s,4,3')}).counts.failed,1)
assert.equal(compareReference(report,{...opts,referenceCSV:csv.replace('mean,mm/s','mean,in/s')}).counts.unitMismatch,1)
assert.equal(compareReference(report,{...opts,referenceCSV:csv.replace('\nmean,mm/s,3,3','')}).counts.missing,1)
assert.throws(()=>compareReference(report,{...opts,referenceWorksheet:[[1],[2],[3],[4],[6]]}))
assert.throws(()=>compareReference(report,{...opts,settings:'Wrong options'}))
assert.throws(()=>compareReference(report,{...opts,referenceCSV:referenceTemplate(report)}))
assert.throws(()=>compareReference(report,{...opts,confirmed:false}))
assert.throws(()=>compareReference(report,{...opts,referenceCSV:csv+'\nmean,mm/s,3,3'}))
assert.throws(()=>parseNumericWorksheet('1 2\nNaN 0',2))
const life=[[120,1],[210,1],[290,1],[340,0],[450,1],[600,0]],cal=calibrateLifetime(life)
assert.equal(cal.failures,4);assert.ok(cal.shape>0&&cal.scale>0)
assert.throws(()=>calibrateLifetime([[10,0],[20,0],[30,0]]))
assert.throws(()=>calibrateLifetime([[10,1],[10,1],[10,1]]))
const sensor=calibrateSensor([[1,1.2],[2,2.4],[3,3.6],[4,4.8]]);assert.ok(Math.abs(sensor.slope-1.2)<1e-10);assert.ok(Math.abs(correctedReading(sensor,3.6).corrected-3)<1e-10);assert.ok(correctedReading(sensor,12).extrapolated)
assert.throws(()=>calibrateSensor([[1,2],[1,3],[1,4],[1,5]]))
const episodes=[[80,1,1],[90,1,1],[100,1,0],[110,1,1],[0,0,0],[0,0,0],[0,0,1],[0,0,0]],d=calibrateDetection(episodes)
assert.equal(d.sensitivity,.75);assert.equal(d.falseAlarm,.25);assert.equal(d.meanPF,95);assert.ok(d.sensitivityCI[0]<.75&&d.sensitivityCI[1]>.75)
assert.throws(()=>calibrateDetection(episodes.slice(0,4)))
const s=create(),a=s.assets[3],before=JSON.stringify(a)
const saved=saveCalibration(s,a,{kind:'lifetime',rows:life,source:'Synthetic fixture',unit:'h',actual:false,confirmed:true})
assert.equal(JSON.stringify(a),before);assert.equal(saved.actual,false)
const input={protocol:0,values:[0,1,2],horizon:8760,replications:30,seed:247}
let baseline=runProtocol(input),bound={id:saved.id,shape:saved.result.shape,scale:saved.result.scale,source:saved.source},calibrated=runProtocol({...input,calibration:bound})
assert.notDeepEqual(calibrated.rows[0].metrics,baseline.rows[0].metrics)
const record=runCampaignExperiment(s,a,{...input,calibration:bound}).record
assert.equal(record.input.calibration.id,saved.id)
assert.throws(()=>runCampaignExperiment(s,s.assets[4],{...input,calibration:bound}))
assert.throws(()=>runCampaignExperiment(s,a,{...input,seed:248},true,record.id))
console.log('Reference comparison precision, incomplete/unit/data/metadata/confirmation guards, live-evidence calibration, independent calibrated study and asset binding passed.')
