import {createFactory} from '../doe-lab/factory.js'
const host=document.getElementById('floor')
const factory=createFactory(host,id=>{if(id)factory.focus(id)})
const cam=document.getElementById('camera')
cam.onchange=()=>factory.focus(cam.value)
factory.focus(cam.value)
document.getElementById('mode').textContent=factory.mode+' · Inspection crew'
window.syncMill=state=>factory.update(state)
window.syncMill(window.millState)
