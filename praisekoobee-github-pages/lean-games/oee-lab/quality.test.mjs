// Verify the existing weekly model and selected-period Pareto capacity bridge.
import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import {series,rank,pareto} from './pareto.js'
const r=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8')
const context=vm.createContext({assert,console})
vm.runInContext(r('../../lean-sensei/oee-ooe-and-teep/ls/oee-calc.js'),context)
const code=r('./lab.js')
vm.runInContext(code.slice(code.indexOf('const names='),code.indexOf('let baseline=')),context)
const cases=vm.runInContext('sets.map(x=>week(x))',context)
function near(a,b){assert(Math.abs(a-b)<1e-6,a+' != '+b)}
const base=cases[0],split=cases[4]
near(base.good,10104);near(base.fpt,101.04);near(base.OEE,78.9375);near(base.OOE,70.1666666667);near(base.TEEP,60.1428571429)
near(base.fpt,split.fpt);near(base.OOE,split.OOE);near(base.TEEP,split.TEEP);assert(split.OEE>base.OEE)
for(const m of cases){near(m.fpt,m.good/m.ideal);near(m.OEE,m.A*m.P*m.Q/10000);for(const chart of series(m).slice(0,3))near(chart.den-rank(chart).reduce((n,r)=>n+r[1],0),m.fpt)}
for(let i=0;i<1000;i++){
 const m=vm.runInContext('week(sets['+(i%cases.length)+'],true)',context)
 near(m.ott??m.ot,m.daily.reduce((n,r)=>n+r[4],0))
 near(m.fpt,m.good/m.ideal)
 for(const r of m.daily){assert(r[4]>=-1e-7&&r[5]>=r[6]&&r[7]>=0)}
 for(const chart of series(m).slice(0,3))near(chart.den-rank(chart).reduce((n,r)=>n+r[1],0),m.fpt)
}
assert.throws(()=>vm.runInContext('week([1,1,1,0,100,90,3,4,0,0])',context))
const daily=base.daily[0],m={...base,cal:24,ops:24,ppt:24-daily[2],ot:daily[4],nop:daily[5]/100,fpt:daily[7]/100,unplanned:daily[3],setup:0,planned:daily[2],minor:0,startup:4,totals:daily.slice(1),daily:[daily]}
const teep=series(m)[2];near(teep.den,24);near(teep.den-rank(teep).reduce((n,r)=>n+r[1],0),m.fpt);assert(pareto(teep).includes('Calendar · 24 h'))
const off={...base,cal:24,ops:0,ppt:0,ot:0,nop:0,fpt:0,unplanned:0,setup:0,planned:0,minor:0,startup:0,totals:[0,0,0,0,0,0,0],daily:[['Sunday',0,0,0,0,0,0,0]],OEE:NaN,OOE:NaN,TEEP:0}
assert(!pareto(series(off)[0]).includes('NaN'));assert(pareto(series(off)[0]).includes('OEE —'))
console.log('PASS default/reclassification worked cases, 1,000 randomized weeks, loss and output reconciliation, daily 24-hour Pareto denominator and undefined off-schedule ratios')
