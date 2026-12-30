import assert from 'node:assert/strict'
import {create,step} from '../engine.mjs'
import {academyPage} from '../academy.mjs'
import {practicalSpec,freezePracticum,gradePracticum,instructorReview,practicalRecord} from '../academy-practicum.mjs'
import {academyPortfolio,portfolioCSV} from '../academy-portfolio.mjs'
import {reviewStandard,sourceFingerprint,standardsReviewPanel} from '../academy-standard-review.mjs'
const s=create(),base=practicalSpec(s,0,3);assert.equal(base.ready,false);assert(freezePracticum(s,0,3).error)
for(let i=0;i<70;i++){
 const spec=practicalSpec(s,i,3),html=academyPage(s,i,3)
 assert.match(spec.prompt,/\S+/);assert.equal(spec.module,i+1);assert(typeof spec.ready==='boolean')
 assert(html.includes('Live practicum · '+(i+1)))
 assert(html.includes('Trainer lesson pack'));assert(html.includes('Standards reference verification'))
}
s.pause=false;for(let i=0;i<24;i++)step(s)
const f=freezePracticum(s,0,3).frozen;assert(f.ready);assert.equal(f.h,24)
const wrong=gradePracticum(s,0,{answer:f.answer+10,recordRef:f.records[0],limitations:'bounded',explanation:'Compare recorded running time.'})
assert.equal(wrong.score,40);assert.equal(wrong.passed,false)
const correct=gradePracticum(s,0,{answer:f.answer,recordRef:f.records[0],limitations:'bounded',explanation:'Compare operating exposure and validate risk.'})
assert.equal(correct.score,100)
const bad=instructorReview(s,0,wrong.id,{reviewer:'Trainer',role:'Local tutor',evidence:'Record 24',feedback:'Review required',ratings:[2,2,2,2],safe:true})
assert.equal(bad.recommendation,false)
const accepted=instructorReview(s,0,correct.id,{reviewer:'Trainer',role:'Local tutor',evidence:'Record 24 verified',feedback:'Appropriate calculation',ratings:[2,2,1,2],safe:true})
assert.equal(accepted.total,7);assert.equal(accepted.recommendation,true)
const rejected=instructorReview(s,0,correct.id,{reviewer:'Trainer',role:'Local tutor',evidence:'Record 24',feedback:'Insufficient authorization evidence',ratings:[2,2,2,2],safe:false})
assert.equal(rejected.recommendation,false)
assert.equal(s.done.length,0)
const entry={edition:'ISO 55000:2024',checked:'2026-12-30',reviewer:'Training reviewer',role:'Instructor',status:'catalogue',basis:'Official public catalogue',mapping:'Map asset objectives to campaign record',recordRef:'Stage 1 module 5'}
assert(reviewStandard(s,0,{...entry,status:'reviewed'}).error)
assert(reviewStandard(s,0,entry).status==='catalogue')
const file=new File(['Local sample data only'],'authorized-demo.txt',{type:'text/plain'})
const fp=await sourceFingerprint(file);assert.match(fp.sha256,/^[a-f0-9]{64}$/)
assert(reviewStandard(s,0,{...entry,status:'reviewed',authorized:true,source:fp}).status==='reviewed')
assert.equal(s.academyStandards[0].at(-1).source.sha256,fp.sha256)
assert.equal(s.academyStandards[0].at(-1).source.text,undefined)
assert(standardsReviewPanel(s,0).includes('1 / 18 logged'))
assert.equal(practicalRecord(JSON.parse(JSON.stringify(s)),0).attempts.length,2)
const portfolio=academyPortfolio(s);assert.equal(portfolio.modules.length,70);assert.equal(portfolio.groups.length,7);assert.equal(portfolio.groups[0].practical,1);assert.equal(portfolio.groups[0].accepted,0);assert.equal(portfolio.standards.length,18);assert(portfolioCSV(s).includes('ReliabilityWorks Academy portfolio'))
console.log('PASS: all 70 live rubric definitions, unavailable/evidence gate, frozen grading, instructor acceptance/safety veto and local standards verification with SHA-256')
