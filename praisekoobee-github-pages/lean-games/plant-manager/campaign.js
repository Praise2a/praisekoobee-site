// Canonical campaign persistence. Legacy saves are read-only inputs; never delete or overwrite them.
import {pipe} from './engine.js'
import {newMill,names} from './career.js'
import {renew} from './annual.js'
import {reconcilePhysical} from './physical-logistics.js'
export const campaignKey='erw.campaign.v1'
export const legacyKey='erw.manager.v2'
export const fiscalKey=i=>'erw.fiscal.v1.'+i
export const expenses={steel:'Steel',labor:'Labor',maintenance:'Maintenance',energy:'Electricity',waterCost:'Water',checks:'Quality checks',finishingCost:'Downstream finishing',freight:'Freight and relief',late:'Late charges',eventCost:'Direct event costs',investment:'Capital projects',actionSpend:'Completed actions',escalationCost:'Overdue actions'}
export const date=(game,index=game.index)=>new Date(Date.parse(game.start+'-01T00:00Z')+Math.floor(index/2)*86400000)
export const stamp=(game,i)=>date(game,i).toISOString().slice(0,10)
export const yearLimit=(start,years=1)=>{const first=new Date(start+'-01T00:00Z'),end=new Date(first);end.setUTCFullYear(end.getUTCFullYear()+years);return (end-first)/43200000}
const clone=x=>structuredClone(x)
export function readJSON(storage,key){try{return JSON.parse(storage.getItem(key)||'null')}catch{return null}}
export function hasCampaign(storage=localStorage){try{return storage.getItem(campaignKey)!==null}catch{return false}}
export function legacySources(storage=localStorage){
 const old=readJSON(storage,legacyKey),fiscal=[0,1].map(i=>readJSON(storage,fiscalKey(i)))
 const legacy=old?.s?[old.s,old.other?.s]:[]
 const plans=old?.s?[old.plan,old.other?.plan]:[]
 if(old?.site){legacy.reverse();plans.reverse()}
 return {old,fiscal,legacy,plans}
}
// One report record per closed production shift, preserving actual staffed hours and original data.
export function reportRow(g,r,orders,index=g.index){
 const all=r.parallel?.combined,run=all?.run??r.run,staffed=all?.hours??r.hours,earned=all?.earned??r.earned,ideal=all?.ideal??r.run*r.pace
 const mixTPH=ideal>0?r.gross/ideal:pipe[g.mill.last]?.rate||pipe[0].rate
 const products={}
 for(const [id,p] of pipe.entries()){
  const lots=(r.lots||[]).filter(l=>orders.find(o=>o.id===l.id)?.sku===id)
  const hours=lots.reduce((sum,l)=>sum+l.hours,0)
  products[p.name+' run h']=hours
  products[p.name+' gross t']=lots.reduce((sum,l)=>sum+(l.gross??l.hours*p.rate*r.pace),0)
  products[p.name+' prime t']=lots.reduce((sum,l)=>sum+l.good,0)
 }
 return {...products,mixTPH,grossT:r.gross,rejectT:r.scrap,speedT:Math.max(0,run*mixTPH-r.gross),capacityT:staffed*mixTPH,staffedHours:staffed,date:stamp(g,index),shift:index%2?'Night':'Day',index,tons:r.good,speedLoss:Math.max(0,run-ideal),qualityLoss:Math.max(0,ideal-earned),hours:run,net:r.net,...(r.weatherOps?{weatherState:r.weatherOps.weather,weatherCost:r.weatherOps.extraCost,weatherCarrierHold:r.weatherOps.closed}:{}),...(r.flow?.active?{openingStrip:r.flow.openingT,preparedStrip:r.flow.stagedT,closingStrip:r.flow.closingT??Math.max(0,r.flow.availableT-r.gross)}:{}),...(r.credit?{cashOutflow:r.credit.operatingPayments+r.investment+r.credit.taxPaid,operatingPayments:r.credit.operatingPayments,apAccrued:r.credit.apAccrued,apPaid:r.credit.apPaid,taxExpense:r.credit.taxExpense,taxPaid:r.credit.taxPaid,closingAR:r.credit.closingAR,closingAP:r.credit.closingAP,closingTax:r.credit.closingTax}:{}),...(r.financing?{cashNet:r.cashNet,loanDraw:r.financing.draw,equityContribution:r.financing.equity,principalPaid:r.financing.principalPaid,interestExpense:r.financing.interestExpense,interestPaid:r.financing.interestPaid,closingDebt:r.financing.closingDebt,closingInterestPayable:r.financing.closingInterest,closingCash:r.financing.closingCash}:{}),event:r.condition,response:r.response,repair:r.repair,safety:r.safety==null?undefined:r.safety+(r.safetyManagementHours||0),...(r.hse?{safetyManagementHours:r.safetyManagementHours||0,safetyActionSpend:r.hse.actionSpend||0,safetyErrors:(r.hse.errors||0)+(r.misses||0),managedSafetyErrors:r.hse.errors||0,drillResponseErrors:r.misses||0}:{}),earned:r.earned,investment:r.investment,actionSpend:r.actionSpend,escalationCost:r.escalationCost,...Object.fromEntries(['pm','setup','eventHours','idle','receipts','cost',...Object.keys(expenses)].map(k=>[k,r[k]||0])),...(all?{earned,repair:all.repair,safety:all.safety+(r.safetyManagementHours||0)+(r.parallel.safetyManagementHours||0),safetyManagementHours:(r.safetyManagementHours||0)+(r.parallel.safetyManagementHours||0),pm:all.pm,setup:all.setup,eventHours:all.eventHours,idle:Math.max(0,all.idle-(r.safetyManagementHours||0)),productionLines:1+r.parallel.lines.filter(l=>l.staffed).length,additionalLineFailures:r.parallel.lineFailures}:{})}
}
const dutyMap=[1,4,2,4,3,0,5,6]
function importedMill(c,source,plan,id){
 const mill=clone(source||newMill(id)), raw=mill.log||[]
 const game={mill,rows:[],history:[],pace:plan?.pace??1,quality:plan?.quality??true,auto:!source,cycle:0,plan:clone(plan||{}),actions:[]}
 // The 30-day game had no dated clock. Map its closed shifts in chronological order to this chosen start; do not invent peer production.
 game.rows=raw.map((r,i)=>reportRow({...game,start:c.start},r,mill.orders,i))
 game.history=raw.map((r,i)=>({...r,date:stamp(c,i),shift:i%2?'Night':'Day',index:i}))
 const delta=c.index-(mill.day-1)
 game.actions=(mill.tasks||[]).map(t=>({duty:dutyMap[t.id]??0,owner:dutyMap[t.owner??t.id]??0,budget:t.budget||0,note:t.note??'',due:Math.max(0,(t.due??mill.day)-1+delta),closed:t.done?(t.done===mill.day?c.index:t.done-1):null}))
 // Keep old action/contract/review records in the legacy backup, but new handover actions use shared indices.
 game.mill.log=[]
 if(mill.day>30){renew(mill,++game.cycle)}
 game.project=(plan?.project??-1)+1
 return game
}
function importedFiscal(f){
 const game=clone(f)
 game.history=game.history||[];game.auto=game.auto??true;game.cycle=game.cycle??Math.floor(game.index/30);game.plan=game.plan||{}
 game.rows=(game.rows||[]).map((r,i)=>({...r,index:r.index??i,staffedHours:r.staffedHours??12}))
 game.mill.log=[]
 if(game.mill.day>30)renew(game.mill,++game.cycle)
 return game
}
export function createCampaign(start,sources={legacy:[],plans:[],fiscal:[]},mode='legacy',selected=0){
 const f=mode==='fiscal'?sources.fiscal[selected]:null
 if(mode==='fiscal'&&!f)throw Error('Selected fiscal save is unavailable.')
 if(sources.old?.live&&mode==='legacy')throw Error('Finish the active legacy shift before migrating.')
 if(f?.elapsed)throw Error('Finish the active fiscal shift before migrating.')
 const c={version:1,start:f?.start||start,index:0,elapsed:0,span:'shift',speed:3600,target:0,years:1,mills:[],source:mode,active:selected,profile:clone(sources.old?.profile||{level:0,awards:[],moves:[]})}
 if(!/^20\d\d-(0[1-9]|1[0-2])$/.test(c.start))throw Error('Choose a valid first month.')
 if(f){
  const compatible=sources.fiscal.map(x=>x&&x.start===f.start&&!x.elapsed?x:null)
  c.index=Math.max(...compatible.filter(Boolean).map(x=>x.index))
  c.mills=[0,1].map(i=>compatible[i]?importedFiscal(compatible[i]):importedMill(c,null,null,i))
 }else{
  const legacy=mode==='legacy'?sources.legacy:[]
  c.index=Math.max(0,...legacy.filter(Boolean).map(x=>x.log?.length||0))
  c.mills=[0,1].map(i=>importedMill(c,legacy[i],mode==='legacy'?sources.plans[i]:null,i))
 }
 while(yearLimit(c.start,c.years)<=c.index)c.years++
 c.limit=yearLimit(c.start,c.years);c.target=c.index
 for(const m of c.mills){
  if(m.index!==undefined&&m.index!==c.index){
   const delta=c.index-m.index
   m.actions=(m.actions||[]).map(a=>a.closed==null?{...a,due:a.due+delta}:a)
   for(const k of ['failureRoll','stage','retry','choice','ack','reviewed'])delete m[k]
  }
 }
 syncClock(c);return c
}
export function syncClock(c){for(const m of c.mills)for(const k of ['start','index','elapsed','span','speed','target','limit'])m[k]=c[k];return c}
export function setClock(c,patch){Object.assign(c,patch);return syncClock(c)}
export function advanceCampaign(c,forecasts,close,random=Math.random){
 if(c.index>=c.limit||forecasts.length!==2)throw Error('Campaign cannot advance.')
 // Work on a clone so a failure cannot commit one mill and leave the other on the previous shift.
 const advanced={...c,mills:c.mills.map(m=>({...m,mill:clone(m.mill),plan:clone(m.plan||{}),actions:clone(m.actions||[]),rows:m.rows.slice(),history:(m.history||[]).slice(),closedCycles:(m.closedCycles||[]).slice()}))}
 advanced.mills.forEach((m,i)=>close(m,clone(forecasts[i]),random,i))
 if(advanced.mills.some(m=>m.index!==c.index+1))throw Error('Plant clocks diverged.')
 reconcilePhysical(advanced,c.index);setClock(advanced,{index:c.index+1,elapsed:0});return advanced
}
export function extendCampaign(c){c.years++;return setClock(c,{limit:yearLimit(c.start,c.years),target:c.index})}
export function storageLabel(c){return names.map((n,i)=>n+': '+c.mills[i].rows.length+' recorded shifts').join(' · ')}
