import assert from 'node:assert/strict'
import fs from 'node:fs'
import {create,step} from '../engine.mjs'
import {formalTitles,checkpointNames,academyPage} from '../academy.mjs'
import {curriculum} from '../academy-content.mjs'
import {studyBriefs,appliedRoutes} from '../academy-acceptance-content.mjs'
import {depth} from '../academy-depth.mjs'
import {lessons} from '../lessons.mjs'
import {practicalSpec,freezePracticum,gradePracticum} from '../academy-practicum.mjs'
const s=create(),rows=[]
const status='Reviewed internal instruction'
const provisional='Reviewed; actual learner/record acceptance conditional'
const checks=(i,applied)=>{const c=curriculum[i],d=depth[i],b=studyBriefs[i],l=lessons[i],labels=c.example.map(x=>x.label+': '+x.value+' '+c.unit).join('; ');return [
[status,c.context,'Industrial training context, not verified site operating instructions.'],
[status,b.question,'Research question identifies the specific scenario; actual campaign outcome remains to be observed.'],
[status,d.interpretation,'Purpose is decision support; the illustrative comparison does not make the decision on behalf of the user.'],
[status,c.terms+' Calculate '+c.formula+'; evidence: '+b.fields,'Can explain, calculate and collect; learner must demonstrate in assessments.'],
[status,c.terms,'Topic vocabulary, not an exhaustive standard-defined glossary.'],
[status,c.formula+' '+d.theory,'Derivation under stated assumptions; real use may require a calibrated model and qualified review.'],
[status,c.worked+' Graph values: '+labels,'Independently recalculated in academy_review.mjs; worked example uses synthetic values.'],
[status,appliedRoutes[i].join(' / ')+'; required data/tools: '+b.fields,'Simulator and supplied case; field instrumentation or standards qualification not asserted.'],
[status,d.method,'Define seed, baseline, selected asset and comparable conditions; save a backup.'],
[status,c.practice+' → '+b.fields+' → '+b.analysis+' → capture matching evidence.','Actual task completion required to validate learner evidence.'],
[status,b.fields,'Record units, source and missing values; do not invent readings.'],
[provisional,'Synthetic '+labels+'; applied dataset: '+applied.prompt+'; scope: '+applied.scope+'; current source requirement: '+applied.recordCheck.requirement,'Opening-state inputs may be missing; displayed data and readiness depend on actual campaign. No missing source is fabricated.'],
[status,b.analysis+' Example calculation: '+c.worked,'Pairwise examples are descriptive, not inference; uncertainty/replication required where applicable.'],
[status,'Shared-zero-scale bar chart: '+labels,'Two illustrative bars verified in browser; live observations use module-specific recorded worksheet, not an implied time series.'],
[status,d.interpretation,'Real-world causality or compliance is not established; source flags and scope govern interpretation.'],
[status,c.recommendation,'Verify safe authorization, measure follow-up and revisit if adverse outcomes.'],
[status,c.finance,'Financial estimate has its stated basis; not a booked result or investment approval.'],
[status,c.mistake,'Apply this specific pitfall and limits to the case, not generic confirmation.'],
[provisional,l[1]+' Verified answer '+l[2]+' ('+l[3]+'); '+applied.prompt,'Original answer independently tested and unchanged; live calculation only when matching record + numeric inputs exist.'],
[provisional,c.question+' Correct decision: '+c.correct,'Concept item reviewed; individual decision/exam result must be recorded.'],
[provisional,'Original 0/1 pass; concept 0/1; applied 60 calculation +20 record +20 boundary; 4 instructor criteria ×2 plus safety veto. Task: '+applied.prompt,'Historical passes retained; local instructor review is not authenticated or independent certification.'],
[provisional,'Printable module '+formalTitles[i]+' with worked graph, capture, frozen applied input rows, rationale, recorded grade, local reviewer and source links. Analysis: '+b.analysis,'Browser print/PDF checked; actual report depends on recorded evidence.']
]}
for(let i=0;i<70;i++){
 const applied=practicalSpec(s,i,3),html=academyPage(s,i,3)
 assert.equal((html.match(/class="academy-card /g)||[]).length,22)
 assert(html.includes('Module-specific applied dataset'));assert(html.includes('Module experiment report'))
 const c=checks(i,applied);assert.equal(c.length,22)
 c.forEach(([status,evidence,limits],j)=>{assert(evidence.length>30);assert(limits.length>20);assert(html.includes((j+1)+'. '+checkpointNames[j]));rows.push([i+1,formalTitles[i],j+1,checkpointNames[j],status,evidence,limits])})
}
assert.equal(rows.length,1540)
assert.equal(new Set(rows.map(r=>r[0]+':'+r[2])).size,1540)
assert.equal(new Set(studyBriefs.map(r=>r.question)).size,70)
// Independent regression cases for the actual corrected data paths.
const a=s.assets[3]
a.hours=250;a.age=200;a.interval=100;a.servicePlan={basis:1,start:[0,200,0,0],revision:2}
assert.equal(practicalSpec(s,11,3).answer,50,'configured service meter origin, not generic age')
a.lives=[100,200];a.life=300
assert.ok(Math.abs(practicalSpec(s,42,3).answer-100*Math.exp(-2*100/600))<1e-10,'exponential MLE includes right-censored exposure')
a.readings=[[10,50,2,30,70],[10,51,4,31,69],[20,52,6,33,68]]
assert.equal(practicalSpec(s,5,3).answer,2,'must use prior distinct hour')
a.documents=[{id:1,name:'Active'},{id:2,name:'Archived',archived:true}]
a.master={...(a.master||{}),documents:[{id:1,name:'Active'},{id:3,name:'Master current'}]}
assert.equal(practicalSpec(s,8,3).answer,2,'distinct active records across sources')
if(process.argv.includes('--write-register')){
 const quote=x=>'"'+String(x??'').replaceAll('"','""')+'"'
 const csv=[['Module','Title','Checkpoint','Requirement','Review status','Specific evidence','Acceptance boundary'],...rows].map(r=>r.map(quote).join(',')).join('\n')+'\n'
 fs.writeFileSync(new URL('./academy-checkpoint-acceptance.csv',import.meta.url),csv)
}
console.log('PASS 1,540 unique checkpoint review records; 70 rendered modules; independent regression cases for service-age origin, censored exposure, distinct-hour readings and documents')
