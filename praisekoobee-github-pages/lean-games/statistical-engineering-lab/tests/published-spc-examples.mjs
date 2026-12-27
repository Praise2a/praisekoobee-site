// Displayed values manually verified against the linked official published chart examples.
// Reference URLs: https://support.minitab.com/en-us/minitab/help-and-how-to/quality-and-process-improvement/control-charts/how-to/
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {spc} from '../spc.js'
import {attribute} from '../attribute.js'
const d=JSON.parse(fs.readFileSync(0,'utf8'))
const zip=(a,b)=>a.map((v,i)=>[v,b[i]])
const equalDisplay=(actual,expected,decimals)=>assert.equal(actual.toFixed(decimals),expected.toFixed(decimals))
const check=(label,pts,limits,decimal,flags)=>{
 const q=pts.at(-1)
 for(const [i,key] of ['lcl','cl','ucl'].entries())equalDisplay(q[key],limits[i],Array.isArray(decimal)?decimal[i]:decimal)
 assert.deepEqual(pts.filter(x=>x.tests.includes(1)).map(x=>Number(x.id)),flags);assert.deepEqual(pts.filter(x=>x.tests.length).map(x=>Number(x.id)),flags)
 console.log(label+': displayed limits and Test 1 signals match')
}
let m=spc(27,d.DetergentpH.pH.map(x=>[x]),0,0,{tests:[1,2]})
check('I-MR · Individuals',m.upper,[5.579,5.985,6.390],3,[8])
check('I-MR · Moving Range',m.lower,[0,.1525,.4983],4,[])
m=spc(28,zip(d.CamshaftLength['Subgroup ID'],d.CamshaftLength['Machine 1']),1,0,{group:'id',tests:[1,2,7]})
check('Xbar-R · Xbar',m.upper,[598.503,600.072,601.641],3,[8])
check('Xbar-R · R',m.lower,[0,2.72,5.751],[0,2,3],[])
m=spc(29,zip(d.CanWeight['Subgroup ID'],d.CanWeight.Weight),1,0,{group:'id',tests:[1,2,7]})
check('Xbar-S · Xbar',m.upper,[3.01558,3.03864,3.06170],5,[3])
check('Xbar-S · S',m.lower,[.00671,.02364,.04057],5,[])
check('P',attribute(30,zip(d.UnansweredCalls['Total Calls'],d.UnansweredCalls['Unanswered Calls']),1,0,{source:'column',tests:[1,2]}).points,[.0397,.0957,.1516],4,[])
check('NP',attribute(31,d.DefectiveLightBulbs.Defectives.map(x=>[x]),0,0,{source:'fixed',size:500,tests:[1,2]}).points,[0,6.92,14.75],2,[16])
check('C',attribute(32,d.WallpaperDefects.Defects.map(x=>[x]),0,0,{source:'fixed',size:1,tests:[1,2]}).points,[18.51,36.68,54.85],2,[12,13])
check('U',attribute(33,zip(d.TranscriptionErrors['Number of Pages'],d.TranscriptionErrors.Errors),1,0,{source:'column',tests:[1,2]}).points,[0,.2380,.5308],4,[6,18])
