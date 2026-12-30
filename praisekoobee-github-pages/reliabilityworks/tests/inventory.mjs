import assert from 'node:assert/strict'
import {create,request,step} from '../engine.mjs'
import {reconcile,ledger,configureStock,issue,refurbish,reserve,settings,classify} from '../inventory.mjs'
const s=create(),a=request(s,3),b=request(s,4)
b.part=a.part
assert.equal(reconcile(s,0,1),'')
assert.equal(reserve(s,a),'')
assert.ok(reserve(s,b));assert.ok(reconcile(s,0,0))
assert.equal(ledger(s,0).free,0)
assert.ok(issue(s,b));assert.ok(issue(s,b));assert.equal(s.stockouts,1)
assert.equal(issue(s,a),'');assert.equal(s.stock[0],0)
a.state=3
assert.equal(configureStock(s,0,{...settings(s,0),annual:365,lead:7,safety:4}),'')
assert.equal(ledger(s,0).rop,11)
assert.equal(ledger(s,0).order,31)
assert.equal(classify(s)[0].abc,'A')
assert.ok(configureStock(s,0,{...settings(s,0),type:4}))
const old=s.stock[1]
b.part=1;issue(s,b);b.state=5
assert.equal(refurbish(s,1),'')
assert.ok(refurbish(s,1))
for(let j=0;j<72;j++)step(s)
assert.equal(s.stock[1],old)
assert.ok(s.carrying>0)
