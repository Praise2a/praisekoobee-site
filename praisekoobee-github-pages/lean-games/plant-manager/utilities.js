// Illustrative ERW simulation values only. The automatic speed governor
// limits the requested throughput to the smallest available capacity.
export function utilityPlan(p,event){
 const power=p.power??0,air=p.air??0,cooling=p.cooling??0
 const requested=[.88,.96,1][p.pace]
 const limits=[[1,.94,.84][power],[1,.92][air],[1,.90,1][cooling]]
 const pace=Math.min(requested,...limits)
 const constraint=pace===requested?'None':['Power','Compressed air','Cooling'].filter((_,i)=>limits[i]===pace).join(' + ')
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
export function utilities(s,p,r,baseline,pick,grid){
 const rows=s.log.filter(v=>v.utilities)
 const sum=k=>rows.reduce((a,b)=>a+b[k],0)
 const history='<h3>Meter history · '+rows.length+' closed shift'+(rows.length===1?'':'s')+'</h3>'+
 (rows.length?'<p>'+n(sum('kWh'))+' kWh · '+n(sum('water'))+' m³ makeup water · '+usd(sum('energy')+sum('waterCost'))+' total · '+intensity({kWh:sum('kWh'),good:sum('good')})+' kWh per prime ton</p>'+
 grid(['Day','Prime t','kWh','kWh/t','Air Nm³','Water m³','Cost'],[...rows].reverse().map(v=>[v.day,n(v.good),n(v.kWh),intensity(v),n(v.airVolume),n(v.water),usd(charge(v))])):'Close a shift to record utility usage.')+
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
 '<h3>Electricity by use · kWh</h3><div class="loadbars"><div><span></span><span class="uscale"><span>0</span><span>'+n(scale/2)+'</span><span>'+n(scale)+'</span></span><span></span></div>'+
 components.map(([label,v])=>'<div><span>'+label+'</span><div><i style="width:'+100*v/scale+'%"></i></div><b>'+n(v)+'</b></div>').join('')+'</div>'+
 '<p>Base load runs through every staffed hour. Other loads run only while rolling. Compressor electricity is included once. Settings carry forward until changed. These values are training assumptions.</p>'+
 '<button data-action="standardUtilities">Restore standard utilities</button>'+history
}
