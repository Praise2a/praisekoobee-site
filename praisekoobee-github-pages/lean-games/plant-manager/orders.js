import {pipe} from './engine.js'
import {outlook} from './planning.js'

const customers=['Delta Water','Pioneer Structures','Summit Energy','Valley Utilities','Meridian Steel','Harbor Works']
const money=x=>x.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})
const fmt=x=>x.toLocaleString('en-US',{maximumFractionDigits:1})
const table=(heads,rows)=>'<div class="scroll"><table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const total=(run,key)=>run.days.reduce((v,d)=>v+d[key],0)

export function requests(s,site){
 return customers.map((customer,k)=>{
  const release=5*k+1,id=701+k+site*100,sku=(k+site)%3
  const qty=pipe[sku].rate*[4,6,5,7,4,6][k],price=pipe[sku].price+[145,170,125,180,160,140][k]
  const existing=s.orders.find(o=>o.id===id)
  const status=existing?(existing.ship?'Shipped D'+existing.ship:existing.left?'Accepted':'Awaiting dispatch'):s.declined?.[id]?'Declined':s.day>release+2?'Expired':'Open'
  return {id,release,due:release+3,expires:release+2,sku,customer,qty,price,status}
 }).filter(o=>o.release<=s.day)
}
export const current=(s,site)=>requests(s,site).find(o=>o.status==='Open')
export function decide(s,site,choice){
 const offer=current(s,site)
 if(!offer||!['first','last','decline'].includes(choice))return
 const {id,qty,sku,price,customer,due}=offer
 if(choice==='decline'){
  s.declined??={}
  s.declined[id]=s.day
 }else{
  const order={id,qty,sku,price,customer,due,release:s.day,left:qty,ship:0,priority:choice}
  if(choice==='first')s.orders.unshift(order)
  else s.orders.push(order)
 }
 s.contracts??=[]
 s.contracts.push({id,customer,day:s.day,choice,qty,price,due})
}
export function compareOrders(s,site,plan){
 const offer=current(s,site)
 if(!offer)return null
 const base=outlook(s,plan),end=base.days.at(-1).day
 const variants=['first','last'].map(choice=>{
  const copy=structuredClone(s)
  decide(copy,site,choice)
  const run=outlook(copy,plan),ship=run.orders.find(o=>o.id===offer.id).ship
  const delayed=base.orders.filter(o=>o.ship>=s.day&&(run.orders.find(a=>a.id===o.id).ship||end+1)>o.ship)
  return {choice,ship,delayed,run}
 })
 return {base,variants,end}
}
export function inbox(s,site,plan){
 const o=current(s,site),all=requests(s,site)
 let html='<h2>Customer orders · '+s.orders.filter(r=>r.ship).length+' of '+s.orders.length+' shipped</h2>'
 if(o){
  const {base,variants,end}=compareOrders(s,site,plan)
  const date=d=>d?'D'+d:'After D'+end
  const values=(title,a,b)=>[title,...variants.map(v=>a(v)),b]
  const diff=key=>v=>money(total(v.run,key)-total(base,key))
  html+='<div class="offer"><small>RUSH REQUEST #'+o.id+' · Respond by day '+o.expires+'</small><h2>'+o.customer+'</h2><p>'+pipe[o.sku].name+' · '+o.qty+' t · Due day '+o.due+'</p><strong>'+money(o.qty*o.price)+' on dispatch</strong><p>'+money(o.price)+'/t · '+money(o.price-pipe[o.sku].price)+'/t above standard · '+fmt(o.qty/pipe[o.sku].rate)+' ideal run hours</p></div>'+
  '<h3>What changes through day '+end+'?</h3>'+table(['Forecast','Run first','Queue last','No rush order'],[
   values('Rush shipment',v=>date(v.ship)+(v.ship&&v.ship<=o.due?' · On time':' · Late'),'—'),
   values('Existing shipments delayed',v=>v.delayed.map(r=>'#'+r.id).join(', ')||'None','None'),
   values('Total setup hours',v=>fmt(total(v.run,'setup')),fmt(total(base,'setup'))),
   values('Total late charges',v=>money(total(v.run,'late')),money(total(base,'late'))),
   values('Change in sales',diff('sales'),'$0'),
   values('Change in EBITDA',diff('ebitda'),'$0'),
   values('Change in cash flow',diff('net'),'$0')
  ])+
  '<p>Both options use your current scheduling forecast. Delays compare shipments expected within this window. Changes beyond day '+end+' are excluded. Cash arrives one shift after dispatch.</p>'+
  '<div class="row"><button class="primary" data-action="offerfirst">Accept · run first</button><button data-action="offerlast">Accept · queue last</button><button data-action="offerdecline">Decline</button></div>'+
  '<p>Acceptance commits the mill to the due date and counts toward delivery targets. Reorder accepted work under Scheduling. Declining or letting the offer expire costs nothing.</p>'
 }else html+='<p class="note">'+(s.day<=25?'Next request arrives on day '+(5*Math.ceil(s.day/5)+1)+'.':'No further requests this campaign.')+'</p>'
 return html+'<h3>Rush request history</h3>'+table(['Order','Customer','Tons','Due','Value','Status'],all.map(r=>[r.id,r.customer,r.qty,r.due,money(r.qty*r.price),r.status]))+
 '<h3>Committed orders</h3>'+table(['Order','Pipe','Due','Open t','Invoice value','Dispatch'],s.orders.slice().sort((a,b)=>a.due-b.due).map(r=>[r.id,pipe[r.sku].name,r.due,fmt(r.left),money(r.qty*(r.price??pipe[r.sku].price)),r.ship?'D'+r.ship:r.release>s.day?'Release D'+r.release:r.left?'Pending':'Ready']))+
 '<p>Every unshipped order costs $3,000 at each shift close starting on its due day. Carrier slots go to complete orders in earliest due date order.</p>'
}
