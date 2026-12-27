// Standalone simulation balance, deterministic policy comparisons and edge tests.
import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const r = f=>fs.readFileSync(new URL(f,import.meta.url),'utf8')
const context=vm.createContext({assert,structuredClone,console})
for(const f of ['./jstat.min.js','./engine.js'])vm.runInContext(r(f),context)
vm.runInContext(`
 const near=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' != '+b)
 let s=init(42,0),p=initialPolicy()
 step(s,p);assert.equal(s.log[0].stock,539);assert.equal(s.log[0].shipped,46)
 assert.equal(s.po.length,2);near(s.cost.freight,2700);near(score(s).cost,3087.5901369863013)
 assert.equal(s.po[0].eta,9);assert.equal(s.po[1].eta,13)
 while(s.day<7)step(s,p)
 near(score(s).fill,.9621212121212122);assert.equal(s.stock.reduce((a,b)=>a+b,0),189)
 while(s.day<N)step(s,p)
 near(score(s).fill,.7792086599477417);near(score(s).cost,187934.63342465754);assert.equal(score(s).back,10)
 assert.equal(s.orders.length,270);assert.equal(s.day,90);step(s,p);assert.equal(s.day,90)
 const check=new Set()
 for(let sc=0;sc<cases.length;sc++)for(let seed of [1,42,44444,999999])for(let mode of [0,1,2])for(let ot of [0,20,40]){
  let s=init(seed,sc),p=initialPolicy();p.mode=mode;p.ot=ot
  if(mode===1)p.items.forEach((v,i)=>{v.lane=1;v.qty=60;v.rop=180})
  while(s.day<N){
   if(mode===2&&s.day%5===0)buy(s,0,0,160,'Manual')
   step(s,p)
   let l=s.log.at(-1)
   assert(l.shipped<=l.capacity&&l.onTime<=l.booked&&l.back>=0)
   assert(s.stock.every(x=>x>=0))
   for(let i=0;i<grades.length;i++){
    let receipts=sum(s.po.filter(o=>o.i===i&&o.received).map(o=>o.qty)),shipped=sum(s.orders.filter(o=>o.i===i).map(o=>o.q-o.left))
    assert.equal(grades[i].stock+receipts-shipped,s.stock[i])
   }
   assert(s.orders.every(o=>o.left>=0&&o.left<=o.q))
  }
  let a=score(s);assert(a.fill>=0&&a.fill<=1&&a.otif>=0&&a.otif<=1&&a.cost>=0)
  if(mode!==2)assert.equal(JSON.stringify(trial(seed,sc,p)),JSON.stringify(a))
  check.add([sc,seed,mode,ot].join(':'))
 }
 s=init(42,0)
 assert.throws(()=>buy(s,0,1,22,'Manual'))
 buy(s,0,0,60,'Manual');let po=s.po[0];rush(s,po);assert.equal(po.eta,1);assert.equal(s.cost.expedite,6000)
 assert.throws(()=>rush(s,po));step(s,initialPolicy());assert.equal(po.received,1)
 const st=stats(seq(56,j=>demand(42,j-55,0,0)),0,.95,0)
 near(st.m,27.5);assert.equal(st.rop,329);assert.equal(st.qty,240)
 let prediction=forecast(seq(56,j=>demand(42,j-55,0,0)))
 assert(prediction.length===4&&prediction.every(p=>Number.isFinite(p.mae)&&p.mae>=0))
 console.log('PASS default day 1/7/90 worked case, '+check.size+' 90-day scenarios with order/capacity/material balances, deterministic replay, manual/expedite edge cases and planning formulas')
`,context)
