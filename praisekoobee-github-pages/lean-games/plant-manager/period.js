export function closeDay(s,plan,defaults,booking){
 const p=s.period
 const continued=p&&s.day<=p.end
 const nextPlan={...defaults(),...booking(s),power:plan.power??0,air:plan.air??0,cooling:plan.cooling??0,pace:plan.pace,quality:plan.quality}
 if(continued){
  for(const k of ['extra','delivery','slots','second'])nextPlan[k]=plan[k]??nextPlan[k]
 }else if(p){
  s.periodHistory??=[]
  s.periodHistory.push(p)
  delete s.period
 }
 return nextPlan
}
export function summary(rows){
 const sum=k=>rows.reduce((v,r)=>v+(r[k]||0),0)
 const earned=sum('earned'),hours=sum('hours')
 return {oee:earned/hours,teep:earned/(24*rows.length),good:sum('good'),sent:sum('shipped'),cash:sum('net'),repair:sum('repair'),safety:sum('safety'),scrap:sum('scrap')}
}
export function reviewPeriod(s){
 const fmt=x=>x.toLocaleString('en-US',{maximumFractionDigits:1})
 const money=x=>x.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})
 const cell=(label,value)=>'<div><small>'+label+'</small><strong>'+value+'</strong></div>'
 const report=(p,active)=>{
  const rows=s.log.filter(r=>r.day>=p.start&&r.day<=p.end)
  if(!rows.length)return ''
  const a=summary(rows)
  const title='Days '+p.start+'–'+p.end+' · '+rows.length+' shifts closed'
  const body='<div class="finboxes">'+cell('Prime tons',fmt(a.good))+cell('Shipped tons',fmt(a.sent))+cell('Scrap tons',fmt(a.scrap))+cell('Net cash flow',money(a.cash))+cell('OEE / OOE',fmt(100*a.oee)+'%')+cell('TEEP',fmt(100*a.teep)+'%')+cell('Repair time',fmt(a.repair)+' h')+cell('Safety holds',fmt(a.safety)+' h')+'</div><small>OEE and OOE use the same staffed hours here. TEEP uses 24 hours per closed day. Each ratio uses total earned hours.</small>'
  return active?'<h3>'+title+'</h3>'+body:'<details open><summary>'+title+'</summary>'+body+'</details>'
 }
 const history=s.periodHistory||[]
 if(!s.period&&!history.length)return ''
 return '<h2>Run reports</h2>'+(s.period?report(s.period,true):'')+[...history].reverse().map((p,i)=>i?report(p,false).replace('details open','details'):report(p,false)).join('')
}
