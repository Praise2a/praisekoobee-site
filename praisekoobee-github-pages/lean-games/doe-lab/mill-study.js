import {compile,fitPlan,splitFit} from './builder-core.js?v=labqa1'
import {design,analyze} from './stats2.js'
import {seq,avg,sum,qr,term} from './stats.js'
import {random,gaussian,shuffle} from './missions.js'
import {logit} from './methods.js'
import {logDet} from './studies.js'

const controls=['Power (kW)','Speed (m/min)','Force (kN)','Coolant (L/min)','Tension (kN)','Temperature (°C)','Gap (mm)','Pressure (bar)','Feed (mm/rev)']
const bounds=[[165,195],[16,24],[39,49],[42,54],[10,14],[810,890],[4.9,5.1],[2,4],[.12,.24]]
export const quad=x=>[1,...x,...x.map(v=>v*v),...x.flatMap((v,i)=>x.slice(0,i).map(w=>w*v))]
function optimalPlan(o){
 const pool=seq(81,i=>seq(4,j=>Math.floor(i/3**j)%3-1))
 const X=pool.map(quad),chosen=[]
 const score=(ids,ridge=0)=>logDet(ids.map(j=>X[j]),ridge)
 function extend(n){
  while(chosen.length<n){
   let best=-Infinity,next
   X.forEach((_,i)=>{
    if(chosen.includes(i))return
    const v=score([...chosen,i],1e-7)
    if(v>best){best=v;next=i}
   })
   chosen.push(next)
  }
 }
 extend(20)
 const initial=score(chosen)
 if(o.mode!=='select')extend(25)
 const value=score(chosen)
 const ids=shuffle(chosen.slice(0,20),o.seed).concat(shuffle(chosen.slice(20),o.seed+1))
 return {blocks:1,runs:ids.map(i=>({std:i+1,rep:1,wp:0,block:1,x:pool[i]})),notes:['Greedy approximate D-optimal selection from 81 candidates · 15 quadratic terms. Standard = candidate ID. Initial log det(XᵀX) '+initial.toFixed(3)+(ids.length>20?' · after adding five settings '+value.toFixed(3):'')+'. Normalized determinant criterion '+(Math.exp(value/15)/ids.length).toFixed(4)+'.']}
}
export function preset(item,seed){
 const {type,k,id,mode}=item
 const o={...item,seed,random:true,centers:id===130?3:type==='ccd'?6:type==='bb'?3:0,
  hard:1,sub:1,blocks:id===99?'AB AC':'',gen:'F=ABCD G=ABCE H=ABDE I=CDE',q:2,
  names:controls.slice(0,k),levels:bounds.slice(0,k)}
 if(type==='general'){
  o.names=['Strip grade','Roll set','Coolant formulation']
  o.levels=[['G1','G2','G3'],['R1','R2','R3'],['A','B','C']]
 }
 if(type==='tag')o.levels=o.levels.map(a=>a.map(String))
 if(type==='split'){o.names[0]='Heat temperature (°C)';o.levels[0]=[810,890]}
 if(['ccd','bb'].includes(type)){
  o.names[0]='Temperature (°C)';o.levels[0]=[810,890]
 }
 let plan
 if(mode==='mix'){
  o.names=['Feed A (%)','Feed B (%)','Feed C (%)']
  plan={blocks:1,runs:shuffle(design(type),seed).map(r=>({...r,rep:1,wp:0})),notes:['Three feeds total 100%. '+(type==='4C'?'Each feed is constrained to 15–55%.':'')]}
 }else if(['select','augment','evaluate'].includes(mode))plan=optimalPlan(o)
 else plan=compile(o)
 if(id===292){
  for(const r of plan.runs)r.block=r.std<=8||r.std>14&&r.std<=17?1:2
  plan.blocks=2
  plan.runs.sort((a,b)=>a.block-b.block)
  plan.notes.push('Factorial and axial runs in separate blocks with three centers each.')
 }
 return {plan,o}
}
export function physical(o,r){
 return r.x.map((x,i)=>{
  if(o.mode==='mix')return +(100*x).toFixed(6)
  const [a,b]=o.levels[i]
  if(['general','tag'].includes(o.type))return o.levels[i][x]
  return +(a+(x+1)*(b-a)/2).toPrecision(12)
 })
}
export function simulator(o){
 const rng=random(o.seed^19431),noise=()=>gaussian(rng),batch=new Map()
 const mode=o.mode||(o.type==='tag'?'static':'continuous')
 const surface=['ccd','bb'].includes(o.type)
 const station=mode==='mix'?'bench':surface||o.type==='split'?'annealer':mode==='spread'?'forming':mode==='static'||mode==='dynamic'?'cooling':'welder'
 const unit=({binary:'Rejected / 100',mix:'Hardness (HV)',spread:'ln SD (mm)',static:'Smaller-is-better S/N (dB)',dynamic:'Dynamic S/N (dB)'})[mode]||'Strength (MPa)'
 function measure(r){
  const x=r.x.map((v,i)=>['general','tag'].includes(o.type)?2*v/(o.levels[i].length-1)-1:v)
  const [a,b,c=0]=x
  const effect=sum(x.map((v,i)=>v*(i%2?-1:1)*9/(1+i*.48)))
  const curve=surface?sum(x.map(v=>v*v))*4:0
  const values={power:180+15*a,speed:20+4*b,force:44+5*c,temp:850+40*a,flow:48+6*(x[3]??a),tension:12+2*(x[4]??b),pressure:3+c}
  let y,raw=[]
  if(r.wp&&!batch.has(r.wp))batch.set(r.wp,4*noise())
  if(mode==='binary'){
   const risk=1/(1+Math.exp(1.8+effect/16-curve/20))
   y=sum(seq(100,()=>Number(rng()<risk)))
   raw=[y,100]
  }else if(mode==='spread'){
   raw=seq(12,()=>5+.01*a+.035*Math.exp(effect/37+.18*a*b)*noise())
   y=Math.log(Math.sqrt(sum(raw.map(v=>(v-avg(raw))**2))/11))
  }else if(mode==='mix'){
   y=210*a+240*b+185*c+125*a*b+45*a*c+65*b*c+2*noise()
   Object.assign(values,{a:a*100,b:b*100,c:c*100})
  }else if(mode==='static'||mode==='dynamic'){
   const signals=mode==='dynamic'?[20,30,40]:[1]
   const gain=1+.004*effect,scale=Math.exp(-effect/42)
   const pairs=signals.flatMap(s=>[-1,1].flatMap(u=>[-1,1].map(v=>[s,mode==='dynamic'?gain*s+scale*(u+.6*v+.4*noise()):Math.abs(3+.02*effect+scale*(u+.6*v+.4*noise()))])))
   raw=pairs.map(p=>p[1])
   const slope=sum(pairs.map(([s,v])=>s*v))/sum(pairs.map(([s])=>s*s))
   const variance=sum(pairs.map(([s,v])=>(v-s*slope)**2))/(pairs.length-1)
   y=mode==='dynamic'?10*Math.log10(slope*slope/variance):-10*Math.log10(avg(raw.map(v=>v*v)))
   if(mode==='dynamic')raw.push(slope)
  }else y=545+effect+3*a*b-curve+(batch.get(r.wp)||0)+1.5*(r.block-1)+2.5*noise()
  return {y,raw,values}
 }
 const extra=mode==='binary'?['Events','Trials']:mode==='spread'?seq(12,i=>'Wall '+(i+1)+' mm'):mode==='static'?seq(4,i=>'Vibration '+(i+1)):mode==='dynamic'?[...[20,30,40].flatMap(s=>seq(4,i=>'Signal '+s+' noise '+(i+1))),'Slope']:[]
 return {mode,unit,station,measure,extra}
}
export function millFit(plan,o,y,model){
 const {runs}=plan
 if(o.mode==='mix')return analyze(o.type,runs.map((r,i)=>({...r,y:y[i]})))
 if(o.mode==='binary'){
  const surface=['bb','ccd'].includes(o.type)
  const X=runs.map(r=>surface?quad(r.x):[1,...r.x])
  const fit=logit(X,y,y.map(()=>100))
  if(!fit)throw Error('No stable logistic fit. Inspect separation or collect additional trials.')
  const names=['Constant',...o.names,...o.names.map(v=>v+'²'),...o.names.flatMap((v,i)=>o.names.slice(0,i).map(w=>w+' × '+v))]
  const info=qr(X.map((r,i)=>r.map(x=>x*Math.sqrt(100*fit.p[i]*(1-fit.p[i])))),y)
  return {terms:fit.b.map((b,i)=>term(names[i],b,info.varB[i],1e6)),deviance:fit.deviance,df:y.length-X[0].length,residuals:fit.res}
 }
 if(o.type==='split')return splitFit(plan,o,y)
 return fitPlan(plan,o,y,model)
}
