import fs from 'node:fs'
import {createCampaign,advanceCampaign,extendCampaign} from '../campaign.js'
import {prepare,closeShift} from '../fiscal.js'
const dest=process.argv[2],mode=process.argv[3]||'short'
let c=createCampaign('2028-01',{legacy:[],plans:[],fiscal:[]},'fresh');c.uid='archive-test-'+mode;c.revision=1
const target=mode==='long'?2922:240
while(c.index<target){if(c.index===c.limit)extendCampaign(c);c=advanceCampaign(c,c.mills.map(g=>prepare(g,()=>.99)),closeShift,()=>.99)}
fs.writeFileSync(dest,JSON.stringify(c));console.log('Fixture',mode,c.index,fs.statSync(dest).size)
