import {initial,stats} from './engine.js'
export const names=['North Mill','South Mill']
export const roles=['Production Engineer','Shift Supervisor','Maintenance Manager','Production Manager','Operations Manager','Plant Manager','General Manager','Director of Operations']
// Fictional management organization for simulator awards, not real signatures.
const managementSigners=[
 ['Production Manager','Alex Morgan'],['Production Manager','Alex Morgan'],
 ['Operations Manager','Jordan Bennett'],['Operations Manager','Jordan Bennett'],
 ['Plant Manager','Morgan Ellis'],['General Manager','Taylor Chen'],
 ['Director of Operations','Renee Lawson'],['Chief Operating Officer','Adrian Cole']
]
export const reportingManager=level=>managementSigners[level]?.[0]||''
export function awardIdentity(award){
 const [title,signer]=managementSigners[award.level]||['Management','Simulation Management']
 const site=award.level>=6?'Corporate Operations · North Mill & South Mill':names[award.plant]||'North Mill & South Mill · Plant Portfolio'
 return {site,title,signer}
}
export function careerAward(level,score,shifts,date,plant){
 return {level,score,shifts,date,...(level<6&&(plant===0||plant===1)?{plant}:{})}
}
export function newMill(id){
 const s=initial()
 if(id===1){
  s.stock=150;s.wear=[72,38,55];s.kits=1
  for(const o of s.orders)o.id+=200
 }
 return s
}
const percent=x=>x==null?'—':(100*x).toFixed(1)+'%'
const dollars=x=>x.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})
export function review(plants){
 const sum=f=>plants.reduce((v,p)=>v+f(p),0)
 const shifts=sum(p=>p.log.length),hours=sum(p=>stats(p).h)
 const due=plants.flatMap(p=>p.orders.filter(o=>o.due<p.day))
 const delivery=due.length?due.filter(o=>o.ship&&o.ship<=o.due).length/due.length:null
 const earned=sum(p=>p.log.reduce((n,r)=>n+r.earned,0))
 const oee=hours?earned/hours:null
 const cash=sum(p=>stats(p).cash),misses=sum(p=>p.strikes)
 const maintenance=sum(p=>stats(p).pm)
 const budget=shifts*100000/30
 const factors=[
  ['Safety',Math.max(0,20-2*misses),misses+' response errors','Review failed scenarios before the next shift.'],
  ['Effectiveness',Math.min(25,25*oee/.8),percent(oee)+' OEE','Review changeovers and stops in Manager.'],
  ['Delivery',delivery===null?null:Math.min(25,25*delivery/.95),percent(delivery)+' on time','Prioritize orders close to their due date.'],
  ['Maintenance',maintenance>budget?10*budget/maintenance:10,dollars(maintenance)+' spent','Compare maintenance spending with elapsed shifts.'],
  ['Cash',cash>0?20:0,dollars(cash)+' net','Check unshipped orders and outstanding invoices.']
 ]
 const score=shifts?Math.round(factors.reduce((v,f)=>v+(f[1]??0),0)*100/(delivery===null?75:100)):null
 const steps=[
  [true,'Start a pipe mill campaign'],
  [shifts>=1,'Close one shift'],
  [shifts>=3&&sum(p=>stats(p).service)>0,'Close 3 shifts and complete preventive service'],
  [shifts>=5&&sum(p=>p.orders.filter(o=>o.ship).length)>=2,'Close 5 shifts and ship 2 orders'],
  [shifts>=10&&score>=60,'Close 10 shifts with a rating of 60 or higher'],
  [shifts>=15&&score>=70,'Close 15 shifts with a rating of 70 or higher'],
  [shifts>=25&&cash>0&&score>=75,'Close 25 shifts with positive net cash and a rating of 75 or higher'],
  [plants.every(p=>p.log.length>=15&&stats(p).cash>0)&&score>=85,'Close 15 shifts at each mill with positive cash at both and a rating of 85 or higher']
 ]
 return {shifts,oee,delivery,cash,factors,score,steps}
}
export function promote(profile,r,plant){
 if(!r.shifts)return
 while(profile.level<7&&r.steps[profile.level+1][0]){
  profile.level++
  profile.awards.push(careerAward(profile.level,r.score,r.shifts,new Date().toISOString().slice(0,10),plant))
 }
}
export function board(plants,id,profile){
 const r=review(plants),level=profile.level
 const peer=plants[1-id],active=plants[id]
 const worst=r.factors.filter(f=>f[1]!=null).sort((a,b)=>a[1]/[20,25,25,10,20][r.factors.indexOf(a)]-b[1]/[20,25,25,10,20][r.factors.indexOf(b)])[0]
 return '<div class="rank"><small>LEVEL '+(level+1)+' / 8 · MANAGEMENT REVIEW</small><h2>'+roles[level]+'</h2><strong>'+(r.score===null?'Awaiting first shift':r.score+' / 100')+'</strong><p>'+(level<7?'Next · '+r.steps[level+1][1]:'Highest role earned')+'</p></div>'+
 '<h3>Mill portfolio</h3><div class="mills">'+plants.map((p,i)=>{
  const a=stats(p)
  return '<section><h3>'+names[i]+'</h3><p>'+p.log.length+' shifts · '+p.kits+' kits · '+Math.round(p.stock)+' t coils</p><p>'+percent(a.oee)+' OEE · '+percent(a.delivery)+' on time</p><b>'+dollars(a.cash)+' net cash</b><p>'+Math.round(a.good)+' prime tons</p>'+(i===id?'<strong>Active mill</strong>':'<button data-action="switchMill">Manage '+names[i]+'</button>')+'</section>'
 }).join('')+'</div><p>Each mill has its own 30-day calendar. Only the selected mill advances. Finish the current shift before switching. Open linked labs from the active mill.</p>'+
 '<button data-action="sendKit" '+(active.kits<1||peer.kits>=4||active.day>30||peer.day>30?'disabled':'')+'>Send 1 kit to '+names[1-id]+'</button> <small>Immediate, no freight charge · maximum 4 per mill</small>'+
 (profile.moves.length?'<details><summary>Transfer log · '+profile.moves.length+'</summary>'+profile.moves.slice().reverse().map(m=>'<p>'+names[m.from]+' D'+m.day+' → '+names[1-m.from]+' D'+m.toDay+' · 1 kit</p>').join('')+'</details>':'')+
 '<h3>Combined rating · '+r.shifts+' shifts</h3>'+
 (r.shifts?r.factors.map(([title,value,caption],i)=>'<div class="line"><span>'+title+' · '+caption+'</span><b>'+(value===null?'Pending':Number(value.toFixed(1))+' / '+[20,25,25,10,20][i])+'</b></div>').join('')+
 '<p class="note">'+(r.score===100?'All rating targets met.':worst[3])+'</p>':'<p>Close a shift to receive your first review.</p>')+
 '<details><summary>How the rating works</summary><p>Safety starts at 20 and loses 2 per incorrect response. Effectiveness and delivery earn up to 25 each at 80% OEE and 95% on-time delivery. We combine earned hours and orders due across both mills. Delivery is excluded before the first due date and the remaining score scales to 100. Maintenance earns 10 within the prorated $100,000 per mill budget, otherwise 10 × budget ÷ spend. Positive combined net cash earns 20.</p></details>'+
 '<h3>Career milestones</h3>'+roles.map((role,i)=>'<p><b>'+(i<=level?'✓ ':i+1+'. ')+role+'</b> · '+r.steps[i][1]+'</p>').join('')+
 '<h3>Achievement certificates</h3>'+(profile.awards.length?'<label>Recipient name<input id="recipient" maxlength="48" placeholder="Your name" required></label>'+profile.awards.map(a=>'<div class="line"><span>'+roles[a.level]+' · '+a.date+' · '+awardIdentity(a).site+'</span><button data-action="award'+a.level+'">Download PNG</button></div>').join(''):'Close a shift to earn your first promotion.')+
 '<p>Resetting a mill restarts its operating results. Earned roles and certificates stay in this browser. Earlier certificates without a recorded plant display the two-mill portfolio. These awards recognize simulator progress only.</p>'
}
export function certificate(award,name){
 const c=document.createElement('canvas');c.width=1800;c.height=1200
 const g=c.getContext('2d'),{site,title,signer}=awardIdentity(award)
 g.fillStyle='#f8faf6';g.fillRect(0,0,1800,1200)
 for(const [inset,color,width] of [[35,'#0b3247',16],[63,'#ac762b',3]]){
  g.strokeStyle=color;g.lineWidth=width;g.strokeRect(inset,inset,1800-2*inset,1200-2*inset)
 }
 function label(text,y,size,color='#0b3247',font='Arial',weight='bold'){
  g.textAlign='center';g.fillStyle=color;g.font=weight+' '+size+'px '+font;g.fillText(text,900,y,1520)
 }
 label('ENGINEERING LAB   /   PIPE MILL SIMULATION',151,31,'#007768')
 label(site,211,41,'#0b3247','Georgia')
 label('Certificate of Achievement',337,83,'#0b3247','Georgia')
 label('Awarded to',425,33)
 label(name,537,90,'#007768','Georgia')
 label('for reaching level '+(award.level+1)+' in the Plant Manager Simulator',624,37)
 label(roles[award.level],724,66,'#996316')
 label(award.shifts+' shifts     •     Rating '+award.score+'/100     •     '+award.date,811,34)
 // A stylized simulated signature, accompanied by the printed name and authority.
 label(signer,916,60,'#123b51','"Segoe Script", "Brush Script MT", "Lucida Handwriting", "Caveat", "URW Chancery L", cursive','italic')
 g.beginPath();g.moveTo(620,931);g.lineTo(1180,931);g.strokeStyle='#ac762b';g.lineWidth=2;g.stroke()
 label(signer+' · '+title,974,32)
 label('Authorized by immediate reporting manager (simulated)',1017,23,'#49636c')
 label('Training simulation only · No professional qualification conferred',1090,24)
 const a=document.createElement('a');a.href=c.toDataURL();a.download='mill-level-'+(award.level+1)+'.png';a.click()
}
