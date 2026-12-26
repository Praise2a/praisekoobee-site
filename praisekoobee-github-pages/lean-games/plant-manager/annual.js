import {drawEvent,initial,next,jobs} from './engine.js'

const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const money=v=>v.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})
const num=v=>v.toLocaleString('en-US',{maximumFractionDigits:1})
const pct=v=>num(v*100)+'%'
const sum=(rows,k)=>rows.reduce((a,r)=>a+r[k],0)
function aggregate(rows){
 const earned=sum(rows,'earned'),h=sum(rows,'hours')
 return {days:rows.length,good:sum(rows,'good'),shipped:sum(rows,'shipped'),scrap:sum(rows,'scrap'),oee:earned/h,teep:earned/(24*rows.length),sales:sum(rows,'sales'),ebitda:sum(rows,'ebitda'),net:sum(rows,'net'),late:sum(rows,'late'),failures:sum(rows,'failures'),repair:sum(rows,'repair'),maintenance:sum(rows,'maintenance'),stock:rows.at(-1).stock,waiting:rows.at(-1).waiting}
}
// Roll the demand calendar only. Open orders keep their remaining time to due date.
export function renew(s,cycle){
 s.day=1
 s.tasks=(s.tasks||[]).filter(a=>!a.done).map(a=>({...a,due:a.due-30}))
 s.orders=s.orders.filter(o=>!o.ship).map(o=>({...o,release:o.release-30,due:o.due-30}))
 s.orders.push(...initial().orders.map(o=>({...o,id:100000+1000*cycle+o.id})))
 s.calendar={}
}
export function simulate(source,plan,options={}){
 const {year=new Date().getFullYear(),month=0,seed=27,threshold=70}=options
 let state=structuredClone(source),random=seed,cycle=0
 const draw=()=>{random=random*16807%2147483647;return random/2147483647}
 state.log=[];state.reviews=[]
 const monthly=[],days=[]
 for(let m=0;m<12;m++){
  const length=new Date(Date.UTC(year,month+m+1,0)).getUTCDate()
  const period=months[(month+m)%12]+' '+(year+Math.floor((month+m)/12))
  const rows=[]
  for(let d=1;d<=length;d++){
   if(state.day>30)renew(state,++cycle)
   const first=!days.length
   const booked=state.calendar?.[state.day]
   const wear=Math.max(...state.wear)
   const service=first?plan.service:booked?.service??(wear>=threshold?state.wear.indexOf(wear):-1)
   const p={...plan,service,tech:booked?.tech??plan.tech,project:first?plan.project:-1,drill:first?plan.drill:-1,buy:first?plan.buy:state.kits<2,rush:first&&plan.rush}
   let after=next(state,p,true)
   if(draw()<after.log[0].risk)after=next(state,p,true,true)
   const r=after.log.pop()
   const u=draw()
   if(m!==11||d!==length-1){if(after.day>30)renew(after,++cycle)
   drawEvent(after,u)}
   rows.push(r);days.push(r);state=after
  }
  monthly.push({period,...aggregate(rows)})
 }
 return {monthly,total:aggregate(days),open:state.orders.filter(o=>!o.ship&&o.release<state.day).length,receivable:state.receivable,yard:days.at(-1).yard}
}
export function compare(s,p){
 const a=s.annual||{}
 const base=simulate(s,p,{...a,threshold:70})
 const proposal={...p,...Object.fromEntries(['extra','pace','delivery','slots','project'].filter(k=>a[k]!=null).map(k=>[k,a[k]]))}
 return [base,simulate(s,proposal,a)]
}
const headings=['Month','Days','Prime t','Shipped t','Scrap t','OEE %','TEEP %','Sales USD','EBITDA USD','Net cash USD','Late fees USD','Failures','Repair h','Maintenance USD','Closing coils t','Ready orders']
export function exportYear(s,p,site){
 const data=[['Plan',...headings]]
 compare(s,p).forEach((result,i)=>{
  for(const row of [...result.monthly,{period:'Year',...result.total}]){
   data.push([i?'Proposal':'Baseline',...Object.entries(row).map(([k,v])=>typeof v==='number'?Number((v*(['oee','teep'].includes(k)?100:1)).toFixed(2)):v)])
  }
 })
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([data.map(row=>row.join(',')).join('\r\n')],{type:'text/csv'}))
 a.download=site.replace(' ','-')+'-year.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
export function annual(s,p,name){
 const a=s.annual||{},year=new Date().getFullYear()
 const [base,proposal]=compare(s,p),x=base.total,y=proposal.total
 const select=(key,label,values,value)=>'<label>'+label+'<select data-year="'+key+'">'+values.map(([v,t])=>'<option value="'+v+'" '+((a[key]??value)===v?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'
 const options=values=>values.map(v=>[v,v])
 const line=(k,format,title)=>'<tr><td>'+title+'</td><td>'+format(x[k])+'</td><td>'+format(y[k])+'</td><td>'+(k==='oee'||k==='teep'?num((y[k]-x[k])*100)+' pp':format(y[k]-x[k]))+'</td></tr>'
 const max=Math.max(1,...[...base.monthly,...proposal.monthly].map(r=>r.good))
 return '<h2>Financial year · '+name+'</h2><p>Forecast from the next shift. Compare your shift plan with a proposal using the same daily random draws. Changing these inputs leaves scheduled work and career results intact.</p>'+
 (s.inspectionHold?'<div class="alert">Inspection hold in effect. Both forecasts block dispatch for the full year.</div>':'')+
 '<div class="fininputs">'+select('year','Start year',options([year-1,year,year+1,year+2]),year)+select('month','First month',months.map((t,i)=>[i,t]),0)+select('seed','Disruption seed',options([27,84,156,209]),27)+'</div>'+
 '<h3>Proposed operating plan</h3><div class="fininputs">'+
 select('pace','Speed',[[0,'88%'],[1,'96%'],[2,'100%']],p.pace)+select('extra','Hours per day',[[0,12],[2,14],[4,16]],p.extra)+select('delivery','Daily coils (t)',options([0,120,240,360]),p.delivery??240)+select('slots','Carrier slots',options([0,1,2,3]),p.slots??1)+select('threshold','Service at wear', [50,60,70,80,90].map(v=>[v,v+'%']),70)+select('project','First-day project',[[-1,'None'],...jobs.map((j,i)=>[i,j[0]+(s.installed.includes(i)?' · installed':'')])],p.project)+'</div>'+
 '<div class="row"><button data-action="resetYear">Match current plan</button><button class="primary" data-action="exportYear">Export both plans ↓</button></div>'+
 '<h3>'+proposal.monthly[0].period+' – '+proposal.monthly[11].period+' · '+y.days+' days</h3>'+
 '<div class="scroll"><table><thead><tr><th>Annual result</th><th>Baseline</th><th>Proposal</th><th>Change</th></tr></thead><tbody>'+
 [['good',num,'Prime t'],['shipped',num,'Shipped t'],['scrap',num,'Scrap t'],['oee',pct,'OEE / OOE'],['teep',pct,'TEEP'],['failures',num,'Failures'],['repair',num,'Repair hours'],['maintenance',money,'Maintenance'],['late',money,'Late charges'],['sales',money,'Sales'],['ebitda',money,'EBITDA'],['net',money,'Net cash flow']].map(args=>line(...args)).join('')+
 '</tbody></table></div><h3>Monthly prime tons</h3><p>Blue · baseline &nbsp; Teal · proposal</p><div class="annualbars"><div><b>Month</b><span class="scale"><span>0</span><span>'+num(max/2)+'</span><span>'+num(max)+' t</span></span><b>Proposed</b></div>'+
 proposal.monthly.map((r,i)=>'<div><span>'+r.period+'</span><span class="track"><i style="width:'+100*base.monthly[i].good/max+'%"></i><i style="width:'+100*r.good/max+'%"></i></span><strong>'+num(r.good)+'</strong></div>').join('')+'</div>'+
 '<p>Proposal closes with '+proposal.open+' released orders open, '+num(proposal.yard)+' t in the yard, '+num(y.stock)+' t of coils and '+money(proposal.receivable)+' awaiting collection.</p>'+
 '<details><summary>Forecast assumptions</summary><p>One staffed shift every calendar day. The existing 30-day order and drill pattern repeats. Unfinished orders, wear, stock, installed projects and receivables carry forward. Both plans use your checks and relief crew. Project approval and express deliveries apply once. A project already installed costs nothing extra.</p><p>Today’s maintenance is honored. Later bookings take priority, otherwise the highest-wear machine is serviced at the threshold (baseline 70%). After day one the mill buys a kit whenever stock falls below two. Drills and breakdowns consume time with simulated clearance. Forecasts assume no training errors.</p><p>OEE and OOE use all staffed hours. TEEP uses calendar hours. EBITDA excludes capital purchases. Cash includes them and follows collection dates. Each seed is one possible year. Repeating under other seeds helps test sensitivity.</p></details>'
}
