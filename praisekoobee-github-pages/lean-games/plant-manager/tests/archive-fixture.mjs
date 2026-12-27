import fs from 'node:fs'
import {createCampaign,advanceCampaign,extendCampaign} from '../campaign.js'
import {prepare,closeShift} from '../fiscal.js'
import {setWorkforceEnabled,recordAbsence,crewRoster,bookRelief} from '../workforce.js'
import {setQualityEnabled,scheduleVerification} from '../quality-inspection.js'
const dest=process.argv[2],mode=process.argv[3]||'short'
let c=createCampaign('2028-01',{legacy:[],plans:[],fiscal:[]},'fresh');c.uid='archive-test-'+mode;c.revision=1
const target=mode==='long'?2922:240
if(process.env.ARCHIVE_WORKFORCE==='1')for(const [i,m] of c.mills.entries()){setWorkforceEnabled(m,i,true);const employee=crewRoster(i,m.index)[0];recordAbsence(m,employee.id,'Vacation',2);bookRelief(m,'production')}
if(process.env.ARCHIVE_QUALITY==='1')for(const [i,m] of c.mills.entries())setQualityEnabled(m,i,true)
while(c.index<target){if(c.index===c.limit)extendCampaign(c);if(process.env.ARCHIVE_QUALITY==='1')for(const m of c.mills)for(const h of m.qa.holds)scheduleVerification(m,h.batch);c=advanceCampaign(c,c.mills.map(g=>prepare(g,()=>.99)),closeShift,()=>.99)}
fs.writeFileSync(dest,JSON.stringify(c));console.log('Fixture',mode,c.index,fs.statSync(dest).size)
