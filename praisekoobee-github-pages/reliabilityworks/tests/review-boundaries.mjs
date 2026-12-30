import assert from 'node:assert/strict'
import {welch,anova,growth,accelerated,triangularStudy,lifeDetails} from '../analytics.mjs'
import {fit} from '../life.mjs'
import {runProtocol} from '../protocols.mjs'
assert.throws(()=>welch([1,1,1],[3,3,3]),/variance/)
assert.throws(()=>anova([[1,1,1],[2,2,2]]),/variance/)
assert.equal(anova([[1,2,3],[2,2,2],[3,2,1]]).p,1)
assert.throws(()=>growth([999.999,1000],1000),/numerical range/)
assert.throws(()=>accelerated([[50,400],[60,250],[70,100]]).predict(-273.15))
assert.throws(()=>triangularStudy(5,2,10,247))
assert.equal(fit([[1,0],[3,0]]).length,0)
const sample=[[20,1],[30,1],[50,1],[80,1]],m=fit(sample).find(m=>m.name==='Normal'),d=lifeDetails(m,sample,10000)
assert.ok(Number.isFinite(d.hazard)&&d.hazard>0)
assert.throws(()=>runProtocol({protocol:6,values:[1,1.5,3],horizon:1000,replications:10,seed:123}))
const shutdown=runProtocol({protocol:14,values:[48,72,96],horizon:8760,replications:40,seed:247})
assert.ok(shutdown.rows[2].metrics.outage>shutdown.rows[1].metrics.outage)
const budget=runProtocol({protocol:15,values:[2000,5000,10000],horizon:8760,replications:40,seed:247})
assert.ok(budget.rows[0].metrics.pm<budget.rows[1].metrics.pm)
console.log('PASS: undefined inference, extreme growth, invalid accelerated life, no failures, far-tail hazards, fractional factor guard, shutdown overreservation and binding budget.')
