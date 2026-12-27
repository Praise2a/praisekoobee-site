// Illustrative ERW simulation values only. The automatic speed governor
// limits the requested throughput to the smallest available capacity.
export function utilityPlan(p,event){
 const power=p.power??0,air=p.air??0,cooling=p.cooling??0
 const requested=[.88,.96,1][p.pace]
 const limits=[[1,.94,.84][power],[1,.92][air],[1,.90,1][cooling],p.workforce?.paceCap??1,p.auxiliary?.paceCap??1,p.disruption?.paceCap??1]
 const pace=Math.min(requested,...limits)
 const constraint=pace===requested?'None':['Power','Compressed air','Cooling','Workforce staffing','Auxiliary equipment','Regional electrical constraint'].filter((_,i)=>limits[i]===pace).join(' + ')
 const driveKW=900*(pace/.96)**1.4,airKW=[120,70][air],pumpKW=[80,45,135][cooling]
 return {power,air,cooling,pace,requested,constraint,driveKW,airKW,pumpKW,baseKW:80,
  loadKW:driveKW+airKW+pumpKW,airRate:[840,610][air],waterRate:[5,3,7][cooling],
  tariff:event===3?.24:.12,wearFactor:cooling===2?.72:1}
}
export function meters(u,hours,run){
 const kWh=u.baseKW*hours+u.loadKW*run,water=u.waterRate*run
 return {kWh,water,airVolume:u.airRate*run,energy:kWh*u.tariff,waterCost:water*2}
}
const n=x=>x.toLocaleString('en-US',{maximumFractionDigits:1})
const usd=x=>x.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2})
const charge=r=>r.energy+(r.waterCost||0)
const intensity=r=>r.good?n(r.kWh/r.good):'—'
export function liveUtilities(r,hours,run,rolling){
 if(!r?.utilities)return ''
 const u=r.utilities,m=meters(u,hours,run)
 return [n(u.baseKW+(rolling?u.loadKW:0))+' kW',n(m.kWh)+' kWh','Air '+n(m.airVolume)+' Nm³','Water '+n(m.water)+' m³',usd(charge(m))].join(' · ')
}
export function utilities(s,p,r,baseline,pick,grid,forecast){
 const rows=s.log.filter(v=>v.utilities)
 const sum=k=>rows.reduce((a,b)=>a+b[k],0)
 const history='<h3>Meter history · '+rows.length+' closed shift'+(rows.length===1?'':'s')+'</h3>'+
 (rows.length?'<p>'+n(sum('kWh'))+' kWh · '+n(sum('water'))+' m³ makeup water · '+usd(sum('energy')+sum('waterCost'))+' total · '+intensity({kWh:sum('kWh'),good:sum('good')})+' kWh per prime ton · '+(sum('good')?usd((sum('energy')+sum('waterCost'))/sum('good'))+' per prime ton':'— per prime ton')+'</p>'+shiftTrends(rows)+costReview(rows,grid)+
 grid(['Day','Prime t','kWh','kWh/t','Air Nm³','Water m³','Cost','Cost/t'],[...rows].reverse().map(v=>[v.day,n(v.good),n(v.kWh),intensity(v),n(v.airVolume),n(v.water),usd(charge(v)),v.good?usd(charge(v)/v.good):'—'])):'Close a shift to record utility usage.')+
 (rows.length<s.log.length?'<p>Earlier shifts without meter data are excluded.</p>':'')
 if(!r)return history
 const u=r.utilities
 const components=[['Mill drives and welding',u.driveKW*r.run],['Air compressor',u.airKW*r.run],['Cooling pumps',u.pumpKW*r.run],['Base load',u.baseKW*r.hours]]
 const scale=Math.ceil(r.kWh/1000)*1000
 const comparison=(name,key,fmt=n)=>[name,fmt(baseline[key]),fmt(r[key]),fmt(r[key]-baseline[key])]
 return '<h2>Mill utilities · day '+s.day+'</h2><p>Compare today’s plan with standard utilities at the same requested mill speed. The forecast assumes no breakdown.</p>'+
 '<div class="fininputs">'+pick('power','Electrical demand',[[0,'Full capacity'],[1,'Limit to 94% speed'],[2,'Limit to 84% speed']])+
 pick('air','Compressed air',[[0,'Standard · 120 kW'],[1,'Economy · 70 kW']])+
 pick('cooling','Cooling water',[[0,'Standard · 5 m³/h'],[1,'Conserve · 3 m³/h'],[2,'Boost · 7 m³/h']])+'</div>'+
 '<div class="'+(u.constraint==='None'?'note':'alert')+'">Requested '+n(100*u.requested)+'% → effective '+n(100*r.pace)+'% · Limiting utility · '+u.constraint+'<br>Power '+usd(u.tariff)+'/kWh · Water $2/m³ · '+n(80+u.loadKW)+' kW while rolling</div>'+
 '<p>Economy air limits speed to 92%. Water conservation limits speed to 90%. Boosted cooling reduces new welder wear by 28% and uses a 135 kW pump. The lowest speed limit governs.</p>'+
 grid(['Shift forecast','Standard','Selected','Change'],[
 comparison('Prime tons','good'),comparison('Electricity · kWh','kWh'),comparison('Air · Nm³','airVolume'),comparison('Makeup water · m³','water'),
 ['kWh / prime t',intensity(baseline),intensity(r),'—'],
 ['Utilities',usd(charge(baseline)),usd(charge(r)),usd(charge(r)-charge(baseline))],
 ['Welder wear at close',n(baseline.endWear[1])+'%',n(r.endWear[1])+'%',n(r.endWear[1]-baseline.endWear[1])+' pp'],
 comparison('Late charges','late',usd),comparison('EBITDA','ebitda',usd),comparison('Net cash flow','net',usd)])+
 scenarioReview(p,forecast,grid)+
 '<h3>Electricity by use · kWh</h3><div class="loadbars"><div><span></span><span class="uscale"><span>0</span><span>'+n(scale/2)+'</span><span>'+n(scale)+'</span></span><span></span></div>'+
 components.map(([label,v])=>'<div><span>'+label+'</span><div><i style="width:'+100*v/scale+'%"></i></div><b>'+n(v)+'</b></div>').join('')+'</div>'+
 '<p>Base load runs through every staffed hour. Other loads run only while rolling. Compressor electricity is included once. Settings carry forward until changed. These values are training assumptions.</p>'+
 '<button data-action="standardUtilities">Restore standard utilities</button>'+history
}

function shiftTrends(rows){
 const recent=rows.slice(-7)
 function plot(title,read,format){
  const values=recent.map(r=>r.good>0?read(r)/r.good:null)
  const peak=Math.max(...values)
  const step=10**Math.floor(Math.log10(peak||1))/2
  const max=Math.ceil(peak/step)*step||1
  return '<section><strong>'+title+'</strong>'+
   '<div class="meterAxis"><span>0</span><span>'+format(max/2)+'</span><span>'+format(max)+'</span></div>'+
   recent.map((r,i)=>{
    const value=values[i]
    return '<div class="meterDay"><span>Day '+r.day+'</span><div><i style="width:'+100*value/max+'%"></i></div><b>'+(value===null?'—':format(value))+'</b></div>'
   }).join('')+'</section>'
 }
 return '<h3>Utility use per prime ton · latest '+recent.length+' of '+rows.length+'</h3><div class="meterTrends">'+
  plot('Electricity (kWh/t)',r=>r.kWh,n)+plot('Electricity and water ($/t)',charge,usd)+'</div>'+
  '<p>Each chart has its own scale. A dash means the shift produced no prime pipe. Its costs still count toward the overall total.</p>'
}

function costReview(rows,grid){
 if(rows.length<2)return '<p>Close another shift to compare utility spending with the previous shift.</p>'
 const [a,b]=rows.slice(-2)
 const {delta,expected,volume,rate}=costChanges(a,b)
 const signed=c=>(c>0?'+':'')+usd(c/100)
 const unit=r=>r.good>0?usd(charge(r)/r.good):'—'
 const summary='<section class="costReview"><h3>Utility spending change · '+signed(delta)+'</h3>'+
  grid(['Measure','Day '+a.day,'Day '+b.day],[
   ['Prime tons',n(a.good),n(b.good)],
   ['Electricity',usd(a.energy),usd(b.energy)],
   ['Water',usd(a.waterCost),usd(b.waterCost)],
   ['Total',usd(charge(a)),usd(charge(b))],
   ['Cost per prime ton',unit(a),unit(b)]
  ])
 if(!a.good||!b.good)return summary+'<p>Both shifts need prime output to separate volume and unit cost effects. The total includes idle usage.</p></section>'
 return summary+'<p>At Day '+a.day+'’s cost per ton, Day '+b.day+' output would have cost <b>'+usd(expected/100)+'</b>.</p>'+
 grid(['Effect on spending','Change'],[
  ['Change in prime tons',signed(volume)],
  ['Change in cost per ton at current volume',signed(rate)],
  ['Total change',signed(delta)]
 ])+'<p>Positive amounts increase spending. Check pipe size, downtime and rejects before attributing a change in cost per ton to utility settings.</p></section>'
}

function costChanges(a,b){
 const cents=r=>Math.round(100*charge(r))
 const delta=cents(b)-cents(a)
 if(!a.good||!b.good)return {delta}
 const expected=Math.round(100*charge(a)*b.good/a.good)
 const volume=expected-cents(a)
 const rate=cents(b)-expected
 return {delta,expected,volume,rate}
}

export function utilityColumns(r,previous){
 const u=r.utilities
 if(!u)return {}
 const changes=previous?.utilities?costChanges(previous,r):{}
 const dollars=c=>c==null?'':(c/100).toFixed(2)
 return {
  'Power limit (%)':[100,94,84][u.power],
  'Air mode':['Standard','Economy'][u.air],
  'Cooling mode':['Standard','Reduced','Boosted'][u.cooling],
  'Requested speed (%)':Math.round(u.requested*100),
  'Effective speed (%)':Math.round(u.pace*100),
  'Utility constraint':u.constraint,
  'Electricity USD/kWh':u.tariff,
  'Electricity kWh':r.kWh.toFixed(2),
  'Compressed air Nm3':r.airVolume.toFixed(2),
  'Makeup water m3':r.water.toFixed(2),
  'Electricity USD':r.energy.toFixed(2),
  'Water USD':r.waterCost.toFixed(2),
  'Utilities USD':charge(r).toFixed(2),
  'kWh per prime ton':r.good?(r.kWh/r.good).toFixed(2):'',
  'Utilities USD per prime ton':r.good?(charge(r)/r.good).toFixed(2):'',
  'Comparison day':previous?.utilities?previous.day:'',
  'Volume effect USD':dollars(changes.volume),
  'Unit cost effect USD':dollars(changes.rate),
  'Utility change USD':dollars(changes.delta)
 }
}

function scenarioReview(plan,forecast,grid){
 const options=[]
 for(const power of [0,1,2])for(const air of [0,1])for(const cooling of [0,1,2]){
  const settings={power,air,cooling}
  const r=forecast(settings)
  const selected=Object.keys(settings).every(k=>(plan[k]??0)===settings[k])
  options.push({r,selected,code:''+power+air+cooling,
   label:[['Full','94%','84%'][power],air?'Economy':'Standard',['Standard','Conserve','Boost'][cooling]].join(' / ')})
 }
 options.sort((a,b)=>b.r.net-a.r.net||b.r.good-a.r.good)
 const productive=options.filter(x=>x.r.good>0)
 const unit=x=>charge(x.r)/x.r.good
 const lowest=productive.sort((a,b)=>unit(a)-unit(b))[0]
 const row=({r,label,selected,code})=>[label,n(r.good),usd(charge(r)),r.good?usd(charge(r)/r.good):'—',usd(r.net),n(r.endWear[1])+'%',selected?'Selected':'<button data-action="utility'+code+'">Apply</button>']
 const heads=['Power / Air / Cooling','Prime t','Utilities','$/prime t','Net cash','Welder wear','Plan']
 const shortlist=[...new Set([options.find(x=>x.selected),options[0],lowest].filter(Boolean))]
 return '<section class="utilityChoices"><h3>Compare 18 utility plans</h3><p>Highest forecast net cash · <b>'+options[0].label+'</b><br>'+
 (lowest?'Lowest utility cost per prime ton · <b>'+lowest.label+'</b>':'No plan produces prime pipe.')+
 '</p>'+grid(heads,shortlist.map(row))+
 '<details><summary>All plans ranked by shift net cash</summary>'+grid(heads,options.map(row))+'</details>'+
 '<p>Apply changes only the three utility settings. Compare wear and prime output before starting the shift. Forecasts exclude breakdowns and future repair costs.</p></section>'
}

const measures=[
 ['Run hours','run',n],['Repair hours','repair',n],['Prime tons','good',n],
 ['Electricity (kWh)','kWh',n],['Water (m³)','water',n],
 ['Utilities ($)','utilitySpend',usd],['Customer receipts ($)','receipts',usd],
 ['Total outflow ($)','cost',usd],['Net cash ($)','net',usd]
]
const value=(r,k)=>k==='utilitySpend'?charge(r):r[k]
export function capturePlan(row,forecast){
 for(const [,key] of measures)row['planned_'+key]=value(forecast,key)
}
export function planReview(log,grid,day){
 const rows=log.filter(r=>r.planned_good!=null)
 if(!rows.length)return '<p>Start and close a new shift to compare its forecast with actual results.</p>'
 function table(group){
  return grid(['Measure','Plan','Actual','Actual − plan'],measures.map(([label,k,fmt])=>{
   const planned=group.reduce((sum,r)=>sum+r['planned_'+k],0)
   const actual=group.reduce((sum,r)=>sum+value(r,k),0)
   const diff=actual-planned
   return [label,fmt(planned),fmt(actual),fmt(Math.abs(diff)<.005?0:diff)]
  }))
 }
 const last=rows.find(r=>r.day===day)??rows.at(-1)
 return '<section class="planReview"><h3>Plan vs actual · Day '+last.day+'</h3>'+
 '<label>Review shift <select id="reviewDay">'+[...rows].reverse().map(r=>'<option value="'+r.day+'"'+(r===last?' selected':'')+'>Day '+r.day+'</option>').join('')+'</select></label>'+
 '<p>The forecast at shift start assumes no breakdown. Utility costs are included in total outflow.</p>'+
 table([last])+(rows.length>1?'<details><summary>Combined results · '+rows.length+' shifts with forecasts</summary>'+table(rows)+'</details>':'')+
 (rows.length<log.length?'<p>Shifts without saved forecasts are excluded.</p>':'')+'</section>'
}
