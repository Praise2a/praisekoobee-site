import assert from 'node:assert/strict'
import fs from 'node:fs'
import {create,step} from '../engine.mjs?v=rw7'
import {refreshMeeting,supportHire} from '../enterprise.mjs?v=rw7'
import {reviewDepartment,closeDepartmentMeeting} from '../governance-operations.mjs?v=rw7'
import {buildMeetingDialogue,meetingChair,clipParts,numberParts} from '../shift-meeting-dialogue.mjs'
const banks=JSON.parse(fs.readFileSync(new URL('../meeting-audio/manifest.json',import.meta.url)))
let tested=0
for(const seed of [247,1972,19]){
 const s=create('2026-01-05',seed)
 for(let i=0;i<72;i++){
  if(i===8)assert.equal(supportHire(s,'Supervisor',1),'')
  if(i===16)assert.equal(supportHire(s,'Supervisor',2),'')
  const row=refreshMeeting(s),before=JSON.stringify(s),plan=buildMeetingDialogue(s,row)
  assert.equal(plan.turns.length,52);assert.equal(plan.turns[0].voice,0);assert.equal(plan.turns.at(-1).voice,0)
  assert.equal(plan.turns.filter(x=>x.source).length,10);assert.equal(new Set(plan.turns.filter(x=>x.voice!==0).map(x=>x.voice)).size,10)
  assert.equal(plan.turns.filter(x=>x.voice!==0).length,20)
  for(const [d,r] of row.data){const t=plan.turns.find(t=>t.department===d&&t.voice!==0);assert.equal(t.source,r);assert.ok(!t.text.includes('displayed on screen'),d+': '+r);assert.ok(buildMeetingDialogue(s,row,d).turns.length===7)}
  for(const t of plan.turns)for(const key of clipParts(t.parts))assert.ok(banks[t.voice].clips[key],'Missing clip '+key+' for '+t.speaker)
  assert.equal(JSON.stringify(s),before);assert.match(meetingChair(s,row).label,/Maintenance supervisor|maintenance supervisor/);tested++;step(s)
 }
 const row=refreshMeeting(s)
 for(const [d] of row.data)assert.equal(reviewDepartment(s,row.h,d,'Reviewed','Reviewed during handover',0,s.h+8),'')
 assert.equal(closeDepartmentMeeting(s,row.h,'All reviewed'),'');assert.match(buildMeetingDialogue(s,row).turns.at(-1).text,/meeting is already closed/)
}
assert.deepEqual(numberParts('1,500,000'),['one','million','five','hundred','thousand'])
assert.deepEqual(numberParts('-27.5'),['minus','twenty','seven','point','five'])
assert.deepEqual(numberParts('0.05'),['zero','point','zero','five'])
console.log(tested,'ten-department handovers, exact reports, all 52 turns, local voice clips and no mutations passed')
