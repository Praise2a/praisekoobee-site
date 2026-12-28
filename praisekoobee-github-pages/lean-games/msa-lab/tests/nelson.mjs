import assert from 'node:assert/strict'
import {detect} from '../../statistical-engineering-lab/signals.js'
import {create,stability} from '../studies.js'
const repeat=(n,v)=>Array(n).fill(v)
const cases=[[3.01],repeat(9,-.5),[1,2,3,4,5,6],Array.from({length:14},(_,i)=>i%2),[-2.1,-2.2,0],[1.2,1.3,0,1.1,1.5],repeat(15,.4),[2,-2,2,-2,2,-2,2,-2]]
const flags=(a,id)=>detect(a,[id],repeat(a.length,0),repeat(a.length,1)).flags
cases.forEach((v,i)=>{
 assert.deepEqual(flags(v,i+1),[v.length])
 assert.deepEqual(flags(v.slice(1),i+1),[])
})
assert.deepEqual(flags([3,-3],1),[])
assert.deepEqual(flags([1,2,2,3,4,5],3),[])
const rows=create(3,40,1,1), a=stability(rows)
assert.equal(a.I.flags[0],26)
assert.deepEqual(a.M.flags,[])
const b=stability([...rows.slice(0,20),{y:7}])
assert.equal(b.hi,a.hi)
assert.deepEqual(b.M.flags,[21])
assert.deepEqual(b.signals,[21])
assert.equal(stability(repeat(25,{y:5})).signals.length,0)
console.log('Passed Nelson tests 1–8, ties, boundaries, frozen estimates, MR indexing and unique shift counts')
