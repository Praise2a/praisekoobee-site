// Optional brownfield ERW training lines sharing the authoritative plant order,
// steel, quality, finishing, dispatch and financial ledgers. Each line has
// independent modeled capacity, crew, wear, schedule and operating settings.
// No actual industrial control, capital valuation or safety authorization.
import {roleAuthority} from './executive.js'
import {utilityPlan,meters} from './utilities.js'
const EPS=1e-7
export const parallelCatalog=[{id:'B',name:'ERW Line B · secondary mill',capex:24000,crew:7,labor:5200,service:1850,repair:6200,startWear:[36,48,31]},{id:'C',name:'ERW Line C · flexible mill',capex:42000,crew:8,labor:5900,service:2100,repair:6900,startWear:[29,42,30]}]
const byId=id=>parallelCatalog.find(x=>x.id===id)
const newLine=d=>({id:d.id,installed:false,pending:false,active:false,pace:1,sku:-1,allocation:100,wear:d.startWear.slice(),last:0,service:false})
const init=()=>({version:1,lines:parallelCatalog.map(newLine)})
const state=g=>g.mill.parallel||init()
const clone=g=>{g.mill.parallel=structuredClone(state(g));return g.mill.parallel}
const valid=g=>!g.elapsed&&g.index<g.limit
const otherCapital=g=>(g.strategy?.projects||[]).filter(p=>p.status==='Approved'&&p.approved===g.index).reduce((n,p)=>n+(p.cost||0),0)
const authority=c=>c.executive?.enabled?roleAuthority[Math.min(7,Math.max(0,c.profile?.level||0))]:{cap:Infinity,action:Infinity}
export const pendingParallelCapital=g=>state(g).lines.filter(l=>l.pending&&!l.installed).reduce((n,l)=>n+byId(l.id).capex,0)
export function requestLine(c,plant,id,baseProjectCost=0){
 const g=c.mills[plant],line=state(g).lines.find(l=>l.id===id),d=byId(id)
 if(!valid(g)||!line||line.installed||line.pending||otherCapital(g)>0||pendingParallelCapital(g)+d.capex+baseProjectCost+otherCapital(g)>authority(c).cap)return false
 const q=clone(g);q.plant=plant;q.lines.find(l=>l.id===id).pending=true;return true
}
export function cancelLine(g,id){if(!valid(g)||!state(g).lines.some(l=>l.id===id&&l.pending))return false;clone(g).lines.find(l=>l.id===id).pending=false;return true}
export function setLine(g,id,p){
 if(!valid(g)||!state(g).lines.some(l=>l.id===id&&l.installed)||![0,1,2].includes(p.pace)||![-1,0,1,2].includes(p.sku)||!Number.isInteger(p.allocation)||p.allocation<0||p.allocation>220||typeof p.active!=='boolean')return false
 const line=clone(g).lines.find(l=>l.id===id);Object.assign(line,p);return true
}
export function bookLineService(c,plant,id){
 const g=c.mills[plant],line=state(g).lines.find(l=>l.id===id),d=byId(id),committed=state(g).lines.reduce((n,l)=>n+(l.service?byId(l.id).service:0),0)
 if(!valid(g)||!d||!line?.installed||line.service||committed+d.service>authority(c).action)return false
 clone(g).lines.find(l=>l.id===id).service=true;return true
}
export function cancelLineService(g,id){if(!valid(g)||!state(g).lines.some(l=>l.id===id&&l.service))return false;clone(g).lines.find(l=>l.id===id).service=false;return true}
export function parallelPlan(g){return g.mill.parallel?{index:g.index,plant:g.mill.parallel.plant??g.trace?.prefix??'N'}:null}
export function allocateLineStrip(t,strip,plan){
 if(!plan||!t.parallel)return {primary:strip,reserved:{}}
 const reserved={};let remaining=strip
 for(const l of t.parallel.lines)if(l.installed&&l.active){reserved[l.id]=Math.min(remaining,l.allocation);remaining-=reserved[l.id]}
 return {primary:remaining,reserved}
}
const rnd=(key)=>{let h=2166136261;for(const c of key)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return ((Math.imul(h,1664525)+1013904223)>>>0)/4294967296}
const sum=(a,k)=>a.reduce((n,l)=>n+(l[k]||0),0)
export function runParallel(t,row,plan,allocation,remaining,ctx){
 if(!plan.parallel||!t.parallel)return null
 const {pipe,queue,held,checks,event,incident}=ctx
 const primary={id:'A',name:'ERW Line A · original mill',hours:row.hours,run:row.run,setup:row.setup,pm:row.pm,repair:row.repair,safety:row.safety,eventHours:row.eventHours,idle:Math.max(0,row.hours-row.run-row.setup-row.pm-row.repair-row.safety-row.eventHours),good:row.good,gross:row.gross,earned:row.earned,pace:ctx.pace,ideal:row.run*ctx.pace,defect:row.defect,lots:row.lots.map(x=>({...x,line:'A',pace:ctx.pace,gross:x.hours*pipe[t.orders.find(o=>o.id===x.id).sku].rate*ctx.pace}))}
 row.lots=primary.lots.slice()
 let availableStrip=remaining
 const lines=[],installed=[]
 for(const l of t.parallel.lines){
  const d=byId(l.id)
  if(l.pending&&!l.installed&&event!==12){
   l.pending=false;l.installed=true;l.active=false;l.commissioned=plan.parallel.index
   row.investment+=d.capex;installed.push({id:l.id,cost:d.capex,index:plan.parallel.index});row.events.push(d.name+' · commissioned standby line')
   continue
  }
  if(!l.installed)continue
  const f={id:l.id,name:d.name,active:l.active,staffed:l.active,crew:l.active?d.crew:0,hours:l.active?row.hours:0,run:0,setup:0,pm:0,repair:0,safety:0,eventHours:0,idle:0,good:0,gross:0,earned:0,ideal:0,wearOpen:l.wear.slice(),wearClose:l.wear.slice(),pace:[.88,.96,1][l.pace],defect:0,maintenance:0,fees:0,labor:l.active?d.labor:0,checks:0,energy:0,waterCost:0,kWh:0,water:0,airVolume:0,lotCount:0,failures:0,reserved:allocation.reserved[l.id]||0,reason:l.active?'Ready':'Standby',lots:[]}
  // Standby service is performed in the same shift, without a production crew.
  if(l.service&&!plan.hse?.siteHold&&!(plan.workforce?.maintenanceHold)&&plan.workforce?.maintenance!==0){f.serviceHours=1.5;f.pm=l.active?f.serviceHours:0;f.maintenance+=d.service;l.wear=l.wear.map(()=>8);l.service=false;row.events.push(d.name+' · modeled planned maintenance')}
  if(l.active){
   const u=utilityPlan({...plan,pace:l.pace},event),pace=u.pace;f.pace=pace
   f.safety=Math.min(row.hours,row.safety||0);f.eventHours=Math.min(row.eventHours||0,Math.max(0,row.hours-f.pm-f.safety))
   const limit=Math.min(f.reserved,availableStrip)
   let strip=limit,available=Math.max(0,row.hours-f.pm-f.safety-f.eventHours)
   const critical=l.wear.indexOf(Math.max(...l.wear)),risk=Math.max(0,Math.min(1,(l.wear[critical]-64)/36*(pace>.96?1.25:.82)))
   if(!held&&rnd(plan.parallel.plant+':'+plan.parallel.index+':'+l.id)<risk){f.failures=1;f.repair=Math.min(available,2.75);available-=f.repair;f.maintenance+=d.repair;l.wear[critical]=9;row.events.push(d.name+' · independent modeled breakdown')}
   const defect=Math.min(.18,Math.max(.005,.016+(plan.disruption?.rejectAdd||0)+(incident===11?.022:0)+Math.max(0,l.wear[1]-35)*.00065+(pace===1?.019:0)-(checks?.01:0)+(row.metallurgy?.rejectAdd||0)))
   f.defect=defect
   if(held)f.reason='Shared plant restriction'
   else for(const o of queue(t).filter(o=>l.sku<0||o.sku===l.sku)){
    const p=pipe[o.sku],setup=Math.abs(l.last-o.sku)*1.0
    if(strip<EPS||available<=setup+EPS)break
    l.last=o.sku
    const h=Math.min(strip/(p.rate*pace),available-setup,o.left/(p.rate*pace*(1-defect))),gross=h*p.rate*pace,good=Math.min(o.left,gross*(1-defect))
    if(gross<=EPS)continue
    o.left-=good;if(o.left<EPS)o.left=0
    strip-=gross;available-=h+setup
    f.setup+=setup;f.run+=h;f.gross+=gross;f.good+=good;f.earned+=good/p.rate;f.ideal+=h*pace
    const lot={id:o.id,line:l.id,good,gross,hours:h,setup,pace};f.lots.push(lot);row.lots.push(lot)
   }
   f.reason=held?'Shared plant restriction':f.gross>EPS?'Rolling':limit<EPS?'No allocated strip':'No eligible released order'
   f.safetyManagementHours=plan.hse?.lineHold?Math.max(0,available):0;f.idle=Math.max(0,available-f.safetyManagementHours)
   f.checks=checks?420:0
   Object.assign(f,meters(u,row.hours,f.run))
   const wearRate=pace>.96?1.35:pace>.9?1:.75;l.wear=l.wear.map((v,i)=>Math.min(100,v+[7,10,8][i]*wearRate*f.run/12))
   availableStrip-=f.gross
  }
  f.wearClose=l.wear.slice();f.lotCount=f.lots.length
  row.good+=f.good;row.gross+=f.gross;row.maintenance+=f.maintenance
  lines.push(f)
 }
 const combined=[primary,...lines],metrics=Object.fromEntries(['hours','run','setup','pm','repair','safety','eventHours','idle','good','gross','earned','ideal'].map(k=>[k,sum(combined,k)]))
 return {version:1,primary,lines,installed,combined:metrics,crew:sum(lines,'crew'),labor:sum(lines,'labor'),checks:sum(lines,'checks'),energy:sum(lines,'energy'),waterCost:sum(lines,'waterCost'),kWh:sum(lines,'kWh'),water:sum(lines,'water'),airVolume:sum(lines,'airVolume'),lineFailures:sum(lines,'failures'),safetyManagementHours:sum(lines,'safetyManagementHours'),remaining:availableStrip}
}
const num=v=>Number.isFinite(v)?v.toFixed(1):'—'
const money=v=>'$'+Math.round(v||0).toLocaleString('en-US')
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const opts=(vals,v)=>vals.map(([key,label])=>'<option value="'+key+'" '+(key===v?'selected':'')+'>'+esc(label)+'</option>').join('')
export function parallelPanel(c,plant,r,locked,feedback=''){
 const g=c.mills[plant],s=state(g),last=g.history.at(-1)?.parallel,forecast=r?.parallel
 const lines=parallelCatalog.map(d=>{
  const l=s.lines.find(x=>x.id===d.id),f=forecast?.lines.find(x=>x.id===d.id)
  return '<article class="lineCard"><h4>'+esc(d.name)+'</h4><p>'+(!l.installed?(l.pending?'Recommissioning scheduled · '+money(d.capex):'Standby equipment · '+money(d.capex)+' recommissioning'):(l.active?'Staffed · '+d.crew+' modeled crew':'Standby · no production crew'))+'</p>'+
  (l.installed?'<p>Asset wear: '+l.wear.map(num).join(' / ')+'%'+(l.service?' · PM booked':'')+'</p><fieldset '+(locked?'disabled':'')+'><label><input type="checkbox" id="parallelActive'+d.id+'" '+(l.active?'checked':'')+'> Staff this line · '+money(d.labor)+'/shift</label><label>Pace <select id="parallelPace'+d.id+'">'+opts([[0,'88%'],[1,'96%'],[2,'100%']],l.pace)+'</select></label><label>Product assignment <select id="parallelSku'+d.id+'">'+opts([[-1,'Any released order'],[0,'4″ Standard'],[1,'6″ Structural'],[2,'8″ Heavy wall']],l.sku)+'</select></label><label>Reserve shared strip (t) <input id="parallelAllocation'+d.id+'" type="number" min="0" max="220" step="1" value="'+l.allocation+'"></label><button data-line-save="'+d.id+'">Apply line plan</button> '+(l.service?'<button data-line-cancel-service="'+d.id+'">Cancel planned service</button>':'<button data-line-service="'+d.id+'">Book planned service · '+money(d.service)+'</button>')+'</fieldset>': '<button '+(locked?'disabled':'')+' '+(l.pending?'data-line-cancel':'data-line-request')+'="'+d.id+'">'+(l.pending?'Cancel commissioning':'Authorize recommissioning')+'</button>')+
  (f?'<p class="note">'+esc(f.reason)+' · '+num(f.gross)+' gross t · '+num(f.good)+' prime t · '+num(f.run)+' h rolling · '+money(f.labor+f.maintenance+f.energy+f.waterCost+f.checks)+' projected conversion cost</p>':'')+'</article>'
 }).join('')
 const grid=(p,caption)=>p?'<h4>'+caption+'</h4><div class="scroll"><table><tr><th>Line</th><th>Staffed h</th><th>Rolling h</th><th>Gross t</th><th>Prime t</th><th>OEE</th><th>Repairs h</th></tr>'+[p.primary,...p.lines,p.combined].map(x=>'<tr><td>'+esc(x.id||'Combined')+'</td><td>'+num(x.hours)+'</td><td>'+num(x.run)+'</td><td>'+num(x.gross)+'</td><td>'+num(x.good)+'</td><td>'+(x.hours?num(100*x.earned/x.hours)+'%':'—')+'</td><td>'+num(x.repair)+'</td></tr>').join('')+'</table></div>':''
 return '<details id="fyParallel" class="fyEnterprise"><summary>Multi-line manufacturing · ERW A / B / C</summary><div class="fyEnterpriseHero"><div><small>SHARED SHIFT / SIMULTANEOUS PRODUCTION</small><h3>Manufacturing line portfolio</h3><p>Line A remains your original installed mill. Recommission existing standby equipment on Line B or C. Book independent line plans and assign released orders against a single shared coil and dispatch ledger.</p></div></div><p class="note">Additional line crews are separate modeled staffed teams. Shared safety, material, utility and inspection restrictions still apply. Reserve strip before Line A begins; unneeded reserved strip remains in inventory. All lines advance on the same 12-hour clock. The current 3D interior and core SCADA represent Line A.</p>'+(feedback?'<p role="status" class="note">'+esc(feedback)+'</p>':'')+'<div class="parallelGrid">'+lines+'</div>'+grid(forecast,'Current shift projection')+grid(last,'Last closed shift')+'<button id="parallelCSV">Export closed line records CSV</button></details>'
}
export function parallelCSV(g){
 const rows=[['Date','Shift','Line','Staffed hours','Run hours','Gross tonnes','Prime tonnes','Setup hours','Repair hours','PM productive hours','Actual booked service hours','Failures','Labor USD','Maintenance USD','Energy USD','Water USD','QA USD']]
 for(const r of g.history||[])if(r.parallel)for(const l of [r.parallel.primary,...r.parallel.lines])rows.push([r.date,r.shift,l.id,l.hours,l.run,l.gross,l.good,l.setup,l.repair,l.pm,l.serviceHours??l.pm,l.failures??'',l.labor??'',l.maintenance??'',l.energy??'',l.waterCost??'',l.checks??''])
 return rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
}
