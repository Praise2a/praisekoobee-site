import {attributes} from './attributes.js?v=count20'
import {esc} from './plot.js?v=count20'

export function countCap(k,rows,y,x){
 const bin=k===45,a=attributes(bin?30:33,rows,y,x,[1])
 const sum=xs=>xs.reduce((v,w)=>v+w,0)
 const d=sum(a.counts),n=sum(a.sizes),p=a.mean
 const low=bin?jStat.beta.inv(.025,d,n-d+1):jStat.chisquare.inv(.025,2*d)/(2*n)
 const high=bin?jStat.beta.inv(.975,d+1,n-d):jStat.chisquare.inv(.975,2*d+2)/(2*n)
 const ci=[p,low,high],z=q=>-jStat.normal.inv(q,0,1)
 const stats=bin?[['% Defective',...ci.map(q=>100*q)],['PPM Defective',...ci.map(q=>1e6*q)],['Process Z',z(p),z(high),z(low)]]:[['Mean DPU',...ci]]
 const html='<h3>Summary Statistics</h3><div class="scroll"><table><thead><tr><th>Statistic</th><th>Estimate</th><th>Lower 95% CI</th><th>Upper 95% CI</th></tr></thead><tbody>'+
 stats.map(([name,...vs],i)=>'<tr><th>'+name+'</th>'+vs.map(v=>'<td>'+v.toFixed(bin?[2,0,4][i]:4)+'</td>').join('')+'</tr>').join('')+
 '</tbody></table></div><p>'+a.note+'</p><p>Exact 95% confidence intervals describe uncertainty in the pooled rate. The red control limits describe expected variation between samples. A stable process can still miss the target of zero.</p>'
 return {...a,bin,low,high,html,summary:rows.length+' samples · '+d+(bin?' defective out of ':' defects over ')+n+(bin?' inspected':' units of exposure')}
}

export function countPlot(a,title,color){
 const {bin,sizes,counts,panel,mean,low,high}=a
 const scale=bin?100:1,values=panel.values.map(v=>v*scale),index=values.map((_,i)=>i+1)
 let d=0,n=0
 const running=counts.map((c,i)=>{d+=c;n+=sizes[i];return scale*d/n})
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 536" role="img" aria-label="'+esc(title)+'"><rect width="100%" height="100%" fill="white"/><g font-family="Arial" font-size="12" fill="#243447" text-anchor="middle">'
 function text(x,y,t,size=12,anchor='middle'){svg+='<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+size+'">'+esc(String(t))+'</text>'}
 text(440,25,title.slice(0,83),18)
 const rate=bin?'% Defective':'DPU'
 function panelPlot(left,top,w,name,xs,ys,axis,kind){
  const h=145,control=kind===1,hist=kind===4
  let min=Math.min(...xs),max=Math.max(...xs)
  if(hist&&min===max){min*=.5;max*=1.5}
  const bins=10,step=(max-min||1)/bins,freq=Array(bins).fill(0)
  if(hist)xs.forEach(v=>freq[Math.min(bins-1,Math.floor((v-min)/step))]++)
  const ceiling=hist?Math.max(...freq):1.08*Math.max(...ys,...(control?panel.hi:[high*scale]))
  const X=x=>left+4+(w-8)*(max===min?.5:(x-min)/(max-min)),Y=y=>top+h-h*y/ceiling
  const fmt=v=>Number(v.toPrecision(3))
  text(left+w/2,top-10,name,15)
  svg+='<rect x="'+left+'" y="'+top+'" width="'+w+'" height="'+h+'" fill="#fff" stroke="#8293a3"/>'
  for(let i=0;i<=4;i++){
   const y=ceiling*i/4
   if(!hist||Number.isInteger(y)){
    text(left-6,Y(y)+4,fmt(y),11,'end')
    if(i&&i<4)svg+='<path d="M'+left+' '+Y(y)+'h'+w+'" stroke="#dce4eb"/>'
   }
   if((max!==min||i===2)&&((kind!==1&&kind!==3)||xs.length>=5||i===0||i===4)){
    const v=min+(max-min)*i/4
    const tick=kind===1||kind===3?Math.round(v):v
    text(X(tick),top+h+16,fmt(tick),11)
   }
  }
  text(left+w/2,top+h+35,axis)
  if(hist){
   freq.forEach((f,i)=>{svg+='<rect x="'+(left+w*i/bins)+'" y="'+Y(f)+'" width="'+w/bins+'" height="'+(top+h-Y(f))+'" stroke="white" fill="'+color+'" fill-opacity=".7"/>'})
   return
  }
  function line(data,stroke,dash=''){
   svg+='<polyline points="'+data.map((v,i)=>X(xs[i])+','+Y(v)).join(' ')+'" fill="none" stroke="'+stroke+'" stroke-width="1.4" stroke-dasharray="'+dash+'"/>'
  }
  if(control){line(panel.hi,'#ad2834');line(panel.lo,'#ad2834')}
  if(kind===3){for(const q of [low,high])line(xs.map(()=>q*scale),'#697887','5 4')}
  if(kind===2&&max===min)svg+='<path d="M'+left+' '+Y(mean*scale)+'h'+w+'" stroke="#248253"/>'
  if(kind!==3)line(xs.map(()=>mean*(control?1:scale)),'#248253')
  if(kind!==2)line(ys,color)
  ys.forEach((v,i)=>{
   const flag=control&&(v>panel.hi[i]||v<panel.lo[i])
   svg+='<circle cx="'+X(xs[i])+'" cy="'+Y(v)+'" r="3" fill="'+(flag?'#bc222d':color)+'"><title>Sample '+(i+1)+' · '+fmt(v)+'</title></circle>'
  })
 }
 panelPlot(65,66,455,bin?'P Chart':'U Chart',index,panel.values,'Sample',1)
 panelPlot(603,66,245,bin?'Rate of Defectives (%)':'Defect Rate',sizes,values,'Sample Size',2)
 panelPlot(65,301,455,'Cumulative '+rate,index,running,'Sample',3)
 panelPlot(603,301,245,'Histogram · Frequency',values,values,rate,4)
 text(440,516,'Mean '+rate+' = '+(scale*mean).toFixed(bin?2:4)+'     |     Dashed lines show the 95% confidence interval     |     Target = 0',13)
 return svg+'</g></svg>'
}
