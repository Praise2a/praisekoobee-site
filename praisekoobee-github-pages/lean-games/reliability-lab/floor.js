import {createFactory} from '../doe-lab/factory.js'
const mill=createFactory(document.getElementById('floor'),id=>mill.focus(id))
window.showMill=(id,state)=>{if(id)mill.focus(id);mill.update(state)}
document.getElementById('mode').textContent=mill.mode+' · Mill crew'
window.refreshMill(true)
