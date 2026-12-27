import fs from 'node:fs'
import {configureProcurement,approveContract} from '../procurement.js'
import {setManagedSupply,placePurchase} from '../enterprise.js'
import {configureInterlocks,acknowledgeTrip,requestVerification} from '../interlocks.js'
import {configureFinishing,bookFinishCapacity} from '../finishing.js'
import {configureDisruptions,disruptionPlan,scheduleMitigation} from '../disruptions.js'
import {scheduleTraining,trainingOptions,reviewEmployee} from '../talent.js'
import {setHeatManaged,scheduleHeatReview,scheduleMSA,msaParts} from '../engineering-studies.js'
import {pipe} from '../engine.js'
import {enableCareer} from '../executive.js'
import {createCampaign,advanceCampaign,extendCampaign} from '../campaign.js'
import {prepare,closeShift} from '../fiscal.js'
import {setWorkforceEnabled,recordAbsence,crewRoster,bookRelief} from '../workforce.js'
import {setQualityEnabled,scheduleVerification} from '../quality-inspection.js'
import {setManagedParts,partPurchase} from '../spare-parts.js'
import {partCatalog,countPart} from '../spare-catalog.js'
import {bookPhysical,eligibleCoils,eligibleSpareLots} from '../physical-logistics.js'
import {enableTreasury,scheduleFinancing} from '../treasury.js'
import {configureWeather} from '../weather-operations.js'
import {recordMeeting} from '../management-meeting.js'
import {configureAuxiliary} from '../auxiliary-scada.js'
import {configureFlow} from '../production-flow.js'
import {configureCredit} from '../working-capital.js'
import {configurePredictive} from '../predictive-maintenance.js'
import {enableSafetyManagement,reportObservation,investigateSafety,scheduleSafetyAction,completeSafetyTraining,verifySafetyAction,reviewSafetyEffectiveness,safetyCases,trainingModules} from '../safety-management.js'
const dest=process.argv[2],mode=process.argv[3]||'short'
let c=createCampaign('2028-01',{legacy:[],plans:[],fiscal:[]},'fresh');c.uid='archive-test-'+mode;c.revision=1
if(mode==='yearend')enableCareer(c)
const target=mode==='yearend'?c.limit:mode==='long'?2922:process.env.ARCHIVE_PROCUREMENT==='1'?65:process.env.ARCHIVE_INTERLOCKS==='1'?70:process.env.ARCHIVE_FINISHING==='1'?75:process.env.ARCHIVE_DISRUPTIONS==='1'?80:process.env.ARCHIVE_TALENT==='1'?85:process.env.ARCHIVE_STUDIES==='1'?90:process.env.ARCHIVE_FACILITY==='1'?95:process.env.ARCHIVE_AUX==='1'?100:process.env.ARCHIVE_FLOW==='1'?125:process.env.ARCHIVE_CREDIT==='1'?140:process.env.ARCHIVE_TREASURY==='1'?160:process.env.ARCHIVE_SPARES==='1'?180:240
if(process.env.ARCHIVE_WORKFORCE==='1')for(const [i,m] of c.mills.entries()){setWorkforceEnabled(m,i,true);const employee=crewRoster(i,m.index)[0];recordAbsence(m,employee.id,'Vacation',2);bookRelief(m,'production')}
if(process.env.ARCHIVE_QUALITY==='1')for(const [i,m] of c.mills.entries())setQualityEnabled(m,i,true)
if(process.env.ARCHIVE_SPARES==='1')for(const [i,m] of c.mills.entries())setManagedParts(m,i,true)
if(process.env.ARCHIVE_TREASURY==='1')for(const [i,m] of c.mills.entries()){enableTreasury(m,i);scheduleFinancing(c,i,'Loan',100000,1);scheduleFinancing(c,i,'Equity',250000)}
if(process.env.ARCHIVE_HSE==='1')for(const [i,m] of c.mills.entries()){enableSafetyManagement(m,i);reportObservation(m,i?'traffic':'guard',i?'potential-sif':'recordable')}
if(process.env.ARCHIVE_PREDICTIVE==='1')for(const m of c.mills)configurePredictive(m,true,65,2)
if(process.env.ARCHIVE_CREDIT==='1')for(const [i,m] of c.mills.entries())configureCredit(m,i,15,30,25)
if(process.env.ARCHIVE_FLOW==='1')for(const [i,m] of c.mills.entries())configureFlow(m,i,true,250,true)
if(process.env.ARCHIVE_AUX==='1')for(const [i,m] of c.mills.entries())configureAuxiliary(m,i,true,true)
if(process.env.ARCHIVE_FACILITY==='1')for(const m of c.mills)configureWeather(m,true)
if(process.env.ARCHIVE_DISRUPTIONS==='1')for(const [i,m] of c.mills.entries())configureDisruptions(m,i,true)
if(process.env.ARCHIVE_FINISHING==='1')for(const [i,m] of c.mills.entries())configureFinishing(m,i,true)
if(process.env.ARCHIVE_INTERLOCKS==='1')for(const m of c.mills)configureInterlocks(m,true)
if(process.env.ARCHIVE_PROCUREMENT==='1')for(const [i,m] of c.mills.entries()){setManagedSupply(m,true);configureProcurement(m,i,true)}
while(c.index<target){if(c.index===c.limit)extendCampaign(c);if(process.env.ARCHIVE_HSE==='1')for(const [i,m] of c.mills.entries()){if(c.index>0&&c.index%80===0)reportObservation(m,'housekeeping');for(const x of [...m.hse.cases]){const s=safetyCases.find(v=>v.id===x.type);if(x.status==='Reported')investigateSafety(m,x.id,s.correct);if(x.status==='Investigated')scheduleSafetyAction(c,i,x.id);if(x.status==='Awaiting verification'){completeSafetyTraining(m,x.module,trainingModules.find(v=>v.id===x.module).correct);verifySafetyAction(m,x.id,1)}if(x.status==='Monitoring')reviewSafetyEffectiveness(m,x.id)}}if(process.env.ARCHIVE_TREASURY==='1'&&c.index>0&&c.index%180===0)for(const [i,m] of c.mills.entries())scheduleFinancing(c,i,'Equity',50000);if(process.env.ARCHIVE_PHYSICAL==='1'&&c.index>0){const i=Math.floor(c.index/16)%2,m=c.mills[i];if(c.index%16===0){const co=eligibleCoils(m)[0];if(co)bookPhysical(c,i,'coil',co.id)}if(c.index%19===0){const lot=eligibleSpareLots(m)[0];if(lot)bookPhysical(c,i,'spare',lot.id,1)}}if(process.env.ARCHIVE_SPARES==='1')for(const [i,m] of c.mills.entries()){const p=partCatalog[c.index%9];if(countPart(m.parts.lots,p.id)<1&&!m.parts.orders.some(o=>o.part===p.id&&['Open','Delayed'].includes(o.status)))partPurchase(c,i,p.id,0,2)}if(process.env.ARCHIVE_QUALITY==='1')for(const m of c.mills)for(const h of m.qa.holds)scheduleVerification(m,h.batch);if(process.env.ARCHIVE_STUDIES==='1')for(const [i,m] of c.mills.entries()){if(c.index===1&&!m.flow.staged.length)setHeatManaged(m,true);for(const h of (m.studies?.heats||[]).filter(x=>x.status==='Awaiting review').slice(0,3))scheduleHeatReview(c,i,h.heat);if(c.index%80===1){const sku=pipe.findIndex((_,sku)=>msaParts(m,sku,'wall').length>=5);if(sku>=0)scheduleMSA(c,i,sku,'wall')}}if(process.env.ARCHIVE_TALENT==='1')for(const [i,m] of c.mills.entries()){if(c.index%80===2||c.index%80===3){const o=trainingOptions(m)[0];if(o)scheduleTraining(c,i,o.employee,o.role)}for(let y=1;y<c.years;y++)reviewEmployee(m,crewRoster(i,0)[13].id,y)}if(process.env.ARCHIVE_DISRUPTIONS==='1')for(const [i,m] of c.mills.entries())if(c.index%12===2){const e=disruptionPlan(m).entries.find(e=>!e.mitigated);if(e)scheduleMitigation(c,i,e.id)}if(process.env.ARCHIVE_FINISHING==='1'&&c.index%50===5)for(const [i,m] of c.mills.entries())bookFinishCapacity(c,i,'coated');if(process.env.ARCHIVE_INTERLOCKS==='1')for(const [i,m] of c.mills.entries()){if(c.index%90===4)m.mill.event=7;else if(c.index%90===5)m.mill.event=0;for(const t of m.interlocks.trips.filter(t=>t.status==='Latched')){if(t.ack==null)acknowledgeTrip(m,t.id);requestVerification(c,i,t.id)}}if(process.env.ARCHIVE_PROCUREMENT==='1')for(const [i,m] of c.mills.entries()){if(c.index%60===0)approveContract(c,i,(Math.floor(c.index/60)+i)%3,1200,60);if(m.mill.stock<500&&m.erp.orders.filter(x=>['Open','Delayed','Partial'].includes(x.status)).length<2)placePurchase(m,(Math.floor(c.index/60)+i)%3,360)}const forecasts=c.mills.map(g=>prepare(g,()=>.99));if(process.env.ARCHIVE_FACILITY==='1'&&c.index%40===0)for(const [i,m] of c.mills.entries())recordMeeting(c,i,forecasts[i].log.at(-1));c=advanceCampaign(c,forecasts,closeShift,()=>.99)}
fs.writeFileSync(dest,JSON.stringify(c));console.log('Fixture',mode,c.index,fs.statSync(dest).size)
