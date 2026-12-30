import assert from 'node:assert/strict'
import {create,step,inspect,fault,log} from '../engine.mjs'
import {minutes,clockControl,configureClock,scheduleMinuteEvent,snapshotPause,pauseReason,executeMinuteEvents,dailySnapshot,nextMinute} from '../clock-controls.mjs'
let s=create();s.pause=true
assert.equal(scheduleMinuteEvent(s,{at:15,kind:'load',asset:0,value:101}),'Choose a valid asset, event and future minute (up to a year). Load is 60–100%.')
assert.equal(scheduleMinuteEvent(s,{at:15,kind:'load',asset:0,value:75}), '')
assert.equal(nextMinute(s),15)
s.minute=14;executeMinuteEvents(s,{inspect,fault,log});assert.notEqual(s.load,75)
s.minute=15;assert.equal(executeMinuteEvents(s,{inspect,fault,log}),'Scheduled operational action');assert.equal(s.load,75)
assert.equal(executeMinuteEvents(s,{inspect,fault,log}),'')
assert.equal(clockControl(s).completed.length,1)
assert.equal(scheduleMinuteEvent(s,{at:46,kind:'fault',asset:3}), '')
s.minute=46;executeMinuteEvents(s,{inspect,fault,log});assert(s.assets[3].stop)
let prior=snapshotPause(s);fault(s,s.assets[4]);assert.equal(pauseReason(s,prior,false),'')
assert.equal(configureClock(s,{equipment:true},1),'')
s.minute=48;prior=snapshotPause(s);fault(s,s.assets[5]);assert.equal(pauseReason(s,prior,false),'Major equipment failure')
s.minute=0;while(s.h<24)step(s);dailySnapshot(s);dailySnapshot(s);assert.equal(clockControl(s).reports.length,1);assert.equal(clockControl(s).reports[0].to,24)
console.log('PASS: minute deadlines, actual load/fault decisions, exactly-once execution, independent pauses, daily snapshot')
