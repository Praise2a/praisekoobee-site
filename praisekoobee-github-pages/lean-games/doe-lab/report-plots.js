import {esc,fmt,table} from './ui.js'
import {avg} from './stats.js'
import {normalScore} from './charts.js'
import {gaugeData,gaugeStudy} from './methods.js'
import {actual} from './missions.js'
import {supported} from './surfaces.js'
const ink=['#1465ac','#c15527','#118171']
const label=(x,y,t,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+esc(t)+'</text>'
const svg=(name,content)=>'<svg xmlns="http://www.w3.org/2000/svg" class="rp-figure" viewBox="0 0 600 315" role="img" aria-label="'+esc(name)+'">'+content+'</svg>'
const pt=(x,y,color,tip)=>'<circle r="4.2" cx="'+x+'" cy="'+y+'" fill="'+color+'" stroke="white"><title>'+esc(tip)+'</title></circle>'
const card=(title,body)=>'<section class="rp-card"><h3>'+title+'</h3>'+body+'</section>'
function scatter(name,lines,xlabel,ylabel,links=true,refs=[]){
 const all=lines.flat(),xx=all.map(a=>a.x),yy=[...all.map(a=>a.y),...refs]
 const low=Math.min(...yy),high=Math.max(...yy),left=Math.min(...xx),right=Math.max(...xx)
 const dy=(high-low)||1,dx=right-left||1
 const X=x=>76+(x-left)*490/dx,Y=y=>254-(y-low)*214/dy
 let g=label(76,20,ylabel,'start')+label(320,303,xlabel)
 for(let j=0;j<=5;j++){
   const y=low+j*dy/5,x=left+j*dx/5
   g+='<path d="M76 '+Y(y)+'h490" stroke="#dfe6ed"/>'+label(68,Y(y)+4,fmt(y,4),'end')+label(X(links||xlabel==='Run order'?Math.round(x):x),279,links||xlabel==='Run order'?Math.round(x):fmt(x,2))
 }
 for(const y of refs)g+='<path d="M76 '+Y(y)+'h490" stroke="#bc552c" stroke-dasharray="5 3"/>'
 lines.forEach((a,i)=>{
   if(links)g+='<polyline fill="none" stroke="'+ink[i]+'" stroke-width="1.8" points="'+a.map(t=>[X(t.x),Y(t.y)].join(',')).join(' ')+'"/>'
   a.forEach(t=>{const x=X(t.x),y=Y(t.y);g+=pt(x,y,ink[i],(t.name||t.x)+' · '+fmt(t.y,5));if(t.label)g+=label(x+6,y-7,t.label,'start')})
 })
 return svg(name,g)
}
export function runChart(y,title){
 return scatter(title,[y.map((v,i)=>({x:i+1,y:v,name:'Run '+(i+1)}))],'Run order',title)
}
export function signedNormal(f){
 const a=f.terms.filter(t=>/^[A-Z]/.test(t.name)&&!/^Constant|^Block|^Curvature/.test(t.name)&&Number.isFinite(t.t)).sort((a,b)=>a.t-b.t)
 if(a.length<2)return '<p>Replication is needed to estimate standardized effects.</p>'
 return scatter('Normal plot of standardized effects',[a.map((t,i)=>({x:normalScore((i+.5)/a.length),y:t.t,label:t.name}))],'Expected normal quantile','Signed t statistic',false)
}
export function halfNormal(f){
 const terms=f.terms.filter(t=>/^[A-Z]/.test(t.name)&&!/^Constant|^Block|^Curvature/.test(t.name))
 const standardized=terms.every(t=>Number.isFinite(t.t))
 const a=terms.map(t=>({name:t.name,y:Math.abs(standardized?t.t:t.b)})).sort((a,b)=>a.y-b.y)
 return scatter('Half-normal plot',[a.map((t,i)=>({...t,x:normalScore(.5+.5*(i+.5)/a.length),label:t.name}))],'Expected half-normal quantile',standardized?'Absolute t statistic':'Absolute coded coefficient',false)
}
export function influence(d){
 return scatter('Influence by trial',[d.runs.map(r=>({x:r.order,y:r.cook,name:'Run '+r.order,label:r.cook>4/d.runs.length?r.order:''}))],'Run order','Cook’s distance',false,[0,4/d.runs.length])
}
export function gagePlots(m,poor){
 const data=gaugeData(m,poor),v=gaugeStudy(data)
 const means=data.map(d=>d.map(avg)),ranges=data.map(d=>d.map(r=>Math.abs(r[1]-r[0])))
 const series=a=>[0,1,2].map(j=>a.map((d,i)=>({x:i+1,y:d[j],name:'Operator '+'ABC'[j]+' · part '+(i+1)})))
 const r=avg(ranges.flat()),x=avg(means.flat()),total=v.ve+v.vo+v.vi+v.vp
 const sources=[['Repeatability',v.ve],['Operator',v.vo],['Part × operator',v.vi],['Total Gage R&R',v.vo+v.ve+v.vi],['Part to part',v.vp]]
 return '<p>Separate simulated study · Gauge Q'+(poor?2:1)+' · 10 parts × 3 operators × 2 readings. The interaction is retained. Negative variance components are set to zero.</p>'+
 table(['Source','SD','Contribution %','Study variation %'],sources.map(([k,z])=>[k,fmt(Math.sqrt(z),5),fmt(100*z/total,2),fmt(100*Math.sqrt(z/total),2)]))+
 '<p>Operator A · blue &nbsp; B · orange &nbsp; C · green. Dashed lines mark control limits for subgroups of two.</p><div class="rp-pair">'+
 card('Range by operator',scatter('Range chart',series(ranges),'Reference part','Range · '+m.unit,true,[0,3.267*r]))+
 card('Part × operator',scatter('Mean chart',series(means),'Reference part','Average · '+m.unit,true,[x-1.88*r,x+1.88*r]))+'</div>'+
 '<p>Large ranges suggest inconsistent repeats. In the mean chart, separation between parts helps show that the gauge can distinguish them. Check nonparallel operator profiles for interaction.</p>'+
 table(['Part','Operator A','Operator B','Operator C'],data.map((d,i)=>[i+1,...d.map(r=>r.map(v=>fmt(v,5)).join(' / '))]))
}
// Orthographic surface, triangles clipped to valid predictions and depth sorted.
export function terrain(m,rows,fit,which,angle,k,hold){
 const mix=m.id.startsWith('4'),i=(k+1)%3,j=(k+2)%3,N=m.id==='4C'?20:24
 const rad=Math.max(1,...rows.flatMap(r=>r.x.map(Math.abs)))
 const c=Math.cos(angle*Math.PI/180),s=Math.sin(angle*Math.PI/180)
 const grid=[],values=[],faces=[]
 for(let a=0;a<=N;a++){
   grid[a]=[]
   for(let b=0;b<=N;b++){
     let u=a/N,v=b/N,x=[0,0,0]
     if(mix){x=[u,v,1-u-v];u=(u+v/2-.5)*2;v=(v-.4)*1.732}
     else{u=u*2-1;v=v*2-1;x[i]=u*rad;x[j]=v*rad;x[k]=hold}
     if(!supported(m.id,x,rows))continue
     const y=fit.predict(x).mean
     if(!Number.isFinite(y))continue
     values.push(y);grid[a][b]={x,y,h:u*c-v*s,d:u*s+v*c}
   }
 }
 if(!values.length)return 'Select a supported slice.'
 const lo=Math.min(...values),hi=Math.max(...values),z=y=>(y-lo)/(hi-lo||1)
 const pos=p=>[300+p.h*159,204+p.d*52-z(p.y)*101]
 for(let a=0;a<N;a++)for(let b=0;b<N;b++){
   const corners=[grid[a][b],grid[a+1][b],grid[a+1][b+1],grid[a][b+1]].filter(Boolean)
   if(corners.length>=3)faces.push({corners,d:avg(corners.map(o=>o.d))})
 }
 const floor=(a,b)=>[300+(a*c-b*s)*159,204+(a*s+b*c)*52]
 const wire=(a,b)=>'<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="#b7c7d3" stroke-width=".75"/>'
 let g=''
 for(let t=0;t<=10;t++){
   const f=t/10
   if(mix){
     const pos=(a,b)=>floor(2*a+b-1,(b-.4)*1.732)
     g+=wire(pos(f,0),pos(f,1-f))+wire(pos(0,f),pos(1-f,f))+wire(pos(1-f,0),pos(0,1-f))
   }else{
     const u=2*f-1
     g+=wire(floor(u,-1),floor(u,1))+wire(floor(-1,u),floor(1,u))
   }
 }
 for(let t=0;t<60;t++)g+='<rect x="14" width="12" height="2.2" y="'+(194-2*t)+'" fill="hsl('+(218-173*t/59)+',64%,'+(38+20*t/59)+'%)"/>'
 g+=label(14,66,fmt(hi,2),'start')+label(14,212,fmt(lo,2),'start')
 for(const {corners} of faces.sort((a,b)=>a.d-b.d)){
   const y=avg(corners.map(o=>o.y)),t=z(y),p=corners[0]
   const tip=m.factors.map((f,l)=>f.name+' '+fmt(actual(f,p.x[l]))).join(' · ')+' → '+fmt(p.y)
   g+='<polygon points="'+corners.map(pos).join(' ')+'" fill="hsl('+(218-173*t)+',64%,'+(38+20*t)+'%)" stroke="#fff" stroke-width=".45"><title>'+esc(tip)+'</title></polygon>'
 }
 const axisNames=m.factors.map((f,l)=>'ABC'[l]+' · '+f.name)
 const marks=mix?[[0,1,-.693],[1,0,1.039],[2,-1,-.693]]:[[i,1,0],[j,0,1]]
 for(const [l,u,v] of marks){
   const horizontal=u*c-v*s
   g+=label(300+horizontal*188,219+(u*s+v*c)*65,'ABC'[l]+(mix?'':' +'))
 }
 const title=which?m.response2:m.response
 return svg(title+' surface',g+label(15,18,title+' · '+fmt(lo)+' to '+fmt(hi)+' '+(which?m.unit2:m.unit),'start')+label(300,307,axisNames.join('     /     ')))+
 '<p>Blue indicates low fitted values and gold indicates high values. '+(mix?'Letters point toward increasing proportions.':'The plus signs mark increasing factors. The third factor stays fixed.')+' Hover over a cell for a corner prediction. The mesh approximates the supported boundary.</p>'
}
