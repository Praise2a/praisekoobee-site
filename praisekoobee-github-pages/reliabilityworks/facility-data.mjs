// Display-only teaching references. The live campaign has ten production equipment
// types per line; the additional models and facilities are illustrative, not extra assets.
export const models=[
 {name:'Electric motor',shape:'motor',component:['Drive-end bearing','Rotor and shaft','Temperature sensor','Terminal-box gasket','Flexible coupling'],function:['Supports shaft rotation','Converts electrical energy into rotation','Monitors winding/bearing temperature','Keeps contamination outside enclosure','Transfers torque to driven machine'],instrument:['Vibration analyzer','Tachometer','Thermal camera','Visual inspection','Laser alignment']},
 {name:'Gearbox',shape:'gearbox',component:['Output bearing','Input and output gears','Oil temperature sensor','Output shaft seal','Input coupling'],function:['Carries shaft loads','Transfers torque at different speed','Indicates thermal condition','Retains lubricant','Connects prime mover'],instrument:['Vibration analyzer','Oil analysis','Thermal camera','Visual inspection','Laser alignment']},
 {name:'Centrifugal pump',shape:'pump',component:['Shaft bearing','Impeller','Flow transmitter','Mechanical seal','Motor coupling'],function:['Supports pump shaft','Adds energy to fluid','Measures discharge flow','Limits process fluid leakage','Transfers motor torque'],instrument:['Vibration analyzer','Flow meter','Flow meter','Visual inspection','Laser alignment']},
 {name:'Air compressor',shape:'compressor',component:['Rotor bearing','Compressor element','Pressure transducer','Oil separator seal','Motor coupling'],function:['Supports rotating shaft','Compresses air','Monitors discharge pressure','Separates lubricant from air','Transfers drive torque'],instrument:['Vibration analyzer','Tachometer','Pressure transmitter','Visual inspection','Laser alignment']},
 {name:'Hydraulic cylinder',shape:'cylinder',component:['Rod guide bearing','Piston and rod','Stroke sensor','Piston seal','Clevis coupling'],function:['Supports rod alignment','Converts pressure to linear force','Measures position','Separates pressure chambers','Connects load'],instrument:['Visual inspection','Tachometer','Visual inspection','Visual inspection','Visual inspection']},
 {name:'Hydraulic power unit',shape:'power',component:['Pump bearing','Drive motor','Pressure transmitter','Reservoir seal','Pump coupling'],function:['Supports pump shaft','Powers hydraulic circuit','Monitors system pressure','Retains fluid','Connects motor and pump'],instrument:['Vibration analyzer','Thermal camera','Pressure transmitter','Oil analysis','Laser alignment']},
 {name:'Conveyor',shape:'conveyor',component:['Pulley bearing','Driven pulley and belt','Speed sensor','Bearing seal','Drive coupling'],function:['Supports pulley','Transports material','Monitors motion','Keeps dirt and lubricant separated','Connects drive to pulley'],instrument:['Vibration analyzer','Tachometer','Tachometer','Visual inspection','Laser alignment']},
 {name:'Centrifugal fan',shape:'fan',component:['Rotor bearing','Fan wheel','Speed sensor','Housing gasket','Drive coupling'],function:['Supports rotor','Moves air through duct','Monitors rotational speed','Limits air leakage','Transfers torque'],instrument:['Vibration analyzer','Tachometer','Tachometer','Visual inspection','Laser alignment']},
 {name:'Rolling mill stand',shape:'stand',component:['Roll bearing','Working rolls','Position sensor','Chock seal','Spindle coupling'],function:['Supports roll under load','Shapes strip','Monitors roll position','Retains bearing lubricant','Transfers drive torque'],instrument:['Vibration analyzer','Tachometer','Visual inspection','Oil analysis','Laser alignment']},
 {name:'Heat exchanger',shape:'exchanger',component:['Support bearing','Tube bundle','Temperature sensor','Tube-sheet gasket','Pipe coupling'],function:['Supports thermal expansion','Transfers heat across surfaces','Monitors outlet temperature','Separates fluids','Connects service pipes'],instrument:['Visual inspection','Flow meter','Thermal camera','Visual inspection','Visual inspection']},
 {name:'Transformer',shape:'transformer',component:['Cooling fan bearing','Core and windings','Thermal sensor','Tank gasket','Terminal connection'],function:['Supports cooling fan','Transfers electrical energy between circuits','Monitors winding temperature','Retains insulating fluid','Connects supply conductors'],instrument:['Vibration analyzer','Thermal camera','Thermal camera','Oil analysis','Visual inspection']},
 {name:'Pneumatic system',shape:'pneumatic',component:['Cylinder guide','Air actuator','Pressure switch','Piston seal','Air fitting'],function:['Guides movement','Converts air pressure into motion','Reports pressure state','Prevents internal air leakage','Connects tubing'],instrument:['Visual inspection','Visual inspection','Pressure transmitter','Ultrasonic detector','Ultrasonic detector']},
 {name:'CNC machine',shape:'cnc',component:['Spindle bearing','Spindle motor','Position encoder','Coolant seal','Tool holder'],function:['Supports high-speed spindle','Drives cutting tool','Reports position','Contains coolant','Holds tool securely'],instrument:['Vibration analyzer','Tachometer','Visual inspection','Visual inspection','Laser alignment']},
 {name:'Industrial robot',shape:'robot',component:['Joint bearing','Servo drive','Joint encoder','Joint seal','End-effector coupling'],function:['Supports articulated joint','Drives joint position','Reports joint angle','Keeps debris out','Interfaces with end tool'],instrument:['Vibration analyzer','Thermal camera','Visual inspection','Visual inspection','Visual inspection']}
]
export const liveModels=[6,8,8,8,0,8,12,4,6,2]
const production=[
 ['Raw material receiving','receiving','Incoming coils, transport inspection and storage',0],
 ['Slitting line','slitting','Slit steel strip from parent coils',1],
 ['Coil preparation','preparation','Straighten strip before forming',2],
 ['Forming section','forming','Shape steel strip through rolls',3],
 ['Welding section','welding','Continuous seam welding',4],
 ['Sizing section','sizing','Final tube geometry',5],
 ['Cutting section','cutting','Cut tube to order length',6],
 ['Finishing section','finishing','Surface preparation and finish inspection',null],
 ['Testing section','testing','Hydrostatic product testing',7],
 ['Packaging section','packaging','Bundle and secure finished tube',8],
 ['Material handling','handling','Transfer material to downstream departments',null],
 ['Finished goods warehouse','warehouse','Stage completed tube for dispatch',null]
]
const utilities=[
 ['Electrical distribution','electrical','Switchgear, transformer and distribution circuits'],
 ['Compressed air','air','Compressor and receiver'],
 ['Water treatment','water','Filter, settling and treatment tanks'],
 ['Cooling systems','cooling','Circulation and heat rejection',9],
 ['Hydraulic systems','hydraulic','Hydraulic power units and lines'],
 ['Ventilation','ventilation','Industrial fans and ductwork'],
 ['Emergency power','generator','Standby generator and transfer system'],
 ['Fire protection','fire','Protected water supply and fire pumps'],
 ['Buildings','buildings','Building fabric, structure and access']
]
const maintenance=[
 ['Mechanical workshop','mechanical','Machine tools, benches and mechanical service'],
 ['Electrical workshop','electrical-workshop','Motor benches and electrical service'],
 ['Instrumentation workshop','instrument','Calibration benches and instrumentation'],
 ['Lubrication room','lubrication','Lubricants, storage and dispensing'],
 ['Spare parts warehouse','stores','Stock racks and receiving'],
 ['Tool crib','tools','Controlled tools and metrology'],
 ['Maintenance planning office','planning','Daily schedules and job plans'],
 ['Reliability engineering office','reliability','Analysis and reliability investigations'],
 ['Maintenance control room','control','Live priorities and work coordination'],
 ['Contractor staging area','contractor','Contractor access, laydown and equipment'],
 ['Safety and permit office','safety','Permit and authorization coordination'],
 ['Training center','training','Learning and competency development']
]
export const departments=[...production.map(d=>({group:'Manufacturing',name:d[0],kind:d[1],purpose:d[2],asset:d[3]})),...utilities.map(d=>({group:'Utilities',name:d[0],kind:d[1],purpose:d[2],asset:d[3]??null})),...maintenance.map(d=>({group:'Maintenance',name:d[0],kind:d[1],purpose:d[2],asset:null}))]
export function wardPosition(n){return {x:(n%6-2.5)*11,z:(Math.floor(n/6)-2.5)*10}}
export const weatherLabel=h=>['Clear','Clear','Overcast','Light rain','Clear','Overcast','Light snow'][Math.floor(h/24)%7]
export const visualShift=h=>((h+7)%24>=7&&(h+7)%24<19?'Day shift':'Night shift')
