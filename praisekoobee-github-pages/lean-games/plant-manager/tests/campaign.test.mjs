import assert from 'node:assert/strict'
import {initial,next} from '../engine.js'
import {newMill} from '../career.js'
import {createCampaign,advanceCampaign,extendCampaign,yearLimit,stamp,legacySources,campaignKey,legacyKey,fiscalKey,setClock} from '../campaign.js'
import {season,prepare,closeShift,shiftVisual,operatingPlan} from '../fiscal.js'
const plan={pace:1,extra:0,quality:true,slots:2,delivery:240,project:-1,service:-1,drill:-1,tech:0}
const stable=()=>.99
const initialState=newMill(0);initialState.cleared=true
const north=next(initialState,plan,true);north.tasks=[{id:0,owner:0,budget:300,due:4,created:1}]
const south=newMill(1);south.stock=123;south.receivable=456
const legacy={s:north,other:{s:south,plan},plan,site:0,profile:{level:2,awards:[]}}
const original=JSON.stringify(legacy)
const store=new Map([[legacyKey,original]])
const storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}
const c=createCampaign('2028-02',legacySources(storage),'legacy')
assert.equal(c.index,1);assert.equal(c.limit,732);assert.equal(c.mills[0].rows.length,1);assert.equal(c.mills[1].rows.length,0)
assert.equal(c.mills[0].mill.stock,north.stock);assert.deepEqual(c.mills[0].mill.wear,north.wear);assert.deepEqual(c.mills[0].mill.orders,north.orders)
assert.equal(c.mills[0].actions[0].budget,300);assert.equal(c.mills[1].mill.receivable,456);assert.equal(store.get(legacyKey),original)
const f=c.mills.map(m=>prepare(m,stable));assert.equal(f[0].log.length,1)
for(const m of c.mills)assert.equal(m.index,c.index)
const d=advanceCampaign(c,f,closeShift,stable);assert.equal(c.index,1);assert.equal(d.index,2);assert.ok(d.mills.every(m=>m.index===2));assert.equal(d.mills[0].rows.length,2);assert.equal(d.mills[1].rows.length,1)
assert.equal(d.mills[0].rows.at(-1).date,'2028-02-01');assert.equal(d.mills[1].rows.at(-1).shift,'Night');assert.equal(d.mills[1].rows.at(-1).receipts,456)
assert.equal(d.mills[0].history.length,2);assert.equal(d.mills[1].history.length,1);assert.equal(stamp(d,d.index),'2028-02-02')
assert.throws(()=>advanceCampaign(c,f,(m,a)=>{closeShift(m,a,stable);throw Error('simulated exception')}));assert.equal(c.index,1)
assert.equal(operatingPlan(c.mills[0]).delivery,240)
const v=shiftVisual(d.mills[0],prepare(d.mills[0],stable).log.at(-1),60);assert.ok(Number.isFinite(v.good));assert.ok(v.hour>=0&&v.hour<24)
const a=season('2028-01'),b=season('2028-01');a.index=5;b.index=3;a.mill.stock=111;b.mill.stock=222
const fromFY=createCampaign('2028-01',{fiscal:[a,b],legacy:[],plans:[]},'fiscal',0);assert.equal(fromFY.index,5);assert.equal(fromFY.mills[1].index,5);assert.equal(fromFY.mills[1].mill.stock,222)
const old=JSON.stringify(c);storage.setItem(campaignKey,old);assert.deepEqual(JSON.parse(storage.getItem(campaignKey)),c);assert.equal(store.get(legacyKey),original)
let year=createCampaign('2028-01',{legacy:[],plans:[],fiscal:[]},'fresh')
for(let i=0;i<65;i++){const forecast=year.mills.map(m=>prepare(m,stable));year=advanceCampaign(year,forecast,closeShift,stable)}
assert.equal(year.index,65);assert.ok(year.mills.every(m=>m.rows.length===65&&m.history.length===65&&m.cycle===2));for(const m of year.mills)assert.equal(new Set(m.mill.orders.map(o=>o.id)).size,m.mill.orders.length)
assert.equal(yearLimit('2028-01'),732);const limit=year.limit;extendCampaign(year);assert.equal(year.limit,limit+730);assert.equal(year.index,65)
assert.throws(()=>createCampaign('2028-02',{old:{live:{}},legacy:[],plans:[]},'legacy'))
console.log('PASS: legacy carryover, shared shifts, atomic close, receipts, history, fiscal alignment, 65-shift renewal, leap year, extension, read-only backups, active shift protection')
