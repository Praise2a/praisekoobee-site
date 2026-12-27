// Quantities are first-pass counts for output and ideal-rate equivalents for losses.
const num=(v,n=2)=>Number.isFinite(v)?v.toLocaleString('en-US',{maximumFractionDigits:n}):'—'
const hours=x=>x>0&&x<.005?'<0.005':num(x,3)
const percent=x=>num(x,1)+'%'
export function series(m){
 const {ideal,unplanned,setup,minor,ot,nop,planned,ops,totals,startup}=m
 const core=[['Welder faults',unplanned],['Roll changes',setup],['Minor stops',minor],['Speed loss',Math.max(0,ot-minor-nop)],['Running rejects',(totals[5]-startup)/ideal],['Start-up scrap',startup/ideal]]
 const all=[...core,['Planned stops',planned],['Off schedule',m.cal-ops]]
 return ['OEE','OOE','TEEP'].map((key,i)=>({
  key,base:['Planned production','Operations','Calendar'][i],den:[m.ppt,ops,m.cal][i],eff:m[key],
  items:all.slice(0,6+i).map(([name,h])=>[name,h,h*ideal])
 })).concat([{key:'Good output',good:true,items:m.daily.map(r=>[r[0],r[7]/ideal,r[7]])}])
}
export function rank({items,good}){
 const col=good?2:1
 const a=items.filter(r=>r[col]>1e-9).sort((x,y)=>y[col]-x[col])
 const sum=a.reduce((v,r)=>v+r[col],0)
 let total=0
 return a.map(r=>{
  total+=r[col]
  return [...r,100*r[col]/sum,100*total/sum]
 })
}
export function pareto(s){
 const rows=rank(s),n=rows.length
 const total=rows.reduce((a,r)=>a+r[1],0),qty=rows.reduce((a,r)=>a+r[2],0)
 const unit=s.tons?'t':'tubes'
 const head='<div class="row"><h3>'+s.key+(s.good?' · volume Pareto':' · loss Pareto')+'</h3><strong>'+num(total)+' h &nbsp; / &nbsp; '+num(qty)+(s.good?' good ':' equivalent ')+unit+'</strong></div>'
 const intro=s.good&&s.tons?'Ranked by prime metric tons.':s.good?'Ranked by first-pass tube count. Hours are earned at the applicable ideal rate.':s.base+' · '+num(s.den)+' h &nbsp; | &nbsp; '+s.key+' '+(Number.isFinite(s.eff)?num(s.eff,2)+'%':'—')+' &nbsp; | &nbsp; '+num(s.den-total)+' productive hours'
 if(!n)return '<article>'+head+'<p>'+intro+'</p><p class="note">'+(s.good?'No good output recorded.':'No losses in this time base.')+'</p></article>'
 const w=Math.max(650,n*110+145),left=99,right=w-59,d=(right-left)/n
 const x=i=>left+d*(i+.5),y=p=>244-p*1.96
 const color=s.good?'#08766e':'#16669b'
 const text=(a,b,v,anchor='middle',fill='#253e51')=>'<text x="'+a+'" y="'+b+'" text-anchor="'+anchor+'" fill="'+fill+'">'+v+'</text>'
 const axis=s.good?qty:total
 let g=text(left,18,s.good?'Good '+unit:'Lost hours','start',color)+text(right,18,'Cumulative %','end','#ac401e')
 for(let j=0;j<=100;j+=20){
  g+='<path d="M'+left+' '+y(j)+'H'+right+'" stroke="'+(j===80?'#978054':'#dce4ea')+'" '+(j===80?'stroke-dasharray="5 4"':'')+'/>'+text(left-10,y(j)+5,num(axis*j/100,3),'end')+text(right+10,y(j)+5,j+'%','start')
 }
 const labels=['Hours',s.tons?(s.good?'Prime t':'Equiv. t'):'Tubes','Share','Cum. %']
 labels.forEach((v,i)=>g+=text(left-10,306+i*23,v,'end'))
 rows.forEach(([name,h,q,p,c],i)=>{
  const xx=x(i)
  const tip=name+' · '+num(h,4)+' h · '+num(q)+' '+unit+' · '+percent(p)
  g+='<g><title>'+tip+'</title><rect x="'+(xx-d*.39)+'" y="'+y(p)+'" width="'+d*.78+'" height="'+(244-y(p))+'" fill="'+color+'"/></g>'
  const words=name.split(' ')
  g+=text(xx,263,words[0])+text(xx,280,words.slice(1).join(' '))
  ;[hours(h).replace('<','&lt;'),num(q),percent(p),percent(c)].forEach((v,k)=>g+=text(xx,306+23*k,v,'middle',k===3?'#ac401e':'#213b4d'))
 })
 g+='<polyline fill="none" stroke="#b54820" stroke-width="2.5" points="'+rows.map((r,i)=>x(i)+','+y(r[4])).join(' ')+'"/>'
 rows.forEach((r,i)=>g+='<circle r="4.5" cx="'+x(i)+'" cy="'+y(r[4])+'" fill="#b54820" stroke="white"/>')
 const k=rows.findIndex(r=>r[4]>=80-1e-8)
 return '<article>'+head+'<p>'+intro+'</p><div class="scroll" tabindex="0"><svg style="min-width:'+w+'px" role="img" aria-label="'+s.key+' Pareto" viewBox="0 0 '+w+' 390">'+g+'</svg></div><p class="take"><b>'+rows.slice(0,k+1).map(r=>r[0]).join(' + ')+'</b> account for '+percent(rows[k][4])+' of '+(s.good?'good volume.':'lost capacity.')+'</p></article>'
}
