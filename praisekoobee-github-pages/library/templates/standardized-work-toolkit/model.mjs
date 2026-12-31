// One versioned, private working document shared by all four forms.
export const STORAGE='pk.standardizedWorkToolkit.v1';
export const META_FIELDS=[['process','Operation / job'],['product','Part / product'],['part','Part number'],['area','Area / line'],['prepared','Prepared by'],['approved','Approved by (draft)'],['revision','Revision'],['date','Date'],['shiftMinutes','Net available time (min)'],['demand','Required finished units / shift'],['partsPerUnit','Parts per finished unit'],['wip','Target standard WIP']];
export const uid=()=>globalThis.crypto?.randomUUID?.()||'step-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);
const text=(v,max=2000)=>String(v??'').slice(0,max);
const num=(v,min,max,f=0)=>v===''||v===null||v===undefined?f:Number.isFinite(Number(v))?Math.min(max,Math.max(min,Number(v))):f;
export function blankRow(i=0){return {id:uid(),name:'',machine:'',manual:0,auto:0,walk:0,wait:0,waitForAuto:false,lot:0,change:0,x:15+(i%5)*17,y:22+Math.floor(i/5)*14,wip:0,keypoints:[],photo:''}}
export function blank(){return {version:1,meta:{process:'',product:'',part:'',area:'',prepared:'',approved:'',revision:'A',date:new Date().toISOString().slice(0,10),shiftMinutes:460,demand:0,partsPerUnit:1,wip:0},rows:[blankRow()],example:'blank'}}
const K=(type,text,reason)=>({type,text,reason});
const row=(i,name,machine,manual,auto,walk=0,waitForAuto=false,lot=0,change=0,wip=0,keypoints=[])=>({...blankRow(i),name,machine,manual,auto,walk,waitForAuto,lot,change,wip,keypoints});
export function example(which='machining'){
 const s=blank();s.example=which;
 if(which==='machining'){
  Object.assign(s.meta,{process:'Machine and inspect base unit',product:'Base unit',part:'25-59001',area:'Machine Shop #2',prepared:'Training example',shiftMinutes:460,demand:700,partsPerUnit:1,wip:3});
  s.rows=[row(0,'Cut','C100',6,32,2,false,500,120,1,[K('Safety','Confirm guards and approved setup before starting.','Prevents exposure to moving tooling.'),K('Quality','Check first-off dimensions against drawing.','Detects setup error early.')]),row(1,'Rough grind','GR100',7,12,2,false,1000,300,1,[K('Technique','Use the specified fixture and setup.','Maintains repeatable positioning.')]),row(2,'Fine grind','GR200',7,30,2,false,200,300,1,[K('Quality','Inspect the specified critical feature.','The bottleneck must not generate avoidable rework.')]),row(3,'Measure diameter','TS100',8,4,3,true,0,0,0,[K('Quality','Use a calibrated gauge and record result.','Confirms acceptance criteria.')])];
 }else if(which==='assembly'){
  Object.assign(s.meta,{process:'Assemble training pump',product:'Pump assembly',part:'P-100',area:'Final assembly #7',prepared:'Training example',shiftMinutes:450,demand:600,partsPerUnit:1,wip:2});
  s.rows=[row(0,'Fit bushing into base','Fixture A',4,0,0,false,0,0,1,[K('Technique','Align the bore before seating.','Prevents misalignment.')]),row(1,'Install pin assembly','Fixture A',10,0,2,false,0,0,0,[K('Quality','Verify orientation against the approved drawing.','Avoids assembly error.')]),row(2,'Press pin into base','Guarded press',3,6,2,true,0,0,1,[K('Safety','Use approved guarded process; never bypass interlocks.','Controls exposure to motion.')]),row(3,'Package part','Packing bench',10,0,0,false,0,0,0,[K('Quality','Verify correct part and protective packaging.','Avoids shipment damage.')]),row(4,'Label carton','Label station',3,0,3,false,0,0,0,[K('Quality','Match the label to the work order.','Maintains traceability.')])];
 }else if(which==='service'){
  Object.assign(s.meta,{process:'Prepare a café order',product:'Hot drink',part:'CAF-01',area:'Beverage counter',prepared:'Training example',shiftMinutes:360,demand:240,partsPerUnit:1,wip:2});
  s.rows=[row(0,'Read order and prepare cup','Order counter',12,0,4,false,0,0,1,[K('Quality','Confirm size and recorded allergens.','Prevents order mix-up.')]),row(1,'Prepare beverage','Brewer',14,35,4,false,0,0,1,[K('Safety','Follow approved hot-liquid handling method.','Reduces burn risk.')]),row(2,'Prepare packaging','Counter',8,0,3,false,0,0,0,[K('Technique','Place supplies within reach.','Reduces motion.')]),row(3,'Verify order and hand off','Pickup',10,0,5,false,0,0,0,[K('Quality','Match completed drink with order.','Avoids handoff error.')])];
 }else{return blank()}
 const coords=[[15,25],[48,25],[80,25],[80,72],[15,72]];s.rows.forEach((r,i)=>{if(coords[i]){r.x=coords[i][0];r.y=coords[i][1]}});
 return s;
}
export function normalize(raw){
 if(!raw||raw.version!==1||!Array.isArray(raw.rows)||!raw.meta||typeof raw.meta!=='object')throw Error('Not a supported toolkit document.');
 if(raw.rows.length>80)throw Error('Maximum 80 work elements per project.');
 const s=blank(),m=raw.meta;s.example=['machining','assembly','service','blank'].includes(raw.example)?raw.example:'blank';
 for(const [k]of META_FIELDS){if(k==='shiftMinutes')s.meta[k]=num(m[k],0,1440,460);else if(k==='demand')s.meta[k]=Math.floor(num(m[k],0,1e8));else if(k==='partsPerUnit')s.meta[k]=Math.floor(num(m[k],1,1e6,1));else if(k==='wip')s.meta[k]=Math.floor(num(m[k],0,1e6));else s.meta[k]=text(m[k],250)}
 const ids=new Set();
 s.rows=raw.rows.map((r,i)=>{
  if(!r||typeof r!=='object')throw Error('Invalid work element.');
  const q=blankRow(i);q.id=text(r.id,100)||uid();if(ids.has(q.id))q.id=uid();ids.add(q.id);
  q.name=text(r.name,500);q.machine=text(r.machine,150);
  for(const k of ['manual','auto','walk','wait','change'])q[k]=num(r[k],0,1e6);
  for(const k of ['lot','wip'])q[k]=Math.floor(num(r[k],0,1e8));
  q.x=num(r.x,0,100,q.x);q.y=num(r.y,0,100,q.y);q.waitForAuto=!!r.waitForAuto;
  q.keypoints=Array.isArray(r.keypoints)?r.keypoints.slice(0,30).filter(x=>x&&typeof x==='object').map(x=>({type:text(x.type,40)||'Technique',text:text(x.text),reason:text(x.reason)})):[];
  q.photo=typeof r.photo==='string'&&r.photo.length<=200000&&/^data:image\/(?:jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(r.photo)?r.photo:'';
  return q;
 });
 if(!s.rows.length)s.rows.push(blankRow());return s;
}
