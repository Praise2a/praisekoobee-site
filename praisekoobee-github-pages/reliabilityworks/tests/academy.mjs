import assert from 'node:assert/strict'
import {curriculum} from '../academy-content.mjs'
import {alignment} from '../academy-standards.mjs'
import {lessons} from '../lessons.mjs'
import {academyPage,markNumeric,markConcept,captureAcademy,mastered,optionsFor,checkpointNames,formalTitles} from '../academy.mjs'
import {create} from '../engine.mjs'
import {practicalCheck} from '../academy-evidence.mjs'
import {gradeExam,examOptions} from '../academy-exam.mjs'
assert.equal(curriculum.length,70);assert.equal(lessons.length,70);assert.equal(formalTitles.length,70);assert.equal(alignment.length,18);assert.equal(checkpointNames.length,22)
const s=create()
assert.equal(markNumeric(s,0,'').valid,false)
assert.equal(markNumeric(s,0,15).passed,false)
assert.equal(s.done.includes(0),false)
for(let i=0;i<70;i++){
 const c=curriculum[i],html=academyPage(s,i,3)
 for(const [j,name] of checkpointNames.entries())assert(html.includes((j+1)+'. '+name),[i,name])
 assert(c.example.every(r=>Number.isFinite(r.value)&&r.value>=0));assert.equal(new Set(optionsFor(i)).size,3)
 assert.equal(markNumeric(s,i,lessons[i][2]).passed,true)
 assert.equal(markConcept(s,i,optionsFor(i).indexOf(c.correct)),true)
 captureAcademy(s,i,3,'');assert.equal(mastered(s,i),false)
 captureAcademy(s,i,3,'Sample training evidence: review condition against baseline.')
 assert.equal(mastered(s,i),practicalCheck(s,i,3).passed)
}
assert.equal(s.done.length,70);assert.equal(new Set(curriculum.map(c=>c.practice)).size,70)
assert.equal(markNumeric(s,0,15).passed,false);assert.equal(mastered(s,0),false)
s.h=24;s.history=[{day:0}]
captureAcademy(s,0,3,'Observed day evidence.');assert.equal(mastered(s,0),true)
s.inspections=[{i:3,at:24,revision:1,values:[24,80,4.5]}]
assert(practicalCheck(s,7,3).passed);assert(!practicalCheck(s,7,4).passed)
s.academyRuns=[{kind:'experiment',h:24,i:3}];assert(practicalCheck(s,54,3).passed)
s.orders.push({id:7,i:3,state:5,closed:24});assert(practicalCheck(s,22,3).passed)
const before=s.done.length
for(let stage=0;stage<7;stage++){
 const response=Array.from({length:10},(_,j)=>({numeric:lessons[stage*10+j][2],decision:examOptions(stage*10+j,0).indexOf(curriculum[stage*10+j].correct)}))
 assert(gradeExam(s,stage,[]).error);assert.equal(gradeExam(s,stage,response).score,100)
}
assert.equal(before,s.done.length);assert.equal(Object.keys(s.academyExams).length,7)
for(const v of alignment)assert(v.modules.every(x=>x>=1&&x<=70)&&v.url.startsWith('https://'))
assert.equal(new Set(alignment.flatMap(x=>x.modules)).size,70)
assert.equal(s.done.length,JSON.parse(JSON.stringify(s)).done.length)
console.log('PASS: 70 modules, 1540 checkpoint headings, 70 original arithmetic and 70 decision assessments, captured campaign evidence and 18 catalogue mappings')
