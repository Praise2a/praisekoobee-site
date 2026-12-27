import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign} from '../campaign.js'
import {prepare,closeShift} from '../fiscal.js'
import {departmentData,departmentsPanel,roomStations} from '../department-rooms.js'
import {createWalkPose,moveWalk,stepStation,nearestWalkStation,walkPaths} from '../walk-controller.js'
import {setManagedParts} from '../spare-parts.js'
import {setQualityEnabled} from '../quality-inspection.js'
let c=createCampaign('2028-01',{legacy:[],plans:[],fiscal:[]},'fresh')
let d=departmentData(c,0,null,'workshop');assert(d.panels[0].lines[0].includes('not enabled'));assert(departmentData(c,0,null,'quality').panels[1].lines[0].includes('No retained'))
setManagedParts(c.mills[0],0,true);setQualityEnabled(c.mills[0],0,true)
c=advanceCampaign(c,c.mills.map(g=>prepare(g,()=>.99)),closeShift,()=>.99)
d=departmentData(c,0,prepare(c.mills[0],()=>.99).log.at(-1),'quality');assert.equal(d.shift,'Night');assert(d.panels[1].lines[0].includes('Retained batch'))
assert(departmentData(c,1,null,'workshop').panels[0].lines[0].includes('not enabled'))
for(const kind of ['workshop','quality']){const p=walkPaths[kind];let pose=createWalkPose(kind);assert.equal(nearestWalkStation(kind,pose).id,roomStations[kind][0].id);for(let i=0;i<200;i++){pose=moveWalk(kind,pose,7,7,.2,.2);assert(pose.x>=p.minX&&pose.x<=p.maxX&&pose.z>=p.minZ&&pose.z<=p.maxZ)}pose=createWalkPose(kind);pose=stepStation(kind,pose,1);assert.equal(nearestWalkStation(kind,pose).id,roomStations[kind][1].id);assert(departmentsPanel(c,0,null,kind).includes(roomStations[kind][1].target))}
console.log('PASS: actual closed batch, isolated plant inventory, correct shared shift, bounded visitor corridors and direct workflow mapping')
