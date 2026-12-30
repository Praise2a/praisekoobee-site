import assert from 'node:assert/strict'
import {create,request,action,step} from '../engine.mjs'
import {book,conflicts,capacity,compliance,freeze} from '../planning.mjs'
const s=create(),a=request(s,3),b=request(s,4)
s.staff[1].overtimeUntil=48
b.part=a.part
const p={tech:0,when:0,after:0,tool:1,window:0}
assert.equal(book(s,a,p),'')
assert.match(book(s,b,p),/conflict/)
assert.match(book(s,b,{...p,tech:1}),/tool/)
assert.equal(book(s,b,{...p,tech:1,when:8,after:1}),'')
assert.match(book(s,a,{...p,when:20,after:2}),/Circular/)
assert.equal(freeze(s,0),'')
assert.match(book(s,b,{...p,tech:1,when:9}),/Frozen/)
assert.equal(book(s,b,{...p,tech:1,when:9},true),'')
assert.equal(s.frozen[0][1].when,8)
assert.equal(s.exceptions.length,1)
assert.deepEqual(compliance(s,0),[0,2])
assert.equal(capacity(s,0,168)[0].net,30)
assert.equal(action(s,a,0,0,true),'')
assert.equal(action(s,a),'')
for(let i=0;i<6;i++)step(s)
assert.equal(action(s,a,0,0,true),'')
assert.deepEqual(compliance(s,0),[1,2])
s.windows=[{id:1,line:1,from:12,to:20}]
assert.match(book(s,b,{...p,tech:1,when:9,window:1},true),/outside/)
assert.equal(book(s,b,{...p,tech:1,when:12,window:1},true),'')
assert.deepEqual(conflicts(s,b,b).critical,[])
const {forecast}=await import('../planning.mjs')
const campaign=create()
const orders=[request(campaign,3),request(campaign,4)]
orders[1].part=orders[0].part
assert.equal(book(campaign,orders[0],p),'')
assert.equal(book(campaign,orders[1],{...p,tech:1,tool:0}),'')
const days=forecast(campaign,0,168)
assert.equal(days.length,7)
assert.equal(days[0].demand,11)
assert.equal(days[0].lost,10.8)
assert.equal(days.reduce((v,b)=>v+b.net,0),420)
assert.equal(freeze(campaign,0),'')
const emergency=request(campaign,13)
emergency.part=0
assert.match(action(campaign,emergency,4,24),/frozen/)
