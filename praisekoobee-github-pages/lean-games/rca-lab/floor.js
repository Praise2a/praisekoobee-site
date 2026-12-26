import {createFactory} from '../doe-lab/factory.js'
const plant=createFactory(document.querySelector('#floor'),id=>plant.focus(id))
window.plant=plant
document.querySelector('#mode').textContent=plant.mode+' · Mill'
window.paint(true)
