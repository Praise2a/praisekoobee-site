// Tonnes, calendar days and CAD. Keyed draws keep policy comparisons paired.
const grades=[
 {id:'H36',name:'Structural tube',customer:'Prairie Structures',rate:30,sd:8,price:940,stock:290,late:64},
 {id:'P52',name:'Line pipe',customer:'Foothills Pipeline',rate:18,sd:6,price:1180,stock:185,late:95},
 {id:'G90',name:'Galvanized tube',customer:'Valley Fabrication',rate:10,sd:4,price:1360,stock:110,late:72}
]
const lanes=[
 {name:'Ontario rail',days:8,delay:.22,extra:4,lot:20,min:60,max:240,fee:1350,premium:0},
 {name:'Alberta truck',days:2,delay:.09,extra:2,lot:10,min:10,max:80,fee:550,premium:52}
]
const cases=[
 ['Steady demand','Keep orders moving without tying up excess cash. Compare rail and truck costs.',.95,760000],
 ['Rail interruption','Rail deliveries due on days 22–32 are held until day 33. Prepare backup supply.',.93,880000],
 ['Pipeline contract','P52 bookings rise by 18 t/day on days 31–55. Decide whether to build ahead or pay for overtime.',.94,920000],
 ['Mill outage','Capacity falls to 24 t/day on days 41–47. Protect customer orders and control overflow.',.92,850000],
 ['Working capital','Treasury limits average coil stock to $480,000. Cut batches without losing customers.',.94,480000],
 ['Winter stress','Rail is held on days 22–32, the pipeline contract starts on day 31 and capacity drops on days 41–47.',.9,950000]
]
const N=90,seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)),sum=v=>v.reduce((a,b)=>a+b,0),avg=v=>sum(v)/v.length,sd=v=>Math.sqrt(sum(v.map(x=>(x-avg(v))**2))/(v.length-1)),roundLot=(x,l)=>Math.ceil(x/l)*l
function draw(seed,d,i,c=0){
 let a=(seed*314159+d*1009+i*19997+c*104729)|0
 a=Math.imul(a^a>>>16,0x7feb352d);a=Math.imul(a^a>>>15,0x846ca68b)
 return ((a^a>>>16)>>>0)/4294967296
}
function demand(seed,d,i,scenario){
 let g=grades[i],u=Math.max(1e-10,draw(seed,d,i)),v=draw(seed,d,i,1)
 let normal=Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)
 let factor=(d%7+7)%7<2?.78:1.088
 return Math.max(1,Math.round(g.rate*factor+normal*g.sd))+(i===1&&[2,5].includes(scenario)&&d>=31&&d<=55?18:0)
}
function initialPolicy(){
 return {mode:0,priority:0,ot:0,items:grades.map((g,i)=>({rop:[285,174,98][i],qty:[160,120,80][i],lane:0}))}
}
function init(seed,scenario){
 return {seed,scenario,day:0,stock:grades.map(g=>g.stock),orders:[],po:[],log:[],actions:[],stockSum:0,spent:0,cost:{freight:0,premium:0,carry:0,overflow:0,late:0,overtime:0,subcontract:0,expedite:0},tons:0,filled:0,otif:0,count:0}
}
function balance(s,i){
 let inbound=sum(s.po.filter(o=>o.i===i&&!o.received).map(o=>o.qty)),back=sum(s.orders.filter(o=>o.i===i).map(o=>o.left))
 return {inbound,back,pos:s.stock[i]+inbound-back}
}
function buy(s,i,lane,qty,reason){
 let l=lanes[lane],day=s.day
 if(day>=N||!Number.isInteger(qty)||qty<l.min||qty>l.max||qty%l.lot)throw Error('Use '+l.min+'–'+l.max+' t in multiples of '+l.lot+'.')
 let due=day+l.days,eta=due+(draw(s.seed,day,i,2+lane)<l.delay?l.extra:0)
 if(!lane&&[1,5].includes(s.scenario)&&eta>=22&&eta<=32)eta=33
 s.po.push({id:s.po.length+1,i,lane,qty,day,due,eta,reason,received:0,rush:0})
 s.spent+=grades[i].price*qty;s.cost.premium+=l.premium*qty;s.cost.freight+=l.fee
}
function rush(s,o){
 if(o.received||o.rush||o.eta<=s.day+1||s.day>=N)throw Error('No earlier delivery available.')
 o.rush=900+85*o.qty;o.eta=s.day+1;s.cost.expedite+=o.rush
 s.actions.push([s.day,'Emergency transfer','PO '+o.id,o.rush])
}
function step(s,p){
 if(s.day>=N)return
 let d=++s.day,sc=s.scenario,start=sum(s.stock),received=0,booked=0,shipped=0,onTime=0
 let prev=sum(Object.values(s.cost))
 for(const o of s.po)if(o.eta===d){s.stock[o.i]+=o.qty;o.received=d;received+=o.qty}
 let peak=sum(s.stock)
 grades.forEach((g,i)=>{
 let q=demand(s.seed,d,i,sc)
 booked+=q;s.count++;s.orders.push({i,d,q,left:q,now:0,done:0})
 })
 let base=[3,5].includes(sc)&&d>=41&&d<=47?24:68,cap=base+p.ot
 let queue=s.orders.filter(o=>o.left)
 queue.sort((a,b)=>p.priority===0?a.d-b.d||a.i-b.i:p.priority===1?grades[b.i].late-grades[a.i].late||a.d-b.d:a.left-b.left||a.d-b.d)
 for(let o of queue){
 let q=Math.min(s.stock[o.i],o.left,cap)
 cap-=q;s.stock[o.i]-=q;shipped+=q;o.left-=q
 if(o.d===d){o.now=q;onTime+=q;if(!o.left)s.otif++}
 if(!o.left)o.done=d
 }
 s.tons+=booked;s.filled+=onTime
 s.cost.overtime+=Math.min(20,Math.max(0,shipped-base))*94
 s.cost.subcontract+=Math.max(0,shipped-base-20)*180
 let value=sum(s.stock.map((v,i)=>v*grades[i].price)),back=0
 s.stockSum+=value;s.cost.carry+=value*.24/365
 s.cost.overflow+=Math.max(0,peak-850)*12
 for(let o of queue){s.cost.late+=o.left*grades[o.i].late;back+=o.left}
 if(sum(s.stock)!==start+received-shipped)throw Error('Stock balance failed')
 if(d<N&&p.mode!==2)p.items.forEach(({rop,qty,lane},i)=>{
 let pos=balance(s,i).pos,l=lanes[lane]
 if(p.mode===0&&pos<=rop)buy(s,i,lane,qty,'Reorder point')
 if(p.mode===1&&d%7===0&&pos<rop+qty)buy(s,i,lane,Math.min(l.max,Math.max(l.min,roundLot(rop+qty-pos,l.lot))),'Weekly review')
 })
 s.log.push({d,received,booked,shipped,onTime,stock:sum(s.stock),back,value,capacity:base+p.ot,peak,cost:sum(Object.values(s.cost)),delta:sum(Object.values(s.cost))-prev,levels:s.stock.slice()})
}
function score(s){
 return {fill:s.tons?s.filled/s.tons:0,otif:s.count?s.otif/s.count:0,capital:s.stockSum/(s.day||1),cost:sum(Object.values(s.cost)),back:sum(s.orders.map(o=>o.left))}
}
function trial(seed,sc,p){
 let s=init(seed,sc)
 while(s.day<N)step(s,p)
 return score(s)
}
function stats(x,lane,level,i){
 let l=lanes[lane],m=avg(x),lead=l.days+l.delay*l.extra,sigma=sd(x),z=jStat.normal.inv(level,0,1)
 let buffer=Math.ceil(z*Math.sqrt(lead*sigma*sigma+m*m*l.extra**2*l.delay*(1-l.delay)))
 let raw=Math.sqrt(2*m*365*l.fee/(grades[i].price*.24))
 return {m,lead,sigma,buffer,rop:Math.ceil(m*lead+buffer),raw,qty:Math.min(l.max,Math.max(l.min,roundLot(raw,l.lot)))}
}
function forecast(x){
 return ['Last day','7-day mean','Same weekday','Exponential α 0.3'].map((name,j)=>{
 let predict=v=>[v.at(-1),avg(v.slice(-7)),v.at(-7),v.reduce((a,b)=>.7*a+.3*b)][j]
 let e=x.slice(-21).map((v,i)=>predict(x.slice(0,x.length-21+i))-v)
 return {name,next:predict(x),bias:avg(e),mae:avg(e.map(Math.abs)),wape:sum(e.map(Math.abs))/sum(x.slice(-21))}
 }).sort((a,b)=>a.mae-b.mae)
}
