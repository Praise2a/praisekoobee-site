import {machines,next} from './engine.js'
export const labs=['msa','spc','doe','oee','reliability','rca','supply-chain','monte-carlo','inference']
const names=['Measurement systems','Process control','Designed experiments','Equipment effectiveness','Reliability','Root cause analysis','Supply chain','Monte Carlo','Statistical inference']
const actions=['Apply inspection decision','Add process checks · $850','Approve weld trial · $18,000','Open the production schedule','Schedule highest-wear asset','Open corrective action','Add express coils · $3,200','Use low-wear speed','Review quality controls']
const n=x=>Number(x.toFixed(2))
const sum=(rows,k)=>rows.reduce((a,r)=>a+r[k],0)
export const prefix=s=>'mill.study.'+s.linkId+'.'+s.day+'.'
export function insight(i,s,plan){
 const rows=s.log,h=sum(rows,'hours'),earned=sum(rows,'earned'),last=rows.at(-1)
 if(i===0)return 'Run crossed Gage R&R. Above 30% study variation holds shipments. Below 10% releases the simulated hold. Intermediate results retain the current status.'
 if(i===1)return 'Complete 30 inspection subgroups. Signal counts support extra checks for the next shift.'
 if(i===2)return 'Complete a welder-factor mission with fresh confirmation inside prediction limits, target met and release with monitoring. Approval funds the weld trial.'
 if(i===3)return h?'Earned '+n(earned)+' h · OEE and OOE '+n(100*earned/h)+'% · TEEP '+n(100*earned/(24*rows.length))+'%. All staffed time is planned.':'Close a shift to calculate OEE, OOE and TEEP.'
 if(i===4){const k=s.wear.indexOf(Math.max(...s.wear));return machines[k]+' leads at '+n(s.wear[k])+'% wear. '+sum(rows,'failures')+' failures across '+n(sum(rows,'run'))+' run hours.'}
 if(i===5)return 'Welder review · '+n(sum(rows,'scrap'))+' t total scrap. Investigate weld records before attributing a cause.'
 if(i===6){const r=next(s,plan,true).log.at(-1);return 'Opening '+n(s.stock)+' t · inbound '+n(r.received+r.expedited)+' t · expected balance '+n(r.stock)+' t · '+(r.blocked||'no material stop forecast')+'.'}
 if(i===7){
  const r=next(s,plan,true).log.at(-1)
  const failed=next(s,plan,true,true).log.at(-1)
  let seed=s.day*1357,hits=0
  for(let j=0;j<1000;j++){seed=seed*16807%2147483647;if(seed/2147483647<r.risk)hits++}
  return '1,000 seeded trials of today’s breakdown risk · '+hits+' failures · mean '+n(r.good+(failed.good-r.good)*hits/1000)+' prime t · mean cash $'+n(r.net+(failed.net-r.net)*hits/1000)+'. Other inputs fixed.'
 }
 const a=rows.filter(r=>r.run>0&&r.quality),b=rows.filter(r=>r.run>0&&!r.quality)
 return 'Reject rate by ton with checks '+(a.length?n(100*sum(a,'scrap')/sum(a,'gross'))+'%':'—')+' ('+a.length+' shifts), without '+(b.length?n(100*sum(b,'scrap')/sum(b,'gross'))+'%':'—')+' ('+b.length+' shifts). Observational comparison only.'
}
export function describe(i,v){
 if(i===0)return 'Gage R&R '+n(v)+'% · '+(v>30?'hold dispatch':v<10?'release dispatch':'review required')
 if(i===1)return v+' of 30 subgroups with signals'
 if(i===2)return v?'Weld confirmation passed':'Release criteria unmet'
 return 'Recommendation received'
}
export function readStudy(s,i){
 try{
  const data=JSON.parse(localStorage.getItem(prefix(s)+i))
  if(data&&Number.isFinite(data.value)&&data.value>=0&&data.value<=(i===0?101:i===1?30:1))return data
 }catch{}
}
export function canApply(i,v){
 return i===0?v<10||v>30:i===1?v>0:i===2?v===1:true
}
export function applyStudy(s,plan,i,data){
 if(!data||!canApply(i,data.value))return
 if(i===0)s.inspectionHold=data.value>30
 if(i===1)plan.quality=true
 if(i===2&&!s.installed.includes(1))plan.project=1
 if(i===4)plan.service=s.wear.indexOf(Math.max(...s.wear))
 if(i===5){
  s.tasks??=[]
  if(!s.tasks.some(t=>t.id===2&&!t.done))s.tasks.push({id:2,due:s.day+1})
 }
 if(i===6)plan.rush=true
 if(i===7)plan.pace=0
 s.reviews??=[]
 s.reviews.push({day:s.day,lab:labs[i],value:data.value,decision:actions[i],stamp:data.stamp})
}
export function dashboard(s,plan){
 const offline=location.protocol==='file:'
 const history=(s.reviews||[]).slice().reverse().map(r=>'<p>Day '+r.day+' · '+names[labs.indexOf(r.lab)]+' · '+describe(labs.indexOf(r.lab),r.value)+' · '+r.decision+'</p>').join('')
 return '<h2>Engineering Labs · Day '+s.day+'</h2><p>'+(offline?'Standalone mode. Use the local web package for linked lab results.':'Open a lab in this browser and send its findings from the mill panel. Return here to review before running the shift. New results expire at shift close.')+'</p>'+
 (s.inspectionHold?'<p class="alert">Inspection hold · shipments blocked until you apply a qualifying Gage R&R study.</p>':'')+
 '<div class="labgrid">'+labs.map((id,i)=>{
  const data=readStudy(s,i),applied=data&&s.reviews?.some(r=>r.stamp===data.stamp&&r.lab===id)
  const href=(offline?'https://praisekoobee.com/lean-games/':'../')+id+'-lab/'+(offline?'':'?mill='+s.linkId+'&day='+s.day)
  const enabled=(data&&canApply(i,data.value)&&!applied)||(!data&&i>=3)
  return '<section><h3>'+names[i]+'</h3><p>'+insight(i,s,plan)+'</p>'+
  (data?'<p class="note">'+describe(i,data.value)+(applied?' · Reviewed':'')+'</p>':'')+
  '<a target="_blank" rel="noopener" href="'+href+'">Open lab →</a> '+
  (enabled&&!(i===2&&s.installed.includes(1))?'<button data-action="study'+i+'">'+actions[i]+'</button>':'')+'</section>'
 }).join('')+'</div><h3>Decision register</h3>'+(history||'No decisions recorded.')
}
