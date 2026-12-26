// All models return costs or losses in CAD. Both options see the same trial.
const missions=[
 {name:'Mill breakdown',cam:'forming',title:'Should we stock a spare drive?',brief:'One drive failure has stopped the rolling line. Compare emergency sourcing with a stocked exchange unit for this outage.',plan:'Spare drive',limit:180000,fee:39000,effect:80,lever:'Wait removed (%)',event:'Specialist unavailable',chance:14,
 inputs:[['Parts wait · h',4,20,88],['Lost margin · $/h',2400,4800,9200],['Repair · h',3,7,18],['Parts · $',14000,24000,39000]],
 rule:'Outage cost = (parts wait + repair + 16 h if specialist unavailable) × lost margin per hour + parts. A spare cuts waiting time only. Its fixed cost is allocated to this incident.',
 fn:([w,m,r,c],e,k)=>((1-k)*w+r+16*e)*m+c},
 {name:'Rail disruption',cam:'coil',title:'How much backup supply is worth buying?',brief:'A late train could exhaust the coil yard. Reserve truck capacity to cover a share of any shortage during this replenishment cycle.',plan:'Truck reserve',limit:65000,fee:12500,effect:70,lever:'Shortfall covered (%)',event:'Seven-day rail closure',chance:12,
 inputs:[['Transit · days',4,7,13],['Usage · t/day',35,56,87],['Stock · t',260,460,560],['Lost margin · $/t',180,330,540]],
 rule:'Shortage = max(0, (transit + closure days) × daily use − stock). Each uncovered tonne loses its margin. Reserved trucks cover a fraction at an incremental $85/t plus a fixed booking fee.',
 fn:([l,d,s,m],e,k)=>Math.max(0,(l+7*e)*d-s)*((1-k)*m+85*k)},
 {name:'Weld quality',cam:'welder',title:'Will weld monitoring pay for itself?',brief:'Evaluate a quarter of rework and customer claims. Earlier detection reduces the share of defective product shipped.',plan:'Inline inspection',limit:115000,fee:22000,effect:85,lever:'Escapes prevented (%)',event:'High-defect campaign',chance:9,
 inputs:[['Throughput · t',3800,5200,6900],['Defective · %',1,3,8],['Escape share · %',5,16,40],['Claim cost · $/t',800,1900,3900]],
 rule:'Affected tonnes = throughput × defect rate, doubled in a high-defect campaign and capped at throughput. Escapes incur claim costs. All other affected tonnes cost $165/t to rework. Inspection reduces escapes only.',
 fn:([t,d,s,c],e,k)=>t*Math.min(1,d/100*(1+e))*(165+(c-165)*s/100*(1-k))},
 {name:'Energy prices',cam:'annealer',title:'Should we lock in the power price?',brief:'Choose a fixed-price share for one month of furnace electricity. A hedge can cost more in a quiet market.',plan:'Power hedge',limit:150000,fee:3500,effect:65,lever:'Hedged load (%)',event:'Spot price rises 75%',chance:15,
 inputs:[['Output · t',3200,4500,5600],['Intensity · kWh/t',185,244,340],['Spot · $/MWh',42,89,200],['Contract · $/MWh',88,98,110]],
 rule:'Energy bill = output × intensity / 1,000 × blended $/MWh. The contract covers the selected fraction at the quoted rate. A price spike affects spot purchases only.',
 fn:([t,i,s,c],e,k)=>t*i/1000*((1-k)*s*(1+.75*e)+k*c)},
 {name:'Shutdown project',cam:'saw',title:'Add a second commissioning crew?',brief:'Mechanical and electrical work proceed in parallel. The longer path determines when commissioning starts. The outage allowance is 10 days.',plan:'Second crew',limit:320000,fee:37000,effect:45,lever:'Commissioning time saved (%)',event:'Three-day permit hold',chance:10,
 inputs:[['Mechanical · d',3,6,11],['Electrical · d',2,5,12],['Commissioning · d',2,4,8],['Overrun · $/day',25000,48000,96000]],
 rule:'Duration = max(mechanical, electrical) + commissioning + 3 days if held. Cost = $180,000 base + overrun rate × days beyond 10. A second crew reduces commissioning time only.',
 fn:([m,b,c,r],e,k)=>180000+Math.max(0,Math.max(m,b)+c*(1-k)+e*3-10)*r},
 {name:'Capital investment',cam:'plant',title:'Protect the return on a mill upgrade?',brief:'Evaluate five years of net present value at a 10% annual discount rate. A ramp-up guarantee protects some first-year savings.',plan:'Ramp-up guarantee',limit:0,fee:30000,effect:90,lever:'First-year loss recovered (%)',event:'Ramp-up halves year-one benefit',chance:35,
 inputs:[['Capital · $',750000,980000,1300000],['Annual output · t',42000,55000,67000],['Savings · $/t',3,6,10],['Annual upkeep · $',26000,50000,90000]],
 rule:'Loss = capital − present value of five annual net cash flows. Positive loss means negative NPV. Year-one disruption halves gross savings before any guarantee recovery. Constant annual volumes, no taxes, inflation or salvage. Fee paid up front.',
 fn:([c,t,m,u],e,k)=>c-(t*m-u)*(1-1.1**-5)/.10+t*m*.5*e*(1-k)/1.1}
]
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)),mean=x=>x.reduce((a,b)=>a+b,0)/x.length
function rng(seed){
 let s=seed>>>0
 return ()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)+.5}
}
function quant(x,p){let h=(x.length-1)*p,i=Math.floor(h);return x[i]+(h-i)*((x[i+1]??x[i])-x[i])}
function sample([type,a,b,c],u){
 if(type===2)return b
 if(type===1)return a+(c-a)*u
 if(type===3)return a+(c-a)*jStat.beta.inv(u,1+4*(b-a)/(c-a),1+4*(c-b)/(c-a))
 return u<(b-a)/(c-a)?a+Math.sqrt(u*(b-a)*(c-a)):c-Math.sqrt((1-u)*(c-b)*(c-a))
}
function simulator(cfg){
 const rand=rng(cfg.seed),u=()=>rand()/4294967296,m=missions[cfg.id],rows=[]
 function next(){
 let v=seq(5,u)
 if(cfg.rho){
 let z=jStat.normal.inv(v[0],0,1)*cfg.rho+jStat.normal.inv(v[1],0,1)*Math.sqrt(1-cfg.rho**2)
 v[1]=jStat.normal.cdf(z,0,1)
 }
 let x=cfg.params.map((p,i)=>sample(p,v[i])),e=+(v[4]<cfg.chance/100),a=m.fn(x,e,0),b=m.fn(x,e,cfg.effect/100)+cfg.fee
 if(!Number.isFinite(a+b))throw Error('Invalid simulated amount. Check input ranges.')
 rows.push([...x,e,a,b,a-b])
 }
 return {rows,next}
}
function summary(values,limit){
 let x=values.slice().sort((a,b)=>a-b),n=x.length,m=mean(x),sd=Math.sqrt(values.reduce((v,t)=>v+(t-m)**2,0)/(n-1)),p=x.filter(t=>t>limit).length/n,z=1.95996398454,b=1+z*z/n,center=(p+z*z/(2*n))/b,half=z*Math.sqrt((p*(1-p)+z*z/(4*n))/n)/b
 return {m,sd,p,lo:Math.max(0,center-half),hi:Math.min(1,center+half),merr:z*sd/Math.sqrt(n),q:[.05,.5,.9,.95,.99].map(v=>quant(x,v)),tail:mean(x.slice(-Math.ceil(n*.05))),x}
}
function ranks(x){
 let idx=seq(x.length,i=>i).sort((a,b)=>x[a]-x[b]),r=[]
 for(let i=0,j;i<idx.length;i=j){j=i+1;while(j<idx.length&&x[idx[i]]===x[idx[j]])j++
 for(let k=i;k<j;k++)r[idx[k]]=(i+j+1)/2}
 return r
}
function corr(a,b){
 let m=mean(a),n=mean(b),c=0,v=0,w=0
 for(let i=0;i<a.length;i++){let x=a[i]-m,y=b[i]-n;c+=x*y;v+=x*x;w+=y*y}
 return v*w?c/Math.sqrt(v*w):null
}
function analyze(cfg,rows){
 let col=i=>rows.map(r=>r[i]),a=summary(col(5),cfg.limit),b=summary(col(6),cfg.limit),delta=summary(col(7),0),out=[5,6].map(i=>ranks(col(i)))
 let drivers=seq(5,i=>{let r=ranks(col(i));return [i,...out.map(v=>corr(r,v))]}).sort((x,y)=>Math.abs(y[1])-Math.abs(x[1]))
 return {cfg,rows,a,b,delta,drivers}
}
